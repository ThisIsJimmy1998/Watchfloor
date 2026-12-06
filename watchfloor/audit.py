"""Append-only audit store.

Every agent proposal, tool call, observation snapshot, approval, adjudication
and override is written as one JSON line.  Records are hash-chained so tampering
or out-of-order edits are detectable, and wall-clock timestamps are kept out of
the chain's determinism fingerprint so that identical inputs + seed produce an
identical fingerprint.
"""
from __future__ import annotations

import hashlib
import json
import time
from pathlib import Path

VOLATILE = {"ts", "hash", "prev"}


def _canon(obj) -> str:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), default=str)


class AuditLog:
    def __init__(self, path: str | Path | None = None, resume: bool = False):
        self.path = Path(path) if path else None
        self.records: list[dict] = []
        self._prev = "GENESIS"
        if self.path:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            if resume and self.path.exists():
                self.records = self.load(self.path)
                if self.records:
                    self._prev = self.records[-1]["hash"]
            else:
                self.path.write_text("")

    def append(self, kind: str, actor: str, turn: int, phase: str, **data) -> dict:
        data = json.loads(_canon(data))  # freeze: later state mutation cannot alter the log
        rec = {"seq": len(self.records), "kind": kind, "actor": actor, "turn": turn,
               "phase": phase, "data": data, "ts": time.time(), "prev": self._prev}
        body = {k: v for k, v in rec.items() if k not in ("ts", "hash")}
        rec["hash"] = hashlib.sha256(_canon(body).encode()).hexdigest()[:16]
        self._prev = rec["hash"]
        self.records.append(rec)
        if self.path:
            with self.path.open("a") as f:
                f.write(_canon(rec) + "\n")
        return rec

    def find(self, kind: str | None = None, **match) -> list[dict]:
        out = []
        for r in self.records:
            if kind and r["kind"] != kind:
                continue
            if all(r.get(k, r["data"].get(k)) == v for k, v in match.items()):
                out.append(r)
        return out

    def fingerprint(self, kinds: set[str] | None = None) -> str:
        """Determinism fingerprint over non-volatile, engine-authored content."""
        h = hashlib.sha256()
        for r in self.records:
            if kinds and r["kind"] not in kinds:
                continue
            h.update(_canon({k: v for k, v in r.items() if k not in VOLATILE}).encode())
        return h.hexdigest()[:16]

    def verify_chain(self) -> bool:
        prev = "GENESIS"
        for r in self.records:
            body = {k: v for k, v in r.items() if k not in ("ts", "hash")}
            if r["prev"] != prev:
                return False
            if hashlib.sha256(_canon(body).encode()).hexdigest()[:16] != r["hash"]:
                return False
            prev = r["hash"]
        return True

    @staticmethod
    def load(path: str | Path) -> list[dict]:
        return [json.loads(l) for l in Path(path).read_text().splitlines() if l.strip()]

"""Session orchestration: wires the engine to the three bounded AI roles.

The Session is the only place agents and engine meet, and it enforces the
information boundaries: Blue receives Blue's view, Red receives only the
engine-built snapshot, White receives only adjudicated results.

Turn flow (trainee-first):
    begin_turn            PIRs issued + coverage check (one step)
    challenge_plan        trainee commits to their OWN plan; Blue challenges it
    blue_alternative      optional: Blue's own plan, only after the trainee has committed
    approve               collection gate (own / adopt_blue / reject) with rationale
    resolve               Red move + adjudication + White Cell narration (one step)
    challenge_report      trainee drafts a report; Blue challenges it
    product               product gate: file / update a report, withhold, or escalate
    end_turn

Sessions are saved to disk after every step and can be resumed by id.
"""
from __future__ import annotations

import json
import secrets
import time
from pathlib import Path

from .agents import BlueAgent, LLMClient, RedAgent, WhiteCell
from .audit import AuditLog
from .engine import Engine, GateError
from .scenario import conf_rank
from .scoring import build_aar

SESSIONS_DIR = Path(__file__).resolve().parents[1] / "runs" / "sessions"


class Session:
    def __init__(self, scenario: dict, seed: int = 0, client: LLMClient | None = None,
                 red_policy: str = "agent", red_script: dict | None = None,
                 log_path=None, initial_state: dict | None = None,
                 trainee: str = "", session_id: str | None = None, persist: bool = False, _restore=None):
        self.id = session_id or secrets.token_hex(4)
        self.trainee, self.persist = trainee, persist
        self.red_policy = red_policy if client else ("rules" if red_policy == "agent" else red_policy)
        self._red_wanted = red_policy
        if persist and log_path is None:
            SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
            log_path = SESSIONS_DIR / f"{self.id}.jsonl"
        self.log_path = str(log_path) if log_path else None
        if _restore:
            self.log = AuditLog(log_path, resume=True)
            self.engine = Engine.restore(scenario, _restore["engine"], self.log)
        else:
            self.log = AuditLog(log_path)
            self.engine = Engine(scenario, seed, self.log, initial_state)
        self.blue = BlueAgent(client)                              # separate context
        self.red = RedAgent(client, self.red_policy, red_script)   # separate context
        self.white = WhiteCell(client)                             # separate context
        self.llm = client is not None
        self.degraded: list[str] = []
        self.ui: dict = {}            # small UI state that should survive a refresh (drafts, critiques, narration)
        self.meta: dict = {}          # per-session facts that outlive a turn (briefing seen, debrief text)
        self.created = time.time()
        self._injects = []
        if _restore:
            for role, hist in _restore.get("histories", {}).items():
                getattr(self, role).session.history = hist
            self.degraded = _restore.get("degraded", [])
            self.ui = _restore.get("ui", {})
            self.meta = _restore.get("meta", {"briefed": True})   # sessions saved before the briefing existed skip it
            self.created = _restore.get("created", self.created)
            self._injects = self.engine.injects_for(self.engine.turn)
            if client is not None and hasattr(client, "calls"):      # carry the spend counter across resumes
                client.calls = int(_restore.get("llm_calls", 0))
                client.usage.update(_restore.get("llm_usage", {}))
        elif trainee:
            self.log.append("TRAINEE", "trainee", 0, "INIT", name=trainee, session=self.id)

    def attach_client(self, client) -> None:
        """Switch the AI roles to a model client (or back to their scripted stand-ins with None) mid-exercise:
        used when a visitor enters or removes their own API key. Each role keeps its own separate history."""
        from .agents import AgentSession
        for role in (self.blue, self.red, self.white):
            for v in vars(role).values():
                if isinstance(v, AgentSession):
                    v.client = client
        self.llm = client is not None
        if getattr(self, "_red_wanted", "agent") == "agent":
            self.red.policy = "agent" if client is not None else "rules"
        self.log.append("AGENT_CONFIG", "session", self.engine.turn, self.engine.phase,
                        live=self.llm, model=getattr(client, "model", None), host=getattr(client, "host", None))

    # ------------------------------------------------------------ persistence
    def save(self):
        if not self.persist:
            return
        SESSIONS_DIR.mkdir(parents=True, exist_ok=True)
        data = {"id": self.id, "trainee": self.trainee, "created": self.created, "updated": time.time(),
                "llm": self.llm, "red_policy": self.red_policy, "log_path": self.log_path,
                "turn": self.engine.turn, "phase": self.engine.phase,
                "scenario": self.engine.scn, "engine": self.engine.snapshot(),
                "histories": {r: getattr(self, r).session.history for r in ("blue", "red", "white")},
                "degraded": self.degraded, "ui": self.ui, "meta": self.meta,
                "llm_calls": getattr(self.blue.session.client, "calls", 0),
                "llm_usage": getattr(self.blue.session.client, "usage", {})}
        tmp = SESSIONS_DIR / f"{self.id}.json.tmp"
        tmp.write_text(json.dumps(data, default=str))
        tmp.replace(SESSIONS_DIR / f"{self.id}.json")

    @classmethod
    def load(cls, session_id: str, client: LLMClient | None = None) -> "Session":
        if not session_id.isalnum():
            raise GateError("invalid session code")
        f = SESSIONS_DIR / f"{session_id}.json"
        if not f.exists():
            raise GateError(f"no saved session {session_id!r}")
        d = json.loads(f.read_text())
        # The audit log is always the file beside this save. A stored absolute path is not trusted: a copied or
        # moved save would otherwise append to the original's log.
        d["id"] = session_id
        d["log_path"] = str(SESSIONS_DIR / f"{session_id}.jsonl")
        return cls(d["scenario"], d["engine"]["seed"], client if d["llm"] else None, d["red_policy"],
                   log_path=d["log_path"], trainee=d["trainee"], session_id=session_id, persist=True, _restore=d)

    @staticmethod
    def delete_saved(session_ids: list[str]) -> list[str]:
        """Delete saved exercises (their save and their audit log). Codes are checked; nothing else is touched."""
        gone = []
        for sid in session_ids:
            if not str(sid).isalnum():
                raise GateError(f"invalid session code {sid!r}")
            hit = False
            for ext in ("json", "jsonl"):
                f = SESSIONS_DIR / f"{sid}.{ext}"
                if f.exists():
                    f.unlink()
                    hit = True
            if hit:
                gone.append(sid)
        return gone

    @staticmethod
    def saved_stamp() -> tuple:
        """A cheap fingerprint of the saved exercises (names and modification times, no file is opened): it changes
        whenever one is written, added or deleted, so a caller can keep `list_saved()` until it does."""
        try:
            return tuple(sorted((f.name, f.stat().st_mtime_ns) for f in SESSIONS_DIR.glob("*.json")))
        except OSError:
            return ()

    @staticmethod
    def list_saved() -> list[dict]:
        out = []
        for f in sorted(SESSIONS_DIR.glob("*.json"), key=lambda p: -p.stat().st_mtime):
            try:
                d = json.loads(f.read_text())
                out.append({k: d.get(k) for k in ("id", "trainee", "created", "updated", "turn", "phase", "llm")}
                           | {"seed": d["engine"]["seed"], "orbits": d["scenario"]["meta"].get("orbit_mode", "off")})
            except Exception:
                continue
        return out

    # ------------------------------------------------------------ helpers
    def on_event(self, cb):
        for a in (self.blue, self.red, self.white):
            a.session.on_event = cb

    def _log_trace(self, role, agent, phase):
        """Write each real LLM step and tool call of the role's last loop to the audit log."""
        for t in getattr(agent.session, "last_trace", []) or []:
            if t["type"] == "tool":
                self.log.append("TOOL_CALL", role, self.engine.turn, phase, tool=t["name"], args=t["args"],
                                ok=t["ok"], result_digest=t["result_digest"], result_preview=t["result_preview"])
            else:
                self.log.append("LLM_STEP", role, self.engine.turn, phase, step=t["step"], latency_s=t["latency_s"],
                                tool_calls=t["tool_calls"], text=t["text"])
        agent.session.last_trace = []

    def tool_calls(self, turn=None):
        return [r for r in self.log.find("TOOL_CALL") if turn is None or r["turn"] == turn]

    def _degrade(self, role, msg):
        note = f"[DEGRADED] {role}: {msg}"
        self.degraded.append(note)
        self.log.append("DEGRADATION", role, self.engine.turn, self.engine.phase, message=msg)
        return note

    # ------------------------------------------------------------ 1. open the turn
    def begin_turn(self):
        info = self.engine.begin_turn()
        e = self.engine
        for inj in info["injects"]:                 # the White Cell words each requirement it injects
            if inj.get("source") != "white_cell":
                continue
            p = e.pirs[inj["pir"]]
            facts = {"id": p["id"], "question": p["question"], "place": e.scn["sectors"][p["sector"]]["name"],
                     "prompted_by": p["inject"].format(id=p["id"], deadline=p["deadline"]),
                     "clock": e.clock(e.turn), "deadline": p["deadline"], "priority": p.get("priority")}
            text, mode = self.white.inject(facts, inj["text"])
            self._log_trace("white_cell", self.white, "PIR_ISSUE")
            self.log.append("AGENT_CALL", "white_cell", e.turn, "PIR_ISSUE", mode=mode, inject=inj["id"], text=text)
            if mode.startswith("template (") and self.llm:
                self._degrade("white_cell", "template inject wording used")
            e.set_inject_wording(inj["id"], text, mode)
        info["injects"] = e.injects_for(e.turn)
        self._injects = info["injects"]
        info["coverage"] = self.engine.coverage_check()
        self.ui = {}
        self.save()
        return info

    def coverage(self):
        return self.engine.coverage_rows()

    # ------------------------------------------------------------ 2. plan: trainee first, Blue challenges
    def challenge_plan(self, items: list[dict], rationale: str = "") -> dict:
        self.engine._need("PLANNING")
        if self.engine.s["plan_critique"] is not None:
            # One challenge per committed plan. To be challenged again the trainee sends the plan back for
            # revision at the collection gate (reopen_plan); every round is logged and the first round's plan
            # is kept as the unaided plan in the assessment.
            raise GateError("Blue has already challenged this plan; choose 'Revise my plan' at the collection gate "
                            "to change it and hear Blue again.")
        out = self.blue.challenge_plan(self.engine, items, rationale)
        self._log_trace("blue_agent", self.blue, "PLANNING")
        if out.get("degraded") and self.llm:
            self._degrade("blue_agent", f"scripted challenge fallback used ({out['degraded']})")
        self.engine.record_plan_critique(items, rationale, out, out["mode"])
        self.ui["plan_critique"] = {k: out.get(k) for k in ("concerns", "note", "mode")}
        self.ui["plan_items"] = items
        self.save()
        return out

    def reopen_plan(self, reason: str = "", actor: str = "trainee") -> dict:
        """Collection gate: back to the map with the plan as committed, ready to be changed and re-challenged."""
        crit = self.engine.reopen_plan(actor, reason)
        self.ui.pop("plan_critique", None)
        self.ui.pop("blue_draft", None)
        self.ui["plan_items"] = crit["items"]
        self.ui["plan_round"] = int(crit.get("round", 1))
        self.save()
        return crit

    def blue_alternative(self) -> dict:
        """Blue's own plan. Only offered once the trainee has committed to a plan of their own."""
        if self.engine.s["plan_critique"] is None:
            raise GateError("Commit to your own plan first; Blue's alternative is shown only after that.")
        out = self.blue.plan(self.engine)
        self._log_trace("blue_agent", self.blue, "PLANNING")
        if out.get("degraded") and self.llm:
            self._degrade("blue_agent", f"scripted advisory fallback used ({out['degraded']})")
        draft = self.engine.propose_plan("blue_agent", out.get("items", []), out.get("advice", ""))
        why = {(i.get("option_id"), i.get("pir")): i.get("why", "") for i in out.get("items", [])}
        for it in draft["items"]:
            it["why"] = why.get((it["option_id"], it["pir"]), "")
        draft["gaps"], draft["mode"] = out.get("gaps", []), out["mode"]
        if draft["rejected"]:
            self.log.append("AGENT_REJECTED", "engine", self.engine.turn, "PLANNING",
                            role="blue_agent", rejected=draft["rejected"])
        self.ui["blue_draft"] = {k: draft[k] for k in ("items", "gaps", "advice", "mode", "rejected")}
        self.save()
        return draft

    def relocate(self, asset: str, base: str, rationale: str = "", actor="trainee"):
        """Ask to move an aircraft to a base that has lost one. The plan must be re-challenged afterwards."""
        rec = self.engine.request_relocation(actor, asset, base, rationale)
        self.save()
        return rec

    def approve(self, decision, rationale, items=None, actor="trainee", now=None):
        plan = self.engine.approve_plan(actor, decision, rationale, items, now=now)
        self.save()
        return plan

    # ------------------------------------------------------------ 3. Red + adjudication (one step)
    def red_move(self):
        snap = self.engine.red_snapshot()            # Red sees ONLY this
        actions, mode = self.red.act(snap)
        if hasattr(self.red, "session"):
            self._log_trace("red_agent", self.red, "RED_MOVE")
        self.log.append("AGENT_CALL", "red_agent", self.engine.turn, "RED_MOVE", mode=mode,
                        input_snapshot_hash=snap["snapshot_hash"], output=actions)
        if mode.startswith("rules-fallback") and self.llm:
            self._degrade("red_agent", "rule-based adversary fallback used")
        res = self.engine.red_move(actions, source=f"red_agent:{mode}")
        assert res["snapshot"]["snapshot_hash"] == snap["snapshot_hash"], "snapshot drift"
        self.save()
        return res

    def adjudicate(self):
        results = self.engine.adjudicate()
        t = self.engine.turn
        outages = [x for x in self.engine.s["comms_events"] if x["from_turn"] <= t <= x["until"]]
        text, mode = self.white.narrate(t, results, self.engine.s["comms_down"], self._injects, outages)
        self._log_trace("white_cell", self.white, "ADJUDICATION")
        self.log.append("AGENT_CALL", "white_cell", self.engine.turn, "ADJUDICATION", mode=mode, narration=text)
        if mode.startswith("template (") and self.llm:
            self._degrade("white_cell", "template narration fallback used")
        self.engine._event(text)
        self.ui["narration"] = text
        self.save()
        return results, text

    def resolve(self):
        """Red move then adjudication. If the instructor pauses between them, the turn waits there."""
        red = self.red_move() if self.engine.phase == "RED_MOVE" else None
        results, text = self.adjudicate()
        return red, results, text

    # ------------------------------------------------------------ 4. reporting: trainee drafts, Blue challenges
    def challenge_report(self, draft: dict) -> dict:
        self.engine._need("PRODUCT")
        out = self.blue.challenge_report(self.engine, draft)
        self._log_trace("blue_agent", self.blue, "PRODUCT")
        if out.get("degraded") and self.llm:
            self._degrade("blue_agent", f"scripted challenge fallback used ({out['degraded']})")
        self.engine.record_product_challenge(draft, out, out["mode"])
        self.ui.setdefault("report_critique", {})[draft["pir"]] = {
            "draft": draft, "concerns": out.get("concerns", []), "note": out.get("note", ""), "mode": out["mode"]}
        self.save()
        return out

    def product(self, pir, decision, rationale, actor="trainee", **kw):
        rec = self.engine.record_product(actor, pir, decision, rationale, **kw)
        self.ui.get("report_critique", {}).pop(pir, None)
        self.save()
        return rec

    # ------------------------------------------------------------ 5. close the turn
    def end_turn(self):
        ph = self.engine.end_turn()
        self.ui = {}
        self.save()
        return ph

    def aar(self, instructor=False):
        return build_aar(self.engine, instructor)

    def mark_briefed(self, skipped: bool = False):
        if not self.meta.get("briefed"):
            self.meta["briefed"] = True
            self.log.append("BRIEFING", "trainee", self.engine.turn, self.engine.phase, skipped=bool(skipped))
            self.save()

    def debrief(self) -> dict:
        """The outbrief: engine-computed assessment, plus a short spoken summary worded by the White Cell.

        The assessment (scores, defensibility, alternatives) is a pure function of the log. The model only
        words a summary of it; its text is checked against the score and shown above the engine's figures.
        """
        from .scoring import final_assessment
        a = final_assessment(self.engine)
        if self.engine.phase == "COMPLETE" and "debrief" not in self.meta:
            text, mode = self.white.debrief(a)
            self._log_trace("white_cell", self.white, "COMPLETE")
            self.log.append("AGENT_CALL", "white_cell", self.engine.turn, "COMPLETE", mode=mode, debrief=text,
                            score=a["score"], band=a["band"])
            if mode.startswith("template (") and self.llm:
                self._degrade("white_cell", "template debrief fallback used")
            self.meta["debrief"] = {"text": text, "mode": mode}
            self.save()
        a["spoken"] = self.meta.get("debrief")
        return a


# =====================================================================================
# Scripted stand-in trainees (demo + evaluation only). They pass through every human
# gate with an explicit decision and rationale and are labelled 'trainee(auto)'.
#   naive       no advisor: tasks the first listed option, reports everything at high confidence
#   responsive  commits to its own (naive) plan and draft, then revises in response to
#               Blue's challenge using only what a trainee can see on screen
# =====================================================================================
def _own_plan(e: Engine, naive: bool) -> list[dict]:
    items = []
    for p in e.open_pirs():
        for o in e.options_for(p["id"]):
            if o["window_turn"] != e.turn or o["status"] == "infeasible":
                continue
            cand = {"option_id": o["option_id"], "pir": p["id"]}
            if not e.validate_plan(items + [cand])[1]:
                items.append(cand)
                break
        if naive and items:
            break
    return items


def _naive_draft(e: Engine, pid: str) -> dict:
    return {"pir": pid, "decision": "DISSEMINATE", "confidence": "high", "channel": "PRIMARY", "assessment": "CONFIRMED",
            "cited_evidence": [x["id"] for x in e.blue_evidence(pid)], "gaps": "",
            "rationale": "stand-in first draft: report what we have"}


def _revise(e: Engine, draft: dict, concerns: list[dict]) -> dict:
    """Revise a draft using only on-screen facts (per-source confidence, age, channel status)."""
    d, codes, pid = dict(draft), {c["code"] for c in concerns}, draft["pir"]
    p, ev, chans = e.pir(pid), e.blue_evidence(pid), e.channels_now()
    fresh = [x for x in ev if x["age_turns"] <= p["stale_after"]]
    notes = []
    if codes & {"OVERCONFIDENT", "STALE"}:
        best = max((conf_rank(x["confidence"]) for x in fresh), default=1)
        d["confidence"] = ["none", "low", "medium", "high"][max(1, best)] if fresh else "low"
    if codes & {"UNQUALIFIED", "CONFLICT", "STALE", "OVERCONFIDENT"} and d["confidence"] != "high":
        d["decision"] = "QUALIFY"
    if codes & {"OVER_READ", "MISREAD", "NO_ASSESSMENT"}:
        # The stand-in cannot read an image. It is handed the engine's reading of the evidence, which a human
        # trainee never sees; so its results say nothing about whether a person would spot a surprise.
        d["assessment"] = (e.evidence_state(pid)["supported"] or ["CONSISTENT"])[0]
        if d["assessment"] == "CONSISTENT":
            notes.append("objects not identified")
    if "CONFLICT" in codes:
        d["decision"], d["confidence"] = "QUALIFY", "low"
        notes.append("sources conflict; deception possible")
    if "STALE" in codes:
        notes.append("all imagery is older than the freshness limit")
    if codes & {"GAPS_UNSTATED", "UNQUALIFIED", "OVERCONFIDENT"}:
        lim = sorted({l for x in ev for l in x["limitations"]})
        notes.append("; ".join(lim) or "single source, not corroborated")
    if codes & {"CHANNEL_DOWN", "LATE_CHANNEL", "NO_CHANNEL"}:
        ok = [c for c, v in chans.items() if v["up"] and e.turn + v["delay"] <= p["deadline"]]
        d["channel"] = ok[0] if ok else None
    if "NO_EVIDENCE" in codes or (d["decision"] in ("DISSEMINATE", "QUALIFY") and not d["channel"]):
        d["decision"] = "ESCALATE" if e.can_escalate(pid)[0] else "WITHHOLD"
        d.update(confidence="none", channel=None, cited_evidence=[])
        notes.append("nothing reportable yet")
    d["gaps"] = "; ".join(n for n in notes if n) or d.get("gaps", "")
    d["rationale"] = ("stand-in revision after Blue's challenge: " + ", ".join(sorted(codes))) if codes else \
        "stand-in: first draft stood up to Blue's challenge"
    return d


def autoplay_turn(sess: Session, policy: str = "responsive", plan_items=None, products=None):
    e = sess.engine
    actor = "trainee(auto)"
    info = sess.begin_turn()
    naive = policy == "naive"
    own = plan_items if plan_items is not None else _own_plan(e, naive)
    critique, draft = None, None
    if naive:
        plan = sess.approve("own", "stand-in naive trainee: first listed option, no advisor", own, actor=actor)
    else:
        critique = sess.challenge_plan(own, "stand-in trainee: first feasible option for each PIR")
        if critique["concerns"] and plan_items is None:
            draft = sess.blue_alternative()
            plan = sess.approve("adopt_blue", "stand-in trainee: adopted Blue's alternative after its challenge "
                                              f"({', '.join(c['code'] for c in critique['concerns'])})", actor=actor)
        else:
            plan = sess.approve("own", "stand-in trainee: own plan stood up to Blue's challenge", own, actor=actor)
    red, results, narration = sess.resolve()
    decided, challenges = [], []
    for p in e.due_pirs():
        if e.closed(p["id"]):
            continue
        if products and p["id"] in products:
            d = dict(products[p["id"]])
            d.setdefault("pir", p["id"])
        else:
            d = _naive_draft(e, p["id"])
            if not naive:
                ch = sess.challenge_report(d)
                challenges.append({"pir": p["id"], "concerns": ch["concerns"], "mode": ch["mode"]})
                d = _revise(e, d, ch["concerns"])
        kw = {k: d.get(k) for k in ("confidence", "channel", "cited_evidence", "gaps", "assessment")
              if d.get(k) is not None}
        if d["decision"] in ("ESCALATE", "WITHHOLD"):
            kw = {"gaps": d.get("gaps", "")}
        decided.append(sess.product(p["id"], d["decision"], d.get("rationale") or f"stand-in ({policy}) decision",
                                    actor=actor, **kw))
    phase = sess.end_turn()
    return {"info": info, "coverage": info["coverage"], "own_plan": own, "critique": critique, "draft": draft,
            "plan": plan, "red": red, "results": results, "narration": narration, "challenges": challenges,
            "products": decided, "phase": phase}

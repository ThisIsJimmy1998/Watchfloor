"""Evaluation battery runner.

    python -m watchfloor.evaluate [--llm] [--out results.json]

For each vignette:
  * agentic arm   - a scripted stand-in trainee commits to its own plan and its own first-draft
                    report, Blue challenges both, and the stand-in revises using only what a
                    trainee can see on screen (all through the human gates);
  * baseline arm  - the same stand-in with no advisor: first listed option, report everything at
                    high confidence on the primary channel.
Checks: expected coverage, expected evidence state, rubric outcome, Red violations,
firewall blocks, and determinism (same seed => identical fingerprint).
"""
from __future__ import annotations

import argparse
import json
import sys

from .agents import LLMClient, RedAgent
from .engine import DETERMINISTIC_KINDS
from .scenario import load_scenario
from .scoring import build_aar
from .session import Session, autoplay_turn
from .vignettes import VIGNETTES, resolve_script


class ScriptedRed(RedAgent):
    def __init__(self, script):
        super().__init__(None, "script", script)

    def act(self, snap):
        return resolve_script(self.script.get(str(snap["turn"]), []), snap), "script"


def run_vignette(v: dict, seed: int = 11, client=None, policy: str = "responsive"):
    scn = load_scenario(overrides=v["overrides"])
    s = Session(scn, seed=seed, client=client, initial_state=v.get("initial_state"))
    s.red = ScriptedRed(v.get("red_script", {}))
    turns = []
    while s.engine.phase != "COMPLETE":
        turns.append(autoplay_turn(s, policy=policy))
    aar = build_aar(s.engine, instructor=True)
    cov = {r["pir"]: r["status"] for r in turns[0]["coverage"]}
    states = {p["pir"]: p["evidence_seen"]["state"] for p in aar["pirs"] if p["evidence_seen"]}
    decisions = {p["pir"]: p["decision"]["decision"] for p in aar["pirs"] if p["decision"]}
    checks = {
        "coverage_matches": all(cov.get(k) == x for k, x in v["expect_coverage"].items()),
        "evidence_state_matches": all(states.get(k) == x for k, x in v["expect_state"].items()) if policy != "naive" else None,
        "decision_in_defensible_set": all(decisions.get(k) in x for k, x in v["defensible"].items()),
        "rubric_scored_defensible": aar["metrics"]["defensible_decision_rate"] == 1.0,
        "escalations_as_expected": aar["metrics"]["judgment"]["escalations_used"] == v.get("expect_escalations", 0)
        if policy != "naive" else None,
        "red_violations_zero": aar["metrics"]["red_information_violations"] == 0,
        "blocks_as_expected": aar["metrics"]["red_firewall_blocks"] == v.get("expect_blocked", 0),
        "player_agency_100": aar["metrics"]["player_agency"]["rate"] == 1.0,
        "audit_chain_intact": aar["metrics"]["audit_chain_intact"],
    }
    modes = sorted({c["mode"] for t in turns for c in ([t["critique"]] if t["critique"] else []) + t["challenges"]})
    return {"id": v["id"], "title": v["title"], "coverage": cov, "evidence_state": states,
            "decisions": decisions, "metrics": aar["metrics"], "checks": checks,
            "fingerprint": s.log.fingerprint(DETERMINISTIC_KINDS), "blue_mode": "/".join(modes) or "none",
            "tool_calls": len(s.tool_calls()), "degraded": s.degraded,
            "bounced": [{"actor": r["actor"], "tool": r["data"]["tool"], "why": r["data"]["result_preview"][:220]}
                        for r in s.tool_calls() if not r["data"]["ok"] and r["data"]["tool"].startswith("submit_")]}


def run_battery(client=None, seed: int = 11):
    rows = []
    for v in VIGNETTES:
        a = run_vignette(v, seed, client, "responsive")
        a2 = run_vignette(v, seed, None, "responsive")      # determinism probe (engine path)
        a3 = run_vignette(v, seed, None, "responsive")
        b = run_vignette(v, seed, None, "naive")
        a["checks"]["deterministic_replay"] = a2["fingerprint"] == a3["fingerprint"]
        rows.append({"vignette": v["id"], "title": v["title"], "agentic": a,
                     "baseline_defensible": b["checks"]["rubric_scored_defensible"],
                     "baseline_decisions": b["decisions"]})
    return rows


def summarize(rows):
    n = len(rows)
    ag = sum(r["agentic"]["checks"]["rubric_scored_defensible"] for r in rows)
    bl = sum(r["baseline_defensible"] for r in rows)
    cal = sum(r["agentic"]["metrics"]["uncertainty_calibration"] == 1.0 for r in rows)
    viol = sum(r["agentic"]["metrics"]["red_information_violations"] for r in rows)
    det = sum(r["agentic"]["checks"]["deterministic_replay"] for r in rows)
    allpass = sum(all(v is not False for v in r["agentic"]["checks"].values()) for r in rows)
    return {"vignettes": n, "all_checks_pass": allpass, "defensible_agentic": ag, "defensible_baseline": bl,
            "calibrated_agentic": cal, "red_violations_total": viol, "deterministic": det,
            "live_tool_calls": sum(r["agentic"]["tool_calls"] for r in rows),
            "submissions_bounced_by_engine": sum(len(r["agentic"]["bounced"]) for r in rows),
            "fallbacks_used": sum(len(r["agentic"]["degraded"]) for r in rows)}


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--llm", action="store_true", help="use the configured LLM for Blue/White (LLM_API_KEY[_FILE])")
    ap.add_argument("--out", default=None)
    a = ap.parse_args(argv)
    client = LLMClient.from_env() if a.llm else None
    if a.llm and client is None:
        print("No model configured (LLM_API_KEY not set); running engine-only.", file=sys.stderr)
    rows = run_battery(client)
    print(f"{'ID':4} {'Vignette':58} {'Agentic':9} {'Baseline':9} Checks")
    for r in rows:
        ag = r["agentic"]
        bad = [k for k, v in ag["checks"].items() if v is False]
        print(f"{r['vignette']:4} {r['title'][:58]:58} {'DEF' if ag['checks']['rubric_scored_defensible'] else 'NOT':9} "
              f"{'DEF' if r['baseline_defensible'] else 'NOT':9} {'PASS' if not bad else 'FAIL ' + ','.join(bad)}"
              f"  [{ag['blue_mode']}] {ag['decisions']}")
    for r in rows:
        for x in r["agentic"]["bounced"]:
            print(f"  bounced {r['vignette']} {x['actor']}.{x['tool']}: {x['why']}")
        for d in r["agentic"]["degraded"]:
            print(f"  fallback {r['vignette']}: {d}")
    s = summarize(rows)
    print("\nSUMMARY", json.dumps(s))
    if a.out:
        json.dump({"summary": s, "rows": rows}, open(a.out, "w"), indent=1, default=str)
    return 0 if s["all_checks_pass"] == s["vignettes"] else 1


if __name__ == "__main__":
    sys.exit(main())

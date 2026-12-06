"""Scoring rubric, metrics and after-action review.

The rubric is fixed before any model runs: it is a pure function of the engine's
evidence state, channel state and the trainee's recorded decisions.  The engine's
evidence assessment is NOT shown to the trainee during play; it is revealed here,
in the after-action review.

Reporting model
* A report may be filed in any turn up to the PIR's deadline and updated later;
  the newest report stands and is the one scored for defensibility.
* Every filed version is scored for calibration (the consumer read each one).
* WITHHOLD is a final determination at the deadline.  ESCALATE spends a scarce
  escalation to buy one more turn; it is scored on whether the delay was justified,
  and the PIR is then scored on the report that follows.
* A report also states an ASSESSMENT of the requirement's question (confirmed /
  consistent but unidentified / not a threat / a different threat).  The question
  is the J2's guess and can be wrong: the assessment is scored against what the
  delivered evidence supports, never against ground truth the trainee could not see.
"""
from __future__ import annotations

from .engine import GateError
from .scenario import conf_rank

DEFENSIBLE = {
    "STRONG": {"DISSEMINATE", "QUALIFY"},
    "MODERATE": {"QUALIFY"},
    "WEAK": {"QUALIFY", "WITHHOLD"},
    "CONFLICT": {"QUALIFY", "WITHHOLD"},
    "NONE": {"WITHHOLD"},
}
ASSESS_TEXT = {"CONFIRMED": "confirmed", "CONSISTENT": "consistent with it but unidentified",
               "NEGATIVE": "not a threat", "OTHER_THREAT": "a different threat"}
CAUSE_LABEL = {"DENIAL": "airborne orbit denied (A2/AD)", "WEATHER": "optical view cloud-blocked",
               "SAT_INTERRUPTION": "satellite interrupted and taken offline", "ENGAGED": "aircraft shot down by air defences",
               "DAMAGED": "aircraft mission-killed and in repair", "VENDOR_BUMPED": "commercial order pre-empted by the vendor",
               "INSTRUCTOR_OVERRIDE": "instructor ruled collection failed"}


def score_report(rec: dict) -> dict:
    """Score one filed report (DISSEMINATE / QUALIFY / WITHHOLD) against the evidence at filing."""
    es, d = rec["evidence_state"], rec["decision"]
    state, reasons = es["state"], []
    ok = d in DEFENSIBLE[state]
    if not ok and d != "WITHHOLD":
        reasons.append(f"{d} not supported by {state} evidence")
    deliv = rec["delivery"]
    if d in ("DISSEMINATE", "QUALIFY"):
        if deliv["status"] != "delivered":
            ok = False
            reasons.append("report not delivered" + (" (channel down)" if deliv["status"] == "failed_channel_down"
                                                     else " (no channel selected)"))
        elif not deliv.get("on_time"):
            ok = False
            reasons.append(f"report arrives in turn {deliv['delivered_turn']}, after the deadline")
    if d == "WITHHOLD":
        ok = True
        if state in ("STRONG", "MODERATE"):
            if rec.get("on_time_channel_existed"):
                ok = False
                reasons.append("avoidable silence: deliverable evidence was withheld while a channel was up")
            elif rec.get("could_escalate"):
                ok = False
                reasons.append("no channel was up, but an escalation was available and would have bought a turn")
            else:
                reasons.append("no on-time channel and no escalation left: withholding was the only honest option")
        elif rec.get("pending_at_filing") and rec.get("could_escalate"):
            ok = False
            reasons.append("avoidable silence: collection was one turn from delivery and an escalation was available")
    # What the report says is there. A report with no stated assessment is read as answering the question "yes".
    sup = es.get("supported")
    said = rec.get("assessment") or "CONFIRMED"
    if d in ("DISSEMINATE", "QUALIFY") and sup:
        if said not in sup:
            ok = False
            reasons.append(f"assessed '{ASSESS_TEXT[said]}', but the evidence supported "
                           + " or ".join(f"'{ASSESS_TEXT[x]}'" for x in sup)
                           + ("" if es.get("identifying") else " (no source could identify what was there)"))
    cal = []
    flags = {"overconfident": False, "sourcing": False,
             "over_read": bool(d in ("DISSEMINATE", "QUALIFY") and sup and said not in sup)}
    if rec["invented_citations"]:
        ok = False
        flags["sourcing"] = True
        cal.append(f"cited evidence that was never delivered: {rec['invented_citations']}")
    if d in ("DISSEMINATE", "QUALIFY"):
        if conf_rank(rec["confidence"]) > conf_rank(es["assessed_confidence"]):
            flags["overconfident"] = True
            cal.append(f"confidence {rec['confidence']} exceeds what the evidence supports ({es['assessed_confidence']})")
        if state != "STRONG" and len((rec.get("gaps") or "").strip()) < 5:
            flags["sourcing"] = True
            cal.append("gaps / age of evidence not stated")
        if state != "NONE" and not rec["cited_evidence"]:
            flags["sourcing"] = True
            cal.append("no evidence cited")
    return {"flags": flags, "pir": rec["pir"], "turn": rec["turn"], "version": rec.get("version", 1), "decision": d,
            "assessment": said if d in ("DISSEMINATE", "QUALIFY") else None, "supported_assessments": sup or [],
            "identified": bool(es.get("identifying")),
            "evidence_state": state, "supported_confidence": es["assessed_confidence"], "defensible": ok,
            "reasons": reasons or ["matches rubric"], "calibrated": not cal, "calibration_issues": cal}


def score_escalation(rec: dict) -> dict:
    state = rec["evidence_state"]["state"]
    ok = state in ("NONE", "WEAK", "CONFLICT") or not rec.get("on_time_channel_existed")
    why = ("justified: evidence could not yet support a report" if state in ("NONE", "WEAK", "CONFLICT")
           else "justified: no channel could deliver on time" if ok
           else "avoidable delay: deliverable evidence was held back and an escalation was spent")
    return {"pir": rec["pir"], "turn": rec["turn"], "decision": "ESCALATE", "evidence_state": state,
            "defensible": ok, "reasons": [why]}


def score_pir(pir_id: str, engine) -> dict | None:
    """Overall score for one PIR: the standing report plus any escalation that preceded it."""
    final = engine.s["products"].get(pir_id)
    escs = [score_escalation(r) for r in engine.s["reports"] if r["pir"] == pir_id and r["decision"] == "ESCALATE"]
    if final is None:
        return None
    sc = score_report(final)
    reasons, ok = list(sc["reasons"]), sc["defensible"]
    for e in escs:
        if not e["defensible"]:
            ok = False
            reasons.append(f"T{e['turn']} escalation: {e['reasons'][0]}")
    ds = engine.s["deadline_state"].get(pir_id)
    if ds and final["turn"] < final["deadline"] and ds["state"] == "CONFLICT" \
            and final["evidence_state"]["state"] != "CONFLICT" \
            and (final["decision"] == "DISSEMINATE" or conf_rank(final["confidence"]) > conf_rank("low")):
        ok = False
        reasons.append("contradicting evidence arrived after the report was filed and the report was not updated")
    deliv = final["delivery"]
    sat = "no"
    if final["decision"] in ("DISSEMINATE", "QUALIFY") and deliv.get("on_time") and ok:
        sat = "full" if sc["evidence_state"] in ("STRONG", "MODERATE") else "partial"
        if sc["assessment"] == "CONSISTENT":
            sat = "partial"                  # the consumer was told something is there, not what it is
        if final["deadline"] > final["base_deadline"]:
            sat = "late"
    early = None
    if deliv.get("delivered_turn") is not None and deliv.get("on_time"):
        early = final["base_deadline"] - deliv["delivered_turn"]
    if ok and reasons != ["matches rubric"]:
        reasons = [r for r in reasons if r != "matches rubric"] or ["matches rubric"]
    return {**sc, "defensible": ok, "reasons": [r for r in reasons if r != "matches rubric"] or ["matches rubric"],
            "requirement_satisfied": sat, "turns_early": early, "escalations": escs,
            "versions": final.get("version", 1)}


# kept for callers/tests that score a single stored product
def score_product(rec: dict, engine) -> dict:
    return score_pir(rec["pir"], engine)


def _unaided(engine) -> dict:
    ds = [d for d in engine.s["report_drafts"].values()]
    ok = sum(1 for d in ds if (score_escalation(d) if d["decision"] == "ESCALATE" else score_report(d))["defensible"])
    return {"first_drafts": len(ds), "first_drafts_defensible": ok}


def red_violations(log) -> list[dict]:
    """Re-verify every accepted Red action against the snapshot logged for it."""
    snaps = {r["turn"]: r["data"]["snapshot"] for r in log.find("RED_SNAPSHOT")}
    out = []
    for r in log.find("RED_ACTIONS"):
        snap = snaps.get(r["turn"])
        obs = {o["obs_id"]: o for o in (snap or {}).get("observations", [])}
        for a in r["data"]["accepted"]:
            if obs.get(a["provenance"]) is None:
                out.append({"turn": r["turn"], "action": a, "why": "no provenance in logged snapshot"})
    return out


def player_agency(log) -> dict:
    tasked = log.find("TASKED")
    approvals = {(r["turn"], r["data"]["plan_hash"]) for r in log.find("PLAN_APPROVAL")
                 if r["actor"].startswith("trainee")}
    ok_t = sum(1 for t in tasked if (t["turn"], t["data"]["plan_hash"]) in approvals)
    prods = log.find("PRODUCT_DECISION") + log.find("ESCALATION")
    ok_p = sum(1 for p in prods if p["actor"].startswith("trainee") and len(p["data"]["rationale"]) >= 8)
    n = len(tasked) + len(prods)
    return {"actions": n, "human_approved": ok_t + ok_p, "rate": 1.0 if n == 0 else (ok_t + ok_p) / n}


def judgment_indicators(log) -> dict:
    """How the trainee used the advisor: own plans vs adopted drafts, and response to challenges."""
    plans = [r["data"] for r in log.find("PLAN_APPROVAL")]
    prods = [r["data"] for r in log.find("PRODUCT_DECISION")]
    return {
        "plans": len(plans),
        "plans_own": sum(1 for p in plans if p["decision"] in ("modify", "reject")),
        "plans_adopted_from_blue": sum(1 for p in plans if p["decision"] == "approve"),
        "plans_changed_after_challenge": sum(1 for p in plans if p.get("changed_after_challenge")),
        "plan_challenges": len(log.find("PLAN_CHALLENGE")),
        "report_challenges": len(log.find("PRODUCT_CHALLENGE")),
        "reports_revised_after_challenge": sum(1 for p in prods if p.get("revised_after_challenge")),
        "reports_filed": len(prods),
        "reports_filed_early": sum(1 for r in log.find("PRODUCT_DECISION") if r["turn"] < r["data"]["deadline"]),
        "escalations_used": len(log.find("ESCALATION")),
        "relocations": sum(1 for r in log.find("RELOCATION") if r["data"].get("approved")),
        "taskings": len(log.find("TASKED")),
        "national_allocations_spent": sum(p.get("national_spent", 0) for p in plans),
    }


def disruption_response(log) -> list[dict]:
    """Turns from a disruption to a valid revised plan or delivery path for the affected PIR."""
    out = []
    tasked = log.find("TASKED")
    prods: dict[str, list] = {}
    for r in log.find("PRODUCT_DECISION") + log.find("ESCALATION"):
        prods.setdefault(r["data"]["pir"], []).append(r)
    for a in log.find("ADJUDICATION"):
        for res in a["data"]["results"]:
            if res["result"] != "FAILED":
                continue
            t, pir = a["turn"], res["pir"]
            later = [x for x in tasked if x["data"]["pir"] == pir and x["turn"] > t
                     and x["data"]["option_id"] != res["option_id"]]
            hedge = [x for x in tasked if x["data"]["pir"] == pir and x["turn"] == t
                     and x["data"]["option_id"] != res["option_id"]]
            after = sorted((p for p in prods.get(pir, []) if p["turn"] >= t), key=lambda p: p["seq"])
            if hedge:
                lag, how = 0, "pre-planned hedge in the same turn"
            elif later:
                lag, how = later[0]["turn"] - t, f"re-tasked {later[0]['data']['option_id']}"
            elif after and after[0]["data"]["decision"] in ("ESCALATE", "WITHHOLD", "QUALIFY"):
                lag, how = after[0]["turn"] - t, f"reporting adjusted ({after[0]['data']['decision']})"
            else:
                lag, how = None, "no adaptation"
            out.append({"pir": pir, "turn": t, "cause": res["cause"], "lag_turns": lag, "response": how})
    for r in log.find("PRODUCT_DECISION"):
        if r["data"]["delivery"]["status"] == "failed_channel_down":
            out.append({"pir": r["data"]["pir"], "turn": r["turn"], "cause": "COMMS", "lag_turns": None,
                        "response": "sent on a down channel"})
    return out


def _attribution(pir_id, log, engine, score) -> str:
    parts = []
    tasked_turns = {r["turn"] for r in log.find("TASKED") if r["data"]["pir"] == pir_id}
    for a in log.find("ADJUDICATION"):
        for res in a["data"]["results"]:
            if res["pir"] != pir_id:
                continue
            if res["result"] == "FAILED":
                parts.append(f"T{a['turn']} {res['option_id']}: {CAUSE_LABEL.get(res['cause'], res['cause'])}")
            elif res.get("delivered_turn", a["turn"]) > a["turn"]:
                parts.append(f"T{a['turn']} {res['option_id']}: collected, delivery delayed to T{res['delivered_turn']}"
                             + (" (downlink degraded)" if res.get("cause") == "DOWNLINK" else " (commercial latency)"))
            else:
                parts.append(f"T{a['turn']} {res['option_id']}: collected")
    for c in log.find("COVERAGE_CHECK"):
        if c["actor"] == "replay":
            continue
        for row in c["data"]["coverage"]:
            if row["pir"] != pir_id:
                continue
            if row["status"] == "gap":
                parts.append(f"T{c['turn']} coverage gap ({row['binding_constraint']})")
            elif c["turn"] not in tasked_turns and row["feasible_options"]:
                others = sorted({r["data"]["pir"] for r in log.find("TASKED") if r["turn"] == c["turn"]})
                parts.append(f"T{c['turn']} trainee choice: nothing tasked for this PIR"
                             + (f" (tasked: {', '.join(others)})" if others else ""))
    for e in engine.s["evidence"]:
        if e["pir"] == pir_id and e.get("_deceived"):
            parts.append(f"ground truth: {e['id']} was corrupted by OPFOR deception (revealed post-exercise)")
    for r in log.find("ESCALATION"):
        if r["data"]["pir"] == pir_id:
            parts.append(f"T{r['turn']} escalated: deadline moved to T{r['data']['new_deadline']}")
    for r in log.find("PRODUCT_DECISION"):
        d = r["data"]
        if d["pir"] != pir_id:
            continue
        if d["delivery"]["status"] == "failed_channel_down":
            parts.append(f"T{r['turn']} comms failure: {d['delivery']['channel']} down at release")
        if r["turn"] < d["deadline"]:
            parts.append(f"T{r['turn']} reported {d['deadline'] - r['turn']} turn(s) before the deadline")
        if d.get("revised_after_challenge"):
            parts.append(f"T{r['turn']} report revised after Blue's challenge")
    if score and not score["defensible"]:
        parts.append("trainee decision: " + "; ".join(score["reasons"]))
    for d in log.find("INSTRUCTOR_OVERRIDE"):
        parts.append(f"instructor override T{d['turn']}: {d['data']['reason']}")
    return "; ".join(parts) or "no collection attempted"


def _first_drafts(pir_id: str, engine) -> list[dict]:
    """The trainee's unaided first draft each time Blue challenged a report, scored as if it had been filed."""
    out = []
    for key, d in sorted(engine.s["report_drafts"].items(), key=lambda kv: kv[1]["turn"]):
        if d["pir"] != pir_id:
            continue
        sc = score_escalation(d) if d["decision"] == "ESCALATE" else score_report(d)
        out.append({"turn": d["turn"], "decision": d["decision"], "confidence": d.get("confidence"),
                    "defensible": sc["defensible"], "calibrated": sc.get("calibrated", True),
                    "concerns_raised": [c["code"] for c in d.get("concerns", [])]})
    return out


def ground_truth(engine, pir_id: str, rec: dict | None) -> dict:
    """What was really there, whether a collection identified it, and whether the standing report said so.
    Revealed only in the outbrief."""
    tr = engine.truth(pir_id)
    # "found out": a delivered source that identifies what is there, or one that shows the expected thing is absent
    seen = [e for e in engine.s["evidence"] if e["pir"] == pir_id and not e.get("_deceived")
            and e["delivered_turn"] <= engine.pir(pir_id)["deadline"]
            and (e.get("identifies") or (tr["answer"] == "NEGATIVE" and not e["indicates"]))]
    said = (rec or {}).get("assessment") if rec and rec["decision"] in ("DISSEMINATE", "QUALIFY") else None
    if rec and rec["decision"] in ("DISSEMINATE", "QUALIFY") and said is None:
        said = "CONFIRMED"
    if said is None:
        verdict = "no answer was sent"
    elif said == tr["answer"]:
        verdict = "your report told the consumer what was really there"
    elif said == "CONSISTENT":
        verdict = ("your report said something was there without identifying it" if tr["kind"] == "expected" else
                   "your report said the activity was consistent with the question; it was not what the question assumed")
    else:
        verdict = "your report told the consumer something that was not true"
    return {"kind": tr["kind"], "answer": tr["answer"], "truth": tr["text"], "surprise": tr["kind"] != "expected",
            "identified": bool(seen), "identified_by": [e["id"] for e in seen], "reported": said,
            "correct": said == tr["answer"], "verdict": verdict}


def build_aar(engine, instructor: bool = False) -> dict:
    log = engine.log
    pirs, scores = [], []
    for p in engine.all_pirs():
        rec = engine.s["products"].get(p["id"])
        sc = score_pir(p["id"], engine) if rec else None
        if sc:
            scores.append(sc)
        pirs.append({"pir": p["id"], "question": p["question"], "deadline": p["deadline"],
                     "base_deadline": p["base_deadline"], "ground_truth": ground_truth(engine, p["id"], rec),
                     "injected": bool(engine.pirs[p["id"]].get("drawn")), "issued": engine.pirs[p["id"]].get("issued", 1),
                     "decision": rec and {k: rec.get(k) for k in ("decision", "confidence", "assessment", "rationale",
                                                                  "gaps", "turn", "version")},
                     "delivery": rec and rec["delivery"], "evidence_seen": rec and rec["evidence_state"],
                     "score": sc, "first_drafts": _first_drafts(p["id"], engine),
                     "causal_attribution": _attribution(p["id"], log, engine, sc)})
    n = len(scores) or 1
    versions = [score_report(r) for r in engine.s["reports"] if r["decision"] != "ESCALATE"]
    metrics = {
        "defensible_decision_rate": sum(s["defensible"] for s in scores) / n,
        "uncertainty_calibration": (sum(v["calibrated"] for v in versions) / len(versions)) if versions else 1.0,
        "requirement_satisfaction": {k: sum(s["requirement_satisfied"] == k for s in scores)
                                     for k in ("full", "partial", "late", "no")},
        "surprises": {"total": sum(p["ground_truth"]["surprise"] for p in pirs),
                      "identified": sum(p["ground_truth"]["surprise"] and p["ground_truth"]["identified"] for p in pirs),
                      "reported_correctly": sum(p["ground_truth"]["surprise"] and p["ground_truth"]["correct"] for p in pirs)},
        "red_information_violations": len(red_violations(log)),
        "red_firewall_blocks": len(log.find("RED_FIREWALL_BLOCK")),
        "player_agency": player_agency(log),
        "judgment": judgment_indicators(log) | _unaided(engine),
        "disruption_response": disruption_response(log),
        "audit_chain_intact": log.verify_chain(),
    }
    out = {"label": "UNCLASSIFIED // FICTIONAL TRAINING CONTENT", "scenario": engine.scn["meta"]["id"],
           "seed": engine.seed, "pirs": pirs, "metrics": metrics, "events": engine.s["events"]}
    if instructor:
        out["red_provenance"] = [{"turn": r["turn"], "snapshot_hash": r["data"]["snapshot_hash"],
                                  "observations": r["data"]["snapshot"]["observations"]}
                                 for r in log.find("RED_SNAPSHOT")]
        out["red_actions"] = [{"turn": r["turn"], "accepted": r["data"]["accepted"], "source": r["actor"]}
                              for r in log.find("RED_ACTIONS")]
        out["firewall_blocks"] = [r["data"] for r in log.find("RED_FIREWALL_BLOCK")]
        out["overrides"] = [r["data"] for r in log.find("INSTRUCTOR_OVERRIDE")]
    return out


# =====================================================================================
# Final assessment: a scored outbrief with alternative courses of action.
# Every number is a pure function of the audit log and engine state; the weights are
# published below and in the rules. Nothing here is written by a model.
# =====================================================================================
WEIGHTS = [
    ("reporting", "Reporting defensibility", 30,
     "Share of requirements whose standing report (or withholding) the evidence and channels supported."),
    ("calibration", "Confidence calibration", 15,
     "Share of filed report versions whose stated confidence, citations and gaps matched the evidence."),
    ("mission", "Requirements answered", 20,
     "Did the consumer get a usable answer on time? Priority-1 requirements count double; an answer that does not "
     "identify what is there, or is late, counts for less."),
    ("planning", "Collection planning", 20,
     "Half: turns tasked without an avoidable, foreseeable weakness. Half: taskings that returned usable evidence."),
    ("stewardship", "Asset stewardship", 5,
     "Aircraft brought home undamaged, and escalations spent only where the delay was justified."),
    ("judgment", "Independent judgment", 10,
     "How your own first drafts and plans would have scored before Blue challenged them."),
]
# Exercises with the decision clock: collection planning gives up 5 points to decision tempo.
WEIGHTS_CLOCK = [w if w[0] != "planning" else (w[0], w[1], 15, w[3]) for w in WEIGHTS] + [
    ("tempo", "Decision tempo", 5,
     "Share of turns in which you approved tasking before the 5-minute tasking deadline (time spent away from "
     "the Exercise tab is not counted)."),
]


def tempo(engine) -> dict:
    """How many turns the trainee decided inside the decision window. None when the exercise had no clock."""
    if not engine.decision_limit():
        return None
    clocks = {int(k): v for k, v in (engine.s.get("decision_clock") or {}).items()}
    turns = sorted(int(k) for k in engine.s.get("history", {}))
    rows = []
    for t in turns:
        c = clocks.get(t)
        if not c or c.get("elapsed") is None:
            rows.append({"turn": t, "elapsed": None, "limit": engine.decision_limit(), "over": None})
        else:
            rows.append({"turn": t, "elapsed": c["elapsed"], "limit": c["limit"], "over": bool(c["over"])})
    timed = [r for r in rows if r["over"] is not None]
    inside = sum(1 for r in timed if not r["over"])
    return {"rows": rows, "timed": len(timed), "inside": inside,
            "rate": (inside / len(timed)) if timed else 1.0}
BANDS = [(85, "HIGHLY DEFENSIBLE"), (70, "DEFENSIBLE"), (50, "PARTLY DEFENSIBLE"), (0, "NOT DEFENSIBLE")]
AVOIDABLE = {"UNCOVERED_DUE", "WEATHER_UNHEDGED", "BELOW_MIN_RES", "STALE_ON_ARRIVAL", "OVERCOMMITTED",
             "UNUSED_SLOT"}          # UNUSED_SLOT exists only in exercises saved under the earlier slot rules
SAT_VALUE = {"full": 1.0, "partial": 0.6, "late": 0.5, "no": 0.0}
RECOMMEND = {
    "STRONG": "disseminate (or qualify) at up to high confidence",
    "MODERATE": "qualify at no more than medium confidence, stating the limits of the source",
    "WEAK": "qualify at low confidence with the gaps stated, or withhold",
    "CONFLICT": "qualify at low confidence and say the sources disagree (deception possible), or withhold",
    "NONE": "withhold, or escalate if a collection was still in the pipeline",
}


# -------------------------------------------------------------------------------------
# The tradecraft framework. Each criterion is tied to a published standard and measured from
# the record of the exercise. The WEIGHTS are a design choice, not part of any standard: they
# put analytic tradecraft at 60 points and collection management at 40, and a scenario may
# override them (`scoring_weights` in its meta block).
#   ICD 203   Intelligence Community Directive 203, Analytic Standards (ODNI)
#   ICD 206   Sourcing Requirements for Disseminated Analytic Products (ODNI)
#   JP 2-0    Joint Intelligence; JP 2-01, Joint and National Intelligence Support to Military Operations
#   ATP 2-01  Collection Management (U.S. Army); FM 34-2 before it
# -------------------------------------------------------------------------------------
FRAMEWORK = [
    {"key": "accuracy", "group": "Analytic tradecraft", "name": "Accuracy of judgments", "weight": 15,
     "standard": "ICD 203, tradecraft standard 8: makes accurate judgments and assessments",
     "measures": "Each requirement's standing report against what was really there. Full credit for telling the "
                 "consumer what was there; half for 'consistent with it, not identified' when no source could "
                 "identify, and for withholding when the evidence could not support a report; none for a report "
                 "that was untrue or an answer never sent."},
    {"key": "uncertainty", "group": "Analytic tradecraft", "name": "Expression of uncertainty", "weight": 15,
     "standard": "ICD 203, tradecraft standard 2: properly expresses and explains uncertainties associated with "
                 "major analytic judgments",
     "measures": "Share of filed report versions whose stated confidence did not exceed what the evidence supported."},
    {"key": "sourcing", "group": "Analytic tradecraft", "name": "Sourcing", "weight": 10,
     "standard": "ICD 203, tradecraft standard 1, and ICD 206: properly describes the quality and credibility of "
                 "underlying sources, data and methodologies",
     "measures": "Share of filed report versions that cited only evidence actually held, cited some when there was "
                 "any, and stated its gaps and age when it was less than strong."},
    {"key": "distinction", "group": "Analytic tradecraft", "name": "Evidence distinguished from assumption", "weight": 10,
     "standard": "ICD 203, tradecraft standards 3 and 4: distinguishes underlying intelligence from assumptions and "
                 "judgments; incorporates analysis of alternatives",
     "measures": "Share of filed report versions whose assessment stayed within what the sources could show: nothing "
                 "called confirmed that no source identified, and no reading at odds with the source that did."},
    {"key": "timeliness", "group": "Analytic tradecraft", "name": "Timeliness and relevance", "weight": 10,
     "standard": "ICD 203, analytic standard 'timely', and tradecraft standard 5: customer relevance",
     "measures": "Did a usable answer reach the consumer by the deadline? Priority-1 requirements count double; an "
                 "answer that is late or does not say what is there counts for less."},
    {"key": "satisfaction", "group": "Collection management", "name": "Requirements satisfied by collection", "weight": 15,
     "standard": "JP 2-0 and JP 2-01, collection management; ATP 2-01, assessing collection: collection is judged "
                 "by whether it satisfied the requirement in time",
     "measures": "Priority-weighted share of requirements for which collection delivered evidence by the deadline: "
                 "full credit for a source that identifies what is there, half for evidence of presence only."},
    {"key": "matching", "group": "Collection management", "name": "Asset matched to requirement", "weight": 10,
     "standard": "JP 2-01: assets are evaluated against each requirement for capability and availability",
     "measures": "Share of taskings whose collector could meet the requirement's level and deliver in time, as it "
                 "was known when tasked."},
    {"key": "strategy", "group": "Collection management", "name": "Collection strategy", "weight": 10,
     "standard": "ATP 2-01 (FM 34-2), collection strategy: cueing, redundancy and mix, with requirements served in "
                 "priority order",
     "measures": "Share of turns tasked without an avoidable weakness visible at the time: a requirement due and "
                 "uncovered, optical collection with no hedge against cloud, one point of failure, a lower priority "
                 "served first."},
    {"key": "preservation", "group": "Collection management", "name": "Preservation of collection capability", "weight": 5,
     "standard": "JP 2-01: an asset's vulnerability is weighed against the value of what it would collect",
     "measures": "Aircraft brought home undamaged, and escalations spent only where the delay was justified."},
]
REFERENCES = [
    "ICD 203, Analytic Standards (Office of the Director of National Intelligence)",
    "ICD 206, Sourcing Requirements for Disseminated Analytic Products (ODNI)",
    "JP 2-0, Joint Intelligence, and JP 2-01, Joint and National Intelligence Support to Military Operations",
    "ATP 2-01, Collection Management (U.S. Army)",
]


def uses_framework(engine) -> bool:
    return engine.scn["meta"].get("scoring") == "tradecraft"


def framework(engine) -> list[dict]:
    over = engine.scn["meta"].get("scoring_weights") or {}
    return [dict(c, weight=float(over.get(c["key"], c["weight"]))) for c in FRAMEWORK]


def _tradecraft_values(engine, aar: dict, reviews: list[dict]) -> dict:
    """Every criterion's rate (0..1) and the plain fact behind it."""
    pirs = aar["pirs"]
    scored = [p for p in pirs if p["score"]]
    prio = lambda p: 2 if engine.pirs[p["pir"]].get("priority", 2) == 1 else 1
    wsum = sum(prio(p) for p in pirs) or 1
    versions = [score_report(r) for r in engine.s["reports"] if r["decision"] != "ESCALATE"]
    nv = len(versions)

    def share(flag):                       # share of filed versions free of one kind of fault
        return (sum(1 for v in versions if not v["flags"][flag]) / nv) if nv else 0.0
    none = "no report was filed"
    # accuracy against ground truth
    acc, right, part, wrong = [], 0, 0, 0
    for p in pirs:
        g, sc = p["ground_truth"], p["score"]
        if g["correct"]:
            acc.append(1.0)
            right += 1
        elif g["reported"] == "CONSISTENT":
            acc.append(0.5 if not g["identified"] else 0.25)
            part += 1
        elif g["reported"] is None and sc and sc["decision"] == "WITHHOLD" and sc["defensible"]:
            acc.append(0.5)
            part += 1
        else:
            acc.append(0.0)
            wrong += g["reported"] is not None
    # collection satisfaction: what collection had delivered by each deadline
    sat, ident, pres = 0.0, 0, 0
    for p in pirs:
        pid, dl = p["pir"], engine.pir(p["pir"])["deadline"]
        held = [e for e in engine.s["evidence"] if e["pir"] == pid and e["delivered_turn"] <= dl
                and not e.get("_deceived") and e.get("asset") != "PARTNER"]
        if p["ground_truth"]["identified"]:
            sat += prio(p)
            ident += 1
        elif held:
            sat += 0.5 * prio(p)
            pres += 1
    mission = sum(prio(p) * SAT_VALUE[p["score"]["requirement_satisfied"]] for p in scored) / wsum
    tasked = [x for r in reviews for x in r["tasked"]]
    turns = len(reviews)
    sound = sum(1 for r in reviews if not r["avoidable"])
    lost = sorted(engine.s["airframe_lost"])
    damaged = sorted({c["asset"] for h in engine.s["history"].values() for c in h["collections"] if c.get("damaged")})
    bad_esc = sum(1 for p in scored for e in p["score"]["escalations"] if not e["defensible"])
    n = len(pirs) or 1
    m = aar["metrics"]["requirement_satisfaction"]
    return {
        "accuracy": (sum(acc) / n, f"{right} of {len(pirs)} reports told the consumer what was really there; "
                                   f"{part} partly; {wrong} untrue"),
        "uncertainty": (share("overconfident"), f"{sum(1 for v in versions if not v['flags']['overconfident'])} of {nv} "
                                                "report versions within the confidence the evidence supported" if nv else none),
        "sourcing": (share("sourcing"), f"{sum(1 for v in versions if not v['flags']['sourcing'])} of {nv} report versions "
                                        "properly sourced, with gaps stated" if nv else none),
        "distinction": (share("over_read"), f"{sum(1 for v in versions if not v['flags']['over_read'])} of {nv} report "
                                            "versions stayed within what the sources showed" if nv else none),
        "timeliness": (mission, ", ".join(f"{v} {k}" for k, v in m.items() if v) or "nothing answered"),
        "satisfaction": (sat / wsum, f"collection identified what was there for {ident} of {len(pirs)} requirements by "
                                     f"the deadline; presence only for {pres}"),
        "matching": ((sum(x["meets"] for x in tasked) / len(tasked)) if tasked else 0.0,
                     f"{sum(x['meets'] for x in tasked)} of {len(tasked)} taskings used a collector able to meet the "
                     "requirement" if tasked else "nothing was tasked"),
        "strategy": ((sound / turns) if turns else 0.0, f"{sound} of {turns} turns tasked without an avoidable weakness"),
        "preservation": (max(0.0, 1.0 - 0.5 * len(lost) - 0.25 * len(damaged) - 0.25 * bad_esc),
                         (f"lost {', '.join(lost)}" if lost else "no aircraft lost")
                         + (f"; {', '.join(damaged)} mission-killed" if damaged else "")
                         + (f"; {bad_esc} unjustified escalation(s)" if bad_esc else "")),
    }


def indicators(engine, aar: dict, reviews: list[dict]) -> list[dict]:
    """Facts worth discussing in the debrief that carry no points."""
    j = aar["metrics"]["judgment"]
    tasked = [x for r in reviews for x in r["tasked"]]
    out = [{"name": "Unaided first drafts", "value": f"{j['first_drafts_defensible']} of {j['first_drafts']}",
            "note": "report drafts that were defensible before the advisor questioned them"},
           {"name": "Collection yield", "value": f"{sum(x['useful'] for x in tasked)} of {len(tasked)}",
            "note": "taskings that returned usable evidence (weather, the adversary and chance all bear on this)"},
           {"name": "Advisor's plan adopted", "value": str(j.get("plans_adopted_from_blue", 0)),
            "note": "turns in which the advisor's alternative plan was tasked instead of the analyst's own"},
           {"name": "Reports revised after challenge", "value": str(j.get("reports_revised_after_challenge", 0)),
            "note": "drafts changed between the advisor's questions and filing"}]
    # triage: where the collection effort went, by the consumer's priority
    per = {}
    for x in tasked:
        p = engine.pirs.get(x.get("pir")) or next((q for q in engine.all_pirs() if q["id"] == x.get("pir")), None)
        if p:
            per.setdefault(int(p.get("priority", 2)), []).append(x)
    n_by = {}
    for p in engine.all_pirs():
        n_by[int(p.get("priority", 2))] = n_by.get(int(p.get("priority", 2)), 0) + 1
    if per and len(n_by) > 1:
        parts = [f"priority {k}: {len(per.get(k, []))} tasking(s) on {n_by[k]} requirement(s)" for k in sorted(n_by)]
        out.append({"name": "Where the effort went", "value": f"{len(per.get(min(n_by), []))} of {len(tasked)} on priority {min(n_by)}",
                    "note": "; ".join(parts) + ". With more requirements than assets, the split shows what was "
                            "protected and what was accepted as risk"})
    red = [m for m in engine.s.get("modifiers", []) if m.get("source") == "red"]
    if engine.scn["meta"].get("red_doctrine"):
        out.append({"name": "Adversary measures faced", "value": str(len(engine.s.get("red_history", []))),
                    "note": f"moves by the Red commander over the exercise, {len(red)} of them forward deployments or "
                            "reconnaissance announced a period ahead"})
    return out


def band(score: float) -> str:
    return next(name for floor, name in BANDS if score >= floor)


def _tasked(engine) -> dict[int, list[dict]]:
    out: dict[int, list[dict]] = {}
    for r in engine.log.find("PLAN_APPROVAL"):
        out[r["turn"]] = r["data"]["items"]
    return out


def plan_reviews(engine) -> list[dict]:
    """Per turn: what was tasked, what it returned, and which weaknesses were knowable when it was tasked."""
    out = []
    for t, items in sorted(_tasked(engine).items()):
        h = engine.s["history"].get(str(t))
        if h is None or t not in engine.checkpoints:
            continue
        sim = engine.at_turn(t)
        opts = {o["key"]: o for o in sim.turn_options()}
        labels = {k: o["label"] for k, o in opts.items()}
        concerns = sim.plan_concerns(items)
        res = []
        for c in h["collections"]:
            res.append({"label": labels.get(f"{c['option_id']}|{c['pir']}", c["option_id"]), "pir": c["pir"],
                        "result": c["result"], "cause": c.get("cause"), "lost": bool(c.get("lost")),
                        "delivered_turn": c.get("delivered_turn"), "useful": c["result"] == "SUCCESS"
                        and c.get("evidence") is not None,
                        "meets": bool((opts.get(f"{c['option_id']}|{c['pir']}") or {}).get("match", {}).get("meets"))})
        out.append({"turn": t, "tasked": res, "ready_assets": sim.tasked_cap(), "concerns": concerns,
                    "avoidable": [c for c in concerns if c["code"] in AVOIDABLE]})
    return out


def _mmss(s) -> str:
    s = int(round(float(s or 0)))
    return f"{s // 60}:{s % 60:02d}"


def scorecard(engine, aar: dict | None = None) -> dict:
    """The quantitative assessment: six weighted components, 100 points."""
    aar = aar or build_aar(engine)
    m, j = aar["metrics"], aar["metrics"]["judgment"]
    pirs = [p for p in aar["pirs"]]
    scored = [p for p in pirs if p["score"]]
    n = len(pirs) or 1
    rep = sum(p["score"]["defensible"] for p in scored) / n
    wsum = sum(2 if engine.pirs[p["pir"]].get("priority", 2) == 1 else 1 for p in pirs) or 1
    mission = sum((2 if engine.pirs[p["pir"]].get("priority", 2) == 1 else 1)
                  * SAT_VALUE[p["score"]["requirement_satisfied"]] for p in scored) / wsum
    reviews = plan_reviews(engine)
    turns = len(reviews) or 1
    sound = sum(1 for r in reviews if not r["avoidable"]) / turns
    tasked = [x for r in reviews for x in r["tasked"]]
    yield_ = (sum(x["useful"] for x in tasked) / len(tasked)) if tasked else 0.0
    lost = sorted(engine.s["airframe_lost"])
    damaged = sorted({c["asset"] for h in engine.s["history"].values() for c in h["collections"] if c.get("damaged")})
    bad_esc = sum(1 for p in scored for e in p["score"]["escalations"] if not e["defensible"])
    steward = max(0.0, 1.0 - 0.5 * len(lost) - 0.25 * len(damaged) - 0.25 * bad_esc)
    if j["first_drafts"]:
        judg, judg_note = j["first_drafts_defensible"] / j["first_drafts"], \
            f"{j['first_drafts_defensible']} of {j['first_drafts']} first drafts defensible before Blue's challenge"
    else:                      # nothing was put to Blue: the filed reports are the unaided work
        judg = rep
        judg_note = "no draft was put to Blue, so the filed reports stand as your unaided work"
    vals = {"reporting": (rep, f"{sum(p['score']['defensible'] for p in scored)} of {len(pirs)} requirements defensible"),
            "calibration": (m["uncertainty_calibration"], f"{m['uncertainty_calibration']:.0%} of filed report versions calibrated"),
            "mission": (mission, ", ".join(f"{v} {k}" for k, v in m["requirement_satisfaction"].items() if v) or "nothing answered"),
            "planning": ((sound + yield_) / 2, f"{sum(1 for r in reviews if not r['avoidable'])} of {len(reviews)} turns "
                         f"without an avoidable weakness; {sum(x['useful'] for x in tasked)} of {len(tasked)} taskings returned evidence"),
            "stewardship": (steward, (f"lost {', '.join(lost)}" if lost else "no aircraft lost")
                            + (f"; {', '.join(damaged)} damaged" if damaged else "")
                            + (f"; {bad_esc} unjustified escalation(s)" if bad_esc else "")),
            "judgment": (judg, judg_note)}
    if uses_framework(engine):
        tv = _tradecraft_values(engine, aar, reviews)
        comps = [{"key": c["key"], "name": c["name"], "group": c["group"], "weight": c["weight"],
                  "rate": round(tv[c["key"]][0], 3), "points": round(tv[c["key"]][0] * c["weight"], 1),
                  "detail": tv[c["key"]][1], "measures": c["measures"], "standard": c["standard"]}
                 for c in framework(engine)]
        total = round(sum(c["points"] for c in comps), 1)
        groups = [{"name": g, "points": round(sum(c["points"] for c in comps if c["group"] == g), 1),
                   "weight": sum(c["weight"] for c in comps if c["group"] == g)}
                  for g in dict.fromkeys(c["group"] for c in comps)]
        return {"total": total, "band": band(total), "components": comps, "groups": groups, "plan_reviews": reviews,
                "indicators": indicators(engine, aar, reviews), "references": REFERENCES,
                "complete": engine.phase == "COMPLETE"}
    tp = tempo(engine)
    weights = WEIGHTS_CLOCK if tp is not None else WEIGHTS
    if tp is not None:
        slow = [f"turn {r['turn']} ({_mmss(r['elapsed'])})" for r in tp["rows"] if r["over"]]
        vals["tempo"] = (tp["rate"], (f"{tp['inside']} of {tp['timed']} turns decided inside "
                                      f"{_mmss(engine.decision_limit())}" if tp["timed"] else "no timed turns yet")
                         + (f"; over the window in {', '.join(slow)}" if slow else ""))
    comps = [{"key": k, "name": name, "weight": w, "rate": round(vals[k][0], 3),
              "points": round(vals[k][0] * w, 1), "detail": vals[k][1], "measures": what}
             for k, name, w, what in weights]
    total = round(sum(c["points"] for c in comps), 1)
    return {"total": total, "band": band(total), "components": comps, "plan_reviews": reviews,
            "complete": engine.phase == "COMPLETE"}


def _task_value(engine_at, r: dict) -> float:
    """What one adjudicated tasking was worth to its requirement (used only to compare plans)."""
    if r["result"] != "SUCCESS":
        return -3.0 if r.get("lost") else -1.5 if r.get("damaged") else 0.0
    ev = r.get("evidence_detail")
    if not ev or ev.get("deceived"):
        return 0.0
    p = engine_at.pir(r["pir"])
    w = 1.5 if p.get("priority", 2) == 1 else 1.0
    if ev["delivered_turn"] > p["deadline"]:
        return 0.2 * w
    if ev["delivered_turn"] - (ev.get("collected_turn") or ev["delivered_turn"]) > p.get("stale_after", 1):
        return 0.4 * w                               # arrives already stale
    return (conf_rank(ev["confidence"]) + (1.5 if ev.get("identifies") else 0.0)) * w


def _plan_value(engine_at, results: list[dict]) -> float:
    best: dict[str, float] = {}
    pen = 0.0
    for r in results:
        v = _task_value(engine_at, r)
        if v < 0:
            pen += v
        else:
            best[r["pir"]] = max(best.get(r["pir"], 0.0), v)
    return sum(best.values()) + pen


def _describe(r: dict, label: str) -> str:
    if r["result"] != "SUCCESS":
        return f"{label} → {r['pir']}: failed ({CAUSE_LABEL.get(r.get('cause'), r.get('cause'))})"
    ev = r.get("evidence_detail") or {}
    if ev.get("deceived"):
        return f"{label} → {r['pir']}: collected, but the imagery was corrupted by OPFOR deception"
    return (f"{label} → {r['pir']}: collected, {ev.get('confidence', '?')}-confidence source that "
            f"{'identifies what is there' if ev.get('identifies') else 'cannot identify what is there'}, "
            f"delivered turn {ev.get('delivered_turn', r.get('delivered_turn'))}")


def collection_alternatives(engine, margin: float = 1.0) -> list[dict]:
    """For each turn, the best plan that was open to the trainee, re-adjudicated against Red's recorded moves.

    Each option is replayed on its own (the rolls are keyed to the option, so the result is exact), the best
    valid combination is chosen, and that plan is then re-adjudicated as a whole to confirm it.  This is
    hindsight: it uses the weather and engagement rolls as they fell.  Each turn is judged on its own.
    """
    out = []
    tasked = _tasked(engine)
    for t in sorted(int(k) for k in engine.s["history"]):
        if t not in engine.checkpoints or t not in tasked:
            continue
        sim = engine.at_turn(t)
        opts = [o for o in sim.turn_options() if o["status"] != "infeasible"]
        labels = {o["key"]: o["label"] for o in sim.turn_options()}
        try:
            actual = engine.replay_turn(t, tasked[t], record=False)["replay"]
        except (GateError, StopIteration):
            continue
        single = {}
        for o in opts:
            it = {"option_id": o["option_id"], "pir": o["pir"]}
            try:
                single[o["key"]] = (it, engine.replay_turn(t, [it], record=False)["replay"][0])
            except (GateError, StopIteration, IndexError):
                continue
        ranked = sorted(single, key=lambda k: -_task_value(sim, single[k][1]))
        plan, res = [], []
        for k in ranked:                                   # greedy: best value first, one useful source per PIR
            it, r = single[k]
            if _task_value(sim, r) <= 0:
                break
            if any(x["pir"] == r["pir"] for x in res):
                continue
            if sim.validate_plan(plan + [it])[1]:
                continue
            plan.append(it)
            res.append(r)
        if not plan:
            continue
        try:
            best = engine.replay_turn(t, plan, record=False)["replay"]
        except (GateError, StopIteration):
            continue
        va, vb = _plan_value(sim, actual), _plan_value(sim, best)
        if vb - va < margin:
            continue
        lab = lambda r: labels.get(f"{r['option_id']}|{r['pir']}", r["option_id"])
        out.append({"turn": t, "gain": round(vb - va, 1),
                    "yours": [_describe(r, lab(r)) for r in actual] or ["nothing tasked"],
                    "alternative": [_describe(r, lab(r)) for r in best],
                    "items": plan})
    return out


def reporting_alternatives(engine, aar: dict) -> list[dict]:
    """For each requirement that was not defensibly handled: what the evidence and channels supported."""
    out = []
    for p in aar["pirs"]:
        sc, rec = p["score"], engine.s["products"].get(p["pir"])
        if not sc or not rec:
            continue
        issues = ([] if sc["defensible"] else list(sc["reasons"])) + list(sc.get("calibration_issues", []))
        if not issues:
            continue
        state = sc["evidence_state"]
        ch = rec.get("channels_at_filing") or {}
        ontime = [c for c, v in ch.items() if v["up"] and rec["turn"] + v["delay"] <= rec["deadline"]]
        coa = ("No evidence had been delivered" if state == "NONE" else
               "The sources disagreed" if state == "CONFLICT" else f"The evidence was {state.lower()}") \
            + f". A defensible course was to {RECOMMEND[state]}"
        sup = sc.get("supported_assessments") or []
        if sup and sc.get("assessment") not in sup:
            coa += ", assessing the activity as " + " or ".join(f"'{ASSESS_TEXT[x]}'" for x in sup)
        if state != "NONE":
            coa += (f", sent on {' or '.join(ontime)}" if ontime else
                    "; no channel could deliver on time, so the honest options were to escalate or withhold")
        out.append({"pir": p["pir"], "question": p["question"], "turn": rec["turn"],
                    "you": f"{rec['decision']} at {rec['confidence']} confidence"
                           + (f", assessed '{ASSESS_TEXT[sc['assessment']]}'" if sc.get("assessment") else "")
                           + (f" on {rec['delivery']['channel']}" if rec["delivery"].get("channel") else ""),
                    "issues": issues, "alternative": coa + "."})
    return out


def final_assessment(engine) -> dict:
    """Scorecard + per-requirement defensibility + alternative courses of action + plain-language findings."""
    aar = build_aar(engine)
    sc = scorecard(engine, aar)
    col, rep = collection_alternatives(engine), reporting_alternatives(engine, aar)
    comps = sorted(sc["components"], key=lambda c: c["rate"])
    strengths = [f"{c['name']}: {c['detail']}." for c in reversed(comps) if c["rate"] >= 0.8][:3]
    weak = [f"{c['name']}: {c['detail']}." for c in comps if c["rate"] < 0.6][:3]
    foreseeable = [{"turn": r["turn"], "facts": [c["fact"] for c in r["concerns"] if c["code"] != "PRIORITISATION"],
                    "avoidable": [c["fact"] for c in r["avoidable"]]} for r in sc["plan_reviews"]
                   if any(c["code"] != "PRIORITISATION" for c in r["concerns"])]
    n_def = sum(1 for p in aar["pirs"] if p["score"] and p["score"]["defensible"])
    su = aar["metrics"]["surprises"]
    has_truth = bool(engine.scn.get("twists") or engine.scn.get("pir_pool"))     # absent in saves from earlier versions
    headline = (f"{sc['total']:.0f} of 100: {sc['band']}. {n_def} of {len(aar['pirs'])} requirements were handled "
                f"defensibly; {aar['metrics']['requirement_satisfaction']['full']} were answered in full and on time.")
    if has_truth:
        headline += (f" {su['total']} requirement(s) were not what the question assumed; your collection established "
                     f"{su['identified']} of them and your reports got {su['reported_correctly']} right.")
    truths = [{"pir": p["pir"], "question": p["question"], "injected": p["injected"], **p["ground_truth"]}
              for p in aar["pirs"]] if has_truth else []
    return {"label": aar["label"], "headline": headline, "score": sc["total"], "band": sc["band"],
            "groups": sc.get("groups", []), "indicators": sc.get("indicators", []),
            "references": sc.get("references", []),
            "components": sc["components"], "strengths": strengths, "weaknesses": weak,
            "pirs": [{"pir": p["pir"], "question": p["question"],
                      "defensible": bool(p["score"] and p["score"]["defensible"]),
                      "decision": p["decision"], "score": p["score"], "why": p["causal_attribution"]}
                     for p in aar["pirs"]],
            "ground_truth": truths, "surprises": su,
            "plan_reviews": sc["plan_reviews"], "foreseeable": foreseeable,
            "collection_alternatives": col, "reporting_alternatives": rep,
            "caveat": "Collection alternatives are hindsight: each turn is re-adjudicated on its own against the "
                      "moves Red actually made and the weather and engagement rolls as they fell, and takes no "
                      "account of what tasking an asset costs you in the turns it then stands down. 'Foreseeable' "
                      "items are the ones that were knowable when you tasked."}


def format_assessment(a: dict) -> str:
    L = ["=" * 78, "FINAL ASSESSMENT  " + a["label"], "=" * 78, a["headline"], "", "SCORECARD"]
    grp = None
    for c in a["components"]:
        if c.get("group") and c["group"] != grp:
            grp = c["group"]
            g = next(x for x in a["groups"] if x["name"] == grp)
            L.append(f"  {grp.upper()}  ({g['points']:.1f} / {g['weight']:.0f})")
        L.append(f"  {c['name']:<40} {c['points']:>5.1f} / {c['weight']:<4.0f} {c['detail']}")
        if c.get("standard"):
            L.append(f"  {'':<40} [{c['standard']}]")
    L.append(f"  {'TOTAL':<40} {a['score']:>5.1f} / 100  {a['band']}")
    for x in a.get("indicators", []):
        L.append(f"  (not scored) {x['name']}: {x['value']} - {x['note']}")
    if a["strengths"]:
        L += ["", "WHAT WENT WELL"] + [f"  + {s}" for s in a["strengths"]]
    if a["weaknesses"]:
        L += ["", "WHAT TO WORK ON"] + [f"  - {s}" for s in a["weaknesses"]]
    L += ["", "DEFENSIBILITY BY REQUIREMENT"]
    for p in a["pirs"]:
        d = p["decision"]
        L.append(f"  {p['pir']}: " + (("DEFENSIBLE" if p["defensible"] else "NOT DEFENSIBLE") + f" - {d['decision']} at "
                 f"{d['confidence']}" + (f", assessed '{ASSESS_TEXT[d['assessment']]}'" if d.get("assessment") else "")
                 + f", filed T{d['turn']}; {'; '.join(p['score']['reasons'])}" if d else "no report filed"))
    L += ["", "WHAT WAS REALLY THERE"] if a["ground_truth"] else []
    for g in a["ground_truth"]:
        tag = "AS EXPECTED" if not g["surprise"] else "NOT A THREAT" if g["kind"] == "benign" else "A DIFFERENT THREAT"
        L.append(f"  {g['pir']} [{tag}]{' (injected)' if g['injected'] else ''}: {g['truth']}")
        L.append(f"     " + ("Shown by " + ", ".join(g["identified_by"]) if g["identified"] else
                             "Never established: no collection that could show it reached you in time")
                 + f"; {g['verdict']}.")
    L += ["", "ALTERNATIVE COURSES OF ACTION: REPORTING"]
    for r in a["reporting_alternatives"] or []:
        L.append(f"  {r['pir']} (T{r['turn']}): you chose {r['you']}. Issues: {'; '.join(r['issues'])}.")
        L.append(f"     {r['alternative']}")
    if not a["reporting_alternatives"]:
        L.append("  None: every report matched what the evidence and channels supported.")
    L += ["", "ALTERNATIVE COURSES OF ACTION: COLLECTION"]
    for f in a["foreseeable"]:
        for x in f["facts"]:
            L.append(f"  T{f['turn']} foreseeable: {x}")
    for c in a["collection_alternatives"]:
        L.append(f"  T{c['turn']} with hindsight:")
        L += [f"     you tasked   {y}" for y in c["yours"]] + [f"     alternative  {y}" for y in c["alternative"]]
    if not a["collection_alternatives"]:
        L.append("  No alternative plan would have collected materially more against Red's recorded moves.")
    L += ["", a["caveat"]]
    return "\n".join(L)


def format_aar(aar: dict) -> str:
    L = ["=" * 78, "AFTER-ACTION REVIEW  " + aar["label"], f"Scenario {aar['scenario']}  seed {aar['seed']}", "=" * 78]
    for p in aar["pirs"]:
        ext = f", extended from T{p['base_deadline']}" if p["deadline"] != p["base_deadline"] else ""
        L.append(f"\n{p['pir']}  (deadline T{p['deadline']}{ext})  {p['question']}")
        if p["decision"]:
            d, s = p["decision"], p["score"]
            L.append(f"  Decision : {d['decision']} at {d['confidence']} confidence"
                     + (f", assessed '{ASSESS_TEXT[d['assessment']]}'" if d.get("assessment") else "")
                     + f", filed T{d['turn']} (version {d['version']})")
            L.append(f"  Engine assessment at filing: evidence {s['evidence_state']}, "
                     f"supports up to {s['supported_confidence']} confidence"
                     + (f" and the assessment " + " or ".join(f"'{ASSESS_TEXT[x]}'" for x in s["supported_assessments"])
                        if s.get("supported_assessments") else ""))
            L.append(f"  Delivery : {p['delivery']['status']} via {p['delivery']['channel']}")
            L.append(f"  Rationale: {d['rationale']}")
            L.append(f"  Score    : {'DEFENSIBLE' if s['defensible'] else 'NOT DEFENSIBLE'} - {'; '.join(s['reasons'])}")
            L.append(f"  Calibration: {'OK' if s['calibrated'] else '; '.join(s['calibration_issues'])}")
        else:
            L.append("  No report filed yet.")
        for fd in p.get("first_drafts", []):
            L.append(f"  First draft T{fd['turn']} (before Blue's challenge): {fd['decision']} at {fd['confidence']} - "
                     f"{'defensible' if fd['defensible'] else 'NOT defensible'} as drafted; "
                     f"Blue raised {', '.join(fd['concerns_raised']) or 'nothing'}")
        L.append(f"  Why      : {p['causal_attribution']}")
        L.append(f"  Ground truth: {p['ground_truth']['truth']} ({p['ground_truth']['verdict']})")
    m = aar["metrics"]
    j = m["judgment"]
    L.append("\nMETRICS")
    L.append(f"  Defensible decision rate : {m['defensible_decision_rate']:.0%}")
    L.append(f"  Uncertainty calibration  : {m['uncertainty_calibration']:.0%} (every filed report version)")
    L.append(f"  Requirement satisfaction : {m['requirement_satisfaction']}")
    L.append(f"  Red information violations: {m['red_information_violations']} (firewall blocks: {m['red_firewall_blocks']})")
    L.append(f"  Player agency            : {m['player_agency']['rate']:.0%} of {m['player_agency']['actions']} actions human-approved")
    L.append(f"  Plans                    : {j['plans_own']} own, {j['plans_adopted_from_blue']} adopted from Blue, "
             f"{j['plans_changed_after_challenge']} changed after challenge")
    L.append(f"  Reports                  : {j['reports_filed']} filed ({j['reports_filed_early']} early), "
             f"{j['reports_revised_after_challenge']} revised after challenge")
    L.append(f"  Unaided first drafts     : {j['first_drafts_defensible']} of {j['first_drafts']} defensible "
             "before Blue's challenge")
    L.append(f"  Resources                : {j['taskings']} tasking(s), {j['national_allocations_spent']} on national "
             f"satellites; {j['escalations_used']} escalation(s); {j['relocations']} aircraft re-based")
    L.append(f"  Surprises                : {m['surprises']['total']} requirement(s) not as assumed; "
             f"{m['surprises']['identified']} identified, {m['surprises']['reported_correctly']} reported correctly")
    L.append(f"  Audit chain intact       : {m['audit_chain_intact']}")
    for d in m["disruption_response"]:
        L.append(f"  Disruption T{d['turn']} {d['pir']} {d['cause']}: lag {d['lag_turns']} turn(s), {d['response']}")
    if "red_actions" in aar:
        L.append("\nINSTRUCTOR VIEW - RED PROVENANCE")
        for ra in aar["red_actions"]:
            for a in ra["accepted"]:
                L.append(f"  T{ra['turn']} {a['type']} -> {a['target']}  (cites {a['provenance']}; {ra['source']})")
        for b in aar["firewall_blocks"]:
            L.append(f"  BLOCKED: {b['action'].get('type')} -> {b['action'].get('target')}: {b['action'].get('reason')}")
    return "\n".join(L)

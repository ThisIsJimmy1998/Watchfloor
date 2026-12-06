"""Data for the requirements board (the PIR dashboard on the Exercise tab).

Like the map data, everything here is read from the engine and is only what the trainee is already
allowed to see: the question, the deadline, this turn's options, what was tasked, the evidence that
has been delivered (finding text, never the engine's rating of it) and the standing report.  The
hidden ground truth and the engine's evidence state are not in this payload.

The browser view (web/pirboard.js) draws it and sends back which requirement the trainee clicked.
"""
from __future__ import annotations

from .engine import ASSESSMENTS
from .mapdata import CAUSE_TEXT, _features, clock_label

SENSOR_NAME = {"EO": "Optical", "SAR": "Radar imaging (SAR)", "RADAR": "Surface-search radar"}
COVERAGE_TEXT = {"covered": "Options available", "partial": "Degraded options only", "gap": "No option this turn"}
DELIVERY_TEXT = {"delivered": "sent on {channel}, arrives turn {delivered_turn}",
                 "failed_channel_down": "NOT delivered: {channel} was down", "not_sent": "not sent"}


def _feature(engine, p: dict) -> dict:
    """The icon and label the map shows for this requirement (it changes once a collection identifies it)."""
    for f in _features(engine, p["sector"], engine.turn):
        if f.get("pir") == p["id"]:
            return {"icon": f.get("icon") or "target", "label": f.get("label", ""), "state": f.get("state", "suspected")}
    return {"icon": "target", "label": "", "state": "suspected"}


def board_payload(engine, selected: str | None = None, plan_keys=()) -> dict:
    scn, t, ph = engine.scn, engine.turn, engine.phase
    planning = ph == "PLANNING"
    cov = {r["pir"]: r for r in engine.coverage_rows()} if planning else {}
    opts = engine.turn_options() if planning else []
    picked = set(plan_keys)
    plan = (engine.s.get("approved_plan") or {}).get("items", []) if not planning else []
    results: dict = {}
    if not planning and ph != "COMPLETE":                 # this turn's rulings, once the engine has made them
        for c in engine.s.get("collections") or []:
            results.setdefault(c["pir"], []).append(c)
    labels = {o["key"]: o for o in (opts if planning else engine.turn_options() if ph != "COMPLETE" else [])}
    pirs = []
    for p in engine.all_pirs():
        pid, base = p["id"], engine.pirs[p["id"]]
        rep = engine.s["products"].get(pid)
        closed, expired = engine.closed(pid), p["deadline"] < t and ph != "COMPLETE"
        if ph == "COMPLETE":
            expired = False
        status = "closed" if closed else "reported" if rep else "expired" if expired else "open"
        due_now = p["deadline"] == t and status in ("open", "reported") and ph != "COMPLETE"
        mine = [o for o in opts if o["pir"] == pid]
        feas = [o for o in mine if o["status"] != "infeasible"]
        c = cov.get(pid)
        tasked = []
        if planning:
            tasked = [{"key": o["key"], "label": o["label"], "asset": o["asset"], "arrives": o["expected_delivery_turn"],
                       "identifies": bool(o.get("can_identify"))} for o in mine if o["key"] in picked]
        else:
            for it in plan:
                if it["pir"] == pid:
                    o = labels.get(f"{it['option_id']}|{pid}") or {}
                    tasked.append({"key": f"{it['option_id']}|{pid}", "label": o.get("label", it["option_id"]),
                                   "asset": o.get("asset", it["option_id"].split("@")[0]),
                                   "arrives": o.get("expected_delivery_turn"), "identifies": bool(o.get("can_identify"))})
        ev = []
        for x in engine.blue_evidence(pid):
            age = t - x["collected_turn"]
            ev.append({"id": x["id"], "source": SENSOR_NAME.get(x["sensor"], x["sensor"]), "collector": x["asset"],
                       "confidence": x["confidence"], "identifies": bool(x.get("identifies")), "age_turns": age,
                       "stale": age > p["stale_after"], "finding": x["finding"], "limits": x.get("limitations", [])})
        report = None
        if rep:
            dv = rep["delivery"]
            report = {"decision": rep["decision"], "confidence": rep.get("confidence"), "turn": rep["turn"],
                      "version": rep.get("version", 1),
                      "assessment": ASSESSMENTS[rep["assessment"]].split(":")[0] if rep.get("assessment") else None,
                      "delivered": dv["status"] == "delivered",
                      "delivery": DELIVERY_TEXT.get(dv["status"], dv["status"]).format(
                          channel=dv.get("channel"), delivered_turn=dv.get("delivered_turn"))}
        if status == "closed":
            action = "Closed: withheld"
        elif status == "expired":
            action = "Deadline passed"
        elif ph == "COMPLETE":
            action = "Exercise complete"
        elif ph == "PRODUCT" and due_now and not (rep and rep["turn"] == t):
            action = "Report due now"
        elif rep:
            action = f"Reported turn {rep['turn']} (can update)"
        elif planning and due_now and not tasked and not ev:
            action = "Due now, nothing tasked"
        elif planning:
            action = "Plan collection"
        else:
            action = "Awaiting collection"
        pirs.append({
            "id": pid, "question": p["question"], "priority": base.get("priority"),
            "sector": p["sector"], "sector_name": scn["sectors"][p["sector"]]["name"],
            "feature": _feature(engine, p), "issued_turn": base.get("issued", 1),
            "new": base.get("issued", 1) == t and t > 1, "injected": bool(base.get("drawn")),
            "deadline": p["deadline"], "extended": p["deadline"] != p["base_deadline"],
            "deadline_clock": clock_label(scn, p["deadline"] + 1),
            "turns_left": max(0, p["deadline"] - t), "due_now": due_now, "status": status, "action": action,
            "needs": engine.res_word(engine.id_need(p)), "stale_after": p["stale_after"],
            "level": engine.pir_level(p)["level"], "bar": engine.pir_level(p)["bar"],
            "matches": [{"asset": o["asset"], "n": o["n"], "colour": o["match"]["colour"], "key": o["key"]}
                        for o in sorted(mine, key=lambda o: ("green", "yellow", "red", "grey").index(o["match"]["colour"]))
                        if o["match"]["colour"] in ("green", "yellow")] if planning else [],
            "coverage": c and {"status": c["status"], "text": COVERAGE_TEXT[c["status"]],
                               "why": c["binding_constraint"], "options": len(feas),
                               "identifying": sum(1 for o in feas if o.get("can_identify"))},
            "tasked": tasked,
            "results": [{"asset": x["asset"], "ok": x["result"] == "SUCCESS",
                         "text": "collected" if x["result"] == "SUCCESS" else CAUSE_TEXT.get(x.get("cause"), "failed"),
                         "arrives": x.get("delivered_turn")} for x in results.get(pid, [])],
            "evidence": ev, "pending": engine.pending_evidence(pid), "report": report})
    order = {"open": 0, "reported": 1, "closed": 2, "expired": 2}
    pirs.sort(key=lambda x: (order[x["status"]], not x["due_now"], x["deadline"], x["priority"] or 9, x["id"]))
    known = {x["id"] for x in pirs}
    st = engine.asset_status()
    return {"view": "pirboard", "id": f"board-{engine.seed}-{t}", "turn": t, "max_turn": scn["meta"]["max_turn"],
            "phase": ph, "clock": clock_label(scn, max(t, 1)), "selected": selected if selected in known else None,
            "summary": {"open": sum(x["status"] == "open" for x in pirs),
                        "due_now": sum(x["due_now"] and not (x["report"] and x["report"]["turn"] == t) for x in pirs),
                        "reported": sum(x["status"] == "reported" for x in pirs),
                        "closed": sum(x["status"] in ("closed", "expired") for x in pirs),
                        "assets_ready": sum(a["state"] == "ready" for a in st), "assets_total": len(st),
                        "escalations": engine.s["escalations_remaining"],
                        "comms_down": [c for c, v in engine.channels_now().items() if not v["up"]]},
            "pirs": pirs}

"""The instructor's view of the Red Cell: what Red could see, what it did with it, and what that did to Blue.

Everything here is read from the audit log and the engine's turn record. Nothing is inferred: the tool calls
are the calls Red's model actually made (or, for the rule-based adversary, the rule that fired), the
observations are the snapshot the engine handed Red, and the effects are the engine's own rulings.
"""
from __future__ import annotations

OBS_LABEL = {
    "own_sector": "Own defended sector",
    "public_pass": "Satellite pass (public orbit)",
    "aircraft_detection": "Aircraft detected earlier",
    "known_infrastructure": "Known Blue infrastructure",
    "comms_observed": "Blue traffic observed on a channel",
    "own_history": "Red's own earlier action",
    "own_activity": "Own activity to conceal (the main effort)",
    "known_airfield": "Opponent's airfield (public)",
    "base_recon": "UAS reconnaissance of an airfield",
}
ACTION_LABEL = {
    "AIRBORNE_DENIAL": "Deny airborne orbits", "SAT_INTERRUPTION": "Interrupt a satellite",
    "DOWNLINK_DEGRADATION": "Degrade a downlink", "COMMS_DISRUPTION": "Disrupt a reporting channel",
    "DECEPTION": "Camouflage and decoys", "UAS_RECON": "Reconnoitre an airfield by UAS",
    "FIGHTER_CAP": "Order a fighter patrol forward", "SAM_REDEPLOY": "Redeploy an air-defence battery",
    "SURFACE_PICKET": "Station an air-defence destroyer",
}


def obs_text(o: dict) -> str:
    k = o["kind"]
    if k == "own_sector":
        return f"sector {o['sector']} ({o.get('name', '')})"
    if k == "public_pass":
        return f"{o['asset']} over sector {o['sector']} at {o.get('time', '')}: orbit is public, tasking unknown"
    if k == "aircraft_detection":
        return f"{o['asset_type']} in sector {o['sector']} in turn {o['turn_detected']}"
    if k == "known_infrastructure":
        return f"{o['channel']} network (fixed infrastructure)"
    if k == "comms_observed":
        return f"traffic on {o['channel']}"
    if k == "own_activity":
        return (f"sector {o['sector']} ({o.get('name', '')}): "
                + ("the main effort, must not be reported" if o.get("sensitivity") == "high" else "lesser activity to keep covered"))
    if k == "known_airfield":
        return f"{o.get('name', o['base'])}"
    if k == "base_recon":
        return (f"{o.get('name', o['base'])}: {', '.join(o.get('ready', [])) or 'nothing'} ready to fly; "
                f"can reach sector(s) {', '.join(o.get('reach', [])) or 'none'}")
    if k == "own_history":
        return f"{o['action']} on {o['target']} in turn {o['turn_used']}"
    return ", ".join(f"{a}={b}" for a, b in o.items() if a not in ("obs_id", "kind"))


def _effects(engine, turn: int, actions: list[dict]) -> list[dict]:
    """What each accepted action did, from the engine's rulings for that turn and the next."""
    h = engine.s["history"].get(str(turn)) or {}
    cols = h.get("collections", [])
    nxt = (engine.s["history"].get(str(turn + 1)) or {}).get("collections", [])
    out = []
    for a in actions:
        typ, tgt, hits = a["type"], a["target"], []
        if typ == "AIRBORNE_DENIAL":
            hits = [f"T{c['turn']} {c['asset']} on {c['pir']}: aborted" for c in cols + nxt
                    if c.get("cause") == "DENIAL" and c["sector"] == tgt]
        elif typ == "SAT_INTERRUPTION":
            hits = [f"T{c['turn']} {c['asset']} on {c['pir']}: no image" for c in cols
                    if c.get("cause") == "SAT_INTERRUPTION" and c["asset"] == tgt]
        elif typ == "DOWNLINK_DEGRADATION":
            hits = [f"T{c['turn']} {c['asset']} on {c['pir']}: imagery delayed to turn {c.get('delivered_turn')}"
                    for c in cols if c["asset"] == tgt and c["result"] == "SUCCESS"
                    and (c.get("delivered_turn") or turn) > turn and c.get("fx") in ("downlink_jam", None)]
        elif typ == "DECEPTION":
            hits = [f"T{c['turn']} {c['asset']} on {c['pir']}: imaged camouflage and decoys" for c in cols
                    if c.get("fx") == "camouflage" and c["sector"] == tgt]
        elif typ == "COMMS_DISRUPTION":
            hits = [f"T{r['turn']} report on {r['pir']} via {tgt}: did not arrive" for r in engine.s["reports"]
                    if r["turn"] in (turn, turn + 1) and (r.get("delivery") or {}).get("channel") == tgt
                    and (r.get("delivery") or {}).get("status") == "failed_channel_down"]
        out.append({"action": a, "hits": hits,
                    "summary": "; ".join(hits) if hits else "no Blue collection or report was affected"})
    return out


def _principle(key) -> str:
    from . import doctrine
    p = doctrine.PRINCIPLES.get(str(key or ""))
    return p["title"] if p else ""


def red_turns(engine, log) -> list[dict]:
    """One entry per turn in which Red moved, newest last."""
    snaps = {r["turn"]: r["data"] for r in log.find("RED_SNAPSHOT")}
    acts = {r["turn"]: r for r in log.find("RED_ACTIONS")}
    calls = {}
    for r in log.find("AGENT_CALL"):
        if r["actor"] == "red_agent":
            calls[r["turn"]] = r["data"]
    blocks, tools, steps = {}, {}, {}
    for r in log.find("RED_FIREWALL_BLOCK"):
        blocks.setdefault(r["turn"], []).append(r["data"]["action"])
    for r in log.find("TOOL_CALL"):
        if r["actor"] == "red_agent":
            tools.setdefault(r["turn"], []).append(r["data"] | {"seq": r["seq"]})
    for r in log.find("LLM_STEP"):
        if r["actor"] == "red_agent":
            steps.setdefault(r["turn"], []).append(r["data"] | {"seq": r["seq"]})
    out = []
    for t in sorted(snaps):
        snap = snaps[t]["snapshot"]
        obs = snap["observations"]
        by_id = {o["obs_id"]: o for o in obs}
        rec = acts.get(t)
        accepted = (rec["data"]["accepted"] if rec else [])
        mode = (calls.get(t) or {}).get("mode") or (rec["actor"].split(":", 1)[-1] if rec else "")
        proposed = (calls.get(t) or {}).get("output") or []
        groups = {}
        for o in obs:
            groups.setdefault(o["kind"], []).append({"id": o["obs_id"], "text": obs_text(o),
                                                     "used": any(a["provenance"] == o["obs_id"] for a in accepted)})
        trace = sorted([{"type": "model", **s} for s in steps.get(t, [])] + [{"type": "tool", **c} for c in tools.get(t, [])],
                       key=lambda x: x["seq"])
        tasked = (engine.s["history"].get(str(t)) or {}).get("collections", [])
        est = ranked = None
        if snap.get("doctrine"):                      # the commander's estimate and how he weighed his options
            from . import doctrine
            est, ranked = doctrine.estimate(snap), doctrine.ranked(snap)
            for c in ranked:
                c["label"] = ACTION_LABEL.get(c["type"], doctrine.MOVES[c["type"]]["label"])
                c["chosen"] = any(a["type"] == c["type"] and a["target"] == c["target"] for a in accepted)
                c["line_name"] = doctrine.LINES[c["line"]]["name"]
        out.append({
            "turn": t, "mode": mode, "live": mode.startswith("llm"), "budget": snap["budget"],
            "estimate": est, "ranked": ranked,
            "snapshot_hash": snaps[t]["snapshot_hash"],
            "observations": [{"kind": k, "label": OBS_LABEL.get(k, k), "items": v} for k, v in groups.items()],
            "n_observations": len(obs), "trace": trace, "proposed": proposed,
            "actions": [{**a, "label": ACTION_LABEL.get(a["type"], a["type"]), "principle_title": _principle(a.get("principle")),
                         "cited": obs_text(by_id[a["provenance"]]) if a["provenance"] in by_id else a["provenance"]}
                        for a in accepted],
            "blocked": blocks.get(t, []),
            "effects": _effects(engine, t, accepted),
            "blue_tasked": [{"asset": c["asset"], "pir": c["pir"], "sector": c["sector"], "result": c["result"],
                             "cause": c.get("cause")} for c in tasked],
            "hidden_from_red": "Blue's plan, its evidence, its reports and the advisor's questions. Red's tools are "
                               "built from this snapshot alone.",
        })
    return out


def rules_trace(snap_turn: dict) -> list[str]:
    """For the rule-based adversary there are no model calls: say which rule produced each action."""
    return [f"{a['label']} on {a['target']}: rule fired on observation {a['provenance']} ({a['cited']})"
            + (f"; stated reason: {a['rationale']}" if a.get("rationale") else "") for a in snap_turn["actions"]]

"""Seeded, offline Red/White actors for the continuous fictional exercise.

These actors compile an immutable timeline. They are a transparent finite-state
simulation, not a live model. Red receives allowlisted own-state and local-weather
observations only; it cannot inspect Blue plans, collections, PIRs or future events.
"""
from __future__ import annotations

import copy
import hashlib
import json
import math
from pathlib import Path

DURATION = 86_400
STEP_SECONDS = 300
EARTH_RADIUS_KM = 6371.0088
SCENARIO = Path(__file__).parent / "data" / "continuous_scenario.json"
EFFECT_TYPES = {"sensor_quality", "availability", "confidence", "priority", "classification"}
RED_TOOLS = (
    "navigate", "weather_slow", "load_material", "unload_material", "hold_station",
    "resume_route", "recover_aircraft", "publish_manifest", "maintenance_check",
)


def _roll(seed: int, key: str) -> float:
    raw = hashlib.sha256(f"{seed}|continuous-agents|{key}".encode()).digest()
    return int.from_bytes(raw[:8], "big") / 2**64


def distance_km(a: dict, b: dict) -> float:
    """Spherical surface distance, shared by movement validation and weather."""
    p1, p2 = math.radians(a["lat"]), math.radians(b["lat"])
    dp, dl = p2 - p1, math.radians(b["lon"] - a["lon"])
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * EARTH_RADIUS_KM * math.asin(math.sqrt(min(1.0, max(0.0, h))))


def _toward(position: dict, goal: dict, travel_km: float) -> dict:
    remaining = distance_km(position, goal)
    if remaining <= travel_km or remaining < 1e-8:
        return {"lat": goal["lat"], "lon": goal["lon"]}
    p, q = math.radians(position["lat"]), math.radians(goal["lat"])
    dl = math.radians(goal["lon"] - position["lon"])
    heading = math.atan2(math.sin(dl) * math.cos(q),
                         math.cos(p) * math.sin(q) - math.sin(p) * math.cos(q) * math.cos(dl))
    angle = travel_km / EARTH_RADIUS_KM
    lat = math.asin(math.sin(p) * math.cos(angle) + math.cos(p) * math.sin(angle) * math.cos(heading))
    lon = math.radians(position["lon"]) + math.atan2(
        math.sin(heading) * math.sin(angle) * math.cos(p), math.cos(angle) - math.sin(p) * math.sin(lat))
    return {"lat": math.degrees(lat), "lon": (math.degrees(lon) + 180) % 360 - 180}


def _weather_at(weather: list[dict], position: dict, t: int) -> dict:
    strongest = {"id": "WX-CLEAR", "intensity": 0.0}
    for system in weather:
        center = {"lat": system["lat"] + system["velocity_lat"] * t / 3600,
                  "lon": system["lon"] + system["velocity_lon"] * t / 3600}
        distance = distance_km(position, center)
        strength = system["intensity"] * max(0.0, 1 - distance / system["radius_km"])
        if strength > strongest["intensity"]:
            strongest = {"id": system["id"], "intensity": round(strength, 4)}
    return strongest


def red_observation(own_state: dict, local_weather: dict, t: int) -> dict:
    """Copy only the fields an actor is permitted to observe.

    This is an information boundary, including for callers that pass an engine
    state containing extra fields. No arbitrary nested objects cross it.
    """
    strings = ("id", "kind", "mission", "state", "handling_tool")
    numbers = ("cargo_units", "hold_until", "leg", "speed_kmh", "max_speed_kmh", "maintenance_until")
    flags = ("arrived", "at_home", "recovering")
    own = {key: own_state[key] for key in strings if isinstance(own_state.get(key), str)}
    own.update({key: own_state[key] for key in numbers
                if isinstance(own_state.get(key), (int, float)) and not isinstance(own_state[key], bool)
                and math.isfinite(own_state[key])})
    own.update({key: own_state[key] for key in flags if isinstance(own_state.get(key), bool)})
    intensity = local_weather.get("intensity", 0)
    if not isinstance(intensity, (int, float)) or not math.isfinite(intensity):
        intensity = 0
    weather_id = local_weather.get("id", "WX-CLEAR")
    return {"t": int(t), "own": own,
            "weather": {"id": weather_id if isinstance(weather_id, str) else "WX-CLEAR",
                        "intensity": max(0.0, min(1.0, float(intensity)))}}


def decide_red(observation: dict, seed: int = 42) -> dict:
    """Bounded ordered behavior tree; only sanitized observations are consumed."""
    obs = red_observation(observation.get("own", {}), observation.get("weather", {}), observation["t"])
    own, t, weather = obs["own"], obs["t"], obs["weather"]
    if own.get("recovering") and t < own.get("hold_until", 0):
        tool, state, multiplier, rule = "recover_aircraft", "recovering", 0.0, "home turnaround incomplete"
    elif t < own.get("maintenance_until", 0):
        tool, state, multiplier, rule = "maintenance_check", "maintenance", 0.0, "own scheduled machinery check is incomplete"
    elif t < own.get("hold_until", 0):
        material = own.get("kind") in ("transport", "logistics")
        tool = own.get("handling_tool", "unload_material") if material else "hold_station"
        state, multiplier, rule = "handling" if material else "holding", 0.0, "scheduled dwell incomplete"
    elif weather["intensity"] >= 0.48 and own.get("kind") != "aircraft":
        tool, state, multiplier, rule = "weather_slow", "weather caution", 0.62, "local synthetic weather exceeds caution threshold"
    elif own.get("state") in ("handling", "holding", "recovering", "weather caution", "maintenance"):
        tool, state, multiplier, rule = "resume_route", "transit", 1.0, "dwell or local weather restriction cleared"
    elif own.get("kind") != "aircraft" and t > 0 and t % 10800 == 0:
        tool, state, multiplier, rule = "publish_manifest", "transit", 1.0, "own routine manifest reporting interval reached"
    else:
        tool, state, multiplier, rule = "navigate", "transit", 1.0, "continue the assigned fictional circuit"
    return {"tool": tool, "state": state, "speed_factor": multiplier,
            "rule": rule, "observation": obs,
            "decision_id": hashlib.sha256(f"{seed}|{own.get('id')}|{t}|{tool}".encode()).hexdigest()[:16]}


def _asset_timeline(template: dict, number: int, hubs: dict, weather: list[dict], seed: int) -> tuple[dict, list[dict]]:
    asset_id = f"{template['prefix']}-{number:02d}"
    # Different photo teams can share a movement template. Only the public
    # labels vary between members, never the inputs to the scripted actors.
    group = template.get("photo_group", {})
    labels = group if number in group.get("members", ()) else template
    name = f"{labels['name']} {number:02d}"
    circuit = template["circuit"]
    # Starting distribution separates contacts while retaining entirely authored
    # offshore corridors. Aircraft use their home staging site for recovery.
    home_aircraft = template["kind"] == "aircraft" and template["side"] == "red"
    initial = 0 if home_aircraft else (number - 1) % len(circuit)
    node = hubs[circuit[initial]]
    jitter = 0.11 * (_roll(seed, asset_id + ":position") - 0.5)
    position = {"lat": node["lat"] + (0 if home_aircraft else jitter),
                "lon": node["lon"] + (0 if home_aircraft else jitter)}
    speed = template["speed_kmh"] * (0.94 + 0.12 * _roll(seed, asset_id + ":speed"))
    destination = (initial + 1) % len(circuit)
    altitude = 0.0 if home_aircraft else float(template["alt"])
    start_delay = (number - 1) * 1800 if home_aircraft else 0
    state = {"id": asset_id, "kind": template["kind"], "mission": "routine fictional transport and survey circuit",
             "state": "recovering" if home_aircraft else "transit", "cargo_units": 12 if number % 2 else 0,
             "arrived": False, "hold_until": start_delay, "at_home": home_aircraft,
             "recovering": home_aircraft and start_delay > 0, "leg": 0,
             "speed_kmh": round(speed, 3), "max_speed_kmh": template["max_speed_kmh"]}
    route, events, last_tool = [], [], None
    status_changes = [{"t": 0, "state": state["state"], "cargo_units": state["cargo_units"]}]
    last_publication = -10800
    for t in range(0, DURATION + 1, STEP_SECONDS):
        route.append({"t": t, "lat": round(position["lat"], 6), "lon": round(position["lon"], 6), "alt": round(altitude, 4)})
        if t == DURATION:
            break
        if state.get("handling_pending") and t >= state["hold_until"]:
            state["cargo_units"] = 0 if state["cargo_units"] else 12
            state["handling_pending"] = False
            status_changes.append({"t": t, "state": "transit", "cargo_units": state["cargo_units"]})
        if template["side"] == "red" and template["kind"] != "aircraft" and t in (
                21600 + (number - 1) * STEP_SECONDS, 64800 + (number - 1) * STEP_SECONDS):
            state["maintenance_until"] = t + 600
        observation = red_observation(state, _weather_at(weather, position, t), t)
        decision = decide_red(observation, seed)
        if state["state"] != decision["state"]:
            status_changes.append({"t": t, "state": decision["state"], "cargo_units": state["cargo_units"]})
        state["state"] = decision["state"]
        if template["side"] == "red" and (decision["tool"] != last_tool or t - last_publication >= 10800):
            event_id = f"RED-{asset_id}-{t:05d}"
            goal_name = hubs[circuit[destination]]["name"]
            event = {"id": event_id, "t": t, "kind": "red_decision", "side": "red", "asset": asset_id,
                           "title": f"{name} · {decision['state']}",
                           "detail": f"{decision['tool'].replace('_', ' ').capitalize()}; next authored stop: {goal_name}. {decision['rule'].capitalize()}.",
                           "severity": "info", "agent_mode": "scripted finite-state actor", "tool": decision["tool"],
                           "decision_id": decision["decision_id"], "observations": [observation],
                           "state_change": {"state": decision["state"], "speed_factor": decision["speed_factor"],
                                            "cargo_units": state["cargo_units"]}, "effects": []}
            if decision["tool"] == "publish_manifest":
                event["public_manifest"] = {"asset": asset_id, "cargo": labels["cargo"],
                                             "units": state["cargo_units"], "reported_at": t,
                                             "source": "fictional self-reported exercise manifest"}
            events.append(event)
            last_publication = t
        last_tool = decision["tool"]
        goal = hubs[circuit[destination]]
        move_km = speed * decision["speed_factor"] * STEP_SECONDS / 3600
        position = _toward(position, goal, move_km)
        # Climb and descent are bounded to 4 m/s. Approach begins early enough to
        # land at the fictional home site without teleporting vertically.
        if template["kind"] == "aircraft":
            homebound = home_aircraft and destination == 0
            desired = template["alt"]
            if homebound:
                desired = min(desired, distance_km(position, goal) / max(speed, 1) * 3600 * 0.004)
            if state["recovering"] and t < state["hold_until"]:
                desired = 0
            altitude += max(-1.2, min(1.2, desired - altitude))
        if move_km > 0 and distance_km(position, goal) < 1e-7:
            state["arrived"] = True
            state["at_home"] = home_aircraft and destination == 0
            state["recovering"] = state["at_home"]
            dwell = template.get("recovery_seconds", 0) if state["at_home"] else template["hold_seconds"]
            if template["kind"] == "aircraft" and not state["at_home"]:
                dwell = 0  # A waypoint is a fly-through, never a mid-air hover.
            state["hold_until"] = t + STEP_SECONDS + dwell
            state["leg"] += 1
            if template["kind"] in ("transport", "logistics"):
                state["handling_tool"] = "unload_material" if state["cargo_units"] else "load_material"
                state["handling_pending"] = True
                status_changes.append({"t": t + STEP_SECONDS, "state": "handling", "cargo_units": state["cargo_units"]})
            destination = (destination + 1) % len(circuit)
        elif move_km > 0:
            state["arrived"] = False
            state["at_home"] = False
            state["recovering"] = False
    description = labels.get("description") or (
        f"Fictional {labels['role']} carrying {labels['cargo']}." if labels is group else
        f"Fictional {labels['role']}; {labels['cargo']}. Authored exercise movement, not a real deployment."
    )
    asset = {"id": asset_id, "name": name, "kind": template["kind"],
             "side": template["side"], "description": description,
             "role": labels["role"], "route": route, "speed_kmh": round(speed, 3),
             "max_speed_kmh": template["max_speed_kmh"], "cargo": labels["cargo"],
             "status_timeline": status_changes, "fictional": True,
             "color": {"red": "#ff5d65", "blue": "#7bddff", "neutral": "#e7c98b"}[template["side"]]}
    for key in ("sensor", "sensor_range_km"):
        if key in template:
            asset[key] = template[key]
    return asset, events


def _white_timeline(package: dict) -> list[dict]:
    events = []
    hubs = package["hubs"]
    for row in package["injects"]:
        target = {key: row[key] for key in ("asset", "pir", "sensor") if key in row}
        if "hub" in row:
            hub = hubs[row["hub"]]
            target["region"] = {"lat": hub["lat"], "lon": hub["lon"], "radius_km": row["radius_km"]}
        effect = {"type": row["type"], "operation": row["operation"], "value": row["value"], "target": target,
                  "start": row["t"], "end": row["end"], "reason": row["detail"]}
        event = {"id": row["id"], "t": row["t"], "end": row["end"], "kind": "white_inject", "side": "white",
                 "title": row["title"], "detail": row["detail"], "severity": row["severity"],
                 "dependencies": row.get("dependencies", []), "recovery": row["recovery"], "effects": [effect],
                 "agent_mode": "scripted causal schedule"}
        for key in ("asset", "pir"):
            if key in row:
                event[key] = row[key]
        if "trigger_id" in row:
            event["trigger_id"] = row["trigger_id"]
            event["agent_mode"] = "scripted response to exercise traffic"
        events.append(event)
        events.append({"id": row["id"] + "-RECOVERY", "t": row["end"], "kind": "white_recovery", "side": "white",
                       "title": f"Recovered · {row['title']}", "detail": row["recovery"], "severity": "info",
                       "dependencies": [row["id"]], "recovers": row["id"], "effects": [],
                       "agent_mode": "scripted causal schedule"})
    return events


def _white_responses(events, pirs):
    """Process the decision stream in time order. Each desk can escalate once."""
    desks = {
        "weather_slow": ("PIR-04", "Weather desk requests a corridor update"),
        "publish_manifest": ("PIR-07", "Freight desk requests a cargo review"),
        "maintenance_check": ("PIR-10", "Engineering requests a repair update"),
        "recover_aircraft": ("PIR-13", "Air desk requests a recovery check"),
    }
    requirements = {p["id"]: p for p in pirs}
    responses = []
    for event in sorted(events, key=lambda e: (e["t"], e["id"])):
        action = event.get("tool")
        if action not in desks or event["kind"] != "red_decision":
            continue
        pid, title = desks[action]
        pir = requirements.get(pid)
        if not pir or pir["priority"] == 1 or not pir["issued"] <= event["t"] < pir["deadline"] - 2100:
            continue
        # A short processing delay precedes a 30-minute request from exercise control.
        start = event["t"] + 300
        desks.pop(action)
        responses.append(dict(id="DESK-" + pid, t=start, end=start + 1800, pir=pid,
                              title=title, detail=f"{event['title']}. {pid} rises to P1 for 30 minutes.",
                              recovery=f"The temporary priority request for {pid} has ended.",
                              type="priority", operation="set", value=1, severity="major",
                              trigger_id=event["id"]))
    return _white_timeline({"hubs": {}, "injects": responses})


# Stable game IDs keep an older three-camera save tied to the right artwork.
# Never infer a roster entry from list position or from a generic aircraft kind.
_CAMERA_SLOTS = {
    "B-EO-01": "MQ9-1", "B-EO-02": "MQ9-2", "B-EO-03": "MQ9-3",
    "B-SAR-01": "MQ4C-1", "B-RF-01": "RQ4-1",
}
_LEGACY_SLOTS = ("B-EO-01", "B-SAR-01", "B-RF-01")


def apply_photo_roster(assets: list[dict], *, restoring: bool = False) -> None:
    """Attach display metadata only. Keep saved IDs, routes and photo source keys."""
    blue = {a["id"]: a for a in assets if a["side"] == "blue"}
    slots = _LEGACY_SLOTS if restoring and blue.keys() == set(_LEGACY_SLOTS) else tuple(_CAMERA_SLOTS)
    if (blue.keys() != set(slots) or len(blue) != sum(a["side"] == "blue" for a in assets)
            or any(a["kind"] != "aircraft" for a in blue.values())):
        raise ValueError("Unexpected photo game camera roster")
    original = json.loads(SCENARIO.with_name("scenario_scs.json").read_text(encoding="utf-8"))
    manifest = {row["id"]: row for row in original["airborne_assets"]}
    for slot, key in enumerate(slots, 1):
        piece = blue[key]
        record = manifest.get(_CAMERA_SLOTS[key])
        if not record or record.get("class") not in ("MALE", "HALE"):
            raise ValueError("Missing unmanned camera display entry")
        piece["roster"] = {"id": record["id"], "type": record["type"],
                           "class": record["class"], "unmanned": True}
        field = original["bases"][record["base"]]
        piece.setdefault("home", {"id": record["base"], "name": field["name"],
                                  "lat": round(field["lat"], 1), "lon": round(field["lon"], 1)})
        label = f"Blue {slot:02d}"
        if restoring and piece["name"] != label:
            # Archived photos identify their camera by the original source name.
            piece["displayName"] = label
        else:
            piece["name"] = label
        piece["role"] = f"Unmanned {record['class']} photo drone"
        piece["description"] = f"{label} · {record['type']} · {piece['role']}. Assign a photo requirement to launch."


def build_scenario(seed: int = 42) -> dict:
    """Build the fictional portion of the shared continuous-world payload.

    Orbit propagation belongs to continuous.py. No satellite is invented here.
    Returned values are fresh, JSON-compatible objects on every call.
    """
    package = json.loads(SCENARIO.read_text())
    weather = copy.deepcopy(package["weather"])
    for system in weather:
        system["lat"] += round((_roll(seed, system["id"]) - 0.5) * 0.4, 4)
        system["provenance"] = "seeded synthetic exercise weather; not an operational forecast"
    assets, events = [], _white_timeline(package)
    for template in package["fleet"]:
        for number in range(1, template["count"] + 1):
            asset, decisions = _asset_timeline(template, number, package["hubs"], weather, seed)
            assets.append(asset)
            events.extend(decisions)
    apply_photo_roster(assets)
    pirs = []
    for source in package["pirs"]:
        pir = {key: copy.deepcopy(value) for key, value in source.items() if key != "hub"}
        hub = package["hubs"][source["hub"]]
        pir.update(lat=hub["lat"], lon=hub["lon"], fictional=True)
        pirs.append(pir)
        events.append({"id": f"ISSUE-{pir['id']}", "t": pir["issued"], "kind": "pir_issued", "side": "white",
                       "title": f"New requirement · {pir['title']}", "detail": pir["question"], "pir": pir["id"],
                       "severity": "major" if pir["priority"] == 1 else "info", "effects": []})
        events.append({"id": f"DUE-{pir['id']}", "t": pir["deadline"], "kind": "pir_deadline", "side": "white",
                       "title": f"Deadline · {pir['title']}", "detail": "The latest useful collection time for this requirement has passed.",
                       "pir": pir["id"], "severity": "moderate", "effects": []})
    events.extend(_white_responses(events, pirs))
    events.sort(key=lambda event: (event["t"], event["id"]))
    result = {"assets": assets, "events": events, "pirs": pirs, "weather": weather,
              "briefing": {"title": "CORAL HORIZON", "subtitle": "A 24-hour photography game.", "chapters": [
                  {"eyebrow": "01 / CORAL HORIZON", "title": "Choose a camera.",
                   "body": "Blue aircraft are unmanned MALE and HALE photo drones. They start parked. Satellite cameras move automatically. Red fighters and ships appear as contacts."},
                  {"eyebrow": "02 / THE WATCH", "title": "Launch a drone.",
                   "body": "Select a parked Blue aircraft and choose an open photo requirement. Reopen the aircraft to watch the trip. Check that the subject is in frame before taking your photo."},
                  {"eyebrow": "03 / RED CELL", "title": "Document the scene.",
                   "body": "Frame a vessel with its wake or a crane above the waterfront. For a two-shift assignment, take a photo in each window and compare the light and cloud cover."},
                  {"eyebrow": "04 / WHITE CELL", "title": "The clock keeps running.",
                   "body": "A new manifest can move a cargo review to the top of the list. A service interruption can close a collection window. Watch the White Cell feed for the effect and its recovery time."},
                  {"eyebrow": "05 / HANDOVER", "title": "What can you stand behind?",
                   "body": "You have one day. Pause to think, accelerate through quiet periods or rewind to review a decision. Return to the furthest point before issuing a new task. Open Review to record your judgments and export the handover."}]},
              "meta": {"scenario_id": package["id"], "scenario_version": package["version"],
                       "classification": package["classification"], "theatre": package["theatre"],
                       "agent_status": {"red": "scripted deterministic finite-state actor; no live LLM",
                                        "white": "scripted deterministic causal inject schedule; no live LLM"},
                       "red_tools": list(RED_TOOLS), "red_observation_policy": "own state and current local synthetic weather only; no Blue plan, PIR, collection or future inject access",
                       "movement": {"model": "speed-bounded spherical great-circle steps", "sample_seconds": STEP_SECONDS,
                                    "max_vertical_speed_mps": 4, "route_origin": "authored fictional circuits"},
                       "effect_schema": "continuous-effects/v1", "weather_provenance": "synthetic exercise fields",
                       "assumptions": ["All units, movements, cargo, staging sites and scenario events are fictional.",
                                       "Only the orbital layer uses public real-object element sets.",
                                       "Aircraft and maritime motion are illustrative; fuel, sea state and air-traffic clearance are not operational models.",
                                       "PIR areas are fixed geographic collection regions; referenced assets may move out of them.",
                                       "The God’s-eye view is exercise truth; it is not knowledge available to the Red actor.",
                                       "Scripted actors compile one seeded timeline; no live model is called."],
                       "metrics": {"moving_assets": len(assets), "red_assets": sum(a["side"] == "red" for a in assets),
                                   "neutral_assets": sum(a["side"] == "neutral" for a in assets), "requirements": len(pirs),
                                   "white_injects": sum(e["kind"] == "white_inject" for e in events),
                                   "red_decisions": sum(e["kind"] == "red_decision" for e in events)}}}
    validate_scenario(result)
    return result


def validate_scenario(scenario: dict) -> None:
    """Reject malformed authored timelines before they reach the renderer."""
    assets = {asset["id"]: asset for asset in scenario["assets"]}
    pirs = {pir["id"]: pir for pir in scenario["pirs"]}
    events = {event["id"]: event for event in scenario["events"]}
    if len(assets) != len(scenario["assets"]) or len(pirs) != len(scenario["pirs"]) or len(events) != len(scenario["events"]):
        raise ValueError("continuous scenario contains duplicate IDs")
    for asset in assets.values():
        route = asset["route"]
        if not route or route[0]["t"] != 0 or route[-1]["t"] != DURATION:
            raise ValueError(f"{asset['id']}: route must span the full day")
        for point in route:
            if not all(math.isfinite(point[key]) for key in ("t", "lat", "lon", "alt")):
                raise ValueError("nonfinite route point")
            if not (-90 <= point["lat"] <= 90 and -180 <= point["lon"] <= 180 and 0 <= point["alt"] <= 20):
                raise ValueError("route coordinates outside supported bounds")
        for before, after in zip(route, route[1:]):
            elapsed = after["t"] - before["t"]
            if elapsed <= 0:
                raise ValueError("route time must increase")
            if distance_km(before, after) * 3600 / elapsed > asset["max_speed_kmh"] + 0.02:
                raise ValueError(f"{asset['id']}: route exceeds speed bound")
            if abs(after["alt"] - before["alt"]) * 1000 / elapsed > 4.001:
                raise ValueError("route exceeds climb/descent bound")
    for pir in pirs.values():
        if not (0 <= pir["issued"] < pir["deadline"] <= DURATION):
            raise ValueError("PIR times outside exercise")
        if any(asset not in assets for asset in pir.get("assets", [])):
            raise ValueError("PIR references an unknown asset")
    for event in events.values():
        if not 0 <= event["t"] <= DURATION:
            raise ValueError("event time outside exercise")
        if event.get("asset") and event["asset"] not in assets:
            raise ValueError("event references an unknown asset")
        if event.get("pir") and event["pir"] not in pirs:
            raise ValueError("event references an unknown PIR")
        for dependency in event.get("dependencies", []):
            if dependency not in events or events[dependency]["t"] > event["t"]:
                raise ValueError("invalid causal dependency")
        for effect in event.get("effects", []):
            if effect["type"] not in EFFECT_TYPES or not (event["t"] <= effect["start"] < effect["end"] <= DURATION):
                raise ValueError("invalid event effect")
            target = effect["target"]
            if target.get("asset") and target["asset"] not in assets:
                raise ValueError("effect references an unknown asset")
            if target.get("pir") and target["pir"] not in pirs:
                raise ValueError("effect references an unknown PIR")

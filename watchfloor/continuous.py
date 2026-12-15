"""A replayable 24-hour exercise, with public orbits and fictional collection rules.

The clock is an input, never a mutating engine tick. Scenario events are compiled
once; accepted commands append a hash-linked ledger. Seeking cannot rerun a role,
change a random draw, or execute an external action. This module does no networking.
"""
from __future__ import annotations

import copy
import hashlib
import json
import math
import re
from bisect import bisect_right
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from importlib.metadata import PackageNotFoundError, version

from . import orbits

DURATION = 86400
ORBIT_STEP = 60
EARTH_KM = 6371.0088
FALLBACK_EPOCH = datetime(2026, 12, 14, tzinfo=timezone.utc)
SENSORS = {"LEGION-4": "EO", "LEGION-6": "EO", "CAPELLA-14": "SAR", "CAPELLA-13": "SAR",
           "PNEO-4": "EO", "SKYSAT-C3": "EO", "ICEYE-X49": "SAR", "UMBRA-07": "SAR"}
SCAN_SECONDS = {"EO": 20, "SAR": 25, "RF": 40}
DELIVERY_SECONDS = {"EO": 120, "SAR": 180, "RF": 60}
COOLDOWN_SECONDS = 300


def _hash(value) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":"),
                                     allow_nan=False).encode()).hexdigest()


def _utc(value) -> datetime:
    if isinstance(value, str):
        value = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if not isinstance(value, datetime):
        raise ValueError("epoch must be an ISO UTC date or datetime")
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _iso(value: datetime) -> str:
    return value.isoformat(timespec="microseconds" if value.microsecond else "seconds").replace("+00:00", "Z")


def _number(value, label: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{label} must be a finite number")
    return float(value)


def _time(world: dict, value) -> float:
    t = _number(value, "simulation time")
    if not 0 <= t <= world["duration"]:
        raise ValueError("simulation time must be within the 24-hour exercise")
    return t


def _wrap(lon: float) -> float:
    return (lon + 180) % 360 - 180


def distance_km(lat1, lon1, lat2, lon2) -> float:
    """Great-circle distance; avoids discontinuities at the antimeridian."""
    a, b = math.radians(lat1), math.radians(lat2)
    h = math.sin((b - a) / 2) ** 2 + math.cos(a) * math.cos(b) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * EARTH_KM * math.asin(math.sqrt(max(0.0, min(1.0, h))))


def position_at(route: list[dict], t: float) -> dict:
    """Interpolate a route on the sphere; altitude is in kilometres.

    Satellite samples are for presentation. Collection geometry uses the pinned
    SGP4 elements directly, not this interpolation or a browser-supplied position.
    """
    i = max(0, min(len(route) - 2, bisect_right([p["t"] for p in route], t) - 1))
    a, b = route[i], route[i + 1]
    f = max(0.0, min(1.0, (t - a["t"]) / (b["t"] - a["t"])))

    def xyz(p):
        lat, lon = math.radians(p["lat"]), math.radians(p["lon"])
        return math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)

    va, vb = xyz(a), xyz(b)
    angle = math.acos(max(-1.0, min(1.0, sum(x * y for x, y in zip(va, vb)))))
    if abs(math.sin(angle)) > 1e-8:
        wa, wb = math.sin((1 - f) * angle) / math.sin(angle), math.sin(f * angle) / math.sin(angle)
        x, y, z = (wa * u + wb * v for u, v in zip(va, vb))
        lat, lon = math.degrees(math.atan2(z, math.hypot(x, y))), math.degrees(math.atan2(y, x))
    else:
        lat = a["lat"] + f * (b["lat"] - a["lat"])
        lon = a["lon"] + f * _wrap(b["lon"] - a["lon"])
    dlon = math.radians(_wrap(b["lon"] - a["lon"]))
    la, lb = math.radians(a["lat"]), math.radians(b["lat"])
    heading = math.degrees(math.atan2(math.sin(dlon) * math.cos(lb),
                                     math.cos(la) * math.sin(lb) - math.sin(la) * math.cos(lb) * math.cos(dlon))) % 360
    return {"lat": round(lat, 7), "lon": round(_wrap(lon), 7),
            "alt": round(a.get("alt", 0) + f * (b.get("alt", 0) - a.get("alt", 0)), 5),
            "heading": round(heading, 3)}


@lru_cache(maxsize=32)
def _track(name: str, line1: str, line2: str, epoch: str) -> tuple:
    start = _utc(epoch)
    entry = {"name": name, "line1": line1, "line2": line2}
    points = orbits.ground_track(entry, start, start + timedelta(seconds=DURATION), ORBIT_STEP)
    route = []
    for when, lat, lon, alt in points:
        t = (when - start).total_seconds()
        if not all(math.isfinite(x) for x in (t, lat, lon, alt)):
            raise ValueError("SGP4 returned a nonfinite position")
        if not -90 <= lat <= 90 or not -180 <= lon <= 180 or not 200 <= alt <= 2200:
            raise ValueError("SGP4 returned a position outside the supported low-Earth orbit envelope")
        route.append((round(t, 3), round(lat, 6), round(lon, 6), round(alt, 4)))
    if len(route) != DURATION // ORBIT_STEP + 1 or route[0][0] != 0 or route[-1][0] != DURATION:
        raise ValueError("SGP4 track does not span the full exercise")
    return tuple(route)


def _orbits(epoch=None) -> tuple[datetime, list, list]:
    """Validate cached elements before choosing an epoch or producing any track."""
    cache, valid, exclusions = orbits.load_cache(), [], []
    for aid, sensor in SENSORS.items():
        name = orbits.PROXIES[aid]
        entry = cache.get(name)
        if entry is None:
            exclusions.append({"id": aid, "status": "missing", "reason": "No cached elements"})
            continue
        try:
            ep = orbits.tle_epoch(entry["line1"])
            fetched = _utc(entry["fetched_at"]) if entry.get("fetched_at") else ep
            problems = orbits.validate_tle(entry, orbits.CATNR[name], now=fetched)
            if entry.get("epoch") and abs((_utc(entry["epoch"]) - ep).total_seconds()) > 1:
                problems.append("recorded epoch does not match the element set")
            if problems:
                raise ValueError("; ".join(problems))
            valid.append((aid, sensor, name, entry, ep))
        except Exception as exc:
            exclusions.append({"id": aid, "status": "invalid", "reason": str(exc)})
    if epoch is not None:
        start = _utc(epoch)
    elif valid:
        newest = max(v[4] for v in valid)
        start = newest.replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
    else:
        start = FALLBACK_EPOCH
    satellites = []
    for aid, sensor, name, entry, ep in valid:
        age = (start - ep).total_seconds() / DURATION
        if max(abs(age), abs(age + 1)) > orbits.STALE_DAYS:
            exclusions.append({"id": aid, "status": "stale", "age_days": round(age, 3),
                               "reason": "Elements exceed the freshness limit during this exercise"})
            continue
        try:
            points = _track(name, entry["line1"], entry["line2"], _iso(start))
        except Exception as exc:
            exclusions.append({"id": aid, "status": "invalid", "reason": str(exc)})
            continue
        provenance = {"norad": orbits.CATNR[name], "catnr": orbits.CATNR[name],
                      "element_epoch": _iso(ep), "epoch": _iso(ep), "age_days": round(age, 3),
                      "source": entry.get("source", "Bundled public element snapshot"),
                      "provider": entry.get("provider", "CelesTrak"), "fetched_at": entry.get("fetched_at"),
                      "status": "fresh" if max(abs(age), abs(age + 1)) <= orbits.WARN_DAYS else "aging",
                      "fingerprint": hashlib.sha256((entry["line1"] + entry["line2"]).encode()).hexdigest(),
                      "line1": entry["line1"], "line2": entry["line2"], "propagator": "Skyfield / SGP4",
                      "sample_seconds": ORBIT_STEP, "reference": "age relative to the pinned exercise epoch",
                      "availability": "Illustrative geometry; no real tasking authority or availability implied"}
        satellites.append({"id": aid, "name": name, "kind": "satellite", "side": "blue", "sensor": sensor,
                           "description": "Public orbital elements; simulated collection capability",
                           "route": [dict(zip(("t", "lat", "lon", "alt"), p)) for p in points],
                           "provenance": provenance, "color": "#71e2ff" if sensor == "EO" else "#c4a2ff"})
    return start, satellites, exclusions


def _validate_scenario(scenario: dict):
    for key in ("assets", "pirs", "events", "weather"):
        ids = [x["id"] for x in scenario[key]]
        if len(ids) != len(set(ids)):
            raise ValueError(f"Scenario {key} IDs must be unique")
    for asset in scenario["assets"]:
        route = asset["route"]
        if len(route) < 2 or route[0]["t"] != 0 or route[-1]["t"] != DURATION:
            raise ValueError(f"{asset['id']}: route must span 24 hours")
        prior = -1
        for p in route:
            for key in ("t", "lat", "lon", "alt"):
                _number(p[key], f"route {key}")
            if not prior < p["t"] <= DURATION or not -90 <= p["lat"] <= 90 or not -180 <= p["lon"] <= 180:
                raise ValueError(f"{asset['id']}: invalid route point")
            prior = p["t"]
    for event in scenario["events"]:
        if not 0 <= _number(event["t"], "event time") <= DURATION:
            raise ValueError("Scenario event outside the exercise")
    for pir in scenario["pirs"]:
        if not 0 <= pir["issued"] < pir["deadline"] <= DURATION:
            raise ValueError("PIR must have a valid issue/deadline interval")
        _evidence_requirements(pir)


def _evidence_requirements(pir: dict) -> dict:
    """Resolve a requirement's explicit, replayable evidence acceptance rule.

    A high-confidence radio observation is not visual identification. Authored
    requirements can override these conservative defaults without coupling the
    rule to a particular platform. Generic requirements retain the open sensor
    set used by the standalone training/test API.
    """
    defaults = {"EO": ["EO"], "SAR": ["EO", "SAR"], "RF": ["RF"]}
    raw = pir.get("evidence_requirements", {})
    if not isinstance(raw, dict):
        raise ValueError("PIR evidence requirements must be an object")
    sensors = raw.get("accepted_sensors", defaults.get(pir.get("preferred_sensor"), list(SCAN_SECONDS)))
    threshold = _number(raw.get("minimum_confidence", 0.6), "PIR minimum confidence")
    count = raw.get("minimum_observations", 1)
    if (not isinstance(sensors, list) or not sensors
            or any(not isinstance(sensor, str) or sensor not in SCAN_SECONDS for sensor in sensors)
            or len(set(sensors)) != len(sensors)):
        raise ValueError("PIR accepted sensors must be a nonempty unique list of EO, SAR or RF")
    if not 0 < threshold <= 1:
        raise ValueError("PIR minimum confidence must be greater than zero and at most one")
    if isinstance(count, bool) or not isinstance(count, int) or count < 1:
        raise ValueError("PIR minimum observations must be a positive integer")
    return {"accepted_sensors": list(sensors), "minimum_confidence": threshold,
            "minimum_observations": count}


def build_world(seed: int = 42, epoch=None) -> dict:
    """Compile a self-contained, JSON-serializable, deterministic world.

    The default day follows the newest validated cached element epoch. Updating
    the cache affects new exercises only; a saved world's elements stay pinned.
    """
    from .continuous_agents import build_scenario
    if isinstance(seed, bool) or not isinstance(seed, int):
        raise ValueError("seed must be an integer")
    scenario = copy.deepcopy(build_scenario(seed))
    _validate_scenario(scenario)
    for pir in scenario["pirs"]:
        pir["evidence_requirements"] = _evidence_requirements(pir)
    start, satellites, exclusions = _orbits(epoch)
    if {s["id"] for s in satellites} & {a["id"] for a in scenario["assets"]}:
        raise ValueError("Scenario and satellite IDs overlap")
    try:
        propagator_version = version("skyfield")
    except PackageNotFoundError:
        propagator_version = "unavailable"
    orbit_fingerprint = _hash({"epoch": _iso(start), "elements": [s["provenance"]["fingerprint"] for s in satellites]})
    scenario_fingerprint = _hash(scenario)
    identity = _hash({"seed": seed, "scenario": scenario_fingerprint, "orbits": orbit_fingerprint})
    meta = scenario.get("meta", {})
    meta.update({"version": "continuous-1", "fictional": True, "committed_time": 0,
                 "scenario_fingerprint": scenario_fingerprint, "orbit_fingerprint": orbit_fingerprint,
                 "orbit_exclusions": exclusions, "orbit_sample_seconds": ORBIT_STEP,
                 "orbit_epoch_policy": "Pinned replay day after newest validated cached element epoch",
                 "orbit_source": "Bundled public CelesTrak elements; Skyfield / SGP4",
                 "propagator_version": propagator_version, "ledger_root": identity,
                 "ledger_hash": identity, "rules": {"collection_cooldown_seconds": COOLDOWN_SECONDS,
                 "eo_min_sun_degrees": orbits.EO_MIN_SUN, "eo_cloud_limit": 0.88,
                 "satellite_min_elevation": dict(orbits.MIN_EL)},
                 "provenance": {"orbits": "Validated public elements; age is relative to exercise epoch",
                                "movements": "Authored fictional routes, not observed deployments",
                                "weather": "Seeded synthetic systems, not a weather forecast",
                                "collections": "Illustrative training rules, not a statement of real sensor performance"}})
    world = {"view": "continuous", "id": "continuous-" + identity[:16], "seed": seed,
             "epoch": _iso(start), "duration": DURATION, "label": "Operation CORAL HORIZON · Continuous",
             "assets": scenario["assets"], "satellites": satellites,
             "events": sorted(scenario["events"], key=lambda e: (e["t"], e["id"])),
             "pirs": scenario["pirs"], "weather": scenario["weather"], "briefing": scenario["briefing"],
             "meta": meta, "collections": [], "commands": []}
    world["meta"].setdefault("assumptions", []).extend([
        "Time travel replays recorded facts and never runs an agent again.",
        "Commands append only at or after the last committed command; earlier history is read-only.",
        "Satellite routes are sampled every 60 seconds; collection checks use exact SGP4 geometry.",
        "No orbital sample is fabricated when cached elements are missing, stale or invalid.",
    ])
    return world


def weather_at(world: dict, t: float) -> list[dict]:
    return [{**copy.deepcopy(w), "lat": max(-89.0, min(89.0, w["lat"] + w.get("velocity_lat", 0) * t / 3600)),
             "lon": _wrap(w["lon"] + w.get("velocity_lon", 0) * t / 3600)} for w in world["weather"]]


def cloud_at(world: dict, lat: float, lon: float, t: float) -> float:
    clear = 1.0
    for w in weather_at(world, t):
        radius = max(1, w["radius_km"])
        d = distance_km(lat, lon, w["lat"], w["lon"])
        coverage = max(0.0, min(1.0, w["intensity"])) * math.exp(-2 * (d / radius) ** 2)
        clear *= 1 - coverage
    return min(0.99, 1 - clear)


def _effects(world: dict, t: float, asset: dict | None = None, pir: dict | None = None) -> list[dict]:
    out = []
    for event in world["events"]:
        if event["t"] > t:
            continue
        for effect in event.get("effects", []):
            if not effect.get("start", event["t"]) <= t < effect.get("end", event.get("end", DURATION)):
                continue
            target = effect.get("target") or {}
            if target.get("asset") and (asset is None or asset["id"] != target["asset"]):
                continue
            if target.get("sensor") and (asset is None or asset.get("sensor") != target["sensor"]):
                continue
            if target.get("pir") and (pir is None or pir["id"] != target["pir"]):
                continue
            if target.get("region"):
                p = pir if pir is not None else position_at(asset["route"], t) if asset is not None else None
                r = target["region"]
                if p is None or distance_km(p["lat"], p["lon"], r["lat"], r["lon"]) > r["radius_km"]:
                    continue
            out.append(effect)
    return out


def _modified(value, effects: list[dict], kind: str):
    for e in effects:
        if e["type"] != kind:
            continue
        op = e.get("operation", "multiply")
        if op == "set":
            value = e["value"]
        elif op == "add":
            value += e["value"]
        elif op == "multiply":
            value *= e["value"]
    return value


def snapshot(world: dict, t: float) -> dict:
    """Reconstruct the visible state without modifying the world or its ledger."""
    t = _time(world, t)

    def entity(a):
        p = position_at(a["route"], t)
        effects = _effects(world, t, a)
        changes = [s for s in a.get("status_timeline", []) if s["t"] <= t]
        state = {k: v for k, v in changes[-1].items() if k != "t"} if changes else {}
        return {**{k: copy.deepcopy(v) for k, v in a.items() if k not in ("route", "status_timeline")},
                **state, **p, "position": p,
                "available": bool(_modified(True, effects, "availability"))}

    collections = []
    for job in world.get("collections", []):
        if job["t"] > t:
            continue
        record = copy.deepcopy(job)
        record["status"] = "complete" if t >= job["completed_at"] else "collecting"
        if record["status"] != "complete":
            record.pop("result", None)
        collections.append(record)
    pirs = []
    for pir in world["pirs"]:
        if pir["issued"] > t:
            continue
        jobs = [j for j in collections if j["pir"] == pir["id"]]
        complete = [j for j in jobs if j["status"] == "complete"]
        confidence = max((j["result"]["confidence"] for j in complete), default=0)
        requirements = _evidence_requirements(pir)
        qualifying = [j for j in complete if j["result"].get("sensor") in requirements["accepted_sensors"]
                      and j["result"]["confidence"] >= requirements["minimum_confidence"]]
        supported = len(qualifying) >= requirements["minimum_observations"]
        pending = any(j["status"] != "complete" for j in jobs)
        status = ("answered" if supported else "expired" if t >= pir["deadline"]
                  else "collecting" if pending else "partial" if complete else "active")
        pirs.append({**copy.deepcopy(pir), "status": status, "confidence": confidence,
                     "priority": _modified(pir["priority"], _effects(world, t, pir=pir), "priority"),
                     "evidence_count": len(complete), "qualifying_evidence_count": len(qualifying),
                     "answer_supported": supported, "evidence_requirements": requirements})
    result = {"id": world["id"], "t": t, "utc": _iso(_utc(world["epoch"]) + timedelta(seconds=t)),
              "duration": world["duration"], "assets": [entity(a) for a in world["assets"]],
              "satellites": [entity(a) for a in world["satellites"]], "pirs": pirs,
              "events": copy.deepcopy([e for e in world["events"] if e["t"] <= t]),
              "active_events": copy.deepcopy([e for e in world["events"] if e["t"] <= t < e.get("end", e["t"] + 300)]),
              "weather": weather_at(world, t), "collections": collections,
              "read_only": t < world["meta"].get("committed_time", 0)}
    result["state_hash"] = _hash({k: v for k, v in result.items() if k != "read_only"})
    return result


def _geometry(world: dict, asset: dict, pir: dict, t: float) -> dict:
    if asset["kind"] == "satellite":
        from skyfield.api import wgs84
        provenance = asset["provenance"]
        ts = orbits._ts()
        sat = orbits.satellite({"name": asset["name"], "line1": provenance["line1"],
                               "line2": provenance["line2"]}, ts)
        at = ts.from_datetime(_utc(world["epoch"]) + timedelta(seconds=t))
        alt, _, distance = (sat - wgs84.latlon(pir["lat"], pir["lon"])).at(at).altaz()
        elevation, range_km = float(alt.degrees), float(distance.km)
        if not math.isfinite(elevation) or not math.isfinite(range_km):
            raise ValueError("Satellite geometry unavailable")
        minimum = orbits.MIN_EL.get(asset["sensor"], 25.0)
        if elevation < minimum:
            raise ValueError(f"{asset['name']} has no access: elevation {elevation:.1f}° is below {minimum:.0f}°")
        return {"elevation": round(elevation, 3), "range_km": round(range_km, 3),
                "method": "Exact pinned Skyfield / SGP4 topocentric geometry"}
    position = position_at(asset["route"], t)
    distance = distance_km(position["lat"], position["lon"], pir["lat"], pir["lon"])
    limit = asset.get("sensor_range_km", 180)
    if position["alt"] <= 0.01:
        raise ValueError(f"{asset['name']} is not airborne")
    if distance > limit:
        raise ValueError(f"{asset['name']} is outside the simulated sensor range ({distance:.0f} / {limit:.0f} km)")
    return {"range_km": round(distance, 3), "range_limit_km": limit,
            "method": "Fictional route and training sensor envelope"}


def _assess(world: dict, asset: dict, pir: dict, t: float) -> dict:
    sensor = asset.get("sensor")
    if asset.get("side") != "blue" or asset.get("kind") not in ("satellite", "aircraft") or sensor not in SCAN_SECONDS:
        raise ValueError("Select a blue collection aircraft or validated satellite")
    if not pir["issued"] <= t < pir["deadline"]:
        raise ValueError("The requirement is not active at this time")
    finish_scan = t + SCAN_SECONDS[sensor]
    delivery = finish_scan + DELIVERY_SECONDS[sensor]
    if delivery > min(world["duration"], pir["deadline"]):
        raise ValueError("Collection cannot deliver before this requirement's deadline")
    for job in world.get("collections", []):
        if job["asset"] == asset["id"] and abs(t - job["t"]) < COOLDOWN_SECONDS:
            raise ValueError(f"{asset['name']} is collecting or resetting; allow {COOLDOWN_SECONDS} seconds between tasks")
    geometry = _geometry(world, asset, pir, t)
    end_geometry = _geometry(world, asset, pir, finish_scan)
    if "elevation" in geometry:
        geometry["elevation"] = min(geometry["elevation"], end_geometry["elevation"])
    geometry["range_km"] = max(geometry["range_km"], end_geometry["range_km"])
    # Check every inject transition crossed by the exposure. An outage wholly
    # inside a scan must not disappear merely because its endpoints are clear.
    checkpoints = {t, math.nextafter(finish_scan, t)}  # exposure is [start, finish)
    for event in world["events"]:
        for effect in event.get("effects", []):
            for boundary in (event["t"], effect.get("start", event["t"]),
                             effect.get("end", event.get("end", DURATION))):
                if t < boundary < finish_scan:
                    checkpoints.add(boundary)
    effect_sets = [_effects(world, at, asset, pir) for at in sorted(checkpoints)]
    effects = list({_hash(e): e for active in effect_sets for e in active}.values())
    if not all(_modified(True, active, "availability") for active in effect_sets):
        raise ValueError("A White Cell inject has made this collection asset unavailable")
    when = _utc(world["epoch"]) + timedelta(seconds=t)
    sun = min(orbits.sun_elevation(pir["lat"], pir["lon"], when),
              orbits.sun_elevation(pir["lat"], pir["lon"], when + timedelta(seconds=SCAN_SECONDS[sensor])))
    cloud = max(cloud_at(world, pir["lat"], pir["lon"], t), cloud_at(world, pir["lat"], pir["lon"], finish_scan))
    if sensor == "EO" and sun < orbits.EO_MIN_SUN:
        raise ValueError(f"Optical collection needs daylight (sun elevation {sun:.1f}°)")
    if sensor == "EO" and cloud >= 0.88:
        raise ValueError("Dense synthetic cloud obscures this optical collection")
    quality = {"EO": 0.94 * (1 - 0.72 * cloud), "SAR": 0.82 - 0.06 * cloud, "RF": 0.69}[sensor]
    if "elevation" in geometry:
        quality *= 0.75 + 0.25 * min(1, geometry["elevation"] / 55)
    quality = max(0.0, min(1.0, min(_modified(quality, active, "sensor_quality") for active in effect_sets)))
    confidence = max(0.0, min(0.95, min(_modified(quality, active, "confidence") for active in effect_sets)))
    requirements = _evidence_requirements(pir)
    supports_requirement = (sensor in requirements["accepted_sensors"]
                            and round(confidence, 4) >= requirements["minimum_confidence"])
    explanations = ["Illustrative collection of fictional scenario activity.",
                    {"EO": "Optical evidence is reduced by cloud and viewing geometry.",
                     "SAR": "Radar provides structural evidence in darkness and cloud; it does not establish intent.",
                     "RF": "Synthetic RF evidence is indicative and needs corroboration."}[sensor]]
    explanations.extend(dict.fromkeys(e.get("reason", "Exercise condition applied") for e in effects
                                     if e["type"] in ("sensor_quality", "confidence", "classification")))
    if sensor not in requirements["accepted_sensors"]:
        explanations.append(f"This observation provides context; answering this requirement needs "
                            f"{' or '.join(requirements['accepted_sensors'])} evidence.")
    elif not supports_requirement:
        explanations.append("Confidence is below this requirement's evidence threshold; another collection is needed.")
    return {"quality": round(quality, 4), "confidence": round(confidence, 4),
            "summary": "Strong evidence" if confidence >= 0.8 else "Usable evidence" if confidence >= 0.6 else "Partial evidence",
            "explanation": " ".join(explanations), "geometry": geometry,
            "weather": {"cloud": round(cloud, 4), "sun_elevation": round(sun, 2), "synthetic": True},
            "sensor": sensor, "supports_requirement": supports_requirement,
            "completed_at": delivery, "effects": copy.deepcopy(effects)}


def collection_options(world: dict, t: float, pir_id: str) -> list[dict]:
    """Server-side availability preview; issue_collection always validates again."""
    t = _time(world, t)
    pir = next((p for p in world["pirs"] if p["id"] == pir_id), None)
    if pir is None:
        raise ValueError("Unknown intelligence requirement")
    options = []
    for asset in [*world["assets"], *world["satellites"]]:
        if asset.get("side") != "blue" or asset.get("sensor") not in SCAN_SECONDS:
            continue
        try:
            if t < world["meta"].get("committed_time", 0):
                raise ValueError("Rewind is read-only; return to the latest committed time")
            result = _assess(world, asset, pir, t)
            options.append({"asset": asset["id"], "available": True, "result": result})
        except ValueError as exc:
            options.append({"asset": asset["id"], "available": False, "reason": str(exc)})
    return options


def issue_collection(world: dict, command: dict) -> dict:
    """Return a new world with one validated immutable job, or raise ValueError.

    Caller-provided positions, confidence and outcomes are never trusted. A nonce
    is unique for this exercise even if a command is replayed after a rewind.
    """
    if not isinstance(command, dict):
        raise ValueError("Collection command must be an object")
    if not validate_ledger(world):
        raise ValueError("The saved collection ledger failed its integrity check")
    t = _time(world, command.get("t"))
    if t < world["meta"].get("committed_time", 0):
        raise ValueError("Rewind is read-only; return to the latest committed time before tasking")
    nonce = command.get("nonce")
    if not isinstance(nonce, str) or not re.fullmatch(r"[A-Za-z0-9._:-]{1,96}", nonce):
        raise ValueError("Collection nonce must be 1–96 letters, numbers, dots, colons, underscores or hyphens")
    if any(c["nonce"] == nonce for c in world.get("commands", [])):
        raise ValueError("Duplicate collection command: that nonce has already been committed")
    asset = next((a for a in [*world["assets"], *world["satellites"]] if a["id"] == command.get("asset")), None)
    pir = next((p for p in world["pirs"] if p["id"] == command.get("pir")), None)
    if asset is None or pir is None:
        raise ValueError("Unknown collection asset or intelligence requirement")
    result = _assess(world, asset, pir, t)
    completed_at = result.pop("completed_at")
    identity = _hash({"world": world["id"], "nonce": nonce})[:16]
    job = {"id": "collection-" + identity, "t": t, "asset": asset["id"], "pir": pir["id"],
           "nonce": nonce, "status": "recorded", "completed_at": completed_at, "result": result}
    out = copy.deepcopy(world)
    out["collections"].append(job)
    new_events = [
        {"id": "task-" + identity, "t": t, "kind": "collection_queued", "side": "blue",
         "title": f"{asset['name']} collecting", "detail": pir["title"], "asset": asset["id"], "pir": pir["id"],
         "end": completed_at, "severity": "info"},
        {"id": "result-" + identity, "t": completed_at, "kind": "collection_result", "side": "blue",
         "title": result["summary"], "detail": result["explanation"], "asset": asset["id"], "pir": pir["id"],
         "severity": "success" if result["confidence"] >= 0.6 else "warning", "collection": job["id"]},
    ]
    out["events"].extend(new_events)
    out["events"].sort(key=lambda e: (e["t"], e["id"]))
    record = {"sequence": len(out["commands"]) + 1, "t": t, "nonce": nonce, "asset": asset["id"],
              "pir": pir["id"], "collection": job["id"], "outcome_hash": _hash(job),
              "event_ids": [e["id"] for e in new_events], "events_hash": _hash(new_events),
              "previous_hash": out["meta"]["ledger_hash"]}
    record["hash"] = _hash(record)
    out["commands"].append(record)
    out["meta"].update(committed_time=t, ledger_hash=record["hash"])
    return out


def validate_ledger(world: dict) -> bool:
    """Verify command/outcome integrity after a JSON save/load round trip."""
    try:
        previous = world["meta"]["ledger_root"]
        if not isinstance(previous, str) or not previous:
            return False
        for key in ("collections", "events", "commands"):
            if not isinstance(world[key], list) or not all(isinstance(row, dict) for row in world[key]):
                return False
        jobs = {j["id"]: j for j in world["collections"]}
        events = {e["id"]: e for e in world["events"]}
        if len(events) != len(world["events"]):
            return False
        seen = set()
        latest = 0
        for sequence, record in enumerate(world["commands"], 1):
            content = {k: v for k, v in record.items() if k != "hash"}
            if (record["sequence"] != sequence or record["previous_hash"] != previous
                    or _hash(content) != record["hash"] or record["nonce"] in seen
                    or record["t"] < latest or _hash(jobs[record["collection"]]) != record["outcome_hash"]
                    or _hash([events[eid] for eid in record["event_ids"]]) != record["events_hash"]):
                return False
            previous, latest = record["hash"], record["t"]
            seen.add(record["nonce"])
        return (previous == world["meta"]["ledger_hash"] and latest == world["meta"].get("committed_time", 0)
                and len(jobs) == len(world["commands"]) == len(world["collections"]))
    except (KeyError, TypeError, ValueError):
        return False

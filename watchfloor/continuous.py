"""The 24-hour watch: Operation CORAL SENTRY with real orbital tracks.

`build_world` compiles one exercise: the requirements, threats, weather and events drawn by the seed
(sentry.py, from the turn trainer's scenario) and the satellites' positions for the day, propagated
from validated public elements. The browser plays the watch from this payload. The clock is an input,
never an engine tick: the same seed and the same decisions give the same watch. No networking.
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
VERSION = "sentry-7"
# Each seed is played on its own day: one of this many, starting the day after the newest cached
# elements. The orbits are the same real ones; what changes is where they are over the theater.
DAY_SPREAD = 7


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


def _orbits(epoch=None, seed=None) -> tuple[datetime, list, list]:
    """Validate cached elements before choosing an epoch or producing any track.

    With no epoch given, the seed picks the exercise day from the DAY_SPREAD days that follow the newest
    element set, never so late that an element set would be stale before the watch ends.
    """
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
        if seed is not None:
            oldest = max((start - v[4]).total_seconds() / DURATION for v in valid)
            room = max(1, min(DAY_SPREAD, int(orbits.STALE_DAYS - 1 - oldest) + 1))
            start += timedelta(days=int(_hash({"seed": seed, "draw": "exercise-day"})[:8], 16) % room)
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
                           "description": "Public orbital elements; simulated sensor",
                           "route": [dict(zip(("t", "lat", "lon", "alt"), p)) for p in points],
                           "provenance": provenance, "color": "#71e2ff" if sensor == "EO" else "#c4a2ff"})
    return start, satellites, exclusions


def _validate(scenario: dict):
    ids = [p["id"] for p in scenario["pirs"]]
    if len(ids) != len(set(ids)):
        raise ValueError("Requirement IDs must be unique")
    for pir in scenario["pirs"]:
        if not 0 <= pir["issued"] < pir["deadline"] <= DURATION:
            raise ValueError("A requirement must be issued before its latest time of value")
        if pir["sector"] not in scenario["sectors"] or pir["variant"] not in ("true", "benign", "different"):
            raise ValueError(f"{pir['id']}: unknown sector or variant")
        for key in ("lat", "lon", "extent_m"):
            _number(pir[key], f"requirement {key}")
        if pir["moving"]:
            # a subject under way: a true track from before the watch to its end, and a report with the requirement
            track, reports = pir["track"], pir["reports"]
            if track[0]["t"] > min(0, reports[0]["t"]) or track[-1]["t"] != DURATION or any(a["t"] >= b["t"] for a, b in zip(track, track[1:])):
                raise ValueError(f"{pir['id']}: the track must run from before its first report to the end of the watch")
            if reports[0]["received"] != pir["issued"] or any(r["t"] >= r["received"] for r in reports):
                raise ValueError(f"{pir['id']}: a locating report must describe a time before it is received")
        elif pir["track"] is not None or pir["reports"]:
            raise ValueError(f"{pir['id']}: a fixed site has no track and no locating report")
        # a flying programme takes one sortie's aircraft off the apron at a time, each from stands of its own
        for one, two in zip(pir["sorties"], pir["sorties"][1:]):
            if not one["taxi"] < one["off"] < one["on"] < one["in"] <= two["taxi"]:
                raise ValueError(f"{pir['id']}: sorties must follow one another")
    # One continuous clock: every event has a time of its own inside the watch and a length that is not negative,
    # and the exercise says what the watch goes by in place of periods.
    for event in scenario["white_events"]:
        if not 0 < event["t"] < DURATION or event["t"] % 60 or min(event["duration"], event["delay"], event["shift"]) < 0:
            raise ValueError(f"{event['id']}: an event falls on a minute inside the watch and lasts a time that is not negative")
    meta = scenario["meta"]
    if "periods" in meta or "period_seconds" in meta:
        raise ValueError("The continuous watch has no periods")
    tempo = meta["red"]
    if not 0 < tempo["review"][0] <= tempo["review"][1] or any(not 0 < band[k][0] <= band[k][1] for band in tempo["measures"].values() for k in ("ready", "hours")):
        raise ValueError("The Red commander's tempo must be bands of positive times")
    if not meta["metoc_hours"] or any(not 0 <= h < 24 for h in meta["metoc_hours"]):
        raise ValueError("METOC's forecasts must be at hours of the day")
    for vessel in scenario["traffic"]:
        route = vessel["route"]
        if len(route) < 2 or any(a["t"] >= b["t"] for a, b in zip(route, route[1:])):
            raise ValueError(f"{vessel['id']}: a vessel's route must run forward in time")
    for asset in scenario["assets"]:
        route = asset["route"]
        if len(route) < 2 or route[0]["t"] != 0 or route[-1]["t"] != DURATION:
            raise ValueError(f"{asset['id']}: route must span 24 hours")
        if not asset["profiles"]:
            raise ValueError(f"{asset['id']}: no collection profile")
        # every profile opens on a sensor the aircraft carries, and names its night sensor only if it carries one
        carried = [x["mode"] for x in asset["sensors"]]
        if len(set(carried)) != len(carried) or any(p["mode"] not in carried or p.get("night_mode", p["mode"]) not in carried for p in asset["profiles"].values()):
            raise ValueError(f"{asset['id']}: a profile must open on a sensor the aircraft carries")


def build_world(seed: int = 42, epoch=None, load: str = "standard") -> dict:
    """Compile a self-contained, JSON-serializable, deterministic watch.

    With no epoch given, the seed draws the exercise day from the week after the newest validated cached
    element epoch, so two seeds seldom share a pass schedule. Updating the cache affects new exercises
    only; a saved world's elements stay pinned.
    """
    from .sentry import build_scenario
    if isinstance(seed, bool) or not isinstance(seed, int):
        raise ValueError("seed must be an integer")
    scenario = copy.deepcopy(build_scenario(seed, load))
    _validate(scenario)
    start, satellites, exclusions = _orbits(epoch, seed)
    if {s["id"] for s in satellites} & {a["id"] for a in scenario["assets"]}:
        raise ValueError("Scenario and satellite IDs overlap")
    specs = scenario.pop("satellite_specs")
    for sat in satellites:
        sat.update({k: v for k, v in specs[sat["id"]].items() if k != "mode"})
    try:
        propagator_version = version("skyfield")
    except PackageNotFoundError:
        propagator_version = "unavailable"
    orbit_fingerprint = _hash({"epoch": _iso(start), "elements": [s["provenance"]["fingerprint"] for s in satellites]})
    scenario_fingerprint = _hash(scenario)
    identity = _hash({"seed": seed, "load": load, "scenario": scenario_fingerprint, "orbits": orbit_fingerprint})
    meta = scenario.pop("meta")
    meta.update({"version": VERSION, "fictional": True, "scenario_fingerprint": scenario_fingerprint,
                 "orbit_fingerprint": orbit_fingerprint, "orbit_exclusions": exclusions,
                 "orbit_sample_seconds": ORBIT_STEP,
                 "orbit_epoch_policy": "Exercise day drawn by the seed from the %d days after the newest validated "
                                       "cached element epoch; pinned for replay" % DAY_SPREAD,
                 "orbit_source": "Bundled public CelesTrak elements; Skyfield / SGP4",
                 "propagator_version": propagator_version,
                 "rules": {"eo_min_sun_degrees": orbits.EO_MIN_SUN, "satellite_min_elevation": dict(orbits.MIN_EL)},
                 "provenance": {"orbits": "Validated public elements; age is relative to exercise epoch",
                                "threats": "Notional laydown at real, named places; not an assessment of real systems",
                                "weather": "Seeded synthetic field, not a weather forecast",
                                "imagery": "Computer-generated from the exercise's hidden ground truth"}})
    meta["assumptions"] = list(meta.get("assumptions", [])) + [
        "Rewinding replays recorded decisions and never draws a new outcome.",
        "Satellite routes are sampled every 60 seconds from SGP4.",
        "No orbital sample is fabricated when cached elements are missing, stale or invalid.",
    ]
    return {"view": "continuous", "id": "sentry-" + identity[:16], "seed": seed, "epoch": _iso(start),
            "duration": DURATION, "label": "Operation CORAL SENTRY", **scenario, "satellites": satellites,
            "meta": meta}

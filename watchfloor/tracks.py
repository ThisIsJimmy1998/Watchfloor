"""Red moves: the true tracks of the requirements whose subject is under way, the locating reports the
analyst is given about them, and the arithmetic of the analyst's own estimate.

A requirement whose subject is a group at sea gets a *track*: where it truly is at every second of the
watch, as legs at a steady course and speed. The track is hidden with the rest of the ground truth. What
the analyst is given instead is a *last report* from another source, some hours old and never exact, renewed
every four to seven hours. From the reports received and the fixes the analyst has made on the analyst's
own exposures, the *estimate* is dead reckoning: where the subject should be now, and how far out that could
be. Everything the analyst does to a moving requirement is addressed to the estimate; whether the subject is
in the picture depends on where it truly is.

This module is the source of truth. `sentry.py` compiles the tracks and reports into the exercise; the
browser reads them and repeats the estimate's arithmetic in `frontend/src/tracks.js`, which tests hold to
the values computed here.
"""
from __future__ import annotations

import hashlib
import json
import math
from functools import lru_cache
from pathlib import Path

# The one switch. While it is False the watch is played as it was before subjects moved: every requirement
# is collected at its named site, the scene stands there, and the tracks, reports, traffic and sorties ride
# in the exercise unused. It is on: the sensor console cues to the estimate, a scene steams along its track,
# and the analyst marks fixes.
LIVE = True

DURATION = 86_400
LEAD = 25_200                 # a track begins seven hours before the watch: a first report describes an earlier time
EARTH_KM = 6371.0088
KNOT_KMH = 1.852
BOX = {"lon": (104.5, 127.5), "lat": (4.5, 25.5)}        # the theatre: the box the weather is drawn in

# A locating report, as the analyst receives it.
REPORT_AGE = (3600, 14_400)   # one to four hours old when it arrives
REPORT_EVERY = (14_400, 25_200)   # after the first, a new report comes four to seven hours after the last
REPORT_KM = (2.0, 8.0)        # its position is two to eight kilometres out
REPORT_DEG = 20.0             # its course within twenty degrees
REPORT_KN = 3.0               # its speed within three knots
REPORT_SPAN = 10_800          # course and speed are those made good over the three hours the source held the contact
# What a report is good to, as the analyst is told and as the estimate's uncertainty is reckoned.
ACCURACY = {"km": 8.0, "deg": 20.0, "kn": 3.0}

# The estimate.
FIX_KM = 1.0                  # a fix marked on an exposure is good to a kilometre
MIN_BASELINE = 1200           # two fixes give a course and speed only if their exposures are twenty minutes apart
MAX_BASELINE = 10_800         # and no more than three hours: the two most recent such fixes are used
CMG_STALE = 21_600            # and a course made good is used for six hours after its later fix
CMG_ACCURACY = {"deg": 15.0, "kn": 2.0}
# A fix is on the subject if it lies within this of the truth at the exposure's time (a formation is a few
# kilometres across; a fix beyond this is a mark on empty sea).
FIX_TRUE_KM = 3.0
FIX_NEAR = 10_800             # a worksheet may answer from two fixes whose later one is within three hours of its exposure

# The worksheet's bands.
COMPASS = ["North", "North-east", "East", "South-east", "South", "South-west", "West", "North-west"]
NO_COURSE = "None: stopped or drifting"
SPEEDS = [("Stopped or drifting", 0.0, 2.0), ("Under 8 kt", 2.0, 8.0), ("8 to 15 kt", 8.0, 15.0),
          ("15 to 25 kt", 15.0, 25.0), ("Over 25 kt", 25.0, 1e9)]
STOPPED_KN = 2.0
COURSE_TOLERANCE = 10.0       # degrees past a compass sector's edge that still earn the sector
SPEED_TOLERANCE = 1.0         # knots past a band's edge

LAND_MARGIN_KM = 15.0         # a track keeps this far off every charted coast
SITE_MARGIN_KM = 22.0         # and this far from every other requirement's site (a reef, a harbour, a channel entrance)

# Which requirements have a subject under way, and how each moves. A requirement is here for every one of
# its variants or for none: whether it is tracked must not say what it is. `feared` is the motion the
# requirement fears (its "true" variant); a report's course and speed describe that, whatever is really
# there, so the report cannot give the variant away. Speeds are knots.
#   story     "transit": a base course held through the strait, then a racetrack where the operating area ends
#             "area": a racetrack from the start, each leg the reciprocal of the last, inside a small operating area
#             "drift": no way on; set by wind and current
#   area_km   the subject stays within this of its named site for the whole watch, so the requirement's
#             sector (the air-defence picture, Red's programme, the closures) goes on describing it
#   company   how many vessels the report speaks of, in company: the same in every variant, so that a crew told to
#             find "the group reported" is told nothing of what the group is
MOTION = {
    "COMBATANTS": {
        "top_kn": 30, "area_km": 300, "anchor_km": 0, "company": 2, "source": "a partner nation's coastal surveillance radar",
        "variants": {
            # southbound through the Luzon Strait into the South China Sea, clear of Luzon and the Babuyan Islands
            "true": {"story": "transit", "base": (208, 224), "kn": (16, 20), "patrol_kn": (10, 13), "zig": (8, 18), "leg": (3600, 7200)},
            "benign": {"story": "transit", "base": (208, 224), "kn": (5.5, 7), "patrol_kn": (4, 5.5), "zig": (5, 15), "leg": (5400, 10_800)},
            "different": {"story": "transit", "base": (208, 224), "kn": (9, 12), "patrol_kn": (5, 7), "zig": (8, 18), "leg": (3600, 10_800)},
        },
    },
    "SAG": {
        "top_kn": 30, "area_km": 42, "anchor_km": 10, "company": 4, "source": "a maritime patrol aircraft's radar sweep",
        "variants": {
            # forming up: a racetrack inside a small operating area, a turn every hour to hour and a half
            "true": {"story": "area", "base": (0, 360), "kn": (10, 13), "patrol_kn": (10, 13), "zig": (0, 25), "leg": (3600, 5400)},
            # the north-east monsoon sets a hull with no way on to the south-west at about a knot
            "benign": {"story": "drift", "base": (205, 250), "kn": (0.6, 1.2), "zig": (0, 20), "leg": (7200, 14_400)},
            "different": {"story": "drift", "base": (205, 250), "kn": (0.4, 0.9), "zig": (0, 20), "leg": (7200, 14_400)},
        },
    },
}

# Requirements in two parts. Some requirements are about a place and about something that may have left it: the
# large ships at Yulin and the column they would make at sea; the entrance to the Bashi Channel and the line of
# buoys a merchant master reported across it. Such a requirement keeps its named site as its fixed part and is
# given a second target, its moving part, which is located and tracked as COMBATANTS and SAG are: it has a
# hidden true track (or none, where nothing is there), locating reports, an estimate, fixes and an uncertainty.
# An exposure supports the observables of the parts it shows; a finding rests on the parts together.
#
# A requirement is here for every one of its variants or for none, and the words it is issued with are the
# same in every variant: whether the moving part exists at all is part of what is asked.
#   on        the switch for this key alone. Off, the requirement is compiled and played as one site, as it was
#             before, and nothing else changes.
#   fixed, moving   the two parts: an id, the words the worksheet and the desk use for it and, for the moving
#             part, the title and frame of its own target
#   shows     for each variant, the parts that have something to show: the reading each supports by itself, and
#             whether it settles that reading by itself (`sure`). The requirement's own reading is supported only
#             by all of them together. One of two is part of the answer: it supports its own reading, and the
#             requirement is half satisfied. Where it is not sure the reading is probable at most: an empty pier
#             says the ships have gone and not where; ships seen alongside have certainly not sailed
#             (scoring.js).
#   report    what the analyst is given about the moving part:
#             "reckoned"  no source holds a contact. The watch reckons where the feared activity would be if it
#                         had begun when the indications did: from the site at that time, on the course and at
#                         the speed of a standard departure. It is given once, with the requirement; it is true
#                         whatever is there, and where nothing has left it is an estimate of empty sea.
#             "sighting"  a position and a time and nothing else: no course or speed is offered
#   words     what a crew that holds a contact calls it, where the number of vessels is not the same in every
#             variant and so cannot be said (`company` is then only how many returns a sweep must show together)
#   depart_km a sortie's first leg, straight out of the harbour on its base course: inside the margins a track
#             otherwise keeps from the coast and from other sites, which a ship leaving port cannot keep
#   variants  as MOTION's, with two more stories: "sortie" (in harbour until the time it leaves, then a transit)
#             and "moored" (it does not move); None where the moving part does not exist
PART_SUFFIX = "b"             # the moving part's target is named after its requirement: PIR-3 and PIR-3b
DEPART_ERROR = 1200           # a sortie leaves within twenty minutes of the time the reckoning assumes
MIXED = {
    "SORTIE": {
        "on": True, "top_kn": 30, "area_km": 260, "anchor_km": 0, "company": 4, "words": "a column of vessels", "depart_km": 26, "report": "reckoned",
        "source": "the watch's own reckoning from the surge in signals",
        "fixed": {"id": "harbour", "name": "the harbour"},
        "moving": {"id": "sea", "name": "to seaward", "title": "South of Yulin, to seaward", "extent_m": 3600},
        "shows": {"true": {"harbour": {"reading": "CONFIRMED", "sure": False}, "sea": {"reading": "CONFIRMED", "sure": False}},
                  "benign": {"harbour": {"reading": "NEGATIVE", "sure": True}},
                  "different": {"harbour": {"reading": "NEGATIVE", "sure": True}, "sea": {"reading": "OTHER_THREAT", "sure": True}}},
        "variants": {
            # out by the swept channel and south into the South China Sea, clear of the Vietnamese coast and the Paracels
            "true": {"story": "sortie", "base": (168, 190), "kn": (13, 16), "patrol_kn": (9, 12), "zig": (4, 12), "leg": (3600, 7200)},
            "benign": None,
            "different": {"story": "sortie", "base": (168, 190), "kn": (22, 27), "patrol_kn": (9, 13), "zig": (4, 12), "leg": (2700, 5400)},
        },
    },
    "BARRIER": {
        "on": True, "top_kn": 6, "area_km": 170, "anchor_km": 0, "company": 2, "report": "sighting",
        "source": "a merchant master's sighting",
        "fixed": {"id": "entrance", "name": "the entrance"},
        "moving": {"id": "line", "name": "the line reported", "title": "Bashi Channel, the line reported", "extent_m": 3200},
        # (where the line lies anchored the two parts are one picture; where craft are laying, the entrance by itself
        # shows only the slicks of their runs, which settle nothing)
        "shows": {"true": {"entrance": {"reading": "CONFIRMED", "sure": True}, "line": {"reading": "CONFIRMED", "sure": True}},
                  "benign": {"entrance": {"reading": "NEGATIVE", "sure": False}, "line": {"reading": "NEGATIVE", "sure": True}},
                  "different": {"line": {"reading": "OTHER_THREAT", "sure": True}}},
        "variants": {
            # a barrier is anchored: it lies where it was laid
            "true": {"story": "moored"},
            # a string of pens under tow makes three knots, down the channel toward the lee of the land
            "benign": {"story": "transit", "base": (215, 238), "kn": (2.7, 3.4), "patrol_kn": (2.7, 3.4), "zig": (3, 10), "leg": (5400, 10_800)},
            # two craft laying: runs of a mile across the entrance and back, in company
            "different": {"story": "area", "base": (80, 100), "kn": (4.5, 5.5), "patrol_kn": (4.5, 5.5), "zig": (0, 0), "leg": (600, 780), "area_km": 3},
        },
    },
}


def moving(key: str) -> bool:
    return key in MOTION


def mixed(key: str) -> bool:
    """Whether a requirement is compiled in two parts: it is in the table, its own switch is on, and subjects
    move at all (LIVE)."""
    return bool(LIVE and MIXED.get(key, {}).get("on"))


def _spec(key: str) -> dict:
    return MOTION[key] if key in MOTION else MIXED[key]


def _roll(seed, key: str) -> float:
    return int.from_bytes(hashlib.sha256(f"{seed}|tracks|{key}".encode()).digest()[:8], "big") / 2 ** 64


def _between(pair, u: float) -> float:
    return pair[0] + (pair[1] - pair[0]) * u


# ------------------------------------------------------------------ geometry on the sphere (as geo.js)
def km(a: dict, b: dict) -> float:
    la, lb = math.radians(a["lat"]), math.radians(b["lat"])
    h = math.sin((lb - la) / 2) ** 2 + math.cos(la) * math.cos(lb) * math.sin(math.radians(b["lon"] - a["lon"]) / 2) ** 2
    return 2 * EARTH_KM * math.asin(math.sqrt(max(0.0, min(1.0, h))))


def bearing(a: dict, b: dict) -> float:
    dl, la, lb = math.radians(b["lon"] - a["lon"]), math.radians(a["lat"]), math.radians(b["lat"])
    y = math.sin(dl) * math.cos(lb)
    x = math.cos(la) * math.sin(lb) - math.sin(la) * math.cos(lb) * math.cos(dl)
    return (math.degrees(math.atan2(y, x)) + 360) % 360


def destination(a: dict, bearing_deg: float, distance_km: float) -> dict:
    d, b, la = distance_km / EARTH_KM, math.radians(bearing_deg), math.radians(a["lat"])
    lat = math.asin(math.sin(la) * math.cos(d) + math.cos(la) * math.sin(d) * math.cos(b))
    lon = math.radians(a["lon"]) + math.atan2(math.sin(b) * math.sin(d) * math.cos(la), math.cos(d) - math.sin(la) * math.sin(lat))
    return {"lat": math.degrees(lat), "lon": (math.degrees(lon) + 540) % 360 - 180}


def position(route: list[dict], t: float) -> dict:
    """Where a route is at time t: the great circle between its waypoints, as `positionAt` in timeline.js."""
    if t <= route[0]["t"]:
        return {"lat": route[0]["lat"], "lon": route[0]["lon"]}
    if t >= route[-1]["t"]:
        return {"lat": route[-1]["lat"], "lon": route[-1]["lon"]}
    lo, hi = 0, len(route) - 1
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if route[mid]["t"] <= t:
            lo = mid
        else:
            hi = mid
    a, b = route[lo], route[hi]
    f = (t - a["t"]) / (b["t"] - a["t"])

    def unit(p):
        la, lo_ = math.radians(p["lat"]), math.radians(p["lon"])
        return math.cos(la) * math.cos(lo_), math.cos(la) * math.sin(lo_), math.sin(la)

    av, bv = unit(a), unit(b)
    omega = math.acos(max(-1.0, min(1.0, av[0] * bv[0] + av[1] * bv[1] + av[2] * bv[2])))
    so = math.sin(omega)
    if omega < 1e-7 or abs(so) < 1e-7:
        p = [x + (y - x) * f for x, y in zip(av, bv)]
    else:
        p = [(x * math.sin((1 - f) * omega) + y * math.sin(f * omega)) / so for x, y in zip(av, bv)]
    return {"lat": math.degrees(math.atan2(p[2], math.hypot(p[0], p[1]))), "lon": math.degrees(math.atan2(p[1], p[0]))}


def state(route: list[dict], t: float) -> dict:
    """Position, course and speed on a track at time t. Course and speed are those of the leg under way."""
    i = 0
    for k in range(len(route) - 1):
        if route[k]["t"] <= t:
            i = k
    a, b = route[i], route[i + 1]
    dist = km(a, b)
    kn = dist / ((b["t"] - a["t"]) / 3600) / KNOT_KMH
    # a hull making no way has no course; one barely moving keeps the heading of its drift
    course = bearing(a, b) if dist > 1e-6 else 0.0
    return {**position(route, t), "course": course, "kn": kn}


# ------------------------------------------------------------------ the charted coast
CELL = 0.5


@lru_cache(maxsize=1)
def _coast() -> tuple[dict, list]:
    """The coastline the game ships (Natural Earth 1:50m land near the theatre, watchfloor/web/geo.js),
    as segments indexed on a half-degree grid, and the rings with their bounds."""
    text = (Path(__file__).resolve().parent / "web" / "geo.js").read_text()
    body = text[text.index("window.CA_GEO=") + len("window.CA_GEO="):].rstrip().rstrip(";")
    cells: dict = {}
    rings = []
    for ring in json.loads(body)["land50"]:
        pts = ring if ring[0] == ring[-1] else ring + [ring[0]]
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        rings.append((min(xs), max(xs), min(ys), max(ys), pts))
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            for cx in range(math.floor(min(x1, x2) / CELL), math.floor(max(x1, x2) / CELL) + 1):
                for cy in range(math.floor(min(y1, y2) / CELL), math.floor(max(y1, y2) / CELL) + 1):
                    cells.setdefault((cx, cy), []).append((x1, y1, x2, y2))
    return cells, rings


def coast_km(lat: float, lon: float, limit: float = 60.0) -> float:
    """Distance to the nearest charted coast, or `limit` when none is that near."""
    cells, _ = _coast()
    kx, ky = 111.19 * math.cos(math.radians(lat)), 111.19
    reach_x, reach_y = math.ceil(limit / kx / CELL), math.ceil(limit / ky / CELL)
    cx, cy = math.floor(lon / CELL), math.floor(lat / CELL)
    best = limit
    for ix in range(cx - reach_x, cx + reach_x + 1):
        for iy in range(cy - reach_y, cy + reach_y + 1):
            for x1, y1, x2, y2 in cells.get((ix, iy), ()):
                ax, ay, bx, by = (x1 - lon) * kx, (y1 - lat) * ky, (x2 - lon) * kx, (y2 - lat) * ky
                dx, dy = bx - ax, by - ay
                span = dx * dx + dy * dy
                f = 0.0 if span < 1e-12 else max(0.0, min(1.0, -(ax * dx + ay * dy) / span))
                best = min(best, math.hypot(ax + f * dx, ay + f * dy))
    return best


def on_land(lat: float, lon: float) -> bool:
    _, rings = _coast()
    inside = False
    for x0, x1, y0, y1, pts in rings:
        if not (x0 <= lon <= x1 and y0 <= lat <= y1):
            continue
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            if (ay > lat) != (by > lat) and lon < ax + (bx - ax) * (lat - ay) / (by - ay):
                inside = not inside
    return inside


def _clear(a: dict, b: dict, site: dict, area_km: float, keep_out: list[dict]) -> bool:
    """A leg is good if all of it lies in the operating area, in the theatre, off the coast and away from
    the other requirements' sites."""
    steps = max(1, math.ceil(km(a, b) / 5.0))
    for i in range(1, steps + 1):
        f = i / steps
        p = position([{"t": 0, **a}, {"t": 1, **b}], f)
        if km(site, p) > area_km:
            return False
        if not (BOX["lat"][0] + 0.5 <= p["lat"] <= BOX["lat"][1] - 0.5 and BOX["lon"][0] + 0.5 <= p["lon"] <= BOX["lon"][1] - 0.5):
            return False
        if coast_km(p["lat"], p["lon"], LAND_MARGIN_KM) < LAND_MARGIN_KM:
            return False
        if any(km(p, q) < SITE_MARGIN_KM for q in keep_out):
            return False
    return True


# ------------------------------------------------------------------ the truth
def report_times(seed, key: str, issued: int) -> list[tuple[int, int]]:
    """(received, time described) for each locating report on a requirement: one with the requirement, then
    another four to seven hours after each, by the seed, to the end of the watch. The source reports when it
    has something, not by anyone's clock."""
    out, received, k = [], issued, 0
    while received < DURATION:
        age = 60 * round(_between(REPORT_AGE, _roll(seed, f"{key}:report:{k}:age")) / 60)
        out.append((received, received - age))
        k += 1
        received += 60 * round(_between(REPORT_EVERY, _roll(seed, f"{key}:report:{k}:when")) / 60)
    return out


def make_track(seed, key: str, variant: str, issued: int, site: dict, keep_out: list[dict]) -> list[dict]:
    """The true track of one requirement's subject from `LEAD` before the watch to its end.

    The track passes its anchor (the named site, or a point near it) at the time the first report
    describes, so the requirement's place name is where the subject was last reported. Draws that fix the
    geometry (base course, anchor) are shared by a requirement's variants; speed and leg lengths belong to
    the variant. Every leg is tried against the coast, the theatre, the operating area and the other
    requirements' sites, and turned or shortened until it clears them.
    """
    spec, v = _spec(key), _spec(key)["variants"][variant]
    tag = f"{key}:{variant}"
    t0 = report_times(seed, key, issued)[0][1]
    anchor = destination(site, 360 * _roll(seed, f"{key}:anchor:bearing"), spec["anchor_km"] * _roll(seed, f"{key}:anchor:range"))
    anchor = {"lat": round(anchor["lat"], 6), "lon": round(anchor["lon"], 6)}
    if v["story"] == "moored":
        return [{"t": -LEAD, **anchor}, {"t": DURATION, **anchor}]
    base = _between(v["base"], _roll(seed, f"{key}:base" if v["story"] != "drift" else f"{key}:set"))
    area = v.get("area_km", spec["area_km"])
    start, started = dict(anchor), t0

    def leg(n, direction):
        """The n-th leg out from the anchor: its length in seconds, the zig off the base course, its speed."""
        seconds = 60 * round(_between(v["leg"], _roll(seed, f"{tag}:{direction}:{n}:seconds")) / 60)
        zig = _between(v["zig"], _roll(seed, f"{tag}:{direction}:{n}:zig")) * (1 if n % 2 else -1)
        # the speed changes now and then, not every leg
        k = n
        while k > 0 and _roll(seed, f"{tag}:{direction}:{k}:change") > 0.35:
            k -= 1
        return seconds, zig, _roll(seed, f"{tag}:{direction}:{k}:speed")

    def run(direction, until):
        """Lay legs from the anchor forward to the end of the watch, or backward to the track's start."""
        forward = direction == "fwd"
        points, at, t, n, sense = [], dict(start), started, 0, 1
        patrol = v["story"] not in ("transit", "sortie")           # a transit becomes a patrol when it reaches the edge of its area
        while (t < until) if forward else (t > until):
            seconds, zig, speed = leg(n, direction)
            left = abs(until - t)
            seconds = left if left - seconds < 600 else seconds      # no stub of a leg at the end
            n += 1
            if patrol and v["story"] != "drift":
                sense = -sense                     # on station: a racetrack, each leg the reciprocal of the last
            choice = None
            for flip in (1, -1):
                for z in (zig, -zig, 0.0, zig / 2, -zig / 2):
                    for part in (1.0, 0.5):
                        kn = _between(v["patrol_kn"] if (patrol or flip < 0) and "patrol_kn" in v else v["kn"], speed)
                        course = (base + (0 if sense * flip > 0 else 180) + z) % 360
                        span = seconds if part == 1.0 else 60 * max(1, round(seconds * part / 60))
                        dist = kn * KNOT_KMH * span / 3600
                        # walking backward, the leg ends where we stand: it began `dist` astern
                        end = destination(at, course if forward else (course + 180) % 360, dist)
                        end = {"lat": round(end["lat"], 6), "lon": round(end["lon"], 6)}
                        if _clear(at, end, site, area, keep_out):
                            choice = (end, span, flip)
                            break
                    if choice:
                        break
                if choice:
                    break
            if choice is None:
                # hemmed in on the base line (a corner of the area, another site's waters): stand off on whatever
                # course is clear for half a leg, and only if there is none lie to
                span = 60 * max(1, round(seconds / 120))
                kn = _between(v.get("patrol_kn", v["kn"]), speed)
                for step in range(1, 12):
                    course = (base + step * 30) % 360
                    end = destination(at, course if forward else (course + 180) % 360, kn * KNOT_KMH * span / 3600)
                    end = {"lat": round(end["lat"], 6), "lon": round(end["lon"], 6)}
                    if _clear(at, end, site, area, keep_out):
                        choice = (end, span, 1)
                        break
                else:
                    choice = (dict(at), seconds, 1)
            end, seconds, flip = choice
            if flip < 0:
                sense, patrol = -sense, True
            t = t + seconds if forward else t - seconds
            at = end
            points.append({"t": int(t), "lat": at["lat"], "lon": at["lon"]})
        return points

    if v["story"] == "sortie":
        # In harbour until it leaves: within twenty minutes of the time the reckoning assumes (the same for every
        # variant). Then straight out on the base course at the speed of its first leg, until it is clear of the
        # land, and from there a transit like any other.
        left = int(t0 + 60 * round((2 * _roll(seed, f"{key}:depart") - 1) * DEPART_ERROR / 60))
        kn = _between(v["kn"], leg(0, "fwd")[2])
        out = destination(anchor, base, spec["depart_km"])
        out = {"lat": round(out["lat"], 6), "lon": round(out["lon"], 6)}
        assert not any(on_land(**position([{"t": 0, **anchor}, {"t": 1, **out}], f / 8)) for f in range(1, 9)), (key, variant, "the way out crosses land")
        start, started = out, left + 60 * max(1, round(spec["depart_km"] / (kn * KNOT_KMH) * 60))
        route = [{"t": -LEAD, **anchor}, {"t": left, **anchor}, {"t": int(started), **out}] + run("fwd", DURATION)
    else:
        ahead = run("fwd", DURATION)
        astern = run("back", -LEAD)
        route = list(reversed(astern)) + [{"t": int(t0), **anchor}] + ahead
    assert route[0]["t"] == -LEAD and route[-1]["t"] == DURATION, (key, variant, route[0], route[-1])
    return route


def make_reports(seed, key: str, pir_id: str, issued: int, truth: list[dict], feared: list[dict]) -> list[dict]:
    """The locating reports on one requirement. The position is the subject's own, out by a few kilometres;
    the course and speed are what the source expected of the activity the requirement fears, so they are
    right, within their error, only when that is what is there."""
    out = []
    for k, (received, t) in enumerate(report_times(seed, key, issued)):
        tag = f"{key}:report:{k}"
        at = destination(position(truth, t), 360 * _roll(seed, f"{tag}:bearing"), _between(REPORT_KM, _roll(seed, f"{tag}:range")))
        # what the source saw the feared activity make good while it held it: a zig-zag averages out, and a
        # group working an area is reported as nearly stationary, not as steaming off on its present leg
        before, now = position(feared, t - REPORT_SPAN), position(feared, t)
        expected = made_good({**before, "at": t - REPORT_SPAN}, {**now, "at": t})
        course = (expected["course"] + (2 * _roll(seed, f"{tag}:course") - 1) * REPORT_DEG) % 360
        kn = max(0.0, expected["kn"] + (2 * _roll(seed, f"{tag}:speed") - 1) * REPORT_KN)
        out.append({"id": f"{pir_id}-LR{k + 1}", "received": int(received), "t": int(t), "lat": round(at["lat"], 4), "lon": round(at["lon"], 4),
                    # a report gives a course to the nearest five degrees and a speed to the knot
                    "course": int(5 * round(course / 5)) % 360, "kn": int(round(kn)), "source": _spec(key)["source"]})
    return out


def make_sightings(seed, key: str, target: str, issued: int, truth: list[dict]) -> list[dict]:
    """Sightings of the moving part of a requirement in two parts: where it was and when, out by a few
    kilometres, and no more. Whoever saw it offered no course or speed, so the estimate made from a sighting
    stands where the sighting was and grows less sure with time."""
    out = []
    for k, (received, t) in enumerate(report_times(seed, key, issued)):
        tag = f"{key}:report:{k}"
        at = destination(position(truth, t), 360 * _roll(seed, f"{tag}:bearing"), _between(REPORT_KM, _roll(seed, f"{tag}:range")))
        out.append({"id": f"{target}-LR{k + 1}", "kind": "sighting", "received": int(received), "t": int(t), "lat": round(at["lat"], 4), "lon": round(at["lon"], 4),
                    "course": 0, "kn": 0, "source": MIXED[key]["source"]})
    return out


def make_reckoning(seed, key: str, target: str, issued: int, site: dict, feared: list[dict]) -> list[dict]:
    """The one thing the analyst is given about a sortie that may not have happened: no contact, but where the
    feared activity would be if it had begun when the indications did. The datum is the site at that time; the
    course and speed are those of a standard departure (what the feared track makes good in its first three
    hours at sea), out by the error any report's course and speed have. It says nothing of what is there."""
    received, t = report_times(seed, key, issued)[0]
    left = next(p["t"] for p, q in zip(feared, feared[1:]) if km(p, q) > 1e-6)
    expected = made_good({**position(feared, left), "at": left}, {**position(feared, left + REPORT_SPAN), "at": left + REPORT_SPAN})
    tag = f"{key}:report:0"
    course = (expected["course"] + (2 * _roll(seed, f"{tag}:course") - 1) * REPORT_DEG) % 360
    kn = max(0.0, expected["kn"] + (2 * _roll(seed, f"{tag}:speed") - 1) * REPORT_KN)
    return [{"id": f"{target}-LR1", "kind": "reckoned", "received": int(received), "t": int(t), "lat": round(site["lat"], 4), "lon": round(site["lon"], 4),
             "course": int(5 * round(course / 5)) % 360, "kn": int(round(kn)), "source": MIXED[key]["source"]}]


def compile_parts(seed, key: str, variant: str, pir_id: str, issued: int, site: dict, keep_out: list[dict]) -> dict:
    """The two parts of one requirement, as the exercise carries them: the words for each, the moving part's own
    target (its name, its frame, its reports, what a report is good to and, hidden, its true track: none where
    nothing is there, and `leaves` the time a sortie puts to sea), and, hidden, which parts have something to
    show in this variant and what each supports by itself."""
    spec, target = MIXED[key], pir_id + PART_SUFFIX
    v = spec["variants"][variant]
    truth = make_track(seed, key, variant, issued, site, keep_out) if v else None
    if spec["report"] == "reckoned":
        feared = truth if variant == "true" else make_track(seed, key, "true", issued, site, keep_out)
        reports = make_reckoning(seed, key, target, issued, site, feared)
    else:
        reports = make_sightings(seed, key, target, issued, truth)
    axis = None if not v or v["story"] in ("drift", "moored") else round(_between(v["base"], _roll(seed, f"{key}:base")), 1)
    return {"fixed": dict(spec["fixed"]),
            "moving": {**spec["moving"], "target": target, "report": spec["report"],
                       "motion": {"top_kn": spec["top_kn"], "accuracy": dict(ACCURACY), "company": spec["company"], **({"words": spec["words"]} if "words" in spec else {})},
                       "reports": reports, "track": truth, "axis": axis,
                       "leaves": truth[1]["t"] if v and v["story"] == "sortie" else None},
            "shows": {part: dict(what) for part, what in spec["shows"][variant].items()}}


def compile_requirement(seed, key: str, variant: str, pir_id: str, issued: int, site: dict, keep_out: list[dict]) -> dict:
    """What the exercise carries for one requirement: nothing for a fixed site; for a subject under way its
    reports, what a report is good to, the class's top speed, and (hidden) its true track."""
    sorties = make_sorties(seed, key, variant)
    if not moving(key):
        # (a fixed site; one in two parts keeps its site as its fixed part and carries the other beside it)
        return {"moving": False, "motion": None, "reports": [], "track": None, "axis": None, "sorties": sorties,
                "parts": compile_parts(seed, key, variant, pir_id, issued, site, keep_out) if mixed(key) else None}
    truth = make_track(seed, key, variant, issued, site, keep_out)
    feared = truth if variant == "true" else make_track(seed, key, "true", issued, site, keep_out)
    v = MOTION[key]["variants"][variant]
    # `axis` is the line the formation keeps its shape about while its ships turn together: the base course of
    # a transit or a racetrack. A group with no way on has none, and lies as its scene has it.
    axis = None if v["story"] == "drift" else round(_between(v["base"], _roll(seed, f"{key}:base")), 1)
    return {"moving": True, "motion": {"top_kn": MOTION[key]["top_kn"], "accuracy": dict(ACCURACY), "company": MOTION[key]["company"]},
            "reports": make_reports(seed, key, pir_id, issued, truth, feared), "track": truth, "axis": axis, "sorties": sorties, "parts": None}


# ------------------------------------------------------------------ the crew's search
# An aircraft sent to the estimate of a subject under way that does not find it there searches for it, as a crew
# does: out from the datum on a pattern, examining what it finds, until it holds a contact that matches the last
# report. The flying is the watch's own (frontend/src/game.js); these are the figures it goes by.
#
# The pattern is laid about the datum as it moves on the course and speed last reported (IAMSAR Manual vol. II,
# ch. 5: datum search patterns). With a course reported, a track-line search: along the reported track astern of
# the datum and ahead of it, half a track spacing to either side, then again a spacing farther out and a spacing
# longer; astern first, because a contact that has slowed is astern of where dead reckoning puts it and one that
# has kept its speed is at the datum. With no way on reported, an expanding square. Track spacing is the sweep
# width of the sensor the crew searches with (coverage factor 1): twice the distance that sensor can be steered
# from its cue, which is the console's own figure (tracks.js SEARCH), in the conditions of the moment.
# Nothing in a search waits a set time for its own sake: every part of it takes the time it takes to fly or to
# measure. The figures below are the geometry and the measurement that time follows from.
#   look_orbits   the look about the datum before the pattern begins: an aircraft on a close orbit flies this
#                 many orbits of its station with its sensor on the sea about it (2 pi r over its speed: about 11
#                 minutes for a Reaper on its 9 km orbit, 8 to 11 for the jets). A stand-off radar's look about
#                 the datum is the scan in which it first sees the sweep: no wait beyond the watch's minute
#   examine_km    a crew with a camera closes a candidate to this range, then
#   examine       `pass_orbits`: the turret's look is a pass abeam of the candidate, flown as this share of an orbit
#                 round it at the station's radius (half: from one bow quarter round to the other quarter, so
#                 the turret sees every hull from abeam and the formation from both sides): pi r over the
#                 aircraft's speed, about 5.4 minutes for a Reaper, 4 to 4.6 for the jets.
#                 `track`: a radar alone examines by tracking: how long it must watch for course and speed to be
#                 known to the tolerance of its company rule (`company` below, knots). A track of positions each
#                 good to sigma, one every `revisit_s` seconds, gives the speed to sigma * sqrt(12 * revisit) / T^1.5
#                 after T seconds (least squares over the track), so T = (sigma * sqrt(12 * revisit) / dv)^(2/3).
#                 sigma = hypot(fix_m, range * tan(azimuth_deg)): an imaging radar places a hull by its range and
#                 Doppler, to some tens of metres whatever the range; a scanning maritime radar by its beam, so its
#                 error grows with range. ASSUMED figures (nothing is published): 25 m and an image every 10 s for
#                 the imaging radars (a Ku-band strip at 0.3 m from 30 km is a synthetic aperture of about 10 s:
#                 lambda R / 2 v rho = 0.018 x 30,000 / (2 x 87 x 0.3)); 50 m, 0.2 degrees of azimuth and one sweep
#                 of the antenna every 6 s for the AN/ZPY-3. So about half a minute for an imaging radar, and for
#                 the maritime radar two and a half minutes at 50 km and five and a half at 150 km. The watch
#                 steps by the minute, so a verdict comes at the first minute at or after that time.
#   detect        what a sweep shows as worth examining: as many returns as the report speaks of vessels, no farther
#                 apart than this (km). An imaging radar and a camera at its widest give places and sizes, not
#                 movement, so any such cluster is a candidate; the maritime radar tracks every contact, and to it
#                 a candidate must also be on like courses (degrees) and at like speeds (knots).
#   company       what an examination can tell of "vessels in company": how far apart at most (km), and how nearly
#                 on one course (degrees) and at one speed (knots). A camera sees a formation keeping station; a
#                 maritime radar that tracks every contact comes near it; an imaging radar watching for some
#                 minutes is coarser, and two merchants following one another down a lane can be, to it, two
#                 vessels in company.
#   camera        a camera's sweep narrows as cloud covers the sea beneath (by the share of sky that is clear) and
#                 sees nothing once `blind` of it is covered; infrared by night sweeps `night` of the daylight width
#   contact_every while a crew holds a contact it reports the contact's position this often, seconds
#   contact_km    and that position is good to this, kilometres
#   disagree_km   a fix the analyst marks farther than this from the crew's contact overrules the crew
#   release_km    a new locating report farther than this from the held contact releases it
#   risk_margin   the crew does not take the pattern where the six-hour engagement risk is more than this above
#                 the risk of the orbit it was sent to
#   retry         a candidate that could not be examined (cloud) is looked at again after this long, seconds
#   lost          seconds a camera may lose a held contact under cloud before the crew calls it lost
CREW = {
    "look_orbits": 1.0,
    "examine": {"pass_orbits": 0.5,
                "track": {"maritimeRadar": {"fix_m": 50.0, "azimuth_deg": 0.2, "revisit_s": 6.0}, "standoffRadar": {"fix_m": 25.0, "azimuth_deg": 0.0, "revisit_s": 10.0},
                          "radar": {"fix_m": 25.0, "azimuth_deg": 0.0, "revisit_s": 10.0}, "tacticalRadar": {"fix_m": 25.0, "azimuth_deg": 0.0, "revisit_s": 10.0}}},
    "examine_km": 10.0,
    "detect": {"turret": {"km": 4.0}, "maritimeRadar": {"km": 5.0, "deg": 20.0, "kn": 3.0}, "standoffRadar": {"km": 10.0},
               "radar": {"km": 10.0}, "tacticalRadar": {"km": 10.0}},
    "company": {"turret": {"km": 2.0, "deg": 10.0, "kn": 1.0}, "maritimeRadar": {"km": 3.0, "deg": 15.0, "kn": 1.5},
                "standoffRadar": {"km": 6.0, "deg": 20.0, "kn": 3.0}, "radar": {"km": 6.0, "deg": 20.0, "kn": 3.0},
                "tacticalRadar": {"km": 6.0, "deg": 20.0, "kn": 3.0}},
    "camera": {"blind": 0.6, "night": 0.6},
    "contact_every": 300, "contact_km": 1.0, "disagree_km": 5.0, "release_km": 30.0,
    "risk_margin": 0.05, "retry": 1800, "lost": 900,
}


def contacts_at(contacts: list[dict], as_of: float) -> list[dict]:
    """The crews' contact reports that stand at a moment: those sent by then and not since voided (the crew
    released the contact as the wrong one, or the analyst overruled it); in order of the times they describe."""
    return sorted((c for c in contacts if c["t"] <= as_of and not (c.get("void") is not None and c["void"] <= as_of)), key=lambda c: (c["at"], c["t"]))


# ------------------------------------------------------------------ the analyst's estimate
def dead_reckon(datum: dict, course: float, kn: float, t: float) -> dict:
    hours = max(0.0, t - datum["at"]) / 3600
    return destination(datum, course, kn * KNOT_KMH * hours)


def fixes_at(fixes: list[dict], as_of: float) -> list[dict]:
    """The fixes that stand at a moment: for each exposure the latest mark made by then, unless it was
    withdrawn; in order of the exposures' times."""
    latest: dict = {}
    for f in sorted(fixes, key=lambda f: f["t"]):
        if f["t"] <= as_of:
            latest[f["shot"]] = f
    return sorted((f for f in latest.values() if not f.get("clear")), key=lambda f: (f["at"], f["t"]))


def fix_pair(fixes: list[dict]):
    """The two fixes that give a course and speed: the newest, and the latest before it that is at least
    `MIN_BASELINE` and at most `MAX_BASELINE` older. None if there is no such pair."""
    if len(fixes) < 2:
        return None
    last = fixes[-1]
    for f in reversed(fixes[:-1]):
        if MIN_BASELINE <= last["at"] - f["at"] <= MAX_BASELINE:
            return f, last
    return None


def made_good(a: dict, b: dict) -> dict:
    return {"course": bearing(a, b) if km(a, b) > 1e-6 else 0.0, "kn": km(a, b) / ((b["at"] - a["at"]) / 3600) / KNOT_KMH}


def estimate(reports: list[dict], fixes: list[dict], motion: dict, t: float, as_of: float | None = None, contacts: list[dict] | None = None) -> dict:
    """Where the analyst's information puts the subject at time t, knowing what was known at `as_of`.

    Dead reckoning from the newest of the last report received, the last fix made and the last contact report
    of an aircraft's crew (a fix before a contact report of the same time), on the course and speed last
    reported or, once two of the fixes and contact reports stand twenty minutes to three hours apart, the
    course and speed made good between them. With it goes the radius the estimate could be out by: the datum's
    own error, growing with the time since it at the rate the error in course and speed allows, and never more
    than the class's top speed could carry it.
    """
    as_of = t if as_of is None else as_of
    known = [r for r in reports if r["received"] <= as_of] or reports[:1]
    report = known[-1]
    # the positions held: the analyst's fixes and the crews' contact reports, in order of the times they describe
    held = sorted([{**f, "kind": "fix"} for f in fixes_at(fixes, as_of)] + [{**c, "kind": "contact"} for c in contacts_at(contacts or [], as_of)],
                  key=lambda p: (p["at"], 0 if p["kind"] == "contact" else 1, p["t"]))
    datum = {"kind": "report", "id": report["id"], "at": report["t"], "lat": report["lat"], "lon": report["lon"]}
    if held and held[-1]["at"] >= report["t"]:
        f = held[-1]
        datum = {"kind": f["kind"], "id": f["id"], "at": f["at"], "lat": f["lat"], "lon": f["lon"]}
    pair = fix_pair(held)
    if pair and datum["at"] - pair[1]["at"] <= CMG_STALE:
        way, by, acc = made_good(*pair), ("fixes" if "fix" in (pair[0]["kind"], pair[1]["kind"]) else "contacts"), CMG_ACCURACY
    else:
        way, by, acc = {"course": float(report["course"]), "kn": float(report["kn"])}, "report", motion["accuracy"]
    hours = max(0.0, t - datum["at"]) / 3600
    start = motion["accuracy"]["km"] if datum["kind"] == "report" else CREW["contact_km"] if datum["kind"] == "contact" else FIX_KM
    growth = math.hypot(way["kn"] * math.sin(math.radians(acc["deg"])), acc["kn"]) * KNOT_KMH
    farthest = start + motion["top_kn"] * KNOT_KMH * hours
    at = dead_reckon(datum, way["course"], way["kn"], t)
    return {"lat": at["lat"], "lon": at["lon"], "course": way["course"], "kn": way["kn"], "by": by, "datum": datum,
            "radius_km": min(start + growth * hours, farthest), "farthest_km": farthest, "age": max(0.0, t - datum["at"])}


# ------------------------------------------------------------------ the worksheet's course and speed
def course_answers(course: float, kn: float) -> list[str]:
    """The compass points that earn the course line for a true course: the sector it lies in and, within
    the tolerance of a sector's edge, its neighbour. A hull with no way on has no course."""
    if kn < STOPPED_KN:
        return [NO_COURSE]
    out = []
    for i, name in enumerate(COMPASS):
        off = abs((course - i * 45 + 180) % 360 - 180)
        if off <= 22.5 + COURSE_TOLERANCE:
            out.append((off, name))
    return [name for _, name in sorted(out)]


def speed_answers(kn: float) -> list[str]:
    """The speed bands that earn the speed line: the band the true speed lies in and, within the tolerance
    of a band's edge, its neighbour. The edge between drifting and making way is drawn finer than the rest."""
    out = []
    for name, lo, hi in SPEEDS:
        below = 0.5 if lo == STOPPED_KN else SPEED_TOLERANCE
        above = 0.5 if hi == STOPPED_KN else SPEED_TOLERANCE
        if lo - below <= kn < hi + above:
            out.append((0 if lo <= kn < hi else 1, name))
    return [name for _, name in sorted(out)]


# ------------------------------------------------------------------ neutral shipping
# The Luzon Strait and the waters west of Luzon are busy. Merchant ships run the lanes below in both
# directions through the operating areas of the moving requirements, and fishing boats work the banks, so a
# wide radar field over an estimate shows several returns and the analyst must go and look. Each vessel is a
# route like a subject's track, compiled with the exercise and present in the world for every sensor. Nothing
# marks one. A lane is waypoints (lat, lon); vessels are scattered `spread_km` either side of it.
LANES = [
    # the trunk route between the South China Sea and Japan, through the Bashi Channel
    {"name": "bashi", "points": [(16.6, 117.9), (19.4, 119.95), (21.33, 121.42), (23.7, 124.3)], "spread_km": 14, "per_hour": 0.36},
    # the same traffic by the Balintang Channel, south of the Batanes
    {"name": "balintang", "points": [(16.9, 118.6), (19.25, 120.15), (19.95, 122.1), (21.4, 125.6)], "spread_km": 10, "per_hour": 0.24},
    # the lane up the west side of Luzon, which passes east of Scarborough Shoal
    {"name": "west-luzon", "points": [(11.2, 116.9), (13.6, 118.05), (15.3, 118.72), (17.4, 119.3)], "spread_km": 22, "per_hour": 0.36},
    # Manila and Subic to Hong Kong, across the north of the shoal's waters
    {"name": "manila-hong-kong", "points": [(14.3, 120.05), (15.55, 118.5), (18.2, 115.9), (21.3, 114.7)], "spread_km": 16, "per_hour": 0.24},
]
# What sails a lane: the ship kit's kind, the share of the traffic, knots, and (bulk carriers) the lengths built.
MERCHANTS = [("bulk", 0.34, (11, 14.5)), ("tanker", 0.3, (11.5, 15)), ("roro", 0.2, (15, 20)), ("heavylift", 0.08, (10, 13)), ("survey", 0.08, (8, 11))]
BULK_LENGTHS = (190, 210, 225)
# Where the boats fish: a centre, a radius, and how many. They keep off the requirements' own sites.
FISHING = [{"name": "bashi", "lat": 21.15, "lon": 121.6, "radius_km": 85, "boats": 8}, {"name": "scarborough", "lat": 15.3, "lon": 118.2, "radius_km": 85, "boats": 8}]
TRAFFIC_COAST_KM = 7.0        # a vessel keeps this far off the charted coast
TRAFFIC_SITE_KM = 14.0        # and this far from every requirement's site


def _free(a: dict, b: dict, sites: list[dict]) -> bool:
    steps = max(1, math.ceil(km(a, b) / 6.0))
    for i in range(steps + 1):
        p = position([{"t": 0, **a}, {"t": 1, **b}], i / steps)
        if coast_km(p["lat"], p["lon"], TRAFFIC_COAST_KM) < TRAFFIC_COAST_KM or any(km(p, q) < TRAFFIC_SITE_KM for q in sites):
            return False
    return True


def make_traffic(seed, sites: list[dict]) -> list[dict]:
    """The merchant ships and fishing boats of one exercise: `{id, kind, kn, route}` and, where the model
    needs them, `L`, `tint` and `size`. A route is waypoints `{t, lat, lon}`; a vessel is in the world only
    between its first and last. Drawn by the seed alone, whatever requirements the exercise holds."""
    out = []

    def add(kind, kn, route, **more):
        out.append({"id": f"T-{len(out) + 1:03d}", "kind": kind, "kn": round(kn, 1), **more,
                    "route": [{"t": int(round(t)), "lat": round(p["lat"], 5), "lon": round(p["lon"], 5)} for t, p in route]})

    for lane in LANES:
        line = [{"lat": a, "lon": b} for a, b in lane["points"]]
        for way in ("up", "down"):
            pts = line if way == "up" else line[::-1]
            length = math.fsum(km(a, b) for a, b in zip(pts, pts[1:]))  # fsum: the same on every Python (sum() changed in 3.12)
            t, n = -LEAD - length / (10 * KNOT_KMH) * 3600, 0
            while t < DURATION:
                tag = f"lane:{lane['name']}:{way}:{n}"
                n += 1
                t += 3600 / lane["per_hour"] * (0.35 + 1.3 * _roll(seed, f"{tag}:gap"))       # the next ship along
                pick, kind, speeds = _roll(seed, f"{tag}:kind"), MERCHANTS[-1][0], MERCHANTS[-1][2]
                for name, share, band in MERCHANTS:
                    if pick < share:
                        kind, speeds = name, band
                        break
                    pick -= share
                kn = _between(speeds, _roll(seed, f"{tag}:kn"))
                for attempt in range(4):
                    off = (2 * _roll(seed, f"{tag}:off:{attempt}") - 1) * lane["spread_km"]
                    # the lane's own line, moved bodily to one side: ships keep to the right of those coming the other way
                    course = bearing(pts[0], pts[-1])
                    moved = [destination(p, course + 90, off) for p in pts]
                    if all(_free(a, b, sites) for a, b in zip(moved, moved[1:])):
                        break
                else:
                    continue
                at, route = t, []
                for i, p in enumerate(moved):
                    if i:
                        at += km(moved[i - 1], p) / (kn * KNOT_KMH) * 3600
                    route.append((at, p))
                if route[-1][0] <= -LEAD or route[0][0] >= DURATION:
                    continue
                add(kind, kn, route, **({"L": BULK_LENGTHS[int(3 * _roll(seed, f"{tag}:L")) % 3]} if kind == "bulk" else {}))
    for ground in FISHING:
        centre = {"lat": ground["lat"], "lon": ground["lon"]}
        for n in range(ground["boats"]):
            tag = f"fishing:{ground['name']}:{n}"
            at = None
            for attempt in range(8):
                p = destination(centre, 360 * _roll(seed, f"{tag}:brg:{attempt}"), ground["radius_km"] * math.sqrt(_roll(seed, f"{tag}:rng:{attempt}")))
                if _free(p, p, sites):
                    at = p
                    break
            if at is None:
                continue
            # a boat shoots and hauls on short legs at a few knots, and lies to between them
            t, route, leg = -LEAD, [(-LEAD, at)], 0
            while t < DURATION:
                seconds = min(1800 + 5400 * _roll(seed, f"{tag}:{leg}:seconds"), DURATION - t)
                kn = 0.0 if _roll(seed, f"{tag}:{leg}:rest") < 0.3 else 2.5 + 4 * _roll(seed, f"{tag}:{leg}:kn")
                nxt = at
                for attempt in range(5):
                    q = destination(at, 360 * _roll(seed, f"{tag}:{leg}:course:{attempt}"), kn * KNOT_KMH * seconds / 3600)
                    if km(centre, q) <= ground["radius_km"] and _free(at, q, sites):
                        nxt = q
                        break
                t, at, leg = t + seconds, nxt, leg + 1
                route.append((t, at))
            add("fishing", 4.0, route, tint=int(15 * _roll(seed, f"{tag}:tint")), size=int(3 * _roll(seed, f"{tag}:size")))
    return out


# ------------------------------------------------------------------ sorties from Fiery Cross
# Where the aircraft on the apron are real they fly: a pair of fighters, or one of the large uncrewed
# aircraft, taxis out, takes off, flies a patrol racetrack some tens of kilometres from the reef, recovers
# and is turned round, and only then does the next go. So the apron is never short of more than one
# sortie's aircraft, and the count on it stays in the band the worksheet gives. Decoys do not fly.
APRON = 8                      # aircraft stands on the apron, all filled
SORTIES = {
    "FIGHTERS": {
        "true": {"ship": 2, "taxi": (360, 480), "task": (3300, 5400), "taxi_in": (300, 420), "gap": (1500, 4200),
                 "range_km": (22, 40), "alt_m": (5500, 8000), "kn": (380, 460), "leg_km": (18, 28)},
        "different": {"ship": 1, "taxi": (420, 600), "task": (9000, 16_200), "taxi_in": (360, 480), "gap": (2400, 6000),
                      "range_km": (25, 45), "alt_m": (5000, 7000), "kn": (150, 190), "leg_km": (22, 34)},
    },
}


def make_sorties(seed, key: str, variant: str) -> list[dict]:
    """The flying programme of one requirement's apron for the watch, or none. Each sortie names the
    stands it empties (`slots`), when its aircraft leave them (`taxi`), start their take-off run (`off`),
    touch down (`on`) and are back on their stands (`in`), and its patrol: the bearing and range of the
    racetrack's centre from the reef, the length of its legs, the height and the speed."""
    spec = SORTIES.get(key, {}).get(variant)
    if not spec:
        return []
    order = sorted(range(APRON // spec["ship"]), key=lambda i: _roll(seed, f"{key}:sortie:order:{i}"))
    out, n = [], 0
    t = -5400 + 7200 * _roll(seed, f"{key}:sortie:first")          # the first may already be up when the watch opens
    while t < DURATION:
        tag = f"{key}:{variant}:sortie:{n}"
        taxi = 60 * round(_between(spec["taxi"], _roll(seed, f"{tag}:taxi")) / 60)
        task = 60 * round(_between(spec["task"], _roll(seed, f"{tag}:task")) / 60)
        back = 60 * round(_between(spec["taxi_in"], _roll(seed, f"{tag}:in")) / 60)
        unit = order[n % len(order)]
        start = 60 * round(t / 60)
        out.append({"n": n, "slots": [unit * spec["ship"] + k for k in range(spec["ship"])], "taxi": int(start), "off": int(start + taxi),
                    "on": int(start + taxi + task), "in": int(start + taxi + task + back),
                    "bearing": round(360 * _roll(seed, f"{tag}:bearing"), 1), "range_km": round(_between(spec["range_km"], _roll(seed, f"{tag}:range")), 1),
                    "leg_km": round(_between(spec["leg_km"], _roll(seed, f"{tag}:leg")), 1), "alt_m": int(50 * round(_between(spec["alt_m"], _roll(seed, f"{tag}:alt")) / 50)),
                    "kn": int(round(_between(spec["kn"], _roll(seed, f"{tag}:kn"))))})
        t = out[-1]["in"] + _between(spec["gap"], _roll(seed, f"{tag}:gap"))
        n += 1
    return out


def away(sorties: list[dict], t: float) -> int:
    """How many aircraft are off their stands at time t."""
    return sum(len(s["slots"]) for s in sorties if s["taxi"] <= t < s["in"])

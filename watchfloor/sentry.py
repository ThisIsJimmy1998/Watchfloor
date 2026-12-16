"""Operation CORAL SENTRY compiled for the continuous watch.

The turn trainer (version 2.2.4) owns the exercise content: the requirement pool, the hidden variants,
the air defences, the anti-satellite sites, the White Cell event pool, the weather patterns and the Red
commander's doctrine. This module draws one exercise from that content with the trainer's own seeded
draw and lays it out on a 24-hour clock: four six-hour reporting periods, requirements issued and due
in seconds, and every table the browser needs to adjudicate collection, imagery and reporting.

Nothing here adjudicates. The browser plays the watch from this payload and the player's own decisions,
so the same seed and the same decisions always give the same watch. No model is called.
"""
from __future__ import annotations

import copy
import hashlib

from . import doctrine
from . import tracks
from . import weather as wxm
from .engine import Engine
from .scenario import load_scenario, prepare_exercise

PERIOD = 21_600
DURATION = 86_400
LEVEL_OF_RES = {"medium": "identify", "high": "classify", "very_high": "target"}
READING = {"true": "CONFIRMED", "benign": "NEGATIVE", "different": "OTHER_THREAT"}
SHIP_ICONS = ("ship", "warship", "cruiser")

# Where each requirement is collected. The places are real and named; what is found there is invented.
# `extent_m` is the width of ground the imagery of the site covers.
SITES = {
    "AMPHIB": {"title": "Yulin Naval Base, east pier", "lat": 18.221, "lon": 109.563, "extent_m": 2400},
    "SORTIE": {"title": "Yulin Naval Base, harbour mouth", "lat": 18.196, "lon": 109.558, "extent_m": 4200},
    "SUBS": {"title": "Yulin submarine base, piers", "lat": 18.203, "lon": 109.694, "extent_m": 2000},
    "RADARS": {"title": "Fiery Cross Reef, north spit", "lat": 9.563, "lon": 112.893, "extent_m": 1400},
    "FIGHTERS": {"title": "Fiery Cross Reef, airfield apron", "lat": 9.548, "lon": 112.888, "extent_m": 1200},
    "COMBATANTS": {"title": "Bashi Channel, mid-strait", "lat": 21.30, "lon": 121.55, "extent_m": 3600},
    "BARRIER": {"title": "Bashi Channel, northern entrance", "lat": 21.82, "lon": 121.28, "extent_m": 3200},
    "MILITIA": {"title": "Scarborough Shoal, lee of the bank", "lat": 15.135, "lon": 117.742, "extent_m": 2200},
    "SAG": {"title": "East of Scarborough Shoal", "lat": 15.21, "lon": 118.14, "extent_m": 5200},
    "DREDGE": {"title": "Scarborough Shoal, lagoon entrance", "lat": 15.108, "lon": 117.826, "extent_m": 2400},
}

# What each collector carries. A collector has one or more sensing modes and the operator of its sensor chooses
# among them: EO (daylight camera), IR (infrared camera), SAR (imaging radar), ISAR (a maritime radar imaging
# ships by their motion). Ground sample distance (GSD) is in metres at the reference geometry: straight down
# for a satellite, the stated slant range for an aircraft's camera, anywhere inside its range for a radar.
#
# What each system carries is taken from the public record, named beside it. The figures are training values
# set inside the public class of each sensor so that the collectors keep their places in the trainer's table
# of resolution tiers (very high under 0.4 m, high to 1 m, medium to 2.5 m); they are not performance data.
# Where the record gives no figure the entry says NOTIONAL. Nothing is listed that the record does not support:
# no satellite here carries both a camera and a radar, so none is given both.
#
# A satellite's bands are not separate modes. Each optical satellite here collects a panchromatic band and a
# coarser multispectral set together (WorldView Legion 0.34 m and eight bands at 1.36 m; Pleiades Neo 0.30 m
# and six at 1.2 m; SkySat about 0.5 m and four), and none carries short-wave infrared. The picture the game
# draws is the pan-sharpened product of both, and its rules (sharpness, cloud, daylight, dazzle, camouflage)
# say nothing that differs between one band and another, so a second choice would be a label with no effect.
# A radar satellite's spotlight, strip and scan modes are the console's own zoom from a wide field to the
# sensor's limit, not a second sensor.
def _satellite(mode: str, gsd: float, label: str, source: str) -> dict:
    return {"mode": mode, "gsd": gsd, "sensors": [{"mode": mode, "gsd": gsd, "label": label, "source": source}]}


SATELLITE_SENSORS = {
    "LEGION-4": _satellite("EO", 0.30, "Optical telescope, panchromatic with eight-band multispectral",
                           "Maxar/Vantor WorldView Legion data sheet: 34 cm panchromatic and 1.36 m eight-band VNIR at nadir; no radar"),
    "LEGION-6": _satellite("EO", 0.30, "Optical telescope, panchromatic with eight-band multispectral",
                           "Maxar/Vantor WorldView Legion data sheet: 34 cm panchromatic and 1.36 m eight-band VNIR at nadir; no radar"),
    "PNEO-4": _satellite("EO", 0.30, "Optical telescope, panchromatic with six-band multispectral",
                         "Airbus Pleiades Neo: 30 cm panchromatic and 1.2 m six-band multispectral at nadir; no radar"),
    "SKYSAT-C3": _satellite("EO", 0.50, "Optical telescope, panchromatic with four-band multispectral",
                            "Planet SkySat: 50 cm orthorectified product, panchromatic with blue, green, red and near-infrared; no radar"),
    "CAPELLA-14": _satellite("SAR", 0.40, "X-band synthetic aperture radar",
                             "Capella Space: X-band radar, spotlight to 0.5 m ground resolution (0.25 m azimuth); no optical payload"),
    "CAPELLA-13": _satellite("SAR", 0.40, "X-band synthetic aperture radar",
                             "Capella Space: X-band radar, spotlight to 0.5 m ground resolution (0.25 m azimuth); no optical payload"),
    "ICEYE-X49": _satellite("SAR", 0.80, "X-band synthetic aperture radar",
                            "ICEYE: X-band radar, Spot 1 m and Spot Fine 0.5 m, Strip 3 m, Scan 15 m; no optical payload"),
    "UMBRA-07": _satellite("SAR", 0.35, "X-band synthetic aperture radar",
                           "Umbra: X-band radar, spotlight at 0.25, 0.35, 0.5 and 1 m; no optical payload"),
}
# A counter-space site's standing chance of acting against one pass with ideal geometry. The trainer
# resolves one tasking a period; in the watch the analyst rides every pass, and a laser that fired on
# one pass in four seldom showed itself in a day. These are the watch's own figures; the trainer's
# scenario file keeps its own.
SITE_RISK = {"asat_laser": 0.45}

# The sensors of each aircraft type, in the order the console steps through them.
#   gsd, ref_km, max_km   a camera: its sharpness at `ref_km` of slant range, coarsening in proportion out to
#                         `max_km`, the farthest the turret is any use
#   gsd, range_km         a radar: its sharpness anywhere inside its range
#   land_gsd              the maritime radar's ship-imaging mode against anything that is not a ship
#   max_el                the steepest look the radar can image at, where the record gives one
#   search                which row of the search table (tracks.js SEARCH) the sensor has against a subject
#                         under way: how wide a field it shows and how far the operator may steer it
SENSORS = {
    # MTS-B turret and Lynx radar. General Atomics, MQ-9A and Lynx Multi-mode Radar data sheets: the AN/APY-8 is
    # a Ku-band radar with spotlight and stripmap imaging, "very fine to 3 m", to 80 km. Sandia National
    # Laboratories (Tsunoda and others, "Lynx: a high-resolution synthetic aperture radar", 1999): 0.1 m
    # spotlight and 0.3 m stripmap, at depression angles of 5 to 60 degrees. The radar is given the stripmap
    # figure. Like every imaging radar here it identifies by size, outline and layout and can do no more.
    "MQ-9A Reaper": [
        {"mode": "EO", "gsd": 0.12, "ref_km": 12, "max_km": 60, "label": "MTS-B turret, daylight television",
         "source": "Raytheon AN/DAS-1 MTS-B on the MQ-9A (U.S. Air Force fact sheet); the figure is the trainer's"},
        {"mode": "IR", "gsd": 0.30, "ref_km": 12, "max_km": 60, "label": "MTS-B turret, infrared",
         "source": "Raytheon AN/DAS-1 MTS-B, mid-wave infrared; the figure is the trainer's"},
        {"mode": "SAR", "gsd": 0.30, "range_km": 80, "max_el": 60, "search": "tacticalRadar", "label": "AN/APY-8 Lynx imaging radar",
         "source": "General Atomics Lynx data sheet (SAR to 80 km); Sandia 1999 (0.3 m stripmap, 5 to 60 degrees depression)"},
    ],
    # AN/ZPY-3 Multi-Function Active Sensor and AN/DAS-3 MTS-B turret. Northrop Grumman and U.S. Navy: an X-band
    # radar turning through 360 degrees with a maritime surface search mode, inverse synthetic aperture radar
    # for classifying ships, and spot and strip synthetic aperture modes for the ground; with an electro-optical
    # and infrared turret, an AIS receiver and electronic support measures (not modelled). No resolution is
    # published for any radar mode. ISAR keeps the trainer's figures. The ground-imaging mode is NOTIONAL: a
    # maritime radar's strip map is given 3 m, which detects ashore and identifies nothing, so the Triton does
    # not become a second Global Hawk.
    "MQ-4C Triton": [
        {"mode": "ISAR", "gsd": 2.0, "land_gsd": 8.0, "range_km": 320, "search": "maritimeRadar", "label": "AN/ZPY-3 maritime radar, ship imaging",
         "source": "Northrop Grumman AN/ZPY-3 MFAS: maritime surface search and inverse synthetic aperture modes; figures are the trainer's"},
        {"mode": "SAR", "gsd": 3.0, "range_km": 320, "search": "standoffRadar", "label": "AN/ZPY-3 maritime radar, ground strip map",
         "source": "Northrop Grumman AN/ZPY-3 MFAS: spot and strip synthetic aperture modes; NOTIONAL figure, none is published"},
        {"mode": "EO", "gsd": 0.60, "ref_km": 22, "max_km": 68, "label": "MTS-B turret, daylight television",
         "source": "Raytheon AN/DAS-3 MTS-B on the MQ-4C (U.S. Navy); the figure is the trainer's"},
        {"mode": "IR", "gsd": 1.20, "ref_km": 22, "max_km": 68, "label": "MTS-B turret, infrared",
         "source": "Raytheon AN/DAS-3 MTS-B, infrared; the figure is the trainer's"},
    ],
    # AN/ZPY-2 MP-RTIP. U.S. Air Force and DOT&E annual reports: the Block 40 carries this radar alone, imaging
    # and tracking moving targets at once. It has no camera. (The Block 30, retired in 2022, carried the
    # Enhanced Integrated Sensor Suite: a camera, an infrared sensor and an imaging radar. The roster is the
    # trainer's and names the Block 40.) Moving-target indication makes no picture and is not a mode here.
    "RQ-4B Global Hawk (Block 40)": [
        {"mode": "SAR", "gsd": 0.60, "range_km": 300, "search": "standoffRadar", "label": "AN/ZPY-2 MP-RTIP imaging radar",
         "source": "U.S. Air Force and DOT&E: the Block 40's only sensor is the MP-RTIP radar; the figure is the trainer's"},
    ],
    # The two low-observable aircraft. Neither has a published specification. The Air Force fact sheet for the
    # RQ-170 names no sensor; analysts have long assessed a stabilised electro-optical and infrared turret, which
    # is what it is given, and have also supposed an imaging radar, which is not confirmed and is not given. The
    # RQ-180 is reported to carry an imaging radar and passive electronic sensors; it is given the radar. Every
    # figure for both is NOTIONAL, chosen to sit consistently in the table above: the RQ-170 flies twice as high
    # as a Reaper behind a smaller aperture, so its video resolves the "high" tier (classify), not the Reaper's
    # "very high" (target); the RQ-180's radar is given the one-foot class that open sources publish for
    # airborne spotlight radars, and like every imaging radar here it stops at identify.
    "RQ-170 Sentinel": [
        {"mode": "EO", "gsd": 0.45, "ref_km": 22, "max_km": 68, "label": "Electro-optical full-motion video",
         "source": "NOTIONAL: assessed by analysts, never published"},
        {"mode": "IR", "gsd": 0.90, "ref_km": 22, "max_km": 68, "label": "Infrared full-motion video",
         "source": "NOTIONAL: assessed by analysts, never published"},
    ],
    "RQ-180": [
        {"mode": "SAR", "gsd": 0.30, "range_km": 120, "search": "radar", "label": "Imaging radar",
         "source": "NOTIONAL: press reporting of an imaging radar; nothing is published"},
    ],
}

# How each type is flown. A profile fixes the orbit; the sensor it opens on is its `mode` (`night_mode` in the
# dark), and the operator may change to any other the aircraft carries that can be used from there. A close
# orbit is a tight wheel over the target, so the turret looks down at it from about 40 degrees: 9 km round the
# target from 7.6 km up for the Reaper, 15 km from 15.2 km up for the Triton, 22 km from 18.3 km up for the
# RQ-180. A stand-off orbit is held outside the defences at nine tenths of the radar's range. The profile's own
# sensor figures in a compiled exercise are copied from its sensors (`_profiles`), so there is one source.
AIRCRAFT = {
    "MQ-9A Reaper": {
        "label": "MQ-9A", "cruise_alt_km": 7.6, "turnaround_hours": 3,
        "profiles": {"close": {"mode": "EO", "night_mode": "IR", "orbit_km": 9, "label": "Close orbit, MTS-B turret"}}},
    "MQ-4C Triton": {
        "label": "MQ-4C", "cruise_alt_km": 15.2, "turnaround_hours": 6,
        "profiles": {"standoff": {"mode": "ISAR", "label": "Stand-off, AN/ZPY-3 maritime radar"},
                     "close": {"mode": "EO", "night_mode": "IR", "orbit_km": 15, "label": "Close look, MTS-B turret"}}},
    "RQ-4B Global Hawk (Block 40)": {
        "label": "RQ-4B", "cruise_alt_km": 18.3, "turnaround_hours": 6,
        "profiles": {"standoff": {"mode": "SAR", "label": "Stand-off, MP-RTIP imaging radar"}}},
    "RQ-170 Sentinel": {
        "label": "RQ-170", "cruise_alt_km": 15.2, "turnaround_hours": 12, "endurance_hours": 6,
        "profiles": {"close": {"mode": "EO", "night_mode": "IR", "orbit_km": 15, "label": "Penetrating orbit, EO/IR full-motion video"}}},
    "RQ-180": {
        "label": "RQ-180", "cruise_alt_km": 18.3, "turnaround_hours": 12,
        # the slant range on that orbit, and the farthest the radar is any use
        "profiles": {"close": {"mode": "SAR", "ref_km": 29, "max_km": 120, "orbit_km": 22, "label": "Penetrating orbit, imaging radar"}}},
}


def _profiles(kind: str) -> dict:
    """An aircraft type's profiles as a compiled exercise carries them: each with the figures of the sensor it
    opens on (and of its night sensor), in the fields the rules have always read."""
    carried = {s["mode"]: s for s in SENSORS[kind]}
    out = {}
    for name, profile in AIRCRAFT[kind]["profiles"].items():
        sensor, row = carried[profile["mode"]], {"mode": profile["mode"]}
        row.update({k: sensor[k] for k in ("gsd", "land_gsd", "ref_km", "max_km", "range_km") if k in sensor})
        if "night_mode" in profile:
            row.update(night_mode=profile["night_mode"], night_gsd=carried[profile["night_mode"]]["gsd"])
        row.update({k: v for k, v in profile.items() if k not in ("mode", "night_mode")})
        out[name] = row
    return out


# What the watch says of each of the trainer's five aircraft now that the operator chooses the sensor. The
# trainer's own records (its scenario file) describe the turn trainer, where the Reaper's radar is not used,
# and are left as they are.
QUALITY = {
    "MQ-9A Reaper": "MTS-B turret from a close orbit: daylight television, very high (0.12 m), enough to target; infrared at "
                    "night or by choice, a level lower. AN/APY-8 Lynx imaging radar, through cloud, darkness and camouflage, "
                    "out to 80 km: identifies by size, outline and layout where those are enough; cannot classify or target",
    "MQ-4C Triton": "AN/ZPY-3 maritime radar from stand-off or close in: tracks every surface contact and, by inverse "
                    "synthetic aperture radar, identifies large ships; its ground strip map detects ashore and identifies "
                    "nothing. MTS-B turret within 68 km, so on a close look inside the defences: daylight television, high "
                    "(0.6 m), identifies and classifies; infrared a level lower",
    "RQ-4B Global Hawk (Block 40)": "MP-RTIP imaging radar from stand-off, the Block 40's only sensor: identifies by size, "
                                    "outline and layout, through cloud and at night; cannot classify or target. No camera",
}

# The watch adds one of each to the trainer's five aircraft. They are listed here and not in the trainer's
# scenario file because the turn trainer's rules, saved exercises and seeded draws are built on its roster of
# five; on the 24-hour clock these two are ordinary aircraft and every rule applies to them unchanged.
#   susceptibility  the aircraft's own exposure in risk.py's engagement chain (1.0 a Reaper, 0.85 a
#                   high-altitude aircraft). Low observability shortens every step of that chain; a quarter
#                   and an eighth are notional and far from zero: a battery that is ready and willing can
#                   still find and hit one.
#   base            the RQ-170's estimated endurance would not cover Guam to the South China Sea and back,
#                   so one is forward at Basa; the RQ-180 flies the long leg from Andersen and starts on
#                   the ground, four to five hours from any target.
#   speed_kmh       no public figure for either; high-subsonic training values.
LOW_OBSERVABLE = [
    {"id": "RQ170-1", "type": "RQ-170 Sentinel", "class": "LO", "sensor": "EO", "base": "BASA", "speed_kmh": 700,
     "susceptibility": 0.25, "kill_share": 0.6,
     "note": "U.S. Air Force RQ-170 Sentinel: a low-observable, single-engine flying wing built by Lockheed Martin "
             "and acknowledged in 2009. It carries electro-optical and infrared full-motion video. Its performance "
             "has not been published; open estimates give about 50,000 ft and five to six hours' endurance. Low "
             "observability reduces the engagement risk inside a battery's reach; it does not remove it. One "
             "aircraft is forward at Basa Air Base, because that endurance would not cover the distance from Guam. "
             "It leaves its orbit when it has only the fuel to get home, and the detachment needs two periods to "
             "turn it round. Every figure is a training value.",
     "quality_note": "Electro-optical/infrared full-motion video from a penetrating orbit at about 50,000 ft: high "
                     "(0.4 to 1 m) by day, enough to identify and classify but not to target; infrared at night or by "
                     "choice, a level lower. No radar. Low-observable: a quarter of a Reaper's engagement risk. Six hours of fuel, "
                     "twelve hours to turn round, one aircraft"},
    {"id": "RQ180-1", "type": "RQ-180", "class": "LO HALE", "sensor": "SAR", "base": "ANDERSEN", "speed_kmh": 740,
     "susceptibility": 0.12, "kill_share": 0.5,
     "note": "The aircraft the press calls the RQ-180: a large, very low-observable, high-altitude, long-endurance "
             "flying wing reported since 2013 and attributed to Northrop Grumman. It has never been officially "
             "acknowledged and no specification has been released. It is reported to carry an imaging radar and "
             "passive electronic sensors; this exercise gives it the radar alone. Radar imagery identifies by "
             "size, outline and layout, through cloud and at night, and can never classify or target. One "
             "aircraft, on the ground at Andersen Air Force Base on Guam when the watch opens: four to five hours "
             "from any target. Every figure is a training value drawn from press reporting.",
     "quality_note": "Imaging radar from a penetrating orbit, through cloud and at night, its only sensor here: "
                     "identifies by size, outline and layout; cannot classify or target. Very low-observable: an eighth of a Reaper's "
                     "engagement risk. Starts on the ground at Andersen, four to five hours away; twelve hours to "
                     "turn round, one aircraft"},
]
# The Triton and the Global Hawk fly the long leg from Guam. The crisis began six hours before the watch,
# so both are already airborne on a holding orbit in the Philippine Sea when it opens.
HOLDING = {"MQ4C-1": {"name": "Philippine Sea holding orbit (north)", "lat": 17.4, "lon": 125.6},
           "RQ4-1": {"name": "Philippine Sea holding orbit (south)", "lat": 13.6, "lon": 126.4}}

BRIEFING = {
    "title": "OPERATION CORAL SENTRY",
    "subtitle": "INDOPACOM Joint Intelligence Operations Center · D1 0000Z",
    "speakers": [
        {"name": "Capt. Mina Chen", "role": "J2 · Director of Intelligence", "label": "01   /   THE QUESTION",
         "still": "Twenty-four hours", "note": "FOUR REPORTING PERIODS",
         "line": "Six hours ago OPFOR declared sea control drills across the South China Sea. I don't believe "
                 "the word drills. At zero hundred on day two the Commander decides whether to move U.S. forces, "
                 "and he decides on what your cell reports. My questions are my best guesses and some will be "
                 "wrong. Report what the imagery shows, how sure you are, and what you have not seen."},
        {"name": "Maj. Eli Brooks", "role": "Collection Manager", "label": "02   /   YOUR COLLECTORS",
         "still": "Fly the aircraft, ride the orbits", "note": "SEVEN AIRCRAFT · EIGHT SATELLITES",
         "line": "Three Reapers are parked on Luzon and Palawan. The Triton and the Global Hawk are holding in "
                 "the Philippine Sea. You task the aircraft. The satellites fly their orbits whether you ask or "
                 "not, so know when each one passes and be on its sensor when it does. Yulin, Fiery Cross and "
                 "Scarborough sit inside OPFOR air defences. Fly an aircraft in there and it may not come back. "
                 "Two low-observable aircraft are much harder to hit, and you have one of each: an RQ-170 at "
                 "Basa with six hours of fuel, and an RQ-180 on the ground at Andersen, four hours out."},
        {"name": "Lt. Anika Rao", "role": "METOC and White Cell", "label": "03   /   THE PICTURE",
         "still": "You are the imagery analyst", "note": "WEATHER · LASERS · JAMMING · DECEPTION",
         "line": "Optical sensors need a cloud-free line of sight and daylight. Radar sees through cloud and at "
                 "night, and it can identify but never classify or target. OPFOR will dazzle optical "
                 "satellites, jam downlinks and cover what it is doing when it knows a sensor is overhead. "
                 "Take the picture, exploit it yourself, and file before the latest time the information is of value."},
    ],
}


def _roll(seed, key: str) -> float:
    return int.from_bytes(hashlib.sha256(f"{seed}|sentry|{key}".encode()).digest()[:8], "big") / 2 ** 64


def _dtg(seconds: int) -> str:
    """Date-time group on the exercise clock, as the trainer writes it: D1 0600Z."""
    return f"D{1 + seconds // DURATION} {seconds % DURATION // 3600:02d}{seconds % 3600 // 60:02d}Z"


def _order(seed, key: str, items) -> list:
    return sorted(items, key=lambda x: _roll(seed, f"{key}:{x}"))


def _requirement(seed, p: dict, twist: dict | None, drawn: bool, sectors: dict) -> dict:
    key = p["key"]
    site = SITES[key]
    cards = p.get("cards") or {}
    variant = twist["kind"] if twist else "true"
    issued_turn, deadline_turn = int(p["issued"]), int(p["deadline"])
    # an injected requirement arrives some minutes into its period, not on the stroke of the hour
    offset = int(300 + 6300 * _roll(seed, f"issue:{key}")) if drawn else 0
    icon = (p.get("feature") or {}).get("icon")
    eo = (twist or {}).get("cards", {}).get("EO") or cards.get("EO") or {}
    return {
        "id": p["id"], "key": key, "title": site["title"], "question": p["question"],
        "priority": int(p["priority"]), "sector": p["sector"], "sector_name": sectors[p["sector"]]["name"],
        "lat": site["lat"], "lon": site["lon"], "extent_m": site["extent_m"],
        "issued": (issued_turn - 1) * PERIOD + offset, "deadline": deadline_turn * PERIOD,
        "min_res": p["min_res"], "level": LEVEL_OF_RES.get(p["min_res"], "identify"),
        "detect_res": p.get("detect_res", "low"), "feature": p.get("feature"), "injected": drawn,
        "inject_text": (p.get("inject") or "").replace("LTIOV: turn {deadline}", "LTIOV: {deadline}")
        .format(id=p["id"], deadline=_dtg(deadline_turn * PERIOD)) if drawn else "",
        # radar can identify here only where size, outline and layout are enough (the trainer's SAR_ID cards)
        "sar_identifies": "SAR_ID" in cards, "isar_identifies": icon in SHIP_ICONS and p["min_res"] == "medium",
        "deceivable": "EO_deceived" in cards,
        # hidden until the outbrief
        "variant": variant, "reading": READING[variant], "truth": (twist or p)["truth"],
        "truth_label": (twist or {}).get("label", ""), "finding": eo.get("finding", ""),
        "deceived_finding": (cards.get("EO_deceived") or {}).get("finding", ""),
        # a subject under way: the locating reports the analyst is given and, hidden, its true track (tracks.py)
        **tracks.compile_requirement(seed, key, variant, p["id"], (issued_turn - 1) * PERIOD + offset,
                                     {"lat": site["lat"], "lon": site["lon"]},
                                     [{"lat": s["lat"], "lon": s["lon"]} for k, s in SITES.items() if k != key]),
    }


def _aircraft(scn: dict) -> list[dict]:
    out = []
    counts: dict = {}
    for a in scn["airborne_assets"] + LOW_OBSERVABLE:
        spec = AIRCRAFT[a["type"]]
        base = scn["bases"][a["base"]]
        counts[spec["label"]] = counts.get(spec["label"], 0) + 1
        name = f"{spec['label']} {counts[spec['label']]:02d}"
        home = {"id": a["base"], "name": base["name"], "lat": base["lat"], "lon": base["lon"]}
        hold = HOLDING.get(a["id"])
        start = hold or home
        alt = spec["cruise_alt_km"] if hold else 0
        # a Reaper on the austere strip at Antonio Bautista takes a period longer to turn round
        turnaround = spec["turnaround_hours"] + (3 if a["base"] == "BAUTISTA" else 0)
        out.append({
            "id": a["id"], "name": name, "kind": "aircraft", "side": "blue", "sensor": a["sensor"],
            "roster": {"id": a["id"], "type": a["type"], "class": a["class"], "unmanned": True},
            "home": home, "holding": hold, "speed_kmh": a["speed_kmh"], "cruise_alt_km": spec["cruise_alt_km"],
            "susceptibility": a.get("susceptibility", 1.0), "kill_share": a.get("kill_share", 0.6),
            "close_kill_share": (a.get("close_look") or {}).get("kill_share", a.get("kill_share", 0.6)),
            "turnaround_hours": turnaround, "endurance_hours": spec.get("endurance_hours"),
            "profiles": _profiles(a["type"]), "sensors": copy.deepcopy(SENSORS[a["type"]]),
            "description": a.get("note", ""), "quality_note": QUALITY.get(a["type"]) or a.get("quality_note", ""),
            "route": [{"t": 0, "lat": start["lat"], "lon": start["lon"], "alt": alt},
                      {"t": DURATION, "lat": start["lat"], "lon": start["lon"], "alt": alt}],
        })
    return out


def _events(seed, scn: dict, eng: Engine, pirs: list[dict]) -> list[dict]:
    """The White Cell's drawn events, one or two a period, with the seeded order in which each looks for
    something to act on. The browser applies an event to the first candidate that fits the watch as it
    stands when the period opens; an event with nothing to act on is dropped and never announced."""
    pool = {e["key"]: e for e in scn.get("event_pool", [])}
    sats = [s for s in scn["satellites"]]
    out = []
    for m in eng.s["modifiers"]:
        spec = pool.get(m["key"])
        if not spec:
            continue
        key, period = m["key"], int(m["turn"]) - 1
        eff = spec.get("effect", {})
        cand: dict = {}
        if spec.get("sectors"):
            cand["sectors"] = _order(seed, f"{key}:sector", spec["sectors"])
        down = eff.get("asset_down") or {}
        if down.get("kind") == "sat":
            cand["assets"] = _order(seed, f"{key}:sat", [s["id"] for s in sats if bool(s.get("national")) == bool(down.get("national"))])
        if down.get("kind") == "air":
            cand["assets"] = _order(seed, f"{key}:air", [a["id"] for a in scn["airborne_assets"] if a["class"] == down.get("class")])
        if eff.get("base_closed"):
            cand["bases"] = _order(seed, f"{key}:base", eff["base_closed"])
        if (eff.get("latency") or {}).get("vendor_pick"):
            cand["assets"] = _order(seed, f"{key}:vendor", [s["id"] for s in sats if not s.get("national")])
        if "deadline_shift" in eff or "partner_report" in eff:
            cand["pirs"] = _order(seed, f"{key}:pir", [p["id"] for p in pirs])
        out.append({"id": f"WC-{period + 1}-{key}", "key": key, "period": period, "kind": spec["kind"],
                    "group": spec.get("group", key), "title": spec["title"], "text": spec["text"],
                    "rule": spec.get("rule", ""), "effect": copy.deepcopy(eff), "candidates": cand,
                    "tag": spec.get("tag", "")})
    return out


def build_scenario(seed: int = 42, load: str = "standard") -> dict:
    """One exercise of Operation CORAL SENTRY for the continuous watch, fixed by the seed."""
    if load not in ("standard", "heavy"):
        raise ValueError("load must be 'standard' or 'heavy'")
    scn = prepare_exercise(load_scenario(), seed, load)
    eng = Engine(scn, seed)                               # the trainer's own draw: requirements, variants, events
    sectors = {}
    for sid, sec in scn["sectors"].items():
        geo = scn["sector_geo"][sid]
        sectors[sid] = {"id": sid, "name": sec["name"], "lat": geo["lat"], "lon": geo["lon"],
                        "ring_km": float(sec.get("ring_km") or 0), "defended": bool(sec["red_a2ad"]),
                        "willingness": float(sec.get("willingness", 0.4)), "threat": sec.get("threat", ""),
                        "willingness_note": sec.get("willingness_note", "")}
    twists = eng.s["twists"]
    starters = [dict(p, **next(x for x in load_scenario()["pir_pool"] if x["key"] == p["key"]), id=p["id"],
                     issued=p["issued"], deadline=p["deadline"]) for p in scn["pirs"]]
    pirs = [_requirement(seed, p, twists.get(p["id"]), False, sectors) for p in starters]
    pirs += [_requirement(seed, p, twists.get(p["id"]), True, sectors) for p in eng.s["drawn_pirs"]]
    threats = []
    for sid, sec in scn["sectors"].items():
        threats += [dict(d, sector=sid) for d in sec.get("defences", [])]
    threats += [dict(x, sector=None) for x in scn.get("mainland_threats", []) if x["kind"] == "sam" and x.get("pk")]
    asat = [{k: x.get(k) for k in ("id", "kind", "name", "short", "lat", "lon", "risk", "sensor", "text", "site")}
            | {"risk": SITE_RISK.get(x["kind"], x.get("risk")),
               "ring_km": float(x.get("ring_km") or x.get("reach_km") or x.get("range_km") or 300),
               "reach_km": float(x.get("reach_km") or x.get("range_km") or 400)}
            for x in scn.get("mainland_threats", []) if x["kind"] in ("asat_laser", "asat_jammer")]
    pool = {e["key"]: e for e in scn.get("event_pool", [])}
    systems = {k: dict(pool[k]["effect"]["system"], dlat=pool[k]["effect"].get("dlat", 0), dlon=pool[k]["effect"].get("dlon", 0),
                       title=pool[k]["title"], text=pool[k]["text"])
               for k in ("CAP", "SAM_MOVE", "PICKET") if k in pool}
    wx = eng.weather()
    weather = {k: wx[k] for k in ("pattern", "pattern_name", "pattern_text", "base", "gain", "typhoon")}
    weather.update(flow=dict(wx["flow"], knots=wxm.knots(wx["flow"]["speed_kmh"]), from_deg=wxm.wind_from(wx["flow"])),
                   systems=copy.deepcopy(wx["systems"]), noise_seed=wxm._seed_int(seed, "noise") % 100000,
                   severe=wxm.SEVERE, cloud_aspect=wxm.CLOUD_ASPECT,
                   box={"lon": [104.5, 127.5], "lat": [4.5, 25.5]},
                   cyclone=wxm.cyclone_name(seed) if wx["typhoon"] else "",
                   provenance="seeded synthetic exercise weather; not a forecast")
    meta = scn["meta"]
    return {
        "sectors": sectors, "bases": copy.deepcopy(scn["bases"]), "pirs": pirs, "threats": threats, "asat": asat,
        "event_systems": systems, "assets": _aircraft(scn), "weather": weather,
        # neutral shipping on the lanes through the moving requirements' waters (tracks.py); never marked
        "traffic": tracks.make_traffic(seed, [{"lat": s["lat"], "lon": s["lon"]} for s in SITES.values()]),
        "white_events": _events(seed, scn, eng, pirs),
        "comms": {"channels": copy.deepcopy(scn["comms_channels"]), "geo": copy.deepcopy(scn.get("comms_geo", {}))},
        "narratives": copy.deepcopy(scn.get("effect_narratives", {})),
        "satellite_specs": {s["id"]: {"type": s["type"], "national": bool(s.get("national")),
                                      "latency_periods": int(s.get("latency", 0)), "bump_risk": float(s.get("bump_risk", 0)),
                                      "operator": s.get("operator", ""), "quality_note": s.get("quality_note", ""),
                                      **SATELLITE_SENSORS[s["id"]]} for s in scn["satellites"]},
        "briefing": copy.deepcopy(BRIEFING),
        "doctrine": {"commander": doctrine.COMMANDER, "principles": doctrine.PRINCIPLES, "stages": doctrine.STAGES,
                     "moves": doctrine.MOVES, "delayed": list(doctrine.DELAYED), "lines": doctrine.LINES,
                     "sources": doctrine.SOURCES},
        "meta": {
            "scenario_id": meta["id"], "scenario_version": meta["version"], "title": meta["title"],
            "classification": meta["classification"], "source": meta["source"], "theatre": meta["theatre"],
            "load": meta.get("load", "standard"), "period_seconds": PERIOD, "periods": DURATION // PERIOD,
            "posture": list(meta.get("posture") or [1.0]), "escalations": int(meta.get("escalations", 2)),
            "repair_hours": int(meta.get("repair_turns", 2)) * 6, "sat_disable_hours": int(meta.get("sat_disable_turns", 2)) * 6,
            "red_budget": int(meta.get("red_budget_per_turn", 3)), "res_tiers": dict(meta.get("res_tiers", {})),
            "commercial_latency_hours": 6, "weather_pattern": wx["pattern_name"],
            # whether the watch is played against the moving subjects' estimates (tracks.LIVE) or, as before,
            # against each requirement's named site
            "moving_targets": bool(tracks.LIVE),
            "requirement_draw": {"starters": [p["key"] for p in pirs if not p["injected"]],
                                 "injected": [p["key"] for p in pirs if p["injected"]],
                                 "variants": {p["id"]: p["variant"] for p in pirs}},
            "agent_status": {"red": "rule-based commander from the open-source PLA doctrine model; no live model",
                             "white": "seeded event draw from the trainer's event pool; no live model"},
            "assumptions": [
                "The places, bases and satellites are real and named; the crisis, units, events and observations are invented for training.",
                "Sensor resolutions, engagement probabilities and laser and jamming figures are notional training values.",
                "Satellite positions replay public orbital elements for one fixed day; there is no live feed and no tasking authority.",
                "Imagery is computer-generated from the exercise's hidden ground truth. It is not real imagery.",
                "The RQ-170 and the RQ-180 are drawn from public reporting alone. The RQ-180 has never been officially "
                "acknowledged: its shape, sensor and performance here are representative, not known.",
            ],
        },
    }

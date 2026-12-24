"""Operation CORAL SENTRY compiled for the continuous watch.

The turn trainer (version 2.2.4) owns the exercise content: the requirement pool, the hidden variants,
the air defences, the anti-satellite sites, the White Cell event pool, the weather patterns and the Red
commander's doctrine. This module draws one exercise from that content with the trainer's own seeded
draw and lays it out on one continuous 24-hour clock: requirements issued and due at times of their own,
White Cell events each at its own minute with an effect that lasts as long as what it models, and every
table the browser needs to adjudicate collection, imagery and reporting. The trainer plays in four turns;
the watch has none. What is drawn is the trainer's (which requirements, which variants, which events, in
which order); when each falls is the watch's own, drawn by the seed below.

Nothing here adjudicates. The browser plays the watch from this payload and the player's own decisions,
so the same seed and the same decisions always give the same watch. No model is called.
"""
from __future__ import annotations

import copy
import hashlib
import math

from . import doctrine
from . import tracks
from . import weather as wxm
from .engine import Engine
from .scenario import load_scenario, prepare_exercise

DURATION = 86_400
HOUR = 3600
TURN = 6 * HOUR                # the length of one of the turn trainer's turns: used only to read its content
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
# resolves one tasking a turn; in the watch the analyst rides every pass, and a laser that fired on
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
# Exercise fuel budgets in hours at the simulated cruise speed, including
# time on station. These are gameplay settings, especially for the RQ-180.
AIRCRAFT = {
    "MQ-9A Reaper": {
        "label": "MQ-9A", "cruise_alt_km": 7.6, "turnaround_hours": 3, "endurance_hours": 24,
        "profiles": {"close": {"mode": "EO", "night_mode": "IR", "orbit_km": 9, "label": "Close orbit, MTS-B turret"}}},
    "MQ-4C Triton": {
        "label": "MQ-4C", "cruise_alt_km": 15.2, "turnaround_hours": 6, "endurance_hours": 24,
        "profiles": {"standoff": {"mode": "ISAR", "label": "Stand-off, AN/ZPY-3 maritime radar"},
                     "close": {"mode": "EO", "night_mode": "IR", "orbit_km": 15, "label": "Close look, MTS-B turret"}}},
    "RQ-4B Global Hawk (Block 40)": {
        "label": "RQ-4B", "cruise_alt_km": 18.3, "turnaround_hours": 6, "endurance_hours": 30,
        "profiles": {"standoff": {"mode": "SAR", "label": "Stand-off, MP-RTIP imaging radar"}}},
    "RQ-170 Sentinel": {
        "label": "RQ-170", "cruise_alt_km": 15.2, "turnaround_hours": 12, "endurance_hours": 6,
        "profiles": {"close": {"mode": "EO", "night_mode": "IR", "orbit_km": 15, "label": "Penetrating orbit, EO/IR full-motion video"}}},
    "RQ-180": {
        "label": "RQ-180", "cruise_alt_km": 18.3, "turnaround_hours": 12, "endurance_hours": 24,
        # the slant range on that orbit, and the farthest the radar is any use
        "profiles": {"close": {"mode": "SAR", "ref_km": 29, "max_km": 120, "orbit_km": 22, "label": "Penetrating orbit, imaging radar"}}},
}


# How each type climbs to its cruising height and comes down from it. An aircraft climbs fastest low down and
# ever more slowly as it rises, because the thrust or power left over for climbing falls with the thinning
# air. The law used is the simplest that does that honestly: the rate of climb is proportional to the height
# still to gain, plus a floor,
#     dh/dt = k (H - h) + r_top,   h <= H,
# so the rate is `sea_level_mps` (= k H + r_top) leaving the runway and `r_top` arriving at cruise. Given the
# first and the time to cruise, k and r_top follow (`climb_law`). Its solution is closed: with
# u = H - h + r_top / k, u falls as exp(-k t), so the height is the same function of the time since the
# climb began whatever step a simulation takes, and a climb broken off and resumed from any height carries on
# along the same curve.
#   minutes          time from brake release to cruising height
#   sea_level_mps    rate of climb on leaving the ground
#   descent_mps      the steady rate of a normal descent from cruise to the runway (a descent is flown at a
#                    near-constant rate on reduced power; 15 to 30 minutes from cruise for these types)
#   fastest_mps      the steepest descent the rules allow when an aircraft is recalled close to its base and
#                    must lose its height quickly; one that still arrives over its base too high descends
#                    over the field at this rate before it lands
# Sources and confidence. No manufacturer or service publishes a rate of climb or a time to height for any of
# these five types. The times to cruise are the training figures set when Blue's airfields were built, kept
# because nothing public contradicts them:
#   MQ-9A    about 30 minutes to 25,000 ft (an average near 4 m/s, about 800 ft/min). The TPE331-10 turboprop
#            (U.S. Air Force MQ-9 fact sheet: 900 shp class, 50,000 ft ceiling) leaves a climb rate that is
#            still useful at 25,000 ft, half way to the ceiling. The sea-level rate of 6 m/s (1,200 ft/min) is
#            ASSUMED.
#   MQ-4C    about 35 minutes to 50,000 ft. ASSUMED, by likeness to the Global Hawk airframe it is built on.
#   RQ-4B    about 45 minutes to 60,000 ft (U.S. Air Force fact sheet: ceiling 60,000 ft, so the rate is small
#            near cruise). ASSUMED. A heavy Global Hawk in service climbs in steps as it burns fuel and may
#            not reach 60,000 ft for hours; the trainer flies it at 60,000 ft from the start and so does this.
#   RQ-170   about 20 minutes to 50,000 ft. ASSUMED: nothing is published.
#   RQ-180   about 25 minutes to 60,000 ft. ASSUMED: nothing is published.
#   The sea-level rates of the four jets (15 m/s for the two Global Hawk airframes, 20 m/s for the two
#   low-observable aircraft) are ASSUMED, as are every descent figure: a normal descent of 20 to 30 minutes,
#   and a steepest descent kept below the rate at which the drawn aircraft (blue-bases.js `sink`) comes down.
CLIMB = {
    "MQ-9A Reaper": {"minutes": 30, "sea_level_mps": 6.0, "descent_minutes": 20, "fastest_mps": 12.0},
    "MQ-4C Triton": {"minutes": 35, "sea_level_mps": 15.0, "descent_minutes": 25, "fastest_mps": 16.0},
    "RQ-4B Global Hawk (Block 40)": {"minutes": 45, "sea_level_mps": 15.0, "descent_minutes": 30, "fastest_mps": 16.0},
    "RQ-170 Sentinel": {"minutes": 20, "sea_level_mps": 20.0, "descent_minutes": 20, "fastest_mps": 16.0},
    "RQ-180": {"minutes": 25, "sea_level_mps": 20.0, "descent_minutes": 25, "fastest_mps": 16.0},
}


def climb_law(kind: str) -> dict:
    """A type's climb and descent as a compiled exercise carries them: the law's two constants (k per second,
    r_top in metres a second) from its time to cruise and its first rate of climb, solved by bisection, and
    the descent rates. Rounded so that both languages read the same figures."""
    spec, cruise_m = CLIMB[kind], AIRCRAFT[kind]["cruise_alt_km"] * 1000.0
    r0, seconds = spec["sea_level_mps"], spec["minutes"] * 60.0
    if seconds * r0 <= cruise_m:
        raise ValueError(f"{kind}: a climb to cruise in {spec['minutes']} min needs more than {r0} m/s at the start")

    def time_to_cruise(k: float) -> float:
        return math.log(r0 / (r0 - k * cruise_m)) / k

    lo, hi = 1e-12, r0 / cruise_m * (1 - 1e-12)
    for _ in range(200):
        mid = (lo + hi) / 2
        if time_to_cruise(mid) < seconds:
            lo = mid
        else:
            hi = mid
    k = float(f"{(lo + hi) / 2:.9g}")
    return {"cruise_km": AIRCRAFT[kind]["cruise_alt_km"], "minutes": spec["minutes"], "sea_level_mps": r0,
            "k_per_s": k, "top_mps": round(r0 - k * cruise_m, 6),
            "descent_mps": round(cruise_m / (spec["descent_minutes"] * 60.0), 6), "fastest_mps": spec["fastest_mps"]}


def climb_height(law: dict, from_km: float, seconds: float) -> float:
    """Height in kilometres `seconds` into a climb begun (or resumed) at `from_km`, by `climb_law`'s law.
    The reference for frontend/src/climb.js, which flies it."""
    top, k, r = law["cruise_km"] * 1000.0, law["k_per_s"], law["top_mps"]
    h0 = min(max(from_km * 1000.0, 0.0), top)
    if h0 >= top or seconds <= 0:
        return h0 / 1000.0
    u0, end = top - h0 + r / k, r / k
    u = u0 * math.exp(-k * seconds)
    return top / 1000.0 if u <= end else (top + end - u) / 1000.0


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
    "MQ-9A Reaper": "MTS-B turret, close orbit: daylight TV 0.12 m, to target; infrared a level lower. AN/APY-8 Lynx "
                    "imaging radar to 80 km, through cloud and darkness: identifies by size and outline; cannot classify or target",
    "MQ-4C Triton": "AN/ZPY-3 maritime radar, stand-off or close: tracks surface contacts; ISAR identifies large ships; "
                    "detect only ashore. MTS-B turret within 68 km (close look): daylight TV 0.6 m, identifies and "
                    "classifies; infrared a level lower",
    "RQ-4B Global Hawk (Block 40)": "MP-RTIP imaging radar from stand-off, through cloud and darkness: identifies by size "
                                    "and outline; cannot classify or target. No camera",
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
             "It leaves its orbit when it has only the fuel to get home, and the detachment needs twelve hours to "
             "turn it round. Every figure is a training value.",
     "quality_note": "EO/IR full-motion video, penetrating orbit at about 50,000 ft: 0.4 to 1 m by day, identifies and "
                     "classifies, cannot target; infrared a level lower. No radar. Engagement risk a quarter of a "
                     "Reaper's. Six hours' fuel; 12 h turnaround"},
    {"id": "RQ180-1", "type": "RQ-180", "class": "LO HALE", "sensor": "SAR", "base": "ANDERSEN", "speed_kmh": 740,
     "susceptibility": 0.12, "kill_share": 0.5,
     "note": "The aircraft the press calls the RQ-180: a large, very low-observable, high-altitude, long-endurance "
             "flying wing reported since 2013 and attributed to Northrop Grumman. It has never been officially "
             "acknowledged and no specification has been released. It is reported to carry an imaging radar and "
             "passive electronic sensors; this exercise gives it the radar alone. Radar imagery identifies by "
             "size, outline and layout, through cloud and at night, and can never classify or target. One "
             "aircraft, on the ground at Andersen Air Force Base on Guam when the watch opens: four to five hours "
             "from any target. Every figure is a training value drawn from press reporting.",
     "quality_note": "Imaging radar, penetrating orbit, its only sensor here: identifies by size and outline through "
                     "cloud and darkness; cannot classify or target. Engagement risk an eighth of a Reaper's. On the "
                     "ground at Andersen, four to five hours out; 12 h turnaround"},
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
         "still": "Twenty-four hours", "note": "ONE CONTINUOUS WATCH",
         "line": "OPFOR declared sea control drills six hours ago. I don't believe the word. At zero hundred on "
                 "day two the Commander decides whether to move U.S. forces. Some of my questions will be wrong. "
                 "Report what the imagery shows, how sure you are, and what you have not seen."},
        {"name": "Maj. Eli Brooks", "role": "Collection Manager", "label": "02   /   YOUR COLLECTORS",
         "still": "Fly the aircraft, ride the orbits", "note": "SEVEN AIRCRAFT · EIGHT SATELLITES",
         "line": "Three Reapers wait on Luzon and Palawan; the Triton and Global Hawk hold over the Philippine "
                 "Sea. You task the aircraft; satellites fly their orbits regardless. Aircraft sent to Yulin, "
                 "Fiery Cross or Scarborough may not return. The low-observable RQ-170 and RQ-180 are much harder "
                 "to hit."},
        {"name": "Lt. Anika Rao", "role": "METOC and White Cell", "label": "03   /   THE PICTURE",
         "still": "You are the imagery analyst", "note": "WEATHER · LASERS · JAMMING · DECEPTION",
         "line": "Optical sensors need daylight and a cloud-free line of sight. Radar sees through cloud and "
                 "darkness; it can identify, never classify or target. OPFOR will dazzle satellites, jam downlinks "
                 "and conceal activity when a sensor is overhead. Report before each latest time of value."},
    ],
}


def _roll(seed, key: str) -> float:
    return int.from_bytes(hashlib.sha256(f"{seed}|sentry|{key}".encode()).digest()[:8], "big") / 2 ** 64


def _dtg(seconds: int) -> str:
    """Date-time group on the exercise clock, as the trainer writes it: D1 0600Z."""
    return f"D{1 + seconds // DURATION} {seconds % DURATION // 3600:02d}{seconds % 3600 // 60:02d}Z"


def _order(seed, key: str, items) -> list:
    return sorted(items, key=lambda x: _roll(seed, f"{key}:{x}"))


# ------------------------------------------------------------------ when things fall
# The watch has no turns. Each requirement and each White Cell event has a time of its own.
#
# How long an answer stays worth having, by what the requirement asks. A movement is perishable: ships
# passing through a strait or putting to sea are somewhere else in a few hours. A build-up (a group forming,
# units assembling, aircraft arriving, a fleet massing) takes most of a day to complete. Works (an emplacement,
# reclamation, a barrier being laid) change slowly. The hours are drawn by the seed inside the band. A
# priority-two requirement is wanted less urgently and is given three hours more. No answer is worth
# anything after D2 0000Z, when the Commander decides, so no LTIOV is later than that.
ASKS = {"COMBATANTS": "movement", "SORTIE": "movement", "SUBS": "movement",
        "AMPHIB": "build-up", "SAG": "build-up", "FIGHTERS": "build-up", "MILITIA": "build-up",
        "RADARS": "works", "DREDGE": "works", "BARRIER": "works"}
VALUE_HOURS = {"movement": (6.0, 10.0), "build-up": (8.0, 13.0), "works": (13.0, 19.0)}
PRIORITY_TWO_HOURS = 3.0
LTIOV_STEP = 600               # an LTIOV is a date-time group to the ten minutes
# Requirements the trainer injects after the start arrive at seeded times in this part of the watch: none in
# the first hour and a half, while the starters are being worked, and none later than five and a half hours
# before the decision, so that an aircraft can still be flown to any of them and a pass or two still come.
INJECT_WINDOW = (5400, 66_600)
INJECT_GAP = 2700              # and no two within forty-five minutes of each other


def _between(band, u: float) -> float:
    return band[0] + (band[1] - band[0]) * u


def issue_times(seed, drawn: list[dict]) -> dict:
    """When each injected requirement is issued: a seeded minute in the injection window, in the order the
    trainer issued them (its turn, then its draw), no two within the gap of each other."""
    lo, hi = INJECT_WINDOW
    order = sorted(range(len(drawn)), key=lambda i: (int(drawn[i]["issued"]), i))
    slot = (hi - lo) / max(1, len(order))
    out = {}
    for rank, i in enumerate(order):
        # the k-th to arrive falls in the k-th share of the window, so they come through the watch and in order
        a, b = lo + rank * slot + (INJECT_GAP / 2 if rank else 0), lo + (rank + 1) * slot - (INJECT_GAP / 2 if rank < len(order) - 1 else 0)
        out[drawn[i]["id"]] = int(60 * round(_between((a, b), _roll(seed, f"issue:{drawn[i]['key']}")) / 60))
    return out


def ltiov(seed, key: str, priority: int, issued: int) -> int:
    """The latest time an answer to this requirement is of value: issued plus how long what it asks stays
    worth knowing, to the ten minutes, and never after the decision."""
    hours = _between(VALUE_HOURS[ASKS[key]], _roll(seed, f"value:{key}")) + (PRIORITY_TWO_HOURS if priority >= 2 else 0)
    return min(DURATION, LTIOV_STEP * round((issued + hours * HOUR) / LTIOV_STEP))


def _requirement(seed, p: dict, twist: dict | None, drawn: bool, sectors: dict, issued: int = 0) -> dict:
    key = p["key"]
    site = SITES[key]
    cards = p.get("cards") or {}
    variant = twist["kind"] if twist else "true"
    deadline = ltiov(seed, key, int(p["priority"]), issued)
    icon = (p.get("feature") or {}).get("icon")
    eo = (twist or {}).get("cards", {}).get("EO") or cards.get("EO") or {}
    return {
        "id": p["id"], "key": key, "title": site["title"], "question": p["question"],
        "priority": int(p["priority"]), "sector": p["sector"], "sector_name": sectors[p["sector"]]["name"],
        "lat": site["lat"], "lon": site["lon"], "extent_m": site["extent_m"],
        "issued": issued, "deadline": deadline, "asks": ASKS[key],
        "min_res": p["min_res"], "level": LEVEL_OF_RES.get(p["min_res"], "identify"),
        "detect_res": p.get("detect_res", "low"), "feature": p.get("feature"), "injected": drawn,
        "inject_text": (p.get("inject") or "").replace("LTIOV: turn {deadline}", "LTIOV: {deadline}").replace("New requirement {id}: ", "{id}: ")
        .format(id=p["id"], deadline=_dtg(deadline)) if drawn else "",
        # radar can identify here only where size, outline and layout are enough (the trainer's SAR_ID cards)
        "sar_identifies": "SAR_ID" in cards, "isar_identifies": icon in SHIP_ICONS and p["min_res"] == "medium",
        "deceivable": "EO_deceived" in cards,
        # hidden until the outbrief
        "variant": variant, "reading": READING[variant], "truth": (twist or p)["truth"],
        "truth_label": (twist or {}).get("label", ""), "finding": eo.get("finding", ""),
        "deceived_finding": (cards.get("EO_deceived") or {}).get("finding", ""),
        # a subject under way: the locating reports the analyst is given and, hidden, its true track (tracks.py)
        **tracks.compile_requirement(seed, key, variant, p["id"], issued,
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
        # a Reaper on the austere strip at Antonio Bautista takes three hours longer to turn round
        turnaround = spec["turnaround_hours"] + (3 if a["base"] == "BAUTISTA" else 0)
        out.append({
            "id": a["id"], "name": name, "kind": "aircraft", "side": "blue", "sensor": a["sensor"],
            "roster": {"id": a["id"], "type": a["type"], "class": a["class"], "unmanned": True},
            "home": home, "holding": hold, "speed_kmh": a["speed_kmh"], "cruise_alt_km": spec["cruise_alt_km"],
            "susceptibility": a.get("susceptibility", 1.0), "kill_share": a.get("kill_share", 0.6),
            "close_kill_share": (a.get("close_look") or {}).get("kill_share", a.get("kill_share", 0.6)),
            "turnaround_hours": turnaround, "endurance_hours": spec["endurance_hours"], "climb": climb_law(a["type"]),
            "profiles": _profiles(a["type"]), "sensors": copy.deepcopy(SENSORS[a["type"]]),
            "description": a.get("note", ""), "quality_note": QUALITY.get(a["type"]) or a.get("quality_note", ""),
            "route": [{"t": 0, "lat": start["lat"], "lon": start["lon"], "alt": alt},
                      {"t": DURATION, "lat": start["lat"], "lon": start["lon"], "alt": alt}],
        })
    return out


# How long each White Cell event's effect lasts, in hours, from what it models, and the latest time of day it
# may begin. The hours are drawn by the seed inside the band.
#   SPACE_WX       equatorial scintillation under a severe geomagnetic storm lasts some hours, not a day
#   CABLE          the trunk is not mended in a day; traffic is rerouted to the satellite backup in hours
#   CONJUNCTION    the burn, the new ephemeris and re-acquisition: two or three revolutions
#   PREEMPT        a national requirement elsewhere takes the satellite for a block of its day
#   GROUND_ABORT   a turret changed and checked on the ramp
#   AIRFIELD       a disabled aircraft towed off the runway and the surface inspected
#   PED            a backlog in the radar cell: how long it lasts (`hours`) and how late it makes an image (`delay`)
#   SURGE          a vendor's offer of priority tasking stands for most of a working day
#   ROE            a restriction held while a round of talks is in session
#   DEADLINE       the decision brief advanced: by how much (`shift`)
#   PARTNER        a report: it has no duration
# `latest` keeps an event from falling where it cannot matter: one that the analyst must answer with an
# aircraft is not sprung in the last hours, an offer is not made when no image could come of it, and a report
# that asks nothing of anyone may come almost to the end.
EVENT_TIMING = {
    "SPACE_WX": {"hours": (3.0, 6.0), "latest": 22.0},
    "CABLE": {"hours": (5.0, 9.0), "latest": 22.0},
    "CONJUNCTION": {"hours": (2.5, 4.5), "latest": 21.5},
    "PREEMPT": {"hours": (3.0, 6.0), "latest": 21.5},
    "GROUND_ABORT": {"hours": (3.0, 5.0), "latest": 20.0},
    "AIRFIELD": {"hours": (1.5, 3.0), "latest": 20.0},
    "PED": {"hours": (4.0, 7.0), "delay": (3.0, 5.0), "latest": 20.0},
    "SURGE": {"hours": (5.0, 8.0), "latest": 16.5},
    "ROE": {"hours": (3.0, 6.0), "latest": 21.0},
    "DEADLINE": {"shift": (2.0, 4.0), "latest": 18.0},
    "PARTNER": {"latest": 23.5},
}
EVENT_FROM = 1200              # no event in the first twenty minutes of the watch
EVENT_GAP = 1800               # and no two within half an hour of each other
# What the trainer's event texts say by the turn, said by the clock: the browser fills in the times.
EVENT_WORDS = [
    # The continuous watch's wording of each event, by the clock and in a line; the detail after the line break
    # is shown in the watch log and behind the notice. (The trainer's own wording follows, for any event not here.)
    ("a severe (G4) geomagnetic storm is in progress. Equatorial ionospheric scintillation is degrading narrowband SATCOM: the {channel} is down this period. Imaging satellites and the other reporting paths are unaffected.",
     "{channel} down until {until}: G4 geomagnetic storm. Imaging satellites and other reporting paths unaffected.\nEquatorial ionospheric scintillation is degrading narrowband SATCOM."),
    ("the undersea fibre-optic trunk has been cut. The {channel} is down this period.",
     "{channel} down until {until}: undersea fibre-optic trunk cut."),
    ("{asset} ({asset_type}) is executing a collision-avoidance manoeuvre against tracked debris and is unavailable for imaging this period.",
     "{asset} unavailable until {until}: collision-avoidance manoeuvre against tracked debris."),
    ("{asset} ({asset_type}) has been re-tasked against a higher-priority national requirement outside the theater and is unavailable for theater tasking this period.",
     "{asset} retasked to a higher-priority national requirement outside the theater; unavailable until {until}."),
    ("{asset} ({asset_type}) ground-aborted on a sensor-turret fault during pre-flight and is non-mission-capable this period.",
     "{asset} ground abort, sensor-turret fault on preflight. NMC until {until}."),
    ("{base} is closed this period: a disabled aircraft is fouling the runway. No sorties can launch from there.",
     "{base} closed until {until}: disabled aircraft fouling the runway. No launches."),
    ("the synthetic aperture radar (SAR) exploitation cell is saturated. SAR imagery from national tasking collected this period is delivered one period late.",
     "SAR PED backlog: national SAR collected before {until} delivered {delay} late.\nThe synthetic aperture radar (SAR) exploitation cell is saturated."),
    ("the operator of {asset_type} has offered priority tasking and direct downlink for this period. Imagery from {asset} tasked this period is delivered {latency} period after collection instead of two.",
     "{asset} priority tasking and direct downlink until {until}: delivered {latency} after collection instead of six hours.\nOffered by the operator of {asset_type}."),
    ("the Commander's decision brief has been advanced. The latest time information is of value (LTIOV) for {pir} is now turn {deadline}.",
     "{pir} LTIOV now {deadline}: Commander's decision brief advanced."),
    ("to avoid an incident while talks are under way, INDOPACOM J3 has prohibited unmanned aircraft system (UAS) orbits over {sector} this period. Stand-off and satellite collection are unaffected.",
     "UAS close orbits over {sector} prohibited until {until}. Stand-off and satellite collection unaffected.\nINDOPACOM J3 restriction, to avoid an incident while talks are under way."),
    ("a partner-nation maritime patrol aircraft has reported activity in the vicinity of {sector}. The report is logged against {pir} as low-confidence, single-source evidence: a tipper, not imagery.",
     "partner-nation MPA reports activity near {sector}. Logged against {pir}: single-source tipper, low confidence; not imagery."),
    ("has offered priority tasking and direct downlink for this period. Imagery from {asset} tasked this period is delivered "
     "{latency} period after collection instead of two.",
     "has offered priority tasking and direct downlink until {until}. Imagery from {asset} collected before then is delivered "
     "{latency} after collection instead of six hours."),
    ("collected this period is delivered one period late", "collected before {until} is delivered {delay} late"),
    ("is now turn {deadline}", "is now {deadline}"),
    ("is closed this period:", "is closed until {until}:"),
    ("this period", "until {until}"),
]


def _events(seed, scn: dict, eng: Engine, pirs: list[dict]) -> list[dict]:
    """The White Cell's drawn events: the trainer's draw (which events, in its order), each at a seeded minute
    of the watch with an effect that lasts as long as what it models, and the seeded order in which each
    looks for something to act on. The browser applies an event, when its time comes, to the first candidate
    that fits the watch as it then stands; an event with nothing to act on is dropped and never announced."""
    pool = {e["key"]: e for e in scn.get("event_pool", [])}
    sats = [s for s in scn["satellites"]]
    out, times = [], []
    for n, m in enumerate(eng.s["modifiers"]):
        spec = pool.get(m["key"])
        if not spec:
            continue
        key = m["key"]
        timing = EVENT_TIMING[key]
        # The trainer lists the turns in which an event may be drawn. Read as times of day they bound when it
        # may fall here: never before the first of them opens, never after the last has closed.
        turns = spec.get("turns") or [1, 2, 3, 4]
        lo = max(EVENT_FROM, (min(turns) - 1) * TURN)
        hi = max(lo + 600, min(max(turns) * TURN, timing["latest"] * HOUR))
        t = lo
        for attempt in range(24):
            t = int(60 * round(_between((lo, hi), _roll(seed, f"event:{n}:{key}:when:{attempt}")) / 60))
            if all(abs(t - other) >= EVENT_GAP for other in times):
                break
        times.append(t)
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
        text = spec["text"]
        for old, new in EVENT_WORDS:
            text = text.replace(old, new)
        seconds = lambda name: int(600 * round(_between(timing[name], _roll(seed, f"event:{n}:{key}:{name}")) * HOUR / 600)) if name in timing else 0
        out.append({"key": key, "t": t, "duration": seconds("hours"), "delay": seconds("delay"), "shift": seconds("shift"),
                    "kind": spec["kind"], "group": spec.get("group", key), "title": spec["title"], "text": text,
                    "effect": copy.deepcopy(eff), "candidates": cand,
                    "tag": spec.get("tag", "")})
    out.sort(key=lambda e: e["t"])
    for n, e in enumerate(out):
        e["id"] = f"WC-{n + 1}-{e['key']}"
    return out


# A commercial vendor delivers a tasked image six hours after collection, and two under a priority offer.
COMMERCIAL_LATENCY_HOURS = 6
SURGE_LATENCY_HOURS = 2
# An extension of a requirement's LTIOV adds this much, can be asked for only in the last hours before the
# LTIOV, and cannot carry it past the decision at D2 0000Z.
EXTENSION_HOURS = 4
EXTENSION_WINDOW_HOURS = 3
# When the Commander's brief moves forward (the White Cell's DEADLINE event), the requirement it takes must
# still have this long to run afterwards; one that has not is left alone.
BRIEF_LEAVES_HOURS = 3
# J2 reminds the watch of the decision this long before it.
DECISION_NOTICE_HOURS = 6
# METOC issues a forecast at the main synoptic hours, as a weather centre does. It is a schedule of briefs,
# each good for the six hours that follow it; nothing else in the watch goes by it.
METOC_HOURS = (0, 6, 12, 18)
# The liaison officer's flight: a report sent by courier arrives this long after it leaves.
COURIER_HOURS = 6

# The Red commander's tempo in the watch (frontend/src/red-commander.js plays it; the trainer's doctrine.py,
# which decides once a turn, is untouched). He looks at the picture every `review` minutes, drawn by the seed
# each time, and can put one measure in motion at each look. A measure takes `ready` hours from the order to
# come into force and stays in force for `hours`, each drawn by the seed inside its band, from what the
# measure is: nets and decoys are rigged in under an hour and are good for a working shift; a jammer is on
# in minutes; a closure is declared and holds while the fighters that enforce it can stay up; a
# reconnaissance aircraft, a patrol, a destroyer or a battery has to get there first, and the heavier it is
# the longer it takes and the longer it stays. An interruption is ordered against one pass and needs
# `warning` minutes to lay the site on it.
#   stages     when he passes from shaping to blinding and from blinding to denying, hours into the watch
#   horizon    how far ahead he plans against the public orbits, hours
#   lead       his movements begin this long before the adversary could ask about them, hours
#   again      a measure he has just used against a target is worth less for this long after it ends, hours
#   interrupt_every, channel_rest
#              restraint: at most one satellite interrupted in this many hours; after one of his channel
#              outages ends he leaves the channels alone this long, hours
#   alert_after, alert_every
#              a battery is at a raised state this long after an ISR aircraft is first detected in its sector,
#              and an aircraft that stays is one more alert for each such span it stays, hours
#   notice     a detection reaches the commander, as something he can act on, this long after it is made, hours
RED_TEMPO = {
    "review": (20, 40), "first_review": (10, 35),
    "stages": {"blind": (5.0, 7.0), "deny": (11.0, 13.0)},
    "horizon": 5.0, "lead": 8.0, "again": 3.0, "interrupt_every": 6.0, "channel_rest": 4.0,
    "alert_after": 3.0, "alert_every": 6.0, "notice": (2.0, 4.0), "warning": 15,
    "measures": {
        "DECEPTION": {"ready": (0.5, 1.0), "hours": (4.0, 6.0)},
        "DOWNLINK_DEGRADATION": {"ready": (0.1, 0.25), "hours": (3.0, 5.0)},
        "COMMS_DISRUPTION": {"ready": (0.2, 0.5), "hours": (3.0, 5.0)},
        "AIRBORNE_DENIAL": {"ready": (0.25, 0.5), "hours": (3.5, 5.5)},
        "UAS_RECON": {"ready": (1.5, 2.5), "hours": (4.0, 6.0)},
        "FIGHTER_CAP": {"ready": (0.75, 1.5), "hours": (3.0, 5.0)},
        "SURFACE_PICKET": {"ready": (2.5, 4.0), "hours": (6.0, 9.0)},
        "SAM_REDEPLOY": {"ready": (3.0, 5.0), "hours": (8.0, 12.0)},
    },
}


# The trainer's content speaks of turns and reporting periods where it means a length of time. The watch has
# neither, so those phrases are put as times here, in the content's own voice. A phrase is replaced wherever it
# stands in the parts of the exercise the analyst reads; the trainer's own file is not touched.
PLAIN_WORDS = [
    ("The austere strip adds a period to every turnaround.", "The austere strip adds three hours to every turnaround."),
    ("the small detachment adds a period to every turnaround", "the small detachment adds three hours to every turnaround"),
    ("take most of a period to come home", "take five or six hours to come home"),
    ("One period of turnaround after each sortie", "Three hours of turnaround after each sortie"),
    ("two periods of turnaround after each sortie", "six hours of turnaround after each sortie"),
    ("J6 expects the link back after the next reporting period.", "J6 expects the link back within hours."),
    ("about one reporting period", "a matter of hours"),
    ("within one reporting period", "within hours"),
    ("the next liaison flight is one reporting period away", "the next liaison flight is six hours away"),
    ("protect the main effort this period", "protect the main effort now"),
    ("station over {sector} this period.", "station over {sector} until about {until}."),
]


def _plain(value):
    """`value` with every turn or period phrase of PLAIN_WORDS put as a time, through lists and dicts."""
    if isinstance(value, str):
        for old, new in PLAIN_WORDS:
            value = value.replace(old, new)
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {k: _plain(v) for k, v in value.items()}
    return value


def _channels(scn: dict) -> dict:
    """The reporting channels, with the courier's delay as a time."""
    out = copy.deepcopy(scn["comms_channels"])
    for ch in out.values():
        turns = ch.pop("delay", 0)
        ch["delay_hours"] = COURIER_HOURS * turns
        ch["desc"] = ch["desc"].replace("arrives one turn after it leaves", f"arrives {COURIER_HOURS} hours after it leaves")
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
    when = issue_times(seed, eng.s["drawn_pirs"])
    pirs += [_requirement(seed, p, twists.get(p["id"]), True, sectors, when[p["id"]]) for p in eng.s["drawn_pirs"]]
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
        "sectors": sectors, "bases": _plain(scn["bases"]), "pirs": pirs, "threats": threats, "asat": asat,
        "event_systems": _plain(systems), "assets": _plain(_aircraft(scn)), "weather": weather,
        # neutral shipping on the lanes through the moving requirements' waters (tracks.py); never marked
        "traffic": tracks.make_traffic(seed, [{"lat": s["lat"], "lon": s["lon"]} for s in SITES.values()]),
        "white_events": _events(seed, scn, eng, pirs),
        "comms": {"channels": _plain(_channels(scn)), "geo": copy.deepcopy(scn.get("comms_geo", {}))},
        "narratives": copy.deepcopy(scn.get("effect_narratives", {})),
        "satellite_specs": {s["id"]: {"type": s["type"], "national": bool(s.get("national")),
                                      "latency_hours": 0 if s.get("national") else COMMERCIAL_LATENCY_HOURS,
                                      "bump_risk": float(s.get("bump_risk", 0)),
                                      "operator": s.get("operator", ""), "quality_note": s.get("quality_note", ""),
                                      **SATELLITE_SENSORS[s["id"]]} for s in scn["satellites"]},
        "briefing": copy.deepcopy(BRIEFING),
        "doctrine": {"commander": doctrine.COMMANDER, "principles": _plain(doctrine.PRINCIPLES), "stages": doctrine.STAGES,
                     "moves": doctrine.MOVES, "delayed": list(doctrine.DELAYED), "lines": doctrine.LINES,
                     "sources": doctrine.SOURCES},
        "meta": {
            "scenario_id": meta["id"], "scenario_version": meta["version"], "title": meta["title"],
            "classification": meta["classification"], "source": meta["source"], "theatre": meta["theatre"],
            "load": meta.get("load", "standard"),
            # OPFOR's willingness to fire, as a multiple of each sector's own: the trainer's figure for each of
            # its turns, held here at the hour that turn opens and rising evenly between (posture_hours)
            "posture": list(meta.get("posture") or [1.0]), "posture_hours": TURN // HOUR,
            "escalations": int(meta.get("escalations", 2)),
            "extension_hours": EXTENSION_HOURS, "extension_window_hours": EXTENSION_WINDOW_HOURS,
            "brief_leaves_hours": BRIEF_LEAVES_HOURS, "decision_notice_hours": DECISION_NOTICE_HOURS,
            # what an aircraft's crew goes by when it searches for a subject under way (tracks.py)
            "crew": copy.deepcopy(tracks.CREW),
            "repair_hours": int(meta.get("repair_turns", 2)) * 6, "sat_disable_hours": int(meta.get("sat_disable_turns", 2)) * 6,
            # how many measures the Red commander can have in force or in preparation at once
            "red_capacity": int(meta.get("red_budget_per_turn", 3)), "red": copy.deepcopy(RED_TEMPO),
            "res_tiers": dict(meta.get("res_tiers", {})),
            "commercial_latency_hours": COMMERCIAL_LATENCY_HOURS, "surge_latency_hours": SURGE_LATENCY_HOURS,
            "metoc_hours": list(METOC_HOURS), "weather_pattern": wx["pattern_name"],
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

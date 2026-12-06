"""Asset reference cards for the 'Asset info' tab (web/assetinfo.js).

Real-world figures come from the official fact sheets and operator data sheets named in each card's
sources. The 'In this exercise' rows are read from the loaded scenario and engine, so they always match the
rules the trainee is playing under (bases, reach, stand-down, image quality, delay).
"""
from __future__ import annotations

from .orbits import CATNR, PROXIES

# model keys are the pixel-art meshes in assetinfo.js
CARDS = [
    {"id": "MQ9", "match": ["MQ9-"], "name": "MQ-9A Reaper", "short": "Reaper", "group": "Aircraft",
     "model": "reaper", "color": "#4fc3f7",
     "operator": "U.S. Air Force and U.S. Marine Corps (General Atomics Aeronautical Systems)",
     "role": "Medium-altitude, long-endurance remotely piloted aircraft",
     "summary": "A turboprop remotely piloted aircraft flown by a pilot and a sensor operator in a ground station "
                "over a satellite link. Its MTS-B turret gives full-motion daylight and infrared video sharp "
                "enough to tell one ship or vehicle type from another, and it can hold an orbit for many hours. "
                "It cruises at about 200 knots and has no defence against modern surface-to-air missiles or "
                "fighters, so it is the best close-in identifier you have and the easiest to lose.",
     "sections": [
         {"title": "Airframe (USAF fact sheet)", "rows": [
             ["Wingspan", "20.1 m (66 ft)"], ["Length", "11 m (36 ft)"],
             ["Engine", "Honeywell TPE331-10GD turboprop, 900 shp"],
             ["Cruise speed", "about 370 km/h (200 kn); 445 km/h (240 kn) maximum"],
             ["Range", "1,850 km (1,000 nmi); 2,590 km (1,400 nmi) extended range"],
             ["Ceiling", "up to 15,240 m (50,000 ft)"], ["Crew", "two, remote (pilot and sensor operator)"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Turret", "AN/DAS-1 MTS-B Multi-Spectral Targeting System: mid-wave and short-wave infrared, colour "
                        "and monochrome daylight TV, image-intensified TV, laser range-finder, designator and "
                        "illuminator; the video can be viewed as separate streams or fused"],
             ["Radar", "AN/APY-8 Lynx multi-mode radar: synthetic aperture imaging and moving-target indication "
                       "(not used in this exercise)"],
             ["Image quality", "full-motion video, very high from a close orbit: supports identification, "
                               "classification and target description. Video is rated on the Video NIIRS scale; "
                               "this exercise groups it with still imagery finer than 0.4 m."]]}],
     "sources": ["U.S. Air Force MQ-9 Reaper fact sheet (af.mil)"]},
    {"id": "MQ4C", "match": ["MQ4C-"], "name": "MQ-4C Triton", "short": "Triton", "group": "Aircraft",
     "model": "triton", "color": "#4fc3f7",
     "operator": "U.S. Navy (Northrop Grumman); squadron VUP-19 flies from Andersen AFB, Guam",
     "role": "High-altitude, long-endurance maritime surveillance drone",
     "summary": "A Navy derivative of the Global Hawk built to watch the sea. Its 360-degree AN/ZPY-3 radar "
                "detects and tracks ships across a very wide area from high altitude, well outside most air "
                "defences, and its inverse synthetic aperture mode images a ship's length and profile, which is "
                "enough to identify a large ship by type. To classify a ship, or to look at anything that is not "
                "a ship, it descends below the cloud for a close look with its camera turret, which is how the "
                "Navy uses it, and that takes it inside the defences.",
     "sections": [
         {"title": "Airframe (U.S. Navy fact file)", "rows": [
             ["Wingspan", "39.9 m (130.9 ft)"], ["Length", "14.5 m (47.6 ft)"],
             ["Engine", "Rolls-Royce AE3007H turbofan"], ["Speed", "about 590 km/h (320 kn)"],
             ["Endurance", "more than 24 hours"], ["Range", "about 13,700 km (7,400 nmi)"],
             ["Ceiling", "above 15,240 m (50,000 ft)"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Main sensor", "AN/ZPY-3 Multi-Function Active Sensor: 360-degree active electronically scanned "
                             "maritime radar with surface search, maritime moving-target and inverse synthetic "
                             "aperture radar (ship imaging) modes"],
             ["Other sensors", "MTS-B electro-optical/infrared turret, automatic identification system (AIS) "
                               "receiver, electronic support measures"],
             ["Image quality", "stand-off radar: tracks every contact and identifies large ships by length and "
                               "profile; cannot classify, and identifies nothing ashore. Camera turret close in: "
                               "high (0.4 to 1 m), identifies and classifies ships"]]}],
     "sources": ["U.S. Navy MQ-4C Triton fact file (navy.mil)", "NAVAIR MQ-4C product page",
                 "Director, Operational Test and Evaluation annual report, MQ-4C Triton"]},
    {"id": "RQ4", "match": ["RQ4-"], "name": "RQ-4B Global Hawk (Block 40)", "short": "Global Hawk",
     "group": "Aircraft", "model": "globalhawk", "color": "#4fc3f7",
     "operator": "U.S. Air Force (Northrop Grumman); Pacific detachment at Andersen AFB, Guam",
     "role": "High-altitude, long-endurance reconnaissance drone",
     "summary": "The Block 40, the only Global Hawk variant still in U.S. Air Force service, carries one "
                "sensor and no camera: a ground-moving-target and imaging radar that sees through cloud and at "
                "night from 18 km up, far outside the range of most air defences. It covers a large area each "
                "sortie and can make radar images of a site. Radar imagery lets an analyst identify what is "
                "there from its size, outline and layout, but it never shows the markings or fit needed to "
                "classify it, and it is not of targeting quality.",
     "sections": [
         {"title": "Airframe (USAF fact sheet)", "rows": [
             ["Wingspan", "39.8 m (130.9 ft)"], ["Length", "14.5 m (47.6 ft)"],
             ["Engine", "Rolls-Royce F137-RR-100 turbofan, 7,600 lb thrust"],
             ["Speed", "about 575 km/h (310 kn)"], ["Range", "22,780 km (12,300 nmi)"],
             ["Endurance", "more than 34 hours"], ["Ceiling", "18,288 m (60,000 ft)"],
             ["Crew", "three, remote"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Main sensor", "Multi-Platform Radar Technology Insertion Program (MP-RTIP) radar"],
             ["Modes", "ground moving target indication and synthetic aperture radar imaging"],
             ["Image quality", "radar image through cloud and at night: identifies by size, outline and "
                               "layout; cannot classify or target"]]}],
     "sources": ["U.S. Air Force RQ-4 Global Hawk fact sheet (af.mil)"]},
    {"id": "LEGION", "match": ["LEGION-"], "name": "WorldView Legion", "short": "Legion",
     "group": "National tasking", "model": "sat_eo_legion", "color": "#4fc3f7",
     "operator": "Vantor (formerly Maxar Intelligence), tasked for the U.S. government under the NRO's "
                 "Electro-Optical Commercial Layer",
     "role": "Very-high-resolution optical imaging satellite",
     "summary": "Six Legion satellites launched in 2024 and 2025. Several fly a 45-degree mid-inclination "
                "orbit, so they pass over the South China Sea many times a day. Each image is a sharp, "
                "colour picture of a 10 km strip: good enough to tell a destroyer from a landing ship, but only "
                "in daylight and only through a clear sky.",
     "sections": [
         {"title": "Spacecraft (operator data sheet)", "rows": [
             ["Orbit", "about 518 km; sun-synchronous and 45-degree mid-inclination planes"],
             ["Size and mass", "about 3 m tall; about 630 kg dry"],
             ["Revisit", "up to 15 times a day over the same place (whole constellation)"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Camera", "panchromatic plus 8 multispectral bands"],
             ["Resolution", "about 0.29-0.34 m looking straight down; coarser at a low look angle"],
             ["Swath", "about 9-10 km at nadir"], ["NIIRS", "about 5.9 (operator figure)"],
             ["Limits", "daylight only; cloud blocks it"]]}],
     "sources": ["Maxar WorldView Legion data sheet", "ESA Earth Online: WorldView Legion",
                 "CelesTrak (orbital elements)"]},
    {"id": "CAPELLA", "match": ["CAPELLA-"], "name": "Capella Acadia", "short": "Capella",
     "group": "National tasking", "model": "sat_dish_sar", "color": "#ffb74d",
     "operator": "Capella Space (now part of IonQ), tasked for the U.S. government",
     "role": "Radar imaging (SAR) satellite",
     "summary": "A small X-band radar satellite with a deployable reflector antenna. Radar works day and night "
                "and straight through cloud and rain, and the Acadia generation has a 45-degree "
                "mid-inclination orbit with frequent passes over the region. The picture shows bright returns "
                "from metal: enough to identify what is there by size, outline and layout, never enough to classify "
                "or target it.",
     "sections": [
         {"title": "Spacecraft (eoPortal / operator)", "rows": [
             ["Orbit", "about 525-640 km; 45-degree, 53-degree and sun-synchronous planes"],
             ["Radar", "X-band SAR, up to 700 MHz bandwidth"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Spotlight", "0.25 m azimuth resolution, 5 km x 5 km scene"],
             ["Sliding spotlight", "0.5 m resolution, scene up to 10 km"],
             ["In this exercise", "radar image: identifies; cannot classify or target (see Rules)"],
             ["Limits", "none from weather or darkness; can be jammed"]]}],
     "sources": ["eoPortal: Capella X-SAR", "Capella Space product specifications", "CelesTrak (orbital elements)"]},
    {"id": "PNEO", "match": ["PNEO-"], "name": "Pleiades Neo", "short": "Pleiades Neo",
     "group": "Commercial orders", "model": "sat_eo_commercial", "color": "#81c784",
     "operator": "Airbus Defence and Space (France)",
     "role": "Very-high-resolution commercial optical satellite",
     "summary": "Airbus's 30 cm optical satellites in a sun-synchronous orbit with a 10:30 morning pass. The "
                "pictures are as sharp as anything commercial, but you are a customer, not the owner: a new "
                "order arrives two reporting periods later and the vendor may pre-empt it for another customer.",
     "sections": [
         {"title": "Spacecraft (ESA / eoPortal)", "rows": [
             ["Orbit", "620 km, sun-synchronous, 97.9 degrees, 10:30 descending node"],
             ["Revisit", "twice a day anywhere (constellation)"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Resolution", "0.30 m panchromatic, 1.2 m multispectral"], ["Swath", "14 km at nadir"],
             ["Viewing angle", "up to +/- 52 degrees"], ["Limits", "daylight only; cloud blocks it"]]}],
     "sources": ["ESA Earth Online: Pleiades Neo", "eoPortal: Pleiades Neo", "CelesTrak (orbital elements)"]},
    {"id": "SKYSAT", "match": ["SKYSAT-"], "name": "Planet SkySat", "short": "SkySat",
     "group": "Commercial orders", "model": "cubesat", "color": "#81c784",
     "operator": "Planet Labs (United States)",
     "role": "High-resolution commercial optical small satellite",
     "summary": "A fleet of washing-machine-sized imaging satellites that can be tasked several times a day. "
                "Images are about half a metre: enough to see a ship's outline and size, and in good light to "
                "separate broad classes. As a commercial order it arrives late and may be pre-empted by the vendor.",
     "sections": [
         {"title": "Spacecraft", "rows": [
             ["Orbit", "about 400-500 km; sun-synchronous and inclined planes"],
             ["Fleet", "about 20 SkySats"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Resolution", "about 0.5 m (ortho products)"], ["Swath", "about 5.5-6 km"],
             ["Limits", "daylight only; cloud blocks it"]]}],
     "sources": ["Planet SkySat product specifications", "CelesTrak (orbital elements)"]},
    {"id": "ICEYE", "match": ["ICEYE-"], "name": "ICEYE", "short": "ICEYE", "group": "Commercial orders",
     "model": "sat_flat_sar", "color": "#81c784",
     "operator": "ICEYE (Finland)",
     "role": "Commercial radar imaging (SAR) small satellite",
     "summary": "The largest commercial radar constellation in orbit, with a flat-panel X-band antenna. It sees "
                "through cloud and at night and can revisit often, and like all radar imagery it can identify what "
                "is there but cannot classify or target it. Commercial: late, and the vendor may pre-empt the order.",
     "sections": [
         {"title": "Spacecraft", "rows": [
             ["Orbit", "about 550-580 km; sun-synchronous and inclined planes"], ["Radar", "X-band SAR"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Spotlight", "down to about 0.25 m (newest satellites)"], ["Strip", "about 3 m, 30 km swath"],
             ["In this exercise", "radar image: identifies; cannot classify or target"]]}],
     "sources": ["ICEYE product specifications", "CelesTrak (orbital elements)"]},
    {"id": "UMBRA", "match": ["UMBRA-"], "name": "Umbra", "short": "Umbra", "group": "Commercial orders",
     "model": "sat_dish_sar", "color": "#81c784",
     "operator": "Umbra (United States)",
     "role": "Commercial high-resolution radar imaging satellite",
     "summary": "A small radar satellite with a large deployable dish that gives some of the sharpest "
                "commercial radar images available, through cloud and at night. Sharp radar is still radar: "
                "it identifies, but cannot classify or target. Commercial: late, and the vendor may pre-empt the order.",
     "sections": [
         {"title": "Spacecraft", "rows": [["Orbit", "about 520-550 km, sun-synchronous"],
                                          ["Radar", "X-band SAR, deployable reflector"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Spotlight", "down to about 0.16-0.25 m"], ["In this exercise", "radar image: identifies; cannot classify or target"]]}],
     "sources": ["Umbra product specifications", "CelesTrak (orbital elements)"]},
    {"id": "ARCHIVE", "match": ["ARCHIVE"], "name": "PlanetScope archive image", "short": "Archive",
     "group": "Commercial archive", "model": "cubesat", "color": "#f3e2b3",
     "operator": "Planet Labs (about 200 Dove/SuperDove small satellites)",
     "role": "Daily medium-resolution imagery of almost the whole Earth, bought off the shelf",
     "summary": "Not a tasking at all: you buy the newest picture already in Planet's catalogue. It arrives "
                "this period but was taken last period, and at about 3 m it shows that something large is "
                "there, not what it is. Cheap, quick and often cloudy.",
     "sections": [
         {"title": "Fleet", "rows": [["Orbit", "about 475-525 km, sun-synchronous"],
                                     ["Coverage", "nearly all land and coastal water, daily"]]},
         {"title": "Sensors and image quality", "rows": [
             ["Resolution", "about 3 m"], ["Limits", "daylight only; cloud blocks it; no tasking"]]}],
     "sources": ["Planet PlanetScope product specifications"]},
]


def _res_word(engine, res: str) -> str:
    return engine.res_word(res) if res else "-"


def payload(engine) -> dict:
    """Cards for the assets in this exercise, with live in-game rows from the engine."""
    scn = engine.scn
    air = {a["id"]: a for a in scn["airborne_assets"]}
    sats = {s["id"]: s for s in scn["satellites"]}
    bases = scn.get("bases", {})
    out = []
    for c in CARDS:
        ids = [i for i in list(air) + list(sats) + ["ARCHIVE"] if any(i.startswith(m) for m in c["match"])]
        if not ids:
            continue
        rows = []
        if ids[0] in air:
            a = air[ids[0]]
            homes = sorted({bases.get(engine.base_of(i), {}).get("name", engine.base_of(i) or "-") for i in ids})
            reach = sorted({s for i in ids for s in engine.reach(air[i])})
            rows += [["In the exercise", f"{len(ids)} aircraft: {', '.join(ids)}"],
                     ["Based at", "; ".join(homes)],
                     ["Reaches sectors", ", ".join(reach) or "-"],
                     ["Stands down after a sortie", f"{engine.cooldown_of(a)} turn(s)"],
                     ["Image quality", engine.quality_note(a["id"])],
                     ["Air-defence risk", ("stand-off: outside the defended rings, low risk; a close look "
                                           "flies inside them at full risk") if a.get("close_look") else
                      "flies stand-off, outside the defended rings: low risk"
                      if a.get("standoff") else "flies close in: can be engaged over defended sectors"]]
            if a.get("close_look"):
                rows.append(["Close look", "camera, " + engine.res_word(a["close_look"]["res"]) + ": " + a["close_look"]["note"]
                             + "; cloud can spoil it"])
            if a.get("sensor") == "SAR":
                rows.append(["Identifies", "by size, outline and layout, at medium confidence, for requirements "
                             "that ask only for identification; never classifies or targets"])
        elif ids[0] in sats:
            s = sats[ids[0]]
            objs = [PROXIES.get(i) for i in ids]
            rows += [["In the exercise", ", ".join(ids)],
                     ["Real spacecraft", "; ".join(f"{o} (NORAD {CATNR.get(o, '?')})" for o in objs if o)],
                     ["Orbit data", "CelesTrak elements, propagated with Skyfield (SGP4)"],
                     ["Tasking", "national: imagery the same period" if s.get("national")
                      else f"commercial order: arrives {s.get('latency', 2)} periods later; the vendor may pre-empt it"],
                     ["Image quality", engine.quality_note(s["id"])]]
        else:
            ar = scn.get("commercial_archive") or {}
            rows += [["In the exercise", "one archive image a period, any sector"],
                     ["Best use", "a baseline: radar tracks or coarse imagery of the same requirement, collected the "
                      "same period or later, are compared with it and count one confidence step more (up to medium)"]
                     if engine.scn["meta"].get("archive_baseline") else ["Best use", "presence only"],
                     ["Image quality", ar.get("quality_note", "about 3 m: presence only")],
                     ["Age", f"collected {ar.get('age_turns', 1)} period(s) before it arrives"]]
        out.append({k: c[k] for k in ("id", "name", "short", "group", "model", "color", "operator", "role",
                                       "summary", "sections", "sources")} | {"in_game": rows})
    return {"view": "assetinfo", "id": f"assets-{scn['meta'].get('version', '')}-{len(out)}",
            "selected": out[0]["id"] if out else None, "assets": out}

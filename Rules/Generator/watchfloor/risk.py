"""Computed risk: what an aircraft or a satellite pass is exposed to, worked out from the laydown each turn.

Nothing here is a ruling. The engine still rolls seeded dice; this module supplies the probabilities and,
for every one, the factors that produced it, so a White Cell notice can say "engagement risk over Fiery
Cross Reef rises from 27% to 45%" and an instructor can show where each number came from.

AIRCRAFT. An aircraft holding an orbit is exposed to every air-defence system whose engagement envelope
reaches that orbit. For system i,

    p_i = readiness_i x willingness x geometry_i x pk_i x range_i x susceptibility

    readiness      fraction of the period the system is manned, radiating and able to fire. Rises by
                   ALERT_STEP for each earlier period in which OPFOR detected an aircraft in that sector:
                   an alerted unit holds a higher state of readiness.
    willingness    probability OPFOR chooses to fire on an uncrewed aircraft there. Set per sector by its
                   legal and political character (international strait, disputed feature, the approaches to
                   sovereign territory) and multiplied by a crisis posture that tightens each period.
    geometry       fraction of the orbit that lies inside the system's engagement range (0 outside, 1 when
                   the whole orbit is inside). This is what stand-off buys.
    pk             single-engagement probability of a hit on a slow, non-manoeuvring, non-stealthy aircraft.
    range          pk falls toward the edge of the envelope, where the missile has little energy left:
                   1 - EDGE_LOSS x (distance / range) ** 2.
    susceptibility the aircraft's own exposure (altitude, signature, self-protection), 1.0 for a
                   medium-altitude Reaper.

The systems act independently, so the chance that at least one engages successfully is

    P = 1 - product(1 - p_i)

Every input is in the scenario file, labelled notional. The structure is the standard survivability chain
(detect and track, decide, engage, hit); the values are training values and come from no operational source.

SATELLITES. A ground laser can dazzle an optical sensor only while the satellite is above the site's horizon
mask, and the effect falls off steeply with the angle between the sensor's line of sight and the laser:
on-axis the laser is in the picture, off-axis it is stray light. For site j,

    p_j = p_site x mask(elevation of the satellite seen from the site) x exp(-(off_axis / OFF_AXIS_DEG) ** 2)

and the sites combine as independent chances. With real orbits the satellite's position at the imaging
time comes from the propagated element set; with a scripted schedule the satellite is taken to be overhead
the target.
"""
from __future__ import annotations

import math

R_EARTH = 6371.0
ORBIT_RADIUS_KM = 35.0        # radius of an aircraft's collection orbit
EDGE_LOSS = 0.6               # how much pk is lost at the very edge of a system's range
ALERT_STEP = 0.08             # readiness gained per earlier period with a detected aircraft in the sector
READINESS_CAP = 0.95
OFF_AXIS_DEG = 25.0           # angular scale of the dazzle fall-off away from the sensor's line of sight
MASK_MIN_EL, MASK_FULL_EL = 15.0, 35.0     # laser site horizon mask: no effect below, full effect above


def km(a, b) -> float:
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R_EARTH * math.asin(math.sqrt(h))


def toward(a, b, dist_km: float):
    """The point `dist_km` from a along the great circle toward b (short distances: linear is enough)."""
    d = km(a, b)
    if d < 1e-6:
        return a
    f = dist_km / d
    return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)


def combine(ps) -> float:
    q = 1.0
    for p in ps:
        q *= 1.0 - max(0.0, min(1.0, p))
    return 1.0 - q


def engagement(systems: list[dict], station: tuple, willingness: float, susceptibility: float = 1.0,
               alerts: int = 0) -> dict:
    """Engagement risk for one aircraft orbiting at `station` (lat, lon).

    Returns {"p": combined probability, "parts": [one entry per contributing system with every factor]}.
    """
    parts = []
    for s in systems:
        rng = float(s["range_km"])
        d = km(station, (s["lat"], s["lon"]))
        geom = max(0.0, min(1.0, (rng - d + ORBIT_RADIUS_KM) / (2 * ORBIT_RADIUS_KM)))
        if geom <= 0:
            continue
        ready = min(READINESS_CAP, float(s.get("readiness", 0.7)) + ALERT_STEP * alerts * (0 if s.get("event") else 1))
        rfac = 1.0 - EDGE_LOSS * min(1.0, d / rng) ** 2
        pk = float(s.get("pk", 0.7))
        p = ready * willingness * geom * pk * rfac * susceptibility
        parts.append({"id": s["id"], "name": s["name"], "kind": s.get("kind", "sam"), "p": round(p, 4),
                      "readiness": round(ready, 2), "willingness": round(willingness, 2), "geometry": round(geom, 2),
                      "pk": pk, "range_factor": round(rfac, 2), "susceptibility": susceptibility,
                      "distance_km": round(d), "range_km": round(rng), "event": bool(s.get("event"))})
    parts.sort(key=lambda x: -x["p"])
    return {"p": round(min(0.97, combine(x["p"] for x in parts)), 4), "parts": parts}


def explain_engagement(e: dict) -> str:
    """One line a person can check by hand."""
    if not e["parts"]:
        return "outside every air-defence envelope"
    bits = [f"{x['name']} {x['p'] * 100:.0f}% (ready {x['readiness']:.2f} x fire {x['willingness']:.2f} x in-envelope "
            f"{x['geometry']:.2f} x pk {x['pk']:.2f} x range {x['range_factor']:.2f}"
            + (f" x aircraft {x['susceptibility']:.2f}" if x["susceptibility"] != 1.0 else "") + ")" for x in e["parts"]]
    return "; ".join(bits) + (f"; combined 1 - product(1 - p) = {e['p'] * 100:.0f}%" if len(e["parts"]) > 1 else "")


def look_geometry(site: tuple, target: tuple, sub: tuple | None, alt_km: float | None) -> tuple[float, float]:
    """(elevation of the satellite seen from the laser site, angle at the satellite between the target and
    the site), both in degrees. Without a sub-satellite point the satellite is taken to be over the target."""
    alt = float(alt_km or 520.0)
    sub = sub or target
    g = km(site, sub)                                   # ground distance from the site to the sub-satellite point
    psi = g / R_EARTH
    slant = math.sqrt(R_EARTH ** 2 + (R_EARTH + alt) ** 2 - 2 * R_EARTH * (R_EARTH + alt) * math.cos(psi))
    el = math.degrees(math.asin(max(-1.0, min(1.0, ((R_EARTH + alt) * math.cos(psi) - R_EARTH) / slant))))

    def vec(p, h):
        la, lo = math.radians(p[0]), math.radians(p[1])
        r = R_EARTH + h
        return (r * math.cos(la) * math.cos(lo), r * math.cos(la) * math.sin(lo), r * math.sin(la))
    s, a, b = vec(sub, alt), vec(target, 0.0), vec(site, 0.0)
    va, vb = [a[i] - s[i] for i in range(3)], [b[i] - s[i] for i in range(3)]
    dot = sum(va[i] * vb[i] for i in range(3))
    na, nb = math.sqrt(sum(x * x for x in va)), math.sqrt(sum(x * x for x in vb))
    off = math.degrees(math.acos(max(-1.0, min(1.0, dot / (na * nb)))))
    return el, off


def dazzle(sites: list[dict], target: tuple, sub: tuple | None = None, alt_km: float | None = None) -> dict:
    """Chance that a ground laser spoils one optical pass over `target`."""
    parts = []
    for s in sites:
        el, off = look_geometry((s["lat"], s["lon"]), target, sub, alt_km)
        mask = max(0.0, min(1.0, (el - MASK_MIN_EL) / (MASK_FULL_EL - MASK_MIN_EL)))
        fall = math.exp(-(off / OFF_AXIS_DEG) ** 2)
        p = float(s.get("risk", 0.3)) * mask * fall
        if p >= 0.005:
            parts.append({"id": s["id"], "name": s["name"], "p": round(p, 4), "site_p": float(s.get("risk", 0.3)),
                          "elevation_deg": round(el, 1), "mask": round(mask, 2), "off_axis_deg": round(off, 1),
                          "falloff": round(fall, 3), "distance_km": round(km((s["lat"], s["lon"]), target))})
    parts.sort(key=lambda x: -x["p"])
    return {"p": round(combine(x["p"] for x in parts), 4), "parts": parts}


def explain_dazzle(d: dict) -> str:
    if not d["parts"]:
        return "no laser site has the satellite in view near its line of sight"
    return "; ".join(f"{x['name']} {x['p'] * 100:.0f}% (site {x['site_p']:.2f} x horizon mask {x['mask']:.2f} at "
                     f"{x['elevation_deg']:.0f} deg x off-axis {x['falloff']:.2f} at {x['off_axis_deg']:.0f} deg)"
                     for x in d["parts"])


def jam(sites: list[dict], target: tuple) -> dict:
    """Chance that ground jammers spoil one radar-satellite image of `target`. A jammer has to be near the scene
    the radar is imaging to put enough noise into the image: p = site figure x exp(-(distance / reach)^2)."""
    parts = []
    for s in sites:
        d = km((s["lat"], s["lon"]), target)
        reach = float(s.get("reach_km", s.get("range_km", 400)))
        fall = math.exp(-(d / reach) ** 2)
        p = float(s.get("risk", 0.2)) * fall
        if p >= 0.01:
            parts.append({"id": s["id"], "name": s["name"], "p": round(p, 4), "site_p": float(s.get("risk", 0.2)),
                          "distance_km": round(d), "reach_km": round(reach), "falloff": round(fall, 3)})
    parts.sort(key=lambda x: -x["p"])
    return {"p": round(combine(x["p"] for x in parts), 4), "parts": parts}


def explain_jam(d: dict) -> str:
    if not d["parts"]:
        return "no jamming site is close enough to the scene"
    return "; ".join(f"{x['name']} {x['p'] * 100:.0f}% (site {x['site_p']:.2f} x distance {x['falloff']:.2f} at "
                     f"{x['distance_km']} km of {x['reach_km']} km reach)" for x in d["parts"])


def pct_change(before: float, after: float) -> str:
    """'from 27% to 45% (increased by 67%)': the words a White Cell notice uses."""
    b, a = round(before * 100), round(after * 100)
    if b == a:
        return f"unchanged at {a}%"
    if b <= 0:
        return f"from 0% to {a}%"
    rel = round((after - before) / before * 100)
    return f"from {b}% to {a}% ({'increased' if rel > 0 else 'reduced'} by {abs(rel)}%)"

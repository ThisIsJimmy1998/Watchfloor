"""Data for the operations map (one workspace for planning and for the animated turn replay).

Everything here is derived from the engine: the scenario, the engine state and the per-turn
history the engine keeps at adjudication.  The browser view (web/tacmap.js) only draws and
animates what it is given; it holds no rules and makes no rulings.

Two payloads:
  plan_payload(engine, selected)      this turn's options as clickable icons, satellite tracks to scrub
  replay_payload(engine, turns, ...)  what happened: satellites transiting with their coverage footprints
                                      and imaging, sorties flown from their bases, shoot-downs, battle
                                      damage, denials, aircraft moved between bases, jamming and other
                                      interference, comms outages and the reports sent over each channel

The trainee view never carries Red's actions; `instructor=True` (or a finished exercise) adds them.
"""
from __future__ import annotations

import math
import re
from datetime import datetime, timedelta

from .guardrails import LABEL
from .orbits import sector_geo

R_KM = 6371.0
SAT_COLORS = {"NEO-1": "#4fc3f7", "NSAR-1": "#ffb74d", "CEO-2": "#81c784", "CSAR-3": "#ba68c8",
              "LEGION-4": "#4fc3f7", "LEGION-6": "#80deea", "CAPELLA-14": "#ffb74d", "CAPELLA-13": "#ffd54f",
              "PNEO-4": "#81c784", "SKYSAT-C3": "#aed581", "ICEYE-X49": "#ba68c8", "UMBRA-07": "#f06292"}
CAUSE_TEXT = {"DENIAL": "mission aborted: airspace denied", "ENGAGED": "shot down", "DAMAGED": "mission-killed, recovered to base",
              "WEATHER": "target obscured by cloud", "SAT_INTERRUPTION": "satellite interrupted",
              "ASAT": "sensor dazzled or jammed from the mainland",
              "VENDOR_BUMPED": "order pre-empted by the vendor",
              "INSTRUCTOR_OVERRIDE": "ruled failed by the instructor", "DOWNLINK": "collected, downlink delayed"}


# ------------------------------------------------------------------ geometry helpers
def haversine_km(a, b) -> float:
    la1, lo1, la2, lo2 = map(math.radians, (a[0], a[1], b[0], b[1]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 2 * R_KM * math.asin(math.sqrt(h))


def toward(a, b, km: float):
    """Point `km` from a along the line to b (flat approximation; fine at theatre scale)."""
    d = haversine_km(a, b) or 1.0
    f = km / d
    return (round(a[0] + (b[0] - a[0]) * f, 3), round(a[1] + (b[1] - a[1]) * f, 3))


SWATH_KM = {"EO": 70, "SAR": 160}          # width of the strip a satellite images (drawn, not adjudicated)
STATE_TEXT = {"turnaround": "standing down", "repair": "in repair", "relocating": "moving base", "checkout": "offline",
              "retask": "retasked", "lost": "lost", "ready": "ready"}


def access_km(alt_km: float, sensor: str) -> int:
    """Radius on the ground within which the satellite is high enough in the sky to image (its coverage footprint)."""
    from .orbits import MIN_EL
    el = math.radians(MIN_EL.get(sensor, 30.0))
    lam = math.acos(R_KM * math.cos(el) / (R_KM + alt_km)) - el
    return int(round(R_KM * lam))


def turn_seconds(scn) -> int:
    return int(scn["meta"].get("turn_length_hours", 6) * 3600)


def clock_label(scn, turn: int, tsec: float = 0) -> str:
    total = (turn - 1) * turn_seconds(scn) + int(tsec)
    return f"D{1 + total // 86400} {(total % 86400) // 3600:02d}{(total % 3600) // 60:02d}Z"


def window_tsec(scn, w) -> int:
    """Seconds from the start of the window's turn to the pass."""
    T = turn_seconds(scn)
    if w.get("utc") and scn["meta"].get("exercise_start"):
        t0 = datetime.fromisoformat(scn["meta"]["exercise_start"]) + timedelta(seconds=T * (w["turn"] - 1))
        return int((datetime.fromisoformat(w["utc"]) - t0).total_seconds())
    m = re.match(r"D(\d+)\s+(\d{2})(\d{2})Z", w.get("time", ""))
    if not m:
        return T // 2
    total = (int(m.group(1)) - 1) * 86400 + int(m.group(2)) * 3600 + int(m.group(3)) * 60
    return max(0, min(T, total - (w["turn"] - 1) * T))


# ------------------------------------------------------------------ satellites
_TRACK_CACHE: dict = {}      # tracks are a pure function of (TLE snapshot + start, turn): compute once


def _tles(scn) -> dict:
    out = {}
    for aid, p in scn["meta"].get("orbit_provenance", {}).items():
        if p.get("status") in ("fresh", "aging") and p.get("line1"):
            out[aid] = {"name": p["proxy"], "line1": p["line1"], "line2": p["line2"]}
    return out


def sat_tracks(scn, turn: int, step_s: int = 60) -> dict:
    """{asset: {"track": [[tsec, lat, lon], ...], "synthetic": bool}} for one turn.

    With orbital windows the track is the real sub-satellite path (Skyfield).  With the precomputed
    windows there is no orbit, so a short schematic pass is drawn through each window instead.
    """
    ck = (scn["meta"].get("orbit_fingerprint") or scn["meta"]["id"] + scn["meta"]["version"], turn, step_s)
    if ck in _TRACK_CACHE:
        return _TRACK_CACHE[ck]
    T, tles, out = turn_seconds(scn), _tles(scn), {}
    _TRACK_CACHE[ck] = out
    for s in scn["satellites"]:
        aid = s["id"]
        if aid in tles and scn["meta"].get("exercise_start"):
            from .orbits import ground_track
            t0 = datetime.fromisoformat(scn["meta"]["exercise_start"]) + timedelta(seconds=T * (turn - 1))
            tr = ground_track(tles[aid], t0, t0 + timedelta(seconds=T), step_s)
            out[aid] = {"synthetic": False, "alt_km": round(sum(p[3] for p in tr) / len(tr)),
                        "track": [[i * step_s, round(p[1], 2), round(p[2], 2)] for i, p in enumerate(tr)]}
            continue
        pts = []
        for w in sorted((w for w in scn["windows"] if w["asset"] == aid and w["turn"] == turn),
                        key=lambda w: window_tsec(scn, w)):
            lat, lon = sector_geo(scn)[w["sector"]]
            tw = window_tsec(scn, w)
            for k in range(-9, 10):                       # +/- 9 minutes, north to south, slight westward drift
                pts.append([tw + k * 60, round(lat - k * 3.6, 2), round(lon + k * 0.9, 2)])
            pts.append(None)                              # gap: the schematic pass ends here
        out[aid] = {"synthetic": True, "alt_km": 600, "track": pts[:-1] if pts else []}
    return out


def _sats(engine, turn: int, standdown: dict | None = None) -> list[dict]:
    scn = engine.scn
    tr = sat_tracks(scn, turn)
    prov = scn["meta"].get("orbit_provenance", {})
    out = []
    for s in scn["satellites"]:
        if standdown is None:
            u = engine.unavailable(s["id"], turn)
            state, ready = (u["why"], u["ready"]) if u else ("ready", None)
        else:
            sd = standdown.get(s["id"])
            state, ready = (sd["why"] or "turnaround", sd["until"] + 1) if sd and sd["why"] == "checkout" else ("ready", None)
        x = tr[s["id"]]
        out.append({"id": s["id"], "type": s["type"], "sensor": s["sensor"], "national": bool(s.get("national")),
                    "commercial": not s.get("national"), "color": SAT_COLORS.get(s["id"], "#cfd8dc"),
                    "track": x["track"], "synthetic": x["synthetic"], "alt_km": x["alt_km"],
                    "access_km": access_km(x["alt_km"], s["sensor"]), "swath_km": SWATH_KM.get(s["sensor"], 80),
                    "state": state, "state_text": STATE_TEXT.get(state, state), "ready_turn": ready,
                    "orbit_of": (prov.get(s["id"]) or {}).get("proxy") if not x["synthetic"] else None,
                    "orbit_real": s["id"] in REAL_SATS})
    return out


# assets that ARE the spacecraft whose orbit they fly (v9); older saves used stand-ins on borrowed orbits
REAL_SATS = {"LEGION-4", "LEGION-6", "CAPELLA-14", "CAPELLA-13", "PNEO-4", "SKYSAT-C3", "ICEYE-X49", "UMBRA-07"}


# ------------------------------------------------------------------ static picture
def _features(engine, sid: str, turn: int, through: int | None = None) -> list[dict]:
    """What is suspected in a sector, and what an identifying collection has shown (only once it is delivered)."""
    out = []
    lim = turn if through is None else through
    for p in engine.all_pirs():
        base = engine.pirs[p["id"]]
        f = base.get("feature")
        if base["sector"] != sid or not f or base.get("issued", 1) > turn:
            continue
        ev = [e for e in engine.s["evidence"] if e["pir"] == p["id"] and e.get("identifies")
              and e["delivered_turn"] <= lim and e["collected_turn"] <= turn]
        state, label = "suspected", f["label"]
        if ev:
            e = max(ev, key=lambda x: (x["collected_turn"], x["id"]))
            state = {"CONFIRMS": "confirmed", "NEGATIVE": "benign", "OTHER_THREAT": "other"}.get(e.get("reading"), "suspected")
            if state == "confirmed":
                label = f["label"].replace("Suspected ", "Confirmed: ")
            elif state != "suspected":
                label = e.get("label") or label
        out.append({"icon": f["icon"], "label": label, "pir": p["id"], "state": state})
    if not out:                                  # scenarios saved before features moved onto the requirements
        known = {p["id"] for p in engine.all_pirs()}
        out = [dict(f, state="suspected") for f in engine.scn["sectors"][sid].get("features", []) if f.get("pir") in known]
    return out


def _sectors(engine, turn: int, denied: list[str] | None = None, through: int | None = None) -> list[dict]:
    scn, out = engine.scn, []
    den = set(denied if denied is not None else
              [s for s, u in engine.s["airborne_denied"].items() if u >= turn])
    for sid, sec in scn["sectors"].items():
        lat, lon = sector_geo(scn)[sid]
        pirs = [{"id": p["id"], "deadline": p["deadline"], "due": p["deadline"] == turn,
                 "open": p["deadline"] >= turn and not engine.closed(p["id"])}
                for p in engine.all_pirs() if p["sector"] == sid and engine.pirs[p["id"]].get("issued", 1) <= turn]
        pin = next((d.get("kind", "sam") for d in sec.get("defences", [])
                    if haversine_km((lat, lon), (d["lat"], d["lon"])) < 30), "sam")
        out.append({"id": sid, "name": sec["name"], "lat": lat, "lon": lon, "a2ad": bool(sec["red_a2ad"]),
                    "pin_icon": {"ship_sam": "frigate", "fighters": "j20"}.get(pin, "sam"),
                    "ring_km": sec.get("ring_km", 0) if sec["red_a2ad"] else 0, "threat": sec.get("threat", ""),
                    "denied": sid in den, "pirs": pirs, "features": _features(engine, sid, turn, through)})
    return out


def _bases(engine, turn: int, hist: dict | None = None) -> list[dict]:
    """Bases with the aircraft parked there. `hist` (a turn's record) gives where things stood in a past turn."""
    scn, out = engine.scn, []
    where = (hist or {}).get("bases") or {a["id"]: engine.base_of(a["id"]) for a in scn["airborne_assets"]}
    sd = (hist or {}).get("standdown")
    moved = {r["asset"]: r for r in (hist or {}).get("relocations", [])}
    for bid, b in scn.get("bases", {}).items():
        ac = []
        for a in scn["airborne_assets"]:
            lost = engine.s["airframe_lost"].get(a["id"])
            home = moved[a["id"]]["from"] if a["id"] in moved else where.get(a["id"], a.get("base"))
            if home != bid:
                continue
            if lost and lost < turn:
                st, ready = "lost", None
            elif sd is not None:
                x = sd.get(a["id"])
                # in a replay, show the state the aircraft was in when the turn OPENED
                opened = x and x["until"] >= turn and x["why"] in ("repair",) and not any(
                    c["asset"] == a["id"] for c in (hist or {}).get("collections", []))
                st, ready = ("repair", x["until"] + 1) if opened else ("ready", None)
            else:
                u = engine.unavailable(a["id"], turn)
                st, ready = (u["why"], u["ready"]) if u else ("ready", None)
            ac.append({"id": a["id"], "type": a["type"], "icon": a.get("icon", "male"), "status": st,
                       "status_text": STATE_TEXT.get(st, st), "ready_turn": ready})
        out.append({"id": bid, "name": b["name"], "lat": b["lat"], "lon": b["lon"], "offmap": bool(b.get("offmap")),
                    "desc": b.get("desc", ""), "reach": b.get("reach", []), "aircraft": ac})
    return out


# ------------------------------------------------------------------ communications picture
def _comms_net(engine, turn: int, events: list[dict] | None = None, T: int = 21600) -> dict:
    """Where the three channels run, which are down, and where each disruption is happening."""
    scn = engine.scn
    geo = scn.get("comms_geo")
    if not geo:
        return {"nodes": [], "links": [], "fx": []}
    if events is None:
        events = [x for x in engine.s["comms_events"] if x["from_turn"] <= turn <= x["until"]]
    down = {x["channel"]: x for x in events}
    nodes = [{"id": "cell", "kind": "cell", **geo["cell"]}, {"id": "hq", "kind": "hq", **geo["hq"]}]
    if geo.get("ground_station"):
        nodes.append({"id": "gs", "kind": "ground_station", **geo["ground_station"]})
    links, fx = [], []
    for ch, v in scn["comms_channels"].items():
        g = geo["links"].get(ch)
        if not g:
            continue
        x = down.get(ch)
        began = bool(x) and x["from_turn"] == turn and x.get("source") == "red"
        far = geo["hq"].get("inset") and len(g["path"]) >= 2
        links.append({"channel": ch, "name": v.get("name", ch), "kind": g["kind"], "path": g["path"],
                      "relay": g.get("relay"), "delay": v["delay"], "up": x is None,
                      "to_inset": geo["hq"].get("inset") if far else None,
                      "far_km": int(round(haversine_km(g["path"][-2], g["path"][-1]), -2)) if far else None,
                      "down_from": (int(T * 0.6) if began else 0) if x else None})
        if x:
            w = geo.get("where", {}).get(x["cause"], {})
            fx.append({"channel": ch, "cause": x["cause"], "fx": w.get("fx", "jam"),
                       "lat": w.get("lat", geo["cell"]["lat"]), "lon": w.get("lon", geo["cell"]["lon"]),
                       "label": w.get("label", x["title"].lower()), "title": x["title"],
                       "t0": int(T * 0.6) if began else 0, "restore": x.get("restore", "")})
    return {"nodes": nodes, "links": links, "fx": fx}


def _reports(engine, turn: int, T: int) -> list[dict]:
    """Reports the trainee sent in a turn, for the map: which channel, and whether they got through."""
    out = []
    for r in engine.s["reports"]:
        if r["turn"] != turn or r["decision"] not in ("DISSEMINATE", "QUALIFY") or not r["delivery"].get("channel"):
            continue
        d = r["delivery"]
        out.append({"pir": r["pir"], "channel": d["channel"], "t": T - 420 + 60 * len(out),
                    "ok": d["status"] == "delivered", "late": d["status"] == "delivered" and not d.get("on_time"),
                    "arrives": d.get("delivered_turn"),
                    "text": f"Report on {r['pir']} sent on {d['channel']}: " + (
                        "NOT delivered, the channel is down" if d["status"] != "delivered" else
                        f"arrives turn {d['delivered_turn']}" + ("" if d.get("on_time") else ", after the deadline"))})
    return out


def _common(engine) -> dict:
    scn = engine.scn
    computed = engine.computed("risk")
    ext = scn.get("extent") or {"lon": [104.5, 127.5], "lat": [4.5, 25.5]}
    return {"view": "tacmap", "label": LABEL, "title": scn["meta"]["title"], "extent": ext, "frame": map_frame(scn),
            "turn_seconds": turn_seconds(scn), "max_turn": scn["meta"]["max_turn"],
            "orbits": scn["meta"].get("orbit_mode", "off"),
            "insets": (scn.get("comms_geo") or {}).get("insets", []),
            # v12: mainland air defences and anti-satellite sites
            "threats": [{k: x[k] for k in ("id", "kind", "name", "short", "lat", "lon", "text")} | {"site": x.get("site", "")}
                        | {"range_km": x.get("ring_km", x["range_km"]) if computed else x["range_km"],
                           "effect": _threat_effect(x, computed)} for x in scn.get("mainland_threats", [])],
            "defences": [{"id": d["id"], "kind": d.get("kind", "sam"), "name": d["name"], "lat": d["lat"], "lon": d["lon"],
                          "range_km": d["range_km"], "sector": sid, "short": d.get("short", ""),
                          "text": d.get("text", ""),
                          "at_pin": haversine_km(sector_geo(scn)[sid], (d["lat"], d["lon"])) < 30,
                          "effect": f"engagement range {d['range_km']} km; single-engagement hit probability "
                                    f"{d['pk']:.2f}; readiness {d['readiness']:.2f} (notional)"}
                         for sid, sec in scn["sectors"].items() for d in sec.get("defences", [])] if computed else []}


def _threat_effect(x: dict, computed: bool = False) -> str:
    pc = lambda v: f"{int(round(float(v) * 100))}%"
    if x["kind"] == "sam" and computed:
        return (f"engagement range {x['range_km']} km; single-engagement hit probability {x.get('pk', 0.7):.2f}; "
                f"readiness {x.get('readiness', 0.7):.2f} (notional). Counted against any aircraft whose orbit it reaches")
    if x["kind"] == "sam":
        return f"adds {pc(x.get('risk_add', 0))} engagement risk to aircraft orbiting within {x['range_km']} km"
    if x["kind"] == "asat_laser" and computed:
        return (f"up to {pc(x.get('risk', 0))} chance to dazzle an optical satellite imaging beside the site; the "
                "chance falls off steeply with the angle between the satellite's line of sight and the site, and is "
                "zero while the satellite is below the site's horizon. Worked out for each pass")
    what = "optical" if x["kind"] == "asat_laser" else "radar"
    how = "dazzle" if x["kind"] == "asat_laser" else "jam"
    return f"{pc(x.get('risk', 0))} chance to {how} an {what} satellite imaging within {x['range_km']} km"


MAP_MARGIN = 3.0        # degrees of longitude the theatre map shows beyond the operating area, east and west


def map_frame(scn: dict) -> dict:
    """The box of ground the theatre map shows, and the box the weather is drawn in: the scenario's operating area
    with a margin round it. The margin north and south is the one that keeps the box the same shape as the area
    (so the map keeps its proportions), rounded to the weather grid. A scenario can set its own with "map_frame"."""
    if scn.get("map_frame"):
        return scn["map_frame"]
    ext = scn.get("extent") or {"lon": [104.5, 127.5], "lat": [4.5, 25.5]}
    from .weather import GRID_STEP as step
    (w, e), (s, n) = ext["lon"], ext["lat"]
    mlat = round(MAP_MARGIN * (n - s) / (e - w) / step) * step
    return {"lon": [w - MAP_MARGIN, e + MAP_MARGIN], "lat": [max(-85.0, s - mlat), min(85.0, n + mlat)]}


def _weather(engine, turn: int) -> dict | None:
    """The cloud field for one turn, as hourly frames the map animates (None without the weather field)."""
    wx = engine.weather()
    if wx is None:
        return None
    from . import weather as wxm
    h = engine.turn_hours()
    key = (engine.seed, turn, engine.scn["meta"].get("exercise_start"))
    if key not in _WX_CACHE:
        if len(_WX_CACHE) > 64:
            _WX_CACHE.clear()
        # drawn over the map's box (the operating area and a margin round it), so on the theatre map the picture
        # runs to the edges. The engine reads the field point by point and is not affected.
        f = wxm.frames(wx, engine.seed, map_frame(engine.scn), (turn - 1) * h, turn * h)
        feats = []
        for x in wxm.describe(wx, (turn - 0.5) * h):
            if x["kind"] != "typhoon":
                continue
            at = lambda t: next(([y["lat"], y["lon"]] for y in wxm.describe(wx, t) if y["kind"] == "typhoon"), None)
            n = int(round(h / f["dt"]))
            x["label"] = wxm.cyclone_name(engine.seed)
            x["track"] = [at((turn - 1) * h + i * f["dt"]) for i in range(n + 1)]
            x["forecast"] = [p for p in (at(turn * h + k) for k in (6, 12, 18, 24)) if p]
            x["motion"] = f"Centre moving {wxm.heading(wx, 'typhoon')} at {x['speed_kmh']:.0f} km/h"
            x["effect"] = ("Optical imagery is blocked under the cloud shield; aircraft cannot hold station in the "
                           "red and magenta core. Radar satellites are unaffected.")
            x["text"] = "Dashed line: forecast track of the centre at 6, 12, 18 and 24 hours."
            feats.append(x)
        f["features"] = feats
        f["flow"] = {k: wx["flow"][k] for k in ("name", "toward", "speed_kmh", "u", "v")}
        f["pattern"] = {"key": wx.get("pattern"), "name": wx.get("pattern_name"), "text": wx.get("pattern_text")}
        _WX_CACHE[key] = f
    return _WX_CACHE[key]


_WX_CACHE: dict = {}


def _modifiers(engine, turn: int) -> list[dict]:
    """White Cell weather and threat events for one turn, placed on their sector, with what they change."""
    g = sector_geo(engine.scn)
    out = []
    for m in engine.modifiers_for(turn):
        if m["key"] == "UAS_RECON" and m.get("base") in engine.scn.get("bases", {}):
            b = engine.scn["bases"][m["base"]]            # the UAS holds its orbit off the airfield it is watching
            out.append({"id": m["id"], "kind": "counter_recon", "icon": "uas", "sector": b["name"].split(" (")[0],
                        "lat": b["lat"], "lon": b["lon"], "radius_km": 120, "title": m["title"], "text": m["text"],
                        "effect": m.get("effect", ""), "tag": "PLA UAS WATCHING"})
            continue
        if not m.get("sector") or (m.get("effect") and not m.get("system") and m["kind"] not in ("threat", "weather")
                                   and m["key"] not in ("ROE",)):
            continue                          # an event with no place on the map (a satellite, a channel, a deadline)
        lat, lon = g[m["sector"]]
        eff = [m["effect"]] if m.get("effect") else []
        if m.get("cloud_add"):
            eff.append(f"cloud risk for EO collection +{int(round(m['cloud_add'] * 100))} points")
        if m.get("risk_mult", 1.0) != 1.0:
            eff.append(f"engagement risk for aircraft in the sector increased by {int(round((m['risk_mult'] - 1) * 100))}%")
        if m.get("risk_add"):
            eff.append(f"+{int(round(m['risk_add'] * 100))} points engagement risk for aircraft in the sector")
        out.append({"id": m["id"], "kind": m["kind"], "icon": m.get("icon", m["kind"]), "sector": m["sector"],
                    "tag": m.get("tag", ""),
                    "lat": lat, "lon": lon, "radius_km": m.get("radius_km", 180), "title": m["title"],
                    "text": m["text"], "effect": "; ".join(eff)})
    return out


# ------------------------------------------------------------------ planning view
SENSOR_LONG = {"EO": "Electro-optical (optical imagery)", "SAR": "Synthetic aperture radar (radar imagery)",
               "RADAR": "Surface-search radar (radar tracks)"}


def plan_payload(engine, selected=(), focus: str | None = None) -> dict:
    """This turn's collection options as icons the trainee can click, plus tracks to scrub through."""
    scn, t = engine.scn, engine.turn
    sel = set(selected)
    opts = []
    every = engine.turn_options()
    # Item: an asset already in the plan for one requirement is greyed out for every other requirement it cannot
    # also serve this turn. The engine decides: an option is "taken" when adding it to the current plan is refused.
    picked = [{"option_id": k.split("|")[0], "pir": k.split("|")[1]} for k in sel if "|" in k]
    by_key = {o["key"]: o for o in every}
    taken = {}
    idx = engine.option_index()                 # built once: the state does not change while the map is prepared
    for o in every:
        if o["key"] in sel or o["status"] == "infeasible":
            continue
        _, rej = engine.validate_plan(picked + [{"option_id": o["option_id"], "pir": o["pir"]}], idx)
        if rej and rej[-1].get("option_id") == o["option_id"] and rej[-1].get("pir") == o["pir"]:
            holder = next((x for x in picked if by_key.get(f"{x['option_id']}|{x['pir']}", {}).get("asset") == o["asset"]), None)
            taken[o["key"]] = (f"{o['asset']} is already in your plan for {holder['pir']}" if holder else
                               rej[-1]["reason"].split(": ", 1)[-1]) + "; remove it there to use it here"
    for o in every:
        kind = o["kind"]
        a = engine.assets[o["asset"]]
        risky = o["status"] == "feasible_degraded" or o.get("cloud_risk", 0) >= 0.3 or o.get("engagement_risk", 0) > 0
        res = o.get("res") or ""
        opts.append({
            "res": res, "res_text": engine.res_word(res) if res else "",
            "quality_note": engine.quality_note(o["asset"]),
            "need_text": engine.res_word(engine.id_need(engine.pir(o["pir"]))),
            "taken": o["key"] in taken, "taken_reason": taken.get(o["key"], ""),
            "key": o["key"], "n": o["n"], "pir": o["pir"], "asset": o["asset"], "asset_type": o["asset_type"],
            "kind": kind, "icon": a.get("icon", "male") if kind == "air" else "archive" if kind == "archive" else "sat",
            "sensor": o["sensor"], "sector": o["sector"], "label": o["label"], "risk": o["risk"],
            "cloud_risk": o.get("cloud_risk", 0), "engagement_risk": o.get("engagement_risk", 0),
            "bump_risk": o.get("bump_risk", 0),
            "status": "no" if o["status"] == "infeasible" else "risk" if risky else "ok",
            # v11 outline: green meets the requirement with no risk, yellow meets it at risk, red cannot meet it,
            # grey is unavailable (the engine's single rule, Engine.match)
            "match": o["match"]["colour"] if "match" in o else None, "match_why": (o.get("match") or {}).get("why", ""),
            "level": (o.get("match") or {}).get("level"), "can": (o.get("match") or {}).get("can"),
            "sensor_name": SENSOR_LONG.get(o["sensor"], o["sensor"]),
            "reason": o["tradeoff"] if o["status"] == "infeasible" else "", "notes": o["tradeoff"],
            "national": bool(o.get("national")), "commercial": bool(o.get("commercial")),
            "identifies": bool(o.get("can_identify")), "arrives": o["expected_delivery_turn"],
            "due": o["pir_deadline"], "selected": o["key"] in sel,
            "tsec": window_tsec(scn, engine.windows[o["option_id"]]) if kind == "sat" else None,
            "base": o.get("base"), "standoff": bool(o.get("standoff")), "close_look": bool(o.get("close_look")),
            "color": SAT_COLORS.get(o["asset"]) if kind == "sat" else None})
    T = turn_seconds(scn)
    return _common(engine) | {
        "mode": "plan", "id": f"plan-{engine.seed}-{t}", "turn": t, "clock0": clock_label(scn, t), "clock1": clock_label(scn, t, T),
        "turn_offset_s": (t - 1) * T,
        "sectors": _sectors(engine, t), "bases": _bases(engine, t), "satellites": _sats(engine, t),
        "options": opts, "selected": sorted(sel), "ready_assets": engine.tasked_cap(),
        "comms": [{"channel": c["channel"], "up": c["up"],
                   "title": (c["outage"] or {}).get("title", "")} for c in engine.comms_picture()],
        "comms_net": _comms_net(engine, t, T=T),
        "focus_pir": focus if focus in {p["id"] for p in engine.open_pirs()} else None,
        "modifiers": _modifiers(engine, t), "weather": _weather(engine, t),
        "locked": engine.phase != "PLANNING", "notice": ""}


# ------------------------------------------------------------------ replay view
FX_TEXT = {"dazzle": "laser dazzle", "jam": "radar jammed", "uplink_jam": "command uplink jammed",
           "downlink_jam": "downlink jammed", "bumped": "order pre-empted by the vendor", "clouded": "cloud",
           "camouflage": "camouflage and decoys"}


def _sortie(engine, c: dict, i: int, T: int) -> dict:
    """Keyframes for one sortie: base -> station -> (outcome) -> home."""
    scn = engine.scn
    a = engine.assets[c["asset"]]
    bid = c.get("base") or a.get("base")
    base = scn.get("bases", {}).get(bid) or {"name": "home base", "lat": 16.4, "lon": 120.6}
    home, tgt = (base["lat"], base["lon"]), sector_geo(scn)[c["sector"]]
    sec = scn["sectors"][c["sector"]]
    ring = sec.get("ring_km", 0) if sec["red_a2ad"] else 0
    dist = haversine_km(home, tgt)
    standoff = bool(a.get("standoff")) and ring > 0 and not str(c.get("option_id", "")).endswith(":close")
    station = toward(tgt, home, min(ring + 40, dist - 20)) if standoff else tgt
    edge = toward(tgt, home, min(ring + 15, dist - 10)) if ring else station
    kmh = float(a.get("speed_kmh", 400))
    secs = lambda p, q: haversine_km(p, q) / kmh * 3600
    dep = 600 + 420 * i
    out_leg = secs(home, edge if c.get("cause") == "DENIAL" else station)
    ahead = bool(base.get("launch_ahead"))    # a distant main base: its sorties are launched before the period opens
    if ahead:
        dep = 3000 + 420 * i - out_leg        # negative: already on its way when the period opens
    cause, ok = c.get("cause"), c["result"] == "SUCCESS"
    keys = [[dep, home[0], home[1]]]
    ev, orbit, gone, hit = [], None, None, None
    name = f"{c['asset']} {a['type'].split(' (')[0]}"
    place = base["name"].split(" (")[0] + (f" ({base['name'].split(' (')[1]}" if " (" in base["name"] and not base.get("offmap") else "")
    if ahead:
        ev.append({"t": 0, "kind": "launch", "tone": "info",
                   "text": f"{name} is inbound from {place} for sector {c['sector']}, launched "
                           f"{-dep / 3600:.1f} h before the period opened"})
    else:
        ev.append({"t": dep, "kind": "launch", "tone": "info",
                   "text": f"{name} departs {place} for sector {c['sector']}"})
    if cause == "DENIAL":
        t_edge = dep + secs(home, edge)
        keys += [[t_edge, edge[0], edge[1]], [t_edge + secs(edge, home), home[0], home[1]]]
        ev.append({"t": t_edge, "kind": "denied", "tone": "bad", "lat": edge[0], "lon": edge[1],
                   "text": f"{name} aborted at the edge of sector {c['sector']}: airspace denied"})
    else:
        arr = dep + secs(home, station)
        keys.append([arr, station[0], station[1]])
        if cause == "ENGAGED":
            gone = arr + 600
            orbit = {"lat": station[0], "lon": station[1], "r_km": 35, "t0": arr, "t1": gone}
            ev.append({"t": gone, "kind": "shot_down", "tone": "bad", "lat": station[0], "lon": station[1],
                       "from": [tgt[0], tgt[1]], "text": f"{name} shot down over sector {c['sector']}"})
        elif cause == "DAMAGED":
            hit = arr + 600
            orbit = {"lat": station[0], "lon": station[1], "r_km": 35, "t0": arr, "t1": hit}
            keys += [[hit, station[0], station[1]], [hit + secs(station, home) * 1.35, home[0], home[1]]]
            ev.append({"t": hit, "kind": "damaged", "tone": "bad", "lat": station[0], "lon": station[1],
                       "from": [tgt[0], tgt[1]],
                       "text": f"{name} engaged over sector {c['sector']}: mission-killed but able to self-recover; returning to base for repair"})
        else:
            off = max(arr + 1800, min(arr + 3 * 3600, T - 900))
            orbit = {"lat": station[0], "lon": station[1], "r_km": 35, "t0": arr, "t1": off}
            keys += [[off, station[0], station[1]], [off + secs(station, home), home[0], home[1]]]
            if ok:
                ev.append({"t": arr + 900, "kind": "collect", "tone": "good", "lat": tgt[0], "lon": tgt[1],
                           "sensor": c["sensor"], "from": [station[0], station[1]],
                           "text": f"{name} collected on {c['pir']} (sector {c['sector']})"
                                   + (" from stand-off range" if standoff else
                                      ": close camera look" if str(c.get("option_id", "")).endswith(":close") else "")})
            else:
                ev.append({"t": arr + 900, "kind": "clouded" if cause == "WEATHER" else "failed", "tone": "bad",
                           "lat": tgt[0], "lon": tgt[1],
                           "text": f"{name} no collection on {c['pir']}: {CAUSE_TEXT.get(cause, cause)}"})
    return {"asset": c["asset"], "type": a["type"], "icon": a.get("icon", "male"), "task": c["task_id"],
            "pir": c["pir"], "sector": c["sector"], "result": c["result"], "cause": cause, "base": bid,
            "standoff": standoff, "keys": [[int(k[0]), k[1], k[2]] for k in keys], "orbit": orbit,
            "gone_after": gone, "damaged_after": hit, "events": ev, "launched_ahead": ahead}


def _ferry(engine, r: dict, i: int, T: int) -> dict:
    """An aircraft moving to another base (no collection)."""
    scn = engine.scn
    a = engine.assets[r["asset"]]
    b0, b1 = scn["bases"][r["from"]], scn["bases"][r["to"]]
    p0, p1 = (b0["lat"], b0["lon"]), (b1["lat"], b1["lon"])
    dep = 900 + 300 * i
    arr = dep + haversine_km(p0, p1) / float(a.get("speed_kmh", 400)) * 3600
    name = f"{r['asset']} {a['type'].split(' (')[0]}"
    return {"asset": r["asset"], "type": a["type"], "icon": a.get("icon", "male"), "task": None, "pir": None,
            "sector": None, "result": "MOVED", "cause": None, "base": r["from"], "to_base": r["to"], "ferry": True,
            "launched_ahead": False,
            "standoff": False, "keys": [[int(dep), p0[0], p0[1]], [int(arr), p1[0], p1[1]]], "orbit": None,
            "gone_after": None, "damaged_after": None,
            "events": [{"t": dep, "kind": "launch", "tone": "info",
                        "text": f"{name} leaves {b0['name']} to re-base at {b1['name']}"},
                       {"t": int(arr), "kind": "landed", "tone": "good", "lat": p1[0], "lon": p1[1],
                        "text": f"{name} arrives at {b1['name']}; ready turn {r['ready']}"}]}


def _turn_replay(engine, turn: int, reveal_red: bool) -> dict | None:
    scn, T = engine.scn, turn_seconds(engine.scn)
    h = engine.s["history"].get(str(turn))
    if h is None:
        return None
    sorties, passes, log, fx = [], [], [], []
    n_air = 0
    geo = scn.get("comms_geo", {})
    gs = geo.get("ground_station")
    tasked_sats = set()
    for c in h["collections"]:
        kind = c.get("kind") or ("sat" if c["option_id"] in engine.windows else "air")
        ok, cause = c["result"] == "SUCCESS", c.get("cause")
        lat, lon = sector_geo(scn)[c["sector"]]
        if kind == "archive":
            text = (f"Commercial archive image of sector {c['sector']} delivered for {c['pir']} (collected last period)"
                    if ok else f"Commercial archive image of sector {c['sector']} for {c['pir']} is cloud-covered")
            passes.append({"asset": "ARCHIVE", "sensor": c["sensor"], "sector": c["sector"], "pir": c["pir"],
                           "task": c["task_id"], "t": 300, "lat": lat, "lon": lon, "result": c["result"], "cause": cause,
                           "late": False, "color": "#9aa7b4", "kind": "archive", "archive": True,
                           "tone": "warn" if ok else "bad", "text": text})
        elif kind == "sat":
            w = engine.windows[c["option_id"]]
            tw = window_tsec(scn, w)
            tasked_sats.add(c["asset"])
            late = ok and c.get("delivered_turn", turn) > turn
            f = c.get("fx")
            text = (f"{c['asset']} imaged sector {c['sector']} for {c['pir']}"
                    + (f"; imagery arrives turn {c['delivered_turn']}" if late else "")) if ok else \
                f"{c['asset']} pass over sector {c['sector']} for {c['pir']} failed: " \
                f"{FX_TEXT.get(f) if cause == 'SAT_INTERRUPTION' and f else CAUSE_TEXT.get(cause, cause)}"
            passes.append({"asset": c["asset"], "sensor": c["sensor"], "sector": c["sector"], "pir": c["pir"],
                           "task": c["task_id"], "t": tw, "lat": lat, "lon": lon, "result": c["result"],
                           "cause": cause, "late": late, "color": SAT_COLORS.get(c["asset"], "#cfd8dc"),
                           "kind": "collect" if ok else "clouded" if cause == "WEATHER" else
                                   "bumped" if cause == "VENDOR_BUMPED" else "jammed",
                           "fx": f, "commercial": not engine.assets[c["asset"]].get("national"),
                           "arrives": c.get("delivered_turn"),
                           "tone": "good" if ok and not late else "warn" if ok else "bad", "text": text})
            if cause == "ASAT":
                site = next((x for x in scn.get("mainland_threats", []) if x["id"] == c.get("asat")), None)
                if site:
                    fx.append({"kind": f, "t0": max(0, tw - 240), "t1": tw + 240, "lat": site["lat"], "lon": site["lon"],
                               "sat": c["asset"], "label": ("DAZZLED from " if f == "dazzle" else "JAMMED from ")
                               + site["short"]})
            elif f in ("dazzle", "jam", "uplink_jam", "camouflage"):
                fx.append({"kind": f, "t0": max(0, tw - 240), "t1": tw + 240, "lat": lat, "lon": lon, "sat": c["asset"],
                           "label": FX_TEXT[f]})
            if f == "downlink_jam" and gs:
                fx.append({"kind": "downlink_jam", "t0": tw, "t1": min(T, tw + 2400), "lat": gs["lat"], "lon": gs["lon"],
                           "sat": c["asset"], "label": "downlink jammed"})
        else:
            s = _sortie(engine, c, n_air, T)
            n_air += 1
            sorties.append(s)
    for r in h.get("relocations", []):
        sorties.append(_ferry(engine, r, n_air, T))
        n_air += 1
    # satellites interfered with on passes the trainee did not task still show the interference (instructor/outbrief)
    if reveal_red:
        for e in h.get("sat_effects", []):
            if e["asset"] in tasked_sats or not e.get("fx"):
                continue
            ws = [w for w in scn["windows"] if w["asset"] == e["asset"] and w["turn"] == turn]
            if ws:
                w = ws[0]
                lat, lon = sector_geo(scn)[w["sector"]]
                tw = window_tsec(scn, w)
                at = gs if e["fx"] == "downlink_jam" and gs else {"lat": lat, "lon": lon}
                fx.append({"kind": e["fx"], "t0": max(0, tw - 240), "t1": tw + 240, "lat": at["lat"], "lon": at["lon"],
                           "sat": e["asset"], "label": FX_TEXT.get(e["fx"], e["fx"])})
    for p in passes:
        log.append({"t": p["t"], "tone": p["tone"], "text": p["text"]})
    for s in sorties:
        log += [{"t": e["t"], "tone": e["tone"], "text": e["text"]} for e in s["events"]]
    net = _comms_net(engine, turn, h.get("comms", []), T)
    for x in h.get("comms", []):
        log.append({"t": 0 if x["from_turn"] < turn or x["source"] != "red" else int(T * 0.6), "tone": "bad",
                    "text": f"COMMS: {x['channel']} down. {x['title']}."})
    reports = _reports(engine, turn, T)
    for r in reports:
        log.append({"t": r["t"], "tone": "good" if r["ok"] and not r["late"] else "warn" if r["ok"] else "bad",
                    "text": r["text"]})
    if not h["collections"]:
        log.append({"t": 60, "tone": "info", "text": "No collection was tasked this turn."})
    red = []
    if reveal_red:
        for a in h.get("red_actions", []):
            red.append({"type": a["type"], "target": a["target"], "rationale": a.get("rationale", "")})
            log.append({"t": 30, "tone": "red", "text": f"RED: {a['type'].replace('_', ' ').lower()} on {a['target']}"})
    log.sort(key=lambda x: x["t"])
    known = {p["id"] for p in h.get("pirs", [])} if h.get("pirs") else None
    secs = _sectors(engine, turn, h.get("denied", []), through=turn)
    if known is not None:
        for sc in secs:
            sc["pirs"] = [p for p in sc["pirs"] if p["id"] in known]
            sc["features"] = [f for f in sc["features"] if f["pir"] in known]
    # what an identifying collection showed appears on the map at the moment it was collected
    reveals = []
    when = {p["task"]: p["t"] for p in passes} | {s["task"]: next((e["t"] for e in s["events"] if e["kind"] == "collect"), 0)
                                                 for s in sorties if s["task"]}
    for e in engine.s["evidence"]:
        if e.get("identifies") and e["collected_turn"] == turn and e["delivered_turn"] <= turn and e["task"] in when:
            st = {"CONFIRMS": "confirmed", "NEGATIVE": "benign", "OTHER_THREAT": "other"}.get(e.get("reading"), "confirmed")
            reveals.append({"pir": e["pir"], "t": when[e["task"]] + 120, "state": st, "sector": engine.pirs[e["pir"]]["sector"],
                            "label": e.get("label") or (engine.pirs[e["pir"]].get("feature") or {}).get("label", "").replace("Suspected ", "Confirmed: ")})
    for sc in secs:                       # before the reveal the feature still shows as suspected
        for f in sc["features"]:
            r = next((x for x in reveals if x["pir"] == f["pir"]), None)
            if r:
                f["reveal"] = {"t": r["t"], "state": r["state"], "label": r["label"]}
                f["state"], f["label"] = "suspected", (engine.pirs[f["pir"]].get("feature") or {}).get("label", f["label"])
    return {"turn": turn, "clock0": clock_label(scn, turn), "clock1": clock_label(scn, turn, T),
            "turn_offset_s": (turn - 1) * T, "sectors": secs,
            "bases": _bases(engine, turn, h), "satellites": _sats(engine, turn, h.get("standdown", {})),
            "sorties": sorties, "passes": passes, "fx": fx, "comms_net": net, "reports": reports,
            "modifiers": _modifiers(engine, turn), "weather": _weather(engine, turn),
            "comms": [{"channel": x["channel"], "title": x["title"]} for x in h.get("comms", [])],
            "red": red, "log": log,
            "summary": {"tasked": len(h["collections"]),
                        "collected": sum(c["result"] == "SUCCESS" for c in h["collections"]),
                        "lost": [c["asset"] for c in h["collections"] if c.get("lost")],
                        "damaged": [c["asset"] for c in h["collections"] if c.get("damaged")],
                        "moved": [r["asset"] for r in h.get("relocations", [])],
                        "reports_failed": sum(1 for r in reports if not r["ok"])}}


def replay_payload(engine, turns=None, instructor: bool = False) -> dict:
    """Animated replay of one or more adjudicated turns (all of them for the outbrief)."""
    done = sorted(int(k) for k in engine.s["history"])
    turns = [t for t in (turns or done) if t in done]
    reveal = instructor or engine.phase == "COMPLETE"
    return _common(engine) | {"mode": "replay", "id": f"replay-{engine.seed}-{'-'.join(map(str, turns))}-{int(reveal)}"
                                                      f"-{len(engine.s['reports'])}",
                              "cumulative": len(turns) > 1, "red_revealed": reveal,
                              "turns": [x for x in (_turn_replay(engine, t, reveal) for t in turns) if x]}

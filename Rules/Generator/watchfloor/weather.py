"""Synthetic weather: a moving cloud field over the theatre, and what it does to optical collection.

Why a field and not a table of numbers. Cloud is the largest single cause of failed optical collection, and a
collection manager reads it from a moving picture: where the cloud is now, where it is going, and when a gap
opens over the target. The field here is that picture. The map draws it, and the engine reads the same field to
work out each optical option's chance of a cloud-free line of sight, so what the trainee sees is what is rolled.

The field is fictional weather with realistic structure. It is a pure function of (seed, place, time):

* a broken background deck (fractal noise) carried on the seasonal steering flow: toward the south-west in the
  north-east monsoon (October to March), toward the north-east in the south-west monsoon;
* synoptic features that form, move and decay on their own tracks: frontal rain bands, convective clusters,
  and a monsoon trough in the low latitudes;
* in a minority of seeds, one tropical cyclone that crosses the theatre over the whole exercise at a
  realistic translation speed (about 15 to 22 km/h), with an eye, a central dense overcast and spiral rain
  bands. A cyclone is never a one-period event.

Cloud-free line of sight (CFLOS). For opaque cloud fraction N over the target and a sensor at elevation
angle e, the probability that a given line of sight is clear is modelled as

    P_cflos = (1 - N) ** (1 + a * tan(90 deg - e))

the result for a random field of clouds whose depth is `a` times their width: looking straight down only the
cloud tops block the view; looking obliquely their sides do too. `a` = 0.5 (broken cumuliform cloud) is an
assumption, stated here so it can be challenged. Tabulated CFLOS climatologies (Lund and Shanklin, 1973)
show the same behaviour: lower elevation angles see less.
"""
from __future__ import annotations

import hashlib
import math

import numpy as np

CLOUD_ASPECT = 0.5            # cloud depth / width used in the CFLOS model
SEVERE = 0.86                 # field density above which convection is too severe to fly or launch in
GRID_STEP = 0.5               # degrees, for the map frames
FRAME_HOURS = 0.5             # one frame an hour; the map interpolates between frames
KM_PER_DEG = 111.2


def _seed_int(seed, salt: str) -> int:
    return int.from_bytes(hashlib.sha256(f"{seed}|wx|{salt}".encode()).digest()[:4], "big")


def _u(seed, salt: str) -> float:
    """A reproducible uniform number in [0, 1) for this seed and label."""
    return _seed_int(seed, salt) / 2 ** 32


def _hash2(ix, iy, s: int):
    """Integer lattice hash -> [0, 1). Plain integer arithmetic, so it is identical on every platform."""
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263 + s * 2147483647) & 0xFFFFFFFF
    h = (h ^ (h >> 13)) * 1274126177 & 0xFFFFFFFF
    h = h ^ (h >> 16)
    return (h & 0xFFFFFF) / float(0x1000000)


def _vnoise(x, y, s: int):
    """Smooth value noise on a unit lattice."""
    x0, y0 = np.floor(x), np.floor(y)
    fx, fy = x - x0, y - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = _hash2(x0, y0, s), _hash2(x0 + 1, y0, s)
    c, d = _hash2(x0, y0 + 1, s), _hash2(x0 + 1, y0 + 1, s)
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy


def _fbm(x, y, s: int, octaves: int = 4):
    out, amp, tot = 0.0, 1.0, 0.0
    for o in range(octaves):
        out = out + amp * _vnoise(x * (2 ** o), y * (2 ** o), s + 101 * o)
        tot += amp
        amp *= 0.5
    return out / tot


# The five weather patterns an exercise can have, from fair skies to a typhoon. The seed picks one (weights
# below), and it holds for the whole exercise: weather on this scale does not change in a day.
#   base: how much background cloud (subtracted from the noise, so higher is clearer); gain: its contrast
#   speed: range of the steering wind at cloud level, km/h; clusters / fronts: how many travelling features
PATTERNS = {
    "fair":     {"name": "Fair", "weight": 0.22, "base": 0.46, "gain": 2.0, "speed": (22, 32), "clusters": (0, 1), "fronts": 0,
                 "text": "Fair: scattered fair-weather cumulus; extended cloud-free periods"},
    "showers":  {"name": "Scattered showers", "weight": 0.26, "base": 0.40, "gain": 2.3, "speed": (28, 40), "clusters": (3, 5), "fronts": 0,
                 "text": "Scattered showers: broken cloud with isolated convective cells transiting the operating area"},
    "front":    {"name": "Frontal passage", "weight": 0.20, "base": 0.41, "gain": 2.2, "speed": (34, 48), "clusters": (1, 2), "fronts": 1,
                 "text": "Frontal passage: a frontal band of overcast and rain crosses the operating area during the exercise"},
    "monsoon":  {"name": "Monsoon surge", "weight": 0.18, "base": 0.30, "gain": 2.3, "speed": (32, 46), "clusters": (3, 5), "fronts": 1,
                 "text": "Monsoon surge: widespread overcast and rain; brief breaks only"},
    "typhoon":  {"name": "Typhoon", "weight": 0.14, "base": 0.38, "gain": 2.3, "speed": (26, 36), "clusters": (1, 2), "fronts": 0,
                 "text": "Typhoon: a tropical cyclone tracks through the operating area for the duration of the exercise"},
}


def pattern_for(seed) -> str:
    """The weather pattern this seed draws."""
    u, acc = _u(seed, "pattern"), 0.0
    for k, p in PATTERNS.items():
        acc += p["weight"]
        if u < acc:
            return k
    return "showers"


def season(month: int | None, seed, speed: tuple = (28, 40)) -> dict:
    """The steering wind that carries the cloud. North-east monsoon: wind from the NE, cloud travels SW."""
    if month is None:
        month = 1 + _seed_int(seed, "month") % 12
    ne = month in (10, 11, 12, 1, 2, 3)
    spd = speed[0] + (speed[1] - speed[0]) * _u(seed, "flow")           # km/h at cloud level
    ang = math.radians((225.0 if ne else 45.0) + 30.0 * (_u(seed, "flowdir") - 0.5))   # direction of travel
    return {"name": "north-east monsoon" if ne else "south-west monsoon", "month": month,
            "u": spd * math.sin(ang) / KM_PER_DEG, "v": spd * math.cos(ang) / KM_PER_DEG, "speed_kmh": round(spd, 1),
            "toward": "south-west" if ne else "north-east"}


def systems(seed, hours: float, extent: dict, month: int | None = None, force_typhoon: bool | None = None,
            pattern: str | None = None) -> dict:
    """The weather of this exercise: its pattern and the features that travel through, from the seed alone."""
    lon0, lon1 = extent["lon"]
    lat0, lat1 = extent["lat"]
    west = lon0 + 0.42 * (lon1 - lon0)                       # the operating area is the western part of the map
    if pattern is None:
        pattern = "typhoon" if force_typhoon else pattern_for(seed)
        if force_typhoon is False and pattern == "typhoon":
            pattern = "showers"
    P = PATTERNS[pattern]
    flow = season(month, seed, P["speed"])
    out = []
    ty = pattern == "typhoon"
    if ty:
        tracks = [((17.2, 127.5), (19.6, 119.5)),             # Philippine Sea -> Luzon Strait
                  ((15.2, 121.5), (17.6, 112.5)),             # across Luzon into the South China Sea -> Hainan
                  ((12.0, 122.0), (14.8, 113.5))]             # central Philippines -> central South China Sea
        (la0, lo0), (la1, lo1) = tracks[_seed_int(seed, "track") % len(tracks)]
        spd = 15.0 + 7.0 * _u(seed, "tyspd")                 # km/h translation speed
        dist = math.hypot((la1 - la0) * KM_PER_DEG, (lo1 - lo0) * KM_PER_DEG * math.cos(math.radians(la0)))
        frac = min(1.0, spd * hours / dist)                   # how much of the track it covers during the exercise
        out.append({"kind": "typhoon", "name": "Tropical cyclone", "lat0": la0, "lon0": lo0,
                    "dlat": (la1 - la0) * frac / hours, "dlon": (lo1 - lo0) * frac / hours, "speed_kmh": round(spd, 1),
                    "r_km": 330.0 + 120.0 * _u(seed, "tyr"), "spin": 0.10 + 0.05 * _u(seed, "tyspin"),
                    "phase": 6.28 * _u(seed, "typh"), "t0": -99.0, "t1": 999.0, "peak": 1.0})
    cx, cy = lon0 + 0.3 * (lon1 - lon0), 0.5 * (lat0 + lat1)  # the middle of the operating area
    for i in range(P["fronts"]):
        # a front is placed so that it crosses the middle of the operating area part-way through the exercise,
        # travelling with the wind and a little faster: it arrives, passes and leaves clearer air behind
        t_mid = hours * (0.25 + 0.5 * _u(seed, f"f{i}t"))
        out.append({"kind": "front", "name": "Frontal rain band",
                    "lat0": cy + 3.0 * (_u(seed, f"f{i}la") - 0.5) - flow["v"] * 1.15 * t_mid,
                    "lon0": cx + 6.0 * (_u(seed, f"f{i}lo") - 0.5) - flow["u"] * 1.15 * t_mid,
                    "dlat": flow["v"] * 1.15, "dlon": flow["u"] * 1.15,
                    "len_km": 900.0 + 500.0 * _u(seed, f"f{i}len"), "wid_km": 120.0 + 80.0 * _u(seed, f"f{i}w"),
                    "bend": 0.5 * (_u(seed, f"f{i}bend") - 0.5),
                    "rot": math.atan2(flow["v"], flow["u"]) + math.pi / 2 + 0.5 * (_u(seed, f"f{i}rot") - 0.5),
                    "t0": -99.0, "t1": 999.0, "peak": 0.78 + 0.17 * _u(seed, f"f{i}p")})
    n_cl = P["clusters"][0] + _seed_int(seed, "ncl") % (P["clusters"][1] - P["clusters"][0] + 1)
    for i in range(n_cl):
        # a cluster lives 8 to 16 hours and is carried by the wind across the operating area while it lasts
        t0 = -5.0 + (hours + 1.0) * _u(seed, f"c{i}t")
        life = 8.0 + 8.0 * _u(seed, f"c{i}d")
        la_mid = lat0 + (lat1 - lat0) * (0.1 + 0.8 * _u(seed, f"c{i}la"))
        lo_mid = lon0 + (west - lon0) * 1.2 * _u(seed, f"c{i}lo")
        out.append({"kind": "cluster", "name": "Convective cluster",
                    "lat0": la_mid - flow["v"] * 0.9 * (t0 + life / 2), "lon0": lo_mid - flow["u"] * 0.9 * (t0 + life / 2),
                    "dlat": flow["v"] * 0.9, "dlon": flow["u"] * 0.9,
                    "r_km": 90.0 + 120.0 * _u(seed, f"c{i}r"),
                    "t0": t0, "t1": t0 + life, "peak": (0.6 if pattern == "fair" else 0.72) + 0.26 * _u(seed, f"c{i}p")})
    # `key` names this field: the same seed, length, area, month and pattern always give the same sky, so point
    # lookups can be remembered across the many engine copies the outbrief makes for its what-if replays
    key = (str(seed), float(hours), tuple(extent["lon"]), tuple(extent["lat"]), month, pattern)
    return {"flow": flow, "systems": out, "typhoon": bool(ty), "hours": hours, "key": key, "pattern": pattern,
            "pattern_name": P["name"], "pattern_text": P["text"], "base": P["base"], "gain": P["gain"]}


_MEMO: dict = {}


def _memo(wx: dict, what: str, args: tuple, compute):
    k = wx.get("key")
    if k is None:
        return compute()
    full = (k, what) + args
    if full not in _MEMO:
        if len(_MEMO) > 200_000:
            _MEMO.clear()
        _MEMO[full] = compute()
    return _MEMO[full]


def _life(sysm: dict, t: float):
    """0..1: a feature builds over its first third, holds, and decays over its last third."""
    if sysm["kind"] == "typhoon":
        return 1.0
    span = sysm["t1"] - sysm["t0"]
    x = (t - sysm["t0"]) / span
    if x <= 0 or x >= 1:
        return 0.0
    return min(1.0, x / 0.3, (1 - x) / 0.3)


def density(wx: dict, seed, lat, lon, t: float):
    """Cloud and rain density in [0, 1] at (lat, lon) `t` hours after the exercise start. Accepts arrays."""
    lat, lon = np.asarray(lat, dtype=float), np.asarray(lon, dtype=float)
    s = _seed_int(seed, "noise") % 100000
    f = wx["flow"]
    # the whole cloud deck is carried by the wind: every layer moves with the same velocity, so a cloud keeps its
    # shape and blows across the map instead of dissolving in place (the fine layer runs 10% faster, a little shear)
    xa, ya = (lon - f["u"] * t) / 3.2, (lat - f["v"] * t) / 3.2
    xb, yb = (lon - 1.1 * f["u"] * t) / 1.3 + 40.0, (lat - 1.1 * f["v"] * t) / 1.3 + 40.0
    warp = _vnoise(xa * 0.7 + 9.0, ya * 0.7 + 9.0, s + 7) - 0.5
    deck = 0.62 * _fbm(xa + warp, ya - warp, s, 4) + 0.38 * _fbm(xb, yb, s + 31, 3)
    # the monsoon trough: more cloud in the low latitudes, less under the subtropical ridge
    trough = 0.05 * np.exp(-((lat - 8.0) / 6.0) ** 2) - 0.05 * np.exp(-((lat - 22.0) / 5.0) ** 2)
    # a slow, large-scale envelope: whole regions that are mostly clear and regions that are mostly cloudy
    env = _fbm((lon - f["u"] * t) / 9.0 + 5.0, (lat - f["v"] * t) / 9.0 + 5.0, s + 77, 2)
    d = np.clip((deck + trough + 0.55 * (env - 0.5) - wx.get("base", 0.37)) * wx.get("gain", 2.3), 0.0, 1.0) * 0.84
    tex = 0.55 + 0.45 * _fbm((lon - f["u"] * t) / 0.9 + 3.0, (lat - f["v"] * t) / 0.9, s + 55, 3)
    coslat = np.cos(np.radians(lat))
    for m in wx["systems"]:
        k = _life(m, t)
        if k <= 0:
            continue
        clat, clon = m["lat0"] + m["dlat"] * t, m["lon0"] + m["dlon"] * t
        dx, dy = (lon - clon) * KM_PER_DEG * coslat, (lat - clat) * KM_PER_DEG
        if m["kind"] == "typhoon":
            r = np.hypot(dx, dy) + 1e-6
            th = np.arctan2(dy, dx)
            R = m["r_km"]
            cdo = np.exp(-(r / (0.42 * R)) ** 2)                               # central dense overcast
            eye = 1.0 - np.exp(-(r / 26.0) ** 2)                               # the clear eye
            arms = 0.5 + 0.5 * np.cos(2.0 * (th + 2.3 * np.log(r / 45.0 + 1.0) - m["spin"] * t - m["phase"]))
            bands = np.exp(-(r / (1.7 * R)) ** 2) * arms ** 1.3
            v = np.clip(1.05 * cdo * eye + 0.9 * bands * (0.5 + 0.5 * tex), 0.0, 1.0)
        elif m["kind"] == "front":
            c, sn = math.cos(m["rot"]), math.sin(m["rot"])
            along, across = dx * c + dy * sn, -dx * sn + dy * c
            across = across + m.get("bend", 0.0) * along * along / m["len_km"]      # a bowed band, not a ruler line
            wid = m["wid_km"] * (0.7 + 0.6 * _vnoise(along / 180.0 + 3.0, np.zeros_like(along) + m["len_km"], s + 5))
            v = np.exp(-(across / wid) ** 2) * np.exp(-(along / m["len_km"]) ** 4) * (0.4 + 0.6 * tex)
        else:
            r = np.hypot(dx, dy)
            v = np.exp(-(r / m["r_km"]) ** 2) * (0.35 + 0.65 * tex)
        d = np.maximum(d, np.clip(v * k * m["peak"], 0.0, 1.0))
    return d


def cloud_fraction(wx: dict, seed, lat: float, lon: float, t: float, radius_deg: float = 0.25) -> float:
    """Opaque cloud fraction over a target: the field averaged over a small area, mapped so that thin cloud
    counts for little and dense cloud is solid overcast."""
    def compute():
        offs = np.array([(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7)]) * radius_deg
        d = density(wx, seed, lat + offs[:, 1], lon + offs[:, 0], t)
        x = np.clip((d - 0.12) / 0.68, 0.0, 1.0)
        return float(np.mean(x * x * (3 - 2 * x)))
    return _memo(wx, "cf", (round(float(lat), 5), round(float(lon), 5), round(float(t), 5), radius_deg), compute)


def cflos(n: float, elevation_deg: float | None = None) -> float:
    """Probability of a cloud-free line of sight for opaque cloud fraction `n` at this elevation angle
    (None or 90: looking straight down)."""
    n = min(max(n, 0.0), 0.995)
    e = 90.0 if elevation_deg is None else max(10.0, min(90.0, float(elevation_deg)))
    return float((1.0 - n) ** (1.0 + CLOUD_ASPECT * math.tan(math.radians(90.0 - e))))


def severe(wx: dict, seed, lat: float, lon: float, t0: float, t1: float) -> bool:
    """True if severe convection (a cyclone's core or a mature cluster) sits over the point during [t0, t1]."""
    def compute():
        ts = np.linspace(t0, t1, 4)
        return bool(max(float(density(wx, seed, lat, lon, t)) for t in ts) >= SEVERE)
    return _memo(wx, "sev", (round(float(lat), 5), round(float(lon), 5), round(float(t0), 5), round(float(t1), 5)), compute)


_B36 = "0123456789abcdefghijklmnopqrstuvwxyz"


def _pack(d) -> str:
    q = np.clip(np.rint(d * 35.0), 0, 35).astype(np.uint8)
    return "".join(_B36[v] for v in q.ravel().tolist())


def frames(wx: dict, seed, box: dict, t0: float, t1: float, step: float = GRID_STEP) -> dict:
    """The field on a grid over `box` ({"lon": [w, e], "lat": [s, n]}), a frame every half hour from t0 to t1, packed
    for the map: each cell one base-36 character '0'..'z' (density in thirty-fifths), rows from north to south.

    The box is the map's, not the engine's: the field is one function of place and time (`density`), so drawing
    it over a slightly larger box than the scenario's area changes nothing the engine reads."""
    lons = np.arange(box["lon"][0], box["lon"][1] + 1e-9, step)
    lats = np.arange(box["lat"][1], box["lat"][0] - 1e-9, -step)
    glon, glat = np.meshgrid(lons, lats)
    n = int(round((t1 - t0) / FRAME_HOURS))
    out = [_pack(density(wx, seed, glat, glon, t0 + i * FRAME_HOURS)) for i in range(n + 1)]
    return {"lon0": float(lons[0]), "lat0": float(lats[0]), "step": step, "nx": len(lons), "ny": len(lats),
            "t0": t0, "dt": FRAME_HOURS, "frames": out}


def cyclone_name(seed) -> str:
    """A designator in the Joint Typhoon Warning Center style (number of the season's cyclone, W for the western
    North Pacific), so the system has a name the brief and the map can share."""
    return f"Typhoon {8 + _seed_int(seed, 'tyname') % 22:02d}W"


def heading(wx: dict, kind: str) -> str:
    """Compass direction a system of this kind is moving toward."""
    m = next((s for s in wx["systems"] if s["kind"] == kind), None)
    if m is None or (not m["dlat"] and not m["dlon"]):
        return "slowly"
    brg = math.degrees(math.atan2(m["dlon"] * math.cos(math.radians(m["lat0"])), m["dlat"])) % 360
    return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][int((brg + 22.5) // 45) % 8]


KT_PER_KMH = 0.539957


def knots(kmh: float) -> int:
    """Speed in knots, the unit a METOC brief gives winds and system motion in."""
    return int(round(float(kmh) * KT_PER_KMH))


def wind_from(flow: dict) -> int:
    """The bearing the steering wind blows FROM, in degrees true to the nearest ten (winds are named for where
    they come from; the cloud travels the opposite way)."""
    brg = (math.degrees(math.atan2(flow["u"], flow["v"])) + 180.0) % 360.0
    return int(brg / 10.0 + 0.5) * 10 % 360 or 360


def describe(wx: dict, t: float) -> list[dict]:
    """The features alive at time t, with where they are: for the METOC brief."""
    out = []
    for m in wx["systems"]:
        k = _life(m, t)
        if k > 0.15:
            out.append({"kind": m["kind"], "name": m["name"], "lat": round(m["lat0"] + m["dlat"] * t, 2),
                        "lon": round(m["lon0"] + m["dlon"] * t, 2), "strength": round(k * m["peak"], 2),
                        "speed_kmh": m.get("speed_kmh")})
    return out

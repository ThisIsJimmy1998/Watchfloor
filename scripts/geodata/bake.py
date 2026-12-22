"""Bake the extracts of the geodata-cache branch into the static tiles the browser reads.

    python scripts/geodata/bake.py --cache DIR --out watchfloor/web/assets/geo [--only basa,subic]

Offline and deterministic: the same cache gives the same bytes. Formats are in docs/GEODATA.md and codec.py.
"""
import argparse, gzip, io, json, math, pathlib, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import shapely
from shapely.geometry import LineString, Polygon, box, shape

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import codec

HERE = pathlib.Path(__file__).resolve().parent
CONFIG = json.loads((HERE / "areas.json").read_text())
PER = {0: .2, 1: 1, 2: 10}
NAMES = {0: "theatre", 1: "region", 2: "site"}
NODES = {0: 1201, 1: 1201, 2: 361}
QUALITY = {0: 82, 1: 80, 2: 82}
FILES = {"h": "height.webp", "c": "colour.webp", "k": "cover.webp", "b": "buildings.bin", "r": "roads.bin"}
PAD = 60                                        # nodes of the neighbours' data read round a level-2 tile
SEA = (0, 80)
SOURCES = [
    {"id": "osm", "name": "OpenStreetMap", "licence": "ODbL 1.0", "credit": "© OpenStreetMap contributors", "url": "https://www.openstreetmap.org/copyright"},
    {"id": "overture", "name": "Overture Maps, buildings theme", "licence": "ODbL 1.0", "credit": "© OpenStreetMap contributors, Overture Maps Foundation; machine-made footprints from Google Open Buildings, Microsoft and others", "url": "https://docs.overturemaps.org/attribution/"},
    {"id": "dem", "name": "Copernicus DEM GLO-30", "licence": "Copernicus DEM licence (free, attribution)", "credit": "Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved", "url": "https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM"},
    {"id": "etopo", "name": "ETOPO 2022, 15 arc seconds", "licence": "public domain", "credit": "NOAA National Centers for Environmental Information, 2022", "url": "https://doi.org/10.25921/fd45-gt74"},
    {"id": "worldcover", "name": "ESA WorldCover 10 m 2021 v200", "licence": "CC BY 4.0", "credit": "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", "url": "https://esa-worldcover.org"},
    {"id": "s2cloudless", "name": "Sentinel-2 cloudless 2016", "licence": "CC BY 4.0", "credit": "Sentinel-2 cloudless - https://s2maps.eu by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 & 2017)", "url": "https://s2maps.eu"},
    {"id": "sentinel2", "name": "Sentinel-2 Level-2A, median of clear passes 2023 to 2026", "licence": "Copernicus Sentinel data legal notice (free, attribution)", "credit": "Contains modified Copernicus Sentinel data 2023-2026", "url": "https://registry.opendata.aws/sentinel-2-l2a-cogs/"},
]


def exact(a):
    """A picture kept to the last bit: lossless WebP, a third smaller than PNG here."""
    f = io.BytesIO(); Image.fromarray(a).convert("RGB").save(f, "WEBP", lossless=True, quality=70, method=4, exact=True); return f.getvalue()


def picture(a, quality):
    f = io.BytesIO(); Image.fromarray(a).save(f, "WEBP", quality=quality, method=5); return f.getvalue()


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


class Cache:
    def __init__(self, root): self.root = pathlib.Path(root); self.memo = {}; self.shore = {}
    def tiles(self, level):
        ext = "etopo.npz" if level == 0 else "dem.npz"
        return sorted(tuple(int(v) for v in p.name.split(".")[0].split("_")) for p in (self.root / str(level)).glob("*." + ext))
    def grid(self, level, x, y, ext):
        key = (level, x, y, ext)
        if key not in self.memo:
            p = self.root / str(level) / f"{x}_{y}.{ext}"
            if len(self.memo) > 60: self.memo.pop(next(iter(self.memo)))
            self.memo[key] = None if not p.exists() else np.load(p)["a"] if ext.endswith("npz") else np.asarray(Image.open(p))
        return self.memo[key]
    def seabed(self, lon, lat):
        """ETOPO 2022 at places (arrays), between its cells' middles."""
        out = np.full(lon.shape, np.nan)
        tx, ty = np.floor(lon / 5 + 1e-9).astype(int), np.floor(lat / 5 + 1e-9).astype(int)
        for x, y in sorted(set(zip(tx.ravel().tolist(), ty.ravel().tolist()))):
            a = self.grid(0, x, y, "etopo.npz")
            if a is None: continue
            m = (tx == x) & (ty == y)
            out[m] = nd.map_coordinates(a.astype(np.float32), [((y + 1) * 5 - lat[m]) * 240 + .5, (lon[m] - x * 5) * 240 + .5], order=1, mode="nearest")
        return np.where(np.isnan(out), -50, out)


# Recent Sentinel-2 is stored as the square root of reflectance; these curves give it the look of the 2016 mosaic, which
# the coarser levels wear. Fitted once over the land that both show (docs/GEODATA.md). One pair of rows a channel.
LOOK = [([0, 32, 43, 54, 67, 79, 89, 102, 123, 140, 160, 200, 255], [0, 22, 38, 53, 70, 94, 118, 153, 200, 222, 236, 249, 255]),
        ([0, 48, 57, 63, 71, 78, 86, 98, 119, 135, 160, 200, 255], [0, 45, 64, 75, 89, 104, 122, 154, 201, 224, 239, 250, 255]),
        ([0, 34, 42, 49, 58, 68, 78, 90, 110, 126, 160, 200, 255], [0, 40, 52, 62, 73, 87, 103, 128, 172, 202, 236, 250, 255])]


def recent(cache, t):
    """A tile's recent colour in the look of the mosaic, with its near-infrared reflectance, or None."""
    a = cache.grid(2, *t, "rec.jpg"); b = cache.grid(2, *t, "nir.jpg")
    if a is None or b is None: return None
    rgb, nir = (a / 255.) ** 2, (b / 255.) ** 2
    # Water returns no near-infrared, so what the sea shows there is the sun's glitter and haze, equal in every band: take it off.
    # (Only on open water: ponds, rivers and dark roofs keep their colour.)
    open_water = smooth(.5, .9, nd.uniform_filter((nir < .12).astype(np.float32), 61, mode="nearest"))
    haze = nd.uniform_filter(np.maximum(nir - .004, 0), 3) * (1 - smooth(.07, .12, nir)) * open_water; rgb = np.maximum(rgb - .9 * haze[..., None], rgb * .25)
    look = np.stack([np.interp(255 * np.sqrt(rgb[..., c]), *LOOK[c]) for c in range(3)], -1)
    return np.rint(look).astype(np.uint8), rgb, nir


def without_cloud(r, blank):
    """A reef tile's colour with the scraps of cloud over open sea and the gaps
    between passes painted as the sea beside them. `blank`: nothing is mapped near."""
    colour = r[0]; i = (np.arange(1000) * .36 + .5).astype(int); sea = blank[np.ix_(i, i)]
    cloud = nd.binary_dilation(sea & (r[2] > .05) | (r[1].max(-1) < .001), iterations=12) & sea; clear = sea & ~cloud
    if not cloud.any() or clear.mean() < .02: return colour
    out = colour.copy(); out[cloud] = np.median(colour[clear], 0); return out


# Mountains under the same cloud in every pass, the 2016 mosaic's too: Mount Iraya on Batan.
CAPPED = {(2, 1220, 204), (1, 122, 20)}


def without_cap(colour, cover, level):
    """The cloud on a wooded summit painted over with the shade of the clear slopes about it. A reconstruction:
    the woods are there (the land-cover map saw them), their exact shades are not known."""
    n = colour.shape[0]; i = (np.arange(n) + .5) * cover.shape[0] / n; land = np.isin(cover[np.ix_(i.astype(int), i.astype(int))], (10, 20, 30, 60))
    level2 = level == 2; low = colour.min(-1); label, count = nd.label(land & (low > (120 if level2 else 62))); sizes = np.bincount(label.ravel()); sizes[0] = 0
    if not count: return colour
    main = nd.binary_dilation(label == sizes.argmax(), iterations=70 if level2 else 6)
    cloud = nd.binary_dilation(main & land & (low > (84 if level2 else 52)) & (colour.max(-1) - low < 60), iterations=9 if level2 else 2) & land; clear = land & ~cloud
    # broadly the shade of the clear ground about it, in detail a mottling like a wood's
    reach = 28 if level2 else 3; weight = nd.gaussian_filter(clear.astype(np.float32), reach) + 1e-4
    broad = np.stack([(nd.gaussian_filter(colour[..., c] * clear.astype(np.float32), reach) + 1e-4 * np.median(colour[clear][:, c])) / weight for c in range(3)], -1)
    noise = np.random.default_rng(20204).standard_normal(low.shape); grain = sum(nd.gaussian_filter(noise, q) * q * w for q, w in (((1.2, .5), (3.5, .8), (9, .9)) if level2 else ((.8, .5),)))
    out = colour.copy(); out[cloud] = np.clip(np.rint(broad * (1 + .16 * grain[..., None])), 0, 255).astype(np.uint8)[cloud]
    return out


def shore_nodes(cache, t):
    """Whether each node of a tile looks dry, and its reflectance."""
    if t not in cache.shore:
        r = recent(cache, t); cache.shore[t] = None
        if r:
            i = np.minimum((np.arange(NODES[2]) * (1000 / (NODES[2] - 1))).astype(int), 999); cut = np.ix_(i, i)
            rgb = nd.uniform_filter(r[1].astype(np.float32), (3, 3, 1))[cut]
            cache.shore[t] = (nd.uniform_filter(r[2].astype(np.float32), 3)[cut] > .11), rgb.astype(np.float32)
    return cache.shore[t]


def made_ground(cache, x, y, pad):
    """Nodes that recent near-infrared shows dry. It finds the land made since GLO-30 was measured (2011 to 2015); works
    narrower than about 90 m, ships and surf are left out, and the piers among them are in the area files."""
    n = NODES[2]; m = n - 1; size = n + 2 * pad; dry = np.zeros((size, size), bool); rgb = np.full((size, size, 3), np.nan, np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            r = shore_nodes(cache, (x + dx, y + dy))
            if r is None: continue
            oy, ox = pad - dy * m, pad + dx * m
            r0, r1, c0, c1 = max(0, oy), min(size, oy + n), max(0, ox), min(size, ox + n)
            dry[r0:r1, c0:c1] = r[0][r0 - oy:r1 - oy, c0 - ox:c1 - ox]
            rgb[r0:r1, c0:c1] = r[1][r0 - oy:r1 - oy, c0 - ox:c1 - ox]
    return nd.binary_opening(dry, np.ones((3, 3))), rgb


def reef_depth(rgb, bed):
    """Depth over a reef from how much green and red the bottom still returns through the water: good to a few metres at
    best, too deep over dark coral. Where nothing returns, ETOPO's floor, taken no shallower than 25 m."""
    g, r = rgb[..., 1], rgb[..., 0]; g0, r0 = np.nanpercentile(g, 8), np.nanpercentile(r, 8)
    d = -np.log(np.clip((g - g0) / (.24 - g0), .02, 1)) / .15; d = np.where(r - r0 > .02, np.minimum(d, 4), d)
    return np.where(np.isnan(d) | (d > 22), np.minimum(bed, -25), -np.maximum(d, .5))


def window(cache, level, x, y, pad):
    """Surface heights, sea mask and built and tree masks at a tile's nodes, with `pad` nodes of its neighbours."""
    n = NODES[level]; m = n - 1; size = n + 2 * pad
    h = np.zeros((size, size), np.float32); known = np.zeros((size, size), bool); c = np.zeros((size, size), np.uint8)
    for dy in ((-1, 0, 1) if pad else (0,)):
        for dx in ((-1, 0, 1) if pad else (0,)):
            a = cache.grid(level, x + dx, y + dy, "dem.npz")
            if a is None: continue
            k = cache.grid(level, x + dx, y + dy, "wc.png")
            i = np.minimum((np.arange(n) * (k.shape[0] / m) if k is not None else np.zeros(n)).astype(int), (k.shape[0] if k is not None else 1) - 1)
            oy, ox = pad - dy * m, pad + dx * m
            r0, r1, c0, c1 = max(0, oy), min(size, oy + n), max(0, ox), min(size, ox + n)
            h[r0:r1, c0:c1] = a[r0 - oy:r1 - oy, c0 - ox:c1 - ox] / 10; known[r0:r1, c0:c1] = True
            if k is not None: c[r0:r1, c0:c1] = k[np.ix_(i, i)][r0 - oy:r1 - oy, c0 - ox:c1 - ox]
    return h, known, c


def undersea(cache, level, x, y, pad, h, sea, reef=None):
    """Sea floor under the sea nodes: ETOPO 2022, brought up to the shore over the first 1.5 km so that its coarse
    coast cannot flood or dry the fine one."""
    n = NODES[level]; per = PER[level]; step = 1 / per / (n - 1)
    lat = (y + 1) / per + (pad - np.arange(h.shape[0])) * step; lon = x / per + (np.arange(h.shape[1]) - pad) * step
    lon, lat = np.meshgrid(lon, lat)
    metres = step * 111195
    off = nd.distance_transform_edt(sea) * metres if (~sea).any() else np.full(h.shape, 1e9)
    bed = np.minimum(cache.seabed(lon, lat), -1.5)
    if reef is not None: return np.where(sea, nd.gaussian_filter(reef_depth(reef, bed), .7).clip(None, -.4), h)
    depth = -.4 - np.minimum(off, 400) * .008 + (bed + 3.6) * smooth(150, 1500, off)
    return np.where(sea, np.minimum(depth, -.4), h)


def ground(h, cover, field):
    """The land under what stands on it. GLO-30 measured roofs and canopy; on built-up ground and airfields the lowest
    of the surroundings, smoothed, is nearer to the ground a building stands on. Slopes are left as measured."""
    low = nd.grey_opening(h, size=(7, 7)); low = nd.gaussian_filter(low, 1.6)
    relief = nd.maximum_filter(low, 9) - nd.minimum_filter(low, 9)
    want = nd.gaussian_filter(((cover == 50) | field).astype(np.float32), 1.2)
    flat = nd.gaussian_filter(np.isin(cover, (40, 30, 60)).astype(np.float32), 1.2) * .6
    w = np.clip(want * 1.6, 0, 1); w = np.maximum(w, flat) * (1 - smooth(14, 40, relief))
    return h + (low - h) * w


def level_runways(h, x, y, pad, runways):
    """Runways are straight in plan and nearly so in profile: along each the ground becomes a smooth curve fitted to the
    measured heights, and the strip beside it is graded to meet the land in 150 m."""
    per, n = PER[2], NODES[2]; step = 1 / per / (n - 1); lat0 = (y + .5) / per; kx = 111195 * math.cos(math.radians(lat0)); ky = 111195
    gy, gx = np.mgrid[0:h.shape[0], 0:h.shape[1]]
    ex, ny = (x / per + (gx - pad) * step) * kx, ((y + 1) / per + (pad - gy) * step) * ky
    for r in runways:
        e, no = ex - r["a"][0] * kx, ny - r["a"][1] * ky
        dx, dy = (r["b"][0] - r["a"][0]) * kx, (r["b"][1] - r["a"][1]) * ky; length = math.hypot(dx, dy)
        u, v = (e * dx + no * dy) / length, np.abs(e * dy - no * dx) / length
        out = np.hypot(np.maximum(0, np.maximum(-u, u - length)), np.maximum(0, v - r["w"] / 2 - 15))
        if out.min() > 150: continue
        s = np.clip(u / length, 0, 1) * 2 - 1
        h = h + (np.polynomial.polynomial.polyval(s, r["fit"]) - h) * (1 - smooth(0, 150, out))
    return h


def step_of(level, h):
    """Grain kept in the heights, in metres: finer where the land is low and flat, coarser on mountains and the deep."""
    if level == 0: return np.select([h < -200, h < -30, h < 30, h < 200, h < 1000], [50, 5, 1, 2, 5], 10.)
    if level == 1: return np.select([h < -200, h < -30, h < 30, h < 150, h < 800], [50, 5, .5, 1, 4], 8.)
    return np.select([h < -200, h < -30, h < 100, h < 400], [16, 2, .25, .5], 1.)


def quantise(level, h):
    if level < 2:                                          # (no camera sees the floor below 150 m: keep only its broad shape)
        h = h + (nd.gaussian_filter(h, 5) - h) * smooth(-60, -150, h)
    s = step_of(level, h); return np.rint(h / s) * s


# ------------------------------------------------------------------------------------------------ map features
def rows(path):
    """The records of an extract, one at a time: a city's do not fit in memory together."""
    if path.exists():
        with gzip.open(path, "rt") as f: yield from (json.loads(line) for line in f if line.strip())


def mapped(cache, area):
    """An area's OpenStreetMap features: osmium's extract, or Overture's copy where a server gave none."""
    name = f"{area['id']}.geojsonl.gz"; path = cache.root / "osm" / name
    return rows(path if path.exists() else cache.root / "ovb" / name)


def number(v, default=0):
    m = re.match(r"\s*([0-9.]+)", str(v or ""))
    if not m: return default
    f = float(m.group(1)); return f * .3048 if re.search(r"ft|'", str(v)) else f


WIDE = {"motorway": 3.6, "trunk": 3.5, "primary": 3.4, "secondary": 3.2, "tertiary": 3, "residential": 2.75, "service": 2, "track": 3, "path": 1.8}
LANES = {"motorway": 2, "trunk": 2, "primary": 2, "secondary": 2, "tertiary": 2, "residential": 2, "service": 2, "track": 1, "path": 1}
ROADS = {"motorway_link": "motorway", "trunk_link": "trunk", "primary_link": "primary", "secondary_link": "secondary", "tertiary_link": "tertiary", "unclassified": "residential",
         "living_street": "residential", "road": "residential", "footway": "path", "cycleway": "path", "steps": "path", "pedestrian": "path", "bridleway": "path", "raceway": "service"}


def road_of(t):
    if t.get("railway") in ("rail", "light_rail", "subway", "narrow_gauge", "monorail") and t.get("tunnel") != "yes": return "railway", 3.2
    k = ROADS.get(t.get("highway"), t.get("highway"))
    if k not in WIDE or t.get("tunnel") == "yes" or t.get("area") == "yes": return None
    return k, number(t.get("width")) or WIDE[k] * (number(t.get("lanes")) or LANES[k]) + (2.4 if k in ("motorway", "trunk") else 0)


SURFACES = ("runway", "apron", "helipad", "aerodrome", "pier", "quay", "dock", "tank", "tower", "bunker", "radar", "launchpad", "reef", "beach", "water", "military", "landuse", "coast")


def kind_of(t):
    """What a mapped feature is in the area file, or None."""
    a, m, n = t.get("aeroway"), t.get("man_made"), t.get("natural")
    if a in ("runway", "taxiway", "apron", "helipad", "aerodrome"): return a
    if a == "taxilane": return "taxiway"
    if t.get("tower:type") == "radar" or m == "radar" or t.get("military") in ("radar", "radar_station"): return "radar"
    if a in ("launchpad", "launch_complex") or t.get("military") in ("launchpad", "launch_pad", "missile_launch_facility"): return "launchpad"
    if m in ("crane", "gantry_crane"): return "crane"
    if m in ("pier", "breakwater", "groyne", "quay"): return "breakwater" if m == "groyne" else m
    if m in ("storage_tank", "gasometer", "silo"): return "tank"
    if m in ("tower", "communications_tower", "water_tower", "lighthouse"): return "tower"
    if m in ("mast", "antenna"): return "mast"
    if n == "reef" or t.get("seamark:type") == "reef": return "reef"
    if n in ("beach", "sand", "shoal"): return "beach"
    if n == "coastline" or t.get("ov:type") == "land" and t.get("ov:subtype") == "land": return "coast"
    if n == "water" or t.get("landuse") in ("reservoir", "basin", "salt_pond", "aquaculture"): return "water"
    if t.get("waterway") in ("river", "canal", "stream"): return "river"
    if t.get("waterway") == "dock" or t.get("harbour") == "yes": return "dock"
    if t.get("military") == "bunker" or t.get("building") == "bunker": return "bunker"
    if t.get("military") or t.get("landuse") == "military": return "military"
    if t.get("landuse") in ("industrial", "port", "harbour", "farmland", "quarry", "orchard") or t.get("leisure") in ("golf_course", "marina"): return "landuse"
    return None


def parts(g):
    return [p for q in getattr(g, "geoms", [g]) for p in (parts(q) if hasattr(q, "geoms") else [q]) if not p.is_empty]


def features_of(area, osm):
    w, s, e, n = area["bbox"]; frame = box(w - .02, s - .02, e + .02, n + .02); out = []
    for f in osm:
        t = f["properties"]; k = kind_of(t)
        if not k or t.get("building") and k not in ("tank", "tower", "bunker", "radar", "launchpad"): continue
        g = shape(f["geometry"])
        # osmium gives a closed way twice, as its line and as the area inside it: keep the one the tags mean.
        area_like = k in SURFACES or k == "river" or t.get("area") == "yes"
        if g.geom_type == "LineString" and g.is_ring and area_like or g.geom_type.endswith("Polygon") and not area_like and k in ("taxiway", "breakwater"): continue
        if k in ("river", "coast", "water", "landuse", "military", "reef"): g = shapely.make_valid(g).intersection(frame)
        if k in ("water", "landuse"): g = g if g.area * 1.2e10 > (900 if k == "water" else 2e4) else Polygon()
        tolerance = 2e-6 if k in ("runway", "taxiway", "apron", "helipad", "pier", "tank") else 1e-5 if k != "landuse" else 3e-5
        for p in parts(g):
            if p.geom_type in ("Polygon", "LineString"): p = p.simplify(tolerance)
            r = {"k": k}
            if t.get("name:en") or t.get("name") or t.get("ref"): r["name"] = t.get("ref") if k in ("runway", "taxiway") and t.get("ref") else t.get("name:en") or t.get("name") or t.get("ref")
            if k == "runway" and "name" in r: r["name"] = re.sub(r"^RWY\s*", "", r["name"])
            if t.get("surface"): r["surface"] = t["surface"]
            if k == "radar" and "dome" in (t.get("tower:construction"), t.get("building:shape")): r["dome"] = True
            if k == "landuse": r["use"] = t.get("landuse") or t.get("leisure")
            if k == "river": r["use"] = t["waterway"]
            if k == "military": r["use"] = t.get("military") or "area"
            wide = number(t.get("width")) or {"runway": 45, "taxiway": 18, "river": {"river": 30, "canal": 8, "stream": 3}.get(t.get("waterway"), 3), "pier": 6, "breakwater": 12, "quay": 12}.get(k)
            if p.geom_type == "LineString" and wide: r["w"] = round(wide, 1)
            if number(t.get("height")): r["h"] = round(number(t["height"]), 1)
            q = lambda c: np.rint((shapely.get_coordinates(c)[:, :2] - [w, s]) * 1e6).astype(int)
            if p.geom_type == "Polygon":
                p = shapely.geometry.polygon.orient(p)
                r |= {"g": "ring", "p": q(p.exterior)[:-1].ravel().tolist()}
                if p.interiors: r["holes"] = [q(i)[:-1].ravel().tolist() for i in p.interiors]
            elif p.geom_type == "LineString": r |= {"g": "line", "p": q(p).ravel().tolist()}
            elif p.geom_type == "Point": r |= {"g": "point", "p": q(p).ravel().tolist()}
            else: continue
            out.append(r)
    out.sort(key=lambda r: json.dumps(r, sort_keys=True))
    return [r for i, r in enumerate(out) if not i or r != out[i - 1]]


def runway_lines(area, features):
    """Every runway as its two ends and width: a mapped line as it is, a mapped outline by its longest axis."""
    w, s = area["bbox"][:2]; lines = []
    for f in features:
        if f["k"] != "runway": continue
        p = np.asarray(f["p"]).reshape(-1, 2) * 1e-6 + [w, s]
        if f["g"] == "line": lines.append((p[0], p[-1], f.get("w", 45)))
    for f in features:
        if f["k"] != "runway" or f["g"] != "ring": continue
        p = np.asarray(f["p"]).reshape(-1, 2) * 1e-6 + [w, s]; k = np.array([math.cos(math.radians(s)), 1])
        c = shapely.get_coordinates(Polygon(p * k).minimum_rotated_rectangle.exterior)[:4]
        if np.linalg.norm(c[1] - c[0]) < np.linalg.norm(c[2] - c[1]): c = np.roll(c, -1, 0)
        a, b = (c[0] + c[3]) / 2 / k, (c[1] + c[2]) / 2 / k
        if not any(LineString([q[0], q[1]]).distance(shapely.Point((a + b) / 2)) < 4e-4 for q in lines):
            lines.append((a, b, float(np.linalg.norm(c[2] - c[1]) * 111195)))
    out = []
    for a, b, wide in lines:
        d = b - a; length = np.hypot(d[0] * math.cos(math.radians(s)), d[1]) * 111195
        if 300 < length < 6000: out.append({"a": a.tolist(), "b": b.tolist(), "w": wide, "length": length})
    return out


def fit_runways(cache, runways):
    per, m = PER[2], NODES[2] - 1; good = []
    for r in runways:
        t = np.linspace(0, 1, 121); lon = r["a"][0] + t * (r["b"][0] - r["a"][0]); lat = r["a"][1] + t * (r["b"][1] - r["a"][1]); h = []
        for o, a in zip(lon, lat):
            x, y = codec.tile_of(o, a, per); g = cache.grid(2, x, y, "dem.npz")
            h.append(np.nan if g is None else g[min(m, round((y + 1 - a * per) * m)), min(m, round((o * per - x) * m))] / 10)
        h = np.array(h); ok = ~np.isnan(h)
        if ok.sum() < 60 or np.nanmean(h < .3) > .1: continue      # (on land made since GLO-30 there is nothing to fit)
        for _ in range(4):                                  # (aircraft and vehicles stand proud of the pavement: drop outliers)
            fit = np.polynomial.polynomial.polyfit(t[ok] * 2 - 1, h[ok], 4); d = h - np.polynomial.polynomial.polyval(t * 2 - 1, fit)
            ok = ~np.isnan(h) & (np.abs(d) < max(.8, 2 * np.nanstd(d[ok])))
        good.append(r | {"fit": fit, "rough": float(np.nanstd(d[ok]))})
    return good


BUILT = {"residential": "residential", "outbuilding": "residential", "commercial": "commercial", "entertainment": "commercial", "service": "commercial", "industrial": "industrial", "agricultural": "industrial",
         "transportation": "terminal", "military": "military", "education": "public", "medical": "public", "religious": "public", "civic": "public"}
CLASSES = {"hangar": "hangar", "warehouse": "industrial", "storage_tank": "tank", "roof": "roof", "greenhouse": "roof", "carport": "roof", "terminal": "terminal", "bunker": "military"}


def buildings_of(area, ovt, tiles, above):
    """Footprints by tile. Height: as mapped or as Overture gives it; else storeys at 3.2 m; else, for a large footprint,
    how far GLO-30's surface stands above the ground beneath it; else 0, unknown."""
    out = {}; k = math.cos(math.radians(area["bbox"][1])) * 111195 * 111195; how = {"given": 0, "storeys": 0, "surface": 0, "unknown": 0}
    for flat, height, floors, cls, sub, source in ovt:
        p = Polygon(np.asarray(flat).reshape(-1, 2)); size = p.area * k
        if size < area.get("smallest", 25): continue
        c = p.centroid; tile = codec.tile_of(c.x, c.y, PER[2])
        if tile not in tiles: continue
        p = shapely.geometry.polygon.orient(p.simplify(4e-6 if size < 400 else 7e-6)); q = shapely.get_coordinates(p.exterior)[:-1]
        if len(q) < 3: continue
        if height: h = height; how["given"] += 1
        elif floors: h = floors * 3.2; how["storeys"] += 1
        else:
            h = above(tile, c.x, c.y) if size > 700 else 0
            h = h if h >= 4 else 0; how["surface" if h else "unknown"] += 1
        name = CLASSES.get(cls) or BUILT.get(sub) or "unspecified"
        out.setdefault(tile, []).append((codec.BUILDING[name], max(1, h) if h else 0, q))
    for v in out.values(): v.sort(key=lambda r: (round(-r[2][:, 1].max(), 6), round(r[2][:, 0].min(), 6), len(r[2])))
    return out, how


def roads_of(osm, tiles):
    out = {}
    for f in osm:
        r = road_of(f["properties"])
        if not r or f["geometry"]["type"] not in ("LineString", "MultiLineString"): continue
        g = shape(f["geometry"]).simplify(8e-6); a, b, c, d = g.bounds
        (x0, y0), (x1, y1) = codec.tile_of(a, b, PER[2]), codec.tile_of(c, d, PER[2])
        for x in range(x0, x1 + 1):
            for y in range(y0, y1 + 1):
                if (x, y) not in tiles: continue
                for p in parts(g.intersection(box(x / 10, y / 10, (x + 1) / 10, (y + 1) / 10))):
                    if p.geom_type == "LineString": out.setdefault((x, y), []).append((codec.ROAD[r[0]], r[1], shapely.get_coordinates(p)[:, :2]))
    for v in out.values(): v.sort(key=lambda r: (r[0], r[2].tolist()))
    return out


# ------------------------------------------------------------------------------------------------ the bake
FIELD = ("runway", "taxiway", "apron", "aerodrome")


def field_mask(x, y, pad, features_by_area, kinds=FIELD):
    """Nodes on an aerodrome's ground (its outline, runways, taxiways and aprons)."""
    from PIL import ImageDraw
    n = NODES[2] + 2 * pad; m = NODES[2] - 1; im = Image.new("1", (n, n)); d = ImageDraw.Draw(im)
    for (w, s), fs in features_by_area:
        for f in fs:
            if f["k"] not in kinds or f["g"] == "point": continue
            p = np.asarray(f["p"]).reshape(-1, 2) * 1e-6 + [w, s]
            q = [tuple(v) for v in np.stack([(p[:, 0] * 10 - x) * m + pad, (y + 1 - p[:, 1] * 10) * m + pad], -1).tolist()]
            if max(v[0] for v in q) < 0 or min(v[0] for v in q) > n or max(v[1] for v in q) < 0 or min(v[1] for v in q) > n: continue
            d.polygon(q, fill=1) if f["g"] == "ring" and len(q) > 2 else d.line(q, fill=1, width=3)
    return np.asarray(im)


def bake(cache_dir, out_dir, only=None, log=print):
    cache, out = Cache(cache_dir), pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    areas = [a for a in CONFIG["areas"] if not only or a["id"] in only]
    have = {level: set(cache.tiles(level)) for level in PER}
    def cells(a): w, s, e, n = (round(v * 10) for v in a["bbox"]); return {(x, y) for x in range(w, e) for y in range(s, n)} & have[2]
    have[0] &= {(x, y) for w in ("wave1", "wave2") for a, b, c, d in CONFIG["theatre"][w] for x in range(a, c + 1) for y in range(b, d + 1)}
    if only: have[2] = set().union(*map(cells, areas))
    layers = {level: {t: "" for t in sorted(have[level])} for level in PER}
    def put(level, t, letter, data):
        p = out / str(level); p.mkdir(exist_ok=True); (p / f"{t[0]}_{t[1]}.{FILES[letter]}").write_bytes(data); layers[level][t] += letter

    feats, runways = {}, []
    for a in areas:
        feats[a["id"]] = features_of(a, mapped(cache, a))
        for r in fit_runways(cache, runway_lines(a, feats[a["id"]])):
            if not any(math.dist(r["a"], q["a"]) < 1e-5 for q in runways): runways.append(r)
    by_area = [(a["bbox"][:2], feats[a["id"]]) for a in areas]

    heights, raised, reclaimed, blank = {}, {}, {}, {}
    reefs = set().union(*[cells(a) for a in areas if a.get("reef")])
    inlay = {}                                             # reef tiles, for the region level: its own sources show no island there
    for level in (0, 2, 1):
        for t in sorted(have[level]):
            x, y = t; n = NODES[level]
            if level == 0:
                a = cache.grid(0, x, y, "etopo.npz").astype(np.float32); h = (a[1:, 1:] + a[:-1, 1:] + a[1:, :-1] + a[:-1, :-1]) / 4
            else:
                pad = PAD if level == 2 else 0
                raw, known, cover = window(cache, level, x, y, pad)
                sea = ~known | (np.isin(cover, SEA) & (np.abs(raw) < .6))
                h, reef = raw, None
                if level == 2:
                    new, rgb = made_ground(cache, x, y, pad); new &= sea
                    if t not in reefs: new &= ~(rgb[..., 2] > .28)      # (white cloud left in the median is not land)
                    if t in reefs:                         # (cloud that nine passes did not clear lies away from everything mapped)
                        near = nd.binary_dilation(field_mask(x, y, pad, by_area, ("coast", "reef", "beach", "aerodrome", "breakwater", "pier")), iterations=12)
                        new &= near; blank[t] = ~near[pad:pad + n, pad:pad + n]
                    if t in reefs: reef = rgb
                    sea &= ~new; raw = np.where(new, 3.5 * smooth(0, 3, nd.distance_transform_edt(~sea)), raw); reclaimed[t] = new[pad:pad + n, pad:pad + n]
                    h = level_runways(ground(raw, cover, field_mask(x, y, pad, by_area)), x, y, pad, runways)
                    if t in reefs: h = np.maximum(h, 3.5 * smooth(0, 3, nd.distance_transform_edt(~sea)))      # (GLO-30 caught some of these half built)
                    h = np.where(sea, 0, np.maximum(h, .3))
                    raised[t] = (raw - h)[pad:pad + n, pad:pad + n].astype(np.float32)
                h = undersea(cache, level, x, y, pad, h, sea, reef)
                h = h[pad:pad + n, pad:pad + n]
                for (i, j), (part, _) in inlay.get((level, *t), {}).items(): h[(9 - j) * 120:(9 - j) * 120 + 121, i * 120:i * 120 + 121] = part
            heights[level, x, y] = quantise(level, h).astype(np.float32)
        # Neighbours agree on their common edge to the last bit.
        for x, y in sorted(have[level]):
            a = heights[level, x, y]
            if (x + 1, y) in have[level]: heights[level, x + 1, y][:, 0] = a[:, -1]
            if (x, y - 1) in have[level]: heights[level, x, y - 1][0] = a[-1]
        corner = {}                                          # (four tiles meet in a corner: the first one's value)
        for x, y in sorted(have[level]):
            a = heights[level, x, y]
            for i, j, key in ((0, 0, (x, y + 1)), (0, -1, (x + 1, y + 1)), (-1, 0, (x, y)), (-1, -1, (x + 1, y))): a[i, j] = corner.setdefault(key, a[i, j])
        for t in sorted(reefs) if level == 2 else ():
            r = recent(cache, t)
            if r: inlay.setdefault((1, t[0] // 10, t[1] // 10), {})[t[0] % 10, t[1] % 10] = heights[2, *t][::3, ::3].copy(), np.asarray(Image.fromarray(without_cloud(r, blank[t])).resize((120, 120), Image.BOX))
        for t in sorted(have[level]):
            put(level, t, "h", exact(codec.encode_height(heights.pop((level, *t)))))
            c = cache.root / str(level) / f"{t[0]}_{t[1]}.s2.jpg"; r = recent(cache, t) if level == 2 else None
            if r:
                a = without_cloud(r, blank[t]) if t in blank else r[0]
                if (level, *t) in CAPPED: a = without_cap(a, cache.grid(level, *t, "wc.png"), level)
                put(level, t, "c", picture(a, QUALITY[level]))
            elif c.exists():
                a = np.array(Image.open(c))
                for (i, j), (_, part) in inlay.get((level, *t), {}).items(): a[(9 - j) * 120:(10 - j) * 120, i * 120:(i + 1) * 120] = part
                if (level, *t) in CAPPED: a = without_cap(a, cache.grid(level, *t, "wc.png"), level)
                put(level, t, "c", picture(a, QUALITY[level]))
            k = cache.grid(level, *t, "wc.png")
            if r and reclaimed[t].any():                    # (WorldCover does not reach these: green is grass, the rest bare)
                k = (np.zeros((1200, 1200), np.uint8) if k is None else k).copy(); i = (np.arange(1200) * (1000 / 1200)).astype(int); g = (np.arange(1200) * .3).astype(int) + 0
                red, nir = nd.uniform_filter(r[1][..., 0], 3)[np.ix_(i, i)], nd.uniform_filter(r[2], 3)[np.ix_(i, i)]; green = (nir - red) / (nir + red + 1e-6) > .35
                k[reclaimed[t][np.ix_(g, g)] & np.isin(k, SEA)] = 60; k[(k == 60) & reclaimed[t][np.ix_(g, g)] & green] = 30
            if k is not None: put(level, t, "k", exact(k))
        log("level", level, len(have[level]), flush=True)

    def above(t, lon, lat):
        m = NODES[2] - 1; r, c = round((t[1] + 1 - lat * 10) * m), round((lon * 10 - t[0]) * m)
        return float(raised[t][max(0, r - 1):r + 2, max(0, c - 1):c + 2].max())
    (out / "areas").mkdir(exist_ok=True); index = []
    for a in areas:
        mine = cells(a); b, how = buildings_of(a, rows(cache.root / "ovt" / f"{a['id']}.jsonl.gz"), mine, above); r = roads_of(mapped(cache, a), mine)
        w, s, e, n = a["bbox"]
        for t, v in sorted(b.items()): put(2, t, "b", codec.encode_vectors(v, *t, 10))
        for t, v in sorted(r.items()): put(2, t, "r", codec.encode_vectors(v, *t, 10))
        body = {"id": a["id"], "name": a["name"], "bbox": a["bbox"], "origin": [w, s], "scale": 1e-6, "features": feats[a["id"]]}
        (out / "areas" / f"{a['id']}.json").write_text(json.dumps(body, separators=(",", ":"), ensure_ascii=False, sort_keys=True))
        tally = {}
        for f in feats[a["id"]]: tally[f["k"]] = tally.get(f["k"], 0) + 1
        index.append({"id": a["id"], "name": a["name"], "level": 2, "bbox": a["bbox"], "features": f"areas/{a['id']}.json", "sites": a["sites"], "smallest": a.get("smallest", 25),
                      "counts": tally | {"buildings": sum(map(len, b.values())), "roads": sum(map(len, r.values()))}, "heights": how})
        log(a["id"], index[-1]["counts"], how, flush=True)
    def pixels(level, name):
        p = next(iter(sorted((out / str(level)).glob("*." + name))), None); return Image.open(p).width if p else 0
    manifest = {"version": 1, "files": FILES, "levels": [{"level": l, "name": NAMES[l], "per": PER[l], "height": NODES[l], "colour": pixels(l, FILES["c"]), "cover": pixels(l, FILES["k"]),
                 "tiles": {f"{x}_{y}": s for (x, y), s in layers[l].items()}} for l in PER], "areas": index, "sources": SOURCES}
    (out / "index.json").write_text(json.dumps(manifest, separators=(",", ":"), ensure_ascii=False))
    return manifest


def main():
    p = argparse.ArgumentParser(); p.add_argument("--cache", required=True); p.add_argument("--out", required=True); p.add_argument("--only")
    a = p.parse_args(); bake(a.cache, a.out, a.only and a.only.split(","))
    files = [f for f in pathlib.Path(a.out).rglob("*") if f.is_file()]
    print(f"{len(files)} files, {sum(f.stat().st_size for f in files) / 1e6:.1f} MB, largest {max(f.stat().st_size for f in files) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()

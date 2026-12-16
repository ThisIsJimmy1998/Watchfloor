#!/usr/bin/env python3
"""Reduce open geodata to the compact module the region is drawn from.

  python3 -I scripts/build_region.py <geo> > frontend/src/region-data.js

<geo> is the `data/geo` folder of the npm package @sundownreel/mcp-geodata 0.1.0, which carries unmodified copies of
  naturalearth/ne_10m_land, ne_10m_lakes, ne_10m_rivers_lake_centerlines, ne_10m_populated_places_simple
      (Natural Earth 5.1.2, public domain), and
  dem/4/{x}/{y}.png: "Terrain Tiles" in the Terrarium encoding at zoom 4 (Mapzen/Tilezen joerd, hosted as AWS Open
      Data; in this theatre from SRTM and GMTED2010, courtesy of the U.S. Geological Survey, and ETOPO1, NOAA: public
      domain, credit asked for).
Kept, for the theatre only (99 to 146 E, 3 S to 29 N): the coast to 1/1300 of a degree with rings under two
kilometres across dropped only if they have fewer than four points, the lakes over 8 km2, the rivers Natural Earth
ranks 7 and above, the places of 40,000 people and more, and the land's height on a lattice of 0.08 degrees (about
nine kilometres: the data's own grain) in eight bits. Needs Pillow for the tiles. Nothing here is random.
"""
import base64, json, math, struct, sys
from PIL import Image
src = sys.argv[1]
W, S, E, N, Q, STEP = 99., -3., 146., 29., 1300, .08

def clip(ring):
    """Sutherland-Hodgman against the theatre's rectangle."""
    for edge, inside, cut in ((W, lambda p: p[0] >= W, 0), (E, lambda p: p[0] <= E, 0), (S, lambda p: p[1] >= S, 1), (N, lambda p: p[1] <= N, 1)):
        out = []
        for a, b in zip(ring, ring[1:] + ring[:1]):
            ia, ib = inside(a), inside(b)
            if ia != ib:
                f = (edge - a[cut]) / (b[cut] - a[cut]); x = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; x[cut] = edge
                if ia: out += [a, x]
                else: out += [x]
            elif ia: out.append(a)
        ring = out
        if len(ring) < 3: return []
    return ring
def quant(ring):
    out = []
    for lon, lat in ring:
        p = (round((lon - W) * Q), round((lat - S) * Q))
        if not out or p != out[-1]: out.append(p)
    if len(out) > 1 and out[0] == out[-1]: out.pop()
    return out
def polygons(name, keep=lambda f: True):
    for f in json.load(open(f"{src}/naturalearth/{name}.geojson"))["features"]:
        if not keep(f): continue
        g = f["geometry"]
        for poly in ([g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]):
            xs = [p[0] for p in poly[0]]; ys = [p[1] for p in poly[0]]
            if max(xs) < W or min(xs) > E or max(ys) < S or min(ys) > N: continue
            yield f, poly
def pack(rings):
    head = struct.pack("<I", len(rings)) + b"".join(struct.pack("<H", len(r)) for r in rings)
    return base64.b64encode(head + b"".join(struct.pack("<HH", x, y) for r in rings for x, y in r)).decode()
def area(ring): return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(ring, ring[1:] + ring[:1]))) / 2

land = []
for _, poly in polygons("ne_10m_land"):
    r = quant(clip([list(p[:2]) for p in poly[0]]))          # (the land of the map has no holes that matter here: lakes are their own layer)
    while len(r) > 65000: r = r[::2]
    if len(r) >= 4: land.append(r)
land.sort(key=lambda r: -area(r))
lakes = []
for f, poly in polygons("ne_10m_lakes"):
    r = quant(clip([list(p[:2]) for p in poly[0]]))
    if len(r) >= 4 and area(r) / Q / Q * 111.2 ** 2 > 8: lakes.append(r)
rivers = []
for f in json.load(open(f"{src}/naturalearth/ne_10m_rivers_lake_centerlines.geojson"))["features"]:
    g = f["geometry"]
    if not g or (f["properties"].get("scalerank") or 9) > 7: continue
    for line in ([g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]):
        run = []
        for p in line + [None]:
            if p is not None and W <= p[0] <= E and S <= p[1] <= N: run.append(p[:2]); continue
            q = quant(run); run = []
            if len(q) >= 2: rivers.append((min(7, int(f["properties"].get("scalerank") or 7)), q[:65000]))
river_bytes = base64.b64encode(struct.pack("<I", len(rivers)) + b"".join(struct.pack("<BH", k, len(r)) for k, r in rivers) + b"".join(struct.pack("<HH", x, y) for _, r in rivers for x, y in r)).decode()
places = []
for f in json.load(open(f"{src}/naturalearth/ne_10m_populated_places_simple.geojson"))["features"]:
    p = f["properties"]; lon, lat = f["geometry"]["coordinates"][:2]
    if W <= lon <= E and S <= lat <= N and (p.get("pop_max") or 0) >= 40000: places.append([p["name"], round(lat, 3), round(lon, 3), int(p["pop_max"]), p.get("adm0_a3") or ""])
places.sort(key=lambda p: -p[3])

# the heights: Terrarium tiles at zoom 4, read by web-mercator place and laid on a lattice of latitude and longitude
tiles = {}
def tile(x, y):
    if (x, y) not in tiles: tiles[(x, y)] = Image.open(f"{src}/dem/4/{x}/{y}.png").convert("RGB").load()
    return tiles[(x, y)]
def metres(lon, lat):
    n = 16 * 256; fx = (lon + 180) / 360 * n - .5; fy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - .5
    x0, y0 = math.floor(fx), math.floor(fy); tx, ty = fx - x0, fy - y0; total = 0.
    for dx, dy, w in ((0, 0, (1 - tx) * (1 - ty)), (1, 0, tx * (1 - ty)), (0, 1, (1 - tx) * ty), (1, 1, tx * ty)):
        px, py = x0 + dx, y0 + dy; r, g, b = tile(px // 256, py // 256)[px % 256, py % 256]
        total += w * (r * 256 + g + b / 256 - 32768)
    return total
cols, rows, TOP = round((E - W) / STEP) + 1, round((N - S) / STEP) + 1, 4200.
high = bytes(max(0, min(255, round(255 * math.sqrt(max(0., metres(W + i * STEP, S + j * STEP)) / TOP)))) for j in range(rows) for i in range(cols))

print("// Made by scripts/build_region.py from Natural Earth 5.1.2 (public domain) and the Terrain Tiles of Mapzen/Tilezen")
print("// (SRTM and GMTED2010 courtesy of the U.S. Geological Survey; ETOPO1, NOAA), as carried by the npm package")
print("// @sundownreel/mcp-geodata 0.1.0. See region.js and watchfloor/web/assets/ATTRIBUTION.md.")
print(f"export const REGION_BOX = [{W}, {S}, {E}, {N}, {Q}];")
print(f"export const REGION_HEIGHT = [{cols}, {rows}, {STEP}, {TOP}];")
print(f"export const LAND_BYTES = '{pack(land)}';")
print(f"export const LAKE_BYTES = '{pack(lakes)}';")
print(f"export const RIVER_BYTES = '{river_bytes}';")
print(f"export const HEIGHT_BYTES = '{base64.b64encode(high).decode()}';")
print(f"export const PLACES = {json.dumps(places, ensure_ascii=False, separators=(',', ':'))};")
print(f"// land {len(land)} rings, {sum(map(len, land))} points; lakes {len(lakes)}; rivers {len(rivers)}, {sum(len(r) for _, r in rivers)} points; places {len(places)}", file=sys.stderr)

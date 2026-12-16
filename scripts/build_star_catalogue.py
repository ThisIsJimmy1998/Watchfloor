#!/usr/bin/env python3
"""Reduce the star data of the d3-celestial package to the compact module the game ships.

  python3 -I scripts/build_star_catalogue.py <d3-celestial>/data > frontend/src/star-catalogue-data.js

The package (https://github.com/ofrohn/d3-celestial, BSD 3-Clause, (c) 2015 Olaf Frohn) carries `stars.6.json`,
the stars to magnitude 6 from XHIP: An Extended Hipparcos Compilation (Anderson & Francis 2012, VizieR V/137D),
and `mw.json`, the Milky Way's outline at five brightnesses from the Milky Way Outline Catalog (Jose R. Vieira).
Kept here: every star to magnitude 5.5 as six bytes (right ascension and declination at J2000 to a fiftieth of a
degree, magnitude to a thirty-sixth, B-V colour to a hundredth), and the outlines drawn once into a small picture
in galactic coordinates (see below). Nothing here is random and nothing is read at run time.
"""
import base64, json, math, struct, sys
src = sys.argv[1]
stars = [f for f in json.load(open(f"{src}/stars.6.json"))["features"] if f["properties"]["mag"] <= 5.5]
stars.sort(key=lambda f: f["properties"]["mag"])
out = bytearray()
for f in stars:
    lon, lat = f["geometry"]["coordinates"]; mag = f["properties"]["mag"]
    try: bv = float(f["properties"]["bv"])
    except (TypeError, ValueError): bv = .6
    out += struct.pack("<HHBB", round((lon % 360) / 360 * 65535), round((lat + 90) / 180 * 65535), max(0, min(255, round((mag + 1.5) * 36))), max(0, min(255, round((bv + .4) * 100))))
# The Milky Way as a picture in galactic coordinates: 480 by 64 cells, all the way round and 24 degrees either side of
# the plane, each cell the share of it inside each of the five outlines (the faintest counts 1, the brightest 5), four bits.
W, H, SS, HALF = 480, 64, 2, 24.
G = ((-.0548755604, -.8734370902, -.4838350155), (.4941094279, -.4448296300, .7469822445), (-.8676661490, -.1980763734, .4559837762))
def galactic(lon, lat):
    a, d = math.radians(lon), math.radians(lat)
    v = (math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d))
    g = [sum(G[i][j] * v[j] for j in range(3)) for i in range(3)]
    return math.degrees(math.atan2(g[1], g[0])) % 360, math.degrees(math.asin(max(-1, min(1, g[2]))))
w, h = W * SS, H * SS
total = [[0.] * W for _ in range(H)]
for f in json.load(open(f"{src}/mw.json"))["features"]:
    # (the band goes all the way round the sky, so its edges are rings that never close on the map: count crossings
    # up each column of longitude instead, where a ring round the sky and a ring round an island both come out right)
    crossings = [[] for _ in range(w)]
    for poly in f["geometry"]["coordinates"]:
        for ring in poly:
            pts, last = [], None
            for lon, lat in ring:
                l, b = galactic(lon, lat)
                if last is not None: l += 360 * round((last - l) / 360)
                last = l; pts.append((l / 360 * w, (b + HALF) / (2 * HALF) * h))
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                x1 += w * round((x0 - x1) / w)
                if x0 == x1: continue
                for col in range(math.ceil(min(x0, x1) - .5), math.ceil(max(x0, x1) - .5)):
                    crossings[col % w].append(y0 + (col + .5 - x0) / (x1 - x0) * (y1 - y0))
    for col, ys in enumerate(crossings):
        ys.sort()
        assert len(ys) % 2 == 0, (f["id"], col, len(ys))
        for a, b in zip(ys[::2], ys[1::2]):
            for row in range(max(0, math.ceil(a - .5)), min(h, math.ceil(b - .5))): total[row // SS][col // SS] += 1 / (SS * SS)
# (softened: the outlines are isophotes of something that has no edges)
def blur(grid):
    across = [[(row[(x - 1) % W] + 2 * row[x] + row[(x + 1) % W]) / 4 for x in range(W)] for row in grid]
    return [[(across[max(0, y - 1)][x] + 2 * across[y][x] + across[min(H - 1, y + 1)][x]) / 4 for x in range(W)] for y in range(H)]
soft = blur(blur(blur(total)))
cells = [max(0, min(15, round(v * 3))) for row in soft for v in row]
milky = bytes(cells[i] << 4 | cells[i + 1] for i in range(0, len(cells), 2))
print("// Made by scripts/build_star_catalogue.py from the data of d3-celestial 0.7.35 (BSD 3-Clause, (c) 2015 Olaf Frohn):")
print("// stars to magnitude 5.5 from XHIP, An Extended Hipparcos Compilation (Anderson & Francis 2012, VizieR V/137D);")
print("// the Milky Way's outline from the Milky Way Outline Catalog (Jose R. Vieira). See star-catalogue.js.")
print(f"export const STAR_COUNT = {len(stars)};")
print(f"export const STAR_BYTES = '{base64.b64encode(bytes(out)).decode()}';")
print(f"export const MILKY_SIZE = [{W}, {H}, {HALF}];")
print(f"export const MILKY_BYTES = '{base64.b64encode(milky).decode()}';")

#!/usr/bin/env python3
"""Traces the reefs' beds from the baked survey into frontend/src/reef-charts.js.

    python scripts/geodata/reef_charts.py [--geo watchfloor/web/assets/geo] [--preview DIR]

For each reef it reads the level-2 colour (Sentinel-2) and height (green-water depth) tiles onto a square grid in
metres about the place's origin, and keeps two numbers a cell in one byte:
    low five bits   depth of water, 32 steps even in its logarithm, 0.3 m to 90 m
    high three bits how far from the living rim the cell lies: 0 pavement and coral, 2 to 3 bright sand, 7 lagoon floor
The rule for the bed is the colour's: a reef flat reflects as much green as blue and is dull; carried sand is bright;
what is neither is lagoon floor by its depth. Then the bytes are deflated and written as base64.
reef-survey.js reads them back. The rasters stay in the browser's own files, so nothing is fetched to draw a reef.
"""
import argparse, base64, json, math, pathlib, zlib
import numpy as np
from PIL import Image, ImageDraw

KM = 111194.93
# origin, box [west, north, east, south] in metres about it, cell; `atoll`: water inside the rim is a lagoon, `rim` metres
# wide (620); `flat`: metres of water over the reef flat (0.7), `floor`: the deepest the lagoon is let be
PLACES = {
    'FIERY': dict(lon=112.888, lat=9.548, box=(-3600, -15600, 21000, 3200), cell=40, atoll=False, area='fiery-cross'),
    'SCARBOROUGH': dict(lon=117.826, lat=15.108, box=(-13200, -13800, 3000, 1500), cell=36, atoll=True, area='scarborough'),
    'SUBI': dict(lon=114.09, lat=10.92, box=(-4300, -3600, 2300, 2200), cell=24, atoll=True, floor=19., rim=330, flat=2.3, area='subi'),
    'NORTH_DANGER': dict(lon=114.33, lat=11.41, box=(-9000, -7400, 9300, 8200), cell=48, atoll=True, area='north-danger'),
}
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


def sample(geo, p, layer):
    x0, z0, x1, z1 = p['box']; cell = p['cell']
    w, h = math.ceil((x1 - x0) / cell), math.ceil((z1 - z0) / cell); fine = max(1, round(cell / 12))
    X = x0 + (np.arange(w * fine) + .5) * cell / fine; Z = z0 + (np.arange(h * fine) + .5) * cell / fine
    lon, lat = np.meshgrid(p['lon'] + X / (KM * math.cos(math.radians(p['lat']))), p['lat'] - Z / KM)
    tx, ty = np.floor(lon * 10 + 1e-9).astype(int), np.floor(lat * 10 + 1e-9).astype(int)
    out = np.full((*lon.shape, 3), np.nan)
    for a in np.unique(tx):
        for b in np.unique(ty):
            m = (tx == a) & (ty == b); f = geo / f'2/{a}_{b}.{layer}.webp'
            if not m.any() or not f.exists(): continue
            im = np.asarray(Image.open(f).convert('RGB')).astype(float); n = im.shape[0]
            if layer == 'height':
                im = (im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768)[..., None].repeat(3, 2)
                u, v = (lon[m] * 10 - a) * (n - 1), (1 - (lat[m] * 10 - b)) * (n - 1)
            else:
                u, v = (lon[m] * 10 - a) * n - .5, (1 - (lat[m] * 10 - b)) * n - .5
            u, v = np.clip(u, 0, n - 1.001), np.clip(v, 0, n - 1.001); i, j = u.astype(int), v.astype(int); s, t = (u - i)[:, None], (v - j)[:, None]
            out[m] = (im[j, i] * (1 - s) + im[j, i + 1] * s) * (1 - t) + (im[j + 1, i] * (1 - s) + im[j + 1, i + 1] * s) * t
    return np.nanmean(out.reshape(h, fine, w, fine, 3), (1, 3))


def spread(mask, times):
    for _ in range(times):
        for axis in (0, 1): mask = mask | np.roll(mask, 1, axis) | np.roll(mask, -1, axis)
    return mask


def mean(v, r):
    """The mean of the square of cells r to every side."""
    for axis in (0, 1): v = sum(np.roll(v, k, axis) for k in range(-r, r + 1)) / (2 * r + 1)
    return v


def basins(geo, p, shape):
    """The harbour basins the map names: dredged, whatever colour their edges have beside a white quay."""
    out = Image.new('1', shape[::-1])
    f = geo / f"areas/{p['area']}.json"; d = json.loads(f.read_text()); kx = KM * math.cos(math.radians(p['lat']))
    for q in d['features']:
        if q['k'] != 'water': continue
        xy = [(((d['origin'][0] + a * d['scale'] - p['lon']) * kx - p['box'][0]) / p['cell'], (-(d['origin'][1] + b * d['scale'] - p['lat']) * KM - p['box'][1]) / p['cell']) for a, b in zip(q['p'][::2], q['p'][1::2])]
        ImageDraw.Draw(out).polygon(xy, fill=1)
    return np.asarray(out)


def fill(ring, gap):
    """Everything the ring encloses: what the open sea at the edge of the box cannot reach through a mouth `gap` cells wide."""
    mask = spread(ring, gap)
    out = np.zeros_like(mask); out[0], out[-1], out[:, 0], out[:, -1] = [~mask[k] for k in (0, -1)] + [~mask[:, k] for k in (0, -1)]
    while True:
        grown = out.copy()
        for axis, step in ((0, 1), (0, -1), (1, 1), (1, -1)): grown |= np.roll(out, step, axis)
        grown &= ~mask
        if (grown == out).all(): return ~spread(out, gap)
        out = grown


def bed(colour, height, p):
    # (a cell that is part land, or beside it, takes its colour from the shore: there the depth alone is believed)
    ashore = spread(height[..., 0] > .5, max(1, round(70 / p['cell'])))
    r, g, b = np.moveaxis(np.nan_to_num(colour, nan=30.), 2, 0); depth = np.nan_to_num(-height[..., 0], nan=90.)
    light = g / np.maximum(b, 1)
    # what the sea is where it is deep: anything not greener and lighter than that has no bed in sight
    seen = smooth(.56, .66, light) * smooth(36, 48, g)
    clear = np.where(depth < 24, np.maximum(depth, .4), 90.)
    inside = fill((depth < 7) & (g > 45), max(2, round(250 / p['cell']))) if p['atoll'] else np.zeros_like(g, bool)
    rim = inside & spread(~inside, round(p.get('rim', 620) / p['cell'])) if p['atoll'] else np.zeros_like(inside)
    pave = smooth(.97, 1.04, light) * (1 - smooth(118, 138, g)) + smooth(.3, .4, r / np.maximum(g, 1)) * (light > .97) * (1 - smooth(125, 150, g))
    pave = np.clip(pave, 0, 1) * ((depth < 13) & (rim | ~inside) | (depth < 5))
    if not p['atoll']: pave *= smooth(1.1, 1.2, light)
    # (on the rim itself dark coral, not deep water, is what is dull: only the entrance is blue there)
    crest = inside & spread(~inside, round(.6 * p.get('rim', 620) / p['cell'])) if p['atoll'] else inside
    pave = np.where(crest, np.maximum(pave, smooth(.82, .92, light) * (1 - smooth(118, 138, g))), pave)
    pave = np.where(ashore, 0, pave)
    clear = np.where(ashore, np.clip(clear, 2.7, 9.), clear)
    sand = np.where(ashore, .3, smooth(104, 136, g) * (1 - pave))
    # awash on the flat, deeper where it is dark with coral
    water = np.exp(np.log(clear) * (1 - pave) + np.log(p.get('flat', .72) + .12 * smooth(95, 60, g)) * pave)
    floor = smooth(4.5, 8.5, water) * (inside & ~rim)
    # (the green-water rule reads bright sand a little deep and a blue lagoon floor a good deal too shallow)
    water = water * (1 - .28 * sand) * (1 + .4 * floor * (water > 9))
    # a ten-metre picture blurs a patch reef into the floor about it: draw each up toward the surface it nearly reaches
    about = mean(water, max(2, round(170 / p['cell']))); knot = np.clip((about - water) / about, 0, 1) * floor
    water = np.maximum(water * (1 - .95 * knot), np.minimum(water, 1.7))
    show = np.maximum(seen, inside)
    water = np.exp(np.log(water) * show + np.log(90.) * (1 - show))
    water = np.where(inside, np.minimum(water, p.get('floor', 27.)), water)
    inner = np.where(pave > .5, 0, np.maximum(.34 * sand, floor))
    return water, inner


def main():
    q = argparse.ArgumentParser(); here = pathlib.Path(__file__).resolve().parents[2]
    q.add_argument('--geo', default=here / 'watchfloor/web/assets/geo'); q.add_argument('--preview'); a = q.parse_args()
    lines = ['// The beds of the mapped reefs, traced from the survey by scripts/geodata/reef_charts.py: do not edit by hand.',
             '// Contains modified Copernicus Sentinel data 2023 to 2026. reef-survey.js says how a cell is read.', 'export const REEFS = {']
    for name, p in PLACES.items():
        geo = pathlib.Path(a.geo); water, inner = bed(sample(geo, p, 'colour'), sample(geo, p, 'height'), p)
        harbour = basins(geo, p, water.shape); water[harbour], inner[harbour] = 60., 0
        level = np.clip(np.round(31 * np.log(water / .3) / math.log(300)), 0, 31).astype(np.uint8)
        cells = level | (np.clip(np.round(inner * 7), 0, 7).astype(np.uint8) << 5); h, w = cells.shape
        data = base64.b64encode(zlib.compress(cells.tobytes(), 9)[2:-4]).decode()
        lines.append(f"  {name}: {{x0: {p['box'][0]}, z0: {p['box'][1]}, cell: {p['cell']}, cols: {w}, rows: {h}, data: '{data}'}},")
        print(name, w, h, len(data))
        if a.preview: Image.fromarray(np.stack([level * 8, (cells >> 5) * 36, level * 8], -1)).save(pathlib.Path(a.preview) / f'reef_{name}.png')
    (here / 'frontend/src/reef-charts.js').write_text('\n'.join(lines + ['};', '']))


main()

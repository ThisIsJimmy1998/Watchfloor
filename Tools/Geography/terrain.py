"""Bake the three flight surfaces offline from Watchfloor's existing geo tiles.

Requires NumPy and Pillow with WebP. From the project root, run
    python Tools/Geography/terrain.py --geo /path/to/watchfloor/web/assets/geo

Reproducible input is the geo folder in Watchfloor commit 4242bba. No network
or reference photos are used. See ATTRIBUTION.md for the layer credits.
WFT2 records are row-major, one grid point per vertex. Each record contains
a little-endian signed int16 quarter-metre height above sea level, one signed
int8 distance to sea in 8 m steps, sRGB bytes, and an ESA WorldCover class.
After the grid, each house is six floats (x, y, length, width, yaw, height).
Each road section is five floats (x1, y1, x2, y2, width), in local metres.
Road and building layers derive from OpenStreetMap and Overture Maps and
remain subject to ODbL 1.0. Approximate footprints and inferred heights
are for fictional scenery.
"""

import argparse
from functools import lru_cache
import json
import math
from pathlib import Path
import struct
import zlib

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
# Longitude and latitude at each end, field altitude and modelled runway length in metres.
# frontend/src/field-anchors.js at 4242bba, OpenStreetMap and Copernicus DEM.
FIELDS = {
    "Basa": ((120.498103, 14.997427), (120.486795, 14.975658), 46.5, 2600.0),
    "Bautista": ((118.746894, 9.742646), (118.771103, 9.741593), 13.4, 2600.0),
    "Andersen": ((144.914021, 13.574277), (144.945310, 13.587989), 168.5, 3410.0),
}
EARTH = 6371008.8
STEP = 14
NEAR_X, NEAR_Y = 468, 170
SKIRT = 116
CENTRE = 1600.0


def axis(inner):
    i = np.arange(-(inner + SKIRT), inner + SKIRT + 1, dtype=float)
    return i * STEP + np.sign(i) * np.maximum(np.abs(i) - inner, 0.0) ** 2 * 2.0


def basis(a, b):
    """Great-circle tangent frame, +X along runway, +Y to the right."""

    def normal(p):
        lon, lat = np.radians(p)
        return np.array([math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)])

    start, end = normal(a), normal(b)
    fwd = end - start
    length = 2 * EARTH * math.asin(np.linalg.norm(fwd) * 0.5)
    fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, start)
    right /= np.linalg.norm(right)
    # Use the survey's first threshold for the origin.
    return start, np.cross(start, right), right, length


def coordinates(a, b, model_span, x, y):
    up, forward, right, length = basis(a, b)
    # Both runway endpoints are centred around the model midpoint.
    x = x + (length - model_span) * 0.5
    radius = np.hypot(x, y) / EARTH
    along = np.sinc(radius / np.pi) / EARTH
    v = [np.cos(radius) * c + (x * f + y * r) * along for c, f, r in zip(up, forward, right)]
    return np.degrees(np.arctan2(v[1], v[0])), np.degrees(np.arcsin(v[2])), length


@lru_cache(4)
def raster(directory, key, layer):
    with Image.open(directory / f"{key}.{layer}.webp") as image:
        pixels = np.array(image.convert("RGB"))
    if layer == "height":
        return (pixels[:, :, 0].astype(np.float32) - 128) * 256 + pixels[:, :, 1] + pixels[:, :, 2] / 256.0
    return pixels[:, :, 0] if layer == "cover" else pixels


def sample(array, u, v, nodes=False, categorical=False):
    # Colours and classes are area centres. Heights share tile boundaries.
    size = array.shape[0]
    scale = size - 1 if nodes else size
    delta = 0.0 if nodes else -0.5
    px = np.clip(u * scale + delta, 0, size - 1)
    py = np.clip((1 - v) * scale + delta, 0, size - 1)
    if categorical:
        return array[py.round().astype(int), px.round().astype(int)]
    x, y = np.minimum(px.astype(int), size - 2), np.minimum(py.astype(int), size - 2)
    fx, fy = px - x, py - y
    if array.ndim == 3:
        fx, fy = fx[:, None], fy[:, None]
    top = (1 - fx) * array[y, x] + fx * array[y, x + 1]
    bottom = (1 - fx) * array[y + 1, x] + fx * array[y + 1, x + 1]
    return (1 - fy) * top + fy * bottom


def read_layers(geo, levels, lon, lat):
    height = np.full(lon.shape, np.nan)
    colours = np.zeros(lon.shape + (3,), dtype=np.uint8)
    cover = np.zeros(lon.shape, dtype=np.uint8)
    used = {}
    for level in reversed(levels):
        u, v = lon * level["per"], lat * level["per"]
        keys = np.floor(u).astype(int) * 1000 + np.floor(v).astype(int)
        for code in np.unique(keys[np.isnan(height)]):
            i, j = divmod(code, 1000)
            key = f"{i}_{j}"
            layers = level["tiles"].get(key, "")
            if "h" not in layers or "c" not in layers:
                continue
            directory = geo / str(level["level"])
            mask = (keys == code) & np.isnan(height)
            x, y = u[mask] - i, v[mask] - j
            height[mask] = sample(raster(directory, key, "height"), x, y, nodes=True)
            colours[mask] = sample(raster(directory, key, "colour"), x, y).round()
            if "k" in layers:
                cover[mask] = sample(raster(directory, key, "cover"), x, y, categorical=True)
            used[level["level"]] = used.get(level["level"], 0) + len(x)
    if not np.isfinite(height).all():
        raise ValueError(f"{np.isnan(height).sum()} missing terrain points")
    return height, colours, cover, used


def distance(mask, x, y):
    """Bounded, axis-weighted distance to opposite surface, including the skirt."""
    d = np.where(mask, 1024.0, 0.0)
    for arr, axis0 in ((d, x), (d.T, y), (d, x)):
        arr[:] = np.minimum.accumulate(arr - axis0, axis=1) + axis0
        arr[:] = np.minimum.accumulate((arr + axis0)[:, ::-1], axis=1)[:, ::-1] - axis0
    return d


def vectors(geo, frame, layer, *, limit=4100):
    """Read each relevant ODbL site tile once and project its local vectors."""
    origin, forward, right, span = basis(frame[0], frame[1])
    # The surveyed raster has its own broad horizon. Only build geometry in
    # the local departure corridor, with satellite colour carrying the rest.
    bounds = np.array([[-2350.0, -2240.0], [-2350.0, 2240.0], [8680.0, 2240.0], [8680.0, -2240.0]])
    lon, lat, _ = coordinates(frame[0], frame[1], frame[3], bounds[:, 0], bounds[:, 1])
    groups = []
    for i in range(math.floor(lon.min() * 10), math.floor(lon.max() * 10) + 1):
        for j in range(math.floor(lat.min() * 10), math.floor(lat.max() * 10) + 1):
            source = geo / "2" / f"{i}_{j}.{layer}.bin"
            if not source.exists():
                continue
            raw = np.fromfile(source, "<u2")
            count = int(raw[0]) + (int(raw[1]) << 16)
            if not count:
                continue
            offset = 2
            starts = np.empty(count, dtype=np.int64)
            for k in range(count):
                starts[k] = offset
                offset += 2 + 2 * int(raw[offset + 1])
            assert offset == len(raw)
            points = raw[2:].reshape((-1, 2))
            mask = np.ones(len(points), dtype=bool)
            mask[starts // 2 - 1] = False
            degrees = (points[mask] * (1.2 / 65535) - 0.1 + (i, j)) * 0.1
            a, b = np.radians(degrees).T
            normal = np.column_stack([np.cos(a) * np.cos(b), np.sin(a) * np.cos(b), np.sin(b)])
            delta = (normal - origin) * EARTH
            x = delta @ forward - (span - frame[3]) * 0.5
            y = delta @ right
            n = raw[starts + 1].astype(np.int64)
            tags = raw[starts]
            idx = np.cumsum(n) - n
            vx, vy = np.diff(x, append=x[-1]), np.diff(y, append=y[-1])
            ends = idx + n - 1
            if layer == "buildings":
                # Most roofs are rectangular. Fit a rotated rectangle in
                # the direction of the longest wall, preserving its scale.
                vx[ends] = x[idx] - x[ends]
                vy[ends] = y[idx] - y[ends]
                side = vx * vx + vy * vy

                def repeat(a):
                    return np.repeat(a, n)

                choose = np.minimum.reduceat(
                    np.where(side == repeat(np.maximum.reduceat(side, idx)), np.arange(len(x)), len(x)), idx
                )
                angle = np.arctan2(vy[choose], vx[choose])
                c, s = np.cos(angle), np.sin(angle)
                u = x * repeat(c) + y * repeat(s)
                v = y * repeat(c) - x * repeat(s)

                def extent(a):
                    lo, hi = np.minimum.reduceat(a, idx), np.maximum.reduceat(a, idx)
                    return 0.5 * (lo + hi), hi - lo

                cu, w = extent(u)
                cv, d = extent(v)
                X, Y = cu * c - cv * s, cu * s + cv * c
                good = (
                    (w > 3) & (d > 3) & (w < 170) & (d < 130) & (X > -1760) & (X < 8080) & (np.abs(Y) < 1990)
                )
                groups.append(np.column_stack([X, Y, w, d, np.degrees(angle), tags >> 8])[good])
            else:
                kind = tags & 255
                width = np.where(
                    tags >> 8, tags >> 8, np.take([3, 14, 11, 9, 8, 7, 5, 4, 3, 2, 4], kind, mode="clip")
                )
                use = np.repeat((kind <= 8), n)
                use[ends] = False
                use &= (
                    (np.abs(y) < 2020)
                    & (x > -1780)
                    & (x < 8100)
                    & (vx * vx + vy * vy > 0.25)
                    & (vx * vx + vy * vy < 900**2)
                )
                groups.append(np.column_stack([x, y, x + vx, y + vy, np.repeat(width, n)])[use])
    all_records = np.concatenate(groups)
    if layer == "buildings":
        # Keep a bounded, deterministic working set on unified memory.
        X, Y, w, d, angle, height = all_records.T
        near = np.maximum(0, np.abs(X - 4020) - 3300)
        weight = w * d / (1.0 + (Y / 890) ** 2 + (near / 1650) ** 2)
        all_records = all_records[np.argsort(-weight, kind="stable")[:limit]]
    return all_records.astype("<f4")


def bake(geo, out, name, frame):
    x, y = CENTRE + axis(NEAR_X), axis(NEAR_Y)
    lon, lat, span = coordinates(frame[0], frame[1], frame[3], x[None, :], y[:, None])
    info = json.loads((geo / "index.json").read_text())
    h, rgb, cover, used = read_layers(geo, info["levels"], lon, lat)
    # DEM sea level, not a blanket water-class exclusion: reservoirs and rivers
    # in the interior have banks and surfaces well above zero.
    land = h > 0.0
    coast = distance(land, x, y) - distance(~land, x, y)
    row = len(y) // 2
    on_runway = (x >= 0.0) & (x <= span)
    if not land[row, on_runway].all():
        raise ValueError("Water on surveyed centreline")
    points = np.empty(h.shape, dtype=[("z", "<i2"), ("shore", "i1"), ("rgb", "u1", (3,)), ("cover", "u1")])
    points["z"] = np.clip(np.rint(h * 4), -32768, 32767)
    points["shore"] = np.clip(np.rint(coast / 8), -127, 127)
    points["rgb"] = rgb
    points["cover"] = cover
    houses = vectors(geo, frame, "buildings")
    roads = vectors(geo, frame, "roads")
    print(f"{len(houses)} building rectangles, {len(roads)} road segments")
    header = struct.pack("<4sHHffII", b"WFT2", len(x), len(y), frame[2], span, len(houses), len(roads))
    if not (np.isfinite(houses).all() and np.isfinite(roads).all()):
        raise ValueError("Non-finite map coordinate")
    if len(houses) > 5000 or len(roads) > 18000:
        raise ValueError("Map exceeds the engine's limits")
    raw = points.tobytes() + houses.tobytes() + roads.tobytes()
    encoded = zlib.compress(raw, level=7)
    assert zlib.decompress(encoded) == raw
    (out / (name + ".wft")).write_bytes(header + encoded)
    print(f"{name} {len(encoded):,} bytes, {span:.1f} m runway, source samples per level {used}")
    print(
        "  field profile",
        [
            (int(px), float(h[row, np.argmin(abs(x - px))]))
            for px in (
                -4400,
                -200,
                0,
                800,
                1300,
                2200,
                2600,
                3000,
                3400,
                3800,
                4400,
                5000,
                5600,
                8800,
                12000,
            )
        ],
    )


def check(out, name, field):
    """Check the compressed landscape, coastal datum and protected strips."""
    data = (out / (name + ".wft")).read_bytes()
    magic, w, rows, datum, span, nb, nr = struct.unpack_from("<4sHHffII", data)
    x, y = CENTRE + axis(NEAR_X), axis(NEAR_Y)
    assert (magic, w, rows) == (b"WFT2", len(x), len(y))
    raw = zlib.decompress(data[24:])
    assert len(raw) == 7 * w * rows + 24 * nb + 20 * nr
    assert abs(datum - field[2]) < 0.01 and abs(span - basis(*field[:2])[3]) < 0.01
    heights = np.ndarray((rows, w), dtype="<i2", buffer=raw, strides=(w * 7, 7)) * 0.25
    coast = np.ndarray((rows, w), dtype="i1", offset=2, buffer=raw, strides=(w * 7, 7)) * 8.0
    for center in (0.0, -550.0) if name == "Andersen" else (0.0,):
        active = (abs(y[:, None] - center) < 42) & (x[None, :] > -40) & (x[None, :] < field[3] + 56)
        assert np.all(heights[active] > 0) and np.all(coast[active] >= (90 if name == "Bautista" else 125))
    assert np.isfinite(np.frombuffer(raw, dtype="<f4", offset=7 * w * rows)).all()
    print(f"{name}  {w} x {rows} land and water samples, {nb} footprints, {nr} road segments")


def main():
    p = argparse.ArgumentParser(description=__doc__)
    source = p.add_mutually_exclusive_group(required=True)
    source.add_argument("--geo", type=Path)
    source.add_argument("--check", action="store_true", help="Validate the packaged grids without rebaking.")
    p.add_argument("--out", type=Path, default=ROOT / "Content/Art/Relief")
    args = p.parse_args()
    if not args.check:
        args.out.mkdir(parents=True, exist_ok=True)
    for key, frame in FIELDS.items():
        if not args.check:
            bake(args.geo, args.out, key, frame)
        check(args.out, key, frame)


if __name__ == "__main__":
    main()

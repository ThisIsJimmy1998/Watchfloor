"""Bake the flight mesh from the packaged numeric survey. Run after bake.py.

Patches use the same addresses as geo-tiles.js but subdivision depends only on
survey coverage, never on the viewer, budget or arrival of a colour texture.
The unit here is one site grid interval (1/1600 degree). Integer coordinates
let adjacent sheets, including mixed-resolution edges, share identical samples.
"""
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image

from codec import decode_height

ASSETS = Path(__file__).resolve().parents[2] / "watchfloor/web/assets"
GEO = ASSETS / "geo"
WEST, SOUTH = 131072, -32768
GRID = 32
DEPTHS = (5, 7, 9)


def sheets(index):
    for level in sorted(index["levels"], key=lambda l: l["level"]):
        width = round(1600 / level["per"])
        for key, files in sorted(level["tiles"].items()):
            if "h" in files:
                x, y = map(int, key.split("_"))
                yield level["level"], key, files, x * width - WEST, y * width - SOUTH, width


def patches(sources):
    # A split always replaces the entire parent, even across a sheet boundary.
    leaves = set()
    for level, _, _, west, south, width in sources:
        target = DEPTHS[level]
        for z in range(DEPTHS[0], target + 1):
            size = GRID << (9 - z)
            for x in range(west // size, (west + width - 1) // size + 1):
                for y in range(south // size, (south + width - 1) // size + 1):
                    if z == DEPTHS[0]:
                        if level == 0:
                            leaves.add((z, x, y))
                    elif (z - 1, x // 2, y // 2) in leaves:
                        leaves.remove((z - 1, x // 2, y // 2))
                        leaves.update((z, (x & ~1) + i, (y & ~1) + j) for i in range(2) for j in range(2))
    return sorted(leaves)


def read(level, key, kind):
    with Image.open(GEO / str(level) / f"{key}.{kind}.webp") as sheet:
        return np.asarray(sheet.convert("RGB"))


def bake():
    sources = list(sheets(json.loads((GEO / "index.json").read_text())))
    keys = patches(sources)
    z, x, y = np.array(keys).T
    step = 1 << (9 - z)
    left, bottom = x * GRID * step, y * GRID * step
    right, top = left + GRID * step, bottom + GRID * step
    heights = np.zeros((len(keys), 33, 33), dtype=np.uint16)
    colours = np.zeros_like(heights)
    axis = np.arange(33)
    for level, key, files, west, south, width in sources:
        ix = np.flatnonzero((right >= west) & (left <= west + width) & (top >= south) & (bottom <= south + width))
        if not ix.size:
            raise ValueError(f"Uncovered survey sheet {level}/{key}")
        u = left[ix, None, None] - west + step[ix, None, None] * axis
        v = south + width - top[ix, None, None] + step[ix, None, None] * axis[:, None]
        valid = (u >= 0) & (u <= width) & (v >= 0) & (v <= width)
        u, v = np.clip(u / width, 0, 1), np.clip(v / width, 0, 1)
        h = decode_height(read(level, key, "height"))
        cover = read(level, key, "cover")[:, :, 0] if "k" in files else None
        # Match geo-worker.js on shallow reefs. Some coarse sheets report
        # peaks of more than 100 m in cells entirely surrounded by sea.
        if level == 0 and cover is not None:
            sea = np.pad(cover == 0, 1, mode="edge")
            h[sea[1:, 1:] & sea[:-1, :-1] & (h > -2)] = -2
        a, b = u * (len(h) - 1), v * (len(h) - 1)
        i, j = np.minimum(a.astype(int), len(h) - 2), np.minimum(b.astype(int), len(h) - 2)
        a, b = a - i, b - j
        m = (h[j, i] * (1-a) + h[j, i+1] * a) * (1-b) + (h[j+1, i] * (1-a) + h[j+1, i+1] * a) * b

        def sample(data):
            n = len(data)
            return data[np.minimum((v*n).astype(int), n-1), np.minimum((u*n).astype(int), n-1)]

        water = np.isin(sample(cover), [0, 80]) if cover is not None else m <= 0
        # Zero represents ocean. On land retain quarter-metre heights and
        # a compact RGB565 undercoat until photographic detail arrives.
        code = np.where(water & (m < 2.2), 0, np.clip(np.rint(m * 4), 1, 65535))
        heights[ix] = np.where(valid, code, heights[ix])
        r, g, b = sample(read(level, key, "colour")).astype(np.uint16).transpose(3, 0, 1, 2)
        colours[ix] = np.where(valid, ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3), colours[ix])

    # Walk coarse to fine. Even a corner shared by four different patches
    # must take the same value on every side of a T junction.
    edges = {}
    for i in range(len(keys)):
        for px, py, dx, dy, row in ((left[i], top[i], 1, 0, heights[i, 0]),
                                    (left[i], bottom[i], 1, 0, heights[i, -1]),
                                    (left[i], top[i], 0, -1, heights[i, :, 0]),
                                    (right[i], top[i], 0, -1, heights[i, :, -1])):
            stride = step[i]
            def point(t):
                return int(px + dx*t), int(py + dy*t)
            for k in range(33):
                row[k] = edges.setdefault(point(k*stride), int(row[k]))
            if stride > 1:
                for k in range(32):
                    start, end = int(row[k]), int(row[k+1])
                    for j in range(1, stride):
                        edges.setdefault(point(k*stride+j), round(start + (end-start)*j/stride))
    land = np.flatnonzero(np.any(heights, axis=(1, 2)))
    if len(land) > 96 * (4096 // 33):
        raise ValueError("Flight mesh exceeds the 4096 pixel atlas limit")
    output = ASSETS / "relief.bin"
    temp = output.with_suffix(".tmp")
    with temp.open("wb") as out:
        out.write(struct.pack("<4sI", b"WFR1", len(land)))
        for i in land:
            out.write(struct.pack("<HHHH", *keys[i], int(heights[i].max())))
        out.write(np.stack([heights[land], colours[land]], axis=-1).astype("<u2").tobytes())
    temp.replace(output)
    print(f"{len(land)} land patches of {len(keys)} total")


if __name__ == "__main__":
    bake()

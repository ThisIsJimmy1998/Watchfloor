"""Prepare the three WFC1 vegetation grids from the WRI/Meta canopy estimates.

Run after the acquisition in Philippines/. Native files use metres above ground,
an EPSG:3857 pixel size of 1.194 m, and a zero value in clear areas. Sample each
4 m footprint at nine points in the *same* rotated local frame as the relief.
The upper quartile preserves individual crowns while rejecting isolated spikes.
Heights are estimates, not a census of stems, and do not change the terrain.

WFC1 stores the magic, columns, rows, left/top outer edges in metres, pitch and
field number as little-endian integers, followed by a zlib stream of unsigned
half-metre heights increasing along runway then to the right. All three products
derive from the WRI/Meta high-resolution tree canopy height maps v2 (CC BY 4.0).
"""
import argparse
from pathlib import Path
import struct
import zlib

import numpy as np

from terrain import ROOT, FIELDS

HEADER = struct.Struct('<4sHHhhHH')
OUT = ROOT / 'Content/Art/Relief'
LEFT, TOP, PITCH = -2100, -2880, 4
ROWS = 1440
COLUMNS = {'Basa': 3164, 'Bautista': 1414, 'Andersen': 2056}


def bake(name, source):
    from survey import project
    path = source / f'{name}-CHM.tif'
    cols = COLUMNS[name]
    grid = np.empty((ROWS, cols), dtype='u1')
    x = LEFT + (np.arange(3*cols) + .5) * (PITCH / 3)
    # Limit memory even with a rotated or large input raster.
    for start in range(0, ROWS, 120):
        y = TOP + (start + (np.arange(360) + .5) / 3) * PITCH
        h = project(name, path, x, y, fill=255)
        if not np.isfinite(h).all() or np.any((h < 0) | (h > 96)):
            raise ValueError(f'{name}: missing or invalid source height')
        block = h.reshape(120, 3, cols, 3).transpose(0, 2, 1, 3).reshape(120, cols, 9)
        block.partition(6, axis=-1)
        grid[start:start+120] = np.rint(block[..., 6] * 2)
    header = HEADER.pack(b'WFC1', cols, ROWS, LEFT, TOP, PITCH, list(FIELDS).index(name))
    compressed = zlib.compress(grid.tobytes(), 9)
    assert zlib.decompress(compressed) == grid.tobytes()
    (OUT / (name + '.wfc')).write_bytes(header + compressed)


def check(name):
    data = (OUT / (name + '.wfc')).read_bytes()
    cols = COLUMNS[name]
    assert HEADER.unpack_from(data) == (b'WFC1', cols, ROWS, LEFT, TOP, PITCH, list(FIELDS).index(name))
    grid = np.frombuffer(zlib.decompress(data[HEADER.size:]), dtype='u1').reshape(ROWS, cols)
    assert 30 < grid.max() < 192
    # Check registration independently on all four runways. The clear centre
    # must be distinct from the occupied landscape beyond the airport boundary.
    x = LEFT + (np.arange(cols) + .5) * PITCH
    y = TOP + (np.arange(ROWS) + .5) * PITCH
    for centre in ([0, -550] if name == 'Andersen' else [0]):
        lane = grid[np.ix_(np.abs(y-centre) < 15, (x > 300) & (x < FIELDS[name][3]-200))]
        assert (lane >= 6).mean() < .01, f'{name} canopy on the runway'
    coverage = (grid >= 6).mean()
    assert .05 < coverage < .60
    print(f'{name}: {cols} x {ROWS}, {coverage:.1%} above 3 m, {len(data):,} bytes', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, help='directory containing {name}-CHM.tif')
    args = parser.parse_args()
    for field in FIELDS:
        if args.source:
            bake(field, args.source)
        check(field)

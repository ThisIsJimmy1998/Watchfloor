"""Bake the detached southwestern Batanes relief from the archived game rasters.

Read 4242bba's geo tiles offline, using the same frame and WFL1 encoding as
locations.py. See ATTRIBUTION.md for the Copernicus DEM and colour credits.
No shoreline vectors, exercise data or desktop imagery enter this asset.
"""
import argparse
import json
from pathlib import Path
import struct
import zlib

import numpy as np
from locations import PLACES
from terrain import ROOT, read_layers


def bake(geo):
    # One 36 m sample spans about 1.6 px at the default 900p overview.
    # Keep whole islands inside a collar of water for the coast filter.
    step = 36
    x = np.arange(-19800, -6750, step)
    y = np.arange(9720, 21600, step)
    _, lon, lat, bearing, *_ = next(row for row in PLACES if row[0] == 'batanes')
    assert bearing == 90
    u, v = np.meshgrid(lon + x/(111195*np.cos(np.radians(lat))), lat - y/111195)
    levels = json.loads((geo/'index.json').read_text())['levels']
    h, rgb, _, used = read_layers(geo, levels, u, v)
    # The land mesh clamps its submerged edge to 5 m below sea level.
    # Water uses another material, so discard unused submerged RGB.
    posts = np.zeros(h.shape, dtype=[('z', '<i2'), ('rgb', 'u1', 3)])
    assert h.max() < 500
    posts['z'] = np.maximum(-20, np.rint(4*h))
    dry = posts['z'] > 0
    assert not (dry[[0,1,-2,-1]].any() or dry[:,[0,1,-2,-1]].any())
    # Coarser fallback tiles may contribute open water only.
    detail = levels[2]
    keys = (np.floor(u[dry]*detail['per']).astype(int)*1000 +
            np.floor(v[dry]*detail['per']).astype(int))
    for key in np.unique(keys):
        i, j = divmod(key, 1000)
        layers = detail['tiles'].get(f'{i}_{j}', '')
        assert 'h' in layers and 'c' in layers
    posts['rgb'][dry] = rgb[dry]
    header = struct.pack('<4sHHiii', b'WFL1', len(x), len(y), x[0], y[0], step)
    print(f'Batanes southwest {len(x)} x {len(y)}, {dry.sum()} dry posts, levels {used}')
    return header + zlib.compress(posts.tobytes(), 7)


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--geo', type=Path, default=ROOT/'Saved/GeoInputs/watchfloor/web/assets/geo')
    cli.add_argument('--out', type=Path, default=ROOT/'Content/Art/Localities/batanes-south.wft')
    args = cli.parse_args()
    data = bake(args.geo)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_bytes(data)
    print(args.out, len(data), 'bytes')

"""Check the two Batanes land grids, the review camera and optionally Menu-37."""
import argparse
import json
from pathlib import Path
import re
import struct
import sys
import zlib

import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT/'Content/Art/Localities'
sys.path.insert(0, str(ROOT/'Tools/Geography'))
from compare import coast_views
from terrain import read_layers


def grid(name, expected):
    buf = (ART/(name+'.wft')).read_bytes()
    assert struct.unpack_from('<4sHHiii', buf) == (b'WFL1', *expected)
    w, h, x, y, d = expected
    stream = zlib.decompressobj()
    raw = stream.decompress(buf[20:], 5*w*h + 1)
    assert len(raw) == 5*w*h and stream.eof and not stream.unused_data
    a = np.frombuffer(raw, [('h','<i2'), ('rgb','u1',3)]).reshape(h,w)
    dry = a['h'] > 0
    assert not (dry[[0,1,-2,-1]].any() or dry[:,[0,1,-2,-1]].any())
    return x+d*np.arange(w), y+d*np.arange(h), a['h']*.25, a['rgb']


def station():
    text = (ROOT/'Source/Watchfloor/World/ReviewCoasts.h').read_text()
    match = re.search(r'\{TEXT\("Batanes"\),([0-9.,-]+)\}', text)
    x, y, span = map(float, match[1].split(','))
    _, lon, lat, _, width = next(v for v in coast_views() if v[0] == 'Batanes')
    east = (lon-121.959)*111195*np.cos(np.radians(20.448))
    south = (20.448-lat)*111195
    np.testing.assert_allclose([x,y,span], [east,south,width], rtol=0., atol=1.e-5)
    assert span/1.3 == 15600
    return x, y, span


def project(grid, view, w, h):
    x, y, z, _ = grid
    j, i = np.where(z>0)
    cx, cy, span = view
    width = span*max(1., w/h)
    f = (w/width)/(1.-z[j,i]/(.68*width))
    return (x[i]-cx)*f + .5*w, (y[j]-cy)*f + .5*h


def source(grid, geo):
    x, y, z, rgb = grid
    scale = np.array([111195*np.cos(np.radians(20.448)), -111195.])
    lon, lat = np.meshgrid(121.959+x/scale[0], 20.448+y/scale[1])
    # Every dry sample must match the highest local level in isolation.
    dry = z > 0
    levels = json.loads((geo/'index.json').read_text())['levels']
    dem, colour, _, used = read_layers(geo, levels, lon, lat)
    assert np.array_equal(z*4, np.maximum(-20, np.rint(4*dem)))
    _, fine, _, fine_used = read_layers(geo, [levels[2]], lon[dry], lat[dry])
    assert fine_used == {2:int(dry.sum())}
    assert np.array_equal(rgb[dry], fine) and np.array_equal(colour[dry], fine)
    # Independent ODbL check of sub-cell registration. Measure distances
    # to sign-changing edge midpoints in local metres, before surf shading.
    layer = json.loads((geo/'areas/batanes.json').read_text())
    coast = []
    for row in layer['features']:
        if row['k'] != 'coast':
            continue
        ll = np.asarray(row['p']).reshape(-1,2)*1.e-6 + layer['origin']
        xy = (ll-[121.959,20.448])*scale
        if np.all((xy >= [x[0],y[0]]) & (xy <= [x[-1],y[-1]])):
            coast.append(xy)
    points = np.concatenate(coast)
    j, i = np.where(dry[:,1:] != dry[:,:-1])
    k, l = np.where(dry[1:] != dry[:-1])
    edges = np.column_stack((np.r_[x[i]+18,x[l]], np.r_[y[j],y[k]+18]))
    err = cKDTree(edges).query(points)[0]
    med, p95 = np.percentile(err, [50,95])
    assert len(points) == 1113 and med < 19 and p95 < 45
    print(f'{used} input samples. {len(points)} shoreline points, median {med:.1f} m, P95 {p95:.1f} m.')


def frame(run, batan, sw, view):
    # North-up daylight review only. A dense projected footprint and an
    # inset test region avoid assuming any exact lighting or TAA sample.
    with Image.open(run/'Menu-37.png') as image:
        w, h = image.size
        assert (w,h) == (1600,900)
        _, green, blue = np.asarray(image.convert('RGB'), np.int16).transpose(2,0,1)
    def footprint(tile):
        x, y = (p.astype(int) for p in project(tile,view,w,h))
        inside = (x>=0) & (x<w) & (y>=0) & (y<h)
        mask = np.zeros((h,w),bool)
        mask[y[inside],x[inside]] = True
        return ndimage.minimum_filter(ndimage.maximum_filter(mask,7),7)
    island, extra = footprint(batan), footprint(sw)
    valid = np.ones_like(island)
    valid[:70] = False
    valid[824:884] = False
    expected = island | extra
    seen = (green-blue>15) & (green>50)
    iou = (expected & valid & seen).sum()/((expected|seen) & valid).sum()
    core = ndimage.minimum_filter(extra,9) & valid
    west = np.arange(w)[None,:] < 120
    shares = [seen[core & side].mean() for side in (west, ~west)]
    print(f'Menu-37 land IoU {iou:.3f}, west and central background green fractions {np.round(shares,3)}')
    assert iou > .84 and min(shares) > .50, 'misregistered overview or missing southwest land'
    assert seen[-1,550:1050].sum() < 10, 'southern cape still clipped'


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--geo', type=Path)
    cli.add_argument('--menu', type=Path)
    args = cli.parse_args()
    batan = grid('batanes', (582,667,-6500,-5800,27))
    sw = grid('batanes-south', (363,330,-19800,9720,36))
    assert sw[0][-1] < batan[0][0] and sw[0][-1] < -6500
    assert (batan[2]>0).sum() == 98960
    dry = sw[2] > 0
    labels, _ = ndimage.label(dry, np.ones((3,3)))
    assert sorted(np.bincount(labels.ravel())[1:]) == [1,653,4858,26472]
    assert sw[2].max() == 343.5 and not sw[3][~dry].any()
    view = station()
    for w, h in ((1600,900), (3840,2160), (1024,768), (2560,1080), (900,1600)):
        px, py = project(batan,view,w,h)
        scale = min(w/1440,h/900)
        assert min(px.min(), w-px.max()) > 16*scale
        assert py.min() > 75*scale and py.max() < h-89*scale
    print(f'Batan clears both control strips on 5 displays. Southwest dry area {dry.sum()*.036**2:.2f} km².')
    if args.geo:
        source(sw,args.geo)
    if args.menu:
        frame(args.menu,batan,sw,view)


if __name__ == '__main__':
    main()

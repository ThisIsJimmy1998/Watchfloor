"""Bake additional Overture and OSM roof footprints for the Philippine flight corridors.

WFI1 stores a second tier of houses in the same metre frame as WFT2. Reuse
the original ordering and omit all primary footprints, even those concealed
by authored airfield buildings. The derived database is ODbL 1.0.
"""
from pathlib import Path
from math import cos, sin, radians, floor
import argparse
import struct
import zlib

import numpy as np
from terrain import ROOT, FIELDS, vectors

OUT = ROOT / 'Content/Art/Relief'
NAMES = ('Basa', 'Bautista')
LIMIT = 8200
HEADER = struct.Struct('<4sII')


def primary(name):
    src = (OUT / (name + '.wft')).read_bytes()
    magic, w, h, _, _, n, _ = struct.unpack_from('<4sHHffII', src)
    assert magic == b'WFT2' and n == 4100
    return np.frombuffer(zlib.decompress(src[24:]), '<f4', offset=w*h*7, count=n*6).reshape(-1,6)


def separated(rows, n_primary):
    """Greedy priority order. Keep primary roofs and reject intersecting additions.

    Use all bins touched by each bounding box. Two roofs only overlap if
    their projections overlap along both axes of both oriented rectangles.
    """
    bins = {}
    for i, (x, y, width, depth, yaw, _) in enumerate(rows.tolist()):
        a, b = width * .5, depth * .5
        c, s = cos(radians(yaw)), sin(radians(yaw))
        rx, ry = abs(c)*a + abs(s)*b, abs(c)*b + abs(s)*a
        cells = [(u,v) for u in range(floor((x-rx)/24), floor((x+rx)/24)+1)
                       for v in range(floor((y-ry)/24), floor((y+ry)/24)+1)]
        if i >= n_primary:
            for px, py, pc, ps, pa, pb in (p for k in cells for p in bins.get(k, ())):
                dx, dy = x-px, y-py
                ca, sa = abs(pc*c+ps*s), abs(pc*s-ps*c)
                if (abs(c*dx+s*dy) < a + ca*pa + sa*pb and
                    abs(c*dy-s*dx) < b + ca*pb + sa*pa and
                    abs(pc*dx+ps*dy) < pa + ca*a + sa*b and
                    abs(pc*dy-ps*dx) < pb + ca*b + sa*a):
                    break
            else:
                yield i
                for k in cells:
                    bins.setdefault(k, []).append((x,y,c,s,a,b))
            continue
        for k in cells:
            bins.setdefault(k, []).append((x,y,c,s,a,b))


def bake(name, geo):
    from itertools import islice
    houses = vectors(geo, FIELDS[name], 'buildings', limit=None)
    base = primary(name)
    assert np.array_equal(base, houses[:len(base)]), 'Rebuild the base relief from the same vector tiles first'
    extra = houses[len(base):]
    x,y,w,d = extra.T[:4]
    # Remove the graded runway footprint. Rank by apparent roof size and
    # distance to the airborne portion of the camera path.
    keep = (abs(y)>108.) | (x< -110.) | (x>FIELDS[name][-1]+110.)
    rank = (w*d)**.40 / (1.+(y/850.)**2+(np.maximum(0.,abs(x-3620.)-2100.)/1520.)**2)
    indices = np.flatnonzero(keep)
    indices = indices[np.argsort(-rank[indices],kind='stable')]
    candidates = np.concatenate((base, extra[indices]))
    rows = candidates[list(islice(separated(candidates,len(base)),LIMIT))]
    assert len(rows) == LIMIT, (name, len(rows))
    header=HEADER.pack(b'WFI1',NAMES.index(name),len(rows))
    (OUT/(name+'.wfi')).write_bytes(header+zlib.compress(rows.tobytes(),9))


def check(name):
    data=(OUT/(name+'.wfi')).read_bytes()
    magic,index,n=HEADER.unpack_from(data)
    assert magic==b'WFI1' and index==NAMES.index(name) and 0<n<=LIMIT
    rows=np.frombuffer(zlib.decompress(data[HEADER.size:]),'<f4').reshape(n,6)
    x,y,w,d,angle,height=rows.T
    assert np.isfinite(rows).all() and np.all((x>-1760)&(x<8080)&(abs(y)<1990))
    assert np.all((w>3)&(d>3)&(w<170)&(d<130)&(abs(angle)<=180)&(height>=0))
    assert np.all((abs(y)>108.)|(x< -110.)|(x>FIELDS[name][-1]+110.))
    coords={tuple(a) for a in rows[:,:2]}
    assert len(coords)==n and coords.isdisjoint(map(tuple,primary(name)[:,:2]))
    base = primary(name)
    assert sum(1 for _ in separated(np.concatenate((base,rows)), len(base))) == n
    print(f'{name}: {n:,} secondary roofs, free of intersections with primary and secondary roofs.')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bake',action='store_true')
    args=parser.parse_args()
    for name in NAMES:
        if args.bake: bake(name,ROOT/'Saved/GeoInputs/watchfloor/web/assets/geo')
        check(name)

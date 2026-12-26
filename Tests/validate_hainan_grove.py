"""Verify WFG1 positions, height sources, clearances and woodland transitions."""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np
from scipy.spatial import cKDTree

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from hainan_grove import STEM,LOCAL,SITES,clear,terrain,lonlat,heights


def check(name,base,canopy):
    zone,site,(l,t,r,b) = SITES[name]
    d = (base/(name+'.wfg')).read_bytes()
    magic,key,n = struct.unpack_from('<4sII',d)
    assert magic==b'WFG1' and key==zone and 10000<n<=56000
    stream = zlib.decompressobj()
    raw = stream.decompress(d[12:],n*6+1)
    assert stream.eof and not stream.unused_data and len(raw)==6*n
    v = np.frombuffer(raw,STEM)
    assert v['species'].max()<=2 and v['height'].min()>=33 and v['height'].max()<=190
    x,y = v['x']*.25,v['y']*.25
    assert x.min()>l+4 and x.max()<r-4 and y.min()>t+4 and y.max()<b-4
    z,s,dry = terrain(name)(x,y)
    assert dry.all() and z.min()>4.5 and s.max()<1.08
    assert clear(name,x,y).all()
    assert not cKDTree(np.column_stack((x,y))).query_pairs(5.49)
    beyond = (x< -1420)|(x>2550)|(y< -1950)|(y>1520)
    assert beyond.mean()>.15
    if canopy:
        ch = heights(canopy/(site+'-CHM.tif'),lonlat(name,x,y))
        assert ch.min()>=3.3 and ch.max()<35.
        assert np.array_equal(np.rint(np.minimum(19.,ch)*10.),v['height'])
    print(name,n,'trees,',beyond.sum(),'beyond old scatter bounds, all mapped access clear')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=LOCAL)
    p.add_argument('--canopy',type=Path)
    args = p.parse_args()
    for site in SITES:
        check(site,args.base,args.canopy)

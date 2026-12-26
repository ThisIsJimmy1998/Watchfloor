"""Map harbour trees from Meta/WRI CHMv2 on the existing WFL1 relief.

Use Yulin-CHM.tif and Yalong-CHM.tif from Tools/Geography/Philippines/canopy.py.
WorldCover, GLO-30, OSM and Overture are credited in ATTRIBUTION.md.
WFG1 holds local quarter-metre XY, canopy height
in decimetres, and broadleaf species. This is illustrative scenery only.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np
import pyproj
import rasterio
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from hainan import LOCAL,clearance,terrain,smooth
from survey import GEO,levels,lonlat,read_layers

STEM = np.dtype([('x','<i2'),('y','<i2'),('height','u1'),('species','u1')])
SITES = {'yulin': (1,'Yulin',(-4110,-3270,4170,3520)), 'yulin-west': (5,'Yalong',(-3180,-2870,3440,3360))}


def clear(name,x,y):
    zone,_,(l,t,r,b) = SITES[name]
    if zone == 1:
        reserved = (x>-285)&(x<965)&(.425*x-y>460)&(.425*x-y<972)
    else:
        reserved = ((x>-570)&(x<27)&(y>-128)&(y<1060))|((x>-180)&(x<636)&(y< -219)&(y> -736))
    # The existing yard, wall and road masks include a root buffer.
    blocked = clearance(name,l,t,r-l,b-t)
    i,j = np.rint(x-l).astype(int),np.rint(y-t).astype(int)
    for dx,dy in ((0,0),(3,0),(-3,0),(0,3),(0,-3),(2,2),(2,-2),(-2,2),(-2,-2)):
        reserved |= blocked[j+dy,i+dx]
    # Exclude previously placed understory in the cuts behind both piers.
    data = (LOCAL/(name+'.wfh')).read_bytes()
    count = struct.unpack_from('<I',data,16)[0]
    cut = np.frombuffer(zlib.decompress(data[20:]),STEM,count=count)
    trees = np.column_stack((cut['x'],cut['y']))*.25
    return ~reserved & (cKDTree(trees).query(np.column_stack((x,y)),distance_upper_bound=5.)[0]>=5.)


def heights(src,coords):
    with rasterio.open(src) as ds:
        tr = pyproj.Transformer.from_crs(4326,ds.crs,always_xy=True)
        u,v = ~ds.transform * tr.transform(*coords)
        assert min(u)>1 and min(v)>1 and max(u)<ds.width-1 and max(v)<ds.height-1
        return ndi.map_coordinates(ds.read(1),(v-.5,u-.5),order=1,output='f4')


def bake(name,source,out):
    zone,site,(l,t,r,b) = SITES[name]
    rng = np.random.default_rng(17255+zone)
    # Jitter independently of the camera and mission seed. Elevations and
    # vegetation support are evaluated at the final quantized stem positions.
    count = round((r-l)*(b-t)/72)
    x = rng.integers(4*l+48,4*r-48,count)*.25
    y = rng.integers(4*t+48,4*b-48,count)*.25
    z,slope,dry = terrain(name)(x,y)
    use = dry & (z>4.5) & (slope<1.08)
    x,y,slope = x[use],y[use],slope[use]
    coords = lonlat(name,x,y)
    ch = heights(source/(site+'-CHM.tif'),coords)
    _,rgb,cover,_ = read_layers(GEO,levels(),*coords)
    green = rgb[:,1].astype(float)-.65*rgb[:,0]-.35*rgb[:,2]
    forest = (cover==10)|(cover==95)
    verge = ((cover==30)|(cover==20)|(cover==40))&(green>6.)&(ch>5.)
    support = (forest|verge)&(ch>=3.3)&(ch<35.)&(green>-.5)&clear(name,x,y)
    # Crown density follows the measured canopy patches. A broad irregular
    # transition keeps the same instance budget without a rectangular border.
    centre = (520.,-300.) if zone==1 else (130.,-100.)
    distance = np.hypot(.89*(x-centre[0]),y-centre[1])
    edge = np.minimum.reduce((x-l,r-x,y-t,b-y))
    noise = rng.normal(size=(30,32))
    cloud = ndi.map_coordinates(noise,((y-t)/260.,(x-l)/275.),order=3)
    weight = (1.-smooth(760.,3270.,distance+cloud*177.))*smooth(0.,520.,edge)
    weight *= np.where(forest,1.,.39)*(.58+.42*smooth(3.,11.,ch))
    weight *= 1.-.65*smooth(.55,1.08,slope)
    use = support & (rng.random(len(x))<weight)
    x,y,ch = x[use],y[use],ch[use]
    # The pass is deliberately in random candidate order to retain low
    # uneven clusters and occasional gaps between mature trees.
    points = cKDTree(np.column_stack((x,y)))
    nearby = points.query_ball_tree(points,5.5)
    keep = np.ones(len(x),bool)
    for i,neighbors in enumerate(nearby):
        if keep[i]:
            keep[neighbors] = False
            keep[i] = True
    x,y,ch = x[keep],y[keep],ch[keep]
    records = np.empty(len(x),STEM)
    records['x'],records['y'] = x*4.,y*4.
    records['height'] = np.rint(np.clip(ch,3.3,19.)*10.)
    records['species'] = rng.integers(0,3,len(x))
    assert 10000<len(records)<=56000
    encoded = struct.pack('<4sII',b'WFG1',zone,len(records))+zlib.compress(records.tobytes(),9)
    out.mkdir(exist_ok=True,parents=True)
    (out/(name+'.wfg')).write_bytes(encoded)
    print(name, len(records),'trees',len(encoded),'bytes, heights',np.percentile(ch,[0,25,50,75,100]),
          'outside old rectangle',np.sum((x< -1420)|(x>2550)|(y< -1950)|(y>1520)),flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--canopy',type=Path,required=True)
    p.add_argument('--out',type=Path,default=LOCAL)
    args = p.parse_args()
    for place in SITES:
        bake(place,args.canopy,args.out)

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


def yulin_shade(records,out):
    """Combine mapped upper crowns with the old cut-bank mask, preserving stems."""
    # WFG1 contains the final tree coordinates after ground and street checks.
    # Reuse the existing one-metre WFH1 channel rather than allocating another
    # texture or stamping terrain during each camera transition.
    source = out/'yulin.wfh'
    if not source.is_file():
        source = LOCAL/'yulin.wfh'
    encoded = source.read_bytes()
    magic,x0,y0,nx,ny,n = struct.unpack('<4siiHHI',encoded[:20])
    assert (magic,x0,y0,nx,ny)==(b'WFH1',-576,-1472,2304,1728) and 0<n<15000
    raw = zlib.decompress(encoded[20:])
    offset = 6*n
    old = np.frombuffer(raw,dtype=np.uint8,offset=offset).reshape(ny,nx)
    cover = np.zeros((ny,nx),dtype=np.float32)
    for east,south,height,_ in records:
        x,y = float(east)*.25-x0-.5,float(south)*.25-y0-.5
        if x<0. or y<0. or x>=nx or y>=ny:
            continue
        # A broad crown casts a soft contact shadow. It has no fixed solar
        # direction, so the sun-driven shadows remain correct during replay.
        h = .1*height
        r = 2.42+.41*h
        i,k = max(0,int(x-r)),min(nx,int(x+r)+1)
        j,l = max(0,int(y-r)),min(ny,int(y+r)+1)
        d = ((np.arange(i,k)-x)**2+(np.arange(j,l)[:,None]-y)**2)/(r*r)
        cover[j:l,i:k] += np.maximum(0.,1.-d)**2*(31.+1.63*h)

    # Fade the broader contact tone into the bank's low folds. Sample the
    # actual relief and exclude water, graded yards and mapped road buffers.
    X,Y = np.meshgrid(x0+.5+np.arange(0,nx,4),y0+.5+np.arange(0,ny,4))
    z,_,dry = terrain('yulin')(X,Y)
    folded = np.maximum(ndi.gaussian_filter(z,5)-z,0.)
    mask = smooth(1.,4.5,z)*ndi.binary_erosion(dry&(z>1.),iterations=2)
    edge = np.minimum.reduce((X-x0,x0+nx-X,Y-y0,y0+ny-Y))
    mask *= smooth(2.,42.,edge)
    # Bilinear expansion shares the pixel origin of the four-metre samples.
    def expand(a):
        coord = np.indices((ny,nx),dtype=np.float32)*.25
        return ndi.map_coordinates(a,coord,order=1,mode='nearest',output=np.float32)
    blocked = clearance('yulin',x0,y0,nx,ny)
    room = ndi.distance_transform_edt(~blocked)
    envelope = expand(mask)*smooth(1.,4.,room)
    canopy = ndi.gaussian_filter(cover,7)
    contact = cover+.47*canopy+expand(18.*smooth(.15,4.,folded))*smooth(1.,11.,canopy)
    shade = 255-np.rint(np.minimum(98.,envelope*contact)).astype(np.uint8)
    # Minimum is idempotent when rebuilding the canopy independently.
    combined = np.minimum(shade,old)
    assert (combined[blocked]==old[blocked]).all() and combined.min()>=156
    payload = encoded[:20]+zlib.compress(raw[:offset]+combined.tobytes(),8)
    (out/'yulin.wfh').write_bytes(payload)
    print('yulin crown shading',np.count_nonzero(combined!=old),'changed pixels',len(payload),'bytes')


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
    if name=='yulin':
        yulin_shade(records,out)
    print(name, len(records),'trees',len(encoded),'bytes, heights',np.percentile(ch,[0,25,50,75,100]),
          'outside old rectangle',np.sum((x< -1420)|(x>2550)|(y< -1950)|(y>1520)),flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--canopy',type=Path,required=True)
    p.add_argument('--out',type=Path,default=LOCAL)
    args = p.parse_args()
    for place in SITES:
        bake(place,args.canopy,args.out)

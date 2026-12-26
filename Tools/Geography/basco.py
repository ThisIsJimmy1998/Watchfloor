"""Bake Batan Island scenery in the frame of batanes.wft, using only local files.

Derived roads, drainage and outlines © OpenStreetMap contributors and Overture
Maps Foundation, ODbL 1.0. Copernicus GLO-30, ESA WorldCover and Meta/WRI CHMv2
are credited separately in ATTRIBUTION.md. Hedgerows and roof forms are illustrative.
Run from the project root with the venv described in Tools/Geography/README.md.
"""
from pathlib import Path
import argparse
import json
import math
import struct
import sys
import zlib
from collections import defaultdict

import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path('Tools/Geography').resolve()))
from survey import GEO, ROOT, legacy, local, project

TILE = ROOT / 'Content/Art/Localities/batanes.wft'
MAGIC, W, H, X0, Y0, STEP = struct.unpack_from('<4sHHiii', TILE.read_bytes())
assert (MAGIC, W, H, X0, Y0, STEP) == (b'WFL1', 582, 667, -6500, -5800, 27)
Z = np.ndarray((H, W), '<i2', zlib.decompress(TILE.read_bytes()[20:]), strides=(W*5, 5))*.25 - 2.
# Disallow all cells that touch the coastal smoothing band.
DRY = ndimage.minimum_filter(Z, 3) > 0.
A = np.array([1704., -30.])
B = np.array([2715., -733.])
DIR = (B-A) / np.linalg.norm(B-A)
RIGHT = np.array([-DIR[1], DIR[0]])
LENGTH = np.linalg.norm(B-A)
AREA = json.loads((GEO / 'areas/batanes.json').read_text())
# Keep the high-density canopy in its old local frame. Roads and roof
# footprints span the western coast and both southern settlements too.
LEFT, TOP, NX, NY = -450, -4390, 6540, 7630
MAP_LEFT, MAP_WIDTH, MAP_HEIGHT = -5110, 11200, 15990


def height(x, y):
    a, b = (x-X0)/STEP, (y-Y0)/STEP
    i, j = np.floor(a).astype(int), np.floor(b).astype(int)
    a, b = a-i, b-j
    return (Z[j, i]*(1.-np.maximum(a,b)) + Z[j+1, i+1]*np.minimum(a,b) +
            Z[j, i+1]*np.maximum(a-b,0.) + Z[j+1, i]*np.maximum(b-a,0.))


def lines(layer):
    """Project the original 4242bba level-2 vectors to the Batanes tile."""
    for i, j in ((1219, 204), (1220, 204), (1219, 203)):
        path = GEO / '2' / f'{i}_{j}.{layer}.bin'
        if not path.exists():
            continue
        data = np.fromfile(path, '<u2')
        pos = 2
        for _ in range(int(data[0]) + 65536*int(data[1])):
            tag, n = map(int, data[pos:pos+2])
            pos += 2
            lon, lat = ((data[pos:pos+2*n].reshape(-1, 2)*(1.2/65535)-.1 + (i,j))*.1).T
            pos += 2*n
            yield np.stack(local('batanes', lon, lat), axis=1), tag
        assert pos == len(data)


def features(kind):
    for f in AREA['features']:
        if f['k'] == kind:
            lon, lat = (np.asarray(f['p']).reshape(-1, 2)*1.e-6+AREA['origin']).T
            yield np.stack(local('batanes', lon, lat), axis=1), f


def mask_xy(p):
    return (np.asarray(p) - [LEFT, TOP]).round().astype(int)


def street_xy(p):
    return (np.asarray(p) - [MAP_LEFT, TOP]).round().astype(int)


def clip(poly, a, b, c):
    """Clip a convex polygon to a single positive half-plane."""
    result = []
    x, y = poly[-1]
    d = a*x + b*y + c
    for u, v in poly:
        q = a*u + b*v + c
        if (d >= 0) != (q >= 0):
            t = d / (d-q)
            result.append((x+t*(u-x), y+t*(v-y)))
        if q >= 0:
            result.append((u, v))
        x, y, d = u, v, q
    return result


class Paving:
    """Intersect every ribbon with the WFT grid and its exact triangle diagonal."""
    def __init__(self):
        self.vertices = {}
        self.indices = []
        self.used = Image.new('L', (MAP_WIDTH, MAP_HEIGHT))
        self.mark = ImageDraw.Draw(self.used)
        self.streams = Image.new('L', (NX, NY))
        self.wet = ImageDraw.Draw(self.streams)

    def polygon(self, shape, style):
        xy = np.asarray(shape)
        u, v = ((xy - (X0, Y0)) / STEP).T
        for j in range(int(v.min()), int(v.max())+1):
            py = Y0 + j*STEP
            band = clip(shape, 0, 1, -py)
            if not band:
                continue
            band = clip(band, 0, -1, py+STEP)
            if not band:
                continue
            for i in range(int(u.min()), int(u.max())+1):
                if not DRY[j:j+2, i:i+2].all():
                    continue
                px = X0 + i*STEP
                # Shared east and south boundaries normally belong to the
                # next cell. Retain the dry cell's last representable metre
                # coordinate if the adjacent cell touches shoreline smoothing.
                east, south = px+STEP, py+STEP
                if Z[j-1:j+4,i-1:i+4].min()<=-2.:
                    east = float(np.nextafter(np.float32(east),np.float32(px)))
                    south = float(np.nextafter(np.float32(south),np.float32(py)))
                cell = clip(band, 1, 0, -px)
                if not cell:
                    continue
                cell = clip(cell, -1, 0, east)
                if cell and south<py+STEP:
                    cell = clip(cell, 0, -1, south)
                if not cell:
                    continue
                for k in (-1, 1):
                    piece = clip(cell, k, -k, k*(py-px))
                    if len(piece) < 3:
                        continue
                    # Merge shared edges to the precision of a float metre.
                    points = [(float(np.float32(a)), float(np.float32(b)), style) for a,b in piece]
                    ax, ay, _ = points[0]
                    for b,c in zip(points[1:], points[2:]):
                        area = (b[0]-ax)*(c[1]-ay)-(b[1]-ay)*(c[0]-ax)
                        if abs(area)<.00001:
                            continue
                        for p in (points[0],c,b) if area>0 else (points[0],b,c):
                            self.indices.append(self.vertices.setdefault(p, len(self.vertices)))

    def ribbon(self, a, b, width, style, overlap=.0):
        axis = b-a
        span = np.linalg.norm(axis)
        if span < .35:
            return
        along = axis/span
        side = np.array([-along[1], along[0]])*.5*width
        a = a - overlap*along
        b = b + overlap*along
        self.polygon([a-side, b-side, b+side, a+side], style)

    def town(self):
        for path, tag in lines('roads'):
            category = tag & 255
            if category > 8:
                continue
            width = np.clip((tag >> 8) or (3,14,11,9,8,7,5,4,3)[category],3.,8.)
            for a,b in zip(path, path[1:]):
                x,y = (a+b)*.5
                if not (-5000<x<5000 and -3730<y<11400) or np.linalg.norm(a-b)>700.:
                    continue
                if -38 < ((a+b)*.5-A)@DIR < LENGTH+38 and abs(((a+b)*.5-A)@RIGHT)<30.:
                    continue
                self.mark.line(street_xy([a,b]).ravel().tolist(), 255, width=int(width+3))
                self.ribbon(a, b, width, 1 if width>=6 else 0, .33*width)
        for path,_ in features('river'):
            for a,b in zip(path,path[1:]):
                x,y=(a+b)*.5
                if not (-5000<x<4300 and -2500<y<11400) or np.linalg.norm(a-b)>700.:
                    continue
                if -240<x<4300 and -2500<y<2720:
                    self.wet.line(mask_xy([a,b]).ravel().tolist(), 255, width=17)
                self.mark.line(street_xy([a,b]).ravel().tolist(), 255, width=5)
                self.ribbon(a,b,3.4,2,.9)

    def airfield(self):
        def at(x,y): return A+x*DIR+y*RIGHT
        # The existing endpoints and the original 29 m width are retained.
        self.ribbon(A,B,29.,3)
        for side in (-1.,1.):
            self.ribbon(at(4,13.4*side),at(LENGTH-4,13.4*side),.33,4)
        for x in np.arange(35.,LENGTH-48.,45.):
            self.ribbon(at(x,0),at(x+21,0),.8,4)
        for x in (7.,LENGTH-22.):
            for y in (-11.,-8.,-5.,-2.,2.,5.,8.,11.):
                self.ribbon(at(x,y),at(x+15.,y),1.34,4)
        for q, _ in features('apron'):
            if np.linalg.norm(q.mean(axis=0)-A)<250.:
                self.polygon(q,5)
                self.mark.polygon(street_xy(q).ravel().tolist(),255)
        for path,_ in features('taxiway'):
            if np.linalg.norm(path.mean(axis=0)-A)>250.:
                continue
            for a,b in zip(path,path[1:]):
                self.ribbon(a,b,14.,6,3.)
                self.mark.line(street_xy([a,b]).ravel().tolist(),255,width=18)
        self.mark.line(street_xy([at(-80.,0),at(LENGTH+80.,0)]).ravel().tolist(),255,width=128)


def houses(paving):
    """Fit the long axis of each mapped roof, retaining clear streets and eaves."""
    # Convert once and release the metre-resolution drawing surface before
    # making a writable occupancy grid.
    drawing = np.asarray(paving.used)
    del paving.mark, paving.used
    occupied = drawing.copy()
    del drawing
    lots = []
    for q,tag in lines('buildings'):
        x,y = q.mean(axis=0)
        if not (-5000<x<5000 and -3730<y<11400 and len(q)>=3):
            continue
        sides = np.roll(q,-1,axis=0)-q
        u = sides[np.argmax((sides**2).sum(axis=1))]
        n = np.linalg.norm(u)
        if n<3.:
            continue
        u = u/n
        v = np.array([-u[1],u[0]])
        xy = q @ np.stack([u,v],axis=1)
        centre = (xy.min(axis=0)+xy.max(axis=0))*.5
        c = u*centre[0]+v*centre[1]
        w,d = np.ptp(xy,axis=0)
        if 3.2<w<70 and 3.2<d<46:
            core = 0<x<4050 and -1620<y<2400
            lots.append((w*d,c,u,v,w,d,tag>>8,core))
    result = []
    # Preserve the original Basco roof order before admitting outer lots.
    for _, c,u,v,w,d,h,_ in sorted(lots,key=lambda lot:(not lot[-1],-lot[0])):
        # Sample the footprint corners, edge midpoints and centre.
        probes = c + np.array([a*u*w*.5+b*v*d*.5 for a in (-1,0,1) for b in (-1,0,1)])
        z = height(*probes.T)
        i,j = np.floor((probes-(X0,Y0))/STEP).astype(int).T
        if z.min()<2.8 or np.ptp(z)>3.8 or not all(DRY[j+b,i+a].all() for b in (0,1) for a in (0,1)):
            continue
        for shrink in (.95,.79):
            l,r = w*shrink,d*shrink
            if min(l,r)<3.:
                continue
            half = math.ceil(.5*math.hypot(l,r)+2.)
            x,y=street_xy(c)
            sub = occupied[y-half:y+half+1,x-half:x+half+1]
            xx,yy=np.meshgrid(np.arange(-half,half+1),np.arange(-half,half+1))
            inside = (abs(xx*u[0]+yy*u[1])<l*.5+.86)&(abs(xx*v[0]+yy*v[1])<r*.5+.86)
            if np.any(sub[inside]):
                continue
            sub[inside]=255
            result.append((*c,l,r,np.degrees(np.arctan2(u[1],u[0])),min(h,11)))
            break
    return np.array(result,dtype='<f4'),occupied


def vegetation(paving,streets,canopy):
    """Keep canopy and hedgerow positions separate from all paved ground."""
    occupied=streets[:NY,LEFT-MAP_LEFT:LEFT-MAP_LEFT+NX]
    rng=np.random.default_rng(40952)
    step=10
    x=np.arange(LEFT,LEFT+NX,step)
    y=np.arange(TOP,TOP+NY,step)
    cover=legacy('batanes',x,y)[2]
    high=project('batanes',canopy,x,y)
    # Classify open patches using the crown surface and DEM. Do not
    # extend parcel patterns onto exposed beach or the upper mountain.
    xx,yy=np.meshgrid(x,y)
    z=height(xx,yy)
    slope=np.hypot(*np.gradient(z,step))
    streams=np.asarray(paving.streams)
    openland=(ndimage.gaussian_filter(high,1.5)<3.8)&(slope<.34)&(z>8.)&(z<170.)
    plots=openland&np.isin(cover,[10,30,40])&((yy>555)|(xx>2390)|(yy< -860))
    plots |= (cover==40)&(z>8.)&(z<185.)
    for ring,f in features('landuse'):
        if f.get('use')!='farmland':
            continue
        layer=Image.new('L',(len(x),len(y)))
        ImageDraw.Draw(layer).polygon((mask_xy(ring)/step).ravel().tolist(),1)
        plots|=np.asarray(layer,dtype=bool)
    controls=np.zeros((H,W),dtype='u1')
    # Match the physical 27 m grid exactly, so the runtime only changes
    # land pigment and the existing crop material mask.
    a,b=np.meshgrid(X0+STEP*np.arange(W),Y0+STEP*np.arange(H))
    selected=(a>=x[0])&(a<=x[-1])&(b>=y[0])&(b<=y[-1])&DRY
    i=np.rint((a[selected]-LEFT)/step).astype(int)
    j=np.rint((b[selected]-TOP)/step).astype(int)
    mask=np.where(high[j,i]>=7.,2,0)
    mask[plots[j,i]]=1
    wide=ndimage.maximum_filter(streams[::5,::5],5)>0
    mask[wide[2*j,2*i]]=3
    mask[occupied[b[selected]-TOP,a[selected]-LEFT]!=0]=0
    controls[selected]=mask
    # Colour the farther slopes on the same 27 m grid. Use measured
    # tree height or mapped crop class, without extending the near-field
    # grove or its quarter-metre stem coordinates past their 8 km range.
    outer=DRY&~selected
    mapped=outer&(a>=MAP_LEFT)&(a<MAP_LEFT+MAP_WIDTH)&(b>=TOP)&(b<TOP+MAP_HEIGHT)
    xa,ya=a[0],b[:,0]
    sparse=project('batanes',canopy,xa,ya)
    land=legacy('batanes',xa,ya)[2]
    clear=outer.copy()
    clear[mapped]=streets[b[mapped]-TOP,a[mapped]-MAP_LEFT]==0
    paddocks=Image.new('L',(W,H))
    parcels=ImageDraw.Draw(paddocks)
    for ring,f in features('landuse'):
        if f.get('use')=='farmland':
            parcels.polygon(np.rint((ring-[X0,Y0])/STEP).astype(int).ravel().tolist(),1)
    farm=(land==40)|(np.asarray(paddocks)>0)
    rural=np.where(sparse[outer]>=7.,2,np.where(farm[outer],1,0))
    controls[outer]=np.where(clear[outer],rural,0)
    # Winding boundaries, visible in open fields between measured stands.
    u=xx*.84+yy*.54+64*np.sin(yy/173.)+39*np.sin(xx/139.)
    v=yy*.84-xx*.54+31*np.sin(xx/157.)+23*np.sin(yy/197.)
    edge=plots&((np.abs(np.mod(u+75.,150.)-75.)<6.)|
                (np.abs(np.mod(v+47.,94.)-47.)<5.))
    runoff=wide[::2,::2][:len(y),:len(x)]
    margin=np.minimum.reduce([xx-LEFT,LEFT+NX-xx,yy-TOP,TOP+NY-yy])
    chance=np.where(high>=8.,.31,np.where(high>=3.,.145,.013))
    chance=np.where(runoff,.64,np.where(edge,.78,chance))
    chance*=np.clip(margin/360.,0.,1.)
    candidates=(rng.random(chance.shape)<chance)&(slope<.88)&(z>6.)&(z<940.)
    j,i=np.where(candidates)
    px=xx[j,i]+rng.uniform(-3.1,3.1,len(i))
    py=yy[j,i]+rng.uniform(-3.1,3.1,len(i))
    p=np.rint(np.stack((px,py),axis=1)*4.).astype('<i2')
    px,py=p.T*.25
    col,row=mask_xy(np.stack((px,py),axis=1)).T
    ii=np.floor((px-X0)/STEP).astype(int)
    jj=np.floor((py-Y0)/STEP).astype(int)
    # Keep a small root ball clear of eaves, shoulders and the caps at
    # bends in the road network, including subpixel raster rounding.
    valid=(height(px,py)>5.)
    for a in range(-3,4):
        for b in range(-3,4):
            valid &= occupied[row+a,col+b]==0
    for a in (0,1):
        for b in (0,1):
            valid &= DRY[jj+a,ii+b]
    ht=np.where(edge[j,i],rng.uniform(1.7,3.2,len(i)),np.clip(high[j,i],2.1,18.))
    ht=np.where(runoff[j,i],np.maximum(ht,4.),ht)
    trees=np.zeros(len(i),dtype=[('x','<i2'),('y','<i2'),('height','u1'),('type','u1')])
    trees['x'],trees['y']=p.T
    trees['height']=np.rint(ht*10)
    trees['type']=np.select([ht<4.,runoff[j,i],z[j,i]>180.],[0,1,2],default=3)
    return trees[valid],controls


def run():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--canopy',required=True,type=Path,help='Batanes-CHM.tif')
    parser.add_argument('--out',type=Path,default=TILE.with_name('basco.wfb'))
    args=parser.parse_args()
    paving=Paving()
    paving.town()
    paving.airfield()
    roofs,occupied=houses(paving)
    trees,mask=vegetation(paving,occupied,args.canopy)
    verts=np.array(list(paving.vertices),dtype='<f4')
    indices=np.asarray(paving.indices,dtype='<u4')
    assert len(indices)%3==0 and indices.max()<len(verts)
    assert len(roofs)<4096 and len(trees)<120000
    assert len(verts)<=120000 and len(indices)<=360000
    assert np.all((verts[:,1]>-3900.)&(verts[:,1]<11600.))
    assert np.isfinite(verts).all() and np.isfinite(roofs).all()
    # Every triangle must lie on a single face, including the two halves
    # of a cell. Compare face centres with direct terrain interpolation.
    tri=verts[indices,:2].reshape(-1,3,2).astype(float)
    face=height(tri[:,:,0],tri[:,:,1]).mean(axis=1)
    err=np.abs(face-height(*tri.mean(axis=1).T))
    assert err.max()<.001
    table=[roofs,verts,indices,trees]
    header=struct.pack('<4sIIII',b'WFB1',*(len(a) for a in table))
    raw=b''.join(a.tobytes() for a in table+[mask])
    out=header+zlib.compress(raw,9)
    assert zlib.decompress(out[20:])==raw
    args.out.write_bytes(out)
    print(f'{len(roofs)} roofs, {len(trees)} plants, {len(verts)} control points, '
          f'{len(indices)//3} terrain triangles, max face error {err.max():.6f} m')
    print('Land controls',np.bincount(mask.ravel()),'file bytes',len(out))


if __name__=='__main__':
    run()

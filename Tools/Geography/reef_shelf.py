"""Prepare measured offshore water samples for Fiery Cross only.

Use Watchfloor's 4242bba colour and height tiles plus HHU24SWDSCS (Wu et al.
2024, CC BY 4.0), as in coastal_survey.py. No desktop imagery is sampled.
WFS1 contains two ordered metre axes followed by the linear RGB and depth
(1/8 m) at each vertex of the ocean grid. No terrain, anchor or pier changes.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from survey import SAVED,COAST,GEO,levels,read_layers,local,lonlat
from coastal_survey import depth_model

LOCAL = ROOT/'Content/Art/Localities'
SIDE = 369
RIM = 55
NAME = 'fiery-cross'


def axis(start,length):
    # Keep 258 cells across the original land tile. A further 41 cells on
    # each side sample the adjacent banks before resuming the horizon skirt.
    k = np.arange(SIDE)-RIM
    step = length/(SIDE-1-2*RIM)
    t = np.minimum(k,0)+np.maximum(k-(SIDE-1-2*RIM),0)
    p = np.abs(t)
    tail = np.sign(t)*(p**2*2.0+p**3*.045+np.maximum(0,p-41)**3*51.)
    return (start+k*step+tail).astype('<f4')


def smooth(low,high,t):
    f = np.clip((t-low)/(high-low),0.,1.)
    return f*f*(3.-2.*f)


def linear(v):
    f = np.asarray(v,dtype=float)/255.
    return np.where(f<.04045,f/12.92,((f+.055)/1.055)**2.4)


def bake(out,depth):
    buf = (LOCAL/(NAME+'.wft')).read_bytes()
    magic,w,h,l,t,s = struct.unpack_from('<4sHHiii',buf)
    assert magic==b'WFL1' and (w,h,l,t,s)==(436,211,-1700,-700,10)
    original = np.frombuffer(zlib.decompress(buf[20:]),[('z','<i2'),('rgb','u1',3)]).reshape(h,w)
    x = axis(l,(w-1)*s)
    y = axis(t,(h-1)*s)
    X,Y = np.meshgrid(x.astype(float),y.astype(float))
    u,v = (X-l)/s,(Y-t)/s
    i = np.clip(np.floor(u).astype(int),0,w-2)
    j = np.clip(np.floor(v).astype(int),0,h-2)
    a,b = np.clip(u-i,0,1),np.clip(v-j,0,1)
    z = original['z']*.25
    old = z[j,i]*(1.-np.maximum(a,b))+z[j,i+1]*np.maximum(0,a-b)
    old += z[j+1,i]*np.maximum(0,b-a)+z[j+1,i+1]*np.minimum(a,b)
    colour = linear(original['rgb'])
    base = np.stack([ndi.map_coordinates(band,(v,u),order=1,mode='nearest')
                     for band in colour.transpose(2,0,1)],axis=-1)
    # Land is inside the original WFL1. Leave its entire nearshore belt at
    # the previous depth, including the inner harbour and both breakwaters.
    end = np.minimum.reduce((u,v,w-1-u,h-1-v))*s
    near = smooth(-15.,193.,end)
    distance = np.hypot(np.maximum(abs(X-475.)-2175.,0.),np.maximum(abs(Y-350.)-1050.,0.))
    coverage = 1.-smooth(3280.,6760.,distance)
    edge = (coverage>0.)&(near<1.)
    px,py = X[edge],Y[edge]
    heights,rgb,_,_ = read_layers(GEO,levels(),*lonlat(NAME,px,py))
    lon,lat,elev = depth_model(depth)
    lon0,lat0,_ = COAST[NAME]
    valid = (abs(lon-lon0)<.11)&(abs(lat-lat0)<.10)&(elev<0.)&(elev>=-30.)
    sx,sy = local(NAME,lon[valid].astype(float),lat[valid].astype(float))
    tree = cKDTree(np.column_stack((sx,sy)))
    dist,idx = tree.query(np.column_stack((px,py)),k=4)
    weight = np.exp(-.5*(dist/8.)**2)
    depth = (-elev[valid][idx]*weight).sum(axis=1)/np.maximum(weight.sum(axis=1),1e-9)
    support = 1.-smooth(9.,23.,dist[:,0])
    observed = np.clip(depth*support-heights*(1.-support),1.,31.875)
    column = np.maximum(0.,-old)
    column[edge] = observed*(1.-near[edge])+column[edge]*near[edge]
    column = np.clip(column,0.,31.875)
    base[edge] = linear(rgb)*(1.-near[edge,None])+base[edge]*near[edge,None]
    # Match CoastGrid's linear shallow colours and deep-ocean endpoint.
    deep,lagoon,rim = linear([[14,36,68],[17,68,98],[29,153,161]])
    weight = smooth(10.,23.,column)[...,None]
    tint = deep*weight+lagoon*(1.-weight)
    weight = smooth(3.,11.5,column)[...,None]
    tint = tint*weight+rim*(1.-weight)
    weight = (.39*smooth(1.,4.5,column))[...,None]
    tint = tint*(1.-weight)+base*1.23*weight
    tint = deep+(tint-deep)*(coverage*(1.-.69*smooth(7.,24.,column)))[...,None]
    # In each outer strip one axis stretches while the other is still
    # sampled every 8–17 m. Filter the oversampled axis over the physical
    # footprint of its longer neighbour to avoid long diagonal streaks.
    dx = np.gradient(x.astype(float))[None,:]
    dy = np.gradient(y.astype(float))[:,None]
    values = np.dstack((tint,255.+(8.*column-255.)*coverage))
    for dimension,ratio in ((0,dx/dy),(1,dy/dx)):
        scale = np.clip(.56*(ratio-1.6),0.,18.)*(1.-smooth(-139.,-4.,end))
        current = values
        previous = 0.
        for radius in (1.,2.5,5.,9.,13.,18.):
            filtered = ndi.gaussian_filter1d(current,radius,axis=dimension,mode='nearest')
            amount = smooth(previous,radius,scale)[:,:,None]
            values = values*(1.-amount)+filtered*amount
            previous = radius
    values[coverage==0] = [*deep,255.]
    rgba = np.empty((SIDE,SIDE,4),dtype='u1')
    rgba[:,:,:3] = np.clip(np.rint(values[:,:,:3]*255.),0,255)
    rgba[:,:,3] = np.rint(values[:,:,3])
    assert np.all(np.diff(x)>0) and np.all(np.diff(y)>0)
    assert np.unique(rgba[coverage==0],axis=0).shape[0]==1
    header = struct.pack('<4siiiii',b'WFS1',SIDE,w,h,l,t)
    data = header+zlib.compress(x.tobytes()+y.tobytes()+rgba.tobytes(),9)
    out.mkdir(exist_ok=True,parents=True)
    (out/(NAME+'.wfs')).write_bytes(data)
    print('Fiery Cross:',edge.sum(),'supplementary samples,',np.sum(support>0),'supported by HHU,',len(data),'bytes')


if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=LOCAL)
    p.add_argument('--depth',type=Path,default=SAVED/'GeoInputs/HHU24SWDSCS.nc')
    args = p.parse_args()
    bake(args.out,args.depth)

"""Verify the packaged WFP1 terrain, shared edges, projection and DEM residuals."""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from ridges import RELIEF,grid,samples,PATCH,X,Y,terrain,survey


def decode(base,name):
    d = (base/(name+'.wfp')).read_bytes()
    magic,site,n,m = struct.unpack_from('<4siii',d)
    assert magic==b'WFP1' and site==list(terrain.FIELDS).index(name)
    assert 0<n<=15000 and 0<m<=320000
    size = n*12+m*2
    stream = zlib.decompressobj()
    raw = stream.decompress(d[16:],size+1)
    assert stream.eof and not stream.unused_data and len(raw)==size
    p = np.frombuffer(raw,PATCH,count=n)
    dz = np.frombuffer(raw,'<i2',offset=n*12).astype(int)
    assert abs(dz).max()<8192
    k = p['cell']
    j,i = np.divmod(k,len(X))
    assert np.all(np.diff(k)>0) and k.min()>=0 and i.max()<len(X)-1 and j.max()<len(Y)-1
    sx,sy = p['sx'],p['sy']
    assert min(sx.min(),sy.min())>=1 and max(sx.max(),sy.max())<=16
    assert np.array_equal(np.cumsum((sx+1)*(sy+1)),np.r_[p['start'][1:],m])
    assert np.all(np.maximum(np.diff(X)[i],np.diff(Y)[j])>65)
    assert np.all((abs(Y[j])>400)|(X[i]<-6900)|(X[i]>10800))
    assert np.all(np.diff(X)[i]/sx<=45.) and np.all(np.diff(Y)[j]/sy<=45.)
    if name=='Andersen':
        assert np.all((abs(Y[j])>6480)|(X[i]<-5100)|(X[i]>8500))
    return p,dz


def validate(name,base,source):
    p,dz = decode(base,name)
    z,datum = grid(name)
    x,y,h,j,i,a,b = samples(p,z)
    assert np.min(h+dz/16.)>0
    mask = np.zeros((len(Y)-1,len(X)-1),bool)
    mask[j,i] = True
    around = np.pad(mask,1)
    boundary = ((a==0)&~around[j+1,i])|((a==1)&~around[j+1,i+2])
    boundary |= ((b==0)&~around[j,i+1])|((b==1)&~around[j+2,i+1])
    boundary |= ((a==0)|(a==1))&((b==0)|(b==1))
    assert not dz[boundary].any()
    edge = (a==0)|(a==1)|(b==0)|(b==1)
    order = np.lexsort((x[edge],y[edge]))
    same = (np.diff(x[edge][order])==0)&(np.diff(y[edge][order])==0)
    assert not np.diff(dz[edge][order])[same].any()
    if source:
        data = survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat(name,x,y))[0]
        assert np.max(np.abs((data-h-dz/16.)[~boundary]))<=1./32.+1e-7
    print(name, len(p),'patches,',len(dz),'samples,',same.sum(),'shared vertices, seams OK')
    return p,dz


def skyline(base):
    # TrafficRun 01 and 03 use the first holding pad at Basa. Compare the
    # projected outer silhouette of the refined and unrefined triangles with
    # the input heights sampled at 15 m steps along each sensor sight line.
    p,dz = decode(base,'Basa')
    z,datum = grid('Basa')
    x,y,h,j,i,a,b = samples(p,z)
    source = np.column_stack((x,y,h+dz/16.))
    sub = np.repeat(p,(p['sx']+1)*(p['sy']+1))
    ids = np.flatnonzero((a<1)&(b<1))
    corners = np.column_stack((ids,ids+1,ids+sub['sx'][ids]+1,ids+sub['sx'][ids]+2))
    xx,yy = np.meshgrid(X,Y)
    original = np.column_stack((xx.ravel(),yy.ravel(),z.ravel()))
    old = np.flatnonzero((xx[:-1,:-1]>6500)&(xx[:-1,:-1]<23000)&(yy[:-1,:-1]>2100)&(yy[:-1,:-1]<17000))
    v,u = np.divmod(old,len(X)-1)
    k = v*len(X)+u
    old = np.column_stack((k,k+1,k+len(X),k+len(X)+1))
    unsplit = ~np.isin(k,p['cell'])
    use = (x[ids]>6500)&(x[ids]<23000)&(y[ids]>2100)&(y[ids]<17000)
    span = 1240
    focus = span/2/np.tan(np.deg2rad(15.08161259/2))
    for azimuth in (238.736374,239.365952):
        yaw = np.deg2rad(azimuth-206.64685)
        def silhouette(pts,cells):
            dx,dy,dz = pts.T-np.array([[35.],[-68.],[datum+1.23]])
            depth = dx*np.cos(yaw)+dy*np.sin(yaw)
            u = span/2+focus*(dy*np.cos(yaw)-dx*np.sin(yaw))/np.maximum(depth,.1)
            v = focus*dz/np.maximum(depth,.1)
            top = np.full(span,-np.inf)
            for m,n in ((0,1),(0,2),(0,3),(1,3),(2,3)):
                l,r = cells[:,m],cells[:,n]
                first = np.maximum(0,np.ceil(np.minimum(u[l],u[r])).astype(int))
                last = np.minimum(span-1,np.floor(np.maximum(u[l],u[r])).astype(int))
                valid = (last>=first)&(abs(u[r]-u[l])>1e-9)
                widths = (last-first+1)[valid]
                col = np.arange(widths.sum())+np.repeat(first[valid]-np.cumsum(widths)+widths,widths)
                lo,hi = np.repeat(l[valid],widths),np.repeat(r[valid],widths)
                height = v[lo]+(col-u[lo])*(v[hi]-v[lo])/(u[hi]-u[lo])
                np.maximum.at(top,col,height)
            return top
        coarse = silhouette(original,old)
        fixed = np.maximum(silhouette(original,old[unsplit]),silhouette(source,corners[use]))
        forward = np.arange(9200.,23700.,15.)[:,None]
        side = (np.arange(span)-span/2)*forward/focus
        x0 = 35.+forward*np.cos(yaw)-side*np.sin(yaw)
        y0 = -68.+forward*np.sin(yaw)+side*np.cos(yaw)
        data = survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat('Basa',x0,y0))[0]
        actual = np.max(focus*(data-datum-1.23)/forward,axis=0)
        before,after = (np.mean(abs(t-actual)) for t in (coarse,fixed))
        print('Basa',azimuth,'mean vertical skyline error at 1240 px wide',round(before,2),'to',round(after,2),'px')
        assert after<before*.45


if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=RELIEF)
    p.add_argument('--source',action='store_true',help='Requires the 4242bba raster cache')
    args = p.parse_args()
    for field in terrain.FIELDS:
        validate(field,args.base,args.source)
    if args.source:
        skyline(args.base)

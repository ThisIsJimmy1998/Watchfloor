"""Refine the visible high ground of the three WFT2 grids from the original DEM.

Run with the project's geography environment and 4242bba rasters. Heights
come through the same projected GLO-30 and regional source layers used by
terrain.py. No noise, peak exaggeration or photographic references are used.
WFP1 stores the field, patch and sample counts, followed by a single zlib block
with (cell, start, split X, split Y) and signed 1/16 metre height residuals.
Each edge facing an unrefined cell preserves the original interpolation exactly.
"""
import argparse
from pathlib import Path
import struct
import sys
import zlib

import numpy as np
from scipy import ndimage as ndi

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
import terrain
import survey

RELIEF = ROOT/'Content/Art/Relief'
PATCH = np.dtype([('cell','<i4'),('start','<i4'),('sx','<i2'),('sy','<i2')])
X = terrain.CENTRE+terrain.axis(terrain.NEAR_X)
Y = terrain.axis(terrain.NEAR_Y)


def grid(name):
    d = (RELIEF/(name+'.wft')).read_bytes()
    magic,w,h,datum,span,*_ = struct.unpack_from('<4sHHffII',d)
    assert magic==b'WFT2' and w==len(X) and h==len(Y)
    z = np.ndarray((h,w),dtype='<i2',buffer=zlib.decompress(d[24:]),strides=(w*7,7))
    return z*.25,datum


def select(name,z,datum):
    # The existing grid stretches independently along each axis. Leave the
    # full 14 m field, graded approach, vegetation and Guam lidar mesh intact.
    xx,yy = np.meshgrid(X,Y)
    small = np.minimum.reduce([z[:-1,:-1],z[1:,:-1],z[:-1,1:],z[1:,1:]])
    allowed = np.maximum(np.diff(X)[None,:],np.diff(Y)[:,None])>65
    allowed &= np.hypot(xx[:-1,:-1]-1600,yy[:-1,:-1])>3700
    allowed &= (np.abs(yy[:-1,:-1])>400)|(xx[:-1,:-1]<-6900)|(xx[:-1,:-1]>10800)
    if name=='Andersen':
        # Retain guam.py's high-resolution surfaces and their blended rim.
        allowed &= (np.abs(yy[:-1,:-1])>6480)|(xx[:-1,:-1]<-5100)|(xx[:-1,:-1]>8500)
        allowed &= small>74.
    else:
        allowed &= small>datum+35.
    # Observe the crest from the holding point, roll and climb using full
    # 360-degree bearings. Include neighbouring cells on both faces of a
    # ridge so the finer DEM may place its real apex between coarse vertices.
    row,col = np.where(ndi.maximum_filter(np.pad(allowed,((0,1),(0,1))),size=2))
    score = np.full_like(z,-np.inf)
    for px,py in ((35.,-68.),(2900.,-255.),(5900.,0.)):
        dx,dy = X[col]-px,Y[row]-py
        sector = np.floor(np.arctan2(dy,dx)*(1440/(2*np.pi))).astype(int)%1440
        slope = (z[row,col]-datum-1.23)/np.hypot(dx,dy)
        top = np.full(1440,-np.inf)
        np.maximum.at(top,sector,slope)
        peak = ndi.maximum_filter1d(top,3,mode='wrap')
        score[row,col] = np.maximum(score[row,col],slope-peak[sector])
    limit = .0006 if name=='Andersen' else .00012
    cells = ndi.maximum_filter(score,size=2,origin=-1)[:-1,:-1]>=-limit
    mask=ndi.maximum_filter(cells,3)&allowed
    if name in ('Basa','Bautista'):
        mask |= crest_strips(name,z,datum,allowed)
    return mask


def shape(mask):
    j,i = np.where(mask)
    # Equal subdivisions on shared edges, including long narrow cells.
    sx = np.maximum(1,np.rint(np.diff(X)[i]/30.)).astype(int)
    sy = np.maximum(1,np.rint(np.diff(Y)[j]/30.)).astype(int)
    n = (sx+1)*(sy+1)
    patches = np.empty(len(i),PATCH)
    patches['cell'] = j*len(X)+i
    patches['start'] = np.cumsum(n)-n
    patches['sx'],patches['sy'] = sx,sy
    return patches


def crest_strips(name,z,datum,allowed):
    """Recover crests between the long edges of stretched horizon cells."""
    # Near the field axes the grid has a short side of 14-44 m but its
    # other side can already be over 400 m. A crest may pass between two
    # low endpoints. Test the same DEM posts that WFP1 would store there.
    x0=np.minimum(abs(X[:-1]),abs(X[1:]))
    y0=np.minimum(abs(Y[:-1]),abs(Y[1:]))
    # Entirely outside the WFC1 valley, the runway grading and the
    # near landscape. Separate limits preserve the cross-field ridges.
    distant=allowed & ((x0[None,:]>=11000.)|(y0[:,None]>=8400.))
    wide=np.diff(Y)[:,None]<45.
    tall=np.diff(X)[None,:]<45.
    p=shape(distant & (wide|tall))
    n=np.maximum(p['sx'],p['sy']).astype(int)
    repeats=n-1
    cells=np.repeat(p['cell'],repeats)
    j,i=np.divmod(cells,len(X))
    step=np.arange(len(cells))-np.repeat(np.cumsum(repeats)-repeats,repeats)+1
    t=step/np.repeat(n,repeats)
    along=wide[j,0]
    x=X[i]+np.where(along,t*np.diff(X)[i],0.)
    y=Y[j]+np.where(along,0.,t*np.diff(Y)[j])
    edge=z[j,i]*(1.-t)+z[j+(~along),i+along]*t
    dem=survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat(name,x,y))[0]
    row,col=np.where(allowed)
    found=np.zeros_like(allowed)
    # Only fill missing skyline samples with at least 0.5 mrad of relief.
    # Include both ends of a ground roll and compare to ordinary vertices.
    for at in (35.,2300.):
        def bearings(u,v,height):
            radius=np.hypot(u-at,v)
            sector=np.floor(np.arctan2(v,u-at)*(2048/(2*np.pi))).astype(int)%2048
            return sector,radius,(height-datum-1.23)/radius
        sector,radius,slope=bearings(x,y,dem)
        other,_,base=bearings(X[col],Y[row],z[row,col])
        skyline=np.full(2048,-np.inf)
        np.maximum.at(skyline,other,base)
        np.maximum.at(skyline,sector,slope)
        use=(slope>=skyline[sector]-.0003)&(dem-edge>=.0005*radius)
        found[j[use],i[use]]=True
    # Opposite sides of each measured edge must both be split. Extend
    # along the short dimension for two more posts either side. Unsplit
    # outer edges retain the same seam policy as other ridge patches.
    rows=ndi.maximum_filter1d(found & wide,6,axis=0,origin=-1)
    cols=ndi.maximum_filter1d(found & tall,6,axis=1,origin=-1)
    return (rows|cols)&distant


def samples(patches,z):
    size = (patches['sx'].astype(int)+1)*(patches['sy'].astype(int)+1)
    p = np.repeat(patches,size)
    j,i = np.divmod(p['cell'],len(X))
    v,u = np.divmod(np.arange(len(p))-p['start'],p['sx']+1)
    a,b = u/p['sx'],v/p['sy']
    x = X[i]+np.diff(X)[i]*a
    y = Y[j]+np.diff(Y)[j]*b
    base = ((1.-np.maximum(a,b))*z[j,i]+np.maximum(a-b,0)*z[j,i+1]+
            np.maximum(b-a,0)*z[j+1,i]+np.minimum(a,b)*z[j+1,i+1])
    return x,y,base,j,i,a,b


def bake(name,out):
    z,datum = grid(name)
    mask = select(name,z,datum)
    patches = shape(mask)
    x,y,base,j,i,a,b = samples(patches,z)
    dem,_,_,levels = survey.read_layers(survey.GEO,survey.levels(),*survey.lonlat(name,x,y))
    around = np.pad(mask,1)
    seam = ((a==0)&~around[j+1,i])|((a==1)&~around[j+1,i+2])
    seam |= ((b==0)&~around[j,i+1])|((b==1)&~around[j+2,i+1])
    seam |= ((a==0)|(a==1))&((b==0)|(b==1))
    dz = np.where(seam,0.,np.rint((dem-base)*16.))
    assert np.max(abs(dz))<8192 and np.min(base+dz/16.)>0
    assert 0<len(patches)<=15000 and 0<len(dz)<=320000
    assert max(patches['sx'].max(),patches['sy'].max())<=16
    field = list(terrain.FIELDS).index(name)
    header = struct.pack('<4siii',b'WFP1',field,len(patches),len(dz))
    blob = header+zlib.compress(patches.tobytes()+dz.astype('<i2').tobytes(),9)
    out.mkdir(exist_ok=True,parents=True)
    (out/(name+'.wfp')).write_bytes(blob)
    print(name, len(patches),'cells',len(dz),'samples',levels,'maximum adjustment',abs(dz).max()/16.,
          'bytes',len(blob),flush=True)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,default=RELIEF)
    args = p.parse_args()
    for field in terrain.FIELDS:
        bake(field,args.out)

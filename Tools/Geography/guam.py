"""Register NOAA 1 m elevation and half-metre lidar reflectance to the Guam departure."""
from pathlib import Path
import argparse
import struct
import zlib

import numpy as np
import pyproj
import rasterio
from scipy import ndimage as ndi
import terrain
from survey import ROOT, GEO, axes, lonlat, project, write

OUT=ROOT/'Content/Art/Relief'
NAME='Andersen'
TILE=OUT/(NAME+'.wft')
DETAIL=OUT/(NAME+'.wfd')

def coastal_flank(x,y):
    """Sites where FlightWorld::Grade has fully returned to the DEM."""
    side=np.maximum(-y-969.,y-620.)
    end=np.minimum(x-3530.,np.maximum(-y-710.,y-312.))
    return (x>=2320.)&(np.maximum(side,end)>=105.)


def resolve_coastal_voids(path,x,y,merged,missing,fine):
    """Replace dry fallback points only where local NOAA soundings support water."""
    j,i=np.nonzero(missing&(merged>0.)&(merged<30.))
    if not len(j): return
    lon,lat=lonlat(NAME,x[i],y[j])
    with rasterio.open(path) as src:
        proj=pyproj.Transformer.from_crs(4326,src.crs,always_xy=True)
        px,py=~src.transform*proj.transform(lon,lat)
        # Work on the source grid. Keep each neighbouring return exactly once.
        left,top=int(px.min())-8,int(py.min())-8
        window=rasterio.windows.Window(left,top,int(px.max())+9-left,int(py.max())+9-top)
        h=src.read(1,window=window,boundless=True,fill_value=-999999.)
    u,v=np.meshgrid(np.arange(-7,8),np.arange(-7,8))
    col=np.floor(px[:,None]).astype(int)+u.ravel()
    row=np.floor(py[:,None]).astype(int)+v.ravel()
    radius=np.hypot(col+.5-px[:,None],row+.5-py[:,None])
    samples=h[row-top,col-left]
    direct=(samples>-150.)&(radius<=7.)
    nearest=np.where(direct,radius,np.inf).min(1)
    # Stay inside half a regional grid step. Require four nearby seabed
    # returns and reject ambiguous shores and unsounded stretches entirely.
    close=direct&(radius<=nearest[:,None]+2.)
    replace=(close.sum(1)>=4)&~np.any(close&(samples>=-.125),axis=1)
    weights=close[replace]/np.maximum(.5,radius[replace])**2
    depth=-(samples[replace]*weights).sum(1)/weights.sum(1)
    j,i=j[replace],i[replace]

    # Keep the exposed shelf along each of the six incident triangle edges.
    # A deep sounding cannot simply be connected to a low onshore post.
    # At fraction t along the edge, a dry two-metre sample requires
    # -depth*(1-t) + land*t >= 0. Clip the underwater end to that constraint.
    t=np.arange(1,7)
    for dj,di in ((-1,-1),(-1,0),(0,-1),(0,1),(1,0),(1,1)):
        a,b=j+dj,i+di
        ok=(a>=0)&(a<len(y))&(b>=0)&(b<len(x))
        k=np.flatnonzero(ok)
        land=np.rint(merged[a[k],b[k]]*4.)*.25
        h=fine[7*j[k,None]+dj*t,7*i[k,None]+di*t]
        cap=np.where((h>0.)&(land[:,None]>0.),land[:,None]*t/(7-t),np.inf)
        depth[k]=np.minimum(depth[k],cap.min(1))
    merged[j,i]=-np.maximum(.25,np.floor(depth*4.)*.25)
    print('Guam dry fallback points resolved over shallow water:',len(j))


def bake_dem(path):
    # Rebuild the base first so a repeated bake never resamples its own output.
    terrain.bake(GEO,OUT,NAME,terrain.FIELDS[NAME])
    source=TILE.read_bytes()
    raw=bytearray(zlib.decompress(source[24:]))
    x,y=terrain.axis(terrain.NEAR_X)+terrain.CENTRE,terrain.axis(terrain.NEAR_Y)
    cols,rows=len(x),len(y)
    mesh=np.frombuffer(raw,dtype=[('z','<i2'),('shore','i1'),('rgb','u1',3),('cover','u1')],count=cols*rows).reshape(rows,cols)
    original=mesh['z']*.25
    ix=np.flatnonzero((x>=-4600)&(x<=8000))
    iy=np.flatnonzero(abs(y)<=6100)
    tile=np.ix_(iy,ix)
    lidar=project(NAME,path,x[ix],y[iy],fill=-999999.)
    valid=lidar>-150.
    # Keep island waterline samples. Fade back to GLO-30 at inland data voids.
    blend=ndi.distance_transform_edt(np.pad(valid,1))[1:-1,1:-1]
    w=np.where((lidar<5)&valid,1.,np.minimum(blend/12.,1.))
    # A gap in the offshore returns is not an inland DEM boundary. On
    # the departure cliffs, retain the valid NOAA samples right up to
    # these holes. Blending with the older 30 m surface at those points
    # otherwise creates spikes at the corners of adjacent lidar patches.
    east,south=x[ix][None,:],y[iy][:,None]
    exposed=(coastal_flank(east,south)|(east>=4055.)|(south>945.)|(south< -1608.))
    coast=exposed&(east>2100.)&(east<6020.)&(abs(south)<2330.)
    w=np.where(valid&coast&(lidar>=5.),1.,w)
    merged=original.copy()
    merged[tile]=np.where(valid,w*lidar+(1.-w)*original[tile],original[tile])
    cols0=np.flatnonzero((x>2100)&(x<6020))
    rows0=np.flatnonzero(abs(y)<2330)
    left,top=cols0[0],rows0[0]
    cx,cy=len(cols0)-1,len(rows0)-1
    gx=x[left]+np.arange(cx*7+1)*2.
    gy=y[top]+np.arange(cy*7+1)*2.
    fine=project(NAME,path,gx,gy,fill=-999999.)
    # Use the same fine-grid returns to bound interpolation at survey voids.
    missing=np.zeros_like(merged,dtype=bool)
    missing[tile]=coast&~valid
    region=np.s_[top:top+cy+1,left:left+cx+1]
    resolve_coastal_voids(path,x[cols0],y[rows0],merged[region],missing[region],fine)
    mesh['z']=np.rint(merged*4)
    z=mesh['z']*.25
    water=z<=0
    distance=terrain.distance(~water,x,y)-terrain.distance(water,x,y)
    mesh['shore']=np.clip(np.rint(distance/8),-127,127)
    print('NOAA samples on regional grid:',int(valid.sum()),flush=True)
    # Only split rugged coastline cells. Sample every two metres, selecting
    # the cells that depart most from the old 14 m triangle interpolation.
    # A fixed vertex budget bounds unified memory on the 16 GB Mac.
    def patches(data):
        return np.lib.stride_tricks.sliding_window_view(data,(8,8))[::7,::7]
    a=patches(fine)
    coarse=z[top:top+cy+1,left:left+cx+1]
    px=np.arange(8)/7.
    u,v=px[None,:],px[:,None]
    def expand(a): return a[...,None,None]
    base=expand(coarse[:-1,:-1])*(1.-np.maximum(u,v))+expand(coarse[1:,1:])*np.minimum(u,v)
    base+=expand(coarse[1:,:-1])*np.maximum(v-u,0.)+expand(coarse[:-1,1:])*np.maximum(u-v,0.)
    residual=a-base
    # The 36 interior posts must all have direct NOAA returns. A gap
    # restricted to the perimeter can keep the existing coarse edge.
    covered=(a>-60.)
    ok=covered[:,:,1:-1,1:-1].all((2,3))&(a.max((2,3))>0.)
    residual=np.where(covered,residual,0.)
    # Avoid sculpting across the flat graded apron. Shore transition starts
    # beyond the apron except along the north and south sides.
    xx,yy=x[cols0[:-1]][None,:],y[rows0[:-1]][:,None]
    # All four corners must be clear of even the feathered grade.
    free=(xx>=4055)|(yy>945)|(yy< -1608)
    scarp=coastal_flank(xx,yy)&coastal_flank(xx,yy+14.)
    ok&=free|scarp
    low=np.where(covered,a,np.inf).min((2,3))
    score=np.abs(residual).max((2,3))+.14*(a.max((2,3))-low)
    score*=np.where((xx>3600)&(abs(yy)<1300),1.45,1.)
    # Shoreline detail has the largest effect on the silhouette at sea
    # level. Give it priority without increasing the 7000-cell budget.
    score+=np.where(low<=0.,1.45,0.)
    use=ok&(score>.67)
    if use.sum()>7000:
        use&=score>=np.partition(score[use],-7000)[-7000]
    j,i=np.nonzero(use)
    detail=np.rint(residual[j,i]*64).astype('<i2')
    # A boundary against an unsplit neighbour stays on the coarser edge.
    around=np.pad(use,1)
    detail[~around[j,i+1],0,:]=0
    detail[~around[j+2,i+1],-1,:]=0
    detail[~around[j+1,i],:,0]=0
    detail[~around[j+1,i+2],:,-1]=0
    detail[:,::7,::7]=0
    records=np.empty(len(i),dtype=[('index','<u4'),('dz','<i2',(8,8))])
    records['index']=(j+top)*cols+i+left
    records['dz']=detail
    payload=records.tobytes()
    assert len(records)>1000 and len(records)<=7010
    assert np.max(np.abs(detail))<64*135
    print('Coastal detail:',len(i),'patches,',len(i)*98,'triangles',flush=True)
    TILE.write_bytes(source[:24]+zlib.compress(raw,7))
    DETAIL.write_bytes(struct.pack('<4sI',b'WFD1',len(i))+zlib.compress(payload,9))
    terrain.check(OUT,NAME,terrain.FIELDS[NAME])

def bake_colour(path):
    x,y=axes(NAME)
    rgb=project(NAME,path,x,y,(1,2,3))
    if np.all(rgb==0,axis=-1).mean()>.015:
        raise ValueError('Unexpected missing reflectance coverage')
    write(NAME,rgb)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--dem',type=Path)
    p.add_argument('--colour',type=Path)
    a=p.parse_args()
    if not (a.dem or a.colour): p.error('choose --dem or --colour')
    if a.dem: bake_dem(a.dem)
    if a.colour: bake_colour(a.colour)

"""Check both background meshes using only checked-in assets and NumPy."""
import argparse
from pathlib import Path
import struct
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
LOCAL = ROOT/'Content/Art/Localities'
POINT = np.dtype([('x', '<i4'), ('y', '<i4'), ('z', '<i2'), ('rgb', 'u1', 3), ('normal', 'i1', 3)])


def other_basin(x,y,z,idx,joined):
    """Heavy 15, MQ4C-1 SAR, PIR-6 onto PIR-1 at 38850. Check every berth."""
    source = (ROOT/'Source/Watchfloor/Localities/HainanEdge.inl').read_text()
    for token in ('Basin.Height(X,Y)', 'Bed<Z', 'SmoothStep(1400.,2600.', 'Lerp(Z,Bed,T)'):
        assert token in source
    # The two original local frames share no triangles. Re-sample the
    # remote survey at the outer mesh vertices, preserving its topology.
    offset = np.array([-13836.15121113819,-2006.4541200924325])+[50.,289.]
    delta = np.column_stack((x,y))-offset
    radius = np.linalg.norm(delta,axis=1)
    near = radius<2600
    assert not near[:joined].any() and 0<near.sum()<2000
    buf = (LOCAL/'yulin.wft').read_bytes()
    _,w,h,left,top,step = struct.unpack_from('<4sHHiii',buf)
    bed = np.frombuffer(zlib.decompress(buf[20:]),[('z','<i2'),('rgb','3u1')])['z'].reshape(h,w)*.25-2
    uv = (delta[near]-[left,top])/step
    i,j = np.floor(uv).astype(int).T
    assert np.all((i>0)&(i<w-2)&(j>0)&(j<h-2))
    u,v = (uv-np.floor(uv)).T
    levels = (bed[j,i]*(1-np.maximum(u,v))+bed[j+1,i+1]*np.minimum(u,v)+
              bed[j,i+1]*np.maximum(u-v,0)+bed[j+1,i]*np.maximum(v-u,0))
    before = z*.25-2
    after = before.copy()
    f = np.clip((2600-radius[near])/1200,0,1)
    after[near] += f*f*(3-2*f)*np.minimum(0,np.maximum(levels,-7)-before[near])
    assert np.all(after<=before) and np.array_equal(after[~near],before[~near])

    # Locate the actual rendered triangle beneath the hull. The original
    # outer coast submerged neither of the final two berths.
    tri = idx[near[idx].all(axis=1)]
    a,b,c = np.column_stack((x,y))[tri].transpose(1,2,0)
    bx,by = b-a
    cx,cy = c-a
    det = bx*cy-by*cx
    blocked = set()
    poses = [(-14306.654,-2056.439,217.151),(-14019.504,-1934.115,217.298),
             (-13734.907,-1812.961,217.273),(-13451.550,-1690.906,217.131)]
    for berth,(east,south,angle) in enumerate(poses,1):
        sn,cs = np.sin(np.radians(angle)),np.cos(np.radians(angle))
        for along in (-99.,-50.,0.,50.,99.):
            for across in (-15.,0.,15.):
                dx,dy = east+along*sn+across*cs-a[0],south-along*cs+across*sn-a[1]
                u,v = (dx*cy-dy*cx)/det,(dy*bx-dx*by)/det
                inside = (u>=0)&(v>=0)&(u+v<=1)
                weights = np.column_stack((1-u-v,u,v))[inside]
                if along==across==0 and np.any((weights*before[tri[inside]]).sum(1)>-2):
                    blocked.add(berth)
                assert np.all((weights*after[tri[inside]]).sum(1)<=-2), (berth,along,across)
    assert blocked=={3,4}, 'the uncorrected control must show the occlusion'
    print('Wide Yulin SAR, 60 hull samples clear, control blocks berths 3 and 4')


def check(base,name,zone,trim,centre,span):
    buf = (LOCAL/(name+'.wft')).read_bytes()
    magic,w,h,l,t,step = struct.unpack_from('<4sHHiii',buf)
    assert magic == b'WFL1'
    tile = np.frombuffer(zlib.decompress(buf[20:]),[('z','<i2'), ('rgb','u1',3)]).reshape(h,w)
    assert (tile['z'][:,:trim]<=0).all()
    edge = (base/(name+'.wfe')).read_bytes()
    hdr = struct.unpack_from('<4s9i',edge)
    assert hdr[:7] == (b'WFE1',zone,w,h,l,t,step)
    joined,n,m = hdr[7:]
    assert 0<joined<=2*(w+h-2) and joined<n<=270000 and m%3==0 and 3<=m<=6*n
    stream = zlib.decompressobj()
    raw = stream.decompress(edge[40:],16*n+4*m+1)
    assert stream.eof and not stream.unused_data and len(raw)==16*n+4*m
    v = np.frombuffer(raw,POINT,count=n)
    idx = np.frombuffer(raw,'<u4',offset=16*n).reshape(-1,3)
    assert idx.max()<n and np.unique(idx).size==n
    assert np.all(v['normal'][:,2]>0) and np.max(abs(np.linalg.norm(v['normal'],axis=1)-127))<1.
    x,y,z = (v[k].astype(np.int64) for k in ('x','y','z'))
    assert np.max(abs(x))<=214000 and np.max(abs(y))<=258000 and z.min()>=-20 and z.max()<=8000
    # The windward ranges and central massif are behind the inner
    # harbour tile. A low, flat replacement would pass the seam checks.
    assert np.min(y)<-215000 and np.min(x)<-115000 and np.max(x)>100000
    ridge = (y<-65000)&(y>-140000)&(abs(x)<70000)
    assert (z[ridge]>4000).sum()>100 and z[ridge].max()>6400
    assert not np.any((z>0)&(y>25000)&(y<100000))
    assert np.unique((x+214000)*516001+y).size==n
    west,north,east,south = l+trim*step,t,l+(w-1)*step,t+(h-1)*step
    in_box = (x>=west)&(x<=east)&(y>=north)&(y<=south)
    assert np.array_equal(in_box,np.arange(n)<joined)
    assert np.all(((x==west)|(x==east)|(y==north)|(y==south))[in_box])
    assert not np.any((x[in_box]-l)%step) and not np.any((y[in_box]-t)%step)
    ref = tile[(y[in_box]-t)//step,(x[in_box]-l)//step]
    assert np.array_equal(np.maximum(ref['z'],-20),z[in_box])
    assert np.array_equal(ref['rgb'],v['rgb'][in_box])
    if zone==5:
        other_basin(x,y,z,idx,joined)
    # All triangles must lie on one side of a tile edge, including corners.
    X,Y = x[idx],y[idx]
    assert np.all((X.max(1)<=west)|(X.min(1)>=east)|(Y.max(1)<=north)|(Y.min(1)>=south))
    assert np.all((X[:,1]-X[:,0])*(Y[:,2]-Y[:,0])<(X[:,2]-X[:,0])*(Y[:,1]-Y[:,0]))
    # At review scale a 100 m cell produces a visible staircase. Verify
    # the exposed edge itself, excluding triangles in the distant massif.
    dry=z[idx]>0
    bay=(np.abs(X.mean(1))<9600)&(np.abs(Y.mean(1))<5500)&dry.any(1)&~dry.all(1)
    assert bay.sum()>5000
    dx=X[bay]-np.roll(X[bay],1,axis=1)
    dy=Y[bay]-np.roll(Y[bay],1,axis=1)
    assert np.percentile(np.hypot(dx,dy).max(1),95)<=22
    # The oblique 12 km aircraft frame reaches the inland slopes and
    # channels beyond the original bay test. Reject a coarse dry mesh
    # even if the immediate shoreline and harbour seam are intact.
    east,south = X.mean(1),Y.mean(1)
    wide = ((abs(east)<10750)&(south>-12500)&(south<7000)&
            ((abs(east)>7000)|(south<-6000)))
    span_m = np.hypot(X-np.roll(X,1,axis=1),Y-np.roll(Y,1,axis=1)).max(1)
    slopes,banks = wide&dry.all(1),wide&dry.any(1)&~dry.all(1)
    assert span_m[slopes].max()<=70 and np.percentile(span_m[banks],99)<=24
    # A binary wet/dry lookup never yields shallow, negative samples
    # between the original -1 m wet floor and the tide line.
    tidal = z[idx[banks]]
    assert ((tidal<0)&(tidal>-4)).any(1).mean()>.15
    print(name,'outer slopes max %.1f m, bank p99 %.1f m' %
          (span_m[slopes].max(),np.percentile(span_m[banks],99)))
    # Match every partly or entirely dry tile edge, including the two endpoints.
    a = idx.ravel().astype(np.int64)
    b = np.roll(idx,-1,axis=1).ravel().astype(np.int64)
    pairs,count = np.unique(np.minimum(a,b)*n+np.maximum(a,b),return_counts=True)
    assert count.max()==2
    u,vv = np.divmod(pairs[count==1],n)
    dry = (z[u]>0)|(z[vv]>0)
    seam = (u<joined)&(vv<joined)
    assert np.all(np.abs(x[u[seam]]-x[vv[seam]])+np.abs(y[u[seam]]-y[vv[seam]])==step)
    expected = 0
    for line in (tile[0,trim:],tile[-1,trim:],tile[:,trim],tile[:,-1]):
        land = line['z']>0
        expected += np.sum(land[1:]|land[:-1])
    assert np.sum(seam & dry)==expected
    # Every remaining unpaired land edge must be outside the largest possible
    # map footprint, using the full 55 percent pan allowance and 32:9 aspect.
    width = span*32/9
    limx,limy = width*1.05,width*.55+span*.5
    ux,uy = x[u]-centre[0],y[u]-centre[1]
    vx,vy = x[vv]-centre[0],y[vv]-centre[1]
    safe = ((np.minimum(ux,vx)>limx)|(np.maximum(ux,vx)<-limx)|
            (np.minimum(uy,vy)>limy)|(np.maximum(uy,vy)<-limy))
    assert np.all(~dry | seam | safe)
    print(name, expected,'dry seam segments,',n,'vertices,',m//3,'triangles, 32:9 pan OK, central ridge',z[ridge].max()/4,'m')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=LOCAL)
    args = p.parse_args()
    check(args.base,'yulin',1,1,(0,0),8800)
    check(args.base,'yulin-west',5,4,(440,1318),8250)

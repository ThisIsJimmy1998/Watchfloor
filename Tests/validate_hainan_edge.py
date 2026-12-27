"""Check both background meshes using only checked-in assets and NumPy."""
import argparse
from pathlib import Path
import struct
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
LOCAL = ROOT/'Content/Art/Localities'
POINT = np.dtype([('x', '<i4'), ('y', '<i4'), ('z', '<i2'), ('rgb', 'u1', 3), ('normal', 'i1', 3)])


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
    assert 0<joined<=2*(w+h-2) and joined<n<=180000 and m%3==0 and 3<=m<=6*n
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

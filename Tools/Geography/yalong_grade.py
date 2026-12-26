"""Restore the western harbour hillside within its empty graded lot.

Run from the project root with the existing Geography environment. Uses the
original WFL1 in cfdab79 and DEM tiles from 4242bba. OSM/Overture WFV vectors
retain the existing street clearance. See ATTRIBUTION.md for map credits.
"""
import argparse
import hashlib
from pathlib import Path
import struct
import subprocess
import sys
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from survey import legacy

LOCAL = ROOT/'Content/Art/Localities'
NAME = 'yulin-west'
FRAME = (b'WFL1',601,553,-3500,-3000,12)
POINT = np.dtype([('z','<i2'),('rgb','u1',3)])


def original():
    old = subprocess.check_output(['git','show','cfdab79:Content/Art/Localities/yulin-west.wft'], cwd=ROOT)
    assert hashlib.sha256(old).hexdigest()=='1a61c13d8e63796785e1f03b11d5a44aad7ba5c244d92a886f4115a7a5e38874'
    return old


def read(buf):
    assert struct.unpack_from('<4sHHiii',buf)==FRAME
    _,w,h,_,_,_ = FRAME
    return np.frombuffer(zlib.decompress(buf[20:]),POINT).reshape(h,w).copy()


def bake(out):
    raw = original()
    data = read(raw)
    _,w,h,left,top,d = FRAME
    x,y = left+d*np.arange(w),top+d*np.arange(h)
    ix,iy = (x>-220)&(x<155),(y>-185)&(y<580)
    win = np.ix_(iy,ix)
    X,Y = np.meshgrid(x[ix],y[iy])
    z0 = data['z'][win]*.25-2.
    u = ((X+267.)*281+(Y+41.)*993)/np.hypot(281,993)
    v = ((X+267.)*993-(Y+41.)*281)/np.hypot(281,993)
    dem,_,_ = legacy(NAME,x[ix],y[iy])
    # Work only above the existing benches. Keep one grid interval
    # around the original yards and avoid altering the shoreline.
    inside = (v>131)&(X<9)&(Y>-98)&(u<510)&(z0>=0)
    encoded = (LOCAL/(NAME+'.wfv')).read_bytes()
    tag,n,m = struct.unpack_from('<4sii',encoded)
    assert tag==b'WFV1'
    roads = np.frombuffer(zlib.decompress(encoded[12:]),'<f4',offset=n*24).reshape(m,5)
    pts = np.stack([X,Y],axis=-1)
    gap = np.full_like(X,1e3,dtype=float)
    for ax,ay,bx,by,width in roads:
        if min(ax,bx)>-90 or max(ax,bx)<-200 or min(ay,by)>-40 or max(ay,by)<-130:
            continue
        axis = np.array([bx-ax,by-ay])
        rel = pts-[ax,ay]
        nearest = rel-np.clip((rel@axis)/(axis@axis),0.,1.)[...,None]*axis
        gap = np.minimum(gap,np.linalg.norm(nearest,axis=-1))
    z = np.where(inside,np.where(gap<20.,0.,np.maximum(dem-2.,z0)),z0)
    # Follow the measured upper surface, trimming back to keep the old
    # plinths. Use gentler slopes under established broadleaf crowns.
    p = (LOCAL/(NAME+'.wfh')).read_bytes()
    stems = np.frombuffer(zlib.decompress(p[20:]),'<i2,<i2,u1,u1',count=struct.unpack_from('<I',p,16)[0])
    tree = np.column_stack((stems['f0'],stems['f1']))*.25
    a,b = ((tree-[X[0,0],Y[0,0]])/d).T
    i,j = np.floor(a).astype(int),np.floor(b).astype(int)
    keep = (i>0)&(j>0)&(i<X.shape[1]-2)&(j<Y.shape[0]-2)&(stems['f3']>0)
    slow = np.zeros_like(inside)
    for m in (0,1):
        for n in (0,1):
            slow[j[keep]+m,i[keep]+n] = True
    assert not inside[[0,-1],:].any() and not inside[:,[0,-1]].any()
    for _ in range(32):
        prev = z.copy()
        for axis in (0,1):
            for side in (1,-1):
                delta = np.where(slow&np.roll(slow,side,axis),.37,.625)
                z = np.where(inside,np.minimum(z,np.roll(z,side,axis)+d*delta),z)
        if np.array_equal(prev,z):
            break
    else:
        raise ValueError('Grade did not converge')
    z = np.round(z*4)/4
    assert np.all(z[inside]>=0.)
    data['z'][win] = (z+2)*4
    out.mkdir(exist_ok=True,parents=True)
    (out/(NAME+'.wft')).write_bytes(raw[:20]+zlib.compress(data.tobytes(),7))
    print('Yalong grade',np.sum(z0!=z),'vertices,',np.sum(z>z0),'restored,',np.sum(z<z0),'lowered')


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=LOCAL)
    bake(parser.parse_args().out)

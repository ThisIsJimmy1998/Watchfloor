"""Check the Fiery Cross offshore mesh and reef runway and yard coordinates."""
import argparse
from pathlib import Path
import struct
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
LOCAL = ROOT/'Content/Art/Localities'


def tile(name):
    data = (LOCAL/(name+'.wft')).read_bytes()
    magic,w,h,l,t,s = struct.unpack_from('<4sHHiii',data)
    assert magic==b'WFL1'
    grid = np.frombuffer(zlib.decompress(data[20:]),[('z','<i2'), ('rgb','u1',3)]).reshape(h,w)
    z = grid['z']*.25
    def sample(x,y):
        a,b = (x-l)/s,(y-t)/s
        i,j = np.floor(a).astype(int),np.floor(b).astype(int)
        u,v = a-i,b-j
        return ((1.-np.maximum(u,v))*z[j,i]+np.maximum(u-v,0.)*z[j,i+1]+
                np.maximum(v-u,0.)*z[j+1,i]+np.minimum(u,v)*z[j+1,i+1])
    return sample


def check(base):
    data = (base/'fiery-cross.wfs').read_bytes()
    magic,n,w,h,l,t = struct.unpack_from('<4siiiii',data)
    assert (magic,n,w,h,l,t)==(b'WFS1',369,436,211,-1700,-700)
    size = 8*n+4*n*n
    stream = zlib.decompressobj()
    raw = stream.decompress(data[24:],size+1)
    assert stream.eof and not stream.unused_data and len(raw)==size
    x,y = np.frombuffer(raw,'<f4',count=2*n).reshape(2,n).astype(float)
    rgba = np.frombuffer(raw,'u1',offset=8*n).reshape(n,n,4)
    assert min(x.min(),y.min())>-180000. and max(x.max(),y.max())<180000.
    assert np.all(np.diff(x)>0) and np.all(np.diff(y)>0)
    assert (x[55],x[-56],y[55],y[-56])==(-1700.,2650.,-700.,1400.)
    assert np.unique(np.concatenate([rgba[0],rgba[-1],rgba[:,0],rgba[:,-1]]),axis=0).shape[0]==1
    X,Y = np.meshgrid(x,y)
    inside = np.minimum.reduce([X+1700.,2650.-X,Y+700.,1400.-Y])>=193.
    depth = np.clip(-tile('fiery-cross')(X[inside],Y[inside]),0.,31.875)
    assert np.max(abs(depth-rgba[inside,3]*.125))<=.062501
    # The NE reef continues beyond the former exact rectangular cutoff.
    east = (X>2650.)&(X<4900.)&(Y> -840.)&(Y<1040.)&(rgba[:,:,3]<8*20)
    assert east.sum()>1200
    seam = np.abs(np.diff(rgba[70:300,310:317,3].astype(float),axis=1))*.125
    print('Fiery Cross',inside.sum(),'preserved core samples,',east.sum(),'additional NE shelf samples,',
          np.round(np.median(seam),3),'m median adjacent depth step')


def streets():
    for name,mid,half,lane in (('fiery-cross',495.,1503.,-210.),('subi',1300.,1502.5,-200.)):
        sample = tile(name)
        runway = np.meshgrid(np.arange(mid-half-42.,mid+half+43.,2.),np.arange(lane-30.,lane+31.,2.))
        assert np.allclose(sample(*runway),2.)
        for sign in (-1.,1.):
            centres = mid+40.*np.arange(-36,37)
            assert np.min(np.abs(centres-(mid+sign*(half-82.5))))>19.
        print(name,'all runway paint and end slabs supported, centre dashes clear')
    sample = tile('subi')
    for left,right,top,bottom in ((556,818,2129,2137),(715,799,2145,2155),(573,661,2090,2129),
                                  (3851,3927,643,661),(3851,3927,794,812),(3851,3927,945,963)):
        grid = np.meshgrid(np.arange(left,right+1.),np.arange(top,bottom+1.))
        assert np.allclose(sample(*grid),2.),(left,top,sample(*grid).min())


if __name__=='__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=LOCAL)
    args = p.parse_args()
    check(args.base)
    streets()

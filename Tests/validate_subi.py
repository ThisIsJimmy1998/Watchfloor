"""Check the revised Subi verge and civilian roads against the original game."""
import argparse
import json
from pathlib import Path
import re
import struct
import subprocess
import sys
import zlib
import numpy as np

ROOT=next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0,str(ROOT/'Tools/Geography'))
from survey import local

def shoreline():
    path='watchfloor/web/assets/geo/areas/subi.json'
    raw=subprocess.check_output(['git','show','4242bba:'+path],cwd=ROOT)
    data=json.loads(raw)
    coast=max((r for r in data['features'] if r['k']=='coast'),key=lambda r:len(r['p']))
    ll=np.asarray(coast['p']).reshape(-1,2)*1e-6+data['origin']
    return np.stack(local('subi',*ll.T),axis=-1)[86:103]

def tile():
    buf=(ROOT/'Content/Art/Localities/subi.wft').read_bytes()
    tag,w,h,left,top,d=struct.unpack_from('<4sHHiii',buf)
    assert (tag,w,h,left,top,d)==(b'WFL1',509,351,-1200,-1200,12)
    grid=np.frombuffer(zlib.decompress(buf[20:]),[('height','<i2'),('rgb','u1',3)]).reshape(h,w)
    raw=grid['height']*.25-2.
    wet=raw<=-2.
    assert (~wet).sum()==30045
    side=np.where(wet,-1.,1.)
    seam=np.logical_or.reduce([wet!=np.roll(wet,k,a) for k in (-1,1) for a in range(2)])
    weights=np.array([1,4,6,4,1])
    filtered=sum(np.roll(side,[i-2,j-2],[0,1])*weights[i]*weights[j] for i,j in np.ndindex(5,5))
    z=np.where(seam,-2.+side*np.clip(filtered*side/51.,.17,2.),np.maximum(-7.,raw))
    def sample(P):
        u,v=((P-[left,top])/d).T
        i,j=np.floor(u).astype(int),np.floor(v).astype(int)
        a,b=u-i,v-j
        return ((1.-np.maximum(a,b))*z[j,i]+np.maximum(a-b,0.)*z[j,i+1]+
                np.maximum(b-a,0.)*z[j+1,i]+np.minimum(a,b)*z[j+1,i+1])
    return sample

def strip(a,b,start,end,extra):
    length=np.linalg.norm(b-a)
    u=(b-a)/length
    v=np.array([-u[1],u[0]])
    grid=np.linspace(a-u*extra,b+u*extra,int(length*3)+1)[:,None,:]+np.linspace(start,end,31)[None,:,None]*v
    return grid.reshape(-1,2)

def gap(chain,samples):
    u,v=chain[:-1],chain[1:]
    A=v-u
    B=samples[:,None,:]-u[None,:,:]
    q=np.clip(np.sum(A*B,axis=-1)/np.sum(A*A,axis=-1),0.,1.)
    return np.linalg.norm(B-A*q[...,None],axis=-1).min(axis=-1)

def check(base):
    source=(base/'ReefArt.inl').read_text().split('    void Campus()')[1]
    finish=(base/'ReefFinish.inl').read_text().split('void GardenRoad()')[1].split('void ReefStreets')[0]
    def points(s):
        return np.array([[float(a),float(b)] for a,b in re.findall(r'{([-0-9.]+),([-0-9.]+)}',s)])
    coast=shoreline()
    chain=points(source.split('const FVector2D Outer[]=')[1].split(';')[0])
    old=np.array([[4095.,2274.],[4145.,1739.],[4237.,1482.],[4502.,1044.],[4495.,1017.],
                  [4519.,892.],[4519.,820.],[4505.,730.],[4465.,581.],[4453.,553.],[4367.,454.]])
    assert chain.shape==coast.shape==(17,2)
    assert np.max(np.linalg.norm(chain-coast,axis=1))<.075
    print('Shore length',round(np.linalg.norm(np.diff(chain,axis=0),axis=1).sum(),2),
          'm, max vertex offset',round(gap(old,coast).max(),3),'to',round(gap(chain,coast).max(),3),'m')
    pad=[]
    for a,b in zip(chain,chain[1:]):
        width=2. if a[1]>=1044. and b[1]<1211. else 8.2
        pad.append(strip(a,b,-10.1-width,-10.1,.4))
    foot=np.vstack(pad)
    ground=tile()
    h=ground(foot)
    clearance=min(np.max(abs(foot-q)-s,axis=1).min() for q,s in
                  [([4430.,861.],[6.1,256.]),([4128.,1117.],[307.,6.23])])
    print('Shoulder',len(h),'samples, min level',h.min().round(3),'m, cross street clearance',round(clearance,2),'m')
    assert np.all(h> -1.70) and clearance>2.
    lane=points(finish.split('Route[]=')[1].split(';')[0])
    spokes=points(finish.split('Lane(Route')[1].split('const FVector Centre')[0]).reshape(-1,2,2)
    route=list(zip(lane,lane[1:]))+list(spokes)
    assert len(route)==7
    road=np.vstack([strip(a,b,-5.75,5.75,1.) for a,b in route])
    circle=np.stack(np.meshgrid(np.arange(3906,3967),np.arange(2063,2124)),axis=-1).reshape(-1,2)
    road=np.vstack([road,circle])
    assert np.allclose(ground(road),0.)
    plants=points(finish[finish.index('    Windbreak('):]).reshape(-1,2,2)
    roots=np.vstack([strip(a,b,-2.5,2.5,0.) for a,b in plants])
    assert np.allclose(ground(roots),0.)
    minimum=min(gap(np.array([a,b]),roots).min() for a,b in route)
    assert minimum>10.
    print('Road and plant samples',len(road),len(roots),'on the dry terrace, min planting setback',round(minimum,2),'m')
    assert np.linalg.norm(road-[3791.,2221.],axis=1).min()>120.
    assert np.linalg.norm(road-[4103.,834.],axis=1).min()>270.
    print('No change to the 30,045 dry nodes or original exercise clearances')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--base',type=Path,default=ROOT/'Source/Watchfloor/Localities')
    check(p.parse_args().base)

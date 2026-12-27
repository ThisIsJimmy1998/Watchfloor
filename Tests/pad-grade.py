"""Sample the emitted Basa pad triangles and disconnected gear castings, without UE."""
from argparse import ArgumentParser
import json
import math
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
if not __debug__:
    raise RuntimeError('Enable assertions for geometry checks.')

parser=ArgumentParser()
parser.add_argument('--project',type=Path,default=Path(__file__).resolve().parents[1])
parser.add_argument('--assets',type=Path,help='Project containing Content, if separate')
parser.add_argument('--blue',type=Path,help='BlueRun from blue-frames.py (optional)')
opts=parser.parse_args()
world=(opts.project/'Source/Watchfloor/World').resolve()
models=(opts.assets or opts.project)/'Content/Art/Models'
# Only collect the vertices authored by the original code. Stub out unrelated
# attribute shading and the engine dependencies. Check the triangle diagonal.
assert 'Deck.Indices.Append({K-Step-1,K,K-1,K-Step-1,K-Step,K})' in (world/'AirsideDetail.inl').read_text()
probe=r"""
#include <algorithm>
#include <cmath>
#include <cstdio>
using int32=int;
constexpr int Scene=0,Tar=1,Tarmac=2,Cement=3,Paving=4,Paint=5;
#define UE_ARRAY_COUNT(a) (sizeof(a)/sizeof(a[0]))
namespace FMath {
    using std::abs;
    auto Min(double a,double b){return std::min(a,b);}
    auto Max(float a,float b){return std::max(a,b);}
    auto Min3(double a,double b,double c){return std::min({a,b,c});}
    auto Abs(double a){return abs(a);}
    auto Sqrt(double a){return sqrt(a);}
    auto Lerp(double a,double b,double k){return a+(b-a)*k;}
}
float Noise(double,double,double){return 0;}
float Ramp(double a,double b,double x){
    float t=std::clamp(float((x-a)/(b-a)),0.f,1.f);
    return t*t*(3.f-2.f*t);
}
struct FVector{double x,y,z; static constexpr int UpVector=0;};
struct {
    int Vertex(FVector p,int,double,int,float){
        printf("v %.14g %.14g %.14g 0 0\n",p.x,p.y,p.z);return 0;
    }
    void Rect(FVector p,double w,double h,double,int){
        printf("r %.14g %.14g %.14g %.14g %.14g\n",p.x,p.y,p.z,w,h);
    }
    void Quad(FVector a,FVector b,FVector c,FVector d,double tint,int kind,float roughness=.82f){
        if(kind==Paving) for(const auto& p:{a,b,c,d})
            printf("q %.14g %.14g %.14g %.14g %.14g\n",p.x,p.y,p.z,tint,roughness);
    }
} Land;
struct {
    template<class T>
    void Surface(int nx,int ny,T f){
        if(nx!=32 || ny!=38) return;
        for(int i=0;i<=nx;i++)for(int j=0;j<=ny;j++)f(double(i)/nx,double(j)/ny);
    }
} Detail;
int main(){
    #include "ThresholdPaving.inl"
}
"""
with TemporaryDirectory() as temp:
    exe=Path(temp)/'grade'
    subprocess.run(['c++','-x','c++','-std=c++17','-I',world,'-o',exe,'-'],input=probe,text=True,check=True)
    rows=subprocess.check_output([exe],text=True).splitlines()
def values(k):
    return np.array([row[2:].split() for row in rows if row[0]==k],dtype=float)
pads=values('v').reshape(2,33,39,5)
rects=values('r')
joins=values('q').reshape(2,4,5)
def ground(k,x,y):
    q=pads[k]
    dx=q[1,0,0]-q[0,0,0]
    dy=q[0,1,1]-q[0,0,1]
    i=(x-q[0,0,0])/dx
    j=(y-q[0,0,1])/dy
    assert np.all((i>=-1e-7)&(i<32.00001)&(j>=-1e-7)&(j<38.00001))
    a=i.astype(int).clip(0,31)
    b=j.astype(int).clip(0,37)
    u,v=i-a,j-b
    return ((1-np.maximum(u,v))*q[a,b,2]+np.minimum(u,v)*q[a+1,b+1,2]+
            np.maximum(u-v,0)*q[a+1,b,2]+np.maximum(v-u,0)*q[a,b+1,2])

for k,q in enumerate(pads):
    z=q[:,:,2]
    assert np.max(z)<=0. and np.min(z)>=-.064
    assert np.all(z[[0,-1]]==-.064) and np.all(z[:,[0,-1]]==-.064)
    # The inside of each 13 m connector ties to the actual triangulated
    # pad. Compare the entire seam, including the last partial grid cell.
    seam=joins[k]
    edge=q[0 if k==0 else -1,0,0]
    x0=edge-13 if k==0 else edge
    start=q[0,0,1]
    end=(-81.,-83.)[k]
    assert np.allclose(seam[:,:2],[(x0,start),(x0+13,start),(x0+13,end),(x0,end)],rtol=0,atol=1.e-8)
    assert np.allclose(seam[:,3:],[3*.89,.76])
    tied=seam[[1,2] if k==0 else [0,3]]
    outer=seam[[0,3] if k==0 else [1,2]]
    assert np.allclose(outer[:,2],-.071)
    samples=np.linspace(tied[0,:3],tied[1,:3],269)
    delta=samples[:,2]-ground(k,samples[:,0],samples[:,1])
    assert abs(delta).max()<1.e-7,('open apron joint',k,abs(delta).max())
    print('Pad',k,'flush connector at',len(delta),'samples, peak gap',abs(delta).max(),'m')
    for axis in [0,1]:
        slope=np.abs(np.diff(z,axis=axis)/np.diff(q[:,:,axis],axis=axis))
        assert slope.max()<.022
    count=0
    for x,y,height,w,h in rects:
        if q[0,0,0]<x<q[-1,0,0]:
            X,Y=np.meshgrid(np.linspace(x-w/2,x+w/2,7),np.linspace(y-h/2,y+h/2,69))
            level=ground(k,X,Y)
            assert np.allclose(level,-.064) and level.max()<height
            count+=1
    assert count>=50,count
    print('Pad',k,': all',count,'drains, covers, grooves and concrete repairs stay exposed')

def check(kind,k,x,y,yaw,centre=None):
    raw=(models/f'blue_{kind.lower()}_gear.wfr').read_bytes()
    assert raw[:4]==b'WFR1'
    gear=np.frombuffer(raw,offset=12,count=int.from_bytes(raw[4:8],'little'),dtype='6f')[:,:3]
    low=gear[:,1].min()
    if centre is not None:
        assert abs(centre+low)<1.e-5
    sample=gear[gear[:,1]<low+.003]
    # Front, port and starboard tread groups.
    assert sample[:,0].max()>1 and sample[:,2].min()<-1 and sample[:,2].max()>1
    a=math.radians(yaw)
    xp=x+math.cos(a)*sample[:,0]-math.sin(a)*sample[:,2]
    yp=y+math.sin(a)*sample[:,0]+math.cos(a)*sample[:,2]
    h=ground(k,xp,yp)
    assert np.allclose(h,0.,atol=.0001),(kind,x,y,h.min())
    return len(sample)
n=0
for k in [0,1]:
    for bay,kind in enumerate(['MQ9','MQ9','RQ170']):
        n+=check(kind,k,[87+26*bay,2513-26*bay][k],-123.5,[135,45][k])
print('Both wind directions, all six holding positions,',n,'tread vertices at zero slab datum')
if opts.blue:
    run=Path(opts.blue.read_text().strip()) if opts.blue.suffix=='.path' else opts.blue
    for step in [1,3,5]:
        m=json.loads((run/f'QA-{step:02}.json').read_text(encoding='utf-8-sig'))
        row=m['target']
        assert row['gear']==1 and row['pitch']==row['bank']==row['agl']==0.
        count=check(row['type'],0,row['x'],row['y'],row['yaw'],m['model']['z'])
        print('QA-%02d'%step,row['id'],row['phase'],count,'tread vertices at zero slab datum')

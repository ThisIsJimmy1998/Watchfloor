"""Generate the real apron surfaces with a minimal mesh recorder, then check terrain and taxi continuity."""
from pathlib import Path
import os, subprocess, tempfile, struct, io, zlib
import numpy as np

here=Path(__file__).resolve().parent
project=next(p for p in here.parents if (p/'Watchfloor.uproject').is_file())
world=here if (here/'ThresholdPaving.inl').is_file() else project/'Source/Watchfloor/World'
cpp=(world/'FlightWorld.cpp').read_text()
air=(world/'AirsideDetail.inl').read_text()
assert cpp.count('#include "ThresholdPaving.inl"')==1 and 'Apron(53.,149.,-214.' not in cpp
assert '{{38,0},{34,-253}' in cpp and '{2559,-253},{2565,0}' in cpp
blue=(project/'Rules/Engine/field-blue.js').read_text()
assert '87+26*i:2513-26*i' in blue and 'by=basa?-123.5:343' in blue
assert 'slant=i===2?36:39' in blue and '[bx-dir*slant,by+slant],[link,by+slant]' in blue
surface=air[air.index('    template<class Sample>\n    void Surface('):air.index('    void RunwayBay(')]
source=r"""
#include <vector>
#include <cmath>
#include <algorithm>
#include <cassert>
#include <cstdio>
#include <utility>
using int32=int;
constexpr int Paving=0,Tarmac=3,Paint=4;
#define UE_ARRAY_COUNT(arr) (sizeof(arr)/sizeof(arr[0]))
struct FVector{
  double X,Y,Z;
  static const FVector UpVector;
};
const FVector FVector::UpVector{0.,0.,1.};
namespace FMath {
 template<class T> T Abs(T x){return std::abs(x);}
 double Lerp(double x,double y,double t){return x+(y-x)*t;}
 double Sqrt(double x){return sqrt(x);}
 double Min(double x,double y){return std::min(x,y);}
 double Min3(double x,double y,double z){return std::min(x,std::min(y,z));}
 float Max(float x,float y){return std::max(x,y);}
}
float Noise(double x,double y,double scale){return .4f*std::sin(x/scale)*std::cos(y/scale);}
float Ramp(double a,double b,double x){double t=std::clamp((x-a)/(b-a),0.,1.);return t*t*(3-2*t);}
struct IndicesT{
 std::vector<int> data;
 void Append(std::initializer_list<int> ids){data.insert(data.end(),ids);}
};
struct Mesh{
 std::vector<FVector> points;
 std::vector<int> pads;
 IndicesT Indices;
 int Vertex(FVector p,FVector,double tone,int mat,double rough=.82,bool surface=true){
   assert(tone>0 && tone<1 && rough>=.55 && rough<=.9);
   pads.push_back(surface && mat==Paving);
   points.push_back(p);return int(points.size())-1;
 }
 void Quad(FVector a,FVector b,FVector c,FVector d,double tone,int mat,float rough=.82f){
   const int k=points.size();
   for(auto p:{a,b,c,d}) Vertex(p,FVector::UpVector,tone,mat,rough,false);
   Indices.Append({k,k+2,k+1,k,k+3,k+2});
 }
 void Rect(FVector p,double w,double h,double tone,int mat,float rough=.82f){
   auto [x,y,z]=p; w*=.5;h*=.5;
   Quad({x-w,y-h,z},{x+w,y-h,z},{x+w,y+h,z},{x-w,y+h,z},tone,mat,rough);
 }
};
struct Airside{
 Mesh& Deck;
""" + surface + r"""
};
int main(){
 for(int Scene=0;Scene<=2;++Scene){
    Mesh Land;
    Airside Detail{Land};
    const float Cement=.36f,Tar=.16f;
#include "ThresholdPaving.inl"
    assert(Land.points.size()<=3300 && (Land.points.empty()==(Scene==2)));
    fprintf(stderr,"Field %d: %zu vertices / %zu triangles\n",Scene,Land.points.size(),Land.Indices.data.size()/3);
    for(int j:Land.Indices.data){
       const auto& p=Land.points.at(j);
       printf("%d %.9f %.9f %.9f %d\n",Scene,p.X,p.Y,p.Z,Land.pads.at(j));
    }
 }
}
"""
with tempfile.TemporaryDirectory() as tmp:
    prog=Path(tmp)/'check'
    subprocess.run([os.environ.get('CXX','c++'),'-x','c++','-std=c++17','-I',str(world),'-o',str(prog),'-'],input=source,text=True,check=True)
    rows=np.loadtxt(io.BytesIO(subprocess.check_output([str(prog)])))
mesh=[]
for field,name in enumerate(('Basa','Bautista')):
    pts=rows[rows[:,0]==field,1:4]
    # Tag the concrete surface separately from the tie-ins and drain covers.
    # Its centre is now graded to meet the wheels at z=0.
    concrete=rows[rows[:,0]==field,4].astype(bool)
    assert np.isfinite(pts).all() and pts[:,2].min()>-.12 and pts[~concrete,2].max()<-.025
    assert concrete.any()==(field==0)
    assert np.all(concrete.reshape(-1,3)==concrete[::3,None])
    assert pts[:,1].max()<=-22.
    tri=pts[:,:2].reshape(-1,3,2)
    mesh.append(tri)
    a,b,c=tri.transpose(1,0,2)
    area=.5*((b[:,1]-a[:,1])*(c[:,0]-a[:,0])-(b[:,0]-a[:,0])*(c[:,1]-a[:,1]))
    assert (area>1e-6).all()
    if field==0:
        pad=concrete[::3]
        x,y,z=pts[concrete].T
        left,right,front=np.where(x<1600.,[[53.],[149.],[-77.]],[[2452.],[2549.],[-83.]])
        def ramp(a,b,q):
            u=np.clip((q-a)/(b-a),0.,1.)
            return u*u*(3.-2.*u)
        grade=ramp(3.1,6.,np.minimum(x-left,right-x))*ramp(-159.,-146.,y)*ramp(.1,7.,front-y)
        assert z.min()==-.064 and z.max()==0 and np.max(np.abs(z-.064*(grade-1.)))<1.e-8
        assert abs(area[pad].sum()-(96*137+97*134))<.001
    data=(project/'Content/Art/Relief'/(name+'.wft')).read_bytes()
    tag,nx,ny,*_=struct.unpack_from('<4sHHffII',data)
    assert tag==b'WFT2'
    grid=np.ndarray((ny,nx),dtype='i1',buffer=zlib.decompress(data[24:]),offset=2,strides=(7*nx,7))
    i,j=np.floor((pts[:,:2]-[1600,0])/14.).astype(int).T
    inland=min((grid[j+(ny-1)//2+v,i+(nx-1)//2+u].astype(float)*8).min() for u in (0,1) for v in (0,1))
    assert inland>=(90. if field else 125.) and pts[:,0].min()>-335 and pts[:,0].max()<=2682+(not field)*266
    print(f'{name} — graded terrain at all vertices, minimum mapped shore distance {inland:.0f} m')

def covered(tri,points):
    # Unreal triangles are clockwise in this field frame.
    result=np.zeros(len(points),bool)
    for u,v,w in tri:
        lo=np.minimum(np.minimum(u,v),w)
        hi=np.maximum(np.maximum(u,v),w)
        select=(points[:,0]>=lo[0]-1e-6)&(points[:,0]<=hi[0]+1e-6)&(points[:,1]>=lo[1]-1e-6)&(points[:,1]<=hi[1]+1e-6)
        if not select.any(): continue
        p=points[select]
        def inside(a,b):return (p[:,0]-a[0])*(b[1]-a[1])-(p[:,1]-a[1])*(b[0]-a[0])>=-1.e-6
        result[select] |= inside(u,v)&inside(v,w)&inside(w,u)
    return result

def taxi(path):
    # Same 12-sample quadratic joins as Rules/Engine/visitors.js.
    curve=[path[0]]
    for a,b,c in zip(path,path[1:],path[2:]):
        def tangent(x):return (x-b)*min(.46,30./np.linalg.norm(x-b))
        curve.extend(b+(1.-t)**2*tangent(a)+t*t*tangent(c) for t in np.linspace(0.,1.,13))
    curve.append(path[-1])
    return np.concatenate([np.linspace(a,b,1+max(1,int(np.linalg.norm(a-b)*10))) for a,b in zip(curve,curve[1:])])

for d in (1,-1):
    x0,link=(87,38) if d>0 else (2513,2562)
    for bay in range(3):
        x=x0+d*26*bay
        slant=36 if bay==2 else 39
        p=taxi(np.array([[x,-123.5],[x-d*slant,-123.5+slant],[link,-123.5+slant],[link,0],[link+d*42,0]]))
        x,y=p.T
        lane=(38+4*y/253) if d>0 else (2565+6*y/253)
        need=(np.abs(x-lane)>9)&(y<-22.5)
        assert covered(mesh[0],p[need]).all(),(d,bay)
assert covered(mesh[1],np.array([[2455,-33],[2475,-42],[2508,-32],[2546,-29]])).all()
print('All six curving Basa departures and four Puerto Princesa turnaround samples pass. Guam unchanged.')

"""Check the generated offshore cladding and the actual batched stand trolley without UE."""
import os
from pathlib import Path
import struct
import subprocess
import sys
import tempfile
import numpy as np

if not __debug__:
    raise RuntimeError("Enable assertions for the mesh checks")
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'Tools/Art'))
from check import inspect

source=root/'Source/Watchfloor'
sites=(source/'Sites.cpp').read_text()
assert 'const FBackdrop Art{W,FVector::ZeroVector}' in sites
call=next(line.strip() for line in sites.splitlines() if line.strip().startswith('StandDolly('))
assert 'Stand+FVector(14.,9.*S,0.)' in call
assert 'TEXT("offshore_antenna"),{12.,10.,42.2}' in sites
assert 'Head->SetRelativeRotation(FRotator(0.,SweepYaw(C,.5),0.))' in sites
model=root/'Content/Art/Models/offshore_antenna.wfr'
assert 1100<=inspect(model)<=2600
data=model.read_bytes()
n=struct.unpack_from('<I',data,4)[0]
p=np.ndarray((n,3),dtype='<f4',buffer=data,offset=12,strides=(24,4))
v=np.ndarray((n,24),dtype='u1',buffer=data,offset=12)
assert np.abs(p.max(axis=0)-[4.,1.5,.4]).max()<1.e-5
assert np.abs(p.min(axis=0)+[4.,1.5,.4]).max()<1.e-5
# The original enamel has uniform radar, heat, roughness, metal, slot and light bytes.
assert np.all(v[:,[15,19,20,21,22,23]]==[255,153,103,14,0,0])
assert (v[:,16:19]==[208,214,210]).all(axis=1).any()
assert len(np.unique(v[:,16:19],axis=0))>=9
print('Offshore head matches the original sweep envelope, enamel and sensor bytes.')

cpp=r"""
#include <cassert>
#include <cstdio>
#include <cmath>
#include <span>
#include <algorithm>
using int32=int;
struct FVector {
    double X,Y,Z;
    FVector operator+(FVector B)const{return {X+B.X,Y+B.Y,Z+B.Z};}
    FVector operator-(FVector B)const{return {X-B.X,Y-B.Y,Z-B.Z};}
    FVector operator*(double D)const{return {D*X,D*Y,D*Z};}
    double Dot(FVector B)const{return X*B.X+Y*B.Y+Z*B.Z;}
    FVector GetSafeNormal()const{
        assert(Dot(*this)>1.e-8);
        return *this*(1./sqrt(Dot(*this)));
    }
    static FVector CrossProduct(FVector A,FVector B){
        return {A.Y*B.Z-A.Z*B.Y,A.Z*B.X-A.X*B.Z,A.X*B.Y-A.Y*B.X};
    }
};
int Surface(int C){return C;}
struct Batch {
    int Count=0;
    void RoadFace(std::span<const FVector> P,FVector Normal,int C,bool Asphalt){
        assert(!Asphalt && fabs(Normal.Dot(Normal)-1.)<1.e-8);
        for(unsigned K=2;K<P.size();++K){
            assert(FVector::CrossProduct(P[K-1]-P[0],P[K]-P[0]).Dot(Normal)>1.e-10);
            for(auto Q:{P[0],P[K-1],P[K]})
                printf("%.8f %.8f %.8f %d %.8f %.8f %.8f\n",Q.X,Q.Y,Q.Z,C,Normal.X,Normal.Y,Normal.Z);
            ++Count;
        }
    }
};
struct FBackdrop {
    Batch& World;
    FVector Shift;
    void Box(FVector P,FVector Size,int C)const{
        P=P+Shift;
        auto Frame=[&](FVector U,FVector V,FVector W){
            const FVector Q[]={P+W-U-V,P+W+U-V,P+W+U+V,P+W-U+V};
            World.RoadFace(Q,W.GetSafeNormal(),C,false);
        };
        const FVector X{.5*Size.X,0,0},Y{0,.5*Size.Y,0},Z{0,0,.5*Size.Z};
        Frame(X,Y,Z);Frame(Y,X,Z*(-1.));Frame(Z,X,Y);Frame(X,Z,Y*(-1.));
        Frame(Y,Z,X);Frame(Z,Y,X*(-1.));
    }
};
#include "StandDolly.inl"
int main(){
    Batch W;
    const FBackdrop Art{W,{105.,41.,-.117}};
    for(int S:{-1,1}){
        const FVector Stand{-119.,-41.-9.*S,.117};
        const int First=W.Count;
        """+call+r"""
        assert(W.Count-First>1000 && W.Count-First<2800);
    }
}
"""

with tempfile.TemporaryDirectory() as tmp:
    exe=Path(tmp)/'dolly'
    subprocess.run([os.environ.get("CXX","clang++"),"-std=c++20","-Wall","-Wextra","-Wshadow","-Werror",
                    "-I",str(source/'Localities'),"-x","c++","-","-o",str(exe)],input=cpp,text=True,check=True)
    rows,pair=np.split(np.loadtxt(subprocess.check_output([str(exe)]).splitlines()),2)
    assert np.array_equal(rows,pair)
points=rows[:,:3]
assert np.isfinite(rows).all() and len(np.unique(rows[:,3]))==12
assert np.abs(points.max(axis=0)-[1.85,.805,.965]).max()<1.e-6
assert np.abs(points.min(axis=0)-[-1.85,-.805,0.]).max()<1.e-6
treads=rows[rows[:,3]==0x292b29]
for x in (-.849,.849):
    for y in (-.68,.68):
        wheel=treads[(np.abs(treads[:,0]-x)<.3)&(np.abs(treads[:,1]-y)<.1)]
        assert len(wheel)==14*6 and wheel[:,2].min()==0
        radial=(wheel[:,0]-x)*wheel[:,4]+(wheel[:,2]-.252)*wheel[:,6]
        assert radial.min()>.245
assert (rows[:,3]==0xb19555).any() and (rows[:,3]==0x5d6558).any()
print(f'Trolley: {len(rows)//3} triangles, four outward-facing grounded tyres, unchanged envelope and stand offsets.')

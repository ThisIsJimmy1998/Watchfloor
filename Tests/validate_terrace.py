"""Exercise south terrace geometry headlessly. Usage: validate_terrace.py [project_root]."""
from pathlib import Path
import os, subprocess, tempfile, sys
here=Path(__file__).resolve().parent
default=here.parent
world=(Path(sys.argv[1]) if len(sys.argv)>1 else default)/'Source/Watchfloor/World'
code=(world/'FlightWorld.cpp').read_text()
art=(world/'AirsideDetail.inl').read_text()
assert art.count('TerraceHall(')==2
assert 'Field==2 && Width>=90. && Depth>=55.' in art
assert 'Shed(X,Y,W,D,Long?9.8:12.1);' in code
methods=art[art.index('    const FLinearColor Rim='):art.index('    void ServiceLane(')]
geometry=code[code.index('        void Rect(FVector Center,'):code.index('        UProceduralMeshComponent* Flush(')]
cases=code[code.index('    for(double X:{1624.'):code.index('        Apron(X-W*.5-11.')]
source=r"""
#include <algorithm>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <vector>
#include <cstdint>
using int32=int;
using uint32=unsigned;
constexpr double Tau=6.283185307179586;
constexpr int Paving=0,Tarmac=3,Paint=4;
namespace FMath {
 double Abs(double a){return fabs(a);}
 double Cos(double a){return cos(a);}
 double Sin(double a){return sin(a);}
 double DegreesToRadians(double a){return a*Tau/360.;}
 int RoundToInt(double a){return int(round(a));}
 int CeilToInt(double a){return int(ceil(a));}
}
struct FRandomStream {
 uint32 seed;
 explicit FRandomStream(int s):seed(s){}
 float FRand(){seed=196314165u*seed+907633515u;return (seed>>9)/8388608.f;}
 int RandRange(int a,int b){return a+int(FRand()*(1+b-a));}
 double FRandRange(double a,double b){return a+FRand()*(b-a);}
};
struct FVector {
 double X,Y,Z;
 FVector(double x,double y,double z):X(x),Y(y),Z(z){}
 static const FVector UpVector;
 FVector operator*(double t)const{return {X*t,Y*t,Z*t};}
 FVector operator-()const{return (*this)*-1.;}
 FVector operator+(FVector v)const{return {X+v.X,Y+v.Y,Z+v.Z};}
 FVector operator-(FVector v)const{return (*this)+(-v);}
 FVector cross(FVector v) const{return {Y*v.Z-Z*v.Y,Z*v.X-X*v.Z,X*v.Y-Y*v.X};}
 double dot(FVector v) const{return X*v.X+Y*v.Y+Z*v.Z;}
};
const FVector FVector::UpVector{0,0,1};
using FLinearColor=double;
double Color(unsigned c){
 auto srgb=[](int p){return pow(((p&255)/255.+.055)/1.055,2.4);};
 return .2126*srgb(c>>16)+.7152*srgb(c>>8)+.0722*srgb(c);
}
struct Geometry{
 int vertices=0, tri=0;
 std::vector<FVector> pts;
 double area=0.,lum=0.,last=0.,lastZ=0.;
 int strips=0;
 bool check;
 struct AppendIndices {void Append(std::initializer_list<int> a){assert(a.size()==12);}} Indices;
 int Vertex(FVector p,FVector,FLinearColor,int){pts.push_back(p);return vertices++;}
 void Quad(FVector A,FVector B,FVector C,FVector D,FLinearColor tint,int mat=Paint,float rough=.82f){
    FVector n=(B-A).cross(D-A), n2=(D-C).cross(B-C);
    assert(n.dot(n2)>1.e-11);
    assert(tint>0. && tint<1.01 && rough>0.f && rough<=1.f);
    pts.insert(pts.end(),{A,B,C,D});
    vertices+=4;tri+=2;
    if(check && rough==.64f) {
      assert(n.Z>0. && C.Z==B.Z && D.Z==A.Z);
      if(strips){assert(fabs(A.X-last)<1.e-6 && fabs(A.Z-lastZ)<1.e-6);}
      last=B.X;lastZ=B.Z;area+=n.Z;lum+=n.Z*tint;strips++;
    }
 }
""" + geometry + r"""
};
struct Detail{
 Geometry& Shell;
 Geometry& Deck;
""" + methods + r"""
};
int main(){
 int total=0,old=0;
 for(float weather:{.76f,1.08f}){
 total=old=0;
""" + cases + r"""
        const double H=Long?9.8:12.1;
        Geometry shell,deck;
        shell.check=true; deck.check=false;
        Detail{shell,deck}.Workshop(X,Y,W,D,H,2,weather);
        const double wing=Long?11.5:W>100.?9.:13.;
        const double target=(W-2*wing)*(D+1.04);
        assert(std::abs(shell.area-target)<1.e-5);
        assert(shell.strips==(Long?36:44));
        assert(shell.lum/shell.area>.46 && shell.lum/shell.area<.84);
        for(auto* g:{&shell,&deck})for(auto p:g->pts){
           assert(std::isfinite(p.X+p.Y+p.Z));
           assert(std::abs(p.X-X)<=W*.5+1.);
           assert(p.Y>=Y-D*.5-12.31 && p.Y<=Y+D*.5+1.);
           assert(p.Z>=-.25 && p.Z<=H+3.3);
           if(g==&deck)assert(p.Z>-.064 && p.Z<-.006);
        }
        auto count=shell.vertices+deck.vertices;
        auto po=Geometry{},do_=Geometry{};
        Detail{po,do_}.Original(X,Y,W,D,H,2,weather);
        auto ref=po.vertices+do_.vertices;
        assert(count<5600);
        total+=count;old+=ref;
        printf("X %g, weather %.2f: %d strips, %.0f m2 roof, %.3f linear luminance. Vertices %d -> %d\n",
                    X,weather,shell.strips,shell.area,shell.lum/shell.area,ref,count);
    }
    printf("Total vertices %d -> %d, delta %+d\n",old,total,total-old);
 }
 for(int f:{0,1,2}){
   Geometry s{},d{},s0{},d0{};
   Detail{s,d}.Workshop(1792.,500.,37.,25.,8.,f,.91f);
   Detail{s0,d0}.Original(1792.,500.,37.,25.,8.,f,.91f);
   for(auto pair:{std::pair{&s,&s0},std::pair{&d,&d0}}){
     const auto &a=pair.first->pts,&b=pair.second->pts;
     assert(a.size()==b.size());
     for(size_t i=0;i<a.size();++i)assert((a[i]-b[i]).dot(a[i]-b[i])==0.);
   }
 }
 puts("PASS: continuous outward roof strips, surveyed footprint, grade, markings and road limits. Small workshops identical.");
}
"""
original=methods[methods.index('    void Workshop('):].replace('void Workshop(','void Original(')
start=original.index('        if(Field==2')
end=original.index('        constexpr uint32 Roofs')
source=source.replace('    void Workshop(',original[:start]+original[end:]+'    void Workshop(')
with tempfile.TemporaryDirectory() as tmp:
    cpp=Path(tmp)/'test.cpp'
    cpp.write_text(source)
    test=cpp.with_suffix('')
    subprocess.run([os.environ.get('CXX','c++'),'-std=c++17',str(cpp),'-o',str(test)],check=True)
    subprocess.run([str(test)],check=True)

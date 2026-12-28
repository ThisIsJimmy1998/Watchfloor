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
terrace=(world/'Terrace.inl').read_text()
parking=terrace[terrace.index('    for(double X:{1484.'):terrace.index('    Office(1362.')]
assert 'ParkCar(A,B,S,Finish' in parking
source=r"""
#include <algorithm>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <vector>
#include <cstdint>
#define UE_ARRAY_COUNT(a) (sizeof(a)/sizeof(*a))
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
 static const FVector UpVector, ForwardVector;
 FVector operator*(double t)const{return {X*t,Y*t,Z*t};}
 FVector operator-()const{return (*this)*-1.;}
 FVector operator+(FVector v)const{return {X+v.X,Y+v.Y,Z+v.Z};}
 FVector operator-(FVector v)const{return (*this)+(-v);}
 FVector cross(FVector v) const{return {Y*v.Z-Z*v.Y,Z*v.X-X*v.Z,X*v.Y-Y*v.X};}
 double dot(FVector v) const{return X*v.X+Y*v.Y+Z*v.Z;}
 static FVector CrossProduct(FVector a,FVector b){return a.cross(b);}
 FVector GetSafeNormal() const {assert(dot(*this)>1.e-14);return (*this)*(1./sqrt(dot(*this)));}
};
const FVector FVector::UpVector{0,0,1};
const FVector FVector::ForwardVector{1,0,0};
FVector operator*(double v,FVector p){return p*v;}
using FLinearColor=double;
double Color(unsigned c){
 auto srgb=[](int p){return pow(((p&255)/255.+.055)/1.055,2.4);};
 return .2126*srgb(c>>16)+.7152*srgb(c>>8)+.0722*srgb(c);
}
struct Geometry{
 int vertices=0, tri=0;
 struct Points:std::vector<FVector>{int Num()const{return int(size());}} P;
 double area=0.,lum=0.,last=0.,lastZ=0.;
 int strips=0;
 bool check=false;
 struct AppendIndices {
    std::vector<int> values;
    void Append(std::initializer_list<int> a) {
        assert(a.size()==12 || a.size()==6 || a.size()==3);
        values.insert(values.end(),a.begin(),a.end());
    }
 } Indices;
 int Vertex(FVector p,FVector n,FLinearColor tint,int,float rough=.82f) {
    assert(std::isfinite(p.X+p.Y+p.Z) && std::isfinite(n.X+n.Y+n.Z));
    assert(tint>0. && tint<1.01 && rough>0.f && rough<=1.f);
    P.push_back(p);return vertices++;
 }
 int triangles()const{
    auto& idx=Indices.values;
    for(size_t i=0;i<idx.size();i+=3){
        auto a=P.at(idx[i]),b=P.at(idx[i+1]),c=P.at(idx[i+2]);
        auto cross=(b-a).cross(c-a); assert(cross.dot(cross)>1.e-15);
    }
    return tri+int(idx.size()/3);
 }
 void Quad(FVector A,FVector B,FVector C,FVector D,FLinearColor tint,int mat=Paint,float rough=.82f){
    FVector n=(B-A).cross(D-A), n2=(D-C).cross(B-C);
    assert(n.dot(n2)>1.e-11);
    assert(tint>0. && tint<1.01 && rough>0.f && rough<=1.f);
    P.insert(P.end(),{A,B,C,D});
    vertices+=4;tri+=2;
    if(check && rough==.64f) {
      assert(n.Z>0. && C.Z==B.Z && D.Z==A.Z);
      if(strips){assert(fabs(A.X-last)<1.e-6 && fabs(A.Z-lastZ)<1.e-6);}
      last=B.X;lastZ=B.Z;area+=n.Z;lum+=n.Z*tint;strips++;
    }
 }
""" + geometry + r"""
};
using FFieldGeometry=Geometry;
struct Detail{
 Geometry& Shell;
 Geometry& Deck;
""" + methods + r"""
};
int main(){
 // Count vehicles separately to retain the original workshop budget.
 // Exercise all three paint variants and both cargo configurations.
 int truck=0,open=0,covered=0;
 for(int i=0;i<5;++i){
    Geometry shell{},deck{};
    if(i<3)Detail{shell,deck}.Van(0.,0.,i);
    else Detail{shell,deck}.Cart(0.,0.,i==4);
    FVector lo(100,100,100),hi(-100,-100,-100);
    for(auto v:shell.P) {
        lo={std::min(lo.X,v.X),std::min(lo.Y,v.Y),std::min(lo.Z,v.Z)};
        hi={std::max(hi.X,v.X),std::max(hi.Y,v.Y),std::max(hi.Z,v.Z)};
    }
    const auto extent=hi-lo;
    assert(std::abs(lo.Z+.064)<1e-9 && deck.vertices==0);
    const int faces=shell.triangles();
    if(i<3){
        assert(std::abs(extent.X-5.69)<.002 && std::abs(extent.Y-2.31)<.002 && std::abs(extent.Z-2.26)<.002);
        assert(faces>2000 && faces<4200 && (!truck || truck==shell.vertices)); truck=shell.vertices;
    }else{
        assert(extent.X<4.32 && extent.Y<1.58 && extent.Z<1.93);
        assert(faces>1000 && faces<2200);(i==3?open:covered)=shell.vertices;
    }
    printf("Support %d %.3f x %.3f x %.3f m, %d triangles\n",i,extent.X,extent.Y,extent.Z,faces);
    for(double grade:{-.043,-.047,-.048,-.064,-.075,-.078,-.081,-.086,-.120}){
        Geometry vehicle{};
        if(i<3) Detail{vehicle,deck}.Van(434.,-406.,i,grade);
        else Detail{vehicle,deck}.Cart(433.,-411.,i==4,grade);
        int patches[4]{};
        for(auto p:vehicle.P){
            assert(p.Z>=grade-1.e-9);
            if(std::abs(p.Z-grade)>1.e-9) continue;
            const double x=p.X-(i<3?434.:433.),y=p.Y+(i<3?406.:411.);
            assert(std::abs(std::abs(x)-(i<3?1.62:.88))<.08);
            assert(std::abs(std::abs(y)-(i<3?.827:.613))<.09);
            ++patches[(x>0?2:0)+(y>0?1:0)];
        }
        for(int n:patches) assert(n==4);
        assert(vehicle.triangles()==faces && !deck.vertices);
    }
 }
 puts("45 support placements, four flat tyre contacts at each deck elevation.");
 // The narrowest resurfaced Basa yard used to leave the outer axle beyond
 // the raised infill. Both the tractor and the dolly must sit on the pad.
 {
    Geometry shell{},deck{};
    const double width=25.401;
    Detail{shell,deck}.Workshop(1727.,-525.,width,15.,5.,0,1.f,-.081);
    int contacts=0;
    for(auto p:shell.P) if(std::abs(p.Z+.081)<1.e-9){
        assert(std::abs(p.X-1727.)<width*.5+1.5 && p.Y>=-525. && p.Y<=-478.);
        ++contacts;
    }
    assert(contacts==32);
 }
 {
    // Run the actual six parking courts with their production lot seeds.
    Geometry Solid{},Land{};
    const auto Tar=Color(0x545651),Bone=Color(0xcecdc0);
    auto Mark=[](double,double,double,double,double){};
#include "CourtCars.inl"
""" + parking + r"""
    const int faces=Solid.triangles();
    int contacts=0;
    for(auto p:Solid.P) {
        bool inside=false;
        for(double row:{1484.,1673.,2017.,2337.,2660.,3112.})
            if(std::abs(std::abs(p.X-row)-10.)<2.95)inside=true;
        assert(inside && p.Y>507. && p.Y<548.);
        assert(p.Z>=-.072001 && p.Z<1.45);
        if(p.Z<-.07199)++contacts;
    }
    const int cars=contacts/8;
    assert(contacts==cars*8 && cars>55 && cars<120 && faces/cars<600);
    printf("Six parking courts, %d cars with four tyres on the slab, %d triangles\n",cars,faces);
 }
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
        for(auto* g:{&shell,&deck})for(auto p:g->P){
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
        const int style=FRandomStream(FMath::RoundToInt(X*79.+Y*13.)).RandRange(0,4);
        int contacts=0;
        for(auto p:shell.P) if(std::abs(p.Z+.043)<1.e-9){
            assert(std::abs(std::abs(p.X-X)-(W-wing)*.5)<(wing-1.)*.5);
            assert(std::abs(p.Y-(Y-D*.5-6.7))<5.7*.5);
            ++contacts;
        }
        assert(contacts==16*((style!=2)+(style!=0)));
        const int vehicles=(style!=2?truck:0)+(style==0?0:style==2?covered:open);
        assert(count>vehicles && count-vehicles<5600);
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
     const auto &a=pair.first->P,&b=pair.second->P;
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
    subprocess.run([os.environ.get('CXX','c++'),'-std=c++17','-I',str(world),str(cpp),'-o',str(test)],check=True)
    subprocess.run([str(test)],check=True)

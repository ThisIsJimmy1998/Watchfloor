"""Run the production wake mesh and M_Wake expressions on the CPU using Clang.
The CPU samples represent a resolved close-up (fixed texture derivatives).
No renderer, GPU, texture readback, or Unreal installation is needed.
"""
from pathlib import Path
import ast
import re
import subprocess
import tempfile

if not __debug__:
    raise RuntimeError("Run with assertions enabled")
root = Path(__file__).resolve().parents[1]
renderer = root/'Source/Watchfloor'
sites = (renderer/'Sites.cpp').read_text()
geometry = sites[sites.index('struct FShipWake'):sites.index('#include "Localities/DragonArt.inl"')]
shader = (root/'Tools/Art/wakes.py').read_text()
assert 'Wake->SetupAttachment(Body)' in sites and 'Wake->SetRelativeScale3D(Scale.Reciprocal())' in sites
assert 'Kn>.8 && Elevation==-2.' in sites and 'Wake->SetVisibility(UnderWay)' in sites
assert 'WakeCurrent.At(C.data["t"].n())' in sites and 'WashCurrent' in sites
assert 'MP_WORLD_POSITION_OFFSET' in shader and "node('Time'" not in shader

# Expand only the pure noise generator and expression strings from wakes.py.
pieces = {}
for statement in ast.parse(shader).body:
    if isinstance(statement, ast.FunctionDef) and statement.name == 'noise':
        exec(compile(ast.Module(body=[statement], type_ignores=[]), 'noise', 'exec'), pieces)
    if isinstance(statement, ast.Assign) and isinstance(statement.value, ast.Call):
        if getattr(statement.value.func, 'id', None) == 'expression':
            text = eval(compile(ast.Expression(statement.value.args[1]), 'expression', 'eval'), pieces)
            pieces[statement.targets[0].id] = re.sub(r'(?<![.\w])(?:\d+\.\d*|\.\d+)(?![.\w])', r'\g<0>f', text)

cpp = r'''
#include "Localities/WakeMotion.h"
#include <vector>
#include <cassert>
#include <cstdio>
#include <initializer_list>
#include <cmath>
#include <cstdint>
using int32=int;
using uint32=std::uint32_t;
const double UE_PI=3.141592653589793;
struct FVector2D {
    double X=0,Y=0;
    FVector2D operator*(double d) const {return {X*d,Y*d};}
    FVector2D operator+(FVector2D b) const {return {X+b.X,Y+b.Y};}
    FVector2D operator-(FVector2D b) const {return {X-b.X,Y-b.Y};}
};
struct FVector {
    double X=0,Y=0,Z=0;
    FVector operator*(double d) const {return {X*d,Y*d,Z*d};}
};
struct FLinearColor {
    float A=0;
    int ToFColor(bool) const {return 0;}
};
FLinearColor Surface(int){return {};}
struct FRandomStream {
    uint32 seed;
    explicit FRandomStream(int s):seed(s){}
    double FRand(){seed=196314165u*seed+907633515u;return double(seed>>9)/8388608.;}
};
namespace FMath {
    template<class T>T Clamp(T x,T l,T h){return std::clamp(x,l,h);}
    double Max(double a,double b){return std::max(a,b);}
    double Min(double a,double b){return std::min(a,b);}
    double Sin(double a){return std::sin(a);}
    double Cos(double a){return std::cos(a);}
    double Sqrt(double a){return std::sqrt(a);}
    double Exp(double a){return std::exp(a);}
    double Abs(double a){return std::abs(a);}
    FLinearColor Lerp(FLinearColor,FLinearColor,float){return {};}
    double SmoothStep(double a,double b,double x){double t=Clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
}
struct VertexData {FVector Position;int Color;FVector2D UV0,UV1,UV2,UV3;};
template<class T>struct Buffer:std::vector<T>{
    void Reserve(int n){this->reserve(n);}
    int Num() const {return int(this->size());}
    auto& AddDefaulted_GetRef(){return this->emplace_back();}
    void Append(std::initializer_list<T> ids){this->insert(this->end(),ids);}
};
struct FProcMeshSection {
    Buffer<VertexData> ProcVertexBuffer;
    Buffer<uint32> ProcIndexBuffer;
    struct Bounds { void operator+=(FVector){} Bounds ExpandBy(FVector){return {};} } SectionLocalBox;
};
''' + geometry + r'''
using float2=float __attribute__((ext_vector_type(2)));
using float3=float __attribute__((ext_vector_type(3)));
using float4=float __attribute__((ext_vector_type(4)));
float2 v2(float a,float b){return {a,b};}
float3 v3(float a,float b,float c){return {a,b,c};}
float3 v3(float2 a,float z){return {a.x,a.y,z};}
float4 v4(float a,float b,float c,float d){return {a,b,c,d};}
float2 pairOf(FVector2D p){return {float(p.X),float(p.Y)};}
float dot(float2 a,float2 b){return a.x*b.x+a.y*b.y;}
float dot(float3 a,float3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
float length(float2 p){return std::sqrt(dot(p,p));}
float saturate(float x){return std::clamp(x,0.f,1.f);}
float smoothstep(float a,float b,float x){return FMath::SmoothStep(a,b,x);}
float2 smoothstep(float a,float b,float2 x){return {smoothstep(a,b,x.x),smoothstep(a,b,x.y)};}
float2 fwidth(float2){return {.03f,.03f};}
template<class V> V frac(V p){return p-__builtin_elementwise_floor(p);}
template<class V> V floor(V p){return __builtin_elementwise_floor(p);}
template<class V> V sin(V p){return __builtin_elementwise_sin(p);}
template<class V> V lerp(V a,V b,float t){return a+(b-a)*t;}
using std::abs;
#define float2(...) v2(__VA_ARGS__)
#define float3(...) v3(__VA_ARGS__)
#define float4(...) v4(__VA_ARGS__)
float3 move(float2 Station,float2 Motion,float2 Shape,float Flow,float3 Bow){
''' + pieces['displace'] + r'''
}
float4 field(float2 Plan,float Travel,float Flow){
''' + pieces['detail'] + r'''
}
float matte(float2 Shape,float4 Patch){
''' + pieces['roughness'] + r'''
}
float alpha(float2 Shape,float4 Patch){
''' + pieces['opacity'] + r'''
}
float3 color(float2 Shape,float4 Patch,float3 Tint){
''' + pieces['pigment'] + r'''
}
float3 displacement(const VertexData& v,float phase,float3 bow={1,0,0}){
    return move(pairOf(v.UV3),pairOf(v.UV2),pairOf(v.UV0),phase,bow);
}
int main(){
    constexpr uint32 Seed=35470;
    const auto current=WatchWake::Flow(157.,Seed,false);
    assert(current.At(0.)!=WatchWake::Flow(157.,Seed+1,false).At(0.));
    // Small craft, combatants and towed cages may start at different
    // phases. The watch can revisit the same time after any other frame.
    for(double hull:{17.,49.,157.,180.,282.}) for(bool tow:{false,true}){
        const auto flow=WatchWake::Flow(hull,Seed,tow);
        assert(flow.Rate>0 && flow.Rate<=8.5 && flow.Offset>=0 && flow.Offset<256.);
        const double seam=(256.-flow.Offset)/flow.Rate;
        assert(flow.At(seam-.001)>255.99 && flow.At(seam+.001)<.01);
        for(double t:{0.,seam-.001,86399.83,86400.,172800.}){
            const double start=flow.At(t);
            const double delta=std::fmod(flow.At(t+.33)-start+256.,256.);
            assert(std::abs(delta-.33*flow.Rate)<1.e-8);
            assert(WatchWake::Flow(hull,Seed,tow).At(t)==start);
        }
    }
    double maxError=0,peakMove=0;
    for(double speed:{1.,3.,8.,15.,19.3,25.,35.}){
        const FShipWake hull(Seed,157.,17.,speed,false);
        const auto& verts=hull.Section.ProcVertexBuffer;
        assert(verts.size()<=5184 && hull.Section.ProcIndexBuffer.size()<=19968);
        const double spacing=2.*UE_PI*std::pow(speed*.514444,2)/9.80665;
        const float now=current.At(8760.),later=current.At(8760.5);
        int count=0;
        double last=0;
        for(size_t i=0;i<verts.size();++i){
            const auto& v=verts[i];
            const auto a=displacement(v,now),b=displacement(v,later);
            const auto c=displacement(v,now,v3(0,1,0));
            assert(std::abs(a.y+c.x)<1.e-5 && std::abs(a.x-c.y)<1.e-5);
            assert(length(a.xy)<=118.01 && std::abs(a.z)<11. && v.Position.Z+a.z>0.);
            const auto same=displacement(verts[3*(i/3)+1],now);
            assert(length(a.xy-same.xy)<1.e-5);
            const auto d=displacement(v,0)-displacement(v,256);
            assert(length(d.xy)<.01 && std::abs(d.z)<.01);
            peakMove=std::max(peakMove,double(length(a.xy-b.xy)));
            if(v.UV0.X<0 && std::abs(v.Position.Y)<1.e-6){
                assert(length(a.xy)==0. && length(b.xy)==0.);
                if(count) maxError=std::max(maxError,std::abs((last-v.Position.X)/100.-spacing));
                ++count;last=v.Position.X;
            }
        }
        assert(count==8);
    }
    assert(maxError<1.e-8 && peakMove>15.);
    // The two QA vessels must have visibly arced, intermittent shoulders.
    // Inspect the centre vertex of every ribbon station from 35 to 80%
    // of the semispan, excluding the intentionally steady centre and tips.
    for(double speed:{10.7,12.4}){
        const double wave=WatchWake::Wavelength(speed*.514444);
        double curl=0.,breaks=0.,samples=0.;
        for(int seed=0;seed<32;seed++){
            const FShipWake hull(seed,speed<11?157.:180.,speed<11?17.:20.,speed,false);
            const auto& points=hull.Section.ProcVertexBuffer;
            for(int i=0;i<8;i++){
                const int mid=points.Num()-(8-i)*41*3+20*3+1;
                const auto& centre=points[mid];
                assert(centre.UV0.X==-1. && centre.UV0.Y>0. && centre.Position.Y==0.);
                for(int offset=-16;offset<=16;offset++){
                    if(std::abs(offset)<7) continue;
                    const auto& lip=points[mid+offset*3];
                    curl+=(centre.Position.X-lip.Position.X)/(100.*wave);
                    breaks+=lip.UV0.Y<.05*centre.UV0.Y;
                    ++samples;
                }
            }
        }
        assert(curl/samples>.13 && breaks/samples>.33 && breaks/samples<.65);
    }
    int changed=0;
    double rough=0,coverage=0,diff=0,largestWrap=0,downstream=0,upstream=0;
    for(int i=0;i<4096;++i){
        const float2 p={-84.f-.755f*(i%128),.425f*(i/128-16)};
        auto patch=[&](double t){return field(p,WatchWake::Travel(t),current.At(t));};
        const auto a=patch(86399.),b=patch(86399.3),c=patch(86399.);
        for(int j=0;j<4;++j) assert(a[j]==c[j] && std::isfinite(b[j]));
        const float2 shape={-1,.44f};
        const float3 tint={.17f,.31f,.32f};
        const auto variation=abs(color(shape,a,tint).y-color(shape,b,tint).y);
        // Local X points toward the bow. A feature at p should travel
        // aft over .3 seconds. Noise flicker has no preferred direction.
        const float2 step={float(.75*current.Rate*.3),0.f};
        auto error=[&](float2 sample){
            const auto moved=field(sample,WatchWake::Travel(86399.3),current.At(86399.3));
            return abs(color(shape,a,tint).y-color(shape,moved,tint).y);
        };
        downstream+=error(p-step);upstream+=error(p+step);
        diff+=variation;changed+=variation>.04;
        coverage+=alpha(shape,a);rough+=matte(shape,a);
        for(auto delta:{field(p,192,0)-field(p,192,256),field(p,0,112)-field(p,256,112)})
            for(int j=0;j<4;++j)largestWrap=std::max(largestWrap,double(abs(delta[j])));
    }
    printf("7 speeds, max spacing error %.3g m. Motion %.2f cm. 4096 samples: changed %d, mean change %.3f, wrap %.5f, coverage %.3f, roughness %.3f\n",maxError,peakMove,changed,diff/4096,largestWrap,coverage/4096,rough/4096);
    printf("Matched foam error: aft %.3f, forward %.3f\n",downstream/4096,upstream/4096);
    assert(downstream<.5*upstream && downstream<.5*diff);
    assert(changed>2200 && diff/4096>.07 && coverage/4096>.47 && rough/4096>.70 && largestWrap<.004);
}
'''
with tempfile.TemporaryDirectory() as work:
    binary = Path(work)/'check'
    subprocess.run(['clang++','-std=c++20','-Wall','-Wextra','-Werror','-O2','-I',str(renderer),
                    '-x','c++','-','-o',str(binary)],input=cpp,text=True,check=True)
    subprocess.run([binary],check=True)

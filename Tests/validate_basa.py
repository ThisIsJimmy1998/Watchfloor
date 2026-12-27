"""Run the actual mineral classifier and compiled pigment expressions on the local airfield survey."""
from pathlib import Path
import argparse,os,struct,zlib,tempfile,subprocess
from PIL import Image
import numpy as np
from scipy import ndimage as nd
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--project',type=Path,default=Path.cwd())
p.add_argument('--draft',type=Path,help='optional two modified files before integration')
p.add_argument('--survey',type=Path,help='T_Basa.jpg from the normal survey preparation')
a=p.parse_args()
base=a.project.resolve()
draft=(a.draft or base).resolve()
art=base/'Tools/Art'
source=(draft/'Source/Watchfloor/World/FlightWorld.cpp').read_text()
farmland=(draft/'Tools/Art/farmland.py').read_text()
materials=(art/'materials.py').read_text()
land=materials[materials.index('def land():'):materials.index("prop.MP_NORMAL)",materials.index('def land():'))]
# Fail if another material use of this coordinate is introduced without review.
uses=[s.strip() for s in land.splitlines() if 'Kind.y' in s]
assert len(uses)==13,uses
assert all(any(s in row for s in ['Kind.y>1.5','Kind.y-2.','saturate(Kind.y)','Kind.y>0.','smoothstep(.08,.86,-Kind.y)','smoothstep(0.,.024,Kind.y)']) for row in uses),uses
assert 'abs(GridWS.x+1536.)<.5 && abs(GridWS.y+3072.)<.5) agriculture=0.' in land
assert 'Farm.z' not in land and 'Farm.y' in land and 'harvest + rock' in land
assert 'UV.Emplace(double(Substrate), 0.);' in source
assert 'Kind.y' not in (art/'cliff.py').read_text()
assert 'Kind.y' not in (art/'surfaces.py').read_text()
ns={'__file__':str(art/'farmland.py')}
exec(compile(farmland,'farmland.py','exec'),ns)
grain,finish=ns['cultivated']()
assert 'float fields=smoothstep(.021,.136,-Kind.y)*(1.-smoothstep(.003,.014,abs(Kind.x-1.)))' in grain
assert 'float mask=fields*active*MapCoord.z*(1.-water)*(1.-hard)' in grain
assert 'harvest)*mask;' in grain
assert 'float3 weights' in finish
shade=finish[finish.index('// Basa only.'):]
flag=source[source.index('    bool BasaGravel('):source.index('    // The cleared field dries')]
call=source[source.index('            if(Scene==0 && Cell.Cover==60 && Apron==0.f'):source.index('            if (Cell.Cover==40) Land.UV.Last()')]
call=call.replace('Land.UV.Last().Y=-.125;', 'return true;')
assert 'Land.UV' not in call
file=(base/'Content/Art/Relief/Basa.wft').read_bytes()
magic,nx,ny,datum,span,_,_=struct.unpack_from('<4sHHffII',file)
assert magic==b'WFT2' and (nx,ny)==(1169,573)
raw=zlib.decompress(file[24:])[:nx*ny*7]
cells=np.frombuffer(raw,np.dtype([('height','<i2'),('shore','i1'),('rgb','u1',3),('cover','u1')])).reshape(ny,nx)
j,i=np.indices((ny,nx));x=(i-nx//2)*14+1600;y=(j-ny//2)*14
height=cells['height'].astype(int)
cover=cells['cover'];inland=cells['shore'].astype(int)*8
candidates=(cover==60)&(abs(i-nx//2)<=468-7)&(abs(j-ny//2)<=170-7)&(inland>86)&((x< -400)|(x>3010)|(abs(y)>680))
protect=nd.maximum_filter(np.isin(cover,[40,50]),3)
expected=np.zeros_like(cover,dtype=bool)
slots=np.arange(-7,8)
disc=slots[:,None]**2+slots[None,:]**2<=49
for r,c in zip(*np.where(candidates&~protect)):
    region=np.s_[r-7:r+8,c-7:c+8]
    expected[r,c]=np.any(disc&(cover[region]==80)&(inland[region]>0)&(np.abs(height[region]-height[r,c])<=16))
assert expected.sum()>1000
assert not np.any(expected&protect)
# Compile the actual C++ land flag and the HLSL arithmetic with host vector helpers.
host=r"""
#include <algorithm>
#include <cmath>
#include <cassert>
#include <iostream>
#include <vector>
#include <cstdint>
using int32=int;
struct FMath{template<class T>static auto Abs(T v){return std::abs(v);}};
struct FFieldAtlas {
    static constexpr int NearX=468,NearY=170,Width=1169,Rows=573,RadiusX=584,RadiusY=286;
    struct FCell{
        uint8_t Low,High;int8_t Shore;uint8_t R,G,B,Cover;
        double Altitude()const{return int16_t(uint16_t(Low)|(uint16_t(High)<<8))*.25;}
    };
    std::vector<FCell> Grid;
};
using std::abs;
struct float3{float r,g,b;
    float3(float x,float y,float z):r(x),g(y),b(z){}
    float3 operator*(float3 v)const{return {r*v.r,g*v.g,b*v.b};}
    float3 operator*(float v)const{return {r*v,g*v,b*v};}
    void operator*=(float v){r*=v;g*=v;b*=v;}
};
struct float2 {float x,y;};
struct coord{float z;};
float dot(float3 a,float3 b){return a.r*b.r+a.g*b.g+a.b*b.b;}
float max(float a,float b){return std::max(a,b);}
float min(float a,float b){return std::min(a,b);}
float smoothstep(float a,float b,float x){float t=std::clamp((x-a)/(b-a),0.f,1.f);return t*t*(3-2*t);}
float3 lerp(float3 a,float3 b,float t){return {a.r*(1-t)+b.r*t,a.g*(1-t)+b.g*t,a.b*(1-t)+b.b*t};}
"""+flag+r"""
bool Selected(const FFieldAtlas& Survey,int Scene,int I,int J,float Apron) {
    const auto& Cell=Survey.Grid[J*Survey.Width+I];
    const double X=1600.+14.*(I-584), Y=14.*(J-286), Inland=8.*Cell.Shore;
"""+call+r"""
    return false;
}
int main(){
    FFieldAtlas Grid;
    static_assert(sizeof(FFieldAtlas::FCell)==7);
    Grid.Grid.resize(Grid.Width*Grid.Rows);
    std::cin.read((char*)Grid.Grid.data(),Grid.Grid.size()*7);
    assert(std::cin);
    for(int j=0;j<Grid.Rows;j++)for(int i=0;i<Grid.Width;i++){
        assert(!Selected(Grid,1,i,j,0)&&!Selected(Grid,2,i,j,0)&&!Selected(Grid,0,i,j,.01f));
        std::cout.put(Selected(Grid,0,i,j,0));
    }
    float v[13];
    while(std::cin.read((char*)v,sizeof(v))){
        float3 dry(v[0],v[1],v[2]),Survey(v[3],v[4],v[5]);
        float2 Kind{v[6],v[7]},GridWS{v[8],v[9]};
        coord Farm{v[10]},MapCoord{v[11]};float Amount=v[12];
"""+shade+r"""
        std::cout.write((char*)&dry,12);
    }
}
"""
def linear(srgb):
    rgb=srgb.astype('f4')/255.
    return np.where(rgb<.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
def display(rgb):
    v=np.maximum(rgb,0.)
    return 255*np.where(v<=.0031308,v*12.92,1.055*v**(1./2.4)-.055)
path=a.survey or base/'Saved/Survey/T_Basa.jpg'
if path.exists() or a.survey:
    texture=np.asarray(Image.open(path))
    assert texture.shape==(4096,8192,3)
    survey=linear(texture[((y+3072)/1.5).astype(int).clip(0,4095),((x+1536)/1.5).astype(int).clip(0,8191)])
    print('Using generated 1.5 m survey colour.')
else:
    survey=linear(cells['rgb'])
    print('Using source colour on the registered 14 m field grid. The generated texture is optional.')
cropland=(cover==40)&(x>=3350)&(x<6750)&(y> -1750)&(y<650)
groups=[]
def add(name,region,colour,kind,stage=0.,grid=(-1536.,-3072.),rim=1.,amount=.85):
    sample=survey[region]
    data=np.zeros((len(sample),13),'f4')
    data[:,:3]=linear(np.array(colour));data[:,3:6]=sample
    data[:,6:8]=kind;data[:,8:10]=grid;data[:,10:]=stage,rim,amount
    groups.append((name,data))
# Hold the actual 1.7 frame's representative ground response fixed while
# applying different survey samples. Do not claim an in-engine rerender.
green=(survey[:,:,1]-survey[:,:,0])>.025
add('leaf',cropland&green,[92,93,58],(1.,-.5),-.16)
add('cut',cropland&green,[108,99,64],(1.,-.5),.39)
add('dry',cropland&(survey[:,:,1]<=survey[:,:,0]),[108,99,64],(1.,-.5),.39)
add('gravel',expected,[127,128,84],(2.,-.125))
add('buildings',cover==50,[100,99,81],(2.,0.))
add('other bare',candidates&~expected,[127,128,84],(2.,0.))
add('water',cover==80,[71,90,73],(1.,0.))
for k in (0.,1.,2.,3.,4.,9.):add('unflagged',expected,[98,99,80],(k,0.))
for grid in [(-2048.,-2048.),(-752.,-1512.),(-1536.,-7168.)]:
    add('other field',expected,[95,99,72],(1.,-.6),-.18,grid)
    add('other rock',expected,[117,110,73],(2.,-.125),0.,grid)
add('disabled',expected,[119,125,88],(2.,-.125),amount=0.)
add('edge',expected,[119,125,88],(2.,-.125),rim=0.)
add('apron',expected,[98,94,58],(1.,.32))
add('no farm',cropland,[94,103,62],(1.,-.5))
with tempfile.TemporaryDirectory() as tmp:
    tmp=Path(tmp)
    src=tmp/'ground.cpp';src.write_text(host)
    subprocess.run([os.environ.get('CXX','clang++'),'-Wall','-Wextra','-Werror','-O2','-std=c++20',str(src),'-o',str(tmp/'check')],check=True)
    output=subprocess.check_output([str(tmp/'check')],input=raw+b''.join(data.tobytes() for _,data in groups))
result=np.frombuffer(output,'u1',count=nx*ny).reshape(ny,nx).astype(bool)
assert np.array_equal(result,expected)
print('Verified',nx*ny,'source vertices,',result.sum(),'eligible gravel, zero flagged crop/building/water vertices.')
print('No gravel vertex touches a cropped or built triangle. Other fields and apron controls unchanged.')
print('Reviewed',len(uses),'Kind.y consumers. Negative rock flags bypass drying, coral, and mowing.')
print('On adjacent turf interpolation, max crop input below Kind.x transition is .125*.014=.00175, below .021 onset.')
out=np.frombuffer(output,'<f4',offset=nx*ny).reshape(-1,3)
k=0;untouched=0;effects={}
for label,data in groups:
    before=data[:,:3];after=out[k:k+len(data)];k+=len(data)
    assert np.isfinite(after).all()
    if label in ('leaf','cut','gravel'):
        assert len(data)>250
        err=np.max(np.abs((before-after)@np.array([.2126,.7152,.0722])))
        assert err<2e-6
        index=2 if label=='gravel' else 0
        def median(rgb):
            p=display(rgb)
            return np.median(p[:,0]-p[:,2] if index==2 else p[:,1]-p[:,0])
        old,new=median(before),median(after)
        effects[label]=new-old
        print(f'{label}: {len(data)} swatches, median {"R-B" if index==2 else "G-R"} {old:.1f} to {new:.1f}, max linear luminance drift {err:.3g}')
    else:
        assert np.array_equal(before,after),label
        untouched+=len(data)
assert k==len(out) and effects['leaf']>6. and 0<effects['cut']<effects['leaf']*.6 and effects['gravel']< -12.
print(untouched,'unmodified ground controls passed, including dry crops, buildings, adjacent soils and other sites.')

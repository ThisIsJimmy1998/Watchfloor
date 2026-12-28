"""Compile the Basa river geometry in isolation and check the local WFT2.

From any directory run python Tests/validate_inland.py with NumPy and a
C++20 compiler. No Unreal, external geography, shader bake or images needed.
The same XY triangles are lifted over raw elevations here, to exercise the
piecewise-planar interpolation independently from the game's AGL grading.
"""
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import zlib

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WORLD = ROOT / "Source/Watchfloor/World"
# Minimal host types. Perlin noise affects only pigment in the water layer.
HOST = r"""
#include <algorithm>
#include <cassert>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <vector>
using int32=int; using uint8=uint8_t;using int8=int8_t;using int16=int16_t;using uint16=uint16_t;
constexpr int32 INDEX_NONE=-1, Rock=2;
#define UE_LOG(...)
template<class T> struct TArray:std::vector<T> {
    int32 Num()const{return int32(this->size());}
    void SetNumZeroed(int n){this->resize(n);}
    void Append(std::initializer_list<T> l){this->insert(this->end(),l);}
};
struct FVector2D{double X,Y;};
struct FVector{
    double X,Y,Z;
    FVector()=default;
    FVector(double x,double y,double z):X(x),Y(y),Z(z){}
    FVector operator+(FVector b)const{return {X+b.X,Y+b.Y,Z+b.Z};}
    FVector operator*(double k)const{return {X*k,Y*k,Z*k};}
    static const FVector UpVector;
};
const FVector FVector::UpVector(0,0,1);
struct FMath{
    template<class T>static auto Abs(T a){return std::abs(a);}
    template<class T>static auto Max(T a,T b){return std::max(a,b);}
    template<class T>static auto Min(T a,T b){return std::min(a,b);}
    template<class T>static auto Clamp(T a,T b,T c){return std::clamp(a,b,c);}
    template<class T,class U>static auto Lerp(T a,T b,U f){return a*(1.-f)+b*f;}
    static double Sqrt(double a){return std::sqrt(a);}
    static double Sign(double a){return a<0?-1:1;}
    static double FloorToDouble(double a){return std::floor(a);}
};
using FLinearColor=double;
double Color(int x){return x;}
float Noise(double,double,double){return 0.f;}
float Ramp(double a,double b,double x){
    const float f=std::clamp(float((x-a)/(b-a)),0.f,1.f);
    return f*f*(3.f-2.f*f);
}
struct FFieldAtlas{
    // ATLAS_CODE
};
// GRAVEL_CODE
struct Mesh{
    TArray<FVector> P;
    TArray<int32> Indices;
    TArray<FVector2D> UV;
    int32 Vertex(FVector p,FVector,FLinearColor,int32,float){
        P.push_back(p);return P.Num()-1;
    }
};
void Emit(int Scene,const FFieldAtlas& Survey,Mesh& Land,Mesh& Water) {
#include "InlandWater.inl"
}
int main(){
    FFieldAtlas Survey;
    Mesh Land,Water;
    auto& Grid=Survey.Grid;
    Grid.resize(Survey.Width*Survey.Rows);
    int rows;
    std::cin.read((char*)&rows,sizeof(rows));
    Survey.Roads.resize(rows);
    std::cin.read((char*)Grid.data(),Grid.size()*sizeof(Grid[0]));
    std::cin.read((char*)Survey.Roads.data(),rows*sizeof(Survey.Roads[0]));
    assert(std::cin);
    for(int j=0;j<Survey.Rows;++j) for(int i=0;i<Survey.Width;++i) {
        const auto& cell=Grid[j*Survey.Width+i];
        const double x=Survey.Centre+Survey.Distance(i-Survey.RadiusX,Survey.NearX);
        const double y=Survey.Distance(j-Survey.RadiusY,Survey.NearY);
        Land.P.push_back(FVector(x,y,cell.Altitude())*100.);
        const bool gravel=BasaGravel(Survey,i,j);
        Land.UV.push_back({cell.Cover==60||cell.Cover==50?2.:1.,gravel?-.125:0.});
    }
    for(int Scene:{1,2,0}){
        Emit(Scene,Survey,Land,Water);
        if(Scene!=0) assert(Water.Indices.empty() && Water.P.empty());
    }
    int banks=0;
    for(const auto& uv:Land.UV) banks+=uv.Y==-.08;
    assert(banks>0);
    std::cerr<<Water.P.Num()<<" vertices, "<<Water.Indices.Num()/3<<" faces, "<<banks<<" tapered bank nodes\n";
    for(int i:Water.Indices) std::cout.write((char*)&Water.P.at(i),sizeof(FVector));
}

"""


def render(grid, roads):
    atlas = (WORLD / "FieldAtlas.h").read_text()
    # Use the real packed cell layout, road geometry and metric transform.
    code = (atlas[atlas.index("    static constexpr int32 NearX"):atlas.index("        FLinearColor Reflectance")]
            + "    };\n" + atlas[atlas.index("    static_assert"):atlas.index("    double Datum")]
            + atlas[atlas.index("    static double Distance"):atlas.index("    const FCell& Nearest")])
    world = (WORLD / "FlightWorld.cpp").read_text()
    gravel = world[world.index("    bool BasaGravel("):world.index("    // The cleared field dries")]
    unit = HOST.replace("// ATLAS_CODE", code).replace("// GRAVEL_CODE", gravel)
    with tempfile.TemporaryDirectory() as folder:
        exe = Path(folder) / "inland"
        subprocess.run([os.environ.get("CXX", "c++"), "-std=c++20", "-O2", "-Wall", "-Wextra",
                        "-Wshadow", "-Werror", "-I", WORLD, "-xc++", "-", "-o", exe],
                       input=unit.encode(), check=True)
        data = struct.pack("<i", len(roads)) + grid.tobytes() + roads.tobytes()
        out = subprocess.check_output([exe], input=data)
    return np.frombuffer(out, "<f8").reshape(-1, 3, 3)


def banks(points, area):
    # Every boundary must be a closed contour, also after GPU float conversion.
    coords, ids = np.unique((points * 100).astype("<f4").reshape(-1, 2), axis=0, return_inverse=True)
    ids = ids.reshape(-1, 3)
    edges = np.stack((ids, np.roll(ids, 1, axis=1)), axis=-1).reshape(-1, 2)
    edges, counts = np.unique(np.sort(edges, axis=1), axis=0, return_counts=True)
    assert counts.max() == 2 and np.all(edges[:, 0] != edges[:, 1])
    shore = edges[counts == 1]
    degree = np.bincount(shore.ravel())
    assert np.all((degree == 0) | (degree == 2)), "crack in the bank"
    pairs = np.concatenate((shore, shore[:, ::-1]))
    pairs = pairs[np.argsort(pairs[:, 0])].reshape(-1, 2, 2)
    rays = coords[pairs[:, :, 1]] - coords[pairs[:, :, 0]]
    lengths = np.linalg.norm(rays, axis=2)
    assert lengths.max() < 500  # 5 metres
    rays /= lengths[:, :, None]
    turns = np.sum(rays[:, 0] * rays[:, 1], axis=1)
    sharp = np.mean(turns > -np.cos(np.pi / 4))
    assert sharp < .02, sharp  # the binary mask gave over 33 percent
    # Propagate component indices along mesh edges. Reject detached specks.
    groups = np.arange(len(coords))
    while True:
        previous = groups.copy()
        np.minimum.at(groups, edges[:, 1], previous[edges[:, 0]])
        np.minimum.at(groups, edges[:, 0], previous[edges[:, 1]])
        groups = groups[groups]
        if np.array_equal(groups, previous):
            break
    sizes = np.bincount(groups[ids[:, 0]], weights=area)
    assert np.min(sizes[sizes > 0]) >= 14**2
    print(f"{np.count_nonzero(sizes)} connected reaches, {sharp:.2%} of bank turns over 45 degrees")


def clearance(roads, centre, points):
    # The distance to a road can decrease by at most the distance travelled.
    # Subtract each face's maximum radius to bound the entire face, including
    # edges that might cross a road between two dry sampled points.
    radius = np.linalg.norm(points - centre[:, None], axis=2).max(axis=1)
    assert radius.max() < 5
    x, y = centre.T
    lower = 30.
    for a, b, c, d, width in roads.astype(float):
        near = ((x > min(a, c) - 30) & (x < max(a, c) + 30) &
                (y > min(b, d) - 30) & (y < max(b, d) + 30))
        if not near.any():
            continue
        dx, dy = c-a, d-b
        s, t = x[near]-a, y[near]-b
        scale = np.clip((s*dx + t*dy) / max(dx*dx + dy*dy, 1e-10), 0., 1.)
        gap = np.hypot(s-scale*dx, t-scale*dy) - np.clip(width*.5, 1.25, 8.) - radius[near]
        lower = min(lower, gap.min())
    assert lower > 3., lower
    print(f"All {len(roads):,} mapped segments clear by at least {lower:.2f} m beyond their lane edges")


def main():
    data = (ROOT / "Content/Art/Relief/Basa.wft").read_bytes()
    magic, w, h, _, _, houses, n = struct.unpack_from("<4sHHffII", data)
    assert (magic, w, h, n) == (b"WFT2", 1169, 573, 5553)
    raw = zlib.decompress(data[24:])
    grid = np.frombuffer(raw, "u1", 7*w*h).reshape(h, w, 7)
    roads = np.frombuffer(raw, "<f4", 5*n, 7*w*h + 24*houses).reshape(n, 5)
    tri = render(grid, roads)
    points = tri[:, :, :2]
    centre = points.mean(axis=1)
    x, y = centre.T
    a, b = points[:, 1]-points[:, 0], points[:, 2]-points[:, 0]
    area = .5*(a[:, 1]*b[:, 0] - a[:, 0]*b[:, 1])
    assert np.all(area > 0) and len(area) < 50000
    assert 160000 < area.sum() < 225000, "lost channels or excess flooding"
    # The 00:04:51Z view includes a 3 m farm road in a formerly flooded reach.
    patch = (x > 3960) & (x < 4420) & (y > -270) & (y < -25)
    assert 5500 < area[patch].sum() < 12000, "check the departure channel"
    assert not np.any((x > -380) & (x < 2890) & (abs(y) < 590))
    assert np.all((abs(x-1600) < 468*14) & (abs(y) < 170*14))
    z = grid[:, :, :2].copy().view("<i2").reshape(h, w)*.25
    u, v = (x-1600)/14 + w//2, y/14 + h//2
    i, j = u.astype(int), v.astype(int)
    u, v = u-i, v-j
    ground = ((1.-np.maximum(u, v))*z[j, i] + (u-v).clip(0.)*z[j, i+1]
              + (v-u).clip(0.)*z[j+1, i] + np.minimum(u, v)*z[j+1, i+1])
    np.testing.assert_allclose(tri[:, :, 2].mean(axis=1) - ground, .039, rtol=0., atol=1.e-8)
    print(f"{area.sum():,.0f} m² water, {area[patch].sum():,.0f} m² in departure reach, correct 39 mm lift")
    banks(points, area)
    clearance(roads, centre, points)


if __name__ == "__main__":
    main()

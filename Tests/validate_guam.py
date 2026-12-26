"""Verify the Guam plateau, coastal relief and runway contact in local metres.

The default check uses the packaged grids and a C++20 compiler. --dem adds
direct samples from NOAA's 1 m mosaic, --source rebuilds the distant ridges
from the original raster cache. Neither check modifies the packaged files.
"""
import argparse
import os
from pathlib import Path
import re
import struct
import subprocess
import sys
import tempfile
import zlib

import numpy as np

ROOT = next(p for p in Path(__file__).resolve().parents if (p/'Watchfloor.uproject').is_file())
sys.path.insert(0, str(ROOT/'Tools/Geography'))
import terrain

X = terrain.CENTRE + terrain.axis(terrain.NEAR_X)
Y = terrain.axis(terrain.NEAR_Y)
CELL = np.dtype([('z','<i2'), ('shore','i1'), ('rgb','u1',3), ('cover','u1')])
PATCH = np.dtype([('key','<i4'), ('height','<i2',(8,8))])


def read_grid(base):
    data = (base/'Andersen.wft').read_bytes()
    tag,w,h,datum,span,buildings,roads = struct.unpack_from('<4sHHffII', data)
    assert (tag,w,h,datum) == (b'WFT2',len(X),len(Y),168.5)
    assert abs(span-terrain.basis(*terrain.FIELDS['Andersen'][:2])[3]) < .01
    raw = zlib.decompress(data[24:])
    assert len(raw) == CELL.itemsize*w*h + 24*buildings + 20*roads
    grid = np.frombuffer(raw, CELL, count=w*h).reshape(h,w)
    z = grid['z']*.25
    wet = z<=0.
    signed = terrain.distance(~wet,X,Y)-terrain.distance(wet,X,Y)
    np.testing.assert_array_equal(grid['shore'], np.clip(np.rint(signed/8),-127,127))
    # The last dry vertex on four cross-sections of the mapped shore.
    for y,x in [(-1260,4050),(-546,5142),(0,4596),(672,3924)]:
        j = np.searchsorted(Y,y)
        assert X[np.flatnonzero((~wet[j]) & (X<6020))[-1]] == x, ('Guam coast',x,y)
    return z,grid['shore'].astype(float)*8.


def grade(flight, samples):
    # Exercise the actual Grade and GuamScarp functions. Stand in only for
    # Unreal's math primitives and the field metadata, without an engine build.
    text = flight.read_text()
    def extract(name):
        match = re.search(r'^([ ]*)(?:static )?(?:float|double) '+re.escape(name)+
                          r'\(.*?^\1\}', text, re.M|re.S)
        assert match, f'Missing {name} in {flight}'
        return match.group(0)
    code = r'''
#include <algorithm>
#include <cmath>
#include <cstdio>
namespace FMath {
double Abs(double x) { return std::abs(x); }
double Max(double x,double y) { return std::max(x,y); }
double Min(double x,double y) { return std::min(x,y); }
double Max3(double x,double y,double z) { return Max(Max(x,y),z); }
double Lerp(double x,double y,double t) { return x+(y-x)*t; }
float SmoothStep(float a,float b,float x) {
    const float t=std::clamp((x-a)/(b-a),0.f,1.f);
    return t*t*(3.f-2.f*t);
}
}
struct FFlightWorldData {
    int Scene=2;
    double Length=3410.;
    struct { double Datum=168.5; } Survey;
    double Grade(double,double,double,double) const;
};
'''
    code += '\n'.join(extract(f) for f in ('Ramp','GuamScarp','FFlightWorldData::Grade'))
    code += r'''
int main() {
    FFlightWorldData field;
    double s[4];
    while(std::fread(s,sizeof(double),4,stdin)==4) {
        const double z=field.Grade(s[0],s[1],s[2],s[3]);
        if(std::fwrite(&z,sizeof(z),1,stdout)!=1) return 1;
    }
    return 0;
}
'''
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp)/'grade'
        subprocess.run([os.environ.get('CXX','clang++'),'-std=c++20','-x','c++','-','-o',exe],
                       input=code.encode(),check=True)
        result = subprocess.run([exe],input=samples.astype('f8').tobytes(),
                                capture_output=True,check=True)
    return np.frombuffer(result.stdout,dtype='f8')


def check(base,flight,dem):
    z,shore = read_grid(base)
    x,y = np.meshgrid(X,Y)
    near = (x>=-200)&(x<=6100)&(abs(y)<=2340)
    samples = np.column_stack((x[near],y[near],z[near],shore[near]))
    level = np.full(z.shape,np.nan)
    level[near] = grade(flight,samples)
    assert np.isfinite(level[near]).all()
    # Open water must stay covered. Runways, central apron, north spur
    # and southern service terrace must keep their original grade.
    assert np.all(level[near&(shore<0)]<=-168.75)
    core = (x>=0)&(x<=3700)&(y>=-710)&(y<=312)
    core |= (x>=0)&(x<=3500)&(y>=-960)&(y<=589)
    core |= (x>=0)&(x<=2120)&(y>=-1200)&(y<=605)
    np.testing.assert_allclose(level[core],-.12,atol=1.e-6,rtol=0)
    # Old rectangular grading lifted the north and south faces by over
    # 100 m. These locations and former blend spikes are independently
    # sampled from 2020 NOAA topobathymetric lidar, rounded to 0.25 m.
    points = [(3756,-1260,12.),(3812,672,52.),(2692,1680,8.),(2776,1652,29.25),
              (2650,1736,29.),(3658,-1288,14.25),(3854,-1106,69.25),(3294,-1414,61.5)]
    for u,v,h in points:
        i,j = np.searchsorted(X,u),np.searchsorted(Y,v)
        assert (X[i],Y[j],z[j,i])==(u,v,h), ('Guam survey post',u,v,z[j,i])
        assert abs(level[j,i]+168.5-h)<1.e-6, ('Guam grade',u,v)
    land = near&(x>2100)&(shore>0)
    assert np.max((level+168.5-z)[land])<20., 'Excessive fill on the eastern scarp'
    # WFD residuals are relative to ungraded WFT triangles. No part of a
    # detailed triangle may pick up the apron grade in the runtime mesh.
    blob = (base/'Andersen.wfd').read_bytes()
    tag,count = struct.unpack_from('<4sI',blob)
    assert tag==b'WFD1' and 0<count<=7010
    patch = np.frombuffer(zlib.decompress(blob[8:]),PATCH)
    assert len(patch)==count and np.all(np.diff(patch['key'])>0)
    j,i = np.divmod(patch['key'],len(X))
    assert np.all((j>=0)&(j<len(Y)-1)&(i<len(X)-1))
    for dy,dx in [(0,0),(0,1),(1,0),(1,1)]:
        elevation = z[j+dy,i+dx]
        expected = np.where(elevation<=0.,np.minimum(-.25,elevation),elevation)
        np.testing.assert_allclose(level[j+dy,i+dx]+168.5,expected,atol=1.e-6,rtol=0)
    if dem:
        import survey
        cx,cy = (X>2100)&(X<6020),abs(Y)<2330
        actual = survey.project('Andersen',dem,X[cx],Y[cy],fill=-999999.)
        observed = z[np.ix_(cy,cx)]
        ungraded = abs(level[np.ix_(cy,cx)]+168.5-observed)<1.e-6
        covered = (actual>5.)&(actual<120.)&ungraded
        assert covered.sum()>10000
        assert np.max(abs(observed-actual)[covered])<=.126, 'Guam coastal blend spike'
        print(int(covered.sum()),'NOAA coastal posts agree within 0.126 m.')
    print(len(samples),'Guam grade points,',int(core.sum()),'flat pavement points,',
          count,'ungraded 2 m cells and four shore transects verified.')


def ridges(base):
    import ridges as r
    # Recompute patch selection as well as elevation residuals. Compare
    # decoded payloads so the installed zlib version does not matter.
    r.RELIEF = base
    with tempfile.TemporaryDirectory() as tmp:
        r.bake('Andersen',Path(tmp))
        before = (base/'Andersen.wfp').read_bytes()
        after = (Path(tmp)/'Andersen.wfp').read_bytes()
        assert before[:16]==after[:16] and zlib.decompress(before[16:])==zlib.decompress(after[16:])
    print('Andersen.wfp reproduces from the packaged terrain and original survey.')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',type=Path,default=ROOT/'Content/Art/Relief')
    parser.add_argument('--flight',type=Path,default=ROOT/'Source/Watchfloor/World/FlightWorld.cpp')
    parser.add_argument('--dem',type=Path)
    parser.add_argument('--source',action='store_true')
    args=parser.parse_args()
    check(args.base,args.flight,args.dem)
    if args.source:
        ridges(args.base)

// Check the actual C++ functions used by SensorPass against independent
// camera poses from the exercise, without needing a GPU or an Unreal cook.
import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {EARTH, gazeOf, touching, horizonDip, groundRange} from '../src/sensor-horizon.js';

test('native horizon obeys the shifted tangent, excludes clear depth and clips clouds to foreground geometry', t => {
  const folder = mkdtempSync(join(tmpdir(),'watchfloor-depth-'));
  t.after(()=>rmSync(folder,{recursive:true,force:true}));
  const target = join(folder,'check');
  const file = fileURLToPath(new URL('../../Unreal/Source/WatchCamera/',import.meta.url));
  const compiler = spawnSync(process.env.CXX || 'c++',
    ['-std=c++17','-Wall','-Wextra','-Werror','-I',file,'-x','c++','-','-o',target], {
      encoding:'utf8', input:String.raw`
#include "SensorGeometry.h"
#include <cassert>
#include <iomanip>
#include <iostream>
#include <limits>
using namespace WatchSensor;
int main() {
    constexpr double Near=.6, Far=360000.;
    const FCaptureBounds bounds(-(Far+Near)/(Far-Near),-2.*Near*Far/(Far-Near),350000.);
    assert(!bounds.Visible(0.) && !bounds.Visible(1.) && !bounds.Visible(59.));
    assert(bounds.Visible(60.) && bounds.Visible(1000.));
    assert(!bounds.Visible(350000.) && bounds.Visible(350000.,true));
    assert(!bounds.Visible(Far*100.,true) && !bounds.Visible(Far*100.-2.,true));
    assert(!bounds.Visible(std::numeric_limits<double>::infinity(),true));
    assert(!bounds.Visible(std::numeric_limits<double>::quiet_NaN()));
    assert(CloudMetres(100.,.5,0.)==3200.);
    assert(CloudMetres(100.,.5,2000.)==0.);
    assert(CloudMetres(5000.,-1.,329999.)==0.);
    assert(CloudMetres(5000.,-1.,330001.)==3300.);
    assert(CloudMetres(5000.,1.,0.)==0. && CloudMetres(0.,0.,0.)==0.);
    const FGroundRay plan(false,320000.,180000.,124000.,0.,0.,0.);
    assert(plan.Metres(.14,-1.,.02)==180000. && plan.Metres(0.,.1,1.)==0.);
    double x,y,z,ax,az,dx,dy,dz;
    while (std::cin>>x>>y>>z>>ax>>az>>dx>>dy>>dz) {
        const FGroundRay sphere(true,x,y,z,ax,az,0.);
        std::cout<<std::setprecision(16)<<sphere.Metres(dx,dy,dz)<<'\n';
    }
}`});
  if (compiler.error?.code==='ENOENT') return t.skip('No C++ compiler installed');
  assert.equal(compiler.status,0,compiler.stderr);
  const inputs=[], expected=[];
  const frame={lat:15,lon:118};
  for (const alt of [1.7,130,7600,18300]) for (const yaw of [0,90,181]) {
    const dip=horizonDip(alt);
    for (const pitch of [-90,-45,-dip-.02,-dip+.02,0,10]) {
      const g=gazeOf(frame,{...frame,alt,yaw,pitch,fov:42},1.75);
      const range=groundRange(alt,pitch);
      const slant=Number.isFinite(range) ? Math.hypot(EARTH*Math.sin(range/EARTH),alt+EARTH*(1-Math.cos(range/EARTH))) : 0;
      for (const anchor of [{x:0,z:0},{x:30000,z:-40000},{x:150000,z:0}]) {
        const flat=touching(anchor);
        for (const scale of [1,1.4]) {
          const origin=flat.point(g.eye), ray=flat.way(g.fwd).multiplyScalar(scale);
          inputs.push([...origin.toArray(),anchor.x,anchor.z,...ray.toArray()].join(' '));
          expected.push(slant/scale);
        }
      }
    }
  }
  const check=spawnSync(target,[],{encoding:'utf8',input:inputs.join('\n')});
  assert.equal(check.status,0,check.stderr);
  const depths=check.stdout.trim().split(/\s+/).map(Number);
  assert.equal(depths.length,expected.length);
  for (const [i,value] of depths.entries()) {
    if (!expected[i]) assert.equal(value,0,'Sky acquired a false surface');
    else assert.ok(Math.abs(value-expected[i])<.001,`Native ${value} m expected ${expected[i]} m`);
  }
});

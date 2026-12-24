import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {sightOf} from '../src/blue-sight.js';
import {freeSampling} from '../src/sensor-view.js';
import * as THREE from 'three';
import {setCurve,CURVE} from '../src/earth-curve.js';
import {curvePlacement} from '../src/unreal-terrain.js';
test('Andersen FIELD zoom never combines detector blocks with moving-frame thinning',()=>{
  const source=world.assets.find(a=>a.id==='RQ180-1');
  const sim=simulate(world),size={width:2772,height:1477};
  for (const [t,yaw,pitch,fov] of [[221,233,.7,11],[240,208,1.5,14]]) {
    const sight=sightOf(world,sim,source,t,{airfield:true,feed:'airfield',size,gaze:{yaw,pitch,fov}});
    assert.equal(sight.flight.runway,'24L');
    assert.equal(sight.view.fieldOnly,true);
    assert.equal(sight.targets.length,0);
    assert.equal(sight.free.ifov,.0002);
    for (const draft of [.3,.42,.72,1]) {
      const {lens,rw,rh}=freeSampling(sight.view,size.width,size.height,draft);
      assert.equal(lens,1);
      assert.ok(rw>=960 && rw<=1920 && rw*rh<=2100000);
      assert.ok(Math.abs(rh-rw*size.height/size.width)<1);
    }
    assert.equal(freeSampling(sight.view,640,360,.3).rw,640);
    assert.equal(freeSampling(sight.view,size.width,size.height,1).rw,1920);
  }
});

test('real sensors retain their detector sampling at the same zoom',()=>{
  for (const mode of ['EO','IR','SAR','ISAR']) {
    const free={fov:11,ifov:.0002};
    const view={mode,free};
    for (const draft of [.3,1]) {
      const expected=Math.round(draft*free.fov*Math.PI/180/free.ifov);
      assert.equal(freeSampling(view,2772,1477,draft).rw,expected);
      assert.equal(freeSampling({...view,orbital:true,fieldOnly:true},2772,1477,draft).rw,expected);
    }
  }
});


test('the Unreal airfield transform tracks tangent drift across a pan or climb',t=>{
  t.after(()=>setCurve());
  for (const [x,z] of [[1860,-1370],[1900,-1340],[3078,6701],[3081,6711]]) {
    setCurve(x,z,1/12742000);
    const [cx,cz,k]=CURVE;
    const base=new THREE.Matrix4().makeRotationY(.42).setPosition(2100,11,-436);
    const m=base.toArray();
    const [p,q,r,s]=curvePlacement(m);
    for (const [u,y,v] of [[-4,188.6,-42],[36,209,-660],[-85,200,-1200],[45,232,-1540]]) {
      const a=new THREE.Vector3(u,y,v).applyMatrix4(base);
      const expected=a.y-k*((a.x-cx)**2+(a.z-cz)**2);
      assert(Math.abs(m[13]+y-p*u-q*v-r*u*u-s*v*v-expected)<1e-9);
    }
  }
});

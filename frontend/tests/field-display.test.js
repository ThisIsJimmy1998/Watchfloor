import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {sightOf} from '../src/blue-sight.js';
import {freeSampling} from '../src/sensor-view.js';
import * as THREE from 'three';
import {setCurve,CURVE} from '../src/earth-curve.js';
import {fieldTurn, flightProjection, groundProjection} from '../src/unreal-camera.js';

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

test('a FIELD pan keeps roof, window, tower and runway registered at different depths',t=>{
  t.after(()=>setCurve());
  const k=1/12742000;
  setCurve(1900,-1340,k);
  const free={lat:13.55,lon:144.91,agl:1.4};
  function pose(x,z,yaw) {
    const camera=new THREE.PerspectiveCamera(12,1.9,5,60000);
    const point=(u,y,v)=>new THREE.Vector3(u,y-CURVE[2]*((u-x)**2+(v-z)**2),v);
    camera.position.copy(point(0,190,0));
    camera.rotation.y=yaw;
    camera.updateMatrixWorld();
    return {point,eye:camera.position,vp:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)};
  }
  const old=pose(1860,-1370,0), current=pose(CURVE[0],CURVE[1],.017);
  const sample={vp:old.vp,field:{...free,x:1860,z:-1370,k:CURVE[2],eye:old.eye.toArray()},distances:true};
  const {warp,fromSample}=fieldTurn(sample,current.vp,current.eye,free);
  for(const p of [[-4,188.6,-42],[36,209,-660],[-85,200,-1200],[45,232,-1540]]) {
    const a=old.point(...p).applyMatrix4(old.vp);
    const b=current.point(...p).applyMatrix4(current.vp);
    const ray=new THREE.Vector3(b.x,b.y,1).applyMatrix3(warp);
    assert.ok(Math.hypot(a.x-ray.x/ray.z,a.y-ray.y/ray.z)<1e-10);
    assert.ok(a.applyMatrix4(fromSample).distanceTo(b)<1e-10);
  }
  const compare=(s,f)=>fieldTurn(s,current.vp,current.eye,f);
  assert.equal(compare(sample,{...free,lat:13.551}),undefined);
  assert.equal(compare({...sample,mobile:true},free),undefined);
  assert.equal(compare({...sample,partial:true},free),undefined);
  assert.equal(compare({...sample,distances:null},free),undefined);
});

test('the climbing airfield camera compensates for tangent drift, parallax and near-plane changes',t=>{
  t.after(()=>setCurve());
  const k=1/12742000;
  function pose(x,z,alt,anchor) {
    setCurve(...anchor,k);
    const [ax,az,c]=CURVE;
    const point=(u,y,v)=>new THREE.Vector3(u,y-c*((u-ax)**2+(v-az)**2),v);
    const eye=point(x,alt,z);
    const camera=new THREE.PerspectiveCamera(29,1.45,alt/4,360000);
    camera.position.copy(eye);
    camera.lookAt(point(4200,0,6300));
    camera.updateMatrixWorld();
    return {point,eye,vp:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      flight:{x:ax,z:az,k:c,fov:42,eye:eye.toArray()}};
  }
  const old=pose(-11190,636,1054,[3078,6701]);
  const sample={...old,ground:groundProjection(old.vp),distances:true};
  const now=pose(-11359,573,1066,[3081,6711]),free={agl:1023,fov:42};
  const move=(s=sample,e=now.eye,f=free)=>flightProjection(s,now.vp,e,f);
  const {warp,fromSample}=move();
  for(const p of [[0,0,0],[450,0,500],[1100,0,1100],[-200,58,-250],[100,84,2]]){
    const a=old.point(...p).applyMatrix4(old.vp), b=now.point(...p).applyMatrix4(now.vp);
    const ray=new THREE.Vector3(b.x,b.y,1).applyMatrix3(warp);
    // The plane is tangent to the previous aim, a few metres above
    // the curved slab. Bound the residual in pixels at the test lens.
    if(!p[1])assert.ok(Math.hypot((a.x-ray.x/ray.z)*864,(a.y-ray.y/ray.z)*597)<.25);
    assert.ok(a.applyMatrix4(fromSample).distanceTo(b)<1e-9);
  }
  for (const unsafe of [{distances:null},{partial:true},{mobile:true},{flight:null}])
    assert.equal(move({...sample,...unsafe}),undefined);
  assert.equal(move(sample,old.eye.clone().addScalar(700)),undefined);
  for(const f of [{...free,fov:20},{...free,agl:2}])assert.equal(move(sample,now.eye,f),undefined);
  setCurve();
  assert.equal(move(),undefined);
});

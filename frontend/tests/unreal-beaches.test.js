import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildTargetScene} from '../src/target-scenes.js';
import {prepareTerrain,visibleTerrain} from '../src/unreal-terrain.js';
import {encodeMesh} from '../src/unreal-camera.js';
import {shoreline} from '../src/unreal-shore.js';
import {setCurve,CURVE} from '../src/earth-curve.js';

function scene(key,shared=false) {
  return buildTargetScene({key,id:'PIR-test',variant:'true',extent_m:3200},false,{shared});
}

function inspect(s,x,z,span) {
  const vp=new THREE.Matrix4().makeScale(2/span,2/span,1/200)
    .multiply(new THREE.Matrix4().makeRotationX(Math.PI/2))
    .multiply(new THREE.Matrix4().makeTranslation(-x,0,-z));
  const frustum=new THREE.Frustum().setFromProjectionMatrix(vp);
  s.group.updateWorldMatrix(true,true);
  return {strands:visibleTerrain(s.group,frustum),
    items:shoreline([{entry:{scn:s}}],vp,frustum,960).filter(p=>/^(wrack|shingle|spinifex)_/.test(p.id))};
}

test('Bashi transfers both full islands without cutting a seam at the top of the beach',()=>{
  const s=scene('BARRIER');
  try {
    const parts=prepareTerrain(s.group);
    assert.equal(parts.length,2);
    for (const {model,geometry,centre} of parts) {
      const source=model.geometry, ids=source.index.array, coast=source.attributes.coast;
      assert.equal(geometry.surfaceKind,1);
      const data=new DataView(encodeMesh(geometry,{roughness:.88}));
      let next=0;
      for (let i=0;i<ids.length;i+=3) {
        for (let j=0;j<3;j++) {
          const k=ids[i+j], v=geometry.index.getX(next++), off=12+24*v;
          const a=new THREE.Vector3().fromBufferAttribute(source.attributes.position,k);
          const b=new THREE.Vector3().fromBufferAttribute(geometry.attributes.position,v).add(centre);
          assert(a.distanceTo(b)<.0001);
          assert.equal(data.getUint8(off+22),1);
          assert.equal(data.getUint8(off+23),Math.round(255*coast.getX(k)));
          assert.equal(data.getUint8(off+15),Math.round(255*.28));
          assert.equal(data.getUint8(off+19),Math.round(255*.56));
        }
      }
      assert.equal(geometry.index.count,next);
      assert.equal(next,ids.length);
      assert.notEqual(source.index,geometry.index);
      assert.deepEqual(source.index.array,geometry.index.array);
      assert.equal(source.groups.length,0);
    }
    assert.equal(inspect(s,-1750,-700,240).strands.length,1);
    assert.equal(inspect(s,-1750,-700,240).items.length,0);
    assert.equal(inspect(s,-250,-100,200).strands.length,0);
    const near=inspect(s,-1316,-446,65);
    assert.equal(near.strands.length,1);
    for (const family of ['spinifex','wrack','shingle']) assert(near.items.some(p=>p.id.startsWith(family)));
    for (const {m} of near.items) {
      assert(m[5]/Math.hypot(m[4],m[5],m[6])>.81);
      assert(m[13]>0 && m[13]<5);
    }
    prepareTerrain(s.group);
    assert.deepEqual(inspect(s,-1316,-446,65).items,near.items);
  } finally { s.dispose(); }
});

test('the Scarborough host supplies one bare cay, with no native sand on the fill or the shared guest',()=>{
  const a=scene('DREDGE'), b=scene('MILITIA'), guest=scene('DREDGE',true);
  try {
    const poses=[];
    for (const s of [a,b]) {
      const parts=prepareTerrain(s.group);
      assert.equal(parts.length,1);
      const {model,geometry}=parts[0];
      assert.equal(geometry.surfaceKind,2);
      assert.equal(geometry.index.count,model.geometry.index.count);
      const {x,z}=s.group.userData.ground.place;
      s.group.position.set(x,0,z);
      const {strands,items}=inspect(s,-9398,-3598,500);
      poses.push(items);
      assert.equal(strands.length,1);
      assert(items.length>10 && items.every(o=>!o.id.startsWith('spinifex')));
      assert(items.reduce((n,p)=>n+p.n,0)<=490000);
    }
    // The host uses site-local Float32 vertices. Allow millimetres of
    // rounding when comparing both reconstructions in the common frame.
    assert.equal(poses[0].length,poses[1].length);
    for (const {id,m} of poses[0]) {
      assert(poses[1].some(p=>p.id===id &&
        Math.hypot(m[12]-p.m[12],m[13]-p.m[13],m[14]-p.m[14])<.005));
    }
    prepareTerrain(guest.group);
    assert.equal(inspect(guest,-9397,-3592,500).strands.length,0);
    assert.equal(inspect(a,590,180,500).strands.length,0);
  } finally { a.dispose(); b.dispose(); guest.dispose(); }
});

test('free-look curvature matches the browser water on both ends of a long beach',()=>{
  const s=scene('BARRIER');
  try {
    s.group.position.set(-3200,0,10000);
    s.group.rotation.y=.71;
    s.group.scale.set(1.02,1,.96);
    setCurve(120,345,1/12742000);
    const parts=prepareTerrain(s.group);
    const {strands}=inspect(s,-3200,10000,6000);
    assert.equal(strands.length,2);
    for (const {model,m,geometry,curve} of strands) {
      const centre=parts.find(o=>o.model===model).centre;
      for (let i=0;i<geometry.attributes.position.count;i+=17) {
        const local=new THREE.Vector3().fromBufferAttribute(geometry.attributes.position,i);
        const p=local.clone().add(centre).applyMatrix4(model.matrixWorld);
        const drop=CURVE[2]*((p.x-CURVE[0])**2+(p.z-CURVE[1])**2);
        const {x,z}=local;
        const offset=curve[0]*x+curve[1]*z+curve[2]*x*x+curve[3]*z*z;
        assert(Math.abs(p.y-drop-(local.y+m[13]-offset))<1.e-6);
      }
    }
  } finally { setCurve(); s.dispose(); }
});

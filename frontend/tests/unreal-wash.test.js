import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {ship} from '../src/target-ships.js';
import {setCurve} from '../src/earth-curve.js';
import {raisedWash} from '../src/unreal-wash.js';

function foam(hull,mode='EO',clock=7.51,scale=5,lens=new THREE.Frustum()) {
  hull.updateWorldMatrix(true,true);
  const wake=hull.children.find(c=>c.userData.wake);
  return raisedWash(wake,mode,clock,lens,new THREE.Matrix4().elements,scale);
}

test('the same bow and transom follow turns, formation offsets and rewind',()=>{
  const group=new THREE.Group();
  group.position.set(127,0,231);
  const h=ship('destroyer',-40,-420,184,{speed:16});
  group.add(h);
  const initial=foam(h);
  assert.deepEqual(initial.map(p=>p.id),['wash_bow','wash_side','wash_stern']);
  for (const heading of [0,90,174,214,306]) {
    h.rotation.y=(90-heading)*Math.PI/180;
    const [bow,side,stern]=foam(h);
    const point=(part,x)=>new THREE.Vector3(x,0,0).applyMatrix4(new THREE.Matrix4().fromArray(part.m));
    const ref=x=>new THREE.Vector3(x,.035,0).applyMatrix4(h.matrixWorld);
    assert(point(bow,50).distanceTo(ref(h.userData.L/2))<1e-5);
    assert(point(side,0).distanceTo(ref(0))<1e-5);
    assert(point(stern,-50).distanceTo(ref(-h.userData.L/2))<1e-5);
    assert(point(stern,-150).distanceTo(point(stern,-50))<=h.userData.L+.001);
  }
  h.rotation.y=(90-184)*Math.PI/180;
  assert.notEqual(foam(h,'EO',7.88)[0].flow[1],initial[0].flow[1]);
  assert.deepEqual(foam(h),initial);
  const next=ship('destroyer',30,470,184,{speed:16});
  assert.notEqual(foam(next)[0].flow[2],initial[0].flow[2]);
});

test('the existing wake controls optical visibility and Earth drop',()=>{
  const vessel=ship('lhd',58,1140,180,{speed:15});
  const mesh=vessel.children.find(c=>c.userData.wake);
  assert.deepEqual(foam(ship('tug',0,0,0,{speed:3})),[]);
  assert.equal(ship('lhd',0,0,0).children.some(c=>c.userData.wake),false);
  for(const mode of ['IR','SAR','ISAR']) assert.deepEqual(foam(vessel,mode),[]);
  assert.deepEqual(foam(vessel,'EO',0,.1),[]);
  mesh.visible=false;
  assert.deepEqual(foam(vessel),[]);
  mesh.visible=true;
  const original=foam(vessel);
  assert.equal(original.length,3);
  const curvature=1/(2*6371000);
  setCurve(1000,5200,curvature);
  try {
    const curved=foam(vessel);
    for (const [i,{m}] of curved.entries()) {
      const drop=curvature*((m[12]-1000)**2+(m[14]-5200)**2);
      assert(Math.abs(m[13]+drop-original[i].m[13])<1e-5);
      assert.deepEqual(curved[i].flow,original[i].flow);
    }
  } finally { setCurve(); }
});

test('each exported wake has a continuous foam mask, finite geometry and bounded overhang',()=>{
  const hull=ship('destroyer',0,0,90,{speed:16});
  const limits={wash_bow:[10,50,23],wash_side:[-60,49,10.5],wash_stern:[-150,-49,12.2]};
  for (const {id,n} of foam(hull)) {
    const raw=readFileSync(new URL('../../Unreal/Content/Models/'+id+'.wfr',import.meta.url));
    const count=raw.readUInt32LE(4),indices=raw.readUInt32LE(8);
    assert.equal(raw.toString('ascii',0,4),'WFR1');
    assert(count<=n && indices%3===0);
    assert.equal(raw.length,12+24*count+4*indices);
    const [start,end,radius]=limits[id];
    const masks=new Set();
    for(let i=0,j=12;i<count;i++,j+=24) {
      const x=raw.readFloatLE(j), y=raw.readFloatLE(j+4), z=raw.readFloatLE(j+8);
      assert(x>=start-.001 && x<=end+.001 && Math.abs(z)<=radius,id);
      assert(y>0 && y<1.5);
      masks.add(raw[j+19]);
    }
    assert(masks.size>200 && masks.has(0) && masks.has(255));
    for(let i=0,j=12+24*count;i<indices;i++,j+=4) assert(raw.readUInt32LE(j)<count);
  }
});

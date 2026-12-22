import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {fieryCross} from '../src/scenes-reef.js';
import {AIRFRAMES, WING_DELAY} from '../src/sorties.js';
import {sortiePropeller} from '../src/sortie-rig.js';
import {encodeMesh} from '../src/unreal-camera.js';

const {flying}=JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json',import.meta.url)));
const model=name=>readFileSync(new URL('../../Unreal/Content/Models/'+name+'.wfr',import.meta.url));

test('the Blender rig partitions the parked fighter without losing or repeating a painted face',()=>{
  const faces=new Map();
  function add(name,delta) {
    const raw=model(name), n=raw.readUInt32LE(4), count=raw.readUInt32LE(8);
    assert.equal(raw.toString('ascii',0,4),'WFR1');
    assert.equal(raw.length,12+24*n+4*count);
    const vertex=Array.from({length:n},(_,i)=>raw.toString('base64',12+24*i,12+24*(i+1)));
    const at=j=>vertex[raw.readUInt32LE(12+24*n+4*j)];
    for(let i=0;i<count;i+=3) {
      const key=at(i)+at(i+1)+at(i+2), left=(faces.get(key)??0)+delta;
      if(!left) faces.delete(key);
      else faces.set(key,left);
    }
    return n;
  }
  const parked=add('dragon',1);
  const parts=['body','port','starboard','nose','port_door','starboard_door','nose_door'];
  assert.equal(parts.reduce((sum,name)=>sum+add('dragon_'+name,-1),0),parked);
  assert.equal(faces.size,0);
});

function nativePositions(name) {
  const data=model(name);
  const buffer=new Float32Array(data.buffer,data.byteOffset+12,6*data.readUInt32LE(4));
  return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(buffer,6),3,0);
}

for(const [variant,wing,kind] of [['true',0,'lead'],['true',1,'wingman'],['different',0,'UAV']]) {
  test(kind+' keeps both main tyres on the runway, clears its tail and recovers after a seek',()=>{
    const group=new THREE.Group(), jet=variant==='true';
    const {sorties}=flying.find(f=>f.seed===3 && f.variant===variant);
    const s=sorties.find(s=>s.taxi>0), slot=s.slots[wing], air=AIRFRAMES[s.slots.length];
    const lift=s.off+air.unstick/air.push+wing*WING_DELAY, touch=s.on+wing*WING_DELAY;
    fieryCross.FIGHTERS(group,variant,false,()=>.5,{shared:true,
      flying:{sorties,lat:9.548,lon:112.888,epoch:Date.parse('2026-12-21T00:00:00Z')}});
    const apron=group.getObjectByName('apron'), animate=group.userData.animate;
    animate(s.taxi-1);
    const plane=apron.children.filter(m=>m.userData.flight!==undefined)[slot];
    const shadow=apron.children.filter(m=>m.material.transparent)[slot];
    const parked=plane.geometry;
    animate(lift);
    const body=plane.geometry, legs=plane.children.filter(o=>o.name!=='prop' && !o.geometry.userData.rotor);
    assert.notEqual(parked,body);
    assert.equal(legs.length,jet?6:3);
    const q=new THREE.Vector3();
    for(const native of jet?[true,false]:[false]) {
      const positions=[plane,...legs].map(o=>native?nativePositions(o.userData.unrealAsset):o.geometry.attributes.position);
      for (const time of [lift-4,lift-2,lift,touch,touch+2,touch+4]) {
        animate(time);
        assert(!shadow.visible);
        for (const [j,mesh] of [plane,...legs].entries()) {
          assert(mesh.visible);
          if(j) assert(mesh.matrix.equals(new THREE.Matrix4()));
          let low=Infinity;
          for(let i=0;i<positions[j].count;i++)
            low=Math.min(low,q.fromBufferAttribute(positions[j],i).applyMatrix4(plane.matrix).y);
          if(mesh===plane||mesh.name.endsWith('_door')) assert(low>.1,'tail or hatch strike');
          else if(mesh.name==='nose'&&plane.rotation.z>0) assert(low>.1,'nose stayed down');
          else assert(Math.abs(low)<.005,'tyre left the runway by '+low);
        }
      }
    }
    const fold=lift+(jet?14.5:52);
    animate(fold);
    assert(shadow.visible && shadow.geometry===body);
    const pose=()=>[plane,...legs,shadow,...shadow.children].map(m=>m.matrix.toArray());
    const closing=pose();
    for (const [i,leg] of legs.entries()) {
      assert(leg.visible && shadow.children[i].visible);
      assert(leg.matrix.equals(shadow.children[i].matrix));
    }
    animate(lift+90);
    assert(shadow.visible && plane.geometry===body);
    assert([...legs,...shadow.children].every(m=>!m.visible));
    animate(s.taxi-1);
    assert(plane.geometry===parked && !shadow.visible && legs.every(m=>!m.visible));
    animate(fold);
    assert.deepEqual(pose(),closing);
  });
}

test('UAV propeller follows the watch clock through taxi, liftoff, rewind and shutdown',()=>{
  const {sorties}=flying.find(f=>f.seed===3 && f.variant==='different');
  const s=sorties.find(s=>s.taxi>0), air=AIRFRAMES[1], lift=s.off+air.unstick/air.push;
  const group=new THREE.Group();
  fieryCross.FIGHTERS(group,'different',false,()=>.5,{shared:true,
    flying:{sorties,lat:9.548,lon:112.888,epoch:Date.parse('2026-12-21T00:00:00Z')}});
  const animate=group.userData.animate;
  animate(s.taxi-1);
  const plane=group.getObjectByName('apron').children.filter(m=>m.userData.flight!==undefined)[s.slots[0]];
  const parked=plane.geometry;
  animate(s.taxi);
  const blades=plane.getObjectByName('prop'), blur=plane.getObjectByName('propeller exposure');
  assert(blades.visible && !blur.visible && blades.matrix.equals(new THREE.Matrix4()));
  assert.notEqual(plane.geometry,parked);
  const hub=blur.position.clone();
  for(const time of [s.taxi+.65,s.in-.65]) {
    animate(time);
    assert(blades.visible && !blur.visible && !blades.matrix.equals(new THREE.Matrix4()));
    assert(hub.clone().applyMatrix4(blades.matrix).distanceTo(hub)<1e-8);
  }
  function frame(t) {
    animate(t);
    assert(!blades.visible && blur.visible);
    assert(blur.position.equals(hub));
    const p=blur.geometry.attributes.position, q=new THREE.Vector3();
    for(let i=0;i<p.count;i++) {
      q.fromBufferAttribute(p,i).applyMatrix4(blur.matrix).applyMatrix4(plane.matrix);
      assert(q.y>0,'blade struck the runway');
    }
    return blur.matrix.toArray();
  }
  const initial=frame(lift);
  assert.notDeepEqual(initial,frame(lift+.018));
  for(const time of [s.taxi+4,lift-1,lift+84,s.on,s.in-4]) frame(time);
  animate(s.in);
  assert(plane.geometry===parked && !blades.visible && !blur.visible);
  assert.deepEqual(frame(lift),initial);
  assert.deepEqual(frame(lift),initial);
});

test('native propeller has outward faces, blade coverage and the UAV sensor tones',()=>{
  const {geometry,material}=sortiePropeller();
  const {normal,position,color}=geometry.attributes;
  const wire=new DataView(encodeMesh(geometry,material));
  const n=wire.getUint32(4,true);
  assert.equal(n,position.count);
  assert.equal(wire.getUint32(8,true),geometry.index.count);
  const coverage=new Set(), radar=new Set();
  for(let i=0,k=12;i<n;i++,k+=24) {
    assert.equal(wire.getUint8(k+22),0);
    assert.equal(wire.getUint8(k+23),13);
    assert.equal(wire.getUint8(k+20),Math.round(255*color.getW(i)));
    assert.equal(wire.getUint8(k+19),128);
    assert(normal.getX(i)*(i<n/2?1:-1)>0);
    coverage.add(wire.getUint8(k+20));
    radar.add(wire.getUint8(k+15));
  }
  assert.deepEqual([...radar],[128,229]);
  assert(coverage.has(0)&&Math.max(...coverage)>200&&Math.max(...coverage)<255);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {fieryCross} from '../src/scenes-reef.js';
import {AIRFRAMES, WING_DELAY} from '../src/sorties.js';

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
    const body=plane.geometry, legs=plane.children;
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

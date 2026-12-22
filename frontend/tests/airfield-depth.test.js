import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {setImmediate as settle} from 'node:timers/promises';
import * as THREE from 'three';
import {blueAircraft,crewMesh} from '../src/blue-aircraft.js';
import {redAircraft} from '../src/red-aircraft.js';
import {trafficAircraft} from '../src/traffic-aircraft.js';
import {things} from '../src/target-models.js';
import {sortieRig} from '../src/sortie-rig.js';
import {AIRFRAMES, STANDS, apronAt} from '../src/sorties.js';
import {setCurve, CURVE} from '../src/earth-curve.js';
import {readFileSync} from 'node:fs';
import {unrealCamera} from '../src/unreal-camera.js';

function setup(t,key,depth=true) {
  function replace(name,value) {
    const saved=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>{
      if (saved) Object.defineProperty(globalThis,name,saved);
      else delete globalThis[name];
    });
  }
  replace('location',new URL('http://localhost/?unreal=1'));
  if (!globalThis.crypto?.subtle) replace('crypto',webcrypto);
  replace('performance',{now:()=>100});
  const packets=[];
  replace('fetch',async (url,options)=>{
    if (url==='/api/unreal/ready') return {ok:true,json:async()=>({ready:true})};
    if (url.startsWith('/api/unreal/mesh/')) return {ok:true};
    assert.equal(url,'/api/unreal/frame');
    const packet=JSON.parse(options.body);
    packets.push(packet);
    const n=packet.width*packet.height;
    const raw=new ArrayBuffer(4+n*(depth?8:4));
    new DataView(raw).setUint32(0,packet.seq,true);
    new Uint8Array(raw,4,n*4).fill(255);
    if (depth) new Float32Array(raw,4+n*4).fill(80);
    return {ok:true,arrayBuffer:async()=>raw};
  });
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,4/3,.1,500);
  camera.position.set(0,9,80);
  camera.lookAt(0,0,0);
  const feed=unrealCamera(scene,camera,new THREE.DirectionalLight(),new THREE.HemisphereLight());
  t.after(()=>feed.dispose());
  const group=new THREE.Group(), entry={key,pir:{key},scn:{group}};
  const draw=(time,shot)=>feed.update({mode:'EO',free:true},time,[{entry}],'sector',64,48,shot);
  return {group,feed,draw,packets,layer:scene.getObjectByName('WatchCamera')};
}

for(const [make,type,count] of [[blueAircraft,'MQ9',1],[redAircraft,'MALE',1],[trafficAircraft,'KC130',4]]) {
  test(type+' sends each running propeller once and restores the local exposure',async t=>{
    const {group,feed,draw,layer}=setup(t,'air/'+type);
    const aircraft=make(type);
    t.after(()=>aircraft.dispose());
    group.add(aircraft.group);
    const props=aircraft.group.children.filter(o=>o.geometry?.userData.rotor);
    assert.equal(props.length,count);
    const original=props.map(p=>p.material);
    for(const ground of [false,true,false]) {
      const time=ground?1:42;
      aircraft.update({ground,phase:ground?'parked':'final'},time);
      group.updateMatrixWorld(true);
      const shot={};
      draw(time,shot);
      shot.sample=await shot.ready;
      assert(shot.sample && !shot.sample.partial);
      draw(time,shot);
      assert(layer.visible);
      for(const [i,p] of props.entries()) {
        assert.equal(p.visible,!ground);
        assert.equal(shot.sample.models.has(p.id),!ground);
        if(!ground) feed.render(()=>assert(!p.material.colorWrite));
        assert.equal(p.material,original[i]);
      }
    }
  });
}

test('a rebuilt support team under a surviving aircraft holder cannot double on a shutter or rewind',async t=>{
  const {group,feed,draw,layer}=setup(t,'air/BLUE');
  const aircraft=blueAircraft('MQ9'), team=crewMesh('MQ9','repair');
  t.after(()=>aircraft.dispose());
  group.add(aircraft.group,team);
  draw(42);
  await settle();
  const shot={};
  draw(42,shot);
  shot.sample=await shot.ready;
  assert(shot.sample.models.has(team.children[0].id));
  draw(42);
  await settle();
  draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!team.children[0].material.colorWrite));
  feed.park();
  const replacement=crewMesh('MQ9','repair');
  group.remove(team).add(replacement);
  for (const sample of [shot,null]) {
    draw(42,sample);
    assert(!layer.visible,'the old mask cannot hide replacement equipment');
    feed.render(()=>assert(replacement.children[0].material.colorWrite));
  }
  await settle();
  draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!replacement.children[0].material.colorWrite));
});

test('a parked fighter cannot remain on its stand as taxi starts in either playback direction',async t=>{
  const {group,feed,draw,layer,packets}=setup(t,'FIGHTERS');
  const apron=new THREE.Group();
  apron.name='apron';
  group.add(apron);
  const jet=things.fighter(apron,0,0,0);
  const other=things.fighter(apron,-23,0,0);
  jet.userData.flight=other.userData.flight=null;
  draw(42); await settle(); draw(42); await settle(); draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!jet.material.colorWrite && !other.material.colorWrite));
  draw(42.1);
  assert(layer.visible,'unchanged parked stands can still reuse the preview');
  await settle();
  jet.userData.flight={phase:'taxi'};
  jet.position.x=1;
  draw(42.2);
  assert(!layer.visible,'parked image survived taxi');
  await settle();
  draw(42.3);
  assert(layer.visible);
  assert.deepEqual(packets.at(-1).objects.map(o=>o.m[12]),[-23]);
  feed.render(()=>assert(jet.material.colorWrite && !other.material.colorWrite));
  await settle();
  jet.userData.flight=null;
  jet.position.x=0;
  draw(42.05);
  assert(!layer.visible,'taxi preview survived the return to a parked stand');
  await settle();
});

test('a colour-only shutter cannot draw a second parked fighter',async t=>{
  const {group,draw}=setup(t,'FIGHTERS',false);
  things.fighter(group,0,0,0).userData.flight=null;
  const shot={};
  draw(42,shot);
  assert(!await shot.ready);
});

test('an over-budget apron cannot combine a partial native shutter with the local aircraft',async t=>{
  const {group,draw,packets}=setup(t,'FIGHTERS');
  // 35 named fighters at 52,000 vertices each exceed the native cap by one.
  for (let i=0;i<35;i++) things.fighter(group,i-17,0,0);
  const shot={};
  draw(42,shot);
  assert(!await shot.ready);
  assert.equal(packets[0].objects.length,34);
});

test('a static UAV needs the same substitution mask as the named fighter',async t=>{
  const {group,feed,draw,layer}=setup(t,'FIGHTERS');
  const jet=things.uav(group,0,0,0);
  const shot={};
  draw(42,shot);
  shot.sample=await shot.ready;
  assert(shot.sample);
  draw(42,shot);
  assert(layer.visible);
  feed.render(()=>assert(!jet.material.colorWrite));
});

for(const [variant,kind] of [['true','fighter'],['different','uav']]) {
  test(kind+' sends one shutter pose with a common Earth drop across all visible joints',async t=>{
    const {flying}=JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json',import.meta.url)));
    const s=flying.find(f=>f.seed===3 && f.variant===variant).sorties.find(s=>s.taxi>0);
    const air=AIRFRAMES[s.slots.length], lift=s.off+air.unstick/air.push, stand=STANDS[s.slots[0]];
    const {group,feed,draw,layer,packets}=setup(t,'FIGHTERS');
    const mesh=things[kind](group,0,0,0), jet=kind==='fighter';
    const update=sortieRig(mesh,new THREE.Mesh(),kind,0);
    setCurve(-7200,1300,1/12742000);
    t.after(()=>setCurve());
    const fold=lift+(jet?16:58);
    let closing;
    for(const time of [s.taxi+.65,lift,fold,lift+90,s.on,s.in-3,fold]) {
      const a=apronAt([s],time,STANDS)[s.slots[0]];
      update(a,stand,s,time,0,new THREE.Vector3(0,1,0));
      group.position.copy(mesh.position).negate();
      group.updateMatrixWorld(true);
      const parts=[mesh,...mesh.children.filter(o=>o.visible)];
      const materials=parts.map(o=>o.material);
      const shot={};
      draw(time,shot);
      shot.sample=await shot.ready;
      assert(shot.sample && !shot.sample.partial);
      const objects=packets.at(-1).objects;
      assert.equal(objects.length,parts.length);
      const taxi=a.phase==='taxi'||a.phase==='taxi-in';
      assert.equal(parts.length,jet ? (taxi||time===lift+90?1:7) : (time===lift+90?2:5));
      if(time===fold) {
        if(closing) assert.deepEqual(objects,closing);
        closing=objects;
        if(jet) {
          const hatch=mesh.getObjectByName('nose_door');
          assert(!hatch.matrix.equals(hatch.userData.nativePose));
        }
      }
      for(const [j,part] of parts.entries()) {
        const m=(part.userData.nativePose
          ? mesh.matrixWorld.clone().multiply(part.userData.nativePose) : part.matrixWorld).toArray();
        m[13]-=CURVE[2]*(7200**2+1300**2);
        assert.deepEqual(objects[j].m,m);
        if(jet) assert.equal(objects[j].id,part.userData.unrealAsset);
        else assert.match(objects[j].id,/^[0-9a-f]{64}$/);
      }
      draw(time,shot);
      assert(layer.visible);
      feed.render(()=>assert(parts.every(p=>!p.material.colorWrite)));
      assert(parts.every((p,i)=>p.material===materials[i]));
      draw(time+.05,shot);
      assert(!layer.visible,'a shutter cannot trail a moving aircraft');
    }
  });
}

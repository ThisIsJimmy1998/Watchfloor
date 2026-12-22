import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {setImmediate as settle} from 'node:timers/promises';
import * as THREE from 'three';
import {trafficAircraft} from '../src/traffic-aircraft.js';
import {rampMesh} from '../src/ramp-aircraft.js';
import {unrealCamera} from '../src/unreal-camera.js';

// Keep the real lens, scene graph, uploads and substitution pass. Only
// the local camera service is simulated, including its depth response.
async function airfield(t) {
  function install(name,value) {
    const saved=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(()=>{
      if (saved) Object.defineProperty(globalThis,name,saved);
      else delete globalThis[name];
    });
  }
  install('location',new URL('http://127.0.0.1/?unreal=1'));
  if (!globalThis.crypto?.subtle) install('crypto',webcrypto);
  install('performance',{now:()=>100});
  const packets=[];
  install('fetch',async (url,init)=>{
    if (url==='/api/unreal/ready') return {ok:true,json:async()=>({ready:true})};
    if (url.startsWith('/api/unreal/mesh/')) return {ok:true};
    assert.equal(url,'/api/unreal/frame');
    const packet=JSON.parse(init.body);
    packets.push(packet);
    const pixels=packet.width*packet.height;
    const bytes=new ArrayBuffer(4+pixels*8);
    new DataView(bytes).setUint32(0,packet.seq,true);
    new Float32Array(bytes,4+4*pixels).fill(80);
    return {ok:true,arrayBuffer:async()=>bytes};
  });
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,4/3,.1,500);
  camera.position.set(0,9,80);
  camera.lookAt(0,0,0);
  const feed=unrealCamera(scene,camera,new THREE.DirectionalLight(),new THREE.HemisphereLight());
  const layer=scene.getObjectByName('WatchCamera');
  const base={key:'BASE_BASA',pir:{key:'BASE_BASA',base:'BASA'}};
  function rebuild() {
    const ramp=rampMesh([{kind:'lightFighter',heading:90,x:-18,z:0}],0);
    base.scn={group:new THREE.Group().add(ramp)};
    const mesh=ramp.children[0];
    t.after(()=>mesh.dispose());
    return mesh;
  }
  const parked=rebuild(), jet=trafficAircraft('F35');
  t.after(()=>{feed.dispose(); jet.dispose();});
  const key='air/VISIT-BASA-0', body=jet.group.getObjectByName('airframe');
  const visitor={key,pir:{key},scn:{group:jet.group}};
  const shown=[{entry:base},{entry:visitor}];
  const draw=(time,shot)=>{
    visitor.scn.group.position.x=8+(time-42)*20;
    jet.update({id:key,ground:true,phase:'roll',gear:1},time);
    feed.update({mode:'EO',free:true},time,shown,'sector',64,48,shot);
  };
  // Prime the handshake and content hashes, without displaying a shutter.
  draw(42);
  await settle();
  const shot={};
  draw(42,shot);
  shot.sample=await shot.ready;
  assert(shot.sample);
  return {feed,layer,camera,packets,parked,body,rebuild,draw,shot,shown,visitor};
}

test('rolling preview keeps a live visitor beside a native ramp and releases both on pan',async t=>{
  const {feed,layer,camera,packets,parked,body,draw,shot}=await airfield(t);
  const rampPaint=parked.material, jetPaint=body.material;
  draw(42,shot);
  feed.render(()=>assert(!parked.material.colorWrite && !body.material.colorWrite));
  assert.equal(body.material,jetPaint);
  draw(42.1);
  assert(!layer.visible,'the shutter contains the old visitor');
  await settle();
  draw(42.2);
  assert(layer.visible);
  assert.deepEqual(packets.at(-1).objects.map(o=>o.m[12]),[-18]);
  feed.render(()=>{
    assert(!parked.material.colorWrite && !parked.material.depthWrite);
    assert.equal(body.material,jetPaint);
    assert(body.castShadow && parked.castShadow);
  });
  camera.position.x+=.25;
  await settle();
  draw(42.3);
  assert(!layer.visible);
  feed.render(()=>{
    assert.equal(parked.material,rampPaint);
    assert.equal(body.material,jetPaint);
  });
  await settle();
});

test('a held sample cannot duplicate a ramp rebuilt after scene retirement',async t=>{
  const {feed,layer,packets,parked,draw,rebuild}=await airfield(t);
  draw(42);
  await settle();
  draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!parked.material.colorWrite));
  const count=packets.length;
  feed.park();
  draw(42);
  assert(layer.visible,'an unchanged scene can reuse its held frame');
  assert.equal(packets.length,count);
  feed.park();
  const replacement=rebuild();
  draw(42);
  feed.render(()=>assert.equal(replacement.material.colorWrite,!layer.visible,
    'a cached native ramp and its rebuilt local copy cannot both draw'));
  await settle();
});

test('a shutter cannot apply obsolete substitution IDs to a rebuilt airfield',async t=>{
  const {feed,layer,draw,shot,rebuild}=await airfield(t);
  const replacement=rebuild();
  draw(42,shot);
  feed.render(()=>assert.equal(replacement.material.colorWrite,!layer.visible,
    'a retired shutter needs a new capture or matching local substitutions'));
});

test('a pending ramp preview cannot suppress the live jet or double a replacement scene',async t=>{
  const {feed,layer,draw,rebuild,body,packets}=await airfield(t);
  const jetPaint=body.material;
  draw(42.1);
  const replacement=rebuild();
  await settle();
  assert(feed.pending());
  assert.deepEqual(packets.at(-1).objects.map(o=>o.m[12]),[-18]);
  draw(42.2);
  feed.render(()=>{
    assert.equal(body.material,jetPaint);
    assert.equal(replacement.material.colorWrite,!layer.visible);
  });
  await settle();
  draw(42.3);
  assert(layer.visible);
  feed.render(()=>{
    assert.equal(body.material,jetPaint);
    assert(!replacement.material.colorWrite);
  });
  await settle();
});

test('held aircraft follow their pool assignments, independent of traversal order',async t=>{
  const {feed,layer,draw,packets,shown,visitor,body}=await airfield(t);
  const second=trafficAircraft('F35'), key='air/RESPONSE-BASA-A-0';
  t.after(()=>second.dispose());
  second.update({id:key,ground:true,phase:'taxi',gear:1},42);
  const other=second.group.getObjectByName('airframe');
  const response={key,pir:{key},scn:{group:second.group}};
  response.scn.group.position.x=500;
  shown.push({entry:response});
  draw(42);
  await settle();
  draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!body.material.colorWrite && other.material.colorWrite));

  const count=packets.length;
  feed.park();
  shown.reverse();
  draw(42);
  assert(layer.visible);
  assert.equal(packets.length,count,'traversal order does not change who is in frame');

  // Both key and holder sets stay identical. Only the pairing changes.
  feed.park();
  [visitor.scn,response.scn]=[response.scn,visitor.scn];
  response.scn.group.position.x=500;
  draw(42);
  feed.render(()=>{
    assert.equal(other.material.colorWrite,!layer.visible,'new visible holder drew over its native image');
    assert(body.material.colorWrite,'the offscreen holder inherited an obsolete mask');
  });
  await settle();
  draw(42);
  assert(layer.visible);
  feed.render(()=>assert(!other.material.colorWrite && body.material.colorWrite));
});

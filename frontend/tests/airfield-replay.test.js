import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {setImmediate as tick} from 'node:timers/promises';
import * as THREE from 'three';
import {trafficAircraft} from '../src/traffic-aircraft.js';
import {rampMesh} from '../src/ramp-aircraft.js';
import {unrealCamera} from '../src/unreal-camera.js';

// The browser can only present whole native frames. Check the submitted poses
// and displayed sequence independently. Only the local camera service is mocked.
async function settle(feed) {
  while (feed.busy()) await tick();
  assert.ifError(feed.error());
}
function present(feed, ...models) {
  const frame=feed.selected();
  assert(frame && !frame.partial);
  assert.equal(feed.current(),null,'selection alone is not a displayed frame');
  assert(feed.present(frame));
  assert.equal(feed.current(),frame.seq);
  for(const model of models) assert(frame.models.has(model.id),model.name+' missing from the native image');
  return frame;
}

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
  const draw=(time,shot,moving=false)=>{
    visitor.scn.group.position.x=8+(time-42)*20;
    jet.update({id:key,ground:true,phase:'roll',gear:1},time);
    feed.update({mode:'EO',free:true},time,shown,'sector',64,48,shot,moving);
  };
  const shot={};
  draw(42,shot);
  shot.sample=await shot.ready;
  assert(shot.sample);
  return {feed,camera,packets,parked,body,rebuild,draw,shot,shown,visitor};
}

test('rolling previews contain the visitor and ramp together and expire on a fast pan',async t=>{
  const {feed,camera,packets,parked,body,draw,shot}=await airfield(t);
  const rampPaint=parked.material, jetPaint=body.material;
  draw(42,shot);
  assert.equal(present(feed,parked,body),shot.sample);
  draw(42.1,null,true);
  assert.equal(feed.selected(),null,'the shutter cannot become a later preview');
  await settle(feed);
  draw(42.2,null,true);
  const frame=present(feed,parked,body);
  const packet=packets.find(p=>p.seq===frame.seq);
  assert.equal(packet.time,42.1);
  assert.equal(packet.objects.filter(obj=>obj.m[12]===-18).length,1,'one parked fighter');
  assert(packet.objects.some(obj=>Math.abs(obj.m[12]-10)<.01),'visitor at the captured pose');
  assert.equal(body.material,jetPaint);
  assert.equal(parked.material,rampPaint);
  camera.rotateY(.4);
  await settle(feed);
  draw(42.3,null,true);
  assert.equal(feed.selected(),null,'the previous look no longer covers this camera direction');
  assert(!feed.present(frame),'a stale completion must not count as displayed');
  await settle(feed);
});

test('a held sample cannot duplicate a ramp rebuilt after scene retirement',async t=>{
  const {feed,packets,parked,draw,rebuild}=await airfield(t);
  draw(42);
  await settle(feed);
  draw(42);
  const held=present(feed,parked);
  const count=packets.length;
  feed.park();
  draw(42);
  assert.equal(present(feed,parked),held,'an unchanged scene can reuse its held frame');
  assert.equal(packets.length,count);
  feed.park();
  const replacement=rebuild();
  draw(42);
  assert.equal(feed.selected(),null);
  await settle(feed);
  draw(42);
  const next=present(feed,replacement);
  assert(!next.models.has(parked.id));
  assert.notEqual(next.seq,held.seq);
});

test('a retired shutter cannot be shown after an airfield has been rebuilt',async t=>{
  const {feed,draw,shot,rebuild,parked}=await airfield(t);
  const replacement=rebuild();
  draw(42,shot);
  assert.equal(feed.selected(),null);
  assert(!feed.present(shot.sample));
  const fresh={};
  draw(42,fresh);
  fresh.sample=await fresh.ready;
  draw(42,fresh);
  const frame=present(feed,replacement);
  assert(!frame.models.has(parked.id));
  assert.notEqual(frame.seq,shot.sample.seq);
});

test('a pending ramp preview is dropped when the scene is replaced',async t=>{
  const {feed,draw,rebuild,parked,body,packets}=await airfield(t);
  draw(42.1,null,true);
  const replacement=rebuild();
  await settle(feed);
  assert(feed.pending());
  const retired=packets.at(-1);
  draw(42.2,null,true);
  assert.equal(feed.selected(),null);
  await settle(feed);
  draw(42.3,null,true);
  const frame=present(feed,replacement,body);
  assert.equal(frame.t,42.2);
  assert.notEqual(frame.seq,retired.seq);
  assert(!frame.models.has(parked.id));
  await settle(feed);
});

test('held aircraft follow their pool assignments, independent of traversal order',async t=>{
  const {feed,draw,packets,shown,visitor,body}=await airfield(t);
  const second=trafficAircraft('F35'), key='air/RESPONSE-BASA-A-0';
  t.after(()=>second.dispose());
  second.update({id:key,ground:true,phase:'taxi',gear:1},42);
  const other=second.group.getObjectByName('airframe');
  const response={key,pir:{key},scn:{group:second.group}};
  response.scn.group.position.x=500;
  shown.push({entry:response});
  draw(42);
  await settle(feed);
  draw(42);
  const held=present(feed,body);
  assert(!held.models.has(other.id));

  const count=packets.length;
  feed.park();
  shown.reverse();
  draw(42);
  assert.equal(present(feed,body),held);
  assert.equal(packets.length,count,'traversal order does not change who is in frame');

  // Both key and holder sets stay identical. Only the pairing changes.
  feed.park();
  [visitor.scn,response.scn]=[response.scn,visitor.scn];
  response.scn.group.position.x=500;
  draw(42);
  assert.equal(feed.selected(),null,'the previous holder no longer matches the assignment');
  await settle(feed);
  draw(42);
  const next=present(feed,other);
  assert(!next.models.has(body.id),'the offscreen holder cannot inherit the new sample');
  assert.notEqual(next.seq,held.seq);
});

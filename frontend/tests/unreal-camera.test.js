import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {setImmediate as settle} from 'node:timers/promises';
import * as THREE from 'three';
import {look} from '../src/target-core.js';
import {surfaceWet,rainNow,rainLight,nightLight,lightTime} from '../src/night-light.js';
import {COAT} from '../src/lacquer.js';
import {blueModel} from '../src/blue-aircraft.js';
import {trafficModel,trafficAircraft} from '../src/traffic-aircraft.js';
import {rampMesh} from '../src/ramp-aircraft.js';
import {setCurve} from '../src/earth-curve.js';
import {actor} from '../src/street-actors.js';
import {waterTower} from '../src/airfield-detail.js';
import {apronShades} from '../src/airfield-canopy.js';
import {batchFieldFixtures, navigationAids} from '../src/field-navigation.js';
import {draft} from '../src/target-works.js';
import {encodeMesh, unrealCamera} from '../src/unreal-camera.js';

test('WFR1 encodes normalized geometry, sensor channels and indices in native byte order', () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1.25,2,8, 0,1,0, 1,0,0], 3));
  g.setAttribute('normal', new THREE.Int16BufferAttribute([-32767,0,32767, 0,32767,0, 0,0,32767], 3, true));
  g.setAttribute('color', new THREE.Uint8BufferAttribute([200,100,40, 128,64,32, 0,0,0], 3, true));
  g.setAttribute('tone', new THREE.Uint8BufferAttribute([23,171, 0,255, 255,0], 2, true));
  g.setAttribute('deckLight', new THREE.Float32BufferAttribute([0,1,1], 1));
  g.setIndex([2,0,1]);
  const bytes = Buffer.from(encodeMesh(g, {roughness:.8, metalness:.2}));
  assert.equal(bytes.length, 12+3*24+3*4);
  assert.equal(bytes.toString('ascii',0,4), 'WFR1');
  assert.equal(bytes.readUInt32LE(4), 3);
  assert.equal(bytes.readUInt32LE(8), 3);
  assert.deepEqual([12,16,20].map(i => bytes.readFloatLE(i)), [-1.25,2,8]);
  assert.deepEqual([...bytes.subarray(24,36)], [129,0,127,23,70,35,14,171,204,51,0,0]);
  assert.deepEqual([...bytes.subarray(52,55)], [128,64,32]);
  assert.deepEqual([84,88,92].map(i => bytes.readUInt32LE(i)), [2,0,1]);
  g.setIndex(null);
  assert.equal(encodeMesh(g, {}).byteLength, 84);
  g.setIndex([1,2]);
  assert.equal(encodeMesh(g, {}), null);
  assert.equal(encodeMesh({attributes:{position:{count:1200000}}}, {}), null);
});

test('WFR1 carries only emissive optical finishes and preserves terrain bytes',()=>{
  const g=new THREE.PlaneGeometry();
  const tag=values=>g.setAttribute('coat',new THREE.Uint8BufferAttribute(values,1));
  g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(12).fill(1),3));
  g.setAttribute('tone',new THREE.Float32BufferAttribute(new Array(8).fill(.3),2));
  const tags=()=>{
    const bytes=new Uint8Array(encodeMesh(g,{}));
    return [0,1,2,3].map(i=>bytes[12+24*i+23]);
  };
  tag([COAT.equipment,COAT.glass,COAT.paint,99]);
  assert.deepEqual(tags(),[0,0,0,0]);
  tag([COAT.headlamp,COAT.marker,COAT.cabin,COAT.beacon]);
  assert.deepEqual(tags(),[9,10,11,12]);
  g.surfaceKind=1;
  g.setAttribute('coast',new THREE.Float32BufferAttribute([0,.25,.5,1],1));
  assert.deepEqual(tags(),[0,64,128,255]);
  g.dispose();
});

function staticCoast() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1.25,0,0, 1,0,0, 0,1,0], 3));
  g.setAttribute('normal', new THREE.Int16BufferAttribute([-32768,-32767,32767, -130,-129,-128, 128,129,130], 3, true));
  g.setAttribute('color', new THREE.Uint16BufferAttribute([0,128,129, 385,386,65535, 65406,65407,32768], 3, true));
  g.setAttribute('tone', new THREE.Float32BufferAttribute([-.1,1.1, .5,.25, 0,1], 2));
  return g;
}

test('static normalized WFR1 batches match attribute reads at rounding boundaries and across draw ranges', () => {
  const g = staticCoast(), material = {roughness:.5, metalness:.25};
  function check() {
    const packed = Buffer.from(encodeMesh(g, material));
    // The dynamic path uses the original Three normalized accessors.
    g.attributes.position.setUsage(THREE.DynamicDrawUsage);
    assert.deepEqual(packed, Buffer.from(encodeMesh(g, material)));
    g.attributes.position.setUsage(THREE.StaticDrawUsage);
    return packed;
  }
  const bytes = check();
  let reads = 0;
  const once = encodeMesh(g, {get roughness() { reads++; return .5; }, metalness:.25});
  assert.equal(reads, 1);
  assert.deepEqual(Buffer.from(once), bytes);
  assert.equal(bytes.length, 84);
  assert.deepEqual([...bytes.subarray(24,36)], [129,129,127,0,0,0,1,255,128,64,0,0]);
  g.setIndex(new THREE.Uint32BufferAttribute([0,1,2,2,0,1], 1));
  g.setDrawRange(3,3);
  const indexed = check();
  assert.deepEqual([84,88,92].map(i => indexed.readUInt32LE(i)), [2,0,1]);
  g.sourceVertices = new Uint32Array([2,1,0]);
  assert.equal(check().readFloatLE(12), 0);
});

test('normalized coastal attributes retain auxiliary WFR1 channels', () => {
  const g = staticCoast();
  g.setAttribute('deckLight', new THREE.Float32BufferAttribute([1,0,1], 1));
  assert.equal(new Uint8Array(encodeMesh(g, {}))[12+24+18], 89);
  g.deleteAttribute('deckLight');
  g.setAttribute('coat', new THREE.Uint8BufferAttribute([COAT.beacon,0,0], 1));
  assert.equal(new Uint8Array(encodeMesh(g, {}))[35], COAT.beacon);
  g.deleteAttribute('coat');
  g.surfaceKind = 16;
  g.setAttribute('coast', new THREE.Float32BufferAttribute([.5,0,1], 1));
  assert.deepEqual([...new Uint8Array(encodeMesh(g, {}),34,2)], [16,128]);
  delete g.surfaceKind;
  g.setAttribute('sheet', new THREE.Uint8BufferAttribute([7,0,0], 1));
  assert.deepEqual([...new Uint8Array(encodeMesh(g, {userData:{hangar:true}}),34,2)], [19,7]);
});

test('a large camera upload sends a blob with exactly the original WFR1 bytes', async t => {
  const {feed,shown,state} = rig(t);
  const g = new THREE.PlaneGeometry(5,5,110,110);
  const count = g.attributes.position.count;
  g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(3*count).fill(.7),3));
  g.setAttribute('tone',new THREE.BufferAttribute(new Float32Array(2*count).fill(.3),2));
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial());
  shown[0].entry.scn.group.add(mesh);
  t.after(() => { g.dispose(); mesh.material.dispose(); });
  const shot={};
  feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
  await shot.ready;
  assert.equal(state.blobs,1);
  assert.deepEqual(state.uploads,[Buffer.from(encodeMesh(g, mesh.material))]);
});

test('a pan reuses the static coastal upload across different camera poses', async t => {
  const {feed,shown,state,camera} = rig(t);
  const g = staticCoast(), mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial());
  shown[0].entry.scn.group.add(mesh);
  t.after(() => { g.dispose(); mesh.material.dispose(); });
  for (const x of [2, 2.5]) {
    camera.position.x = x;
    const shot = {};
    feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
    await shot.ready;
  }
  assert.equal(state.packets.length, 2);
  assert.equal(state.uploads.length, 1);
  assert.deepEqual(state.uploads[0], Buffer.from(encodeMesh(g, mesh.material)));
});

function lens() {
  const camera = new THREE.PerspectiveCamera(40, 4/3, .1, 1000);
  camera.position.set(2,10,15);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  return camera;
}

// Use a fixed exercise time and a separately controlled wall clock. All
// network responses settle in microtasks, including the fetch body reads.
function rig(t) {
  const state = {now:100, online:true, depth:30, packets:[], errors:[]};
  function replace(name,value) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{configurable:true,value});
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis,name,descriptor);
      else delete globalThis[name];
    });
  }
  replace('location',new URL('http://127.0.0.1:8876/?unreal=1'));
  if (!globalThis.crypto?.subtle) replace('crypto',webcrypto);
  replace('performance',{now:()=>state.now});
  replace('fetch',async (url,init) => {
    if (url.startsWith('/api/unreal/mesh/') && init.method === 'POST') {
      const blob = init.body instanceof Blob;
      if (blob) state.blobs = (state.blobs ?? 0) + 1;
      (state.uploads??=[]).push(Buffer.from(blob ? await init.body.arrayBuffer() : init.body));
      return {ok:true};
    }
    if (url !== '/api/unreal/frame' || init.method !== 'POST') {
      state.errors.push(url);
      return {ok:false};
    }
    if (!state.online) return {ok:false,status:503};
    const packet = JSON.parse(init.body);
    state.packets.push(packet);
    state.onFrame?.();
    const data = new ArrayBuffer(4+packet.width*packet.height*(state.depth?8:4));
    new DataView(data).setUint32(0,state.stale ? packet.seq-1 : packet.seq,true);
    new Uint8Array(data,4,packet.width*packet.height*4).fill(255);
    if (state.depth) new Float32Array(data,4+packet.width*packet.height*4).fill(state.depth);
    await state.delay;
    return {ok:true,arrayBuffer:async()=>data};
  });
  const scene = new THREE.Scene();
  const camera = lens();
  const feed = unrealCamera(scene,camera,new THREE.DirectionalLight(),new THREE.HemisphereLight());
  assert.equal(scene.children.length,0);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial());
  mesh.userData.unrealAsset = 'amphib';
  const entry = {key:'p1',pir:{key:'AMPHIB'},scn:{group:new THREE.Group().add(mesh)}};
  const shown = [{entry}];
  const concealed = [...shown,{entry:{key:'p2/ccd',pir:{key:'SORTIE'},ccd:true,scn:{group:new THREE.Group()}}}];
  const draw = (mode='EO',sites=shown) => feed.update({mode},42,sites,'sector',64,48);
  t.after(() => {
    feed.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
    assert.deepEqual(state.errors,[]);
  });
  return {feed,state,draw,shown,concealed,camera};
}

test('an unavailable camera retries without presenting a local image',async t=>{
  const {feed,draw,state}=rig(t);
  state.online=false;
  assert.equal(draw(),null);
  await settle();
  assert(feed.error());
  assert.equal(feed.pending(),false);
  assert.equal(feed.current(),null);
  state.now+=2000;
  state.online=true;
  assert(feed.pending());
  draw(); await settle();
  const sample=draw();
  assert.equal(sample.seq,state.packets[0].seq);
  assert.equal(feed.current(),null);
  assert(feed.present(sample));
  assert.equal(feed.current(),sample.seq);
  assert(feed.settled());
  feed.clear();
  assert.equal(feed.current(),null);
  assert(!feed.present(sample));
});

for (const failure of ['stale','no depth','offline']) test('reject '+failure+' for the preview and shutter',async t=>{
  const {feed,draw,state,shown}=rig(t);
  if (failure==='stale') state.stale=true;
  if (failure==='no depth') state.depth=0;
  if (failure==='offline') state.online=false;
  draw(); await settle();
  assert(!feed.selected());
  const still={};
  feed.update({mode:'EO'},42,shown,'sector',64,48,still);
  assert.equal(await still.ready,null);
  assert(still.error);
  assert.equal(feed.current(),null);
});

test('an outstanding optical sample cannot leak into an infrared view or another session',async t=>{
  const {feed,state,draw}=rig(t);
  let release;
  state.delay=new Promise(done=>{release=done;});
  draw('EO');draw('IR');
  release();await settle();
  assert(!draw('IR'));
  await settle();
  const ir=draw('IR');
  assert.equal(ir.seq,state.packets[1].seq);
  assert(feed.present(ir));
  draw('SAR'); feed.park(); await settle();
  assert(!feed.selected());
  assert(!feed.present(ir));
  assert.equal(feed.current(),null);
});

for (const mode of ['EO','IR','SAR','ISAR']) test(mode+' sends the current concealment variant to Unreal',async t=>{
  const {feed,draw,state,concealed}=rig(t);
  draw(mode); await settle();
  assert(draw(mode));
  assert(!draw(mode,concealed));
  await settle();
  const sample=draw(mode,concealed);
  assert.equal(sample.seq,state.packets[1].seq);
  assert.deepEqual(state.packets[1].sites,['AMPHIB','SORTIE']);
  assert(state.packets.every(p=>p.mode===mode && p.sensor && p.depth && p.presentation===2));
});

test('only an exact shutter can produce saved imagery', async t=>{
  const {feed,draw,shown,camera}=rig(t);
  draw();await settle();
  const preview=draw();
  const capture=(t,mode,still)=>feed.update({mode},t,shown,'sector',64,48,still);
  assert(!capture(42,'EO',{sample:preview}));
  const still={};
  capture(42,'EO',still); still.sample=await still.ready;
  assert.notEqual(still.sample.seq,preview.seq);
  assert(!capture(42.001,'EO',still));
  assert(!capture(42,'IR',still));
  assert.equal(capture(42,'EO',still),still.sample);
  camera.position.x+=.1;
  assert(!capture(42,'EO',still));
});

test('exact satellite seek reuses a native frame until the session resets',async t=>{
  const {feed,draw,state,shown}=rig(t);
  const view=t=>feed.update({mode:'EO',orbital:true},t,shown,'sector',64,48);
  draw(); await settle(); const airborne=draw();
  assert(!view(42)); await settle();
  const first=view(42);
  assert.notEqual(first.seq,airborne.seq);
  assert(!view(44)); await settle();
  assert(view(44));
  assert.equal(view(42),first);
  assert.equal(state.packets.length,3);
  feed.clear();
  assert(!view(42));
});

test('traffic keeps its paint, world pose and active slots while sharing native geometry', async t=>{
  const {feed,state,shown}=rig(t);
  state.depth=18;
  const g=new THREE.BufferGeometry();
  for (const [attribute,values] of Object.entries({
    position:[-1,0,0,1,0,0,0,1,0], normal:[0,0,1,0,0,1,0,0,1],
    color:[1,1,1,.4,.3,.2,1,1,1], tone:[.2,.3,.2,.3,.2,.3]
  })) g.setAttribute(attribute,new THREE.Float32BufferAttribute(values,attribute==='tone'?2:3));
  const cars=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial(),65);
  t.after(()=>{cars.dispose(); cars.material.dispose(); g.dispose();});
  cars.userData.trafficBody='car';
  cars.position.set(1,0,0);
  // The terrain pass masks an out-of-bounds slot by collapsing its basis.
  // Its position is still visible, but Unreal rejects the zero-scale pose
  // and withholds depth for every other object in the frame.
  cars.count=5;
  cars.setMatrixAt(4,new THREE.Matrix4().makeScale(0,0,0).setPosition(-.75,0,0));
  cars.setColorAt(4,new THREE.Color(0x0000ff));
  for (const [i,x] of [0,-1,-2,1000].entries()) {
    cars.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,0,0));
    cars.setColorAt(i,new THREE.Color(i===2?0x00ff00:0xff0000));
  }
  shown[0].entry.scn.group.add(cars);
  for (const offset of [0,1,0]) {
    const still={};
    cars.setMatrixAt(0,new THREE.Matrix4().makeTranslation(offset,0,0));
    feed.update({mode:'EO',orbital:true},42+offset,shown,'sector',64,48,still);
    assert(await still.ready);
    const [ship,...vehicles]=state.packets.at(-1).objects;
    assert.equal(ship.id,'amphib');
    assert.deepEqual(vehicles.map(v=>v.m[12]),[1+offset,0,-1]);
    assert.equal(vehicles[0].id,vehicles[1].id);
    assert.notEqual(vehicles[0].id,vehicles[2].id);
  }
  assert.equal(state.uploads.length,2);
  assert.deepEqual([...state.uploads[0].subarray(28,31)],[255,0,0]);
  assert.deepEqual([...state.uploads[0].subarray(52,55)],[102,77,51]);
  assert.equal(g.attributes.color.getY(0),1);

  // Do not drop the 65th visible car when the native quota is full.
  const material=cars.material;
  for (let i=3;i<65;i++) {
    cars.setMatrixAt(i,new THREE.Matrix4().makeTranslation(-.5,0,0));
    cars.setColorAt(i,new THREE.Color(0xff0000));
  }
  for (const count of [64,65]) {
    cars.count=count;
    const still={};
    const draw=()=>feed.update({mode:'EO'},count,shown,'sector',64,48,still);
    draw();
    still.sample=await still.ready;
    assert(still.sample);
    assert.equal(state.packets.at(-1).objects.length,65);
    draw();
    assert.equal(still.sample.models.has(cars.id),count===64);
    assert.equal(cars.material,material);
  }
});

for (const detailed of [true,false]) test('moving service traffic stays in sync with the runway '+(detailed?'close up':'at range'),async t=>{
  const {feed,state,shown}=rig(t);
  const van=actor('van',{variant:1});
  const body=detailed ? van.object : new THREE.InstancedMesh(van.object.geometry,van.object.material,1);
  if (!detailed) {
    body.userData.trafficBody='van';
    body.setColorAt(0,new THREE.Color(0xffffff));
    t.after(()=>body.dispose());
  }
  t.after(()=>van.dispose());
  shown[0].entry.scn.group.add(body);
  const original=body.material;
  const draw=time=>feed.update({mode:'EO'},time,shown,'sector',64,48);
  async function capture(time) {
    const shot={};
    feed.update({mode:'EO'},time,shown,'sector',64,48,shot);
    shot.sample=await shot.ready;
    assert(shot.sample?.models.has(body.id));
    return state.packets.at(-1).objects[1];
  }
  const parked=await capture(42);
  assert.equal(parked.m[12],0);
  if (detailed) {
    body.position.x=4;
    van.pose({distance:4});
  } else body.setMatrixAt(0,new THREE.Matrix4().makeTranslation(4,0,0));
  const held=await capture(42.6);
  assert.equal(held.m[12],4);
  assert.equal(held.id!==parked.id,detailed);
  assert.equal(body.material,original);
});

test('native landing gear contains only the triangles of its own joint',()=>{
  const {part:g}=blueModel('MQ9').legsAt[1];
  const {start,count}=g.drawRange;
  assert(start>0 && count<g.index.count);
  const bytes=encodeMesh(g,{});
  assert.equal(new DataView(bytes).getUint32(8,true),count);
  assert.deepEqual(new Uint32Array(bytes,12+24*g.attributes.position.count),
    Uint32Array.from(g.index.array.subarray(start,start+count)));
});

test('the shutter sends the three current gear transforms and removes stowed legs on all three fighters',async t=>{
  const {feed,state,camera}=rig(t);
  camera.position.set(0,-12,44);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  state.depth=44;
  for (const [type,base] of [['F35','BASA'],['F16','BAUTISTA'],['F22','ANDERSEN']]) {
    const aircraft=trafficAircraft(type);
    t.after(()=>aircraft.dispose());
    const key='air/VISIT-'+base+'-0';
    const shown=[{entry:{key,pir:{key},scn:{group:aircraft.group}}}];
    const capture=async (gear,time)=>{
      aircraft.update({gear,phase:'climb',pitch:8},time);
      aircraft.group.updateMatrixWorld(true);
      const shot={};
      feed.update({mode:'EO'},time,shown,'sector',64,48,shot);
      assert(await shot.ready);
      const packet=state.packets.at(-1);
      assert.deepEqual(packet.sites,[key]);
      assert.equal(packet.time,time);
      if(gear>0) {
        for(const joint of aircraft.gear.children) {
          const transform=joint.children[0].matrixWorld.toArray();
          const matches=packet.objects.filter(o=>o.m.every((v,i)=>v===transform[i]));
          assert.equal(matches.length,1,type+' sends each hinge once');
        }
      }
      return packet.objects;
    };
    const folding=await capture(.28,48);
    const almost=await capture(.02,50);
    assert.notDeepEqual(folding,almost);
    const tucked=await capture(0,51);
    assert.equal(tucked.length,almost.length-3);
    assert.deepEqual(await capture(.28,48),folding);
  }
});

test('the native shutter snapshots each jet pose without changing the source model',async t=>{
  const {feed,state,shown}=rig(t);
  const geometry=trafficModel('F35').body.clone();
  geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
  const original=new THREE.MeshStandardMaterial(), jet=new THREE.Mesh(geometry,original);
  t.after(()=>{geometry.dispose(); original.dispose();});
  shown.push({entry:{key:'air/VISIT-BASA-0',pir:{key:'SORTIE'},scn:{group:new THREE.Group().add(jet)}}});
  const draw=(time,still)=>feed.update({mode:'EO'},time,shown,'sector',64,48,still);
  const start={};
  draw(42,start);
  assert(await start.ready);
  const [,parked]=state.packets[0].objects;
  assert.equal(parked.m[12],0);
  jet.position.x=1;
  const position=geometry.attributes.position;
  position.setY(0,position.getY(0)+.1);
  position.needsUpdate=true;
  const shot={};
  draw(42.3,shot);
  shot.sample=await shot.ready;
  const [,captured]=state.packets.at(-1).objects;
  assert.equal(captured.m[12],1);
  assert.notEqual(captured.id,parked.id);
  draw(42.3,shot);
  assert.equal(feed.selected(),shot.sample);
  assert(shot.sample.models.has(jet.id));
  assert.equal(jet.material,original);
  jet.position.x=2;
  assert(!draw(42.4,shot));
});

test('the tower is rendered once and a small pan cannot move its tank independently of its legs',async t=>{
  const {feed,state,shown,camera,draw}=rig(t);
  const parent=new THREE.Group();
  const tower=waterTower(parent,draft(),0,0,0,20), material=tower.material;
  t.after(()=>tower.geometry.dispose());
  shown.push({entry:{key:'base',pir:{key:'BASE_BAUTISTA',base:'BAUTISTA'},scn:{group:parent}}});
  camera.position.set(0,20,100);
  camera.lookAt(0,20,0);
  state.depth=100;
  const shot={};
  feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
  shot.sample=await shot.ready;
  assert.equal(state.packets[0].objects.length,2);
  feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
  assert.ok(feed.selected());
  assert(shot.sample.models.has(tower.id));
  assert.equal(tower.material,material);
  camera.position.x+=.5;
  draw();
  assert.equal(!!feed.selected(),false);
  assert.equal(tower.material,material);
  await settle();
});

test('fifteen localiser feet and mast caps follow the original pitch inside the gravel pad', () => {
  const group=new THREE.Group();
  navigationAids(group,0).localiser(draft(),-1610,0);
  const {geometry}=group.getObjectByName('localiser array');
  const p=geometry.attributes.position, feet=new Set(), caps=new Set();
  for (let i=0; i<p.count; i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    assert.ok(Math.abs(x)<4 && Math.abs(z)<22 && y>=0 && y<=2.601);
    const station=Math.round(z/2.8), offset=Math.abs(z-2.8*station);
    if (y<.001 && offset<.4) feet.add(station);
    if (y>2.599 && offset<.11) caps.add(station);
  }
  const expected=new Set(Array.from({length:15},(_,i)=>i-7));
  assert.deepEqual(feet,expected);
  assert.deepEqual(caps,expected);
});

test('the localiser shares one WFR1 upload across both ends and follows the local field coordinates', async t => {
  const {feed,state,camera}=rig(t);
  const parent=new THREE.Group(), station=navigationAids(parent,3.4), works=draft();
  for (const u of [-1610,1610]) station.localiser(works,u,0);
  // The shared static draft still owns two gravel pads and their clearances.
  assert.equal(works.kit.triangles,4);
  assert.deepEqual(works.claims.map(c=>c.slice(0,4)),[[-1610,0,8,27],[1610,0,8,27]]);
  batchFieldFixtures(parent);
  const row=parent.getObjectByName('localiser array'), g=row.geometry;
  const bytes=Buffer.from(encodeMesh(g,row.material));
  assert.equal(bytes.toString('ascii',0,4),'WFR1');
  const id=Buffer.from(await webcrypto.subtle.digest('SHA-256',bytes)).toString('hex');
  const shown=[{entry:{key:'base',pir:{key:'BASE_BASA',base:'BASA'},scn:{group:parent}}}];
  const k=1/12742000;
  setCurve(1800,-250,k);
  t.after(()=>setCurve());
  state.depth=457;
  for (const [u,fov,mode] of [[-1610,6.4,'EO'],[-1610,1.3,'EO'],[1610,1.3,'IR'],[-1610,1.3,'EO']]) {
    camera.position.set(Math.sign(u)*1169,4.88,-120);
    camera.lookAt(u,5.65,0);
    camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)/camera.aspect)*180/Math.PI;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    parent.updateMatrixWorld();
    row.parent.update(camera);
    assert.equal(row.count,1);
    assert.equal(row.geometry,g);
    const fallback=new THREE.Matrix4();
    row.getMatrixAt(0,fallback);
    assert.equal(fallback.elements[12],u);
    const shot={};
    const capture=()=>feed.update({mode},57,shown,'sector',64,48,shot);
    capture();
    shot.sample=await shot.ready;
    capture();
    const packet=state.packets.at(-1), objects=packet.objects.filter(o=>o.id===id);
    assert.equal(packet.mode,mode);
    assert.equal(objects.length,1);
    const native=new THREE.Matrix4().fromArray(objects[0].m);
    for (const z of [-19.6,0,19.6]) {
      const p=new THREE.Vector3(0,0,z).applyMatrix4(fallback);
      p.y-=k*((p.x-1800)**2+(p.z+250)**2);
      assert.ok(p.distanceTo(new THREE.Vector3(0,0,z).applyMatrix4(native))<.001);
    }
    assert(shot.sample.models.has(row.id));
    assert.equal(row.material.colorWrite,true);
  }
  assert.equal(state.uploads.filter(b=>b.equals(bytes)).length,1);
});

test('the radar rotates on one fixed bearing and a delayed response cannot freeze the aerial', async t=>{
  const {feed,state,camera}=rig(t);
  const parent=new THREE.Group(), station=navigationAids(parent,3.4);
  station.radar(draft(),0,0);
  const [tower,head]=parent.children;
  const scene=[{entry:{key:'base',pir:{key:'BASE_BASA',base:'BASA'},scn:{group:parent}}}];
  camera.position.set(0,20,100);
  camera.lookAt(0,20,0);
  setCurve(3300,180,1/12742000);
  t.after(()=>setCurve());
  state.depth=100;
  const draw=(time,shot)=>{
    station.animate(time);
    feed.update({mode:'EO'},time,scene,'sector',64,48,shot);
  };
  async function capture(time) {
    const shot={};
    draw(time,shot);
    shot.sample=await shot.ready;
    draw(time,shot);
    assert.ok(feed.selected());
    assert(shot.sample.models.has(tower.id) && shot.sample.models.has(head.id));
    assert.ok(tower.material.colorWrite && head.material.colorWrite);
    return state.packets.at(-1).objects;
  }
  const still=await capture(78);
  assert.equal(still.length,2);
  assert.ok(Math.abs(still[1].m[13]-still[0].m[13]-19.2)<1e-6);
  const next=await capture(79);
  assert.deepEqual(next[0],still[0]);
  assert.notDeepEqual(next[1].m,still[1].m);
  assert.deepEqual(await capture(78),still);
  assert.equal(state.uploads.length,2);
  draw(78.1); await settle();
  draw(78.2); await settle();
  assert.equal(state.packets.length,5);
  assert.deepEqual(state.packets.at(-1).objects.map(o=>o.id),[still[0].id,still[1].id]);
});

for(const mode of ['EO','IR']) test(mode+' never reprojects a held or cropped exposure when the view changes',async t=>{
  const {feed,camera,shown}=rig(t);
  const capture=still=>feed.update({free:{lat:1,lon:2,agl:4,fov:30},mode},42,shown,'sector',64,48,still);
  const shot={};capture(shot);shot.sample=await shot.ready;
  assert(capture(shot));
  for (const rotation of [.00001,.01,.1]) {
    camera.rotation.y+=rotation;
    assert(!capture(shot));
    assert(!feed.current());
  }
});

test('adjacent shades share one native upload and never double their trusses in a pan',async t=>{
  const {feed,state,shown,camera,draw}=rig(t);
  const parent=new THREE.Group(), place=apronShades(parent,3.3);
  const bays=[-25,25].map(x=>place(draft(),x,0,13,17));
  const original=bays[0].material;
  parent.updateMatrixWorld();
  shown.push({entry:{key:'base',pir:{key:'BASE_BAUTISTA',base:'BAUTISTA'},scn:{group:parent}}});
  camera.position.set(0,6,90);
  camera.lookAt(0,6,0);
  state.depth=90;
  const shot={};
  feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
  shot.sample=await shot.ready;
  const objects=state.packets[0].objects.filter(o=>o.id!=='amphib');
  assert.equal(state.uploads.length,1);
  assert.equal(objects.length,2);
  assert.equal(objects[0].id,objects[1].id);
  assert.deepEqual(objects.map(o=>o.m.slice(12,15)),[[-25,3.3,0],[25,3.3,0]]);
  feed.update({mode:'EO'},42,shown,'sector',64,48,shot);
  assert.ok(feed.selected());
  assert(bays.every(m=>shot.sample.models.has(m.id)));
  assert.ok(bays.every(m=>m.material===original));
  camera.position.x+=.2;
  draw();
  assert.equal(!!feed.selected(),false);
  assert.ok(bays.every(m=>m.material===original));
  await settle();
});

test('an unobstructed native frame carries its original colour and per-pixel range', async t=>{
  const {feed,state,draw}=rig(t);
  state.depth=17.5;
  draw();await settle();
  const sample=draw();
  assert.equal(sample.distances[0],17.5);
  assert.equal(sample.bytes.length,64*48*4);
  assert.equal(sample.bytes[2],255);
  assert(feed.present(sample));
});

test('EO snapshots surface film, rain, light, wrapped phases and the direction toward the sensor',async t=>{
  const {feed,state,shown}=rig(t);
  const observer=look.toSensor.value, saved=observer.clone();
  const setWeather=(wet,rain,light)=>{
    surfaceWet.value=wet;
    rainNow.value=rain;
    rainLight.value=light;
  };
  const before=[surfaceWet.value,rainNow.value,rainLight.value];
  const night=nightLight.value, seconds=lightTime.value;
  t.after(()=>{nightLight.value=night; lightTime.value=seconds;});
  nightLight.value=.75;
  lightTime.value=200;
  t.after(()=>{setWeather(...before); observer.copy(saved);});
  const live=()=>feed.update({mode:'EO',free:true},200,shown,'sector',64,48);
  observer.set(.6,.8,0);
  setWeather(.72,0,.25);
  live(); await settle();
  const towardCamera=lens().getWorldDirection(new THREE.Vector3()).negate();
  assert.deepEqual(state.packets[0].precipitation,[.72,0,.25,18,102,...towardCamera.toArray()]);
  assert.deepEqual(state.packets[0].lamps,[.75,200]);

  setWeather(.9,.4,.65);
  const still={};
  lightTime.value=400;
  feed.update({mode:'EO',orbital:true},400,shown,'sector',64,48,still);
  lightTime.value=401;
  observer.set(0,1,0);
  setWeather(.5,.1,.2);
  assert(await still.ready);
  assert.deepEqual(state.packets.at(-1).precipitation,[.9,.4,.65,36,204,.6,.8,0]);
  assert.deepEqual(state.packets.at(-1).lamps,[.75,400]);
  for (const mode of ['IR','SAR','ISAR']) {
    const shot={};
    feed.update({mode},400,shown,'sector',64,48,shot);
    assert(await shot.ready);
    assert(!('precipitation' in state.packets.at(-1)));
    assert(!('lamps' in state.packets.at(-1)));
  }
});

test('changing cover invalidates held EO frames and remains active over concealed sites',async t=>{
  const {feed,state,shown,concealed}=rig(t);
  const view=(cover,sites=shown,still)=>feed.update({mode:'EO',cover},42,sites,'sector',64,48,still);
  view(0); await settle(); view(0); await settle(); view(0);
  assert(feed.selected());
  view(.8);
  assert(!feed.selected());
  await settle();
  view(.8);
  assert(feed.selected());
  assert.equal(state.packets.length,2);
  const blocked={};
  view(.8,concealed);
  view(.8,concealed,blocked);
  await settle();
  assert(!feed.selected());
  assert(await blocked.ready);
  assert.equal(state.packets.length,4);
});

function withWaves(feed) {
  const plane=new THREE.Object3D();
  plane.position.set(15,0,23);
  plane.scale.set(1280,1,1280);
  const fields={
    wfWind:{value:new THREE.Vector4(.6,.8,9,.05)},
    wfWeather:{value:new THREE.Vector4(1.1,.42,.7,0)},
    wfTrain:{value:Array.from({length:4},(_,i)=>new THREE.Vector4(.01,.02,.04,i))},
  };
  feed.bindSea(plane,fields);
  return {plane,fields};
}

test('an optical exposure snapshots wind, rain and all four swell trains even between vessels',async t=>{
  const {feed,state,shown}=rig(t);
  const {fields}=withWaves(feed);
  shown[0].entry.scn.group.children[0].visible=false;
  state.depth=20;
  const still={},view={mode:'EO',orbital:true};
  feed.update(view,42,shown,'sector',64,48,still);
  fields.wfTrain.value[2].w=5;
  fields.wfWeather.value.y=0;
  const sample=await still.ready;
  assert(sample);
  const [{objects,ocean}]=state.packets;
  assert.deepEqual(objects,[]);
  assert.equal(ocean.length,30);
  assert.deepEqual(ocean.slice(0,13),[15,23,1280,0,0,0,.6,.8,9,.05,1.1,.42,.7]);
  assert.deepEqual(ocean.slice(14),[0,1,2,3].flatMap(i=>[.01,.02,.04,i]));
  feed.update(view,42,shown,'sector',64,48,{sample});
  assert.equal(feed.selected(),sample);
  assert(sample.water);
  const radar={};
  feed.update({mode:'SAR'},42,shown,'sector',64,48,radar);
  assert(!(await radar.ready).water);
  assert.equal(state.packets.at(-1).ocean,undefined);
});

test('native parked skins separate glass, metal, paint and tyres without changing sensor channels',()=>{
  const ramp=rampMesh(['fighter','airlinerBlue'].map(kind=>({kind,x:0,z:0,heading:90})),0);
  const expected=new Map([
    [COAT.paint,[.586,.126]], [COAT.glass,[.155,.066]], [COAT.cabin,[.155,.066]],
    [COAT.rubber,[.864,0]], [COAT.alloy,[.284,.478]], [COAT.enamel,[.404,.054]],
  ]);
  const seen=new Set();
  for (const mesh of ramp.children) {
    const {geometry,material}=mesh, {coat,tone}=geometry.attributes;
    const bytes=new Uint8Array(encodeMesh(geometry,material));
    const plain=new Uint8Array(encodeMesh(geometry,{roughness:.586,metalness:.126}));
    for (const [finish,values] of expected) {
      const i=coat.array.indexOf(finish);
      if (i<0) continue;
      seen.add(finish);
      const j=12+24*i;
      assert.deepEqual([bytes[j+20],bytes[j+21]],values.map(v=>Math.round(v*255)));
      assert.deepEqual([plain[j+20],plain[j+21]],[149,32]);
      assert.equal(bytes[j+23],finish===COAT.cabin ? COAT.cabin : 0);
      assert.equal(bytes[j+15],Math.round(tone.getX(i)*255));
      assert.equal(bytes[j+19],Math.round(tone.getY(i)*255));
    }
    mesh.dispose();
  }
  assert.deepEqual(seen,new Set(expected.keys()));
});

function parkedRamp(t) {
  const {feed,state,camera}=rig(t);
  const group=new THREE.Group(), sun=new THREE.DirectionalLight();
  const place=(x,heading,offsetY=0)=>({kind:'lightFighter',x,z:0,heading,offsetY});
  const ramp=rampMesh([place(-16,90),place(16,180,.5),place(-80,0),place(230,270)],3);
  const hidden=rampMesh([place(0,90)],3);
  hidden.visible=false;
  ramp.position.set(2,1,-3);
  sun.position.set(-1000,55,0);
  group.add(sun,sun.target,ramp,hidden);
  group.updateMatrixWorld();
  const mesh=ramp.children[0], material=mesh.material;
  t.after(()=>{mesh.dispose(); hidden.children[0].dispose();});
  const shown=[{entry:{key:'base',pir:{key:'BASE_BASA',base:'BASA'},scn:{group}}}];
  function aim(x,y=8) {
    camera.position.set(x,y,97);
    camera.lookAt(x,y,-3);
    camera.updateMatrixWorld();
  }
  const draw=(mode,time,shot)=>feed.update({mode},time,shown,'sector',64,48,shot);
  async function capture(mode,time) {
    const shot={};
    draw(mode,time,shot);
    shot.sample=await shot.ready;
    if (shot.sample) draw(mode,time,shot);
    return shot.sample;
  }
  return {feed,state,ramp,sun,mesh,material,aim,capture,draw,camera};
}

test('native ramp selection follows the shutter after a culled view, a pan and a rewind',async t=>{
  const {feed,state,ramp,sun,mesh,material,aim,capture,draw,camera}=parkedRamp(t);
  state.depth=100;
  aim(500);
  ramp.update(camera);
  assert.equal(mesh.count,0);
  assert(!mesh.visible);
  sun.castShadow=true;
  let model;
  for (const [mode,time,x,positions] of [
    ['EO',42,2,[[-14,4,-3],[18,4.5,-3]]],
    ['IR',43,232,[[232,4,-3]]],
    ['EO',42,2,[[-14,4,-3],[18,4.5,-3]]],
  ]) {
    aim(x);
    assert(await capture(mode,time));
    const packet=state.packets.at(-1);
    assert.equal(packet.mode,mode);
    assert.deepEqual(packet.objects.map(o=>o.m.slice(12,15)),positions);
    model ??= packet.objects[0].id;
    assert(packet.objects.every(o=>o.id===model));
    assert.equal(state.uploads.length,1);
    if (mode==='EO') {
      assert.deepEqual(packet.objects[0].m.slice(0,3),[1,0,0]);
      assert(Math.abs(packet.objects[1].m[2]-1)<1e-6);
    }
    assert(feed.selected());
    aim(500);
    ramp.update(camera);
    assert(!mesh.visible);
    aim(x);
    assert(feed.selected().models.has(mesh.id));
    assert.equal(mesh.material,material);
  }
  aim(2.2);
  draw('EO',42);
  assert(!feed.selected());
  assert.equal(mesh.material,material);
  await settle();
});

test('a curved ramp below its flat bound needs a complete Unreal depth map',async t=>{
  const {feed,state,mesh,material,aim,capture}=parkedRamp(t);
  t.after(()=>setCurve());
  const distance=40000, curvature=1/(2*6371000), drop=distance**2*curvature;
  setCurve(distance,0,curvature);
  aim(2,8-drop);
  state.depth=0;
  assert(!(await capture('EO',42)));
  assert.equal(state.packets.length,1);
  assert.equal(state.packets[0].objects.length,2);
  assert(!feed.selected());
  assert.equal(mesh.material,material);
  state.depth=100;
  assert(await capture('IR',43));
  for (const {m} of state.packets.at(-1).objects) {
    const height=m[12]<0 ? 4 : 4.5;
    assert(Math.abs(m[13]-(height-curvature*((distance-m[12])**2+m[14]**2)))<.05);
    const pose=new THREE.Matrix4().fromArray(m);
    for (const end of [-5,5]) {
      const {x,y,z}=new THREE.Vector3(end,0,0).applyMatrix4(pose);
      assert(Math.abs(y-(height-curvature*((distance-x)**2+z**2)))<.001);
    }
  }
});

test('the native frame budget rejects an incomplete row before submitting a shutter',async t=>{
  const {feed,state,ramp,mesh,material,aim,capture}=parkedRamp(t);
  const crowd=rampMesh(Array.from({length:60},(_,i)=>({kind:'fighter',x:i-30,z:0,heading:90})),3);
  const other=crowd.children[0], original=other.material;
  t.after(()=>other.dispose());
  ramp.parent.add(crowd);
  state.depth=100;
  aim(2);
  assert(!await capture('EO',42));
  assert.equal(state.packets.length,0);
  assert.equal(other.material,original);
  assert.equal(mesh.material,material);
});

test('a navigation beacon shares its grounded mesh across optical and thermal captures', async t => {
  const {feed,state,camera}=rig(t);
  const parent=new THREE.Group(), station=navigationAids(parent,3.4), works=draft();
  station.beacon(works,0,0);
  const beacon=parent.getObjectByName('navigation beacon');
  assert.equal(works.kit.triangles,0);
  assert.equal(works.claims.length,1);
  const {position,normal}=beacon.geometry.attributes;
  let panels=0;
  for (let i=0;i<position.count;i++) {
    const x=position.getX(i), z=position.getZ(i);
    if (Math.abs(position.getY(i)-.22)>.001 || Math.abs(normal.getY(i))>.001 ||
        Math.abs(Math.hypot(x,z)-7)>.001) continue;
    assert.ok(x*normal.getX(i)+z*normal.getZ(i)>6.998);
    panels++;
  }
  assert.ok(panels>=24);
  const bytes=Buffer.from(encodeMesh(beacon.geometry,beacon.material));
  const id=Buffer.from(await webcrypto.subtle.digest('SHA-256',bytes)).toString('hex');
  const shown=[{entry:{key:'base',pir:{key:'BASE_BASA',base:'BASA'},scn:{group:parent}}}];
  const k=1/12742000;
  setCurve(730,-155,k);
  t.after(()=>setCurve());
  state.depth=746;
  camera.position.set(730,5,-155);
  camera.lookAt(0,7,0);
  camera.fov=1.3;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  parent.updateMatrixWorld();
  for (const mode of ['EO','IR','EO']) {
    const shot={};
    feed.update({mode},57,shown,'sector',64,48,shot);
    shot.sample=await shot.ready;
    const packet=state.packets.at(-1);
    assert.equal(packet.objects.length,1);
    assert.equal(packet.objects[0].id,id);
    assert.ok(Math.abs(packet.objects[0].m[13]-(3.4-k*(730*730+155*155)))<.001);
    feed.update({mode},57,shown,'sector',64,48,shot);
    assert.ok(feed.selected());
    assert(shot.sample.models.has(beacon.id));
    assert.equal(beacon.material.colorWrite,true);
  }
  assert.equal(state.uploads.length,1);
  assert.deepEqual(state.uploads[0],bytes);
});

test('fixed station lighting compensation affects only WFR1 thermal bytes', () => {
  const parent=new THREE.Group(), station=navigationAids(parent,0);
  station.localiser(draft(),0,0);
  station.beacon(draft(),0,0);
  station.glide(draft(),0,0);
  for (const {geometry:g,material,name} of parent.children) {
    const t=g.attributes.tone;
    if (!['localiser array','navigation beacon'].includes(name)) {
      assert.equal(g.userData.nativeTone,undefined);
      continue;
    }
    const original=t.array.slice();
    const adjusted=Buffer.from(encodeMesh(g,material));
    const plain=Buffer.from(encodeMesh({...g,userData:{}},material));
    assert.deepEqual(t.array,original);
    let walls=0;
    for (let i=0,j=12+19;i<t.count;i++,j+=24) {
      if (Math.abs(g.attributes.normal.getY(i))<.001) {
        const fill=(.08+.8*t.getY(i))*(1+new THREE.Color(0x888888).r)/(2*Math.PI);
        const native=(.08+.8*adjusted[j]/255)*.29;
        assert.ok(Math.abs(fill-native)<.001, name);
        walls++;
      }
      adjusted[j]=plain[j];
    }
    assert.ok(walls>0);
    assert.deepEqual(adjusted,plain);
  }
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {cameraCache} from '../src/sensor-view.js';
import {previewPace} from '../src/preview-pace.js';
import {captureIndex,sceneryBlocks} from '../src/sensor-blocks.js';
import {movingCars} from '../src/moving-cars.js';
import {setCurve} from '../src/earth-curve.js';

test('busy graphics hardware never blocks input or queues another live frame', () => {
  let complete = false, released = 0, flushed = 0;
  const gl = {
    TIMEOUT_EXPIRED: 9, SYNC_GPU_COMMANDS_COMPLETE: 1, isContextLost: () => false,
    flush() { flushed++; },
    fenceSync(code, flags) { assert.equal(code,1); assert.equal(flags,0); return {}; },
    deleteSync() { released++; },
    clientWaitSync(sync, flags, timeout) {
      assert.equal(timeout,0);
      assert.equal(flags,0);
      return complete ? 1 : 9;
    }
  };
  const pace = previewPace(gl);
  assert.ok(pace.ready(0));
  pace.submitted(0,true);
  assert.equal(pace.ready(16),false);
  assert.equal(pace.ready(32),false);
  assert.equal(released,0);
  complete=true;
  assert.ok(pace.ready(48));
  assert.equal(released,1);
  assert.equal(pace.cost,48);
  pace.submitted(100,true);
  pace.submitted(110,false);
  pace.dispose();
  pace.dispose();
  assert.equal(flushed,3);
  assert.equal(released,3);
});

test('live quality recovers in steps and paused imagery always gets the full canvas', () => {
  const size = {width:1280,height:720}, pace = previewPace(null);
  const preview = () => pace.scale(size,true);
  function sample(ms) { pace.submitted(0,true); assert.ok(pace.ready(ms)); }
  assert.equal(preview(),1);
  for(const n of [58,20,59,22,27,75]) sample(n);
  assert.equal(preview(),1);
  sample(55);
  const reduced=preview();
  assert.ok(reduced<1);
  for(let i=0;i<12;i++) sample(16);
  assert.equal(preview(),reduced);
  assert.equal(pace.scale(size,false),1);
  for(let i=0;i<6;i++) sample(16);
  assert.equal(preview(),1);
  sample(10000);
  sample(1600);
  assert.equal(preview(),1);
  sample(1800);
  assert.ok(preview()<1);
  const retina={width:2560,height:1600};
  const balanced=previewPace(null,true);
  assert.ok(balanced.scale(retina,true)<previewPace(null).scale(retina,true));
  assert.equal(balanced.scale(retina,false),1);
});

test('returning from the map can reuse one renderer and a different watch cannot inherit it',async () => {
  let parked=0,disposed=0,lost=false;
  const views=cameraCache(()=>({
    context:()=>({isContextLost:()=>lost}),suspend(){parked++;},dispose(){disposed++;}
  }),10);
  const world={}, first=views.get(world);
  views.park();
  assert.equal(first,views.get(world));
  assert.equal(parked,1);
  assert.equal(disposed,0);
  views.park();
  lost=true;
  assert.notEqual(views.get(world),first);
  lost=false;
  views.park();
  views.get({});
  assert.equal(disposed,2);
  views.park();
  await new Promise(resolve=>setTimeout(resolve,25));
  assert.equal(disposed,3);
  views.clear();
  assert.equal(disposed,3);
});

test('reloading saves resets dynamic models without allocating new contexts or cancelling idle expiry', async () => {
  let created=0, disposals=0, resets=0, lost=false;
  const views=cameraCache(()=>{
    created++;
    return {context:()=>({isContextLost:()=>lost}), suspend(){}, reset(){resets++;}, dispose(){disposals++;}};
  },10);
  const world={id:'exercise-1'};
  views.reset();
  assert.equal(created,0);
  for(let i=0;i<25;i++){
    views.get({...world});
    views.park();
    views.reset();
  }
  assert.deepEqual([created,resets,disposals],[1,25,0]);
  lost=true;
  views.reset();
  assert.deepEqual([resets,disposals],[25,1]);
  lost=false;
  views.get(world);
  views.park();
  views.reset();
  views.get({id:'exercise-2'});
  assert.deepEqual([created,resets,disposals],[3,26,2]);
  views.park();
  views.reset();
  await new Promise(resolve=>setTimeout(resolve,25));
  assert.deepEqual([created,resets,disposals],[3,27,3]);
});

test('a live turn omits distant geometry, keeps the bridge crossing the view and restores plan order',()=>{
  for (const indexed of [false,true]) {
    const geometry = new THREE.BufferGeometry(), coords=[];
    for(let x=0;x<6000;x+=1000) for(let i=0;i<1400;i++)
      coords.push(x,0,-20, x+1,0,-20, x,1,-20);
    coords.push(0,0,-35, 4000,0,-35, 4000,1,-35);
    const count = coords.length/3;
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    if (indexed) geometry.setIndex(Array.from({length:count},(_,i)=>count-i-1));
    const before=geometry.index?.array.slice();
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
    mesh.position.x=50; mesh.userData.blockMetres=220; mesh.updateMatrixWorld();
    const update=sceneryBlocks(mesh);
    function look(x) {
      const camera = new THREE.PerspectiveCamera(45,1,1,200);
      camera.position.x=x+50;
      camera.updateMatrixWorld();
      update(new THREE.Frustum().setFromProjectionMatrix(camera.projectionMatrix.multiply(camera.matrixWorldInverse)));
      return geometry.index.array.slice(0,geometry.drawRange.count);
    }
    try {
      setCurve(0,0,1/12742000);
      const left=look(0), version=geometry.index.version;
      assert.equal(left.length,4203);
      assert.ok(left.includes(count-1));
      assert.deepEqual(look(0),left);
      assert.equal(geometry.index.version,version);
      assert.ok(look(5000).every(i=>i>=21000));
      assert.deepEqual(captureIndex(geometry)?.array,before,'native upload retains the full original triangle order');
      assert.deepEqual(look(0),left);
      update(null);
      assert.equal(geometry.drawRange.count,count);
      if (indexed) assert.deepEqual(geometry.index.array,before);
      else assert.ok(geometry.index.array.every((v,i)=>v===i));
    } finally {setCurve();geometry.dispose();mesh.material.dispose();}
  }
});

test('distant traffic keeps its pose and colour with fewer triangles and still resolves under zoom',()=>{
  const root=new THREE.Group(), fleet=movingCars(root,{highDetail:0});
  function draw(sample,preview) {
    fleet.begin({lens:{x:0,z:0,alt:100,sample},preview});
    fleet.emit({x:700,y:10,z:900,yaw:1.25},87,'car');
    fleet.finish();
    const cars=root.getObjectByName('passing traffic').children.find(o=>o.visible && o.name==='passing cars');
    assert.equal(cars.count,1);
    return {positions:cars.instanceMatrix.array.slice(0,16),colour:cars.instanceColor.array.slice(0,3),
      count:cars.geometry.attributes.position.count};
  }
  const near=draw(.0002,true), far=draw(.001,true);
  assert.ok(far.count<near.count*.25);
  assert.deepEqual(near.colour,far.colour);
  assert.deepEqual(near.positions,far.positions);
  assert.deepEqual(draw(.001,false),near);
  assert.deepEqual(draw(.0002,true),near);
  fleet.dispose();
});

test('preparing road traffic for a wider lens leaves empty streets and preserves the first visible poses',()=>{
  function firstView(prepare) {
    const group=new THREE.Group(), traffic=movingCars(group,{capacity:2,highDetail:0});
    if (prepare) {
      traffic.prepareRows();
      traffic.prepareRows();
      const rows=group.getObjectByName('passing traffic').children;
      assert.equal(rows.length,4);
      assert(rows.every(o=>o.count===0 && !o.visible));
      assert(rows.filter(o=>o.userData.trafficBody).every(o=>o.instanceColor));
      assert.equal(traffic.count,0);
    }
    traffic.begin({lens:{x:0,z:0,alt:1,sample:.0002},preview:true});
    for (const [i,kind] of ['car','truck','car','car'].entries())
      traffic.emit({x:22+i*7,y:1,z:28,yaw:.8},i+91,kind);
    traffic.finish();
    const output=group.getObjectByName('passing traffic').children
      .filter(o=>o.visible && o.userData.trafficBody)
      .map(o=>[o.name,o.count,o.instanceMatrix.array.slice(0,16*o.count),o.instanceColor.array.slice(0,3*o.count)]);
    traffic.dispose();
    assert.equal(group.children.length,0);
    return output;
  }
  assert.deepEqual(firstView(true),firstView(false));
});

test('short upload stalls do not strand the moving camera at emergency resolution',()=>{
  const pace=previewPace(null),size={width:1728,height:1194};
  const scale=()=>pace.scale(size,true);
  function tick(ms){pace.submitted(0,true);pace.ready(ms);return scale();}
  scale();
  for(let i=0;i<4;i++) tick(55);
  const normal=scale();
  assert.ok(normal>=.5);
  tick(48);tick(49);
  assert.equal(scale(),normal);
  for(let i=0;i<6;i++)tick(95);
  assert.ok(scale()<normal);
  const emergency=scale();
  for(let i=0;i<18;i++) tick(42);
  assert.equal(scale(),emergency);
  for(let i=0;i<36;i++) tick(i%2 ? 42 : 25);
  assert.equal(scale(),normal);
  assert.equal(pace.scale(size,false),1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {drivePath, onRoad} from '../src/airfield-path.js';
import {roadTraffic} from '../src/airfield-traffic.js';
import {gazeObservation, inSight, localObservation} from '../src/observed.js';
import {movingCars} from '../src/moving-cars.js';
import {footpath, townLife} from '../src/town-life.js';
import {paintMaterial} from '../src/target-core.js';
import {pedestrianPose} from '../src/pedestrians.js';
import {pedestrianDepth, pedestrianMaterial} from '../src/airfield-civilian.js';

test('pedestrians pose both legs and normals before projecting the body and its shadow', () => {
  const shared = paintMaterial(), material = pedestrianMaterial();
  assert.equal(material, pedestrianMaterial(shared));
  assert.notEqual(material, shared);
  const shader = {...THREE.ShaderLib.standard, uniforms: {}};
  material.onBeforeCompile(shader);
  assert.ok(shader.uniforms.wfSensor);
  const v = shader.vertexShader;
  assert.ok(v.includes(pedestrianPose));
  assert.ok(v.includes('instanceColor, wfShirt'));
  const call = v.indexOf('posePedestrian(walked');
  assert.ok(call > v.indexOf('#include <beginnormal_vertex>') && call < v.indexOf('#include <defaultnormal_vertex>'));
  assert.ok(v.indexOf('transformed = walked') > call && v.indexOf('transformed = walked') < v.indexOf('#include <project_vertex>'));
  const shadow = {...THREE.ShaderLib.depth, uniforms: {}};
  const depth = pedestrianDepth();
  assert.equal(depth, pedestrianDepth());
  depth.onBeforeCompile(shadow);
  assert.ok(shadow.vertexShader.includes(pedestrianPose));
  assert.ok(shadow.vertexShader.indexOf('posePedestrian(transformed') > shadow.vertexShader.indexOf('#include <begin_vertex>'));
  assert.ok(shadow.vertexShader.indexOf('posePedestrian(transformed') < shadow.vertexShader.indexOf('#include <project_vertex>'));
  const generic = {...THREE.ShaderLib.standard, uniforms: {}};
  shared.onBeforeCompile(generic);
  assert.ok(!generic.vertexShader.includes('wfStride'));
});

test('a road follows its pavement and turns continuously through the time seam', () => {
  const road = [[0, 0, 3], [70, 0, 3], [160, 0, 9], [306, 0, 9], [401, 30, 8], [501, 132, 3]];
  const path = drivePath(road, 9, 13);
  assert.ok(path.duration > path.length / 13);
  for (const part of path.parts) {
    assert.ok(part.length > 0 && part.duration > 0);
    const before = onRoad(path, part.time - .00001), here = onRoad(path, part.time);
    assert.ok(Math.hypot(before.x - here.x, before.z - here.z, before.y - here.y) < .0002);
    assert.ok(Math.cos(before.yaw - here.yaw) > .999999);
    assert.ok(Math.abs(before.speed - here.speed) < .00002);
    const replay = onRoad(path, part.time - path.duration * 271);
    assert.ok(Math.hypot(replay.x - here.x, replay.z - here.z, replay.y - here.y) < 1e-8);
    if (part.radius) assert.ok(here.speed ** 2 / Math.abs(part.radius) < 2);
  }
  const out = {};
  let north = 0, south = 0;
  for (let t = 0; t < path.duration; t += .041) {
    assert.equal(onRoad(path, t, out), out);
    assert.ok(out.speed > 0 && out.speed <= 13);
    // Away from the transition both axles should be on the incline.
    if (out.x < 73 || out.x > 157) continue;
    assert.ok(Math.abs(out.y - 3 - (out.x - 70) / 15) < .00001);
    assert.ok(Math.abs(Math.tan(out.pitch) * Math.cos(out.yaw) - 1 / 15) < .00001);
    if (out.z > 1 && Math.cos(out.yaw) > .99) north++;
    if (out.z < -1 && Math.cos(out.yaw) < -.99) south++;
  }
  assert.ok(north > 100 && south > 100);
});

test('the short side of a closed block limits speed before and after its corners', () => {
  const path = drivePath([[0, 0, 16], [372, 0, 16], [372, 38, 16], [0, 38, 16]], 8, 14, true);
  let brakes = 0;
  for (const p of path.parts) {
    if (p.down > .01) brakes++;
    const before = onRoad(path, p.time - 1e-6), next = onRoad(path, p.time + 1e-6);
    assert.ok(Math.cos(before.yaw - next.yaw) > .999999);
    assert.ok(Math.abs(before.speed - next.speed) < .00001);
  }
  assert.ok(brakes >= 4);
  for (let t = 0; t < path.duration; t += .024) {
    const {x, z, speed} = onRoad(path, t);
    assert.ok(Math.min(x, z, 372 - x, 38 - z) < 3);
    if (x < .3 || x > 371.7) assert.ok(speed < 8.5);
  }
});

test('traffic replay preserves the identity, heights and timing of cars through a phase wrap', () => {
  const all = {x: 0, z: 0, radius: 9000, pixel: .11};
  const road = {points: [[2, 0, 3], [199, 0, 3], [422, 20, 13], [801, -8, 13]], width: 14, speed: 11,
    period: 13.25, phase: -7, lane: 5.5, kind: 'truck', seed: 131};
  const seen = new Map();
  const update = roadTraffic([road], (p, id, kind) => {
    assert.equal(kind, 'truck');
    assert.ok(Number.isInteger(id) && id >= 0 && !seen.has(id));
    assert.ok(p.y >= 3 && p.y <= 13 && p.speed <= 11 && p.speed > 0);
    seen.set(id, {...p});
  }, {period: 500});
  assert.ok(update.count >= 11);
  function take(t, view) {
    seen.clear();
    update(t, view);
    return new Map(seen);
  }
  const watch = take(1204.5, all);
  assert.equal(watch.size, update.count);
  assert.equal(take(1207, null).size, 0);
  assert.equal(take(1207, {...all, pixel: 3}).size, 0);
  assert.equal(take(1207, {...all, x: 50000}).size, 0);
  assert.deepEqual(take(1204.5, all), watch);
  for (const i of [-32, 0, 1, 2, 9752]) {
    const t = 7 + i * 13.25, before = take(t - .00002, all), after = take(t + .00002, all);
    assert.equal(before.size, update.count);
    assert.equal(after.size, update.count);
    for (const [id, p] of before) {
      const q = after.get(id);
      assert.ok(Math.hypot(q.x - p.x, q.z - p.z, q.y - p.y) < .0005);
    }
  }
});

test('mixed service vehicles keep the same body through an entire circuit', () => {
  const road = {points:[[0,0],[945,0],[945,320],[0,320]],closed:true,
    width:6,speed:8.3,period:33,seed:101,kind:'van',fleet:['car','van','van']};
  const all = {x:0,z:0,radius:1900,pixel:.4}, seen = new Map();
  const step = roadTraffic([road], (pose,id,kind)=>seen.set(id,kind));
  const sample = (t,view=all) => {
    seen.clear();
    step(t,view);
    return new Map(seen);
  };
  const start = sample(0);
  assert.equal(new Set(start.values()).size,2);
  for (const t of [14,33,200,33*step.count+.2,-7,60000]) {
    assert.deepEqual(sample(t),start);
    const near = sample(t,{...all,radius:370});
    assert.ok(near.size>0 && near.size<start.size);
    for (const [id,kind] of near) assert.equal(kind,start.get(id));
  }
});

test('a shallow sight spends the limited close models on the largest projected vehicles', () => {
  const g = new THREE.Group(), batch = movingCars(g,{capacity:1,highDetail:2});
  const eye = {x:1120,z:-800}, free = {alt:191,agl:3,fov:35,pitch:-2,yaw:90};
  const view = gazeObservation(free,eye,{x:3000,z:-800},.96,1000,900,592);
  const local = localObservation(view,1100,-800,400);
  assert.equal(local.cone.x,20);
  assert.equal(local.cone.z,0);
  assert.equal(local.cone.alt,191);
  assert.ok(local.eye.pixel>.125);
  const candidates = [
    [191,1,'car'], [149,2,'van'], [84,3,'truck'], [65,4,'car'], [48,5,'car'], [365,6,'van']
  ];
  const replay = (records,frame) => {
    batch.begin(frame);
    const pose = {x:0,y:188,z:0,yaw:.63};
    for (const [x,seed,kind] of records) {
      pose.x=x;
      pose.distance=x*9.3;
      batch.emit(pose,seed,kind);
    }
    pose.x=NaN;
    batch.finish();
    assert.equal(batch.count,records.length);
    const selected=[], other=[];
    for (const o of g.getObjectByName('passing traffic').children) {
      if (!o.visible) continue;
      if (o.name==='car' || o.name==='van' || o.name==='truck') {
        assert.equal(o.rotation.y,.63);
        assert.equal(o.position.y,188);
        selected.push(o.position.x);
      }
      if (o.name.startsWith('passing ')) {
        const m = o.instanceMatrix.array;
        for (let i=0;i<o.count;i++) other.push(m[i*16+12]);
      }
    }
    assert.deepEqual([...selected,...other].sort((a,b)=>a-b),records.map(r=>r[0]).sort((a,b)=>a-b));
    return selected.sort((a,b)=>a-b);
  };
  // A longer truck occupies more pixels than the car 19 m closer.
  assert.deepEqual(replay(candidates,local),[48,84]);
  assert.deepEqual(replay([...candidates].reverse(),local),[48,84]);
  assert.deepEqual(replay(candidates,{...local,cone:{...local.cone,alt:8800}}),[]);
  assert.deepEqual(replay(candidates,{x:110,z:0,pixel:.59,radius:400}),[]);
  assert.deepEqual(replay(candidates,local),[48,84]);
  batch.dispose();
  assert.equal(g.children.length,0);
});

test('signed lanes follow a closed boulevard and culling agrees with the fully observed street', () => {
  const points = [[0, 0], [1200, 0], [1200, 0], [1200, 600], [0, 600], [0, 0]];
  const road = {points, width: 18, speed: 10, closed: true};
  const all = {x: 600, z: 300, radius: 1000, pixel: .23};
  const cars = new Map(), seen = new Set();
  let pass = false;
  const update = roadTraffic([{...road, lane: -6, seed: 11}, {...road, lane: 5.5, seed: 21, kind: 'van'}],
    (pose, id, kind) => {
      if (pass) {
        assert.deepEqual(pose, cars.get(id));
        seen.add(id);
      } else {
        assert.equal(cars.has(id), false);
        cars.set(id, {...pose});
      }
      if (pose.x > 100 && pose.x < 1100 && Math.abs(pose.z) < 12)
        assert.ok(Math.abs(pose.z - (kind === 'van' ? 5.5 : -6)) < 1e-8);
    }, {period: 9.75});
  assert.ok(update.count > 70);
  for (let i = 0; i < 250; i++) {
    const t = i * 12.125;
    const view = {x: (i * 61) % 1300, z: 600 * (i % 2), radius: 63, pixel: .11,
      eye: {x: 14, z: (i * 13) % 600, radius: 110, pixel: .35},
      cone: {x: 915, z: 430, dx: -1, dz: 0, pad: 15, slope: .75}};
    cars.clear();
    seen.clear();
    pass = false;
    update(t, all);
    assert.equal(cars.size, update.count);
    pass = true;
    update(t, view);
    for (const [id, car] of cars) assert.equal(seen.has(id), inSight(view, car.x, car.z, 4, 2.6));
  }
});

test('a steep look resolves the raised apron and respects its existing footprint', () => {
  const eye = {x:2100,z:-730}, at = {x:2108,z:-730};
  const free = {alt:381,agl:193,pitch:-88,yaw:90,fov:23};
  const sample = free.fov*Math.PI/180/640, sea = Math.hypot(free.alt,8)*sample;
  assert.ok(sea>.23);
  const view = gazeObservation(free,eye,at,sea,81,640,389);
  const local = localObservation(view,2100,-730,100);
  assert.equal(local.cone,null);
  assert.equal(local.eye,null);
  assert.ok(Math.abs(local.pixel-Math.hypot(193,8)*sample)<1e-8);
  assert.equal(local.radius,81*1.42+38);
  assert.ok(!inSight(local,170,0));
  assert.equal(localObservation(view,-105,0,200),null);
  assert.equal(gazeObservation({...free,ifov:.024},eye,at,sea,81,640,389),null);
  const group = new THREE.Group(), batch = movingCars(group);
  const paths = [188,0].map(y=>footpath([[-3,11,y],[7,11,y]],{limit:.19}));
  const town = townLife(group,{walks:paths});
  function show(frame) {
    batch.begin(frame);
    if (frame) for(const y of [0,188]) batch.emit({x:4,y,z:0,yaw:.42},y,'car');
    batch.finish();
    town.update(9210,frame);
    const standing = group.getObjectByName('car');
    return [standing?.visible ? standing.position.y : null,town.walkers];
  }
  assert.deepEqual(show(local),[188,1]);
  assert.deepEqual(show({...local,lens:{...local.lens,alt:848}}),[null,0]);
  assert.deepEqual(show(local),[188,1]);
  assert.equal(group.getObjectByName('shoe contact').count,1);
  show(null);
  assert.equal(town.walkers,0);
  batch.dispose();
  town.dispose();
});

test('a wide low-angle view resolves the foreground pavement without animating distant walkers',()=>{
  const group = new THREE.Group(), paths = [-43,42,172,520].map(x=>footpath([[x,-3,188],[x,3,188]]));
  const town = townLife(group,{walks:paths});
  const free = {alt:191,agl:3,pitch:-1,yaw:90,fov:61};
  const frame = gazeObservation(free,{x:0,z:0},{x:1210,z:0},2.68,2000,548,340);
  assert.ok(frame.eye.pixel>.41);
  town.update(190,frame);
  assert.equal(town.walkers,2);
  assert.equal(group.getObjectByName('shoe contact').count,1);
  town.update(190,{...frame,cone:{...frame.cone,alt:1357}});
  assert.equal(town.walkers,0);
  town.update(190,null);
  assert.equal(town.walkers,0);
  town.dispose();
});

test('walkers keep their selected clothing and gait in a shared draw', () => {
  const group = new THREE.Group();
  const palette = [0x557ac3,0xce6446,0xc5bd94];
  const path = [[-66,17,3.19],[98,17,3.19]];
  const options = {count:11,seed:891,variants:[1],shirts:palette};
  const walk = footpath(path,options);
  const again = footpath(path,options);
  assert.deepEqual(walk.people.map(p=>p.shirt),again.people.map(p=>p.shirt));
  const town = townLife(group,{walks:[walk]});
  const view = {x:0,z:0,radius:285,pixel:.19};
  town.update(87.125,view);
  const batch = group.getObjectByName('pedestrians');
  assert.equal(batch.count,11);
  assert.equal(batch.parent.children.length,1);
  const color = new THREE.Color();
  walk.people.forEach((p,i)=>{
    assert.equal(p.variant,1);
    assert.ok(palette.includes(p.shirt));
    batch.getColorAt(i,color);
    assert.equal(color.getHex(),p.shirt);
    assert.ok(Math.abs(batch.instanceMatrix.array[16*i+13]-3.19)<1e-5);
  });
  const clothes = batch.instanceColor.array.slice();
  const phase = batch.geometry.attributes.wfStride.array.slice();
  town.update(623.75,view);
  assert.deepEqual(batch.instanceColor.array,clothes);
  assert.notDeepEqual(batch.geometry.attributes.wfStride.array,phase);
  town.update(87.125,view);
  assert.deepEqual(batch.geometry.attributes.wfStride.array,phase);
  town.dispose();
  assert.equal(group.getObjectByName('pedestrians'),undefined);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {harbourPath, trip} from '../src/harbour-path.js';
import {addHarbourLife, harbourLife} from '../src/harbour-life.js';

const near = (a,b,eps=1e-6) => assert.ok(Math.abs(a-b) < eps, `${a} should be near ${b}`);
const gap = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const angle = (a,b) => Math.atan2(Math.sin(a-b), Math.cos(a-b));
const around = (x,z,pixel=.13,radius=12) => ({x,z,pixel,radius});

test('a quayside loop rounds each corner with no jumps in position or yaw', () => {
  const path = harbourPath([[0,0],[84,0],[84,37],[84,37],[0,37],[0,0]], {height:3.8,radius:7,loop:true});
  near(path.length, 2*(84+37)-8*7+2*Math.PI*7);
  const car = trip(path,{kind:'car',speed:5.6});
  for (const t of [0, car.duration, -car.duration]) {
    near(gap(car.at(t),car.at(0)),0);
    near(angle(car.at(t).yaw,car.at(0).yaw),0);
  }
  const dt = .01;
  let last = car.at(-dt);
  for (let i=0; i*dt<car.duration; i++) {
    const point = car.at(i*dt);
    near(point.y,3.8);
    near(gap(point,last),5.6*dt,1e-5);
    assert.ok(Math.abs(angle(point.yaw,last.yaw)) <= 5.6*dt/7+1e-6);
    last=point;
  }
});

test('traffic on opposing sides of a bridge follows the ramps and changes pitch', () => {
  const path = harbourPath([[0,0],[40,0],[90,0,8],[210,0,8],[260,0],[300,0]], {height:3});
  const f = trip(path,{kind:'van', speed:10, side:2});
  const b = trip(path,{kind:'van', speed:10, side:-2, reverse:true});
  near(f.at(6.5).y,5.5);
  near(f.at(6.5).pitch,Math.atan(.1));
  near(b.at(23.5).pitch,-Math.atan(.1));
  near(f.at(6.5).x,b.at(23.5).x);
  near(f.at(15).y,8);
  near(f.at(15).z-b.at(15).z,4);
  near(Math.abs(angle(f.at(15).yaw,b.at(15).yaw)),Math.PI);
});

test('a dock hand slows, turns on the spot and walks back at the correct stride', () => {
  const worker = trip(harbourPath([[0,0],[24,0]],{height:3.8}),{speed:1.4,pause:4});
  const end = worker.duration/2;
  const turning = worker.at(end-2);
  near(turning.x,24);
  near(turning.distance,24);
  near(turning.yaw,Math.PI*.5);
  near(turning.speed,0);
  near(worker.at(end).speed,0);
  assert.ok(worker.at(end+.23).speed>0 && worker.at(end+.23).speed<1.4);
  near(worker.at(end+2).x,24-worker.at(2).x);
  near(worker.at(end+2).distance,24+worker.at(2).distance);
  near(worker.at(-3).x,worker.at(worker.duration-3).x);
  near(worker.at(20*worker.duration+2).distance,20*48+worker.at(2).distance);
});

test('a loading vehicle stops once per lap and gets back to its unloading bay', () => {
  const lane = harbourPath([[0,0],[116,0],[116,50],[0,50]], {loop:true, radius:11});
  const truck = trip(lane,{kind:'truck',speed:4.2,pause:34});
  const parked = truck.at(truck.duration-6);
  near(parked.speed,0);
  near(gap(parked,truck.at(0)),0);
  near(angle(parked.yaw,truck.at(0).yaw),0);
  near(truck.at(1).speed,2);
  assert.ok(truck.at(2).distance<4.2*2);
});

test('pictures can rewind moving figures and have no geometry uploads off camera', () => {
  const group = new THREE.Group(), points = [[0,0],[22,0],[100,24]];
  const routes = [0,400].map(x => trip(harbourPath(points.map(([u,z])=>[u+x,z]),{height:3.8}),{variant:6}));
  let prior;
  group.userData.animate = (t,seen) => { prior=[t,seen]; };
  const life = addHarbourLife(group,routes);
  const frame = (t,seen) => group.userData.animate(t,seen);
  frame(2);
  frame(6,around(0,0,1));
  frame(8,around(180,0));
  assert.equal(group.children.length,0);
  const view = around(0,0);
  frame(4,view);
  assert.deepEqual(prior,[4,view]);
  const pool = group.getObjectByName('street activity'), model = pool.children[0];
  assert.ok(model.isInstancedMesh && model.visible && pool.visible);
  assert.equal(pool.children.length,1);
  const channel = model.geometry.attributes.wfStride;
  const pos = model.position.clone(), stride = channel.array.slice(), version = channel.version;
  near(pos.x,routes[0].at(4).x);
  near(pos.y,3.8);
  frame(4,view);
  frame(8,around(810,-80));
  assert.equal(model.visible,false);
  frame(6100);
  assert.equal(pool.visible,false);
  assert.equal(channel.version,version);
  frame(6,{...around(700,30,3),eye:around(400,0)});
  assert.equal(pool.children.length,1,'a distant block reuses the same figure');
  assert.ok(model.visible && model.position.x>400);
  frame(9,view);
  assert.ok(model.position.x>pos.x);
  assert.notDeepEqual(channel.array,stride);
  frame(4,view);
  assert.deepEqual(model.position,pos);
  assert.deepEqual(channel.array,stride);
  let mesh=0, buffer=0;
  model.addEventListener('dispose',()=>mesh++);
  model.geometry.addEventListener('dispose',()=>buffer++);
  life.dispose();
  assert.equal(group.children.length,0);
  assert.equal(mesh,1);
  assert.equal(buffer,1);
});

test('resolved figures replace distant silhouettes exactly once', () => {
  const walk = trip(harbourPath([[-30,0],[30,0]]),{proxy:true});
  let drawn;
  const proxy = {object:new THREE.Group(), begin(){ drawn=0; }, place(){ drawn++; }, finish(){}};
  const group = new THREE.Group();
  const scene = harbourLife(group,[walk],proxy);
  scene.update(6,around(-25,0,.56));
  assert.equal(drawn,1);
  assert.equal(group.children.length,0);
  scene.update(6,around(-25,0,.22));
  assert.equal(drawn,0);
  assert.equal(group.children.length,1);
  scene.update(7);
  assert.equal(proxy.object.visible,false);
  scene.dispose();
});

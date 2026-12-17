import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {riverCourse} from '../src/sanya-river.js';
import {avenue, marketBoats} from '../src/sanya-quays.js';
import {shore} from '../src/scenes-yulin.js';
import {REF} from '../src/country-places.js';
import {toLocal} from '../src/world-frame.js';
import {draft} from '../src/target-works.js';

const river = riverCourse(shore, (lat, lon) => {
  const p = toLocal(REF, {lat, lon});
  return [p.x, p.z];
});

test('each fish market craft has its own berth even through the tightest bend', () => {
  const craft = [];
  for (const side of [-1, 1]) {
    const bank = side > 0 ? river.main.right : river.main.left;
    marketBoats(bank.slice(28, 59), side, (x, z, yaw, length, beam) => {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      craft.push({x, z, length, beam, axes: [[c,-s], [s,c]]});
    });
  }
  assert.ok(craft.length > 150);
  function gap(a, b) {
    return Math.max(...[...a.axes, ...b.axes].map(([u, v]) => {
      const dot = (x, z) => Math.abs(u * x + v * z);
      const radius = m => (m.length * dot(...m.axes[0]) + m.beam * dot(...m.axes[1])) / 2;
      return dot(a.x - b.x, a.z - b.z) - radius(a) - radius(b);
    }));
  }
  for (let i = 0; i < craft.length; i++)
    for (let j = 0; j < i; j++) assert.ok(gap(craft[i], craft[j]) > 1);
});

test('the central roadway climbs to the arch in one continuous span', () => {
  const d = draft();
  const a = [-7396, -2780], b = [-6140, -2230];
  avenue(d, [a, b], 18, river);
  const g = d.build(new THREE.Group());
  g.updateMatrixWorld(true);
  let before = 0, high = 0;
  for (let i = 0; i < 160; i++) {
    const x = a[0] + (b[0] - a[0]) * (i + .5) / 160;
    const z = a[1] + (b[1] - a[1]) * (i + .5) / 160;
    const hit = new THREE.Raycaster(new THREE.Vector3(x, 13, z), new THREE.Vector3(0, -1, 0)).intersectObject(g)[0];
    assert.ok(hit, 'road is continuous at ' + i);
    assert.ok(Math.abs(hit.point.y - before) < .8);
    before = hit.point.y;
    high = Math.max(high, before);
  }
  assert.ok(high > 8);
  assert.ok(Math.abs(before - .128) < 1e-5, 'back at the painted centreline');
});

test('the island bridge joins the turning circle and the promenade on sloping approaches', async () => {
  const {islandBridge} = await import('../src/sanya-harbour.js');
  const d = draft();
  const start = [-7973.47, -1947.56], end = [-7600, -2325];
  const dx = end[0] - start[0], dz = end[1] - start[1], l = Math.hypot(dx, dz);
  islandBridge(d, start, end);
  const g = d.build();
  g.updateMatrixWorld(true);
  let last = .26, top = 0;
  for (let v = -18; v < l; v += 4) {
    const origin = new THREE.Vector3(start[0] + v * dx / l, 14, start[1] + v * dz / l);
    const hit = new THREE.Raycaster(origin, new THREE.Vector3(0, -1, 0)).intersectObject(g)[0];
    assert.ok(hit);
    assert.ok(Math.abs(hit.point.y - last) < .4);
    last = hit.point.y;
    top = Math.max(top, last);
  }
  assert.ok(top > 5.5 && last < .16);
});

test('the island drive follows both sides of the ramp and rounds the planted centre', async () => {
  const {drivePath,onRoad}=await import('../src/airfield-path.js');
  const {islandRoutes}=await import('../src/sanya-life.js');
  const {islandBridge}=await import('../src/sanya-harbour.js');
  const {islandGardens}=await import('../src/sanya-harbour.js');
  const {lightsOf}=await import('../src/coastal-lighting.js');
  const lights=lightsOf();
  const d=draft({lights});
  const start=[0,0], end=[530.98,0];
  const profile=islandBridge(d,start,end);
  const length=1241.6, yaw=-Math.acos(-.9079);
  islandGardens(d,t=>[length*t*Math.cos(yaw),-length*t*Math.sin(yaw)],length,yaw,[],lights);
  const [road,inner,outer]=islandRoutes(start,length,yaw,end,profile);
  const path=drivePath(road.points,road.width,road.speed,road.closed);
  const bridge=d.build(null,3.02);
  bridge.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  let visits=0, ramps=0, arches=0;
  const sides=new Set();
  for (let t=0;t<path.duration;t+=.45) {
    const p=onRoad(path,t);
    const r=Math.hypot(p.x+21,p.z);
    assert.ok(r>8.9,'a cab stays off the centre planting');
    if (r<14) visits++;
    if (p.x<1 || p.x>486) continue;
    assert.ok(Math.abs(Math.abs(p.z)-6.29)<.02);
    sides.add(Math.sign(p.z));
    ray.ray.origin.set(p.x,14,p.z);
    const [hit]=ray.intersectObject(bridge);
    assert.ok(hit && Math.abs(hit.point.y-p.y)<.064,'wheel contact above the painted lane');
    if (Math.abs(p.pitch)>.05) ramps++;
    if (p.y>8.5) arches++;
  }
  assert.equal(sides.size,2);
  assert.ok(visits>5 && ramps>66 && arches>90);
  // Both directions around the passenger hall and over to the
  // towers ride on raised pavement. Sample the mesh itself.
  for (const route of [road,inner,outer]) {
    const circle=drivePath(route.points,route.width,route.speed,true,null,route.lane);
    let checked=0;
    for (let t=0;t<circle.duration;t+=3.51) {
      const p=onRoad(circle,t);
      if (p.x>-52) continue;
      ray.ray.origin.set(p.x,p.y+.38,p.z);
      const [hit]=ray.intersectObject(bridge);
      assert.ok(hit && Math.abs(hit.point.y-p.y)<.057,
        'wheels at road level on the island at '+p.x+'/'+p.z);
      checked++;
    }
    assert.ok(checked>22);
  }
  bridge.traverse(o=>o.geometry?.dispose());
});

test('the terrace follows both sides of the island and the lit fountain lies inside the entrance court',async()=>{
  const {islandGardens}=await import('../src/sanya-harbour.js');
  const {islandHalfWidth,ISLAND_RISE}=await import('../src/sanya-quays.js');
  const {lightTime,nightLight,rainNow}=await import('../src/night-light.js');
  const {lightsOf}=await import('../src/coastal-lighting.js');
  const y=3.02+ISLAND_RISE;
  const lights=lightsOf(),d=draft({lights});
  const length=1241.6249,yaw=-1.912, x=-2815,z=941;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=t=>[x+c*length*t,z-s*length*t];
  const {parked,beds,walks,water}=islandGardens(d,at,length,yaw,[],lights);
  const check=(u,v,margin=0)=>{
    const a=(u-x)*c-(v-z)*s, b=(u-x)*s+(v-z)*c;
    assert.ok(a>=margin && a<length-margin);
    const t=a*16/length;
    const i=Math.floor(t);
    const cap=islandHalfWidth(i/16)*(i+1-t)+islandHalfWidth((i+1)/16)*(t-i);
    assert.ok(Math.abs(b)<cap-margin,'land at '+a+'/'+b+' under a half-width of '+cap);
  };
  assert.ok(parked.length>48 && beds.length>245 && walks.length>=8);
  for (const [u,v] of parked) check(u,v,2.3);
  for (const [u,v] of beds) check(u,v,1);
  for (const {path,people} of walks) {
    assert.ok(people.length>0);
    for (let t=0;t<=path.length;t+=1.91) {
      const p=path.at(t);
      check(p.x,p.z,2.3);
      assert.ok(p.y>=y+.093 && p.y<=y+.15);
    }
  }
  assert.ok(Math.abs(water.position.x-x-36*c-53*s)<.001);
  assert.ok(Math.abs(water.position.z-z+36*s-53*c)<.001);
  assert.equal(water.rotation.y,yaw);
  assert.equal(water.position.y,y);
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  water.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.wfSpoutTime,lightTime);
  assert.equal(shader.uniforms.wfSpoutNight,nightLight);
  assert.equal(shader.uniforms.wfSpoutRain,rainNow);
  assert.ok(shader.fragmentShader.indexOf('if (wfSensor<.5)')>=0);
  water.geometry.computeBoundingBox();
  const box=water.geometry.boundingBox;
  assert.ok(box.min.x>-9 && box.max.x<9.5 && box.max.y>3.75);
  water.geometry.dispose();
});

test('beach material ends at the headlands and the dry strip follows both directions of a bay',async()=>{
  const {tagBeaches,drySand}=await import('../src/sanya-strand.js');
  const shore=new THREE.BufferGeometry();
  shore.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,10, 41,0,40, 99,0,15, 109,0,51, 192,0,10, 170,0,150
  ],3));
  // An inlet lies across the chord joining the ends of the shore.
  // Only the three sides of the open beach should carry the surf.
  tagBeaches(shore,[{path:[[0,0],[0,55],[100,55],[100,0]]}]);
  assert.deepEqual([...shore.attributes.wfBeach.array],[1,1,1,1,0,0]);
  const land=[[0,0],[32,3],[67,8],[100,8],[100,49],[67,49],[32,44],[0,41]];
  for (const points of [land,land.slice().reverse()]) {
    const {geometry,heightAt}=drySand(points);
    const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
    for(let x=.5;x<100;x+=.83) {
      const at=new THREE.Vector3(x,8,21);
      const [hit]=new THREE.Raycaster(at,new THREE.Vector3(0,-1,0)).intersectObject(mesh);
      assert.ok(hit && Math.abs(hit.point.y-heightAt(x,21))<1e-5);
    }
    geometry.dispose();
    mesh.material.dispose();
  }
  shore.dispose();
});

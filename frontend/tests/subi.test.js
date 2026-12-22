import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {subi} from '../src/subi-place.js';
import {ground, shore} from '../src/subi-coast.js';
import {fieldAt, fieldYaw, sleeveSites} from '../src/subi-airfield.js';
import {inside} from '../src/land-outlines.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {countriesInView} from '../src/country-places.js';
import {toGeo} from '../src/world-frame.js';
import {lightTime} from '../src/night-light.js';

const stub = new Proxy(() => stub, {get: () => stub});
globalThis.document ??= {createElement: () => ({getContext: () => stub})};
const scene = buildTargetScene(subi,false,{world}), g = scene.group;
const surface = g.userData.ground;
after(() => scene.dispose());

test('the lagoon can share a wide view with its neighbouring reefs', () => {
  assert.equal(g.name,subi.key);
  assert.deepEqual(scene.evidence,[]);
  assert.deepEqual(scene.hulls,[]);
  assert.ok(world.pirs.every(p => p.id !== subi.id));
  for (const w of [world,{...world,pirs:[]}]) {
    const close = countriesInView(w,{at:subi,free:toGeo(subi,-1700,260)});
    assert.ok(close.includes(subi));
    assert.equal(close.some(p => p.bank), false);
    const distant = countriesInView(w,{at:toGeo(subi,17400,-9270),orbital:true,extent:139300});
    assert.ok(distant.includes(subi));
    assert.ok(distant.some(p => p.bank === 'LOAITA'));
    assert.ok(distant.some(p => p.bank === 'NORTH-DANGER'));
  }
});

test('the open entrance stays deep between the reef flats and a shallow, sheltered quay', () => {
  const {chart} = surface;
  const bowl = chart.at(0,0), sill = chart.at(2434,-64), channel = chart.at(1534,1211);     // the wide eastern flat, and the real entrance
  assert.ok(bowl.depth > 17 && bowl.shore > 440);
  assert.ok(channel.depth > 14 && channel.shore > 600);
  assert.ok(sill.depth > 1 && sill.depth < 9 && sill.reef > .7);
  assert.ok(sill.swell > bowl.swell);
  assert.ok(chart.at(2926,2215).depth > 50);
  assert.ok(chart.at(-900,1250).depth < 8);
  assert.ok(chart.cell < 23 && chart.cols*chart.rows <= 450**2);
  for (let x = -1430; x <= 1430; x += 10) for (const z of [-29,0,29,98])
    assert.ok(inside(shore,...fieldAt(x,z)));
  assert.equal(surface.heightAt(...fieldAt(0,0)),ground);
  assert.equal(surface.heightAt(0,0),0);
});

test('both wind sleeves follow the western field with the same rain state as the pavement', () => {
  const sleeves = g.getObjectByName('windsocks');
  const weather = {wind:{x:0,z:-1,speed:6},rain:.3,wetness:.53,daylight:.8};
  scene.animate(7301,{x:0,z:0,radius:3000,pixel:.65},weather);
  const shader = {...THREE.ShaderLib.standard, uniforms:{}};
  g.getObjectByName('western apron').getObjectByProperty('isMesh',true).material.onBeforeCompile(shader);
  assert.deepEqual(shader.uniforms.wfAirRain.value.toArray(), [.53,.3,101,.8]);
  assert.match(shader.fragmentShader,/vTone.x <= .59 && vTone.y < .52/);
  assert.ok(shader.uniforms.wfApronMap && shader.fragmentShader.includes('wfOutRay'));
  assert.doesNotMatch(shader.fragmentShader,/WF_PAVED|WF_ROUGH/);
  assert.equal(sleeves.count,2);
  const turn = new THREE.Matrix4();
  for (const [i,site] of sleeveSites.entries()) {
    const [x,z] = fieldAt(...site);
    assert.equal(surface.heightAt(x,z),ground);
    sleeves.getMatrixAt(i,turn);
    assert.ok(Math.hypot(x-turn.elements[12],z-turn.elements[14])<.001);
    assert.ok(Math.abs(turn.elements[2]+1)<1e-6);
  }
  scene.animate(0);
  assert.equal(sleeves.count,0);
});

test('the runway shares one sequenced draw with the roads and waterfront lights', () => {
  const lights = g.getObjectByName('lighting').children.find(o => o.isPoints);
  const {position,wfPulse} = lights.geometry.attributes;
  let white=0, red=0, windows=0;
  for (let i=0;i<position.count;i++) {
    const style=wfPulse.getY(i);
    if (style===3) windows++;
    if (style!==1 && style!==2) continue;
    if (style===1) white++; else red++;
    assert.equal(surface.heightAt(position.getX(i),position.getZ(i)),ground);
    assert.ok(wfPulse.getX(i)>=0 && wfPulse.getX(i)<1);
  }
  assert.equal(white,14);
  assert.equal(red,4);
  assert.ok(windows>600);
  assert.equal(lights.material.uniforms.wfLampTime,lightTime);
  const {uNight}=lights.material.uniforms;
  const m = g.getObjectByName('western apron').children[0].material;
  const shader = {...THREE.ShaderLib.standard,uniforms:{}};
  m.onBeforeCompile(shader);
  assert.equal(shader.uniforms.wfInterior,uNight);
  assert.equal(shader.uniforms.wfDusk,uNight);
  scene.animate(43200);
  assert.ok(shader.uniforms.wfApronMap.value);
  assert.ok(uNight.value>.95);
  scene.animate(10800);
  assert.equal(uNight.value,0);
});

test('cars circulate inside the island, hide out of view and return to the same watch time', () => {
  const seen = {x:0,z:0,radius:3400,pixel:.45};
  scene.animate(412,seen);
  const traffic = g.getObjectByName('passing traffic');
  const cars = traffic.children.filter(o => o.isInstancedMesh && o.name.startsWith('passing '));
  const first = cars.map(o => o.instanceMatrix.array.slice(0,16*o.count));
  assert.ok(cars.reduce((s,o) => s+o.count,0) > 40);
  for (let i = 0; i < 31; i++) {
    scene.animate(i*193.25,seen);
    for (const vehicle of cars) for(let j=0;j<vehicle.count;j++) {
      const m = vehicle.instanceMatrix.array, k = j*16;
      assert.ok(inside(shore,m[k+12],m[k+14]));
    }
  }
  scene.animate(412,seen);
  assert.deepEqual(cars.map(o => o.instanceMatrix.array.slice(0,16*o.count)),first);
  const versions = cars.map(o => o.instanceMatrix.version);
  scene.animate(14327);
  scene.animate(27414,null);
  assert.equal(traffic.visible,false);
  assert.deepEqual(cars.map(o => o.instanceMatrix.version),versions);
});

test('the footways and near seawall are visible only at street and waterfront scales', () => {
  const at = {x:0,z:0,radius:3400,pixel:.21};
  const stone = g.getObjectByName('seawall armour');
  assert.ok(stone.isInstancedMesh && stone.count > 2400);
  scene.animate(11250,at);
  const layer = g.getObjectByName('foot traffic');
  assert.ok(layer.visible && stone.parent.visible);
  assert.equal(layer.children.length,2);
  const read = () => layer.children.map(o=>[
    o.instanceMatrix.array.slice(0,o.count*16),
    o.geometry.attributes.wfStride.array.slice(0,o.count*2)]);
  const first = read();
  const total = first.reduce((n,[matrix]) => n+matrix.length/16,0);
  assert.ok(total>90 && total<300);
  for (const [positions,stride] of first) for(let i=0;i<positions.length;i+=16) {
    const [x,y,z] = positions.subarray(i+12,i+15);
    assert.ok(y>ground && y<ground+.2);
    assert.ok(Number.isFinite(stride[i/8]));
    assert.ok(stride[i/8+1]>=0 && stride[i/8+1]<=1);
    // The covered quay and its pier fingers overhang the lagoon.
    assert.ok(surface.heightAt(x,z)>ground-.01 ||
      (x>850 && x<1210 && z> -1180 && z< -890));
  }
  scene.animate(11250.42,at);
  assert.notDeepEqual(read(),first);
  const versions=layer.children.map(o=>o.instanceMatrix.version);
  scene.animate(9928,{...at,pixel:8});
  assert.ok(!layer.visible && !stone.parent.visible);
  scene.animate(17761);
  assert.deepEqual(layer.children.map(o=>o.instanceMatrix.version),versions);
  scene.animate(11250,at);
  assert.deepEqual(read(),first);
});

test('the covered workshop path stays on the raised walk, clear of its columns and kerbs', () => {
  const apron=g.getObjectByName('western apron');
  apron.updateWorldMatrix(true,true);
  const [x,z]=fieldAt(-1395,353.5);
  const matrix=new THREE.Matrix4(), foot=new THREE.Vector3();
  const across=new THREE.Vector3(Math.sin(fieldYaw),0,Math.cos(fieldYaw));
  const along=new THREE.Vector3(across.z,0,-across.x);
  const ray=new THREE.Raycaster(undefined,new THREE.Vector3(0,-1,0),0,2);
  const layer=g.getObjectByName('foot traffic');
  let minX=Infinity, maxX=-Infinity;
  for (let i=0;i<24;i++) {
    scene.animate(24713+i*3.5,{x,z,radius:52,pixel:.19});
    let found=0;
    for (const mesh of layer.children) for (let k=0;k<mesh.count;k++) {
      mesh.getMatrixAt(k,matrix);
      foot.setFromMatrixPosition(matrix);
      if (Math.hypot(foot.x-x,foot.z-z)>45 || foot.y<ground+.16) continue;
      found++;
      minX=Math.min(minX,foot.dot(along));
      maxX=Math.max(maxX,foot.dot(along));
      // Cast from head level so even a low cabinet interrupts the test.
      // Side samples include the width of the pedestrian's shoulders.
      for (const dz of [-.28,0,.28]) {
        ray.ray.origin.copy(foot).addScaledVector(across,dz).y+=1.86;
        const surface=ray.intersectObject(apron,true)[0];
        assert.ok(surface && Math.abs(surface.point.y-foot.y)<.012);
      }
    }
    assert.equal(found,1);
  }
  assert.ok(maxX-minX>34);
});

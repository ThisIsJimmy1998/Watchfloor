import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {fieldWeather} from '../src/airfield-weather.js';
import {conditions} from '../src/weather-visuals.js';
import {world} from './helpers.js';

const sites = [[-300,30],[300,-30]], view = {x:0,z:0,pixel:.11,radius:330};
const here = {lat:14,lon:121};
function field() {
  const g = new THREE.Group();
  const material = new THREE.MeshStandardMaterial();
  g.userData.ground = {lands:[{kind:'tarmac',mesh:{material}}]};
  const update = fieldWeather(g,here,world,sites,4);
  const mesh = g.getObjectByName('windsocks');
  const shader = {...THREE.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  return {mesh,update,shader};
}

test('The shared wind sleeves rotate in the east/south frame and return to the same folds after a rewind',()=>{
  const {mesh,update} = field();
  const {position:p,normal:n} = mesh.geometry.attributes;
  const state = {wind:{x:3,z:-4,speed:11}};
  update(127.18,view,state);
  assert.equal(mesh.count,2);
  const turn = new THREE.Matrix4();
  mesh.getMatrixAt(0,turn);
  const heading = new THREE.Vector3(1,0,0).transformDirection(turn);
  assert.ok(heading.distanceTo(new THREE.Vector3(.6,0,-.8))<1e-6);
  assert.equal(turn.elements[12],sites[0][0]);
  assert.equal(turn.elements[14],sites[0][1]);
  const before = p.array.slice();
  const band = 6*24, seam = 24*3;
  const edge = 5*band-24;
  assert.ok(p.getX(edge)>4);
  for (let i=1;i<5;i++) {
    const at = 3*i*band;
    for (const a of [p,n])
      assert.deepEqual(a.array.slice(at-seam,at),a.array.slice(at,at+seam));
  }
  update(8021,view,{wind:{x:0,z:0,speed:0}});
  assert.ok(p.getX(edge)<2.6 && p.getY(edge)<-3);
  update(127.18,view,state);
  assert.deepEqual(p.array,before);
});

test('Offscreen windsocks stay dormant even while local rainfall changes',()=>{
  const {mesh,update,shader} = field();
  update(5,view);
  const version = mesh.geometry.attributes.position.version;
  const matrices = mesh.instanceMatrix.version;
  for (const hide of [null,{...view,pixel:2},{...view,radius:90}]) {
    update(33,hide,{rain:.53,wetness:.69,wind:{x:-1,z:-2}});
    assert.equal(mesh.count,0);
    assert.equal(mesh.visible,false);
    assert.equal(mesh.geometry.attributes.position.version,version);
    assert.equal(mesh.instanceMatrix.version,matrices);
    assert.deepEqual(shader.uniforms.wfAirRain.value.toArray(),[.69,.53,33,1]);
  }
  update(10,{...view,x:300,radius:80});
  assert.equal(mesh.count,1);
  assert.equal(mesh.visible,true);
  assert.ok(mesh.instanceMatrix.version>matrices);
});

test('The EO pavement finish takes sun and recent rain from watch time, including a direct scene replay',()=>{
  const {update,shader} = field();
  assert.match(shader.fragmentShader,/if \(wfSensor < \.5 && wfAirRain/);
  assert.match(shader.fragmentShader,/texture2D\(wfGrainMap/);
  assert.doesNotMatch(shader.fragmentShader,/WF_PAVED|WF_ROUGH/);
  for (const t of [0,8440.25,44017,39,8440.25]) {
    const {wetness,rain,daylight} = conditions(world,here,t);
    update(t,view);
    assert.deepEqual(shader.uniforms.wfAirRain.value.toArray(),[Math.max(wetness,rain),rain,t%3600,daylight]);
  }
});

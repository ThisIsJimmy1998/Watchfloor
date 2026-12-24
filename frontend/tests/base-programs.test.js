import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {prepareBasePrograms} from '../src/sensor-view.js';

test('a base queues visible roots once for its first free look, with the colour scene lights', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const field = new THREE.Group(), trees = new THREE.Group(), idle = new THREE.Group();
  idle.visible = false;
  scene.add(new THREE.DirectionalLight(), field, trees, idle);
  const compiled = [];
  const renderer = {compile: (...args) => compiled.push(args)};
  const visit = () => ({entry: {pir: {base: true}}});
  const site = visit(), other = visit(), ship = {entry: {pir: {}}};
  const preview = (...shown) => prepareBasePrograms(renderer, scene, camera, shown);
  preview(ship);
  assert.equal(compiled.length, 0);
  preview(site, other, ship);
  preview(other, site);
  assert.deepEqual(compiled, [[field, camera, scene], [trees, camera, scene]]);
  preview(visit());
  assert.equal(compiled.length, 4);
});

test('idle preparation yields to input, skips unlinked programs and stops on context loss or retirement', t => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  let idle, now = 0, ready = false, lost = false, reductions = 0, queries = 0;
  const program = {program:{}, isReady:()=>ready, getUniforms:()=>queries++};
  const unused = {program:null, isReady:()=>assert.fail('deleted program')};
  const renderer = {
    compile: () => new Set([program, unused]),
    extensions: {has: name => name === 'KHR_parallel_shader_compile'},
    properties: {get: currentProgram => ({currentProgram})},
    getContext: () => ({isContextLost:()=>lost}),
  };
  t.mock.method(performance,'now',()=>now);
  globalThis.requestIdleCallback = fn => idle = fn;
  globalThis.cancelIdleCallback = fn => { if (idle === fn) idle = null; };
  t.after(() => {
    delete globalThis.requestIdleCallback;
    delete globalThis.cancelIdleCallback;
  });
  const tick = remaining => {
    const next = idle;
    idle = null;
    next({timeRemaining:()=>remaining});
  };
  const group = new THREE.Group();
  group.prepareRamp = jobs => jobs.push(() => { now += 3; return ++reductions === 2; });
  scene.add(group);
  const open = () => prepareBasePrograms(renderer,scene,camera,[{entry:{pir:{base:true},scn:{group}}}]);
  open();
  tick(1);
  assert.equal(reductions,0);
  tick(8);
  assert.equal(reductions,1);
  tick(8);
  assert.equal(reductions,2);
  now = 150;
  tick(8);
  assert.equal(queries,0);
  ready = true;
  tick(8);
  assert.equal(queries,1);
  assert.equal(idle,null);
  open()();
  assert.equal(idle,null);
  open();
  lost = true;
  tick(8);
  assert.equal(idle,null);
  lost = false;
  open();
  now += 4000;
  tick(8);
  assert.equal(idle,null);
  open();
  scene.remove(group);
  tick(8);
  assert.equal(idle,null);
  assert.equal(reductions,2);
});

test('a zoom out has its shadowless programs ready without leaking light changes', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const sun = new THREE.DirectionalLight(), field = new THREE.Group();
  sun.castShadow = true;
  scene.add(sun, field);
  const states = [], shown = [{entry: {pir: {base: true}}}];
  const renderer = {compile: () => states.push(sun.castShadow)};
  prepareBasePrograms(renderer, scene, camera, shown);
  prepareBasePrograms(renderer, scene, camera, shown);
  assert.deepEqual(states, [false, true]);
  assert.equal(sun.castShadow, true);
  const failure = {compile() { throw new Error('link failed'); }};
  assert.throws(() => prepareBasePrograms(failure, scene, camera, [{entry:{pir:{base:true}}}]), /link failed/);
  assert.equal(sun.castShadow, true);
});

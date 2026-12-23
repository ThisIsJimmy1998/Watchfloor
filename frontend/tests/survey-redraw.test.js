import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {frameFor, toGeo, toLocal} from '../src/world-frame.js';
import {createWorldGround} from '../src/world-ground.js';

// Keep the actual ground, planting and view selection. Stand in for the
// asynchronous survey workers and GPU uploads, advancing one draw at a time.
function held(t) {
  const ground = createWorldGround(), {geo} = ground, {store} = geo;
  t.after(() => ground.dispose());
  const at = {lat: 14.986, lon: 120.492}, frame = frameFor(world, at), aim = toLocal(frame, at);
  const camera = new THREE.PerspectiveCamera(30, 4/3, .6, 10000);
  camera.position.set(aim.x, 50, aim.z);
  camera.lookAt(aim.x, 46, aim.z - 100); camera.updateMatrixWorld();
  const work = {state: 'opening', asked: 0, arrived: 0, building: 0, depth: 8, version: 0, blocked: false};
  Object.defineProperties(store, {
    state: {get: () => work.state}, arrived: {get: () => work.arrived}, version: {get: () => work.version}
  });
  store.pending = () => work.asked + work.arrived;
  store.building = () => work.building;
  store.under = () => ({z: work.depth});
  geo.upload = () => { if (work.arrived && !work.blocked) { work.arrived--; work.version++; } };
  geo.update = () => work.state === 'open';
  Object.defineProperty(geo, 'ready', {get: geo.update});
  geo.geoOf = (x,z) => toGeo(frame,x,z);
  geo.heightAt = () => 46;
  geo.coverAt = () => null;
  const draw = () => ground.survey(null, {frame, camera, height: 720, scenes: [], aim});
  return {work, draw, pending: ground.surveyPending, version: ground.surveyVersion, stats: ground.landStats};
}

test('held camera wakes on opening, tile arrivals and completed buildings, then stays quiet', t => {
  const {work, draw, pending, version} = held(t);
  draw();
  assert.equal(pending(), false);
  work.state = 'open';
  work.asked = 2;
  assert.ok(pending());
  draw();
  assert.equal(pending(), false);
  const first = version();
  work.asked = 0; work.arrived = 2;
  assert.ok(pending());
  assert.ok(pending(), 'polling does not consume a redraw');
  assert.equal(version(), first);
  draw();
  assert.ok(pending(), 'one more upload');
  work.building = 2;
  draw();
  assert.equal(version(), first + 2);
  assert.equal(pending(), false);
  work.building--;
  assert.ok(pending());
  draw();
  assert.equal(version(), first + 3);
  draw();
  assert.equal(version(), first + 3);
  assert.equal(pending(), false);
});

test('absent survey and blocked cache cannot keep a view repainting', t => {
  const {work, draw, pending, version} = held(t);
  draw();
  work.state = 'none';
  assert.equal(pending(), false);
  work.state = 'open'; work.blocked = true; work.arrived = 1;
  draw();
  const before = version();
  assert.equal(pending(), false);
  work.arrived++;
  assert.ok(pending());
  draw();
  assert.equal(pending(), false);
  assert.equal(version(), before);
});

test('planting wakes only for eligible squares deferred by the time slice', t => {
  const {work, draw, pending, version, stats} = held(t);
  work.state = 'open';
  draw();
  const plots = stats().pending;
  assert.ok(plots > 1);
  assert.equal(pending(), false, 'waiting for unmapped fine tiles');
  let now = 0;
  t.mock.method(performance, 'now', () => now += 10);
  work.depth = 9; work.arrived = 1;
  for (let i = 1; i <= plots; i++) {
    const before = version();
    draw();
    assert.equal(stats().planted, i);
    assert.equal(version(), before + 1);
    assert.equal(pending(), i < plots);
  }
  const done = version();
  draw();
  assert.equal(version(), done);
  assert.equal(pending(), false);
});

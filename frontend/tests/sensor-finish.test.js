import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {cloudVolume} from '../src/cloud-volume.js';
import {sightOf, FIELD_VIEW} from '../src/blue-sight.js';
import {simulate} from '../src/game.js';
import {world} from './helpers.js';
import {addShade, addStandShade, resetShade, shadeUniforms} from '../src/aircraft-shade.js';
import {crewMesh} from '../src/blue-aircraft.js';
import {contactUniforms, focusContacts, createFilm, setFilmFrame} from '../src/sensor-film.js';

test('airfield shade follows a low aircraft and clears between pictures', () => {
  const {wfAirframe, wfSilhouette, wfOnRamp} = shadeUniforms;
  const at = {x: 434, z: -826};
  resetShade();
  for (const agl of [undefined, NaN, -1, 12, 200]) addShade({type: 'F16', agl, heading: 180}, at);
  assert.equal(wfOnRamp.value, 0);
  addShade({type: 'MQ9', agl: 0, heading: 0}, at);
  assert.deepEqual(wfAirframe.value[0].toArray(), [434, -826, 0, -1]);
  assert.equal(wfSilhouette.value[0].y, 1 / 20);
  assert.equal(wfSilhouette.value[0].w, 1);
  addShade({type: 'KC130', agl: 6, heading: 90}, at);
  assert.equal(wfAirframe.value[1].z, 1);
  assert.equal(wfSilhouette.value[1].w, .5);
  for (let i = 0; i < 20; i++) addShade({type: 'F35', agl: 1, heading: 127}, at);
  assert.equal(wfOnRamp.value, wfAirframe.value.length);
  assert.ok(wfSilhouette.value.every(v => v.toArray().every(Number.isFinite)));
  resetShade();
  assert.equal(wfOnRamp.value, 0);
});

test('stand shadows use only spare slots, rotate with the stand and drop hidden or distant vehicles', () => {
  const {wfAirframe, wfSilhouette, wfOnRamp} = shadeUniforms;
  const entry = {holder: new THREE.Group(), crew: crewMesh('RQ4', 'repair')};
  const {holder, crew} = entry;
  holder.rotation.y = Math.PI / 2;
  holder.position.set(60,0,120);
  const vehicle = crew.userData.vehicles[0];
  const eye = {x: 60 + vehicle.z, z: 120 - vehicle.x};
  resetShade();
  addShade({type: 'MQ9', agl: 0, heading: 0}, {x: 4, z: -2});
  addStandShade([entry], eye);
  assert.equal(wfOnRamp.value, 5);
  assert.equal(wfSilhouette.value[0].w, 1);
  const first = wfAirframe.value[1];
  assert.ok(Math.hypot(first.x-eye.x, first.y-eye.z) < 1e-6);
  assert.ok(Math.abs(first.z + Math.sin(vehicle.yaw)) < 1e-6);
  assert.equal(wfSilhouette.value[1].w, -1);
  resetShade();
  addStandShade([entry], {x: 6000, z: 0});
  holder.visible = false;
  addStandShade([entry], eye);
  assert.equal(wfOnRamp.value, 0);
  holder.visible = true;
  for (let i = 1; i < wfAirframe.value.length; i++) addShade({type:'MQ9', agl:0, heading:25}, eye);
  addStandShade([entry], eye);
  assert.equal(wfOnRamp.value, wfAirframe.value.length);
  assert.ok(wfSilhouette.value.slice(0,-1).every(v => v.w === 1));
  resetShade();
});

test('contact shading uses the cropped field of view and actual sampling grid', () => {
  const target = new THREE.WebGLRenderTarget(640, 360), u = contactUniforms(target);
  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 2, 5000);
  focusContacts(u, camera, 360);
  const first = u.wfLens.value.clone();
  assert.equal(first.x, .5);
  assert.equal(first.y, 1 / 5000);
  camera.setViewOffset(640, 360, 0, 0, 320, 180);
  focusContacts(u, camera, 360);
  assert.equal(u.wfLens.value.z, first.z * 2);
  assert.equal(u.wfDepth.value, target.depthTexture);
  target.dispose();
});

test('overhead picture runs once per frame before film, returns to screen and frees GPU resources', () => {
  let active = null, frame, exposed, drawn = 0;
  const renderer = {
    capabilities: {maxSamples: 2},
    setRenderTarget(t) { active = t; },
    render(plane) {
      assert.equal(active, null);
      assert.equal(plane.material.uniforms.picture.value, frame.texture);
      assert.equal(plane.material.uniforms.wfDepth.value, frame.depthTexture);
      exposed = plane;
    },
  };
  const film = createFilm(renderer), camera = new THREE.PerspectiveCamera();
  for (const [w, h, mode] of [[1024, 640, 0], [120, 96, 1], [640, 380, 2]]) {
    film.expose(() => { drawn++; frame = active; }, camera, w, h, mode === 1, mode === 2);
    assert.equal(frame.width, w);
    assert.equal(frame.height, h);
    assert.equal(frame.samples, 2);
    assert.equal(exposed.material.uniforms.mode.value, mode);
    assert.deepEqual(exposed.material.uniforms.stepPx.value.toArray(), [1 / w, 1 / h]);
  }
  assert.equal(drawn, 3);
  film.release();
  assert.equal(frame.width, 1);
  film.expose(() => { frame = active; }, camera, 2560, 1600, false, false);
  assert.equal(frame.samples, 0);
  assert.equal(frame.width, 2560);
  let freed = 0;
  for (const r of [frame, exposed.material, exposed.geometry]) r.addEventListener('dispose', () => freed++);
  film.dispose();
  assert.equal(freed, 3);
});

test('the airfield camera follows the opening departure and yields to the operator', () => {
  const sim = simulate(world), source = world.assets.find(a => a.id === 'MQ9-1');
  const at = (t, gaze) => sightOf(world, sim, source, t,
    {airfield: true, mode: 'EO', size: {width: 1280, height: 720}, gaze}).free;
  assert.equal(at(0).fov, FIELD_VIEW.lens);
  assert.ok(at(39).fov < FIELD_VIEW.lens * .5);
  assert.equal(at(100).fov, FIELD_VIEW.lens);
  const manual = {pitch: 1.4, yaw: 344, fov: 25};
  for (const t of [10, 30, 39, 54, 75]) {
    const {pitch, yaw, fov} = at(t, manual);
    assert.deepEqual({pitch, yaw, fov}, manual);
  }
});

test('the cloud volume is periodic, mipmapped and reuses one CPU copy', () => {
  const a = cloudVolume(), b = cloudVolume();
  assert.ok(a.isData3DTexture);
  assert.equal(a.image.data, b.image.data);
  assert.equal(a.image.data.length, 4 * a.image.width * a.image.depth * a.image.height);
  assert.ok(a.image.data.length <= 1048576);
  for (const wrap of [a.wrapS, a.wrapT, a.wrapR]) assert.equal(wrap, THREE.RepeatWrapping);
  assert.equal(a.generateMipmaps, true);
  assert.equal(a.minFilter, THREE.LinearMipmapLinearFilter);
  a.dispose(); b.dispose();
});

test('cropping the collected frame preserves the grain and the optical centre', () => {
  const u = {samplesAcross: {value: new THREE.Vector2()}, frameRect: {value: new THREE.Vector4()}, framePhase: {value: new THREE.Vector2()}};
  const address = (x, y) => {
    const r = u.frameRect.value;
    return new THREE.Vector2(r.x + x * r.z, r.y + y * r.w).multiply(u.samplesAcross.value).add(u.framePhase.value).toArray();
  };
  const capture = {time: 3653, samples: 4096};
  setFilmFrame(u, 1600, 900, capture);
  const patch = address(.625, .375);
  const part = {width: 1600, height: 900, u0: .5, u1: .75, v0: .25, v1: .75};
  setFilmFrame(u, 800, 900, {...capture, part});
  assert.deepEqual(address(.5, .25), patch);
  setFilmFrame(u, 800, 900, {...capture, part: {...part, u0: .5625, u1: .8125}});
  assert.deepEqual(address(.25, .25), patch);
  setFilmFrame(u, 800, 900);
  assert.deepEqual(address(1, 1), [800, 900]);
});

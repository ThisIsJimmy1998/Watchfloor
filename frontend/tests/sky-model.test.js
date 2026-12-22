// The model of the air behind every optical picture (sky-model.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {_test as view} from '../src/sensor-view.js';
import {airPath, airToward, airSpan, daylight, lightOn, skyRadiance, sunThrough, skyUniforms, skyGLSL, toneOf, horizonMu, SUN_E, HAZE} from '../src/sky-model.js';

const lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];

test('the clear sky is blue overhead, pale at its rim, and a fifth or so of the noon light', () => {
  const up = skyRadiance(2, 1, .7, .7), rim = skyRadiance(2, .02, .7, .014);
  assert.ok(up[2] > 2 * up[0], 'blue overhead');
  assert.ok(rim[2] / rim[0] < .7 * up[2] / up[0] && lum(rim) > 1.8 * lum(up), 'pale and brighter at the rim');
  const {sun, sky} = daylight(.9);
  assert.ok(lum(sky) / (.9 * lum(sun)) > .1 && lum(sky) / (.9 * lum(sun)) < .3);
  assert.ok(Math.max(...sun) / Math.min(...sun) < 1.08, 'the high sun is white');
});

test('the sun reddens and fades as it sinks, and the Earth hides it', () => {
  let last = Infinity;
  for (const y of [1, .5, .2, .1, .05, .02]) {
    const s = sunThrough(0, y).map((v, i) => v * SUN_E[i]);
    assert.ok(lum(s) < last); last = lum(s);
    if (y < .3) assert.ok(s[0] > s[1] && s[1] > s[2]);
  }
  assert.deepEqual(sunThrough(0, -.02), [0, 0, 0]);
  assert.ok(sunThrough(12000, -.03)[0] > .1, 'a cloud top is in the sun after the ground is not');
});

test('distance takes contrast and gives blue: more with range, less from height, and it holds from orbit', () => {
  let last = [1, 1, 1];
  for (const metres of [100, 1000, 5000, 20000, 60000]) {
    const {L, T} = airPath(500, 0, .6, .3, metres);
    T.forEach((v, i) => assert.ok(v < last[i] && v > 0)); last = T;
    assert.ok(T[0] > T[1] && T[1] > T[2] && L[2] > L[0]);
  }
  const down = h => airPath(h, -1, .7, -.7), low = down(7600), mid = down(18000), orbit = down(6e5);
  assert.ok(low.T[1] > mid.T[1] && mid.T[1] > orbit.T[1] && orbit.T[1] > .7 && orbit.T[1] < .9);
  assert.ok(Math.abs(airSpan(6e5, -1)[1] - 6e5) < 1);
  assert.deepEqual(airSpan(6e5, horizonMu(6e5) + .1), [0, 0], 'a look that misses the Earth meets no air');
  // the same air by the way a plan picture asks for it
  const sun = {x: 0, y: .8, z: .6}, far = airToward(sun, {x: 0, y: 1, z: 0}, Math.PI / 2, 6e5, HAZE), same = airPath(6e5, -1, .8, -.8, 6e5);
  far.T.forEach((v, i) => assert.ok(Math.abs(v - same.T[i]) < 1e-3));
});

test('the light on the ground falls smoothly through dusk and the camera opens to follow it', () => {
  let last = null;
  for (let y = .9; y > -.35; y -= .01) {
    const {sun, sky, exposure} = lightOn({sun: {y}});
    const shown = exposure * (Math.max(0, y) * lum(sun) + lum(sky));
    assert.ok([...sun, ...sky, exposure].every(v => Number.isFinite(v) && v >= 0));
    assert.ok(shown > .2 && shown < 3.4);
    if (last != null) assert.ok(Math.abs(shown - last) < .12, `no step at ${y.toFixed(2)}: ${last} to ${shown}`);
    last = shown;
  }
  const clear = lightOn({sun: {y: .7}}), grey = lightOn({sun: {y: .7}, cover: 1});
  assert.ok(lum(grey.sun) < .15 * lum(clear.sun) && lum(grey.sky) > lum(clear.sky));
  assert.ok(grey.sky[2] / grey.sky[0] < clear.sky[2] / clear.sky[0], 'an overcast is grey');
});

test('the tone curve rises everywhere, keeps middle greys and never clips a cloud', () => {
  for (let x = 0, last = -1; x < 60; x += .01) { const y = toneOf(x); assert.ok(y > last && y < 1); last = y; }
  assert.ok(Math.abs(toneOf(.18) - .18) < .02);
  assert.ok(toneOf(1) < .85);
  assert.ok(THREE.ShaderChunk.tonemapping_pars_fragment.includes('toneMappingExposure, vec3(0.)'));
});

test('the table the shaders read is finite and what they need is exported', () => {
  const {data} = skyUniforms.wfAirTable.value.image;
  for (const v of data) assert.ok(Number.isFinite(THREE.DataUtils.fromHalfFloat(v)));
  for (const name of ['wfSkyAt(vec3', 'wfSkyBlur(vec3', 'void wfAerial(', 'wfSunLight', 'wfGroundLight']) assert.ok(skyGLSL.includes(name));
});

test('the shadow map stands still on the ground as the picture moves over it', () => {
  const dir = new THREE.Vector3(.5, .6, -.4).normalize(), texel = .7, right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right);
  const whole = v => Math.abs(v / texel - Math.round(v / texel)) < 1e-6;
  for (let i = 0; i < 40; i++) {
    const spot = {x: 1200 + i * .11, z: -900 + i * .07}, foot = view.shadowFoot(spot, 12, dir, texel, new THREE.Vector3());
    assert.ok(whole(foot.dot(right)) && whole(foot.dot(up)));
    assert.ok(foot.distanceTo(new THREE.Vector3(spot.x, 12, spot.z)) < texel);
  }
});

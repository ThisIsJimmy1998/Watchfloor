// What makes one photograph of every optical picture: a shared sky to mirror, a shared print, and a scale of detail
// that a slow machine gives up in order.
import test from 'node:test';
import assert from 'node:assert/strict';
import {skyGLSL, skyMapGLSL, skyUniforms} from '../src/sky-model.js';
import {environment, setEnvironment, applySurface, surfaceUniforms, setDetail} from '../src/surface-material.js';
import {contactUniforms, focusContacts, printGLSL, printOf} from '../src/sensor-film.js';
import {previewPace} from '../src/preview-pace.js';
import {_test} from '../src/sensor-horizon.js';
import * as THREE from 'three';

const shader = () => ({uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <lights_pars_begin>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'});

test('a built surface mirrors the sky of the picture, and keeps a fallback where none is drawn', () => {
  const {glsl, uniforms} = environment();
  assert.equal(uniforms.wfSkyMap, skyUniforms.wfSkyMap, 'the shared uniform itself, not a copy of its value');
  assert.match(glsl, /wfSkyDrawn\(\)/); assert.match(glsl, /hemisphereLights/);
  const s = shader(); applySurface(s, {value: 0});
  for (const key of ['wfSkyMap', 'wfSunWay', 'wfSkyLight', 'wfGroundLight', 'wfkDetail']) assert.ok(s.uniforms[key], key);
  // the air's own table is for the last pass: a wall needs none of it
  assert.ok(!skyMapGLSL.includes('wfAirTable')); assert.ok(!s.fragmentShader.includes('wfAirTable'));
  assert.ok(skyGLSL.endsWith(skyMapGLSL));
  setEnvironment({glsl: 'vec3 wfkSky(vec3 w, float b) { return vec3(1.); }'});
  assert.ok(!environment().glsl.includes('wfSkyDrawn'));
  setEnvironment(null);
  assert.match(environment().glsl, /wfSkyDrawn/);
});

test('one print for plan, slant and horizon: rising all the way, darker below, brighter above, nothing burnt out', () => {
  assert.equal(printOf(0), 0); assert.ok(Math.abs(printOf(1) - 1) < 1e-9);
  for (let i = 1; i <= 100; i++) assert.ok(printOf(i / 100) >= printOf((i - 1) / 100));
  assert.ok(printOf(.2) < .2); assert.ok(printOf(.65) > .65); assert.ok(printOf(.93) < .97, 'a cloud top keeps its shape');
  assert.ok(_test.glassShader({}).includes(printGLSL));
});

test('a machine that falls behind gives up the finest shading first, and a still picture has all of it', () => {
  const pace = previewPace(null), size = {width: 1280, height: 720};
  assert.equal(pace.scale(size, true), 1); assert.equal(pace.detail(true), 1);
  const slow = () => { pace.submitted(0, true); pace.ready(120); };
  slow(); slow(); assert.ok(pace.scale(size, true) < 1); assert.equal(pace.detail(true), .5);
  slow(); slow(); assert.equal(pace.detail(true), 0);
  assert.equal(pace.detail(false), 1);
  assert.equal(previewPace(null, true).detail(false), .5);
  setDetail(.5); assert.equal(surfaceUniforms.wfkDetail.value, .5); setDetail(1);
  const u = contactUniforms(new THREE.WebGLRenderTarget(4, 4)), camera = new THREE.PerspectiveCamera();
  for (const [detail, pairs] of [[1, 4], [.5, 2], [0, 0]]) { focusContacts(u, camera, 720, detail); assert.equal(u.wfPairs.value, pairs); }
});

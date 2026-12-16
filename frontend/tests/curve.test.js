// One curvature for everything a free look draws: the fall is in three.js's own projection of a vertex.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {CURVE, setCurve, CURVE_GLSL} from '../src/earth-curve.js';

test('every built-in material shares the one curve, shadow maps are drawn flat, and it is off unless set', () => {
  assert.deepEqual([...CURVE], [0, 0, 0]);
  assert.ok(THREE.ShaderChunk.common.includes('uniform vec3 wfCurve;'));
  assert.ok(THREE.ShaderChunk.project_vertex.includes('wfCurve.z != 0.') && THREE.ShaderChunk.project_vertex.includes('mvPosition = modelViewMatrix * mvPosition;'));
  for (const name of ['standard', 'basic', 'lambert', 'phong', 'points', 'physical']) assert.equal(THREE.ShaderLib[name].uniforms.wfCurve.value, CURVE, name);
  assert.equal(THREE.ShaderLib.depth.uniforms.wfCurve, undefined);
  // a material's own copy of its uniforms still points at the one value
  assert.equal(THREE.UniformsUtils.clone(THREE.ShaderLib.standard.uniforms).wfCurve.value, CURVE);
  setCurve(1200, -300, 1 / (2 * 6371008.8));
  assert.ok(Math.abs(CURVE[2] * 45000 ** 2 - 158.9) < .5, 'a point 45 km from the point looked at falls 159 m');
  setCurve();
  assert.deepEqual([...CURVE], [0, 0, 0]);
  assert.ok(CURVE_GLSL.includes('wfCurved'));
});

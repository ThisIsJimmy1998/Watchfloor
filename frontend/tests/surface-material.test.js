import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {kit, kitMesh, paintMaterial, tone, SURFACE, setMode} from '../src/target-core.js';
import {KitMaterial, applySurface, setEnvironment, environmentVersion, spanOf, surfaceTile} from '../src/surface-material.js';
import {aircraftKit, aircraftMaterial} from '../src/aircraft-finish.js';
import {compactKit} from '../src/coastal-batches.js';
import {hullFinish} from '../src/hull-finish.js';

const compile = material => {
  const {vertexShader, fragmentShader} = THREE.ShaderLib.standard, shader = {uniforms: {}, vertexShader, fragmentShader};
  material.onBeforeCompile(shader);
  return shader;
};

test('each corner of a kit part knows its place on the face and the size of the face', () => {
  const g = kit().box(40, -12, 24, 10, 6, tone(0xb9b5a8, .7, .55)).geometry(), {skin, normal, position} = g.attributes;
  assert.equal(skin.count, position.count);
  assert.ok(skin.normalized && skin.array instanceof Uint8Array && skin.itemSize === 4);
  const near = (a, b) => assert.ok(Math.abs(Math.log2(a / b)) < .26, a + ' is not about ' + b);
  for (let i = 0; i < skin.count; i++) {
    const [u, v, c, d] = skin.array.subarray(4 * i, 4 * i + 4), size = [spanOf(c >> 3), spanOf(d >> 3)];
    assert.equal((c & 7) + 8 * (d & 1), 0, 'an undeclared part leaves its class to the shader');
    if (Math.abs(normal.getY(i)) > .9) { near(size[0], 24); near(size[1], 10); }
    else {
      near(size[0], Math.abs(normal.getX(i)) > .9 ? 10 : 24); near(size[1], 6);
      assert.equal(v, position.getY(i) > 3 ? 255 : 0, 'v runs from the foot of the wall to its head');
    }
    assert.ok([0, 255].includes(u));
  }
});

test('a sheet stood on edge has its v axis pointing up, whichever side it faces', () => {
  const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).toNonIndexed();
  for (const side of [-1, 1]) {
    const m = new THREE.Matrix4().makeRotationX(side * Math.PI / 2).setPosition(0, 5, 0);
    const g = kit().part(quad, tone(0x2d3f4b, .5, .42, SURFACE.glass), m).geometry();
    for (let i = 0; i < 6; i++) {
      assert.equal(g.attributes.skin.getY(i) > .5, g.attributes.position.getY(i) > 5);
      const [, , c, d] = g.attributes.skin.array.subarray(4 * i);
      assert.equal((c & 7) + 8 * (d & 1), SURFACE.glass);
    }
  }
});

test('packing a kit keeps the skin of every corner', () => {
  const g = kit().box(0, 0, 8, 6, 4, tone(0x9a9b97)).geometry(), packed = compactKit(g);
  for (let i = 0; i < packed.index.count; i++) for (let k = 0; k < 4; k++)
    assert.equal(packed.attributes.skin.getComponent(packed.index.getX(i), k), g.attributes.skin.getComponent(i, k));
});

test('the finish is optical only and leaves the sensor tones where they were', () => {
  const {vertexShader, fragmentShader} = compile(paintMaterial());
  const at = s => assert.ok(fragmentShader.includes(s), s);
  for (const s of ['if (wfSensor > .5) diffuseColor.rgb = vec3(', 'if (wfSensor < .5 && wfkKind.x', 'wfSensor < .5 && dot(wfkRise', 'wfSensor < .5 && wfkGloss']) at(s);
  // the roughness factor starts at one and only the optical branch moves it
  assert.match(fragmentShader, /float wfkRough = 1\./);
  assert.match(vertexShader, /vTone = tone/);
  setMode('IR'); setMode('EO');
});

test('copies of a kit material keep its defines and read no skin where a mesh has none', () => {
  const bare = paintMaterial({side: THREE.DoubleSide}), copy = bare.clone();
  assert.ok(copy instanceof KitMaterial && copy.defines.WF_BARE === 1 && copy.defines.STANDARD === '');
  assert.deepEqual(copy.defaultAttributeValues.skin, [0, 0, 0, 0]);
  assert.notEqual(copy.defaultAttributeValues, bare.defaultAttributeValues);
  assert.equal(paintMaterial().clone().defines.WF_BARE, undefined);
});

test('aircraft and hulls bring their own finish and carry no skin', () => {
  assert.equal(aircraftMaterial().defines.WF_BARE, 1);
  assert.equal(hullFinish().defines.WF_BARE, 1);
  const k = aircraftKit(); k.box(0, 0, 2, 2, 2, tone(0x808080));
  assert.equal(k.geometry().attributes.skin, undefined);
});

test('a published sky replaces the gradient and changes the program key', () => {
  const m = paintMaterial(), key = m.customProgramCacheKey(), before = environmentVersion(), glow = {value: 1};
  setEnvironment({glsl: 'uniform float wfGlow; vec3 wfkSky(vec3 way, float blur) { return vec3(wfGlow); }', uniforms: {wfGlow: glow}});
  try {
    assert.equal(environmentVersion(), before + 1); assert.notEqual(m.customProgramCacheKey(), key);
    const shader = compile(m);
    assert.equal(shader.uniforms.wfGlow, glow);
    assert.equal(shader.fragmentShader.split('vec3 wfkSky(').length, 2);
  } finally { setEnvironment(null); }
  assert.match(compile(m).fragmentShader, /hemisphereLights\[0\]/);
});

test('the noise tile is even: no channel drifts dark or light, and it is made once', () => {
  const t = surfaceTile(), {data, width} = t.image, mean = [0, 0, 0, 0];
  assert.equal(surfaceTile(), t); assert.equal(width, 512);
  for (let i = 0; i < data.length; i++) mean[i & 3] += data[i] / (data.length / 4) / 255;
  assert.ok(Math.abs(mean[0] - .5) < .06 && Math.abs(mean[1] - .5) < .04, mean.join());
  assert.ok(mean[2] < .2 && mean[3] < .35, 'cracks and blots are sparse: ' + mean.join());
  const g = kitMesh(kit().box(0, 0, 1, 1, 1, tone(1)).geometry());
  assert.ok(g.material.vertexColors); assert.equal(typeof applySurface, 'function');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {createGeoTerrain} from '../src/geo-terrain.js';
import {stitchEdges, PROFILE} from '../src/geo-seams.js';
import {TILE} from '../src/geo-worker.js';
import {frameFor} from '../src/world-frame.js';
import {world} from './helpers.js';

const H = TILE.H;
function sample(slot, west, south, size, z) {
  return {slot, west, south, size, z, known: true, state: 'ready', high: 100, low: 0, rough: 5000, sea: 0,
    depth: 3, heights: new Float32Array(H ** 2).fill(slot * 5)};
}
function fixture() {
  const frame = frameFor(world, {lat: 15, lon: 120.5});
  const camera = new PerspectiveCamera(75, 1, 1, 1e6);
  camera.position.set(0, 500000, 0);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  const root = sample(0, 120.48, 14.98, .04, 2);
  const children = Array.from({length: 4}, (_, i) => sample(i + 1, root.west + (i % 2) * .02, root.south + (i < 2 ? .02 : 0), .02, 3));
  const store = {state: 'open', textures: {}, version: 0, clock: 0, open() {}, tick() { this.clock++; }, dispose() {},
    node: () => root, childrenOf: () => children, want() {}, under: () => null};
  const terrain = createGeoTerrain(store);
  function draw(places = []) {
    assert.ok(terrain.update({frame, camera, places, height: 2000, reach: 1}));
    const instances = terrain.group.children.flatMap(({geometry}) => {
      const d = geometry.getAttribute('gD');
      return Array.from({length: geometry.instanceCount}, (_, i) => [d.getX(i), d.getW(i) % 8]);
    });
    return instances.sort(([a], [b]) => a - b);
  }
  return {terrain, children, store, draw, root};
}

test('a late quadrant keeps all visible siblings, draws only its quarter of the parent, and releases it on arrival', () => {
  const {terrain, children, store, draw, root} = fixture();
  try {
    for (const [i, missing] of children.entries()) {
      missing.state = 'asked';
      assert.deepEqual(draw(), [[0, i + 1], ...children.filter(n => n !== missing).map(n => [n.slot, 0])]);
      assert.equal(root.used, store.clock);
      missing.state = 'ready';
      assert.deepEqual(draw(), [[1, 0], [2, 0], [3, 0], [4, 0]]);
      assert.ok(children.every(n => n.used === store.clock));
      assert.ok(root.used < store.clock);
    }
  } finally { terrain.dispose(); }
});

test('mixed-resolution mountain edges meet along a shared line, including a parent quadrant and a flat cut', () => {
  const broad = sample(1, 120, 14, 2, 2), fine = sample(2, 122, 15, 1, 3);
  for (let i = 0; i < H; i++) broad.heights[(i + 1) * H - 1] = i ** 2;
  const out = new Float32Array(2 * PROFILE);
  for (const [part, flat, stride] of [[0, 0, 1], [2, 0, 1], [0, 1, 4], [2, 1, 2]]) {
    stitchEdges([fine, broad], [0, part], [0, flat], out);
    for (let i = 0; i < H; i++) {
      const u = i / 2, a = Math.floor(u / stride) * stride, b = a + stride;
      assert.equal(out[2 * H + i], a ** 2 + (b ** 2 - a ** 2) * ((u - a) / stride));
    }
    assert.equal(out[0], 0);
    assert.equal(out[H], 256);
  }
});

test('runway exclusion follows its endpoints in both camera passes and clears when the airfield leaves', () => {
  const {terrain, draw} = fixture();
  const ends = [12, -1200, 1212, 2100];
  try {
    draw([{box: [-1500, -2500, 1500, 2500], level: 3, apron: 1500, runways: [{ends, width: 48}]}]);
    assert.deepEqual(terrain.uniforms.gRunway.value[0].toArray(), ends);
    assert.deepEqual(terrain.uniforms.gHalfWidth.value.toArray(), [24, 0, 0, 0]);
    terrain.setPass(true);
    assert.equal(terrain.group.children[0].material.uniforms.gHalfWidth, terrain.uniforms.gHalfWidth);
    draw();
    assert.deepEqual(terrain.uniforms.gHalfWidth.value.toArray(), [0, 0, 0, 0]);
  } finally { terrain.dispose(); }
});

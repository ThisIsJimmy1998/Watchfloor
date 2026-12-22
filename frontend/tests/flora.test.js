import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {PLANTS, scatter, rows, plant, coverMix} from '../src/flora.js';
import {canopyPixels} from '../src/canopy-shade.js';

const ring = [[0, 0], [400, 40], [360, 380], [120, 300]];
test('scatter fills a ring at the asked density, repeats for its seed and honours the ground', () => {
  const heightAt = (x, z) => 5 + .1 * x, a = scatter('mango', ring, 60, 'a', {heightAt}), area = 95800;
  assert.deepEqual(a, scatter('mango', ring, 60, 'a', {heightAt}));
  assert.notDeepEqual(a, scatter('mango', ring, 60, 'b', {heightAt}));
  assert.ok(Math.abs(a.length / (area / 1e4 * 60) - 1) < .15, String(a.length));
  for (const [x, y, z, s] of a) {
    assert.ok(Math.abs(y - heightAt(x, z)) < 1e-9 && s >= 3.2 && s <= 5.6);
    assert.ok(z > .1 * x - 1e-6);
  }
  assert.ok(scatter('mango', ring, 60, 'a', {keep: x => x < 200}).every(([x]) => x < 200));
  const capped = scatter('forest', {x0: 0, z0: 0, x1: 9000, z1: 9000}, 220, 1, {most: 900});
  assert.ok(capped.length <= 900 && capped.length > 700);
  // The cap thins the whole area. It must not drop the far side.
  for (const i of [0, 2]) assert.ok(capped.filter(p => p[i] > 4500).length > 300);
  assert.deepEqual(scatter('forest', ring, 0, 1), []);
});
test('a plantation stands in rows with gaps, and every cover class plants known kinds', () => {
  const trees = rows('coconut', ring, 9, 30, 'x');
  assert.ok(trees.length > 900);
  let nearest = Infinity;
  for (let i = 1; i < 200; i++) nearest = Math.min(nearest, Math.hypot(trees[i][0] - trees[0][0], trees[i][2] - trees[0][2]));
  assert.ok(nearest > 7.5 && nearest < 10.5);
  for (const code of [10, 20, 30, 40, 50, 60, 80, 95]) for (const [kind, density] of coverMix(code)) assert.ok(PLANTS[kind] && density > 0);
});
test('plant() stands up every kind with two levels and releases both', () => {
  for (const kind of Object.keys(PLANTS)) {
    const g = new THREE.Group();
    const lod = plant(g, kind, scatter(kind, {x0: 0, z0: 0, x1: 100, z1: 100}, 30, 1)), meshes = [];
    lod.traverse(o => o.isInstancedMesh && meshes.push(o));
    assert.equal(meshes.length, 2);
    const [a, b] = meshes.map(m => m.geometry.index.count / 3);
    assert.ok(b <= a && a <= 1250, kind + ' ' + a + ' ' + b);
    for (const m of meshes) { m.dispose(); m.geometry.dispose(); }
  }
});
test('the painted canopy tile wraps, and its mean light matches the shader comment', () => {
  const px = canopyPixels(), n = 512;
  let light = 0, seam = 0, inside = 0;
  for (let i = 0; i < px.length; i += 4) light += px[i] / 255;
  assert.ok(Math.abs(light / (n * n) - .61) < .03, String(light / (n * n)));
  for (let y = 0; y < n; y++) {
    seam += Math.abs(px[4 * (y * n)] - px[4 * (y * n + n - 1)]);
    inside += Math.abs(px[4 * (y * n + 200)] - px[4 * (y * n + 201)]);
  }
  assert.ok(seam < inside * 1.6);
});

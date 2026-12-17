import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {elevations, reliefSurface, shoreInset} from '../src/regional-relief.js';
import {coastField} from '../src/world-ground.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {buildDistrict, DISTRICT} from '../src/city-build.js';

const world = {meta: {}, pirs: [], bases: []};
const location = {lat: 14.835, lon: 120.28};
const frame = frameFor(world, location);
const at = toLocal(frame, location);
const cx = Math.round(at.x / 12000) * 12000, cz = Math.round(at.z / 12000) * 12000;
const chart = coastField(frame, cx, cz);
chart.relief = elevations(frame, chart);

test('the terrain mesh has the same heights as the ground queries, including between vertices', () => {
  const {geometry, fit} = reliefSurface(chart.n, chart.cell);
  fit(chart, {x: cx, z: cz, size: 14000});
  assert.ok(chart.relief.top > 400);
  assert.ok(geometry.drawRange.count > 0 && geometry.drawRange.count < geometry.index.count);
  const v = geometry.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const {start, count} = geometry.drawRange;
  let samples = 0;
  // Every submitted triangle must be inside the padded footprint. Check
  // both halves of every cell now that distant columns are excluded.
  assert.ok(count < 6 * 46 * 46);
  for (let i = start; i < start + count; i += 3) {
    a.fromBufferAttribute(v, geometry.index.getX(i));
    b.fromBufferAttribute(v, geometry.index.getX(i + 1));
    c.fromBufferAttribute(v, geometry.index.getX(i + 2));
    const p = a.multiplyScalar(.17).addScaledVector(b, .52).addScaledVector(c, .31);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z)) < 7000 + 3*chart.cell);
    const height = chart.relief.heightAt(p.x + cx, p.z + cz);
    assert.ok(Math.abs(height - p.y) < .002);
    if (height > 25) samples++;
  }
  assert.ok(samples > 40);
  const initial = geometry.index.array.slice(0,count);
  fit(chart,{x:cx+22000,z:cz+7200,size:1800});
  assert.ok(geometry.drawRange.count < count);
  fit(chart,{x:cx,z:cz,size:14000});
  assert.deepEqual(geometry.index.array.slice(0,count),initial);
  geometry.dispose();
});

test('moving the coast chart leaves the height at shared locations unchanged', () => {
  const moved = coastField(frame, cx + 12000, cz + 12000);
  const next = elevations(frame, moved);
  let sampleCount = 0;
  for (let x = cx - 12000; x < cx + 12000; x += 316) for (let z = cz - 12000; z < cz + 12000; z += 464) {
    const h = chart.relief.heightAt(x, z);
    if (h > 20) sampleCount++;
    assert.ok(Math.abs(next.heightAt(x, z) - h) < .01, [x, z, h, next.heightAt(x, z)].join(' '));
  }
  assert.ok(sampleCount > 50);
});

test('harbour buildings meet the land, including where a coastal hill used to lift a whole block', () => {
  const di = Math.round(at.x / DISTRICT), dj = Math.round(at.z / DISTRICT);
  let walls = 0, gaps = 0;
  for (let i = di - 1; i <= di + 1; i++) for (let j = dj - 1; j <= dj + 1; j++) {
    const g = buildDistrict(frame, i, j, [], [], 'low', chart).low;
    if (!g) continue;
    const {position: p, face} = g.attributes;
    for (let k = 0; k < p.count; k += 3) {
      if (face.getY(k) !== -4) continue;
      const x = p.getX(k), z = p.getZ(k);
      if (shoreInset(frame, chart, x, z) < -1150) continue;
      walls++;
      if (p.getY(k) - (3.02 + chart.relief.heightAt(x, z)) > .1) gaps++;
    }
    g.dispose();
  }
  assert.ok(walls > 12);
  assert.equal(gaps, 0);
});

test('the inland airfield keeps its fields while the plain rises into the foothills', () => {
  const around = {lat: 14.98, lon: 120.48}, f = frameFor(world, around);
  const {x, z} = toLocal(f, around);
  const coast = coastField(f, 0, 0);
  const ordinary = elevations(f, coast);
  const graded = elevations(f, coast, [[x, z, 5100]]);
  assert.ok(ordinary.heightAt(x, z) > 1);
  for (let i = 0; i < 24; i++) {
    const u = Math.sin(i), v = Math.cos(i);
    assert.equal(graded.heightAt(x + 4200 * u, z + 4200 * v), 0);
    const far = h => h.heightAt(x + 10000 * u, z + 10000 * v);
    assert.equal(far(ordinary), far(graded));
  }
});

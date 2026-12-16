import test from 'node:test';
import assert from 'node:assert/strict';
import {latticeRand, latticeNoise, cityGrid, coreAt, leafyAt, buildDistrict, DISTRICT, LATTICE_GLSL} from '../src/city-build.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {CORES} from '../src/region.js';

const world = {meta: {}, pirs: [], bases: []};

test('the lattice the buildings stand on is whole-number arithmetic, the same in a shader as here', () => {
  for (const [i, j] of [[0, 0], [5, -3], [-240, 117], [300, 300]]) { const v = latticeRand(i, j); assert.ok(v >= 0 && v < 1); assert.ok(Math.abs(Math.round(v * 97) - v * 97) < 1e-9); }
  assert.match(LATTICE_GLSL, /ij\.x \* ij\.x \* 3\. \+ ij\.y \* ij\.y \* 5\. \+ ij\.x \* ij\.y \* 7\. \+ ij\.x \* 11\. \+ ij\.y \* 13\., 97\./);
  assert.ok(latticeNoise(3.5, -2.25) >= 0 && latticeNoise(3.5, -2.25) <= 1);
});

test('a district of Makati stands as towers and fabric on land; a district of open sea as nothing; twice the same', () => {
  const frame = frameFor(world, {lat: 14.555, lon: 121.022});
  const cores = CORES.map(c => { const p = toLocal(frame, {lat: c[0], lon: c[1]}); return [p.x, p.z, c[2] * 500]; });
  const at = toLocal(frame, {lat: 14.555, lon: 121.022}), di = Math.round(at.x / DISTRICT), dj = Math.round(at.z / DISTRICT);
  assert.ok(coreAt(cores, at.x, at.z) > .9);
  assert.equal(cityGrid(di, dj, cores).size, 80);
  const a = buildDistrict(frame, di, dj, cores), b = buildDistrict(frame, di, dj, cores);
  assert.ok(a.tall && a.low, 'towers and fabric');
  assert.ok(a.tall.attributes.position.count >= 30 * 100, 'at least a hundred towers in the core district');
  assert.deepEqual(Array.from(a.tall.attributes.position.array.slice(0, 300)), Array.from(b.tall.attributes.position.array.slice(0, 300)));
  let top = 0; const p = a.tall.attributes.position; for (let i = 0; i < p.count; i++) top = Math.max(top, p.getY(i));
  assert.ok(top > 120 && top < 420, `the tallest ${top.toFixed(0)} m`);
  for (const name of ['position', 'normal', 'color', 'tone', 'face']) assert.ok(a.low.attributes[name]);
  const sea = toLocal(frame, {lat: 14.5, lon: 120.6}), none = buildDistrict(frame, Math.round(sea.x / DISTRICT), Math.round(sea.z / DISTRICT), cores);
  assert.equal(none.low, null); assert.equal(none.tall, null);
  // a standing place's rectangle is left to the place
  const claimed = buildDistrict(frame, di, dj, cores, [[at.x - 5000, at.z - 5000, at.x + 5000, at.z + 5000]]);
  assert.equal(claimed.low, null); assert.equal(claimed.tall, null);
  assert.ok(leafyAt(at.x, at.z, 1, 1) < .3, 'a core is built, not park');
});

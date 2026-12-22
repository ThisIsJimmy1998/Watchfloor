// Tufts belong on the infield. A blade through a slab reads at once as wrong.
import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELDS, padOf, toField} from '../src/blue-bases.js';
import {grassPlaces, tuft} from '../src/airfield-grass.js';

for (const F of Object.values(FIELDS)) test(F.id + ' rough grass stays off the pavement and keeps to its budget', () => {
  const places = grassPlaces(F), again = grassPlaces(F);
  assert.deepEqual(places, again);
  assert.ok(places.length > 2500 && places.length < 14000, String(places.length));
  assert.ok(places.length * tuft().index.count / 3 < 56000);
  for (const [x, z, h] of places) {
    const [u, v] = toField(F, [x, z]);
    assert.ok(h > .1 && h < .5);
    assert.ok(Math.abs(v - F.taxiway) > 13);
    for (const r of F.runways) assert.ok(u < r.a - 70 || u > r.b + 70 || Math.abs(v - r.v) > r.width / 2 + 9);
    for (const l of F.links) assert.ok(Math.abs(u - l) > 13);
    for (const dir of [1, -1]) {
      const [a, b, c, d] = padOf(F, dir).box;
      assert.ok(u < a || u > c || v < b || v > d);
    }
  }
});

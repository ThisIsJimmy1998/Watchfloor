import test from 'node:test';
import assert from 'node:assert/strict';
import {plantValley} from '../src/sanya-fields.js';

// Lower valley with both farms and ponds. A strip clear through the
// middle represents roads or waterfront where fields must never show.
function fields() {
  const origin = [14937, -7147], result = [], roofs = [];
  const allowed = (x, z) => Math.abs(x - 15000) > 171 && Math.abs(z + 7100) > 102;
  for (const band of [8000, 15000]) plantValley({
    bounds: [8000, -9200, 17300, -5400], origin, band, allowed,
    emit: m => result.push(m.geometry),
    farmhouse: {plate() {}, box() {}, roof(x, z) {roofs.push([x + origin[0], z + origin[1]]);}},
  });
  return {origin, result, roofs, allowed};
}

test('fields follow the valley, leave the promenade clear and keep the full image area of each plot', () => {
  const {origin, result, roofs, allowed} = fields();
  let ponds = 0, crops = 0;
  for (const g of result) {
    const p = g.attributes.position, uv = g.attributes.lot;
    assert.equal(p.count % 4, 0);
    assert.equal(g.index.count, p.count * 1.5);
    for (const a of Object.values(g.attributes)) {
      assert.equal(a.count, p.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    for (let j = 0; j < p.count; j++) {
      assert.ok(allowed(p.getX(j) + origin[0], p.getZ(j) + origin[1]));
      assert.equal(uv.getX(j), j % 4 === 1 || j % 4 === 2 ? 1 : 0);
      assert.equal(uv.getY(j), j % 4 > 1 ? 1 : 0);
      if (j % 4 === 0) {
        if (g.attributes.tone.getX(j) < .09) ponds++;
        else crops++;
      }
    }
    for (let j = 0; j < g.index.count; j += 3) {
      const a = g.index.getX(j), b = g.index.getX(j + 1), c = g.index.getX(j + 2);
      const dx = i => p.getX(i) - p.getX(a), dz = i => p.getZ(i) - p.getZ(a);
      assert.ok(dz(b) * dx(c) - dx(b) * dz(c) > 0, 'upward, intact face');
    }
  }
  assert.ok(crops > 500 && ponds > 100 && roofs.length > 25);
  for (const point of roofs) assert.ok(allowed(...point));
});

test('shore farms and pump houses do not change on replay', () => {
  const first = fields(), replay = fields();
  assert.deepEqual(replay.roofs, first.roofs);
  assert.equal(first.result.length, replay.result.length);
  for (let k = 0; k < first.result.length; k++)
    for (const [key, attr] of Object.entries(first.result[k].attributes))
      assert.deepEqual(attr.array, replay.result[k].attributes[key].array);
});

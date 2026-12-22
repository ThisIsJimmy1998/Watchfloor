import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {chartOf} from '../src/target-water.js';
import {draft} from '../src/target-works.js';
import {coastalGroves} from '../src/coastal-groves.js';
import {portFronts} from '../src/harbour-fronts.js';
import {delivery, quayRamp, yardRoads} from '../src/harbour-detail.js';
import {loadingDeck, workshopQuay} from '../src/yulin-works.js';

function solid(build) {
  const d = draft();
  build(d);
  const group = d.build(new THREE.Group());
  const [mesh] = group.children;
  assert.ok(group.children.length <= 6);
  for (const part of group.children) {
    const {position, normal} = part.geometry.attributes;
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(normal.array.every(Number.isFinite));
  }
  return mesh.geometry.attributes.position;
}

function heights(p, inside) {
  let max = -Infinity;
  for (let i = 0; i < p.count; i++)
    if (inside(p.getX(i), p.getZ(i))) max = Math.max(max, p.getY(i));
  return max;
}

test('freight stacks and trucks stand along both edges, with only paint inside the open apron', () => {
  const p = solid(loadingDeck);
  assert.ok(heights(p, (x, z) => x > 416 && x < 610 && z < -400) > 7);
  assert.ok(heights(p, (x, z) => x > -640 && x < -600 && z < -380) > 7);
  const h = heights(p, (x, z) => x > -570 && x < 390 && z > -492 && z < -252);
  assert.ok(h >= .06 && h < .25, String(h));
});

test('no part of the new scenery spills over a dock edge or blocks the fitting hall approach', () => {
  const p = solid(workshopQuay);
  for (const centre of [-330, -130])
    assert.equal(heights(p, (x, z) => Math.abs(x - centre) < 20 && z > -345), -Infinity);
  assert.ok(heights(p, (x, z) => Math.abs(x - 330) < 18 && z > -259) < .25);
  assert.ok(heights(p, (x, z) => x > 475 && z > -322) > 8);
});

test('road wear and junctions are repeatable, and each quay ramp rises towards the water', () => {
  const grid = d => yardRoads(d, [[-64, 0, 47, 0, 8], [0, -41, 0, 36, 7], [-50, 44, -50, 0, 6]]);
  const a = solid(grid), b = solid(grid);
  assert.deepEqual(a.array, b.array);
  const p = solid(d => quayRamp(d, 10, 20, 9, .8, 11));
  const lower = heights(p, (x, z) => Math.abs(x - 10) < 1 && z < 10);
  const upper = heights(p, (x, z) => Math.abs(x - 10) < 1 && z > 19);
  assert.ok(Math.abs(upper - lower - .8) < .001);
});

test('partial coral cover changes the colour mask without changing the depth of a bank', () => {
  const bank = reef => chartOf({shoals: [{x: 0, z: 0, rx: 130, rz: 95, depth: 5, reef}]},
    300, {from: 180, speed: 5}, {from: 90, length: 120, height: 1.2});
  const mixed = bank(.42), coral = bank(true);
  assert.ok(Math.abs(mixed.at(0, 0).reef - .42) < .001);
  assert.ok(coral.at(0, 0).reef > .99);
  for (let x = -160; x < 160; x += 10) {
    const a = mixed.at(x, 0), b = coral.at(x, 0);
    assert.equal(a.depth, b.depth);
    assert.equal(a.shore, b.shore);
    assert.ok(Math.abs(a.reef - b.reef * .42) < .001);
  }
});

test('a sheltered shore keeps the same rooted trees across scene origins and leaves the working quay clear', () => {
  const line = [[810, 0], [60, 0], [-620, 0]];
  const grove = offset => {
    const site = draft(), group = new THREE.Group();
    site.claim(500, offset - 43, 185, 84);
    const mesh = coastalGroves(group, site, line, 827, x => Math.abs(x) > 147, {offset});
    assert.equal(group.children.length, 1);
    assert.equal(mesh.position.z, offset);
    assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
    const p = mesh.geometry.attributes.position;
    assert.ok(p.array.every(Number.isFinite));
    assert.equal(heights(p, x => Math.abs(x) < 130), -Infinity);
    assert.ok(heights(p, (x, z) => Math.abs(x - 500) < 90 && z < -10) < 6);
    assert.ok(heights(p, (x, z) => z > 0) < 5, 'only low rocks in the swash');
    // The plants hang under the rock mesh and keep to the same belt.
    const roots = [], m = new THREE.Matrix4();
    let tall = 0;
    mesh.traverse(o => {
      if (!o.isInstancedMesh) return;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m);
        const [x, y, z] = m.elements.slice(12, 15);
        assert.ok(Math.abs(x) > 130 && z < 0 && y > 2 && y < 3, 'planted on the bank');
        assert.ok(!(Math.abs(x - 500) < 60 && z < -10));
        if (o.name === 'strand palms') tall = Math.max(tall, m.getMaxScaleOnAxis());
        roots.push(x, y, z);
      }
      o.dispose();
      o.geometry.dispose();
    });
    assert.ok(tall > 10 && roots.length > 90);
    mesh.geometry.dispose();
    return [...p.array, ...roots];
  };
  assert.deepEqual(grove(0), grove(-1000));
});

test('delivery vehicle trim fits its berth and the tyres share six contact patches', () => {
  const roofHeights = new Set();
  for (const seed of [0, 2]) for (const insulated of [false, true]) {
    const p = solid(d => {
      portFronts(d);
      delivery(d, 0, 0, 0, seed, insulated);
    });
    const bounds = new THREE.Box3().setFromBufferAttribute(p);
    assert.ok(bounds.min.x > -5.15 && bounds.max.x < 4.72);
    assert.ok(bounds.min.z > -1.43 && bounds.max.z < 1.43);
    assert.equal(bounds.min.y, 0);
    assert.ok(p.count < 900 * 3, 'cost of a delivery vehicle in the wide view');
    const contacts = new Set();
    for (let i = 0; i < p.count; i++)
      if (p.getY(i) < .001) contacts.add(p.getX(i).toFixed(2) + '/' + Math.sign(p.getZ(i)));
    assert.equal(contacts.size, 6);
    if (insulated) roofHeights.add(bounds.max.y);
    else assert.ok(bounds.max.y < 3.5);
  }
  assert.equal(roofHeights.size, 2, 'some vans carry a condenser');
});

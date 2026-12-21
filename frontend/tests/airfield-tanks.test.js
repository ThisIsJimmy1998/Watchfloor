import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {waterTower} from '../src/airfield-detail.js';

for (const h of [20, 22, 24, 26]) test(`the ${h} m tower has one closed tank and a raised vent`, t => {
  const tower = waterTower(new THREE.Group(), draft(), 0, 0, 0, h);
  t.after(() => tower.geometry.dispose());
  const p = tower.geometry.attributes.position;
  assert.ok(p.count / 3 <= 2040, 'stay within the original triangle budget');
  assert.ok(tower.castShadow && tower.receiveShadow);
  const edges = new Set(), heights = new Set();
  // The floor disc and revolved shell use different angular origins.
  // Weld to a tenth of a millimetre before comparing directed edges.
  const key = i => [p.getX(i),p.getY(i),p.getZ(i)].map(x => Math.round(x * 1e4)).join(',');
  for (let i = 0; i < p.count; i += 3) {
    if (Math.min(p.getY(i),p.getY(i+1),p.getY(i+2)) < h) continue;
    for (let j = 0; j < 3; j++) {
      const from = key(i+j), to = key(i+(j+1)%3);
      assert.notEqual(from, to, 'collapsed edge');
      const edge = from + '/' + to;
      assert.ok(!edges.has(edge), 'duplicate face or folded seam');
      edges.add(edge);
      heights.add(p.getY(i+j));
    }
  }
  assert.equal(Math.max(...heights), h+10);
  assert.ok([...heights].some(y => y > h+9.5 && y < h+10));
  for (const edge of edges) {
    const [a,b] = edge.split('/');
    assert.ok(edges.has(b + '/' + a), 'open seam at ' + edge);
  }
});

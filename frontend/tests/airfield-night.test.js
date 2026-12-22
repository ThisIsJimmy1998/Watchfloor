import test from 'node:test';
import assert from 'node:assert/strict';
import {FIELDS} from '../src/blue-bases.js';
import {buildBaseScene} from '../src/scenes-blue.js';

for (const F of Object.values(FIELDS)) test(F.id + ' blue lights leave the through taxi lane clear at night', () => {
  const scene = buildBaseScene({base:F.id, lat:12, lon:120, extent_m:F.id === 'ANDERSEN' ? 16000 : 7000},
    {epoch:'2026-12-21T00:00:00Z'});
  try {
    scene.animate(16 * 3600);
    const lights = scene.group.getObjectByName('airfield lights');
    assert.equal(lights.material.uniforms.uNight.value, 1);
    const {position, color} = lights.geometry.attributes;
    const blue = new Set(), ends = [], left = F.links[0]-12.5, right = F.links.at(-1)+12.5;
    for (let i = 0; i < position.count; i++) {
      if (Math.abs(position.getY(i)) > 1 || color.getZ(i) <= color.getX(i)) continue;
      const x = position.getX(i), z = position.getZ(i);
      if (x < left || x > right) continue;
      const key = [x,z].join(',');
      assert.ok(!blue.has(key), 'duplicate blue fixture at ' + key);
      blue.add(key);
      if (Math.abs(z - F.taxiway) < 11.5) ends.push(x);
      if (z===F.taxiway-F.side*12.5) assert(F.links.every(u=>Math.abs(x-u)>=28));
      if (z===F.taxiway+F.side*12.5) assert(F.throats.every(u=>Math.abs(x-u)>=26));
      if (z===F.apron.near) assert(F.throats.every(u=>Math.abs(x-u)>=12.5));
    }
    assert.deepEqual(ends.sort((a,b) => a-b), [left, right]);
    const runwayEdge = F.runways[0].v + F.side * (F.runways[0].width / 2 + 4);
    for (const [links, end] of [[F.links, runwayEdge], [F.throats, F.apron.near]]) {
      for (const u of links) for (const side of [-1,1])
        assert.ok(blue.has([u + side * 12.5, end].join(',')), 'missing connector edge at ' + u);
    }
  } finally {
    scene.dispose();
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {toGeo} from '../src/world-frame.js';
import {createGeoBuildings} from '../src/geo-buildings.js';
import {createGeoPlants} from '../src/geo-plants.js';

function fixture() {
  const frame = {id: 'one', lat: 15.01, lon: 120.49};
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 20000);
  camera.position.set(0, 100, 200);
  camera.lookAt(0, 35, 0);
  camera.updateMatrixWorld();
  const pending = [];
  const store = {
    version: 0, relief: {},
    index: {mapped: (west, south) => Math.abs(west - 120.48) < .001 && Math.abs(south - 15) < .001},
    build: (req, done) => pending.push({req, done})
  };
  const terrain = {store, ready: true, geoOf: (x, z) => toGeo(frame, x, z), heightAt: () => 35,
    coverAt: () => assert.fail('streamed texture used to plant a stand')};
  const about = {frame, camera, eye: camera.position, angle: .0007, claims: [
    {box: [500, 500, 550, 550]}, {box: [400, 600, 450, 650]}, {box: [30000, 100, 30100, 200]}
  ]};
  return {about, terrain, pending};
}

// Two triangular roofs, with the larger one behind the lens.
function street({cx, cz}) {
  return {
    position: new Float32Array([0, 55, 500, 10, 55, 500, 5, 58, 510, 0, 55, 0, 10, 55, 0, 5, 58, 10]),
    items: new Float32Array([cx, cz + 500, 50, 0, 3, 250, cx, cz, 50, 3, 3, 100]),
    normal: new Int8Array(18), color: new Uint8Array(18), tone: new Uint8Array(12), face: new Float32Array(18)
  };
}

test('towns keep complete visible roofs through reordering, texture churn and an obsolete rebuild', t => {
  const {about, terrain, pending} = fixture();
  const towns = createGeoBuildings(terrain);
  t.after(() => towns.dispose());
  towns.update(about);
  const fill = () => { const job = pending.shift(); job.done(street(job.req)); };
  fill();
  towns.update(about);
  const mesh = towns.group.children[0];
  assert.ok(mesh.visible);
  assert.equal(mesh.geometry.attributes.position.getY(3), 40, 'seated on the fixed relief');
  assert.equal(mesh.geometry.drawRange.count, 3);
  assert.deepEqual([...mesh.geometry.index.array.slice(0, 3)], [3, 4, 5]);
  about.claims.reverse();
  about.claims[0].box[0] += 50;
  terrain.store.version++;
  towns.update(about);
  assert.equal(towns.group.children[0], mesh);
  assert.equal(pending.length, 0);
  about.claims.push({box: [-30, -30, 40, 40]});
  towns.update(about);
  assert.equal(pending.length, 1);
  assert.ok(mesh.visible, 'old street remains during replacement');
  about.claims.pop();
  fill();
  towns.update(about);
  assert.equal(towns.group.children[0], mesh);
  assert.equal(pending.length, 0);
  assert.ok(mesh.visible);
  // Jump the search origin beyond this grid while it remains in view.
  terrain.geoOf = () => ({lon: 121, lat: 15});
  towns.update(about);
  assert.ok(mesh.visible);
  about.camera.lookAt(500, 90, 200);
  about.camera.updateMatrixWorld();
  towns.update(about);
  assert.equal(mesh.visible, false);
});

test('trees remain rooted after the atlas changes or claims reorder and regenerate from identical coverage', t => {
  const {about, terrain, pending} = fixture();
  const plants = createGeoPlants(terrain);
  t.after(() => plants.dispose());
  const cover = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < cover.length; i += 4) cover[i] = 255;
  function load() {
    plants.update(about);
    for (const {req, done} of pending.splice(0)) {
      assert.equal(req.plants, true);
      done({cover});
    }
    plants.update(about);
    const found = plants.group.children.find(g => g.visible);
    assert.ok(found);
    return found;
  }
  const first = load();
  const roots = g => g.children[0].children[0].instanceMatrix.array.slice();
  const matrices = roots(first);
  assert.ok(matrices.length > 16);
  terrain.store.version++;
  about.claims.reverse();
  about.claims[0].box[0] += 60;
  plants.update(about);
  assert.ok(first.visible && first.parent === plants.group);
  assert.deepEqual(roots(first), matrices);
  plants.clear();
  for (const job of pending.splice(0)) job.done({cover});
  assert.equal(plants.group.children.length, 0, 'late responses cannot restore a cleared view');
  assert.deepEqual(roots(load()), matrices);
});

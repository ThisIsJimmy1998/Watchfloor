import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {kit, kitMesh, tone, paintMaterial, C} from '../src/target-core.js';

test('a kit merges its parts into one mesh that carries all three tones', () => {
  const k = kit();
  k.box(0, 0, 10, 4, 2, tone(C.olive, .9, .6)).cyl(3, 0, 1, 5, tone(C.dark, .2, .95), 2);
  k.part(new THREE.SphereGeometry(1, 8, 6), tone(C.white, .35, .5), new THREE.Matrix4().makeTranslation(0, 9, 0));
  const mesh = k.mesh(), g = mesh.geometry;
  assert.equal(g.attributes.position.count, g.attributes.color.count);
  assert.equal(g.attributes.position.count, g.attributes.tone.count);
  assert.equal(g.attributes.position.count / 3, k.triangles);
  assert.equal(mesh.material, paintMaterial());
  assert.ok(mesh.castShadow && mesh.receiveShadow);
  // The box keeps box()'s placing: 10 long on x, 4 wide on z, standing on the ground.
  const box = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
  assert.deepEqual([box.min.x, box.max.x, box.min.z, box.max.z, box.min.y], [-5, 5, -2, 2, 0]);
  assert.ok(Math.abs(box.max.y - 10) < 1e-6);
  // The first part's vertices carry its radar and infrared tones.
  assert.deepEqual([g.attributes.tone.getX(0), g.attributes.tone.getY(0)].map(v => +v.toFixed(3)), [.9, .6]);
  const olive = new THREE.Color(C.olive);
  assert.ok(Math.abs(g.attributes.color.getX(0) - olive.r) < 1e-6);
});

test('a turned box turns about the vertical and copies share one geometry', () => {
  const g = kit().box(0, 0, 10, 2, 1, tone(C.grey), 0, Math.PI / 2).geometry();
  const box = new THREE.Box3().setFromBufferAttribute(g.attributes.position);
  assert.ok(Math.abs(box.max.z - 5) < 1e-6 && Math.abs(box.max.x - 1) < 1e-6);
  assert.equal(kitMesh(g).geometry, kitMesh(g).geometry);
  assert.equal(g.userData.shared, true);
});

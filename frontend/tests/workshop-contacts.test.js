import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS, toSite, basePlaces} from '../src/blue-bases.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {draft} from '../src/target-works.js';
import {van, serviceFleet} from '../src/airfield-vehicles.js';
import {look, setMode} from '../src/target-core.js';
import {CURVE} from '../src/earth-curve.js';
import {world} from './helpers.js';

const name = 'workshop vehicle contact';
const matrix = (mesh, i) => {
  const m = new THREE.Matrix4();
  mesh.getMatrixAt(i, m);
  return m;
};
const near = (a, b) => assert.ok(Math.abs(a - b) < .0003, a + ' vs ' + b);

test('24L workshop contact follows both parked chassis and all eight wheels on the same slab', () => {
  const place = basePlaces(world).find(p => p.base === 'ANDERSEN');
  const scene = buildBaseScene(place, world);
  try {
    const group = scene.group, contact = group.getObjectByName(name);
    assert.ok(contact?.isInstancedMesh);
    assert.equal(contact.count, 10);
    assert.equal(contact.geometry.index.count / 3, 2);
    assert.equal(contact.position.y, FIELDS.ANDERSEN.elevation);
    const receivers = [];
    group.updateMatrixWorld(true);
    group.traverse(o => {
      if (o.isMesh && !o.isInstancedMesh && o.visible && o.receiveShadow) receivers.push(o);
    });
    const down = new THREE.Vector3(0, -1, 0);
    for (const [label, u, v, y] of [
      ['utility trucks', 1875 + 1 - .42 * 45.6, 146.3, .105],
      ['apron vans', 1875 + 5 - .26 * 45.6, 145.4, .084],
    ]) {
      const [x, z] = toSite(FIELDS.ANDERSEN, [u, v]);
      const vehicle = group.getObjectByName(label);
      const pose = Array.from({length: vehicle.count}, (_, i) => matrix(vehicle, i))
        .find(m => Math.hypot(m.elements[12] - x, m.elements[14] - z) < .001);
      assert.ok(pose, label);
      near(pose.elements[13], y);
      const patches = Array.from({length: contact.count}, (_, i) => matrix(contact, i));
      for (const [dx, dz] of [[0,0], [-1.96,-1.07], [-1.96,1.07], [1.86,-1.07], [1.86,1.07]]) {
        const centre = new THREE.Vector3(dx, 0, dz).applyMatrix4(pose);
        const match = patches.filter(m => Math.hypot(centre.x - m.elements[12], centre.z - m.elements[14]) < .001);
        assert.equal(match.length, 1);
        const patch = match[0];
        near(new THREE.Vector3().setFromMatrixColumn(patch, 0).normalize().dot(
          new THREE.Vector3().setFromMatrixColumn(pose, 0)), 1);
        if (dx === 0) continue;
        centre.y = contact.position.y + .35;
        const [surface] = new THREE.Raycaster(centre, down, 0, .5).intersectObjects(receivers, false);
        assert.ok(surface, label);
        near(contact.position.y + patch.elements[13] - surface.point.y, .008);
      }
    }
    assert.equal(contact.layers.mask, 1 << 1);
    assert.equal(contact.material.depthWrite, false);
    assert.equal(contact.material.depthTest, true);
    assert.equal(contact.material.transparent, true);
    assert.equal(contact.castShadow, false);
    assert.equal(contact.material.uniforms.wfCurve.value, CURVE);
    assert.equal(contact.material.uniforms.wfSensor, look.sensor);
    for (const mode of ['IR','SAR','EO']) {
      setMode(mode);
      assert.equal(contact.material.uniforms.wfSensor.value > .5, mode !== 'EO');
    }
  } finally {
    setMode('EO');
    scene.dispose();
  }
});

test('other service aprons and other bases do not get workshop 25 contact patches', () => {
  for (const [key,u] of [['BASE_ANDERSEN', -1875], ['BASE_BASA',1875], ['BASE_BAUTISTA',1875]]) {
    const group = new THREE.Group(), d = draft();
    group.name = key;
    const [x,z] = toSite(FIELDS.ANDERSEN,[u,145]);
    van(d, x, z, .2, true);
    serviceFleet(group, d, 0);
    assert.equal(group.getObjectByName(name), undefined);
    assert.equal(group.children.length, 1);
    group.children[0].dispose();
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';
import {airfieldPlaces, countriesInView, withCountries} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {landAt, inRegion} from '../src/region.js';
import {RAMP_SIZE} from '../src/ramp-aircraft.js';
import {addBlocks} from '../src/airfield-blocks.js';
import {suburbDetail} from '../src/suburb-detail.js';

const places = airfieldPlaces();

test('the scenic airfields have land under them and are loaded in their own neighbourhoods', () => {
  assert.deepEqual(places.map(p => p.name), ['Jianqiao', 'Lingshui']);
  for (const p of places) {
    assert.ok(inRegion(p.lat, p.lon) && landAt(p.lat, p.lon), p.name);
    assert.ok(countriesInView(world, {at: p, orbital: true, extent: 3900}).includes(p));
    assert.ok(withCountries(world, {at: p, free: p}).scenes.some(s => s.pir === p));
    assert.ok(!countriesInView(world, {at: {lat: 15, lon: 120}, extent: 4000}).includes(p));
    assert.ok(!world.pirs.some(pir => pir.id === p.id));
  }
});

for (const place of places) {
  test(place.name + ' has distinct civil stands, apron vehicles, an animated night circuit and clear ground', () => {
    const scene = buildTargetScene(place, false, {world});
    try {
      const {group} = scene;
      const {heightAt} = group.userData.ground;
      assert.deepEqual(scene.evidence, []);
      assert.equal(group.name, place.key);
      assert.ok(group.getObjectByName('apron vans')?.count >= 2);
      assert.ok(group.getObjectByName('utility trucks')?.count >= 2);
      assert.equal(group.getObjectByName('passenger shuttles')?.count, 2);
      assert.ok(group.getObjectByName('boarding stairs')?.count >= 2);
      assert.ok(group.getObjectByName('baggage containers')?.count >= 5);
      for (const name of ['district ridges', 'district cooling', 'district parapets', 'district awnings', 'residential cars']) {
        assert.ok(group.getObjectByName(name)?.count > 50, name);
      }
      if (place.airport === 'LINGSHUI') assert.ok(group.getObjectByName('avenue palms')?.count > 200);
      else assert.ok(group.getObjectByName('district balconies')?.count > 200);
      const stands = [], matrix = new THREE.Matrix4();
      let night, bulbs = 0;
      group.traverse(o => {
        if (o.isPoints && o.material.uniforms.uNight) {
          night = o.material.uniforms.uNight;
          bulbs += o.geometry.attributes.position.count;
        }
        if (!o.isInstancedMesh || !o.name.startsWith('parked ')) return;
        const type = o.name.slice(7);
        const radius = Math.max(...RAMP_SIZE[type]) / 2;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, matrix);
          const {x, y, z} = new THREE.Vector3().setFromMatrixPosition(matrix);
          const clearance = y - heightAt(x, z);
          assert.ok(clearance > .05 && clearance < .2, type + ' has its wheels on the apron');
          for (const other of stands) {
            assert.ok(Math.hypot(x - other.x, z - other.z) > radius + other.radius, type + ' has wing clearance');
          }
          stands.push({x, z, radius});
        }
      });
      assert.ok(stands.length > 4);
      assert.ok(bulbs > 300);
      for (const name of ['raised rows', 'covered beds', 'packing sheds']) {
        const part = group.getObjectByName(name);
        assert.ok(part?.count > 10);
        part.geometry.computeBoundingBox();
        // Each unit section is scaled along x. Even a small unintended
        // turn of the local section throws the roof across multiple plots.
        const {min,max} = part.geometry.boundingBox;
        assert.ok(min.x >= -.52 && max.x <= .52, name);
        const across = name === 'packing sheds' ? -.6 : 0;
        assert.ok(min.z + across > -4.395 && max.z + across < 4.395, name);
        assert.ok(min.y >= -.001 && max.y < 4.4, name);
      }
      const initial = night.value;
      scene.animate(43200);
      assert.ok(Math.abs(initial - night.value) > .7);
      scene.animate(0);
      assert.equal(night.value, initial);
    } finally {
      scene.dispose();
    }
  });
}

test('a ridge rests on its own gable, with the house orientation and datum', () => {
  const group = new THREE.Group(), fittings = suburbDetail();
  fittings.house(19, -27, 18, 13, 6.4, 0, 1, 77);
  fittings.house(0, 0, 26, 14, 22, 1, 0, 211);
  fittings.finish(group, 3.28);
  const ridge = group.getObjectByName('district ridges');
  assert.equal(ridge.count, 1);
  const transform = new THREE.Matrix4();
  ridge.getMatrixAt(0, transform);
  const end = new THREE.Vector3(.5, 0, 0).applyMatrix4(transform);
  assert.ok(end.distanceTo(new THREE.Vector3(19, 6.4 + 13 * .14, -36)) < 1e-5);
  assert.equal(ridge.position.y, 3.28);
  group.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
});

test('zooming a distant street resolves small fittings and restores their exact transforms', () => {
  const group = new THREE.Group(), shape = new THREE.BoxGeometry();
  const mesh = new THREE.InstancedMesh(shape, new THREE.MeshBasicMaterial(), 3);
  const m = new THREE.Matrix4(), camera = new THREE.PerspectiveCamera(60, 1.6, 1, 24000);
  for (let i = 0; i < 3; i++) mesh.setMatrixAt(i, m.makeTranslation(0, 0, -500 - 2700 * i));
  addBlocks(group, mesh, 213, 18, 1100);
  group.updateMatrixWorld(true);
  for (const [zoom, count] of [[1,1], [4,2], [9,3], [1,1], [9,3]]) {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    mesh.parent.update(camera);
    assert.equal(mesh.count, count);
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      assert.equal(m.elements[14], -500 - 2700 * i);
    }
  }
  mesh.dispose();
  shape.dispose();
  mesh.material.dispose();
});

test('terminal towers retain their own apron alignment, ground height and skyline', () => {
  for (const place of places) {
    const scene = buildTargetScene(place, false, {world});
    try {
      const north = place.airport === 'JIANQIAO';
      const [cx,cz,width,heading,turn,peak] = north
        ? [-1202,-320,334,.015,.418,37] : [-391,323,510,Math.PI,-1,42];
      const u = cx + width*.37*Math.cos(heading) - 73*Math.sin(heading);
      const v = cz - width*.37*Math.sin(heading) - 73*Math.cos(heading);
      const tower = scene.group.getObjectByName(place.airport + ' control tower');
      assert.ok(tower?.isInstancedMesh && tower.userData.siteDetail);
      const m = new THREE.Matrix4();
      tower.getMatrixAt(0, m);
      scene.group.updateMatrixWorld(true);
      m.premultiply(tower.matrixWorld);
      const p = new THREE.Vector3().setFromMatrixPosition(m);
      assert.ok(Math.abs(p.x-u*Math.cos(turn)-v*Math.sin(turn)) < .001);
      assert.ok(Math.abs(p.z-v*Math.cos(turn)+u*Math.sin(turn)) < .001);
      assert.ok(Math.abs(p.y-scene.group.userData.ground.heightAt(p.x,p.z)) < .001);
      tower.geometry.computeBoundingBox();
      assert.equal(tower.geometry.boundingBox.min.y,0);
      assert.equal(tower.geometry.boundingBox.max.y,peak);
    } finally { scene.dispose(); }
  }
});

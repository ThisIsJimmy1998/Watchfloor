import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {trafficModel, trafficAircraft} from '../src/traffic-aircraft.js';
import {rampModel, rampMesh} from '../src/ramp-aircraft.js';

const sizes = {F16: [15, 10], F22: [18.9, 13.6], F35: [15.7, 10.7], C17: [53, 51.8], E3: [46.6, 44.4], KC130: [29.8, 40.4]};
const close = (a, b, tolerance = .02) => assert.ok(Math.abs(a-b) < tolerance, a + ' vs ' + b);

test('traffic airframes are shared, in metres, with complete colour and sensor channels', () => {
  for (const [type, [length, span]] of Object.entries(sizes)) {
    const model = trafficModel(type);
    assert.equal(model, trafficModel(type));
    close(model.span, span);
    close(model.length, length);
    close(model.nose, length/2);
    assert.ok(model.body.boundingBox.min.y > .3);
    const pieces = [model.body, ...model.gear.map(g => g.geometry), model.prop, model.dish].filter(Boolean);
    for (const g of pieces) {
      assert.ok(g.userData.shared);
      for (const attr of Object.values(g.attributes)) {
        assert.equal(attr.count, g.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      assert.ok(g.attributes.tone.array.every(v => v >= 0 && v <= 1));
    }
  }
});

test('the landing gear hinges independently on each copy and keeps contact through rotation', () => {
  for (const type of Object.keys(sizes)) {
    const a = trafficAircraft(type), b = trafficAircraft(type);
    const down = {ground: true, gear: 1, phase: 'roll'};
    a.update(down, 0);
    for (const leg of a.gear.children) close(new THREE.Box3().setFromObject(leg, true).min.y, 0);
    a.group.rotation.z = 8 * Math.PI/180;
    a.update({...down, pitch: 8}, 1);
    a.group.updateMatrixWorld(true);
    close(new THREE.Box3().setFromObject(a.gear, true).min.y, 0);
    a.update({gear: .5}, 2);
    assert.ok(a.gear.visible);
    close(a.gear.children[0].rotation.z, Math.PI/4);
    close(a.gear.children[1].rotation.x, -a.gear.children[2].rotation.x);
    a.update({gear: 0}, 3);
    assert.equal(a.gear.visible, false);
    assert.equal(b.gear.visible, true);
    a.dispose();
    b.dispose();
  }
});

test('propellers and disc follow simulation time, and a light belongs to one copy only', () => {
  for (const type of ['E3', 'KC130']) {
    const a = trafficAircraft(type), lights = a.group.getObjectByName('aircraft lights');
    const movers = a.group.children.filter(p => p.isMesh && (p.geometry === a.model.prop || p.geometry === a.model.dish));
    assert.equal(movers.length, type === 'E3' ? 1 : 4);
    const pose = t => {
      a.update({phase: 'taxi', ground: true}, t);
      assert.ok(lights.visible);
      return movers.map(p => p.rotation.toArray());
    };
    const first = pose(24);
    assert.notDeepEqual(pose(29), first);
    assert.deepEqual(pose(24), first);
    a.update({phase: 'parked', ground: true}, 30);
    assert.equal(lights.visible, false);
    let released = 0;
    for (const part of [lights.geometry, lights.material, a.model.body]) part.addEventListener('dispose', () => released++);
    a.dispose();
    assert.equal(released, 2);
  }
});

test('the parked F-22, C-17 and Hercules keep their outlines, wheels and stopped propellers in one batch', () => {
  const places = [];
  for (const [kind, type] of Object.entries({fighter: 'F22', airlifter: 'C17', hercules: 'KC130'})) {
    const g = rampModel(kind), model = trafficModel(type);
    const parts = [model.body, ...model.gear.map(p => p.geometry), ...(model.hubs || []).map(() => model.prop)];
    assert.equal(g.attributes.position.count, parts.reduce((n, p) => n + p.attributes.position.count, 0));
    g.computeBoundingBox();
    close(g.boundingBox.min.y, 0);
    close(g.boundingBox.max.x, sizes[type][0]/2);
    places.push({kind, x: places.length*70, z: 0, heading: 90});
  }
  const batch = rampMesh(places, 188.3);
  batch.geometry.computeBoundingBox();
  close(batch.geometry.boundingBox.min.y, 188.3);
  close(batch.geometry.boundingBox.max.x, 140 + sizes.KC130[0]/2);
});

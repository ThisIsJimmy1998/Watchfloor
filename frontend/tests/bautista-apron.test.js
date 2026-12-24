import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS, toSite} from '../src/blue-bases.js';
import {bautistaApron} from '../src/bautista-apron.js';

test('Bautista hangar fittings frame the open eastern bay and close the other two', () => {
  const field = FIELDS.BAUTISTA;
  const group = new THREE.Group();
  bautistaApron(group, field);
  group.updateMatrixWorld(true);
  const point = (u,v,h) => {
    const [x,z] = toSite(field,[u,v]);
    return new THREE.Vector3(x,field.elevation+h,z);
  };
  const through = (u,h) => {
    const origin = point(u,field.apron.far,h);
    const direction = point(u,field.apron.far+1,h).sub(origin).normalize();
    return new THREE.Raycaster(origin,direction,0,18).intersectObject(group,true);
  };
  for (const u of [92,120,148]) {
    assert.ok(through(u,9.92).length, 'missing rain hood');
    for (const offset of [-10,1,10]) {
      const hits = through(u+offset,4);
      if (u === 148) assert.equal(hits.length,0);
      else assert.ok(hits.length && hits[0].distance > 5 && hits[0].distance < 6);
    }
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft, P} from '../src/target-works.js';
import {stormBuoy} from '../src/yulin-mooring.js';
import {compactKit} from '../src/coastal-batches.js';
import {encodeMesh} from '../src/unreal-camera.js';

test('the storm float retains its waterline envelope and an open eye over a raised plate', () => {
  const d = draft(), x = -392, z = -567;
  stormBuoy(d, x, z);
  const mesh = d.kit.mesh(), g = mesh.geometry;
  const {position, normal} = g.attributes;
  let radius = 0;
  for (let i = 0; i < position.count; i += 3) {
    const [a,b,c] = [0,1,2].map(j => new THREE.Vector3().fromBufferAttribute(position, i+j));
    for (const v of [a,b,c]) radius = Math.max(radius, Math.hypot(v.x-x, v.z-z));
    const face = b.sub(a).cross(c.sub(a)).normalize();
    for (let j = i; j < i+3; j++) {
      const n = new THREE.Vector3().fromBufferAttribute(normal, j);
      assert.ok(Math.abs(n.length()-1) < .001 && face.dot(n) > 0);
    }
  }
  g.computeBoundingBox();
  assert.ok(Math.abs(radius-3.1) < .002);
  assert.ok(Math.abs(g.boundingBox.min.y+.5) < .002 && Math.abs(g.boundingBox.max.y-2.3) < .002);

  const ray = (u,y,v,dy,dz) => new THREE.Raycaster(
    new THREE.Vector3(x+u,y,z+v), new THREE.Vector3(0,dy,dz)).intersectObject(mesh);
  for (const u of [-.1,0,.1]) {
    assert.equal(ray(u,1.82,-4,0,1).length, 0, 'line can pass through the eye');
    assert.ok(ray(u,1.82,0,1,0)[0]?.point.y < 2.25, 'solid crown');
    assert.ok(ray(u,1.82,0,-1,0)[0]?.point.y > 1.45, 'plate above the deck');
  }
});

test('packed mooring uses only the existing orange and dark radar and infrared tones', () => {
  function tones(d) {
    const bytes = new DataView(encodeMesh(compactKit(d.kit.geometry()), {}));
    const values = new Set();
    for (let i = 0, j = 12; i < bytes.getUint32(4,true); i++, j += 24)
      values.add([bytes.getUint8(j+15), bytes.getUint8(j+19)].join(','));
    return values;
  }
  const buoy = draft(), reference = draft();
  stormBuoy(buoy, 0, 0);
  reference.cyl(0, 0, 3, 1.9, P.orange, -.5);
  reference.cyl(0, 0, 3.1, .3, P.dark, .6);
  assert.deepEqual(tones(buoy), tones(reference));
});

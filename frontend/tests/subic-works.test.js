import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Group, Raycaster, Vector3} from 'three';
import {draft} from '../src/target-works.js';
import {wharfShops} from '../src/scenes-subic.js';

test('Subic halls stay on the wharf and clear of dispatch lanes and pedestrian routes', () => {
  const group = new Group(), d = draft();
  wharfShops(group, d);
  group.updateMatrixWorld();
  const stores = group.getObjectByName('North wharf stores');
  const fabrication = group.getObjectByName('Quay fabrication hall');
  const north = new Box3().setFromObject(stores), central = new Box3().setFromObject(fabrication);
  assert.ok(north.min.z > -380 && north.max.z < -335 && north.min.x > -120);
  assert.ok(central.min.z > -40 && central.max.z < 63 && central.min.x > -26 && central.max.x < 125);
  for (const [mesh, x, z, width, length, doors] of [
    [stores, -65, -357, 32, 99, 3], [fabrication, 40, -8, 39, 105, 4],
  ]) {
    assert.ok(d.taken(x, z));
    assert.equal(mesh.count, 1);
    assert.ok(mesh.geometry.index.count / 3 < 6000);
    assert.ok(mesh.geometry.attributes.tone && mesh.geometry.attributes.coat);
    const bounds = new Box3().setFromObject(mesh);
    assert.ok(Math.abs(bounds.min.y - 3.8) < .02);
    for (const side of [-1, 1]) {
      const ray = new Raycaster(new Vector3(x, 150, z + side*width/4), new Vector3(0,-1,0));
      assert.ok(ray.intersectObject(mesh)[0].point.y > 16);
    }
    for (let i = 0; i < doors; i++) {
      const u = x + length*((i+.5)/doors-.5);
      const ray = new Raycaster(new Vector3(u, 8, z + width/2 + 10), new Vector3(0,-.1,-1).normalize());
      const hit = ray.intersectObject(mesh)[0].point;
      assert.ok(Math.abs(hit.z - z - width/2) < .5, 'clear truck approach');
    }
  }
});

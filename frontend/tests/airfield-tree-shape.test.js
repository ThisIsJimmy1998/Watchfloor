import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {canopy, leafCut} from '../src/airfield-foliage.js';

function fieldTrees(t, id) {
  const field = {id, elevation: 3}, group = new THREE.Group(), leaves = new THREE.MeshStandardMaterial();
  const roots = [{x: 7, y: 3, z: -10, r: 6}, {x: -9, y: 2.5, z: 4, r: 6}];
  canopy(group, field, [...roots, ...roots.map(tree => ({...tree, palm: true}))], leaves, roots);
  t.after(() => {
    group.traverse(o => {
      if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); }
    });
    leaves.dispose();
  });
  group.updateMatrixWorld(true);
  return {roots, group};
}

for (const id of ['BASA', 'BAUTISTA']) test(id + ' preserves roots and spread through the shared canopy levels', t => {
  const {group, roots} = fieldTrees(t, id);
  const stand = group.getObjectByName('planted stand');
  const atlas = stand.getObjectByName('outer foliage').material.map;
  assert.equal(stand.children.length, 5);
  const budgets = stand.children.map(m => m.geometry.index.count / 3);
  assert.deepEqual(budgets, [992, 920, 1164, 12, 168]);
  for (const mesh of stand.children) {
    const {attributes, index} = mesh.geometry;
    assert.equal(mesh.material.map, atlas);
    assert.equal(attributes.wfLeafUV, attributes.uv);
    const face = new THREE.Triangle();
    for (let i = 0; i < index.count; i += 3) {
      face.setFromAttributeAndIndices(attributes.position, index.getX(i), index.getX(i+1), index.getX(i+2));
      assert.ok(face.getArea() > 1e-10);
    }
  }
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 3000);
  function poses(z, expectedCounts) {
    camera.position.set(0, 4, z);
    camera.updateMatrixWorld();
    stand.update(camera);
    assert.deepEqual(stand.children.map(mesh => mesh.count), expectedCounts);
    const result = [];
    for (const mesh of stand.children) for (let i = 0; i < mesh.count; i++) {
      const m = new THREE.Matrix4();
      mesh.getMatrixAt(i, m);
      result.push(m.premultiply(mesh.matrixWorld));
    }
    return result;
  }
  const near = [1,1,4,0,0], far = [0,0,0,2,4];
  const original = poses(40, near);
  for (const start of [0,2,4]) {
    const pair = original.slice(start, start+2);
    const points = pair.map(m => new THREE.Vector3().setFromMatrixPosition(m).toArray());
    assert.deepEqual(points.sort(), roots.map(({x,y,z}) => [x,y,z]).sort());
    const widths = pair.map(m => new THREE.Vector3().setFromMatrixColumn(m, 2).length().toFixed(3));
    assert.notEqual(widths[0], widths[1], 'equal-height neighbours have different spreads');
  }
  assert.deepEqual(poses(900, far), original);
  assert.deepEqual(poses(40, near), original);
});

test('palm ribs meet the shaded collar on opaque texels and bend gradually', t => {
  const {group} = fieldTrees(t, 'BASA');
  const mesh = group.getObjectByName('coconut palms'), {position, uv, color} = mesh.geometry.attributes;
  const {data, width, height} = mesh.material.map.image;
  const at = i => new THREE.Vector3().fromBufferAttribute(position, i);
  // Eleven eight-sided rings precede the 27 fronds, each with a
  // centre rib and two margins at nine stations along its length.
  const collar = Array.from({length: 8}, (_, i) => at(80 + i));
  const tip = Math.min(...collar.map(v => v.y));
  for (let i = 0; i < 8; i++) assert.ok(color.getX(80+i) < color.getX(56+i));
  for (let base = 88; base < 88 + 27 * 27; base += 27) {
    const rib = i => at(base + 3*i + 1);
    const root = rib(0);
    assert.ok(root.y < tip && root.y > .93 && Math.hypot(root.x - .113, root.z) < .007);
    const x = Math.floor(uv.getX(base+1) * width), y = Math.floor(uv.getY(base+1) * height);
    assert.ok(data[4 * (y*width + x) + 3] > leafCut * 255, 'no transparent gap at stem');
    for (let i = 1; i < 8; i++) {
      const turn = rib(i).sub(rib(i-1)).angleTo(rib(i+1).sub(rib(i)));
      assert.ok(THREE.MathUtils.radToDeg(turn) < 24, 'sharp kink at the crest');
    }
  }
});

test('leaf sprays on both broadleaf forms stay clustered around their own branches', t => {
  const {group} = fieldTrees(t, 'BAUTISTA');
  // Five trunk rings and a three-ring limb per cluster precede the
  // fourteen bowed cards in each mass. Check each against its own limb.
  const trees = group.getObjectsByProperty('name', 'outer foliage').filter(m => m.geometry.index.count > 36);
  assert.equal(trees.length, 2);
  for (const tree of trees) {
    const p = tree.geometry.attributes.position, at = i => new THREE.Vector3().fromBufferAttribute(p, i);
    const masses = (p.count - 35) / (12 + 14 * 6);
    assert.ok(masses === 12 || masses === 13);
    for (let j = 0; j < masses; j++) {
      const tip = new THREE.Vector3();
      for (let k = 0; k < 4; k++) tip.addScaledVector(at(35 + j * 12 + 8 + k), .25);
      for (let k = 0; k < 14; k++) {
        const i = 35 + 12 * masses + 6 * (14 * j + k);
        const centre = at(i + 1).lerp(at(i + 4), .5);
        assert.ok(centre.distanceTo(tip) < .56, 'detached leaf spray');
      }
    }
  }
});

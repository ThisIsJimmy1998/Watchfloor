import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {paintMaterial} from '../src/target-core.js';
import {fieldLeaves} from '../src/field-leaves.js';
import {detailedTreeMesh, leafCut, woodland} from '../src/airfield-foliage.js';

test('visiting Subi first keeps both faces of the airfield leaf cards visible', t => {
  const paint = paintMaterial();
  const first = fieldLeaves(paint);
  const group = new THREE.Group();
  t.after(() => group.traverse(o => {
    if (o.isInstancedMesh) {
      o.dispose();
      o.geometry.dispose();
    }
  }));
  // Subi builds its woodland with ordinary paint before the airfield
  // requests its rough, two-sided leaves. Both caches are now populated.
  woodland(group, [[[0,0,0,5]]], first, true, true);
  const airfield = fieldLeaves(paintMaterial({side:THREE.DoubleSide, roughness:.9}));
  assert.equal(paint.side, THREE.FrontSide);
  assert.equal(first, airfield);
  for (const [palm, level] of [[false,1], [true,1], [true,-1]]) {
    const tree = detailedTreeMesh(palm, airfield, 1, level);
    group.add(tree);
    assert.equal(tree.material.side, THREE.DoubleSide);
    assert.equal(tree.material.roughness, .9);
    assert.equal(tree.material.alphaTest, leafCut);
    assert.equal(tree.geometry.attributes.wfLeafUV, tree.geometry.attributes.uv);
  }
});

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

test('backlit crown cards reduce only optical sun glints after lighting', t => {
  const leaves = fieldLeaves(paintMaterial());
  const tree = detailedTreeMesh(false, leaves, 1, 1);
  t.after(() => {
    tree.dispose();
    tree.geometry.dispose();
  });
  const shader = {...THREE.ShaderLib.standard, uniforms: {}};
  tree.material.onBeforeCompile(shader);
  const source = shader.fragmentShader;
  assert.ok(shader.uniforms.wfSensor);
  assert.match(source, /bool broadCrown = wfSensor < \.5 && vMapUv\.y > \.25 && vMapUv\.y < \.75 && vMapUv\.x < \.75/);
  assert.match(source, /if \(broadCrown\) \{[^}]*leafTexel\.rb[^}]*normal \+=/);
  assert.equal(source.match(/texture2D\(map,/g).length, 1);
  assert.match(source, /bool isSpray\(vec2 uv\)/);
  assert.match(source, /diffuseColor\.a \*= leafCover\(vMapUv\);\s*#include <alphatest_fragment>/);
  const lighting = source.split('#include <lights_fragment_end>')[1].split('#include <aomap_fragment>')[0];
  assert.match(lighting, /#ifdef USE_MAP[\s\S]*if \(wfSensor <= .5 && isSpray\(vMapUv\)\)/);
  assert.match(lighting, /dot\(normal, geometryViewDir\)/);
  const fade = lighting.match(/reflectedLight\.directSpecular \*= mix\(([.\d]+), ([.\d]+), smoothstep\(([.\d]+), ([.\d]+), leafFacing\)\)/);
  assert.ok(fade);
  const [grazing, front, start, end] = fade.slice(1).map(Number);
  assert.ok(grazing > 0 && grazing < .15 && front === 1);
  assert.ok(start >= 0 && start < end && end <= 1);
  assert.doesNotMatch(lighting, /discard|indirectSpecular/);
  // Light through the leaves belongs to the optical picture alone.
  const glow = lighting.slice(lighting.indexOf('NUM_DIR_LIGHTS'));
  assert.match(glow, /if \(wfSensor < \.5[\s\S]*directDiffuse/);
  assert.doesNotMatch(lighting.slice(0, lighting.indexOf('NUM_DIR_LIGHTS')), /diffuseColor|directDiffuse/);
});

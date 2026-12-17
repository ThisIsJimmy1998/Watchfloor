import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {kit, tone} from '../src/target-core.js';
import {coastalBatches,compactKit} from '../src/coastal-batches.js';

function twoTowns(){
  const b = kit();
  for (const bank of [-1, 1]) for (let i = 0; i < 1450; i++) {
    const wall = tone(i % 2 ? 0xbfc7d1 : 0x4d4b41, .592, .375);
    b.box(bank * 5100 + 22 * (i % 39), Math.floor(i / 39) * 27, 14, 11, 10, wall);
  }
  const m = b.mesh();
  m.geometry.userData.shared = false;
  m.position.y = 3.2;
  return m;
}

test('two separated towns cull independently, preserving flat normals, paint and the original triangles', () => {
  const m = twoTowns(), g = m.geometry, before = g.attributes;
  assert.ok(!g.index);
  const bytes = geometry => Object.values(geometry.attributes).reduce((n, v) => n + v.array.byteLength, geometry.index?.array.byteLength || 0);
  coastalBatches(m);
  assert.equal(m.children.length, 1);
  m.updateMatrixWorld(true);
  let offset = 0, after = 0;
  m.traverse(o => {
    const b = o.geometry, a = b.attributes;
    after += bytes(b);
    assert.equal(o.material, m.material);
    assert.equal(o.castShadow, m.castShadow);
    assert.equal(o.receiveShadow, m.receiveShadow);
    assert.equal(o.matrixWorld.elements[13], 3.2);
    assert.ok(b.boundingSphere.radius < 900);
    for (const i of b.index.array) {
      for (const name of ['position', 'tone', 'color', 'normal']) {
        const f = a[name], original = before[name];
        const tolerance = f.normalized ? .000017 : 0;
        for (let c = 0; c < f.itemSize; c++)
          assert.ok(Math.abs(f.getComponent(i, c) - original.getComponent(offset, c)) <= tolerance);
      }
      offset++;
    }
  });
  assert.equal(offset, before.position.count);
  assert.ok(after < .65 * bytes(g));
  const first = m.geometry;
  coastalBatches(m);
  assert.equal(first, m.geometry, 'already compacted');
});

test('shared or instanced models and custom attributes remain with their owners', () => {
  const ordinary = twoTowns(), g = ordinary.geometry;
  const instanced = new THREE.InstancedMesh(g, ordinary.material, 3);
  coastalBatches(instanced);
  assert.equal(instanced.geometry, g);
  g.userData.shared = true;
  coastalBatches(ordinary);
  assert.equal(ordinary.geometry, g);
  g.userData.shared = false;
  g.setAttribute('extra', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  coastalBatches(ordinary);
  assert.equal(ordinary.geometry, g);
});

test('adjacent faces pack identically in translated scenes and preserve the expanded kit', () => {
  const original=twoTowns().geometry, shifted=original.clone().translate(-548,0,1668);
  const a=compactKit(original,{adjacent:true}), b=compactKit(shifted,{adjacent:true});
  assert.ok(a.attributes.position.count<.7*original.attributes.position.count);
  assert.deepEqual(a.index.array,b.index.array);
  assert.equal(a.index.count,original.attributes.position.count);
  for (const [source,dest] of [[original,a],[shifted,b]]) {
    for (const [name,old] of Object.entries(source.attributes)) {
      const next=dest.attributes[name], error=next.normalized ? .000017 : 0;
      for(let j=0;j<dest.index.count;j++) for(let k=0;k<old.itemSize;k++)
        assert.ok(Math.abs(old.getComponent(j,k)-next.getComponent(dest.index.getX(j),k))<=error);
    }
  }
});

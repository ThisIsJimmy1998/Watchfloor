// Forestry is cosmetic. The two islands still determine their own shoreline
// and heights. A tree belongs to the particular ground triangle it grows on.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildTargetScene} from '../src/target-scenes.js';
import {leafMap} from '../src/airfield-foliage.js';

const build = variant => buildTargetScene({key:'BARRIER',variant,extent_m:3200});
function canopy(scene) {
  const meshes = [];
  scene.group.traverse(o => {
    if (o.isInstancedMesh && o.geometry.attributes.wfLeafUV) meshes.push(o);
  });
  return meshes;
}

test('the strait woodlands follow the drawn triangles, leave the beach open and fit the full view budget', () => {
  const point = new THREE.Vector3(), matrix = new THREE.Matrix4(), ray = new THREE.Raycaster();
  ray.ray.direction.set(0,-1,0);
  for (const variant of ['true','benign','different']) {
    const scene = build(variant), ground = scene.group.userData.ground;
    const meshes = canopy(scene), land = ground.lands.map(l => l.mesh);
    scene.group.updateMatrixWorld(true);
    assert.equal(land.length,2);
    for (const name of ['trees','shore palms','emergent crowns']) assert.ok(meshes.some(m => m.name === name));
    let triangles = 0;
    scene.group.traverse(o => {
      if (!o.isMesh) return;
      const {index,attributes} = o.geometry;
      triangles += (index?.count ?? attributes.position.count)/3 * (o.isInstancedMesh ? o.count : 1);
    });
    assert.ok(triangles <= 700000, variant + ' full instances ' + triangles);
    for (const mesh of meshes) {
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
      assert.ok(mesh.instanceColor.array.every(v => Number.isFinite(v) && v >= 0));
      for (let i = 0; i < mesh.count; i += Math.max(1,Math.floor(mesh.count/6))) {
        mesh.getMatrixAt(i,matrix);
        point.setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld);
        ray.ray.origin.set(point.x,400,point.z);
        const y = ray.intersectObjects(land,false)[0]?.point.y;
        assert.ok(y >= 2.79, variant + ' roots above swash');
        assert.ok(y > point.y && y - point.y < 1.67, variant + ' roots follow mesh');
      }
    }
    scene.dispose();
  }
});

test('unloading one scene frees its instance buffers and the last scene releases the shared atlas', () => {
  const a = build('true'), b = build('true');
  const treesA = canopy(a), treesB = canopy(b), map = leafMap.value;
  assert.ok(map?.isTexture);
  assert.equal(treesA.length,treesB.length);
  let releases = 0, freed = 0;
  map.addEventListener('dispose',() => releases++);
  for (let i = 0; i < treesA.length; i++) {
    const first = treesA[i], other = treesB[i];
    assert.equal(first.material.map,map);
    assert.equal(first.material,other.material);
    assert.deepEqual(first.instanceMatrix.array,other.instanceMatrix.array);
    for (const m of [first,other]) m.addEventListener('dispose',() => freed++);
  }
  a.dispose();
  assert.equal(freed,treesA.length);
  assert.equal(leafMap.value,map);
  assert.equal(releases,0);
  b.dispose();
  assert.equal(freed,treesA.length + treesB.length);
  assert.equal(leafMap.value,null);
  assert.equal(releases,1);
});

test('the basalt remains faceted, with small batches for each view and all finishes released', () => {
  const scene = build('true');
  const p = new THREE.Vector3(), u = p.clone(), v = p.clone(), normal = p.clone();
  let count = 0, bytes = 0, batches = 0, disposed = 0;
  scene.group.traverse(mesh => {
    if (mesh.name !== 'shore outcrops') return;
    batches++;
    assert.ok(mesh.isInstancedMesh);
    mesh.addEventListener('dispose',() => disposed++);
    mesh.material.addEventListener('dispose',() => disposed++);
    const {position,normal:n,tone} = mesh.geometry.attributes;
    assert.ok(tone.isInstancedBufferAttribute);
    assert.equal(tone.count,mesh.count);
    assert.ok(tone.array.every(v => v > 0 && v < 1));
    for (const a of Object.values(mesh.geometry.attributes)) bytes += a.array.byteLength;
    // Include the position, colour and tone per instance and the copies
    // retained to compact the draw when part of the coast is outside it.
    bytes += 2*mesh.instanceMatrix.array.byteLength + 2*mesh.instanceColor.array.byteLength + tone.array.byteLength;
    count += position.count/3*mesh.count;
    for (let i = 0; i < position.count; i += 3) {
      p.fromBufferAttribute(position,i);
      u.fromBufferAttribute(position,i+1).sub(p);
      v.fromBufferAttribute(position,i+2).sub(p);
      u.cross(v).normalize();
      assert.ok(u.dot(p) > .1 && u.dot(normal.fromBufferAttribute(n,i)) > .9);
    }
  });
  assert.ok(batches <= 16 && count >= 10000 && bytes < 1024*1024);
  scene.dispose();
  assert.equal(disposed,batches*2);
});

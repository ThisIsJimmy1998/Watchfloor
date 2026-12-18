import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {avenueTrees} from '../src/avenue-trees.js';

test('copies of a boulevard share the atlas and choose their own palm detail',()=>{
  const trees=Array.from({length:80},(_,i)=>({x:11*i,z:18,y:3,r:3,palm:true}));
  const a=new THREE.Group(), b=new THREE.Group();
  avenueTrees(a,trees);
  avenueTrees(b,trees);
  const mesh=a.getObjectByName('boulevard palms'), other=b.getObjectByName('boulevard palms');
  assert.equal(mesh.count,trees.length);
  assert.notEqual(mesh.instanceMatrix,other.instanceMatrix);
  assert.deepEqual(mesh.instanceMatrix.array,other.instanceMatrix.array);
  const atlas=mesh.material.map;
  assert.ok(atlas && atlas===other.material.map);
  const camera=new THREE.PerspectiveCamera(37,1.5,.1,45000);
  const image=height=>{
    camera.position.set(300,height,0);
    camera.lookAt(300,0,0);
    camera.updateMatrixWorld();
    a.getObjectByName('palm detail').update(camera);
    return mesh.geometry;
  };
  const near=image(120), far=image(11000);
  assert.ok(far.index.count*4<near.index.count);
  assert.ok(other.geometry.index.count===near.index.count);
  assert.deepEqual(Object.keys(far.attributes).sort(),Object.keys(near.attributes).sort());
  assert.ok(image(120)===near);
  const released=[];
  for(const asset of [atlas,mesh,near,far])
    asset.addEventListener('dispose',()=>released.push(asset));
  const release=group=>group.traverse(o=>{
    if (o.isInstancedMesh) o.dispose();
    o.geometry?.dispose();
  });
  release(a);
  assert.equal(released.length,3);
  assert.ok(!released.includes(atlas));
  release(b);
  assert.equal(released.at(-1),atlas);
});

test('a shallow look across the bay resolves boulevard foliage only when zoomed in', () => {
  const group = new THREE.Group();
  const trees = Array.from({length: 240}, (_, i) => ({
    x: (i%30 - 15)*18, z: Math.floor(i/30)*35, y: 3, r: 4, near: true, palm: i%3 === 0,
  }));
  avenueTrees(group, trees);
  group.position.set(780, 3, -17000);
  group.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera(26, 1.5, .1, 45000);
  const read = (name, zoom, depth) => {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.position.set(780, 320, depth);
    camera.lookAt(780, 0, -17000);
    camera.updateMatrixWorld();
    const level = group.getObjectByName(name);
    level.update(camera);
    const blocks = level.children[0];
    blocks.update(camera);
    const mesh = blocks.children[0];
    return {geometry: mesh.geometry, count: mesh.count};
  };
  try {
    for (const name of ['palm detail', 'tree detail']) {
      const wide = read(name, 1, 0);
      const close = read(name, 12, 0);
      assert.ok(wide.count > 0);
      assert.equal(wide.count, close.count);
      assert.ok(wide.geometry.index.count * 4 < close.geometry.index.count);
      assert.equal(read(name, 1, -14500).geometry, close.geometry);
      assert.equal(read(name, 1, 0).geometry, wide.geometry);
    }
  } finally {
    group.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      o.geometry?.dispose();
    });
  }
});

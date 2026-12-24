import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildSubiScene} from '../src/scenes-subi.js';
import {buildReefScene} from '../src/scenes-reefs.js';
import {ground} from '../src/subi-coast.js';

const stub = new Proxy(() => stub, {get: () => stub});
globalThis.document ??= {createElement: () => ({getContext: () => stub})};

function check(scene,name) {
  const mesh=scene.group.getObjectByName(name);
  assert.equal(mesh.count,2);
  assert.ok(mesh.geometry.index.count/3 < 6000);
  assert.equal(mesh.geometry.attributes.tone.itemSize,2);
  scene.group.updateMatrixWorld(true);
  const poses=[0,1].map(i=>{
    const pose=new THREE.Matrix4();
    mesh.getMatrixAt(i,pose);
    return pose;
  });
  for (const pose of poses) {
    const aim=new THREE.Vector3().setFromMatrixPosition(pose);
    const camera=new THREE.PerspectiveCamera(38,1.6,1,2000);
    camera.position.copy(aim).add(new THREE.Vector3(0,120,80));
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    mesh.parent.update(camera);
    assert.ok(mesh.visible && mesh.count>0);
    const exported=[];
    mesh.parent.updateRamp(camera,(_,matrix)=>exported.push(matrix));
    assert.ok(exported.some(m=>new THREE.Vector3().setFromMatrixPosition(m).distanceTo(aim)<.01));
  }
  return poses.map(pose=>mesh.geometry.boundingBox.clone().applyMatrix4(pose));
}

test('southern rows clear the lanes and stay on the reclaimed shore',()=>{
  const scene=buildSubiScene();
  const bounds=check(scene,'Subi southern radomes');
  const frame=new THREE.Matrix4().makeRotationY(Math.PI/45).setPosition(-137,ground,1989).invert();
  for (const box of bounds) {
    for (const x of [box.min.x,box.max.x]) for (const z of [box.min.z,box.max.z])
      assert.equal(scene.group.userData.ground.heightAt(x,z),ground);
    box.applyMatrix4(frame);
    assert.ok(box.max.x < -289 || box.min.x > -285);
    assert.ok(box.min.z > -104);
  }
  scene.dispose();
});

test('detached plates sit across the waterline outside each stranded hull',()=>{
  const scene=buildReefScene({key:'REEF_SCARBOROUGH',reef:'SCARBOROUGH',extent_m:22000});
  const bounds=check(scene,'Scarborough exposed frames');
  for (const box of bounds) {
    assert.ok(box.min.y<0 && box.max.y>0);
    for (const hull of scene.group.children.filter(o=>o.name==='stranded hull'))
      assert.ok(!box.intersectsBox(new THREE.Box3().setFromObject(hull)));
  }
  scene.dispose();
});

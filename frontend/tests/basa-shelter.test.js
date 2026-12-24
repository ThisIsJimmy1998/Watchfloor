import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {basaShelters} from '../src/basa-shelter.js';
import {draft} from '../src/target-works.js';
import {FIELDS,toSite} from '../src/blue-bases.js';
import {encodeMesh} from '../src/unreal-camera.js';

test('Basa alert bays face their stands with a recessed shutter and continuous crown',()=>{
  const g=new THREE.Group(), F=FIELDS.BASA, d=draft();
  basaShelters(g,F,d);
  g.updateMatrixWorld(true);
  const mesh=g.getObjectByName('Basa alert shelters'), geo=mesh.geometry;
  assert.equal(mesh.count,4);
  assert.ok(mesh.castShadow && mesh.receiveShadow && mesh.userData.siteDetail);
  assert.ok(geo.index.count<=3200*3);
  for (let i=0;i<4;i++) {
    const u=-960+86*i;
    assert.ok(d.taken(u,-312) && !d.taken(u+22,-312));
    const frame=new THREE.Matrix4();
    mesh.getMatrixAt(i,frame);
    frame.premultiply(mesh.matrixWorld);
    function depth(x,y) {
      const [east,south]=toSite(F,[u+x,-282]);
      const from=new THREE.Vector3(east,F.surface+y,south);
      const dir=new THREE.Vector3(0,0,-1).transformDirection(frame);
      const hit=new THREE.Raycaster(from,dir).intersectObject(mesh)[0];
      assert.equal(hit.instanceId,i);
      return 30-hit.distance;
    }
    assert.ok(depth(1,3)>12.3 && depth(1,3)<13);
    assert.ok(depth(9,3)>13.6);
    assert.ok(depth(0,8.3)>13.99);
  }
  const {normal,position,shelterFinish,tone}=geo.attributes;
  const bytes=Buffer.from(encodeMesh(geo,mesh.material));
  let samples=0;
  for (let i=0;i<position.count;i++) {
    const n=new THREE.Vector3().fromBufferAttribute(normal,i);
    assert.ok(Math.abs(n.length()-1)<.001);
    assert.equal(bytes[12+i*24+15],Math.round(tone.getX(i)*255));
    if (shelterFinish.getX(i)>2 || position.getY(i)<3.8 || (Math.abs(position.getX(i))<8.6 && position.getY(i)<6)) continue;
    const expected=new THREE.Vector3(position.getX(i)/10.78**2,(position.getY(i)-3.7)/4.65**2,0).normalize();
    assert.ok(n.dot(expected)>.999);
    samples++;
  }
  assert.ok(samples>300);
  mesh.dispose();
});

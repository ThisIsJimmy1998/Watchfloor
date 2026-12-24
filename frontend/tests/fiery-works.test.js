import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {layIsland, SITES, toIsland, PADS} from '../src/scenes-reef.js';
import {fromStation} from '../src/reef-plan.js';

test('Fiery Cross pump houses register to both island origins and clear the pads', () => {
  for (const site of ['FIGHTERS','RADARS']) {
    const group = new THREE.Group();
    layIsland(group,site);
    const mesh = group.getObjectByName('Fiery Cross pump houses');
    assert.equal(mesh.count,2);
    assert.ok(mesh.geometry.index.count / 3 < 6000);
    const matrix = new THREE.Matrix4();
    const positions = [];
    for (const [i,expected,h] of [[0,[-17,-154],2.9],[1,fromStation([-78,-149]),2.8]]) {
      mesh.getMatrixAt(i,matrix);
      const [x,y,z] = new THREE.Vector3().setFromMatrixPosition(matrix).toArray();
      positions.push(new THREE.Vector3(x,y,z));
      const [u,v] = toIsland([x,z],SITES[site]);
      assert.ok(Math.hypot(u-expected[0],v-expected[1],y-h)<.001);
      for (const pad of PADS) {
        const [a,b] = fromStation(pad);
        assert.ok(Math.hypot(a-u,b-v)>55+mesh.geometry.boundingSphere.radius);
      }
    }
    group.updateMatrixWorld(true);
    for (const centre of positions) {
      const camera = new THREE.PerspectiveCamera(32,1.5,.2,5000);
      camera.position.copy(centre).add(new THREE.Vector3(15,25,32));
      camera.lookAt(centre);
      camera.updateMatrixWorld();
      mesh.parent.update(camera);
      assert.equal(mesh.count,1);
      const emitted=[];
      mesh.parent.updateRamp(camera,(_,pose)=>emitted.push(new THREE.Vector3().setFromMatrixPosition(pose)));
      assert.equal(emitted.length,1);
      assert.ok(centre.distanceTo(emitted[0])<.001);
      mesh.getMatrixAt(0,matrix);
      assert.ok(centre.distanceTo(new THREE.Vector3().setFromMatrixPosition(matrix))<.001);
    }
  }
});

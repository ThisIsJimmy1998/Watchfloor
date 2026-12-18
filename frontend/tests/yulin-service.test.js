import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {pondRoad, floatDock, southPier} from '../src/yulin-service.js';
import {serviceBasin} from '../src/yulin-harbour.js';
import {draft} from '../src/target-works.js';

test('service quays share their fittings and end at the same deck edge in both views', () => {
  const points = new THREE.Vector3(), matrix = new THREE.Matrix4();
  const near = (a,b) => assert.ok(Math.abs(a-b)<.01, a+' differs from '+b);
  for (const offset of [0,-1000]) {
    const group = new THREE.Group(), d = draft();
    d.streetTree = () => {};
    serviceBasin(group, d, offset);
    const fittings = group.getObjectByName('service pier fittings');
    assert.ok(fittings.isInstancedMesh && !fittings.geometry.userData.shared);
    assert.equal(fittings.count,5);
    const position = fittings.geometry.attributes.position;
    for (const [i, end] of [112,73,96,69,106].entries()) {
      const x = 925+80*i;
      fittings.getMatrixAt(i,matrix);
      points.set(0,0,0).applyMatrix4(matrix);
      near(points.x,x);
      near(points.y,3.35);
      near(points.z,offset-135);
      let far = -Infinity;
      for (let j=0;j<position.count;j++) {
        points.fromBufferAttribute(position,j).applyMatrix4(matrix);
        assert.ok(Math.abs(points.x-x)<9, 'fittings stay clear of the adjacent mooring');
        far = Math.max(far,points.z);
      }
      assert.ok(Math.abs(far-offset-end) < .25, "head hardware meets the end of the deck");
    }
  }
});

test('east pond banks reserve the ground in each view and the pump house has a clear approach', () => {
  for (const offset of [0,-1000]) {
    const d = draft();
    let trees = 0;
    d.streetTree = (x,z) => {
      const [east,south] = d.where(x,z);
      if (east<1650) return;
      trees++;
      assert.ok(Math.abs(east-2018)>35 || Math.abs(south-offset-731)>27);
    };
    serviceBasin(new THREE.Group(), d, offset);
    assert.ok(trees>60);
    for(const [x,z] of [[1745,131],[1860,345],[1944,594],[1915,830],[1853,1052]]) {
      assert.ok(d.taken(x,z+offset), 'keep groves and huts off each pond');
    }
    assert.ok(!d.taken(1600,704+offset), 'keep the original float line clear');
  }
});

test('pond water has no coincident soil faces and drains below its raised banks', () => {
  const d=draft();
  d.streetTree=()=>{};
  pondRoad(d);
  const mesh=new THREE.Mesh(d.kit.geometry());
  const cast = (x,z) => new THREE.Raycaster(new THREE.Vector3(x,4,z),new THREE.Vector3(0,-1,0)).intersectObject(mesh);
  for(const [x,z] of [[1745,131],[1860,345],[1944,594],[1915,830],[1853,1052]]) {
    const surface=cast(x,z);
    assert.equal(surface.length,1,'a single upward face covers the water');
    assert.ok(mesh.geometry.attributes.tone.getX(surface[0].face.a)<.1);
    assert.ok(surface[0].point.y<cast(1944,606.5)[0].point.y);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('float stairs descend to the timber decking and southern pier fittings clear every hull', () => {
  const d=draft();
  d.in(0,0,0,()=>floatDock(d),3.6);
  const mesh=new THREE.Mesh(d.kit.geometry());
  for (const side of [-1,1]) for(let z=-96;z<=80;z+=44) {
    const height = distance => new THREE.Raycaster(
      new THREE.Vector3(435+side*(5+distance),5,z+.21),new THREE.Vector3(0,-1,0)
    ).intersectObject(mesh)[0].point.y;
    const top=height(.16), mid=height(1.76), bottom=height(3.68);
    assert.ok(top>mid && mid>bottom);
    assert.ok(Math.abs(top-3.6)<.05 && Math.abs(bottom-1.07)<.16);
  }
  mesh.geometry.dispose();
  mesh.material.dispose();
  for(const [z,length,radius] of [[330,150,7],[400,150,7],[470,150,7],[566,290,8]]) {
    const pier=draft();
    southPier(pier,z,length);
    const g=pier.kit.geometry();
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    assert.ok(min.x>=-540 && max.x<=-540+length+.2);
    assert.ok(min.z>=z-radius-.2 && max.z<=z+radius+.2);
    g.dispose();
  }
});

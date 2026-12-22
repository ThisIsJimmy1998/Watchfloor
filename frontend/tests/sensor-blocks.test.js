import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {sceneryBlocks,captureIndex} from '../src/sensor-blocks.js';
import {setCurve} from '../src/earth-curve.js';

test('airfield blocks reuse transformed corners during pans and follow the frame and Earth drop',t=>{
  const geometry=new THREE.BufferGeometry(), positions=[], indices=[];
  // Interleave the four blocks so compaction must preserve both first
  // appearance and the order of triangles within each block.
  for (let i=0;i<2000;i++) for (const x of [2000,0,3000,1000]) {
    const k=positions.length/3;
    positions.push(x,0,-25,x+1,0,-25,x,1,-25);
    indices.push(k,k+2,k+1);
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial());
  mesh.userData.blockMetres=200;
  const update=sceneryBlocks(mesh);
  const original=THREE.Box3.prototype.applyMatrix4;
  let transforms=0;
  t.mock.method(THREE.Box3.prototype,'applyMatrix4',function(matrix){
    transforms++;
    return original.call(this,matrix);
  });
  t.after(()=>{setCurve();geometry.dispose();mesh.material.dispose()});
  function inspect(x,y,expected) {
    const camera=new THREE.OrthographicCamera(-550,550,3,-3,1,200);
    camera.position.set(x,y,0);
    camera.updateMatrixWorld();
    const lens=new THREE.Frustum().setFromProjectionMatrix(
      camera.projectionMatrix.multiply(camera.matrixWorldInverse));
    update(lens);
    const visible=expected.flatMap(block=>indices.filter((_,i)=>Math.floor(i/3)%4===block));
    assert.deepEqual(Array.from(geometry.index.array.subarray(0,geometry.drawRange.count)),visible);
  }
  mesh.position.x=100;
  mesh.updateMatrixWorld();
  inspect(1600,0,[0,3]);
  const first=transforms;
  inspect(100,0,[1]);
  inspect(100,-30,[]);
  setCurve(20100,0,1/12742000);
  inspect(100,-30,[1]);
  assert.equal(transforms,first,'a pan should not transform all eight corners again');
  setCurve();
  mesh.rotation.y=Math.PI;
  mesh.position.set(4100,0,-50);
  mesh.updateMatrixWorld();
  inspect(1100,0,[2]);
  assert.deepEqual(Array.from(captureIndex(geometry).array),indices);
  update(null);
  assert.deepEqual(Array.from(geometry.index.array),indices);
});

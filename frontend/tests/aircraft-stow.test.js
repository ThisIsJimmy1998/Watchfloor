import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {trafficAircraft} from '../src/traffic-aircraft.js';

const visitors=['F16','F22','F35','C17','E3','KC130'];

// Look through the actual exposed wheel and panel edges from the sides,
// above and below. A box corner can miss the rounded fuselage even on a good fit.
function extremes(mesh) {
  const p=mesh.geometry.attributes.position, v=new THREE.Vector3();
  const edges=[];
  for (const axis of ['x','y','z']) {
    const lo=new THREE.Vector3(Infinity,Infinity,Infinity), hi=lo.clone().negate();
    for (let i=0;i<p.count;i++) {
      v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
      if (v[axis]<lo[axis]) lo.copy(v);
      if (v[axis]>hi[axis]) hi.copy(v);
    }
    edges.push(lo,hi);
  }
  return edges;
}

for (const type of visitors) test(type+' stows all three legs inside the skin before hiding them',()=>{
  const a=trafficAircraft(type), body=a.group.getObjectByName('airframe');
  const ray=new THREE.Raycaster();
  try {
    for (const gear of [.02,.0011]) {
      a.update({gear,phase:'climb',pitch:8},100);
      a.group.updateMatrixWorld(true);
      assert.ok(a.gear.visible);
      for (const [i,leg] of a.gear.children.entries()) {
        const part=leg.children[0];
        for (const point of extremes(part)) for (const dir of [-1,1]) {
          for (const axis of ['y','z']) {
            ray.ray.origin.copy(point);
            ray.ray.origin[axis]+=dir*30;
            ray.ray.direction.set(0,0,0);
            ray.ray.direction[axis]=-dir;
            const hit=ray.intersectObject(body,false)[0];
            assert.ok(hit && hit.distance<29.99,
              'leg '+i+' exposed along '+dir+axis+' at '+gear+' extension, '+point.toArray());
          }
        }
      }
    }
    a.update({gear:0,phase:'climb'},101);
    assert.equal(a.gear.visible,false);
  } finally { a.dispose(); }
});

test('gear slides stay rigid, respect the illuminated hinge and rewind without accumulating travel',()=>{
  for (const type of visitors) {
    const a=trafficAircraft(type);
    try {
      const matrices=gear=>{
        a.update({phase:'climb',gear},12);
        a.group.updateMatrixWorld(true);
        return a.gear.children.map(joint=>joint.children[0].matrixWorld.clone());
      };
      const extended=matrices(1), folded=matrices(.002);
      const box=new THREE.Box3();
      for (const gear of [0,.1,.35,.6,.8,.9,1]) {
        for (const matrix of matrices(gear)) assert.ok(Math.abs(matrix.determinant()-1)<1e-6);
        assert.ok(box.setFromObject(a.gear.children[1],true).max.z<-.02,type);
        assert.ok(box.setFromObject(a.gear.children[2],true).min.z>.02,type);
        if (gear>=.8) assert.deepEqual(a.gear.children[0].position.toArray(),a.model.gear[0].pivot);
      }
      assert.deepEqual(matrices(1),extended);
      assert.deepEqual(matrices(.002),folded);
    } finally { a.dispose(); }
  }
});

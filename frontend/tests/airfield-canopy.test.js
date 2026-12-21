import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {apronShades} from '../src/airfield-canopy.js';
import {draft} from '../src/target-works.js';
import {rampModel} from '../src/ramp-aircraft.js';
import {encodeMesh} from '../src/unreal-camera.js';

for (const [kind,width,length,offset] of [['fighter',18,24,0],['lightFighter',13,17,2]]) {
  test(kind+' shade has a closed skin, seated columns and room for the parked airframe', () => {
    const bay = apronShades(new THREE.Group(),0)(draft(),0,0,width,length);
    const {geometry:g} = bay;
    g.computeBoundingBox();
    assert.equal(g.boundingBox.min.y,0);
    assert.ok(bay.castShadow && bay.receiveShadow);
    const {position:p,normal:n} = g.attributes;
    const native = Buffer.from(encodeMesh(g,bay.material));
    assert.equal(native.readUint32LE(4),p.count);
    assert.ok(native.length < 330000);
    const materials = new Set();
    const plane = rampModel(kind);
    plane.computeBoundingBox();
    const {min,max} = plane.boundingBox;
    // Aircraft +X points out of the bay along local +Z. Test the actual
    // airframe bounds, including fin tips and both wingtips, plus margin.
    const clear = new THREE.Box3(new THREE.Vector3(-max.z,0,min.x+offset),
      new THREE.Vector3(-min.z,max.y,max.x+offset)).expandByScalar(.45);
    assert.ok(clear.max.z < g.boundingBox.max.z && clear.min.z > g.boundingBox.min.z);
    const edges = new Set(), tri = new THREE.Triangle(), v = new THREE.Vector3();
    const key = i => v.fromBufferAttribute(p,i).toArray().join(',');
    for (let i=0; i<p.count; i+=3) {
      tri.setFromAttributeAndIndices(p,i,i+1,i+2);
      assert.ok(!clear.intersectsTriangle(tri),'truss or column inside the aircraft clearance');
      assert.ok(tri.getArea() > 1e-6 && Math.abs(v.fromBufferAttribute(n,i).length()-1) < 1e-5);
      const byte = 12+24*i;
      materials.add(native[byte+15]+'/'+native[byte+19]);
      for (let j=0; j<3; j++) {
        const edge = key(i+j)+'/'+key(i+(j+1)%3);
        assert.ok(!edges.has(edge),'duplicate face or reversed join');
        edges.add(edge);
      }
    }
    for (const edge of edges) assert.ok(edges.has(edge.split('/').reverse().join('/')),'open seam');
    assert.ok(materials.size>=4,'preserve separate radar and heat returns');
    // Walk upward through each column just off axis to avoid hitting a
    // shared edge. There must be solid material all the way to the cover.
    const cross = new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
    for (const x of [-width/2,width/2]) for (const z of [-length/2,0,length/2]) {
      const ray = new THREE.Raycaster(new THREE.Vector3(x+.012,-1,z+.027),new THREE.Vector3(0,1,0));
      let inside = 0, height = 0;
      for (const {point,face} of ray.intersectObject(cross)) {
        if (!inside) assert.ok(point.y-height < .001,'daylight between a post and its roof');
        inside -= Math.sign(face.normal.y);
        height = point.y;
      }
      assert.equal(inside,0);
      assert.ok(height>6.4);
    }
    cross.material.dispose();
  });
}

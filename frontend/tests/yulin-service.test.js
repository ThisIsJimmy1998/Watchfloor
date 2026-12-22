import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {floatDock, southPier} from '../src/yulin-service.js';
import {serviceBasin} from '../src/yulin-harbour.js';
import {eastSite, STANDS} from '../src/yulin-plan.js';
import {draft} from '../src/target-works.js';

test('service quays share their fittings and end at the same deck edge in both views', () => {
  const points = new THREE.Vector3(), matrix = new THREE.Matrix4();
  const near = (a,b) => assert.ok(Math.abs(a-b)<.01, a+' differs from '+b);
  for (const point of [STANDS.AMPHIB.point, STANDS.SORTIE.point]) {
    const site = eastSite(point), group = new THREE.Group(), d = draft({settle: site});
    const home = p => { const q = site.undo(p.x, p.z); assert.equal(q?.name, 'service'); return p.set(q.x, p.y, q.z); };
    d.streetTree = () => {};
    serviceBasin(group, d, site);
    const fittings = group.getObjectByName('service pier fittings');
    assert.ok(fittings.isInstancedMesh && !fittings.geometry.userData.shared);
    assert.equal(fittings.count,5);
    const position = fittings.geometry.attributes.position;
    for (const [i, end] of [112,73,96,69,106].entries()) {
      const x = 925+80*i;
      fittings.getMatrixAt(i,matrix);
      home(points.set(0,0,0).applyMatrix4(matrix));
      near(points.x,x);
      near(points.y,3.35);
      near(points.z,-135);
      let far = -Infinity;
      for (let j=0;j<position.count;j++) {
        home(points.fromBufferAttribute(position,j).applyMatrix4(matrix));
        assert.ok(Math.abs(points.x-x)<9, 'fittings stay clear of the adjacent mooring');
        far = Math.max(far,points.z);
      }
      assert.ok(Math.abs(far-end) < .25, "head hardware meets the end of the deck");
    }
  }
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

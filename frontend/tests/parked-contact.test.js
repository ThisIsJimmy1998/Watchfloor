import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {FIELDS} from '../src/blue-bases.js';
import {buildBaseScene} from '../src/scenes-blue.js';
import {bayAirport} from '../src/subic-airport.js';
import {lightsOf} from '../src/coastal-lighting.js';
import {draft} from '../src/target-works.js';

test('Subic nose wheels clear the stop bars and both apron levels receive tyre shadows',()=>{
  const lights=lightsOf(), slab=draft({lights}), site=new THREE.Group();
  bayAirport(site,slab,lights,[]);
  const works=slab.build(site,3.02), apron=works.children[0];
  site.updateMatrixWorld(true);
  const shadows=works.getObjectByName('stain/grime');
  const tyre=new THREE.Vector3(), pose=new THREE.Matrix4(), ray=new THREE.Raycaster();
  let contacts=0;
  for (const row of site.getObjectByName('ramp aircraft').children) {
    for (let i=0;i<row.count;i++) {
      row.getMatrixAt(i,pose);
      for (const [x,z] of row.geometry.userData.tyres) {
        tyre.set(x,0,z).applyMatrix4(pose);
        ray.ray.origin.copy(tyre).y+=.1;
        ray.ray.direction.set(0,-1,0);
        const paint=ray.intersectObject(apron,false)[0];
        assert.ok(paint && paint.distance>=.0999 && paint.distance<.121,row.name);
        const patch=ray.intersectObject(shadows,false)[0];
        assert.ok(patch && Math.abs(patch.distance-.086)<.0001,row.name);
        contacts++;
      }
    }
  }
  assert.equal(contacts,30);
});

for (const [base, aircraft, tyres] of [['ANDERSEN',22,150], ['BASA',11,50], ['BAUTISTA',11,54]]) {
  test(base + ' parks every tyre over a single contact patch', t => {
    const {surface} = FIELDS[base];
    const scene = buildBaseScene({base, lat:12, lon:120, extent_m:base === 'ANDERSEN' ? 16000 : 7000});
    t.after(() => scene.dispose());
    scene.group.updateMatrixWorld(true);
    const centres = [], repeats = new Map(), point = new THREE.Vector3();
    let treadTriangles = 0;
    scene.group.traverse(o => {
      if (o.name !== 'stain/grime' && o.name !== 'stain/rubber') return;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
        if (Math.abs(point.y - surface - .014) > .0001) continue;
        if (o.name === 'stain/rubber') {
          if (i % 3 === 0) treadTriangles++;
          continue;
        }
        // Only a round stain's centre belongs to more than two triangles.
        const key = [point.x,point.z].join(',');
        const count = (repeats.get(key) || 0) + 1;
        repeats.set(key,count);
        if (count === 3) centres.push(point.clone());
      }
    });
    assert.equal(centres.length,tyres);
    assert.equal(treadTriangles,4*tyres);
    const fleet = scene.group.getObjectByName('ramp aircraft');
    assert.equal(fleet.children.reduce((n,m) => n + m.count,0),aircraft);
    const matrix = new THREE.Matrix4();
    // Check the actual tread vertices, independently of gear specifications.
    for (const mesh of fleet.children) for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i,matrix);
      matrix.premultiply(mesh.matrixWorld);
      const p = mesh.geometry.attributes.position;
      for (let j = 0; j < p.count; j++) {
        if (Math.abs(p.getY(j)) > .0001) continue;
        point.fromBufferAttribute(p,j).applyMatrix4(matrix);
        assert.ok(Math.abs(point.y-surface) < .0001);
        const index = centres.findIndex(c => Math.hypot(c.x-point.x,c.z-point.z) < .12);
        if (index !== -1) centres.splice(index,1);
      }
    }
    assert.equal(centres.length,0);
  });
}

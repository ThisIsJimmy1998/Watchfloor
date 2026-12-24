import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {islandPlaces,laUnion} from '../src/country-places.js';
import {buildIslandScene} from '../src/scenes-batanes.js';
import {buildCoastTown,strandAt} from '../src/scenes-la-union.js';

function fittings(scene,name,count) {
  const row=scene.group.getObjectByName(name);
  assert.equal(row.count,count);
  assert.ok(row.geometry.index.count/3 < 6000);
  assert.ok(row.instanceMatrix.array.every(Number.isFinite));
  assert.ok(row.userData.siteDetail && row.parent.updateRamp);
  return row;
}

test('parish and keeper entrances follow their respective islands and foundations',()=>{
  for(const place of islandPlaces()) {
    const scene=buildIslandScene(place);
    try {
      if(place.island!=='MAVULIS') {
        const row=fittings(scene,'Island parish masonry',1);
        const [x,y,z]=row.instanceMatrix.array.slice(12,15);
        const [u,h,v]=place.island==='BATAN'?[0,3.02,0]:[727.73,42,-1779.14];
        assert.ok(Math.hypot(x-u,y-h,z-v)<.01);
        assert.ok(row.geometry.boundingBox.max.z < -22);
      }
      if(place.island!=='ITBAYAT') {
        const row=fittings(scene,'Keeper entrance',1);
        const [x,y,z]=row.instanceMatrix.array.slice(12,15);
        const [u,h,v,r]=place.island==='BATAN'?[-185,3.02,-845,3.4]:[0,36,0,2.38];
        assert.ok(Math.abs(Math.hypot(x-u,z-v)-r)<.001 && Math.abs(y-h)<.001);
        assert.ok(row.geometry.boundingBox.max.z < 4.6);
      }
    } finally { scene.dispose(); }
  }
});

test('market stalls clear each neighbouring canopy and the pier access lane',()=>{
  const scene=buildCoastTown(laUnion);
  try {
    const row=fittings(scene,'Fish landing stalls',14);
    const frame=new THREE.Matrix4().makeRotationY(Math.atan((strandAt(-915)-strandAt(-1005))/90))
      .setPosition(strandAt(-960),3.02,-960).invert();
    const stalls=[];
    for(let i=0;i<row.count;i++) {
      const m=new THREE.Matrix4();
      row.getMatrixAt(i,m);
      const box=row.geometry.boundingBox.clone().applyMatrix4(m.premultiply(frame));
      assert.ok(box.min.z>18 || box.max.z< -18);
      assert.ok(box.min.x> -8 && box.max.x< -3.5);
      assert.ok(!stalls.some(other=>box.intersectsBox(other)));
      stalls.push(box);
    }
  } finally { scene.dispose(); }
});

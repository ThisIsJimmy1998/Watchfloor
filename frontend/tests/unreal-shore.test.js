import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {buildTargetScene} from '../src/target-scenes.js';
import {layIsland,SITES,toSite} from '../src/scenes-reef.js';
import {onIsland} from '../src/reef-plan.js';
import {shoal,SCARBOROUGH} from '../src/scenes-sea.js';
import {headland,reefBed,shoreline} from '../src/unreal-shore.js';
import {setCurve} from '../src/earth-curve.js';

function view(group,x,z,width) {
  const half=width/2;
  const lens=new THREE.OrthographicCamera(-half,half,half,-half,.1,200000);
  lens.position.set(x,10000,z);
  lens.up.set(0,0,-1);
  lens.lookAt(x,0,z);
  lens.updateMatrixWorld(true);
  group.updateMatrixWorld(true);
  const vp=new THREE.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse);
  return shoreline([{entry:{scn:{group}}}],vp,new THREE.Frustum().setFromProjectionMatrix(vp),960);
}
const poses=items=>items.map(({id,m})=>[id,...m.map(v=>+v.toFixed(5))]);

test('Fiery Cross follows one exposed perimeter, with the harbour quays and buried edges left clear',()=>{
  const a=new THREE.Group(), b=new THREE.Group();
  layIsland(a,'RADARS');
  layIsland(b,'FIGHTERS');
  a.position.set(SITES.RADARS[0],0,SITES.RADARS[1]);
  for (const [x,z] of [toSite(onIsland([1000,-118])),toSite(onIsland([-1100,-176])),toSite(onIsland([-300,841])),toSite(onIsland([1000,934])),toSite(onIsland([1818,300]))]) {
    const local=view(a,x,z,84);
    assert(local.length>=2);
    assert.deepEqual(poses(local),poses(view(b,x,z,84)));
  }
  for (const p of [onIsland([1000,252]),[1000,-262],[822,-310],onIsland([652,500])]) {
    assert.equal(view(b,...toSite(p),35).length,0);
  }
  for (const patch of view(b,...toSite(onIsland([1000,-118])),120)) {
    const m=new THREE.Matrix4().fromArray(patch.m);
    // The crest must stand on the landward side of the seaward face.
    const normal=new THREE.Vector3(0,0,1).transformDirection(m);
    const [x,z]=toSite(onIsland([1000,-117])), [u,v]=toSite(onIsland([1000,-118]));
    assert(normal.x*(x-u)+normal.z*(z-v)>.9999);
  }
});

test('all eleven dry patches stand in the same place from either shoal PIR and a shared scene adds none',()=>{
  const a=new THREE.Group(), b=new THREE.Group(), guest=new THREE.Group();
  shoal(a,'DREDGE',false); shoal(b,'MILITIA',false); shoal(guest,'DREDGE',true);
  const {x,z}=SCARBOROUGH.sites.MILITIA;
  b.position.set(x,0,z);
  assert.equal(view(guest,906,-329,80).length,0);
  const land=SCARBOROUGH.records.lands.filter(l=>l.kind==='rock');
  assert.equal(land.length,11);
  for (const {points} of land) {
    const [u,v]=points[0], local=view(a,u,v,100);
    assert.equal(local.length,9);
    assert.equal(new Set(local.map(p=>p.id)).size,3);
    assert.deepEqual(poses(local),poses(view(b,u,v,100)));
  }
});

test('fine limestone shading preserves the original bed, sensor channels and chart',()=>{
  const scene=buildTargetScene({id:'PIR-1',key:'DREDGE',extent_m:2400,variant:'true'});
  try {
    const {lands}=scene.group.userData.ground;
    for (const land of lands.filter(l=>l.kind==='rock')) {
      const original=land.mesh.geometry, a=original.attributes.position.array;
      const copy=a.slice(), bed=reefBed(land);
      assert.equal(reefBed(land),bed);
      assert.equal(bed.index.count,original.index.count*64);
      assert.deepEqual(bed.attributes.position.array.slice(0,a.length),copy);
      assert.deepEqual(a,copy);
      assert(!original.attributes.color);
      for (let i=0; i<bed.attributes.tone.count; i+=61) {
        assert(Math.abs(bed.attributes.tone.getX(i)-land.sar)<1e-6);
        assert(Math.abs(bed.attributes.tone.getY(i)-land.ir)<1e-6);
      }
    }
  } finally { scene.dispose(); }
});

test('shore culling is deterministic and a partial basalt batch leaves every proxy enabled',()=>{
  const root=new THREE.Group(), batch=new THREE.InstancedMesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial(),100);
  root.add(batch);
  for (let i=0; i<100; i++) headland(root,i%3,new THREE.Matrix4().makeTranslation(i*3,2,0),batch);
  const wide=view(root,150,0,410);
  assert.equal(wide.length,80);
  assert(wide.every(p=>!p.model));
  assert(wide.reduce((n,p)=>n+p.n,0)<=490000);
  const narrow=view(root,120,0,20);
  assert.equal(narrow[0].m[12],120);
  assert(narrow.every(p=>p.model===batch));
  assert.deepEqual(poses(wide),poses(view(root,150,0,410)));
  try {
    setCurve(0,0,1/12800000);
    assert(Math.abs(view(root,120,0,20)[0].m[13]-(2-120**2/12800000))<1e-8);
  } finally { setCurve(); }
  assert.equal(view(root,120,0,12000).length,0);
});

test('every authored shore mesh fits its native draw allowance and culling volume',()=>{
  for (const [family,limit,radius,radar,heat] of [['riprap',10400,17],['coral',14800,5.3],['headland',3900,1.8],
    ['wrack',5800,4.1,.25,.56],['shingle',9100,4.6,.35,.54],['spinifex',6100,3.3,.36,.49]]) {
    for (const variant of 'abc') {
      const path=new URL('../../Unreal/Content/Models/'+family+'_'+variant+'.wfr',import.meta.url);
      const buffer=readFileSync(path), vertices=buffer.readUInt32LE(4), indices=buffer.readUInt32LE(8);
      assert.equal(buffer.toString('ascii',0,4),'WFR1');
      assert(vertices>3000 && vertices<=limit);
      assert.equal(buffer.length,12+vertices*24+indices*4);
      for (let i=0, at=12; i<vertices; ++i,at+=24) {
        assert(Math.hypot(buffer.readFloatLE(at),buffer.readFloatLE(at+4),buffer.readFloatLE(at+8))<radius);
        if (radar!==undefined) {
          assert.equal(buffer[at+15],Math.round(255*radar));
          assert.equal(buffer[at+19],Math.round(255*heat));
        }
      }
    }
  }
});

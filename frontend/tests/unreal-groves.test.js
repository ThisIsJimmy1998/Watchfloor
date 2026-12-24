import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {readFileSync} from 'node:fs';
import {setCanopyWind} from '../src/tree-wind.js';
import {setCurve} from '../src/earth-curve.js';
import {crownMotion,maskedCrowns,prepareGroves,visibleGroves} from '../src/unreal-groves.js';
import {buildTargetScene} from '../src/target-scenes.js';

function sample(group,x,z,width) {
  const cam=new THREE.OrthographicCamera(-width/2,width/2,width/2,-width/2,1,200000);
  cam.position.set(x,80000,z);
  cam.up.set(0,0,-1);
  cam.lookAt(x,0,z);
  cam.updateMatrixWorld(true);
  group.updateMatrixWorld(true);
  const vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  return visibleGroves([{entry:{scn:{group}}}],vp,new THREE.Frustum().setFromProjectionMatrix(vp),960);
}

test('a native stand keeps its source poses and only masks selected roots after a block reorders',()=>{
  const group=new THREE.Group();
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('wfLeafUV',new THREE.Float32BufferAttribute([0,1],2));
  const mesh=new THREE.InstancedMesh(geom,new THREE.MeshBasicMaterial(),3);
  mesh.name='boulevard palms';
  const m=new THREE.Matrix4(), tint=new THREE.Color();
  for (let i=0; i<3; i++) {
    mesh.setMatrixAt(i,m.makeScale(10,10,10).setPosition(32*i,3,9));
    mesh.setColorAt(i,tint.setRGB(.75,1,.5));
  }
  group.add(mesh); prepareGroves(group);
  const narrow=sample(group,32,9,22);
  assert.equal(narrow.length,1);
  const [plant]=narrow;
  assert.deepEqual(plant.m.slice(12,15),[32,3,9]);
  assert.equal(plant.m[0],1);
  assert.deepEqual(plant.crown,[.75,1,.5,0,0,0,0,0]);
  const material=maskedCrowns(mesh,new Set([plant.rootKey]));
  const shader={uniforms:{},vertexShader:'#include <project_vertex>'};
  material.onBeforeCompile(shader);
  material.onBeforeRender();
  const mask=shader.uniforms.wfNativeTrees.value;
  assert.deepEqual([...mask.image.data.slice(0,3)],[0,255,0]);
  assert.notEqual(mesh.material,material);
  mesh.getMatrixAt(1,m); mesh.setMatrixAt(0,m);
  mesh.getMatrixAt(2,m); mesh.setMatrixAt(1,m);
  mesh.instanceMatrix.needsUpdate=true;
  mesh.count=2;
  material.onBeforeRender();
  assert.deepEqual([...mask.image.data.slice(0,2)],[255,0]);
  assert.deepEqual(sample(group,32,9,22),narrow);
  assert.equal(sample(group,0,9,22).length,1);
  assert.equal(sample(group,32,9,2500).length,0);
  // The survey claims the centre root after prepareGroves captured it.
  mesh.userData.instanceView={scale:(x,z)=>x===32 && z===9 ? 0 : 1};
  assert.equal(sample(group,32,9,22).length,0);
  assert.equal(sample(group,0,9,22).length,1);
  let freed=false;
  mask.addEventListener('dispose',()=>{freed=true;});
  mesh.dispose();
  assert(freed);
});

test('wind follows watch time and district coordinates, with zero movement for a held camera',()=>{
  const pose=new THREE.Matrix4().makeScale(9,12,10).setPosition(38,5,-173);
  const identity=new THREE.Matrix4().elements, breeze={x:3,z:4,speed:17};
  const at=t=>crownMotion(pose.elements,identity,setCanopyWind(breeze,t,true));
  try {
    const initial=at(44);
    assert.equal(initial.length,5);
    assert(initial.every(Number.isFinite));
    assert(initial[0]>0 && initial[1]>0);
    assert.notDeepEqual(at(46),initial);
    assert.deepEqual(at(164),initial);
    const shift=new THREE.Matrix4().makeTranslation(1277,0,2408);
    const moved=pose.clone().premultiply(shift);
    assert.deepEqual(crownMotion(moved.elements,shift.elements),initial);
    setCanopyWind(breeze,44,false);
    assert.deepEqual(crownMotion(pose.elements,identity),[0,0,0,0,0]);
  } finally { setCanopyWind(null,0,false); }
});

test('Bashi selection preserves roots under curvature and respects the frame budget',()=>{
  const s=buildTargetScene({id:'PIR-6',key:'BARRIER',extent_m:3200,variant:'true'});
  try {
    prepareGroves(s.group);
    const close=sample(s.group,1352,926,85);
    assert(close.some(p=>p.id.startsWith('coco_')));
    assert(close.some(p=>p.id.startsWith('thicket_')));
    assert(close.some(p=>p.id.startsWith('talisay_')));
    const wide=sample(s.group,1450,900,340);
    assert(wide.length<=64 && wide.length>30);
    assert(wide.reduce((total,p)=>total+p.n,0)<=410000);
    setCurve(0,0,1/12800000);
    const curved=sample(s.group,1352,926,85);
    for (const a of curved) {
      const b=close.find(p=>p.batch===a.batch && p.rootKey===a.rootKey);
      assert.equal(a.id,b.id);
      const [x,y,z]=a.m.slice(12);
      assert(Math.abs(b.m[13]-y-(x*x+z*z)/12800000)<1e-6);
    }
    setCurve();
    assert.deepEqual(sample(s.group,1352,926,85),close);
  } finally { setCurve(); s.dispose(); }
});

test('all nine plant meshes stay inside the culling spheres and preserve the tree sensor tones',()=>{
  for (const [family,centre,radius,limit,tone] of [
    ['coco',6,7,10000,.42],['talisay',5,7,8800,.42],['thicket',3,4.4,7000,.39],
  ]) {
    for (const variant of 'abc') {
      const path=new URL('../../Unreal/Content/Models/'+family+'_'+variant+'.wfr',import.meta.url);
      const data=readFileSync(path), vertices=data.readUInt32LE(4);
      assert.equal(data.toString('ascii',0,4),'WFR1');
      assert(vertices>6000 && vertices<=limit);
      assert.equal(data.length,12+24*vertices+4*data.readUInt32LE(8));
      for (let i=0, pos=12; i<vertices; ++i,pos+=24) {
        assert(Math.hypot(data.readFloatLE(pos),data.readFloatLE(pos+4)-centre,data.readFloatLE(pos+8))<radius);
        assert.equal(data[pos+15],Math.round(255*tone));
        assert.equal(data[pos+19],Math.round(255*tone));
      }
    }
  }
});

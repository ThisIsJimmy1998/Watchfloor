import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {rampMesh, rampModel} from '../src/ramp-aircraft.js';
import {addRampRow, rampDetail} from '../src/aircraft-lod.js';
import {trafficAircraft} from '../src/traffic-aircraft.js';

function setup() {
  const scene=new THREE.Scene(), sun=new THREE.DirectionalLight();
  scene.add(sun,sun.target);
  sun.position.set(-100,15,0);
  sun.castShadow=true;
  // Only the shadow of the near jet reaches this 10 degree crop.
  const ramp=rampMesh([-23,0,190].map((x,i)=>({kind:'fighter',x,z:i ? -1200 : -95,heading:90})),0);
  scene.add(ramp);
  scene.updateMatrixWorld(true);
  const camera=new THREE.PerspectiveCamera(10,1,.01,5000);
  function aim(x,fov=10) {
    camera.position.set(x,2,0);
    camera.fov=fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  aim(0);
  return {scene,sun,ramp,camera,aim,mesh:ramp.children[0]};
}

test('a shadow-only stand cannot change the visible fighter between colour and range passes',()=>{
  const {sun,ramp,camera,mesh}=setup();
  ramp.update(camera);
  assert.equal(mesh.count,2);
  const colour=mesh.geometry;
  sun.castShadow=false;
  ramp.update(camera);
  assert.equal(mesh.count,1);
  assert.ok(mesh.geometry===colour);
  sun.castShadow=true;
  ramp.update(camera);
  assert.equal(mesh.count,2);
  assert.ok(mesh.geometry===colour);
});

test('an offscreen moving airframe casts the same shadow after a zoom or rewind',()=>{
  const {scene,camera,aim}=setup();
  const a=trafficAircraft('F22'), body=a.group.getObjectByName('airframe');
  scene.add(a.group);
  a.group.position.set(-23,0,-95);
  a.update({phase:'taxi',ground:true},0);
  a.group.updateMatrixWorld();
  function sample(x,fov) {
    aim(x,fov);
    a.group.update(camera);
    return body.geometry;
  }
  try {
    assert.ok(sample(-23,10)===a.model.body);
    const narrow=sample(0,10);
    const wide=sample(-23,150);
    assert.ok(wide!==narrow);
    assert.ok(sample(0,10)===narrow);
    assert.ok(sample(-23,150)===wide);
  } finally { a.dispose(); }
});

test('a native ramp sample sees current direct placements and detail before the local draw',()=>{
  const {scene,ramp,camera,aim,mesh}=setup();
  function sample() {
    const direct=[];
    ramp.updateRamp(camera,(part,matrix)=>{
      assert.equal(part,mesh);
      assert.ok(part.visible);
      direct.push([matrix.elements[12],part.geometry]);
    });
    for (const [,geometry] of direct) assert.ok(geometry===mesh.geometry);
    return direct.map(([x])=>x);
  }
  aim(-250,1);
  ramp.update(camera);
  assert.equal(mesh.visible,false);
  aim(0);
  assert.deepEqual(sample(),[0]);
  assert.equal(mesh.count,2,'keep the shadow caster packed for the renderer');
  assert.ok(mesh.geometry!==rampModel('fighter'));
  aim(-23,1);
  assert.deepEqual(sample(),[-23]);
  assert.ok(mesh.geometry===rampModel('fighter'));
  aim(0,60);
  assert.deepEqual(sample(),[-23,0,190]);
  const version=mesh.instanceMatrix.version;
  ramp.update(camera);
  assert.equal(mesh.instanceMatrix.version,version);
  for (const hidden of [scene,ramp]) {
    hidden.visible=false;
    assert.deepEqual(sample(),[]);
    hidden.visible=true;
  }
  assert.deepEqual(sample(),[-23,0,190]);
});

test('a rotated ramp supplies local bay matrices matching its packed rows on either side of the detail cut',()=>{
  const ramp=rampMesh([
    {kind:'fighter',x:4,z:-2,heading:30,offsetY:.2},
    {kind:'fighter',x:-17,z:9,heading:60},
    {kind:'lightFighter',x:11,z:10,heading:240}
  ],188);
  ramp.position.set(710,0,320);
  ramp.rotation.y=.45;
  ramp.updateMatrixWorld(true);
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,2000);
  camera.position.set(710,190,1020);
  camera.updateMatrixWorld();
  const radius=rampModel('fighter').boundingSphere.radius;
  const packed=new THREE.Matrix4();
  for (const size of [.1339,.1341,.1339]) {
    camera.zoom=size/radius;
    camera.updateProjectionMatrix();
    const counts=new Map();
    ramp.updateRamp(camera,(mesh,bay)=>{
      const index=counts.get(mesh) || 0;
      mesh.getMatrixAt(index,packed);
      assert.deepEqual(packed.elements,bay.elements.map(Math.fround));
      counts.set(mesh,index+1);
    });
    assert.deepEqual([...counts.values()],[2,1]);
    assert.equal(ramp.children[0].geometry===rampModel('fighter'),size>.134);
  }
});

test('a turn can interrupt idle ramp preparation without changing poses, colour or range geometry',()=>{
  // Use a private source so the other tests cannot prefill this cache.
  const ramp=new THREE.LOD(), camera=new THREE.PerspectiveCamera(70,1,.1,5000), jobs=[];
  const starting=rampModel('fighter').clone();
  const row=addRampRow(ramp,starting,new THREE.MeshBasicMaterial(),'row',[new THREE.Matrix4().makeTranslation(0,0,-1200)]);
  rampDetail(ramp,[row]);
  ramp.updateMatrixWorld();
  const {mesh}=row, placements=mesh.instanceMatrix.array.slice();
  ramp.prepareRamp(jobs);
  assert.equal(jobs.length,2);
  assert.equal(jobs[0](),false);
  assert.equal(mesh.geometry,starting);
  assert.deepEqual(mesh.instanceMatrix.array,placements);
  ramp.update(camera);
  const wide=mesh.geometry;
  assert.notEqual(wide,starting);
  assert.equal(jobs[0](),true);
  while(!jobs[1]()) assert.equal(mesh.geometry,wide);
  ramp.updateRamp(camera, part=>assert.equal(part.geometry,wide));
  const revisit=[];
  ramp.prepareRamp(revisit);
  assert.deepEqual(revisit,[]);
  camera.fov=1;
  camera.updateProjectionMatrix();
  ramp.update(camera);
  assert.equal(mesh.geometry,starting);
  camera.fov=70;
  camera.updateProjectionMatrix();
  ramp.update(camera);
  assert.equal(mesh.geometry,wide);
});

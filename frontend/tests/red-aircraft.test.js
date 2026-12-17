import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {redAircraft} from '../src/red-aircraft.js';
import {COAT} from '../src/aircraft-finish.js';

const types=['MALE','HALE','PATROL'], flight={ground:false,phase:'airborne',gear:0};

function checkShape(g) {
  const {position:p,normal:n,color,tone,coat}=g.attributes;
  assert.equal(color.itemSize,3);
  assert.equal(tone.itemSize,2);
  assert.equal(coat.itemSize,1);
  assert.ok(g.userData.shared);
  for(const a of Object.values(g.attributes)) {
    assert.equal(a.count,p.count);
    assert.ok(a.array.every(Number.isFinite));
  }
  const a=new THREE.Vector3(), b=a.clone(), c=a.clone(), v=a.clone();
  const order=g.index.array;
  for(let i=0;i<order.length;i+=3) {
    a.fromBufferAttribute(p,order[i]);
    b.fromBufferAttribute(p,order[i+1]).sub(a);
    c.fromBufferAttribute(p,order[i+2]).sub(a);
    const face=b.cross(c).normalize();
    for(let j=i;j<i+3;j++) {
      assert.ok(face.dot(v.fromBufferAttribute(n,order[j]))>0,'corner turned inside the skin');
    }
  }
}

test('flybys have distinct closed-up profiles, finite surfaces and bounded foreground detail',()=>{
  for(const type of types) {
    const a=redAircraft(type), {body,rotor,length,span}=a.model;
    checkShape(body);
    if(rotor) checkShape(rotor);
    assert.ok((body.index.count+(rotor?.index.count||0))/3<=23_000);
    assert.equal(a.group.rotation.order,'ZYX');
    assert.ok(body.boundingBox.min.y>1,'the wheels are stowed');
    if(type==='PATROL') assert.ok(span<length);
    if(type==='MALE') assert.ok(length<span&&span<2*length);
    if(type==='HALE') assert.ok(span>2*length);
    a.dispose();
  }
});

test('every moving navigation light sits on a glass lens',()=>{
  for(const type of types) {
    const a=redAircraft(type), {body,lamps}=a.model;
    const {position:p,coat}=body.attributes;
    const sample=new THREE.Vector3();
    const [tip,tail,crown]=lamps;
    for(const point of [tip,[tip[0],tip[1],-tip[2]],tail,crown]) {
      const centre=new THREE.Vector3(...point);
      let distance=Infinity;
      for(let j=0;j<p.count;j++) if(coat.getX(j)===COAT.glass) {
        distance=Math.min(distance,sample.fromBufferAttribute(p,j).distanceTo(centre));
      }
      assert.ok(distance<.025,type+' lens is fitted to the skin');
    }
    a.dispose();
  }
});

test('independent watch poses leave the scene transform and shared airframes intact',()=>{
  for(const type of types) {
    const a=redAircraft(type), b=redAircraft(type);
    assert.equal(a.model,b.model);
    a.group.position.set(5,7,-2);
    a.group.rotation.set(.2,.4,.1);
    const pos=a.group.position.clone(), rot=a.group.rotation.clone();
    const lights=a.group.getObjectByName('aircraft lights'), peer=b.group.getObjectByName('aircraft lights');
    assert.notEqual(lights.geometry,peer.geometry);
    const moving=type==='MALE'?'propeller exposure':'duct fan';
    function at(t) {
      a.update(flight,t);
      return [a.group.getObjectByName(moving)?.rotation.x,...lights.geometry.attributes.size.array];
    }
    b.update(flight,.2);
    const stable=peer.geometry.attributes.size.array.slice();
    const pose=at(.05);
    assert.notDeepEqual(at(.65),pose);
    assert.deepEqual(at(.05),pose);
    assert.deepEqual(a.group.position,pos);
    assert.ok(a.group.rotation.equals(rot));
    assert.deepEqual(peer.geometry.attributes.size.array,stable);
    assert.equal(!!a.group.getObjectByName(moving),type!=='PATROL');
    let released=0;
    const cleanup=()=>released++;
    for(const item of [lights.geometry,lights.material,a.model.body]) item.addEventListener('dispose',cleanup);
    a.dispose();
    assert.equal(released,2);
    a.model.body.removeEventListener('dispose',cleanup);
    b.dispose();
  }
});

test('flybys retain the full contour when a distant camera zooms in',()=>{
  for(const type of types) {
    const a=redAircraft(type), camera=new THREE.PerspectiveCamera(51,1.6,.1,6000);
    a.update(flight,.44);
    a.group.updateMatrixWorld(true);
    const mesh=a.group.getObjectByName('airframe'), original=mesh.geometry;
    camera.position.set(0,26,2800);
    camera.lookAt(0,2,0);
    camera.updateMatrixWorld(true);
    a.group.update(camera);
    assert.ok(mesh.geometry.index.count<original.index.count*.61);
    camera.zoom=58;
    camera.updateProjectionMatrix();
    a.group.update(camera);
    assert.equal(mesh.geometry,original);
    a.dispose();
  }
});

test('the pusher clears the tail bridge and the high wing leaves its fan visible',()=>{
  for(const type of ['MALE','HALE']) {
    const a=redAircraft(type);
    a.update(flight,1);
    a.group.updateMatrixWorld(true);
    const mesh=a.group.getObjectByName('airframe');
    const [x,y,z]=a.model.hub||a.model.fan;
    const ray=new THREE.Raycaster();
    ray.far=type==='MALE' ? .24:4;
    const direction=new THREE.Vector3(1,0,0);
    for(let j=0;j<64;j++) {
      const angle=Math.PI*j/32;
      for(const r of type==='MALE' ? [.29,.97,1.345] : [.2,.414]) {
        ray.set(new THREE.Vector3(x-(type==='MALE' ? .12:0),y+r*Math.cos(angle),z+r*Math.sin(angle)),direction);
        assert.equal(ray.intersectObject(mesh,false).length,0,type);
      }
    }
    a.dispose();
  }
});

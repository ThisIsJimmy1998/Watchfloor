import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildHull} from '../src/harbor-models.js';
import {fleet,galleryLight} from '../src/harbor.js';
import {createOcean} from '../src/ocean.js';
import {detailedModel,updateDetailedModel} from '../src/models.js';

test('sunrise and sunset light opposite sides and share the sky and sea direction with the shadows',()=>{
  const [sunset,day,night,cloudy,dawn]=[0,1,2,3,4].map(galleryLight);
  assert.deepEqual([sunset,day,night,cloudy,dawn].map(l=>l.name),['sunset','day','night','overcast','sunrise']);
  assert.ok(dawn.sun.dot(sunset.sun)<-.8 && sunset.sun.y>0 && dawn.sun.y>sunset.sun.y);
  assert.ok(day.sun.y>.6 && night.sun.y<0 && night.keyDirection.y>0);
  assert.ok(new THREE.Color(dawn.color).b>new THREE.Color(sunset.color).b);
  const scene=new THREE.Scene(), draw=createOcean(scene), camera=new THREE.PerspectiveCamera();
  const water=fleet(new THREE.Scene()).portrait('onyx',1);
  for(const look of [sunset,day,cloudy,dawn,galleryLight(0)]){
    draw(water,camera,look.sun,12340,true,look.climate);
    for(const mesh of scene.children){
      const direction=mesh.material.uniforms.sun.value.clone().applyQuaternion(mesh.quaternion);
      assert.ok(direction.distanceTo(look.keyDirection)<1e-10);
    }
  }
  assert.deepEqual(galleryLight(0),sunset);
});

test('gallery meshes have finite geometry, working paint materials and waterlines',()=>{
  for(const name of ['onyx','ember']){
    const hull=buildHull(name);
    const bounds=new THREE.Box3().setFromObject(hull);
    assert.equal(bounds.min.x,-4);assert.equal(bounds.max.x,4);
    assert(bounds.min.y<0&&bounds.max.y>1.4);
    assert.equal(hull.children.length,2);
    for(const child of hull.children){
      const {attributes,index}=child.geometry;
      for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite));
      assert(index.array.every(i=>i<attributes.position.count));
    }
    const paint=hull.getObjectByName('Painted metal').material;
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    paint.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/float steelNoise/);
    assert.equal(shader.uniforms.mainDeck.value,hull.userData.deckHeight);
    assert(shader.uniforms.mainDeck.value>0);
  }
});

test('longitudinal paint joins are smooth on both sides, while deck and transom stay sharp',()=>{
  for(const [type,tint] of [['onyx',0x859398],['ember',0xb1bcca]]){
    const hull=buildHull(type);
    const mesh=hull.getObjectByName('Painted metal').geometry;
    const {position,normal,color}=mesh.attributes;
    assert.ok(position.count<=31000 && mesh.index.count<=39500);
    const joins=new Map(), corner=[];
    const floor=hull.userData.deckHeight;
    for(let i=0;i<position.count;i++){
      const p=new THREE.Vector3().fromBufferAttribute(position,i);
      const n=new THREE.Vector3().fromBufferAttribute(normal,i);
      assert.ok(Number.isFinite(n.lengthSq()) && Math.abs(n.lengthSq()-1)<1e-5);
      if(p.x===-4 && p.z>0 && Math.abs(p.y-floor)<1e-6)corner.push(n);
      // Sample the lower edge of the main grey band, away from the fittings.
      if(p.y>=floor*.32 || Math.abs(n.z)<.05 || new THREE.Color().fromBufferAttribute(color,i).getHex()!==tint)continue;
      const key=p.toArray().join(',');
      if(!joins.has(key))joins.set(key,{side:Math.sign(p.z),normals:[]});
      joins.get(key).normals.push(n);
    }
    for(const side of [-1,1]){
      const pairs=[...joins.values()].filter(j=>j.side===side && j.normals.length===2);
      assert.equal(pairs.length,10);
      for(const {normals:[a,b]} of pairs)assert.ok(a.dot(b)>.99999);
    }
    assert.equal(corner.length,3);
    for(let i=0;i<3;i++)assert.ok(Math.abs(corner[i].dot(corner[(i+1)%3]))<.9);
  }
});

test('gallery portraits and passage retain the studio proportions and slate afterdecks',()=>{
  const scene=new THREE.Scene(), ships=fleet(scene);
  for(const [id,name,size] of [['R-SURF-01','Onyx',1],['R-SOUTH-01','Ember',.85]]){
    const studio=detailedModel({kind:'ship',side:'red',id}).getObjectByName(name);
    const gallery=scene.getObjectByName(name);
    const reference=studio.getObjectByName('Afterdeck');
    const deck=gallery.getObjectByName('Afterdeck');
    assert.equal(deck.parent.position.y,gallery.userData.deckHeight);
    assert.equal(deck.material.roughness,reference.material.roughness);
    for(const key of ['position','color']){
      assert.deepEqual(deck.geometry.attributes[key].array,reference.geometry.attributes[key].array);
    }
    const check=()=>{
      const expected=studio.scale.clone().multiplyScalar(gallery.scale.x/studio.scale.x);
      assert.ok(gallery.scale.distanceTo(expected)<1e-12);
    };
    for(let i=0;i<3;i++){
      ships.pass(5+i);
      check();
      const water=ships.portrait(name.toLowerCase(),0);
      check();
      assert.equal(gallery.scale.x,size);
      assert.equal(gallery.position.y,0);
      assert.equal(water.p.y,0);
      assert.equal(water.model.scale.x,1.56*size);
    }
  }
});

test('the offshore passage replays exactly after the gallery, including the wake',()=>{
  const scene=new THREE.Scene();
  const ships=fleet(scene);
  function sample(){
    const water=ships.pass(2.2);
    scene.updateMatrixWorld();
    return [water.p.toArray(),water.model.quaternion.toArray(),
      ...scene.children.map(o=>[o.visible,...o.matrixWorld.elements])];
  }
  const start=sample();
  ships.portrait('ember',10);
  assert.equal(scene.getObjectByName('Onyx').visible,false);
  assert.equal(scene.getObjectByName('Ember').visible,true);
  ships.portrait('onyx',11);
  assert.equal(scene.getObjectByName('Ember').visible,false);
  assert.deepEqual(sample(),start);
});

test('the two Red vessel families use the new hulls with matching civilian work decks',()=>{
  for (const [id,name,props] of [['R-SURF-02','Onyx','Survey gantry'],['R-SOUTH-02','Sable','Cargo hoist']]){
    const group=detailedModel({kind:'ship',side:'red',id});
    const part=group.getObjectByName(props);
    assert(part);
    assert.equal(part.parent.parent.name,name);
    assert.equal(part.parent.position.y,part.parent.parent.userData.deckHeight);
    group.traverse(o=>assert.equal(o.userData.assetId,id));
    const sample=t=>{updateDetailedModel(group,t);return group.getObjectByName('wake').material.uniforms.clock.value;};
    const time=sample(96);
    assert.notEqual(sample(109),time);
    assert.equal(sample(96),time);
  }
  const other=detailedModel({kind:'ship',side:'neutral',id:'N-01',role:'Ferry'});
  assert(!other.getObjectByName('Onyx')&&!other.getObjectByName('Ember'));
});

test('the third gallery portrait and alternate working decks share the same artwork',()=>{
  const scene=new THREE.Scene();
  const ships=fleet(scene);
  const water=ships.portrait('sable',23);
  const boat=scene.getObjectByName('Sable');
  assert(boat.visible);
  assert.deepEqual(boat.scale.toArray(),[.73,.73,.73]);
  assert.equal(boat.getObjectByName('Afterdeck'),undefined);
  assert.equal(scene.getObjectByName('Onyx').visible,false);
  assert.equal(scene.getObjectByName('Ember').visible,false);
  assert(water.model.scale.x>0 && water.moving);
  for(const child of boat.children){
    const {attributes,index}=child.geometry;
    for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite));
    assert(index.array.every(i=>i<attributes.position.count));
  }
  ships.pass(2);
  assert(!boat.visible);
  assert(scene.getObjectByName('Onyx').visible && scene.getObjectByName('Ember').visible);
  for(const id of ['R-SOUTH-02']){
    const work=detailedModel({kind:'ship',side:'red',id});
    const hull=work.getObjectByName('Sable');
    assert(hull.getObjectByName('Cargo hoist'));
    assert.equal(hull.userData.deckHeight,boat.userData.deckHeight);
    assert(boat.getObjectByName('Painted metal').geometry.attributes.position.count>1000);
    assert(work.getObjectByName('wake'));
  }
});

test('Sable has a fair bow, continuous side highlights and a hard deck edge',()=>{
  const boat=buildHull('sable');
  const {attributes,index}=boat.getObjectByName('Painted metal').geometry;
  const {position,normal,color}=attributes;
  assert.equal(boat.children.length,2);
  assert.ok(index.count/3<22000);
  const p=new THREE.Vector3(),n=new THREE.Vector3(),tint=new THREE.Color();
  const joins=new Map();
  let fair=0, sharp=0;
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i);
    n.fromBufferAttribute(normal,i);
    assert.ok(Math.abs(n.lengthSq()-1)<1e-5);
    // The narrow end cap at the stem deliberately has a separate normal.
    if(p.x<2 || p.z<.02)continue;
    const key=p.toArray().join(',');
    const hex=tint.fromBufferAttribute(color,i).getHex();
    const neighbors=joins.get(key)??[];
    for(const neighbor of neighbors){
      const cosine=Math.abs(neighbor.normal.dot(n));
      if(hex===0x1b3143 && neighbor.hex===hex){
        assert.ok(cosine>.99999);
        fair++;
      }
      if(p.y>=boat.userData.deckHeight && cosine<.4)sharp++;
    }
    neighbors.push({normal:n.clone(),hex});
    joins.set(key,neighbors);
  }
  assert.ok(fair>20 && sharp>15);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {detailedModel, updateDetailedModel} from '../src/models.js';
import {vesselClass} from '../src/vessel-class.js';

function validateGeometry(group, id) {
  let meshes=0;
  group.traverse(node=>{
    assert.equal(node.userData.assetId,id);
    if(!node.isMesh)return;
    meshes++;
    const {attributes,index}=node.geometry;
    const n=attributes.position.count;
    for(const attr of Object.values(attributes)){
      assert.equal(attr.count,n);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(index.array.every(i=>i<n));
  });
  // Wake, lamps, paint, glazing and at most one separate deck batch.
  assert.ok(meshes<=5);
}

test('service models match the photo class and keep distinct stern silhouettes',()=>{
  for(const [id,type,fixture] of [
    ['R-SURF-03','rescue','Rescue launches'],
    ['R-SURF-06','research','Research gantry']
  ]){
    const asset={id,kind:'ship',side:'red',status_timeline:[{t:0,cargo_units:0}]};
    const group=detailedModel(asset);
    assert.equal(vesselClass(asset),type);
    assert.equal(group.name,type);
    validateGeometry(group,id);
    const deck=group.getObjectByName(fixture);
    assert.ok(deck?.isMesh);
    assert.ok(!group.getObjectByName('containers'));
    const stern=new THREE.Box3();
    const position=deck.geometry.attributes.position;
    const point=new THREE.Vector3();
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i);
      if(point.z < -1.5)stern.expandByPoint(point);
    }
    assert.ok(stern.max.x-stern.min.x>.8);
    assert.ok(type==='rescue' ? stern.max.y<.5 : stern.max.y>1.5);
    const lights=group.getObjectByName('lamp-glows');
    for(const part of [deck,group.getObjectByName('paint'),group.getObjectByName('glazing')]){
      const shader={...THREE.ShaderLib.standard,uniforms:{}};
      part.material.onBeforeCompile(shader);
      assert.equal(shader.uniforms.night,lights.material.uniforms.night);
    }
    for(const [t,night] of [[0,0],[86400,1],[0,0]]){
      updateDetailedModel(group,t,night);
      assert.ok(deck.visible);
      assert.equal(lights.visible,night>0);
      assert.equal(lights.material.uniforms.night.value,night);
    }
  }
});

test('cargo unloads and rewinds independently of permanent deck fittings',()=>{
  for(const [id,kind] of [['R-CARGO-01','transport'],['R-LOG-02','logistics']]){
    const group=detailedModel({id,kind,side:'red',status_timeline:[{t:0,cargo_units:4},{t:20,cargo_units:0}]});
    validateGeometry(group,id);
    const load=group.getObjectByName('containers');
    for(const t of [0,20,0]){
      updateDetailedModel(group,t);
      assert.ok(group.getObjectByName('paint').visible);
      if(kind==='transport')assert.equal(load.visible,t<20);
      else assert.equal(load,undefined);
    }
  }
});

test('the rescue foredeck has a low swept windscreen and shorter profile',()=>{
  const profile=id=>{
    const model=detailedModel({id,side:'red',kind:'ship'});
    const windows=model.getObjectByName('glazing');
    const {position,normal}=windows.geometry.attributes;
    let swept=false;
    for(let i=0;i<position.count;i++){
      if(position.getZ(i)>1 && normal.getZ(i)>.45 && normal.getY(i)>.45)swept=true;
    }
    const hull=model.getObjectByName('paint').geometry;
    hull.computeBoundingBox();
    windows.geometry.computeBoundingBox();
    return {swept,height:windows.geometry.boundingBox.max.y,
      length:(hull.boundingBox.max.z-hull.boundingBox.min.z)*model.scale.z,
      roughness:windows.material.roughness};
  };
  const rescue=profile('R-SURF-03'),research=profile('R-SURF-06');
  assert.ok(rescue.swept && !research.swept);
  assert.ok(rescue.height < research.height-.15);
  assert.ok(rescue.length < research.length*.93);
  assert.ok(rescue.roughness < research.roughness);
});

test('merchant and service hulls end in a raked bow bulwark and keep their length',()=>{
  for(const [id,kind,tip,length] of [['R-CARGO-01','transport',2.64,5.045],['R-LOG-01','logistics',2.64,5.045],
    ['R-SURF-04','ship',2.64,5.045],['R-SURF-03','ship',2.79,5.19]]){
    const group=detailedModel({id,kind,side:'red'});
    const {position}=group.getObjectByName('paint').geometry.attributes;
    const bounds=new THREE.Box3().setFromBufferAttribute(position);
    // The stem leans seven hundredths past the deck. The waterline stays at zero.
    assert.ok(Math.abs(bounds.max.z-tip-.07)<.01);
    assert.ok(Math.abs(bounds.max.z-bounds.min.z-length)/length<.03);
    assert.ok(bounds.min.y<-.2 && bounds.min.y>-.23);
    let crest=0, low=1;
    for(let i=0;i<position.count;i++){
      if(position.getZ(i)<=tip+.005)continue;
      crest=Math.max(crest,position.getY(i));
      low=Math.min(low,position.getY(i));
    }
    // Only the bulwark stands forward of the deck, from the sheer to its capping rail.
    assert.ok(crest>.5 && crest<.54 && low>.37);
  }
});

test('cargo wheelhouses stand inboard of open bridge wings that carry the side lights',()=>{
  for(const [id,kind] of [['R-CARGO-01','transport'],['R-LOG-01','logistics'],['N-FREIGHT-01','transport']]){
    const group=detailedModel({id,kind,side:id[0]==='N' ? 'neutral' : 'red'});
    const glass=group.getObjectByName('glazing').geometry.attributes.position;
    const paint=group.getObjectByName('paint').geometry.attributes.position;
    let glazed=0, wing=0;
    for(let i=0;i<glass.count;i++)if(glass.getY(i)>.99 && glass.getZ(i)<-1.2)glazed=Math.max(glazed,Math.abs(glass.getX(i)));
    for(let i=0;i<paint.count;i++){
      const y=paint.getY(i), z=paint.getZ(i);
      if(y>.98 && y<1.07 && z<-1.2 && z>-1.9)wing=Math.max(wing,Math.abs(paint.getX(i)));
    }
    assert.ok(glazed>.3 && glazed<.34);
    assert.ok(wing>.48 && wing<.51);
  }
});

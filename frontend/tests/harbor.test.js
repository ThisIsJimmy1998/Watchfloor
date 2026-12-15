import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildHull} from '../src/harbor-models.js';
import {fleet,galleryLight} from '../src/harbor.js';
import {createOcean} from '../src/ocean.js';
import {detailedModel,updateDetailedModel} from '../src/models.js';
import {yardVessel} from '../src/yard-vessel.js';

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
      // Thirteen stations give twelve panels a side, and eleven joins between them.
      assert.equal(pairs.length,11);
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

// Collect the painted vertices of one colour, for checks on where a fitting stands.
function tinted(hull,hex){
  const {position,color,normal}=hull.getObjectByName('Painted metal').geometry.attributes;
  const tint=new THREE.Color(), points=[];
  for(let i=0;i<position.count;i++){
    if(tint.fromBufferAttribute(color,i).getHex()!==hex)continue;
    points.push({p:new THREE.Vector3().fromBufferAttribute(position,i),n:new THREE.Vector3().fromBufferAttribute(normal,i)});
  }
  return points;
}

test('Onyx ends in a hangar with a broad roof, two shutter doors and a marked flight deck',()=>{
  const hull=buildHull('onyx'), floor=hull.userData.deckHeight;
  const roof=new THREE.Box3().setFromPoints(tinted(hull,0x778284).map(v=>v.p));
  assert.ok(roof.min.y>floor+.45 && roof.max.x<-1.6 && roof.min.x>-2.6);
  assert.ok(roof.max.z-roof.min.z>1.2 && roof.max.x-roof.min.x>.8);
  // Ten slats a door, on the wall that faces the stern, one door on each side.
  const slats=tinted(hull,0x879296);
  assert.equal(slats.length,2*10*4);
  for(const {p,n} of slats)assert.ok(n.x<-.8 && p.x<-2.45 && p.y>floor && p.y<roof.min.y);
  assert.equal(slats.filter(v=>v.p.z>0).length,slats.filter(v=>v.p.z<0).length);
  assert.ok(Math.min(...slats.map(v=>Math.abs(v.p.z)))>.03);
  // The landing circle lies abaft the doors, just above the nonslip coating.
  const paint=tinted(hull,0xbfc4c0);
  assert.ok(paint.length>32*4);
  for(const {p} of paint)assert.ok(p.x<-2.65 && p.x>-3.95 && Math.abs(p.y-floor-.012)<1e-9);
  assert.equal(tinted(hull,0xcd5325).length,0);
  assert.equal(buildHull('onyx',false).getObjectByName('Painted metal').geometry.attributes.position.count>0,true);
  assert.equal(tinted(buildHull('onyx',false),0x879296).length,0);
});

test('Ember carries two tenders above an open deck, one on each side of the walkway',()=>{
  const hull=buildHull('ember'), floor=hull.userData.deckHeight;
  const boats=tinted(hull,0xcd5325);
  for(const side of [-1,1]){
    const box=new THREE.Box3().setFromPoints(boats.filter(v=>Math.sign(v.p.z)===side).map(v=>v.p));
    assert.ok(box.min.y>floor+.1 && box.max.x-box.min.x>.55 && Math.abs(box.min.z)>.15 && Math.abs(box.max.z)>.15);
    assert.ok(box.min.x>-2.6 && box.max.x<-1.7);
  }
  const walkway=new THREE.Box3().setFromPoints(tinted(hull,0x768287).map(v=>v.p));
  assert.ok(walkway.max.z<.15 && walkway.min.z>-.15 && walkway.max.x-walkway.min.x>.8);
  // No roof, shutter or landing circle belongs to this class.
  for(const hex of [0x778284,0x879296,0xbfc4c0])assert.equal(tinted(hull,hex).length,0);
});

test('both squadron hulls have a gun, launch cells and a flush superstructure under an integrated mast',()=>{
  for(const [type,cells,peak] of [['onyx',24,2.386],['ember',15,1.777]]){
    const hull=buildHull(type), floor=hull.userData.deckHeight, {x,sill}=hull.userData.bridge;
    const lids=[...tinted(hull,0x8e999d),...tinted(hull,0x86929a)];
    // Each lid is a box: four walls of four vertices and two caps of two triangles.
    assert.equal(lids.length,cells*28);
    const grid=new THREE.Box3().setFromPoints(lids.map(v=>v.p));
    assert.ok(grid.min.x>x+.5 && grid.max.x<2.45 && grid.min.y>floor);
    const {position}=hull.getObjectByName('Painted metal').geometry.attributes;
    let barrel=0, top=0, beam=0;
    for(let i=0;i<position.count;i++){
      const px=position.getX(i), py=position.getY(i), pz=Math.abs(position.getZ(i));
      if(px>3 && px<3.8 && py>floor+.2 && pz<.03)barrel=Math.max(barrel,px);
      top=Math.max(top,py);
      // Nothing between the main deck and the bridge sill overhangs the ship's side.
      if(py>floor+.03 && py<sill-.11 && px>-1.6 && px<1)beam=Math.max(beam,pz);
    }
    assert.ok(barrel>3.2 && barrel<3.6);
    assert.ok(top<=peak && top>peak-.06);
    assert.ok(beam<(type==='onyx' ? .814 : .662)*.96);
    // Port is red, starboard is green, and the white lights sit on the centreline.
    const lamps=hull.userData.lamps;
    assert.ok(lamps.some(([,,z,r,g])=>z<-.5 && r>.9 && g<.3) && lamps.some(([,,z,r,g])=>z>.5 && g>.9 && r<.3));
    assert.ok(lamps.filter(([,,z])=>z===0).length>=3);
    assert.equal(hull.userData.pools.length,1);
  }
});

test('the civilian fit is a white three-tier deckhouse behind a solid bow bulwark, with no squadron gear',()=>{
  const hull=buildHull('onyx',false), floor=hull.userData.deckHeight, {sill,base}=hull.userData.bridge;
  const white=tinted(hull,0xd9dad2);
  const house=new THREE.Box3().setFromPoints(white.map(v=>v.p));
  assert.ok(house.min.x>-1.6 && house.max.x<3.4 && base>floor+.45 && sill>base);
  const levels=new Set(white.filter(v=>Math.abs(v.n.y)>.99).map(v=>v.p.y.toFixed(3)));
  assert.ok(levels.size>=2);
  // The bulwark stands a tenth of a unit above the sheer from frame 2.5 to the stem.
  const {position}=hull.getObjectByName('Painted metal').geometry.attributes;
  let crest=0;
  for(let i=0;i<position.count;i++){
    if(position.getX(i)===4)crest=Math.max(crest,position.getY(i));
  }
  assert.ok(Math.abs(crest-(floor+.335+.1))<1e-6);
  for(const hex of [0x8e999d,0x86929a,0xcd5325,0x879296,0xbfc4c0])assert.equal(tinted(hull,hex).length,0);
  assert.equal(hull.userData.pools.length,2);
  assert.ok(hull.userData.lamps.length>=5);
});

test('working vessels light their lamps and decks from one night level',()=>{
  for(const id of ['R-SURF-01','R-SOUTH-01','R-SURF-02','R-SOUTH-02']){
    const group=detailedModel({kind:'ship',side:'red',id});
    const glow=group.getObjectByName('lamp-glows');
    const hull=glow.parent;
    assert.ok(glow.geometry.attributes.position.count>=4*4);
    const shader={...THREE.ShaderLib.standard,uniforms:{}};
    hull.getObjectByName('Painted metal').material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.night,hull.userData.night);
    assert.equal(glow.material.uniforms.night,hull.userData.night);
    assert.equal(shader.uniforms.deckPools.value.length,8);
    assert.match(shader.fragmentShader,/night\*deckPools\[i\]\.w/);
    const gear=group.getObjectByName('Survey gantry') ?? group.getObjectByName('Cargo hoist');
    if(gear){
      const lit={...THREE.ShaderLib.standard,uniforms:{}};
      gear.material.onBeforeCompile(lit);
      assert.equal(lit.uniforms.night,hull.userData.night);
    }
    for(const [t,night] of [[0,0],[50400,1],[0,0]]){
      updateDetailedModel(group,t,night);
      assert.equal(glow.visible,night>0);
      assert.equal(hull.userData.night.value,night);
    }
  }
});

test('the hull on the slip shows its stern gear and the workboat houses an anchor',()=>{
  const boxes=[], rods=[];
  const record=list=>(...args)=>{list.push(args);};
  yardVessel({face(){},box:record(boxes),rod:record(rods),lamps:{box(){}},shade(){}});
  // Four bronze blades round a hub abaft the keel, below the counter, with the rudder behind.
  const blades=boxes.filter(([tint])=>tint===0xb08d4a);
  assert.equal(blades.length,4);
  for(const [,x,y,z] of blades)assert.ok(x<-1.8 && x>-1.9 && Math.hypot(y-.614,z)<.08 && y>.5);
  assert.ok(rods.some(([tint,a,b])=>tint===0xb08d4a && a[0]>b[0] && Math.abs(a[2])<1e-9));
  assert.ok(boxes.some(([,x,y,z,w,h])=>x<-1.9 && z===0 && h>.3 && y-h/2>.48));
  const boat=buildHull('sable');
  const {position,color}=boat.getObjectByName('Painted metal').geometry.attributes;
  const tint=new THREE.Color();
  const anchors=new Set();
  for(let i=0;i<position.count;i++){
    if(tint.fromBufferAttribute(color,i).getHex()!==0x121c23)continue;
    const x=position.getX(i), y=position.getY(i);
    if(x>2.6 && x<3.1 && y>.3 && y<.52 && Math.abs(position.getZ(i))>.55)anchors.add(Math.sign(position.getZ(i)));
  }
  assert.deepEqual([...anchors].sort(),[-1,1]);
  assert.equal(boat.userData.lamps.length,7);
  assert.equal(boat.userData.pools.length,2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {landingTrips} from '../src/sanya-life.js';
import {cruise} from '../src/sanya-liner.js';
import {passengerLanding, freightQuay} from '../src/sanya-landings.js';

function scene(t,part) {
  const bulbs=[], pools=[];
  const lights={bulb:(...args)=>bulbs.push(args),pool:(...args)=>pools.push(args)};
  const d=draft({lights});
  if(part===freightQuay)part(d,lights);
  else part(d,0,0,0);
  const geo=d.kit.geometry();
  geo.computeBoundingBox();
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial());
  t.after(()=>{mesh.material.dispose(); geo.dispose();});
  const {normal,position,tone,color}=geo.attributes;
  assert.equal(normal.count,position.count);
  assert.equal(tone.count,position.count);
  assert.equal(color.count,position.count);
  const v=new THREE.Vector3();
  for(let i=0;i<position.count;i++) {
    assert.ok(Number.isFinite(v.fromBufferAttribute(position,i).lengthSq()));
    assert.ok(Math.abs(v.fromBufferAttribute(normal,i).lengthSq()-1)<.00001);
  }
  for(const [x,z,kind,size,y] of bulbs) {
    assert.ok(Number.isFinite(x+z+y+size));
    assert.ok(kind && size>0 && y>0);
    assert.ok(y<=geo.boundingBox.max.y+1);
  }
  const cast=(o,dir)=>new THREE.Raycaster(new THREE.Vector3(...o),new THREE.Vector3(...dir))
    .intersectObject(mesh,false)[0];
  const floor=(x,z,from=1)=>cast([x,from,z],[0,-1,0])?.point.y;
  return {bulbs,pools,cast,floor,position,count:position.count/3};
}

test('the moored liner has a continuous outward-facing shell, flared stem and raised deck',t=>{
  const {cast,floor,count,bulbs}=scene(t,cruise);
  assert.ok(count>11000 && count<23000,count);
  assert.ok(bulbs.length>=60);
  for(const side of [-1,1]) {
    const outer=(x,y)=>cast([x,y,side*32],[0,0,-side])?.point.z*side;
    const width=outer(-10,-3);
    assert.ok(width>16 && width<17);
    let prior=width;
    for(const x of [86,98,111,119,130]) {
      const immersed=outer(x,-3), rail=outer(x,2.7);
      assert.ok(immersed<prior && rail>immersed && immersed>3);
      prior=immersed;
    }
    assert.ok(outer(139,2)>0 && Number.isNaN(outer(139,-3)));
    assert.ok(outer(-130,2)>0 && Number.isNaN(outer(-130,-3)));
  }
  const pool=floor(17,1,41);
  assert.ok(pool>30 && pool<30.5);
  const foredeck=floor(117,5,41);
  assert.ok(foredeck>3 && foredeck<4);
});

test('each passenger bridge meets a recessed door and the raked windscreen faces forward',t=>{
  const {cast,bulbs}=scene(t,cruise);
  for(const x of [-78,67]) for(const dx of [-1,1]) {
    const {point,face}=cast([x+dx,7.55,-20],[0,0,1]);
    assert.ok(face.normal.z<-.99);
    assert.ok(point.z>-17.5 && point.z<-17.2);
  }
  for(const y of [22.67,23.858]) {
    const {point,face}=cast([125,y,1],[-1,0,0]);
    assert.ok(point.x>85 && point.x<86);
    assert.ok(face.normal.y<-.35 && face.normal.x>.91);
  }
  assert.ok(bulbs.some(([,z,,,y])=>z===0 && y>39));
});

test('ferry brows lie against both side doors and land on the pier between the fenders',t=>{
  const {cast,count,floor,bulbs}=scene(t,passengerLanding);
  assert.ok(count>5000 && count<11000,count);
  for(const x of [-.222*88,.175*88]) {
    let y=1.03;
    for(let z=7.12;z<10;z+=.12) {
      const support=floor(x,z,1.97);
      assert.ok(support<=y+.056 && support>=y-.1,`${x}/${z} gap ${y}-${support}`);
      y=support;
    }
    assert.ok(y>.37 && y<.48);
    assert.ok(bulbs.some(([u,z,,,h])=>Math.abs(u-x)<.01 && z>6 && h>3));
  }
  for(const x of [-12,12]) {
    const span=floor(x,31,5);
    assert.ok(span>3.8 && span<4.25);
    for(let z=14;z<=46;z+=.25) {
      const h=floor(x,z,1);
      assert.ok(h>.16 && h<.45,`${x}/${z} walk ${h}`);
    }
  }
  const bow=cast([46,-2.87,0],[-1,0,0])?.point.x;
  assert.ok(bow>38 && bow<44);
});

test('freight handling stays between the existing warehouse forecourt and quay',t=>{
  const {count,floor,bulbs,pools,position}=scene(t,freightQuay);
  assert.ok(count>13500 && count<33000,count);
  assert.ok(bulbs.length>40 && pools.length>=14);
  for(const x of [-170,170])assert.ok(floor(x,59,36)>10);
  for(const x of [-60,60])assert.ok(floor(x,8,45)>16);
  // Check the full envelope of each triangle through the road's
  // clearance. The painted base continues underneath the asphalt.
  for(let i=0;i<position.count;i+=3) {
    const offsets=[i,i+1,i+2];
    const z=offsets.map(k=>position.getZ(k));
    if(Math.max(...z)<29 || Math.min(...z)>38)continue;
    const y=offsets.map(k=>position.getY(k));
    assert.ok(Math.max(...y)<.09 || Math.min(...y)>5,`clear road at ${position.getX(i)},${z}`);
  }
});

test('passengers stay on the boarding plates and pass other arrivals without crossing their paths',t=>{
  const {floor}=scene(t,passengerLanding);
  const routes=landingTrips([0,0],0,0);
  assert.ok(routes.length>=6);
  for(const route of routes) {
    for(let i=0;i<=20;i++) {
      const {x,z,y}=route.path.at(route.path.length*i/20,{},route.side);
      const deck=floor(x,z,y-3.02+2);
      assert.ok(Math.abs(deck+3.02-y)<.055);
    }
  }
  let gap=Infinity;
  for(let t=0;t<400;t+=.2) {
    const people=routes.map(route=>route.at(t));
    for(let i=1;i<people.length;i++)for(let j=0;j<i;j++)
      gap=Math.min(gap,Math.hypot(people[i].x-people[j].x,people[i].z-people[j].z));
  }
  assert.ok(gap>.78,gap);
});

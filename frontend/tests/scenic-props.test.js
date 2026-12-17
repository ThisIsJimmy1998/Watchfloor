import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import * as props from '../src/scenic-props.js';
import {draft} from '../src/target-works.js';

function build(kind, options={}, x=0, z=0) {
  const lamps=[];
  const d=draft({lights:{bulb:(...args)=>lamps.push(args)}});
  const result=props[kind](d,x,z,options);
  assert.equal(result,d);
  assert.deepEqual(d.where(0,0),[0,0], 'restore draft frame');
  assert.equal(d.claims.length,0, 'let the caller reserve the footprint');
  const geometry=d.kit.geometry();
  geometry.computeBoundingBox();
  return {lamps,geometry,box:geometry.boundingBox};
}

test('scenic fixtures sit on their origins with outward faces and finite surface tones',()=>{
  const a=new Vector3(), b=new Vector3(), c=new Vector3();
  for(const kind of Object.keys(props)) {
    const {geometry,box}=build(kind);
    const {position:p,normal,color,tone}=geometry.attributes;
    assert.ok(Math.abs(box.min.y)<1e-6,kind);
    assert.ok(box.max.y>0,kind);
    assert.ok(p.count>0&&p.count<21000,kind);
    for(const attr of [p,normal,color,tone]) {
      assert.equal(attr.count,p.count,kind);
      assert.ok(attr.array.every(Number.isFinite),kind);
    }
    for(let i=0;i<p.count;i+=3) {
      a.fromBufferAttribute(p,i);
      const face=b.fromBufferAttribute(p,i+1).sub(a).cross(c.fromBufferAttribute(p,i+2).sub(a));
      for(let j=i;j<i+3;j++) assert.ok(face.dot(a.fromBufferAttribute(normal,j))>0,kind);
    }
  }
});

test('turning and raising a lighthouse moves the lantern, gallery and porch lights with it',()=>{
  const a=build('lightHouse',{height:16});
  const b=build('lightHouse',{height:16,yaw:Math.PI/2,y:5},23,-7);
  const close=(x,y)=>assert.ok(Math.abs(x-y)<.00001);
  close(a.box.max.y,16);
  close(b.box.max.y,21);
  close(23+a.box.max.z,b.box.max.x);
  close(-7-a.box.max.x,b.box.min.z);
  assert.deepEqual(b.lamps.map(l=>l[2]),['red','street','street']);
  for(const [i,[x,z,type,size,y]] of a.lamps.entries()) {
    const [tx,tz,kind,width,ty]=b.lamps[i];
    close(23+z,tx);
    close(-7-x,tz);
    close(y+5,ty);
    assert.equal(kind,type);
    assert.equal(size,width);
  }
});

test('different shell panels share the same plinth, and the annex stays behind it',()=>{
  for(const seed of [0,1]) {
    const small=build('radome',{seed,annex:false,radius:8,height:5});
    const full=build('radome',{seed,annex:true,radius:8,height:5});
    assert.ok(small.box.max.y>16&&small.box.max.y<17);
    assert.equal(full.box.max.y,small.box.max.y);
    assert.equal(full.box.max.z,small.box.max.z);
    assert.ok(full.box.min.z<small.box.min.z-8);
    assert.deepEqual(full.lamps,small.lamps);
  }
});

test('pad pours vary by seed while corner lamps and paint stay in place',()=>{
  const a=build('helipad',{size:32,seed:5});
  const b=build('helipad',{size:32,seed:5});
  const c=build('helipad',{size:32,seed:9});
  assert.deepEqual(a.geometry.attributes.color.array,b.geometry.attributes.color.array);
  assert.notDeepEqual(a.geometry.attributes.color.array,c.geometry.attributes.color.array);
  assert.deepEqual(a.geometry.attributes.position.array,c.geometry.attributes.position.array);
  assert.deepEqual(a.lamps,c.lamps);
  assert.equal(a.lamps.length,4);
  for(const [x,z,kind,,y] of a.lamps) {
    assert.equal(kind,'green');
    assert.ok(Math.abs(x)<=16&&Math.abs(z)<=16&&y>a.box.max.y);
  }
});

test('the largest bays keep their end scaffold, stair enclosure and plant inside the site',()=>{
  for(const [kind,length,width,floors,limit] of [
    ['works',94,41,3,10000],
    ['works',67,47,2,6200],
    ['serviceHall',68,22,3,7800],
  ]) {
    const {geometry,box}=build(kind,{length,width,floors,seed:22});
    const {position:p,normal}=geometry.attributes;
    assert.ok(p.count/3<limit,kind);
    assert.ok(box.min.x>=-length*.5&&box.max.x<=length*.5,kind);
    assert.ok(box.min.z>=-width*.5&&box.max.z<=width*.5,kind);
    assert.ok(box.max.y>floors*3.4+1.7,kind);
    const q=new Vector3();
    for(let j=0;j<normal.count;j++) {
      const n=q.fromBufferAttribute(normal,j).lengthSq();
      assert.ok(Math.abs(n-1)<.0001,kind);
    }
  }
});

test('both waterfront houses have service openings under the rear eaves',()=>{
  for(const [kind,z] of [['cottage',-3.84],['lightHouse',-3.52]]) {
    const {geometry}=build(kind);
    const {position:p,normal,color}=geometry.attributes;
    const panes=new Set();
    for(let i=0;i<p.count;i++) {
      if(p.getY(i)<1.3||p.getY(i)>2.7||p.getZ(i)>z||normal.getZ(i)>-.99) continue;
      if(color.getZ(i)-color.getX(i)>.03) panes.add(p.getX(i));
    }
    assert.ok(panes.size>=4,kind);
  }
});

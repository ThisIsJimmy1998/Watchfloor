import {after,test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {manila,quezon,countriesInView} from '../src/country-places.js';
import {outline,channel,northPiers,southPiers,bayBounds} from '../src/manila-plan.js';
import {highways,crossings} from '../src/manila-streets.js';
import {drivePath} from '../src/airfield-path.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {streetPlan} from '../src/quezon-plan.js';
import {toGeo} from '../src/world-frame.js';
import {world} from './helpers.js';

const plan=streetPlan(bayBounds,8);
plan.contain(outline);
const area=buildTargetScene(manila,false,{world});
const city=area.group;
after(()=>area.dispose());

test('coastal blocks meet Quezon and leave the civic district and the river open',()=>{
  assert.deepEqual(area.evidence,[]);
  assert.deepEqual(manila.box,bayBounds);
  assert.equal(manila.lat,quezon.lat);
  assert.equal(manila.lon,quezon.lon);
  const dry=city.userData.ground;
  for(const [x,z] of [[-9154,4312],[-4623,10904],[7811,7222]]) {
    const at=toGeo(manila,x,z),sites=countriesInView(world,{at,free:at});
    assert.ok(sites.includes(manila) && sites.includes(quezon));
    assert.equal(dry.heightAt(x,z),3.02);
    assert.equal(plan.read(x,z),0);
  }
  for(const [x,z] of [[0,0],[-7299,-1548],[-13319,7512],[-9777,11981]]) assert.equal(plan.read(x,z),255);
  assert.ok(channel.length>400);
  for(const {x,z} of channel.slice(1,-1)) assert.equal(plan.read(x,z),255);
  assert.equal(northPiers.length+southPiers.length,12);
  for(const {x,z,reach,width,yaw} of [...northPiers,...southPiers]) {
    const a=x-Math.cos(yaw)*reach*.5+Math.sin(yaw)*width*.5;
    const b=z+Math.sin(yaw)*reach*.5+Math.cos(yaw)*width*.5;
    assert.equal(plan.read(a,b),0);
  }
});

test('the coastline and both banks have no crossed edges',()=>{
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  for(let i=0,n=outline.length;i<n;i++) for(let j=i+2;j<n;j++) {
    const a=outline[i],b=outline[(i+1)%n],c=outline[j],d=outline[(j+1)%n];
    if(cross(a,b,c)*cross(a,b,d)<0 && cross(c,d,a)*cross(c,d,b)<0)
      assert.fail('coastline crosses at edges '+i+' and '+j);
  }
});

test('traffic crossing the Pasig and Marikina stays on elevated spans',()=>{
  let spans=0;
  for(const path of highways) {
    const points=crossings(path);
    assert.ok(drivePath(points,19,12,false,null,3.24));
    for(let i=1;i<points.length;i++) {
      const [x,z,y]=points[i-1],[u,v,h]=points[i];
      const n=Math.ceil(Math.hypot(u-x,v-z)/10);
      if(y>7 && h>7) spans++;
      for(let j=1;j<n;j++) {
        const k=j/n;
        if(plan.read(x+(u-x)*k,z+(v-z)*k)===255) assert.ok(y+(h-y)*k>6);
      }
    }
  }
  assert.ok(spans>=18);
});

test('port, high rise and residential geometry stays clear of the channel',()=>{
  let homes=0;
  for(const name of ['flat houses','pitched houses','Manila container freight']) {
    const mesh=city.getObjectByName(name), a=mesh.instanceMatrix.array;
    if(name.endsWith('houses')) homes+=mesh.count;
    for(let i=0;i<mesh.count;i++){
      const x=a[16*i+12],z=a[16*i+14];
      if(plan.read(x,z)===255) assert.fail(name+' over water at '+x+','+z);
    }
  }
  assert.ok(homes>190000);
  const layout=city.getObjectByName('Manila skyline').userData.layout;
  assert.ok(layout.towers.length>120);
  assert.ok(city.getObjectByName('alongside roro'));
  assert.ok(city.getObjectByName('Pasig crossings'));
});

test('distant cargo loses its hardware and resolves to the same stacks when zoomed back in',()=>{
  city.updateMatrixWorld(true);
  const lod=city.getObjectByName('Manila container ribbing blocks');
  const camera=new THREE.PerspectiveCamera(50,1.6,1,50000);
  function aim(height) {
    camera.position.set(-11368,height,3350);
    camera.lookAt(-11368,0,3340);
    camera.updateMatrixWorld(true);
    lod.update(camera);
    const mesh=lod.children[0];
    return mesh.instanceMatrix.array.slice(0,mesh.count*16);
  }
  const near=aim(120);
  assert.ok(near.length>100);
  assert.equal(aim(8500).length,0);
  assert.deepEqual(aim(120),near);
});

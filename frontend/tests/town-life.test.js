import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {footpath,townLife} from '../src/town-life.js';
import {metroRoutes} from '../src/quezon-streets.js';
import {movingCars} from '../src/moving-cars.js';
import {dusk,setNightLight,nightLight,lightTime} from '../src/night-light.js';
import {streetGlow} from '../src/street-light.js';
import {lightsOf} from '../src/coastal-lighting.js';

function snapshot(group) {
  const positions=[];
  group.traverseVisible(o=>{
    if(!o.isInstancedMesh || !o.count) return;
    const array=o.instanceMatrix.array, stride=o.geometry.attributes.wfStride;
    positions.push([o.name,...array.slice(0,16*o.count),...(stride?.array.slice(0,2*o.count)??[])]);
  });
  return positions.sort((a,b)=>a[0].localeCompare(b[0])||a[1]-b[1]);
}

test('cars and people keep their place in a photograph after leaving a district and coming back',()=>{
  const group=new THREE.Group();
  const walk=footpath([[-125,13],[125,13]],{height:3.11,count:9,seed:44});
  const roads=[{points:[[-120,0,3.14],[120,0,3.14]],speed:7.1,period:7,width:8,kind:'car'}];
  const town=townLife(group,{roads,walks:[walk],capacity:1});
  const local={x:0,z:0,radius:151,pixel:.2};
  town.update(57,null);
  town.update(120,{...local,x:1630});
  assert.equal(group.children.length,0,'no moving geometry created outside the footprint');
  town.update(53,local);
  const first=snapshot(group);
  assert.ok(town.vehicles>3);
  assert.equal(town.walkers,9);
  assert.ok(group.getObjectByName('passing cars').count>1,'instance growth');
  town.update(54,local);
  const second=snapshot(group);
  assert.notDeepEqual(first.find(a=>a[0]==='passing cars'),second.find(a=>a[0]==='passing cars'));
  assert.notDeepEqual(first.filter(a=>a[0]==='pedestrians'),second.filter(a=>a[0]==='pedestrians'));
  town.update(2611,{...local,pixel:4.3});
  assert.deepEqual(snapshot(group),[]);
  town.update(5771,null);
  assert.deepEqual(snapshot(group),[]);
  assert.equal(town.walkers+town.vehicles,0);
  town.update(53,local);
  assert.deepEqual(snapshot(group),first);
  town.dispose();
  assert.equal(group.children.length,0);
});

test('the two sides of the circle carry opposing streams, all on the road surface',()=>{
  const g=new THREE.Group(), {roads}=metroRoutes(3.02);
  const city=townLife(g,{roads:roads.filter(r=>r.closed),capacity:2});
  const obs={x:0,z:0,pixel:.35,radius:299};
  for (const t of [0,1.7,3612,56131.2]) {
    city.update(t,obs);
    const dirs=new Set();
    g.traverseVisible(o=>{
      if(!o.name.startsWith('passing ') || !o.isInstancedMesh)return;
      const a=o.instanceMatrix.array;
      for(let i=0;i<16*o.count;i+=16) {
        const x=a[i+12],z=a[i+14],r=Math.hypot(x,z);
        assert.ok(r>236 && r<272);
        assert.ok(Math.abs(a[i+13]-3.185)<.001);
        const side=Math.sign(x*a[i+2]-z*a[i]);
        assert.equal(side,Math.sign(254-r));
        dirs.add(side);
      }
    });
    assert.equal(dirs.size,2);
  }
  city.dispose();
});

test('road lights use the body instance transforms and the close mesh follows a banked surface',()=>{
  const g=new THREE.Group(),cars=movingCars(g,{capacity:1});
  const p={x:0,y:4,z:0,yaw:2.11,roll:.14,pitch:-.063,distance:26},view={x:0,z:0,pixel:.4,radius:60};
  cars.begin(view);
  for(let i=0;i<4;i++)cars.emit({...p,x:10*i},i);
  cars.finish();
  const body=g.getObjectByName('passing cars'),light=g.getObjectByName('road lighting');
  assert.equal(body.instanceMatrix,light.instanceMatrix);
  assert.equal(body.count,4);
  assert.equal(light.count,4);
  cars.begin({...view,pixel:.063});
  cars.emit(p,0);
  cars.finish();
  const car=g.getObjectByName('car');
  assert.equal(car.rotation.order,'YZX');
  assert.equal(car.rotation.x,p.roll);
  assert.equal(car.rotation.z,p.pitch);
  car.updateMatrix();
  car.matrix.elements.forEach((x,i)=>assert.ok(Math.abs(x-body.instanceMatrix.array[i])<1e-6));
  cars.dispose();
});

test('lights warm up gradually at dusk, stay on after midnight and never light thermal or radar frames',()=>{
  assert.equal(dusk(.08),0);
  assert.equal(dusk(-.19),1);
  for(let i=-130;i<=80;i++) assert.ok(dusk(i/1000)>=dusk((i+1)/1000));
  setNightLight('EO',-.52,7199.5);
  assert.equal(nightLight.value,1);
  assert.equal(lightTime.value,3599.5);
  setNightLight('EO',-.52,7200.5);
  assert.equal(lightTime.value,.5);
  for(const mode of ['IR','SAR']) {
    setNightLight(mode,-.52,7250);
    assert.equal(nightLight.value,0);
  }
  setNightLight('EO',.52,0);
});

test('street spill is local to opted-in geometry, allocated at dusk and released on disposal',()=>{
  const g=new THREE.Group(), lamps=lightsOf(), night={value:0};
  const m=new THREE.MeshStandardMaterial(), surface=new THREE.Mesh(new THREE.PlaneGeometry(),m);
  const boat=surface.clone();
  g.add(surface,boat);
  lamps.lamp(0,0,'street',1,8);
  const spill=streetGlow(g,lamps,night,0,{include:o=>o===surface});
  assert.equal(boat.material,m);
  assert.notEqual(surface.material,m);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <lights_physical_fragment>'};
  surface.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.wfDusk,night);
  spill.prepare();
  const map=shader.uniforms.wfApronMap;
  assert.equal(map.value,null);
  night.value=1;
  spill.prepare();
  const texture=map.value;
  assert.ok(texture.image.data.some(x=>x>0));
  spill.prepare();
  assert.equal(map.value,texture);
  spill.dispose();
  assert.equal(map.value,null);
  surface.geometry.dispose();
  m.dispose();
});

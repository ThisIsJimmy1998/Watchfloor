import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {lightsOf, lightMesh, harbourLights, litStreet} from '../src/coastal-lighting.js';
import {lightTime, nightLight, setNightLight} from '../src/night-light.js';
import {look} from '../src/target-core.js';
import {draft} from '../src/target-works.js';
import {weatheredWorks} from '../src/surface-finish.js';
import {cityFinish} from '../src/city-finish.js';

const near = (v,w) => assert.ok(Math.abs(v-w) < 1e-4, v+' vs '+w);

test('stacked fixtures emit in the same frame and elevation as their posts', () => {
  const lights = lightsOf(), d = draft({lights});
  d.in(25,12,Math.PI/2,() => {
    d.lamps(0,4,100,4,3,8);
    d.in(14,3,0,() => d.mast(0,0,25),3);
  },4.1);
  const group = new THREE.Group();
  const lit = harbourLights(group,lights,.3);
  const points = lit.getObjectByName('harbour lamps');
  const g = points.geometry, a = g.attributes.position;
  assert.equal(a.count,5);
  assert.equal(g.attributes.wfPulse.count,a.count);
  assert.equal(points.material.uniforms.wfSensor, look.sensor);
  assert.equal(points.material.uniforms.wfLampTime,lightTime);
  for (let i=0; i<5; i++) {
    assert.equal(g.attributes.wfPulse.getY(i),3);
    near(a.getX(i),i<3 ? 29 : 28);
    near(a.getY(i),i<3 ? 12.3 : 32.67);
    if (i<3) near(a.getZ(i),12-50*i);
  }
  const releases = [];
  for (const mesh of lit.children) {
    assert.equal(mesh.material.uniforms.uNight,nightLight);
    mesh.material.addEventListener('dispose',()=>releases.push(mesh.name));
    mesh.geometry.dispose();
  }
  assert.deepEqual(releases,['harbour lamps','harbour glow']);
});

test('lit roads align spill with both arms and preserve the terrain in depth passes', () => {
  const lights = lightsOf();
  litStreet(lights,[[0,0],[100,0],[100,-100]],{spacing:50,width:7,side:-1,level:4});
  const night = {value:.4}, lit = lightMesh(lights,night);
  const lamps = lit.getObjectByName('country lights');
  const pool = lit.getObjectByName('country pools');
  const g = pool.geometry, pos = g.attributes.position, p = lamps.geometry.attributes.position;
  assert.equal(p.count,4);
  assert.equal(pos.count,16);
  assert.equal(g.index.count,24);
  for (let i=0; i<p.count; i++) {
    const first = i*4;
    const x = (pos.getX(first)+pos.getX(first+3))*.5;
    const z = (pos.getZ(first)+pos.getZ(first+3))*.5;
    near(x,[25,75,100,100][i]);
    near(z,[0,0,-25,-75][i]);
    near(pos.getY(first),4.18);
    near(Math.hypot(p.getX(i)-x,p.getZ(i)-z),4.2);
    near(p.getY(i),12.7);
  }
  pool.onBeforeRender(null,null,null,g,{});
  assert.equal(g.drawRange.count,0);
  pool.onAfterRender(null,null,null,g);
  assert.equal(g.drawRange.count,Infinity);
  for (const mesh of lit.children) {
    assert.equal(mesh.material.depthWrite,false);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

test('window and street lights follow the optical night clock, including replay', () => {
  for (const m of [weatheredWorks(),cityFinish()]) {
    const {vertexShader,fragmentShader} = THREE.ShaderLib.standard;
    const shader = {uniforms:{},vertexShader,fragmentShader};
    m.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfPaneNight,nightLight);
    assert.equal(shader.uniforms.wfSensor,look.sensor);
    assert.equal(m.defines.WF_OWN_GLAZING, m === cityFinish() ? 1 : undefined);
    assert.match(shader.fragmentShader,/wfPaneNight/);
  }
  for (const [mode, elevation, time, level] of [
    ['EO',.8,2160,0], ['EO',-.9,25400,1], ['IR',-.9,25401,0],
    ['SAR',-.9,25407,0], ['EO',-.9,25400,1], ['EO',.8,0,0],
  ]) {
    setNightLight(mode,elevation,time);
    assert.equal(nightLight.value,level);
    assert.equal(lightTime.value,time%3600);
  }
});

test('nested quay lighting belongs to the quay and survives parent placement', () => {
  const outer = new THREE.Group(), harbour = new THREE.Group();
  outer.position.set(140000, -27, 11800);
  outer.rotation.y = -.81;
  harbour.position.set(431, .71, 487);
  harbour.rotation.y = .17;
  outer.add(harbour);
  const works = new THREE.Group(), paint = weatheredWorks();
  works.name = 'works';
  works.position.set(30, 3.1, -12);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3,6,2),paint);
  works.add(wall);
  harbour.add(works);
  const lights = lightsOf();
  lights.bulb(29,-13,'cool',1.84,7.2);
  const lit = harbourLights(harbour,lights,3.1);
  harbour.userData.onGroundReady();
  assert.equal(harbour.userData.onGroundReady,undefined);
  const assigned = wall.material;
  assert.notEqual(assigned,paint);
  const parent = harbourLights(outer, lightsOfSite(), 3.1);
  outer.userData.onGroundReady();
  assert.equal(wall.material,assigned);
  const {vertexShader,fragmentShader} = THREE.ShaderLib.standard;
  const shader = {uniforms:{},vertexShader,fragmentShader};
  assigned.onBeforeCompile(shader);
  assert.equal(shader.vertexShader.match(/uniform mat4 wfLocal/g).length,1);
  const point = new THREE.Vector3().applyMatrix4(shader.uniforms.wfLocal.value);
  near(point.x,30);
  near(point.y,0);
  near(point.z,-12);
  assert.equal(shader.uniforms.wfDusk,nightLight);
  const map = shader.uniforms.wfApronMap.value;
  const {x,y,z,w} = shader.uniforms.wfLampUV.value;
  const i = Math.floor((x*29+z)*map.image.width);
  const j = Math.floor((y*-13+w)*map.image.height);
  const sample = map.image.data.subarray((j*map.image.width+i)*2,(j*map.image.width+i)*2+2);
  assert.ok(sample[0] > sample[1] && sample[0] > 85);
  let dropped=0;
  for (const item of [map,assigned,paint]) item.addEventListener('dispose',()=>dropped++);
  for (const child of parent.children) child.geometry.dispose();
  assert.equal(dropped,0);
  for (const child of lit.children) child.geometry.dispose();
  assert.equal(dropped,2);
  assert.equal(shader.uniforms.wfApronMap.value,null);
  wall.geometry.dispose();

  function lightsOfSite() {
    const lights = lightsOf();
    lights.bulb(0,0,'warm',1.11,6);
    return lights;
  }
});

test('the bridge lamps follow both lines of physical fixtures in a rotated frame', async () => {
  const {islandBridge} = await import('../src/sanya-harbour.js');
  const lights = lightsOf(), d = draft({lights});
  const grade=islandBridge(d,[310,20],[310,-511],lights);
  assert.equal(lights.lamps.length/7,33,'ten pairs at the top, three on each ramp and a central post');
  let i=0;
  for (let segment=0;segment<3;segment++) {
    const [a,ha]=grade[segment], [b,hb]=grade[segment+1];
    const n=segment===1 ? 10 : 3;
    for (let j=0;j<n;j++) {
      const t=(j+.5)/n, along=a+t*(b-a), rise=ha+t*(hb-ha);
      const [u,v]=lights.pools[i/2];
      near(u,310);
      near(v,20-along);
      for (const side of [-1,1]) {
        const [x,y,z]=lights.lamps.slice(i*7,i*7+3);
        near(x,310+side*7.63);
        near(y,rise+7.56);
        near(z,20-along);
        i++;
      }
    }
  }
});

test('both verges keep their lamp heads over the road and stop for a sloping deck',async()=>{
  const {avenueLights,vergeLights}=await import('../src/avenue-lights.js');
  const lights=lightsOf(), posts=[];
  vergeLights(posts,lights,[[0,0],[156,0],[194,0,5.2],[252,0,5.2]],22,
    (x,z)=>!(x<20 && z>0),{base:3.02});
  assert.equal(posts.length,7);
  assert.equal(lights.lamps.length,7*posts.length);
  const group=new THREE.Group();
  avenueLights(group,posts);
  const mesh=group.getObjectByName('boulevard lights');
  const m=new THREE.Matrix4(), lens=new THREE.Vector3();
  for(let i=0;i<mesh.count;i++) {
    mesh.getMatrixAt(i,m);
    lens.set(2.54,8.86,0).applyMatrix4(m);
    const [x,y,z]=lights.lamps.slice(i*7,i*7+3);
    near(lens.x,x);
    near(lens.y,3.02+y);
    near(lens.z,z);
    assert.ok(Math.abs(z)<11 && x<156);
  }
  mesh.dispose();
  mesh.geometry.dispose();
});

test('at each port every village column has a bulb in the final night point batch',async()=>{
  const {streetDraft}=await import('../src/yulin-streets.js');
  const matrix=new THREE.Matrix4(), head=new THREE.Vector3(),point=new THREE.Vector3();
  for(const [east,dz] of [[true,0],[true,-1000],[false,0]]) {
    const group=new THREE.Group(), lights=lightsOf();
    const {finish}=streetDraft(group,lights,east,dz);
    finish();
    const lamps=group.getObjectByName('harbour lamps');
    const columns=group.getObjectByName('boulevard lights');
    const position=lamps.geometry.attributes.position;
    assert.equal(position.count,columns.count);
    assert.ok(columns.count>150);
    for(let i=0;i<columns.count;i++) {
      columns.getMatrixAt(i,matrix);
      head.set(2.54,8.86,0).applyMatrix4(matrix);
      point.fromBufferAttribute(position,i);
      assert.ok(head.distanceTo(point)<.001);
    }
    group.traverse(o=>{
      if(o.isInstancedMesh) o.dispose();
      o.geometry?.dispose();
    });
  }
});

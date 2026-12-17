import {after,test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {quezon,withCountries} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {coastField,mainlandOf} from '../src/world-ground.js';
import {frameFor,toGeo,toLocal} from '../src/world-frame.js';
import {avenues,bounds,rivers,streetPlan} from '../src/quezon-plan.js';
import {world} from './helpers.js';

const city=buildTargetScene(quezon,false,{world}),g=city.group;
const terrain=g.userData.ground;
after(()=>city.dispose());

test('the park, university, river and western wards share one unscored city',()=>{
  for (const [x,z] of [[0,0],[1586,-18],[-7240,2132],[-7654,-1866]]) {
    const at=toGeo(quezon,x,z);
    assert.ok(withCountries(world,{at,free:at}).scenes.some(({pir})=>pir===quezon));
    assert.equal(terrain.heightAt(x,z),3.02);
  }
  assert.deepEqual(city.evidence,[]);
  assert.ok(!world.pirs.some(p=>p.id===quezon.id));
  assert.equal(g.name,quezon.key);
  assert.ok(g.getObjectByName('university buildings'));
  assert.ok(g.getObjectByName('park and avenues'));
  assert.ok(g.getObjectByName('country lights').geometry.attributes.position.count>1000);
});

test('the surrounding region carries its own streets right up to the city limits',()=>{
  const district=mainlandOf(terrain),frame=frameFor(world,quezon),p=toLocal(frame,quezon);
  assert.deepEqual(district.box,bounds);
  assert.deepEqual(district.box,quezon.box);
  assert.ok(district.continuousCity);
  const field=coastField(frame,p.x,p.z,[{...district,x:p.x,z:p.z}]);
  for(const [x,z] of [[-8200,0],[3080,0],[0,-3080],[0,5130]]) {
    const sample=field.at(p.x+x,p.z+z);
    assert.ok(sample.shore<0);
    assert.equal(sample.wild,1);
  }
});

test('a lane or canal bisecting a long diagonal plot rules out the whole building',()=>{
  const plan=streetPlan();
  assert.ok(avenues.length>30);
  assert.ok(rivers.every(r=>r.path.length>120));
  assert.ok(plan.open(370,247,92,16,.8,.6));
  plan.stamp(395,228,9,56,.39,0x666666,0,2);
  assert.equal(plan.read(370,247),0);
  assert.ok(!plan.open(370,247,92,16,.8,.6));
  assert.ok(!plan.open(3073,111,3,3,1,0));
});

test('the painted roofs match each dwelling and none occupies the inner circle',()=>{
  const mat=terrain.lands[0].mesh.material;
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
  mat.onBeforeCompile(shader);
  const {width,height,data}=shader.uniforms.wfPlan.value.image;
  const [west,north,east,south]=bounds;
  let total=0,matches=0;
  for (const name of ['flat houses','pitched houses']) {
    const mesh=g.getObjectByName(name), a=mesh.instanceMatrix.array;
    assert.ok(mesh.isInstancedMesh);
    for(let i=0;i<mesh.count;i++) {
      const x=a[16*i+12],z=a[16*i+14];
      if (!(x*x+z*z>274**2)) assert.fail(name+' in roundabout at '+x+','+z);
      const u=Math.floor((x-west)*width/(east-west)),v=Math.floor((z-north)*height/(south-north));
      if (data[(v*width+u)*4+3]===255) matches++;
      total++;
    }
  }
  assert.ok(total>100000 && matches/total>.993);
});

test('the close shops, porches, eaves and wings cull at altitude and return in the same order',()=>{
  g.updateMatrixWorld(true);
  const camera=new THREE.PerspectiveCamera(52,1.6,1,48000);
  for (const id of ['ridge','shop','wing','canopy']) {
    const m=g.getObjectByName('residential '+id);
    assert.ok(m.count>9000);
    const draw=h=>{
      camera.position.set(-2423,h,2104);
      camera.lookAt(-2423,0,2043);
      camera.updateMatrixWorld();
      m.parent.update(camera);
      return m.count;
    };
    const n=draw(230);
    assert.ok(n>0 && n<2000);
    const first=m.instanceMatrix.array.slice(0,16*n);
    assert.equal(draw(9200),0);
    assert.equal(draw(230),n);
    assert.deepEqual(first,m.instanceMatrix.array.slice(0,16*n));
  }
});

test('broadcast sites and construction remain outside the circle and the right of way',()=>{
  const {masts,towers}=g.getObjectByName('Quezon skyline').userData.layout;
  assert.equal(masts.length,3);
  assert.ok(towers.length>90);
  const all=[...masts,...towers];
  const distance=(x,z,[u,v],[a,b])=>{
    const dx=a-u,dz=b-v;
    const k=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-u-k*dx,z-v-k*dz);
  };
  for(const [x,z] of all) {
    assert.ok(Math.hypot(x,z)>300);
    for (const {path,width} of avenues.concat(rivers)) for(let i=1;i<path.length;i++)
      assert.ok(distance(x,z,path[i-1],path[i])>=width/2+20);
  }
  const trim=g.getObjectByName('Quezon balcony returns');
  const camera=new THREE.PerspectiveCamera(45,1.6,1,48000);
  g.updateMatrixWorld(true);
  const draw=h=>{
    camera.position.set(towers[0][0]+175,h,towers[0][1]+175);
    camera.lookAt(towers[0][0],60,towers[0][1]);
    camera.updateMatrixWorld();
    trim.parent.update(camera);
    return trim.count;
  };
  const count=draw(123);
  assert.ok(count>200);
  assert.equal(draw(17600),0);
  assert.equal(draw(123),count);
});

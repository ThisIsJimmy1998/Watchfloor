import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {islandLife,islandRoutes,islandWalks} from '../src/reef-life.js';
import {roadTraffic} from '../src/airfield-traffic.js';
import {SITES,toSite,toIsland} from '../src/scenes-reef.js';

const view={x:0,z:0,radius:5000,pixel:.33};
const sceneAt=site=>p=>toSite(p,SITES[site]);
function openStreet(x,z) {
  assert.ok(Math.abs(x)>=300 || z<=-170 || z>=240,`central apron at ${x}, ${z}`);
  // (the strip ends with the runway's stopway; the south-western tip has a street of its own beyond it)
  assert.ok(z<51 || z>224 || x>1475,`airfield strip at ${x}, ${z}`);
}

test('visitors and delivery traffic stay on the streets in both island coordinate frames',()=>{
  let first;
  for(const site of ['FIGHTERS','RADARS']) {
    const at=sceneAt(site), roads=islandRoutes(at), walks=islandWalks(at);
    const frame=[];
    assert.ok(walks.length>30 && roads.length>25);
    assert.equal(new Set(roads.map(r=>r.seed)).size,roads.length);
    function record(p) {
      const [x,z]=toIsland([p.x,p.z],SITES[site]);
      openStreet(x,z);
      frame.push(x,z,p.y,p.speed);
    }
    const update=roadTraffic(roads,record);
    for(const t of [-22647.2,0,41.21,54022.3]) {
      update(t,view);
      for (const walk of walks) for(const person of walk.people) record(person.at(t));
    }
    assert.ok(frame.length>=4000);
    if(first) {
      assert.equal(frame.length,first.length);
      for(let i=0;i<first.length;i++) assert.ok(Math.abs(frame[i]-first[i])<.0001);
    }
    first=frame;
  }
});

test('after the scene leaves the screen the same streets reappear in a rewind',()=>{
  const group=new THREE.Group();
  islandLife(group,sceneAt('FIGHTERS'));
  const at=t=>{
    group.userData.animate(t,view);
    const actors=[];
    group.traverseVisible(o=>{
      if(!o.isInstancedMesh || !o.instanceColor || !o.count) return;
      actors.push([o.name,...o.instanceMatrix.array.slice(0,o.count*16)]);
    });
    return actors;
  };
  const a=at(700);
  assert.ok(a.some(([name])=>name==='passing cars'));
  assert.ok(a.some(([name])=>name==='ground crew'));
  assert.notDeepEqual(at(711),a);
  group.userData.animate(3152);
  assert.ok(group.children.every(o=>!o.visible));
  assert.deepEqual(at(700),a);
  group.userData.disposeTraffic();
  assert.equal(group.children.length,0);
});

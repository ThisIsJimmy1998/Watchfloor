import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {buildTargetScene} from '../src/target-scenes.js';
import {laUnion, countriesInView, withCountries} from '../src/country-places.js';
import {ponds} from '../src/lowland-farms.js';
import {toGeo} from '../src/world-frame.js';
import {mainlandOf} from '../src/world-ground.js';
import {strandAt} from '../src/scenes-la-union.js';
import {world} from './helpers.js';

const scene = buildTargetScene(laUnion,false,{world});
const ground = scene.group.userData.ground;
after(() => scene.dispose());

test('the pier, ponds and inlet are part of the same scenic place', () => {
  const view = {free:toGeo(laUnion,-2150,100),at:toGeo(laUnion,680,1200),extent:3200};
  assert.ok(countriesInView(world,view).includes(laUnion));
  assert.ok(withCountries(world,view).scenes.some(e=>e.pir===laUnion));
  assert.deepEqual(scene.evidence,[]);
  assert.deepEqual(scene.hulls,[]);
  assert.deepEqual(mainlandOf(ground).cut,[false,true,true,true]);
  assert.ok(!world.pirs.some(p=>p.id===laUnion.id));
});

test('all waterfront trees, buildings and pavements are on dry ground', () => {
  const kinds = ['woodland','avenue palms','coastal streets','coastal neighbourhood'];
  const seen = new Set();
  scene.group.traverse(mesh => {
    if (!mesh.isMesh || !kinds.includes(mesh.name)) return;
    const p = mesh.geometry.attributes.position, m = mesh.instanceMatrix?.array;
    const count = m ? mesh.count : p.count;
    for (let i=0; i<count; i++) {
      const x = m ? m[16*i+12] : p.getX(i), z = m ? m[16*i+14] : p.getZ(i);
      assert.ok(ground.chart.at(x,z).shore<0,mesh.name+' at '+x+','+z);
    }
    seen.add(mesh.name);
  });
  assert.equal(seen.size,kinds.length);
});

test('the coast road maintains its beach margin through every bend', () => {
  for (let z=-2930; z<2170; z+=20) {
    const x = strandAt(z);
    assert.ok(ground.chart.at(x-42,z).shore>0);
    assert.ok(ground.chart.at(x+43,z).shore<0);
  }
  assert.equal(ground.heightAt(-188,-1073),0);
  assert.ok(ground.chart.at(150,2606).depth>1.4);
});

test('the irregular ponds have closed, raised banks and a recessed water surface', () => {
  const cells = ponds();
  assert.ok(cells.length >= 85);
  const mesh = scene.group.getObjectByName('brackish ponds');
  const {position,water,normal} = mesh.geometry.attributes;
  assert.ok(mesh.geometry.index.count>42000);
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(normal.array.every(Number.isFinite));
  for (let i=0;i<position.count;i++) {
    assert.ok(position.getY(i)>3.02);
    if (water.getX(i)) assert.ok(position.getY(i)<3.17);
    else assert.ok(position.getY(i)>3.23);
  }
  assert.ok(new Set(cells.map(c=>c.outline.length)).size>10);
});

test('river sediment stays within the catchment and disperses offshore', () => {
  const sample = (x,z) => ground.chart.at(x,z);
  assert.ok(ground.sea.every(s=>s.wfEstuary.value===1));
  for (const p of [[152,2592],[905,2874],[1866,3153],[2467,3446],[2926,3544]]) {
    const water = sample(...p);
    assert.ok(water.shore>0 && water.depth>.5,JSON.stringify([p,water]));
    assert.ok(water.turbid>.52,JSON.stringify([p,water]));
  }
  assert.ok(sample(-491,2535).turbid>sample(-1230,2480).turbid);
  assert.equal(sample(-292,-510).turbid,0);
});

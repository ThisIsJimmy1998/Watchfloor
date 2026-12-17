import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {frameById,frameFor,toGeo,toLocal,siteGroups} from '../src/world-frame.js';

test('approaching an airfield from two open cells keeps the pavement under the aircraft',()=>{
  for(const [id,base] of Object.entries(world.bases)) {
    const a=toGeo(base,-559,-2502), b=toGeo(base,1066,-3905);
    const first=frameFor(world,a), other=frameFor(world,b);
    assert.equal(first.id,'field:'+id);
    assert.equal(first,other);
    assert.equal(frameById(world,other.id),first);
    const point=toLocal(frameFor(world,b,first),b);
    assert.ok(Math.hypot(point.x-1066,point.z+3905)<.001);
    const old=frameById(world,'open:10:118.5');
    assert.equal(frameFor(world,a,old),first);
    assert.equal(frameFor(world,toGeo(base,0,51000),old,{...a,agl:48}),first);
    assert.notEqual(frameFor(world,toGeo(base,0,51000),first),first);
    assert.ok(!siteGroups(world).some(g=>g.frame===first));
  }
  assert.equal(frameById(world,'field:missing'),null);
  assert.equal(frameById(world,'open:10:118.5').lon,118.5);
});

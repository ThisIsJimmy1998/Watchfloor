import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {draft} from '../src/target-works.js';
import {_test} from '../src/scenes-hainan.js';
import {landingRoad, yalongLandings} from '../src/yalong-landings.js';

test('both Yalong decks cross the beach from a dry service apron and share a single batch', () => {
  const plan = _test.planOf(_test.layoutOf(world));
  const dry = (x,z) => _test.within(plan.specs[0][0],x-plan.ox,z-plan.oz);
  const d = draft();
  yalongLandings(d);
  assert.equal(d.claims.length,3);
  const [[cx,cz,hw,hd,yaw], ...piers] = d.claims;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  for (const u of [-hw,hw]) for (const v of [-hd,hd]) assert.ok(dry(cx+u*c+v*s,cz-u*s+v*c));
  assert.ok(d.taken(...landingRoad.at(-1)));
  assert.ok(landingRoad.every(p => dry(...p)));
  const [x,z] = landingRoad[0];
  assert.equal((x-9000)/1800,(z+2400)/1000);
  for (const [x,z,,,angle] of piers) {
    assert.equal(angle,yaw);
    assert.ok(dry(x-50*s,z-50*c));
    for (let t=90;t<790;t+=25) assert.ok(!dry(x+t*s,z+t*c));
  }
  const meshes=[];
  d.flush(null,3.02).traverse(m=>{if (m.isMesh) meshes.push(m);});
  assert.equal(meshes.length,1);
  assert.ok(meshes[0].geometry.attributes.position.count/3<5000);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {photoAssignments} from '../src/photo-assignments.js';

const original=JSON.parse(readFileSync(new URL('../../watchfloor/data/continuous_scenario.json',import.meta.url)));
const assets=[['R-SURF-01','ship'],['R-LOG-01','logistics'],['R-AIR-01','aircraft'],['R-CARGO-01','transport']].map(([id,kind])=>({id,kind,side:'red'}));
assets.push({id:'B-EO-01',kind:'aircraft',side:'blue'},{id:'Ferry',kind:'ship',side:'neutral'});

test('every desk-only chapter has playable photography rules and keeps the same release and deadline',()=>{
  const world={assets,pirs:original.pirs,events:original.pirs.map(p=>({kind:'pir_issued',pir:p.id})),meta:{fictional:true}};
  const copy=structuredClone(world);
  const game=photoAssignments(world);
  assert.deepEqual(world,copy);
  assert.equal(game.pirs.length,14);
  for(const [i,p] of game.pirs.entries()){
    assert.equal(p.issued,world.pirs[i].issued);
    assert.equal(p.deadline,world.pirs[i].deadline);
    assert.ok(p.evidence_requirements.accepted_sensors.every(m=>['EO','SAR'].includes(m)));
    assert.equal(game.events[i].detail,p.question);
    if(['PIR-04','PIR-05','PIR-08','PIR-11'].includes(p.id)){
      assert.ok(p.assets.length);
      assert.ok(p.assets.every(id=>id.startsWith('R-')));
    }
  }
  assert.deepEqual(game.pirs[4].evidence_requirements.windows,[[7200,21600],[21600,36000]]);
  assert.deepEqual(photoAssignments(game),game);
  const other={...world,meta:{}};
  assert.equal(photoAssignments(other),other);
});

test('the group and closing assignments retain their designated photo subjects',()=>{
  const world={meta:{fictional:true},pirs:original.pirs,assets:original.fleet.flatMap(a=>
    Array.from({length:a.count},(_,n)=>({side:a.side,kind:a.kind,id:a.prefix+'-'+String(n+1).padStart(2,'0')})))};
  const p=photoAssignments(world).pirs;
  assert.deepEqual(p[0].assets,['R-SURF-01','R-SURF-05']);
  assert.deepEqual(p[5].assets,['R-SOUTH-01','R-SOUTH-04']);
  const patrols=p[4].assets.filter(id=>/^R-(AIR|PATROL)-/.test(id));
  assert.equal(patrols.length,5);
  assert.equal(p[4].assets.filter(id=>id.startsWith('R-CARGO-')).length,5);
  assert.deepEqual(new Set(p[13].assets), new Set([...p[0].assets,...patrols,...p[5].assets]));
  assert.ok(p[1].assets.some(id=>id.startsWith('R-CARGO-')));
});

test('the two-shift photo brief allows cargo and preserves earlier satellite credit',()=>{
  const originalBrief=original.pirs.find(p=>p.id==='PIR-05');
  const event={kind:'pir_issued',pir:originalBrief.id};
  const game=photoAssignments({meta:{fictional:true},assets,pirs:[originalBrief],events:[event]});
  const [brief]=game.pirs;
  assert.match(brief.title,/two shifts/);
  assert.match(brief.question,/cargo traffic/);
  assert.deepEqual(brief.assets,['R-AIR-01','R-CARGO-01']);
  assert.equal(game.events[0].title,'New requirement · '+brief.title);
  assert.equal(game.events[0].detail,brief.question);
  assert.deepEqual(brief.evidence_requirements.accepted_sensors,['EO']);
  assert.equal(brief.evidence_requirements.minimum_observations,2);
});

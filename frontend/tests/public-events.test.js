import test from 'node:test';
import assert from 'node:assert/strict';
import {publicEvents} from '../src/public-events.js';
import {eventsAt} from '../src/timeline.js';

test('public schedule preserves collection events, ordinary White notices and recovery times', () => {
  const calibration = {id:'WHITE-02', side:'white', t:5, end:20, title:'Calibration', asset:'B-EO-01',
    effects:[{type:'availability', target:{asset:'B-EO-01'}, reason:'Calibration'}]};
  const recovery = {id:'WHITE-02-RECOVERY', side:'white', t:20, kind:'white_recovery',
    title:'Ready', recovers:calibration.id, dependencies:[calibration.id]};
  const evidence = {id:'result-1', side:'blue', kind:'collection_result', t:50, collection:'1', detail:'Evidence'};
  const world = {assets:[{side:'red',id:'R-01'}], events:[
    {id:'SECRET', side:'red', t:0}, calibration, {id:'hidden', kind:'red_decision', t:8},
    recovery, {id:'other', asset:'R-01', t:25}, evidence
  ]};
  const schedule = publicEvents(world);
  assert.deepEqual(schedule, [calibration, recovery, evidence]);
  assert.deepEqual(eventsAt(schedule, 10), [calibration]);
  assert.deepEqual(publicEvents({}), []);
});

test('triggered White updates retain priority and timing without revealing their source', () => {
  const decision = {id:'RED-R-AIR-01-00000', t:0, side:'red', title:'Kestrel 01 · recovering'};
  const effect = {type:'priority', operation:'set', value:1, target:{pir:'PIR-13'}, start:300, end:2100};
  const update = {id:'DESK-PIR-13', t:300, end:2100, side:'white', pir:'PIR-13', kind:'white_inject',
    title:decision.title, detail:decision.title, trigger_id:decision.id, recovery:decision.title,
    observations:[{own:decision.title}], effects:[{...effect, reason:decision.title}]};
  const recovery = {id:'notice-2', t:2100, kind:'white_recovery', side:'white',
    title:decision.title, detail:decision.title, recovers:update.id, dependencies:[update.id]};
  const world = {events:[decision, update, recovery]};
  const original = structuredClone(world);
  const schedule = publicEvents(world);
  assert.deepEqual(schedule.map(e => e.t), [300,2100]);
  assert.deepEqual(schedule[0].effects, [effect]);
  assert.match(schedule[0].detail, /PIR-13.*P1/);
  assert.equal(schedule[1].detail, schedule[0].recovery);
  assert.doesNotMatch(JSON.stringify(schedule), /Kestrel|RED-|trigger_id|observations/);
  assert.deepEqual(world, original);
  assert.deepEqual(publicEvents({events:schedule}), schedule);
});

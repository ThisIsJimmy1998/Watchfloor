import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {forgetGames,openGame} from '../src/game.js';
import {dtg} from '../src/geo.js';
import {debriefReplay} from '../debrief-replay.js';
import {redOrders} from '../outbrief.js';

const world=JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../../../',import.meta.url),encoding:'utf8',maxBuffer:8e6}));
const t=world.duration;

test('final-only replay uses the same stage, move and time as OPFOR decisions',()=>{
  forgetGames();
  const game=openGame(world,null), before=JSON.stringify(game.log);
  assert.throws(()=>debriefReplay(world,game,t-.001),/still running/);
  const replay=debriefReplay(world,game,t);
  assert.ok(replay.events.every(e=>!e.title.includes('to the decision')));
  assert.ok(replay.events.some(e=>e.title==='J2 · Reporting status'));
  const orders=redOrders(world,game,t);
  const moves=replay.events.filter(e=>e.move!=null);
  assert.equal(moves.length,orders.stages.reduce((n,s)=>n+s.moves.length,0));
  for (const e of moves) {
    const original=orders.stages[e.stage].moves[e.move];
    const pin=replay.stages[e.stage].moves[e.move];
    assert.equal(e.t,pin.t);
    assert.equal(dtg(e.t),original.issued);
    assert.ok(e.title.includes(original.label) && e.detail.includes(original.effect));
    if (e.place) assert.ok(Number.isFinite(e.lat) && Number.isFinite(e.lon));
  }
  assert.ok(replay.events.every((e,i,a)=>e.t>=0 && e.t<=t && (!i || e.t>=a[i-1].t)));
  assert.equal(JSON.stringify(game.log),before);
});

test('timeline preserves worksheet edits, channel outcomes and the inspected time',()=>{
  forgetGames();
  const game=openGame(world,null);
  const pir=world.pirs[0].id, shot={id:'IMG-001',pir,t:50,availableAt:110,asset:'LEGION-4',mode:'EO',
    finding:{t:200,note:'Update'}};
  const reports=[
    {id:'RPT-002',pir,t:210,action:'QUALIFY',delivery:{status:'failed_channel_down'}},
    {id:'RPT-003',pir,t:t-5,action:'QUALIFY',delivery:{status:'delivered',at:t+200},retryOf:'RPT-002'},
    {id:'RPT-004',pir,t:t-2,action:'ESCALATE',delivery:{status:'delivered',at:t-2}}
  ];
  const orders=[{asset:game.sim.aircraft.keys().next().value,t:200,crew:'hold',id:'ORD-000'}];
  const log={...game.log,orders,shots:[shot],worksheets:{'IMG-001':{prior:[{finding:{t:120,note:'Initial'}}]}},reports};
  const before=JSON.stringify(log);
  const {events}=debriefReplay(world,{log,sim:game.sim},t);
  assert.deepEqual(events.filter(e=>e.title.includes('Worksheet')).map(e=>[e.t,e.detail]),[[120,'Initial'],[200,'Update']]);
  const filings=events.filter(e=>e.lane===3);
  assert.ok(events.some(e=>e.title.endsWith('Crew · hold') && Number.isFinite(e.lat)));
  assert.match(filings[2].detail,/LTIOV extension granted/);
  assert.doesNotMatch(filings[2].detail,/Delivered/);
  assert.match(filings[0].detail,/Channel down/);
  assert.match(filings[1].detail,/Retry of RPT-002\nIn transit/);
  assert.equal(JSON.stringify(log),before);
});

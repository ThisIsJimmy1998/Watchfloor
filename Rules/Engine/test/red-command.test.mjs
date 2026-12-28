import test from 'node:test';
import assert from 'node:assert/strict';
import {commandOrders, createRedCommand, pairAllowed, PLAN_KEYS} from '../src/red-command.js';
import {patrolFlight, scoutAt, scoutPosition} from '../src/red-sky.js';
import {km} from '../src/geo.js';

test('Red reacts to delayed changes, coalesces activity and preserves the scheduled backup',()=>{
  const post=createRedCommand(75);
  const reports=[
    {source:'MALE',t:0,noticed:480,count:3,base:'FIELD'},
    {source:'satellite',sector:'E',t:0,noticed:900,count:0},
    {source:'radar',sector:'W',t:300,noticed:600,count:1},
    {source:'radar',sector:'W',t:420,noticed:720,count:1},
    {source:'HALE',t:600,noticed:1080,count:1,base:'FIELD'}
  ];
  const links=[{t:810,channel:'BACKUP'}];
  const check=(t,scheduled=false)=>post.next(t,reports,links,scheduled);
  assert.equal(check(480),undefined);
  assert.equal(check(599),undefined);
  assert.equal(check(600),'radar reported 1 aircraft in sector W');
  assert.equal(check(1080,true),undefined);
  const update=check(1320);
  assert.match(update,/HALE reported 1 aircraft on ground at FIELD/);
  assert.match(update,/Transmission on BACKUP/);
  assert.doesNotMatch(update,/radar|satellite/);
  assert.equal(check(2400),undefined);
  assert.equal(check(2460,true),'Scheduled review');
});

test('command seeds select reproducible initial plans independently of physics',()=>{
  const plans=Array.from({length:100},(_,i)=>createRedCommand(i+1).plan);
  assert.deepEqual(new Set(plans),new Set(PLAN_KEYS));
  assert.equal(createRedCommand(55).plan,plans[54]);
});

test('one reserve hold, one commitment per resource and one order per target',()=>{
  const male={type:'UAS_MALE',target:'E'}, fighter={type:'FIGHTER_CAP',target:'W'};
  assert.ok(pairAllowed(male,fighter));
  assert.ok(!pairAllowed(male,{type:'UAS_HALE',target:'W'}));
  assert.ok(!pairAllowed(fighter,{type:'FIGHTER_RETASK',target:'E'}));
  assert.ok(!pairAllowed(fighter,{type:'DECOY',target:'W'}));
  assert.ok(!pairAllowed(fighter,{type:'HOLD',target:'RESERVE'}));
  assert.ok(!pairAllowed({type:'REROUTE',target:'GROUP'},{type:'REROUTE',target:'GROUP'}));
});

test('a redirected flight travels continuously from its former orbit to the next',()=>{
  const f=patrolFlight({seed:32},{id:'P',lat:12,lon:118,from:2000,until:7200},0);
  f.start=0;
  f.transfer={lat:13,lon:117};
  assert.ok(km(scoutAt(f,0),f.transfer)<1e-6);
  assert.ok(km(scoutPosition(f,1999),scoutAt(f,2000))<.188);
  assert.equal(scoutAt(f,10).phase,'inbound');
  assert.equal(scoutAt(f,2000).phase,'orbit');
});

test('new contacts allow a plan change while all slots are committed without creating extra assets',()=>{
  const post=createRedCommand(75);
  const world={pirs:[],doctrine:{stages:[{key:'shape'}],lines:{},moves:{}}};
  const sim={red:[],pirs:[]};
  const snapshot={t:600,stage:'shape',tempo:{},capacity:1,observations:[
    {kind:'own_measure',action:'UAS_RECON',target:'FIELD',scoutType:'MALE',until:3600}
  ]};
  const log={agents:[{role:'red',t:600,plan:'deceive',source:'model'}]};
  const choices=commandOrders(post,world,sim,log,snapshot,'New contact',(list,context)=>{
    assert.equal(context.active[0].type,'UAS_MALE');
    assert.deepEqual(list.map(m=>m.type),['HOLD']);
    return list;
  });
  assert.equal(post.plan,'deceive');
  assert.equal(choices[0].type,'HOLD');
  assert.deepEqual(commandOrders(post,world,sim,log,snapshot,'Scheduled review',()=>assert.fail()),[]);
});

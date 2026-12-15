import test from 'node:test';
import assert from 'node:assert/strict';
import {canExtend, extendDeadline, extensionCount, withExtensions} from '../src/extensions.js';
import {assignDrone, stopsFor} from '../src/autopilot.js';
import {pirsAt} from '../src/timeline.js';
import {flightRoster} from './fixtures/cameras.js';

const hour=3600;
function watch(id){
  return {
    id,seed:9,epoch:'day-1',duration:24*hour,meta:{fictional:true},
    assets:[{id:'cam',side:'blue',kind:'drone',roster:flightRoster[0],route:[{t:0,lat:0,lon:0,alt:1}]}],
    pirs:['a','b','c'].map(id=>({id,issued:0,deadline:4*hour,lat:1,lon:2,priority:1}))
  };
}

function storage(context,get){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{get,configurable:true});
  context.after(()=>{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  });
}

test('the final hour includes its first instant and excludes the deadline',context=>{
  storage(context,()=>undefined);
  const world=watch('limits');
  assert.equal(withExtensions(world,0),world);
  for(const t of [-1,NaN,Infinity,3*hour-.001,4*hour,5*hour]){
    assert.equal(canExtend(world,'a',t),false);
    assert.equal(extendDeadline(world,'a',t),false);
  }
  assert.equal(canExtend(world,'a',3*hour),true);
  assert.equal(canExtend(world,'a',4*hour-.001),true);
  assert.equal(canExtend(world,'missing',3*hour),false);
  assert.equal(extensionCount(world,4*hour),0);
  world.pirs[0].issued=3*hour+5;
  assert.equal(canExtend(world,'a',3*hour),false);
  world.pirs[1].deadline=18*hour;
  world.pirs[2].deadline=18*hour+.01;
  assert.equal(canExtend(world,'b',18*hour-1),true);
  assert.equal(canExtend(world,'c',18*hour-1),false);
});

test('answered and windowed briefs cannot consume a decision',context=>{
  storage(context,()=>undefined);
  const world=watch('answered');
  const t=3*hour;
  world.pirs[0].evidence_requirements={windows:[[0,hour],[hour,4*hour]]};
  world.pirs[1].answer_supported=true;
  world.collections=[{pir:'c',t,completed_at:t+30,result:{confidence:.9,sensor:'EO'}}];
  assert.equal(canExtend(world,'c',t),true);
  for(const {id} of world.pirs)assert.equal(extendDeadline(world,id,t+30),false);
  assert.equal(extensionCount(world,t+30),0);
});

test('two grants per watch, once per brief, without changing the original or spending in replay',context=>{
  storage(context,()=>{throw new Error('private mode');});
  const world=watch('two'), original=structuredClone(world);
  const t=3*hour+50;
  assert.ok(extendDeadline(world,'a',t));
  const first=withExtensions(world,t);
  assert.equal(first.pirs[0].deadline,10*hour);
  assert.equal(first.pirs[0].originalDeadline,4*hour);
  assert.equal(first.pirs[0].extendedAt,t);
  assert.equal(first.pirs[1],world.pirs[1]);
  assert.equal(withExtensions(first,t),first);
  assert.deepEqual(world,original);
  assert.equal(extendDeadline(first,'a',t),false);
  assert.equal(extendDeadline(world,'a',t),false);
  assert.equal(extendDeadline(first,'a',9*hour),false);
  assert.equal(extendDeadline(world,'b',t-1),false);
  assert.equal(extensionCount(first,t-1),0);
  assert.ok(extendDeadline(first,'b',t+1));
  assert.equal(extendDeadline(world,'c',t+2),false);
  const both=withExtensions(first,t+1);
  assert.deepEqual(both.pirs.map(p=>p.deadline),[10*hour,10*hour,4*hour]);
  assert.equal(extensionCount(both,t),1);
  assert.equal(extensionCount(world,t+1),2);
  const earlier=withExtensions(both,t-1);
  assert.deepEqual(earlier.pirs,world.pirs);
  assert.equal(earlier.meta.playback_high_water,t+1);
  assert.deepEqual(withExtensions(earlier,t+1),both);
});

test('cold reload preserves post-deadline flight orders and protects a decision ahead of the checkpoint',async context=>{
  const data=new Map();
  storage(context,()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}));
  const world=watch('reload.offline.0');
  world.meta.playback_time=3*hour;
  world.meta.playback_high_water=3*hour+60;
  assert.equal(extendDeadline(world,'a',3*hour),false);
  assert.equal(extendDeadline({...world,meta:{committed_time:3*hour+1}},'a',3*hour),false);
  const t=3*hour+61;
  assert.ok(extendDeadline(world,'a',t));
  const late=5*hour;
  const extended=withExtensions(world,late);
  assert.deepEqual(stopsFor(extended,late).map(p=>p.id),['a']);
  assert.ok(assignDrone(extended,'cam','a',late));
  const fresh=await import('../src/extensions.js?cold');
  const flights=await import('../src/autopilot.js?cold-extension');
  const early=fresh.withExtensions(world,world.meta.playback_time);
  assert.deepEqual(early.pirs,world.pirs);
  assert.equal(early.meta.playback_time,3*hour);
  assert.equal(early.meta.playback_high_water,t);
  assert.equal(fresh.canExtend(early,'b',t-1),false);
  const live=flights.flightWorld(fresh.withExtensions(early,world.duration));
  assert.equal(flights.flightStatus(live,'cam',late).pirId,'a');
  assert.equal(live.meta.playback_high_water,late);
  assert.equal(fresh.withExtensions(live,t).meta.playback_high_water,late);
  assert.equal(pirsAt(live,late)[0].status,'active');
  assert.equal(pirsAt(live,10*hour)[0].status,'expired');
  for(const change of [{id:'reload.offline.1'},{epoch:'day-2'},{seed:12}]){
    assert.equal(fresh.extensionCount({...world,...change},late),0);
  }
});

test('restore sorts valid decisions and rejects duplicate, expired and implausible rows',context=>{
  const world=watch('invalid');
  const t=3*hour;
  storage(context,()=>({getItem:()=>JSON.stringify([
    null,{pirId:'c',t:t-1},{pirId:'missing',t},{pirId:'b',t:t+3},
    {pirId:'a',t:t+1,deadline:50000},{pirId:'a',t},{pirId:'b',t:4*hour},
    {pirId:'c',t:t+2}
  ])}));
  const live=withExtensions(world,t+4);
  assert.equal(extensionCount(live,t),1);
  assert.equal(extensionCount(live,t+4),2);
  assert.deepEqual(live.pirs.map(p=>p.deadline),[10*hour,4*hour,10*hour]);
  assert.equal(live.meta.playback_high_water,t+2);
});

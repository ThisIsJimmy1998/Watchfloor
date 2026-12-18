import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate, targetsAt, aircraftAt, lookAt} from '../src/game.js';
import {flightAt} from '../src/blue-flight.js';
import {sightOf} from '../src/blue-sight.js';
import {feedAccess, cameraAccess, INITIAL_CLIMB_SECONDS} from '../src/feed-access.js';
import {isSatellite, modesOf} from '../src/sensors.js';
import {availableLook, workflow} from '../src/workflow.js';

function trip(id, pir='PIR-3', profile='close') {
  const order = {id:'ORD-002', t:60, asset:id, pir, profile, runway:true};
  const sim = simulate(world, {orders:[order]}), source = world.assets.find(a => a.id === id);
  return {source, sim, order, access:(t,selected) => feedAccess(world,sim,source,t,selected)};
}

test('field access ends two minutes from wheels-up, not from tasking or runway release', () => {
  const {source,sim,access} = trip('MQ9-3');
  const climb = flightAt(world,sim,source,190);
  assert.equal(climb.phase,'climb');
  const cutoff = climb.movement.lift + INITIAL_CLIMB_SECONDS;
  for (const t of [0,60,climb.movement.roll,climb.movement.lift,cutoff-.01]) {
    assert.equal(access(t).state,'airfield');
    assert.equal(access(t).live,true);
  }
  assert.equal(flightAt(world,sim,source,cutoff).phase,'climb');
  assert.equal(access(cutoff).state,'transit');
  assert.equal(access(cutoff).live,false);
  assert.equal(access(3452).live,false);
});

test('the console and planning cues pick available radar before optical range and station arrival', () => {
  const {source,sim,order,access} = trip('MQ9-3');
  const target = targetsAt(sim,6500).find(p => p.id === order.pir);
  assert.equal(lookAt(world,sim,source,target,6500).reason,'range');
  const edge = access(6500);
  assert.equal(edge.state,'range');
  assert.equal(edge.at.phase,'transit');
  assert.equal(edge.mode,'SAR');
  assert.equal(edge.pir,order.pir);
  assert.equal(availableLook(world,sim,source,target,6500),true);
  assert.equal(availableLook(world,sim,source,target,355),false);
  const game = {world,sim,log:{orders:[order], shots:[], reports:[], fixes:[], escalations:[]}};
  assert.ok(workflow(world,game,6500).find(s=>s.id==='tasking').inReach.some(x=>x.pir===order.pir && x.asset===source.id));
  assert.equal(access(6900).mode,'EO');
  assert.equal(access(34000).mode,'IR');
});

test('a live scene is backed by a real look on an issued PIR, including other assignments and return flights', () => {
  let frames=0, other=0, standby=0, returning=0;
  for (const [id,pir,profile] of [['MQ4C-1','PIR-2','close'],['RQ170-1','PIR-3','close'],['RQ4-1','PIR-3','standoff']]) {
    const {sim,source,access} = trip(id,pir,profile);
    for (let t=0;t<world.duration;t+=120) {
      const current=access(t), at=aircraftAt(sim,id,t);
      if (['airfield','lost','damaged'].includes(current.state)) continue;
      const eligible=targetsAt(sim,t).filter(p=>p.deadline>t && modesOf(source).some(m=>lookAt(world,sim,source,p,t,m).ok));
      assert.equal(current.live,!!eligible.length,id+' '+t);
      if (!current.live) { standby++; continue; }
      frames++;
      if(current.pir!==pir) other++;
      if(at.phase==='rtb') returning++;
      assert.ok(eligible.some(p=>p.id===current.pir));
      const sight=sightOf(world,sim,source,t,{selected:current.pir,mode:current.mode,feed:current.state,airfield:true});
      assert.equal(sight.chosen?.pir.id,current.pir);
    }
  }
  assert.ok(frames && other && returning && standby);
});

test('recovery opens the field again, and a destroyed aircraft stays lost across refreshes', () => {
  const {sim,source,access}=trip('RQ170-1');
  const down=sim.aircraft.get(source.id).timeline.find(r=>r.phase==='turnaround').t;
  assert.equal(access(down-600).state,'transit');
  assert.equal(access(down-45).state,'airfield');
  assert.equal(access(down+25).state,'airfield');
  const game={sim,revision:1}, clock={t:down-45};
  const read=cameraAccess(world,game,clock,source);
  const initial=read();
  assert.equal(read(),initial);
  game.revision++;
  assert.notEqual(read(),initial);
  clock.t=0;
  assert.equal(read().state,'airfield');
  const ac=sim.aircraft.get(source.id);
  game.sim={...sim,aircraft:new Map(sim.aircraft).set(source.id,{...ac,lostAt:0})};
  assert.equal(read().state,'lost');
  assert.equal(read().live,false);
  const sat=world.satellites.find(isSatellite);
  assert.equal(feedAccess(world,game.sim,sat,clock.t).state,'satellite');
});

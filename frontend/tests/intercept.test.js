import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame} from './helpers.js';
import {aircraftAt, simulate} from '../src/game.js';
import {sightOf} from '../src/blue-sight.js';
import {snapshot, checkShape} from '../src/saves.js';
import {departureSound} from '../src/jet-sound.js';
import {lines} from '../src/radio-lines.js';

const source = world.assets.find(a => a.id === 'MQ9-1');
const id = source.id;
const time = 13120; // inbound to Yulin during QRA-LS on seed 42
const launch = () => {
  const game = newGame();
  assert.ok(game.order(id,'PIR-2','close',0).ok);
  return game;
};
const locked = {airfield:true,gaze:{locked:true,yaw:12,pitch:-40,fov:42}};

test('forward lock uses the live aircraft bearing on the ground, on departure and in cruise', () => {
  const {sim} = launch();
  const headings = new Set();
  for (const t of [20,240,time]) {
    const s = sightOf(world,sim,source,t,locked);
    assert.ok(Math.abs(s.free.yaw - s.horizon.heading) < 1e-6);
    assert.equal(s.free.pitch,0);
    headings.add(Math.round(s.free.yaw));
    const manual = sightOf(world,sim,source,t,{...locked,gaze:{...locked.gaze,locked:false}});
    assert.equal(manual.free.yaw,12);
  }
  assert.ok(headings.size >= 2);
});

test('one warning per encounter, then an engagement after a final collection window, including on reload', () => {
  const game = launch();
  assert.equal(game.intercept(id,20),null);
  assert.equal(game.intercept(id,240),null);
  const call = game.intercept(id,time);
  assert.ok(call);
  assert.equal(game.intercept(id,time+4),call);
  assert.equal(game.log.intercepts.length,1);
  assert.match(lines['J20.warning'][2],/进入限制空域/);
  const pair = sightOf(world,game.sim,source,time+5,locked).view.redAir.filter(a => a.phase === 'intercept');
  assert.equal(pair.length,2);
  assert.ok(pair.every(a => a.side === 'red' && a.type === 'PATROL'));
  const now = time + 81;
  assert.equal(game.respond(call,'proceed',now),true);
  assert.equal(game.respond(call,'retask',now+1),false);
  assert.ok(call.lossAt >= now+180 && call.lossAt < now+240);
  const save = snapshot(world,game,{t:now,highWater:now,rate:1});
  const replay = simulate(world,checkShape(save).log);
  for (const sim of [replay, game.sim]) {
    const last = aircraftAt(sim,id,call.lossAt-.01);
    assert.equal(last.lost,false);
    assert.equal(last.alt,aircraftAt(sim,id,now).alt);
    assert.equal(sightOf(world,sim,source,call.lossAt-1).chosen?.pir.id,'PIR-2');
    assert.equal(aircraftAt(sim,id,call.lossAt).lost,true);
    assert.equal(sim.aircraft.get(id).lostAt,call.lossAt);
    assert.equal(sim.events.filter(e => e.kind==='aircraft_lost' && e.asset===id).length,1);
  }
  assert.equal(game.intercept(id,call.lossAt+10),null);
  save.log.intercepts[0].responded = now+100;
  assert.throws(() => checkShape(save),/Invalid intercept/);
});

test('retask withdraws immediately and cancels the engagement, including on replay', () => {
  const game = launch(), call = game.intercept(id,time);
  assert.ok(game.respond(call,'retask',time+5));
  assert.equal(game.intercept(id,time+6),null);
  const replay = simulate(world,structuredClone(game.log));
  assert.equal(aircraftAt(replay,id,time+65).phase,'rtb');
  assert.equal(aircraftAt(replay,id,call.lossAt+60).lost,false);
});

test('closing an unanswered warning does not protect a collector staying on course', () => {
  const game = launch(), call = game.intercept(id,time);
  assert.equal(game.sim.aircraft.get(id).lostAt,call.lossAt);
  assert.equal(game.respond(call,'retask',call.lossAt),false);
});

test('the engine mix follows local fighter takeoffs and falls silent beyond the airfield', () => {
  const s = sightOf(world,launch().sim,source,20,{airfield:true});
  const pass = departureSound(s);
  assert.ok(pass.level > 0 && Math.abs(pass.pan) <= 1 && Number.isFinite(pass.pitch));
  const jet = s.view.traffic.find(a => a.phase === 'roll');
  assert.ok(jet);
  for (const change of [{type:'C130'}, {phase:'taxi'}, {phase:'final'}, {base:'other'}, {lat:jet.lat+2}]) {
    assert.equal(departureSound({...s,view:{traffic:[{...jet,...change}]}}),null);
  }
  assert.equal(departureSound({...s,flight:{...s.flight,agl:5000}}),null);
});

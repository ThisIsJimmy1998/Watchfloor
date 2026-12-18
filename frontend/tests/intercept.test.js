import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame, memoryStorage} from './helpers.js';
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

test('a recall before an unanswered warning expires counts through the final second', () => {
  for (const delta of [-60,-1,-.01,0]) {
    const game = launch(), call = game.intercept(id,time);
    const when = call.lossAt + delta - .01;
    const before = aircraftAt(game.sim,id,when);
    game.recall(id,call.lossAt+delta);
    const at = aircraftAt(game.sim,id,call.lossAt);
    assert.equal(at.phase,delta < 0 ? 'rtb' : 'lost');
    assert.deepEqual(aircraftAt(game.sim,id,when),before);
    const replay = simulate(world,structuredClone(game.log));
    assert.deepEqual(aircraftAt(replay,id,call.lossAt),at);
  }
});

test('a stale warning cannot reverse a recall, and proceeding remains binding', () => {
  const withdrawn = launch(), warning = withdrawn.intercept(id,time);
  withdrawn.recall(id,time+1);
  assert.equal(withdrawn.intercept(id,time+65),null);
  assert.equal(withdrawn.respond(warning,'proceed',time+65),false);
  assert.equal(aircraftAt(withdrawn.sim,id,warning.lossAt).phase,'rtb');
  const committed = launch(), call = committed.intercept(id,time);
  assert.equal(committed.respond(call,'proceed',time+1),true);
  committed.recall(id,call.lossAt-1);
  assert.equal(aircraftAt(committed.sim,id,call.lossAt).lost,true);
});

test('a lost aircraft refuses both tasking and crew commands without saving them', () => {
  const game = launch(), call = game.intercept(id, time);
  assert.ok(game.respond(call, 'proceed', time + 60));
  const watch = game.sim, before = game.log.orders.length;
  assert.ok(aircraftAt(watch, id, call.lossAt).lost);
  const refused = {ok: false, why: 'Aircraft lost'};
  assert.deepEqual(game.order(id, 'PIR-1', 'close', call.lossAt), refused);
  assert.deepEqual(game.crew(id, 'search', call.lossAt + 60), refused);
  assert.equal(game.sim, watch);
  assert.equal(game.log.orders.length, before);
});

test('a retask sent before the hit is interrupted with the damage report, without an early refusal', () => {
  const storage = memoryStorage(), game = newGame(storage);
  game.nextId('ORD'); // take the fixture's second order draw
  assert.ok(game.order(id, 'PIR-3', 'close', 600).ok);
  const previous = game.sim, damage = previous.events.find(e => e.asset === id && e.kind === 'aircraft_damaged');
  assert.ok(damage);
  const t = damage.t - 40;
  assert.equal(aircraftAt(previous, id, t).damaged, false);
  assert.ok(game.order(id, 'PIR-4', 'close', t).ok);
  assert.deepEqual(game.sim.events.filter(e => e.t < damage.t), previous.events.filter(e => e.t < damage.t));
  const event = game.sim.events.find(e => e.id === damage.id);
  assert.equal(event.t, damage.t);
  assert.match(event.detail, /Unable to carry out the new tasking for PIR-4/);
  assert.ok(aircraftAt(game.sim, id, damage.t).damaged);
  assert.equal(game.order(id, 'PIR-4', 'close', damage.t).ok, false);
  const saved = snapshot(world, game, {t: damage.t, highWater: damage.t, rate: 1});
  checkShape(saved);
  const restored = newGame(storage);
  assert.deepEqual(restored.log.orders, game.log.orders);
  assert.deepEqual(restored.sim.events, game.sim.events);
  assert.deepEqual(simulate(world, saved.log).events, game.sim.events);
});

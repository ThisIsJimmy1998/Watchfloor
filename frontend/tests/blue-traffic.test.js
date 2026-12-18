import test from 'node:test';
import assert from 'node:assert/strict';
import {world, memoryStorage, newGame} from './helpers.js';
import {simulate, aircraftAt, taskingOptions} from '../src/game.js';
import {collectorTask, sensorTaskingHtml, taskingHtml} from '../src/tasking-ui.js';
import {trafficAt} from '../src/blue-traffic.js';
import {flightAt} from '../src/blue-flight.js';
import {FIELDS, padOf} from '../src/blue-bases.js';
import {bearing, km} from '../src/geo.js';

const reaper = world.assets.find(a => a.id === 'MQ9-1');
const fixed = world.pirs.find(p => !p.moving && !p.issued);
const order = (asset, t, id = asset) => ({id, asset, t, pir: fixed.id, profile: 'close'});
const types = ['C17', 'E3', 'F16', 'F22', 'F35', 'KC130'];
const difference = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

test('the sensor console tracks accepted, queued and changed orders on the same collector', () => {
  const game = newGame();
  const next = world.pirs.find(p => !p.issued && p.id !== fixed.id);
  const panel = t => sensorTaskingHtml(world, game, reaper, [fixed,next], t);
  const current = t => collectorTask(world, game, reaper, t);
  assert.match(panel(0), />Launch</);
  game.order(reaper.id, fixed.id, 'close', 239.5);
  assert.equal(current(239.5).stage, 'pending');
  assert.match(panel(239.5), /Order accepted/);
  assert.match(panel(239.5), /disabled>Tasked</);
  assert.equal(current(240).stage, 'queued');
  assert.match(panel(240), /Cancel launch/);
  assert.match(panel(240), />Retask</);
  game.order(reaper.id, next.id, 'close', 301);
  assert.equal(current(301).pir, next.id);
  assert.equal(current(360).pir, next.id);
  assert.match(panel(360).split('data-pir="' + next.id + '"')[1], /disabled>Tasked</);
});

test('the opening jet crosses the ready camera and the timetable follows the wind', () => {
  const flow = world.weather.flow;
  for (const w of [world, {...world, weather: {...world.weather, flow: {u: -flow.u, v: -flow.v}}}]) {
    const sim = simulate(w);
    for (const asset of w.assets.filter(a => a.home && a.route[0].alt === 0 && a.id.startsWith('MQ9'))) {
      const id = asset.home.id, camera = flightAt(w, sim, asset, 0), [visitor] = trafficAt(w, sim, 0, id);
      assert.equal(visitor.runway, camera.runway);
      assert.equal(visitor.phase, 'taxi');
      assert.ok(difference(camera.heading, bearing(camera, visitor)) < 13, asset.id);
      assert.ok(km(camera, visitor) < .15);
    }
  }
});

test('visitors land, turn off, stop, depart and climb without jumping or clipping waiting aircraft', () => {
  const sim = simulate(world);
  for (const field of Object.values(FIELDS)) {
    const id = field.id, phases = new Map(), before = new Map(), pads = [padOf(field, 1), padOf(field, -1)];
    // A 53 m visitor passing a 40 m collector needs at least 46.5 m between centres.
    const clearance = id === 'ANDERSEN' ? 46.5 : 36.5;
    for (let t = 0; t < 9000; t += .5) for (const a of trafficAt(world, sim, t, id)) {
      if (!phases.has(a.phase)) phases.set(a.phase, new Set());
      phases.get(a.phase).add(a.type);
      assert.ok(a.gear >= 0 && a.gear <= 1 && a.agl >= 0 && a.speed >= 0);
      assert.ok(Math.abs(a.alt * 1000 - field.surface - a.agl) < 1e-6);
      if (a.ground) {
        assert.equal(a.gear, 1);
        for (const pad of pads) for (const bay of pad.bays) assert.ok(Math.hypot(a.u - bay.u, a.v - bay.v) > clearance, id + ' ' + t);
        for (const [u, v] of field.stands) assert.ok(Math.hypot(a.u - u, a.v - v) > clearance);
      }
      const b = before.get(a.id);
      if (b) {
        assert.ok(Math.hypot(a.u - b.u, a.v - b.v) <= .5 * Math.max(a.speed, b.speed) + .1);
        assert.ok(difference(a.heading, b.heading) < 23, id + ' ' + t);
        assert.ok(Math.abs(a.agl - b.agl) < 21);
      }
      before.set(a.id, a);
    }
    for (const phase of ['final', 'rollout', 'taxi-in', 'parked', 'taxi', 'lineup', 'roll', 'climb']) assert.deepEqual([...phases.get(phase)].sort(), types, id + ' ' + phase);
  }
});

test('a three-minute wait appears in the options, delays actual transit, and survives reload and seeking', () => {
  const storage = memoryStorage(), game = newGame(storage), t = 240, id = reaper.id;
  const preview = taskingOptions(world, game.sim, reaper, fixed, t)[0];
  assert.equal(preview.queue.launchAt, 420);
  assert.equal(preview.eta, taskingOptions(world, game.sim, reaper, fixed, 420)[0].eta);
  assert.ok(game.order(id, fixed.id, 'close', t).ok);
  const sim = game.sim, queued = aircraftAt(sim, id, 419.5);
  assert.equal(queued.phase, 'queued');
  assert.equal(queued.launchedAt, null);
  assert.equal(queued.airborne, false);
  assert.equal(queued.alt, 0);
  assert.ok(km(queued, reaper.home) < .001);
  assert.ok(Math.abs(queued.eta - preview.eta) < 1e-6);
  assert.match(taskingHtml(world, game, fixed, 300, id).aircraft, /Cancel launch/);
  assert.equal(aircraftAt(sim, id, 420).launchedAt, 420);
  assert.ok(Math.abs(sim.events.find(e => e.kind === 'on_station').t - preview.eta) <= 60);
  const again = newGame(storage).sim;
  for (const at of [900, 421, 180, 360, 455]) {
    assert.deepEqual(trafficAt(world, sim, at, 'BASA'), trafficAt(world, again, at, 'BASA'));
    assert.deepEqual(aircraftAt(sim, id, at), aircraftAt(again, id, at));
  }
});

test('the collection board tracks an accepted order through the queue, departure and station, including seeks', () => {
  const game = newGame(), id = reaper.id;
  const status = t => collectorTask(world,game,reaper,t);
  assert.ok(game.order(id,fixed.id,'close',239.5).ok);
  assert.equal(status(239),null);
  assert.equal(status(239.5).stage,'pending');
  assert.equal(status(239.5).pir,fixed.id);
  assert.equal(status(240).stage,'queued');
  assert.match(status(300).detail,/Queued .*RWY .*0007Z/);
  const phases = new Set();
  for(let t=420;t<700;t+=2) {
    const task = status(t);
    assert.equal(task.pir,fixed.id);
    phases.add(task.stage);
  }
  for(const phase of ['taxi','roll','climb']) assert.ok(phases.has(phase),phase);
  const station = game.sim.events.find(e=>e.kind==='on_station' && e.asset===id);
  assert.equal(status(station.t).stage,'station');
  assert.equal(status(station.t-60).stage,'transit');
  assert.match(status(station.t-60).detail,/En route .*ETA/);
  assert.equal(status(410).stage,'queued');
  const second=world.pirs.find(p=>p.id!==fixed.id && !p.issued);
  assert.ok(game.order(id,second.id,'close',301).ok);
  assert.equal(status(300).pir,fixed.id);
  assert.equal(status(301).pir,second.id);
  assert.equal(status(360).pir,second.id);
  game.recall(id,361);
  assert.equal(status(361).stage,'recall');
  assert.equal(status(420),null);
  assert.equal(status(305).pir,second.id);
});

test('a retask keeps the slot, a recall frees it, and neither rewrites a prior preview', () => {
  const game = newGame(), id = reaper.id, other = world.assets.find(a => a.id === 'MQ9-2');
  game.order(id, fixed.id, 'close', 240);
  const expected = taskingOptions(world, game.sim, other, fixed, 240)[0].queue;
  const second = world.pirs.find(p => p.id !== fixed.id && !p.issued);
  assert.ok(game.order(id, second.id, 'close', 300).ok);
  assert.equal(aircraftAt(game.sim, id, 310).launchAt, 420);
  assert.equal(aircraftAt(game.sim, id, 430).pir, second.id);
  game.recall(id, 360);
  assert.equal(aircraftAt(game.sim, id, 360).phase, 'parked');
  assert.equal(game.sim.aircraft.get(id).sorties, 0);
  assert.deepEqual(taskingOptions(world, game.sim, other, fixed, 240)[0].queue, expected);
  assert.equal(taskingOptions(world, game.sim, other, fixed, 360)[0].queue.launchAt, 420);
});

test('a diverted visitor releases its arrival and departure slots together', () => {
  const sim = simulate(world);
  sim.effects.push({kind: 'baseClosed', target: 'BASA', from: 20, until: 120});
  assert.equal(trafficAt(world, sim, 330, 'BASA').length, 0);
  assert.equal(taskingOptions(world, sim, reaper, fixed, 240)[0].queue, null);
  assert.equal(trafficAt(world, sim, 950, 'BASA').length, 0);
  assert.equal(taskingOptions(world, sim, reaper, fixed, 900)[0].queue, null);
});

test('a pre-traffic save keeps its historical timing but new orders join the queue', () => {
  const game = newGame();
  game.log.orders.push(order(reaper.id, 0));
  game.save();
  assert.equal(aircraftAt(game.sim, reaper.id, 0).launchedAt, 0);
  assert.equal(trafficAt(world, game.sim, 0, 'BASA').length, 0);
  assert.ok(game.order('MQ9-2', fixed.id, 'close', 240).ok);
  assert.equal(aircraftAt(game.sim, 'MQ9-2', 240).launchAt, 420);
});

test('three collectors sharing a runway with visitors launch and land on distinct booked minutes', () => {
  const fleet = world.assets.filter(a => a.home?.id === 'BASA');
  const orders = fleet.flatMap(a => [order(a.id, 240), {asset: a.id, id: 'back-' + a.id, t: 3000, rtb: true}]);
  const sim = simulate(world, {orders}), slots = sim.runwaySlots.filter(s => s.base === 'BASA').sort((a, b) => a.at - b.at);
  assert.equal(slots.length, 6);
  for (const [i, slot] of slots.entries()) {
    if (i) assert.ok(slot.from >= slots[i - 1].until);
    const asset = fleet.find(a => a.name === slot.callsign), kind = i < fleet.length ? 'launch' : 'landed';
    assert.equal(sim.events.find(e => e.asset === asset.id && e.kind === kind).t, slot.at);
  }
  const rw = FIELDS.BASA.runways[0];
  for (let t = 0; t < slots.at(-1).until; t++) {
    const poses = [...fleet.map(a => flightAt(world, sim, a, t)), ...trafficAt(world, sim, t, 'BASA')];
    assert.ok(poses.filter(p => p.ground && Math.abs(p.v - rw.v) <= rw.width / 2).length <= 1, 'runway conflict at ' + t);
  }
});

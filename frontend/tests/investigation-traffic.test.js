import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {bookInvestigation, trafficAt, runwaySlot} from '../src/blue-traffic.js';
import {transmissions} from '../src/airfield-radio.js';
import {flightAt} from '../src/blue-flight.js';
import {simulate} from '../src/game.js';

test('a response appears on local radio and in field traffic only during launch and recovery', () => {
  const sim = simulate(world);
  for (const [base, type] of Object.entries({BASA: 'F35', BAUTISTA: 'F16', ANDERSEN: 'F22'})) {
    const f = bookInvestigation(world, sim, base, 200, 'track', 1200);
    const local = t => trafficAt(world, sim, t, base);
    const jet = t => local(t).find(a => a.id === f.id);
    assert.equal(f.type, type);
    assert.ok(f.taxi >= 200 && f.down >= f.lift + 1200);
    assert.equal(jet(f.taxi - 1), undefined);
    assert.equal(jet(f.taxi).phase, 'taxi');
    assert.equal(jet(f.rollAt).phase, 'roll');
    assert.ok(jet(f.lift + 10).agl > 0);
    assert.equal(jet(f.lift + 500), undefined);
    assert.equal(jet(f.down - 30).phase, 'final');
    assert.equal(jet(f.down).phase, 'rollout');
    assert.equal(jet(f.clear + 5).phase, 'taxi-in');
    assert.equal(jet(f.until), undefined);
    const source = world.assets.find(a => a.home?.id === base && !a.route[0].alt);
    for (const t of [f.rollAt, f.approach + 3]) {
      const flight = flightAt(world, sim, source, t);
      const calls = transmissions({flight, view: {traffic: local(t)}}, world.bases, t);
      assert.ok(calls.some(c => c.text.includes(f.callsign)), base + ' ' + t);
    }
  }
});

test('reports respect bookings, preserve visitors, and cannot change a prior launch preview', () => {
  const base = 'BASA', asset = world.assets.find(a => a.home?.id === base);
  const sim = {runwaySlots: [runwaySlot(world, {runwaySlots: []}, asset, 240, 240, 60)]};
  const preview = now => runwaySlot(world, sim, asset, now, 540, 60);
  const before = preview(299);
  const first = bookInvestigation(world, sim, base, 300, 'A', 900);
  const second = bookInvestigation(world, sim, base, 300, 'B', 900);
  assert.notEqual(first.callsign, second.callsign);
  assert.deepEqual(preview(299), before);
  assert.ok(preview(300).at > before.at);
  const slots = [...sim.runwaySlots].sort((a,b) => a.from - b.from);
  assert.equal(slots.length, 5);
  for (let i = 1; i < slots.length; i++) assert.ok(slots[i].from >= slots[i-1].until);
  for (let t = 299; t <= second.until; t += 2) {
    const traffic = trafficAt(world, sim, t, base);
    assert.deepEqual(traffic.filter(a => a.id.startsWith('VISIT-')), trafficAt(world, {}, t, base));
    assert.ok(traffic.filter(a => a.ground && Math.abs(a.v) <= 23).length <= 1);
  }
});

test('an unavailable field creates no response or reservations', () => {
  const sim = {runwaySlots: [], effects: [{kind:'baseClosed', target:'BASA', from:0, until:600}]};
  for (const base of ['BASA', 'UNKNOWN']) assert.equal(bookInvestigation(world, sim, base, 200, 'contact', 900), null);
  assert.equal(sim.investigations, undefined);
  assert.deepEqual(sim.runwaySlots, []);
});

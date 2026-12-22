import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {bookInvestigation, trafficAt} from '../src/blue-traffic.js';
import {_test} from '../src/sensor-view.js';

function slots(aircraft) {
  const counts = new Map();
  return aircraft.map(a => _test.aircraftSlot(a, counts));
}

test('a routine visitor and a response taxi in separate reusable airframes at each field', () => {
  const sim = simulate(world);
  for (const base of ['BASA', 'BAUTISTA', 'ANDERSEN']) {
    const response = bookInvestigation(world, sim, base, 0, 'A', 1200);
    const local = t => trafficAt(world, sim, t, base).filter(a => a.type === response.type);
    const pair = local(11);
    assert.deepEqual(pair.map(a => a.id), ['VISIT-' + base + '-0', response.id]);
    assert.ok(pair.every(a => a.phase === 'taxi'));
    const keys = slots(pair);
    assert.equal(new Set(keys).size, 2);
    assert.deepEqual(slots(local(response.down)), [keys[0]]);
    assert.deepEqual(slots(local(11)), keys);
  }
});

test('the sensor reuses visitor slots across the watch and keeps assigned aircraft distinct', () => {
  const used = new Set(), visits = new Set();
  for (let t = 0; t < world.duration; t += 60) {
    const visitors = trafficAt(world, null, t, 'BASA').filter(a => a.type === 'F35');
    for (const a of visitors) visits.add(a.id);
    for (const key of slots(visitors)) used.add(key);
  }
  assert.ok(visits.size > 1);
  assert.equal(used.size, 1);
  const red = {side: 'red', type: 'F35'};
  const visitor = {base: 'BASA', type: 'F35', callsign: 'Lightning 31'};
  const keys = slots([{id: 'MQ9-1'}, red, red, visitor, {...visitor, base: 'ANDERSEN'}]);
  assert.equal(keys[0], 'MQ9-1');
  assert.equal(new Set(keys).size, keys.length);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world, memoryStorage, newGame} from './helpers.js';
import {simulate} from '../src/game.js';
import {sightOf} from '../src/blue-sight.js';
import {flightAt} from '../src/blue-flight.js';
import {trafficAt} from '../src/blue-traffic.js';
import {createRadio, mixerSettings, transmissions} from '../src/airfield-radio.js';
import {lines} from '../src/radio-lines.js';

const sim = simulate(world);
const reaper = world.assets.find(a => a.id === 'MQ9-1');
const sight = (a, t, run = sim) => sightOf(world, run, a, t, {airfield: true});
const phrases = s => transmissions(s, world.bases).map(c => c.text).join(' ');

test('every caption has an independent clip in the offline voice bank', () => {
  const bank = readFileSync(new URL('../src/radio-bank.mp3', import.meta.url));
  let next = 0;
  for (const [at, size, text] of Object.values(lines)) {
    assert.equal(at, next);
    assert.ok(size > 0 && text.trim());
    assert.equal(bank.readUInt16BE(at) & 0xffe0, 0xffe0, text);
    next += size;
  }
  assert.equal(bank.length, next);
});

test('stationary MALE and HALE views share the traffic in their own field, without a collection opportunity', () => {
  const bases = new Set();
  for (const asset of world.assets.filter(a => a.home && a.route[0].alt === 0)) {
    const s = sight(asset, 0);
    assert.equal(s.chosen, null);
    assert.ok(s.forced && s.free);
    assert.equal(!!s.airfield, !asset.sensors.some(c => c.mode === 'EO'));
    const [visitor] = s.view.traffic;
    bases.add(visitor.base);
    assert.equal(visitor.base, asset.home.id);
    assert.ok(phrases(s).includes(visitor.callsign));
    assert.ok(phrases(sight(asset, 25)).includes('runway ' + visitor.runway + ', cleared for takeoff'));
  }
  assert.equal(bases.size, 3);
});

test('each visitor type has inbound, landing, rollout and taxi calls on the local channel', () => {
  const flight = flightAt(world, sim, reaper, 0), types = new Set();
  for (let t = 0; t < 9000; t += 5) {
    for (const a of trafficAt(world, sim, t, flight.base)) {
      const text = phrases({flight, view: {traffic: [a]}});
      if (a.phase === 'final') {
        assert.ok(text.includes(a.callsign));
        assert.ok(text.includes(a.agl > 300 ? 'inbound' : 'runway ' + a.runway + ', cleared to land'));
        types.add(a.type);
      }
      if (a.phase === 'rollout') assert.match(text, /contact ground/);
      if (a.phase === 'taxi-in') assert.match(text, /taxi to parking/);
    }
  }
  assert.equal(types.size, 6);
});

test('the Reaper hears a hold and readback, a runway clearance, then a handoff and silence outside the field', () => {
  const game = newGame(memoryStorage());
  assert.ok(game.order(reaper.id, world.pirs.find(p => !p.issued && !p.moving).id, 'close', 0).ok);
  const hear = t => phrases(sight(reaper, t, game.sim));
  assert.match(hear(0), /Reaper 01, Hold short.*[Hh]olding short/);
  assert.match(hear(62), /Reaper 01, Runway 21, line up and wait/);
  assert.match(hear(90), /Reaper 01, Basa tower, runway 21, cleared for takeoff/);
  assert.match(hear(140), /Reaper 01, Contact departure/);
  assert.equal(hear(680), '');
  assert.equal(phrases({view: sight(reaper, 0).view}), '');
  const s = sight(reaper, 0);
  for (const patch of [{drawn: false}, {agl: 3000}, {phase: 'lost'}, {lat: 0}, {base: 'unknown'}]) {
    assert.equal(phrases({...s, flight: {...s.flight, ...patch}}), '');
  }
});

test('mixer preferences survive reopening and captions work with muted speech', async () => {
  const storage = memoryStorage();
  assert.deepEqual(mixerSettings({getItem() { throw Error(); }}), {jets: 55, radio: 70, ambient: 0, captions: true});
  const radio = createRadio('', storage, {level() {}, enable() {}});
  await radio.set('ambient', 45);
  await radio.set('radio', 0);
  assert.deepEqual(mixerSettings(storage), {jets: 55, radio: 0, ambient: 45, captions: true});
  const caption = {hidden: true}, s = sight(reaper, 0);
  radio.attach(caption);
  try {
    globalThis.document = {hidden: false};
    const clock = {playing: true, t: 0, rate: 1};
    radio.update(s, world.bases, clock);
    assert.equal(caption.hidden, false);
    assert.match(caption.textContent, /Ground/);
    radio.update(s, world.bases, {...clock, playing: false});
    assert.equal(caption.hidden, true);
    radio.update(s, world.bases, {...clock, rate: -1});
    assert.equal(caption.hidden, true);
    await radio.set('captions', false);
    assert.equal(mixerSettings(storage).captions, false);
  } finally { delete globalThis.document; radio.destroy(); }
});

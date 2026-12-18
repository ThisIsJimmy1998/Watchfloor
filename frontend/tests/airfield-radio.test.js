import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world, memoryStorage, newGame} from './helpers.js';
import {simulate} from '../src/game.js';
import {sightOf} from '../src/blue-sight.js';
import {flightAt} from '../src/blue-flight.js';
import {trafficAt} from '../src/blue-traffic.js';
import {atField, createRadio, mixerSettings, transmissions} from '../src/airfield-radio.js';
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

test('each visit has one callsign and timed arrival, runway and departure calls for its real position', () => {
  const flight = flightAt(world, sim, reaper, 0);
  const byVisit = new Map(), names = new Set();
  for (let t = 0; t < world.duration; t += 2) {
    for (const a of trafficAt(world, sim, t, flight.base)) {
      if (!byVisit.has(a.id)) {
        assert.ok(!names.has(a.callsign), a.callsign);
        names.add(a.callsign);
        byVisit.set(a.id, {calls: new Set(), name:a.callsign});
      }
      const record = byVisit.get(a.id);
      assert.equal(a.callsign,record.name);
      for (const c of transmissions({flight, view:{traffic:[a]}}, world.bases, t)) {
        assert.ok(c.text.startsWith(a.callsign + ','), c.text);
        const event = c.key.split('/').at(-1);
        record.calls.add(event);
        if (event === 'land') {
          assert.equal(a.phase,'final');
          assert.ok(a.agl <= 300);
          assert.ok(c.text.toLowerCase().includes('runway '+a.runway.toLowerCase()+', cleared to land'));
        }
        if (event === 'vacate') assert.equal(a.phase,'rollout');
        if (event === 'clear') {
          assert.equal(a.phase,'taxi-in');
          assert.ok(Math.abs(a.v) > 37, 'the jet is clear of the runway');
        }
        if (event === 'go') assert.ok(Math.abs(a.movement.roll-t) <= 8);
        if (event === 'air') assert.equal(a.phase,'climb');
      }
    }
  }
  assert.ok(names.size > 60);
  for (const visit of [...byVisit.values()].slice(1,-1)) {
    assert.deepEqual(visit.calls,new Set(['inbound','continue','land','vacate','clear','taxi','monitor','ready','go','contact','air']),visit.name);
  }
});

test('retuning, changing collectors, idle holds and accelerated playback cannot replay a call', async () => {
  const game = newGame();
  assert.ok(game.order(reaper.id,'PIR-2','close',0).ok);
  const other = world.assets.find(a => a.id === 'MQ9-2');
  let now = 0;
  const messages = [], radio = createRadio('', memoryStorage(), {}, () => now);
  const caption = {set textContent(text) { messages.push(text); }};
  await radio.set('radio',0);
  await radio.set('jets',0);
  const tune = (t, asset = reaper, rate = 1) => {
    now += 6000;
    radio.update(atField(world,game.sim,asset,t),world.bases,{playing:true,t,rate});
  };
  try {
    globalThis.document = {hidden:false};
    radio.attach(caption);
    tune(0);
    assert.match(messages[0],/Reaper 01, Hold short/);
    tune(5);
    radio.attach(null);
    radio.attach(caption);
    tune(6,other);
    tune(16,other);
    const first = messages.length;
    assert.match(messages.at(-1),/Lightning 31, .*cleared for takeoff/);
    radio.reset();
    tune(18);
    tune(21);
    tune(51,reaper,1000);
    tune(1510,reaper,1000);
    tune(17);
    assert.equal(messages.length,first);
    assert.equal(messages.filter(m => m.includes('Hold short')).length,1);
    assert.equal(new Set(messages).size,messages.length);
    radio.reset(0); // new game on the same seed
    tune(0);
    assert.equal(messages.at(-1),messages[0]);
  } finally { delete globalThis.document; radio.destroy(); }
});

test('tuning in late skips the earlier exchange and never produces a pilot reply by itself', async () => {
  const messages = [], radio = createRadio('',memoryStorage(),{});
  await radio.set('radio',0);
  await radio.set('jets',0);
  try {
    globalThis.document = {hidden:false};
    radio.attach({set textContent(text) { messages.push(text); }});
    for (const t of [31,70,160,220]) {
      radio.update(atField(world,sim,reaper,t),world.bases,{playing:true,t,rate:1});
    }
    assert.deepEqual(messages,[]);
    radio.update(atField(world,sim,reaper,270),world.bases,{playing:true,t:270,rate:1});
    assert.match(messages.at(-1),/cleared to land/);
  } finally { delete globalThis.document; radio.destroy(); }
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

test('departure hands the collector off before it leaves the physical tower footprint', () => {
  const game = newGame();
  const pir = world.pirs.find(p => !p.issued && !p.moving);
  assert.ok(game.order(reaper.id, pir.id, 'close', 0).ok);
  const departure = atField(world, game.sim, reaper, 140);
  const after = departure.flight.movement.lift + 35;
  const f = flightAt(world, game.sim, reaper, after);
  assert.equal(f.phase, 'climb');
  assert.ok(f.agl < 2400);
  assert.equal(atField(world, game.sim, reaper, after), null);
});

test('leaving a live feed cuts every scheduled clip and invalidates late decoders', async () => {
  const original = globalThis.AudioContext, sources = [], delayed = [];
  const bank = readFileSync(new URL('../src/radio-bank.mp3', import.meta.url)).toString('base64');
  let defer = false;
  class Audio {
    state = 'running'; sampleRate = 100; currentTime = 5;
    createGain() { return {gain:{},connect(){}}; }
    createBuffer(n, size) { return {getChannelData:()=>new Float32Array(size)}; }
    createBiquadFilter() { return {frequency:{}, Q:{}, connect(){}}; }
    decodeAudioData() { return defer ? new Promise(resolve=>delayed.push(resolve)) : Promise.resolve({duration:1}); }
    createBufferSource() {
      return {connect(){},start(t){this.startAt=t;sources.push(this);},
        stop(){this.stopped=true;},disconnect(){this.detached=true;}};
    }
    close() { return Promise.resolve(); }
  }
  globalThis.document = {hidden:false};
  globalThis.AudioContext = Audio;
  const radio = createRadio(bank, memoryStorage(), {});
  const caption = {isConnected:true};
  const tick = t => radio.update(atField(world,sim,reaper,t),world.bases,{playing:true,rate:1,t});
  const flush = () => new Promise(resolve=>setImmediate(resolve));
  try {
    await radio.set('jets',0);
    radio.attach(caption);
    tick(0);
    await flush();
    assert.ok(sources.length >= 3 && sources.some(s=>s.startAt>5));
    radio.attach(null);
    assert.ok(sources.every(s=>s.stopped && s.detached));
    assert.ok(caption.hidden);
    const previous = sources.length;
    tick(16);
    await flush();
    assert.equal(sources.length,previous);
    defer = true;
    radio.attach(caption);
    tick(16);
    await flush();
    assert.ok(delayed.length);
    radio.attach(null);
    radio.attach({isConnected:true});
    delayed.forEach(done=>done({duration:1}));
    await flush();
    assert.equal(sources.length,previous);
  } finally {
    radio.destroy();
    delete globalThis.document;
    if (original) globalThis.AudioContext=original;
    else delete globalThis.AudioContext;
  }
});

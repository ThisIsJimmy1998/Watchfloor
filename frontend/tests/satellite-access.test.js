import {test} from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame} from './helpers.js';
import {isSatellite, satelliteLook, passesFor} from '../src/sensors.js';
import {simulate, lookAt, satelliteLatency} from '../src/game.js';

test('the scheduled opening, peak and close agree with the live look, including moving estimates', () => {
  const sim = simulate(world);
  for (const sat of world.satellites.filter(isSatellite)) for (const target of sim.pirs) {
    const look = t => satelliteLook(world, sat, target, t);
    for (const pass of passesFor(world, sat, target)) {
      const {start, tca, end} = pass;
      assert.ok(start <= tca && tca <= end);
      assert.ok(look(start).ok && look(end).ok);
      if (start > 0) assert.equal(look(start - .01).ok, false);
      if (end < world.duration) assert.equal(look(end + .01).ok, false);
      assert.equal(look(tca).elevation, pass.maxElevation);
      for (let t = Math.ceil(start); t <= end; t++) assert.ok(look(t).elevation <= pass.maxElevation + 1e-9);
    }
  }
});

test('a short grazing pass between minute samples is usable, including its last second of interference', () => {
  const target = {lat: 0, lon: 0, key: 'example', sector: 'A'};
  const sat = {...world.satellites.find(s => isSatellite(s) && s.sensor === 'EO'),
    route: [{t: 0, lat: -2, lon: 6.5, alt: 500}, {t: 60, lat: 2, lon: 6.5, alt: 500}]};
  const rules = {...world.meta.rules, satellite_min_elevation: {EO: 30}};
  const w = {...world, duration: 60, meta: {...world.meta, rules}};
  assert.equal(satelliteLook(w, sat, target, 0).ok, false);
  assert.equal(satelliteLook(w, sat, target, 60).ok, false);
  const passes = passesFor(w, sat, target);
  assert.equal(passes.length, 1);
  const [pass] = passes;
  assert.equal(pass.tca, 30);
  const sim = {effects: [], satOutages: [{sat: sat.id, sector: 'A', from: pass.start, passEnd: pass.end, until: 60, kind: 'dazzle'}]};
  const last = lookAt(w, sim, sat, target, pass.end - .01);
  assert.equal(last.pass, pass);
  assert.equal(last.dazzle, 1);
  assert.equal(lookAt(w, sim, sat, target, pass.end + .01).reason, 'offline');
  const higher = {...w, meta: {...w.meta, rules: {...rules, satellite_min_elevation: {EO: 35}}}};
  assert.deepEqual(passesFor(higher, sat, target), []);
});

test('correcting live accesses preserves fixed-site draw seeds and prior watch decisions', () => {
  const sat = world.satellites.find(s => s.id === 'LEGION-4');
  const fixed = world.pirs.find(p => p.key === 'RADARS');
  const [pass] = passesFor(world, sat, fixed);
  const [old] = passesFor(world, sat, fixed, true);
  assert.equal(pass.drawStart, old.start);
  assert.notEqual(pass.end, old.end);
  const saved = simulate(world, {v: 1, redWatch: 1, orders: []});
  assert.deepEqual(saved.satOutages.map(o => [o.sat, o.from, o.passEnd]),
    [['UMBRA-07', 49293, 49560], ['CAPELLA-14', 74791, 75120]]);
  assert.deepEqual(newGame().sim.satOutages, simulate(world).satOutages);
});

test('delivery estimates use only the known backlog and priority offer through their expiry', () => {
  const radar = world.satellites.find(s => s.national && s.sensor === 'SAR');
  const optical = world.satellites.find(s => s.national && s.sensor === 'EO');
  const vendor = world.satellites.find(s => !s.national);
  const fx = {ped: {delay: 600, until: 100}, surge: new Map([[vendor.id, {until: 200}]])};
  assert.equal(satelliteLatency(world, fx, radar, 99), 600);
  assert.equal(satelliteLatency(world, fx, radar, 100), 0);
  assert.equal(satelliteLatency(world, fx, optical, 99), 0);
  assert.equal(satelliteLatency(world, fx, vendor, 199), world.meta.surge_latency_hours * 3600);
  assert.equal(satelliteLatency(world, fx, vendor, 200), world.meta.commercial_latency_hours * 3600);
  assert.equal(satelliteLatency(world, {}, vendor, 199), world.meta.commercial_latency_hours * 3600);
});

// The physical rules the watch runs on: geometry, weather, sensors, air defences, counter-space.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {km, bearing, destination, toward, lookAngles, sunElevation, roll, dtg} from '../src/geo.js';
import {density, cloudFraction, cflos, metocBrief} from '../src/weather-field.js';
import {tierOf, niirs, satelliteLook, passesFor, accessList, aircraftLook, supportOf, isSatellite, isAircraft, collectors} from '../src/sensors.js';
import {engagement, ingressRisk, hourlyRisk, dazzle, jam, combine} from '../src/threat.js';
import {estimate, decide} from '../src/red-commander.js';
import {positionAt} from '../src/timeline.js';
import {world} from './helpers.js';

const pir = key => world.pirs.find(p => p.key === key);

test('great-circle helpers agree with each other', () => {
  const manila = {lat: 14.6, lon: 121}, yulin = {lat: 18.21, lon: 109.69};
  const d = km(manila, yulin);
  assert.ok(d > 1200 && d < 1300, String(d));
  const there = destination(manila, bearing(manila, yulin), d);
  assert.ok(km(there, yulin) < .5);
  assert.ok(Math.abs(km(toward(manila, yulin, 300), manila) - 300) < .5);
  assert.equal(dtg(0), 'D1 0000Z');
  assert.equal(dtg(86400), 'D2 0000Z');
  assert.equal(dtg(9540), 'D1 0239Z');
});

test('a collector overhead looks straight down and one beyond the horizon is below it', () => {
  const target = {lat: 10, lon: 115};
  assert.ok(lookAngles(target, {lat: 10, lon: 115, alt: 500}).elevation > 89.9);
  assert.ok(lookAngles(target, {lat: 10, lon: 145, alt: 500}).elevation < 0);
  const north = lookAngles(target, {lat: 14, lon: 115, alt: 500});
  assert.ok(Math.abs(north.azimuth) < 1 || Math.abs(north.azimuth - 360) < 1);
});

test('the seeded draw is repeatable and spread across the unit interval', () => {
  assert.equal(roll(42, 'a'), roll(42, 'a'));
  assert.notEqual(roll(42, 'a'), roll(43, 'a'));
  const values = Array.from({length: 400}, (_, i) => roll(7, 'k' + i));
  assert.ok(values.every(v => v >= 0 && v < 1));
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  assert.ok(mean > .42 && mean < .58, String(mean));
});

test('the sun is up over the theatre at local noon and down at local midnight', () => {
  const epoch = Date.parse(world.epoch);
  assert.ok(sunElevation(15, 115, epoch + 4.3 * 3600e3) > 40);
  assert.ok(sunElevation(15, 115, epoch + 16.3 * 3600e3) < -40);
});

test('the browser weather field matches the Python trainer value for value', () => {
  const reference = JSON.parse(readFileSync(new URL('./fixtures/weather-reference.json', import.meta.url), 'utf8'));
  let worst = 0, checked = 0;
  for (const set of Object.values(reference)) {
    set.points.forEach(([lat, lon, hours], i) => {
      worst = Math.max(worst, Math.abs(density(set.wx, lat, lon, hours) - set.density[i]), Math.abs(cloudFraction(set.wx, lat, lon, hours) - set.fraction[i]));
      checked++;
    });
  }
  assert.ok(checked >= 15, 'reference samples');
  assert.ok(worst < 1e-9, 'worst difference ' + worst);
});

test('cloud-free line of sight falls with cloud cover and with a lower look angle', () => {
  assert.equal(cflos(0, 30), 1);
  assert.ok(cflos(.5, 90) > cflos(.5, 45) && cflos(.5, 45) > cflos(.5, 15));
  assert.ok(cflos(.2, 60) > cflos(.6, 60));
  const brief = metocBrief(world, 0);
  assert.equal(brief.rows.length, Object.keys(world.sectors).length);
  assert.ok(brief.rows.every(r => r.clear.every(c => c >= 0 && c <= 1)));
});

test('resolution tiers and NIIRS follow ground sample distance', () => {
  assert.equal(tierOf(.3), 'very_high');
  assert.equal(tierOf(.8), 'high');
  assert.equal(tierOf(2), 'medium');
  assert.equal(tierOf(5), 'low');
  assert.ok(niirs(.3) > niirs(1) && niirs(1) > niirs(3));
});

test('the cell has seven aircraft to task and eight satellites that are never tasked', () => {
  assert.equal(world.assets.filter(isAircraft).length, 7);
  assert.deepEqual(world.assets.map(a => a.name), ['MQ-9A 01', 'MQ-9A 02', 'MQ-9A 03', 'MQ-4C 01', 'RQ-4B 01', 'RQ-170 01', 'RQ-180 01']);
  assert.equal(world.satellites.filter(isSatellite).length, 8);
  assert.equal(collectors(world).length, 15);
  assert.ok(world.satellites.every(s => s.route.length > 1000 && s.gsd > 0));
});

test('satellite access is a set of short passes above the minimum elevation', () => {
  const target = pir('COMBATANTS');
  for (const sat of world.satellites) {
    const passes = passesFor(world, sat, target);
    assert.ok(passes.length >= 1, sat.id);
    for (const p of passes) {
      assert.ok(p.end > p.start && p.end - p.start < 900, `${sat.id} pass length ${p.end - p.start}`);
      assert.ok(p.tca >= p.start && p.tca <= p.end);
      const peak = satelliteLook(world, sat, target, p.tca), before = satelliteLook(world, sat, target, p.start - 120);
      assert.equal(peak.ok, true);
      assert.equal(before.ok, false);
    }
  }
  const all = accessList(world, target, 0, world.duration);
  assert.deepEqual(all.map(p => p.start), all.map(p => p.start).slice().sort((a, b) => a - b));
});

test('an optical satellite is sharpest at the top of its pass and blind at night', () => {
  const target = pir('COMBATANTS'), sat = world.satellites.find(s => s.sensor === 'EO' && s.national);
  const mine = accessList(world, target).filter(p => p.sat === sat.id), day = mine.find(p => !p.dark && p.end - p.start > 100);
  assert.ok(day, 'a daylight pass');
  const edge = satelliteLook(world, sat, target, day.start + 2), peak = satelliteLook(world, sat, target, day.tca);
  assert.ok(peak.gsd < edge.gsd, `${peak.gsd} < ${edge.gsd}`);
  assert.ok(peak.gsd >= sat.gsd);
  const night = mine.find(p => p.dark);
  assert.ok(night, 'a pass in darkness');
  assert.equal(satelliteLook(world, sat, target, night.tca).dark, true);
});

test('an aircraft sensor reaches only so far and not below the horizon', () => {
  const reaper = world.assets.find(a => a.id === 'MQ9-1'), hale = world.assets.find(a => a.id === 'RQ4-1'), target = pir('COMBATANTS');
  const near = destination(target, 0, reaper.profiles.close.orbit_km);
  const close = aircraftLook(world, reaper, {...near, alt: reaper.cruise_alt_km}, 'close', target, 3 * 3600);
  assert.equal(close.ok, true);
  assert.equal(close.mode, 'EO');
  assert.equal(aircraftLook(world, reaper, {...destination(target, 0, 120), alt: reaper.cruise_alt_km}, 'close', target, 3 * 3600).reason, 'range');
  assert.equal(aircraftLook(world, reaper, {...destination(target, 0, 400), alt: reaper.cruise_alt_km}, 'close', target, 3 * 3600).reason, 'horizon');
  assert.equal(aircraftLook(world, reaper, {...near, alt: 0}, 'close', target, 3 * 3600).reason, 'ground');
  const far = aircraftLook(world, hale, {...destination(target, 90, 260), alt: hale.cruise_alt_km}, 'standoff', target, 3 * 3600);
  assert.equal(far.ok, true);
  assert.equal(far.mode, 'SAR');
  assert.equal(aircraftLook(world, hale, {...destination(target, 90, 900), alt: hale.cruise_alt_km}, 'standoff', target, 3 * 3600).ok, false);
  // the turret goes to infrared in the dark, a tier coarser
  const night = aircraftLook(world, reaper, {...near, alt: reaper.cruise_alt_km}, 'close', target, 16 * 3600);
  assert.equal(night.mode, 'IR');
  assert.ok(night.gsd > close.gsd);
});

test('what an image supports depends on sharpness, sensor, obscuration and deception', () => {
  const p = pir('COMBATANTS');          // asks to classify, needs high resolution
  const base = {mode: 'EO', gsd: .5, visible: 1, fx: {}};
  assert.equal(supportOf(p, base).level, 'classify');
  assert.equal(supportOf(p, base).meets, true);
  assert.equal(supportOf(p, {...base, gsd: 1.8}).level, 'identify');
  assert.equal(supportOf(p, {...base, gsd: 1.8}).meets, false);
  assert.equal(supportOf(p, {...base, visible: .1}).level, 'none');
  assert.equal(supportOf(p, {...base, visible: .4}).level, 'detect');
  assert.equal(supportOf(p, {...base, dark: true}).level, 'none');
  assert.equal(supportOf(p, {...base, fx: {dazzle: .8}}).level, 'none');
  assert.equal(supportOf(p, {...base, mode: 'SAR', fx: {jam: .9}}).level, 'none');
  assert.equal(supportOf(p, {...base, bumped: true}).level, 'none');
  // imaging radar never classifies, however sharp
  assert.ok(['identify', 'detect'].includes(supportOf(p, {...base, mode: 'SAR', gsd: .3}).level));
  assert.equal(supportOf(p, {...base, mode: 'SAR', gsd: .3}).meets, false);
  // infrared is one level below the same optical image
  assert.equal(supportOf(p, {...base, mode: 'IR'}).level, 'identify');
  // camouflage defeats an optical image and not a radar one
  const hidden = supportOf({...p, deceivable: true}, {...base, fx: {ccd: true}});
  assert.equal(hidden.deceived, true);
  assert.equal(hidden.meets, false);
  assert.equal(supportOf({...p, deceivable: true, sar_identifies: true}, {...base, mode: 'SAR', fx: {ccd: true}}).deceived, false);
});

test('engagement risk is zero outside every envelope and rises inside one', () => {
  const sam = world.threats.find(s => s.kind === 'sam');
  const outside = engagement(world.threats, destination(sam, 90, sam.range_km + 400), .5);
  assert.equal(engagement([sam], destination(sam, 90, sam.range_km + 200), .5).p, 0);
  const inside = engagement([sam], sam, .5), edge = engagement([sam], destination(sam, 90, sam.range_km), .5);
  assert.ok(inside.p > edge.p && edge.p > 0);
  assert.ok(engagement([sam], sam, .9).p > inside.p, 'a more willing defender is more dangerous');
  assert.ok(engagement([sam], sam, .5, .5).p < inside.p, 'a less susceptible aircraft is safer');
  assert.ok(engagement([sam], sam, .5, 1, 2).p >= inside.p, 'earlier detections raise readiness');
  assert.ok(outside.p >= 0);
  assert.ok(Math.abs(combine([.2, .5]) - .6) < 1e-12);
});

test('engagement risk is the Python trainer\'s for every aircraft over every defended sector', () => {
  // risk-reference.json holds what risk.py computes; a Python test keeps it current
  const reference = JSON.parse(readFileSync(new URL('./fixtures/risk-reference.json', import.meta.url), 'utf8'));
  assert.equal(reference.length, 3 * world.assets.length);
  for (const row of reference) {
    const asset = world.assets.find(a => a.id === row.asset);
    assert.equal(asset.susceptibility, row.susceptibility, row.asset);
    const e = engagement(world.threats, row, row.willingness, asset.susceptibility);
    // the two languages round the Earth's radius differently: a few parts in a million of range
    assert.ok(Math.abs(e.p - row.p) < 2e-4, `${row.asset} over ${row.sector}: ${e.p} against ${row.p}`);
    assert.deepEqual(e.parts.map(x => x.id), row.systems, `${row.asset} over ${row.sector}`);
  }
});

test('low observability is priced by the existing susceptibility term and by nothing else', () => {
  const asset = id => world.assets.find(a => a.id === id);
  const reaper = asset('MQ9-1'), hale = asset('RQ4-1'), rq170 = asset('RQ170-1'), rq180 = asset('RQ180-1');
  assert.ok(rq180.susceptibility < rq170.susceptibility && rq170.susceptibility < hale.susceptibility && hale.susceptibility < reaper.susceptibility);
  for (const sam of world.threats) {
    const base = engagement([sam], sam, .45, reaper.susceptibility);
    for (const a of [rq170, rq180]) {
      const mine = engagement([sam], sam, .45, a.susceptibility);
      assert.ok(Math.abs(mine.p - base.p * a.susceptibility) < 1e-4, `${a.id} against ${sam.id}`);
      assert.ok(mine.p > 0 && mine.p < base.p / 3, 'far lower, and never nothing');
      // every other factor of the chain is the one a Reaper faces
      for (const k of ['readiness', 'willingness', 'geometry', 'pk', 'rangeFactor']) assert.equal(mine.parts[0][k], base.parts[0][k], k);
    }
  }
});

test('the RQ-170 brings video that classifies and cannot target; the RQ-180 a radar that only identifies', () => {
  const asset = id => world.assets.find(a => a.id === id);
  const reaper = asset('MQ9-1'), rq170 = asset('RQ170-1'), rq180 = asset('RQ180-1'), hale = asset('RQ4-1');
  const classify = pir('COMBATANTS'), target = pir('RADARS'), identify = pir('SORTIE');
  assert.deepEqual([classify.level, target.level, identify.level], ['classify', 'target', 'identify']);
  const on = (a, p) => ({...destination(p, 0, a.profiles.close.orbit_km), alt: a.cruise_alt_km});
  const day = 3 * 3600, night = 16 * 3600;
  // RQ-170: twice the Reaper's height on the same orbit, a tier coarser
  const video = aircraftLook(world, rq170, on(rq170, target), 'close', target, day), turret = aircraftLook(world, reaper, on(reaper, target), 'close', target, day);
  assert.deepEqual([video.ok, video.mode, video.tier], [true, 'EO', 'high']);
  assert.equal(turret.tier, 'very_high');
  assert.ok(video.elevation > turret.elevation + 8, 'a steeper look from 50,000 ft');
  const shot = look => ({mode: look.mode, gsd: look.gsd, visible: 1, fx: {}});
  assert.equal(supportOf(target, shot(video)).level, 'classify');
  assert.equal(supportOf(target, shot(video)).meets, false, 'not sharp enough to target');
  assert.equal(supportOf(target, shot(turret)).meets, true);
  assert.equal(supportOf(classify, shot(aircraftLook(world, rq170, on(rq170, classify), 'close', classify, day))).meets, true);
  const dark = aircraftLook(world, rq170, on(rq170, classify), 'close', classify, night);
  assert.equal(dark.mode, 'IR');
  assert.equal(supportOf(classify, shot(dark)).level, 'identify');
  // RQ-180: the sharpest radar in the cell, day or night, and still only a radar
  for (const t of [day, night]) {
    const radar = aircraftLook(world, rq180, on(rq180, identify), 'close', identify, t);
    assert.deepEqual([radar.ok, radar.mode], [true, 'SAR']);
    assert.ok(radar.gsd < hale.profiles.standoff.gsd);
    assert.equal(supportOf(identify, shot(radar)).meets, true);
    assert.equal(supportOf(identify, shot(radar)).certainty, 'PROBABLE');
    assert.equal(supportOf(classify, shot(radar)).meets, false);
    assert.equal(supportOf(target, shot(radar)).meets, false);
  }
  assert.equal(aircraftLook(world, rq180, {...destination(identify, 0, 200), alt: rq180.cruise_alt_km}, 'close', identify, day).reason, 'range');
});

test('half the period risk is taken on ingress and the rest hour by hour', () => {
  for (const p of [.1, .4, .8]) {
    const survive = (1 - ingressRisk(p)) * (1 - hourlyRisk(p)) ** 6;
    assert.ok(Math.abs(survive - (1 - p)) < 1e-9, `${p}: ${survive}`);
  }
});

test('a laser threatens only an optical pass in its view and a jammer only a nearby radar scene', () => {
  const laser = world.asat.find(s => s.kind === 'asat_laser'), jammer = world.asat.find(s => s.kind === 'asat_jammer');
  const overhead = {lat: laser.lat, lon: laser.lon, alt: 500};
  assert.ok(dazzle([laser], {lat: laser.lat + .5, lon: laser.lon}, overhead).p > 0);
  assert.equal(dazzle([laser], {lat: laser.lat + .5, lon: laser.lon}, {lat: laser.lat, lon: laser.lon + 60, alt: 500}).p, 0);
  assert.equal(dazzle([jammer], laser, overhead).p, 0);
  assert.ok(jam([jammer], jammer).p > 0);
  assert.ok(jam([jammer], jammer).p > jam([jammer], destination(jammer, 0, jammer.reach_km * .8)).p);
  assert.equal(jam([jammer], destination(jammer, 0, jammer.reach_km * 3)).p, 0);
  assert.equal(jam([laser], laser).p, 0);
});

test('the Red commander spends no more than its budget and repeats itself exactly', () => {
  const snapshot = turn => ({turn, max_turn: 4, budget: world.meta.red_budget, observations: [
    {obs_id: 'OBS-1', kind: 'own_sector', sector: 'A', name: 'Fiery Cross Reef'}, {obs_id: 'OBS-2', kind: 'own_sector', sector: 'C', name: 'Yulin Naval Base'},
    {obs_id: 'OBS-3', kind: 'own_activity', sector: 'C', name: 'Yulin Naval Base', sensitivity: 'high'},
    {obs_id: 'OBS-4', kind: 'known_airfield', base: 'BASA', name: 'Basa Air Base'},
    {obs_id: 'OBS-5', kind: 'public_pass', asset: 'LEGION-4', asset_type: 'x', sector: 'C', time: 'D1 0400Z', sensor: 'EO', national: true, start: 14400, end: 14500},
    {obs_id: 'OBS-6', kind: 'aircraft_detection', asset_type: 'MQ-9A Reaper', sector: 'C', turn_detected: 1},
    {obs_id: 'OBS-7', kind: 'known_infrastructure', channel: 'PRIMARY'}, {obs_id: 'OBS-8', kind: 'comms_observed', channel: 'PRIMARY'}]});
  for (const turn of [1, 2, 3, 4]) {
    const moves = decide(world.doctrine, snapshot(turn));
    assert.ok(moves.length >= 1 && moves.length <= world.meta.red_budget, `turn ${turn} budget`);
    assert.deepEqual(moves, decide(world.doctrine, snapshot(turn)));
    assert.ok(estimate(world.doctrine, snapshot(turn)).stageName);
    for (const m of moves) { assert.ok(world.doctrine.moves[m.type], `known move ${m.type}`); assert.ok(m.rationale); }
    assert.equal(new Set(moves.map(m => m.target)).size, moves.length, 'one move per target');
  }
});

test('satellite tracks are continuous enough to interpolate between samples', () => {
  for (const sat of world.satellites) {
    const a = positionAt(sat.route, 3000), b = positionAt(sat.route, 3030);
    assert.ok(km(a, b) > 150 && km(a, b) < 260, `${sat.id} moved ${km(a, b)} km in 30 s`);
  }
});

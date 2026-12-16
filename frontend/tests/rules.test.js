// The physical rules the watch runs on: geometry, weather, sensors, air defences, counter-space.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {km, bearing, destination, toward, lookAngles, sunElevation, roll, dtg} from '../src/geo.js';
import {density, cloudFraction, cflos, metocBrief} from '../src/weather-field.js';
import {tierOf, niirs, satelliteLook, passesFor, accessList, aircraftLook, supportOf, isSatellite, isAircraft, collectors} from '../src/sensors.js';
import {engagement, ingressRisk, hourlyRisk, dazzle, jam, combine, readinessOf} from '../src/threat.js';
import {estimate, decide, disposition, candidates} from '../src/red-commander.js';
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
  // which satellites come over on the exercise's day is the orbits' business: most do, not always all
  const target = pir('COMBATANTS');
  let overhead = 0;
  for (const sat of world.satellites) {
    const passes = passesFor(world, sat, target);
    if (passes.length) overhead++;
    for (const p of passes) {
      assert.ok(p.end > p.start && p.end - p.start < 900, `${sat.id} pass length ${p.end - p.start}`);
      assert.ok(p.tca >= p.start && p.tca <= p.end);
      const peak = satelliteLook(world, sat, target, p.tca), before = satelliteLook(world, sat, target, p.start - 120);
      assert.equal(peak.ok, true);
      assert.equal(before.ok, false);
    }
  }
  assert.ok(overhead >= world.satellites.length - 2, `${overhead} of ${world.satellites.length} satellites pass over the target`);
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

test('a close orbit is a tight wheel that looks down at the target, and the turret still reaches a neighbour', () => {
  const target = pir('COMBATANTS');
  for (const id of ['MQ9-1', 'MQ4C-1']) {
    const asset = world.assets.find(a => a.id === id), profile = asset.profiles.close;
    for (const bearing of [0, 90, 200]) {
      const at = {...destination(target, bearing, profile.orbit_km), alt: asset.cruise_alt_km};
      const look = aircraftLook(world, asset, at, 'close', target, 3 * 3600);
      assert.ok(look.ok && look.elevation >= 35 && look.elevation <= 50, `${id}: ${look.elevation}° elevation from its orbit`);
      assert.ok(Math.abs(look.gsd - profile.gsd) / profile.gsd < .05, `${id}: the orbit is flown at the turret's reference range (${look.gsd})`);
      assert.ok(Math.abs(look.azimuth - bearing) < 1 || Math.abs(look.azimuth - bearing) > 359, 'the target is seen from the side the aircraft is on');
    }
    // a second target 40 km off is still in reach from the same orbit: lower, farther and coarser
    const at = {...destination(target, 0, profile.orbit_km), alt: asset.cruise_alt_km}, other = destination(target, 180, 40);
    const across = aircraftLook(world, asset, at, 'close', {...target, ...other}, 3 * 3600), own = aircraftLook(world, asset, at, 'close', target, 3 * 3600);
    assert.ok(across.ok && across.elevation < own.elevation && across.gsd > own.gsd * 2, `${id}: ${across.elevation}° and ${across.gsd} m across to the neighbour`);
    assert.equal(aircraftLook(world, asset, at, 'close', {...target, ...destination(target, 180, profile.max_km + 20)}, 3 * 3600).reason, 'range');
  }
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
  // RQ-170: twice the Reaper's height on a tight wheel of its own, a tier coarser
  const video = aircraftLook(world, rq170, on(rq170, target), 'close', target, day), turret = aircraftLook(world, reaper, on(reaper, target), 'close', target, day);
  assert.deepEqual([video.ok, video.mode, video.tier], [true, 'EO', 'high']);
  assert.equal(turret.tier, 'very_high');
  assert.ok(video.elevation > turret.elevation + 3 && video.elevation > 40, 'a steeper look from 50,000 ft');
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
  const snapshot = turn => ({turn, max_turn: 4, budget: world.meta.red_capacity, observations: [
    {obs_id: 'OBS-1', kind: 'own_sector', sector: 'A', name: 'Fiery Cross Reef'}, {obs_id: 'OBS-2', kind: 'own_sector', sector: 'C', name: 'Yulin Naval Base'},
    {obs_id: 'OBS-3', kind: 'own_activity', sector: 'C', name: 'Yulin Naval Base', sensitivity: 'high'},
    {obs_id: 'OBS-4', kind: 'known_airfield', base: 'BASA', name: 'Basa Air Base'},
    {obs_id: 'OBS-5', kind: 'public_pass', asset: 'LEGION-4', asset_type: 'x', sector: 'C', time: 'D1 0400Z', sensor: 'EO', national: true, start: 14400, end: 14500},
    {obs_id: 'OBS-6', kind: 'aircraft_detection', asset_type: 'MQ-9A Reaper', sector: 'C', turn_detected: 1},
    {obs_id: 'OBS-7', kind: 'known_infrastructure', channel: 'PRIMARY'}, {obs_id: 'OBS-8', kind: 'comms_observed', channel: 'PRIMARY'}]});
  for (const turn of [1, 2, 3, 4]) {
    const moves = decide(world.doctrine, snapshot(turn));
    assert.ok(moves.length >= 1 && moves.length <= world.meta.red_capacity, `turn ${turn} budget`);
    assert.deepEqual(moves, decide(world.doctrine, snapshot(turn)));
    assert.ok(estimate(world.doctrine, snapshot(turn)).stageName);
    for (const m of moves) { assert.ok(world.doctrine.moves[m.type], `known move ${m.type}`); assert.ok(m.rationale); }
    assert.equal(new Set(moves.map(m => m.target)).size, moves.length, 'one move per target');
  }
});

// A snapshot in the trainer's form, by turns: one activity to protect at Yulin and whatever passes and other
// observations a test adds. The commander reads it by the same rules as the watch's form, by time, below.
const redSees = (turn, more, seed = 7) => ({turn, max_turn: 4, budget: world.meta.red_capacity, seed, observations: [
  {obs_id: 'OBS-1', kind: 'own_sector', sector: 'A', name: 'Fiery Cross Reef'}, {obs_id: 'OBS-2', kind: 'own_sector', sector: 'C', name: 'Yulin Naval Base'},
  {obs_id: 'OBS-3', kind: 'own_activity', sector: 'C', name: 'Yulin Naval Base', sensitivity: 'high', active: true},
  ...more.map((o, i) => ({obs_id: 'OBS-' + (10 + i), ...o}))]});
const opticalPass = (clear, more = {}) => ({kind: 'public_pass', asset: 'LEGION-6', asset_type: 'x', sector: 'C', time: 'D1 0830Z', sensor: 'EO', national: true,
  start: 30600, end: 30800, elevation: 60, gsd: .35, clear, threat: 1.1 * (.3 + .7 * clear), useful: 1, passes: 1,
  counter: {site: 'LASER-WC', name: 'Laser dazzling unit, Wenchang', p: .3, share: .65}, ...more});
const radarPass = (asset, more = {}) => ({kind: 'public_pass', asset, asset_type: 'x', sector: 'C', time: 'D1 1300Z', sensor: 'SAR', national: true, start: 46800, end: 47000,
  elevation: 45, gsd: .4, clear: 1, threat: 1, useful: 1, passes: 1, counter: {site: 'JAM-WI', name: 'Electronic warfare site, Woody Island', p: .09, share: .43}, ...more});
const scoreOf = (moves, type, target) => moves.find(m => m.type === type && (!target || m.target === target))?.score;
// what one kind of move is worth to the commander among everything he considered
const worth = (snap, type, target) => scoreOf(candidates(world.doctrine, snap), type, target);

test('the commander weighs a pass by the threat it poses, so cloud over the target changes his orders', () => {
  // second stage, daylight: a clear, sharp optical pass inside a laser's reach is dazzled
  const clear = decide(world.doctrine, redSees(2, [opticalPass(1)])), cloudy = decide(world.doctrine, redSees(2, [opticalPass(.04)]));
  assert.ok(scoreOf(clear, 'SAT_INTERRUPTION', 'LEGION-6'), 'a clear pass is dazzled: ' + clear.map(m => m.type).join());
  assert.equal(scoreOf(cloudy, 'SAT_INTERRUPTION'), undefined, 'cloud already hides the target: ' + cloudy.map(m => m.type).join());
  assert.equal(worth(redSees(2, [opticalPass(.04)]), 'DECEPTION'), undefined, 'and no camouflage is spent on a pass that cloud defeats');
  assert.ok(worth(redSees(2, [opticalPass(1)]), 'SAT_INTERRUPTION') > worth(redSees(2, [opticalPass(.5)]), 'SAT_INTERRUPTION'), 'broken cloud makes the pass less of a threat');
  assert.ok(worth(redSees(2, [opticalPass(1)]), 'DECEPTION') > worth(redSees(2, [opticalPass(.5)]), 'DECEPTION'));
  assert.match(estimate(world.doctrine, redSees(2, [opticalPass(.04)])).lines.join(' '), /Cloud covers the main effort/);
  assert.match(estimate(world.doctrine, redSees(2, [opticalPass(1)])).lines.join(' '), /Greatest collection threat to the main effort: LEGION-6/);
  // in the first stage the same pass is left to concealment: a hard measure is not yet his way
  const early = redSees(1, [opticalPass(1), radarPass('UMBRA-07', {national: false}), {kind: 'known_airfield', base: 'BASA', name: 'Basa Air Base', nearness: .7}]);
  assert.ok(worth(early, 'SAT_INTERRUPTION', 'LEGION-6') < worth(early, 'DECEPTION', 'C') / 2);
  assert.deepEqual(decide(world.doctrine, early).map(m => m.type).sort(), ['DECEPTION', 'DOWNLINK_DEGRADATION', 'UAS_RECON']);
});

test('an interruption needs a site with the geometry, and a pass too late to matter is left alone', () => {
  const reach = decide(world.doctrine, redSees(3, [radarPass('CAPELLA-14')]));
  const none = decide(world.doctrine, redSees(3, [radarPass('CAPELLA-14', {counter: null})]));
  assert.ok(scoreOf(reach, 'SAT_INTERRUPTION', 'CAPELLA-14'));
  assert.equal(scoreOf(none, 'SAT_INTERRUPTION'), undefined, 'no jammer near the scene, no interruption');
  assert.ok(scoreOf(none, 'DOWNLINK_DEGRADATION', 'CAPELLA-14'), 'the downlink can still be jammed at the ground station');
  // the trainer's snapshot carries no geometry: there any pass may be acted against, as it always could
  const bare = {kind: 'public_pass', asset: 'CAPELLA-14', sector: 'C', time: 'D1 1300Z', sensor: 'SAR', national: true, start: 46800, end: 47000};
  assert.ok(scoreOf(decide(world.doctrine, {...redSees(3, [bare]), seed: undefined}), 'SAT_INTERRUPTION', 'CAPELLA-14'));
  // a better-placed jammer makes a surer result, and imagery that cannot be reported in time is no threat
  const sure = radarPass('CAPELLA-14', {counter: {site: 'JAM-FC', name: 'x', p: .2, share: 1}});
  assert.ok(worth(redSees(3, [sure]), 'SAT_INTERRUPTION') > worth(redSees(3, [radarPass('CAPELLA-14')]), 'SAT_INTERRUPTION'));
  const late = radarPass('CAPELLA-14', {threat: .25, useful: .25});
  assert.ok(worth(redSees(4, [late]), 'SAT_INTERRUPTION') < worth(redSees(4, [radarPass('CAPELLA-14')]), 'SAT_INTERRUPTION') / 2);
  assert.match(estimate(world.doctrine, redSees(4, [late])).lines.join(' '), /too late for the imagery to be read and reported/);
});

test('one satellite and one reporting channel a turn, and each interruption makes the next a larger step', () => {
  const busy = [radarPass('CAPELLA-14'), radarPass('CAPELLA-13'), radarPass('UMBRA-07', {national: false}),
    {kind: 'comms_observed', channel: 'PRIMARY'}, {kind: 'comms_observed', channel: 'ALTERNATE'}, {kind: 'known_infrastructure', channel: 'PRIMARY'}];
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) for (const turn of [3, 4]) {
    const moves = decide(world.doctrine, redSees(turn, busy, seed));
    assert.ok(moves.filter(m => m.type === 'SAT_INTERRUPTION').length <= 1, `seed ${seed}: one interruption`);
    assert.ok(moves.filter(m => m.type === 'COMMS_DISRUPTION').length <= 1, `seed ${seed}: one channel`);
    assert.equal(new Set(moves.map(m => m.target)).size, moves.length);
  }
  const fresh = worth(redSees(3, [radarPass('CAPELLA-14')]), 'SAT_INTERRUPTION');
  const spent = worth(redSees(3, [radarPass('CAPELLA-14'), {kind: 'own_history', action: 'SAT_INTERRUPTION', target: 'LEGION-6', turn_used: 2}]), 'SAT_INTERRUPTION');
  assert.ok(spent < fresh * .85, `${spent} < ${fresh}`);
  // the downlink is untouched by that reckoning
  assert.equal(worth(redSees(3, [radarPass('CAPELLA-14'), {kind: 'own_history', action: 'SAT_INTERRUPTION', target: 'LEGION-6', turn_used: 2}]), 'DOWNLINK_DEGRADATION'),
    worth(redSees(3, [radarPass('CAPELLA-14')]), 'DOWNLINK_DEGRADATION'));
  assert.match(estimate(world.doctrine, redSees(3, [{kind: 'own_history', action: 'SAT_INTERRUPTION', target: 'LEGION-6', turn_used: 2}])).lines.join(' '), /already interrupted/);
});

test('with one reporting link already silent the commander leaves the other alone', () => {
  const comms = [{kind: 'comms_observed', channel: 'PRIMARY'}, {kind: 'known_infrastructure', channel: 'PRIMARY'}];
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    assert.ok(scoreOf(decide(world.doctrine, redSees(4, comms, seed)), 'COMMS_DISRUPTION', 'PRIMARY'), 'with both links up he cuts the one that carries reports');
    const quiet = decide(world.doctrine, redSees(4, [...comms, {kind: 'link_silent', channel: 'ALTERNATE', name: 'Alternate SATCOM relay'}], seed));
    assert.equal(scoreOf(quiet, 'COMMS_DISRUPTION'), undefined);
  }
  assert.match(estimate(world.doctrine, redSees(4, [...comms, {kind: 'link_silent', channel: 'ALTERNATE', name: 'Alternate SATCOM relay'}])).lines.join(' '),
    /Alternate SATCOM relay is already silent/);
});

// The same picture in the watch's form: the time, the stage he is in, when the adversary decides, his tempo,
// how much he can have running at once and how much he may order at one look.
const redNow = (hours, more, extra = {}) => ({t: hours * 3600, stage: hours < 6 ? 'shape' : hours < 12 ? 'blind' : 'deny', end: world.duration, tempo: world.meta.red,
  capacity: world.meta.red_capacity, budget: 1, seed: 7, ...extra, observations: redSees(1, more).observations});
const running = (action, target, state = 'in force') => ({kind: 'own_measure', action, target, state, from: 0, until: 9e9});
const lineOf = type => Object.entries(world.doctrine.lines).find(([, v]) => v.moves.includes(type))[0];

test('in the watch the commander orders one measure at a look, and none beyond what he can sustain', () => {
  const busy = [opticalPass(1), radarPass('CAPELLA-14'), radarPass('UMBRA-07', {national: false}), {kind: 'known_airfield', base: 'BASA', name: 'Basa Air Base', nearness: .7},
    {kind: 'comms_observed', channel: 'PRIMARY'}, {kind: 'aircraft_detection', asset_type: 'MQ-9A Reaper', sector: 'C', t_detected: 3600, camera: true, radar: false}];
  for (const hours of [.5, 3, 7, 10, 13, 20]) {
    const moves = decide(world.doctrine, redNow(hours, busy));
    assert.equal(moves.length, 1, `one order at ${hours} h`);
    assert.deepEqual(moves, decide(world.doctrine, redNow(hours, busy)), 'and the same one every time');
    assert.equal(estimate(world.doctrine, redNow(hours, busy)).stage, redNow(hours, busy).stage, 'in the stage the watch says he has reached');
  }
  // the three he can sustain are running: he orders nothing, however good the opening
  const full = [running('DECEPTION', 'A'), running('UAS_RECON', 'BASA'), running('DOWNLINK_DEGRADATION', 'UMBRA-07')];
  assert.deepEqual(decide(world.doctrine, redNow(7, [...busy, ...full])), []);
  assert.match(estimate(world.doctrine, redNow(7, [...busy, ...full])).lines.join(' '), /3 measures in force or in preparation of the 3/);
  // with one free, the line of effort that has nothing running comes first
  for (const [a, b] of [[full[0], full[1]], [full[0], full[2]], [full[1], full[2]]]) {
    const [move] = decide(world.doctrine, redNow(7, [...busy, a, b])), served = [a, b].map(r => lineOf(r.action));
    assert.ok(move && !served.includes(move.line), `${move?.type} is on a line already served (${served})`);
  }
  // never the measure already running against a target, nor a second order for a target while the first is being prepared
  const first = decide(world.doctrine, redNow(7, busy))[0];
  const second = decide(world.doctrine, redNow(7, [...busy, running(first.type, first.target)]))[0];
  assert.ok(second.type !== first.type || second.target !== first.target);
  const prepared = candidates(world.doctrine, redNow(13, busy)).filter(c => c.target === 'C').map(c => c.type);
  assert.ok(new Set(prepared).size > 1, 'several measures are open to him at Yulin');
  for (let look = 0, held = [running('FIGHTER_CAP', 'C', 'preparing')]; look < 2; look++) {
    const [move] = decide(world.doctrine, redNow(13, [...busy, ...held]));
    assert.notEqual(move.target, 'C', 'Yulin has a measure in preparation');
    held.push(running(move.type, move.target));
  }
});

test('his restraint in the watch is in hours: interruptions, channels, repeats and the end of the day', () => {
  const tempo = world.meta.red, pass = radarPass('CAPELLA-14', {start: 15 * 3600, end: 15 * 3600 + 200});
  const done = (action, target, hoursAgo, now, lasted = 0) => ({kind: 'own_history', action, target, t_used: (now - hoursAgo - lasted) * 3600, until: (now - hoursAgo) * 3600});
  // one satellite interrupted in `interrupt_every` hours
  assert.ok(worth(redNow(13, [pass]), 'SAT_INTERRUPTION', 'CAPELLA-14'));
  assert.equal(worth(redNow(13, [pass, done('SAT_INTERRUPTION', 'LEGION-6', tempo.interrupt_every - 1, 13)]), 'SAT_INTERRUPTION'), undefined);
  const later = worth(redNow(13, [pass, done('SAT_INTERRUPTION', 'LEGION-6', tempo.interrupt_every + 1, 13)]), 'SAT_INTERRUPTION', 'CAPELLA-14');
  assert.ok(later > 0 && later < worth(redNow(13, [pass]), 'SAT_INTERRUPTION', 'CAPELLA-14') * .85, 'after that it is open again, as a larger step');
  // after one of his channel outages ends, the channels are left alone for `channel_rest` hours
  const comms = [{kind: 'comms_observed', channel: 'PRIMARY'}, {kind: 'known_infrastructure', channel: 'PRIMARY'}];
  assert.ok(worth(redNow(13, comms), 'COMMS_DISRUPTION', 'PRIMARY'));
  assert.equal(worth(redNow(13, [...comms, done('COMMS_DISRUPTION', 'ALTERNATE', tempo.channel_rest - .5, 13, 4)]), 'COMMS_DISRUPTION'), undefined);
  assert.ok(worth(redNow(13, [...comms, done('COMMS_DISRUPTION', 'ALTERNATE', tempo.channel_rest + .5, 13, 4)]), 'COMMS_DISRUPTION', 'PRIMARY'));
  assert.equal(worth(redNow(13, [...comms, {kind: 'link_silent', channel: 'ALTERNATE', name: 'Alternate SATCOM relay'}]), 'COMMS_DISRUPTION'), undefined, 'nor while a link is silent');
  // a measure just used against a target is worth less for `again` hours after it ends
  const fresh = worth(redNow(13, [pass]), 'DOWNLINK_DEGRADATION', 'CAPELLA-14');
  const adapted = worth(redNow(13, [pass, done('DOWNLINK_DEGRADATION', 'CAPELLA-14', tempo.again - 1, 13, 4)]), 'DOWNLINK_DEGRADATION', 'CAPELLA-14');
  assert.ok(Math.abs(adapted / fresh - .55) < .01, `${adapted} against ${fresh}`);
  assert.equal(worth(redNow(13, [pass, done('DOWNLINK_DEGRADATION', 'CAPELLA-14', tempo.again + 1, 13, 4)]), 'DOWNLINK_DEGRADATION', 'CAPELLA-14'), fresh);
  // a measure that could not be in force for an hour before the decision is not ordered: the slow ones stop first
  const seen = [{kind: 'aircraft_detection', asset_type: 'MQ-9A Reaper', sector: 'C', t_detected: 3600}, {kind: 'aircraft_detection', asset_type: 'MQ-9A Reaper', sector: 'C', t_detected: 30000}];
  const lastHour = type => 24 - tempo.measures[type].ready[1] - 1;
  for (const type of ['SAM_REDEPLOY', 'FIGHTER_CAP', 'AIRBORNE_DENIAL']) {
    assert.ok(worth(redNow(lastHour(type) - .1, seen), type, 'C'), `${type} is still worth ordering`);
    assert.equal(worth(redNow(lastHour(type) + .1, seen), type, 'C'), undefined, `${type} is too late`);
  }
  assert.ok(lastHour('SAM_REDEPLOY') < lastHour('FIGHTER_CAP') && lastHour('FIGHTER_CAP') < lastHour('AIRBORNE_DENIAL'));
});

test('each exercise draws its own commander, and the same exercise always the same one', () => {
  const lines = Object.keys(world.doctrine.lines), seen = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const d = disposition(world.doctrine, seed);
    assert.ok(lines.includes(d.favours) && lines.includes(d.neglects) && d.favours !== d.neglects);
    assert.deepEqual([d.favours, d.neglects], [disposition(world.doctrine, seed).favours, disposition(world.doctrine, seed).neglects]);
    assert.ok(d.weight(d.favours) > 1 && d.weight(d.neglects) < 1 && d.text);
    seen.add(d.favours);
  }
  assert.equal(seen.size, lines.length, 'every line of effort has its commanders');
  assert.equal(disposition(world.doctrine, undefined).weight('information'), 1, 'a snapshot with no seed has a commander with no leaning');
  // Two radar satellites that threaten the same activity equally: which one he interrupts is his
  // own judgment, so across commanders both are chosen, and one commander always chooses the same.
  const twins = [radarPass('CAPELLA-13'), radarPass('CAPELLA-14')], chosen = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    const pick = decide(world.doctrine, redSees(3, twins, seed)).find(m => m.type === 'SAT_INTERRUPTION')?.target;
    assert.equal(pick, decide(world.doctrine, redSees(3, twins, seed)).find(m => m.type === 'SAT_INTERRUPTION')?.target);
    if (pick) chosen.add(pick);
  }
  assert.deepEqual([...chosen].sort(), ['CAPELLA-13', 'CAPELLA-14']);
  // his leaning shows in what a move is worth to him
  const info = [...Array(60).keys()].map(i => i + 1).find(s => disposition(world.doctrine, s).favours === 'information');
  const other = [...Array(60).keys()].map(i => i + 1).find(s => disposition(world.doctrine, s).neglects === 'information');
  const mean = seed => { let sum = 0; for (const turn of [1, 2, 3, 4]) sum += worth(redSees(turn, twins, seed), 'DOWNLINK_DEGRADATION', 'CAPELLA-13'); return sum; };
  assert.ok(mean(info) > mean(other), 'a commander who favours the information line values a downlink more');
  assert.equal(estimate(world.doctrine, redSees(2, twins, 5)).disposition, disposition(world.doctrine, 5).favours);
});

test('a battery is as ready as its alerts have made it', () => {
  const sam = world.threats.find(t => t.id === 'HQ9-YL');
  assert.equal(readinessOf(sam, 0), sam.readiness);
  assert.ok(readinessOf(sam, 1) > readinessOf(sam, 0) && readinessOf(sam, 9) <= .95);
  assert.equal(readinessOf({...sam, event: true}, 3), sam.readiness, 'a battery moved forward for the period is already at its state');
  assert.equal(engagement([sam], sam, .5, 1, 1).parts[0].readiness, Math.round(readinessOf(sam, 1) * 100) / 100);
});

test('satellite tracks are continuous enough to interpolate between samples', () => {
  for (const sat of world.satellites) {
    const a = positionAt(sat.route, 3000), b = positionAt(sat.route, 3030);
    assert.ok(km(a, b) > 150 && km(a, b) < 260, `${sat.id} moved ${km(a, b)} km in 30 s`);
  }
});

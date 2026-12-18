// A choice of sensor on each collector: what each carries (watchfloor/sentry.py), what a look through each is,
// what the console offers, what the rules make of an exposure in each mode, and what the Red commander makes
// of a collector that carries more than a camera.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world, still, newGame, shotFrom} from './helpers.js';
import {destination, lookAngles, sunElevation} from '../src/geo.js';
import {sensorsOf, modesOf, carries, carriesCamera, carriesRadar, sensorFor, standardMode, aircraftLook, satelliteLook, modeOptions, supportOf, tierOf, isRadar,
  isAircraft, isSatellite, reachOf, sensorReach, longestReach, MODE_TEXT, MODE_SHORT} from '../src/sensors.js';
import {lookAt, targetsFor, taskingOptions, aircraftAt} from '../src/game.js';
import {searchKind, searchReachKm, SEARCH} from '../src/tracks.js';
import {sightOf, exposureOf, lookFrom, steerLimit, AIM} from '../src/sensor-aim.js';
import {candidates, decide} from '../src/red-commander.js';
import {playWatch} from '../../scripts/autoplay.mjs';

const close = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what || ''}: ${a} is not within ${tolerance} of ${b}`);
const asset = id => world.assets.find(a => a.id === id), sat = id => world.satellites.find(s => s.id === id);
const reaper = asset('MQ9-1'), triton = asset('MQ4C-1'), hawk = asset('RQ4-1'), sentinel = asset('RQ170-1'), rq180 = asset('RQ180-1');
const epoch = Date.parse(world.epoch), sunAt = (p, t) => sunElevation(p.lat, p.lon, epoch + t * 1000);
// a requirement that a radar can identify, one it cannot, and an hour of day and of night at each
const pirOf = key => world.pirs.find(p => p.key === key);
const sortie = pirOf('SORTIE'), radars = pirOf('RADARS');
const hourWhere = (p, want) => { for (let t = 0; t < world.duration; t += 900) if (want(sunAt(p, t))) return t; throw new Error('no such hour'); };
const day = p => hourWhere(p, s => s > 30), night = p => hourWhere(p, s => s < -5);
// an aircraft on its close orbit, or at a given range and height from a place
const orbiting = (a, p, profile = 'close') => ({...destination(p, 40, a.profiles[profile].orbit_km), alt: a.cruise_alt_km});
const from = (p, groundKm, alt) => ({...destination(p, 40, groundKm), alt});

test('each collector carries what its real counterpart carries, and no satellite carries both a camera and a radar', () => {
  assert.deepEqual(Object.fromEntries(world.assets.filter(isAircraft).map(a => [a.id, modesOf(a)])), {
    'MQ9-1': ['EO', 'IR', 'SAR'], 'MQ9-2': ['EO', 'IR', 'SAR'], 'MQ9-3': ['EO', 'IR', 'SAR'],     // MTS-B turret and Lynx radar
    'MQ4C-1': ['ISAR', 'SAR', 'EO', 'IR'],                                                          // AN/ZPY-3 radar and MTS-B turret
    'RQ4-1': ['SAR'],                                                                               // Block 40: the MP-RTIP radar alone
    'RQ170-1': ['EO', 'IR'], 'RQ180-1': ['SAR']});
  assert.deepEqual(Object.fromEntries(world.satellites.map(s => [s.id, modesOf(s)])), {
    'LEGION-4': ['EO'], 'LEGION-6': ['EO'], 'CAPELLA-14': ['SAR'], 'CAPELLA-13': ['SAR'], 'PNEO-4': ['EO'], 'SKYSAT-C3': ['EO'], 'ICEYE-X49': ['SAR'], 'UMBRA-07': ['SAR']});
  for (const s of world.satellites) {
    assert.equal(sensorsOf(s).length, 1); assert.equal(sensorsOf(s)[0].mode, s.sensor); assert.equal(sensorsOf(s)[0].gsd, s.gsd);
    assert.notEqual(carriesCamera(s), carriesRadar(s), `${s.id} carries a camera or a radar, not both`);
  }
  for (const c of [...world.assets, ...world.satellites]) for (const x of sensorsOf(c)) {
    assert.ok(MODE_TEXT[x.mode] && MODE_SHORT[x.mode] && x.label && x.source && x.gsd > 0, `${c.id} ${x.mode}`);
    assert.ok(isRadar(x.mode) ? (c.kind === 'satellite' || x.range_km > 0) : (c.kind === 'satellite' || x.ref_km > 0 && x.max_km > x.ref_km));
  }
  // what is not published is marked so
  for (const a of [sentinel, rq180]) assert.ok(sensorsOf(a).every(x => /NOTIONAL/.test(x.source)), a.id);
  assert.match(sensorFor(triton, 'SAR').source, /NOTIONAL/);
  assert.ok(carries(reaper, 'SAR') && !carries(hawk, 'EO') && !carries(sat('LEGION-4'), 'SAR') && !carries(sentinel, 'SAR'));
  // every profile opens on a sensor the aircraft carries, with that sensor's own figures
  for (const a of world.assets.filter(isAircraft)) for (const p of Object.values(a.profiles)) {
    const s = sensorFor(a, p.mode);
    assert.equal(p.gsd, s.gsd); assert.equal(reachOf(p), sensorReach(s));
    if (p.night_mode) assert.equal(p.night_gsd, sensorFor(a, p.night_mode).gsd);
  }
  assert.equal(longestReach(reaper), 80); assert.equal(longestReach(triton), 320);
  // an exercise compiled before the list was carried is read off its profiles, as it always was
  const old = {...reaper, sensors: undefined};
  assert.deepEqual(modesOf(old), ['EO', 'IR']); assert.equal(sensorFor(old, 'IR').gsd, reaper.profiles.close.night_gsd);
});

test('left alone, every aircraft looks as it always did: the profile\'s sensor, and infrared in the dark', () => {
  let n = 0;
  for (const a of world.assets.filter(isAircraft)) for (const [name, p] of Object.entries(a.profiles)) for (const pir of world.pirs) for (const km of [5, 9, 15, 22, 40, 59, 61, 70, 119, 121, 250, 310, 330]) for (const t of [day(pir), night(pir)]) {
    const at = from(pir, km, a.cruise_alt_km), target = {...pir, isar_target: pir.isar_identifies}, look = aircraftLook(world, a, at, name, target, t), g = lookAngles(pir, at);
    // the rule as it was written before the operator could choose
    let want;
    if (g.elevation < 1) want = {ok: false, reason: 'horizon'};
    else if (p.mode === 'EO') {
      const dark = sunAt(pir, t) < 10, gsd = (dark ? p.night_gsd : p.gsd) * Math.max(.6, g.slantKm / p.ref_km);
      want = g.slantKm > reachOf(p) ? {ok: false, reason: 'range'} : {ok: true, mode: dark ? p.night_mode : 'EO', gsd, tier: tierOf(gsd), dark: false};
    } else {
      const gsd = p.mode === 'ISAR' && !target.isar_target ? p.land_gsd : p.gsd;
      want = g.slantKm > p.range_km ? {ok: false, reason: 'range'} : {ok: true, mode: p.mode, gsd, tier: tierOf(gsd), dark: false};
    }
    for (const [k, v] of Object.entries(want)) assert.deepEqual(look[k], v, `${a.id} ${name} ${pir.id} at ${km} km, ${k}`);
    assert.equal(standardMode(world, p, pir, t), want.mode ?? standardMode(world, p, pir, t));
    n++;
  }
  assert.ok(n > 1000);
  // and a satellite has the one look it had
  for (const s of world.satellites) { const p = sortie, t = 3600; assert.deepEqual(satelliteLook(world, s, p, t, s.sensor), satelliteLook(world, s, p, t)); assert.equal(satelliteLook(world, s, p, t, s.sensor === 'EO' ? 'SAR' : 'EO').ok, false); }
});

test('a Reaper\'s three sensors: the camera by day, infrared a level lower, the radar through cloud, darkness and camouflage', () => {
  const t = day(sortie), at = orbiting(reaper, sortie), target = {...sortie, isar_target: sortie.isar_identifies};
  const eo = aircraftLook(world, reaper, at, 'close', target, t, 'EO'), ir = aircraftLook(world, reaper, at, 'close', target, t, 'IR'), sar = aircraftLook(world, reaper, at, 'close', target, t, 'SAR');
  assert.deepEqual(aircraftLook(world, reaper, at, 'close', target, t), eo, 'the camera is what it opens on by day');
  assert.ok(eo.ok && ir.ok && sar.ok);
  assert.equal(eo.tier, 'very_high'); assert.ok(ir.gsd > eo.gsd); assert.equal(sar.gsd, .3); assert.equal(sar.mode, 'SAR');
  // what an exposure through each supports, on a requirement a radar can identify and on one it cannot
  const shot = (look, more = {}) => ({mode: look.mode, gsd: look.gsd, visible: 1, dark: look.dark, fx: {}, ...more});
  assert.equal(supportOf(sortie, shot(eo)).level, 'target'); assert.equal(supportOf(sortie, shot(ir)).level, 'classify');
  assert.equal(supportOf(sortie, shot(sar)).level, 'identify'); assert.equal(supportOf(sortie, shot(sar)).certainty, 'PROBABLE');
  assert.equal(supportOf(radars, shot(sar)).level, 'detect', 'a radar never classifies or targets, and identifies only where size and layout are enough');
  assert.equal(supportOf(radars, shot(sar)).meets, false);
  // camouflage holds a camera to detection and does nothing to the radar; cloud hides from the camera alone
  assert.equal(supportOf(sortie, shot(eo, {fx: {ccd: true}})).level, 'detect'); assert.equal(supportOf(sortie, shot(ir, {fx: {ccd: true}})).level, 'detect');
  assert.equal(supportOf(sortie, shot(sar, {fx: {ccd: true}})).level, 'identify');
  // at night the camera can still be chosen and shows the dark; infrared is what it opens on; the radar is unchanged
  const tn = night(sortie), dark = aircraftLook(world, reaper, at, 'close', target, tn, 'EO');
  assert.equal(aircraftLook(world, reaper, at, 'close', target, tn).mode, 'IR');
  assert.equal(dark.ok, true); assert.equal(dark.dark, true); assert.equal(supportOf(sortie, shot(dark)).level, 'none'); assert.match(supportOf(sortie, shot(dark)).why, /no daylight/);
  assert.equal(aircraftLook(world, reaper, at, 'close', target, tn, 'SAR').gsd, .3);
  // the radar reaches 80 km where the camera reaches 60, and cannot image steeper than 60 degrees
  assert.equal(aircraftLook(world, reaper, from(sortie, 70, 7.6), 'close', target, t, 'EO').reason, 'range');
  assert.equal(aircraftLook(world, reaper, from(sortie, 70, 7.6), 'close', target, t, 'SAR').ok, true);
  assert.equal(aircraftLook(world, reaper, from(sortie, 81, 7.6), 'close', target, t, 'SAR').reason, 'range');
  const steep = aircraftLook(world, reaper, from(sortie, 3, 7.6), 'close', target, t, 'SAR');
  assert.equal(steep.ok, false); assert.equal(steep.reason, 'steep'); assert.match(steep.why, /too steep/);
  assert.equal(aircraftLook(world, reaper, from(sortie, 3, 7.6), 'close', target, t, 'EO').ok, true);
  assert.equal(aircraftLook(world, reaper, at, 'close', target, t, 'ISAR').reason, 'mode', 'a sensor it does not carry is no look');
});

test('the Triton\'s radar works from either orbit and its turret only close in; the Global Hawk and the RQ-180 have a radar and nothing else', () => {
  const sag = pirOf('SAG'), t = day(sag), ship = {...sag, isar_target: sag.isar_identifies}, shore = {...sortie, isar_target: false};
  const far = from(sag, 280, triton.cruise_alt_km), near = orbiting(triton, sag);
  // stand-off: the ship radar it opens on, the ground strip map, and a turret out of reach
  let options = modeOptions(world, triton, far, 'standoff', ship, t);
  assert.deepEqual(options.map(o => [o.mode, o.ok, o.usual]), [['ISAR', true, true], ['SAR', true, false], ['EO', false, false], ['IR', false, false]]);
  assert.match(options[2].why, /beyond the camera's 68 km/);
  const off = from(sortie, 280, triton.cruise_alt_km);
  assert.equal(aircraftLook(world, triton, far, 'standoff', ship, t).gsd, 2); assert.equal(aircraftLook(world, triton, off, 'standoff', shore, t).gsd, 8);
  const strip = aircraftLook(world, triton, off, 'standoff', shore, t, 'SAR');
  assert.equal(strip.gsd, 3); assert.equal(strip.tier, 'low');
  assert.equal(supportOf(sortie, {mode: 'SAR', gsd: strip.gsd, visible: 1, fx: {}}).level, 'detect', 'its strip map detects ashore and identifies nothing');
  assert.equal(supportOf(sag, {mode: 'ISAR', gsd: 2, visible: 1, fx: {}}).level, 'identify');
  // close in: the turret it opens on, and the radar still there for cloud and for the search
  options = modeOptions(world, triton, near, 'close', ship, t);
  assert.deepEqual(options.map(o => [o.mode, o.ok, o.usual]), [['ISAR', true, false], ['SAR', true, false], ['EO', true, true], ['IR', true, false]]);
  assert.equal(aircraftLook(world, triton, near, 'close', ship, t, 'ISAR').gsd, 2);
  assert.equal(modeOptions(world, triton, near, 'close', ship, night(sag)).find(o => o.usual).mode, 'IR');
  assert.equal(modeOptions(world, triton, near, 'close', ship, night(sag)).find(o => o.mode === 'EO').dark, true);
  // one sensor: nothing to choose
  for (const a of [hawk, rq180]) { assert.deepEqual(modesOf(a), ['SAR']); assert.equal(modeOptions(world, a, from(sortie, 100, a.cruise_alt_km), Object.keys(a.profiles)[0], shore, t).length, 1); }
  // with no target the sensors are simply listed
  assert.deepEqual(modeOptions(world, reaper, from(sortie, 500, 7.6), 'close', null, t).map(o => [o.mode, o.ok]), [['EO', true], ['IR', true], ['SAR', true]]);
});

test('the search a sensor has is that of the mode in use', () => {
  assert.equal(searchKind(reaper, 'close'), 'turret'); assert.equal(searchKind(reaper, 'close', 'IR'), 'turret'); assert.equal(searchKind(reaper, 'close', 'SAR'), 'tacticalRadar');
  assert.equal(searchReachKm(reaper, 'close'), 15); assert.equal(searchReachKm(reaper, 'close', 'SAR'), 31.25);
  assert.deepEqual(SEARCH.tacticalRadar, {field: 25, steer: 25, band: {slantKm: 30, steepest: 60, shallowest: 5}});
  assert.equal(searchKind(triton, 'standoff'), 'maritimeRadar'); assert.equal(searchKind(triton, 'close'), 'turret'); assert.equal(searchKind(triton, 'close', 'ISAR'), 'maritimeRadar');
  assert.equal(searchKind(triton, 'standoff', 'SAR'), 'standoffRadar');
  assert.equal(searchKind(hawk, 'standoff'), 'standoffRadar'); assert.equal(searchKind(rq180, 'close'), 'radar'); assert.equal(searchKind(sentinel, 'close'), 'turret');
  assert.equal(steerLimit(reaper, 'SAR', reaper.profiles.close), 25000); assert.equal(steerLimit(reaper, 'EO', reaper.profiles.close), 12000);
  assert.equal(AIM.wide.tacticalRadar, 25000);
  for (const kind of Object.keys(SEARCH)) assert.ok(AIM.idle[kind] > 0 && AIM.idle[kind] <= AIM.wide[kind], `${kind} has an idle field inside its widest`);
  // an exercise without the list reads the kind off the profile, as before
  assert.equal(searchKind({...rq180, sensors: undefined}, 'close'), 'radar'); assert.equal(searchKind({...hawk, sensors: undefined}, 'standoff'), 'standoffRadar');
});

test('in a watch: the chosen sensor decides the look, the picture, the exposure and what cloud and camouflage do to it', () => {
  const game = newGame(), pir = game.sim.pirs.find(p => p.id === sortie.id);
  assert.ok(game.order(reaper.id, pir.id, 'close', 0).ok);
  const on = game.sim.events.find(e => e.asset === reaper.id && e.kind === 'on_station').t, size = {width: 1500, height: 900};
  // (two minutes after it arrives: on this seed the batteries at Yulin shoot it down in six)
  const t = on + 120, usual = lookAt(world, game.sim, reaper, pir, t);
  for (const mode of ['EO', 'IR', 'SAR']) {
    const look = lookAt(world, game.sim, reaper, pir, t, mode), radar = mode === 'SAR';
    assert.equal(look.ok, true); assert.equal(look.mode, mode);
    assert.equal(look.cloud, radar ? 0 : look.cloudField); assert.equal(look.cflos, radar ? 1 : look.cflos);
    if (radar) assert.equal(look.ccd, false);
    assert.equal(look.dazzle, 0); assert.equal(look.jam, 0);
    const sight = sightOf(world, game.sim, reaper, t, {size, mode});
    assert.equal(sight.mode, mode); assert.equal(sight.look.mode, mode); assert.equal(sight.view.mode, mode, 'the picture learns the mode from the look');
    assert.equal(sight.kind, radar ? 'tacticalRadar' : 'turret'); assert.equal(sight.widest, radar ? 25000 : 12000);
    assert.ok(Number.isFinite(sight.field) && Number.isFinite(sight.zoom) && sight.field <= sight.widest, 'a field the picture can be drawn at');
    assert.ok(sight.view.scenes.every(x => !radar || !x.ccd), 'a radar picture shows no camouflage');
    const taken = exposureOf(world, game.sim, reaper, t, sight, {width: 1920, height: 1152}, () => 1);
    assert.equal(taken.look.mode, mode);
    const shot = shotFrom(game, reaper, pir, taken.look, t);
    assert.equal(shot.mode, mode); assert.equal(game.log.shots.at(-1).mode, mode, 'the mode is in the log as plain data');
  }
  assert.deepEqual(sightOf(world, game.sim, reaper, t, {size}).look, sightOf(world, game.sim, reaper, t, {size, mode: usual.mode}).look, 'no choice is the sensor it opens on');
  // the record replays: a new game on the same log holds the same exposures in the same modes
  assert.deepEqual(JSON.parse(JSON.stringify(game.log.shots)).map(s => s.mode), ['EO', 'IR', 'SAR']);
  // the radar reaches a neighbour the camera cannot, and a mode the aircraft lacks reaches nothing
  assert.ok(targetsFor(world, game.sim, reaper, t, 'SAR').length >= targetsFor(world, game.sim, reaper, t).length);
  assert.deepEqual(targetsFor(world, game.sim, reaper, t, 'ISAR'), []);
  assert.equal(lookAt(world, game.sim, sat('LEGION-4'), pir, t, 'SAR').ok, false);
  // on the way there the idle picture is in the sensor chosen
  const way = sightOf(world, game.sim, reaper, on - 3600, {size, mode: 'SAR'});
  assert.equal(way.chosen, null); assert.equal(way.look.mode, 'SAR'); assert.equal(way.look.cloud, 0); assert.ok(Number.isFinite(way.field) && way.field > 0);
  assert.equal(lookFrom(world, reaper, aircraftAt(game.sim, reaper.id, t), 'EO', pir, night(pir), reaper.profiles.close).dark, true);
  assert.equal(lookFrom(world, reaper, aircraftAt(game.sim, reaper.id, t), null, pir, night(pir), reaper.profiles.close).mode, 'IR');
});

test('an exposure cannot be taken in a mode the collector lacks', () => {
  const game = newGame(), look = {gsd: .4, elevation: 60, azimuth: 0, slantKm: 600, sun: 40};
  assert.throws(() => shotFrom(game, sat('LEGION-4'), sortie, {...look, mode: 'SAR'}, 3600), /carries no Synthetic aperture radar/);
  assert.throws(() => shotFrom(game, sat('CAPELLA-14'), sortie, {...look, mode: 'EO'}, 3600), /carries no Electro-optical/);
  assert.throws(() => shotFrom(game, hawk, sortie, {...look, mode: 'IR'}, 3600), /carries no Infrared/);
  assert.throws(() => shotFrom(game, sentinel, sortie, {...look, mode: 'SAR'}, 3600));
  assert.throws(() => game.addShot({id: 'IMG-X', asset: 'NOBODY', mode: 'EO', pir: sortie.id, t: 0}));
  assert.equal(game.log.shots.length, 0);
  assert.equal(shotFrom(game, reaper, sortie, {...look, mode: 'SAR'}, 3600).mode, 'SAR');
  assert.equal(shotFrom(game, triton, sortie, {...look, mode: 'IR'}, 3600).mode, 'IR');
});

test('the tasking option says what else the aircraft carries and how far its widest sensor searches', () => {
  const game = newGame(), fixed = game.sim.pirs.find(p => p.id === sortie.id), mover = game.sim.pirs.find(p => p.moving && p.issued === 0);
  const option = taskingOptions(world, game.sim, reaper, fixed, 0)[0];
  assert.deepEqual(option.others.map(x => x.mode).sort(), ['EO', 'IR', 'SAR'].filter(m => m !== option.look.mode));
  const radar = option.others.find(x => x.mode === 'SAR');
  assert.ok(radar.look.ok && radar.look.gsd === .3 && radar.label.includes('Lynx'));
  assert.equal(option.search, null);
  const chase = taskingOptions(world, game.sim, reaper, mover, 0)[0];
  assert.equal(chase.search.reachKm, 15); assert.equal(chase.search.widestKm, 31.25); assert.equal(chase.search.widestMode, 'SAR');
  const [standoff, closeIn] = taskingOptions(world, game.sim, triton, mover, 0);
  assert.equal(standoff.profile, 'standoff'); assert.equal(standoff.search.widestKm, 200);
  // stand-off is held outside the defences: off Yulin that is beyond the turret; over an undefended strait it is not
  const yulin = taskingOptions(world, game.sim, triton, fixed, 0)[0];
  assert.ok(yulin.others.filter(x => !isRadar(x.mode)).every(x => !x.look.ok && /beyond the camera/.test(x.look.why)), 'the turret is out of reach from stand-off off Yulin');
  assert.ok(yulin.others.find(x => x.mode === 'SAR').look.ok);
  assert.equal(closeIn.search.reachKm, 15); assert.equal(closeIn.search.widestKm, 200); assert.equal(closeIn.search.widestMode, 'ISAR');
  for (const a of [hawk, rq180]) assert.deepEqual(taskingOptions(world, game.sim, a, fixed, 0)[0].others, []);
});

// A snapshot in the trainer's form, by turns, which the commander reads by the same rules as the watch's: one activity to protect at Yulin.
const redSees = more => ({turn: 2, max_turn: 4, budget: world.meta.red_capacity, seed: 7, observations: [
  {obs_id: 'OBS-1', kind: 'own_sector', sector: 'C', name: 'Yulin Naval Base'},
  {obs_id: 'OBS-2', kind: 'own_activity', sector: 'C', name: 'Yulin Naval Base', sensitivity: 'high', active: true}, ...more]});
const worth = (snap, type, target) => Math.max(0, ...candidates(world.doctrine, snap).filter(c => c.type === type && c.target === target).map(c => c.score));
test('the Red commander weighs his measures by what the collector carries', () => {
  const seen = more => ({obs_id: 'OBS-9', kind: 'aircraft_detection', asset_type: 'x', sector: 'C', turn_detected: 1, ...more});
  const camera = worth(redSees([seen({camera: true, radar: false})]), 'DECEPTION', 'C'), both = worth(redSees([seen({camera: true, radar: true})]), 'DECEPTION', 'C');
  const radar = worth(redSees([seen({camera: false, radar: true})]), 'DECEPTION', 'C'), untold = worth(redSees([seen({})]), 'DECEPTION', 'C');
  assert.ok(camera > 0); assert.equal(untold, camera, 'an observation that does not say is read as a camera, as the trainer\'s are');
  close(both / camera, .75, .002, 'nets against an aircraft that also carries a radar keep three quarters of their worth');
  assert.equal(radar, 0, 'and none against an aircraft that carries only a radar');
  assert.match(candidates(world.doctrine, redSees([seen({camera: true, radar: true})])).find(c => c.type === 'DECEPTION').rationale, /the radar they also carry will see through the cover/);
  // the other measures against aircraft do not depend on the sensor
  for (const type of ['AIRBORNE_DENIAL', 'FIGHTER_CAP']) assert.equal(worth(redSees([seen({camera: false, radar: true})]), type, 'C'), worth(redSees([seen({camera: true, radar: false})]), type, 'C'));
  // a satellite: a camera is covered and dazzled, a radar has its downlink delayed; one that carried both would
  // keep its radar, so the first two are worth less against it and the third is still considered
  const pass = more => ({obs_id: 'OBS-8', kind: 'public_pass', asset: 'SAT-X', asset_type: 'x', sector: 'C', time: 'D1 0700Z', national: true, start: 25200, end: 25300, ...more});
  const optical = redSees([pass({sensor: 'EO', camera: true, radar: false})]), sar = redSees([pass({sensor: 'SAR', camera: false, radar: true})]), dual = redSees([pass({sensor: 'EO', camera: true, radar: true})]);
  assert.ok(worth(optical, 'DECEPTION', 'C') > 0 && worth(optical, 'SAT_INTERRUPTION', 'SAT-X') > 0); assert.equal(worth(optical, 'DOWNLINK_DEGRADATION', 'SAT-X'), 0);
  assert.equal(worth(sar, 'DECEPTION', 'C'), 0); assert.ok(worth(sar, 'DOWNLINK_DEGRADATION', 'SAT-X') > 0);
  close(worth(dual, 'DECEPTION', 'C') / worth(optical, 'DECEPTION', 'C'), .75, .002); close(worth(dual, 'SAT_INTERRUPTION', 'SAT-X') / worth(optical, 'SAT_INTERRUPTION', 'SAT-X'), .75, .002);
  assert.equal(worth(dual, 'DOWNLINK_DEGRADATION', 'SAT-X'), worth(sar, 'DOWNLINK_DEGRADATION', 'SAT-X'));
  // the trainer's form of a pass, which names one sensor, reads as it did
  assert.equal(worth(redSees([pass({sensor: 'EO'})]), 'DECEPTION', 'C'), worth(optical, 'DECEPTION', 'C'));
  assert.equal(worth(redSees([pass({sensor: 'SAR'})]), 'DOWNLINK_DEGRADATION', 'SAT-X'), worth(sar, 'DOWNLINK_DEGRADATION', 'SAT-X'));
  assert.deepEqual(decide(world.doctrine, dual), decide(world.doctrine, dual));
  // in a watch he is told what each detected type carries
  const game = newGame(), pir = game.sim.pirs.find(p => p.key === 'RADARS');
  game.order(reaper.id, pir.id, 'close', 0); game.order(rq180.id, pir.id, 'close', 0);
  const flags = Object.fromEntries(game.sim.detections.map(d => [d.asset, [d.camera, d.radar]]));
  if (flags[reaper.id]) assert.deepEqual(flags[reaper.id], [true, true]);
  if (flags[rq180.id]) assert.deepEqual(flags[rq180.id], [false, true]);
  assert.ok(Object.keys(flags).length > 0, 'an aircraft on station in a defended sector is detected');
});

test('the scripted analyst uses the sensors as an operator would, and a watch can still be lost', () => {
  const a = playWatch(world), b = playWatch(world);
  assert.deepEqual(a.game.log.shots.map(s => [s.asset, s.mode]), b.game.log.shots.map(s => [s.asset, s.mode]));
  const carried = id => modesOf([...world.assets, ...world.satellites].find(x => x.id === id));
  for (const s of a.game.log.shots) assert.ok(carried(s.asset).includes(s.mode), `${s.asset} ${s.mode}`);
  // somewhere in the watch an aircraft was used through a sensor other than the one its orbit opens on
  const orders = a.game.log.orders.filter(o => !o.rtb), opened = s => { const o = orders.filter(x => x.asset === s.asset && x.t <= s.t).at(-1), p = o && world.assets.find(x => x.id === s.asset).profiles[o.profile]; return p && [p.mode, p.night_mode].filter(Boolean); };
  // (by its operator for an exposure, or by its crew to find a subject under way: a Reaper's radar, where its orbit opens on the camera)
  const crewChose = a.game.sim.holds.some(h => h.foundBy === 'tacticalRadar') || a.game.sim.searches.some(x => x.sensor === 'tacticalRadar');
  assert.ok(a.game.log.shots.some(s => opened(s) && !opened(s).includes(s.mode)) || crewChose, 'a sensor was chosen');
  assert.ok(a.result.score >= 70 && a.result.score <= 95, `scored ${a.result.score}`);
  assert.equal(playWatch(world, {idle: true}).result.score, 5);
  assert.equal(still.meta.moving_targets, false);
});

test('low flight permits a local camera view without advertising collection against a specific target', () => {
  for (const alt of [0, .04, .05]) {
    const at = {...reaper.home,alt};
    const target = modeOptions(world,reaper,at,'close',sortie,600);
    assert.ok(target.length);
    assert.ok(target.every(o=>!o.ok && o.why.includes('too low')));
    assert.ok(modeOptions(world,reaper,at,'close',null,600).every(o=>o.ok));
  }
});

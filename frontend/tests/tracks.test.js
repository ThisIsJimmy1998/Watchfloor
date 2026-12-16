// Red moves: the true tracks, the last reports, the analyst's estimate, fixes, and what the rules do with
// them. The arithmetic is held to watchfloor/tracks.py by a stored reference (scripts/make_fixtures.py).
// The stored exercise has the switch on, as the game ships; `world` here is the same exercise with it off.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/tracks.js';
import {simulate, openGame, forgetGames, aircraftAt, pirAt, pirsAt, lookAt, taskingOptions, stationFor, estimateAt, fixesOn, requirementState, passEffects} from '../src/game.js';
import {isAircraft, isSatellite, passesFor, accessList, satelliteLook, supportOf} from '../src/sensors.js';
import {assess, gradeSheet, FRAMEWORK} from '../src/scoring.js';
import {TARGETS, MOTION, UNDETERMINED, answerKey, gradeFinding, worksheetFor} from '../src/target-data.js';
import {km, lookAngles, bearing} from '../src/geo.js';
import {positionAt} from '../src/timeline.js';
import {cloudFraction} from '../src/weather-field.js';
import {playWatch} from '../../scripts/autoplay.mjs';
import {world as live, still as world, whole, memoryStorage, shotFrom} from './helpers.js';

const reference = JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json', import.meta.url), 'utf8'));
const start = w => { forgetGames(); return openGame(w, memoryStorage()); };
const close = (a, b, tolerance, label) => assert.ok(Math.abs(a - b) <= tolerance, `${label}: ${a} against ${b}`);
const turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const mover = live.pirs.find(p => p.key === 'COMBATANTS');
const fixedPir = live.pirs.find(p => !p.moving && !p.parts);
const reaper = live.assets.find(a => a.id === 'MQ9-1'), triton = live.assets.find(a => a.id === 'MQ4C-1');
// an exposure of a requirement at time t, as the console would record it, without a look to copy from
const expose = (game, pir, t, more = {}) => shotFrom(game, live.satellites[0], pir, {mode: 'EO', gsd: .3, elevation: 60, azimuth: 0, slantKm: 600, sun: 40}, t, more);
const truthFix = (game, pir, shot, t, off = 0) => { const p = T.trackState(pir.track, shot.t); return game.markFix(shot.id, {lat: p.lat + off / 111.19, lon: p.lon}, t); };

test('the arithmetic is the Python module\'s: constants, positions on a track, the estimate and the bands', () => {
  const c = reference.constants;
  for (const k of ['KNOT_KMH', 'REPORT_SPAN', 'FIX_KM', 'MIN_BASELINE', 'MAX_BASELINE', 'CMG_STALE', 'FIX_TRUE_KM', 'FIX_NEAR', 'NO_COURSE', 'STOPPED_KN', 'COURSE_TOLERANCE', 'SPEED_TOLERANCE']) assert.equal(T[k], c[k], k);
  assert.deepEqual(T.CMG_ACCURACY, c.CMG_ACCURACY);
  assert.deepEqual(T.COMPASS, c.COMPASS);
  assert.deepEqual(T.SPEEDS, c.SPEEDS);
  assert.ok(reference.cases.length >= 5);
  for (const k of reference.cases) {
    for (const [t, lat, lon, course, kn] of k.states) {
      const s = T.trackState(k.track, t);
      close(s.lat, lat, 1e-9, `${k.pir} latitude at ${t}`); close(s.lon, lon, 1e-9, 'longitude');
      close(s.course, course, 1e-7, 'course'); close(s.kn, kn, 1e-9, 'speed');
    }
    for (const e of k.estimates) {
      const mine = T.estimate(k.reports, k.fixes, k.motion, e.t, e.as_of ?? e.t), label = `${k.seed}/${k.pir} at ${e.t}`;
      assert.equal(mine.by, e.by, label); assert.equal(mine.datum.id, e.datum, label);
      close(mine.lat, e.lat, 1e-9, label); close(mine.lon, e.lon, 1e-9, label);
      close(mine.course, e.course, 1e-7, label); close(mine.kn, e.kn, 1e-9, label);
      close(mine.radiusKm, e.radius_km, 1e-9, label); close(mine.farthestKm, e.farthest_km, 1e-9, label);
    }
    // and with an aircraft crew's contact reports beside the reports and the fixes
    for (const e of k.crewed) {
      const mine = T.estimate(k.reports, k.fixes, k.motion, e.t, e.as_of ?? e.t, k.contacts, reference.constants.CREW.contact_km), label = `${k.seed}/${k.pir} with contacts at ${e.t}`;
      assert.equal(mine.by, e.by, label); assert.equal(mine.datum.id, e.datum, label); assert.equal(mine.datum.kind, e.kind, label);
      close(mine.lat, e.lat, 1e-9, label); close(mine.lon, e.lon, 1e-9, label);
      close(mine.course, e.course, 1e-7, label); close(mine.kn, e.kn, 1e-9, label);
      close(mine.radiusKm, e.radius_km, 1e-9, label); close(mine.farthestKm, e.farthest_km, 1e-9, label);
    }
  }
  for (const [course, kn, answers] of reference.bands.course) assert.deepEqual(T.courseAnswers(course, kn), answers, `course ${course}`);
  for (const [kn, answers] of reference.bands.speed) assert.deepEqual(T.speedAnswers(kn), answers, `speed ${kn}`);
});

test('with the switch off the watch is played at the named sites and nothing moves', () => {
  assert.equal(world.meta.moving_targets, false);
  assert.equal(T.tracksLive(world), false);
  const game = start(world), sim = game.sim;
  assert.ok(sim.pirs.every(p => !p.aim) && !sim.fixes.length);
  assert.ok(!sim.events.some(e => e.kind === 'locating') && !sim.events.some(e => /Last reported/.test(e.detail)));
  const pir = sim.pirs.find(p => p.key === 'COMBATANTS');
  assert.ok(pir.moving && pir.track.length > 5 && pir.reports.length >= 4, 'the track and the reports ride in the exercise');
  assert.deepEqual(T.truthAt(world, pir, 30000), {lat: pir.lat, lon: pir.lon, course: 0, kn: 0});
  assert.deepEqual(stationFor(world, reaper, reaper.home, pir, 'close', 30000).centre, {lat: pir.lat, lon: pir.lon});
  assert.equal(estimateAt(sim, pir.id, 3600), null);
  // a fix cannot be marked, and one found in an old record is not used
  const shot = expose(game, pir, 3600);
  assert.equal(game.markFix(shot.id, {lat: 20, lon: 121}, 3700).ok, false);
  const forced = simulate(world, {...game.log, fixes: [{id: 'FIX-1', pir: pir.id, shot: shot.id, t: 3700, at: 3600, lat: 20, lon: 121}]});
  assert.ok(!forced.fixes.length && forced.pirs.every(p => !p.aim));
  // and the worksheet asks nothing more
  assert.equal(T.motionKey(world, [], pir, shot, {level: 'target'}), null);
  assert.equal(gradeSheet(world, game, pir, {...shot, finding: {answers: []}}).rows.length, TARGETS.COMBATANTS.observables.length);
  assert.equal(taskingOptions(world, sim, reaper, pir, 0)[0].search, null);
});

test('a moving requirement is addressed through the estimate; a fixed one is itself', () => {
  const sim = start(live).sim;
  // (a requirement in two parts is addressed at its site, and its moving part, a target of its own, through an estimate)
  assert.deepEqual(sim.pirs.filter(p => p.aim).map(p => p.of ? p.key + '/' + p.part : p.key), ['COMBATANTS', 'SORTIE/sea', 'SAG']);
  const pir = sim.pirs.find(p => p.id === mover.id), first = pir.reports[0];
  assert.ok(first.t < 0 && first.received === 0, 'the first report describes a time before the watch');
  const e = pir.aim(7200);
  assert.equal(e.by, 'report'); assert.equal(e.datum.id, first.id);
  close(km(first, e), first.kn * T.KNOT_KMH * (7200 - first.t) / 3600, 1e-6, 'dead reckoning');
  close(bearing(first, e), first.course, .2, 'on the reported course');
  assert.ok(pirAt(sim, pir.id, 7200).aim === pir.aim && pirsAt(sim, 7200).find(p => p.id === pir.id).aim === pir.aim, 'queries keep it');
  assert.deepEqual(T.aimPoint(sim.pirs.find(p => p.id === fixedPir.id), 7200).lat, fixedPir.lat);
  assert.equal(T.aimPoint(pir, 7200), e);
  // the truth is somewhere else, and nothing the rules point with knows where
  const truth = T.truthAt(live, pir, 7200);
  assert.ok(km(truth, e) > 1 && km(truth, pir) > 20, 'it has steamed on from its named site');
  assert.ok(km(e.datum, truth) <= e.farthestKm, 'inside the farthest-on circle');
});

test('the estimate at a moment uses only what was known then: later reports and later fixes do not reach back', () => {
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id), second = pir.reports[1];
  assert.equal(pir.aim(second.received - 1).datum.id, pir.reports[0].id);
  assert.equal(pir.aim(second.received).datum.id, second.id);
  assert.equal(pir.aim(second.received + 3600, second.received - 1).datum.id, pir.reports[0].id, 'projected forward on what was known earlier');
  const before = [3600, 7200, 9000].map(t => ({...game.sim.pirs.find(p => p.id === mover.id).aim(t)}));
  const shot = expose(game, pir, 9000);
  assert.ok(truthFix(game, pir, shot, 9600).ok);
  const after = game.sim.pirs.find(p => p.id === mover.id);
  assert.deepEqual([3600, 7200, 9000].map(t => ({...after.aim(t)})), before, 'the exposure\'s own moment is unchanged: the fix was marked later');
  assert.equal(after.aim(9599).datum.kind, 'report');
  assert.equal(after.aim(9600).datum.kind, 'fix');
  close(km(after.aim(9600), T.truthAt(live, pir, 9600)), 0, 12, 'ten minutes on from a true fix the estimate is near the truth');
});

test('a fix is the analyst\'s own mark: it is believed wherever it is put, marked again it is replaced, and it can be withdrawn', () => {
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id);
  const still = expose(game, game.sim.pirs.find(p => p.id === fixedPir.id), 3000);
  assert.equal(game.markFix(still.id, {lat: 1, lon: 1}, 3100).ok, false, 'a fixed site has nothing to fix');
  const late = expose(game, pir, 3600, {availableAt: 3600 + 21600, commercial: true});
  assert.equal(game.markFix(late.id, {lat: 20, lon: 121}, 4000).ok, false, 'a commercial order cannot be marked before it is delivered');
  assert.equal(game.markFix('IMG-999', {lat: 20, lon: 121}, 4000).ok, false);
  assert.equal(game.markFix(late.id, {lat: NaN, lon: 121}, 30000).ok, false);
  const shot = expose(game, pir, 3600), truth = T.truthAt(live, pir, 3600);
  // a mark on empty sea sixty kilometres off is taken at its word
  const wrong = game.markFix(shot.id, {lat: truth.lat + .54, lon: truth.lon}, 3700);
  assert.ok(wrong.ok && wrong.fix.at === 3600 && wrong.fix.t === 3700);
  assert.ok(km(game.sim.pirs.find(p => p.id === pir.id).aim(3700), truth) > 55, 'and misleads the estimate');
  assert.equal(fixesOn(game, pir.id, 3700).length, 1);
  truthFix(game, pir, shot, 4000);
  assert.deepEqual(fixesOn(game, pir.id, 4000).map(f => f.id), [game.log.fixes.at(-1).id], 'one fix to an exposure');
  assert.ok(km(game.sim.pirs.find(p => p.id === pir.id).aim(4000), truth) < 6);
  assert.equal(fixesOn(game, pir.id, 3800)[0].id, wrong.fix.id, 'the record still shows what stood at the time');
  assert.ok(game.clearFix(shot.id, 4500).ok);
  assert.equal(fixesOn(game, pir.id, 4500).length, 0);
  assert.equal(game.sim.pirs.find(p => p.id === pir.id).aim(4600).datum.kind, 'report');
  assert.equal(game.clearFix(shot.id, 4600).ok, false);
  // the record survives a reload
  const storage = memoryStorage(); forgetGames();
  const a = openGame(live, storage), s = expose(a, pir, 3600); truthFix(a, pir, s, 3700);
  forgetGames();
  assert.deepEqual(openGame(live, storage).log.fixes, a.log.fixes);
});

test('two fixes give the course and speed made good, and tracking beats the report', () => {
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id);
  const a = expose(game, pir, 5400), b = expose(game, pir, 5400 + 900), c = expose(game, pir, 5400 + 3000);
  truthFix(game, pir, a, 5500); truthFix(game, pir, b, 6400);
  assert.equal(game.sim.pirs.find(p => p.id === pir.id).aim(6500).by, 'report', 'fifteen minutes apart is one fix, not a course');
  truthFix(game, pir, c, 8500);
  const e = game.sim.pirs.find(p => p.id === pir.id).aim(8500);
  const from = T.trackState(pir.track, 5400 + 900), to = T.trackState(pir.track, 8400);
  assert.equal(e.by, 'fixes');
  close(e.kn, km(from, to) / (2100 / 3600) / T.KNOT_KMH, 1e-6, 'speed made good');
  close(turn(e.course, bearing(from, to)), 0, 1e-6, 'course made good');
  // an hour and a half on, the tracked estimate is nearer the truth than the report's dead reckoning, and says so
  const later = 8400 + 5400, tracked = game.sim.pirs.find(p => p.id === pir.id).aim(later), reported = start(live).sim.pirs.find(p => p.id === pir.id).aim(later);
  const truth = T.truthAt(live, pir, later);
  assert.ok(km(tracked, truth) < km(reported, truth), `${km(tracked, truth)} km against ${km(reported, truth)} km`);
  assert.ok(tracked.radiusKm < reported.radiusKm / 2);
});

test('satellite accesses, looks, weather and counter-space are worked out for the estimate, not the site and not the truth', () => {
  const game = start(live), sim = game.sim, pir = sim.pirs.find(p => p.id === mover.id), site = {lat: pir.lat, lon: pir.lon};
  let compared = 0, moved = 0;
  for (const sat of live.satellites.filter(isSatellite)) {
    const passes = passesFor(live, sat, pir), atSite = passesFor(live, sat, site);
    assert.equal(passesFor(live, sat, pir), passes, 'kept with the estimate');
    if (JSON.stringify(passes) !== JSON.stringify(atSite)) moved++;
    for (const pass of passes) {
      const e = pir.aim(pass.tca), a = lookAngles(e, positionAt(sat.route, pass.tca)), look = satelliteLook(live, sat, pir, pass.tca);
      assert.ok(look.ok); close(look.elevation, a.elevation, 1e-9, 'elevation over the estimate'); close(pass.maxElevation, a.elevation, 1e-9, 'peak');
      // the pass opens and closes where the estimate, as it stood at that second, crosses the minimum elevation
      const min = live.meta.rules.satellite_min_elevation[sat.sensor], el = t => lookAngles(pir.aim(t), positionAt(sat.route, t)).elevation;
      if (pass.start > 0) assert.ok(el(pass.start) >= min - .3 && el(pass.start - 3) < min, 'opening edge, to the second');
      const full = lookAt(live, sim, sat, pir, pass.tca);
      if (full.ok) { close(full.cloudField, cloudFraction(live.weather, e.lat, e.lon, pass.tca / 3600), 1e-12, 'cloud at the estimate'); compared++; }
    }
  }
  assert.ok(compared > 5 && moved >= 6, `${compared} looks compared, ${moved} satellites with different passes`);
  assert.deepEqual(accessList(live, pir, 0, 86400).map(p => p.start), live.satellites.flatMap(s => passesFor(live, s, pir).map(p => p.start)).sort((a, b) => a - b));
  // the fixed requirement beside it is untouched by the switch
  const still = sim.pirs.find(p => p.id === fixedPir.id), plain = start(world).sim.pirs.find(p => p.id === fixedPir.id);
  for (const sat of live.satellites) assert.deepEqual(passesFor(live, sat, still), passesFor(world, sat, plain));
});

test('a fix moves the accesses that follow it and none that came before', () => {
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id), t = 20000;
  const before = live.satellites.map(s => passesFor(live, s, pir));
  const shot = expose(game, pir, t - 600), truth = T.truthAt(live, pir, t - 600);
  game.markFix(shot.id, {lat: truth.lat - 1.2, lon: truth.lon + 1.2}, t);          // a wrong fix, far off: the sensor will be pointed there
  const moved = game.sim.pirs.find(p => p.id === mover.id), after = live.satellites.map(s => passesFor(live, s, moved));
  assert.notEqual(moved.aim, pir.aim);
  live.satellites.forEach((s, i) => assert.deepEqual(after[i].filter(p => p.end < t), before[i].filter(p => p.end < t), s.id));
  assert.ok(live.satellites.some((s, i) => JSON.stringify(after[i].filter(p => p.start > t)) !== JSON.stringify(before[i].filter(p => p.start > t))));
});

test('an aircraft is tasked to the estimate and its orbit goes with it, through a new report and through a fix', () => {
  const game = start(live), pir0 = game.sim.pirs.find(p => p.id === mover.id);
  const option = taskingOptions(live, game.sim, reaper, pir0, 0).find(o => o.profile === 'close');
  // the orbit offered is round where the subject is expected when the aircraft arrives, and the look is the look from there
  assert.ok(km(option.station.centre, pir0.aim(option.eta, 0)) < 8 && km(option.station.centre, pir0.aim(0)) > 30, 'sent ahead of the subject, not at where it is now');
  assert.ok(option.look.ok && !option.blocked && Math.abs(option.look.slantKm - 12) < 1.5, 'from its orbit the turret has the estimate at its reference range');
  for (const a of live.assets.filter(isAircraft)) for (const o of taskingOptions(live, game.sim, a, pir0, 0)) assert.ok(o.look.ok, `${a.id} ${o.profile} has a look from its station`);
  assert.ok(option.search.reachKm === 15 && option.search.radiusKm > 15, 'a turret sent on the report alone cannot be sure of finding it');
  close(option.search.radiusKm, pir0.aim(option.eta, 0).radiusKm, 1e-9, 'the estimate\'s radius at arrival, on what is known now');
  assert.ok(taskingOptions(live, game.sim, triton, pir0, 0).find(o => o.profile === 'standoff').search.reachKm > option.search.radiusKm);
  // (sent to hold at the estimate, so that the orbit is seen to follow it; a crew left to itself searches: crew.test.js)
  assert.ok(game.order(reaper.id, mover.id, 'close', 0, {search: false}).ok);
  let sim = game.sim, pir = sim.pirs.find(p => p.id === mover.id);
  const arrived = sim.events.find(e => e.kind === 'on_station' && e.asset === reaper.id).t, radius = reaper.profiles.close.orbit_km;
  const second = pir.reports[1].received;
  assert.ok(arrived < second - 3600);
  for (let t = arrived + 600; t < second; t += 1800) close(km(aircraftAt(sim, reaper.id, t), pir.aim(t)), radius, 1.2, `on its orbit round the estimate at ${t}`);
  assert.ok(km(pir.aim(arrived), pir.aim(second - 60)) > 50, 'which has moved a long way meanwhile');
  // the next report moves the estimate at a stroke: the aircraft flies to the new orbit at its own speed and stays on station
  const jump = km(pir.aim(second - 1), pir.aim(second)), step = reaper.speed_kmh / 60;
  assert.ok(jump > 10, `the report moved the estimate ${jump} km`);
  const route = sim.aircraft.get(reaper.id).route.filter(p => p.t >= second - 600 && p.t <= second + 7200);
  for (let i = 1; i < route.length; i++) assert.ok(km(route[i - 1], route[i]) <= step * 1.05 + .7, `no leap at ${route[i].t}: ${km(route[i - 1], route[i])} km`);
  assert.equal(aircraftAt(sim, reaper.id, second + 300).phase, 'station');
  close(km(aircraftAt(sim, reaper.id, second + 5400), pir.aim(second + 5400)), radius, 1.2, 'back on its orbit');
  // a fix does the same, and never moves the aircraft earlier than it was marked
  const was = sim.aircraft.get(reaper.id).route.filter(p => p.t < 12000).map(p => [p.lat, p.lon]);
  const shot = expose(game, pir, 11400), truth = T.truthAt(live, pir, 11400);
  game.markFix(shot.id, {lat: truth.lat + .4, lon: truth.lon - .3}, 12000);
  sim = game.sim; pir = sim.pirs.find(p => p.id === mover.id);
  assert.deepEqual(sim.aircraft.get(reaper.id).route.filter(p => p.t < 12000).map(p => [p.lat, p.lon]), was);
  close(km(aircraftAt(sim, reaper.id, 12000 + 3600), pir.aim(12000 + 3600)), radius, 1.2, 'round the fix\'s dead reckoning an hour on');
  // a stand-off aircraft keeps the estimate inside its sensor's range
  const far = start(live); far.order(triton.id, mover.id, 'standoff', 0);
  const on = far.sim.events.find(e => e.kind === 'on_station' && e.asset === triton.id).t, p2 = far.sim.pirs.find(p => p.id === mover.id);
  for (let t = on + 600; t < 40000; t += 3000) assert.ok(km(aircraftAt(far.sim, triton.id, t), p2.aim(t)) <= triton.profiles.standoff.range_km, `in radar range at ${t}`);
});

test('an order still cannot change what happened before it, with subjects under way', () => {
  const a = start(live); a.order(reaper.id, mover.id, 'close', 0);
  const early = JSON.stringify([...a.sim.aircraft].map(([id, x]) => [id, x.route.filter(p => p.t < 30000)]));
  const shot = expose(a, mover, 29000); truthFix(a, mover, shot, 30000);
  a.order(triton.id, mover.id, 'standoff', 30060);
  assert.equal(JSON.stringify([...a.sim.aircraft].map(([id, x]) => [id, x.route.filter(p => p.t < 30000)])), early);
  assert.deepEqual(JSON.stringify(simulate(live, a.log).events), JSON.stringify(simulate(live, JSON.parse(JSON.stringify(a.log))).events), 'and the record replays');
});

test('the requirement comes with its last report, and J2 sends another every few hours while it is open', () => {
  const sim = start(live).sim, pir = sim.pirs.find(p => p.id === mover.id);
  const issued = sim.events.find(e => e.kind === 'pir_issued' && e.pir === pir.id);
  assert.match(issued.detail, /Last reported at 21\.\d\d°N 121\.\d\d°E at D0 \d{4}Z, course \d{3}°, \d+ kt, by a partner nation's coastal surveillance radar\. Good to about 8 km, 20° and 3 kt/);
  assert.match(issued.detail, /Not imagery\.$/);
  const later = sim.events.filter(e => e.kind === 'locating' && e.pir === pir.id);
  assert.deepEqual(later.map(e => e.t), pir.reports.slice(1).filter(r => r.received < pir.deadline).map(r => r.received));
  assert.ok(later.length >= 1 && later.every(e => /^J2: locating report/.test(e.title) && e.detail.includes('Last reported at')));
  assert.ok(!sim.events.some(e => e.kind === 'locating' && e.pir === fixedPir.id));
  assert.equal(T.dtgOf(-5520), 'D0 2228Z'); assert.equal(T.dtgOf(0), 'D1 0000Z'); assert.equal(T.dtgOf(86400 + 61), 'D2 0001Z');
  // nothing in what the analyst is told depends on the variant: the report's course and speed are the feared activity's
  for (const k of reference.cases.filter(c => c.variant !== 'true' && c.key === 'SAG')) {
    const truth = T.trackState(k.track, k.reports[0].t);
    assert.ok(truth.kn < T.STOPPED_KN, 'drifting');
  }
});

test('the worksheet for a subject under way also asks course and speed; a fixed site\'s is as it was', () => {
  assert.equal(worksheetFor(fixedPir, false), TARGETS[fixedPir.key]);
  const sheet = worksheetFor(mover, true);
  assert.deepEqual(sheet.observables.map(o => o.id), [...TARGETS.COMBATANTS.observables.map(o => o.id), 'course', 'speed']);
  assert.deepEqual(sheet.observables.at(-2).options, [...T.COMPASS, T.NO_COURSE]);
  assert.deepEqual(sheet.observables.at(-1).options, T.SPEEDS.map(s => s[0]));
  assert.ok(sheet.keys.length === TARGETS.COMBATANTS.keys.length + MOTION.keys.length && sheet.keys.some(k => /2πV²\/g/.test(k[1])));
  assert.equal(TARGETS.COMBATANTS.observables.length, 3, 'the requirement\'s own lines are untouched');
  // the note's figures are the Kelvin relation
  for (const [kn, metres] of [[8, 11], [15, 38], [25, 106]]) close(2 * Math.PI * (kn * .5144) ** 2 / 9.81, metres, .6, `${kn} kt`);
});

test('course and speed are graded against the true track: from the picture, or from two sound fixes', () => {
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id), t = 7200, now = T.trackState(pir.track, t);
  const sharp = {level: 'classify', deceived: false}, coarse = {level: 'detect', deceived: false};
  const course = T.courseAnswers(now.course, now.kn)[0], speed = T.speedAnswers(now.kn)[0];
  const eo = expose(game, pir, t), radar = expose(game, pir, t, {mode: 'SAR', gsd: .4, asset: live.satellites.find(x => x.sensor === 'SAR').id});
  const own = TARGETS.COMBATANTS.observables.map(o => ({id: o.id, answer: o.options[o.truth[pir.variant]]}));
  const sheet = (c, s) => ({answers: [...own, {id: 'course', answer: c}, {id: 'speed', answer: s}], t: t + 60});
  // an optical image that identifies shows both
  let key = T.motionKey(live, game.log.fixes, pir, eo, sharp, t + 60);
  assert.deepEqual(key.image, {course: true, speed: true}); assert.ok(key.accept.course.includes(course) && key.accept.speed.includes(speed));
  assert.equal(gradeFinding(pir, sharp, sheet(course, speed), key).rate, 1);
  assert.equal(gradeFinding(pir, sharp, sheet(UNDETERMINED, UNDETERMINED), key).rate, (3 + .5 + .5) / 5, 'holding back when it could be read earns half');
  const other = T.COMPASS.find(c => !key.accept.course.includes(c));
  assert.equal(gradeFinding(pir, sharp, sheet(other, 'Over 25 kt'), key).rate, 3 / 5, 'a wrong course and speed earn nothing');
  assert.equal(answerKey(pir, sharp, key).length, 5); assert.equal(answerKey(pir, sharp).length, 3);
  // a radar image that identifies shows the heading and the wake as an optical one does: the pictures draw both to the same rule
  key = T.motionKey(live, game.log.fixes, pir, radar, {level: 'identify', deceived: false}, t + 60);
  assert.deepEqual(key.image, {course: true, speed: true}); assert.ok(key.accept.speed.includes(speed));
  assert.equal(answerKey(pir, {level: 'identify', deceived: false}, key).at(-1).answer, speed);
  // an image that only detects shows neither: the honest answer is that it cannot be determined, and a right guess is a guess
  key = T.motionKey(live, game.log.fixes, pir, eo, coarse, t + 60);
  assert.deepEqual(key.accept, {course: [], speed: []});
  const rows = gradeFinding(pir, coarse, sheet(course, UNDETERMINED), key).rows;
  assert.equal(rows.at(-2).credit, 0); assert.equal(rows.at(-1).credit, 1);
  // two fixes on the subject, forty minutes apart: the course and speed made good, whatever the image
  const a = expose(game, pir, t - 1800), b = expose(game, pir, t + 600);
  truthFix(game, pir, a, t + 700); truthFix(game, pir, b, t + 700);
  assert.deepEqual(T.motionKey(live, game.log.fixes, pir, eo, coarse, t + 60).accept, {course: [], speed: []}, 'not before they were marked');
  key = T.motionKey(live, game.log.fixes, pir, eo, coarse, t + 800);
  const way = T.madeGood({...T.trackState(pir.track, t - 1800), at: t - 1800}, {...T.trackState(pir.track, t + 600), at: t + 600});
  assert.equal(key.made.length, 1); close(key.made[0].kn, way.kn, 1e-9, 'made good');
  assert.deepEqual(key.accept.course, T.courseAnswers(way.course, way.kn)); assert.deepEqual(key.accept.speed, T.speedAnswers(way.kn));
  assert.equal(gradeFinding(pir, coarse, {answers: [{id: 'course', answer: key.accept.course[0]}, {id: 'speed', answer: key.accept.speed[0]}]}, key).rate, 2 / 5);
  // a fix on empty sea supports nothing: the pair is not sound
  const off = start(live), x = expose(off, pir, t - 1800), y = expose(off, pir, t + 600), z = expose(off, pir, t);
  truthFix(off, pir, x, t + 700); truthFix(off, pir, y, t + 700, 20);
  assert.deepEqual(T.motionKey(live, off.log.fixes, pir, z, coarse, t + 800).accept, {course: [], speed: []});
  // and fixes far from the exposure in time say nothing about it
  const far = expose(game, pir, t + 600 + T.FIX_NEAR + 60);
  assert.deepEqual(T.motionKey(live, game.log.fixes, pir, far, coarse, 86400).accept, {course: [], speed: []});
  // a deceived image shows nothing that can be relied on
  assert.deepEqual(T.motionKey(live, [], pir, eo, {level: 'detect', deceived: true}, t).image, {course: false, speed: false});
});

test('a drifting subject has no course, and its speed band is its own', () => {
  const k = reference.cases.find(c => c.key === 'SAG' && c.variant !== 'true');
  const w = {...live, pirs: [{...live.pirs.find(p => p.key === 'SAG'), id: k.pir, variant: k.variant, track: k.track, reports: k.reports, motion: k.motion}]};
  const pir = w.pirs[0], t = k.issued + 3600, key = T.motionKey(w, [], pir, {t, mode: 'EO'}, {level: 'identify', deceived: false});
  assert.ok(key.kn < T.STOPPED_KN);
  assert.deepEqual(key.accept.course, [T.NO_COURSE]);
  assert.equal(key.accept.speed[0], 'Stopped or drifting');
});

test('the outbrief still totals one hundred, and a fixed requirement scores exactly as before', () => {
  assert.equal(FRAMEWORK.reduce((s, c) => s + c.weight, 0), 100);
  const play = w => {
    const game = start(w), pir = game.sim.pirs.find(p => p.id === fixedPir.id), sat = w.satellites.find(s => s.sensor === 'EO');
    const shot = shotFrom(game, sat, pir, {mode: 'EO', gsd: .3, elevation: 70, azimuth: 10, slantKm: 600, sun: 40, cloud: 0}, pir.issued + 600);
    game.updateShot(shot.id, {finding: {answers: answerKey(pir, supportOf(pir, shot)).map(k => ({id: k.id, answer: k.answer})), t: pir.issued + 700}});
    return {game, pir, shot};
  };
  const off = play(world), on = play(live);
  assert.deepEqual(gradeSheet(live, on.game, on.pir, on.game.log.shots[0]), gradeSheet(world, off.game, off.pir, off.game.log.shots[0]));
  assert.equal(gradeSheet(live, on.game, on.pir, on.game.log.shots[0]).rows.length, TARGETS[fixedPir.key].observables.length);
  const a = assess(world, off.game, 86400).requirements.find(r => r.pir.id === fixedPir.id), b = assess(live, on.game, 86400).requirements.find(r => r.pir.id === fixedPir.id);
  assert.deepEqual(b.review, a.review); assert.equal(b.satisfied, a.satisfied);
});

test('the outbrief sets the true track beside the reports and the fixes, and says which fixes were on the subject', () => {
  assert.equal(T.trackReview(world, [], [], world.pirs.find(p => p.key === 'COMBATANTS')), null, 'nothing with the switch off');
  assert.equal(T.trackReview(live, [], [], fixedPir), null);
  const game = start(live), pir = game.sim.pirs.find(p => p.id === mover.id);
  const a = expose(game, pir, 9000), b = expose(game, pir, 12000);
  truthFix(game, pir, a, 9100); truthFix(game, pir, b, 12100, 40); truthFix(game, pir, b, 12200, 30);
  const v = T.trackReview(live, game.log.fixes, game.log.shots, pir, 86400);
  assert.ok(v.from === pir.reports[0].t && v.to === 86400 && v.points.length > 48 && v.points.every((p, i) => !i || p.t - v.points[i - 1].t === 1800));
  assert.equal(v.reports.length, pir.reports.length);
  for (const r of v.reports) { assert.ok(r.missKm >= 1.9 && r.missKm <= 8.1); assert.ok(Math.abs(r.kn - r.trueKn) <= 3.51, `${r.kn} reported, ${r.trueKn} made good`); }
  assert.deepEqual(v.fixes.map(f => [f.shot, f.sound, Math.round(f.missKm)]), [[a.id, true, 0], [b.id, false, 30]], 'the mark that stands on each exposure');
  assert.equal(v.marks, 3);
  assert.deepEqual(v.shots.map(s => s.id), [a.id, b.id]);
  assert.ok(T.COMPASS.includes(v.shots[0].answers.course) && /kt$/.test(v.shots[0].answers.speed));
  assert.equal(T.trackReview(live, game.log.fixes, game.log.shots, pir, 10000).fixes.length, 1, 'as it stood at the time asked');
});

test('each kind of sensor has a search reach, and the wide-area radars the widest', () => {
  const sat = k => live.satellites.find(s => s.sensor === k), asset = id => live.assets.find(a => a.id === id);
  assert.equal(T.searchReachKm(sat('EO')), 40);
  assert.equal(T.searchReachKm(sat('SAR')), 75);
  assert.equal(T.searchReachKm(reaper, 'close'), 15);
  assert.equal(T.searchReachKm(asset('RQ170-1'), 'close'), 15);
  assert.equal(T.searchReachKm(triton, 'close'), 15);
  assert.equal(T.searchReachKm(triton, 'standoff'), 200);
  assert.equal(T.searchReachKm(asset('RQ4-1'), 'standoff'), 125);
  assert.equal(T.searchReachKm(asset('RQ180-1'), 'close'), 75);
  for (const a of live.assets.filter(isAircraft)) for (const name of Object.keys(a.profiles)) {
    const reach = T.searchReachKm(a, name), sensor = a.profiles[name].range_km || a.profiles[name].max_km;
    assert.ok(reach <= sensor, `${a.id} ${name}: a search of ${reach} km inside the sensor's own ${sensor} km`);
  }
});

test('the scripted analyst locates, fixes and reports the subjects under way, and plays the same watch twice', () => {
  const a = playWatch(live), b = playWatch(live);
  assert.equal(a.result.score, b.result.score);
  assert.deepEqual(a.game.log.fixes, b.game.log.fixes);
  const hunt = a.hunt.find(h => h.key === 'COMBATANTS'), row = a.result.requirements.find(r => r.pir.key === 'COMBATANTS');
  // (an aircraft's crew holds the transit and keeps the estimate on it, so the analyst needs no string of fixes to follow it)
  assert.ok(hunt.found >= 1 && a.game.log.fixes.length >= 2 && a.game.sim.holds.some(h => h.pir === hunt.pir && h.subject), 'it found the transit and fixed it, and a crew held it');
  // every fix it marked is on the subject, and it never exposed on empty sea
  // (the targets are the watch's: a requirement in two parts has a moving part that is one of them)
  const target = id => a.game.sim.pirs.find(p => p.id === id);
  for (const f of a.game.log.fixes) assert.ok(km(f, T.truthAt(live, target(f.pir), f.at)) < .01);
  for (const s of a.game.log.shots.filter(s => target(s.pir).moving)) assert.ok(a.game.log.fixes.some(f => f.shot === s.id) || supportOf(target(s.pir), s).level === 'none');
  assert.equal(row.state.state, 'STRONG'); assert.equal(row.timeliness, 1); assert.ok(row.review.accuracy > .99);
  // its worksheets answered course and speed, and were given full credit
  const cited = a.game.log.shots.filter(s => row.latest.cites.includes(s.id));
  assert.ok(cited.length && cited.every(s => s.finding.answers.length === 5 && gradeSheet(live, a.game, row.pir, s).rate === 1));
  assert.ok(cited.some(s => T.COMPASS.includes(s.finding.answers.at(-2).answer) && /kt$/.test(s.finding.answers.at(-1).answer)));
  assert.ok(a.result.score >= 70 && a.result.score <= 95, `scored ${a.result.score}`);
  // with the switch off it plays the watch it played before the tracks were added
  assert.equal(playWatch(world).result.score, 89);
  assert.deepEqual(playWatch(world).hunt, []);
  // and with only the requirements in two parts switched off, the watch it played before they were
  assert.equal(playWatch(whole).result.score, 89);
});

test('a narrow sensor sent late to a stale report finds nothing; the right sensor finds it', () => {
  // over the reference exercises: where the subject is, against where the report alone puts it, four hours after the requirement
  let turret = 0, wide = 0, n = 0;
  for (const k of reference.cases) {
    const t = k.issued + 4 * 3600;
    if (t > 86400) continue;
    const miss = km(T.estimate(k.reports, [], k.motion, t), T.trackState(k.track, t));
    n++; turret += miss <= T.searchReachKm(reaper, 'close'); wide += miss <= T.searchReachKm(triton, 'standoff');
  }
  assert.ok(n >= 4 && turret <= n / 2 && wide === n, `${turret} of ${n} within a turret's reach, ${wide} within the maritime radar's`);
});

// ---------------------------------------------------------------- what phase two added to the rules
test('a radar exposure on which the subject was truly fixed is a sensor matched to its task; a mark on empty sea is not', () => {
  const matching = game => assess(live, game, 20000).components.find(c => c.key === 'matching');
  const radar = {mode: 'ISAR', gsd: 8, elevation: 12, azimuth: 40, slantKm: 70, sun: 40}, sat = live.satellites[0];
  // a wide-area radar picture identifies nothing: half credit as a detection, as it always was
  const plain = start(live), p1 = plain.sim.pirs.find(p => p.id === mover.id), s1 = shotFrom(plain, triton, p1, radar, 9000);
  assert.equal(supportOf(p1, s1).level, 'detect');
  assert.equal(matching(plain).rate, .5);
  // marked on the subject, it is the work the radar was sent for
  truthFix(plain, p1, s1, 9100);
  assert.deepEqual([...T.locatedShots(live, plain.log.fixes, plain.sim.pirs)], [s1.id]);
  assert.equal(matching(plain).rate, 1);
  assert.match(matching(plain).detail, /1 radar exposures fixed a subject under way/);
  // marked thirty kilometres off, or withdrawn, it is a detection again
  truthFix(plain, p1, s1, 9200, 30);
  assert.equal(matching(plain).rate, .5);
  truthFix(plain, p1, s1, 9300); plain.clearFix(s1.id, 9400);
  assert.equal(matching(plain).rate, .5);
  // as it stood at the time asked, like everything else in the score
  assert.equal(assess(live, plain, 9150).components.find(c => c.key === 'matching').rate, 1);
  // an optical exposure earns what it identifies and no more for carrying a fix
  const optical = start(live), p2 = optical.sim.pirs.find(p => p.id === mover.id), s2 = expose(optical, p2, 9000, {gsd: 5});
  const before = matching(optical).rate;
  truthFix(optical, p2, s2, 9100);
  assert.equal(matching(optical).rate, before);
  // and nothing changes for a fixed requirement, or with the switch off
  assert.equal(T.locatedShots(world, plain.log.fixes, plain.sim.pirs).size, 0);
  assert.equal(FRAMEWORK.reduce((s, c) => s + c.weight, 0), 100);
});

test('the draws that belong to a satellite pass are made on its revolution, so a fix cannot change what Red did to it', () => {
  const quiet = start(live), pir = quiet.sim.pirs.find(p => p.id === mover.id);
  const fixed = quiet.sim.pirs.find(p => !p.moving);
  let moved = 0, n = 0;
  for (const sat of live.satellites) {
    for (const pass of passesFor(live, sat, fixed)) assert.equal(pass.key, undefined, 'a fixed site\'s passes are named by their start, as before');
    const before = passesFor(live, sat, pir);
    for (const pass of before) assert.match(pass.key, /^rev\d+$/);
    assert.equal(new Set(before.map(p => p.key)).size, before.length, 'one access to a revolution');
    // fix the subject early in the watch: the estimate moves, and with it the second each later access opens
    const g = start(live), p = g.sim.pirs.find(x => x.id === mover.id), shot = expose(g, p, 1800);
    truthFix(g, p, shot, 1860, 6);
    const after = passesFor(live, sat, g.sim.pirs.find(x => x.id === mover.id));
    for (const pass of after.filter(x => x.start > 1900)) {
      const same = before.find(b => b.key === pass.key);
      if (!same) continue;
      n++;
      if (same.start !== pass.start) moved++;
      const mine = g.sim.pirs.find(x => x.id === mover.id), a = passEffects(live, quiet.sim, sat, pir, same), b = passEffects(live, g.sim, sat, mine, pass);
      // the same draw decides both: where the chance itself is unchanged, so is the outcome
      if (Math.abs((a.risk?.p ?? 0) - (b.risk?.p ?? 0)) < 1e-9) assert.equal(!!(a.dazzle || a.jam), !!(b.dazzle || b.jam), `${sat.id} ${pass.key}`);
    }
  }
  assert.ok(n > 5 && moved > 0, `${moved} of ${n} accesses opened at a different second after the fix`);
});

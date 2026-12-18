// An aircraft's crew searching for a subject under way: the sensor it searches with and its sweep, the pattern,
// what a sweep shows and what an examination tells, the contact report and how it enters the estimate, what
// ends a hold, the analyst's words to the crew, and that all of it replays from the record. (The figures are
// tracks.py CREW, held by tests/test_search.py; the estimate with contact reports is held to tracks.py by the
// stored reference in tracks.test.js.)
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate, shotsAt, lookAt, openGame, forgetGames, aircraftAt, crewAt, searchAt, holdAt, taskingOptions} from '../src/game.js';
import {sweeps, searchSensor, searchPattern, patternPoint, frameAt, candidates, candidateAt, companyWords, sweepWidthKm, examineSeconds, lookSeconds} from '../src/crew.js';
import * as T from '../src/tracks.js';
import {isAircraft} from '../src/sensors.js';
import {positionAt} from '../src/timeline.js';
import {drawnRoute} from '../src/blue-flight.js';
import {sightOf} from '../src/blue-sight.js';
import {snapshot} from '../src/saves.js';
import {km, destination, bearing, dtg} from '../src/geo.js';
import {memoryStorage, shotFrom} from './helpers.js';
import {feedAccess} from '../src/feed-access.js';
import {exposureOf, sightOf as sensorSight, viewOfShot} from '../src/sensor-aim.js';
import {applicableLimits, compose, coords, fileReport, sourceLine} from '../src/reporting.js';

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const crew = world.meta.crew, asset = id => world.assets.find(a => a.id === id);
const mover = world.pirs.find(p => p.key === 'COMBATANTS'), fixed = world.pirs.find(p => !p.moving && p.issued === 0);
const start = w => { forgetGames(); return openGame(w, memoryStorage()); };
// The same exercise with the last report of the transit put `km` ahead of the subject along its course, and
// nothing else afloat unless a test puts it there: the subject is astern of where dead reckoning says.
const report0 = mover.reports[0], truth0 = T.trackState(mover.track, report0.t);
const misled = (ahead = 70, traffic = []) => ({...world, traffic, pirs: world.pirs.map(p => p.id === mover.id
  ? {...p, reports: [{...report0, ...(({lat, lon}) => ({lat, lon}))(destination(truth0, report0.course, ahead))}]} : p)});
const order = (a, profile = 'close', more = {}) => ({id: 'ORD-001', t: 600, asset: a, pir: mover.id, profile, ...more});
const kinds = (sim, id) => sim.events.filter(e => e.asset === id && /crew|contact|search/.test(e.kind)).map(e => e.kind);
// two neutral vessels on a lane, `gap` km apart, passing `off` km from where the transit is reported to be
function lane(w, gap, off, {kn = [12, 12.5], course = 40} = {}) {
  const pir = w.pirs.find(p => p.id === mover.id), est = T.estimate(pir.reports, [], pir.motion, 9000), at = destination(est, 130, off);
  const run = (id, from, speed) => ({id, kind: 'bulk', L: 200, kn: speed, route: [{t: -3600, ...destination(from, course + 180, speed * 1.852 * 3.5)}, {t: 86400, ...destination(from, course, speed * 1.852 * 21.5)}]});
  return [run('N-1', at, kn[0]), run('N-2', destination(at, course + 90, gap), kn[1])];
}

test('the crew searches with the widest sweep it has in the conditions: a radar through anything, a camera through what cloud there is', () => {
  const at = {lat: 20.5, lon: 121.0, alt: 7.6}, reaper = asset('MQ9-1'), sentinel = asset('RQ170-1');
  const all = sweeps(world, reaper, at, 'close', at, 30000), lynx = all.find(s => s.mode === 'SAR'), eo = all.find(s => s.mode === 'EO'), ir = all.find(s => s.mode === 'IR');
  // the Lynx sweeps its strip map's band on either side: from 60 degrees of depression out to 30 km of slant range
  assert.ok(Math.abs(lynx.widthKm - 2 * (Math.sqrt(30 ** 2 - 7.6 ** 2) - 7.6 / Math.tan(Math.PI / 3))) < 1e-9 && Math.round(lynx.widthKm) === 49, `the Lynx from cruise: ${lynx.widthKm}`);
  assert.ok(lynx.widthKm <= 2 * T.SEARCH.tacticalRadar.steer, 'and no more than twice what its operator could steer it from its cue');
  assert.equal(searchSensor(world, reaper, at, 'close', at, 30000).mode, 'SAR');
  for (const t of [3600, 20000, 30000, 50000, 70000]) for (const place of [{lat: 20.5, lon: 121}, {lat: 15, lon: 118.5}, {lat: 18.2, lon: 109.6}]) {
    const from = {...place, alt: 15.2}, s = sweeps(world, sentinel, from, 'close', from, t), cam = s.find(x => x.mode === 'EO'), heat = s.find(x => x.mode === 'IR'), full = 2 * T.SEARCH.turret.steer;
    assert.ok(s.every(x => !x.radar), 'the RQ-170 carries no radar');
    const want = cam.why === 'dark' || cam.cloud >= crew.camera.blind ? 0 : full * (1 - cam.cloud);
    assert.ok(Math.abs(cam.widthKm - want) < 1e-9, `camera at ${t}: ${cam.widthKm} against ${want}`);
    assert.ok(Math.abs(heat.widthKm - (heat.cloud >= crew.camera.blind ? 0 : full * (1 - heat.cloud) * crew.camera.night)) < 1e-9);
    const best = searchSensor(world, sentinel, from, 'close', from, t);
    assert.equal(best?.widthKm ?? 0, Math.max(cam.widthKm, heat.widthKm));
  }
  assert.ok(eo.widthKm < lynx.widthKm && ir.widthKm < lynx.widthKm);
  // the Triton on its stand-off orbit searches with the maritime radar, the Global Hawk with its imaging radar
  const off = {lat: 21.5, lon: 124, alt: 15.2}, point = {lat: 21, lon: 121.5};
  assert.deepEqual([searchSensor(world, asset('MQ4C-1'), off, 'standoff', point, 3600).kind, searchSensor(world, asset('RQ4-1'), off, 'standoff', point, 3600).kind], ['maritimeRadar', 'standoffRadar']);
  assert.equal(searchSensor(world, asset('MQ4C-1'), off, 'standoff', point, 3600).widthKm, 300);
  // and the tasking page says what the crew would search with
  const sim = simulate(world, {}), option = taskingOptions(world, sim, reaper, sim.pirs.find(p => p.id === mover.id), 600)[0];
  assert.deepEqual([option.search.crew.mode, Math.round(option.search.crew.sweepKm), option.search.crew.radar, option.search.crew.words], ['SAR', 49, true, 'the Lynx radar']);
});

test('a radar sweeping about the aircraft sweeps what it can see from the height the aircraft has', () => {
  const lynx = T.SEARCH.tacticalRadar, reaper = asset('MQ9-1'), at = h => ({lat: 20.5, lon: 121.0, alt: h});
  const widths = [0.3, 1, 2, 2.6, 4, 7.6].map(h => sweepWidthKm(lynx, true, h));
  // low down the 5 degree floor of its field of regard brings the far edge in; higher, the 30 km slant range and the 60 degree near edge
  assert.ok(Math.abs(widths[1] - 2 * (1 / Math.tan(5 * Math.PI / 180) - 1 / Math.tan(60 * Math.PI / 180))) < 1e-9, `from 1 km: ${widths[1]}`);
  assert.ok(widths[0] < widths[1] && widths[1] < widths[2] && widths[2] < widths[3] && widths[3] > widths[5] && widths[5] > 45, widths.join(', '));
  assert.ok(widths.every(w => w <= 2 * lynx.steer));
  // in the simulation: a Reaper a few minutes into its climb sweeps a narrower band than at cruise
  const low = sweeps(world, reaper, at(1.0), 'close', at(1.0), 30000).find(s => s.mode === 'SAR'), high = sweeps(world, reaper, at(7.6), 'close', at(7.6), 30000).find(s => s.mode === 'SAR');
  assert.ok(low.widthKm < high.widthKm / 2 && low.widthKm > 0);
  // every radar is held to its horizon: the Triton's 300 km sweep needs 1.3 km of height
  const triton = T.SEARCH.maritimeRadar;
  assert.equal(sweepWidthKm(triton, true, 15.2), 300);
  assert.ok(Math.abs(sweepWidthKm(triton, true, 0.5) - 2 * 4.12 * Math.sqrt(500)) < 1e-9);
  // a camera's sweep does not go by height
  assert.equal(sweepWidthKm(T.SEARCH.turret, false, 0.5), 2 * T.SEARCH.turret.steer);
});

test('nothing in a search waits a set time: each part takes what it takes to fly or to measure', () => {
  const reaper = asset('MQ9-1'), triton = asset('MQ4C-1'), sentinel = asset('RQ170-1');
  // the look about the datum: one orbit of the station at the aircraft's speed; a stand-off radar's first scan
  assert.ok(Math.abs(lookSeconds(world, reaper, 'close', 9) - 2 * Math.PI * 9 / reaper.speed_kmh * 3600) < 1e-9);
  assert.equal(lookSeconds(world, triton, 'standoff', 18), 0);
  // a turret's examination: a pass abeam, half an orbit round the candidate
  assert.ok(Math.abs(examineSeconds(world, reaper, 'turret', 9, 0) - Math.PI * 9 / reaper.speed_kmh * 3600) < 1e-9);
  assert.ok(examineSeconds(world, sentinel, 'turret', 15, 0) < examineSeconds(world, reaper, 'turret', 9, 0), 'a faster aircraft flies its pass sooner');
  // a radar alone: the time its track takes to give course and speed to its company rule; a maritime radar's grows with range
  const imaging = examineSeconds(world, reaper, 'tacticalRadar', 9, 20);
  assert.ok(imaging > 20 && imaging < 60, `an imaging radar: ${imaging} s`);
  const near = examineSeconds(world, triton, 'maritimeRadar', 18, 50), far = examineSeconds(world, triton, 'maritimeRadar', 18, 150);
  assert.ok(near > 120 && near < 200 && far > 280 && far < 360, `the maritime radar: ${near} s at 50 km, ${far} s at 150 km`);
  for (const k of ['settle']) assert.equal(crew[k], undefined, `no ${k} in the figures`);
  assert.equal(typeof crew.examine.camera, 'undefined');
});

test('the pattern: a track-line search astern first where a course is reported, an expanding square where none is', () => {
  const est = {kn: 16, course: 215, radiusKm: 40}, line = searchPattern(est, 60, 400);
  assert.equal(line.kind, 'track line'); assert.equal(line.axis, 215); assert.equal(line.spacingKm, 60);
  assert.deepEqual(line.points.slice(0, 6), [{x: 0, y: 30}, {x: -60, y: 30}, {x: -60, y: -30}, {x: 60, y: -30}, {x: 60, y: 30}, {x: 0, y: 30}], 'the first circuit: astern, across, ahead and back, half a spacing either side');
  assert.deepEqual(line.points.slice(6, 9), [{x: 0, y: 90}, {x: -120, y: 90}, {x: -120, y: -90}], 'the next a spacing farther out and a spacing longer');
  for (let n = 0; n * 6 < line.points.length; n++) assert.equal(Math.abs(line.points[n * 6 + 1].y), (n + .5) * 60);
  assert.ok(Math.max(...line.points.map(p => Math.abs(p.y))) - 30 < 400 && Math.max(...line.points.map(p => Math.abs(p.x))) <= 400, 'and it ends at the farthest-on circle');
  assert.ok(searchPattern(est, 24, 400).points.length > line.points.length, 'a narrower sweep needs more legs for the same sea');
  const square = searchPattern({kn: 1, course: 230, radiusKm: 10}, 24, 200);
  assert.equal(square.kind, 'expanding square');
  const legs = square.points.map((p, i) => Math.hypot(p.x - (square.points[i - 1]?.x ?? 0), p.y - (square.points[i - 1]?.y ?? 0)));
  assert.deepEqual(legs.slice(0, 6), [24, 24, 48, 48, 72, 72]);
  // the pattern goes with the datum as it moves on the reported course and speed
  const frame = {datum: {lat: 20, lon: 121, at: 0}, course: 215, kn: 16};
  assert.ok(Math.abs(km(frameAt(frame, 3600), frame.datum) - 16 * T.KNOT_KMH) < .01);
  const p0 = patternPoint(frame, 215, {x: -60, y: 30}, 0), p1 = patternPoint(frame, 215, {x: -60, y: 30}, 3600);
  assert.ok(Math.abs(km(p0, p1) - 16 * T.KNOT_KMH) < .1 && Math.abs(km(p0, frame.datum) - Math.hypot(60, 30)) < .2);
  assert.ok(Math.abs(((bearing(frame.datum, patternPoint(frame, 215, {x: -60, y: 0}, 0)) - 35 + 540) % 360) - 180) < .5, 'astern is the reciprocal of the course');
});

test('what a sweep shows and what an examination tells: an imaging radar gives places, a camera sees a formation keeping station', () => {
  const w = misled(70), pir = w.pirs.find(p => p.id === mover.id), at = T.estimate(pir.reports, [], pir.motion, 9000), near = (gap, more) => ({...w, traffic: lane(w, gap, 0, more)});
  const shown = (ww, kind) => candidates(ww, pir, at, 30, kind, 9000).filter(c => !c.subject);
  assert.equal(shown(near(8), 'tacticalRadar').length, 1, 'two returns 8 km apart are worth a look to an imaging radar');
  assert.equal(shown(near(12), 'tacticalRadar').length, 0);
  assert.equal(shown(near(8), 'turret').length, 0, 'not to a camera, which sees them apart');
  assert.equal(shown(near(3), 'turret').length, 1);
  assert.equal(shown(near(4), 'maritimeRadar').length, 1, 'the maritime radar tracks them: alike in course and speed, they are a candidate');
  assert.equal(shown(near(4, {kn: [12, 17]}), 'maritimeRadar').length, 0, 'and one drawing away from the other is not');
  assert.equal(shown(near(4, {kn: [12, 17]}), 'tacticalRadar').length, 1);
  // an examination: the same pair is, or is not, vessels in company to the sensor that examines it
  const [pair] = shown(near(5), 'tacticalRadar');
  assert.deepEqual(['turret', 'maritimeRadar', 'standoffRadar', 'tacticalRadar', 'radar'].map(k => candidateAt(near(5), pir, pair, k, 9000).together), [false, false, true, true, true]);
  assert.equal(candidateAt(near(5, {kn: [12, 16]}), pir, shown(near(5, {kn: [12, 16]}), 'tacticalRadar')[0], 'tacticalRadar', 9000).together, false);
  // the subject is always a candidate inside the sweep and always in company, to every sensor; nothing else says which it is
  const truth = T.trackState(pir.track, 9000), [subject] = candidates(w, pir, truth, 5, 'turret', 9000);
  assert.ok(subject.subject && subject.count === 2 && km(subject, truth) < .01);
  for (const k of Object.keys(crew.company)) assert.equal(candidateAt(w, pir, subject, k, 30000).together, true);
  assert.equal(companyWords(2), 'two vessels in company'); assert.equal(companyWords(4), 'four vessels in company');
  for (const p of world.pirs.filter(q => q.moving)) assert.equal(p.motion.company, {COMBATANTS: 2, SAG: 4}[p.key], 'the same in every variant');
});

test('a Reaper sent to an empty datum searches astern, finds the subject, holds it and calls the analyst', () => {
  const w = misled(70), sim = simulate(w, {orders: [order('MQ9-1')]}), pir = sim.pirs.find(p => p.id === mover.id), reaper = asset('MQ9-1');
  assert.deepEqual(kinds(sim, 'MQ9-1').slice(0, 3), ['crew_search', 'crew_examine', 'contact']);
  const on = sim.events.find(e => e.kind === 'on_station' && e.asset === 'MQ9-1'), began = sim.events.find(e => e.kind === 'crew_search'), call = sim.events.find(e => e.kind === 'contact');
  assert.match(on.detail, /Searching at datum\.$/);
  // it looks about the datum first: one orbit of its station, flown at its speed (counted by the minute)
  const orbit = lookSeconds(world, reaper, 'close', reaper.profiles.close.orbit_km);
  assert.ok(began.t - on.t >= orbit && began.t - on.t <= orbit + 120, `the pattern began ${(began.t - on.t) / 60} minutes after arriving; an orbit is ${orbit / 60}`);
  assert.match(began.title, /^MQ-9A 01 · PIR-\d · negative contact at datum$/);
  assert.match(began.detail, /^Commencing track-line search, \d{3}°\.\nTrack line on the reported course, astern of the datum first; the Lynx radar, sweep width 49 km\./);
  assert.ok(km(pir.aim(on.t, on.t), T.trackState(mover.track, on.t)) > 35, 'the subject was far from the estimate: out of the first sweep');
  // the search: one pattern, flown leg by leg, the aircraft where the pattern says
  const [search] = sim.searches;
  assert.deepEqual([search.asset, search.pir, search.kind, search.sensor, Math.round(search.spacingKm), search.end], ['MQ9-1', mover.id, 'track line', 'tacticalRadar', 49, 'contact']);
  assert.ok(searchAt(sim, 'MQ9-1', began.t + 120).active && searchAt(sim, 'MQ9-1', began.t + 120).done === 0);
  assert.match(crewAt(sim, 'MQ9-1', began.t + 120).words, /^PIR-\d · track line · Lynx radar · leg 1 · \d+ km from datum$/);
  // (half a spacing abeam of the datum first, then astern along the reported track)
  const mid = search.reached[0].t + 180, flown = searchAt(sim, 'MQ9-1', mid);
  assert.ok(flown.active && flown.done === 1 && flown.ground.length === search.points.length);
  assert.match(crewAt(sim, 'MQ9-1', mid).words, /leg 2 · \d+ km from datum$/);
  assert.equal(flown.end, null);
  assert.equal(flown.until, null);
  assert.ok(flown.reached.every(r => r.t <= mid));
  for (const internal of ['index', 'point', 'skipped', 'checked', 'told']) assert.ok(!(internal in flown));
  assert.equal(searchAt(sim, 'MQ9-1', search.until).end, search.end);
  const here = aircraftAt(sim, 'MQ9-1', mid), leg = bearing(here, flown.ground[1]);
  assert.ok(Math.abs(((leg - (pir.aim(mid).report.course + 180) + 540) % 360) - 180) < 25, `heading astern of the datum: ${leg}`);
  const straight = Math.min(240, sim.events.find(e => e.kind === 'crew_examine').t - mid - 60);
  assert.ok(straight >= 60 && km(aircraftAt(sim, 'MQ9-1', mid + straight), here) > reaper.speed_kmh * straight / 3600 * .9, 'at its own speed along the leg, not round an orbit');
  // found: the notice says which aircraft, which requirement, where, and that the sensor is the analyst's; not what it is
  assert.equal(call.severity, 'major');
  assert.match(call.title, /^MQ-9A 01 · PIR-\d · holding contact$/);
  assert.match(call.detail, /^Contact: two vessels in company, \d+\.\d\d°N \d+\.\d\d°E, \d+ km \S+ of the datum\. Matches the last report of PIR-\d; not identified\.\nDetected with the Lynx radar, examined with the turret\. Orbiting the contact; contact reports every five minutes\.$/);
  assert.doesNotMatch(call.detail + began.detail, /destroyer|warship|combatant|cable|tug|tender|submarine|merchant/i, 'nothing in the words says what the contact is');
  assert.ok(call.t - on.t < 3600, `found ${(call.t - on.t) / 60} minutes after arriving`);
  // the contact report is a datum: the estimate is on the subject from then, and stays there while the crew holds it
  const [hold] = sim.holds, first = sim.contacts[0];
  assert.deepEqual([hold.subject, hold.by, hold.foundBy, hold.until], [true, 'turret', 'tacticalRadar', sim.events.find(e => e.kind === 'fuel' && e.asset === 'MQ9-1').t]);
  assert.deepEqual([first.t, first.at, first.pir, first.asset, first.hold], [call.t, call.t, mover.id, 'MQ9-1', hold.n]);
  assert.ok(km(first, T.trackState(mover.track, call.t)) < .01);
  assert.equal(pir.aim(call.t - 60).datum.kind, 'report');
  for (const t of [call.t, call.t + 1500, call.t + 7200, mover.deadline]) {
    const e = pir.aim(t);
    assert.equal(e.datum.kind, 'contact'); assert.equal(e.datum.asset, 'MQ9-1');
    assert.ok(km(e, T.trackState(mover.track, t)) < 1 && e.radiusKm < 2.5 && e.age <= crew.contact_every, `at ${t}: ${km(e, T.trackState(mover.track, t))} km off, ${e.age} s old`);
  }
  const mine = sim.contacts.filter(c => c.hold === hold.n);
  for (let i = 1; i < mine.length; i++) assert.equal(mine[i].t - mine[i - 1].t, crew.contact_every);
  assert.equal(pir.aim(call.t + 600).by, 'report', 'course and speed are the report\'s until the crew has held it twenty minutes');
  assert.equal(pir.aim(call.t + 1800).by, 'contacts');
  const made = pir.aim(call.t + 7200), true2 = T.trackState(mover.track, call.t + 7200);
  assert.ok(Math.abs(made.kn - true2.kn) < 3, 'then the course and speed made good between its contact reports');
  // and the aircraft orbits the contact, following it
  for (const t of [call.t + 1800, call.t + 7200]) assert.ok(Math.abs(km(aircraftAt(sim, 'MQ9-1', t), T.trackState(mover.track, t)) - reaper.profiles.close.orbit_km) < 2.5);
  assert.deepEqual(holdAt(sim, 'MQ9-1', call.t + 900), {n: 1, asset: 'MQ9-1', pir: mover.id, from: call.t, by: 'turret', foundBy: 'tacticalRadar', report: mine[3]});
  assert.equal(holdAt(sim, 'MQ9-1', call.t - 60), null);
  assert.match(crewAt(sim, 'MQ9-1', call.t + 60).words, /^PIR-\d · holding contact$/);
});

test('the watch is the same watch however often it is worked out, and a save made during a search loads into the same search', () => {
  const w = misled(70), game = start(w);
  assert.ok(game.order('MQ9-1', mover.id, 'close', 600).ok);
  const sim = game.sim, began = sim.events.find(e => e.kind === 'crew_search').t, plain = s => JSON.stringify({events: s.events, contacts: s.contacts, searches: s.searches, holds: s.holds, crew: [...s.crew]});
  assert.equal(plain(simulate(w, JSON.parse(JSON.stringify(game.log)))), plain(sim));
  const save = snapshot(w, game, {t: began + 900, highWater: began + 900, rate: 100});
  const text = JSON.stringify(save);
  for (const hidden of ['"contacts"', '"holds"', '"subject"', '"searches"']) assert.ok(!text.includes(hidden), `${hidden} is worked out from the record, not kept in it`);
  forgetGames();
  const loaded = openGame(w, memoryStorage());
  loaded.log = JSON.parse(JSON.stringify(save.log)); loaded.save();
  assert.deepEqual(searchAt(loaded.sim, 'MQ9-1', began + 900), searchAt(sim, 'MQ9-1', began + 900));
  assert.deepEqual(aircraftAt(loaded.sim, 'MQ9-1', began + 900), aircraftAt(sim, 'MQ9-1', began + 900));
  assert.equal(plain(loaded.sim), plain(sim));
  // an order given later changes nothing the crew did before it
  const before = s => JSON.stringify(s.events.filter(e => e.t < began + 900));
  assert.ok(loaded.crew('MQ9-1', 'hold', began + 900).ok);
  assert.equal(before(loaded.sim), before(sim));
});

test('a radar finds what a turret must be led to: the Triton holds the same subject minutes after arriving', () => {
  const w = misled(70);
  const triton = simulate(w, {orders: [order('MQ4C-1', 'standoff')]}), on = triton.events.find(e => e.kind === 'on_station').t, call = triton.events.find(e => e.kind === 'contact');
  assert.deepEqual(kinds(triton, 'MQ4C-1'), ['crew_examine', 'contact', 'contact_lost'], 'first sweep finds the subject and fuel eventually ends the hold');
  // seen on the first scan, then tracked for as long as its range makes the track take to give course and speed
  const range = km(aircraftAt(triton, 'MQ4C-1', call.t), T.trackState(mover.track, call.t));
  assert.equal(call.t - on, 60 + 60 * Math.ceil(examineSeconds(world, asset('MQ4C-1'), 'maritimeRadar', 18, range) / 60), `held ${(call.t - on) / 60} minutes after arriving, ${Math.round(range)} km off`);
  assert.match(call.detail, /Detected with the maritime radar, examined by radar alone\./);
  assert.deepEqual([triton.holds[0].subject, triton.holds[0].by, triton.searches.length], [true, 'maritimeRadar', 0]);
  // the aircraft stays on its stand-off station: the radar does the searching
  const sector = w.sectors[mover.sector];
  assert.ok(km(aircraftAt(triton, 'MQ4C-1', call.t + 3600), T.trackState(mover.track, call.t + 3600)) > 100 && km(aircraftAt(triton, 'MQ4C-1', call.t + 3600), sector) > 30);
});

test('a camera in cloud can fail: with nothing to see through and no radar the search is suspended, and ends with the requirement', () => {
  const blind = {...misled(70), meta: {...world.meta, crew: {...crew, camera: {...crew.camera, blind: 0}}}};
  const sim = simulate(blind, {orders: [order('RQ170-1')]}), mine = kinds(sim, 'RQ170-1');
  assert.ok(sim.events.some(e => e.kind === 'on_station' && e.asset === 'RQ170-1'));
  assert.equal(mine.filter(k => k === 'search_suspended').length, 1, 'said once');
  assert.ok(!mine.includes('contact') && !sim.holds.length && !sim.contacts.length);
  const told = sim.events.find(e => e.kind === 'search_suspended');
  assert.match(told.detail, /^Holding: camera blind \(cloud or darkness\), no radar fitted\.\nThe search resumes when a sensor can see the surface\.$/);
  assert.match(crewAt(sim, 'RQ170-1', told.t + 600)?.words || '', /suspended/);
  // the same aircraft in clear air searches with the turret, on a spacing that is the turret's sweep in the cloud there is
  const clear = simulate({...misled(40), meta: {...world.meta, crew: {...crew, camera: {...crew.camera, blind: 1.01}}}}, {orders: [order('RQ170-1')]});
  const [search] = clear.searches;
  if (search) { assert.equal(search.sensor, 'turret'); assert.ok(search.spacingKm <= 2 * T.SEARCH.turret.steer && search.spacingKm > 0); }
  // a search that finds nothing ends when the requirement's latest time of value passes, and says what it covered
  const none = simulate({...misled(70), pirs: misled(70).pirs.map(p => p.id === mover.id ? {...p, track: p.track.map(q => ({...q, lat: q.lat + 4}))} : p)}, {orders: [order('RQ180-1')]});
  const ended = none.events.find(e => e.kind === 'search_exhausted');
  if (none.events.some(e => e.kind === 'crew_search' && e.asset === 'RQ180-1')) {
    assert.ok(ended && ended.t <= mover.deadline + 60);
    assert.match(ended.detail, /^.+\. Holding at datum\.\nNothing found matching the last report of PIR-\d\. \d+ legs? of track-line search flown, out to \d+ km from datum; .+ examined and rejected\. A new report or fix restarts the search\.$/);
    assert.equal(crewAt(none, 'RQ180-1', ended.t + 60).state, 'exhausted');
  }
});

test('the crew card follows gaps in cloud before a pattern begins, without repeated alerts', () => {
  const w = {...misled(70), weather: {...world.weather, noise_seed: 5}}, id = 'RQ170-1';
  const sim = simulate(w, {orders: [order(id)]});
  const resumed = sim.crew.get(id).find(row => row.words.includes('search resumed at datum'));
  assert.ok(resumed);
  const t = resumed.t, at = aircraftAt(sim, id, t - 60);
  assert.equal(crewAt(sim, id, t - 1).state, 'waiting');
  assert.ok(searchSensor(w, asset(id), at, at.profile, at, t));
  assert.equal(crewAt(sim, id, t).state, 'look');
  assert.equal(crewAt(sim, id, t + 120).state, 'waiting');
  assert.equal(kinds(sim, id).filter(k => k === 'search_suspended').length, 1);
});

test('a merchant pair is examined and rejected by a crew with a camera, and can be held by a crew with radar alone until it is found out', () => {
  const base = misled(70), w = {...base, traffic: lane(base, 5, 6)};
  // the Reaper: its radar shows two returns close together, the turret shows they are not in company, and the search goes on
  const reaper = simulate(w, {orders: [order('MQ9-1')]}), said = reaper.events.find(e => e.kind === 'crew_rejected');
  assert.ok(said, kinds(reaper, 'MQ9-1').join());
  assert.match(reaper.events.find(e => e.kind === 'crew_examine').detail, /The Lynx radar shows two returns close together, .+ of the datum\. Closing to examine with the turret\./);
  assert.match(said.detail, /Examined with the turret, .+: two vessels \d\.\d km apart, not in company\. Not the reported group; search continues\.$/);
  assert.deepEqual(reaper.rejections.map(r => [r.asset, r.key, r.by]), [['MQ9-1', 'N-1+N-2', 'turret']]);
  assert.ok(reaper.holds.every(h => h.subject), 'it is not fooled');
  assert.ok(reaper.events.some(e => e.kind === 'contact' && e.t > said.t), 'and it goes on to find the subject');
  // the Global Hawk has only its radar: the same pair is, to it, two vessels in company, and it holds them
  const hawk = simulate(w, {orders: [order('RQ4-1', 'standoff')]}), [wrong] = hawk.holds, call = hawk.events.find(e => e.kind === 'contact');
  assert.deepEqual([wrong.subject, wrong.key, wrong.by], [false, 'N-1+N-2', 'standoffRadar']);
  assert.match(call.detail, /^Contact: two vessels in company, .+ Matches the last report of PIR-\d; not identified\.\nDetected with the imaging radar, examined by radar alone\./);
  const right = simulate(misled(70), {orders: [order('RQ4-1', 'standoff')]}).events.find(e => e.kind === 'contact');
  const shape = s => s.replace(/D1 \d{4}Z|\d+\.\d\d°[NE]|\d+ km \S+ of the datum|at the datum/g, '#');
  assert.equal(shape(call.detail), shape(right.detail), 'in the same words as a true contact');
  assert.ok(!('subject' in holdAt(hawk, 'RQ4-1', call.t + 60)) && !('key' in holdAt(hawk, 'RQ4-1', call.t + 60)), 'and nothing the interface is given says which it is');
  const pir = hawk.sims?.[0] || hawk.pirs.find(p => p.id === mover.id);
  assert.ok(km(pir.aim(call.t + 600), T.trackState(mover.track, call.t + 600)) > 20, 'the estimate follows the merchants');
  // it gives them up by itself when they part company, and withdraws its reports of them
  const parting = simulate({...base, traffic: lane(base, 5, 6, {kn: [12, 14.6]})}, {orders: [order('RQ4-1', 'standoff')]}), let_go = parting.events.find(e => e.kind === 'contact_released');
  if (parting.holds[0] && !parting.holds[0].subject) {
    assert.match(let_go.detail, /Vessels parted company; not the reported group\. Contact reports withdrawn; search resumed\./);
    assert.ok(parting.contacts.filter(c => c.hold === parting.holds[0].n).every(c => c.void === let_go.t));
  }
  // or the analyst tells it so: the reports are void from that moment, the estimate falls back, and the crew searches again
  const game = start(w);
  game.order('RQ4-1', mover.id, 'standoff', 600);
  const t = game.sim.events.find(e => e.kind === 'contact').t + 900;
  assert.deepEqual(game.crew('RQ4-1', 'search', t), {ok: false, why: 'crew holding contact: reject it or retask the aircraft'});
  assert.ok(game.crew('RQ4-1', 'reject', t).ok);
  const after = game.sim, p = after.pirs.find(q => q.id === mover.id);
  assert.equal(p.aim(t - 60).datum.kind, 'contact'); assert.equal(p.aim(t + 60, t + 60).datum.kind === 'contact' && after.holds.at(-1).subject === false, false);
  assert.ok(after.contacts.filter(c => c.hold === 1).every(c => c.void === t));
  const beforeRelease = holdAt(after, 'RQ4-1', t - 1);
  assert.equal(beforeRelease.report.mode, 'SAR');
  assert.ok(!('void' in beforeRelease.report));
  assert.ok(T.contactsAt(p.contacts, t - 1).every(c => !('void' in c)));
  assert.ok(!T.contactsAt(p.contacts, t).some(c => c.hold === 1));
  assert.equal(after.holds[0].end, 'overruled');
  assert.ok(after.holds.slice(1).every(h => h.key !== 'N-1+N-2'), 'it does not take the same pair again');
  assert.match(after.events.find(e => e.kind === 'contact_released').title, /contact released by analyst/);
});

test('the analyst keeps control: a word stops the search, holds the aircraft, sends it back to the datum or starts it again; a fix overrules the crew', () => {
  const w = misled(70), game = start(w);
  assert.ok(game.order('MQ9-1', mover.id, 'close', 600).ok);
  const began = game.sim.events.find(e => e.kind === 'crew_search').t, t = began + 600, reaper = asset('MQ9-1');
  assert.deepEqual(game.crew('MQ9-1', 'reject', t), {ok: false, why: 'the crew holds no contact'});
  assert.equal(game.log.orders.length, 1, 'a word the crew cannot act on is not kept');
  assert.ok(game.crew('MQ9-1', 'hold', t).ok);
  let sim = game.sim;
  const where = aircraftAt(sim, 'MQ9-1', t);
  assert.ok(!sim.events.some(e => e.kind === 'contact') && sim.searches[0].end === 'stopped by the analyst');
  for (const later of [t + 1800, t + 7200]) assert.ok(km(aircraftAt(sim, 'MQ9-1', later), where) <= reaper.profiles.close.orbit_km * 2 + 1, 'it holds where it was');
  assert.equal(crewAt(sim, 'MQ9-1', t + 60).state, 'held');
  assert.match(sim.events.find(e => e.kind === 'search_stopped').detail, /^Holding on analyst's order, \d+ km from datum\./);
  // back to the datum: the orbit is the estimate's again, as it was before crews searched
  assert.ok(game.crew('MQ9-1', 'datum', t + 1800).ok);
  sim = game.sim;
  const pir = () => game.sim.pirs.find(p => p.id === mover.id);
  assert.ok(Math.abs(km(aircraftAt(sim, 'MQ9-1', t + 5400), pir().aim(t + 5400)) - reaper.profiles.close.orbit_km) < 1.5);
  // and searching again, from the estimate as it then stands
  assert.ok(game.crew('MQ9-1', 'search', t + 5400).ok);
  assert.ok(game.sim.events.some(e => e.kind === 'contact' && e.t > t + 5400), 'told to search again, it looks about the datum and this time finds the subject');
  assert.equal(crewAt(game.sim, 'MQ9-1', t + 5400).state, 'look');
  // sent to hold at the estimate, the crew never searches: the aircraft does what it did before
  const quiet = simulate(w, {orders: [order('MQ9-1', 'close', {search: false})]});
  assert.deepEqual(kinds(quiet, 'MQ9-1'), []);
  assert.match(quiet.events.find(e => e.kind === 'on_station').detail, /Holding at datum, no search\.$/);
  const qp = quiet.pirs.find(p => p.id === mover.id), arrived = quiet.events.find(e => e.kind === 'on_station').t;
  for (const later of [arrived + 1800, arrived + 9000]) assert.ok(Math.abs(km(aircraftAt(quiet, 'MQ9-1', later), qp.aim(later)) - reaper.profiles.close.orbit_km) < 1.5);
  // a fix of the analyst's is a new datum for a crew that is searching, and overrules a crew whose contact it disagrees with
  const found = start(w);
  found.order('MQ9-1', mover.id, 'close', 600);
  const call = found.sim.events.find(e => e.kind === 'contact').t, truth = T.trackState(mover.track, call + 600);
  found.log.shots.push({id: 'IMG-001', t: call + 600, asset: 'MQ9-1', pir: mover.id, mode: 'EO', availableAt: call + 600, bumped: false});
  assert.ok(found.markFix('IMG-001', truth, call + 660).ok);
  assert.equal(found.sim.holds[0].until, found.sim.events.find(e => e.kind === 'fuel' && e.asset === 'MQ9-1').t, 'an accurate fix preserves the hold until the fuel return');
  assert.equal(found.sim.pirs.find(p => p.id === mover.id).aim(call + 700).datum.kind, 'fix', 'and is the datum while it is the newest position held');
  assert.equal(found.sim.pirs.find(p => p.id === mover.id).aim(call + 1300).datum.kind, 'contact');
  const far = destination(truth, 90, 40);
  assert.ok(found.markFix('IMG-001', far, call + 720).ok);
  const over = found.sim, given = over.events.find(e => e.kind === 'contact_released');
  assert.equal(over.holds[0].end, 'overruled');
  assert.match(given.detail, /Analyst's fix 40 km from the held contact\. Contact reports withdrawn; searching from the fix\./);
  assert.equal(over.pirs.find(p => p.id === mover.id).aim(call + 780).datum.kind, 'fix');
});

test('only an aircraft on a moving requirement has a crew that searches; what leaves the station leaves the contact', () => {
  const still = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: fixed.id, profile: 'close'}]});
  assert.ok(still.events.some(e => e.kind === 'on_station') && !still.crew.size && !still.searches.length && !still.contacts.length);
  assert.doesNotMatch(still.events.find(e => e.kind === 'on_station').detail, /crew/);
  const quiet = simulate(world, {});
  assert.ok(!quiet.crew.size && !quiet.contacts.length && !quiet.events.some(e => /crew|contact|search/.test(e.kind)), 'satellites never search');
  const off = simulate({...world, meta: {...world.meta, moving_targets: false}}, {orders: [order('MQ9-1')]});
  assert.ok(!off.crew.size && !off.contacts.length);
  // recalled while it holds the contact: the reports stop and the estimate ages from the last of them
  const w = misled(70), game = start(w);
  game.order('MQ9-1', mover.id, 'close', 600);
  const call = game.sim.events.find(e => e.kind === 'contact').t;
  game.recall('MQ9-1', call + 1800);
  const sim = game.sim, pir = sim.pirs.find(p => p.id === mover.id), lost = sim.events.find(e => e.kind === 'contact_lost');
  assert.match(lost.detail, /^Left the contact \(recalled\)\. Last contact report D1 \d{4}Z\.\nThe estimate is dead-reckoned from that report\./);
  assert.deepEqual([sim.holds[0].until, sim.holds[0].end], [call + 1800, 'recalled']);
  const last = sim.contacts.at(-1), later = pir.aim(call + 9000);
  assert.ok(last.t <= call + 1800 && last.void == null);
  assert.equal(later.datum.id, last.id); assert.ok(later.age > 7000 && later.radiusKm > 5, 'and its radius grows again');
  assert.equal(crewAt(sim, 'MQ9-1', call + 2400), null);
});

test('an aircraft flying a pattern is drawn where the rules have it, on the map and from its own sensor', () => {
  const w = misled(70), sim = simulate(w, {orders: [order('MQ9-1')]}), reaper = w.assets.find(a => a.id === 'MQ9-1');
  const began = sim.events.find(e => e.kind === 'crew_search').t, call = sim.events.find(e => e.kind === 'contact').t, route = drawnRoute(w, sim, reaper);
  for (let t = began + 120; t < call; t += 240) {
    const rules = aircraftAt(sim, 'MQ9-1', t), drawn = positionAt(route, t);
    assert.ok(km(rules, drawn) < .05, `the map at ${dtg(t)}: ${km(rules, drawn)} km from the rules`);
    const sight = sightOf(w, sim, reaper, t, {size: {width: 1366, height: 820}});
    const from = sight.aim?.from || sight.flight || sight.view?.from;
    if (from?.lat != null) assert.ok(km(from, rules) < .05, 'and the sensor looks out from there');
  }
});

test('a held contact identifies its observing mode and keeps reporting after LTIOV with an expired status', () => {
  const w = misled(70), a = asset('MQ9-1'), orders = [order(a.id)], sim = simulate(w, {orders});
  const p = sim.pirs.find(q => q.id === mover.id), t = p.deadline;
  assert.ok(holdAt(sim, a.id, t));
  assert.doesNotMatch(crewAt(sim, a.id, t - 1).words, /LTIOV/);
  assert.match(crewAt(sim, a.id, t).words, /LTIOV passed/);
  assert.equal(feedAccess(w, sim, a, t, p.id, [p]).state, 'transit');
  assert.ok(holdAt(sim, a.id, t + 360).report.t > t);
  for (const c of sim.contacts) {
    const at = aircraftAt(sim, a.id, c.t);
    assert.ok(sweeps(w, a, at, at.profile, c, c.t).some(s => s.widthKm > 0 && s.mode === c.mode), c.t + ' ' + c.mode);
  }
  const old = simulate(w, {v: 1, redWatch: 1, orders});
  assert.ok(old.contacts.length && old.contacts.every(c => !('mode' in c)));
});

test('a non-default maritime exposure can be filed and reopened after recall takes the aircraft out of range', () => {
  const w = misled(70), a = asset('MQ9-1'), storage = memoryStorage(), size = {width: 1920, height: 1200};
  forgetGames();
  const game = openGame(w, storage);
  assert.ok(game.order(a.id, mover.id, 'close', 600).ok);
  const t = game.sim.contacts[0].t, p = game.sim.pirs.find(q => q.id === mover.id);
  assert.equal(feedAccess(w, game.sim, a, t, p.id).state, 'range');
  assert.equal(lookAt(w, game.sim, a, p, t).mode, 'EO');
  const sight = sensorSight(w, game.sim, a, t, {selected: p.id, mode: 'SAR', feed: 'range', pan: {x: 2400, z: -1200}, size});
  assert.ok(sight.ok);
  const taken = exposureOf(w, game.sim, a, t, sight, size, () => 0);
  assert.equal(taken.look.mode, 'SAR');
  // Deliberately unresolved. Metadata and the time of observation must survive without an identification.
  const shot = shotFrom(game, a, taken.pir, taken.look, t, {ref: taken.ref, aim: taken.offset,
    radarTrack: taken.view.radarTrack, visible: 0, finding: {answers: [], note: 'Unresolved return.'}});
  game.recall(a.id, t + 300);
  const later = t + 1800;
  assert.equal(feedAccess(w, game.sim, a, later, p.id).state, 'transit');
  assert.equal(holdAt(game.sim, a.id, later), null);
  assert.ok(shotsAt(game, later, p.id).some(s => s.id === shot.id));
  const draft = {pir: p.id, action: 'QUALIFY', reading: 'CONSISTENT', certainty: 'POSSIBLE', cites: [shot.id],
    comment: 'Contact unresolved. Further observation needed.', limits: [...applicableLimits(p, [shot], later)],
    limitsText: 'No positive identification.', channel: 'PRIMARY'};
  const preview = compose(w, game, draft, later);
  const estimate = game.sim.pirs.find(q => q.id === p.id).aim(later);
  const centre = coords(sight.at.lat, sight.at.lon), current = coords(estimate.lat, estimate.lon);
  assert.notEqual(centre, coords(shot.ref.lat, shot.ref.lon));
  assert.notEqual(centre, current);
  assert.notEqual(coords(p.lat, p.lon), current);
  assert.ok(preview.includes('ESTIMATED ' + current + ' AT ' + dtg(later)));
  assert.ok(preview.includes('image centre ' + centre));
  assert.ok(preview.includes('A. Unresolved return.'));
  const filed = fileReport(w, game, draft, later);
  assert.equal(filed.report.text, preview);
  assert.ok(filed.ok);
  assert.match(filed.report.text, /imaging radar/i);
  assert.ok(game.markFix(shot.id, destination(sight.at, 0, 2), later + 60).ok);
  assert.equal(compose(w, game, {...draft, version: 1}, later), preview);
  forgetGames();
  const loaded = openGame(w, storage), saved = loaded.log.shots.find(s => s.id === shot.id);
  const view = viewOfShot(w, loaded.sim, saved);
  assert.equal(view.mode, 'SAR');
  assert.equal(view.radarTrack, taken.view.radarTrack);
  assert.ok(km(view.at, sight.at) < .001);
  assert.equal(sourceLine(w, saved, later), sourceLine(w, shot, later));
  assert.deepEqual(loaded.log.reports, game.log.reports);
  assert.equal(loaded.log.reports[0].text, preview);
});

test('a first observation in the last minute of a feed gives a single report without promising a continued orbit', () => {
  const w = misled(70), id = 'MQ9-1', orders = [order(id)];
  const t = simulate(w, {orders}).contacts[0].t;
  const intercepts = [{asset: id, order: orders[0].id, pir: mover.id, t: t - 240, choice: 'proceed', responded: t - 180, lossAt: t}];
  const sim = simulate(w, {orders, intercepts});
  assert.ok(aircraftAt(sim, id, t).lost);
  assert.equal(holdAt(sim, id, t), null);
  const reports = sim.events.filter(e => e.asset === id && /^contact/.test(e.kind));
  assert.equal(reports.length, 1);
  assert.equal(reports[0].kind, 'contact_lost');
  assert.match(reports[0].detail, /Contact: two vessels/);
  assert.doesNotMatch(reports[0].detail, /Orbiting|reports every/);
  assert.equal(sim.contacts.length, 1);
  const p = sim.pirs.find(q => q.id === mover.id);
  assert.equal(p.aim(t + 600).datum.id, sim.contacts[0].id);
});

test('declined crew commands never reach storage or replace the current watch, while accepted orders persist', () => {
  const w = misled(70), storage = memoryStorage(), writes = [];
  forgetGames();
  const game = openGame(w, {...storage, setItem(key, value) { writes.push(JSON.parse(value)); storage.setItem(key, value); }});
  const empty = game.sim;
  assert.equal(game.crew('MQ9-1', 'hold', 0).ok, false);
  assert.equal(game.sim, empty);
  assert.equal(game.log.seq, 1);
  assert.equal(game.log.orders.length, 0);
  const sent = game.order('MQ9-1', mover.id, 'close', 600);
  assert.equal(sent.order.id, 'ORD-002');
  const watch = game.sim;
  assert.notEqual(watch, empty);
  const contact = watch.contacts[0];
  assert.ok(contact);
  assert.equal(game.crew('MQ9-1', 'search', contact.t + 60).ok, false);
  assert.equal(game.sim, watch);
  assert.equal(writes.length, 3);
  for (const log of writes) assert.ok(log.orders.every(o => o.id === sent.order.id));
  forgetGames();
  const restored = openGame(w, storage);
  assert.equal(restored.log.seq, 3);
  assert.deepEqual(restored.sim.events, watch.events);
  assert.deepEqual(restored.sim.contacts, watch.contacts);
});

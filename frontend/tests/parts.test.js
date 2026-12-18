// Requirements asked in two parts (watchfloor/tracks.py MIXED): a place, and what may have left it. The moving part
// is a target of its own in the watch and one requirement with its place in everything asked, answered and scored.
// The stored exercise (seed 42) asks SORTIE in two parts with the ships sailed; the other two variants are made from
// it here as tracks.py compiles them (the reckoning is the same in all three: tests/test_parts.py). `whole` is the
// same exercise with the switch off.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/tracks.js';
import {simulate, openGame, forgetGames, pirAt, pirsAt, targetsAt, targetsFor, shotsAt, requirementState, taskingOptions, aircraftAt, estimateAt} from '../src/game.js';
import {supportOf, isAircraft} from '../src/sensors.js';
import {assess, evidenceState, gradeSheet, FRAMEWORK} from '../src/scoring.js';
import {TARGETS, PARTED, MOTION, UNDETERMINED, answerKey, worksheetFor, partWords} from '../src/target-data.js';
import {fileReport, applicableLimits, sourceLine, partOfShot, compose, coords} from '../src/reporting.js';
import {workflow} from '../src/workflow.js';
import {toldBy} from '../src/crew.js';
import {km} from '../src/geo.js';
import {playWatch} from '../../scripts/autoplay.mjs';
import {world, whole, still, memoryStorage, shotFrom} from './helpers.js';

const start = w => { forgetGames(); return openGame(w, memoryStorage()); };
const req = world.pirs.find(p => p.key === 'SORTIE'), PART = req.parts.moving.target;
const SHOWS = {true: req.parts.shows, benign: {harbour: {reading: 'NEGATIVE', sure: true}}, different: {harbour: {reading: 'NEGATIVE', sure: true}, sea: {reading: 'OTHER_THREAT', sure: true}}};
const READING = {true: 'CONFIRMED', benign: 'NEGATIVE', different: 'OTHER_THREAT'};
// the same requirement in another variant, as it is compiled: the same reckoning; where nothing has left, no track
const variantOf = variant => ({...req, variant, reading: READING[variant], parts: {...req.parts, shows: SHOWS[variant],
  moving: variant === 'benign' ? {...req.parts.moving, track: null, leaves: null, axis: null} : req.parts.moving}});
const worldOf = variant => ({...world, pirs: world.pirs.map(p => p.id === req.id ? variantOf(variant) : p)});
const sat = world.satellites.find(s => s.sensor === 'EO'), radarSat = world.satellites.find(s => s.sensor === 'SAR'), triton = world.assets.find(a => a.id === 'MQ4C-1');
const EO = {mode: 'EO', gsd: .3, elevation: 62, azimuth: 10, slantKm: 640, sun: 45, cloud: 0, cflos: 1}, SAR = {mode: 'SAR', gsd: .4, elevation: 50, azimuth: 80, slantKm: 700};
// an exposure of one target of the requirement: `also` is the share of the other part the same frame shows
const expose = (game, id, look = EO, t = 3600, more = {}) => shotFrom(game, look.mode === 'EO' ? sat : radarSat, pirAt(game.sim, id, t), look, t, more);
const sheet = (game, shot, t = shot.t + 60) => { const pir = pirAt(game.sim, shot.pir, t), s = supportOf(pir, shot);
  game.updateShot(shot.id, {finding: {answers: answerKey(pir, s, T.motionOf(game.world, game.log.fixes, pir, shot, s, t)).map(k => ({id: k.id, prompt: k.prompt, answer: k.answer})), note: '', t}}); return shot; };

test('the exercise carries the two parts, and the moving part is a target of its own', () => {
  assert.equal(world.meta.moving_targets, true);
  assert.deepEqual(Object.keys(req.parts).sort(), ['fixed', 'moving', 'shows']);
  assert.ok(req.moving === false && req.track === null && req.reports.length === 0, 'the requirement itself is its fixed site');
  assert.equal(PART, req.id + 'b');
  const sim = start(world).sim, part = sim.pirs.find(p => p.id === PART), own = sim.pirs.find(p => p.id === req.id);
  assert.ok(part && part.of === req.id && part.part === 'sea' && part.moving && part.aim && !own.aim && !part.deceivable);
  assert.equal(sim.pirs.indexOf(part), sim.pirs.indexOf(own) + 1, 'it follows its requirement');
  assert.ok(T.isMoving(world, part) && !T.isMoving(world, own) && T.inParts(world, own) && T.requirementId(part) === req.id && T.requirementId(own) === req.id);
  // one requirement asked, two targets to point at
  assert.equal(pirsAt(sim, 0).length, world.pirs.filter(p => p.issued === 0).length);
  assert.equal(targetsAt(sim, 0).length, pirsAt(sim, 0).length + 1);
  assert.ok(!pirsAt(sim, 0).some(p => p.of) && targetsAt(sim, 0).some(p => p.id === PART));
  // its LTIOV is its requirement's, whatever becomes of that
  assert.equal(part.deadline, own.deadline);
  own.deadline -= 3600; own.changes.push({t: 100, deadline: own.deadline, why: 'brief'});
  assert.equal(part.deadline, own.deadline);
  assert.equal(pirAt(sim, PART, 200).deadline, own.deadline); assert.equal(pirAt(sim, PART, 50).deadline, own.baseDeadline);
  // the same view of the same requirement every time it is asked for; none with the switch off, and none of a part
  assert.equal(T.movingPart(world, req), T.movingPart(world, req));
  assert.equal(T.movingPart(whole, whole.pirs.find(p => p.id === req.id)), null);
  assert.equal(T.movingPart(world, part), null);
  assert.equal(T.movingPart(still, still.pirs.find(p => p.id === req.id)), null);
});

test('it is issued with a reckoning that is true whatever is there, and nothing of it says what is', () => {
  const texts = ['true', 'benign', 'different'].map(v => { const sim = start(worldOf(v)).sim; return sim.events.find(e => e.kind === 'pir_issued' && e.pir === req.id).detail; });
  assert.equal(texts[0], texts[1]); assert.equal(texts[0], texts[2]);
  const r = req.parts.moving.reports;
  assert.ok(r.length === 1 && r[0].kind === 'reckoned' && Math.abs(r[0].lat - req.lat) < 1e-3 && Math.abs(r[0].lon - req.lon) < 1e-3 && r[0].t < r[0].received);
  const said = T.reportText(r[0], req.parts.moving.motion);
  assert.match(said, /No contact held at sea\. If the ships sailed/); assert.match(said, /reckoned, not observed/); assert.match(said, /Not imagery\.$/);
  assert.ok(texts[0].includes(said) && texts[0].includes(PART));
  assert.doesNotMatch(texts[0].slice(texts[0].indexOf(PART)), /four|eight|fast craft|moorings|alongside/i);
  // a sighting gives a place and a time and offers no course or speed
  assert.match(T.reportText({kind: 'sighting', lat: 21.8, lon: 121.3, t: -3600, received: 0, course: 0, kn: 0, source: 'a merchant master\'s sighting'}, req.parts.moving.motion), /no course or speed given/);
  // the estimate is dead reckoning from the harbour mouth, the same in every variant, and nothing of the truth
  for (const v of ['true', 'benign', 'different']) {
    const sim = start(worldOf(v)).sim, e = estimateAt(sim, PART, 7200);
    assert.ok(e.by === 'report' && e.datum.kind === 'report' && Math.abs(km(req, e) - r[0].kn * T.KNOT_KMH * (7200 - r[0].t) / 3600) < .2, v);
    assert.equal(estimateAt(sim, req.id, 7200), null);
  }
  assert.equal(toldBy({id: PART, reports: r}), `the reckoning for ${PART}`);
});

test('where nothing has left, the moving part has an estimate and no place: nothing stands there and no look finds it', () => {
  const w = worldOf('benign'), sim = start(w).sim, part = sim.pirs.find(p => p.id === PART);
  assert.ok(part.absent && part.track === null && part.aim && T.isMoving(w, part));
  assert.equal(T.afloat(w, part, 7200), false);
  assert.equal(T.motionKey(w, [], part, {t: 7200}, {level: 'target', deceived: false}).accept.course.length, 0);
  assert.equal(T.trackReview(w, [], [], part), null);
  assert.equal(T.locatedShots(w, [{id: 'FIX-1', pir: PART, shot: 'IMG-1', t: 100, at: 90, lat: 17, lon: 109.5}], sim.pirs).size, 0);
  // and where the ships sail, they lie in harbour until they leave
  const live = start(world).sim.pirs.find(p => p.id === PART);
  assert.ok(live.leaves < 0 && T.afloat(world, live, live.leaves - 60) === false && T.afloat(world, live, live.leaves) === true);
  assert.ok(km(T.truthAt(world, live, live.leaves), req) < .01 && km(T.truthAt(world, live, 0), req) > 20, 'from the harbour mouth to sea');
});

test('an exposure is rated part by part, and each line of the worksheet is answered from its own part', () => {
  const game = start(world), place = expose(game, req.id), sea = expose(game, PART, EO, 3700), both = expose(game, req.id, EO, 3800, {also: 1});
  const pir = pirAt(game.sim, req.id, 4000), part = pirAt(game.sim, PART, 4000);
  const a = supportOf(pir, place), b = supportOf(part, sea), c = supportOf(pir, both);
  assert.deepEqual([a.parts.harbour.level, a.parts.sea.level, a.level], ['target', 'none', 'target']);
  assert.deepEqual([b.parts.harbour.level, b.parts.sea.level, b.level], ['none', 'target', 'target']);
  assert.deepEqual([c.parts.harbour.level, c.parts.sea.level], ['target', 'target']);
  // whichever target of the requirement is asked, an exposure is rated by the target it was aimed at
  assert.deepEqual(supportOf(part, place).parts, a.parts); assert.deepEqual(supportOf(pir, sea).parts, b.parts);
  // camouflage is laid over the place, never over what has left it
  const netted = supportOf(pir, {...both, fx: {ccd: true}});
  assert.ok(netted.parts.harbour.deceived && netted.parts.harbour.level === 'detect' && !netted.parts.sea.deceived && netted.parts.sea.level === 'target');
  // the worksheet: the place's lines, the moving part's line, and its course and speed
  const spec = worksheetFor(pir, false);
  assert.deepEqual(spec.observables.map(o => [o.id, o.part]), [['pier', 'harbour'], ['where', 'harbour'], ['sea', 'sea'], ['course', 'sea'], ['speed', 'sea']]);
  assert.deepEqual(partWords(pir), {harbour: 'the harbour', sea: 'to seaward'}); assert.deepEqual(spec.parts, partWords(pir));
  assert.equal(worksheetFor(part, true).observables.length, 5);
  const rows = (shot, target) => { const s = supportOf(target, shot); return Object.fromEntries(answerKey(target, s, T.motionOf(world, [], target, shot, s)).map(k => [k.id, k.answer])); };
  const fromPlace = rows(place, pir), fromSea = rows(sea, part);
  assert.equal(fromPlace.pier, 'None: the pier is empty'); assert.match(fromPlace.where, /^Not in the harbour/);
  assert.deepEqual([fromPlace.sea, fromPlace.course, fromPlace.speed], [UNDETERMINED, UNDETERMINED, UNDETERMINED]);
  assert.deepEqual([fromSea.pier, fromSea.where], [UNDETERMINED, UNDETERMINED]);
  assert.equal(fromSea.sea, 'Four large ships in column, long wakes'); assert.ok(T.COMPASS.includes(fromSea.course) && /kt$/.test(fromSea.speed));
  // every row says which part it is about
  assert.ok(answerKey(pir, a).every(k => ['harbour', 'sea'].includes(k.part)));
  // where nothing has left, the moving part's lines have one honest answer whatever the image
  const empty = variantOf('benign');
  assert.equal(answerKey(empty, {level: 'target', deceived: false}).find(k => k.id === 'sea').answer, UNDETERMINED);
  assert.match(answerKey(empty, {level: 'target', deceived: false}).find(k => k.id === 'where').answer, /storm moorings/);
  // a worksheet answered honestly from one part earns full credit, and a guess at the other part earns nothing for it
  sheet(game, place);
  assert.equal(gradeSheet(world, game, pir, game.log.shots[0]).rate, 1);
  game.updateShot(place.id, {finding: {answers: game.log.shots[0].finding.answers.map(k => k.id === 'sea' ? {...k, answer: 'Four large ships in column, long wakes'} : k), t: 3700}});
  assert.equal(gradeSheet(world, game, pir, game.log.shots[0]).rows.find(k => k.id === 'sea').credit, 0);
});

test('the parts together answer; one of two is part of the answer and half the requirement', () => {
  const state = (variant, shots) => { const game = start(worldOf(variant)); const made = shots.map(([id, look, more], i) => expose(game, id, look, 3600 + i * 60, more));
    return {ev: evidenceState(pirAt(game.sim, req.id, 5000), made), game, made}; };
  // the ships have sailed: an empty harbour says they have gone and not where; a column at sea, not whose
  let x = state('true', [[req.id, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.complete, x.satisfied, x.missing], ['MODERATE', 'CONFIRMED', 'PROBABLE', false, .5, ['sea']]);
  x = state('true', [[PART, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.complete, x.satisfied, x.missing], ['MODERATE', 'CONFIRMED', 'PROBABLE', false, .5, ['harbour']]);
  x = state('true', [[req.id, EO], [PART, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.complete, x.satisfied], ['STRONG', 'CONFIRMED', 'CONFIRMED', true, undefined]);
  // the weaker part sets the certainty; two kinds of sensor that both identify confirm, as for any requirement
  x = state('true', [[req.id, SAR], [PART, SAR]]).ev;
  assert.deepEqual([x.state, x.certainty, x.complete], ['STRONG', 'PROBABLE', true]);
  x = state('true', [[req.id, EO], [PART, SAR]]).ev;
  assert.deepEqual([x.state, x.certainty], ['STRONG', 'CONFIRMED']);
  // an image that shows the harbour too thinly to identify detects and no more
  x = state('true', [[req.id, EO, {visible: .4}], [PART, EO]]).ev;
  assert.deepEqual([x.state, x.complete, x.parts.harbour.level, x.missing], ['MODERATE', false, 'detect', ['harbour']]);
  x = state('true', [[req.id, EO, {visible: .4}]]).ev;
  assert.deepEqual([x.state, x.readings, x.certainty], ['WEAK', ['CONSISTENT'], 'POSSIBLE']);
  assert.equal(state('true', [[PART, EO, {visible: 0}]]).ev.state, 'NONE');
  // nothing has sailed: the harbour is the whole answer, and no image of the sea is wanted or possible
  x = state('benign', [[req.id, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.complete, x.satisfied], ['STRONG', 'NEGATIVE', 'CONFIRMED', true, undefined]);
  // fast craft have sailed and the ships have not: ships seen alongside settle that, and it is half of what was there
  x = state('different', [[req.id, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.complete, x.satisfied, x.missing], ['STRONG', 'NEGATIVE', 'CONFIRMED', false, .5, ['sea']]);
  x = state('different', [[PART, SAR]]).ev;
  assert.deepEqual([x.state, x.reading, x.certainty, x.satisfied], ['STRONG', 'OTHER_THREAT', 'PROBABLE', .5]);
  x = state('different', [[req.id, EO], [PART, EO]]).ev;
  assert.deepEqual([x.state, x.reading, x.complete], ['STRONG', 'OTHER_THREAT', true]);
});

test('a report cites exposures of both parts and is judged on what they support together', () => {
  assert.equal(FRAMEWORK.reduce((s, c) => s + c.weight, 0), 100);
  const file = (variant, ids, draft) => {
    const game = start(worldOf(variant)), shots = ids.map((id, i) => sheet(game, expose(game, id, EO, 3600 + i * 120)));
    const pir = pirAt(game.sim, req.id, 5000);
    const out = fileReport(game.world, game, {pir: req.id, action: 'DISSEMINATE', cites: shots.map(s => s.id), limits: [...applicableLimits(pir, shots, 5000)], comment: 'As observed.', channel: 'ALTERNATE', ...draft}, 5000);
    assert.equal(out.ok, true, JSON.stringify(out.problems));
    return {game, row: assess(game.world, game, world.duration).requirements.find(r => r.pir.id === req.id), report: out.report};
  };
  // both parts, read as they are: full marks and the requirement satisfied
  let r = file('true', [req.id, PART], {reading: 'CONFIRMED', certainty: 'CONFIRMED'});
  assert.ok(r.row.review.accuracy > .99 && r.row.review.uncertainty === 1 && r.row.review.sourcing === 1 && r.row.satisfied === 1, JSON.stringify(r.row.review));
  assert.equal(r.row.state.complete, true);
  assert.match(r.report.text, /of the harbour \/\/ /); assert.match(r.report.text, /of to seaward \/\/ /);
  assert.equal(shotsAt(r.game, 9000, req.id).length, 2); assert.equal(shotsAt(r.game, 9000, PART).length, 1);
  assert.equal(requirementState(world, r.game, req.id, 9000).held.length, 2);
  // the pier alone, reported as confirmed: the image supports probable, and the requirement is half satisfied
  r = file('true', [req.id], {reading: 'CONFIRMED', certainty: 'CONFIRMED'});
  assert.ok(r.row.review.accuracy > .99 && r.row.review.uncertainty < .3 && r.row.satisfied === .5, JSON.stringify(r.row.review));
  assert.ok(r.row.review.notes.some(n => /Overstated/.test(n)) && r.row.review.notes.some(n => /one part of what was asked: nothing cited shows to seaward/.test(n)));
  r = file('true', [req.id], {action: 'QUALIFY', reading: 'CONFIRMED', certainty: 'PROBABLE'});
  assert.ok(r.row.review.accuracy > .99 && r.row.review.uncertainty === 1 && r.row.satisfied === .5);
  // ships alongside, reported as not sailed: right as far as it goes, and half of what was there
  r = file('different', [req.id], {reading: 'NEGATIVE', certainty: 'CONFIRMED'});
  assert.ok(r.row.review.accuracy > .99 && r.row.review.uncertainty === 1 && r.row.satisfied === .5, JSON.stringify(r.row.review));
  // and a guess at the other threat from the harbour alone is a misreading of what the image shows
  r = file('different', [req.id], {reading: 'OTHER_THREAT', certainty: 'PROBABLE'});
  assert.ok(r.row.review.accuracy < .35 && r.row.review.notes.some(n => /Misread/.test(n)));
  // nothing sailed: the harbour alone is the whole of it
  r = file('benign', [req.id], {reading: 'NEGATIVE', certainty: 'CONFIRMED'});
  assert.ok(r.row.review.accuracy > .99 && r.row.review.uncertainty === 1 && r.row.satisfied === 1 && r.row.state.complete);
  // an idle watch still scores what it scored, and every requirement is one row
  const idle = assess(world, start(world), world.duration);
  assert.equal(idle.requirements.length, world.pirs.length); assert.equal(idle.score, 5);
});

test('a sensor and an aircraft are pointed at either target; a fix is the moving part\'s', () => {
  const game = start(world), sim = game.sim, part = sim.pirs.find(p => p.id === PART);
  // an aircraft is ordered to the moving part by its own name, flies to the estimate, and its crew searches
  const options = taskingOptions(world, sim, triton, pirAt(sim, PART, 600), 600), standoff = options.find(o => o.profile === 'standoff');
  assert.ok(standoff.search && standoff.search.radiusKm > 8 && standoff.search.crew, 'tasking the moving part is tasking a subject under way');
  assert.equal(taskingOptions(world, sim, triton, pirAt(sim, req.id, 600), 600).find(o => o.profile === 'standoff').search, null);
  game.nextId('ORD');                                      // (the first order of this exercise is engaged on arrival: the seed's draw)
  assert.equal(game.order('MQ4C-1', PART, 'standoff', 600).ok, true);
  const flown = game.sim, at = aircraftAt(flown, 'MQ4C-1', 6 * 3600);
  assert.equal(at.pir, PART);
  const hold = flown.holds.find(h => h.pir === PART && h.subject);
  assert.ok(hold, 'the crew found the column and holds it');
  const call = flown.events.find(e => e.kind === 'contact' && e.pir === PART);
  assert.match(call.detail, new RegExp(`^Contact: a column of vessels, .+ Matches the reckoning for ${PART}; not identified\\.`));
  assert.doesNotMatch(call.detail, /four|eight|large|fast/i);
  assert.ok(flown.pirs.find(p => p.id === PART).contacts.length && estimateAt(flown, PART, hold.from + 600).datum.kind === 'contact');
  // the console offers both targets to a collector that has them in reach
  const t = hold.from + 900, inReach = targetsFor(world, flown, triton, t).map(x => x.pir.id);
  assert.ok(inReach.includes(PART));
  // a fix is marked on an exposure of the moving part, and on no exposure of the place
  const sea = expose(game, PART, EO, t), place = expose(game, req.id, EO, t + 60), truth = T.truthAt(world, part, sea.t);
  assert.equal(game.markFix(place.id, {lat: truth.lat, lon: truth.lon}, t + 100).ok, false);
  const fix = game.markFix(sea.id, {lat: truth.lat, lon: truth.lon}, t + 100);
  assert.ok(fix.ok && fix.fix.pir === PART && T.locatedShots(world, game.log.fixes, game.sim.pirs).has(sea.id));
  // the dock's Sensors step counts a collector that has the moving part in reach
  assert.match(workflow(world, game, t + 200).find(s => /sensor/i.test(s.key || s.name || '')).detail, new RegExp(PART));
  // the record replays to the same watch
  const again = simulate(world, JSON.parse(JSON.stringify(game.log)));
  assert.deepEqual(again.holds, game.sim.holds); assert.deepEqual(again.contacts, game.sim.contacts);
  assert.equal(sourceLine(world, sea, t).includes('of to seaward'), true); assert.equal(partOfShot(world, place), 'the harbour'); assert.equal(partOfShot(whole, place), '');
});

test('where nothing has left, a crew sent to the moving part searches empty sea and says what it covered', () => {
  const w = worldOf('benign'), game = start(w);
  game.nextId('ORD');                                      // (the first order of this exercise is engaged on arrival: the seed's draw, not the search's)
  assert.equal(game.order('MQ4C-1', PART, 'standoff', 600).ok, true);
  const sim = game.sim, mine = sim.events.filter(e => e.pir === PART);
  assert.ok(mine.some(e => e.kind === 'crew_search'), 'it begins a search');
  // it says what it has covered as each circuit is flown, well before the latest time of value
  const sofar = mine.find(e => e.kind === 'search_covered');
  assert.ok(sofar && sofar.t < req.deadline - 3600, 'the first circuit is told in time to be used');
  assert.match(sofar.detail, new RegExp(`^Circuit 1 of track-line search flown, out to \\d+ km from datum; search continues\\.\\nThe maritime radar, sweep width 300 km; nothing matching the reckoning for ${PART}`));
  assert.ok(!mine.some(e => e.kind === 'contact') && !sim.holds.some(h => h.pir === PART) && !sim.pirs.find(p => p.id === PART).contacts.length, 'and holds nothing');
  const ended = mine.find(e => e.kind === 'search_exhausted');
  assert.ok(ended, 'the search ends');
  assert.match(ended.detail, new RegExp(`Nothing found matching the reckoning for ${PART}\\.`)); assert.match(ended.detail, /search flown, out to \d+ km from datum/);
  // the same order where the ships sailed: the words up to the finding are the same words
  const live = start(world); live.nextId('ORD'); live.order('MQ4C-1', PART, 'standoff', 600);
  const begun = e => e.find(x => x.kind === 'crew_search' && x.pir === PART)?.detail.replace(/^D\d \d{4}Z\. /, '');
  if (begun(live.sim.events)) assert.equal(begun(live.sim.events).split('. ')[0], begun(sim.events).split('. ')[0]);
  for (const e of [...mine, ...live.sim.events.filter(x => x.pir === PART && /crew|contact|search/.test(x.kind))]) assert.doesNotMatch(e.title + e.detail, /amphibious|assault|fast attack|fast craft|moorings|alongside|four large|eight/i);
});

test('with the switch off the requirement is one place and is played, rated and scored as it was', () => {
  const pir = whole.pirs.find(p => p.id === req.id);
  assert.equal(pir.parts, null);
  const sim = start(whole).sim;
  assert.ok(!sim.pirs.some(p => p.of) && sim.pirs.length === whole.pirs.length);
  assert.equal(worksheetFor(pir, false), TARGETS.SORTIE);
  const game = start(whole), shot = shotFrom(game, sat, pirAt(game.sim, req.id, 3600), EO, 3600), s = supportOf(pir, shot);
  assert.ok(!s.parts && s.level === 'target' && s.meets);
  assert.deepEqual(answerKey(pir, s).map(k => k.answer), TARGETS.SORTIE.observables.map(o => o.options[o.truth.true]));
  const ev = evidenceState(pir, [shot]);
  assert.deepEqual([ev.state, ev.certainty, ev.parts, ev.reading], ['STRONG', 'CONFIRMED', undefined, undefined]);
  // the lines of the whole requirement are untouched by the lines of its parts
  assert.deepEqual(TARGETS.SORTIE.observables.map(o => o.id), ['pier', 'where', 'sea']); assert.deepEqual(TARGETS.BARRIER.observables.map(o => o.id), ['line', 'what', 'across']);
  assert.deepEqual(PARTED.BARRIER.observables.map(o => [o.id, o.part]), [['across', 'entrance'], ['line', 'line'], ['what', 'line']]);
  assert.equal(MOTION.observables.length, 2);
  // and the scripted analyst plays the two states to scores within the range the watch has always had
  const on = playWatch(world).result, off = playWatch(whole).result;
  assert.equal(off.score, 89);
  assert.ok(on.score >= 78 && on.score <= 96, `scored ${on.score}`);
  const row = on.requirements.find(r => r.pir.id === req.id);
  assert.ok(row.state.complete && row.state.state === 'STRONG' && row.latest.cites.length >= 2 && row.review.accuracy > .99, 'it answered from both parts');
});

test('a two-part report keeps the site in its subject and the moving frame centre with its source', () => {
  const game = start(world), t = 3600, {lat, lon} = estimateAt(game.sim, PART, t);
  const sea = expose(game, PART, EO, t, {ref: {lat, lon}}), site = expose(game, req.id, EO, t + 60);
  const text = compose(world, game, {pir: req.id, action: 'QUALIFY', cites: [site.id, sea.id]}, t + 600);
  const subject = text.split('\n').find(s => s.startsWith('SUBJ:'));
  assert.ok(subject.endsWith(coords(req.lat, req.lon)));
  assert.ok(text.includes('image centre ' + coords(lat, lon)));
  assert.doesNotMatch(sourceLine(world, site, t + 600), /image centre/);
});

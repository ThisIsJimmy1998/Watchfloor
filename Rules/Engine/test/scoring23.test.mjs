import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {forgetGames, openGame, pirsAt} from '../src/game.js';
import {applicableLimits} from '../src/reporting.js';
import {assess, gradeSheet} from '../src/scoring.js';
import {positionAt} from '../src/timeline.js';

const root = new URL('../../../', import.meta.url);
const world = JSON.parse(execFileSync('git', ['show', '4242bba:frontend/tests/fixtures/world-42.json'], {cwd: root, maxBuffer: 8e6}));
const end = world.duration;
function watch() {
  forgetGames();
  return openGame(world, null);
}

const row = (a, id = 'PIR-3') => a.requirements.find(r => r.pir.id === id);
const component = (a, key) => a.components.find(c => c.key === key);
const score = (game, t = end) => assess(world, game, t);
function exposure(game, extra = {}) {
  const shot = game.addShot({id: game.nextId('IMG'), pir: 'PIR-3', t: 3400, availableAt: 3400,
    asset: 'LEGION-4', mode: 'EO', visible: 1, gsd: .1, elevation: 60, ...extra});
  if (shot.bumped || shot.availableAt > shot.t) return shot;
  const pir = game.sim.pirs.find(p => p.id === shot.pir);
  const answers = gradeSheet(world, game, pir, shot).rows.map(({id, answer}) => ({id, answer}));
  return game.updateShot(shot.id, {finding: {t: shot.t, answers}});
}
function report(game, shots, extra = {}) {
  const pir = extra.pir ?? 'PIR-3', t = extra.t ?? 3500;
  const target = game.sim.pirs.find(p => p.id === pir);
  return game.fileReport({id: game.nextId('RPT'), pir, t, cites: shots.map(s => s.id),
    reading: target.reading, certainty: 'CONFIRMED', action: 'QUALIFY',
    delivery: {status: 'delivered', at: t}, limits: [...applicableLimits(target, shots, t)], ...extra});
}

test('idle, empty withholding and preemptions earn zero, including strategy and preservation', () => {
  const game = watch(), idle = score(game);
  assert.equal(idle.score, 0);
  assert.equal(idle.delivery.missing, idle.requirements.length);
  for (const p of pirsAt(game.sim, end)) report(game, [], {pir: p.id, t: p.issued, action: 'WITHHOLD'});
  const withheld = score(game);
  assert.equal(withheld.delivery.withheld, idle.requirements.length);
  assert.ok(withheld.components.every(c => c.points === 0 && c.tip && c.detail));
  assert.equal(withheld.delivery.delivered, 0);
  exposure(game, {bumped: true});
  const bumped = score(game);
  assert.equal(bumped.score, 0);
  assert.equal(bumped.captures.taken, 0);
  assert.equal(bumped.captures.preempted, 1);
});

test('withhold earns credit for justified restraint and actual worksheets, never for delivery', () => {
  const game = watch();
  exposure(game, {visible: .4});
  report(game, [], {action: 'WITHHOLD'});
  const a = row(score(game));
  assert.equal(a.status, 'withheld');
  assert.equal(a.timeliness, 0);
  assert.equal(a.review.uncertainty, 1);
  assert.equal(a.review.accuracy, .3);
  assert.equal(a.review.sourcing + a.review.distinction, 0);
  assert.equal(a.corroborated, false);
  exposure(game, {t: 3500, availableAt: 3500});
  report(game, [], {action: 'WITHHOLD'});
  const b = row(score(game));
  assert.equal(b.review.uncertainty, 0);
  assert.equal(b.versions[1].uncertainty, 1);
});

test('pending limitation uses orders held at filing, excluding bumped and subsequent orders', () => {
  const game = watch(), shot = exposure(game);
  exposure(game, {bumped: true, availableAt: 5000});
  const first = report(game, [shot]);
  exposure(game, {t: 3500, availableAt: 5000});
  report(game, [shot]);
  report(game, [shot], {limits: [...first.limits, 'pending']});
  report(game, [shot], {t: 5000});
  const r = row(score(game));
  assert.deepEqual(r.versions.map(v => v.distinction), [1, 1, .5, 1]);
  assert.ok(r.versions[2].notes.some(n => n.includes('on order')));
  assert.equal(component(score(game), 'matching').rate, 1);
});

test('only independent, relevant citations available by filing and deadline corroborate a report', () => {
  const game = watch(), shot = exposure(game);
  const second = exposure(game, {asset: 'LEGION-6'});
  const repeat = exposure(game), blank = exposure(game, {asset: 'LEGION-6', visible: 0});
  const pending = exposure(game, {asset: 'LEGION-6', availableAt: 3501});
  const unrelated = exposure(game, {asset: 'LEGION-6', pir: 'PIR-1'});
  for (const other of [null, repeat, blank, pending, unrelated]) {
    report(game, other ? [shot, other] : [shot]);
    assert.equal(row(score(game)).corroborated, false);
  }
  const strategy = () => component(score(game), 'strategy').points;
  const coverageOnly = strategy(); // Only the unrelated priority-one PIR was covered.
  assert.equal(coverageOnly, 1.3);
  report(game, [shot, second]);
  assert.equal(row(score(game)).corroborated, true);
  assert.equal(strategy(), coverageOnly + 5);
  report(game, [shot, second], {t: 72001});
  assert.equal(row(score(game)).corroborated, false);
  assert.equal(strategy(), coverageOnly);
  exposure(game, {asset: 'LEGION-6', t: 77247, availableAt: 77247});
  assert.equal(strategy(), coverageOnly);
});

test('timely arrival, in transit, late and failed are distinct including at a changed deadline', () => {
  const game = watch(), shot = exposure(game);
  report(game, [shot], {delivery: {status: 'failed_channel_down', at: null}});
  assert.equal(row(score(game)).status, 'failed');
  report(game, [shot], {delivery: {status: 'delivered', at: 72000}});
  assert.equal(row(score(game, 71999)).status, 'transit');
  assert.equal(row(score(game, 71999)).timeliness, 0);
  assert.equal(row(score(game, 72000)).timeliness, 1);
  report(game, [shot], {delivery: {status: 'delivered', at: 72001, onTime: false}});
  assert.equal(row(score(game)).status, 'late');
  assert.equal(row(score(game)).timeliness, 0);
  assert.ok(game.escalate('PIR-3', 71000).ok);
  assert.equal(row(score(game)).status, 'delivered');
  assert.equal(row(score(game)).timeliness, 1);
  report(game, [shot], {t: 77700, delivery: {status: 'delivered', at: 99300}});
  const a = score(game);
  assert.equal(a.delivery.transit, 1);
  assert.equal(a.delivery.delivered, 0);
  assert.equal(component(a, 'timeliness').rate, 0);
  assert.match(row(a).delivery, /In transit.*D2 0335Z/);
});

test('a radar fix is shown even when it also identifies, and is credited only once', () => {
  const game = watch();
  for (const pir of ['PIR-5', 'PIR-1']) {
    const t = 31000;
    const shot = exposure(game, {pir, asset: 'ICEYE-X49', mode: 'SAR', gsd: .8, t, availableAt: t});
    const target = game.sim.pirs.find(p => p.id === pir);
    assert.ok(game.markFix(shot.id, positionAt(target.track, t), t + 5).ok);
  }
  exposure(game, {bumped: true});
  const a = score(game);
  assert.deepEqual(a.captures, {taken: 2, preempted: 1, identified: 1, radarFixes: 2, overlap: 1, detectedOnly: 0});
  assert.equal(component(a, 'matching').points, 10);
  assert.match(component(a, 'matching').detail, /2 radar fixes/);
});

test('late uncited imagery cannot raise priority coverage or corroboration after filing', () => {
  const game = watch(), pir = 'PIR-1', deadline = 33000;
  const weak = exposure(game, {pir, visible: .4});
  report(game, [weak], {pir, reading: 'CONSISTENT', certainty: 'POSSIBLE'});
  const before = score(game);
  assert.equal(component(before, 'strategy').points, 0);
  exposure(game, {pir, asset: 'LEGION-6', availableAt: deadline + 1});
  exposure(game, {pir, asset: 'LEGION-6', t: deadline + 2, availableAt: deadline + 2});
  const after = score(game);
  assert.equal(row(after, pir).shots.length, 3);
  assert.equal(row(after, pir).corroborated, false);
  for (const key of ['satisfaction', 'strategy']) assert.deepEqual(component(after, key), component(before, key));
});

test('a later worksheet edit cannot replace the reading used at dispatch', () => {
  const game = watch(), shot = exposure(game);
  report(game, [shot]);
  const before = row(score(game)).review;
  assert.equal(before.accuracy, 1);
  const edited = game.updateShot(shot.id, {finding: {t: 3500, answers: []}});
  assert.deepEqual(row(score(game)).review, before);
  report(game, [edited]);
  const after = row(score(game));
  assert.equal(after.review.accuracy, .7);
  assert.deepEqual(after.versions[1], before);
});

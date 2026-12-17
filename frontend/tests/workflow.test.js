// The watch in four steps: what is waiting at each, and the one that most needs the analyst.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame, shotFrom} from './helpers.js';
import {STEPS, STEPS_TEXT, workflow} from '../src/workflow.js';
import {lookAt, pirsAt, satelliteStatus, aircraftAt, requirementState} from '../src/game.js';
import {accessList, isSatellite, isAircraft} from '../src/sensors.js';
import {dtg} from '../src/geo.js';
import {playWatch} from '../../scripts/autoplay.mjs';

const by = steps => Object.fromEntries(steps.map(s => [s.id, s]));
const marked = steps => steps.filter(s => s.next).map(s => s.id);
const all = game => new Set(game.sim.pirs.map(p => p.id));

test('the four steps are the work in its order, in the words the interface uses', () => {
  assert.deepEqual(STEPS.map(s => [s.n, s.id, s.name]), [[1, 'requirements', 'Requirements'], [2, 'tasking', 'Tasking & Sensors'], [3, 'imagery', 'Imagery'], [4, 'report', 'Report']]);
  assert.equal(STEPS_TEXT, '1 Requirements, 2 Tasking & Sensors, 3 Imagery, 4 Report');
  const steps = workflow(world, newGame(), 0);
  assert.deepEqual(steps.map(s => s.id), STEPS.map(s => s.id));
  for (const s of steps) { assert.equal(typeof s.status, 'string'); assert.ok(s.status.length && s.status.length <= 22, s.status); assert.ok(s.detail.endsWith('.'), s.detail); }
});

test('at the start the requirements are to be read, then the aircraft to be tasked', () => {
  const game = newGame(), issued = pirsAt(game.sim, 0);
  let s = by(workflow(world, game, 0, {read: new Set()}));
  assert.equal(s.requirements.status, issued.length + ' open');
  assert.equal(s.tasking.waiting, 0);
  assert.deepEqual(s.tasking.inReach, []);
  assert.match(s.tasking.status, /^next \d{4}Z$/);
  assert.equal(s.imagery.status, 'none waiting');
  assert.equal(s.report.status, 'due ' + dtg(Math.min(...issued.map(p => p.deadline))).slice(3));
  assert.deepEqual(marked(Object.values(s)), ['requirements']);
  assert.match(s.requirements.detail, /3 not yet read/);
  // once they have been read, tasking; once an aircraft is on a task, nothing nags
  assert.deepEqual(marked(workflow(world, game, 0, {read: all(game)})), ['tasking']);
  const reaper = world.assets.find(a => isAircraft(a) && a.profiles.close);
  assert.ok(game.order(reaper.id, issued[0].id, 'close', 0).ok);
  s = by(workflow(world, game, 120, {read: all(game)}));
  assert.equal(s.tasking.status, '1 on task');
  assert.deepEqual(marked(Object.values(s)), []);
  // with no set of what has been read, nothing is called unread
  assert.deepEqual(marked(workflow(world, newGame(), 0)), ['tasking']);
});

test('a collector with an open requirement in reach comes before everything else', () => {
  const game = newGame();
  let found = null;
  for (const pir of pirsAt(game.sim, 0)) for (const pass of accessList(world, pir, 60, pir.deadline)) {
    const sat = world.satellites.find(x => x.id === pass.sat), look = sat && lookAt(world, game.sim, sat, pir, pass.tca);
    if (!found && sat && isSatellite(sat) && !pass.dark && look.ok && !look.dark && !satelliteStatus(world, game.sim, sat, pass.tca).down) found = {pir, pass, sat, look};
  }
  assert.ok(found, 'a usable pass');
  const before = by(workflow(world, game, found.pass.start - 400, {read: all(game)}));
  assert.match(before.tasking.status, /^next \d{4}Z$/);
  const during = by(workflow(world, game, found.pass.tca, {read: new Set()}));
  assert.match(during.tasking.status, /in reach$/);
  assert.ok(during.tasking.inReach.some(r => r.asset === found.sat.id));
  assert.ok(during.tasking.detail.includes(found.sat.name) || during.tasking.inReach.length > 1);
  assert.deepEqual(marked(Object.values(during)), ['tasking']);
  // the exposure taken, the image is to be exploited; exploited, the finding is to be reported; reported, done
  const shot = shotFrom(game, found.sat, found.pir, found.look, found.pass.tca), after = found.pass.end + 5;
  // (other collectors may be in reach at that moment: look once nothing is)
  let quiet = after;
  while (by(workflow(world, game, quiet, {read: all(game)})).tasking.inReach.length && quiet < found.pir.deadline - 60) quiet += 120;
  let s = by(workflow(world, game, quiet, {read: all(game)}));
  assert.equal(s.imagery.status, '1 to exploit');
  assert.deepEqual(marked(Object.values(s)), ['imagery']);
  game.updateShot(shot.id, {finding: {answers: [], note: '', t: quiet}});
  s = by(workflow(world, game, quiet, {read: all(game)}));
  assert.equal(s.imagery.status, 'none waiting');
  assert.equal(s.report.status, `1 to report · ${dtg(found.pir.deadline).slice(3)}`);
  assert.match(s.report.detail, new RegExp(found.pir.id + ' has findings not yet reported'));
  assert.deepEqual(marked(Object.values(s)), ['report']);
  game.fileReport({id: game.nextId('RPT'), pir: found.pir.id, t: quiet, action: 'REPORT', cited: [shot.id], delivery: {status: 'delivered', at: quiet}});
  s = by(workflow(world, game, quiet + 1, {read: all(game)}));
  assert.equal(requirementState(world, game, found.pir.id, quiet + 1).status, 'reported');
  assert.equal(s.requirements.status, (pirsAt(game.sim, quiet + 1).filter(p => quiet + 1 < p.deadline).length - 1) + ' open');
  assert.ok(!s.report.status.includes('to report'));
  assert.ok(!marked(Object.values(s)).includes('report') && !marked(Object.values(s)).includes('imagery'));
});

test('through a whole watch at most one step is marked, and at its end nothing is waiting', () => {
  const {game} = playWatch(world);
  for (let t = 0; t <= world.duration; t += 1800) {
    const steps = workflow(world, game, t, {read: all(game)});
    assert.equal(steps.length, 4);
    assert.ok(marked(steps).length <= 1, dtg(t) + ': ' + marked(steps));
    const s = by(steps), fleet = world.assets.filter(isAircraft).map(a => aircraftAt(game.sim, a.id, t));
    assert.equal(s.tasking.waiting, fleet.filter(at => at.pir && ['queued', 'transit', 'station', 'hold'].includes(at.phase)).length);
    assert.equal(s.imagery.waiting, game.log.shots.filter(x => x.t <= t && !x.bumped && x.availableAt <= t && !x.finding).length);
  }
  const end = by(workflow(world, game, world.duration, {read: all(game)}));
  assert.deepEqual([end.requirements.status, end.tasking.status, end.report.status], ['none open', 'no access', 'none due']);
  assert.deepEqual(marked(Object.values(end)), []);
});

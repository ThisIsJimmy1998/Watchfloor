// Play every given exercise to the end with a scripted analyst and check that the watch holds
// together: it runs, it can be won, and doing nothing loses. No browser is needed.
//
//   node scripts/verify-watch.mjs _site/index.html [more standalone files or world JSON files]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {playWatch} from './autoplay.mjs';
import {simulate} from '../frontend/src/game.js';
import {TARGETS} from '../frontend/src/target-data.js';
import {isAircraft} from '../frontend/src/sensors.js';

const files = process.argv.slice(2);
assert(files.length, 'Usage: node scripts/verify-watch.mjs <standalone.html | world.json>...');

// Which orders the scripted analyst gave the two low-observable aircraft, so a change in its play is visible.
function sorties(world, game) {
  return world.assets.filter(a => a.susceptibility < .5).map(a => [a.name, game.log.orders.filter(o => o.asset === a.id && !o.rtb).length])
    .filter(([, n]) => n).map(([name, n]) => `${name} × ${n}`).join(', ');
}

function load(file) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('.json')) return JSON.parse(text);
  const start = text.indexOf('<script>const exercise=');
  assert(start >= 0, `${file}: no embedded exercise`);
  const from = start + '<script>const exercise='.length, end = text.indexOf(';\n', from);
  return JSON.parse(text.slice(from, end));
}

for (const file of files) {
  const world = load(file);
  assert.equal(world.view, 'continuous');
  assert.equal(world.meta.fictional, true);
  assert.equal(world.duration, 86400);
  assert.equal(world.assets.filter(isAircraft).length, 7, 'seven aircraft to task');
  assert.deepEqual(world.assets.filter(a => a.susceptibility < .5).map(a => a.roster.type), ['RQ-170 Sentinel', 'RQ-180'], 'one of each low-observable aircraft');
  assert.equal(world.satellites.length, 8, 'eight satellites on automatic orbits');
  for (const pir of world.pirs) assert(TARGETS[pir.key], `no target scene for ${pir.key}`);

  const quiet = simulate(world, {});
  assert.equal(quiet.red.length, world.meta.periods, 'Red decides every period');
  assert(quiet.events.some(e => e.kind === 'white_event'), 'the White Cell acts');

  const idle = playWatch(world, {idle: true}).result;
  assert(idle.score <= 10, `an idle watch scored ${idle.score}`);

  const {game, result, notes} = playWatch(world);
  const again = playWatch(world).result;
  assert.equal(again.score, result.score, 'the same play must give the same score');
  const reports = game.log.reports.filter(r => r.action !== 'ESCALATE');
  assert(game.log.shots.length >= world.pirs.length, `only ${game.log.shots.length} exposures`);
  assert(reports.length >= world.pirs.length - 1, `only ${reports.length} reports for ${world.pirs.length} requirements`);
  assert(reports.every(r => r.text.includes(r.pir)), 'every report names its requirement');
  assert(result.score >= 55, `the scripted analyst scored only ${result.score}: ${JSON.stringify(result.components.map(c => [c.key, c.points]))}`);
  assert(result.score > idle.score + 40);
  const answered = result.requirements.filter(r => r.timeliness === 1).length;
  console.log(`${file}: seed ${world.seed}, ${world.meta.load} load, ${world.meta.weather_pattern}. ` +
    `Scripted analyst ${result.score}/100 (${result.band}); ${answered} of ${world.pirs.length} answered in time, ` +
    `${game.log.shots.length} exposures, ${game.log.orders.length} orders (low-observable sorties: ${sorties(world, game) || 'none'}), ${result.aircraft.lost} aircraft lost; idle watch ${idle.score}/100.` +
    (notes.length ? ` Notes: ${notes.join('; ')}` : ''));
}

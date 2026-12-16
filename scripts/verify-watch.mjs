// Play every given exercise to the end with a scripted analyst and check that the watch holds
// together: it runs, it can be won, and doing nothing loses. No browser is needed.
//
//   node scripts/verify-watch.mjs _site/index.html [more standalone files or world JSON files]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {playWatch} from './autoplay.mjs';
import {simulate, effectsAt} from '../frontend/src/game.js';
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
  assert(quiet.reviews >= 30 && quiet.red.length >= 6 && quiet.red.length <= quiet.reviews, `Red looked ${quiet.reviews} times and gave ${quiet.red.length} orders`);
  assert(quiet.events.some(e => e.kind === 'white_event'), 'the White Cell acts');

  const idle = playWatch(world, {idle: true}).result;
  assert(idle.score <= 10, `an idle watch scored ${idle.score}`);

  const {game, result, notes, hunt} = playWatch(world);
  // One continuous clock, with the analyst playing and with nobody playing: nothing is kept or said by the period,
  // Red never has more running than his forces can sustain, a reporting link is always up, and no requirement is
  // left without hours to answer it in.
  for (const sim of [quiet, game.sim]) {
    assert(!('periods' in sim) && !('periods' in world.meta), 'the day is not divided');
    for (const e of sim.events) assert(!/\b(reporting|this|next|last|each|one|a|the) period\b|\bperiod \d|\{\w+\}/i.test(e.title + ' ' + e.detail), `"${e.title}" names a period or has a blank left in it`);   // (METOC may speak of cloud-free periods)
    const orders = sim.red.flatMap(r => r.moves);
    for (const m of orders) assert(orders.filter(x => x.ordered <= m.ordered && m.ordered < x.until).length <= world.meta.red_capacity, `Red had more than ${world.meta.red_capacity} measures running at ${m.ordered}`);
    const silent = sim.effects.filter(e => e.kind === 'comms' && e.target !== 'COURIER');
    for (const a of silent) for (const b of silent) assert(a === b || a.target === b.target || a.until <= b.from || b.until <= a.from, `both electronic reporting links were down from ${Math.max(a.from, b.from)}`);
    for (const e of silent) assert(effectsAt(sim, e.from).comms.has(e.target), 'an outage is in force from its own time');
  }
  for (const p of world.pirs) assert(p.deadline - p.issued >= 5 * 3600 && p.deadline <= world.duration, `${p.id} has ${(p.deadline - p.issued) / 3600} h to run`);
  // The crews: nothing a crew says of a contact says what it is; a hold's contact reports come at their interval
  // and stop when the hold does; and a contact report is a position on the sea, not the subject's truth by another name.
  const crewSim = game.sim, every = world.meta.crew?.contact_every;
  for (const e of crewSim.events.filter(e => /^(crew_|contact|search_)/.test(e.kind)))
    assert(!/destroyer|warship|combatant|frigate|cable ship|tug\b|tender|submarine|merchant|tanker|bulk|replenishment|amphibious|assault ship|fast attack|fast craft|pontoon|barrier|\bpens?\b|minelay|\bmines?\b/i.test(e.title + ' ' + e.detail), `"${e.title}" says what the contact is`);
  for (const h of crewSim.holds) {
    const mine = crewSim.contacts.filter(c => c.hold === h.n);
    assert(mine.length === h.reports && mine[0].t === h.from, `hold ${h.n} begins with its first contact report`);
    for (let i = 1; i < mine.length; i++) assert(mine[i].t - mine[i - 1].t >= every, `hold ${h.n}: contact reports closer than ${every} s`);
    assert(h.until == null || mine.at(-1).t <= h.until, `hold ${h.n}: a contact report after the hold ended`);
    if (!h.subject && h.until != null && ['overruled', 'parted', 'report'].includes(h.end)) assert(mine.every(c => c.void === h.until), `hold ${h.n}: a wrong contact's reports are withdrawn when it is given up`);
  }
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
  if (crewSim.holds.length || crewSim.searches.length) console.log(`  Aircraft crews: ${crewSim.searches.length} search pattern${crewSim.searches.length === 1 ? '' : 's'} flown, ${crewSim.holds.length} contact${crewSim.holds.length === 1 ? '' : 's'} held` +
    ` (${crewSim.holds.filter(h => !h.subject).length} not the subject), ${crewSim.rejections.length} examined and rejected.`);
  // The subjects under way: the watch above was played against them, from the last report, by search. Every fix
  // the scripted analyst marks is a position, the shipping it searched among is in the exercise, and an exercise
  // compiled without tracks (a stored one from before) has neither and is played at its named sites.
  // A requirement asked in two parts: it is issued with the same kind of words whatever is there; where nothing
  // has left, nothing is ever exposed or held as its moving part; and its report rests on the parts it cites.
  for (const p of world.pirs.filter(q => q.parts && world.meta.moving_targets)) {
    const part = crewSim.pirs.find(q => q.of === p.id), issue = crewSim.events.find(e => e.kind === 'pir_issued' && e.pir === p.id);
    assert(part && part.aim && part.reports.length >= 1 && issue.detail.includes(part.id), `${p.id}: its moving part is a target with an estimate, named when the requirement is issued`);
    assert(!/four large|eight|fast craft|moorings|alongside|pens|pontoon|mines?\b/i.test(issue.detail.slice((p.inject_text || '').length)), `${p.id}: what is said of the moving part says what is there`);
    if (part.reports[0].kind === 'reckoned') assert(part.reports.length === 1 && Math.abs(part.reports[0].lat - p.lat) < 1e-3 && Math.abs(part.reports[0].lon - p.lon) < 1e-3, `${p.id}: a reckoning is one, from the site`);
    if (part.absent) {
      assert(!game.log.shots.some(s => s.pir === part.id) && !game.log.fixes.some(f => f.pir === part.id), `${p.id}: an exposure or a fix on a moving part that is not there`);
      assert(!crewSim.holds.some(h => h.pir === part.id && h.subject), `${p.id}: a crew holds what is not there`);
    }
    const row = result.requirements.find(r => r.pir.id === p.id);
    assert(row && row.state.parts && (row.state.state === 'NONE' || Object.keys(row.state.parts).length === 2), `${p.id} is scored as one requirement in two parts`);
  }
  if (world.meta.moving_targets && world.pirs.some(p => p.moving || p.parts)) {
    assert(Array.isArray(world.traffic) && world.traffic.length > 50, 'neutral shipping is compiled with the exercise');
    for (const f of game.log.fixes) assert(f.clear || Number.isFinite(f.lat) && Number.isFinite(f.lon), 'every fix has a position');
    console.log(`  Subjects under way, among ${world.traffic.length} neutral vessels: ` +
      hunt.map(h => `${h.pir} ${h.key}: ${h.found ? `found on ${h.found} look${h.found === 1 ? '' : 's'}, first ${((h.firstFound - crewSim.pirs.find(p => p.id === h.pir).issued) / 3600).toFixed(1)} h after issue` : crewSim.pirs.find(p => p.id === h.pir).absent ? 'nothing was there' : h.missed ? 'never found' : 'no sensor had a look'}` +
        `${h.missed ? `, ${h.missed} look${h.missed === 1 ? '' : 's'} found nothing` : ''}`).join('; ') + `; ${game.log.fixes.filter(f => !f.clear).length} fixes marked.`);
  }
}

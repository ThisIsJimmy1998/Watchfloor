// The watch in four steps, in the order the work is done: read the requirements, task the aircraft, operate the
// sensors, exploit the imagery, report. Each step is a page the game already has. This module only says, for a
// moment of the watch, what is waiting at each step in a word, and which one step most needs the analyst now.
// It decides nothing and blocks nothing: every page stays open to the analyst at any time, in any order.
import {pirsAt, targetsAt, requirementState, aircraftAt, satelliteStatus, lookAt, delivered, holdAt} from './game.js';
import {isAircraft, isSatellite, accessList} from './sensors.js';
import {dtg} from './geo.js';
import {collectorTask} from './tasking-ui.js';

// The names are the interface's own: the first-run prompt, the mission brief and the README use the same words.
export const STEPS = [
  {id: 'requirements', n: 1, name: 'Requirements', short: 'PIRs', does: 'Read the requirements'},
  {id: 'tasking', n: 2, name: 'Tasking & Sensors', short: 'Collect', does: 'Task aircraft and operate sensors'},
  {id: 'imagery', n: 3, name: 'Imagery', short: 'Imagery', does: 'Exploit the imagery'},
  {id: 'report', n: 4, name: 'Report', short: 'Report', does: 'Report before the LTIOV'},
];
export const STEPS_TEXT = STEPS.map(s => `${s.n} ${s.name}`).join(', ');
const hhmm = t => dtg(t).slice(3);
const count = (n, word) => n ? `${n} ${word}` : `none ${word}`;

// `read` is the set of requirement ids the analyst has had open (a new requirement is unread until then).
// Returns the four steps with `status` (what is waiting, short), `detail` (the same in a sentence, for a tooltip
// and a screen reader), `waiting` (a number where there is one) and `next: true` on at most one.
export function workflow(world, game, t, {read = null} = {}) {
  const sim = game.sim, states = pirsAt(sim, t).map(p => requirementState(world, game, p.id, t));
  const live = states.filter(s => t < s.pir.deadline), open = live.filter(s => s.status === 'open' || s.status === 'not delivered');
  const soonest = list => list.reduce((best, s) => !best || s.pir.deadline < best.pir.deadline ? s : best, null);

  // 1. the requirements still to be answered
  const unread = read ? live.filter(s => !read.has(s.pir.id)) : [];
  const requirements = {status: open.length ? `${open.length} open` : live.length ? 'all answered' : 'none open',
    detail: `${open.length} of ${states.length} requirements issued ${open.length === 1 ? 'is' : 'are'} open${unread.length ? `; ${unread.length} not yet read` : ''}.`, waiting: open.length};

  // 2. the aircraft: on a task, or free to take one
  const fleet = world.assets.filter(isAircraft).map(a => [a, aircraftAt(sim, a.id, t)]);
  const onTask = fleet.filter(([a, at]) => collectorTask(world, game, a, t, at)?.pir).length;
  const ready = fleet.filter(([, at]) => !at.lost && !at.damaged && ((at.phase === 'parked' && at.readyAt <= t) || at.phase === 'holding')).length;
  const fleetDetail = `${onTask} of ${fleet.length} aircraft on task. ${ready} ready for assignment.`;

  // A collector with an open requirement in reach now, or the next time one will have
  // (what a sensor is pointed at is a target: an open requirement, or the moving part of one asked in two parts)
  const targets = targetsAt(sim, t).filter(p => open.some(s => s.pir.id === (p.of || p.id)));
  const inReach = [];
  for (const a of [...world.assets.filter(isAircraft), ...world.satellites.filter(isSatellite)]) {
    if (isAircraft(a)) { const at = fleet.find(([x]) => x.id === a.id)[1]; if (at.phase !== 'station' || at.damaged || !targets.some(p => p.id === at.pir)) continue; }
    else if (satelliteStatus(world, sim, a, t).down) continue;
    // (an optical satellite over a target in darkness has it in access and nothing to image)
    const hit = targets.find(p => { const look = lookAt(world, sim, a, p, t); return look.ok && !(isSatellite(a) && look.dark); });
    if (hit) inReach.push({asset: a, pir: hit});
  }
  let upcoming = null;
  if (!inReach.length) {
    for (const p of targets) for (const pass of accessList(world, p, t, p.deadline)) {
      if (pass.start <= t || pass.dark) continue;
      const sat = world.satellites.find(x => x.id === pass.sat);
      if (!sat || !isSatellite(sat) || satelliteStatus(world, sim, sat, pass.start + 1).down) continue;
      if (!upcoming || pass.start < upcoming.t) upcoming = {t: pass.start, name: sat.name, pir: p.id};
      break;
    }
    for (const [a, at] of fleet) if (['queued', 'transit'].includes(at.phase) && at.eta > t && targets.some(p => p.id === at.pir) && (!upcoming || at.eta < upcoming.t)) upcoming = {t: at.eta, name: a.name, pir: at.pir};
  }
  // (an aircraft whose crew holds a contact matching the report of a subject under way is named first: it is waiting for the analyst)
  const holding = inReach.filter(x => isAircraft(x.asset) && holdAt(sim, x.asset.id, t)?.pir === x.pir.id);
  const sensors = holding.length ? {status: holding.length === 1 ? `${holding[0].asset.name} holding contact` : `${holding.length} holding contacts`,
      detail: holding.map(x => `${x.asset.name} holding contact, ${x.pir.id}`).join('; ') + '.' +
        (inReach.length > holding.length ? ' ' + inReach.filter(x => !holding.includes(x)).map(x => `${x.asset.name} has ${x.pir.id} in reach now`).join('; ') + '.' : '')}
    : inReach.length ? {status: inReach.length === 1 ? `${inReach[0].asset.name} in reach` : `${inReach.length} in reach`,
      detail: inReach.map(x => `${x.asset.name} has ${x.pir.id} in reach now`).join('; ') + '.'}
    : upcoming ? {status: `next ${hhmm(upcoming.t)}`, detail: `Nothing is in reach now. Next: ${upcoming.name} on ${upcoming.pir} at ${dtg(upcoming.t)}.`}
      : {status: 'no access', detail: 'No collector has an open requirement in reach or is en route to one.'};

  // 3. exposures delivered and not yet exploited
  const shots = game.log.shots.filter(s => s.t <= t && !s.bumped), fresh = shots.filter(s => delivered(s, t) && !s.finding), onOrder = shots.filter(s => !delivered(s, t)).length;
  const freshLive = live.filter(s => fresh.some(x => s.shots.some(y => y.id === x.id)));
  const imagery = {status: fresh.length ? `${fresh.length} to exploit` : onOrder ? `${onOrder} on order` : 'none waiting', waiting: fresh.length,
    detail: `${fresh.length} ${fresh.length === 1 ? 'exposure is' : 'exposures are'} delivered and not yet exploited${onOrder ? `; ${onOrder} on order` : ''}.`};

  // 4. findings not yet reported, and the nearest LTIOV
  const toReport = open.filter(s => s.held.some(x => x.finding)), due = soonest(open);
  const report = {status: toReport.length ? `${toReport.length} to report · ${hhmm(soonest(toReport).pir.deadline)}` : due ? `due ${hhmm(due.pir.deadline)}` : live.length ? 'all answered' : 'none due',
    detail: (toReport.length ? `${toReport.map(s => s.pir.id).join(', ')} ${toReport.length === 1 ? 'has' : 'have'} findings not yet reported. ` : 'No finding is waiting to be reported. ')
      + (due ? `The nearest LTIOV is ${due.pir.id} at ${dtg(due.pir.deadline)}.` : 'No requirement is open.'), waiting: toReport.length};

  // The one step that most needs the analyst. A collector with a target in reach will not wait, so it comes
  // first. Then whichever of an image to exploit and a finding to report is nearer its LTIOV (the report, when
  // they are level). Then a requirement not yet read; then, with requirements open and no aircraft on a task,
  // tasking. When nothing needs doing nothing is marked.
  let next = null;
  if (inReach.length) next = 'tasking';
  else {
    const a = soonest(freshLive), b = soonest(toReport);
    if (a || b) next = b && (!a || b.pir.deadline <= a.pir.deadline) ? 'report' : 'imagery';
    else if (unread.length) next = 'requirements';
    else if (open.length && !onTask && ready) next = 'tasking';
  }
  // A live access or crew call is time-critical. Otherwise show the
  // active assignments, falling back to the next pass for an idle fleet.
  const collection = {
    status: inReach.length || !onTask ? sensors.status : `${onTask} on task`,
    detail: fleetDetail + ' ' + sensors.detail, waiting: onTask,
    inReach: inReach.map(({asset, pir}) => ({asset: asset.id, pir: pir.id})),
  };
  const found = {requirements, tasking: collection, imagery, report};
  return STEPS.map(s => ({...s, ...found[s.id], next: s.id === next}));
}

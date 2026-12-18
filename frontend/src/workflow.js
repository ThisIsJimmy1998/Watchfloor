// The watch in four steps, in the order the work is done: read the requirements, task the aircraft, operate the
// sensors, exploit the imagery, report. Each step is a page the game already has. This module only says, for a
// moment of the watch, what is waiting at each step in a word, and which one step most needs the analyst now.
// It decides nothing and blocks nothing: every page stays open to the analyst at any time, in any order.
import {pirsAt, targetsAt, requirementState, aircraftAt, satelliteStatus, lookAt, delivered, holdAt, crewAt, pirAt} from './game.js';
import {isAircraft, isSatellite, accessList} from './sensors.js';
import {dtg} from './geo.js';
import {collectorTask, passWindow} from './tasking-ui.js';
import {feedAccess} from './feed-access.js';

// Describe only a revision already announced on the watch. A later
// extension and a moved-up brief can affect the same requirement.
export function deadlineUpdate(pir, t) {
  let from = pir.baseDeadline, update = '';
  for (const change of pir.changes) {
    if (change.t > t) break;
    if (change.deadline !== from) {
      update = (change.deadline < from ? 'Moved up from ' : 'Extended from ') + dtg(from);
      from = change.deadline;
    }
  }
  return update;
}

// Compare delivery with the deadline in force at the time being viewed.
// An extension can rescue a dispatch already aboard the courier.
export function reportLate({latest, pir}) {
  if (!latest) return false;
  if (latest.action === 'WITHHOLD') return latest.t > pir.deadline;
  return latest.delivery.status === 'delivered' && latest.delivery.at > pir.deadline;
}

export function needsReport(state) {
  return state.status === 'open' || state.status === 'not delivered' ||
    (state.status === 'in transit' && reportLate(state));
}

export function reportLabel(state) {
  if (!reportLate(state)) return state.status.toUpperCase();
  return state.status === 'in transit' ? 'WILL ARRIVE LATE' : state.status.toUpperCase() + ' LATE';
}

// A final crew report can arrive on the very tick the aircraft is lost.
// Its sighting still belongs to the PIR but the aircraft cannot take orders.
export function crewNoticeActions(kind, at) {
  if (!at || at.lost || at.damaged) return ['requirement'];
  if (kind === 'on_station') return ['operate'];
  if (kind === 'contact') return ['operate','requirement'];
  if (kind === 'crew_search') return ['watch','hold'];
  return ['task','requirement'];
}

// A call can outlive the order that prompted it when routine alerts are
// muted. Keep the original in the log but retire controls for a former task.
export function crewNoticeActive(sim, event, t) {
  const {asset, pir, kind} = event;
  const at = aircraftAt(sim,asset,t);
  if (!at || at.lost || at.damaged) return false;
  if (!['on_station','contact','crew_search','search_suspended','search_covered'].includes(kind)) return true;
  if (at.phase !== 'station' || at.pir !== pir || t >= pirAt(sim,pir,t).deadline) return false;
  if (kind === 'contact') return holdAt(sim,asset,t)?.pir === pir;
  const crew = crewAt(sim,asset,t);
  if (kind === 'search_suspended') return crew?.state === 'waiting';
  if (kind === 'crew_search' || kind === 'search_covered') return ['search','examine'].includes(crew?.state);
  return true;
}

// The names are the interface's own: the first-run prompt, the mission brief and the README use the same words.
export const STEPS = [
  {id: 'requirements', n: 1, name: 'Requirements', short: 'PIRs', does: 'Read the requirements'},
  {id: 'tasking', n: 2, name: 'Tasking & Sensors', short: 'Collect', does: 'Task aircraft and operate sensors'},
  {id: 'imagery', n: 3, name: 'Imagery', short: 'Imagery', does: 'Exploit the imagery'},
  {id: 'report', n: 4, name: 'Report', short: 'Report', does: 'Report before the LTIOV'},
];
export const STEPS_TEXT = STEPS.map(s => `${s.n} ${s.name}`).join(', ');
// The planning views, including replay, share the same exact boundaries. A
// delivery or deadline can fall between map refreshes without raising an alert.
export function planningEvents(game, cues) {
  const times = new Set();
  for (const c of cues) {
    times.add(c.t);
    times.add(c.pass?.end);
    times.add(c.event?.end);
    times.add(c.event?.reportBy);
  }
  for (const p of game.sim.pirs) {
    times.add(p.issued);
    times.add(p.baseDeadline);
    for (const change of p.changes) {
      times.add(change.t);
      times.add(change.deadline);
    }
  }
  for (const r of game.log.reports) {
    times.add(r.t);
    times.add(r.delivery?.at);
  }
  for (const shot of game.log.shots) times.add(shot.t);
  return [...times].filter(Number.isFinite).sort((a,b) => a-b).map(t => ({t}));
}

// A clear geometric line alone does not make an optical night pass usable.
// Check the same look the default feed will open on, including aircraft damage,
// orbital outages and weather. Keep the planned aircraft target first.
export function availableLook(world, sim, asset, pir, t) {
  if (t < pir.issued || t >= pir.deadline) return false;
  if (isAircraft(asset)) {
    const access = feedAccess(world,sim,asset,t,pir.id,[pir]);
    return access.state === 'range' && access.pir === pir.id && !access.dark;
  }
  const look = lookAt(world, sim, asset, pir, t);
  return !!look.ok && !look.dark;
}

const hhmm = t => dtg(t).slice(3);
const count = (n, word) => n ? `${n} ${word}` : `none ${word}`;

// `read` is the set of requirement ids the analyst has had open (a new requirement is unread until then).
// Returns the four steps with `status` (what is waiting, short), `detail` (the same in a sentence, for a tooltip
// and a screen reader), `waiting` (a number where there is one) and `next: true` on at most one.
export function workflow(world, game, t, {read = null, feeds = null} = {}) {
  const sim = game.sim, states = pirsAt(sim, t).map(p => requirementState(world, game, p.id, t));
  const live = states.filter(s => t < s.pir.deadline), open = live.filter(needsReport);
  const soonest = list => list.reduce((best, s) => !best || s.pir.deadline < best.pir.deadline ? s : best, null);

  // 1. the requirements still to be answered
  const unread = read ? live.filter(s => !read.has(s.pir.id)) : [];
  const requirements = {status: open.length ? `${open.length} open` : live.length ? 'all answered' : 'none open',
    detail: `${open.length} of ${states.length} requirements issued ${open.length === 1 ? 'is' : 'are'} open${unread.length ? `; ${unread.length} not yet read` : ''}.`, waiting: open.length};

  // 2. the aircraft: on a task, or free to take one
  const fleet = world.assets.filter(isAircraft).map(a => [a, feeds?.get(a.id)?.at ?? aircraftAt(sim, a.id, t)]);
  const onTask = fleet.filter(([a, at]) => collectorTask(world, game, a, t, at)?.pir).length;
  const ready = fleet.filter(([, at]) => !at.lost && !at.damaged && ((at.phase === 'parked' && at.readyAt <= t) || at.phase === 'holding')).length;
  const fleetDetail = `${onTask} of ${fleet.length} aircraft on task. ${ready} ready for assignment.`;

  // A collector with an open requirement in reach now, or the next time one will have
  // (what a sensor is pointed at is a target: an open requirement, or the moving part of one asked in two parts)
  const targets = targetsAt(sim, t).filter(p => open.some(s => s.pir.id === (p.of || p.id)));
  const inReach = [];
  for (const [a,at] of fleet) {
    if (!at.airborne || at.damaged || !targets.length) continue;
    let access = feeds?.get(a.id);
    // The console can revisit a reported requirement. The dock only recommends
    // open ones, including another PIR visible on the same flight.
    if (!access || (access.state === 'range' && !targets.some(p => p.id === access.pir))) {
      access = feedAccess(world,sim,a,t,at.pir,targets);
    }
    if (access.state === 'range' && !access.dark) inReach.push({asset:a, pir:targets.find(p => p.id === access.pir)});
  }
  for (const a of world.satellites.filter(isSatellite)) {
    if (satelliteStatus(world, sim, a, t).down) continue;
    const hit = targets.find(p => availableLook(world, sim, a, p, t));
    if (hit) inReach.push({asset: a, pir: hit});
  }
  let upcoming = null;
  if (!inReach.length) {
    for (const p of targets) for (const pass of accessList(world, p, t, p.deadline)) {
      if (pass.dark) continue;
      const sat = world.satellites.find(x => x.id === pass.sat);
      if (!sat || !isSatellite(sat)) continue;
      const {start,status} = passWindow(world,sim,sat,t,pass);
      if (start <= t || start >= p.deadline || status.down) continue;
      if (!upcoming || start < upcoming.t) upcoming = {t:start, name:sat.name, pir:p.id};
      if (start === pass.start) break;
    }
    for (const [a, at] of fleet) if (['queued', 'transit'].includes(at.phase) && at.eta > t && targets.some(p => p.id === at.pir && at.eta < p.deadline) && (!upcoming || at.eta < upcoming.t)) upcoming = {t: at.eta, name: a.name, pir: at.pir};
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
  const retry = open.filter(s => s.latest), nextRetry = soonest(retry);
  const report = {status: nextRetry ? `${retry.length} to resend · ${hhmm(nextRetry.pir.deadline)}` : toReport.length ? `${toReport.length} to report · ${hhmm(soonest(toReport).pir.deadline)}` : due ? `due ${hhmm(due.pir.deadline)}` : live.length ? 'all answered' : 'none due',
    detail: (nextRetry ? retry.map(s => s.pir.id + (reportLate(s) ? ' will arrive after its deadline.' : ' did not reach the Commander.')).join(' ') + ' Review the channel in Report. '
      : toReport.length ? `${toReport.map(s => s.pir.id).join(', ')} ${toReport.length === 1 ? 'has' : 'have'} findings not yet reported. ` : 'No finding is waiting to be reported. ')
      + (due ? `The nearest LTIOV is ${due.pir.id} at ${dtg(due.pir.deadline)}.` : 'No requirement is open.'), waiting: toReport.length};

  // Fix a failed or delayed report first. Otherwise a collector with a target in reach will not wait, so it comes
  // next. Then whichever of an image to exploit and a finding to report is nearer its LTIOV (the report, when
  // they are level). Then a requirement not yet read; then, with requirements open and no aircraft on a task,
  // tasking. When nothing needs doing nothing is marked.
  let next = null;
  if (nextRetry) next = 'report';
  else if (inReach.length) next = 'tasking';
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

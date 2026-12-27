// Read-only dock and planning logic from 98f2c95 workflow.js and tasking-ui.js.
// Keep these calculations shared with the browser. This module never draws UI.
import {pirsAt,targetsAt,requirementState,aircraftAt,satelliteStatus,lookAt,delivered,holdAt,crewAt,pirAt,STEP,satelliteLatency,effectsAt,passEffects} from './src/game.js';
import {isAircraft,isSatellite,accessList,satelliteLook,TIER_TEXT,MODE_TEXT,isRadar} from './src/sensors.js';
import {dtg} from './src/geo.js';
import {passWindow,fit} from './pass-plan.js';
import {feedAccess} from './src/feed-access.js';
import {flightAt} from './src/blue-flight.js';
import {cflos,cloudFraction} from './src/weather-field.js';
import {aimPoint} from './src/tracks.js';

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

export const STEPS = [
  {id: 'requirements', n: 1, name: 'Requirements', short: 'PIRs', does: 'Read the requirements'},
  {id: 'tasking', n: 2, name: 'Tasking & Sensors', short: 'Collect', does: 'Task aircraft and operate sensors'},
  {id: 'imagery', n: 3, name: 'Imagery', short: 'Imagery', does: 'Exploit the imagery'},
  {id: 'report', n: 4, name: 'Report', short: 'Report', does: 'Report before the LTIOV'},
];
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

export function passRows(world, game, pir, t, limit = 6) {
  const known = effectsAt(game.sim,t);
  return accessList(world, pir, t, world.duration).slice(0, Math.min(14, limit)).map(pass => {
    const sat = world.satellites.find(s => s.id === pass.sat);
    // Forecast from the active restrictions and offers alone. A later incident
    // must not appear in the pass list before it occurs in this watch.
    const {start,status} = passWindow(world,game.sim,sat,t,pass);
    const first = Math.max(t,start);
    const delay = satelliteLatency(world,known,sat,first), receipt = first + delay;
    // The peak may have passed already, or come too late. Keep the
    // original orbit for risk, and forecast imagery over the usable arc.
    const best = Math.max(first, Math.min(pass.tca, pir.deadline - .01));
    const look = best !== pass.tca && !status.down && first < pir.deadline && satelliteLook(world,sat,pir,best);
    const view = look?.ok ? {...pass, tca:best, gsd:look.gsd, tier:look.tier, dark:look.dark, maxElevation:look.elevation} : pass;
    const at = aimPoint(pir, view.tca);
    const cloud = isRadar(view.mode) ? null : cflos(cloudFraction(world.weather, at.lat, at.lon, view.tca / 3600), view.maxElevation, world.weather.cloud_aspect);
    const risk = passEffects(world, {satOutages: []}, sat, pir, pass).risk;
    // an access after the next locating report is listed on the estimate as that report will leave it
    const provisional = !!pir.aim && pir.reports.some(r => r.received > t && r.received <= pass.start);
    return {pass:view, start, sat, status, cloud, risk, provisional, receipt, delay,
      late: start >= pir.deadline, deliveryLate: receipt > pir.deadline,
      fit: status.down ? {tone:'red', text:'No access'} : fit(pir, view.mode, view.tier, view.dark)};
  });
}

// The player can give an order between simulation ticks. Show the accepted
// order immediately, then use the aircraft timeline (including diversions,
// recall and loss) and the same runway animation the sensor follows.
export function collectorTask(world, game, asset, t, at = aircraftAt(game.sim, asset.id, t)) {
  if (!at || at.lost) return null;
  const tick = Math.floor(t / STEP) * STEP;
  const pending = game.log.orders.findLast(o => o.asset === asset.id && !o.crew && o.t > tick && o.t <= t);
  if (pending) {
    if (game.sim.events.some(e => e.kind === 'fuel' && e.request === pending.id)) return {stage:'recall', detail:'Returning for fuel'};
    if (pending.rtb) return {stage:'recall', detail:at.phase === 'queued' ? 'Launch cancellation requested' : 'Recall requested'};
    return {pir:pending.pir, profile:pending.profile, stage:'pending', detail:'Order accepted · starts ' + hhmm(tick + STEP)};
  }
  const pir = at.pir;
  if (!pir || !['queued','transit','station','hold'].includes(at.phase)) return null;
  if (at.phase === 'queued') return {pir, stage:'queued', detail:`Queued · RWY ${at.runway} · release ${hhmm(at.launchAt)}`};
  if (at.phase === 'transit') {
    const f = flightAt(world, game.sim, asset, t);
    const ground = {hold:'Cleared', start:'Starting', taxi:'Taxiing', lineup:'Lined up', roll:'Takeoff roll'}[f?.phase];
    if (ground) return {pir, stage:f.phase, detail:ground + (f.runway ? ' · RWY ' + f.runway : '')};
    const climbing = f?.phase === 'climb';
    return {pir, stage:climbing ? 'climb' : 'transit', detail:(climbing ? 'Climbing' : 'En route') + (at.eta ? ' · ETA ' + hhmm(at.eta) : '')};
  }
  return {pir,stage:at.phase};
}

export const hm = seconds => `${Math.floor(seconds / 3600)} h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')} min`;

export function planSummary(pir, o, same) {
  const {look, fuel} = o;
  const f = look.ok ? fit(pir, look.mode, look.tier,look.dark) : {tone:'red',text:'Out of sensor range'};
  const alternatives = o.others.filter(a => a.look.ok && !a.look.dark && fit(pir,a.mode,a.look.tier).tone === 'green').map(a => a.mode);
  const clouds = o.cloud && o.cloud.first < .5 && !look.dark;
  const fallback = clouds ? alternatives.filter(isRadar) : alternatives;
  const note = !o.late && !o.denied && (clouds || f.tone !== 'green') && fallback.length ? ' · Also available ' + fallback.join(' / ') : '';
  const status = same ? 'Current order' : o.late ? 'After deadline' : o.denied ? 'Airspace closed'
    : f.tone === 'green' && clouds ? f.text + ' if clear' : f.text;
  const tone = same ? 'current' : o.late || o.denied ? 'red' : clouds && f.tone === 'green' ? 'yellow' : f.tone;
  const window = o.denied ? 0 : Math.max(0, Math.min(fuel?.seconds ?? Infinity, pir.deadline - o.eta));
  const cutoff = fuel && fuel.leave < pir.deadline ? 'RTB ' + dtg(fuel.leave) : 'Due ' + dtg(pir.deadline);
  const duration = window > 0 ? window < 60 ? '< 1 min' : hm(window) : 'None';
  return {tone, status:status + (same ? '' : note), duration, cutoff};
}

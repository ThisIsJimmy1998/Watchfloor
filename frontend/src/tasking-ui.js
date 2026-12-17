// Collection options: what each aircraft could do against a requirement, with the arithmetic of
// its risk, and when each satellite next passes. The analyst tasks the aircraft; the satellites
// fly their orbits whether asked or not.
import {flightAt} from './blue-flight.js';
import {dtg, hhmm, pct} from './geo.js';
import {STEP, taskingOptions, aircraftAt, pirAt, satelliteStatus, passEffects} from './game.js';
import {accessList, isAircraft, isSatellite, TIER_TEXT, MODE_TEXT, isRadar, levelRank, tierRank} from './sensors.js';
import {cflos, cloudFraction} from './weather-field.js';
import {aimPoint} from './tracks.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export function priorityBadge(pir) {
  const rank = esc(pir.priority);
  return `<span class="wf-priority p${rank}" title="Priority 1 is highest. The PIR number identifies the requirement.">Priority ${rank}</span>`;
}

const LEVEL_FOR = ['detect', 'identify', 'classify', 'target'];
const hm = seconds => `${Math.floor(seconds / 3600)} h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')} min`;

// What a look of this sharpness can do for the requirement, in the trainer's words.
export function fit(pir, mode, tier) {
  if (isRadar(mode)) {
    const can = mode === 'ISAR' ? pir.isar_identifies : pir.sar_identifies || pir.level === 'identify';
    if (!can || tierRank(tier) < tierRank('medium')) return {tone: 'grey', text: 'Radar: detect only here'};
    return pir.level === 'identify' ? {tone: 'green', text: 'Radar: identify (probable at most)'} : {tone: 'yellow', text: `Radar: identify only; PIR needs ${pir.level}`};
  }
  const reach = LEVEL_FOR[tierRank(tier)], short = mode === 'IR' ? LEVEL_FOR[Math.max(0, tierRank(tier) - (tierRank(tier) > 1 ? 1 : 0))] : reach;
  if (levelRank(short) >= levelRank(pir.level)) return {tone: 'green', text: `${TIER_TEXT[tier]}: sharp enough to ${pir.level}`};
  if (levelRank(short) >= levelRank('identify')) return {tone: 'yellow', text: `${TIER_TEXT[tier]}: can ${short}, not ${pir.level}`};
  return {tone: 'red', text: `${TIER_TEXT[tier]}: too coarse, detect only`};
}

export function passRows(world, game, pir, t, limit = 6) {
  return accessList(world, pir, t, world.duration).slice(0, 14).map(pass => {
    const sat = world.satellites.find(s => s.id === pass.sat), status = satelliteStatus(world, game.sim, sat, Math.max(t, pass.start));
    // for a subject under way the pass, its weather and its counter-space risk are those over the estimate
    const at = aimPoint(pir, pass.tca);
    const cloud = isRadar(pass.mode) ? null : cflos(cloudFraction(world.weather, at.lat, at.lon, pass.tca / 3600), pass.maxElevation, world.weather.cloud_aspect);
    const risk = passEffects(world, {satOutages: []}, sat, pir, pass).risk;
    // an access after the next locating report is listed on the estimate as that report will leave it
    const provisional = !!pir.aim && pir.reports.some(r => r.received > t && r.received <= pass.start);
    return {pass, sat, status, cloud, risk, provisional, late: pass.start >= pir.deadline, fit: fit(pir, pass.mode, pass.tier)};
  }).slice(0, limit);
}

// The player can give an order between simulation ticks. Show the accepted
// order immediately, then use the aircraft timeline (including diversions,
// recall and loss) and the same runway animation the sensor follows.
export function collectorTask(world, game, asset, t, at = aircraftAt(game.sim, asset.id, t)) {
  if (!at || at.lost) return null;
  const tick = Math.floor(t / STEP) * STEP;
  const pending = game.log.orders.findLast(o => o.asset === asset.id && !o.crew && o.t > tick && o.t <= t);
  if (pending) {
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

function orderButtons(asset, o, same, retask) {
  const verb = retask ? 'Retask' : 'Launch';
  return `<button type="button" data-task="${esc(asset.id)}" data-profile="${esc(o.profile)}" ${same ? 'disabled' : o.blocked ? 'disabled data-blocked' : ''}>${same ? 'Tasked' : o.blocked ? esc(o.blocked) : verb}</button>
          ${o.search && !o.blocked && !same ? `<button type="button" class="tk-hold" data-task="${esc(asset.id)}" data-profile="${esc(o.profile)}" data-hold="1" title="Orbits the datum; the crew does not search. Search with the sensor yourself.">${verb}: hold at datum, no search</button>` : ''}`;
}

// Keep the picture visible alongside a short list of options for this aircraft.
// Use the same forecasts, restrictions and order controls as the planning board.
export function sensorTaskingHtml(world, game, asset, targets, t) {
  const at = aircraftAt(game.sim, asset.id, t);
  if (!at || at.lost) return '';
  const task = collectorTask(world, game, asset, t, at);
  const retask = !!task || at.airborne;
  const recall = at.phase === 'queued' ? 'Cancel launch' :
    at.airborne && !at.damaged && at.phase !== 'rtb' ? 'Return to base' : '';
  const status = task?.detail || ({station:'On station',hold:'Holding',rtb:'Returning to base'}[at.phase]);
  const assignment = task?.pir || status || recall ? `<div class="tk-current">
    <span>${task?.pir ? `<b>${esc(task.pir)}</b> · ` : ''}${esc(status)}</span>
    ${recall && task?.stage !== 'recall' ? `<button class="tk-rtb" data-rtb="${esc(asset.id)}">${recall}</button>` : ''}
  </div>` : '';
  return assignment + (targets.map(pir => {
    const options = taskingOptions(world, game.sim, asset, pir, t);
    const plans = options.map(o => {
      const same = task?.pir === pir.id && (task.profile ?? at.profile) === o.profile;
      const look = o.look;
      const note = o.blocked || same ? '' : `
        ${o.queue ? `<span>Runway ${esc(o.queue.runway)} · release ${dtg(o.queue.launchAt)}</span>` : ''}
        <span>ETA <b>${dtg(o.eta)}</b>${o.late ? ' · <i class="late">after deadline</i>' : ''} · ${Math.round(o.distanceKm)} km</span>
        <span>${esc(MODE_TEXT[look.mode])} · ${esc(fit(pir, look.mode, look.tier).text)}</span>
        <span class="tk-risk">Engagement risk ${pct(o.risk.ingress)} on arrival · ${pct(o.risk.p)} over 6 h</span>
        ${o.denied ? `<span class="late">Airspace closed until ${dtg(o.deniedUntil)}</span>` : ''}
        ${o.severe ? '<span class="late">Severe convection on arrival</span>' : ''}`;
      return `<div class="tk-option"><div><strong>${esc(o.label)}</strong>${note}</div>
        ${orderButtons(asset, o, same, retask)}</div>`;
    }).join('');
    return `<section data-pir="${esc(pir.id)}">
      <h3 class="wf-task-heading"><b>${esc(pir.id)}</b>${priorityBadge(pir)}<time>Due ${dtg(pir.deadline)}</time></h3>
      <h4>${esc(pir.title)}</h4><p>${esc(pir.question)}</p>
      <div class="tk-asset">${plans}</div></section>`;
  }).join('') || '<p class="wf-empty">No requirement is open.</p>');
}

export function taskingHtml(world, game, pir, t, only) {
  const sector = world.sectors[pir.sector];
  const aircraft = world.assets.filter(isAircraft).filter(a => !only || a.id === only).map(asset => {
    const at = aircraftAt(game.sim, asset.id, t), options = taskingOptions(world, game.sim, asset, pir, t);
    const queued = at.phase === 'queued';
    const here = at.pir === pir.id && ['transit', 'station', 'hold', 'queued'].includes(at.phase);
    return `<article class="tk-asset"><header><b>${esc(asset.name)}</b><span>${esc(asset.roster.type)}</span>
      <em>${at.lost ? 'Lost' : queued ? `Queued · ${esc(at.pir)} · release ${dtg(at.launchAt)}` : here ? (at.phase === 'station' ? 'On station here' : at.phase === 'hold' ? 'Turned away, holding' : 'En route here') : esc({parked: 'Parked · ' + asset.home.name, turnaround: 'Turnaround until ' + dtg(at.readyAt),
        repair: 'In repair until ' + dtg(at.readyAt), holding: 'Holding · Philippine Sea', transit: 'En route · ' + (at.pir || ''), station: 'On station · ' + (at.pir || ''), hold: 'Turned away · ' + (at.pir || ''), rtb: 'RTB'}[at.phase] || '')}</em></header>
      ${options.map(o => {
        const look = o.look, f = look.ok ? fit(pir, look.mode, look.tier) : {tone: 'red', text: 'No line of sight from this station'};
        const same = here && at.profile === o.profile;
        return `<div class="tk-option ${f.tone}"><div><strong>${esc(o.label)}</strong>
          ${o.queue && !o.blocked ? `<span>Runway ${esc(o.queue.runway)} · behind ${esc(o.queue.queueFor)} · release <b>${dtg(o.queue.launchAt)}</b> (+${Math.ceil((o.queue.launchAt - t) / 60)} min)</span>` : ''}
          <span>${Math.round(o.distanceKm)} km · on station <b>${dtg(o.eta)}</b>${o.late ? ' · <i class="late">after the LTIOV</i>' : ''}</span>
          <span>${look.ok ? `${esc(MODE_TEXT[look.mode])}, GSD ${look.gsd.toFixed(2)} m · ${esc(f.text)}` : esc(f.text)}</span>
          ${o.height?.climbing ? `<span>Still climbing on arrival: ${o.height.km.toFixed(1)} of ${o.height.cruiseKm.toFixed(1)} km; at cruise by ${dtg(o.height.cruiseAt)}. Look shown at arrival height.</span>` : ''}
          ${o.cloud ? `<span>CFLOS on arrival ${pct(o.cloud.first)} at ${Math.round(look.elevation)}° elevation · ${pct(o.cloud.fourHours)} for a clear look within 4 h</span>` : look.ok ? '<span>Radar: unaffected by cloud or darkness</span>' : ''}
          ${look.ok && o.others?.length ? `<span class="tk-modes">Also on station: ${o.others.map(x => x.look.ok
            ? `${esc(MODE_TEXT[x.mode])}, GSD ${x.look.gsd.toFixed(2)} m · ${esc(x.look.dark ? 'no daylight' : fit(pir, x.mode, x.look.tier).text)}`
            : `${esc(MODE_TEXT[x.mode])}: not from this orbit (${esc(x.look.why || 'no look')})`).join('; ')}</span>` : ''}
          ${o.fuel ? `<span${o.fuel.seconds < 3600 ? ' class="late"' : ''}>Fuel: ${o.fuel.seconds ? `${hm(o.fuel.seconds)} on station; bingo, RTB ${esc(asset.home.name)} <b>${dtg(o.fuel.leave)}</b>` : 'insufficient for this orbit'} (${o.fuel.hours} h endurance)</span>` : ''}
          ${o.search ? `<span${o.search.reachKm < o.search.radiusKm ? ' class="late"' : ''}>Subject under way: datum within ${Math.round(o.search.radiusKm)} km on arrival; sensor reaches ${Math.round(o.search.reachKm)} km from cue${o.search.widestKm > o.search.reachKm + .5 ? `, ${isRadar(o.search.widestMode) ? 'radar' : 'camera'} ${Math.round(o.search.widestKm)} km` : ''}.
            Crew search${o.search.crew ? ` with ${esc(o.search.crew.words)}, sweep width ${Math.round(o.search.crew.sweepKm)} km` + (o.search.crew.radar ? '' : ' in forecast cloud') : ' once a sensor can see'}.</span>` : ''}
          ${o.severe ? '<span class="late">Severe convection over the station on arrival</span>' : ''}
          <span class="tk-risk">Engagement risk <b>${pct(o.risk.ingress)}</b> on arrival, <b>${pct(o.risk.p)}</b> over a six-hour orbit${o.risk.p ? `; if hit, ${pct(o.risk.killShare)} shot down` : ''}</span>
          <small>${esc(o.risk.why)}${o.risk.warned ? '; defences forewarned by OPFOR UAS reconnaissance of ' + esc(asset.home.name) : ''}${o.risk.alerts ? `; alert state raised by ${o.risk.alerts} earlier detection(s)` : ''}</small>
          ${o.denied ? `<span class="late">Air-defence closure over ${esc(sector.name)} until ${dtg(o.deniedUntil)}: aircraft will be turned away</span>` : ''}</div>
          ${orderButtons(asset, o, same, at.airborne || queued)}</div>`;
      }).join('')}
      ${queued ? `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}">Cancel launch</button>` : ''}
      ${at.airborne && !at.damaged && at.phase !== 'rtb' ? `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}">Return ${esc(asset.name)} to base</button>` : ''}</article>`;
  }).join('');
  const passes = passRows(world, game, pir, t, 8);
  const sats = `<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>GSD</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${passes.map(r =>
    `<tr class="${r.late ? 'late' : ''} ${r.fit.tone}"><td><b>${esc(r.sat.name)}</b><small>${r.pass.mode}${r.sat.national ? ' · national' : ' · commercial order'}</small></td>
      <td>${dtg(r.pass.start)}<small>${Math.round(r.pass.end - r.pass.start)} s${r.late ? ' · after LTIOV' : ''}${r.provisional ? ' · after the next locating report' : ''}</small></td><td>${Math.round(r.pass.maxElevation)}°</td>
      <td>${r.pass.gsd.toFixed(2)} m<small>${esc(r.fit.text)}</small></td>
      <td>${r.pass.dark ? 'night' : r.cloud == null ? 'n/a' : pct(r.cloud)}</td>
      <td>${r.status.down ? esc(r.status.why) : r.risk?.p ? `${r.pass.mode === 'EO' ? 'laser' : 'jammer'} ${pct(r.risk.p)}<small>${esc(r.risk.parts[0].name)}</small>` : '—'}</td></tr>`).join('') ||
    '<tr><td colspan="6">No further satellite access.</td></tr>'}</tbody></table>`;
  return {aircraft, sats};
}
export {isSatellite, pirAt};

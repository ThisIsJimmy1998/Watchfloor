// Collection options: what each aircraft could do against a requirement, with the arithmetic of
// its risk, and when each satellite next passes. The analyst tasks the aircraft; the satellites
// fly their orbits whether asked or not.
import {flightAt} from './blue-flight.js';
import {dtg, hhmm, pct} from './geo.js';
import {clockText} from './timeline.js';
import {STEP, taskingOptions, aircraftAt, pirAt, satelliteStatus, satelliteLatency, effectsAt, passEffects} from './game.js';
import {accessList, satelliteLook, isAircraft, isSatellite, TIER_TEXT, MODE_TEXT, isRadar, levelRank, resolutionLevel} from './sensors.js';
import {cflos, cloudFraction} from './weather-field.js';
import {aimPoint} from './tracks.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export function priorityBadge(pir) {
  const rank = esc(pir.priority);
  return `<span class="wf-priority p${rank}" title="Priority 1 is highest. The PIR number identifies the requirement.">Priority ${rank}</span>`;
}

const hm = seconds => `${Math.floor(seconds / 3600)} h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')} min`;

// Use the evidence rules for the best possible unobscured view. Actual
// coverage, deception and interference remain for the analyst to assess.
export function fit(pir, mode, tier, dark = false) {
  if (mode === 'EO' && dark) return {tone:'red', text:'No daylight at the target'};
  const level = resolutionLevel(pir, mode, tier);
  if (level === 'none') return {tone:'red', text:'Too coarse to detect the activity'};
  if (level === 'detect') return {tone:'grey', text:'Detect only'};
  if (levelRank(level) < levelRank(pir.level)) return {tone:'yellow', text:`Can ${level} · needs ${pir.level}`};
  return {tone:'green', text:isRadar(mode) ? 'Identify · probable at best' : `Can ${pir.level}`};
}

// Predict only with outages already known at the current watch time.
// A payload can return to service partway through a visible pass.
export function passWindow(world, sim, sat, t, pass) {
  const current = satelliteStatus(world,sim,sat,t);
  const recovery = current.down && current.until > Math.max(t,pass.start);
  if (recovery && current.until >= pass.end) return {start:pass.start,status:current};
  return {start:recovery ? current.until : pass.start, status:{down:false}};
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

function orderButtons(asset, o, same, retask) {
  if (o.returnOnly && !same) return `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}" data-fuel="1">Return for fuel</button>`;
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
  const status = task?.detail || ({station:'On station',hold:'Holding',rtb:at.fuelReturn ? 'Returning for fuel' : 'Returning to base',
    turnaround:'Refueling and maintenance until ' + dtg(at.readyAt), repair:'In repair until ' + dtg(at.readyAt)}[at.phase]);
  const assignment = task?.pir || status || recall ? `<div class="tk-current">
    <span>${task?.pir ? `<b>${esc(task.pir)}</b> · ` : ''}${esc(status)}</span>
    ${recall && task?.stage !== 'recall' ? `<button class="tk-rtb" data-rtb="${esc(asset.id)}"${at.phase === 'queued' ? ' data-cancel-launch' : ''}>${recall}</button>` : ''}
  </div>` : '';
  return assignment + (targets.map(pir => {
    const options = taskingOptions(world, game.sim, asset, pir, t);
    const plans = options.map(o => {
      const same = task?.pir === pir.id && (task.profile ?? at.profile) === o.profile;
      const summary = o.blocked || same || o.returnOnly ? null : planSummary(pir, o, false);
      const note = o.returnOnly && !same ? '<span class="late">Out of range with the fuel needed to return. Reassign after servicing.</span>' : o.blocked || same ? '' : `
        ${o.queue ? `<span>Runway ${esc(o.queue.runway)} · release ${dtg(o.queue.launchAt)}</span>` : ''}
        <span>ETA <b>${dtg(o.eta)}</b>${o.late ? ' · <i class="late">after deadline</i>' : ''} · ${Math.round(o.distanceKm)} km</span>
        <span>Time to collect <b>${summary.duration}</b>${o.fuel?.leave < pir.deadline ? ' · ' + summary.cutoff : ''}</span>
        ${o.late || o.denied ? '' : `<span>${esc(MODE_TEXT[o.look.mode])} · ${esc(summary.status)}</span>`}
        ${o.cloud && !o.look.dark ? `<span>${pct(o.cloud.first)} clear on arrival</span>` : ''}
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

function forecastDetails(asset, pir, o) {
  const {look, risk, fuel, cloud, height} = o;
  const sensor = (mode, result) => result.ok
    ? `<li><b>${esc(MODE_TEXT[mode])}</b> · ${result.gsd.toFixed(2)} m per pixel · ${esc(TIER_TEXT[result.tier])} resolution · ${esc(fit(pir,mode,result.tier,result.dark).text)}</li>`
    : `<li><b>${esc(MODE_TEXT[mode])}</b> · ${esc(result.why || 'Outside sensor range')}</li>`;
  return `<details data-forecast="${esc([pir.id,asset.id,o.profile].join('/'))}">
    <summary>Sensor limits, fuel and risk</summary>
    <ul>${sensor(look.mode, look)}${o.others.map(a => sensor(a.mode, a.look)).join('')}</ul>
    ${height?.climbing ? `<p>Arrives while climbing at ${height.km.toFixed(1)} km. Reaches ${height.cruiseKm.toFixed(1)} km by ${dtg(height.cruiseAt)}. Resolution uses arrival altitude.</p>` : ''}
    ${cloud ? `<p>Clear line of sight at ${Math.round(look.elevation)}° elevation · ${pct(cloud.first)} on arrival${(!fuel || fuel.seconds >= 4*3600) && o.eta+4*3600<=pir.deadline ? ' · ' + pct(cloud.fourHours) + ' for a clear look within 4 h' : ''}</p>` : ''}
    ${fuel ? `<p>${fuel.hours} h endurance · up to ${hm(fuel.seconds)} on station · depart orbit by <b>${dtg(fuel.leave)}</b> for ${esc(asset.home.name)}.</p>` : ''}
    <p>Engagement risk · ${pct(risk.ingress)} on arrival · ${pct(risk.p)} over a six-hour orbit${risk.p ? ` · ${pct(risk.killShare)} chance of loss if hit` : ''}</p>
    <small>${esc(risk.why)}</small></details>`;
}

// Both planning views show the time left after arrival before fuel or
// the reporting deadline ends collection. Total endurance can be much longer.
function planSummary(pir, o, same) {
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
  const duration = window > 0 ? window < 60 ? '&lt; 1 min' : hm(window) : 'None';
  return {tone, status:status + (same ? '' : note), duration, cutoff};
}

function planRow(asset, pir, o, same, retask, t, sector) {
  const {look, risk, queue, search} = o;
  if (o.blocked && !same) return `<div class="tk-option tk-plan unavailable"><div>
    <strong>${esc(o.label)}</strong><span>${esc(o.blocked)}</span></div>
    ${o.returnOnly ? orderButtons(asset,o,false,retask) : '<button type="button" disabled data-blocked>Unavailable</button>'}</div>`;
  const {tone, status, duration, cutoff} = planSummary(pir, o, same);
  return `<div class="tk-option tk-plan ${tone}"><div>
    <div class="tk-heading"><strong>${esc(o.label)}</strong><span>${esc(status)}</span></div>
    ${same ? '' : `<div class="tk-metrics">
      <span>Arrival<b>${dtg(o.eta)}</b>${Math.round(o.distanceKm)} km</span>
      <span>${esc(look.mode)} resolution<b>${look.ok ? look.gsd.toFixed(2) + ' m' : '—'}</b>${o.cloud ? pct(o.cloud.first) + ' clear on arrival' : 'All weather'}</span>
      <span>Time to collect<b>${duration}</b>${cutoff}</span>
      <span>Engagement risk<b class="tk-risk">${pct(risk.ingress)} on arrival</b>${pct(risk.p)} over 6 h</span>
    </div>
    ${queue ? `<span>Runway ${esc(queue.runway)}${queue.queueFor ? ' · behind ' + esc(queue.queueFor) : ''} · release <b>${dtg(queue.launchAt)}</b> (+${Math.ceil((queue.launchAt - t) / 60)} min)</span>` : ''}
    ${search ? `<span class="${search.reachKm < search.radiusKm ? 'tk-caution' : ''}">Estimate within ${Math.round(search.radiusKm)} km · sensor reaches ${Math.round(search.reachKm)} km${search.widestKm > search.reachKm + .5 ? ', ' + esc(search.widestMode) + ' ' + Math.round(search.widestKm) + ' km' : ''}.
      ${search.crew ? 'Crew search with ' + esc(search.crew.words) + ' · ' + Math.round(search.crew.sweepKm) + ' km sweep' : 'Crew searches once a sensor can see'}.</span>` : ''}
    ${risk.warned ? `<span class="tk-caution">OPFOR reconnaissance at ${esc(asset.home.name)} alerted local defences.</span>` : ''}
    ${risk.alerts ? `<span class="tk-caution">Defences on alert after ${risk.alerts} earlier detection${risk.alerts===1?'':'s'}.</span>` : ''}
    ${o.severe ? '<span class="tk-caution">Severe convection forecast on arrival.</span>' : ''}
    ${o.denied ? `<span class="late">Aircraft will be turned away over ${esc(sector.name)} until ${dtg(o.deniedUntil)}.</span>` : ''}
    ${forecastDetails(asset,pir,o)}`}
    </div><aside>${orderButtons(asset,o,same,retask)}</aside></div>`;
}

export function taskingHtml(world, game, pir, t, only) {
  const sector = world.sectors[pir.sector];
  const aircraft = world.assets.filter(isAircraft).filter(a => !only || a.id === only).map(asset => {
    const at = aircraftAt(game.sim, asset.id, t), task = collectorTask(world,game,asset,t,at);
    const status = task?.detail || ({parked:'Parked · ' + asset.home.name, holding:'Holding · Philippine Sea',
      transit:'En route', station:'On station', hold:'Turned away', rtb:at.fuelReturn ? 'RTB for fuel' : 'Returning to base',
      turnaround:'Refueling and maintenance', repair:'In repair'}[at.phase] || '');
    const options = taskingOptions(world, game.sim, asset, pir, t);
    return `<article class="tk-asset"><header><b>${esc(asset.name)}</b><span>${esc(asset.roster.type)}</span>
      <em>${at.lost ? 'Lost' : esc((task?.pir ? task.pir + ' · ' : '') + status)}</em></header>
      ${options.map(o => planRow(asset, pir, o, task?.pir === pir.id && (task.profile ?? at.profile) === o.profile,
        !!task || at.airborne, t, sector)).join('')}
      ${at.phase === 'queued' && task?.stage !== 'recall' ? `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}" data-cancel-launch>Cancel launch</button>` : ''}
      ${at.airborne && !at.damaged && at.phase !== 'rtb' && task?.stage !== 'recall' ? `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}">Return ${esc(asset.name)} to base</button>` : ''}</article>`;
  }).join('');
  if (only) return {aircraft};
  const passes = passRows(world, game, pir, t, 8);
  const sats = `<table class="tk-passes"><thead><tr><th>Satellite</th><th>Pass · UTC</th><th>Delivery</th><th>Best GSD</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${passes.map(r =>
    `<tr class="${r.late ? 'late' : ''} ${r.fit.tone}"><td><b>${esc(r.sat.name)}</b><small>${r.pass.mode}${r.sat.national ? ' · national' : ' · commercial order'}</small></td>
      <td><time>${clockText(Math.ceil(r.start))}–${clockText(r.pass.end)}</time>
        <small>${Math.round(r.pass.maxElevation)}° best${r.start > r.pass.start ? ' · after recovery' : ''}${r.late ? ' · after LTIOV' : ''}${r.provisional ? ' · provisional' : ''}</small></td>
      <td>${r.status.down ? 'Unavailable' : r.delay ? dtg(r.receipt) : 'Immediate'}
        ${r.status.down ? '' : r.deliveryLate ? '<small class="late">After deadline</small>' : r.delay ? '<small>Estimated</small>' : ''}</td>
      <td>${r.pass.gsd.toFixed(2)} m<small>${esc(r.fit.text)}</small></td>
      <td>${r.pass.dark ? 'night' : r.cloud == null ? 'n/a' : pct(r.cloud)}</td>
      <td>${r.status.down ? esc(r.status.why) : r.risk?.p ? `${r.pass.mode === 'EO' ? 'laser' : 'jammer'} ${pct(r.risk.p)}<small>${esc(r.risk.parts[0].name)}</small>` : '—'}</td></tr>`).join('') ||
    '<tr><td colspan="6">No further satellite access.</td></tr>'}</tbody></table>`;
  return {aircraft, sats};
}
export {isSatellite, pirAt};

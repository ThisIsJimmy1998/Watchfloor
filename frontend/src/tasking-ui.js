// Collection options: what each aircraft could do against a requirement, with the arithmetic of
// its risk, and when each satellite next passes. The analyst tasks the aircraft; the satellites
// fly their orbits whether asked or not.
import {dtg, pct} from './geo.js';
import {taskingOptions, aircraftAt, pirAt, satelliteStatus, passEffects} from './game.js';
import {accessList, isAircraft, isSatellite, TIER_TEXT, MODE_TEXT, isRadar, levelRank, tierRank} from './sensors.js';
import {cflos, cloudFraction} from './weather-field.js';
import {aimPoint} from './tracks.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const LEVEL_FOR = ['detect', 'identify', 'classify', 'target'];
const hm = seconds => `${Math.floor(seconds / 3600)} h ${String(Math.floor(seconds % 3600 / 60)).padStart(2, '0')} min`;

// What a look of this sharpness can do for the requirement, in the trainer's words.
export function fit(pir, mode, tier) {
  if (isRadar(mode)) {
    const can = mode === 'ISAR' ? pir.isar_identifies : pir.sar_identifies || pir.level === 'identify';
    if (!can || tierRank(tier) < tierRank('medium')) return {tone: 'grey', text: 'Radar: detects; cannot say what it is here'};
    return pir.level === 'identify' ? {tone: 'green', text: 'Radar: can identify (probable at best)'} : {tone: 'yellow', text: `Radar: identifies only; this asks you to ${pir.level}`};
  }
  const reach = LEVEL_FOR[tierRank(tier)], short = mode === 'IR' ? LEVEL_FOR[Math.max(0, tierRank(tier) - (tierRank(tier) > 1 ? 1 : 0))] : reach;
  if (levelRank(short) >= levelRank(pir.level)) return {tone: 'green', text: `${TIER_TEXT[tier]}: sharp enough to ${pir.level}`};
  if (levelRank(short) >= levelRank('identify')) return {tone: 'yellow', text: `${TIER_TEXT[tier]}: can ${short}, not ${pir.level}`};
  return {tone: 'red', text: `${TIER_TEXT[tier]}: too coarse to say what is there`};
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

export function taskingHtml(world, game, pir, t, only) {
  const sector = world.sectors[pir.sector];
  const aircraft = world.assets.filter(isAircraft).filter(a => !only || a.id === only).map(asset => {
    const at = aircraftAt(game.sim, asset.id, t), options = taskingOptions(world, game.sim, asset, pir, t);
    const here = at.pir === pir.id && ['transit', 'station', 'hold'].includes(at.phase);
    return `<article class="tk-asset"><header><b>${esc(asset.name)}</b><span>${esc(asset.roster.type)}</span>
      <em>${at.lost ? 'Lost' : here ? (at.phase === 'station' ? 'On station here' : at.phase === 'hold' ? 'Turned away, holding' : 'En route here') : esc({parked: 'Parked · ' + asset.home.name, turnaround: 'Turning round until ' + dtg(at.readyAt),
        repair: 'In repair until ' + dtg(at.readyAt), holding: 'Holding · Philippine Sea', transit: 'En route · ' + (at.pir || ''), station: 'On station · ' + (at.pir || ''), hold: 'Turned away · ' + (at.pir || ''), rtb: 'Returning to base'}[at.phase] || '')}</em></header>
      ${options.map(o => {
        const look = o.look, f = look.ok ? fit(pir, look.mode, look.tier) : {tone: 'red', text: 'No look from this station'};
        const same = here && at.profile === o.profile;
        return `<div class="tk-option ${f.tone}"><div><strong>${esc(o.label)}</strong>
          <span>${Math.round(o.distanceKm)} km · on station <b>${dtg(o.eta)}</b>${o.late ? ' · <i class="late">after the LTIOV</i>' : ''}</span>
          <span>${look.ok ? `${esc(MODE_TEXT[look.mode])}, GSD ${look.gsd.toFixed(2)} m · ${esc(f.text)}` : esc(f.text)}</span>
          ${o.height?.climbing ? `<span>Still climbing on arrival: ${o.height.km.toFixed(1)} km of its ${o.height.cruiseKm.toFixed(1)} km, at cruise by ${dtg(o.height.cruiseAt)}. The look is from the height it will have.</span>` : ''}
          ${o.cloud ? `<span>CFLOS on arrival ${pct(o.cloud.first)} at ${Math.round(look.elevation)}° elevation; ${pct(o.cloud.fourHours)} for at least one clear look in four hours</span>` : look.ok ? '<span>Radar: cloud and darkness are not a factor</span>' : ''}
          ${look.ok && o.others?.length ? `<span class="tk-modes">The operator can change sensor on station: ${o.others.map(x => x.look.ok
            ? `${esc(MODE_TEXT[x.mode])}, GSD ${x.look.gsd.toFixed(2)} m · ${esc(x.look.dark ? 'no daylight then' : fit(pir, x.mode, x.look.tier).text)}`
            : `${esc(MODE_TEXT[x.mode])}: not from this orbit (${esc(x.look.why || 'no look')})`).join('; ')}</span>` : ''}
          ${o.fuel ? `<span${o.fuel.seconds < 3600 ? ' class="late"' : ''}>Fuel: ${o.fuel.seconds ? `${hm(o.fuel.seconds)} on station; it leaves for ${esc(asset.home.name)} at <b>${dtg(o.fuel.leave)}</b>` : 'none left for this orbit'} (${o.fuel.hours} h endurance)</span>` : ''}
          ${o.search ? `<span${o.search.reachKm < o.search.radiusKm ? ' class="late"' : ''}>Subject under way: the estimate could be out by ${Math.round(o.search.radiusKm)} km on arrival; this sensor searches ${Math.round(o.search.reachKm)} km from its cue${o.search.widestKm > o.search.reachKm + .5 ? `, its ${isRadar(o.search.widestMode) ? 'radar' : 'camera'} ${Math.round(o.search.widestKm)} km` : ''}.
            If the subject is not at the estimate the crew searches out from it${o.search.crew ? ` with ${esc(o.search.crew.words)}, sweeping ${Math.round(o.search.crew.sweepKm)} km` + (o.search.crew.radar ? '' : ' in the cloud forecast there') : ', when it has a sensor that can see'}, and calls you when it holds a contact matching the report.</span>` : ''}
          ${o.severe ? '<span class="late">Severe convection over the station on arrival</span>' : ''}
          <span class="tk-risk">Engagement risk <b>${pct(o.risk.ingress)}</b> on arrival, <b>${pct(o.risk.p)}</b> over a six-hour orbit${o.risk.p ? `; if hit, ${pct(o.risk.killShare)} shot down` : ''}</span>
          <small>${esc(o.risk.why)}${o.risk.warned ? '; the defences were forewarned by UAS reconnaissance of ' + esc(asset.home.name) : ''}${o.risk.alerts ? `; alert state raised by ${o.risk.alerts} earlier detection(s)` : ''}</small>
          ${o.denied ? `<span class="late">OPFOR has closed the airspace over ${esc(sector.name)} until ${dtg(o.deniedUntil)}: the aircraft will be turned away</span>` : ''}</div>
          <button type="button" data-task="${esc(asset.id)}" data-profile="${esc(o.profile)}" ${o.blocked || same ? 'disabled' : ''}>${same ? 'Tasked' : o.blocked ? esc(o.blocked) : at.airborne ? 'Retask' : 'Launch'}</button>
          ${o.search && !o.blocked && !same ? `<button type="button" class="tk-hold" data-task="${esc(asset.id)}" data-profile="${esc(o.profile)}" data-hold="1" title="The aircraft goes to the estimate and orbits it. Its crew does not search: you search with the sensor yourself.">${at.airborne ? 'Retask' : 'Launch'} to hold at the estimate, no search</button>` : ''}</div>`;
      }).join('')}
      ${at.airborne && !at.damaged && at.phase !== 'rtb' ? `<button type="button" class="tk-rtb" data-rtb="${esc(asset.id)}">Return ${esc(asset.name)} to base</button>` : ''}</article>`;
  }).join('');
  const passes = passRows(world, game, pir, t, 8);
  const sats = `<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${passes.map(r =>
    `<tr class="${r.late ? 'late' : ''} ${r.fit.tone}"><td><b>${esc(r.sat.name)}</b><small>${r.pass.mode}${r.sat.national ? ' · national' : ' · commercial order'}</small></td>
      <td>${dtg(r.pass.start)}<small>${Math.round(r.pass.end - r.pass.start)} s${r.late ? ' · after LTIOV' : ''}${r.provisional ? ' · after the next locating report' : ''}</small></td><td>${Math.round(r.pass.maxElevation)}°</td>
      <td>${r.pass.gsd.toFixed(2)} m<small>${esc(r.fit.text)}</small></td>
      <td>${r.pass.dark ? 'night' : r.cloud == null ? 'n/a' : pct(r.cloud)}</td>
      <td>${r.status.down ? esc(r.status.why) : r.risk?.p ? `${r.pass.mode === 'EO' ? 'laser' : 'jammer'} ${pct(r.risk.p)}<small>${esc(r.risk.parts[0].name)}</small>` : '—'}</td></tr>`).join('') ||
    '<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;
  return {aircraft, sats};
}
export {isSatellite, pirAt};

// The watch as a function of the seed and the player's recorded decisions. Nothing here keeps a
// running state: `simulate` replays the day from the decision log, so rewinding shows what
// happened and a reload resumes exactly where the player stopped. The watch is one continuous 24
// hours: nothing in it happens because a turn has come round. Requirements, White Cell events,
// locating reports and METOC's scheduled forecasts each fall at a time of their own; Red looks at
// the picture every half hour or so and acts on what he could have observed by then, so a later
// decision by the player never changes an earlier outcome; and everything that lasts (a closure,
// an outage, camouflage, a patrol) is an effect in force from one time to another.
import {km, bearing, destination, toward, roll, dtg, pct, lookAngles} from './geo.js';
import {engagement, explainEngagement, ingressRisk, hourlyRisk, dazzle, jam, pctChange, explainDazzle, explainJam, readinessOf, MASK_MIN_EL} from './threat.js';
import {passesFor, isSatellite, isAircraft, satelliteLook, aircraftLook, tierOf, niirs, supportOf, isRadar, carries, carriesCamera, carriesRadar, sensorsOf,
  sensorFor, modeOptions, MODE_TEXT} from './sensors.js';
import {deployPicket, positioned} from './red-patrols.js';
import {scoutPosition} from './red-sky.js';
import {createRedWatch} from './red-watch.js';
import {commandOrders,createRedCommand,family} from './red-command.js';
import {reroute} from './maritime-routes.js';
import {decide, estimate} from './red-commander.js';
import {redSelection, applyWhiteMessages} from './agent-cells.js';
import {ruleInject, ruleExtension, rulingFields, rulingText} from './white-cases.js';
import {cloudFraction, cflos, severe, metocBrief} from './weather-field.js';
import {challengingPatrol} from './intercept.js';
import {positionAt} from './timeline.js';
import {tracksLive, isMoving, aimer, aimPoint, fixesAt, reportText, searchReachKm, movingPart, withParts} from './tracks.js';
import {makeCrews, crewAt, searchAt, holdAt, searchSensor, SENSOR_WORDS} from './crew.js';
import {lawOf, climbHeight, secondsToCruise, homeHeight} from './climb.js';
import {runwaySlot} from './blue-traffic.js';
import {dispatchInvestigation} from './air-reports.js';
import {FLIGHT, flightAt, projectedDeparture, earlyCircuit} from './blue-flight.js';
import {recordFinding, sequenceOf, shotAt} from './worksheets.js';
export {fixesAtFinding} from './worksheets.js';

export const STEP = 60;
const AIRBORNE = new Set(['transit', 'station', 'hold', 'holding', 'rtb']);
const HOLD_RADIUS_KM = 18;
// A site can be ordered against a pass only with real geometry: at least this share of its full effect.
const COUNTER_MIN = .2;
const first = (items, test) => (items || []).find(test);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');

const HOUR = 3600;
const between = (band, u) => band[0] + (band[1] - band[0]) * u;
const minutes = seconds => 60 * Math.round(seconds / 60);
// A length of time in words: "3 h 10 min", "45 min", "4 h".
export const span = seconds => { const m = Math.round(seconds / 60), h = Math.floor(m / 60); return h && m % 60 ? `${h} h ${m % 60} min` : h ? `${h} h` : `${m} min`; };

// ---------------------------------------------------------------- effects in force
// Everything that lasts is an effect: {kind, target, from, until, ...}. The kinds:
//   ccd          camouflage, concealment and deception over a sector
//   denied       airspace over a sector closed to ISR aircraft        closeDenied  close orbits over a sector prohibited
//   satDown      a satellite unavailable for imaging                  downlink     a satellite's downlink jammed
//   comms        a reporting channel down                             system       an air-defence system moved forward
//   baseClosed   an airfield closed                                   nmc          an aircraft not mission-capable
//   ped          the radar exploitation cell backlogged               surge        a vendor's priority offer
//   recon        an OPFOR reconnaissance aircraft off an airfield
// `effectsAt(sim, t)` is what is in force at time t: for each kind a Map from the target to the effect (the one
// that lasts longest, where two overlap), `systems` the systems themselves and `ped` the backlog or null. The
// day is cut at every time an effect begins or ends and each piece is worked out once.
const KINDS = ['ccd', 'denied', 'closeDenied', 'satDown', 'downlink', 'comms', 'baseClosed', 'nmc', 'surge', 'recon'];
function inForce(list, t) {
  const fx = Object.fromEntries(KINDS.map(k => [k, new Map()]));
  fx.systems = []; fx.ped = null;
  for (const e of list) {
    if (e.from > t || e.until <= t) continue;
    if (e.kind === 'system') fx.systems.push(e.system);
    else if (e.kind === 'ped') { if (!fx.ped || e.until > fx.ped.until) fx.ped = e; }
    else { const held = fx[e.kind].get(e.target); if (!held || e.until > held.until) fx[e.kind].set(e.target, e); }
  }
  return fx;
}
export function effectsAt(sim, t) {
  if (!sim.done) return inForce(sim.effects, t);          // a watch still being worked out: nothing is kept
  if (!sim.cuts) {
    sim.cuts = [...new Set([-Infinity, ...sim.effects.flatMap(e => [e.from, e.until])])].sort((a, b) => a - b);
    sim.pieces = new Array(sim.cuts.length);
  }
  let lo = 0, hi = sim.cuts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sim.cuts[mid] <= t) lo = mid; else hi = mid - 1; }
  return sim.pieces[lo] ||= inForce(sim.effects, sim.cuts[lo] === -Infinity ? Math.min(t, (sim.cuts[1] ?? t + 1) - 1) : sim.cuts[lo]);
}

// The Red commander's stage at time t: he passes from shaping to blinding and from blinding to denying at
// hours of his own, drawn by the seed inside the bands the exercise gives (meta.red.stages).
export function redStages(world) {
  const bands = world.meta.red.stages;
  return {blind: minutes(between(bands.blind, roll(world.seed, 'red:stage:blind')) * HOUR), deny: minutes(between(bands.deny, roll(world.seed, 'red:stage:deny')) * HOUR)};
}
export function redStageAt(world, t) {
  const at = redStages(world), stages = world.doctrine.stages;
  return t < at.blind ? stages[0] : t < at.deny ? stages[1] : stages[2];
}
// How many times a sector's air defences have been alerted by time t. An ISR aircraft detected in the sector
// raises their state `alert_after` hours later; one that stays, or others that follow within `alert_every`
// hours of the detection that raised it, are the same alert.
export function alertsAt(world, sim, sector, t, times = null) {
  const tempo = world.meta.red;
  let last = -Infinity, n = 0;
  for (const d of sim.detections) {
    if (d.sector !== sector || d.t < last + tempo.alert_every * HOUR) continue;
    last = d.t;
    const raised=d.t + tempo.alert_after * HOUR;
    if (raised <= t) {
      n++;
      if (times) times[n-1]=Math.min(times[n-1]??Infinity,raised);
    }
  }
  return n;
}

// Where an aircraft holds for a requirement: a close orbit round the target, or for a stand-off
// sensor an orbit outside the sector's defended ring on the side it arrives from. The target of a
// requirement whose subject is under way is the analyst's estimate at time t, so the orbit goes with it.
export function stationFor(world, asset, from, pir, profileName, t = 0) {
  const profile = asset.profiles[profileName], target = aimPoint(pir, t);
  if (profileName === 'close') return {centre: {lat: target.lat, lon: target.lon}, radius: profile.orbit_km, profile: profileName};
  const sector = world.sectors[pir.sector], side = asset.holding || asset.home;
  const out = sector.ring_km ? Math.min(sector.ring_km + 40, Math.max(0, km(sector, side) - 20)) : 70;
  let centre = toward(sector, side, out);
  // the sensor must still reach the target from there
  if (km(centre, target) > profile.range_km * .9) centre = toward(target, side, profile.range_km * .88);
  return {centre, radius: HOLD_RADIUS_KM, profile: profileName};
}

// Join the near edge even when a retask places the aircraft inside
// its new orbit. Clamping to its current position would freeze it there,
// then jump out to the rim on the first circular leg.
function orbitEntry(from, station = from) {
  return destination(station.centre, bearing(station.centre, from), station.radius);
}

// Plan to the same estimated position in the tasking preview and the
// fuel check. Use only reports received by the decision time, even when
// the launch is queued or the next airborne leg begins later.
function approachPlan(world, asset, from, pir, profile, t, start, project = true) {
  let aimed = pir, station = stationFor(world, asset, from, pir, profile, t);
  const distanceTo = orbit => {
    const offset = km(from, orbit.centre) - orbit.radius;
    return project ? Math.abs(offset) : Math.max(0, offset);
  };
  if (project && pir.aim) {
    const arrival = start + distanceTo(station) / asset.speed_kmh * HOUR;
    const ahead = pir.aim(Math.min(arrival, world.duration), t);
    aimed = {...pir, aim: () => ahead};
    station = stationFor(world, asset, from, aimed, profile, t);
  }
  const distance = distanceTo(station);
  return {aimed, station, distance, eta: start + distance / asset.speed_kmh * HOUR};
}

// Every minute airborne costs a minute of cruise endurance, including
// holding and search. Only a fresh runway release starts a new budget.
const RESERVE = 600, APPROACH = 300; // ten minutes in hand and five for runway sequencing
const homeSeconds = (asset, from) => km(from, asset.home) / asset.speed_kmh * 3600;
// A null launch time on the two opening patrols means the flight from
// Andersen to their holding orbit took place before the watch began.
export function fuelLimit(asset, launchedAt, from) {
  const start = launchedAt ?? (asset.holding ? -homeSeconds(asset, asset.holding) : null);
  if (start == null || !asset.endurance_hours) return null;
  const descent = (from.alt ?? 0) * 1000 / (asset.climb?.fastest_mps || Infinity);
  return start + asset.endurance_hours * HOUR - Math.max(homeSeconds(asset, from), descent) - RESERVE - APPROACH;
}

// Budget for the far side of the orbit and at least one simulation step on
// station. The estimate and the final dispatch check share the same rules.
function orbitFuel(asset, launchedAt, station, eta) {
  const limit = fuelLimit(asset, launchedAt, station.centre);
  if (limit == null) return null;
  const leave = limit - station.radius / asset.speed_kmh * HOUR;
  return {leave, seconds: leave - eta >= STEP ? leave - eta : 0, hours: asset.endurance_hours};
}

function systemsFor(world, fx, sim, t) {
  const all = [...world.threats, ...(fx?.systems || [])];
  return sim?.redWatch ? all.map(s => positioned(sim,s,t)) : all;
}

// OPFOR's willingness to fire on an uncrewed aircraft tightens as the crisis deepens: the exercise gives its
// multiple at intervals through the day (meta.posture, every meta.posture_hours), and it rises evenly between.
export function postureAt(world, t) {
  const posture = world.meta.posture, x = Math.max(0, t / ((world.meta.posture_hours || 6) * HOUR)), i = Math.min(posture.length - 1, Math.floor(x));
  const next = posture[Math.min(posture.length - 1, i + 1)];
  return posture[i] + (next - posture[i]) * Math.min(1, x - i);
}
function willingness(world, pir, t) {
  return Math.min(.95, world.sectors[pir.sector].willingness * postureAt(world, t));
}

// The engagement risk an aircraft takes holding this station for six hours from time t, with its arithmetic.
export function stationRisk(world, sim, asset, pir, station, t, profileName = station.profile, fx = effectsAt(sim, t)) {
  const warned = fx.recon.has(asset.home.id);
  const alerts = alertsAt(world, sim, pir.sector, t) + (warned ? 1 : 0);
  const e = engagement(systemsFor(world, fx, sim, t), station.centre, willingness(world, pir, t), asset.susceptibility, alerts);
  return {...e, alerts, warned, why: explainEngagement(e), ingress: ingressRisk(e.p), hourly: hourlyRisk(e.p),
    killShare: profileName === 'close' ? asset.close_kill_share ?? asset.kill_share : asset.kill_share};
}

// Every pass of every imaging satellite over every sector as the Red commander can work it out beforehand: the
// orbit, the daylight, his own weather and the sensor's published resolution, and which of his sites could act
// against it. None of it depends on what the player does, so it is worked out once for an exercise.
const passThreats = new WeakMap();
function threatsOf(world, sat, s, legacy) {
  let all = passThreats.get(world);
  if (!all) passThreats.set(world, all = new Map());
  const key = sat.id + ':' + s.id + ':' + legacy;
  if (all.has(key)) return all.get(key);
  const optical = sat.sensor === 'EO', rows = [];
  for (const x of passesFor(world, sat, s, legacy)) {
    const look = satelliteLook(world, sat, s, x.tca);
    if (!look.ok || look.dark) continue;
    const clear = optical ? cflos(cloudFraction(world.weather, s.lat, s.lon, x.tca / 3600), look.elevation, world.weather.cloud_aspect) : 1;
    // a radar identifies at any of these resolutions and can do no more, so sharpness counts for little;
    // a camera's sharpness decides whether it can classify or target
    const tier = tierOf(look.gsd), sharp = (optical ? {very_high: 1.1, high: 1, medium: .85} : {very_high: 1, high: 1, medium: .95})[tier] || .6;
    // Imagery is a threat only if it can be read and reported before the movements complete: a pass in the
    // last hours, or a commercial image still in delivery at the end, is not.
    const delivery = sat.national ? 0 : world.meta.commercial_latency_hours * 3600;
    const useful = Math.max(.25, Math.min(1, (world.duration - x.end - delivery) / (3 * 3600)));
    const threat = sharp * (optical ? .3 + .7 * clear : 1) * useful;
    // the site that could act against this pass: a laser near the sensor's line of sight, or a jammer near the scene
    const reach = optical ? dazzle(world.asat, s, positionAt(sat.route, x.tca)) : jam(world.asat, s), site = reach.parts[0];
    const share = site ? site.p / site.siteP : 0;
    const counter = share >= COUNTER_MIN ? {site: site.id, name: site.name, p: site.p, share: Math.round(share * 100) / 100} : null;
    rows.push({x, look, clear, threat, counter, useful});
  }
  all.set(key, rows);
  return rows;
}

// The times at which the Red commander looks at the picture: the first some minutes into the watch, each of the
// rest some minutes after the last, drawn by the seed (meta.red.first_review and meta.red.review, in minutes).
export function redReviews(world) {
  const tempo = world.meta.red, out = [];
  let when = minutes(between(tempo.first_review, roll(world.seed, 'red:review:0')) * 60);
  for (let k = 1; when < world.duration; k++) { out.push(when); when += minutes(between(tempo.review, roll(world.seed, `red:review:${k}`)) * 60); }
  return out;
}

const NUMBER = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const hoursText = h => `${NUMBER[h] ?? h} hour${h === 1 ? '' : 's'}`;

export function simulate(world, log = {}) {
  const seed = world.seed, duration = world.duration, tempo = world.meta.red;
  const orders = [...(log.orders || [])].sort((a, b) => a.t - b.t);
  const reports = [...(log.reports || [])].sort((a, b) => a.t - b.t);
  const escalations = [...(log.escalations || [])].sort((a, b) => a.t - b.t);
  const asked = world.pirs.map(p => ({...p, baseDeadline: p.deadline, changes: []}));
  // The targets of the watch: each requirement and, after a requirement in two parts, its moving part as a target
  // of its own (tracks.js). `sim.pirs` is all of them; a moving part names its requirement in `of`.
  const pirs = withParts(world, asked);
  const pirById = new Map(pirs.map(p => [p.id, p]));
  // A requirement whose subject is under way is addressed through the analyst's estimate of it: `aim(t)` is
  // where the reports received and the fixes marked by time t put it. Everything below that points at a
  // target (orbits, accesses, looks, weather, risk) goes through it; a fixed site has none and is itself.
  const fixes = tracksLive(world) ? [...(log.fixes || [])].sort((a, b) => a.t - b.t) : [];
  // An aircraft's crew that finds the subject reports it: `contacts` is those reports, added to as the watch is
  // worked out, and the estimate reads them beside the locating reports and the analyst's fixes.
  for (const p of pirs) if (isMoving(world, p)) { p.contacts = []; p.aim = aimer(p, fixes, p.contacts, world.meta.crew?.contact_km); }
  // effects: everything that lasts, each from one time to another    white: the White Cell's events as applied
  // red: the Red commander's orders, one record each                 reviews: how many times he has looked
  // crew: what each aircraft's crew was doing, in words     searches: the patterns flown     holds: the contacts held
  // contacts: the crews' contact reports                     rejections: what they examined and passed over
  const sim = {effects: [], events: [], red: [], reviews: 0, white: [], detections: [], satOutages: [], runwaySlots: [], diversions: [], aircraft: new Map(), pirs, tips: [], rejected: [], fixes,
    crew: new Map(), searches: [], holds: [], contacts: [], rejections: []};
  const say = (t, kind, title, detail, more = {}) => sim.events.push({id: kind + '-' + sim.events.length, t, side: 'white', kind, title, detail, severity: 'info', ...more});
  const air = new Map();
  for (const asset of world.assets.filter(isAircraft)) {
    const start = asset.route[0], airborne = start.alt > 0;
    // (`climb`: the time and height the climb it is on began from; `homing`: the time and height it turned for home)
    air.set(asset.id, {asset, phase: airborne ? 'holding' : 'parked', lat: start.lat, lon: start.lon, alt: start.alt, climb: airborne ? {t: 0, km: start.alt} : null, homing: null,
      centre: airborne ? {lat: start.lat, lon: start.lon} : null, radius: HOLD_RADIUS_KM, angle: 0, profile: airborne ? 'standoff' : 'close',
      readyAt: 0, order: null, pir: null, route: [], timeline: [], checks: 0, nextCheck: Infinity, sorties: 0, detected: new Map()});
  }
  // Watches before the observation model retain their original decisions.
  // Version 1 also retains its satellite schedule and scout commitments.
  const legacyWatch = log.v === 1 && !(log.redWatch >= 2);
  if (legacyWatch) sim.legacyWatch = true;
  const command = log.command === 1 ? createRedCommand(log.commandSeed ?? seed) : null;
  const watch = !command && log.v === 1 && !log.redWatch ? null : createRedWatch(world, legacyWatch, command);
  if (watch) sim.redWatch = watch.state;
  // These are decisions recorded while operating an aircraft. Older
  // watches and unwatched aircraft continue to use the normal risk model.
  sim.intercepts = log.intercepts || [];
  // The receiving station can notice a transmission, never its subject
  // or contents. A paper courier and an unsent report make no signal.
  const signals = watch && reports.filter(r=>r.channel && r.channel!=='COURIER' && r.action!=='WITHHOLD')
    .map(r=>({channel:r.channel,t:r.t+300}));
  const redHistory = [];
  let orderIndex = 0, escalationIndex = 0, fixIndex = 0;

  // What is in force now. An effect is added with its times; `fx` is worked out again whenever one is added,
  // begins or ends. Things that are to happen at a time of their own (a White Cell event, one of Red's looks,
  // a measure coming into force) wait on the agenda and are run, in the order they were put there, at the
  // first minute that reaches them.
  let fx = inForce([], 0), stale = false, nextEdge = Infinity;
  const effect = (kind, target, from, until, more = {}) => { const e = {kind, target, from, until, ...more}; sim.effects.push(e); stale = true; return e; };
  const refresh = t => {
    fx = inForce(sim.effects, t); nextEdge = Infinity; stale = false;
    for (const e of sim.effects) { const edge = e.from > t ? e.from : e.until > t ? e.until : Infinity; if (edge < nextEdge) nextEdge = edge; }
  };
  const agenda = [];
  const at = (time, run) => agenda.push({t: time, run});

  const mark = (ac, t) => {
    const last = ac.timeline.at(-1), pir = ac.pir?.id || null, order = ac.order?.id || null;
    if (last && last.phase === ac.phase && last.pir === pir && last.profile === ac.profile &&
        last.order === order && last.readyAt === ac.readyAt && last.damaged === !!ac.damaged &&
        !!last.fuelReturn === !!ac.fuelReturn) return;
    const row = {t, phase: ac.phase, pir, profile: ac.profile, order,
      readyAt: ac.readyAt, eta: ac.eta ?? null, damaged: !!ac.damaged, launchedAt: ac.launchedAt ?? null,
      ...(ac.fuelReturn && {fuelReturn: true}),
      ...(!legacyWatch && ac.phase === 'rtb' && ac.abort && {aborted: true}),
      ...(ac.phase === 'queued' && {launchAt: ac.slot.at, runway: ac.slot.runway, queueFor: ac.slot.queueFor})};
    ac.timeline.push(row);
  };
  const sample = (ac, t) => {
    const last = ac.route.at(-1);
    if (last && last.t === t) Object.assign(last, {lat: ac.lat, lon: ac.lon, alt: ac.alt});
    else ac.route.push({t, lat: ac.lat, lon: ac.lon, alt: ac.alt});
  };
  const riskText = (sector, system, t) => {
    // what a new system does to the risk for a Reaper over the sector and for a stand-off aircraft outside it
    const probe = world.pirs.find(p => p.sector === sector) || {sector, ...world.sectors[sector]};
    const reaper = world.assets.find(a => a.profiles.close && !a.profiles.standoff), hale = world.assets.find(a => a.profiles.standoff);
    const will = willingness(world, probe, t);
    const where = (asset, profile) => stationFor(world, asset, asset.holding || asset.home, {...probe, lat: world.sectors[sector].lat, lon: world.sectors[sector].lon}, profile).centre;
    const before = systemsFor(world, {systems: fx.systems.filter(s => s !== system)}, sim, t), after = [...before, positioned(sim,system,t)];
    const change = (asset, profile) => asset ? pctChange(engagement(before, where(asset, profile), will, asset.susceptibility).p,
      engagement(after, where(asset, profile), will, asset.susceptibility).p) : 'not applicable';
    return {risk_change: change(reaper, 'close'), standoff_change: change(hale, 'standoff')};
  };

  // What the Red commander could observe at time t, in the time form of the snapshot (red-commander.js).
  function redSnapshot(t) {
    const obs = [], stamp = dtg(t).replace(/\D/g, '');
    const add = (kind, row) => obs.push({obs_id: `OBS-${stamp}-${String(obs.length + 1).padStart(2, '0')}`, kind, ...row});
    const sectors = Object.values(world.sectors).sort((a, b) => a.id < b.id ? -1 : 1);
    for (const s of sectors) if (s.defended) add('own_sector', {sector: s.id, name: s.name});
    // Red knows its own programme: where its sensitive movements are, and which are under way now (from
    // `lead` hours before the adversary could ask about one until it completes).
    const mine = {}, now = {};
    for (const q of world.pirs) {
      mine[q.sector] = Math.min(mine[q.sector] ?? 9, q.priority);
      if (t >= q.issued - tempo.lead * HOUR && q.deadline > t) now[q.sector] = Math.min(now[q.sector] ?? 9, q.priority);
    }
    for (const id of Object.keys(mine).sort()) add('own_activity', {sector: id, name: world.sectors[id].name, active: id in now,
      sensitivity: (id in now ? now[id] : mine[id]) === 1 && (id in now || !Object.keys(now).length) ? 'high' : 'routine',
      note: 'own force activity that higher command wants concealed'});
    const bases = [...new Set(world.assets.filter(isAircraft).map(a => a.home.id))].sort();
    // how near each airfield is to the activity now under way: the nearer, the more its sorties matter
    const live = Object.keys(now).length ? Object.keys(now) : Object.keys(mine);
    for (const b of bases) add('known_airfield', {base: b, name: world.bases[b].name,
      nearness: Math.round(Math.max(0, ...live.map(id => 1 - km(world.bases[b], world.sectors[id]) / 3500)) * 100) / 100});
    if (watch) watch.observe(t, add);
    else for (const b of [...fx.recon.keys()].sort()) {
      const ready = [...air.values()].filter(ac => ac.asset.home.id === b && ac.phase === 'parked' && ac.readyAt <= t);
      const reach = sectors.filter(s => ready.some(ac => km(ac.asset.home, s) <= ac.asset.speed_kmh * 5)).map(s => s.id);
      add('base_recon', {base: b, name: world.bases[b].name, ready: ready.map(ac => ac.asset.roster.type.split(' (')[0]).sort(), reach});
    }
    // Each satellite's most threatening pass over each sector in the hours he plans ahead. He cannot know
    // whether the pass will be used. A pass too near to act against, or by a satellite he has already
    // knocked out, is left off.
    const passes = [], soonest = t + tempo.warning * 60, latest = t + tempo.horizon * HOUR;
    for (const sat of world.satellites.filter(isSatellite)) for (const s of sectors) {
      let best = null, count = 0;
      for (const row of threatsOf(world, sat, s, legacyWatch)) {
        const x = row.x;
        if (x.start < soonest || x.start >= latest) continue;
        if (sim.satOutages.some(o => o.sat === sat.id && x.start > o.passEnd && x.start < o.until)) continue;
        count++;
        if (!best || row.threat > best.threat + 1e-9) best = row;
      }
      if (best) passes.push({asset: sat.id, asset_type: sat.type, sector: s.id, time: dtg(best.x.start), sensor: sat.sensor, camera: carriesCamera(sat), radar: carriesRadar(sat),
        national: !!sat.national, start: best.x.start, end: best.x.end, elevation: Math.round(best.look.elevation), gsd: Math.round(best.look.gsd * 100) / 100,
        clear: Math.round(best.clear * 100) / 100, threat: Math.round(best.threat * 1000) / 1000, useful: Math.round(best.useful * 100) / 100,
        passes: count, counter: best.counter,
        note: 'public orbital geometry; tasking unknown'});
    }
    for (const row of passes.sort((a, b) => a.start - b.start || (a.asset < b.asset ? -1 : 1))) add('public_pass', row);
    // a detection reaches him, as something he can act on, some hours after his radars make it
    if (!watch) for (const d of sim.detections) if (d.noticed <= t && world.sectors[d.sector].defended)
      add('aircraft_detection', {asset_type: d.type, sector: d.sector, t_detected: d.t, time: dtg(d.t), camera: d.camera, radar: d.radar});
    add('known_infrastructure', {channel: 'PRIMARY'});
    const heard = watch ? signals.filter(r=>r.t<=t) : reports.filter(r=>r.t<t && r.channel && r.action!=='WITHHOLD');
    for (const ch of [...new Set(heard.map(r => r.channel))].sort())
      add('comms_observed', {channel: ch});
    // He listens to both links, so he knows when one has fallen silent (weather, an outage, his own doing).
    for (const id of [...fx.comms.keys()].sort()) add('link_silent', {channel: id, name: world.comms.channels[id]?.name || id});
    for (const h of redHistory) {
      add('own_history', {action: h.action, target: h.target, t_used: h.t_used, until: h.until});
      if (t < h.until) add('own_measure', {action: h.action, target: h.target, state: t < h.from ? 'preparing' : 'in force', from: h.from, until: h.until,
        ...(command ? {sortie:h.sortie,scoutType:h.scoutType} : {})});
    }
    return {t, stage: redStageAt(world, t).key, end: duration, tempo, capacity: world.meta.red_capacity, budget: 1, seed:command?.seed ?? seed, observations: obs, command:!!command};
  }

  // One order of the Red commander's, given at time t. The measure comes into force after its reaction time
  // and holds for its duration, both drawn by the seed inside the bands the exercise gives for that measure;
  // an interruption is ordered against one pass and happens on it.
  function applyRed(t, snapshot, m) {
    if (command && m.type === 'HOLD')
      return {...m,ordered:t,from:t,until:t,effect:'No new commitment.'};
    if (command && m.type === 'REROUTE') {
      const result=reroute(world,sim,t,m);
      if (!result) return;
      redHistory.push({action:m.type,target:m.target,t_used:t,from:result.from,until:result.until});
      return {...m,...result,ordered:t};
    }
    const action = command ? family(m) : m.type;
    const n = redHistory.length + 1, source = snapshot.observations.find(o => o.obs_id === m.provenance), spec = tempo.measures[action];
    const draw = name => minutes(between(spec[name], roll(seed, `red:${n}:${action}:${m.target}:${name}`)) * HOUR);
    let from = spec ? t + draw('ready') : source.start, until = spec ? from + draw('hours') : source.end;
    if (command && m.type === 'FIGHTER_RETASK') {
      const prior = redHistory.find(h=>h.sortie === m.relieves && h.until>t);
      const old = sim.effects.find(e=>e.system?.sortie === m.relieves);
      if (!prior || !old) return;
      from=t+m.travel;
      until=prior.until;
      old.system.until=old.until=prior.until=t;
      stale=true;
    }
    const row = {...m, label: m.label ?? world.doctrine.moves[action].label, effect: '', ordered: t, from, until};
    const past = {action, target: m.target, t_used: t, from, until};
    const window = `from ${dtg(from)} until ${dtg(until)}`;
    if (action === 'DECEPTION') { effect('ccd', m.target, from, until); row.effect = `${command ? 'Decoys and camouflage' : 'Camouflage, concealment and deception'} over ${world.sectors[m.target].name} ${window}.`; }
    else if (action === 'DOWNLINK_DEGRADATION') { effect('downlink', m.target, from, until); row.effect = `${m.target} downlink jammed ${window}.`; }
    else if (action === 'SAT_INTERRUPTION') {
      const sat = world.satellites.find(s => s.id === m.target);
      const back = Math.min(duration, source.start + world.meta.sat_disable_hours * 3600);
      const by = source.counter;
      sim.satOutages.push({sat: m.target, kind: sat.sensor === 'EO' ? 'dazzle' : 'jam', from: source.start, passEnd: source.end, until: back, sector: source.sector,
        site: by?.site || null, siteName: by?.name || null});
      row.effect = `${m.target} ${sat.sensor === 'EO' ? 'dazzled' : 'jammed'} on its ${dtg(source.start)} pass${by ? ' by the ' + by.name : ''}; payload offline until ${dtg(back)}.`;
      const story = first(world.narratives.SAT_INTERRUPTION?.[sat.sensor], x => x.fx === (sat.sensor === 'EO' ? 'dazzle' : 'jam'));
      say(source.end, 'sat_interrupted', `${sat.name} · payload offline`, `Unavailable until ${dtg(back)}.\n${story?.text || ''}`.trim(),
        {severity: 'major', asset: sat.id, end: back, site: by?.site || null});
    } else if (action === 'COMMS_DISRUPTION') {
      const ch = world.comms.channels[m.target], stories = ch.disruptions || [];
      const story = stories[Math.floor(roll(seed, `comms:${n}:${m.target}`) * stories.length)] || {title: 'Channel disrupted', how: '', effect: '', restore: ''};
      row.effect = `${ch.name} down ${window}: ${story.title}.`;
      // He means to thin the reporting, not to silence the headquarters: if another link has fallen silent by
      // the time his own cut is ready, it is called off.
      at(from, now => {
        if (fx.comms.size) { past.until = row.until = now; row.calledOff = true; row.effect = `Called off at ${dtg(now)}: another of the adversary's links had already fallen silent.`; return; }
        effect('comms', m.target, from, until, {...story, source: 'red'});
        say(now, 'comms_down', `J6: ${ch.name} down`, `${story.title}. Down until ${dtg(until)}.\n${story.how} ${story.effect}`,
          {severity: 'major', channel: m.target, end: until});
      });
    } else if (action === 'AIRBORNE_DENIAL') {
      effect('denied', m.target, from, until);
      const stories = world.narratives.AIRBORNE_DENIAL || [], story = stories[Math.floor(roll(seed, `deny:${n}:${m.target}`) * stories.length)];
      row.effect = `Airspace over ${world.sectors[m.target].name} closed to ISR aircraft ${window}.`;
      say(from, 'airspace_closed', `J2: air-defence closure over ${world.sectors[m.target].name}`,
        `Aircraft orbits for ${world.sectors[m.target].name} denied until ${dtg(until)}. Satellites unaffected.\n${story?.text || ''}`.trim(),
        {severity: 'major', sector: m.target, end: until});
    } else if (action === 'UAS_RECON') {
      effect('recon', m.target, from, until, {scout: 'SCOUT-' + n});
      const type = m.scout ?? (world.bases[m.target].hosts?.includes('MALE') && n % 2 ? 'MALE' : 'HALE');
      if (watch) {
        past.scout = 'SCOUT-' + n;
        if (command) past.scoutType = type;
        watch.launch(type, m.target, from, until, t, past.scout);
        row.scout = type;
      }
      row.effect = `Reconnaissance aircraft on station off ${world.bases[m.target].name} ${window}.`;
      say(from, 'counter_recon', `J2: OPFOR reconnaissance UAS off ${world.bases[m.target].name}`,
        watch ? `A ${type} scout is circling near the field. Flight line activity may be visible through gaps in the clouds until about ${dtg(until)}.` :
        `PLA WZ-7 on orbit until about ${dtg(until)}. Air defences at raised alert against sorties from this base.\nThe WZ-7, a high-altitude, long-endurance (HALE) reconnaissance UAS, has line of sight to the flight line. ` +
        `Assess OPFOR is observing aircraft readiness at that base.`,
        {severity: 'moderate', base: m.target, end: until, scout: 'SCOUT-' + n});
    } else {
      const key = {FIGHTER_CAP: 'CAP', SAM_REDEPLOY: 'SAM_MOVE', SURFACE_PICKET: 'PICKET'}[action], kit = world.event_systems[key];
      if (!kit) return;
      const sector = world.sectors[m.target];
      const system = {id: `${key}-${m.target}-${n}`, name: kit.name, kind: kit.kind, range_km: kit.range_km, pk: kit.pk,
        readiness: kit.readiness, lat: sector.lat + (kit.dlat || 0), lon: sector.lon + (kit.dlon || 0), event: true, sector: m.target, from, until};
      if (watch && key === 'CAP') {
        system.sortie = watch.scramble(system,t,m);
        if (command) past.sortie=system.sortie;
        row.sortie = system.sortie;
      }
      if (watch && key === 'PICKET') {
        system.patrol = deployPicket(watch.state.fleet,m.target,t,from,until,m.provenance);
        if (!system.patrol) return;
        row.patrol = system.patrol;
      }
      row.effect = `${kit.name} at ${sector.name} ${window}.`;
      // the adversary sees it arrive, and what it does to the risk is worked out as things stand when it does
      at(from, now => {
        const change = riskText(m.target, system, now);
        effect('system', m.target, from, until, {system});
        say(now, 'threat', kit.title, `${kit.name} at ${sector.name} until about ${dtg(until)}. Engagement risk: close orbit ${change.risk_change}; stand-off ${change.standoff_change}.\n` + capital(fill(kit.text, {sector: sector.name, until: dtg(until), ...change})), {severity: 'major', sector: m.target, end: until});
      });
    }
    redHistory.push(past);
    return row;
  }
  function review(t,trigger) {
    sim.reviews++;
    const snapshot = redSnapshot(t);
    const choices = command
      ? commandOrders(command,world,sim,log,snapshot,trigger,(legal,context)=>redSelection(sim,log,t,legal,context))
      : decide(world.doctrine, snapshot, legal => redSelection(sim, log, t, legal));
    const moves = choices.map(m=>applyRed(t,snapshot,m)).filter(Boolean);
    if (moves.length) sim.red.push({t,n:sim.red.length+1,stage:snapshot.stage,estimate:estimate(world.doctrine,snapshot),
      moves,observations:snapshot.observations.length,...(command ? {trigger,plan:command.plan} : {})});
  }

  // Eligibility and hard limits belong to the simulation. The White Cell
  // can select a different eligible recipient or defer once. Delayed events
  // must pass eligibility again and cannot trigger a second paid decision.
  function white(ev, t, delayed = null) {
    const eff = ev.effect, c = ev.candidates, until = t + ev.duration, values = {until: dtg(until)};
    let ok = true, decision = delayed;
    const select = (items = [''], eligible = () => true) => {
      if (log.command !== 1 || delayed) return first(items, eligible);
      const later = t + 1800;
      decision = ruleInject(world, sim, log, t, ev, air, items, eligible, later + LATE_EVENT <= duration ? later : null);
      if (!decision) return null;
      if (decision.ruling === 'defer') {
        at(later, now => white(ev, now, decision));
        say(t, 'white_event', ev.title, decision.label + rulingText(decision), rulingFields(decision));
        return null;
      }
      return decision.option.target;
    };
    if (eff.comms_down) {
      // The White Cell does not take a second link down while one is silent, whoever silenced it: the event
      // waits until that link is restored, and is dropped if that leaves no time for it to matter.
      if (fx.comms.size) {
        const back = Math.max(...[...fx.comms.values()].map(e => e.until));
        if (back + LATE_EVENT <= duration) at(back, now => white(ev, now, delayed));
        return;
      }
      if (select() === null) return;
      const ch = world.comms.channels[eff.comms_down];
      effect('comms', eff.comms_down, t, until, {title: ev.title, how: '', effect: '', restore: '', source: 'white', cause: eff.cause});
      values.channel = ch.name.toLowerCase();
    } else if (eff.asset_down?.kind === 'sat') {
      const id = select(c.assets, a => !fx.satDown.has(a) && !sim.satOutages.some(o => o.sat === a && o.until > t));
      const sat = world.satellites.find(s => s.id === id);
      if (sat) { effect('satDown', id, t, until, {why: eff.asset_down.why}); Object.assign(values, {asset: sat.name, asset_type: sat.type}); }
      ok = !!sat;
    } else if (eff.asset_down?.kind === 'air') {
      const id = select(c.assets, a => air.get(a)?.phase === 'parked' && air.get(a).readyAt <= t);
      if (id) { const ac = air.get(id); effect('nmc', id, t, until); ac.readyAt = until; Object.assign(values, {asset: ac.asset.name, asset_type: ac.asset.roster.type}); }
      ok = !!id;
    } else if (eff.base_closed) {
      const id = select(c.bases, b => !fx.baseClosed.has(b) && [...air.values()].some(ac => ac.asset.home.id === b && ac.phase !== 'lost'));
      if (id) { effect('baseClosed', id, t, until); values.base = world.bases[id].name; }
      ok = !!id;
    } else if (eff.latency?.vendor_pick) {
      const id = select(c.assets, a => world.satellites.some(s => s.id === a));
      const sat = world.satellites.find(s => s.id === id);
      if (sat) { effect('surge', sat.id, t, until); Object.assign(values, {asset: sat.name, asset_type: sat.type, latency: hoursText(world.meta.surge_latency_hours)}); }
      ok = !!sat;
    } else if (eff.latency) {
      if (select() === null) return;
      effect('ped', 'SAR', t, until, {delay: ev.delay}); values.delay = span(ev.delay);
    }
    else if ('deadline_shift' in eff) {
      // the brief moves forward: an open requirement with no report yet, and one that is still answerable afterwards
      const left = world.meta.brief_leaves_hours * HOUR;
      const pir = pirById.get(select(c.pirs, id => { const q = pirById.get(id); return q.issued <= t && q.deadline - ev.shift >= t + left && !reports.some(r => r.pir === id && r.t < t && r.action !== 'ESCALATE'); }));
      if (pir) { pir.deadline -= ev.shift; pir.changes.push({t, deadline: pir.deadline, why: 'brief'}); Object.assign(values, {pir: pir.id, deadline: dtg(pir.deadline)}); }
      ok = !!pir;
    } else if (eff.close_denied) {
      const id = select(c.sectors, s => world.sectors[s]);
      if (!id) return;
      effect('closeDenied', id, t, until); values.sector = world.sectors[id].name;
    } else if (eff.partner_report) {
      const pir = pirById.get(select(c.pirs, id => pirById.get(id).issued <= t && pirById.get(id).deadline > t));
      if (pir) { sim.tips.push({t, pir: pir.id, text: eff.partner_report}); Object.assign(values, {pir: pir.id, sector: world.sectors[pir.sector].name}); }
      ok = !!pir;
    }
    if (!ok) {
      if (delayed) say(t, 'white_event', ev.title, 'Deferred event cancelled. No eligible recipient remains.', rulingFields(delayed));
      return;
    }
    sim.white.push({...ev, at: t, until: ev.duration ? until : null, values});
    say(t, 'white_event', ev.title, capital(fill(ev.text, values)) + (decision && !delayed ? rulingText(decision) : ''),
      {severity: ev.kind === 'support' ? 'info' : 'moderate', key: ev.key, end: ev.duration ? until : null, tag: ev.tag,
        ...(decision && rulingFields(decision))});
  }

  // The crews: what an aircraft on station for a subject under way does about finding it (crew.js).
  const crews = makeCrews(world, sim, {say, aircraft: () => air.values(),
    risk: (ac, centre, t) => stationRisk(world, sim, ac.asset, ac.pir, {centre, profile: ac.profile}, t, ac.profile, fx).p,
    station: (ac, pir, point, t) => stationFor(world, ac.asset, ac, {...pir, aim: () => point}, ac.profile, t)});

  // Only saved logs carry a version. Older orders predate the runway queue.
  const legacy = o => log.v === 1 && !o.crew && !o.runway;
  sim.legacyTraffic = orders.some(legacy);
  function returnForFuel(ac, t, request) {
    const asset = ac.asset;
    crews.leave(ac, t, 'returning for fuel');
    Object.assign(ac, {phase: 'rtb', fuelReturn: true, nextCheck: Infinity, eta: null});
    const reason = request ? `${request.pir} is beyond remaining round-trip range.` : 'Fuel reserved for the flight home.';
    say(t, 'fuel', `${asset.name} · RTB for fuel`, `${reason} Returning to ${asset.home.name} for ${asset.turnaround_hours} h of refueling and maintenance.`,
      {severity: 'moderate', side: 'blue', asset: asset.id, pir: request?.pir ?? ac.pir?.id, ...(request && {request: request.id})});
  }
  function announceStation(ac, t) {
    const asset = ac.asset;
    say(t, 'on_station', `${asset.name} on station · ${ac.pir.id}`, `${ac.profile === 'close' ? 'Close' : 'Stand-off'} orbit, ${ac.pir.title}.` +
      (ac.pir.aim ? (ac.order.search === false ? ' Holding at datum, no search.' : (ac.pir.reports?.[0]?.kind === 'reckoned' ? ' Searching at reckoned datum.' : ' Searching at datum.')) : ''),
      {side: 'blue', asset: asset.id, pir: ac.pir.id});
    crews.arrive(ac, t);
  }

  function launchOrRetask(ac, o, t) {
    const pir = pirById.get(o.pir), asset = ac.asset;
    if (!pir || !asset.profiles[o.profile] || pir.issued > o.t) return 'unknown requirement';
    if (fx.closeDenied.has(pir.sector) && o.profile === 'close') return 'stand-off restriction';
    if (ac.fuelReturn) return 'returning for fuel';
    if (!legacyWatch && ac.phase === 'rtb' && ac.abort) return TAKEOFF_CANCELLED;
    const parked = ac.phase === 'parked' || ac.phase === 'queued';
    if (parked) {
      if (t < ac.readyAt) return 'not ready';
      if (fx.baseClosed.has(asset.home.id)) return 'airfield closed';
    } else if (!['transit', 'station', 'hold', 'holding', 'rtb'].includes(ac.phase) || ac.damaged) return 'unavailable';
    // Historical orders can divert a visitor, so resolve those slots
    // only after the original fuel test has accepted the order.
    const reserve = () => ac.slot || runwaySlot(world, sim, asset, t, t, STEP, false, legacy(o));
    const slot = parked && !legacyWatch ? reserve() : ac.slot;
    const start = slot?.at ?? t;
    const plan = approachPlan(world, asset, ac, pir, o.profile, t, start, !legacyWatch);
    const fuel = orbitFuel(asset, parked ? start : ac.launchedAt, plan.station, plan.eta);
    if (fuel && !fuel.seconds) {
      if (parked) return 'not enough fuel';
      returnForFuel(ac, t, o);
      return null;
    }
    const station = plan.aimed === pir ? plan.station : stationFor(world, asset, ac, pir, o.profile, t);
    const release = parked ? slot || reserve() : null;
    if (release && !ac.slot) {
      sim.runwaySlots.push(release);
      if (release.at > t) say(t, 'queued', `${asset.name} queued · runway ${release.runway}`,
        `Holding for ${release.queueFor} at ${asset.home.name}. Expected release ${dtg(release.at)}.`, {side: 'blue', asset: asset.id});
    }
    if (release && release.at > t) {
      Object.assign(ac, {phase: 'queued', slot: release, order: o, pir, profile: o.profile, eta: legacyWatch ? release.at + km(ac, toward(station.centre, ac, station.radius)) / asset.speed_kmh * 3600 : plan.eta});
      return null;
    }
    if (ac.landing) ac.landing.cancelled = t;
    ac.landing = ac.slot = null;
    ac.legacy = legacy(o);
    // its height: from the runway on its type's climb; one called back from its way home climbs again from the height it has
    ac.abort = false;
    ac.circuits?.delete(ac.launchedAt);
    if (parked) ac.climb = {t, km: 0};
    else if (ac.phase === 'rtb') ac.climb = {t, km: ac.alt};
    ac.homing = null;
    if (parked) {
      ac.sorties++; ac.launchedAt = t;
      say(t, 'launch', `${asset.name} airborne · ${pir.id}`, `Launched from ${asset.home.name} for ${pir.id}, ${pir.title}.`, {side: 'blue', asset: asset.id, pir: pir.id});
    }
    // Two requirements can share an orbit. Switching the crew's task
    // there doesn't stop the aircraft or restart its exposure clock.
    if (!legacyWatch && ac.phase === 'station' && ac.profile === o.profile &&
        ac.radius === station.radius && km(ac.centre, station.centre) < .001 &&
        Math.abs(km(station.centre, ac) - station.radius) < .001) {
      if (ac.pir === pir && (!pir.aim || (ac.order.search !== false) === (o.search !== false))) return null;
      crews.leave(ac, t, 'sent elsewhere');
      Object.assign(ac, {order: o, pir});
      announceStation(ac, t);
      return null;
    }
    crews.leave(ac, t, 'sent elsewhere');
    Object.assign(ac, {phase: 'transit', order: o, pir, profile: o.profile, centre: station.centre, radius: station.radius,
      entry: legacyWatch ? toward(station.centre, ac, station.radius) : orbitEntry(ac, station), checks: 0, nextCheck: Infinity});
    ac.eta = legacyWatch ? t + km(ac, ac.entry) / asset.speed_kmh * 3600 : plan.eta;
    return null;
  }

  function cancelQueue(ac, t, why) {
    ac.slot.cancelled = t;
    Object.assign(ac, {phase: 'parked', slot: null, order: null, pir: null, eta: null});
    say(t, 'cancelled', `${ac.asset.name} launch cancelled`, `${why}. Remaining at ${ac.asset.home.name}.`, {side: 'blue', asset: ac.asset.id});
  }

  function hit(ac, t, risk, k) {
    const asset = ac.asset, kill = roll(seed, `kill:${ac.exposureOrder}:${k}`) < risk.killShare;
    const sector = world.sectors[ac.pir.sector].name, top = risk.parts[0];
    if (kill) {
      const story = world.narratives.ENGAGED?.[0]?.text || '';
      crews.leave(ac, t, 'shot down');
      Object.assign(ac, {phase: 'lost', lostAt: t, nextCheck: Infinity});
      say(t, 'aircraft_lost', `${asset.name} shot down`, `Shot down over ${sector} by ${top.name} (six-hour risk ${pct(risk.p)}). ` +
        `Airframe lost for the rest of the exercise.\n${story}`, {severity: 'critical', side: 'blue', asset: asset.id, pir: ac.pir.id, risk});
    } else {
      const story = world.narratives.DAMAGED?.[0]?.text || '';
      crews.leave(ac, t, 'damaged');
      Object.assign(ac, {phase: 'rtb', damaged: true, nextCheck: Infinity});
      say(t, 'aircraft_damaged', `${asset.name} mission-killed`, `Damaged over ${sector} by ${top.name} (six-hour risk ${pct(risk.p)}). RTB; ` +
        `${world.meta.repair_hours} h in repair after landing.\n${story}`, {severity: 'critical', side: 'blue', asset: asset.id, pir: ac.pir.id, risk});
    }
  }

  // An aircraft's height at time t where it now is (climb.js): on its climb, and on the way home no higher than a
  // descent that brings it to the runway as it reaches its base.
  function heightOf(ac, t) {
    const law = lawOf(ac.asset), climbing = ac.climb ? climbHeight(law, ac.climb.km, t - ac.climb.t) : ac.alt;
    if (ac.phase !== 'rtb') return climbing;
    ac.homing ||= {t, km: climbing};
    const timed = ac.landing?.queueFor || ac.landing?.circuit;
    const toGo = timed ? ac.landing.at - t : homeSeconds(ac.asset, ac);
    const ceiling = timed ? Math.min(ac.homing.km, climbing) : climbing;
    return homeHeight(law, ceiling, ac.homing.km, t - ac.homing.t, toGo);
  }

  function stepAircraft(ac, t) {
    const asset = ac.asset;
    let move = asset.speed_kmh * STEP / 3600;
    if (ac.phase === 'lost') return;
    if (ac.phase === 'queued' && t >= ac.slot.at) {
      const refused = launchOrRetask(ac, ac.order, t);
      if (refused) cancelQueue(ac, t, capital(refused));
    }
    if (!AIRBORNE.has(ac.phase)) return;
    const sector = ac.pir && world.sectors[ac.pir.sector];
    const limit = ac.phase === 'rtb' ? null : fuelLimit(asset, ac.launchedAt, ac);
    // A minute flying away from home can also add a minute to the return.
    if (limit != null && t + 2 * STEP >= limit) returnForFuel(ac, t);
    // A new report may change the destination on this tick. Use the
    // updated entry for both the diversion check and the flown route.
    if (!legacyWatch && ac.phase === 'transit' && ac.pir?.aim) {
      ac.centre = stationFor(world, asset, ac, ac.pir, ac.profile, t).centre;
      ac.entry = orbitEntry(ac);
    }
    const closure = ac.pir && fx.denied.get(ac.pir.sector), restriction = ac.pir && ac.profile === 'close' && fx.closeDenied.get(ac.pir.sector);
    const barred = !!(closure || restriction);
    // If the orbit is still barred on arrival, divert at the edge of
    // the holding area. Do not fly all the way to the closed station
    // and then spend another minute's movement withdrawing on this tick.
    const until = Math.max(closure?.until || 0, restriction?.until || 0);
    const holdRange = sector && sector.ring_km + 90;
    const divert = !legacyWatch && barred && ac.phase === 'transit' &&
      (km(ac, ac.entry) <= move || (km(ac, sector) <= holdRange && t + km(ac, ac.entry) / move * STEP < until));
    if ((ac.phase === 'station' && barred) || divert) {
      // turned away: withdraw to a hold outside the defended ring until the closure lifts
      crews.leave(ac, t, 'turned away');
      ac.phase = 'hold'; ac.nextCheck = Infinity;
      ac.holdAt = toward(sector, asset.holding || asset.home, holdRange);
      if (!legacyWatch) {
        ac.centre = ac.holdAt;
        ac.radius = HOLD_RADIUS_KM;
        ac.holdAt = destination(ac.centre, bearing(ac.centre, ac), ac.radius);
        ac.eta = null;
      }
      say(t, 'turned_away', `${asset.name} turned away`, closure
        ? `Orbit for ${ac.pir.id} denied by air-defence closure over ${sector.name}. Holding outside the ring until ${dtg(until)}.`
        : `${divert ? 'Diverted before' : 'Withdrew from'} close orbit over ${sector.name} under the J3 stand-off restriction. Holding until ${dtg(until)}.`,
        {severity: 'major', side: 'blue', asset: asset.id, pir: ac.pir.id});
      if (!watch && sector.defended) detect(ac, t);
    } else if (ac.phase === 'hold' && !barred) {
      ac.phase = 'transit';
      if (!legacyWatch) {
        const station = stationFor(world, asset, ac, ac.pir, ac.profile, t);
        ac.centre = station.centre;
        ac.radius = station.radius;
        ac.entry = orbitEntry(ac);
        ac.eta = t + km(ac, ac.entry) / move * STEP;
        say(t, 'resumed', `${asset.name} · hold released`, `Resuming ${ac.pir.id}. Estimated arrival ${dtg(ac.eta)}.`,
          {side:'blue', asset:asset.id, pir:ac.pir.id});
      }
    }
    // On station for a subject under way the crew has a part: it may fly the aircraft along a search pattern or to
    // a contact (`true`), or choose the point the aircraft orbits ('centre'); otherwise the orbit is the estimate's.
    const crewed = ac.phase === 'station' && ac.pir?.aim ? crews.step(ac, t, move) : false;
    if (ac.pir?.aim && !crewed && ((legacyWatch && ac.phase === 'transit') || ac.phase === 'station')) {
      // the orbit is centred on the estimate and goes with it: a little each minute, or a long way at once
      // when a new report or a fix moves the estimate
      const station = stationFor(world, asset, ac, ac.pir, ac.profile, t);
      ac.centre = station.centre;
      if (ac.phase === 'transit') ac.entry = toward(station.centre, ac, station.radius);
    }
    // A null hold waypoint means we have joined the holding orbit.
    const circling = ac.phase === 'hold' && !ac.holdAt;
    if (ac.phase === 'transit' || (ac.phase === 'hold' && !circling) || ac.phase === 'rtb') {
      const goal = ac.phase === 'rtb' ? asset.home : ac.phase === 'hold' ? ac.holdAt : ac.entry, d = km(ac, goal);
      if (ac.phase === 'rtb') {
        // Book the approach when the return begins. Allow for both the distance left
        // and the height still to lose. A very short sortie abandons its takeoff instead.
        if (!ac.landing) {
          const law = lawOf(asset), h = heightOf(ac, t);
          const descent = h > 0 && law.fastest_mps ? h * 1000 / law.fastest_mps : 0;
          const arrival = t + STEP * Math.max(0, Math.ceil(d / move - 1e-8) - 1, Math.ceil(descent / STEP));
          let earliest = arrival;
          if (!legacyWatch && ac.launchedAt != null && !ac.abort && t - ac.launchedAt <= FLIGHT.joinBy + 2 * STEP) {
            const circuit = earlyCircuit(world, asset, ac, ac.launchedAt, t - STEP, ac.pir, sim.pirs);
            if (circuit) {
              (ac.circuits ??= new Map()).set(ac.launchedAt, circuit);
              earliest = Math.max(arrival, ac.launchedAt + FLIGHT.circuit, Math.ceil(circuit.earliest / STEP) * STEP);
            }
          }
          if (ac.launchedAt == null || earliest - ac.launchedAt >= FLIGHT.abandon) {
            ac.landing = runwaySlot(world, sim, asset, t, earliest, STEP, true, ac.legacy);
            if (earliest > arrival) ac.landing.circuit = true;
            sim.runwaySlots.push(ac.landing);
          }
        }
        // On a long return, slow slightly to make the approach. A close recall
        // uses the existing circuit over the field to lose the remaining height.
        if (ac.landing?.queueFor && ac.landing.at - ac.landing.booked > FLIGHT.joinBy && t < ac.landing.at) {
          move = Math.min(move, d * STEP / (ac.landing.at + STEP - t));
        }
      }
      // A return exactly an integer number of legs long must land on its booked
      // minute even if a spherical distance round-trip leaves a tiny remainder.
      if (d > move + (ac.landing && !ac.legacy ? 1e-8 : 0)) Object.assign(ac, toward(ac, goal, move));
      else {
        Object.assign(ac, {lat: goal.lat, lon: goal.lon});
        if (ac.phase === 'rtb' && heightOf(ac, t) > 0) { /* over its base with height still to lose: it comes down over the field */ }
        else if (ac.phase === 'rtb') {
          const repair = ac.damaged;
          Object.assign(ac, {phase: repair ? 'repair' : 'turnaround', landing: null, alt: 0, climb: null, homing: null, pir: null, order: null, launchedAt: null,
            fuelReturn: false, eta: null, readyAt: t + Math.max(repair ? world.meta.repair_hours : 0, asset.turnaround_hours) * HOUR});
          say(t, 'landed', `${asset.name} recovered`, `Landed at ${asset.home.name}; ${repair ? 'repair and refueling' : 'refueling and maintenance'} until ${dtg(ac.readyAt)}.`,
            {side: 'blue', asset: asset.id});
        } else if (ac.phase === 'hold' && !legacyWatch) {
          ac.holdAt = null;
          ac.angle = bearing(ac.centre, ac);
        } else if (ac.phase === 'transit') {
          if (barred) { ac.phase = 'station'; return stepAircraft(ac, t); }
          ac.phase = 'station'; ac.exposureOrder = ac.order.id; ac.arrivedAt = t; ac.angle = bearing(ac.centre, ac); ac.eta = null; ac.ingress = true;
          // Reaching the rim partway through a leg leaves time to start
          // the orbit. Keep the straight and circular pieces separate so
          // an exposure between samples follows the flown distance.
          const last = ac.route.at(-1);
          if (!legacyWatch && last?.t === t - STEP && d < move - .000001) {
            const f = d / move, sweep = (move - d) / ac.radius * 180 / Math.PI;
            last.arc = {centre:ac.centre, radius:ac.radius, start:ac.angle, sweep,
              entry:{lat:ac.lat, lon:ac.lon, fraction:f}};
            ac.angle = (ac.angle + sweep) % 360;
            Object.assign(ac, destination(ac.centre,ac.angle,ac.radius));
          }
          ac.nextCheck = t + 120 + Math.floor(600 * roll(seed, `delay:${ac.order.id}:${ac.checks}`));
          announceStation(ac, t);
        }
      }
    } else if (crewed === true) ac.angle = bearing(ac.centre, ac);   // the crew flew it this minute: along its pattern, or toward a contact
    else {                                                // circling: on station, or the holding orbit
      const angle = (ac.angle + move / ac.radius * 180 / Math.PI) % 360, next = destination(ac.centre, angle, ac.radius);
      if (!circling && ac.pir?.aim && km(ac, next) > move * 1.02) {
        // the estimate has moved under it (a new report, a fix): it flies to the orbit's new place at its own
        // speed, still on station for every other purpose
        Object.assign(ac, toward(ac, next, move));
        ac.angle = bearing(ac.centre, ac);
      } else {
        // A fixed orbit is a circular leg between samples. Retain the
        // actual sweep so map, camera and exposure share its position.
        // Repositioning and crew searches still use their flown routes.
        const last = ac.route.at(-1);
        // A moving subject can still be viewed from a fixed stand-off
        // orbit. Draw its arc only if this leg began on that exact orbit.
        const onArc = circling || !ac.pir?.aim || (!legacyWatch && last &&
          km(last, destination(ac.centre, ac.angle, ac.radius)) < .001);
        if (onArc && last?.t === t - STEP && Math.abs(km(last, ac.centre) - ac.radius) < .001) {
          last.arc = {centre: ac.centre, radius: ac.radius, start: ac.angle, sweep: move / ac.radius * 180 / Math.PI};
        }
        ac.angle = angle;
        Object.assign(ac, next);
      }
    }
    if (AIRBORNE.has(ac.phase)) ac.alt = heightOf(ac, t);
    if (ac.phase === 'station') {
      if (!watch && sector.defended) detect(ac, t);
      if (t >= ac.nextCheck) {
        // the risk is that of where it is flying: its orbit, or the leg of a search it is on
        const station = {centre: crews.flying(ac) ? {lat: ac.lat, lon: ac.lon} : ac.centre, profile: ac.profile}, risk = stationRisk(world, sim, asset, ac.pir, station, t, ac.profile, fx);
        const k = ac.checks++, threshold = ac.ingress ? risk.ingress : risk.hourly;
        ac.nextCheck = (ac.ingress ? ac.arrivedAt : ac.nextCheck) + 3600;
        ac.ingress = false;
        // Do not reroll the intervening minutes when a player answers a warning.
        const challenged = sim.intercepts.some(c => c.asset === asset.id && c.t <= t &&
          t <= (c.choice === 'retask' ? c.responded : c.lossAt));
        if (!challenged && risk.p > 0 && roll(seed, `engage:${ac.exposureOrder}:${k}`) < threshold) hit(ac, t, risk, k);
      }
    }
  }
  // An ISR aircraft over a defended sector is detected when it arrives, and again for each `alert_every`
  // hours it is found there. The detection reaches the Red commander some hours later (`notice`).
  function detect(ac, t) {
    const sector = ac.pir.sector, last = ac.detected.get(sector);
    if (last != null && t < last + tempo.alert_every * HOUR) return;
    ac.detected.set(sector, t);
    // (he knows the type he has detected, and what that type is published as carrying)
    sim.detections.push({sector, t, noticed: t + minutes(between(tempo.notice, roll(seed, `red:notice:${ac.asset.id}:${sector}:${t}`)) * HOUR),
      asset: ac.asset.id, type: ac.asset.roster.type, camera: carriesCamera(ac.asset), radar: carriesRadar(ac.asset)});
  }

  // The observer sees silhouettes. It cannot tell a turnaround from a
  // ready aircraft or read which target a passing aircraft is assigned.
  const lastAlert = new Map(), seenScouts = new Set(), scoutPositions = new Map();
  // This is a Blue encounter report. Keep its coordinates frozen at the
  // time of sighting. Never publish a future route, a patrol's assignment
  // or a new mark on every simulation tick.
  function removeScout(scout, now) {
    // Leave earlier frames and reports intact. A destroyed aircraft cannot
    // keep watching the airfield or arrive on station later in this replay.
    scout.end = now;
    // Free the commander's capacity from the next review onward. Keep
    // the original order and any observations already sent for replay.
    if (!legacyWatch) {
      const order = redHistory.find(h => h.scout === scout.id);
      if (order && order.until > now) order.until = now;
    }
    for (const e of sim.effects) if (e.kind === 'recon' && e.scout === scout.id && e.until > now) {
      e.until = Math.max(e.from, now);
      stale = true;
    }
    for (let i = sim.events.length - 1; i >= 0; i--) {
      const e = sim.events[i];
      if (e.kind === 'counter_recon' && e.scout === scout.id && e.t >= now) sim.events.splice(i, 1);
    }
  }
  // On departure the map route is already at cruise speed while the
  // aircraft is still rolling or turning. Use the same drawn takeoff as
  // the camera. Project the current leg only, so a later retask cannot
  // change the bearing or time of a report already received.
  function departureView(ac, t) {
    const {asset, launchedAt, order} = ac;
    if (legacyWatch || launchedAt == null || (ac.phase !== 'transit' && t >= launchedAt + 2 * STEP) ||
        t > launchedAt + FLIGHT.joinBy + 2 * STEP) return ac;
    if (ac.departure?.order !== order) {
      const forecast = projectedDeparture(asset, ac, launchedAt, t, ac.pir, sim.pirs);
      if (!forecast) return ac;
      ac.departure = {order, ...forecast};
    }
    return flightAt(world, ac.departure, asset, t);
  }

  function encounter(ac,t,observer) {
    if (observer?.ground || ac.alt<.28 || !AIRBORNE.has(ac.phase)) return;
    for (const flight of watch.state.flights) {
      if (t<flight.start || t>=flight.end || seenScouts.has(flight.id)) continue;
      // The location is shared by all observing crews on this tick.
      // Only a rendered aircraft needs bank and heading.
      let p = scoutPositions.get(flight);
      if (p?.t !== t) {
        p = {...scoutPosition(flight,t), t};
        scoutPositions.set(flight,p);
      }
      if (Math.abs(p.lat-ac.lat)>1 || Math.abs(p.lon-ac.lon)>1.5) continue;
      observer ??= departureView(ac,t);
      // The crew is still on the runway during the takeoff roll.
      if (observer.ground) return;
      if (Math.abs(observer.alt-flight.alt)>12.6 || Math.abs(p.lat-observer.lat)>.12) continue;
      const range=Math.hypot(km(p,observer),observer.alt-p.alt);
      if (range>15) continue;
      const clouds=world.weather ? cloudFraction(world.weather,p.lat,p.lon,t/HOUR) : 0;
      const probability=(1-range/17)*(.54-.48*clouds);
      if (roll(seed,'encounter:'+flight.id+':'+ac.asset.id+':'+t)>probability) continue;
      seenScouts.add(flight.id);
      const direction=Math.round(bearing(observer,p))%360;
      const altitude=observer.alt>p.alt+.3?'below':observer.alt<p.alt-.3?'above':'near level';
      const stage=observer.phase==='climb' ? 'During climb, the crew' : 'Crew';
      const contact = 'AIR-' + String(seenScouts.size).padStart(2,'0');
      const reportBy = Math.min(duration, t + 1800);
      const rangeKm = Math.max(1, Math.round(range));
      const sighting = {side:'blue', asset:ac.asset.id, lat:p.lat, lon:p.lon, end:t+300, severity:'moderate', contact, reportBy,
        bearing:direction, rangeKm, relativeAltitude:altitude};
      say(t,'air_contact',ac.asset.name+' · unidentified aircraft',
        stage+' reports a possible reconnaissance drone '+altitude+' on bearing '+
        String(direction).padStart(3,'0')+'°, about '+rangeKm+
        ' km away. Last sighting marked for five minutes. No positive identification.',
        sighting);
      const report = log.airReports?.find(r => r.contact === contact && r.seen === t &&
        r.asset === ac.asset.id && r.t >= t && r.t < reportBy);
      if (report) {
        say(report.t,'air_report','J2 · ' + contact + ' · Report received',
          ac.asset.name + ' sighting forwarded for investigation.', {side:'blue',contact,asset:ac.asset.id});
        const dispatch = Math.max(t + STEP, Math.ceil(report.t / STEP) * STEP);
        if (dispatch < duration) at(dispatch, now => dispatchInvestigation(world, sim, sighting, flight, now, {say, at, removeScout}));
        else say(duration,'air_result','J2 · ' + contact + ' · Watch ended', 'Report received too late for a launch.',
          {side:'blue', contact, asset:ac.asset.id, outcome:'pending'});
      }
    }
  }
  const light = [];
  function observe(t) {
    light.length = 0;
    for (const ac of air.values()) if (ac.phase !== 'lost') {
      // Clearance starts the route clock. A scout still sees the
      // aircraft on the field while it taxis and rolls for takeoff.
      let view;
      if (!legacyWatch && ac.launchedAt != null) {
        if (t === ac.launchedAt || ac.abort) view = {...ac.asset.home, ground:true};
        else if (t - ac.launchedAt < 2 * STEP) view = departureView(ac,t);
      }
      const position = view || ac;
      light.push({lat:position.lat, lon:position.lon, airborne:!position.ground && AIRBORNE.has(ac.phase) && ac.alt > 0});
      encounter(ac,t,view);
    }
    for (const r of watch.scan(t,light)) {
      if (t < (lastAlert.get(r.sector) ?? -Infinity) + tempo.alert_every * HOUR) continue;
      lastAlert.set(r.sector,t);
      sim.detections.push({sector:r.sector,t,noticed:r.noticed,source:r.observer});
    }
  }

  function executeOrder(ac, o, t) {
    if (o.crew) {                                     // a word to the crew of an aircraft searching for a subject under way
      const refused = crews.order(ac, o, t);
      if (refused) sim.rejected.push({order: o.id, why: refused});
      return;
    }
    if (o.rtb) {
      if (o.fuel && ['transit','station','hold','holding'].includes(ac.phase)) {
        returnForFuel(ac, t);
        return;
      }
      if (ac.phase === 'queued') cancelQueue(ac, t, 'Recalled before departure');
      if (['transit', 'station', 'hold', 'holding'].includes(ac.phase)) {
        ac.abort = ac.launchedAt != null && o.t - ac.launchedAt <= FLIGHT.abortBefore;
        ac.legacy = legacy(o); crews.leave(ac, t, 'recalled'); ac.phase = 'rtb'; ac.nextCheck = Infinity;
        say(t, 'rtb', `${ac.asset.name} RTB`, `Returning to ${ac.asset.home.name}.`, {side: 'blue', asset: ac.asset.id}); }
      return;
    }
    const refused = launchOrRetask(ac, o, t);
    if (refused === 'unavailable' && ac.damaged && !legacyWatch && o.t < t) {
      // An order sent during the incoming leg may be overtaken by damage
      // at its end. The player learns this with the damage report, never
      // through an unexplained refusal before the hit.
      const hit = sim.events.findLast(e => e.kind === 'aircraft_damaged' && e.asset === o.asset);
      if (hit?.t === t) {
        hit.detail += '\nUnable to carry out the new tasking for ' + o.pir + '.';
        return;
      }
    }
    if (refused) sim.rejected.push({order: o.id, why: refused});
  }

  for (const call of sim.intercepts) {
    const ac = air.get(call.asset);
    if (!ac) continue;
    const info = {asset:call.asset, pir:call.pir, side:'red', severity:'critical'};
    say(call.t,'intercept',ac.asset.name+' · J-20 warning','Restricted airspace. Turn away or risk losing the feed.',info);
    if (call.choice === 'retask') continue;
    at(call.lossAt, () => {
      if (!AIRBORNE.has(ac.phase)) return;
      // A different assignment or an earlier withdrawal also breaks
      // contact unless the pilot explicitly committed to proceeding.
      if (!call.choice && (ac.phase === 'rtb' || ac.order?.id !== call.order)) return;
      ac.engaged = {info, call};
    });
  }
  function extend(e) {
    const pir = pirById.get(e.pir);
    if (!pir || pir.deadline >= duration) return;
    const decision = log.command === 1 ? ruleExtension(world, sim, log, e.t, pir, air) : null;
    if (decision) {
      say(e.t, 'white_event', `White Cell · ${pir.id} extension`, decision.label + rulingText(decision),
        {pir:pir.id, severity:'moderate', ...rulingFields(decision)});
      // A refused request still uses one escalation. The decision record
      // enforces both the per-PIR and watch-wide request limits.
      if (decision.ruling === 'deny') return;
    }
    pir.deadline = decision ? decision.option.deadline : Math.min(duration, pir.deadline + world.meta.extension_hours * HOUR);
    pir.escalated = e.t;
    pir.changes.push({t:e.t, deadline:pir.deadline, why:'escalated'});
  }
  for (const ev of world.white_events) at(ev.t, now => white(ev, now));
  const scheduled = new Set(redReviews(world));
  if (!command) for (const when of scheduled) at(when, review);
  for (let t = 0; t <= duration; t += STEP) {
    if (stale || t >= nextEdge) refresh(t);
    // A request filed at e.g. 08:59:59.5 must be ruled on before any
    // 09:00 event is considered, even though the physics tick is a minute.
    if (log.command === 1)
      while (escalationIndex < escalations.length && escalations[escalationIndex].t < t) extend(escalations[escalationIndex++]);
    for (let i = 0; i < agenda.length;) {
      if (agenda[i].t > t || t >= duration) { i++; continue; }
      const [item] = agenda.splice(i, 1);
      item.run(t);
      if (stale) refresh(t);
    }
    if (command && t<duration) {
      const trigger = command.next(t,watch.state.reports,signals,scheduled.has(t));
      if (trigger) {
        review(t,trigger);
        if (stale) refresh(t);
      }
    }
    while (escalationIndex < escalations.length && escalations[escalationIndex].t <= t) extend(escalations[escalationIndex++]);
    // A release on the exact ready minute must work as advertised.
    for (const ac of air.values()) {
      if ((ac.phase === 'turnaround' || ac.phase === 'repair') && t >= ac.readyAt) {
        ac.phase = 'parked'; ac.damaged = false;
      }
    }
    while (orderIndex < orders.length && orders[orderIndex].t <= t) {
      const o = orders[orderIndex++], ac = air.get(o.asset);
      if (!ac || ac.phase === 'lost') continue;
      // Finish the airborne leg already in progress before changing course.
      // Its endpoint also defines every interpolated position since the
      // previous tick. A new order must not move an earlier exposure.
      if (!legacyWatch && t > 0 && AIRBORNE.has(ac.phase)) (ac.pending ??= []).push(o);
      else executeOrder(ac, o, t);
    }
    while (fixIndex < fixes.length && fixes[fixIndex].t <= t) crews.fixed(fixes[fixIndex++], t);
    for (const ac of air.values()) {
      stepAircraft(ac, t);
      // A withdrawal before the warning expires still counts when the
      // new course takes effect on the deadline tick. Resolve only those
      // orders here, after preserving the incoming leg. Proceed is binding.
      if (ac.engaged && !legacyWatch && !ac.engaged.call.choice) {
        const {call} = ac.engaged;
        while (ac.pending?.length && ac.pending[0].t < call.lossAt) executeOrder(ac, ac.pending.shift(), t);
        if (ac.phase === 'rtb' || ac.order?.id !== call.order) ac.engaged = null;
      }
      if (ac.engaged) {
        crews.leave(ac, t, 'shot down');
        Object.assign(ac, {phase: 'lost', lostAt: t, nextCheck: Infinity});
        say(t, 'aircraft_lost', ac.asset.name + ' shot down',
          'J-20 fighters engaged after the airspace warning. Feed lost for the rest of the watch.',
          {...ac.engaged.info, side: 'blue'});
        ac.engaged = null;
      }
      if (ac.pending && ac.phase !== 'lost') {
        for (const o of ac.pending) executeOrder(ac, o, t);
        ac.pending = null;
      }
      mark(ac, t);
      // Keep the final airborne altitude in the route. Interpolation to
      // zero would pitch the camera down a full minute before feed loss.
      sample(ac, t);
      if (ac.phase === 'lost') ac.alt = 0;
    }
    if (watch && t<duration) observe(t);
  }
  say(0, 'inject', 'J2: Operation CORAL SENTRY', `OPFOR has announced 'sea control drills' across the theater. J2 issues ` +
    `${asked.filter(q => q.issued === 0).map(q => q.id).join(', ')}. Report by each LTIOV.`, {severity: 'major'});
  // METOC's forecasts come at the synoptic hours, as a weather centre's do; nothing else in the watch goes by them
  for (const hour of world.meta.metoc_hours) {
    const brief = metocBrief(world, hour);
    say(hour * HOUR, 'metoc', `METOC: ${dtg(hour * HOUR).slice(-5)} forecast`, `${brief.pattern}. Winds aloft ${brief.wind}.`, {brief, hour});
  }
  const notice = duration - world.meta.decision_notice_hours * HOUR;
  say(notice, 'inject', `J2: ${hoursText(world.meta.decision_notice_hours)} to the decision`, `Commander decides at ${dtg(duration)} whether to move ` +
    'U.S. forces. Confirm reporting-path status before choosing each dissemination channel.', {severity: 'major'});
  for (const pir of asked) {
    // a subject under way comes with its last report, and a new one every few hours while the requirement is open;
    // a requirement in two parts comes with what is known of its moving part, which is a target of its own
    const subject = pir.aim ? pir : pirs.find(p => p.of === pir.id), reports = subject ? subject.reports : [];
    say(pir.issued, 'pir_issued', `New requirement · ${pir.id}`, (pir.inject_text || `${pir.id}: ${pir.question} LTIOV: ${dtg(pir.baseDeadline)}.`) +
      (reports.length ? (subject === pir ? '\n' : `\n${subject.id}, ${subject.title}: `) + reportText(reports[0], subject.motion) : ''), {pir: pir.id, severity: pir.priority === 1 ? 'major' : 'info'});
    for (const r of reports.slice(1)) if (r.received < pir.deadline) say(r.received, 'locating', `J2: locating report · ${subject.id}`,
      `${subject.title}. ${reportText(r, subject.motion)}`, {pir: subject.id, report: r.id});
    say(pir.deadline, 'pir_deadline', `LTIOV · ${pir.id}`, `${pir.id} LTIOV passed.`, {pir: pir.id, severity: 'moderate'});
  }
  for (const tip of sim.tips) say(tip.t, 'tip', `Tipper · ${tip.pir}`, `${tip.text}. Single-source tipper, low confidence; not imagery.`, {pir: tip.pir});
  sim.events.sort((a, b) => a.t - b.t);
  // Insertion order includes future reactions. A change this afternoon
  // must not renumber a message already seen in the morning.
  if (watch) {
    const ids=new Map();
    for (const event of sim.events) {
      const prefix=event.kind+'-'+event.t;
      const n=ids.get(prefix)||0;
      ids.set(prefix,n+1);
      event.id=prefix+'-'+n;
    }
  }
  for (const ac of air.values()) sim.aircraft.set(ac.asset.id, {asset: ac.asset, route: ac.route, timeline: ac.timeline, lostAt: ac.lostAt ?? null, sorties: ac.sorties, ...(ac.circuits && {circuits: ac.circuits})});
  applyWhiteMessages(sim, log);
  sim.done = true;
  return sim;
}
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
// A White Cell outage that has had to wait is dropped if it could not begin at least this long before the end.
const LATE_EVENT = 1800;

// ---------------------------------------------------------------- queries on a simulated watch
export function aircraftAt(sim, id, t) {
  const ac = sim.aircraft.get(id);
  if (!ac) return null;
  let row = ac.timeline[0];
  for (const r of ac.timeline) { if (r.t > t) break; row = r; }
  const lost = ac.lostAt != null && t >= ac.lostAt;
  // A grounded collector stays on its pad until its launch tick.
  const position = positionAt(ac.route, AIRBORNE.has(row.phase) || lost ? t : row.t);
  if (lost) return {...row, ...position, alt:0, t, lost, airborne:false};
  return {...row, ...position, t, lost, airborne: AIRBORNE.has(row.phase)};
}

export function pirAt(sim, id, t) {
  const pir = sim.pirs.find(p => p.id === id);
  if (!pir) return null;
  let deadline = pir.baseDeadline;
  for (const c of pir.changes) if (c.t <= t) deadline = c.deadline;
  return {...pir, deadline, escalated: pir.escalated != null && pir.escalated <= t};
}
// The requirements issued by time t, as they stand then. (A requirement in two parts is one requirement.)
export function pirsAt(sim, t) {
  return sim.pirs.filter(p => p.issued <= t && !p.of).map(p => pirAt(sim, p.id, t));
}
// The targets issued by time t: the requirements and, after each requirement in two parts, its moving part. This
// is what a sensor can be pointed at and an aircraft sent to; `pirsAt` is what is asked and answered.
export function targetsAt(sim, t) {
  return sim.pirs.filter(p => p.issued <= t).map(p => pirAt(sim, p.id, t));
}

export function satelliteStatus(world, sim, sat, t) {
  const fx = effectsAt(sim, t);
  const out = sim.satOutages.find(o => o.sat === sat.id && t > o.passEnd && t < o.until);
  if (out) return {down: true, why: out.kind === 'dazzle' ? 'Focal plane safed after laser dazzle' : 'Radar payload offline after jamming', until: out.until, code: 'offline'};
  const event = fx.satDown.get(sat.id);
  if (event) return {down: true, why: event.why === 'manoeuvre' ? 'Collision-avoidance manoeuvre' : 'Retasked to a national requirement outside the theater', until: event.until, code: event.why};
  const jammed = fx.downlink.get(sat.id);
  if (jammed) return {down: true, why: 'Downlink jammed', until: jammed.until, code: 'downlink'};
  return {down: false};
}

// What OPFOR does to one satellite pass over one target: a laser in the optics or noise in the radar.
export function passEffects(world, sim, sat, pir, pass) {
  // an ordered dazzle or jam is aimed at one scene: the same satellite looking elsewhere on that pass is untouched
  const red = sim.satOutages.find(o => o.sat === sat.id && pass.end >= o.from && pass.start <= o.passEnd && (!o.sector || o.sector === pir.sector));
  if (red) return {[red.kind]: 1, source: red.siteName || 'OPFOR counter-space action', site: red.site, ordered: true};
  // the draw is the pass's own: its start for a fixed site, its revolution for a subject under way (sensors.js)
  const key = `asat:${sat.id}:${pir.key}:${pass.key ?? pass.drawStart ?? pass.start}`, at = aimPoint(pir, pass.tca);
  if (sat.sensor === 'EO') {
    const d = dazzle(world.asat, at, positionAt(sat.route, pass.tca));
    if (d.p > 0 && roll(world.seed, key) < d.p) return {dazzle: .55 + .45 * Math.max(...d.parts.map(x => x.falloff)), source: d.parts[0].name, site: d.parts[0].id, risk: d};
    return {risk: d};
  }
  const j = jam(world.asat, at);
  if (j.p > 0 && roll(world.seed, key) < j.p) return {jam: .6 + .4 * Math.max(...j.parts.map(x => x.falloff)), source: j.parts[0].name, site: j.parts[0].id, risk: j};
  return {risk: j};
}

// How many of a battery's four launchers stand erected at a given readiness: two at the standing
// state of 0.80, three once it has been alerted, all four when it has been alerted twice.
export const launchersUp = readiness => readiness >= .93 ? 4 : readiness >= .85 ? 3 : readiness >= .7 ? 2 : 1;
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const compass = deg => COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];

// What a threat site is doing at time t, from the watch as it has gone so far. A laser tracks the
// optical satellite highest above its horizon mask and fires only while it is dazzling a pass; a
// battery's erected launchers follow its readiness, and its radar the nearest aircraft in reach.
// Nothing here looks ahead of t.
export function siteState(world, sim, site, t) {
  t = Math.max(0, Math.min(world.duration, t));
  const fx = effectsAt(sim, t);
  if (site.kind === 'asat_laser') {
    let track = null, firing = null;
    const open = targetsAt(sim, t);
    for (const sat of world.satellites) {
      if (sat.sensor !== 'EO' || !isSatellite(sat)) continue;
      const a = lookAngles(site, positionAt(sat.route, t));
      if (a.elevation < MASK_MIN_EL) continue;
      if (!track || a.elevation > track.elevation) track = {sat: sat.id, name: sat.name, elevation: a.elevation, bearing: a.azimuth};
      if (satelliteStatus(world, sim, sat, t).down) continue;
      for (const pir of open) {
        const pass = passesFor(world, sat, pir).find(p => t >= p.start && t <= p.end);
        const e = pass && passEffects(world, sim, sat, pir, pass);
        if (e?.dazzle && e.site === site.id && (!firing || e.dazzle > firing.strength)) firing = {sat: sat.id, name: sat.name, pir: pir.id, strength: e.dazzle,
          ordered: !!e.ordered, until: pass.end, elevation: a.elevation, bearing: a.azimuth};
      }
    }
    if (firing) track = {sat: firing.sat, name: firing.name, elevation: firing.elevation, bearing: firing.bearing};
    const text = firing ? `Beam on: dazzling ${firing.name} on its pass over ${firing.pir} until ${dtg(firing.until).slice(3)}` + (firing.ordered ? ', on the commander\'s order.' : '.')
      : track ? `Tracking ${track.name}, ${Math.round(track.elevation)}° up to the ${compass(track.bearing)}. Beam off.` : 'No optical satellite above its horizon mask. Domes parked.';
    return {kind: 'laser', tracking: track, firing, text, alert: !!firing};
  }
  if (site.kind === 'asat_jammer') {
    let jamming = null;
    for (const sat of world.satellites) {
      if (sat.sensor === 'EO' || !isSatellite(sat) || satelliteStatus(world, sim, sat, t).down) continue;
      for (const pir of targetsAt(sim, t)) {
        const pass = passesFor(world, sat, pir).find(p => t >= p.start && t <= p.end);
        const e = pass && passEffects(world, sim, sat, pir, pass);
        if (e?.jam && e.site === site.id) jamming = {sat: sat.id, name: sat.name, pir: pir.id, until: pass.end, ordered: !!e.ordered};
      }
    }
    return {kind: 'jammer', jamming, alert: !!jamming, text: jamming ? `Jamming ${jamming.name} on its pass over ${jamming.pir} until ${dtg(jamming.until).slice(3)}.` : 'Not radiating against a pass.'};
  }
  // An air-defence system: alerted by ISR flights over the sectors it covers, some hours after each is detected.
  // Reconnaissance of an airfield raises it a further step against sorties from that field only,
  // so that is told apart from the state the launchers show.
  const sectors = site.sector ? [site.sector] : Object.values(world.sectors).filter(s => s.defended && km(site, s) <= site.range_km).map(s => s.id);
  const times=[];
  const flights = Math.max(0, ...sectors.map(id => alertsAt(world, sim, id, t, times)));
  // The site keeps the highest alert count across its sectors. For each
  // new level, use the first sector to reach it, including during replay.
  const raisedAt=Array(launchersUp(readinessOf(site,0))).fill(null);
  times.forEach((when,i)=>{
    const number=launchersUp(readinessOf(site,i+1));
    while(raisedAt.length<number) raisedAt.push(when);
  });
  const watched = [...fx.recon.keys()].sort();
  const readiness = readinessOf(site, flights), erected = launchersUp(readiness), forewarned = watched.length ? readinessOf(site, flights + 1) : null;
  let track = null;
  for (const asset of world.assets) {
    if (!isAircraft(asset)) continue;
    const at = aircraftAt(sim, asset.id, t);
    if (!at?.airborne) continue;
    const d = km(site, at);
    if (d <= site.range_km && (!track || d < track.distanceKm)) track = {asset: asset.id, name: asset.name, distanceKm: d, bearing: bearing(site, at)};
  }
  const text = `Readiness ${readiness.toFixed(2)}: ${erected} of 4 launchers erected` +
    (flights ? `, alerted ${flights > 1 ? NUMBER[flights] + ' times' : 'once'} by ISR flights over its sector.` : ', its standing state.') +
    (forewarned != null && forewarned > readiness ? ` Forewarned by reconnaissance of ${watched.map(b => world.bases[b].name).join(' and ')}: ${forewarned.toFixed(2)} against sorties from there.` : '') +
    (track ? ` Engagement radar on ${track.name}, ${Math.round(track.distanceKm)} km to the ${compass(track.bearing)}.` : ' No aircraft in its envelope.');
  return {kind: 'sam', readiness, erected, raisedAt, flights, warned: watched, forewarned, tracking: track, text, alert: flights > 0 || !!track};
}

// Seconds from exposure to delivery. For a preview, supply the effects
// known at planning time and the expected collection time. A priority
// offer or backlog can expire before that pass opens.
export function satelliteLatency(world, fx, asset, t) {
  const active = effect => effect && (effect.until == null || t < effect.until);
  if (asset.national) return asset.sensor === 'SAR' && active(fx.ped) ? fx.ped.delay : 0;
  return (active(fx.surge?.get(asset.id)) ? world.meta.surge_latency_hours : world.meta.commercial_latency_hours) * HOUR;
}

// Everything about one collector's look at one requirement's target at time t, through the sensor the operator
// has chosen (`mode`) or, with none chosen, the one the collector opens on. Cloud, darkness, dazzle, jamming and
// camouflage are each the rule of the sensor the look is through.
export function lookAt(world, sim, asset, pir, t, mode = null) {
  const fx = effectsAt(sim, t), hours = t / 3600;
  let look, extra = {};
  if (isSatellite(asset)) {
    const status = satelliteStatus(world, sim, asset, t);
    if (status.down) return {ok: false, reason: status.code, detail: status.why, until: status.until};
    look = satelliteLook(world, asset, pir, t, mode);
    if (!look.ok) return look;
    const pass = passesFor(world, asset, pir).find(p => t >= p.start && t <= p.end);
    const effects = pass ? passEffects(world, sim, asset, pir, pass) : {};
    extra = {pass, dazzle: effects.dazzle || 0, jam: effects.jam || 0, source: effects.source, commercial: !asset.national,
      latency: satelliteLatency(world, fx, asset, t)};
  } else {
    const at = aircraftAt(sim, asset.id, t);
    if (!at || at.lost) return {ok: false, reason: 'lost'};
    if (!at.airborne) return {ok: false, reason: 'ground'};
    if (at.damaged) return {ok: false, reason: 'damaged', detail: 'Collection sensors offline after battle damage'};
    if (severe(world.weather, at.lat, at.lon, hours)) return {ok: false, reason: 'weather', detail: 'Severe convection: no stable orbit'};
    look = aircraftLook(world, asset, at, at.profile, {...pir, isar_target: pir.isar_identifies}, t, mode);
    if (!look.ok) return look;
    extra = {dazzle: 0, jam: 0, latency: 0, phase: at.phase};
  }
  const point = aimPoint(pir, t), cloud = cloudFraction(world.weather, point.lat, point.lon, hours);
  const radar = isRadar(look.mode);
  return {...look, ...extra, niirs: niirs(look.gsd), cloud: radar ? 0 : cloud, cloudField: cloud,
    cflos: radar ? 1 : cflos(cloud, look.elevation, world.weather.cloud_aspect),
    ccd: !radar && fx.ccd.has(pir.sector) && pir.deceivable};
}

// The targets a collector can look at now: every issued, unexpired requirement in its reach, through the sensor
// chosen or the one it opens on.
export function targetsFor(world, sim, asset, t, mode = null) {
  const out = [];
  for (const pir of targetsAt(sim, t)) {
    const look = lookAt(world, sim, asset, pir, t, mode);
    if (look.ok) out.push({pir, look});
  }
  return out;
}

const CHANNEL_ORDER = ['PRIMARY', 'ALTERNATE', 'COURIER'];
export function channelsAt(world, sim, t) {
  const fx = effectsAt(sim, t);
  // a fixed order, so the same exercise reads the same however its fields were written out
  const rank = id => { const i = CHANNEL_ORDER.indexOf(id); return i < 0 ? CHANNEL_ORDER.length : i; };
  return Object.entries(world.comms.channels).sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : 1)).map(([id, ch]) => {
    const down = fx.comms.get(id);
    return {id, name: ch.name, bearer: ch.bearer, desc: ch.desc, delay: (ch.delay_hours || 0) * 3600, up: !down,
      until: down ? down.until : null, cause: down?.title || ''};
  });
}

// Once touchdown is booked for the next tick, an airborne change sent
// between ticks cannot take effect before the aircraft is on the ground.
function landingBeforeOrder(sim, asset, at, t) {
  const next = Math.ceil(t / STEP) * STEP;
  return !sim.legacyWatch && at?.phase === 'rtb' && next > t &&
    sim.runwaySlots.some(s => s.callsign === asset.name && s.booked <= t && s.at === next &&
      (s.cancelled == null || s.cancelled > t));
}
const LANDING_BEFORE_ORDER = 'Landing before the order takes effect';
const TAKEOFF_CANCELLED = 'Takeoff cancelled – taxiing back';

// Availability independent of a particular requirement or profile.
export function taskingBlock(sim, asset, at, t, fx = effectsAt(sim, t)) {
  if (at.lost) return 'Aircraft lost';
  if (at.phase === 'turnaround' || at.phase === 'repair' || at.phase === 'parked' && at.readyAt > t) return `Not ready until ${dtg(at.readyAt)}`;
  if (at.damaged) return 'Mission-killed: recovering for repair';
  if (at.fuelReturn) return 'Returning for fuel';
  if (at.aborted) return TAKEOFF_CANCELLED;
  if (landingBeforeOrder(sim, asset, at, t)) return LANDING_BEFORE_ORDER;
  if ((at.phase === 'parked' || at.phase === 'queued') && fx.baseClosed.has(asset.home.id)) return `${asset.home.name} is closed until ${dtg(fx.baseClosed.get(asset.home.id).until)}`;
  return null;
}

// What tasking an aircraft against a requirement would mean, for each profile it can fly.
export function taskingOptions(world, sim, asset, pir, t) {
  const at = aircraftAt(sim, asset.id, t), fx = effectsAt(sim, t);
  const next = Math.ceil(t / STEP) * STEP;
  const unavailable = taskingBlock(sim, asset, at, t, fx);
  const slot = at.phase === 'parked' ? runwaySlot(world, sim, asset, t, next, STEP) : null;
  // New airborne orders take effect at the end of the active leg. Only
  // extrapolate position to that boundary, never future damage or orders.
  const finishLeg = !sim.legacyWatch && at.airborne && next > t;
  const start = at.launchAt ?? slot?.at ?? (finishLeg ? next : t);
  const departure = finishLeg ? positionAt(sim.aircraft.get(asset.id).route, next) : at;
  const queue = at.phase === 'queued' || slot?.queueFor ?
    {launchAt: start, runway: at.runway ?? slot?.runway, queueFor: at.queueFor ?? slot?.queueFor} : null;
  return Object.entries(asset.profiles).sort(([a], [b]) => (a < b ? 1 : -1)).map(([name, profile]) => {   // stand-off before close
    // Against a subject under way the aircraft is sent to the estimate and flies after it: the orbit it will
    // take up, and so its look, its weather and its risk, are worked out round where dead reckoning on what
    // is known now puts the subject when the aircraft gets there.
    const {aimed, station, distance, eta} = approachPlan(world, asset, departure, pir, name, t, start);
    const target = aimPoint(aimed, t);
    const risk = stationRisk(world, sim, asset, pir, station, t, name);
    // a closure in force now that will still be in force when the aircraft gets there
    const closure = fx.denied.get(pir.sector);
    const onStation = name === 'close' ? destination(station.centre, 0, station.radius) : station.centre;
    // the height it will have on arrival: an aircraft still climbing looks from lower down, and so closer and less steeply
    const law = lawOf(asset), now = at.airborne ? departure.alt : 0, arrival = climbHeight(law, now, Math.max(0, eta - start));
    const height = {km: arrival, cruiseKm: law.cruise_km, cruiseAt: start + secondsToCruise(law, now), climbing: arrival < law.cruise_km - 1e-6};
    const from = {...onStation, alt: arrival}, seen = {...aimed, isar_target: pir.isar_identifies}, when = Math.min(eta, world.duration);
    const look = aircraftLook(world, asset, from, name, seen, when);
    // the other sensors the aircraft carries, as each would serve from this orbit: the operator chooses among them on station
    const others = sensorsOf(asset).filter(x => x.mode !== look.mode).map(x => ({mode: x.mode, label: x.label || MODE_TEXT[x.mode], look: aircraftLook(world, asset, from, name, seen, when, x.mode)}));
    const fuel = orbitFuel(asset, at.airborne ? at.launchedAt : start, station, eta);
    let blocked = unavailable, returnOnly = false;
    if (!blocked) {
      if (fx.closeDenied.has(pir.sector) && name === 'close') blocked = `J3 stand-off restriction over ${world.sectors[pir.sector].name} until ${dtg(fx.closeDenied.get(pir.sector).until)}`;
      else if (!look.ok) blocked = look.reason === 'horizon' ? 'Target below the horizon from this orbit' : 'Target out of sensor range from this orbit';
      else if (fuel && !fuel.seconds) {
        blocked = 'Not enough fuel to hold this orbit and return';
        returnOnly = at.airborne && at.phase !== 'rtb';
      }
    }
    let cloud = null;
    if (look.ok && !isRadar(look.mode)) {
      // an aircraft holds its orbit and looks again as the cloud moves: four hourly looks
      let miss = 1;
      for (let h = 0; h < 4; h++) miss *= 1 - cflos(cloudFraction(world.weather, target.lat, target.lon, Math.min(24, eta / 3600 + h)), look.elevation, world.weather.cloud_aspect);
      cloud = {first: cflos(cloudFraction(world.weather, target.lat, target.lon, eta / 3600), look.elevation, world.weather.cloud_aspect), fourHours: 1 - miss};
    }
    // against a subject under way: how far out the estimate could be when the aircraft arrives, on what is
    // known now, beside how far from its cue this sensor can be made to search
    // (the reach is that of the sensor the orbit opens on; `widestKm` that of the widest-searching sensor usable from it)
    const wide = pir.aim ? [look.ok ? {mode: look.mode, km: searchReachKm(asset, name, look.mode)} : null, ...others.filter(x => x.look.ok && !x.look.dark).map(x => ({mode: x.mode, km: searchReachKm(asset, name, x.mode)}))]
      .filter(Boolean).sort((a, b) => b.km - a.km)[0] : null;
    // (and what its crew would search with if the subject is not there: the widest sweep it has in the conditions forecast)
    const sweep = pir.aim && world.meta.crew ? searchSensor(world, asset, from, name, name === 'close' ? from : target, when) : null;
    const search = pir.aim ? {reachKm: searchReachKm(asset, name), radiusKm: pir.aim(Math.min(eta, world.duration), t).radiusKm, widestKm: wide?.km ?? searchReachKm(asset, name), widestMode: wide?.mode ?? null,
      crew: sweep ? {mode: sweep.mode, words: SENSOR_WORDS[sweep.kind], sweepKm: sweep.widthKm, radar: sweep.radar} : null} : null;
    return {profile: name, label: profile.label, station, distanceKm: distance, eta, queue, late: eta >= pir.deadline, risk, look, others, blocked, returnOnly, fuel, search, height,
      denied: !!closure && eta < closure.until, deniedUntil: closure?.until ?? null, cloud,
      severe: severe(world.weather, onStation.lat, onStation.lon, eta / 3600)};
  });
}

// ---------------------------------------------------------------- the player's record
const EMPTY = () => ({v: 1, redWatch: 2, orders: [], shots: [], reports: [], escalations: [], fixes: [], seq: 0});
const keyFor = world => 'watchfloor.sentry.v1.' + JSON.stringify([world.id, world.seed, world.epoch]);
const games = new Map();

// Orders can fail on the execution tick. Validate before committing the
// log so a refusal never becomes a saved order or invalidates the current
// simulation. Keep the sequence number consumed by the attempt for replay.
function issueOrder(game, order) {
  const trial = simulate(game.world, {...game.log, orders: [...game.log.orders, order]});
  // A lost aircraft skips the execution queue entirely. Only a loss that
  // has already occurred at the player's clock can explain a refusal.
  const lostAt = trial.aircraft.get(order.asset)?.lostAt;
  const why = lostAt != null && lostAt <= order.t ? 'Aircraft lost' : trial.rejected.find(r => r.order === order.id)?.why;
  if (why) {
    game.save(false);
    if (why === 'unavailable' && landingBeforeOrder(trial, trial.aircraft.get(order.asset).asset,
      aircraftAt(trial, order.asset, order.t), order.t)) return {ok: false, why: LANDING_BEFORE_ORDER};
    return {ok: false, why};
  }
  game.log.orders.push(order);
  game.save();
  game._sim = trial;
  game._simRevision = game.revision;
  if (!order.crew && trial.events.some(e => e.kind === 'fuel' && e.request === order.id)) return {ok: true, order, rtb: true};
  return {ok: true, order};
}

export function openGame(world, storage = globalThis.localStorage) {
  const key = keyFor(world);
  if (games.has(key)) { const g = games.get(key); g.world = world; return g; }
  let log = EMPTY();
  try { const saved = JSON.parse(storage?.getItem(key)); if (saved?.v === 1 && Array.isArray(saved.orders)) log = {...EMPTY(), redWatch: 0, ...saved}; } catch { /* start a fresh record */ }
  const game = {world, log, revision: 0, persistent: true, _sim: null, _simRevision: -1,
    get sim() {
      if (this._simRevision !== this.revision) { this._sim = simulate(this.world, this.log); this._simRevision = this.revision; }
      return this._sim;
    },
    save(replay = true) {
      if (replay) this.revision++;
      try { storage?.setItem(key, JSON.stringify(this.log)); this.persistent = !!storage; } catch { this.persistent = false; }
    },
    nextId(prefix) { return prefix + '-' + String(++this.log.seq).padStart(3, '0'); },
    reportAirContact(contact, t) {
      const sighting = this.sim.events.find(e => e.kind === 'air_contact' && e.contact === contact);
      if (!sighting || !Number.isFinite(t) || t < sighting.t || t >= sighting.reportBy ||
          this.log.airReports?.some(r => r.contact === contact)) return false;
      (this.log.airReports ??= []).push({contact, t, seen:sighting.t, asset:sighting.asset});
      this.save();
      return true;
    },
    intercept(asset,t) {
      const at = aircraftAt(this.sim,asset,t);
      if (!at || at.lost) return null;
      const previous = this.log.intercepts?.findLast(c => c.asset===asset && c.t<=t);
      if (previous && (previous.order === at.order || previous.lossAt > t)) {
        if (previous.choice === 'retask' || previous.lossAt<=t) return null;
        if (!previous.choice && (previous.order !== at.order || at.phase === 'rtb')) return null;
        return previous;
      }
      const patrol = challengingPatrol(this.sim,at,t);
      if (!patrol || this.log.intercepts?.some(c => c.patrol===patrol && t>=c.t && t<c.lossAt)) return null;
      const call = {asset, patrol, order:at.order, pir:at.pir, t, lossAt:Math.ceil((t+180)/STEP)*STEP};
      (this.log.intercepts ??= []).push(call);
      this.save();
      return call;
    },
    respond(call,choice,t) {
      if (!this.log.intercepts?.includes(call) || call.choice || t<call.t || t>=call.lossAt ||
          !['proceed','retask'].includes(choice)) return false;
      const at = aircraftAt(this.sim,call.asset,t);
      if (!at?.airborne || at.phase === 'rtb' || at.order !== call.order) return false;
      call.choice = choice; call.responded = t;
      if (choice === 'retask') this.recall(call.asset,t);
      else { call.lossAt = Math.ceil((t+180)/STEP)*STEP; this.save(); }
      return true;
    },
    // (`search: false` sends an aircraft to the estimate of a subject under way to hold there: its crew does not search)
    order(asset, pir, profile, t, more = {}) {
      return issueOrder(this, {id: this.nextId('ORD'), t, asset, pir, profile, runway: true, ...(more.search === false ? {search: false} : {})});
    },
    recall(asset, t, fuel = false) { this.log.orders.push({id: this.nextId('ORD'), t, asset, rtb: true, runway: true, ...(fuel && {fuel: true})}); this.save(); },
    // A word to the crew of an aircraft on station for a subject under way: 'hold' (stop searching and hold where it
    // is), 'datum' (stop searching and orbit the estimate), 'search' (search from the estimate as it stands), or
    // 'reject' (the contact it holds is not the subject).
    crew(asset, what, t) {
      return issueOrder(this, {id: this.nextId('ORD'), t, asset, crew: what});
    },
    escalate(pir, t) {
      const check = canEscalate(this.world, this, pir, t);
      if (!check.ok) return check;
      // Replay can show what was available then, but cannot insert another
      // extension ahead of one already committed to the decision record.
      if (this.log.escalations.some(e => e.t > t)) return {ok: false, why: 'Return to the latest time to request an extension.'};
      this.log.escalations.push({pir, t}); this.save();
      return {ok: true};
    },
    // An exposure is taken through a sensor the collector carries, and through no other.
    addShot(shot) {
      const collector = [...this.world.assets, ...this.world.satellites].find(a => a.id === shot.asset);
      if (!collector || !carries(collector, shot.mode)) throw new Error(`${shot.asset} carries no ${MODE_TEXT[shot.mode] || shot.mode} sensor`);
      this.log.shots.push(shot); this.save(false); return shot;
    },
    updateShot(id, patch) {
      const i = this.log.shots.findIndex(x => x.id === id);
      if (i < 0) return;
      const shot = this.log.shots[i], next = {...shot, ...patch};
      if ('finding' in patch) next.finding = recordFinding(this.log, shot, patch.finding);
      this.log.shots[i] = next;
      this.save(false);
      return next;
    },
    fileReport(report) { this.log.reports.push(report); this.save(); return report; },
    // A fix: the analyst marks, on one delivered exposure of a requirement whose subject is under way, where
    // the subject is. Nothing confirms it. It is the subject's position at the exposure's time, known from the
    // moment it is marked; marking the same exposure again replaces the mark from then on.
    markFix(shotId, place, t) {
      const shot = this.log.shots.find(s => s.id === shotId), pir = shot && withParts(this.world, this.world.pirs).find(p => p.id === shot.pir);
      if (!shot || !isMoving(this.world, pir)) return {ok: false, why: 'A fix applies only to a subject under way'};
      if (shot.bumped || t < shot.availableAt) return {ok: false, why: 'That exposure has not been delivered'};
      if (!Number.isFinite(place?.lat) || !Number.isFinite(place?.lon)) return {ok: false, why: 'A fix needs a position'};
      const fix = {id: this.nextId('FIX'), pir: pir.id, shot: shot.id, t, at: shot.t, lat: place.lat, lon: place.lon};
      this.log.fixes.push(fix); this.save();
      return {ok: true, fix};
    },
    clearFix(shotId, t) {
      const shot = this.log.shots.find(s => s.id === shotId);
      if (!shot || !fixesAt(this.log.fixes, t).some(f => f.shot === shotId)) return {ok: false, why: 'No fix stands on that exposure'};
      this.log.fixes.push({id: this.nextId('FIX'), pir: shot.pir, shot: shotId, t, at: shot.t, clear: true}); this.save();
      return {ok: true};
    },
    reset() {
      const {command, commandSeed} = this.log;
      this.log = EMPTY();
      if (command === 1) Object.assign(this.log,{command,commandSeed});
      this.save();
    }
  };
  games.set(key, game);
  return game;
}
export function forgetGames() { games.clear(); }

// The exposures taken by time t: all of them, or those of one requirement. A requirement in two parts has the
// exposures of both its targets; asked for by its moving part's own name, that target's alone.
export function shotsAt(game, t, pirId, cutoff = Infinity) {
  const part = pirId && movingPart(game.world, game.world.pirs.find(p => p.id === pirId))?.id;
  return game.log.shots.filter(s => s.t <= t && (!pirId || s.pir === pirId || s.pir === part) &&
    (cutoff === Infinity || sequenceOf(s.id) < cutoff)).map(s => shotAt(game, s, t, cutoff));
}
// A shot reaches the analyst when it is delivered: at once for national systems and aircraft,
// hours later for a commercial order.
export const delivered = (shot, t) => !shot.bumped && shot.availableAt <= t;

// The report ID fixes the exact revisions and pending orders at dispatch.
// Keep the archived worksheets in one place, even after multiple resends.
export function shotsAtFiling(game, report) {
  return shotsAt(game, report.t, report.pir, sequenceOf(report.id));
}

export function citedShots(game, report, ordered = shotsAtFiling(game, report)) {
  return ordered.filter(s => report.cites?.includes(s.id) && delivered(s, report.t));
}

export function reportsAt(game, t, pirId) {
  // newest first; of two filed at the same moment, the one filed second is the later
  return game.log.reports.map((r, i) => [r, i]).filter(([r]) => r.t <= t && (!pirId || r.pir === pirId)).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([r]) => r);
}

export function canEscalate(world, game, pirId, t) {
  const pir = pirAt(game.sim, pirId, t), window = world.meta.extension_window_hours;
  const requests = game.log.escalations.filter(e => e.t <= t), used = requests.length;
  if (!pir) return {ok: false, why: 'Unknown requirement'};
  if (game.log.command === 1 && (pir.of || pir.issued > t || !Number.isFinite(t))) return {ok:false, why:'Select an issued requirement.'};
  if (used >= world.meta.escalations) return {ok: false, why: 'No escalations left this exercise'};
  if (requests.some(e => e.pir === pirId)) return {ok: false, why: `${pirId} has already been escalated once`};
  if (t >= pir.deadline) return {ok: false, why: 'LTIOV passed'};
  if (pir.deadline >= world.duration) return {ok: false, why: 'LTIOV already at the Commander\'s decision; no extension possible'};
  if (t < pir.deadline - window * HOUR) return {ok: false, why: `Escalation opens ${hoursText(window)} before the LTIOV, at ${dtg(pir.deadline - window * HOUR)}`};
  return {ok: true, left: world.meta.escalations - used, hours: world.meta.extension_hours, deadline: Math.min(world.duration, pir.deadline + world.meta.extension_hours * HOUR)};
}

// The state of each requirement at time t, as the player sees it.
export function requirementState(world, game, pirId, t) {
  const pir = pirAt(game.sim, pirId, t);
  const shots = shotsAt(game, t, pirId), reports = reportsAt(game, t, pirId).filter(r => r.action !== 'ESCALATE');
  const latest = reports[0];
  const status = latest ? (latest.action === 'WITHHOLD' ? 'withheld' : latest.delivery.status === 'delivered' && latest.delivery.at <= t ? 'reported'
    : latest.delivery.status === 'delivered' ? 'in transit' : 'not delivered') : t >= pir.deadline ? 'expired' : 'open';
  return {pir, shots, held: shots.filter(s => delivered(s, t)), pending: shots.filter(s => !s.bumped && s.availableAt > t), reports, latest, status};
}

// ---------------------------------------------------------------- subjects under way
// The analyst's estimate of a moving requirement at time t on what was known at `asOf`, or null for a fixed site.
export function estimateAt(sim, pirId, t, asOf = t) {
  const pir = sim.pirs.find(p => p.id === pirId);
  return pir?.aim ? pir.aim(t, asOf) : null;
}
// The fixes that stand on a requirement at time t, oldest exposure first.
export function fixesOn(game, pirId, t) {
  return tracksLive(game.world) ? fixesAt(game.log.fixes.filter(f => f.pir === pirId), t) : [];
}

export {supportOf, tierOf, explainDazzle, explainJam, lookAngles, crewAt, searchAt, holdAt};

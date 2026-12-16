// The watch as a function of the seed and the player's recorded decisions. Nothing here keeps a
// running state: `simulate` replays the day from the decision log, so rewinding shows what
// happened and a reload resumes exactly where the player stopped. Red decides at the start of
// each reporting period from what it could have observed by then, so a later decision by the
// player never changes an earlier outcome.
import {km, bearing, destination, toward, roll, dtg, pct, lookAngles} from './geo.js';
import {engagement, explainEngagement, ingressRisk, hourlyRisk, dazzle, jam, pctChange, explainDazzle, explainJam, readinessOf, MASK_MIN_EL} from './threat.js';
import {passesFor, isSatellite, isAircraft, satelliteLook, aircraftLook, tierOf, niirs, supportOf, isRadar, carries, carriesCamera, carriesRadar, sensorsOf,
  sensorFor, modeOptions, MODE_TEXT} from './sensors.js';
import {decide, estimate} from './red-commander.js';
import {cloudFraction, cflos, severe, metocBrief} from './weather-field.js';
import {positionAt} from './timeline.js';
import {tracksLive, isMoving, aimer, aimPoint, fixesAt, reportText, searchReachKm} from './tracks.js';

export const STEP = 60;
const HOLD_RADIUS_KM = 18;
// A site can be ordered against a pass only with real geometry: at least this share of its full effect.
const COUNTER_MIN = .2;
const first = (items, test) => (items || []).find(test);
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '');

export function periodOf(world, t) {
  return Math.min(world.meta.periods - 1, Math.max(0, Math.floor(t / world.meta.period_seconds)));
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

// Fuel. Most aircraft here outlast the watch and hold until told otherwise; an aircraft with a stated
// endurance cannot. It leaves its orbit when the fuel left is what the flight home needs.
const RESERVE = 600;                                      // seconds of fuel kept in hand on the flight home
const homeSeconds = (asset, from) => km(from, asset.home) / asset.speed_kmh * 3600;
// The latest time an aircraft launched at `launchedAt` can turn for home from `from`; null with no limit.
export function fuelLimit(asset, launchedAt, from) {
  if (!asset.endurance_hours || launchedAt == null) return null;
  return launchedAt + asset.endurance_hours * 3600 - homeSeconds(asset, from) - RESERVE;
}

function systemsFor(world, fx) {
  return [...world.threats, ...(fx?.systems || [])];
}

function willingness(world, pir, period) {
  const posture = world.meta.posture;
  return Math.min(.95, world.sectors[pir.sector].willingness * posture[Math.min(period, posture.length - 1)]);
}

// The engagement risk an aircraft takes holding this station in this period, with its arithmetic.
export function stationRisk(world, sim, asset, pir, station, period, profileName = station.profile) {
  const fx = sim.periods[period];
  const alerts = new Set(sim.detections.filter(d => d.sector === pir.sector && d.period < period).map(d => d.period)).size +
    (fx?.recon.has(asset.home.id) ? 1 : 0);
  const e = engagement(systemsFor(world, fx), station.centre, willingness(world, pir, period), asset.susceptibility, alerts);
  return {...e, alerts, warned: !!fx?.recon.has(asset.home.id), why: explainEngagement(e), ingress: ingressRisk(e.p), hourly: hourlyRisk(e.p),
    killShare: profileName === 'close' ? asset.close_kill_share ?? asset.kill_share : asset.kill_share};
}

function emptyPeriod(index, start, end) {
  return {index, start, end, ccd: new Set(), denied: new Set(), closeDenied: new Set(), satDown: new Map(), downlink: new Set(),
    comms: new Map(), systems: [], baseClosed: new Set(), nmc: new Set(), ped: false, surge: new Set(), recon: new Set(),
    red: null, white: []};
}

export function simulate(world, log = {}) {
  const seed = world.seed, duration = world.duration, P = world.meta.period_seconds, periods = world.meta.periods;
  const orders = [...(log.orders || [])].sort((a, b) => a.t - b.t);
  const reports = [...(log.reports || [])].sort((a, b) => a.t - b.t);
  const escalations = [...(log.escalations || [])].sort((a, b) => a.t - b.t);
  const pirs = world.pirs.map(p => ({...p, baseDeadline: p.deadline, changes: []}));
  const pirById = new Map(pirs.map(p => [p.id, p]));
  // A requirement whose subject is under way is addressed through the analyst's estimate of it: `aim(t)` is
  // where the reports received and the fixes marked by time t put it. Everything below that points at a
  // target (orbits, accesses, looks, weather, risk) goes through it; a fixed site has none and is itself.
  const fixes = tracksLive(world) ? [...(log.fixes || [])].sort((a, b) => a.t - b.t) : [];
  for (const p of pirs) if (isMoving(world, p)) p.aim = aimer(p, fixes);
  const sim = {periods: [], events: [], red: [], detections: [], satOutages: [], aircraft: new Map(), pirs, tips: [], rejected: [], fixes};
  const say = (t, kind, title, detail, more = {}) => sim.events.push({id: kind + '-' + sim.events.length, t, side: 'white', kind, title, detail, severity: 'info', ...more});
  const air = new Map();
  for (const asset of world.assets.filter(isAircraft)) {
    const start = asset.route[0], airborne = start.alt > 0;
    air.set(asset.id, {asset, phase: airborne ? 'holding' : 'parked', lat: start.lat, lon: start.lon, alt: start.alt,
      centre: airborne ? {lat: start.lat, lon: start.lon} : null, radius: HOLD_RADIUS_KM, angle: 0, profile: airborne ? 'standoff' : 'close',
      readyAt: 0, order: null, pir: null, route: [], timeline: [], checks: 0, nextCheck: Infinity, sorties: 0, detected: new Set()});
  }
  const pendingRed = [], redHistory = [];
  let orderIndex = 0, escalationIndex = 0, fx = null;

  const mark = (ac, t) => {
    const last = ac.timeline.at(-1), row = {t, phase: ac.phase, pir: ac.pir?.id || null, profile: ac.profile, order: ac.order?.id || null,
      readyAt: ac.readyAt, eta: ac.eta ?? null, damaged: !!ac.damaged, launchedAt: ac.launchedAt ?? null};
    if (!last || ['phase', 'pir', 'profile', 'order', 'readyAt', 'damaged'].some(k => last[k] !== row[k])) ac.timeline.push(row);
  };
  const sample = (ac, t) => {
    const last = ac.route.at(-1);
    if (last && last.t === t) Object.assign(last, {lat: ac.lat, lon: ac.lon, alt: ac.alt});
    else ac.route.push({t, lat: ac.lat, lon: ac.lon, alt: ac.alt});
  };
  const riskText = (sector, system) => {
    // what a new system does to the risk for a Reaper over the sector and for a stand-off aircraft outside it
    const probe = world.pirs.find(p => p.sector === sector) || {sector, ...world.sectors[sector]};
    const reaper = world.assets.find(a => a.profiles.close && !a.profiles.standoff), hale = world.assets.find(a => a.profiles.standoff);
    const p = fx.index, will = willingness(world, probe, p);
    const at = (asset, profile) => stationFor(world, asset, asset.holding || asset.home, {...probe, lat: world.sectors[sector].lat, lon: world.sectors[sector].lon}, profile).centre;
    const before = systemsFor(world, {systems: fx.systems.filter(s => s !== system)}), after = systemsFor(world, fx);
    const change = (asset, profile) => asset ? pctChange(engagement(before, at(asset, profile), will, asset.susceptibility).p,
      engagement(after, at(asset, profile), will, asset.susceptibility).p) : 'not applicable';
    return {risk_change: change(reaper, 'close'), standoff_change: change(hale, 'standoff')};
  };

  function redSnapshot(p, t) {
    const obs = [];
    const add = (kind, row) => obs.push({obs_id: `OBS-${p + 1}-${String(obs.length + 1).padStart(2, '0')}`, kind, ...row});
    const sectors = Object.values(world.sectors).sort((a, b) => a.id < b.id ? -1 : 1);
    for (const s of sectors) if (s.defended) add('own_sector', {sector: s.id, name: s.name});
    // Red knows its own programme: where its sensitive movements are, and which are under way in
    // this period (from a period before the adversary could ask about one until it completes).
    const mine = {}, now = {};
    for (const q of world.pirs) {
      mine[q.sector] = Math.min(mine[q.sector] ?? 9, q.priority);
      if (q.issued - P < t + P && q.deadline > t) now[q.sector] = Math.min(now[q.sector] ?? 9, q.priority);
    }
    for (const id of Object.keys(mine).sort()) add('own_activity', {sector: id, name: world.sectors[id].name, active: id in now,
      sensitivity: (id in now ? now[id] : mine[id]) === 1 && (id in now || !Object.keys(now).length) ? 'high' : 'routine',
      note: 'own force activity that higher command wants concealed'});
    const bases = [...new Set(world.assets.filter(isAircraft).map(a => a.home.id))].sort();
    // how near each airfield is to the activity now under way: the nearer, the more its sorties matter
    const live = Object.keys(now).length ? Object.keys(now) : Object.keys(mine);
    for (const b of bases) add('known_airfield', {base: b, name: world.bases[b].name,
      nearness: Math.round(Math.max(0, ...live.map(id => 1 - km(world.bases[b], world.sectors[id]) / 3500)) * 100) / 100});
    for (const b of [...fx.recon].sort()) {
      const ready = [...air.values()].filter(ac => ac.asset.home.id === b && ac.phase === 'parked' && ac.readyAt <= t);
      const reach = sectors.filter(s => ready.some(ac => km(ac.asset.home, s) <= ac.asset.speed_kmh * 5)).map(s => s.id);
      add('base_recon', {base: b, name: world.bases[b].name, ready: ready.map(ac => ac.asset.roster.type.split(' (')[0]).sort(), reach});
    }
    // Each satellite's most threatening pass over each sector this period. Red can work out the
    // orbit, the daylight, its own weather and the sensor's published resolution; it cannot know
    // whether the pass will be used. A satellite it has already knocked out is no threat.
    const passes = [];
    for (const sat of world.satellites.filter(isSatellite)) for (const s of sectors) {
      const optical = sat.sensor === 'EO';
      let best = null, count = 0;
      for (const x of passesFor(world, sat, s)) {
        if (x.start < t || x.start >= t + P) continue;
        if (sim.satOutages.some(o => o.sat === sat.id && x.start > o.passEnd && x.start < o.until)) continue;
        const look = satelliteLook(world, sat, s, x.tca);
        if (!look.ok || look.dark) continue;
        count++;
        const clear = optical ? cflos(cloudFraction(world.weather, s.lat, s.lon, x.tca / 3600), look.elevation, world.weather.cloud_aspect) : 1;
        // a radar identifies at any of these resolutions and can do no more, so sharpness counts for little;
        // a camera's sharpness decides whether it can classify or target
        const tier = tierOf(look.gsd), sharp = (optical ? {very_high: 1.1, high: 1, medium: .85} : {very_high: 1, high: 1, medium: .95})[tier] || .6;
        // Imagery is a threat only if it can be read and reported before the movements complete: a
        // late pass in the last period, or a commercial image still in delivery at the end, is not.
        const delivery = sat.national ? 0 : world.meta.commercial_latency_hours * 3600;
        const useful = Math.max(.25, Math.min(1, (duration - x.end - delivery) / (3 * 3600)));
        const threat = sharp * (optical ? .3 + .7 * clear : 1) * useful;
        // the site that could act against this pass: a laser near the sensor's line of sight, or a jammer near the scene
        const reach = optical ? dazzle(world.asat, s, positionAt(sat.route, x.tca)) : jam(world.asat, s), site = reach.parts[0];
        const share = site ? site.p / site.siteP : 0;
        const counter = share >= COUNTER_MIN ? {site: site.id, name: site.name, p: site.p, share: Math.round(share * 100) / 100} : null;
        if (!best || threat > best.threat + 1e-9) best = {x, look, clear, threat, counter, useful};
      }
      if (best) passes.push({asset: sat.id, asset_type: sat.type, sector: s.id, time: dtg(best.x.start), sensor: sat.sensor, camera: carriesCamera(sat), radar: carriesRadar(sat),
        national: !!sat.national, start: best.x.start, end: best.x.end, elevation: Math.round(best.look.elevation), gsd: Math.round(best.look.gsd * 100) / 100,
        clear: Math.round(best.clear * 100) / 100, threat: Math.round(best.threat * 1000) / 1000, useful: Math.round(best.useful * 100) / 100,
        passes: count, counter: best.counter,
        note: 'public orbital geometry; tasking unknown'});
    }
    for (const row of passes.sort((a, b) => a.start - b.start || (a.asset < b.asset ? -1 : 1))) add('public_pass', row);
    for (const d of sim.detections) if (d.period < p && world.sectors[d.sector].defended)
      add('aircraft_detection', {asset_type: d.type, sector: d.sector, turn_detected: d.period + 1, camera: d.camera, radar: d.radar});
    add('known_infrastructure', {channel: 'PRIMARY'});
    for (const ch of [...new Set(reports.filter(r => r.t < t && r.channel && r.action !== 'WITHHOLD').map(r => r.channel))].sort())
      add('comms_observed', {channel: ch});
    // He listens to both links, so he knows when one has already fallen silent this period
    // (weather, an outage): the White Cell's events are in force before he decides.
    for (const id of [...fx.comms.keys()].sort()) add('link_silent', {channel: id, name: world.comms.channels[id]?.name || id});
    for (const h of redHistory) add('own_history', h);
    return {turn: p + 1, max_turn: periods, budget: world.meta.red_budget, seed, observations: obs};
  }

  function applyRed(p, t, snapshot, moves) {
    const record = {period: p, t, estimate: estimate(world.doctrine, snapshot), moves: [], observations: snapshot.observations.length};
    for (const m of moves) {
      const source = snapshot.observations.find(o => o.obs_id === m.provenance);
      const row = {...m, label: world.doctrine.moves[m.type].label, effect: ''};
      if (m.type === 'DECEPTION') { fx.ccd.add(m.target); row.effect = `Camouflage, concealment and deception over ${world.sectors[m.target].name} until ${dtg(t + P)}.`; }
      else if (m.type === 'DOWNLINK_DEGRADATION') { fx.downlink.add(m.target); row.effect = `${m.target} downlink jammed until ${dtg(t + P)}.`; }
      else if (m.type === 'SAT_INTERRUPTION') {
        const sat = world.satellites.find(s => s.id === m.target);
        const until = Math.min(duration, source.start + world.meta.sat_disable_hours * 3600);
        const by = source.counter;
        sim.satOutages.push({sat: m.target, kind: sat.sensor === 'EO' ? 'dazzle' : 'jam', from: source.start, passEnd: source.end, until, sector: source.sector,
          site: by?.site || null, siteName: by?.name || null});
        row.effect = `${m.target} ${sat.sensor === 'EO' ? 'dazzled' : 'jammed'} on its ${dtg(source.start)} pass${by ? ' by the ' + by.name : ''}; payload offline until ${dtg(until)}.`;
        const story = first(world.narratives.SAT_INTERRUPTION?.[sat.sensor], x => x.fx === (sat.sensor === 'EO' ? 'dazzle' : 'jam'));
        say(source.end, 'sat_interrupted', `${sat.name}: payload offline`, `${story?.text || ''} ${sat.name} is unavailable until ${dtg(until)}.`.trim(),
          {severity: 'major', asset: sat.id, end: until, site: by?.site || null});
      } else if (m.type === 'COMMS_DISRUPTION') {
        const ch = world.comms.channels[m.target], stories = ch.disruptions || [];
        const story = stories[Math.floor(roll(seed, `comms:${p}:${m.target}`) * stories.length)] || {title: 'Channel disrupted', how: '', effect: '', restore: ''};
        fx.comms.set(m.target, {...story, source: 'red'});
        row.effect = `${ch.name} down until ${dtg(t + P)}: ${story.title}.`;
        say(t + 600, 'comms_down', `J6: ${ch.name} down`, `${story.title}. ${story.how} ${story.effect} The ${ch.name.toLowerCase()} is down until ${dtg(t + P)}.`,
          {severity: 'major', channel: m.target, end: t + P});
      } else if (m.type === 'AIRBORNE_DENIAL') {
        fx.denied.add(m.target);
        const stories = world.narratives.AIRBORNE_DENIAL || [], story = stories[Math.floor(roll(seed, `deny:${p}:${m.target}`) * stories.length)];
        row.effect = `Airspace over ${world.sectors[m.target].name} closed to ISR aircraft until ${dtg(t + P)}.`;
        say(t + 300, 'airspace_closed', `J2: air-defence closure over ${world.sectors[m.target].name}`,
          `${story?.text || ''} Any aircraft holding an orbit for ${world.sectors[m.target].name} will be turned away until ${dtg(t + P)}. Satellites are unaffected.`.trim(),
          {severity: 'major', sector: m.target, end: t + P});
      } else {
        pendingRed.push({type: m.type, target: m.target, period: p + 1});
        row.effect = 'Ordered now; in force next period.';
      }
      redHistory.push({action: m.type, target: m.target, turn_used: p + 1});
      record.moves.push(row);
    }
    fx.red = record;
    sim.red.push(record);
  }

  function openPeriod(p, t) {
    fx = emptyPeriod(p, t, t + P);
    sim.periods.push(fx);
    // Red's orders from last period arrive, and the adversary sees them arrive
    for (const m of pendingRed.filter(x => x.period === p)) {
      if (m.type === 'UAS_RECON') {
        fx.recon.add(m.target);
        say(t + 120, 'counter_recon', 'J2: OPFOR reconnaissance UAS off your airfield',
          `A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${world.bases[m.target].name} last period with line of sight to the flight line. ` +
          'Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.',
          {severity: 'moderate', base: m.target, end: t + P});
        continue;
      }
      const key = {FIGHTER_CAP: 'CAP', SAM_REDEPLOY: 'SAM_MOVE', SURFACE_PICKET: 'PICKET'}[m.type], spec = world.event_systems[key];
      if (!spec) continue;
      const sector = world.sectors[m.target];
      const system = {id: `${key}-${m.target}-${p + 1}`, name: spec.name, kind: spec.kind, range_km: spec.range_km, pk: spec.pk,
        readiness: spec.readiness, lat: sector.lat + (spec.dlat || 0), lon: sector.lon + (spec.dlon || 0), event: true, sector: m.target, until: t + P};
      fx.systems.push(system);
      say(t + 120, 'threat', spec.title, `${dtg(t)}. ` + capital(fill(spec.text, {sector: sector.name, ...riskText(m.target, system)})),
        {severity: 'major', sector: m.target, end: t + P});
    }
    // the White Cell's drawn events, each applied to the first candidate that fits the watch as it stands
    for (const ev of world.white_events.filter(e => e.period === p)) {
      const eff = ev.effect, c = ev.candidates, values = {};
      let ok = true;
      if (eff.comms_down) {
        const ch = world.comms.channels[eff.comms_down];
        fx.comms.set(eff.comms_down, {title: ev.title, how: '', effect: '', restore: '', source: 'white', cause: eff.cause});
        values.channel = ch.name.toLowerCase();
      } else if (eff.asset_down?.kind === 'sat') {
        const id = first(c.assets, a => !fx.satDown.has(a) && !sim.satOutages.some(o => o.sat === a && o.until > t));
        const sat = world.satellites.find(s => s.id === id);
        if (sat) { fx.satDown.set(id, {why: eff.asset_down.why, until: t + P}); Object.assign(values, {asset: sat.name, asset_type: sat.type}); }
        ok = !!sat;
      } else if (eff.asset_down?.kind === 'air') {
        const id = first(c.assets, a => air.get(a)?.phase === 'parked' && air.get(a).readyAt <= t);
        if (id) { const ac = air.get(id); fx.nmc.add(id); ac.readyAt = t + P; Object.assign(values, {asset: ac.asset.name, asset_type: ac.asset.roster.type}); }
        ok = !!id;
      } else if (eff.base_closed) {
        const id = first(c.bases, b => [...air.values()].some(ac => ac.asset.home.id === b && ac.phase !== 'lost'));
        if (id) { fx.baseClosed.add(id); values.base = world.bases[id].name; }
        ok = !!id;
      } else if (eff.latency?.vendor_pick) {
        const sat = world.satellites.find(s => s.id === first(c.assets, a => world.satellites.some(s => s.id === a)));
        if (sat) { fx.surge.add(sat.id); Object.assign(values, {asset: sat.name, asset_type: sat.type, latency: 'two hours'}); }
        ok = !!sat;
      } else if (eff.latency) fx.ped = true;
      else if ('deadline_shift' in eff) {
        const pir = pirById.get(first(c.pirs, id => { const q = pirById.get(id); return q.issued <= t && q.deadline - P > t && !reports.some(r => r.pir === id && r.t < t && r.action !== 'ESCALATE'); }));
        if (pir) { pir.deadline -= P; pir.changes.push({t, deadline: pir.deadline, why: 'brief'}); Object.assign(values, {pir: pir.id, deadline: dtg(pir.deadline)}); }
        ok = !!pir;
      } else if (eff.close_denied) {
        const id = first(c.sectors, s => world.sectors[s]);
        fx.closeDenied.add(id); values.sector = world.sectors[id].name;
      } else if (eff.partner_report) {
        const pir = pirById.get(first(c.pirs, id => pirById.get(id).issued <= t && pirById.get(id).deadline > t));
        if (pir) { sim.tips.push({t: t + 180, pir: pir.id, text: eff.partner_report}); Object.assign(values, {pir: pir.id, sector: world.sectors[pir.sector].name}); }
        ok = !!pir;
      }
      if (!ok) continue;
      const text = fill(ev.text.replace('turn {deadline}', '{deadline}').replace('{latency} period after collection instead of two', '{latency} after collection instead of six hours')
        .replace(/this period/g, `until ${dtg(t + P)}`).replace(/one period late/g, 'six hours late'), values);
      fx.white.push({...ev, values});
      say(t + 180, 'white_event', ev.title, `${dtg(t)}. ` + capital(text), {severity: ev.kind === 'support' ? 'info' : 'moderate', key: ev.key, end: t + P, tag: ev.tag});
    }
    const snapshot = redSnapshot(p, t);
    applyRed(p, t, snapshot, decide(world.doctrine, snapshot));
    const brief = metocBrief(world, p);
    say(t, 'metoc', `METOC: period ${p + 1}`, `${brief.pattern}. Winds aloft ${brief.wind}.`, {brief, period: p});
    if (p === 0) say(0, 'inject', 'J2: Operation CORAL SENTRY', `${dtg(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ` +
      `${pirs.filter(q => q.issued === 0).map(q => q.id).join(', ')}. Report by each requirement's latest time information is of value (LTIOV).`, {severity: 'major'});
    if (p === periods - 1) say(t, 'inject', 'J2: final reporting period', `${dtg(t)}. Final reporting period. At ${dtg(duration)} the Commander decides whether to move ` +
      'U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.', {severity: 'major'});
  }

  function launchOrRetask(ac, o, t) {
    const pir = pirById.get(o.pir), asset = ac.asset;
    if (!pir || !asset.profiles[o.profile] || pir.issued > o.t) return 'unknown requirement';
    if (fx.closeDenied.has(pir.sector) && o.profile === 'close') return 'stand-off restriction';
    const parked = ac.phase === 'parked';
    if (parked) {
      if (t < ac.readyAt) return 'not ready';
      if (fx.baseClosed.has(asset.home.id)) return 'airfield closed';
    } else if (!['transit', 'station', 'hold', 'holding', 'rtb'].includes(ac.phase) || ac.damaged) return 'unavailable';
    const station = stationFor(world, asset, ac, pir, o.profile, t);
    // an aircraft with a fuel limit is not sent where it could not hold at all before turning for home
    const leave = fuelLimit(asset, parked ? t : ac.launchedAt, station.centre);
    if (leave != null && t + Math.max(0, km(ac, station.centre) - station.radius) / asset.speed_kmh * 3600 >= leave) return 'not enough fuel';
    if (parked) {
      ac.sorties++; ac.launchedAt = t;
      say(t, 'launch', `${asset.name} airborne`, `${asset.roster.type} launched from ${asset.home.name} for ${pir.id}, ${pir.title}.`, {side: 'blue', asset: asset.id, pir: pir.id});
    }
    Object.assign(ac, {phase: 'transit', order: o, pir, profile: o.profile, centre: station.centre, radius: station.radius,
      entry: toward(station.centre, ac, station.radius), checks: 0, nextCheck: Infinity});
    ac.eta = t + km(ac, ac.entry) / asset.speed_kmh * 3600;
    return null;
  }

  function hit(ac, t, risk, k) {
    const asset = ac.asset, kill = roll(seed, `kill:${ac.order.id}:${k}`) < risk.killShare;
    const sector = world.sectors[ac.pir.sector].name, top = risk.parts[0];
    if (kill) {
      const story = world.narratives.ENGAGED?.[0]?.text || '';
      Object.assign(ac, {phase: 'lost', lostAt: t, alt: 0, nextCheck: Infinity});
      say(t, 'aircraft_lost', `${asset.name} shot down`, `${asset.roster.type} shot down by OPFOR air defences over ${sector} (${top.name}; period risk ${pct(risk.p)}). ` +
        `Airframe lost for the rest of the exercise. ${story}`, {severity: 'critical', side: 'blue', asset: asset.id, pir: ac.pir.id, risk});
    } else {
      const story = world.narratives.DAMAGED?.[0]?.text || '';
      Object.assign(ac, {phase: 'rtb', damaged: true, nextCheck: Infinity});
      say(t, 'aircraft_damaged', `${asset.name} mission-killed`, `${asset.roster.type} damaged by OPFOR air defences over ${sector} (${top.name}; period risk ${pct(risk.p)}). ${story} ` +
        `It will be in repair for ${world.meta.repair_hours} hours after it lands.`, {severity: 'critical', side: 'blue', asset: asset.id, pir: ac.pir.id, risk});
    }
  }

  function stepAircraft(ac, t) {
    const asset = ac.asset, move = asset.speed_kmh * STEP / 3600;
    if (ac.phase === 'lost') return;
    if ((ac.phase === 'turnaround' || ac.phase === 'repair') && t >= ac.readyAt) { ac.phase = 'parked'; ac.damaged = false; }
    const airborne = ['transit', 'station', 'hold', 'holding', 'rtb'].includes(ac.phase);
    if (!airborne) return;
    const sector = ac.pir && world.sectors[ac.pir.sector];
    const limit = ac.phase === 'rtb' ? null : fuelLimit(asset, ac.launchedAt, ac);
    if (limit != null && t >= limit) {
      Object.assign(ac, {phase: 'rtb', nextCheck: Infinity, eta: null});
      say(t, 'fuel', `${asset.name} off station: fuel`, `${asset.roster.type} has the fuel to reach ${asset.home.name} and no more` +
        `${ac.pir ? `; it has left its orbit for ${ac.pir.id}` : ''}. It will be turning round for ${asset.turnaround_hours} hours after it lands.`,
        {severity: 'moderate', side: 'blue', asset: asset.id, pir: ac.pir?.id});
    }
    const barred = ac.pir && (fx.denied.has(ac.pir.sector) || fx.closeDenied.has(ac.pir.sector) && ac.profile === 'close');
    if (ac.phase === 'station' && barred) {
      // turned away: withdraw to a hold outside the defended ring until the closure lifts
      ac.phase = 'hold'; ac.nextCheck = Infinity;
      ac.holdAt = toward(sector, asset.holding || asset.home, sector.ring_km + 90);
      say(t, 'turned_away', `${asset.name} turned away`, fx.denied.has(ac.pir.sector)
        ? `${asset.roster.type} orbit for ${ac.pir.id} denied by the OPFOR air-defence closure over ${sector.name}; holding outside the ring until ${dtg(fx.end)}.`
        : `${asset.roster.type} withdrew from its close orbit over ${sector.name} under the J3 stand-off restriction; holding until ${dtg(fx.end)}.`,
        {severity: 'major', side: 'blue', asset: asset.id, pir: ac.pir.id});
      if (sector.defended) detect(ac, fx.index);
    } else if (ac.phase === 'hold' && !barred) ac.phase = 'transit';
    ac.alt = Math.min(asset.cruise_alt_km, ac.alt + asset.cruise_alt_km * STEP / 600);
    if (ac.pir?.aim && (ac.phase === 'transit' || ac.phase === 'station')) {
      // the orbit is centred on the estimate and goes with it: a little each minute, or a long way at once
      // when a new report or a fix moves the estimate
      const station = stationFor(world, asset, ac, ac.pir, ac.profile, t);
      ac.centre = station.centre;
      if (ac.phase === 'transit') ac.entry = toward(station.centre, ac, station.radius);
    }
    if (ac.phase === 'transit' || ac.phase === 'hold' || ac.phase === 'rtb') {
      const goal = ac.phase === 'rtb' ? asset.home : ac.phase === 'hold' ? ac.holdAt : ac.entry, d = km(ac, goal);
      if (d > move) Object.assign(ac, toward(ac, goal, move));
      else {
        Object.assign(ac, {lat: goal.lat, lon: goal.lon});
        if (ac.phase === 'rtb') {
          const repair = ac.damaged;
          Object.assign(ac, {phase: repair ? 'repair' : 'turnaround', alt: 0, pir: null, order: null, launchedAt: null,
            readyAt: t + (repair ? world.meta.repair_hours : asset.turnaround_hours) * 3600});
          say(t, 'landed', `${asset.name} recovered`, `${asset.roster.type} landed at ${asset.home.name}; ${repair ? 'in repair' : 'turning round'} until ${dtg(ac.readyAt)}.`,
            {side: 'blue', asset: asset.id});
        } else if (ac.phase === 'transit') {
          if (barred) { ac.phase = 'station'; return stepAircraft(ac, t); }
          ac.phase = 'station'; ac.arrivedAt = t; ac.angle = bearing(ac.centre, ac); ac.eta = null; ac.ingress = true;
          ac.nextCheck = t + 120 + Math.floor(600 * roll(seed, `delay:${ac.order.id}:${ac.checks}`));
          say(t, 'on_station', `${asset.name} on station`, `${asset.roster.type} established its ${ac.profile === 'close' ? 'close' : 'stand-off'} orbit for ${ac.pir.id}, ${ac.pir.title}.`,
            {side: 'blue', asset: asset.id, pir: ac.pir.id});
        }
      }
    } else {                                              // circling: on station, or the holding orbit
      const angle = (ac.angle + move / ac.radius * 180 / Math.PI) % 360, next = destination(ac.centre, angle, ac.radius);
      if (ac.pir?.aim && km(ac, next) > move * 1.02) {
        // the estimate has moved under it (a new report, a fix): it flies to the orbit's new place at its own
        // speed, still on station for every other purpose
        Object.assign(ac, toward(ac, next, move));
        ac.angle = bearing(ac.centre, ac);
      } else { ac.angle = angle; Object.assign(ac, next); }
    }
    if (ac.phase === 'station') {
      if (sector.defended) detect(ac, fx.index);
      if (t >= ac.nextCheck) {
        const station = {centre: ac.centre, profile: ac.profile}, risk = stationRisk(world, sim, asset, ac.pir, station, fx.index);
        const k = ac.checks++, threshold = ac.ingress ? risk.ingress : risk.hourly;
        ac.nextCheck = (ac.ingress ? ac.arrivedAt : ac.nextCheck) + 3600;
        ac.ingress = false;
        if (risk.p > 0 && roll(seed, `engage:${ac.order.id}:${k}`) < threshold) hit(ac, t, risk, k);
      }
    }
  }
  function detect(ac, period) {
    const key = ac.pir.sector + ':' + period;
    if (ac.detected.has(key)) return;
    ac.detected.add(key);
    // (he knows the type he has detected, and what that type is published as carrying)
    sim.detections.push({sector: ac.pir.sector, period, asset: ac.asset.id, type: ac.asset.roster.type, camera: carriesCamera(ac.asset), radar: carriesRadar(ac.asset)});
  }

  for (let t = 0; t <= duration; t += STEP) {
    if (t % P === 0 && t < duration) openPeriod(t / P, t);
    while (escalationIndex < escalations.length && escalations[escalationIndex].t <= t) {
      const e = escalations[escalationIndex++], pir = pirById.get(e.pir);
      if (pir && pir.deadline + P <= duration) { pir.deadline += P; pir.escalated = e.t; pir.changes.push({t: e.t, deadline: pir.deadline, why: 'escalated'}); }
    }
    while (orderIndex < orders.length && orders[orderIndex].t <= t) {
      const o = orders[orderIndex++], ac = air.get(o.asset);
      if (!ac || ac.phase === 'lost') continue;
      if (o.rtb) {
        if (['transit', 'station', 'hold', 'holding'].includes(ac.phase)) { ac.phase = 'rtb'; ac.nextCheck = Infinity;
          say(t, 'rtb', `${ac.asset.name} returning to base`, `${ac.asset.roster.type} is recovering to ${ac.asset.home.name}.`, {side: 'blue', asset: ac.asset.id}); }
        continue;
      }
      const refused = launchOrRetask(ac, o, t);
      if (refused) sim.rejected.push({order: o.id, why: refused});
    }
    for (const ac of air.values()) { stepAircraft(ac, t); mark(ac, t); sample(ac, t); }
  }
  for (const pir of pirs) {
    // a subject under way comes with its last report, and a new one each reporting period while the requirement is open
    const reports = pir.aim ? pir.reports : [];
    say(pir.issued, 'pir_issued', `New requirement · ${pir.id}`, (pir.inject_text || `${pir.id}: ${pir.question} LTIOV: ${dtg(pir.baseDeadline)}.`) +
      (reports.length ? ' ' + reportText(reports[0], pir.motion) : ''), {pir: pir.id, severity: pir.priority === 1 ? 'major' : 'info'});
    for (const r of reports.slice(1)) if (r.received < pir.deadline) say(r.received, 'locating', `J2: locating report · ${pir.id}`,
      `${dtg(r.received)}. ${pir.id}, ${pir.title}. ${reportText(r, pir.motion)}`, {pir: pir.id, report: r.id});
    say(pir.deadline, 'pir_deadline', `LTIOV · ${pir.id}`, `The latest time information is of value for ${pir.id} has passed.`, {pir: pir.id, severity: 'moderate'});
  }
  for (const tip of sim.tips) say(tip.t, 'tip', `Tipper · ${tip.pir}`, `${tip.text}. Low confidence, single source: a tipper, not imagery.`, {pir: tip.pir});
  sim.events.sort((a, b) => a.t - b.t);
  for (const ac of air.values()) sim.aircraft.set(ac.asset.id, {asset: ac.asset, route: ac.route, timeline: ac.timeline, lostAt: ac.lostAt ?? null, sorties: ac.sorties});
  return sim;
}
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------------- queries on a simulated watch
export function aircraftAt(sim, id, t) {
  const ac = sim.aircraft.get(id);
  if (!ac) return null;
  let row = ac.timeline[0];
  for (const r of ac.timeline) { if (r.t > t) break; row = r; }
  const lost = ac.lostAt != null && t >= ac.lostAt;
  return {...row, ...positionAt(ac.route, t), lost, airborne: !lost && ['transit', 'station', 'hold', 'holding', 'rtb'].includes(row.phase)};
}

export function pirAt(sim, id, t) {
  const pir = sim.pirs.find(p => p.id === id);
  if (!pir) return null;
  let deadline = pir.baseDeadline;
  for (const c of pir.changes) if (c.t <= t) deadline = c.deadline;
  return {...pir, deadline, escalated: pir.escalated != null && pir.escalated <= t};
}
export function pirsAt(sim, t) {
  return sim.pirs.filter(p => p.issued <= t).map(p => pirAt(sim, p.id, t));
}

export function satelliteStatus(world, sim, sat, t) {
  const fx = sim.periods[periodOf(world, t)];
  const out = sim.satOutages.find(o => o.sat === sat.id && t > o.passEnd && t < o.until);
  if (out) return {down: true, why: out.kind === 'dazzle' ? 'Focal plane safed after laser dazzle' : 'Radar payload offline after jamming', until: out.until, code: 'offline'};
  const event = fx.satDown.get(sat.id);
  if (event) return {down: true, why: event.why === 'manoeuvre' ? 'Collision-avoidance manoeuvre' : 'Re-tasked to a national requirement outside the theater', until: event.until, code: event.why};
  if (fx.downlink.has(sat.id)) return {down: true, why: 'Downlink jammed: no connection to the satellite', until: fx.end, code: 'downlink'};
  return {down: false};
}

// What OPFOR does to one satellite pass over one target: a laser in the optics or noise in the radar.
export function passEffects(world, sim, sat, pir, pass) {
  // an ordered dazzle or jam is aimed at one scene: the same satellite looking elsewhere on that pass is untouched
  const red = sim.satOutages.find(o => o.sat === sat.id && pass.end >= o.from && pass.start <= o.passEnd && (!o.sector || o.sector === pir.sector));
  if (red) return {[red.kind]: 1, source: red.siteName || 'OPFOR counter-space action', site: red.site, ordered: true};
  // the draw is the pass's own: its start for a fixed site, its revolution for a subject under way (sensors.js)
  const key = `asat:${sat.id}:${pir.key}:${pass.key ?? pass.start}`, at = aimPoint(pir, pass.tca);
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
  const period = periodOf(world, t), fx = sim.periods[period];
  if (site.kind === 'asat_laser') {
    let track = null, firing = null;
    const open = pirsAt(sim, t);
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
      for (const pir of pirsAt(sim, t)) {
        const pass = passesFor(world, sat, pir).find(p => t >= p.start && t <= p.end);
        const e = pass && passEffects(world, sim, sat, pir, pass);
        if (e?.jam && e.site === site.id) jamming = {sat: sat.id, name: sat.name, pir: pir.id, until: pass.end, ordered: !!e.ordered};
      }
    }
    return {kind: 'jammer', jamming, alert: !!jamming, text: jamming ? `Jamming ${jamming.name} on its pass over ${jamming.pir} until ${dtg(jamming.until).slice(3)}.` : 'Not radiating against a pass.'};
  }
  // An air-defence system: alerted by ISR flights over the sectors it covers in earlier periods.
  // Reconnaissance of an airfield raises it a further step against sorties from that field only,
  // so that is told apart from the state the launchers show.
  const sectors = site.sector ? [site.sector] : Object.values(world.sectors).filter(s => s.defended && km(site, s) <= site.range_km).map(s => s.id);
  const flights = Math.max(0, ...sectors.map(id => new Set(sim.detections.filter(d => d.sector === id && d.period < period).map(d => d.period)).size));
  const watched = t >= fx.start + 120 ? [...fx.recon].sort() : [];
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
    (flights ? `, alerted by ISR flights over its sector in ${flights} earlier period${flights > 1 ? 's' : ''}.` : ', its standing state.') +
    (forewarned != null && forewarned > readiness ? ` Forewarned by reconnaissance of ${watched.map(b => world.bases[b].name).join(' and ')}: ${forewarned.toFixed(2)} against sorties from there.` : '') +
    (track ? ` Engagement radar on ${track.name}, ${Math.round(track.distanceKm)} km to the ${compass(track.bearing)}.` : ' No aircraft in its envelope.');
  return {kind: 'sam', readiness, erected, flights, warned: watched, forewarned, tracking: track, text, alert: flights > 0 || !!track};
}

// Everything about one collector's look at one requirement's target at time t, through the sensor the operator
// has chosen (`mode`) or, with none chosen, the one the collector opens on. Cloud, darkness, dazzle, jamming and
// camouflage are each the rule of the sensor the look is through.
export function lookAt(world, sim, asset, pir, t, mode = null) {
  const fx = sim.periods[periodOf(world, t)], hours = t / 3600;
  let look, extra = {};
  if (isSatellite(asset)) {
    const status = satelliteStatus(world, sim, asset, t);
    if (status.down) return {ok: false, reason: status.code, detail: status.why, until: status.until};
    look = satelliteLook(world, asset, pir, t, mode);
    if (!look.ok) return look;
    const pass = passesFor(world, asset, pir).find(p => t >= p.start && t <= p.end);
    const effects = pass ? passEffects(world, sim, asset, pir, pass) : {};
    extra = {pass, dazzle: effects.dazzle || 0, jam: effects.jam || 0, source: effects.source, commercial: !asset.national,
      latency: asset.national ? (fx.ped && asset.sensor === 'SAR' ? world.meta.period_seconds : 0)
        : (fx.surge.has(asset.id) ? 2 : world.meta.commercial_latency_hours) * 3600};
  } else {
    const at = aircraftAt(sim, asset.id, t);
    if (!at || at.lost) return {ok: false, reason: 'lost'};
    if (!at.airborne) return {ok: false, reason: 'ground'};
    if (at.damaged) return {ok: false, reason: 'damaged', detail: 'Sensor turret lost to battle damage'};
    if (severe(world.weather, at.lat, at.lon, hours)) return {ok: false, reason: 'weather', detail: 'Severe convection: the aircraft cannot hold a stable orbit here'};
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
  for (const pir of pirsAt(sim, t)) {
    const look = lookAt(world, sim, asset, pir, t, mode);
    if (look.ok) out.push({pir, look});
  }
  return out;
}

const CHANNEL_ORDER = ['PRIMARY', 'ALTERNATE', 'COURIER'];
export function channelsAt(world, sim, t) {
  const fx = sim.periods[periodOf(world, t)];
  // a fixed order, so the same exercise reads the same however its fields were written out
  const rank = id => { const i = CHANNEL_ORDER.indexOf(id); return i < 0 ? CHANNEL_ORDER.length : i; };
  return Object.entries(world.comms.channels).sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : 1)).map(([id, ch]) => {
    const down = fx.comms.get(id);
    return {id, name: ch.name, bearer: ch.bearer, desc: ch.desc, delay: (ch.delay || 0) * world.meta.period_seconds, up: !down,
      until: down ? fx.end : null, cause: down?.title || ''};
  });
}

// What tasking an aircraft against a requirement would mean, for each profile it can fly.
export function taskingOptions(world, sim, asset, pir, t) {
  const at = aircraftAt(sim, asset.id, t), period = periodOf(world, t), fx = sim.periods[period];
  return Object.entries(asset.profiles).sort(([a], [b]) => (a < b ? 1 : -1)).map(([name, profile]) => {   // stand-off before close
    // Against a subject under way the aircraft is sent to the estimate and flies after it: the orbit it will
    // take up, and so its look, its weather and its risk, are worked out round where dead reckoning on what
    // is known now puts the subject when the aircraft gets there.
    let aimed = pir;
    if (pir.aim) {
      const first = stationFor(world, asset, at, pir, name, t), arrive = t + Math.max(0, km(at, first.centre) - first.radius) / asset.speed_kmh * 3600;
      const ahead = pir.aim(Math.min(arrive, world.duration), t);
      aimed = {...pir, aim: () => ahead};
    }
    const station = stationFor(world, asset, at, aimed, name, t), target = aimPoint(aimed, t);
    const distance = Math.max(0, km(at, station.centre) - station.radius), eta = t + distance / asset.speed_kmh * 3600;
    const etaPeriod = periodOf(world, Math.min(eta, world.duration - 1));
    const risk = stationRisk(world, sim, asset, pir, station, period, name);
    const onStation = name === 'close' ? destination(station.centre, 0, station.radius) : station.centre;
    const from = {...onStation, alt: asset.cruise_alt_km}, seen = {...aimed, isar_target: pir.isar_identifies}, when = Math.min(eta, world.duration);
    const look = aircraftLook(world, asset, from, name, seen, when);
    // the other sensors the aircraft carries, as each would serve from this orbit: the operator chooses among them on station
    const others = sensorsOf(asset).filter(x => x.mode !== look.mode).map(x => ({mode: x.mode, label: x.label || MODE_TEXT[x.mode], look: aircraftLook(world, asset, from, name, seen, when, x.mode)}));
    // an aircraft with a fuel limit: when it must leave this orbit, counted from its launch (now, if it is on the ground)
    const leave = fuelLimit(asset, at.airborne ? at.launchedAt : t, station.centre);
    const fuel = leave == null ? null : {leave, seconds: Math.max(0, leave - eta), hours: asset.endurance_hours};
    let blocked = null;
    if (at.lost) blocked = 'Aircraft lost';
    else if (at.damaged) blocked = 'Mission-killed: recovering for repair';
    else if (at.phase === 'turnaround' || at.phase === 'repair' || at.phase === 'parked' && at.readyAt > t) blocked = `Not ready until ${dtg(at.readyAt)}`;
    else if (at.phase === 'parked' && fx.baseClosed.has(asset.home.id)) blocked = `${asset.home.name} is closed until ${dtg(fx.end)}`;
    else if (fx.closeDenied.has(pir.sector) && name === 'close') blocked = `J3 stand-off restriction over ${world.sectors[pir.sector].name} until ${dtg(fx.end)}`;
    else if (!look.ok) blocked = look.reason === 'horizon' ? 'Target below the horizon from this orbit' : 'Target out of sensor range from this orbit';
    else if (fuel && !fuel.seconds) blocked = 'Not enough fuel to hold this orbit and return';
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
    const search = pir.aim ? {reachKm: searchReachKm(asset, name), radiusKm: pir.aim(Math.min(eta, world.duration), t).radiusKm, widestKm: wide?.km ?? searchReachKm(asset, name), widestMode: wide?.mode ?? null} : null;
    return {profile: name, label: profile.label, station, distanceKm: distance, eta, late: eta >= pir.deadline, risk, look, others, blocked, fuel, search,
      denied: sim.periods[etaPeriod]?.denied.has(pir.sector) && etaPeriod === period, cloud,
      severe: severe(world.weather, onStation.lat, onStation.lon, eta / 3600)};
  });
}

// ---------------------------------------------------------------- the player's record
const EMPTY = () => ({v: 1, orders: [], shots: [], reports: [], escalations: [], fixes: [], seq: 0});
const keyFor = world => 'watchfloor.sentry.v1.' + JSON.stringify([world.id, world.seed, world.epoch]);
const games = new Map();

export function openGame(world, storage = globalThis.localStorage) {
  const key = keyFor(world);
  if (games.has(key)) { const g = games.get(key); g.world = world; return g; }
  let log = EMPTY();
  try { const saved = JSON.parse(storage?.getItem(key)); if (saved?.v === 1 && Array.isArray(saved.orders)) log = {...EMPTY(), ...saved}; } catch { /* start a fresh record */ }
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
    order(asset, pir, profile, t) {
      const o = {id: this.nextId('ORD'), t, asset, pir, profile};
      this.log.orders.push(o); this.save();
      const refused = this.sim.rejected.find(r => r.order === o.id);
      if (refused) { this.log.orders.pop(); this.save(); return {ok: false, why: refused.why}; }
      return {ok: true, order: o};
    },
    recall(asset, t) { this.log.orders.push({id: this.nextId('ORD'), t, asset, rtb: true}); this.save(); },
    escalate(pir, t) {
      const check = canEscalate(this.world, this, pir, t);
      if (!check.ok) return check;
      this.log.escalations.push({pir, t}); this.save();
      return {ok: true};
    },
    // An exposure is taken through a sensor the collector carries, and through no other.
    addShot(shot) {
      const collector = [...this.world.assets, ...this.world.satellites].find(a => a.id === shot.asset);
      if (!collector || !carries(collector, shot.mode)) throw new Error(`${shot.asset} carries no ${MODE_TEXT[shot.mode] || shot.mode} sensor`);
      this.log.shots.push(shot); this.save(false); return shot;
    },
    updateShot(id, patch) { const s = this.log.shots.find(x => x.id === id); if (s) { Object.assign(s, patch); this.save(false); } return s; },
    fileReport(report) { this.log.reports.push(report); this.save(); return report; },
    // A fix: the analyst marks, on one delivered exposure of a requirement whose subject is under way, where
    // the subject is. Nothing confirms it. It is the subject's position at the exposure's time, known from the
    // moment it is marked; marking the same exposure again replaces the mark from then on.
    markFix(shotId, place, t) {
      const shot = this.log.shots.find(s => s.id === shotId), pir = shot && this.world.pirs.find(p => p.id === shot.pir);
      if (!shot || !isMoving(this.world, pir)) return {ok: false, why: 'A fix is marked on an exposure of a requirement whose subject is under way'};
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
    reset() { this.log = EMPTY(); this.save(); }
  };
  games.set(key, game);
  return game;
}
export function forgetGames() { games.clear(); }

export function shotsAt(game, t, pirId) {
  return game.log.shots.filter(s => s.t <= t && (!pirId || s.pir === pirId));
}
// A shot reaches the analyst when it is delivered: at once for national systems and aircraft,
// hours later for a commercial order.
export const delivered = (shot, t) => !shot.bumped && shot.availableAt <= t;

export function reportsAt(game, t, pirId) {
  // newest first; of two filed at the same moment, the one filed second is the later
  return game.log.reports.map((r, i) => [r, i]).filter(([r]) => r.t <= t && (!pirId || r.pir === pirId)).sort((a, b) => b[0].t - a[0].t || b[1] - a[1]).map(([r]) => r);
}

export function canEscalate(world, game, pirId, t) {
  const pir = pirAt(game.sim, pirId, t), P = world.meta.period_seconds;
  const used = game.log.escalations.filter(e => e.t <= t).length;
  if (!pir) return {ok: false, why: 'Unknown requirement'};
  if (used >= world.meta.escalations) return {ok: false, why: 'No escalations left this exercise'};
  if (game.log.escalations.some(e => e.pir === pirId)) return {ok: false, why: `${pirId} has already been escalated once`};
  if (t >= pir.deadline) return {ok: false, why: 'The latest time of value has passed'};
  if (t < pir.deadline - P) return {ok: false, why: 'Escalation answers a deadline you cannot meet: it opens in the requirement\'s final reporting period'};
  if (pir.deadline + P > world.duration) return {ok: false, why: 'No reporting period remains, so an extension cannot be granted'};
  return {ok: true, left: world.meta.escalations - used};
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

export {supportOf, tierOf, explainDazzle, explainJam, lookAngles};

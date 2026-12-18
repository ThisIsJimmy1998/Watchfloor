// What each collector sees: when a satellite has access to a target, where an aircraft must be,
// and how sharp the picture is. Resolution tiers and the levels of intelligence they support are
// the turn trainer's: identify needs medium imagery, classify high, target very high; imaging
// radar identifies and never classifies or targets.
import {lookAngles, sunElevation} from './geo.js';
import {positionAt} from './timeline.js';
import {aimPoint} from './tracks.js';
import {toGeo} from './world-frame.js';

export const TIERS = ['low', 'medium', 'high', 'very_high'];
export const LEVELS = ['none', 'detect', 'identify', 'classify', 'target'];
export const TIER_TEXT = {low: 'low', medium: 'medium', high: 'high', very_high: 'very high'};
export const tierRank = t => TIERS.indexOf(t);
export const levelRank = l => LEVELS.indexOf(l);
export function tierOf(gsd) {
  return gsd < .4 ? 'very_high' : gsd <= 1 ? 'high' : gsd <= 2.5 ? 'medium' : 'low';
}
// National Imagery Interpretability Rating Scale estimate from ground sample distance.
export function niirs(gsd) {
  return Math.max(1, Math.min(8.5, 5 - 3.32 * Math.log10(gsd / .63)));
}
export const MODE_TEXT = {EO: 'Electro-optical', IR: 'Infrared', SAR: 'Synthetic aperture radar',
  ISAR: 'Inverse synthetic aperture radar'};
export const isRadar = mode => mode === 'SAR' || mode === 'ISAR';
// The few words the console's sensor control says for each mode.
export const MODE_SHORT = {EO: 'Camera', IR: 'Infrared', SAR: 'Radar', ISAR: 'Ship radar'};

export function isSatellite(a) { return a?.kind === 'satellite' && a.side === 'blue' && !!a.route?.length; }
export function isAircraft(a) { return a?.kind === 'aircraft' && a.side === 'blue' && !!a.profiles; }
export function isCollector(a) { return isSatellite(a) || isAircraft(a); }
export function collectors(world) { return [...world.assets.filter(isAircraft), ...world.satellites.filter(isSatellite)]; }
export function findCollector(world, id) { return collectors(world).find(a => a.id === id); }

// ---------------------------------------------------------------- what a collector carries
// A collector has one or more sensing modes (watchfloor/sentry.py SENSORS and SATELLITE_SENSORS) and the operator
// chooses among them. An exercise compiled before the list was carried has one sensor a satellite and, for an
// aircraft, what its profiles name: the list is read off those.
const carried = new WeakMap();
export function sensorsOf(collector) {
  if (!collector) return [];
  if (collector.sensors?.length) return collector.sensors;
  let list = carried.get(collector);
  if (list) return list;
  list = [];
  if (collector.kind === 'satellite') list.push({mode: collector.sensor, gsd: collector.gsd});
  else for (const p of Object.values(collector.profiles || {})) {
    if (!list.some(x => x.mode === p.mode)) list.push({mode: p.mode, gsd: p.gsd, ref_km: p.ref_km, max_km: p.max_km, range_km: p.range_km, land_gsd: p.land_gsd});
    if (p.night_mode && !list.some(x => x.mode === p.night_mode)) list.push({mode: p.night_mode, gsd: p.night_gsd, ref_km: p.ref_km, max_km: p.max_km});
  }
  carried.set(collector, list);
  return list;
}
export const modesOf = collector => sensorsOf(collector).map(s => s.mode);
export const carries = (collector, mode) => sensorsOf(collector).some(s => s.mode === mode);
export const sensorFor = (collector, mode) => sensorsOf(collector).find(s => s.mode === mode) || null;
export const carriesCamera = collector => modesOf(collector).some(m => !isRadar(m));
export const carriesRadar = collector => modesOf(collector).some(isRadar);
// The farthest a sensor is any use: a radar's range, or a turret's.
export const sensorReach = sensor => sensor.range_km || sensor.max_km || sensor.ref_km * 1.7;
// The farthest any sensor an aircraft carries can look.
export const longestReach = asset => Math.max(0, ...sensorsOf(asset).map(sensorReach));

const rules = world => world.meta.rules || {};
const minElevation = (world, sat) => rules(world).satellite_min_elevation?.[sat.sensor] ?? 25;
const epochOf = world => Date.parse(world.epoch);

// A satellite's look at a target at time t, or the reason it has none. A requirement whose subject is under
// way is looked at where the analyst's estimate puts it (tracks.js); any other target is where it is.
export function satelliteLook(world, sat, pir, t, mode = null) {
  // (every satellite here carries one sensor; a look asked for in another is a look it cannot give)
  if (mode && mode !== sat.sensor) return {ok: false, reason: 'mode'};
  const at = aimPoint(pir, t), a = lookAngles(at, positionAt(sat.route, t));
  if (a.elevation < minElevation(world, sat)) return {ok: false, reason: 'below'};
  const sun = sunElevation(at.lat, at.lon, epochOf(world) + t * 1000);
  mode = sat.sensor; const sin = Math.sin(a.elevation * Math.PI / 180);
  // an optical sensor loses sharpness off nadir: 30 cm straight down is about 75 cm at 30 degrees
  const gsd = mode === 'EO' ? sat.gsd / sin ** 1.3 : sat.gsd;
  const dark = mode === 'EO' && sun < (rules(world).eo_min_sun_degrees ?? 10);
  return {ok: true, mode, gsd, tier: tierOf(gsd), ...a, sun, dark};
}

// Every interval in the day when the satellite is high enough over the target to image it. For a subject
// under way the target is the estimate as it stood at each moment, so the passes are those of this watch's
// own record of fixes: they are kept with the estimate and worked out again when it changes.
const passCache = new WeakMap(), nodeCache = new WeakMap();
// The satellite's revolution at a time: how many times it has crossed the equator northbound. A pass over a
// subject under way opens a few seconds sooner or later as the estimate moves, but it is the same revolution,
// and the draws that belong to a pass (a laser's, a commercial bump) are made on that, so that marking a fix
// cannot change what Red did to a pass. A fixed site's passes never move and keep their start as their name.
function revolution(sat, t) {
  let nodes = nodeCache.get(sat.route);
  if (!nodes) { nodes = []; for (let i = 1; i < sat.route.length; i++) if (sat.route[i - 1].lat < 0 && sat.route[i].lat >= 0) nodes.push(sat.route[i].t); nodeCache.set(sat.route, nodes); }
  let n = 0;
  while (n < nodes.length && nodes[n] <= t) n++;
  return n;
}
// The ephemeris is sampled by the minute. Find the highest whole second
// around a sampled peak, using the same interpolated path as the live view.
function peakBetween(elevation, lo, hi) {
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (elevation(mid + 1) > elevation(mid)) lo = mid + 1;
    else hi = mid;
  }
  return {t: lo, e: elevation(lo)};
}

export function passesFor(world, sat, target, legacy = false) {
  const min = minElevation(world, sat);
  let routeCache = passCache.get(sat.route);
  if (!routeCache) passCache.set(sat.route, routeCache = {moving: new WeakMap(), fixed: new Map()});
  let entries = routeCache.fixed;
  if (target.aim) {
    entries = routeCache.moving.get(target.aim);
    if (!entries) routeCache.moving.set(target.aim, entries = new Map());
  }
  const key = sat.id + '/' + min + '/' + world.duration + '/' + legacy + '/' + target.lat + '/' + target.lon;
  if (entries.has(key)) return entries.get(key);
  const el = t => lookAngles(aimPoint(target, t), positionAt(sat.route, t)).elevation;
  // Approach both ends from inside the pass so the published edges
  // themselves are usable. Retain the original rounded opening for draws.
  function edge(outside, inside, rising) {
    // A saved commander's old schedule used a reversed test at closing.
    const keepVisible = rising || !legacy;
    let drawStart;
    for (let i = 0; i < (legacy ? 8 : 18); i++) {
      const mid = (outside + inside) / 2;
      const visible = el(mid) >= min;
      if (visible === keepVisible) inside = mid;
      else outside = mid;
      if (rising && i === 7) drawStart = Math.round(inside);
    }
    const time = legacy ? Math.round(inside) : rising ? Math.ceil(inside * 1000) / 1000 : Math.floor(inside * 1000) / 1000;
    return rising ? {start: time, ...(legacy || target.aim ? {} : {drawStart})} : time;
  }
  const passes = [];
  function close(open, end, peak) {
    if (!legacy && peak.i != null) {
      const refined = peakBetween(el, route[Math.max(0, peak.i - 1)].t, route[Math.min(route.length - 1, peak.i + 1)].t);
      if (refined.e > peak.e) peak = refined;
    }
    const pass = {sat: sat.id, ...open, end, tca: peak.t, maxElevation: peak.e};
    if (target.aim) pass.key = 'rev' + revolution(sat, pass.tca);
    passes.push(pass);
  }
  function graze(start, end) {
    // A grazing pass can fit between two samples, both below the mask.
    const peak = peakBetween(el, start, end);
    if (peak.e >= min) close(edge(start, peak.t, true), edge(end, peak.t, false), peak);
  }
  let open = null, best = null;
  const route = sat.route;
  let before = -Infinity, previous = -Infinity;
  for (let i = 0; i < route.length; i++) {
    const p = route[i], prior = route[i - 1];
    const e = lookAngles(aimPoint(target, p.t), p).elevation;
    if (e >= min) {
      if (!open) open = prior ? edge(prior.t, p.t, true) : {start: p.t};
      if (!best || e > best.e) best = {t: p.t, e, i};
    } else if (open) {
      close(open, edge(p.t, prior.t, false), best);
      open = best = null;
    } else if (!legacy && prior && previous >= before && previous > e && previous > 0) {
      graze(route[Math.max(0, i - 2)].t, p.t);
    }
    before = previous;
    previous = e;
  }
  if (open) close(open, world.duration, best);
  else if (!legacy && route.length > 1 && previous >= before && previous > 0)
    graze(route.at(-2).t, route.at(-1).t);
  entries.set(key, passes);
  return passes;
}

// Passes over a requirement's target from every satellite, each with its sensor and daylight.
export function accessList(world, pir, from = 0, to = world.duration) {
  const out = [];
  for (const sat of world.satellites.filter(isSatellite)) {
    for (const pass of passesFor(world, sat, pir)) {
      if (pass.end <= from || pass.start >= to) continue;
      const look = satelliteLook(world, sat, pir, pass.tca);
      out.push({...pass, mode: sat.sensor, national: !!sat.national, dark: !!look.dark, gsd: look.gsd, tier: look.tier});
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

// The farthest a profile's own sensor is any use: a radar's range, or a turret's.
export const reachOf = profile => profile.range_km || profile.max_km || profile.ref_km * 1.7;

// The sensor an aircraft's profile opens on at a place and time: the profile's own, and the infrared camera
// where the profile's is a daylight camera and it is dark there. This is what the game did before the operator
// could choose, and what it does until he does.
export function standardMode(world, profile, point, t) {
  if (profile.mode !== 'EO' || !profile.night_mode) return profile.mode;
  return sunElevation(point.lat, point.lon, epochOf(world) + t * 1000) < (rules(world).eo_min_sun_degrees ?? 10) ? profile.night_mode : 'EO';
}
// How sharp one sensor's picture is at a slant range: a camera's coarsens with range, a radar's does not.
export const sharpnessOf = (sensor, slantKm, ship = false) => !isRadar(sensor.mode) ? sensor.gsd * Math.max(.6, slantKm / sensor.ref_km)
  : sensor.mode === 'ISAR' && !ship ? sensor.land_gsd : sensor.gsd;
const belowHorizon = a => a.elevation < 1;
const outOfRange = (sensor, a) => a.slantKm > (isRadar(sensor.mode) ? sensor.range_km : sensorReach(sensor));
const tooSteep = (sensor, a) => sensor.max_el != null && a.elevation > sensor.max_el;

// The operator's pan has already been limited to the field about an in-range
// cue. If its centre would cross a sensor limit, keep the requested direction
// and stop at the edge. Use exactly the geometry checked for collection.
export function clampAircraftPan(asset, from, mode, cue, pan) {
  if (!pan.x && !pan.z) return pan;
  const sensor = sensorFor(asset, mode);
  if (!sensor) return {x: 0, z: 0};
  const radar = isRadar(mode);
  const allowed = fraction => {
    const a = lookAngles(toGeo(cue, pan.x * fraction, pan.z * fraction), from);
    return !belowHorizon(a) && !outOfRange(sensor, a) && !(radar && tooSteep(sensor, a));
  };
  if (allowed(1)) return pan;
  let lo = 0, hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (allowed(mid)) lo = mid;
    else hi = mid;
  }
  return {x: pan.x * lo, z: pan.z * lo};
}

// One sensor's picture of a point from a given geometry, or why it has none: the rule every aircraft look goes
// through, whoever chose the mode. `angles` are lookAngles(point, aircraft); `ship` says the point is a ship the
// maritime radar can image by its motion.
export function sensorLook(world, sensor, angles, sun, ship = false) {
  const mode = sensor.mode;
  if (!isRadar(mode)) {
    if (outOfRange(sensor, angles)) return {ok: false, reason: 'range', why: `beyond the camera's ${Math.round(sensorReach(sensor))} km`};
    const gsd = sharpnessOf(sensor, angles.slantKm);
    // a daylight camera pointed at a place where it is night is a picture of the dark: it may be taken, and shows nothing
    return {ok: true, mode, gsd, tier: tierOf(gsd), dark: mode === 'EO' && sun < (rules(world).eo_min_sun_degrees ?? 10)};
  }
  if (outOfRange(sensor, angles)) return {ok: false, reason: 'range', why: `beyond the radar's ${Math.round(sensor.range_km)} km`};
  // an imaging radar looks to the side: nearly straight down it has no range to resolve
  if (tooSteep(sensor, angles)) return {ok: false, reason: 'steep', why: `too steep for the radar (over ${sensor.max_el}°)`};
  // the Triton's maritime radar images ships by their motion; in that mode it does nothing useful ashore
  const gsd = sharpnessOf(sensor, angles.slantKm, ship);
  return {ok: true, mode, gsd, tier: tierOf(gsd), dark: false};
}

// An aircraft's look at a target from where it is now, on the profile it is flying, through the sensor the
// operator has chosen (`mode`) or, with none chosen, the one the profile opens on.
export function aircraftLook(world, asset, at, profileName, pir, t, mode = null) {
  const profile = asset.profiles[profileName];
  if (!profile || !(at.alt > .05)) return {ok: false, reason: 'ground', why: 'too low to collect on the target'};
  const point = aimPoint(pir, t), a = lookAngles(point, at);
  // a radar or turret needs a little grazing angle: under one degree the target is in the sea clutter at the horizon
  if (belowHorizon(a)) return {ok: false, reason: 'horizon'};
  const sun = sunElevation(point.lat, point.lon, epochOf(world) + t * 1000);
  const sensor = sensorFor(asset, mode || standardMode(world, profile, point, t));
  if (!sensor) return {ok: false, reason: 'mode', ...a};
  const look = sensorLook(world, sensor, a, sun, !!pir.isar_target);
  return look.ok ? {...look, ...a, sun} : {...look, ...a};
}

// The sensors an aircraft carries, as the console offers them for one target at one moment: which the profile
// opens on, which can be used from here and, for one that cannot, why. With no target they are simply listed.
export function modeOptions(world, asset, at, profileName, pir, t) {
  const profile = asset.profiles?.[profileName], point = pir ? aimPoint(pir, t) : null;
  const usual = profile && point ? standardMode(world, profile, point, t) : profile?.mode;
  return sensorsOf(asset).map(sensor => {
    const look = profile && pir && at ? aircraftLook(world, asset, at, profileName, pir, t, sensor.mode) : null;
    return {mode: sensor.mode, label: sensor.label || MODE_TEXT[sensor.mode], usual: sensor.mode === usual, ok: !look || look.ok, dark: !!look?.dark,
      why: !look || look.ok ? (look?.dark ? 'no daylight at the target' : '') : look.why || (look.reason === 'horizon' ? 'target below the horizon' : 'no look from here')};
  });
}

const RES_FOR_LEVEL = {identify: 'medium', classify: 'high', target: 'very_high'};

// Best support from mode and image sharpness alone, before visibility,
// interference or concealment are known. Shared with tasking previews.
export function resolutionLevel(pir, mode, tier) {
  const radar = isRadar(mode);
  let level;
  if (radar) {
    const can = mode === 'ISAR' ? pir.isar_identifies : pir.sar_identifies;
    level = tierRank(tier) >= tierRank('medium') && (can || pir.level === 'identify' && mode === 'SAR')
      ? 'identify' : tierRank(tier) >= tierRank(pir.detect_res === 'medium' ? 'medium' : 'low') ? 'detect' : 'none';
  } else {
    level = 'none';
    if (tierRank(tier) >= tierRank(pir.detect_res)) level = 'detect';
    for (const [l, res] of Object.entries(RES_FOR_LEVEL)) if (tierRank(tier) >= tierRank(res)) level = l;
    // infrared shows shape and heat, not markings or colour: one level below the same optical image
    if (mode === 'IR' && levelRank(level) > levelRank('identify')) level = LEVELS[levelRank(level) - 1];
  }
  return level;
}

// The highest level of intelligence one image supports for one requirement. This is the hidden
// rating of the evidence: it is never shown during the watch and is revealed in the outbrief.
//   visible: share of the scene's evidence in frame and unobscured (0 to 1)
// A requirement in two parts (tracks.js) is rated part by part. An exposure belongs to one of its two targets
// and records the share of that target's evidence it shows (`visible`) and, where the same picture shows the
// other part as well, the share of that (`also`). `parts` gives the support for each part by its id; the
// exposure's own level is the better of the two, since it bears on the requirement if it shows either.
// Camouflage is laid over the place: it never covers what has left it.
export function supportOf(pir, shot) {
  if (!pir?.parts || !shot) return rate(pir, shot, shot?.visible ?? 0, true);
  const moving = shot.pir ? shot.pir === pir.parts.moving.target : !!pir.of;
  const own = rate(pir, shot, shot.visible ?? 0, !moving), other = rate(pir, shot, shot.also ?? 0, moving);
  const best = levelRank(other.level) > levelRank(own.level) ? other : own;
  return {...best, parts: {[pir.parts[moving ? 'moving' : 'fixed'].id]: own, [pir.parts[moving ? 'fixed' : 'moving'].id]: other}};
}
function rate(pir, shot, visible, covered) {
  const none = {level: 'none', meets: false, readings: [], deceived: false, why: ''};
  if (!shot || shot.bumped) return {...none, why: 'not collected'};
  const fx = shot.fx || {};
  if (shot.dark) return {...none, why: 'no daylight at the target'};
  if ((fx.dazzle || 0) >= .5) return {...none, why: 'sensor dazzled'};
  if ((fx.jam || 0) >= .5) return {...none, why: 'radar jammed'};
  if (visible < .25) return {...none, why: 'target obscured or out of frame'};
  const tier = tierOf(shot.gsd), radar = isRadar(shot.mode);
  let level = resolutionLevel(pir, shot.mode, tier);
  if (visible < .6 && levelRank(level) > levelRank('detect')) level = 'detect';
  const deceived = covered && !!fx.ccd && !radar;
  if (deceived) level = levelRank(level) >= levelRank('detect') ? 'detect' : 'none';
  if (level === 'none') return {...none, why: 'too coarse to show the activity'};
  const identified = levelRank(level) >= levelRank('identify');
  return {level, deceived, meets: !deceived && levelRank(level) >= levelRank(pir.level),
    // what a careful analyst can defensibly report from this image
    readings: identified ? [pir.reading, 'CONSISTENT'] : ['CONSISTENT'],
    certainty: !identified ? 'POSSIBLE' : radar || shot.mode === 'IR' || levelRank(level) < levelRank(pir.level) ? 'PROBABLE' : 'CONFIRMED',
    why: deceived ? 'camouflage, concealment and deception over the target' : ''};
}

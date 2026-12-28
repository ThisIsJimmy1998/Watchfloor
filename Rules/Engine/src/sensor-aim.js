// Where a collector's sensor is pointed at each moment of the watch, before the operator touches it.
//
// A satellite off any access looks at the ground a little ahead of where it is, and the ground streams
// under it. As an access to an open requirement approaches, the sensor is cued onto the target the way an
// agile imaging satellite slews to a tasked point: the aim leaves the ground track, crosses the sea and
// arrives on the target a few seconds before the access opens, holds there while the satellite passes, and
// goes back to the track afterwards. An aircraft looks at the ground ahead of and below it until its target
// comes within reach of its sensor, and its aim runs out to the target as the range closes.
//
// A requirement whose subject is under way is cued where the analyst's estimate puts it (tracks.js), never where
// it is: the sensor arrives on the dead-reckoned position framing what the estimate could be out by, and the
// operator widens the field and steers to search. The wide-area radars have the search fields to do it.
//
// Everything here is a function of the exercise, the decision log and the watch time, so a replayed,
// rewound or reloaded watch points every sensor where it pointed before. Nothing here decides what an
// exposure is worth: access, reach and resolution are the rules' (sensors.js, game.js).
import {km, toward, bearing, destination, lookAngles, sunElevation} from './geo.js';
import {positionAt} from './timeline.js';
import {passesFor, isSatellite, clampAircraftPan, reachOf, isRadar, tierOf, niirs, sensorFor, sensorsOf, sensorLook, standardMode, sharpnessOf} from './sensors.js';
import {aircraftAt, lookAt, targetsFor, effectsAt, siteState, STEP} from './game.js';
import {cloudFraction, cflos} from './weather-field.js';
import {toLocal, toGeo} from './world-frame.js';
import {aimPoint, SEARCH, searchKind} from './tracks.js';
import {STATION_FROM_RADARS} from './reef-plan.js';
import {anchorOf, groundRange, horizonDip, LIMITS} from './sensor-horizon.js';
import {nearbyRed} from './red-patrols.js';
// The native renderer supplies the surroundings. Sensor math is unchanged.

export const AIM = {
  lead: 60,          // seconds before an access opens that a satellite's sensor leaves the ground track for the target
  settle: 6,         // seconds before the access by which it has arrived
  release: 30,       // seconds after the access closes over which it returns to the track
  ahead: 20,         // seconds of flight ahead of the satellite that it looks when nothing is tasked
  runIn: .35,        // an aircraft's aim starts for its target this fraction of the sensor's reach before the target is in reach
  turretDown: 38, radarDown: 25,   // depression of an aircraft's idle look, degrees
  // The widest field each kind of sensor shows and how far the operator may steer from the cued point, in metres:
  // the search table of tracks.js. An optical satellite and a turret have what they always had; the radars are
  // wide-area sensors (a radar satellite's wide swath, the Triton's maritime radar, the stand-off and penetrating
  // imaging radars). `idle` is the field shown when nothing is cued.
  wide: Object.fromEntries(Object.entries(SEARCH).map(([k, v]) => [k, v.field * 1000])),
  steer: Object.fromEntries(Object.entries(SEARCH).map(([k, v]) => [k, v.steer * 1000])),
  idle: {satellite: 40000, radarSatellite: 40000, turret: 6000, maritimeRadar: 40000, standoffRadar: 40000, radar: 40000, tacticalRadar: 25000},
  cover: 2.6,        // left alone, the sensor arrives on a subject under way showing this many times the radius its estimate could be out by
  floor: 20,         // a satellite's sensor is not steered below this elevation
};
const unit = v => Math.max(0, Math.min(1, v));
const smooth = v => { const t = unit(v); return t * t * (3 - 2 * t); };
// Leaving quickly and arriving slowly: three quarters of the way in half the time, the last fortieth in the last quarter.
export const arrive = s => 1 - (1 - smooth(s)) ** 2;

// Which kind of sensor a look is through: a satellite's by its sensor, an aircraft's by the profile it is flying
// (its turret also when it has gone over to infrared for the night).
export const kindOf = (source, mode, profile = null) => isSatellite(source) || profile ? searchKind(source, profile, mode) : isRadar(mode) ? 'radar' : 'turret';

// The cue weight of one pass at time t: 0 on the ground track, 1 on the target.
function passWeight(pass, from, t) {
  if (t < from) return arrive((t - (from - AIM.lead)) / (AIM.lead - AIM.settle));
  if (t <= pass.end) return 1;
  return 1 - arrive((t - pass.end) / AIM.release);
}

// Where the picture of a requirement is centred. The rules' point is what every access, range, angle and sharpness is
// worked out at, and it is not moved. But the real island is drawn where the island is, and the radar station of Fiery
// Cross stands a kilometre from the point the RADARS rule names, which is open sea. The picture of such a site is centred on
// the subject itself, [east, south] metres from the rule's point; steering is measured from there, and an exposure
// keeps that point as its `ref`, with the offset that was displayed as its `aim`.
export const SUBJECT = {RADARS: STATION_FROM_RADARS};
const subjectOf = pir => !pir.aim && SUBJECT[pir.key] || [0, 0];
export function subjectPoint(pir, t) {
  const at = aimPoint(pir, t), [x, z] = subjectOf(pir);
  return x || z ? toGeo(at, x, z) : at;
}

// A satellite's aim. `selected` is the requirement the operator has chosen among those in reach, if any;
// `reach` the requirements the rules say it can image now (a pass's times are rounded to the second, and a
// pass that only grazes the elevation limit can be inside them and still out of reach).
export function satelliteAim(world, sim, sat, t, selected = null, reach = null) {
  const idle = positionAt(sat.route, Math.min(world.duration, t + AIM.ahead));
  // Several requirements are often in access on one pass. The sensor stays on the operator's choice while that
  // is in access; otherwise on the target whose access opened first (the one it has been holding), a target it
  // can image before one it cannot quite; and only when nothing is in access on whichever target it is nearest
  // to arriving at or has just left.
  let cue = null, weight = 0, phase = 'idle', pass = null, rank = -1, opened = Infinity;
  for (const pir of sim.pirs) {
    for (const p of passesFor(world, sat, pir)) {
      const from = Math.max(p.start, pir.issued);
      if (from > p.end || t < from - AIM.lead || t > p.end + AIM.release) continue;
      const w = passWeight(p, from, t), inAccess = t >= from && t <= p.end, usable = !reach || reach.has(pir.id);
      const r = !inAccess ? 0 : !usable ? 1 : pir.id === selected ? 3 : 2;
      if (r > rank || r === rank && (r === 0 ? w > weight : r < 3 && from < opened)) { cue = pir; weight = w; pass = p; rank = r; opened = from; phase = t < from ? 'approach' : inAccess ? 'hold' : 'release'; }
    }
  }
  // (a subject under way is cued at its estimate, which is where its accesses were worked out)
  const cueAt = cue ? subjectPoint(cue, t) : null, point = cue ? toward(idle, cueAt, km(idle, cueAt) * weight) : {lat: idle.lat, lon: idle.lon};
  return {point: {lat: point.lat, lon: point.lon}, idle: {lat: idle.lat, lon: idle.lon}, cue, cueAt: cueAt && {lat: cueAt.lat, lon: cueAt.lon}, weight, phase, pass, from: positionAt(sat.route, t)};
}

// Each timed leg gives the tangent at its midpoint. Interpolate the turn
// angle across north, so equal intervals on a circular orbit rotate the
// image by equal amounts even between the simulator's minute samples.
function flightHeading(route, t) {
  const leg = (t - route[0].t) / STEP - .5;
  const i = Math.max(0, Math.min(route.length - 3, Math.floor(leg)));
  const a = route[i], b = route[i+1], c = route[i+2];
  if (!c || b.t - a.t !== STEP || c.t - b.t !== STEP) {
    const pre = positionAt(route, t - STEP/2), post = positionAt(route, t + STEP/2);
    return km(pre,post) > .01 ? bearing(pre,post) : 0;
  }
  const before = km(a,b) > .01, after = km(b,c) > .01;
  if (!before) return after ? bearing(b,c) : 0;
  const start = bearing(a,b);
  if (!after) return start;
  const turn = (bearing(b,c) - start + 540) % 360 - 180;
  return (start + Math.max(0, Math.min(1, leg - i)) * turn + 360) % 360;
}

// An aircraft's aim. Returns null when it is not flying.
export function aircraftAim(world, sim, asset, t, selected = null, targets = null) {
  const at = aircraftAt(sim, asset.id, t);
  if (!at || at.lost || !at.airborne || !(at.alt > .05)) return null;
  const profile = asset.profiles[at.profile] || Object.values(asset.profiles)[0], radar = isRadar(profile.mode);
  const heading = flightHeading(sim.aircraft.get(asset.id).route, t);
  const idle = destination(at, heading, at.alt / Math.tan((radar ? AIM.radarDown : AIM.turretDown) * Math.PI / 180));
  let cue = null, weight = 0, phase = 'idle';
  const inReach = targets ?? sim.pirs.filter(p => p.issued <= t).map(pir => ({pir, look: lookAt(world, sim, asset, pir, t)})).filter(x => x.look.ok);
  const pick = inReach.find(x => x.pir.id === selected) || inReach.find(x => x.pir.id === at.pir) || inReach[0];
  if (pick) { cue = pick.pir; weight = 1; phase = 'hold'; }
  else if (at.pir) {
    const pir = sim.pirs.find(p => p.id === at.pir), reach = reachOf(profile);
    if (pir) { const slant = lookAngles(aimPoint(pir, t), at).slantKm; weight = arrive(1 - (slant - reach) / (AIM.runIn * reach)); if (weight > 0) { cue = pir; phase = 'approach'; } }
  }
  const cueAt = cue ? subjectPoint(cue, t) : null, point = cue ? toward(idle, cueAt, km(idle, cueAt) * weight) : idle;
  return {point: {lat: point.lat, lon: point.lon}, idle: {lat: idle.lat, lon: idle.lon}, cue, cueAt: cueAt && {lat: cueAt.lat, lon: cueAt.lon}, weight, phase, from: at, profile, heading};
}

// How far the operator may steer from the cued point: a satellite's body slews tens of kilometres off a
// tasked point without re-planning the pass; a turret is held to the neighbourhood of what it is orbiting.
export function steerLimit(source, mode, profile = null) { return AIM.steer[kindOf(source, mode, profile)]; }
export function clampSteer(source, mode, pan, profile = null) {
  const limit = steerLimit(source, mode, profile), d = Math.hypot(pan.x, pan.z);
  return d <= limit ? {x: pan.x, z: pan.z} : {x: pan.x * limit / d, z: pan.z * limit / d};
}

// The sensor's look at a point of the ground from where the collector is: the geometry and the sharpness the
// sensor's own rule gives at that geometry, with the sun and the cloud at that place. This is what the picture
// is drawn with wherever the sensor points; it is the rules' own look when the point is a requirement's target.
export function lookFrom(world, source, from, mode, point, t, profile = null) {
  const a = lookAngles(point, from), hours = t / 3600;
  const sun = sunElevation(point.lat, point.lon, Date.parse(world.epoch) + t * 1000), low = sun < (world.meta.rules?.eo_min_sun_degrees ?? 10);
  let gsd;
  if (isSatellite(source)) { mode = source.sensor; gsd = mode === 'EO' ? source.gsd / Math.sin(Math.max(AIM.floor, a.elevation) * Math.PI / 180) ** 1.3 : source.gsd; }
  else {
    // through the sensor named (the operator's choice, or the one a look already under way was given), or the one
    // the profile opens on: its camera, and its infrared camera in the dark
    const sensor = sensorFor(source, mode) || (profile && sensorFor(source, standardMode(world, profile, point, t)));
    mode = sensor?.mode || profile?.mode || 'SAR'; gsd = sensor ? sharpnessOf(sensor, a.slantKm, true) : profile?.gsd ?? 1;
  }
  const radar = isRadar(mode), cloud = cloudFraction(world.weather, point.lat, point.lon, hours);
  return {mode, gsd, tier: tierOf(gsd), niirs: niirs(gsd), ...a, sun, dark: mode === 'EO' && low,
    cloud: radar ? 0 : cloud, cloudField: cloud, cflos: radar ? 1 : cflos(cloud, a.elevation, world.weather.cloud_aspect)};
}

// The requirement's own look moved to where the operator has steered. With no steering it is the rules' look
// untouched. Steered, the geometry, sharpness, sun and cloud are those of the point looked at; what OPFOR is
// doing to the pass, the delivery and the deception belong to the requirement and stay.
export function steeredLook(world, source, from, base, pir, pan, t, profile = null) {
  const cue = subjectPoint(pir, t);
  if (!pan || (!pan.x && !pan.z)) return {...base, at: {lat: cue.lat, lon: cue.lon}};
  const at = toGeo(cue, pan.x, pan.z);
  // a radar's sharpness against this requirement is the rules' (a ship-imaging radar is coarse ashore): only its geometry moves
  const here = lookFrom(world, source, from, base.mode, at, t, profile), keep = isRadar(base.mode) ? {gsd: base.gsd, tier: base.tier, niirs: base.niirs} : {};
  return {...base, ...here, ...keep, at};
}

// ---------------------------------------------------------------------------------------------------
// The whole sight at one moment: where the sensor is cued, where the operator has steered it from there, the
// look at that point and the frame round it. The console draws this; the tests and the render tool ask for
// the same thing. `pan` is the operator's steering in metres east and south of the cued point; `field` is the
// width of ground the operator has asked for, or null to let the sensor frame its own target.
//   size   {width, height} of the picture in pixels (the frame's shape, and where the zoom must stop)
//   mode   the sensor the operator has chosen among those the collector carries, or null for the one it opens on
//   gaze   an aircraft's turret lifted off the ground: {yaw, pitch, fov} in degrees (yaw a true bearing, pitch above
//          level, fov the lens's field across the picture), or null for the look at the cued point. A free look is for
//          seeing: it has no target chosen, so nothing can be collected through it.
export function sightOf(world, sim, source, t, {selected = null, pan = {x: 0, z: 0}, field = null, size = {width: 1920, height: 1200}, mode: wanted = null, gaze = null, feed = null} = {}) {
  const orbital = isSatellite(source), available = targetsFor(world, sim, source, t, wanted);
  // The aircraft console should never cycle to an expired requirement, or
  // attribute a steered exposure to one just because its site is nearby.
  const targets = feed === 'range' ? available.filter(x => t < x.pir.deadline) : available;
  const aim = orbital ? satelliteAim(world, sim, source, t, selected, new Set(targets.map(x => x.pir.id))) : aircraftAim(world, sim, source, t, selected, targets);
  if (!aim) return {ok: false, orbital, targets, aim: null};
  if (gaze && !orbital) { const free = freeSight(world, sim, source, t, aim, targets, gaze, size, wanted); if (free) return free; }
  const profile = aim.profile || null, chosen = aim.cue && aim.weight >= 1 ? targets.find(x => x.pir.id === aim.cue.id) || null : null;
  const mode = orbital ? source.sensor : chosen ? chosen.look.mode : null;
  let steer = clampSteer(source, mode || wanted || profile?.mode, pan, profile);
  if (!orbital && chosen && feed === 'range') {
    steer = clampAircraftPan(source, aim.from, chosen.look.mode, aim.cueAt, steer);
  }
  let look, at;
  if (chosen) { look = steeredLook(world, source, aim.from, chosen.look, chosen.pir, steer, t, profile); at = look.at; }
  else { at = steer.x || steer.z ? toGeo(aim.point, steer.x, steer.z) : aim.point; look = {...lookFrom(world, source, aim.from, wanted, at, t, profile), dazzle: 0, jam: 0, ccd: false}; }
  const kind = kindOf(source, look.mode, profile), shape = Math.min(4, 3 * size.width / size.height);
  // Left alone, the sensor shows a wide field on the way and closes on its target as the target comes into it:
  // on a fixed site to the site's own frame, on a subject under way to the area its estimate could be out by.
  const estimate = aim.cue?.aim ? aim.cue.aim(t) : null;
  // (the field is the picture's width: the ring of the uncertainty has to fit its height)
  const site = aim.cue ? Math.max(aim.cue.extent_m * shape / 4, estimate ? Math.min(AIM.wide[kind], AIM.cover * estimate.radiusKm * 1000 * Math.max(1, size.width / size.height)) : 0) : 0;
  const away = aim.cue ? km(aim.point, aim.cueAt) * 1000 : Infinity;
  const self = aim.cue ? site * (AIM.idle[kind] / site) ** smooth(away / (.45 * AIM.idle[kind])) : AIM.idle[kind];
  // The console has one magnifier per aircraft. Switching bands changes
  // detector sampling and evidence quality but must not push the lens out.
  let finest = look.gsd;
  if (!orbital && chosen) {
    for (const sensor of sensorsOf(source)) {
      const other = sensorLook(world, sensor, look, look.sun, !!chosen.pir.isar_identifies);
      if (other.ok) finest = Math.min(finest, other.gsd);
    }
  }
  const narrowest = Math.min(finest / 3 * size.width, AIM.wide[kind]), shown = Math.max(narrowest, Math.min(AIM.wide[kind], field ?? self));
  const extent = Math.max(aim.cue ? aim.cue.extent_m : 0, shown * 4 / shape), fx = effectsAt(sim, t);
  return {ok: true, orbital, kind, feed, targets, aim, chosen, steer, at, look, profile, mode: wanted, field: shown, auto: self, narrowest, widest: AIM.wide[kind], extent, zoom: extent * shape / (4 * shown), estimate,
    view: {...look, at, orbital, extent, zoom: extent * shape / (4 * shown),
      flare: chosen && look.dazzle ? {...aim.cueAt} : null,
      // camouflage is laid against the eye and the camera; a radar sees through it
      scenes: world.pirs.map(pir => ({pir, ccd: !isRadar(look.mode) && fx.ccd.has(pir.sector) && !!pir.deceivable}))}};
}
// ---- The free look. A turret is a camera on a gimbal: lifted off its target it sees the sea to the horizon and
// the sky over it, from where the aircraft is. Its television camera serves from full day down through the
// twilight; in the dark it is the infrared. A radar has no such view.
export const FREE = {twilight: -6, ahead: 26};       // degrees: the sun's elevation below which the turret goes over to infrared; the lens's field when first turned ahead
// The camera a free look is through, among the sensors the aircraft carries (sensors.js): the one asked for, or
// its television camera, or its infrared. An aircraft with a radar and no camera has none, and no free look.
export const turretOf = (source, mode = null) => isSatellite(source) ? null : (mode && !isRadar(mode) && sensorFor(source, mode)) || sensorFor(source, 'EO') || sensorFor(source, 'IR') || null;
export const canGaze = source => !!turretOf(source);
// The lens of a free look: the angle one sample spans (radians) and the narrowest field worth showing (degrees).
export function lensOf(sensor, width) {
  const ifov = sensor.gsd / ((sensor.ref_km || 15) * 1000);
  return {ifov, narrowest: Math.min(LIMITS.wide, ifov / 3 * width * 180 / Math.PI), widest: LIMITS.wide};
}
// The turret's line of sight when it is on the ground point `at`, as a free look would hold it: for lifting off a
// target without a jump.
export function gazeAt(from, at, fieldMetres) {
  const a = lookAngles(at, from), alt = from.alt * 1000, level = km(from, at) * 1000;
  return {yaw: bearing(from, at), pitch: -Math.atan2(alt + level * level / 12742017.6, Math.max(1, level)) * 180 / Math.PI, fov: Math.max(.05, 2 * Math.atan(fieldMetres / 2 / (a.slantKm * 1000)) * 180 / Math.PI)};
}
// `wanted` is the sensor the operator has chosen, if any. With a radar chosen, or on a collector that opens on
// its radar and has had no camera chosen, there is no free look: the console offers none.
function freeSight(world, sim, source, t, aim, targets, gaze, size, wanted) {
  const standing = wanted || aim.profile?.mode;
  if (!standing || isRadar(standing) || !canGaze(source)) return null;
  const from = aim.from, sunHere = sunElevation(from.lat, from.lon, Date.parse(world.epoch) + t * 1000), profile = aim.profile;
  const day = sunHere > FREE.twilight, mode = wanted || (day && sensorFor(source, 'EO') ? 'EO' : sensorFor(source, 'IR') ? 'IR' : 'EO');
  const lens = lensOf(turretOf(source, mode), size.width), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  for (const sensor of sensorsOf(source)) {
    if (!isRadar(sensor.mode)) lens.narrowest = Math.min(lens.narrowest, lensOf(sensor, size.width).narrowest);
  }
  if (gaze.locked) gaze = {...gaze, yaw: aim.heading, pitch: 0};
  const free = {lat: from.lat, lon: from.lon, alt: from.alt * 1000, yaw: ((gaze.yaw % 360) + 360) % 360, pitch: clamp(gaze.pitch, LIMITS.down, LIMITS.up), fov: clamp(gaze.fov, lens.narrowest, lens.widest), ifov: lens.ifov};
  const at = anchorOf(free), base = lookFrom(world, source, from, mode, at, t, profile), fx = effectsAt(sim, t);
  const reach = groundRange(free.alt, free.pitch), slant = Number.isFinite(reach) ? Math.hypot(reach, free.alt) : Infinity;
  // (the ground across the picture where the line of sight comes down, for everything that asks how wide a view is)
  const across = 2 * Math.tan(free.fov * Math.PI / 360) * Math.min(slant, 4e5), look = {...base, mode, gsd: lens.ifov * Math.min(slant, 4e5), dazzle: 0, jam: 0, ccd: false, dark: false};
  return {ok: true, orbital: false, kind: 'turret', free, targets, aim, chosen: null, steer: {x: 0, z: 0}, at, look, profile, field: across, auto: across, narrowest: lens.narrowest, widest: lens.widest,
    extent: across, zoom: 1, estimate: null, horizon: {dip: horizonDip(free.alt), reach, heading: aim.heading},
    view: {...look, at, orbital: false, extent: across, zoom: 1, free, flare: null, own: source.id,
      scenes: world.pirs.map(pir => ({pir, ccd: fx.ccd.has(pir.sector) && !!pir.deceivable}))}};
}
// The frame an exposure records: the requirement's site frame centred on the point the sensor is aimed at,
// whatever the console's zoom. The sensor collects that frame at its ground sample distance; zoom on the
// console is for looking, and the analyst magnifies the collected image at the exploitation desk. Steering
// moves the frame, and can carry part of the target out of it.
export function exposureFrame(sight, pir) {
  return {extent: pir.extent_m, zoom: 1};
}
// The view of the world an exposure recorded, from its record, for drawing it again: the exploitation desk
// shows any part of an exposure at the sensor's own resolution by asking the renderer for the same picture.
// Everything that made the picture is in the record or follows from the exercise and the time it was taken.
export function viewOfShot(world, sim, shot) {
  const pir = sim.pirs.find(p => p.id === shot.pir), radar = isRadar(shot.mode), fx = effectsAt(sim, shot.t), done = shot.fx || {};
  const ref = refOf(pir, shot), at = shot.aim ? toGeo(ref, shot.aim.x, shot.aim.z) : {lat: ref.lat, lon: ref.lon};
  // (the country round the sites that the picture saw is drawn again with it: country-places.js)
  return {...nearbyRed(sim,{at,extent:shot.extent,orbital:!!shot.orbital},shot.t),at, mode: shot.mode, orbital: !!shot.orbital, azimuth: shot.azimuth, elevation: shot.elevation, slantKm: shot.slantKm, gsd: shot.gsd, dark: !!shot.dark,
    dazzle: done.dazzle || 0, jam: done.jam || 0, flare: done.dazzle ? {lat: ref.lat, lon: ref.lon} : null, frameId: shot.frame || null,
    // Older radar frames were rotated to the flight track or, before that,
    // north-up. Never rotate their stored pixels or regrade their evidence.
    radarTrack: radar && !shot.orbital && shot.projection !== 'oblique' ? shot.radarTrack ?? 0 : undefined,
    extent: shot.extent, zoom: shot.crop.zoom, cropX: shot.crop.x || 0, cropY: shot.crop.y || 0,
    scenes: world.pirs.map(p => ({pir: p, ccd: p.id === pir.id ? !!done.ccd : !radar && fx.ccd.has(p.sector) && !!p.deceivable}))};
}
// The point of the Earth an exposure's record is laid out about: the site of a fixed requirement; for a subject
// under way the estimate the sensor was cued to when the exposure was taken, and for a site in SUBJECT the subject's own
// place, which the record keeps (`ref`).
// The measuring tool's metres and the exposure's `aim` are east and south of this point, so a mark on the
// exposure is a place on the Earth.
export const refOf = (pir, shot) => shot.ref || {lat: pir.lat, lon: pir.lon};
// The place on the Earth of a ground point of an exposure given in the measuring tool's metres.
export const placeOn = (pir, shot, point) => toGeo(refOf(pir, shot), point.x, point.z);

// Which requirement an exposure belongs to, and what it records. It is the one the sensor is cued to unless the
// operator has steered onto another that is also in reach: an exposure belongs to the requirement whose evidence
// it shows. A frame that shows none of any is a picture of the sea, kept against the cued requirement and worth
// nothing. `visible(view, pir)` is the share of a requirement's evidence a view shows (sensor-view.js).
export function exposureOf(world, sim, source, t, sight, size, visible) {
  const offer = x => {
    const ref = subjectPoint(x.pir, t), own = x.pir.id === sight.chosen.pir.id, offset = own ? sight.steer : toLocal(ref, sight.at);
    const look = own ? sight.look : sightOf(world, sim, source, t, {selected: x.pir.id, pan: offset, field: sight.field, size, mode: sight.mode, feed: sight.feed}).look, frame = exposureFrame(sight, x.pir);
    // (a requirement whose sensor limits do not let it look here is not offered)
    if (!own && (!look.at || km(look.at, sight.at) > .05)) return null;
    const view = {...sight.view, ...look, at: sight.at, ...frame, flare: look.dazzle ? {lat: ref.lat, lon: ref.lon} : null};
    return {pir: x.pir, look, offset, frame, view, seen: visible(view, x.pir), ref: x.pir.aim || SUBJECT[x.pir.key] ? {lat: ref.lat, lon: ref.lon} : null};
  };
  let taken = offer(sight.chosen);
  if (!taken.seen) for (const other of sight.targets) {
    const candidate = other.pir.id === taken.pir.id ? null : offer(other);
    if (candidate && candidate.seen > taken.seen) taken = candidate;
  }
  return taken;
}
export {toLocal, toGeo};

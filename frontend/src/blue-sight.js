// The sight of a Blue aircraft near its field, and what of Blue's own bases and aircraft stands in any sight.
//
// sensor-aim.js works out where a collector's sensor points from the rules' route. Near its base an aircraft is
// drawn on its true path (blue-flight.js), which the rules' route does not follow: parked, taxiing, on the runway,
// climbing out, or coming down its final approach. There the operator's picture is the free look from where the
// turret really is: a metre or two above the pavement on the ground, level and looking ahead; along the runway on
// the take-off run; ahead and a little down in the climb and on the approach. It hands over to sensor-aim.js's own
// sights at the moment the drawn path joins the rules' route, from the same place, so nothing jumps.
//
// An aircraft with an imaging radar and no camera (the RQ-4B, the RQ-180) has no such picture: its radar does not
// transmit on the ground or below 600 m, and the console can instead show an unrecordable airfield view. Above that its
// radar picture is the rules' own.
//
// Nothing here decides what an exposure is worth. In a sight from the field no target is chosen and nothing can be
// collected; what a requirement in reach would be is still the rules' answer, passed through untouched.
import {sightOf as ruledSight, turretOf, lensOf, lookFrom, FREE} from './sensor-aim.js';
import {isSatellite, isRadar, sensorFor} from './sensors.js';
import {targetsFor, effectsAt, siteState} from './game.js';
import {km, bearing, destination, sunElevation} from './geo.js';
import {toLocal} from './world-frame.js';
import {drawnBase} from './field-anchors.js';
import {LIMITS, REACH, horizonDip, groundRange, drop} from './sensor-horizon.js';
import {flybyPair} from './intercept.js';
import {trafficAt, visitorActivity, standBrakingAt} from './blue-traffic.js';
import {flightAt, blueNear, FLIGHT} from './blue-flight.js';
import {basePlaces, airframeOf} from './blue-bases.js';
import {nearbyRed} from './red-patrols.js';
import {withCountries} from './country-places.js';

const RAD = Math.PI / 180, unit = v => Math.max(0, Math.min(1, v));
export const FIELD_VIEW = {level: -1.2, lens: FREE.ahead, anchor: 800, anchorPerMetre: 30, seenWithin: 60, nearAim: 12};

// The bases a view can see: one a plan picture's frame reaches, or one within sight of a free look's camera. A
// picture far from every base has none, and so costs nothing for them.
export function basesInView(world, view) {
  const plan = view.orbital || isRadar(view.mode);
  return basePlaces(world).filter(p => {
    const d = km(p, view.at) * 1000;
    return view.free ? km(p, view.free) <= FIELD_VIEW.seenWithin || d <= FIELD_VIEW.nearAim * 1000 : d <= view.extent * (plan ? .75 : 2.4) + p.extent_m / 2;
  });
}
// Add to a sight's view the bases it can see and the Blue aircraft drawn at them, and the country round the sites
// that it can see (country-places.js).
export function withBases(world, sim, t, sight) {
  if (!sight?.ok || !sight.view) return sight;
  sight.view = withCountries(world, sight.view, (site, at) => siteState(world, sim, site, at));
  sight.view = {...sight.view, ...nearbyRed(sim,sight.view,t)};
  const {free, own} = sight.view;
  if (free && own && sim.intercepts?.length) {
    const pass = sim.intercepts.findLast(c => c.asset===own && t>=c.t && t<c.t+70);
    if (pass) {
      const others = (sight.view.redAir || []).filter(a => a.id!==pass.patrol && a.id!==pass.patrol+'-2');
      sight.view.redAir = [...others, ...flybyPair(pass,free,sight.horizon.heading,t)];
    }
  }
  const near = basesInView(world, sight.view);
  if (!near.length) return sight;
  sight.view = {...sight.view, scenes: [...sight.view.scenes, ...near.map(pir => ({pir, ccd: false}))],
    traffic: near.flatMap(p => trafficAt(world, sim, t, p.base)), blue: blueNear(world, sim, t, new Set(near.map(p => p.base)))};
  return sight;
}

// Where the turret looks when the operator has not turned it: ahead. On the ground level, a little below the
// horizon; in the air with the horizon in the upper part of the picture, as the console's own look ahead has it.
export function aheadOf(flight, size, fov = FIELD_VIEW.lens) {
  const up = unit(flight.agl / 120), air = -(horizonDip(Math.max(1, flight.alt * 1000)) + fov * size.height / size.width / 4);
  return {yaw: flight.heading, pitch: FIELD_VIEW.level + (air - FIELD_VIEW.level) * up * up * (3 - 2 * up), fov};
}

// The sight from an aircraft on its field or on its drawn path: a free look from the turret. `gaze` is where the
// operator has turned it ({yaw, pitch, fov}), or null for ahead.
function fieldSight(world, sim, source, t, flight, targets, {gaze, size, mode: wanted}) {
  const epoch = Date.parse(world.epoch), day = sunElevation(flight.lat, flight.lon, epoch + t * 1000) > FREE.twilight;
  const mode = wanted && !isRadar(wanted) && sensorFor(source, wanted) ? wanted : day && sensorFor(source, 'EO') ? 'EO' : sensorFor(source, 'IR') ? 'IR' : 'EO';
  const lens = lensOf(turretOf(source, mode) || {gsd: .2, ref_km: 1}, size.width), spec = airframeOf(source), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const want = gaze || aheadOf(flight, size), yaw = ((want.yaw % 360) + 360) % 360, pitch = clamp(want.pitch, LIMITS.down, LIMITS.up), fov = clamp(want.fov, lens.narrowest, lens.widest);
  // the turret: under the nose, ahead of the aircraft's middle, lifted with the nose when the aircraft is
  const eye = destination(flight, flight.heading, spec.nose / 1000), high = flight.alt * 1000 + spec.eye + spec.nose * Math.sin((flight.pitch || 0) * RAD);
  // The picture is laid out about a point of the ground ahead. Low down that point is kept near, so that the flat
  // ground the field is built on is the ground under the aircraft and not a plane touching the Earth far ahead.
  const agl = Math.max(spec.eye, flight.agl + spec.eye), cap = agl < 5000 ? Math.max(FIELD_VIEW.anchor, FIELD_VIEW.anchorPerMetre * agl) : REACH;
  const reach = groundRange(agl, pitch), out = Math.max(40, Math.min(cap, REACH, reach)), at = destination(eye, yaw, out / 1000);
  // (the renderer lowers a scene by the Earth's fall at the scene's own middle and the camera by the fall where the
  // camera is; near the ground the difference is metres, so the camera's height is given as its height above the field)
  // (and since an aircraft may now meet the rules' route, or leave it, below 5 km, the field's frame is let go over the minute
  // before the join and taken up over the minute after the leaving: `blend`, from blue-flight.js)
  const home = drawnBase(source.home), a = toLocal(at, eye), o = toLocal(at, home), level = unit((5000 - flight.agl) / 3000) * (flight.blend ?? 1);
  const alt = high + level * (drop(Math.hypot(a.x, a.z)) - drop(Math.hypot(o.x, o.z)));
  // (`agl`: the camera's height above the ground beneath it, for a renderer that must not clip the pavement it stands on)
  const free = {lat: eye.lat, lon: eye.lon, alt, agl, yaw, pitch, fov, ifov: lens.ifov,
    fieldPixel: Math.max(lens.ifov, 2 * Math.tan(fov * RAD / 2) / size.width)};
  const from = {lat: eye.lat, lon: eye.lon, alt: alt / 1000}, profile = source.profiles[flight.profile] || Object.values(source.profiles)[0];
  const slant = Number.isFinite(reach) ? Math.hypot(reach, agl) : Infinity, across = 2 * Math.tan(fov * RAD / 2) * Math.min(slant, 4e5);
  const look = {...lookFrom(world, source, from, mode, at, t, profile), mode, gsd: lens.ifov * Math.min(slant, 4e5), dazzle: 0, jam: 0, ccd: false, dark: false}, fx = effectsAt(sim, t);
  return {ok: true, orbital: false, kind: 'turret', free, forced: true, flight, targets, chosen: null, steer: {x: 0, z: 0}, at, look, profile, mode: wanted, field: across, auto: across, narrowest: lens.narrowest, widest: lens.widest,
    aim: {point: at, idle: at, cue: null, cueAt: null, weight: 0, phase: 'idle', from, profile, heading: flight.heading}, extent: across, zoom: 1, estimate: null,
    horizon: {dip: horizonDip(Math.max(1, alt)), reach, heading: flight.heading},
    view: {...look, at, orbital: false, extent: across, zoom: 1, free, flare: null, own: source.id, scenes: world.pirs.map(pir => ({pir, ccd: fx.ccd.has(pir.sector) && !!pir.deceivable}))}};
}

// From a stationary aircraft, follow a passing visitor until it clears the field.
// Any manual camera adjustment, including a single button press, takes control immediately.
// Ease back onto the nose as the visitor moves away.
function rampGaze(world, sim, source, flight, t) {
  if (!['hold', 'parked'].includes(flight.phase)) return null;
  const eye = destination(flight, flight.heading, airframeOf(source).nose / 1000);
  const ease = x => { const v = unit(x); return v * v * (3 - 2 * v); };
  const wide = FIELD_VIEW.lens;
  const untilTaxi = (flight.movement?.release ?? flight.movement?.taxi ?? Infinity) - t;
  const turn = ease(untilTaxi / 12), pullback = ease((untilTaxi - 12) / 6);
  // The first movement keeps the lens through rotation even when a
  // second visitor taxis closer. Compose from newest to oldest, with
  // the same order on every replay and no reference to the last frame.
  const start = a => a.movement.approach ?? a.movement.taxi;
  const traffic = trafficAt(world, sim, t, flight.base).sort((a,b) => start(b) - start(a));
  const signed = angle => (angle % 360 + 540) % 360 - 180;
  let pan = 0, pitch = FIELD_VIEW.level, fov = wide, following = 0, next;
  for (const a of traffic) {
    const active = visitorActivity(a, t);
    if (!active) continue;
    const d = km(a, eye) * 1000;
    if (d >= 3500) continue;
    // Complete the pan onto final before landing. The far taxiway can
    // still be over two kilometres away on the return to parking.
    const arrival = ease((t - (a.movement.down ?? Infinity) + 20) / 20);
    const weight = ease((3500 - d) / (1300 - 950 * arrival)) * active;
    const fighter = /^F/.test(a.type);
    const proximity = 2 * Math.atan2(fighter ? 17 : 34, d) / RAD;
    const lock = ease((d - 130) / 230);
    const long = Math.max(4, Math.min(wide, 2 * Math.atan2(fighter ? 47 : 86, d) / RAD));
    const zoom = lock * ease((2650 - d) / 580) * pullback;
    const lens = Math.min(56, Math.max(proximity, wide + zoom * (long - wide)));
    const elevation = Math.atan2(a.agl, d) / RAD + FIELD_VIEW.level * (1 - lock);
    // With a second aircraft waiting, pull back and hand over just
    // after liftoff. A lone departure retains its original climb view.
    const sinceLift = t - (a.movement.lift ?? Infinity);
    const leave = ease((sinceLift - 3) / 7);
    const mix = weight * (1 - following * leave);
    // Reference both bearings to the same nose. A jet on its way to
    // lineup can pass directly behind the holding pad. In that case
    // retain the turn chosen at handoff, even if the targets move
    // through opposite bearings. Sample the timetable, not frame history.
    let delta = signed(bearing(eye, a) - flight.heading) - pan;
    if (next?.phase === 'taxi' && mix > 0 && mix < 1) {
      const from = sinceLift > 3 ? a.movement.lift + 3 : standBrakingAt(a, t);
      if (from != null) {
        const anchor = trafficAt(world, sim, from, flight.base);
        const lead = anchor.find(v => v.id === a.id), other = anchor.find(v => v.id === next.id);
        if (lead && other) {
          const arc = signed(bearing(eye, lead) - bearing(eye, other));
          delta = arc + signed(delta - arc);
        }
      }
    }
    pan += delta * mix;
    pitch += (elevation - pitch) * mix;
    fov += (lens - fov) * mix;
    const opening = weight * ease(sinceLift / 4) * ease((13 - sinceLift) / 4);
    fov += (LIMITS.wide - fov) * following * Math.max(opening, 4 * mix * (1 - mix));
    if (weight >= following) next = a;
    following = Math.max(following, weight);
  }
  return {yaw: flight.heading + signed(pan) * turn, pitch: FIELD_VIEW.level + (pitch - FIELD_VIEW.level) * turn,
    fov: wide + (fov - wide) * turn};
}

// The whole sight at one moment, for every collector: sensor-aim.js's sight, or the sight from the field while an
// aircraft is on the ground or on its drawn path. The options are sensor-aim.js sightOf's.
export function sightOf(world, sim, source, t, options = {}) {
  if (isSatellite(source)) return withBases(world, sim, t, ruledSight(world, sim, source, t, options));
  const flight = flightAt(world, sim, source, t);
  if (!flight || !flight.drawn || options.feed === 'range') { const s = ruledSight(world, sim, source, t, options); s.flight = flight; return withBases(world, sim, t, s); }
  const size = options.size || {width: 1920, height: 1200};
  const gaze = options.gaze?.locked ? {...options.gaze, yaw: flight.heading, pitch: 0} : options.gaze || (options.airfield && rampGaze(world, sim, source, flight, t)) || null;
  if (!turretOf(source)) {
    // A local taxi view is scenery only. It never adds a camera, target or evidence to the roster.
    if (options.airfield && (options.feed === 'airfield' || flight.ground || flight.agl <= FLIGHT.radarOn)) {
      const taxi = fieldSight(world, sim, source, t, flight, [], {gaze, size});
      return withBases(world, sim, t, {...taxi, airfield: true, view:{...taxi.view,fieldOnly:true}});
    }
    if (!flight.ground && flight.agl > FLIGHT.radarOn) { const s = ruledSight(world, sim, source, t, options); s.flight = flight; if (s.ok) return withBases(world, sim, t, s); }
    return {ok: false, orbital: false, targets: [], aim: null, flight, radarOnly: true};
  }
  return withBases(world, sim, t, fieldSight(world, sim, source, t, flight, targetsFor(world, sim, source, t, options.mode ?? null), {gaze, size, mode: options.mode ?? null}));
}

// What the console says of an aircraft while it is drawn on or near its field, or null when the rules' own status
// says it; and, for an aircraft with no camera, why there is no picture.
export function fieldWords(world, sim, source, t) {
  if (isSatellite(source)) return null;
  const f = flightAt(world, sim, source, t);
  return f?.drawn && f.words ? f.words : null;
}
export function noPicture(world, sim, source, t) {
  const f = flightAt(world, sim, source, t);
  if (!f?.drawn || turretOf(source) || (!f.ground && f.agl > FLIGHT.radarOn)) return null;
  const what = f.ground ? 'on the ground' : `below ${FLIGHT.radarOn} m`;
  return [f.words || (f.state === 'turnaround' ? 'Turnaround' : f.state === 'repair' ? 'In repair' : `Parked at ${source.home.name}`), `${source.name} carries an imaging radar and no camera. Radar not transmitting ${what}.`];
}

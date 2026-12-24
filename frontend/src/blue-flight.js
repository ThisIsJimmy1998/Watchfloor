// How a Blue aircraft leaves its airfield and comes back to it, as it is drawn.
//
// The rules (game.js) fly an aircraft as a point: the instant an order takes effect it is over its base at
// cruising speed, its height rising on its type's climb (climb.js: half an hour to cruise for a Reaper), and at the
// end of a sortie it comes down at its type's rate of descent to be over the base again and on the ground within the
// minute (or, recalled too close to lose its height on the way, over the field until it has). Every time, position, access, risk and score in the game comes
// from that route, and nothing here changes it. This file works out the aircraft's true path near the field, for
// everything that shows it: on its parking place; engine start; the taxi to the runway in use (into the wind the
// watch's weather gives); lined up; the take-off run at its own acceleration; the climb straight ahead, the turn on
// course and a climb that meets the rules' route in position and in height; and at the end the descent off the
// rules' route to a straight final approach three degrees steep, the touchdown, the landing run, the taxi in and
// the shut-down on its parking place.
//
// The field stands on its surveyed runway (field-anchors.js), not at the rules' point for the base. The drawn path
// starts and ends there and meets the rules' route where it joins and leaves it, so the difference is flown off in the
// climb and the approach.
//
// How the two are reconciled in time:
//   waiting    an aircraft that is ready (the rules' `parked`, at or past its `readyAt`) waits with its engine
//              running on the holding pad beside the end of the runway in use, on its own place there. It is on
//              its stand only while it is not available: turning round, in repair, or unserviceable. It starts up
//              and taxies out to the pad in the last minutes before it is ready, and taxies back to its stand if
//              it goes unserviceable while it waits. Nothing it does on the ground depends on an order that has
//              not yet been given, so a watch played forward never sees it jump.
//   leaving    the rules' launch is at the minute the runway is available (`off`). At that second the drawn
//              aircraft moves off the pad, onto the runway and round onto the centreline (about half a minute),
//              and starts its run. It is behind the rules' point from the start (that point is already at
//              cruising speed, a minute's flight out) and catches it up by flying at most 1.3 times the rules'
//              speed: the join comes when that is enough, six to fourteen minutes after the run begins, and from
//              the join on the drawn aircraft is the rules' aircraft exactly.
//   returning  the rules land it at a minute (`on`). The drawn aircraft's wheels touch at that second. It leaves
//              the rules' route early enough to come down from its height at its own rate of descent and to fly
//              round to the final approach of the runway in use, again never faster than 1.3 times the rules'
//              speed; the landing run, the taxi in and the shut-down are in the first minutes of its turn-round.
//   a sortie too short for both (recalled within minutes) is flown as one circuit of the field, and one recalled
//   within seven minutes of its launch never leaves the ground: the run is abandoned and it taxies back.
// It is a pure function of the exercise, the replayed watch and the time: a rewound or reloaded watch shows the
// same aircraft in the same place, and a view opened in the middle of the run shows it in the middle of the run.
import {fields, per, side} from './departure-heights.js';
import {positionAt} from './timeline.js';
import {toLocal, toGeo} from './world-frame.js';
import {steeringWind} from './weather-visuals.js';
import {dtg, bearing, destination, toward} from './geo.js';
import {lawOf, climbHeight} from './climb.js';
import {layoutOf, fieldOf, toSite, toField, airframeOf, typeOf, standOf, runwayInUse, wayIn, bayOf, wayOn, wayToPad, wayFromPad, AIM_POINT} from './blue-bases.js';

export const FLIGHT = {
  startUp: 50, hold: 2, taxi: 8.5, taxiPush: .55,     // seconds of engine start; seconds lined up before the run; taxi speed and its acceleration
  enter: 11, enterPush: 1,                            // the speed and acceleration of an aircraft cleared onto the runway from the pad
  climbOut: 2200,                                     // metres flown straight ahead after leaving the ground before the turn on course
  fastest: 1.3,                                       // times the rules' speed that the drawn aircraft may fly to make its join
  joinFrom: 180, joinBy: 1200, leaveFrom: 300, leaveBy: 2100, step: 30,   // seconds: the search for the join after the run starts and the leaving before touchdown
  glideFrom: 9000, glide: Math.tan(3 * Math.PI / 180), flare: 9,          // the final approach: three degrees for the last nine kilometres, rounded out over the last metres of height
  shutDown: 45,                                       // seconds to shut down
  initialClimb: 120,                                  // climb clear of the field before changing the drawn departure
  abortBefore: 40,                                    // before braking for the first exit must begin on any field
  circuit: 600,                                       // minimum runway release to recovery for a committed takeoff
  abandon: 420,                                       // a sortie shorter than this never leaves the ground
  radarOn: 600,                                       // metres above the field below which an imaging radar is not transmitting
};
const RAD = Math.PI / 180, G = 9.81, KT = 1.9438;
const AIR = new Set(['transit', 'station', 'hold', 'holding', 'rtb']);
const unit = v => Math.max(0, Math.min(1, v)), turn = a => ((a % 360) + 540) % 360 - 180;

// A path as points with the distance run to each, the place a distance along it, and the way it is going there
// (taken across `span` metres, so that a corner is a turn).
export function pathOf(points) {
  const run = [0];
  for (let i = 1; i < points.length; i++) run.push(run[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = run.at(-1);
  const at = d => {
    const s = Math.max(0, Math.min(length, d));
    let lo = 0, hi = run.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (run[m] <= s) lo = m; else hi = m; }
    const f = run[hi] > run[lo] ? (s - run[lo]) / (run[hi] - run[lo]) : 0;
    return [points[lo][0] + (points[hi][0] - points[lo][0]) * f, points[lo][1] + (points[hi][1] - points[lo][1]) * f];
  };
  const pose = (d, span = 20) => {
    const here = at(d), lo = Math.max(0, d - span / 2), hi = Math.min(length, d + span / 2), a = at(lo), b = at(hi);
    return {x: here[0], z: here[1], way: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) : null};
  };
  return {length, at, pose, points};
}

// The shortest way from one place and direction to another with no turn tighter than `r`: an arc, a straight
// and an arc (Dubins' paths; the three-arc kinds are for goals closer than these ever are). Directions are angles
// in the plane of the points. Returns the points along it.
export function turnOnto([x0, z0], way0, [x1, z1], way1, r) {
  const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz) / r, phi = Math.atan2(dz, dx), mod = a => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const a = mod(way0 - phi), b = mod(way1 - phi), sa = Math.sin(a), sb = Math.sin(b), ca = Math.cos(a), cb = Math.cos(b), cab = Math.cos(a - b);
  const kinds = [];
  { const q = 2 + d * d - 2 * cab + 2 * d * (sa - sb); if (q >= 0) { const m = Math.atan2(cb - ca, d + sa - sb); kinds.push([1, mod(-a + m), Math.sqrt(q), 1, mod(b - m)]); } }
  { const q = 2 + d * d - 2 * cab + 2 * d * (sb - sa); if (q >= 0) { const m = Math.atan2(ca - cb, d - sa + sb); kinds.push([-1, mod(a - m), Math.sqrt(q), -1, mod(-b + m)]); } }
  { const q = -2 + d * d + 2 * cab + 2 * d * (sa + sb); if (q >= 0) { const p = Math.sqrt(q), m = Math.atan2(-ca - cb, d + sa + sb) - Math.atan2(-2, p); kinds.push([1, mod(-a + m), p, -1, mod(-mod(b) + m)]); } }
  { const q = d * d - 2 + 2 * cab - 2 * d * (sa + sb); if (q >= 0) { const p = Math.sqrt(q), m = Math.atan2(ca + cb, d - sa - sb) - Math.atan2(2, p); kinds.push([-1, mod(a - m), p, 1, mod(b - m)]); } }
  if (!kinds.length) return [[x0, z0], [x1, z1]];
  const [s0, t, p, s1, q] = kinds.reduce((best, k) => k[1] + k[2] + k[4] < best[1] + best[2] + best[4] ? k : best);
  const out = [[x0, z0]];
  let x = x0, z = z0, way = way0;
  const arc = (side, angle) => {
    const cx = x - r * Math.sin(way) * side, cz = z + r * Math.cos(way) * side, n = Math.max(1, Math.ceil(angle / (2 * RAD)));
    for (let i = 1; i <= n; i++) { const w = way + side * angle * i / n; out.push([cx + r * Math.sin(w) * side, cz - r * Math.cos(w) * side]); }
    way += side * angle; [x, z] = out.at(-1);
  };
  arc(s0, t);
  x += Math.cos(way) * p * r; z += Math.sin(way) * p * r; out.push([x, z]);
  arc(s1, q);
  out[out.length - 1] = [x1, z1];                         // (the arithmetic lands within millimetres: close it exactly)
  return out;
}

// Distance run by a time when moving off from rest, travelling at `v` and stopping at the end of `length`; and the
// time the whole of it takes.
function travel(length, v, a) {
  const short = length < v * v / a, top = short ? Math.sqrt(length * a) : v, ramp = top / a, total = short ? 2 * ramp : length / v + ramp;
  const at = s => { const t = Math.max(0, Math.min(total, s)); return t < ramp ? .5 * a * t * t : t > total - ramp ? length - .5 * a * (total - t) ** 2 : .5 * a * ramp * ramp + top * (t - ramp); };
  return {total, at};
}
// Distance flown by a time along `length` in `total` seconds: from speed v0 up or down to a steady speed over
// `r0` seconds, steady, then to v1 over the last `r1`. The steady speed is whatever makes the length come out.
function flown(length, total, v0, v1, r0, r1) {
  r0 = Math.min(r0, total * .4); r1 = Math.min(r1, total * .4);
  const steady = (length - v0 * r0 / 2 - v1 * r1 / 2) / (total - r0 / 2 - r1 / 2);
  const at = s => {
    const t = Math.max(0, Math.min(total, s));
    if (t < r0) return v0 * t + (steady - v0) * t * t / (2 * r0);
    const first = (v0 + steady) / 2 * r0;
    if (t <= total - r1) return first + steady * (t - r0);
    const u = t - (total - r1);
    return first + steady * (total - r0 - r1) + steady * u + (v1 - steady) * u * u / (2 * r1);
  };
  const speed = s => { const t = Math.max(0, Math.min(total, s)); return t < r0 ? v0 + (steady - v0) * t / r0 : t <= total - r1 ? steady : steady + (v1 - steady) * (t - (total - r1)) / r1; };
  return {steady, at, speed};
}
// A smooth curve from (0, y0) to (1, y1) with slopes m0 and m1 at its ends.
const hermite = (x, y0, y1, m0, m1) => { const t = unit(x), t2 = t * t, t3 = t2 * t; return y0 * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + y1 * (3 * t2 - 2 * t3) + m1 * (t3 - t2); };

// Fit a single smooth rise to the whole departure. The height samples
// are from the same fixed mesh as FPV, available even before opening a
// camera. Fitting once avoids following every bump in the ground and
// preserves the runway and join heights, times and vertical velocities.
function clearRidges(base, leg) {
  const field = fields[base.id];
  if (!field) return;
  const {lift,join,height,path,fly} = leg, duration = join-lift;
  const peak = Math.min(85, duration*.42);
  const shape = s => s <= peak ? hermite(s/peak,0,1,0,0) : hermite((s-peak)/(duration-peak),1,0,0,0);
  const grid = field.grid ??= atob(field.data);
  let gain = 0;
  for (let s=10; s<=duration*.75; s+=.5) {
    const [x,z] = path.at(fly.at(s));
    const {lat,lon} = toGeo(base,x,z);
    const i = Math.floor(lon*per)-field.west, j = Math.floor(lat*per)-field.south;
    if (i<0 || i>=side || j<0 || j>=side) break;
    // Ramp in the clearance as the aircraft leaves the runway.
    const required = grid.charCodeAt(j*side+i)*10 + hermite(s/65,0,150,0,0);
    const deficit = required-height(lift+s);
    if (deficit>0) gain = Math.max(gain,deficit/shape(s));
  }
  if (gain > 0) leg.height = t => height(t) + gain*shape(t-lift);
}

// Keep pitch independent of the runway booking and the flown path. Sample
// the climb only on its own leg so the level runway cannot halve its rate.
function climbPitch(o, t) {
  const leg = o.branch && t >= o.branch.turn ? o.branch : o;
  const start = leg.turn ?? o.lift, end = leg === o ? o.originalJoin ?? o.join : o.join;
  const back = Math.max(start, t - 1), ahead = Math.min(end, t + 1);
  const rise = (leg.height(ahead) - leg.height(back)) / (ahead - back);
  const climbing = Math.max(4, Math.atan2(rise, leg.fly.speed(t - start)) / RAD + 3);
  return hermite((t - o.lift) / 3, 9, climbing, 0, 0);
}

// The sorties an aircraft flies in a replayed watch, from its record: when each left (`off`, null if it was already
// in the air when the watch opened), when it landed (`on`) or was lost.
export function sortiesOf(record) {
  const out = [];
  let prev = null, cur = null;
  for (const row of record.timeline) {
    const flying = AIR.has(row.phase);
    // (an aircraft ordered off at the watch's first second is flying in its first row, and that row says when it launched)
    if (flying && !(prev && AIR.has(prev.phase))) out.push(cur = {off: prev ? row.t : row.launchedAt ?? null, on: null, lost: null});
    if (!flying && prev && AIR.has(prev.phase) && cur) { if (row.phase === 'lost') cur.lost = row.t; else cur.on = row.t; }
    prev = row;
  }
  return out;
}

// Fit the launch from the part of the route already flown. Continue its
// current heading and climb just far enough to find the join. This record
// has no return leg, so another order cannot refit a takeoff in the past.
// The rules ask for this record to know where an aircraft is just after its clearance. On the ground it is on their own field,
// about their point for the base (blue-bases.js layoutOf), where OPFOR's reconnaissance counts it. Once it is climbing it is on the
// drawn climb, so the bearing its crew reports of another aircraft agrees with the picture. earlyCircuit() below books a
// landing time, and is worked out about the rules' point, as is any record marked `ruled`.
export const projectedDeparture = (...about) => {
  const drawn = forecastOf(...about);
  return drawn && {...drawn, views: {ruled: {...drawn, ruled: true}, drawn}};
};
function forecastOf(asset, record, off, t, pir = null, pirs = null) {
  const route = record.route.filter(p => p.t >= off && p.t <= t);
  if (route.length < 2) return null;
  const prev = route.at(-2), now = route.at(-1), step = now.t - prev.t;
  const course = bearing(now, prev) + 180, law = lawOf(asset);
  const row = record.timeline.findLast(r => r.t <= t);
  const moving = pir?.aim && row?.profile === 'close';
  if (step <= 0) return null;
  for (let when = now.t + step; when <= off + FLIGHT.joinBy + 3 * step; when += step) {
    const last = route.at(-1);
    const centre = moving && pir.aim(when, t);
    const point = centre
      ? toward(last, destination(centre, bearing(centre, last), asset.profiles.close.orbit_km), step * asset.speed_kmh / 3600)
      : destination(now, course, (when - now.t) * asset.speed_kmh / 3600);
    route.push({...point, t:when, alt:climbHeight(law, 0, when - off)});
  }
  // If the pilot first changed assignments, preserve that turn on a
  // later recall. The original clearance itself has no earlier changes.
  const history = pirs && record.timeline.filter(r => r.t >= off && r.t <= t && r.phase === 'transit');
  const timeline = history?.length ? history : [{t:off, launchedAt:off, phase:'transit'}];
  return {pirs, aircraft:new Map([[asset.id, {route, timeline}]])};
}

function approachPath(field, dir, air, state) {
  const rw = field.runways[0], touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
  const fix = toSite(field, [touch - dir * FLIGHT.glideFrom, rw.v]);
  const heading = dir > 0 ? field.bearing : field.bearing + 180;
  const along = Math.atan2(-Math.cos(heading * RAD), Math.sin(heading * RAD));
  const way = state.way ?? Math.atan2(fix[1] - state.at[1], fix[0] - state.at[0]);
  return pathOf([...turnOnto(state.at, way, fix, along, air.turn), toSite(field, [touch, rw.v])]);
}

// A committed aircraft has to fly a circuit. Use the same turn, final
// approach and speed ramps for runway booking and for the drawn return.
export const earlyCircuit = (...about) => circuitOf(true, ...about);
function circuitOf(ruled, world, asset, record, off, t, pir, pirs) {
  const drawn = forecastOf(asset, record, off, t, pir, pirs), forecast = drawn && ruled ? {...drawn, ruled} : drawn;
  const prior = forecast && plansOf(world, forecast, asset)[0];
  if (!prior?.out) return null;
  const out = prior.out, turn = Math.max(t, out.lift + FLIGHT.initialClimb);
  let state, departure = out;
  if (turn < out.join) {
    const leg = out.branch && turn >= out.branch.turn ? out.branch : out;
    const elapsed = turn - (leg.turn ?? out.lift), point = leg.path.pose(leg.fly.at(elapsed));
    departure = {...out, join:turn, originalJoin:out.originalJoin ?? out.join};
    state = {at:[point.x,point.z], way:point.way, speed:leg.fly.speed(elapsed),
      alt:leg.height(turn), rate:(leg.height(turn+1)-leg.height(turn-1))/2};
  } else {
    // Already on course. Turn from the incoming heading, before the
    // first returning sample can reverse it in a single frame.
    const route = forecast.aircraft.get(asset.id).route;
    const index = route.findIndex(p => p.t === t);
    if (index < 1) return null;
    const here = route[index], before = route[index-1];
    const {base: home} = layoutOf(asset.home, ruled), p = toLocal(home, here), q = toLocal(home, before);
    state = {at:[p.x,p.z], way:Math.atan2(p.z-q.z,p.x-q.x), speed:asset.speed_kmh/3.6,
      alt:here.alt * 1000, rate:(here.alt-before.alt) * 1000 / (here.t-before.t)};
  }
  const air = airframeOf(asset), {field} = layoutOf(asset.home, ruled);
  const path = approachPath(field, prior.dir, air, state);
  const v = FLIGHT.fastest * asset.speed_kmh / 3.6;
  // Invert the 30 s and 150 s speed ramps in flown().
  const minimum = (path.length - state.speed * 15 - air.over * 75) / v + 90;
  const earliest = turn + Math.max(FLIGHT.leaveFrom, minimum, (state.alt - field.surface) / air.sink + 90);
  return {earliest, out:departure, leave:{t:turn, r:state, path}, asked:{t, pir, pirs}};
}

const laid = new WeakMap();
// Everything drawn of one aircraft's day: for each sortie its way out and its way home.
function plansOf(world, sim, asset) {
  let byAsset = laid.get(sim);
  if (!byAsset) laid.set(sim, byAsset = new Map());
  if (byAsset.has(asset.id)) return byAsset.get(asset.id);
  const record = sim.aircraft.get(asset.id), {field, base} = layoutOf(asset.home, sim.ruled), plans = [];
  byAsset.set(asset.id, plans);
  if (!record || !field) return plans;
  const air = airframeOf(asset), stand = standOf(world, asset), route = record.route, v = asset.speed_kmh / 3.6;
  const wind = world.weather?.flow ? steeringWind(world.weather, asset.home.lat) : {x: 0, z: 0}, use = runwayInUse(field, wind), dir = use.dir, rw = field.runways[0], ground = field.surface;
  const bay = bayOf(field, dir, stand.index);
  const site = p => toSite(field, p), heading = dir > 0 ? field.bearing : field.bearing + 180, along = Math.atan2(-Math.cos(heading * RAD), Math.sin(heading * RAD));
  // the rules' aircraft at a time: its place in the base's own metres, its height in metres, the way it is going and how fast it is climbing
  const ruled = t => {
    const p = positionAt(route, t), a = toLocal(base, positionAt(route, t - 2)), b = toLocal(base, positionAt(route, t + 2)), here = toLocal(base, p);
    return {at: [here.x, here.z], alt: p.alt * 1000, way: Math.hypot(b.x - a.x, b.z - a.z) > .5 ? Math.atan2(b.z - a.z, b.x - a.x) : null, rate: (positionAt(route, t + 2).alt - positionAt(route, t - 2).alt) * 250};
  };
  // Old saves can include simultaneous launches and recoveries. Retain their
  // original visual spacing, while current orders are already spaced by the rules.
  const stagger = (key, t, gap) => {
    if (t == null || !sim.legacyTraffic) return t;
    const index = world.assets.indexOf(asset);
    const before = world.assets.slice(0, index).filter(a => a.home?.id === base.id && sim.aircraft.has(a.id) &&
      sortiesOf(sim.aircraft.get(a.id)).some(s => s[key] === t));
    return t + before.length * gap;
  };
  for (const sortie of sortiesOf(record)) {
    const plan = {sortie, runway: use.name, dir, heading: (heading + 360) % 360, out: null, home: null};
    plans.push(plan);
    const span = sortie.off != null && sortie.on != null ? sortie.on - sortie.off : Infinity;
    // (it moves off the pad at the launch's own second, one aircraft of a base after another, and rolls when it is lined up)
    const way = sortie.off != null ? wayOn(field, bay, dir) : null, taxiOut = way && pathOf(way.points), go = way && travel(taxiOut.length, FLIGHT.enter, FLIGHT.enterPush);
    const move0 = stagger('off', sortie.off, 35), roll0 = move0 != null ? move0 + go.total + FLIGHT.hold : null, end = sortie.on ?? sortie.lost ?? world.duration;
    const down = stagger('on', sortie.on, 60);
    const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
    // An abandoned takeoff brakes to taxi speed just before the first link.
    // Clearing there keeps the runway free for the aircraft behind it.
    if (span < FLIGHT.abandon) {
      const run = Math.min(...field.links.map(u => (u - way.start) * dir).filter(d => d > 0)) - 65;
      const top = Math.sqrt((2 * run + FLIGHT.taxi ** 2 / air.brake) / (1 / air.push + 1 / air.brake)), up = top / air.push, slow = (top - FLIGHT.taxi) / air.brake, d1 = .5 * air.push * up * up, d2 = top * slow - .5 * air.brake * slow * slow;
      const back = pathOf(wayIn(field, stand, dir, way.start, way.start + dir * run).points);
      const ramp = FLIGHT.taxi / FLIGHT.taxiPush, total = (back.length - run) / FLIGHT.taxi + ramp / 2;
      const rest = {...flown(back.length - run, total, FLIGHT.taxi, 0, 0, ramp), total};
      // (it is shut down on its stand until the rules have it down: one that climbed a little way before it was recalled
      // spends a few minutes coming down over the field)
      plan.out = {taxi: taxiOut, go, roll0, start: way.start, from: move0, abandoned: {top, up, slow, d1, d2, back, rest, until: Math.max(roll0 + up + slow + rest.total + FLIGHT.shutDown, sortie.on ?? -Infinity)}};
      continue;
    }
    // a sortie with room for a way out and a way home has each; one too short for both is one circuit, met at its middle
    const lift = roll0 != null ? roll0 + rollTime : null, liftAt = way && site([way.start + dir * rollLength, rw.v]), ahead = way && site([way.start + dir * (rollLength + FLIGHT.climbOut), rw.v]);
    const outTo = t => { const r = ruled(t), bend = turnOnto(ahead, along, r.at, r.way ?? Math.atan2(r.at[1] - ahead[1], r.at[0] - ahead[0]), air.turn); return {t, r, path: pathOf([liftAt, ...bend])}; };
    const homeFrom = t => { const r = ruled(t); return {t, r, path:approachPath(field, dir, air, r)}; };
    const steadyOut = c => flown(c.path.length, c.t - lift, air.unstick, v, 35, 30).steady, steadyHome = c => flown(c.path.length, down - c.t, v, air.over, 30, 150).steady;
    let join = null, leave = null;
    if (roll0 != null) {
      const last = Math.min(roll0 + FLIGHT.joinBy, end - 60);
      for (let t = roll0 + FLIGHT.joinFrom; t <= last && !join; t += FLIGHT.step) { const c = outTo(t); if (steadyOut(c) <= FLIGHT.fastest * v) join = c; }
      join ??= last > lift + 60 ? outTo(last) : null;
    }
    if (down != null) {
      // not before the aircraft has had the time to come down from its height
      const need = h => Math.max(FLIGHT.leaveFrom, (h - ground) / air.sink + 90);
      const returning = !sim.legacyWatch && record.timeline.findLast(row => row.t < down && row.phase === 'rtb');
      const first = Math.max(sortie.off != null ? sortie.off + 90 : route[0].t + 60, returning?.t ?? 0, down - FLIGHT.leaveBy);
      let fallback;
      for (let t = down - need(ruled(down - FLIGHT.leaveFrom).alt); t >= first && !leave; t -= FLIGHT.step) {
        const c = homeFrom(t), steady = steadyHome(c);
        if (steady > FLIGHT.fastest * v || t > down - need(c.r.alt)) continue;
        // Starting too close can force the aircraft below touchdown
        // speed and into a dive before it reaches the glide slope.
        if (sim.legacyWatch || steady >= air.over) leave = c;
        else fallback ??= c;
      }
      leave ??= fallback || homeFrom(first);
    }
    // (the rules booked the runway for a circuit about their own point for the base: the same circuit is flown about the drawn field)
    const booked = record.circuits?.get(sortie.off);
    const circuit = booked && !sim.ruled ? circuitOf(false, world, asset, record, sortie.off, booked.asked.t, booked.asked.pir, booked.asked.pirs) : booked;
    if (circuit) {
      plan.out = circuit.out;
      join = null;
      leave = circuit.leave;
    }
    if (join && leave && join.t > leave.t - (sim.legacyWatch ? 30 : 0)) {
      // one circuit: out to where the rules have it at the middle of the sortie, and home from there
      const middle = Math.round((lift + down) / 2);
      join = outTo(middle); leave = homeFrom(middle);
    }
    if (way && join) {
      const fly = flown(join.path.length, join.t - lift, air.unstick, v, 35, 30), first = air.unstick * Math.tan(air.climb * RAD) * (join.t - lift);
      plan.out = {taxi: taxiOut, go, roll0, start: way.start, lift, join: join.t, path: join.path, fly, from: move0,
        // its height: off the runway at its own first rate of climb, and into the rules' height at the rules' rate
        height: t => hermite((t - lift) / (join.t - lift), ground, Math.max(ground + 30, join.r.alt), Math.min(first, 2.2 * (join.r.alt - ground)), Math.max(0, join.r.rate * (join.t - lift)))};
      if (!sim.ruled) clearRidges(base, plan.out);
    }
    // A reassignment during departure must not move an earlier camera
    // frame. Keep the takeoff flown on the original clearance, then turn
    // onto the new route once clear of the field.
    if (!sim.legacyWatch && !circuit && plan.out) {
      const launch = record.timeline.find(row => row.t === sortie.off && row.phase === 'transit');
      const change = launch && record.timeline.find(row => row.t > sortie.off && row.t < Math.min(end, roll0 + FLIGHT.joinBy) &&
        row.phase === 'transit' && row.order !== launch.order);
      if (change) {
        const target = sim.pirs?.find(p => p.id === launch.pir);
        const forecast = forecastOf(asset, record, sortie.off, change.t, target);
        if (forecast && sim.ruled) forecast.ruled = true;
        const prior = forecast && plansOf(world, forecast, asset)[0]?.out;
        const turn = Math.max(change.t, lift + FLIGHT.initialClimb);
        // The heading estimate straddles the join by two seconds.
        // Do not let an order just after the join change that tangent.
        if (prior && change.t >= prior.join && change.t - prior.join <= 2) plan.out = prior;
        if (prior && turn < prior.join) {
          const point = prior.path.pose(prior.fly.at(turn - lift));
          const speed = prior.fly.speed(turn - lift), alt = prior.height(turn);
          const rate = (prior.height(turn+1)-prior.height(turn-1))/2;
          const limit = Math.min(leave?.t ?? end, turn + FLIGHT.joinBy);
          for (let t = turn + FLIGHT.joinFrom; t <= limit; t += FLIGHT.step) {
            const r = ruled(t), duration = t - turn;
            const path = pathOf(turnOnto([point.x,point.z], point.way, r.at, r.way ?? point.way, air.turn));
            const fly = flown(path.length, duration, speed, v, 30, 30);
            if (fly.steady < air.over || fly.steady > FLIGHT.fastest * v) continue;
            const height = when => hermite((when-turn)/duration,alt,r.alt,rate*duration,r.rate*duration);
            plan.out = {...prior, join:t, originalJoin:prior.join, branch:{turn,path,fly,height}};
            break;
          }
        }
      }
    }
    if (down != null && leave) {
      const fly = flown(leave.path.length, down - leave.t, leave.r.speed ?? v, air.over, 30, 150), toFix = leave.path.length - FLIGHT.glideFrom, high = Math.max(ground + FLIGHT.glideFrom * FLIGHT.glide, leave.r.alt);
      const stopTime = (air.over - FLIGHT.taxi) / air.brake, runOut = air.over * stopTime - .5 * air.brake * stopTime ** 2;
      const back = pathOf(wayIn(field, stand, dir, touch, touch + dir * runOut).points), rest = Math.max(1, back.length - runOut), taxiTime = rest / FLIGHT.taxi + FLIGHT.taxi / (2 * FLIGHT.taxiPush);
      plan.home = {leave: leave.t, down, path: leave.path, fly, stopTime, runOut, back, taxiTime, until: down + stopTime + taxiTime + FLIGHT.shutDown,
        // its height: down from the rules' height to the final approach, then three degrees to the runway, rounded out at the last
        height: d => {
          const left = leave.path.length - d;
          if (left <= FLIGHT.glideFrom) { const h = left * FLIGHT.glide; return ground + (h > FLIGHT.flare ? h : (h + h * h / FLIGHT.flare) / 2); }
          return hermite(d / toFix, high, ground + FLIGHT.glideFrom * FLIGHT.glide, Math.min(0, leave.r.rate / Math.max(30, v) * toFix), -FLIGHT.glide * toFix);
        }};
    }
  }
  plans.ground = groundOf(world, record, field, stand, bay, dir, plans);
  plans.bay = bay; plans.runway = use.name;
  return plans;
}

// Where an aircraft is between its sorties: on its stand while it is not available, on the pad while it is, and
// taxiing between the two when that changes. Returns the moves in order of time: {t0, t1, to, path, go, wait}
// (`wait` seconds of engine start before a move off the stand; a move with no path is being there already).
function groundOf(world, record, field, stand, bay, dir, plans) {
  const out = pathOf(wayToPad(field, stand, bay, dir).points), back = pathOf(wayFromPad(field, stand, bay, dir).points);
  const goOut = travel(out.length, FLIGHT.taxi, FLIGHT.taxiPush), goBack = travel(back.length, FLIGHT.taxi, FLIGHT.taxiPush), lead = FLIGHT.startUp + goOut.total;
  const rows = record.timeline, moves = [];
  let where = null, free = -Infinity;
  const be = (t, to) => { moves.push({t0: t, t1: t, to}); where = to; free = t; };
  const go = (t, to) => {
    if (where === to) return;
    if (where == null) return be(t, to);
    const t0 = Math.max(t, free), wait = to === 'pad' ? FLIGHT.startUp : 0, path = to === 'pad' ? out : back, travelling = to === 'pad' ? goOut : goBack;
    moves.push({t0, t1: t0 + wait + travelling.total + (to === 'stand' ? FLIGHT.shutDown : 0), to, path, go: travelling, wait});
    where = to; free = moves.at(-1).t1;
  };
  const events = [];
  rows.forEach((r, i) => {
    const prev = rows[i - 1], next = rows[i + 1]?.t ?? Infinity;
    if (AIR.has(r.phase) || r.phase === 'lost') return;
    // (home from a sortie it is on its stand, from when the taxi in and the shut-down are over)
    if (prev && AIR.has(prev.phase)) { const plan = plans.find(p => p.sortie.on === r.t); events.push({t: r.t, land: plan?.home?.until ?? plan?.out?.abandoned?.until ?? r.t}); }
    const ready = Math.max(r.t, (r.readyAt ?? 0) - lead);
    if (ready > r.t) events.push({t: r.t, to: 'stand'});
    if (ready < next) events.push({t: ready, to: 'pad'});
  });
  for (const e of events.sort((a, b) => a.t - b.t)) { if (e.land != null) be(e.land, 'stand'); else go(e.t, e.to); }
  return moves;
}

// Where an aircraft on a field is, from a pose of the field's own frame: the state everything that shows it reads.
function onField(field, base, phase, words, u, v, heading, speed, more = {}) {
  const [x, z] = toSite(field, [u, v]), g = toGeo(base, x, z);
  return {phase, words, lat: g.lat, lon: g.lon, alt: field.surface / 1000, agl: 0, heading: ((heading % 360) + 360) % 360, pitch: 0, bank: 0, speed, ground: true, drawn: true, gear: 1, u, v, ...more};
}
const HEADING_SPAN = 36;
const fieldPose = (field, path, d, fallback) => { const p = path.pose(d, HEADING_SPAN); return {u: p.x, v: p.z, heading: p.way == null ? fallback : field.bearing + p.way / RAD}; };

// The aircraft as it is drawn at time t. Away from its field and its drawn paths it is where the rules have it
// (`drawn` false); on the ground, leaving or returning it is where this file puts it. Returns
//   phase    parked · start · taxi · lineup · roll · climb · enroute · descent · final · rollout · taxi-in · shutdown · lost
//   words    what it is doing in plain words while it is being drawn here, or null (the rules' own status says it)
//   lat, lon, alt (km above the sea), agl (metres above the field), heading (degrees true), pitch and bank (degrees),
//   speed (metres a second), ground (on its wheels), gear (1 down, 0 up), state (parked · turnaround · repair, on its stand)
export function flightAt(world, sim, asset, t) {
  if (sim.views) { const rules = flightAt(world, sim.views.ruled, asset, t); return !rules || rules.ground ? rules : flightAt(world, sim.views.drawn, asset, t); }
  const record = sim.aircraft.get(asset.id), {field, base} = layoutOf(asset.home, sim.ruled);
  if (!record) return null;
  let row = record.timeline[0];
  for (const r of record.timeline) { if (r.t > t) break; row = r; }
  const lost = record.lostAt != null && t >= record.lostAt, rules = positionAt(record.route, t), id = asset.id, type = typeOf(asset), home = asset.home?.id;
  // (its pitch is that of the rules' climb or descent, with the attitude the drawn path gives a climb (3 degrees) and a
  // descent (1.5), going to level as the rate does: so the nose does not drop where the drawn path joins the rules' or leaves it)
  const asRules = phase => {
    const a = positionAt(record.route, t - 20), b = positionAt(record.route, t + 20), l = toLocal(a, b), moving = Math.hypot(l.x, l.z) > 5;
    const v = asset.speed_kmh / 3.6, rate = (b.alt - a.alt) * 1000 / 40, pitch = Math.atan2(rate, v) / RAD + (rate >= 0 ? 3 * unit(rate / 2) : 1.5 * unit(-rate / 2));
    return {id, type, base: home, phase, words: null, lat: rules.lat, lon: rules.lon, alt: rules.alt, agl: field ? rules.alt * 1000 - field.surface : rules.alt * 1000, heading: moving ? (Math.atan2(l.x, -l.z) / RAD + 360) % 360 : 0,
      pitch: phase === 'lost' ? 0 : pitch, bank: 0, speed: v, ground: false, drawn: false, gear: 0, state: null, rules: row.phase, profile: row.profile};
  };
  if (lost) return {...asRules('lost'), speed: 0};
  if (!field) return asRules(AIR.has(row.phase) ? 'enroute' : 'parked');
  const stand = standOf(world, asset), plans = plansOf(world, sim, asset), air = airframeOf(asset), name = asset.home.name, rw = field.runways[0];
  const tag = {id, type, t, base: home, rules: row.phase, profile: row.profile}, facing = field.bearing + (field.side > 0 ? -90 : 90);           // parked, it faces the lane and the runway beyond
  const rn0 = plans.runway, bay = plans.bay;
  if (row.phase === 'queued') tag.movement = {queued: row.t, release: row.launchAt};
  // on the ground between sorties: on its stand, on the pad, or taxiing from one to the other
  const parked = () => {
    let move = null;
    for (const m of plans.ground || []) { if (m.t0 > t) break; move = m; }
    const serviced = row.phase === 'repair' || t < (row.readyAt ?? 0) && row.phase !== 'turnaround' ? 'repair' : row.phase === 'turnaround' ? 'turnaround' : 'parked';
    const onStand = () => ({...tag, ...onField(field, base, 'parked', null, stand.u, stand.v, facing, 0), state: serviced, readyAt: row.readyAt});
    const status = row.phase === 'queued' ? `Queued for runway ${rn0} · behind ${row.queueFor} · release in ${Math.ceil(row.launchAt - t)} s` : `Holding short of runway ${rn0} · ready`;
    const onPad = () => ({...tag, ...onField(field, base, 'hold', status, bay.u, bay.v, bay.heading, 0), state: 'ready', runway: rn0, readyAt: row.readyAt});
    if (!move || !bay) return onStand();
    if (t >= move.t1 || !move.path) return move.to === 'pad' ? onPad() : onStand();
    const s = t - move.t0;
    if (move.to === 'pad') {
      if (s < move.wait) return {...tag, ...onField(field, base, 'start', `Engine start · taxi to the holding pad in ${Math.ceil(move.wait - s)} s`, stand.u, stand.v, facing, 0), state: 'start', runway: rn0};
      const d = move.go.at(s - move.wait), p = fieldPose(field, move.path, d, facing);
      return {...tag, ...onField(field, base, 'taxi', `Taxiing to the holding pad, runway ${rn0}`, p.u, p.v, p.heading, move.go.at(s - move.wait + .5) - move.go.at(s - move.wait - .5)), runway: rn0};
    }
    if (s >= move.go.total) return {...tag, ...onField(field, base, 'shutdown', 'Shutting down', stand.u, stand.v, facing, 0), state: 'start'};
    const d = move.go.at(s), p = fieldPose(field, move.path, d, bay.heading);
    return {...tag, ...onField(field, base, 'taxi-in', 'Returning to parking · not available', p.u, p.v, p.heading, move.go.at(s + .5) - move.go.at(s - .5))};
  };
  // the sortie this moment belongs to: the one whose way out has begun and whose way home is not yet over
  let plan = null;
  for (const p of plans) { const from = Math.min(p.out?.from ?? Infinity, p.sortie.off ?? -Infinity), until = p.home?.until ?? p.out?.abandoned?.until ?? p.sortie.on ?? p.sortie.lost ?? Infinity; if (t >= from && t < until) plan = p; }
  if (!plan) return AIR.has(row.phase) ? asRules('enroute') : parked();
  const o = plan.out, h = plan.home, rn = plan.runway, runwayWay = plan.dir > 0 ? field.bearing : field.bearing + 180;
  const flying = (phase, words, path, d, alt, speed) => {
    // (the way it is going is taken across a stretch of the path, shorter at the path's ends so that it leaves and arrives on its true heading)
    const across = Math.max(4, Math.min(Math.max(60, speed * 3), 2 * d, 2 * (path.length - d)));
    const p = path.pose(d, across), g = toGeo(base, p.x, p.z), a = path.pose(d - speed * 1.5, 60), b = path.pose(d + speed * 1.5, 60);
    const way = p.way ?? 0, swing = a.way != null && b.way != null ? Math.atan2(Math.sin(b.way - a.way), Math.cos(b.way - a.way)) / 3 : 0;
    return {...tag, phase, words, lat: g.lat, lon: g.lon, alt: alt / 1000, agl: alt - field.surface, heading: (Math.atan2(Math.cos(way), -Math.sin(way)) / RAD + 360) % 360, bank: Math.max(-35, Math.min(35, Math.atan(speed * swing / G) / RAD)),
      speed, ground: false, drawn: true, gear: unit(1 - (alt - field.surface - 150) / 250), state: null, runway: rn};
  };
  if (o && t < (o.abandoned ? o.abandoned.until : o.join ?? -Infinity)) {
    const begin = o.from;
    tag.movement = {taxi: begin, roll: o.roll0, lift: o.lift};
    if (o.abandoned) {
      const down = o.roll0 + o.abandoned.up;
      if (t >= down) tag.movement = {down, exit: down + o.abandoned.slow};
    }
    if (t < begin) return {...tag, ...onField(field, base, 'hold', `Cleared for take-off · runway ${rn} in ${Math.ceil(begin - t)} s`, bay.u, bay.v, bay.heading, 0), state: 'ready', runway: rn};
    if (t < o.roll0 - FLIGHT.hold) { const d = o.go.at(t - begin), p = fieldPose(field, o.taxi, d, bay.heading); return {...tag, ...onField(field, base, 'taxi', `Cleared for take-off · entering runway ${rn}`, p.u, p.v, p.heading, (o.go.at(t - begin + .5) - o.go.at(t - begin - .5))), runway: rn}; }
    if (t < o.roll0) return {...tag, ...onField(field, base, 'lineup', `Lined up on runway ${rn} · rolling`, o.start, rw.v, runwayWay, 0), runway: rn};
    if (o.abandoned) {
      const x = o.abandoned, s = t - o.roll0, words = 'Take-off abandoned · returning to parking';
      if (s < x.up) return {...tag, ...onField(field, base, 'roll', `Take-off roll, runway ${rn} · ${Math.round(air.push * s * KT)} kt`, o.start + plan.dir * .5 * air.push * s * s, rw.v, runwayWay, air.push * s), runway: rn};
      if (s < x.up + x.slow) { const b = s - x.up; return {...tag, ...onField(field, base, 'rollout', words, o.start + plan.dir * (x.d1 + x.top * b - .5 * air.brake * b * b), rw.v, runwayWay, x.top - air.brake * b), runway: rn}; }
      const b = s - x.up - x.slow;
      if (b < x.rest.total) { const p = fieldPose(field, x.back, x.d1 + x.d2 + x.rest.at(b), runwayWay); return {...tag, ...onField(field, base, 'taxi-in', words, p.u, p.v, p.heading, x.rest.speed(b)), runway: rn}; }
      return {...tag, ...onField(field, base, 'shutdown', 'Shutting down', stand.u, stand.v, facing, 0), state: 'start'};
    }
    const s = t - o.roll0, rollTime = air.unstick / air.push;
    if (t < o.lift) return {...tag, ...onField(field, base, 'roll', `Take-off roll, runway ${rn} · ${Math.round(air.push * s * KT)} kt`, o.start + plan.dir * .5 * air.push * s * s, rw.v, runwayWay, air.push * s,
      {pitch: hermite((s - rollTime + 3.5) / 3.5, 0, 9, 0, 0)}), runway: rn};
    const leg = o.branch && t >= o.branch.turn ? o.branch : o;
    const elapsed = t - (leg.turn ?? o.lift), join = leg === o ? o.originalJoin ?? o.join : o.join;
    const alt = leg.height(t), speed = leg.fly.speed(elapsed), d = leg.fly.at(elapsed);
    const agl = alt - field.surface, state = flying('climb', null, leg.path, d, alt, speed);
    state.words = agl < 150 ? `Airborne · climbing out on runway heading · ${Math.round(agl)} m` : `Climbing · ${Math.abs(state.bank) > 3 ? 'turning on course' : 'on course'} · ${(alt / 1000).toFixed(1)} km`;
    // (`blend`: how far the picture from it is still the field's own, going to the rules' over the last minute before the join; blue-sight.js)
    return {...state, pitch: climbPitch(o, t), blend: unit((join - t) / 60)};
  }
  if (h && t >= h.leave) {
    tag.movement = {approach: h.leave, down: h.down, exit: h.down + h.stopTime};
    if (t < h.down) {
      // (and the rate of descent on this side of the leaving)
      const d = h.fly.at(t - h.leave), alt = h.height(d), speed = h.fly.speed(t - h.leave), left = h.path.length - d, back = Math.max(t - 1, h.leave);
      const ahead = Math.min(t + 1, h.down);
      const sink = (h.height(h.fly.at(ahead - h.leave)) - h.height(h.fly.at(back - h.leave))) / (ahead - back);
      // Settle onto the three-degree final, then raise the nose through
      // the flare to the same four degrees used at the start of rollout.
      const approach = Math.atan2(sink, speed) / RAD + hermite((FLIGHT.glideFrom - left) / 500, 1.5, 3, 0, 0);
      const flare = hermite(1 - left * FLIGHT.glide / (FLIGHT.flare + 4), 0, 4, 0, 0);
      let pitch = hermite((500 - left) / 200, approach, flare, 0, 0);
      // An early recall can go straight from climb into the return leg.
      if (o?.join === h.leave && t < h.leave + 4) pitch = hermite((t - h.leave) / 4, climbPitch(o, h.leave), pitch, 0, 0);
      const final = left <= FLIGHT.glideFrom, words = final ? `On final, runway ${rn} · ${(left / 1000).toFixed(1)} km to run` : `Descending for ${name} · runway ${rn} · ${(alt / 1000).toFixed(1)} km`;
      return {...flying(final ? 'final' : 'descent', words, h.path, d, alt, speed), pitch, gear: unit((6000 - left) / 2500 + 1),
        blend: unit((t - h.leave) / 60)};
    }
    const s = t - h.down, touch = h.back.points[0][0];
    if (s < h.stopTime) return {...tag, ...onField(field, base, 'rollout', `Touchdown · rolling out on runway ${rn}`, touch + plan.dir * (air.over * s - .5 * air.brake * s * s), rw.v, runwayWay, air.over - air.brake * s, {pitch: hermite(s / 4, 4, 0, 0, 0)}), runway: rn};
    const b = s - h.stopTime, rest = h.back.length - h.runOut, cruise = h.taxiTime - FLIGHT.taxi / FLIGHT.taxiPush, left = h.taxiTime - b;
    if (b < h.taxiTime) {
      const d = b <= cruise ? FLIGHT.taxi * b : rest - .5 * FLIGHT.taxiPush * left * left;
      const p = fieldPose(field, h.back, h.runOut + d, facing);
      // The 36 m heading sample can already span the turn at brake release.
      // Ease into its tangent over the first half-sample of taxi travel.
      const heading = runwayWay + turn(p.heading - runwayWay) * hermite(2 * d / HEADING_SPAN, 0, 1, 0, 0);
      return {...tag, ...onField(field, base, 'taxi-in', 'Taxiing in to parking', p.u, p.v, heading, b <= cruise ? FLIGHT.taxi : FLIGHT.taxiPush * left), runway: rn};
    }
    return {...tag, ...onField(field, base, 'shutdown', 'Shutting down', stand.u, stand.v, facing, 0), state: 'start'};
  }
  return AIR.has(row.phase) ? asRules('enroute') : parked();
}

// The route the map draws an aircraft along: the rules' route with the drawn path in place of it near the field,
// a point every few seconds there, so that the marker, its track and the tracking view show the aircraft taxiing,
// rolling and flying its pattern and nowhere else differ from the rules' by a hair.
export function drawnRoute(world, sim, asset) {
  const record = sim.aircraft.get(asset.id), plans = record ? plansOf(world, sim, asset) : [];
  if (!plans.some(p => p.out || p.home) && !(plans.ground || []).some(m => m.path)) return record?.route || [];
  const spans = [];
  for (const p of plans) {
    if (p.out) spans.push([Math.max(0, p.out.from), p.out.abandoned ? p.out.abandoned.until : p.out.join]);
    if (p.home) spans.push([p.home.leave, Math.min(world.duration, p.home.until)]);
  }
  for (const m of plans.ground || []) if (m.path) spans.push([Math.max(0, m.t0), Math.min(world.duration, m.t1)]);
  const inSpan = t => spans.some(([a, b]) => t > a - 1e-6 && t < b + 1e-6), out = record.route.filter(p => !inSpan(p.t)).map(p => ({...p}));
  for (const [a, b] of spans) for (let t = a; ; t += 5) { const at = Math.min(t, b), f = flightAt(world, sim, asset, at); out.push({t: at, lat: f.lat, lon: f.lon, alt: f.ground ? 0 : f.alt}); if (at >= b) break; }
  return out.sort((p, q) => p.t - q.t);
}

// Every Blue aircraft that is near one of its fields at time t and so is drawn there: on the ground, or in the air
// within `withinKm` of its base.
export function blueNear(world, sim, t, bases, withinKm = 40) {
  const out = [];
  for (const asset of world.assets) {
    if (asset.kind === 'satellite' || !asset.home || !bases.has(asset.home.id) || !fieldOf(asset.home)) continue;
    const f = flightAt(world, sim, asset, t);
    if (!f || f.phase === 'lost') continue;
    if (!f.ground) { const l = toLocal(layoutOf(asset.home).base, f); if (Math.hypot(l.x, l.z) > withinKm * 1000) continue; }
    out.push(f);
  }
  return out;
}
export const _test = {travel, flown, hermite, plansOf, AIR};
export {dtg};

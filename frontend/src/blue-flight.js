// How a Blue aircraft leaves its airfield and comes back to it, as it is drawn.
//
// The rules (game.js) fly an aircraft as a point: the instant an order takes effect it is over its base at
// cruising speed, its height rising in a straight line for ten minutes, and at the end of a sortie it is over the
// base again and on the ground within the minute. Every time, position, access, risk and score in the game comes
// from that route, and nothing here changes it. This file works out the aircraft's true path near the field, for
// everything that shows it: on its parking place; engine start; the taxi to the runway in use (into the wind the
// watch's weather gives); lined up; the take-off run at its own acceleration; the climb straight ahead, the turn on
// course and a climb that meets the rules' route in position and in height; and at the end the descent off the
// rules' route to a straight final approach three degrees steep, the touchdown, the landing run, the taxi in and
// the shut-down on its parking place.
//
// How the two are reconciled in time:
//   leaving    the rules' launch is at the minute the order takes effect (`off`). The drawn aircraft is lined up
//              on the runway by then and starts its run at that second; its taxi out is drawn in the minutes
//              before, which a watch played forward never sees (the order did not yet exist) and a rewound one
//              does. It is behind the rules' point from the start (that point is already at cruising speed, a
//              minute's flight out) and catches it up by flying at most 1.3 times the rules' speed: the join comes
//              when that is enough, six to fourteen minutes after the run begins, and from the join on the drawn
//              aircraft is the rules' aircraft exactly.
//   returning  the rules land it at a minute (`on`). The drawn aircraft's wheels touch at that second. It leaves
//              the rules' route early enough to come down from its height at its own rate of descent and to fly
//              round to the final approach of the runway in use, again never faster than 1.3 times the rules'
//              speed; the landing run, the taxi in and the shut-down are in the first minutes of its turn-round.
//   a sortie too short for both (recalled within minutes) is flown as one circuit of the field, and one recalled
//   within seven minutes of its launch never leaves the ground: the run is abandoned and it taxies back.
// It is a pure function of the exercise, the replayed watch and the time: a rewound or reloaded watch shows the
// same aircraft in the same place, and a view opened in the middle of the run shows it in the middle of the run.
import {positionAt} from './timeline.js';
import {toLocal, toGeo} from './world-frame.js';
import {steeringWind} from './weather-visuals.js';
import {dtg} from './geo.js';
import {fieldOf, toSite, toField, airframeOf, typeOf, standOf, runwayInUse, wayOut, wayIn, AIM_POINT} from './blue-bases.js';

export const FLIGHT = {
  startUp: 50, hold: 8, taxi: 8.5, taxiPush: .55,     // seconds of engine start; seconds lined up before the run; taxi speed and its acceleration
  climbOut: 2200,                                     // metres flown straight ahead after leaving the ground before the turn on course
  fastest: 1.3,                                       // times the rules' speed that the drawn aircraft may fly to make its join
  joinFrom: 180, joinBy: 1200, leaveFrom: 300, leaveBy: 2100, step: 30,   // seconds: the search for the join after the run starts and the leaving before touchdown
  glideFrom: 9000, glide: Math.tan(3 * Math.PI / 180), flare: 9,          // the final approach: three degrees for the last nine kilometres, rounded out over the last metres of height
  shutDown: 45, gap: 35, gapLanding: 60,              // seconds to shut down; seconds between two aircraft of one base on the runway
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

const laid = new WeakMap();
// Everything drawn of one aircraft's day: for each sortie its way out and its way home.
function plansOf(world, sim, asset) {
  let byAsset = laid.get(sim);
  if (!byAsset) laid.set(sim, byAsset = new Map());
  if (byAsset.has(asset.id)) return byAsset.get(asset.id);
  const record = sim.aircraft.get(asset.id), field = fieldOf(asset.home), plans = [];
  byAsset.set(asset.id, plans);
  if (!record || !field) return plans;
  const base = asset.home, air = airframeOf(asset), stand = standOf(world, asset), route = record.route, v = asset.speed_kmh / 3.6;
  const wind = world.weather?.flow ? steeringWind(world.weather, base.lat) : {x: 0, z: 0}, use = runwayInUse(field, wind), dir = use.dir, rw = field.runways[0], ground = field.surface;
  const site = p => toSite(field, p), heading = dir > 0 ? field.bearing : field.bearing + 180, along = Math.atan2(-Math.cos(heading * RAD), Math.sin(heading * RAD));
  // the rules' aircraft at a time: its place in the base's own metres, its height in metres, the way it is going and how fast it is climbing
  const ruled = t => {
    const p = positionAt(route, t), a = toLocal(base, positionAt(route, t - 2)), b = toLocal(base, positionAt(route, t + 2)), here = toLocal(base, p);
    return {at: [here.x, here.z], alt: p.alt * 1000, way: Math.hypot(b.x - a.x, b.z - a.z) > .5 ? Math.atan2(b.z - a.z, b.x - a.x) : null, rate: (positionAt(route, t + 2).alt - positionAt(route, t - 2).alt) * 250};
  };
  // other aircraft of the same base that the rules launch or land in the same minute go one after another
  const mates = world.assets.filter(a => a.home?.id === base.id && a.kind !== 'satellite'), rank = mates.findIndex(a => a.id === asset.id);
  const sameMinute = key => t => mates.slice(0, Math.max(0, rank)).filter(a => { const r = sim.aircraft.get(a.id); return r && sortiesOf(r).some(s => s[key] === t); }).length;
  const before = {off: sameMinute('off'), on: sameMinute('on')};

  for (const sortie of sortiesOf(record)) {
    const plan = {sortie, runway: use.name, dir, heading: (heading + 360) % 360, out: null, home: null};
    plans.push(plan);
    const span = sortie.off != null && sortie.on != null ? sortie.on - sortie.off : Infinity;
    const roll0 = sortie.off != null ? sortie.off + FLIGHT.gap * before.off(sortie.off) : null, end = sortie.on ?? sortie.lost ?? world.duration;
    const down = sortie.on != null ? sortie.on + FLIGHT.gapLanding * before.on(sortie.on) : null;
    const way = sortie.off != null ? wayOut(field, stand, dir) : null, taxiOut = way && pathOf(way.points), go = way && travel(taxiOut.length, FLIGHT.taxi, FLIGHT.taxiPush);
    const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT;
    // ---- a sortie recalled almost at once: the run is abandoned at half its speed and the aircraft taxies back
    if (span < FLIGHT.abandon) {
      const top = air.unstick * .5, up = top / air.push, slow = (top - FLIGHT.taxi) / air.brake, d1 = .5 * air.push * up * up, d2 = top * slow - .5 * air.brake * slow * slow;
      const back = pathOf(wayIn(field, stand, dir, way.start, way.start + dir * (d1 + d2)).points), rest = travel(back.length - d1 - d2, FLIGHT.taxi, FLIGHT.taxiPush);
      plan.out = {taxi: taxiOut, go, roll0, start: way.start, from: roll0 - FLIGHT.hold - go.total - FLIGHT.startUp, abandoned: {top, up, slow, d1, d2, back, rest, until: roll0 + up + slow + rest.total + FLIGHT.shutDown}};
      continue;
    }
    // a sortie with room for a way out and a way home has each; one too short for both is one circuit, met at its middle
    const lift = roll0 != null ? roll0 + rollTime : null, liftAt = way && site([way.start + dir * rollLength, rw.v]), ahead = way && site([way.start + dir * (rollLength + FLIGHT.climbOut), rw.v]);
    const fix = site([touch - dir * FLIGHT.glideFrom, rw.v]), touchAt = site([touch, rw.v]);
    const outTo = t => { const r = ruled(t), bend = turnOnto(ahead, along, r.at, r.way ?? Math.atan2(r.at[1] - ahead[1], r.at[0] - ahead[0]), air.turn); return {t, r, path: pathOf([liftAt, ...bend])}; };
    const homeFrom = t => { const r = ruled(t), bend = turnOnto(r.at, r.way ?? Math.atan2(fix[1] - r.at[1], fix[0] - r.at[0]), fix, along, air.turn); return {t, r, path: pathOf([...bend, touchAt])}; };
    const steadyOut = c => flown(c.path.length, c.t - lift, air.unstick, v, 35, 30).steady, steadyHome = c => flown(c.path.length, down - c.t, v, air.over, 30, 150).steady;
    let join = null, leave = null;
    if (roll0 != null) {
      const last = Math.min(roll0 + FLIGHT.joinBy, end - 60);
      for (let t = roll0 + FLIGHT.joinFrom; t <= last && !join; t += FLIGHT.step) { const c = outTo(t); if (steadyOut(c) <= FLIGHT.fastest * v) join = c; }
      join ??= last > lift + 60 ? outTo(last) : null;
    }
    if (down != null) {
      // not before the aircraft has had the time to come down from its height
      const need = h => Math.max(FLIGHT.leaveFrom, (h - ground) / air.sink + 90), first = sortie.off != null ? sortie.off + 90 : route[0].t + 60;
      for (let t = down - need(ruled(down - FLIGHT.leaveFrom).alt); t >= Math.max(first, down - FLIGHT.leaveBy) && !leave; t -= FLIGHT.step) { const c = homeFrom(t); if (steadyHome(c) <= FLIGHT.fastest * v && t <= down - need(c.r.alt)) leave = c; }
      leave ??= homeFrom(Math.max(first, down - FLIGHT.leaveBy));
    }
    if (join && leave && join.t > leave.t - 30) {
      // one circuit: out to where the rules have it at the middle of the sortie, and home from there
      const middle = Math.round((lift + down) / 2);
      join = outTo(middle); leave = homeFrom(middle);
    }
    if (way && join) {
      const fly = flown(join.path.length, join.t - lift, air.unstick, v, 35, 30), first = air.unstick * Math.tan(air.climb * RAD) * (join.t - lift);
      plan.out = {taxi: taxiOut, go, roll0, start: way.start, lift, join: join.t, path: join.path, fly, from: roll0 - FLIGHT.hold - go.total - FLIGHT.startUp,
        // its height: off the runway at its own first rate of climb, and into the rules' height at the rules' rate
        height: t => hermite((t - lift) / (join.t - lift), ground, Math.max(ground + 30, join.r.alt), Math.min(first, 2.2 * (join.r.alt - ground)), Math.max(0, join.r.rate * (join.t - lift)))};
    }
    if (down != null && leave) {
      const fly = flown(leave.path.length, down - leave.t, v, air.over, 30, 150), toFix = leave.path.length - FLIGHT.glideFrom, high = Math.max(ground + FLIGHT.glideFrom * FLIGHT.glide, leave.r.alt);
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
  return plans;
}

// Where an aircraft on a field is, from a pose of the field's own frame: the state everything that shows it reads.
function onField(field, base, phase, words, u, v, heading, speed, more = {}) {
  const [x, z] = toSite(field, [u, v]), g = toGeo(base, x, z);
  return {phase, words, lat: g.lat, lon: g.lon, alt: field.surface / 1000, agl: 0, heading: ((heading % 360) + 360) % 360, pitch: 0, bank: 0, speed, ground: true, drawn: true, gear: 1, u, v, ...more};
}
const fieldPose = (field, path, d, fallback) => { const p = path.pose(d, 36); return {u: p.x, v: p.z, heading: p.way == null ? fallback : field.bearing + p.way / RAD}; };

// The aircraft as it is drawn at time t. Away from its field and its drawn paths it is where the rules have it
// (`drawn` false); on the ground, leaving or returning it is where this file puts it. Returns
//   phase    parked · start · taxi · lineup · roll · climb · enroute · descent · final · rollout · taxi-in · shutdown · lost
//   words    what it is doing in plain words while it is being drawn here, or null (the rules' own status says it)
//   lat, lon, alt (km above the sea), agl (metres above the field), heading (degrees true), pitch and bank (degrees),
//   speed (metres a second), ground (on its wheels), gear (1 down, 0 up), state (parked · turnaround · repair, on its stand)
export function flightAt(world, sim, asset, t) {
  const record = sim.aircraft.get(asset.id), field = fieldOf(asset.home);
  if (!record) return null;
  let row = record.timeline[0];
  for (const r of record.timeline) { if (r.t > t) break; row = r; }
  const lost = record.lostAt != null && t >= record.lostAt, rules = positionAt(record.route, t), id = asset.id, type = typeOf(asset), home = asset.home?.id;
  const asRules = phase => {
    const a = positionAt(record.route, t - 20), b = positionAt(record.route, t + 20), l = toLocal(a, b), moving = Math.hypot(l.x, l.z) > 5;
    return {id, type, base: home, phase, words: null, lat: rules.lat, lon: rules.lon, alt: rules.alt, agl: field ? rules.alt * 1000 - field.surface : rules.alt * 1000, heading: moving ? (Math.atan2(l.x, -l.z) / RAD + 360) % 360 : 0,
      pitch: 0, bank: 0, speed: asset.speed_kmh / 3.6, ground: false, drawn: false, gear: 0, state: null, rules: row.phase, profile: row.profile};
  };
  if (lost) return {...asRules('lost'), speed: 0};
  if (!field) return asRules(AIR.has(row.phase) ? 'enroute' : 'parked');
  const base = asset.home, stand = standOf(world, asset), plans = plansOf(world, sim, asset), air = airframeOf(asset), name = base.name, rw = field.runways[0];
  const tag = {id, type, base: home, rules: row.phase, profile: row.profile}, facing = field.bearing + (field.side > 0 ? -90 : 90);           // parked, it faces the lane and the runway beyond
  const parked = () => ({...tag, ...onField(field, base, 'parked', null, stand.u, stand.v, facing, 0), state: row.phase === 'repair' ? 'repair' : row.phase === 'turnaround' ? 'turnaround' : 'parked', readyAt: row.readyAt});
  // the sortie this moment belongs to: the one whose way out has begun and whose way home is not yet over
  let plan = null;
  for (const p of plans) { const from = p.out?.from ?? p.sortie.off ?? -Infinity, until = p.home?.until ?? p.out?.abandoned?.until ?? p.sortie.on ?? p.sortie.lost ?? Infinity; if (t >= from && t < until) plan = p; }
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
    const begin = o.roll0 - FLIGHT.hold - o.go.total;
    if (t < begin) return {...tag, ...onField(field, base, 'start', `Engine start · taxi for runway ${rn} in ${Math.ceil(begin - t)} s`, stand.u, stand.v, facing, 0), state: 'start', runway: rn};
    if (t < o.roll0 - FLIGHT.hold) { const d = o.go.at(t - begin), p = fieldPose(field, o.taxi, d, facing); return {...tag, ...onField(field, base, 'taxi', `Taxiing to runway ${rn}`, p.u, p.v, p.heading, (o.go.at(t - begin + .5) - o.go.at(t - begin - .5))), runway: rn}; }
    if (t < o.roll0) return {...tag, ...onField(field, base, 'lineup', `Lined up on runway ${rn} · rolling in ${Math.ceil(o.roll0 - t)} s`, o.start, rw.v, runwayWay, 0), runway: rn};
    if (o.abandoned) {
      const x = o.abandoned, s = t - o.roll0, words = 'Take-off abandoned · returning to parking';
      if (s < x.up) return {...tag, ...onField(field, base, 'roll', `Take-off roll, runway ${rn} · ${Math.round(air.push * s * KT)} kt`, o.start + plan.dir * .5 * air.push * s * s, rw.v, runwayWay, air.push * s), runway: rn};
      if (s < x.up + x.slow) { const b = s - x.up; return {...tag, ...onField(field, base, 'rollout', words, o.start + plan.dir * (x.d1 + x.top * b - .5 * air.brake * b * b), rw.v, runwayWay, x.top - air.brake * b), runway: rn}; }
      const b = s - x.up - x.slow;
      if (b < x.rest.total) { const p = fieldPose(field, x.back, x.d1 + x.d2 + x.rest.at(b), runwayWay); return {...tag, ...onField(field, base, 'taxi-in', words, p.u, p.v, p.heading, FLIGHT.taxi), runway: rn}; }
      return {...tag, ...onField(field, base, 'shutdown', 'Shutting down', stand.u, stand.v, facing, 0), state: 'start'};
    }
    const s = t - o.roll0, rollTime = air.unstick / air.push;
    if (t < o.lift) return {...tag, ...onField(field, base, 'roll', `Take-off roll, runway ${rn} · ${Math.round(air.push * s * KT)} kt`, o.start + plan.dir * .5 * air.push * s * s, rw.v, runwayWay, air.push * s,
      {pitch: 9 * unit((s - rollTime + 3.5) / 3.5)}), runway: rn};
    const alt = o.height(t), speed = o.fly.speed(t - o.lift), d = o.fly.at(t - o.lift), rise = (o.height(t + 1) - o.height(t - 1)) / 2;
    const agl = alt - field.surface, state = flying('climb', null, o.path, d, alt, speed);
    state.words = agl < 150 ? `Airborne · climbing out on runway heading · ${Math.round(agl)} m` : `Climbing · ${Math.abs(state.bank) > 3 ? 'turning on course' : 'on course'} · ${(alt / 1000).toFixed(1)} km`;
    return {...state, pitch: Math.max(4, Math.atan2(rise, speed) / RAD + 3)};
  }
  if (h && t >= h.leave) {
    if (t < h.down) {
      const d = h.fly.at(t - h.leave), alt = h.height(d), speed = h.fly.speed(t - h.leave), left = h.path.length - d, sink = (h.height(h.fly.at(t - h.leave + 1)) - h.height(h.fly.at(t - h.leave - 1))) / 2;
      const final = left <= FLIGHT.glideFrom, words = final ? `On final, runway ${rn} · ${(left / 1000).toFixed(1)} km to run` : `Descending for ${name} · runway ${rn} · ${(alt / 1000).toFixed(1)} km`;
      return {...flying(final ? 'final' : 'descent', words, h.path, d, alt, speed), pitch: Math.atan2(sink, speed) / RAD + (final ? 3 + 4 * unit(1 - (alt - field.surface) / 12) : 1.5), gear: unit((6000 - left) / 2500 + 1)};
    }
    const s = t - h.down, touch = h.back.points[0][0];
    if (s < h.stopTime) return {...tag, ...onField(field, base, 'rollout', `Touchdown · rolling out on runway ${rn}`, touch + plan.dir * (air.over * s - .5 * air.brake * s * s), rw.v, runwayWay, air.over - air.brake * s, {pitch: 4 * unit(1 - s / 4)}), runway: rn};
    const b = s - h.stopTime, rest = h.back.length - h.runOut, cruise = h.taxiTime - FLIGHT.taxi / FLIGHT.taxiPush, left = h.taxiTime - b;
    if (b < h.taxiTime) { const d = b <= cruise ? FLIGHT.taxi * b : rest - .5 * FLIGHT.taxiPush * left * left, p = fieldPose(field, h.back, h.runOut + d, facing); return {...tag, ...onField(field, base, 'taxi-in', 'Taxiing in to parking', p.u, p.v, p.heading, b <= cruise ? FLIGHT.taxi : FLIGHT.taxiPush * left), runway: rn}; }
    return {...tag, ...onField(field, base, 'shutdown', 'Shutting down', stand.u, stand.v, facing, 0), state: 'start'};
  }
  return AIR.has(row.phase) ? asRules('enroute') : parked();
}

// The route the map draws an aircraft along: the rules' route with the drawn path in place of it near the field,
// a point every few seconds there, so that the marker, its track and the tracking view show the aircraft taxiing,
// rolling and flying its pattern and nowhere else differ from the rules' by a hair.
export function drawnRoute(world, sim, asset) {
  const record = sim.aircraft.get(asset.id), plans = record ? plansOf(world, sim, asset) : [];
  if (!plans.some(p => p.out || p.home)) return record?.route || [];
  const spans = [];
  for (const p of plans) {
    if (p.out) spans.push([Math.max(0, p.out.from), p.out.abandoned ? p.out.abandoned.until : p.out.join]);
    if (p.home) spans.push([p.home.leave, Math.min(world.duration, p.home.until)]);
  }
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
    if (!f.ground) { const l = toLocal(asset.home, f); if (Math.hypot(l.x, l.z) > withinKm * 1000) continue; }
    out.push(f);
  }
  return out;
}
export const _test = {travel, flown, hermite, plansOf, AIR};
export {dtg};

// Visiting aircraft are part of the airfield, never collectors. A visit runs from approach
// to departure, including a stop on the apron. The same timetable books the active runway
// in game.js and puts aircraft in the picture, regardless of playback speed or seek order.
import {roll} from './geo.js';
import {drawnBase} from './field-anchors.js';
import {fieldOf, runwayInUse, placeOf, AIM_POINT} from './blue-bases.js';
import {steeringWind} from './weather-visuals.js';
import {pathOf, FLIGHT} from './blue-flight.js';

// Fictional calls and motion for the exercise. Speeds in m/s, roll lengths in metres.
const TYPES = {
  F35:   {callsign: 'Lightning 31', over: 68, lift: 75, run: 810, climb: 14},
  F16:   {callsign: 'Viper 21',     over: 65, lift: 71, run: 730, climb: 13},
  F22:   {callsign: 'Raptor 11',    over: 67, lift: 74, run: 760, climb: 15},
  KC130: {callsign: 'Raider 62',    over: 57, lift: 61, run: 990, climb: 7},
  E3:    {callsign: 'Magic 51',     over: 68, lift: 79, run: 1500, climb: 6},
  C17:   {callsign: 'Reach 41',     over: 62, lift: 70, run: 1250, climb: 8},
};
const LOCAL = {BASA: 'F35', BAUTISTA: 'F16', ANDERSEN: 'F22'};
const RAD = Math.PI / 180, TAXI = 11, RAMP = 12;
const unit = x => Math.max(0, Math.min(1, x));
const smooth = x => { const a = unit(x); return a * a * (3 - 2 * a); };

// Round the bends through the paved links, including the turn onto the centreline.
function taxiPath(points) {
  const curve = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [u, v] = points[i];
    const tangent = ([x, y]) => {
      const k = Math.min(.46, 30 / Math.hypot(x - u, y - v));
      return [(x - u) * k, (y - v) * k];
    };
    const [a, b] = tangent(points[i - 1]), [c, d] = tangent(points[i + 1]);
    for (let j = 0; j <= 12; j++) {
      const p = (1 - j / 12) ** 2, q = (j / 12) ** 2;
      curve.push([u + p * a + q * c, v + p * b + q * d]);
    }
  }
  return pathOf([...curve, points.at(-1)]);
}

const schedules = new WeakMap();
function timetable(world, id) {
  const field = fieldOf(id), base = world.bases?.[id];
  if (!field || !base) return null;
  if (!schedules.has(world)) schedules.set(world, new Map());
  const cache = schedules.get(world);
  if (cache.has(id)) return cache.get(id);
  const wind = world.weather?.flow && steeringWind(world.weather, base.lat);
  const {dir, name, heading} = runwayInUse(field, wind), rw = field.runways[0];
  const link = dir > 0 ? field.links[0] : field.links.at(-1);
  const exit = dir > 0 ? field.links.at(-1) : field.links[0];
  const touch = (dir > 0 ? rw.a : rw.b) + dir * AIM_POINT, line = link + dir * 75;
  const throat = dir > 0 ? field.throats[0] : field.throats.at(-1);
  const far = dir > 0 ? field.throats.at(-1) : field.throats[0];
  const stand = [(throat + far) / 2, field.lane], tw = field.taxiway;
  const inbound = taxiPath([[exit - dir * 125, rw.v], [exit, rw.v], [exit, tw], [far, tw], [far, field.lane], stand]);
  const outbound = taxiPath([stand, [throat, field.lane], [throat, tw], [link, tw], [link, rw.v], [line, rw.v]]);
  const runOut = Math.abs(exit - touch) - 125;
  const visits = [], slots = [], random = label => roll(world.seed, 'visitors:' + id + ':' + label);
  const types = Object.keys(TYPES).sort((a, b) => random(a) - random(b));
  // Open with a jet just passing the waiting collectors, on the link ahead of the pads.
  const first = LOCAL[id];
  types.splice(types.indexOf(first), 1);
  types.unshift(first);
  const entry = outbound.length / TAXI + RAMP, back = inbound.length / TAXI + RAMP / 2;
  let rollAt = (75 + field.pad.first + (id === 'ANDERSEN' ? 15 : 0) - 12) / TAXI + RAMP / 2 + 2;
  for (let i = 0; ; i++) {
    const type = types[i % types.length], spec = TYPES[type], visit = Math.floor(i / types.length);
    // Keep the flight number on the runway booking, model and local radio identical.
    const [stem, number] = spec.callsign.split(' ');
    const callsign = stem + ' ' + (Number(number) + visit);
    const radioId = visit ? type + '.' + visit : type;
    const braking = 2 * runOut / (spec.over + TAXI);
    const down = i ? rollAt + (i === 1 ? 225 : 340) + Math.round(205 * random('approach' + i)) : rollAt - 780;
    const from = down - 240;
    if (from > (world.duration ?? 86400)) break;
    const clear = down + braking, parked = clear + back;
    if (i) rollAt = parked + (i === 1 ? 205 : 45) + Math.round(135 * random('stop' + i)) + entry + 2;
    const lift = rollAt + 2 * spec.run / spec.lift;
    visits.push({id: 'VISIT-' + id + '-' + i, type, callsign, radioId, sequence: i, from, down, clear, parked, taxi: rollAt - 2 - entry, rollAt, lift, until: lift + 170});
    slots.push({arrival: from, from: down - 35, until: clear + 20, callsign}, {arrival: from, from: rollAt - 28, until: lift + 15, callsign});
  }
  // Alert fighters use the ends of the apron, clear of the visitor stand.
  const alert = {
    outbound: taxiPath([[throat, field.lane], [throat, tw], [link, tw], [link, rw.v], [line, rw.v]]),
    inbound: taxiPath([[exit - dir * 125, rw.v], [exit, rw.v], [exit, tw], [far, tw], [far, field.lane]]),
  };
  const table = {alert, runOut, field, base: drawnBase({...base, id}), dir, runway: name, heading, touch, line, inbound, outbound, visits, slots};
  cache.set(id, table);
  return table;
}

// The decision to divert is made once, before a visitor enters the picture.
function diverted(sim, base, from, now = Infinity) {
  return sim?.diversions?.some(d => d.base === base && d.from === from) ||
    from <= now && sim?.effects?.some(e => e.kind === 'baseClosed' && e.target === base && e.from <= from && from < e.until);
}

function occupied(table, sim, base, now) {
  const booked = sim.runwaySlots.filter(s => s.base === base && s.booked <= now && !(s.cancelled <= now));
  return [...table.slots, ...booked].sort((a, b) => a.from - b.from);
}

// Reserve both movements at report time. A busy runway on return adds holding
// time to the mission without delaying the outbound flight.
export function bookInvestigation(world, sim, base, t, contactId, awaySeconds) {
  const table = timetable(world, base), type = LOCAL[base], spec = TYPES[type];
  if (!table || !spec || !Number.isFinite(awaySeconds) || awaySeconds <= 0 ||
      sim.effects?.some(e => e.kind === 'baseClosed' && e.target === base && e.from <= t && t < e.until)) return null;
  const slots = occupied(table, sim, base, t).filter(s => s.arrival == null || !diverted(sim, base, s.arrival, t));
  function available(at, lead, tail) {
    for (const slot of slots) {
      if (slot.from >= at + tail) break;
      if (slot.until > at - lead) at = Math.ceil(slot.until + lead);
    }
    return at;
  }
  const entry = table.alert.outbound.length / TAXI + RAMP + 2;
  const run = 2 * spec.run / spec.lift;
  const rollAt = available(Math.ceil(t + entry), 28, run + 15), lift = rollAt + run;
  const braking = 2 * table.runOut / (spec.over + TAXI);
  const down = available(lift + Math.max(50, awaySeconds), 35, braking + 20);
  const clear = down + braking, until = clear + table.alert.inbound.length / TAXI + RAMP / 2;
  const flights = sim.investigations ?? [];
  // Use the high end of the recorded radio bank first. Reuse a number only
  // after its previous flight is off the field and outside the radio window.
  const traffic = [...table.visits, ...flights];
  const numbers = Array.from({length: 23}, (_, i) => 23 - i);
  const unused = others => numbers.find(n => !others.some(v => v.radioId === type + '.' + n));
  const sequence = unused(traffic) ?? unused(traffic.filter(v => v.until > t && v.from < until));
  if (!sequence) return null;
  const [stem, number] = spec.callsign.split(' '), callsign = stem + ' ' + (Number(number) + sequence);
  const flight = {id: 'RESPONSE-' + base + '-' + contactId + '-' + t, contactId, base, type,
    callsign, radioId: type + '.' + sequence, sequence, from: t, taxi: rollAt - entry, rollAt, lift,
    approach: down - Math.min(240, (down - lift) / 2), down, clear, until};
  const booking = {base, runway: table.runway, booked: t, callsign};
  sim.runwaySlots.push(
    {...booking, at: rollAt, from: rollAt - 28, until: lift + 15},
    {...booking, at: down, from: down - 35, until: clear + 20});
  (sim.investigations ??= []).push(flight);
  return flight;
}

// All bookings are half-open intervals. The simulation records when a collector claimed or
// released its slot so previews on a rewound clock cannot see subsequent decisions.
export function runwaySlot(world, sim, asset, now, requested, step, landing = false, legacy = false) {
  const base = asset.home.id, table = timetable(world, base);
  let at = requested, queueFor = null;
  // A departure includes the trip off the pad. An arrival includes the last
  // half minute on final and the taxi to a runway exit, longer on the big field.
  const lead = landing ? 30 : -12, tail = landing ? (base === 'ANDERSEN' ? 155 : 120) : 100;
  if (table) {
    for (const s of occupied(table, sim, base, now)) {
      if (s.from >= at + tail) break;
      if (s.until <= at - lead || s.arrival != null && diverted(sim, base, s.arrival, now)) continue;
      // Preserve the flight times in older saved logs. A visitor yields both
      // movements if either one conflicts with a flight already on that watch.
      if (legacy) {
        if (s.arrival != null) sim.diversions.push({base, from: s.arrival});
        continue;
      }
      at = Math.ceil((s.until + lead) / step) * step;
      queueFor = s.callsign;
    }
  }
  return {base, runway: table?.runway, at, from: at - lead, until: at + tail, booked: now, callsign: asset.name, queueFor};
}

// Distance covered from a standing start, also used backwards to brake to a stop.
const taxi = s => TAXI * (s < RAMP ? s * s / (2 * RAMP) : s - RAMP / 2);
function pose(table, visit, t) {
  const {field, dir, touch, line, inbound, outbound} = table, v = field.runways[0].v;
  const {down, clear, parked, rollAt, lift} = visit, spec = TYPES[visit.type];
  const straight = (phase, u, speed, pitch = 0) => ({phase, u, v, speed, pitch});
  const along = (phase, path, d, speed) => {
    const p = path.pose(d, 12);
    return {phase, u: p.x, v: p.z, heading: field.bearing + p.way / RAD, speed};
  };
  if (t < down) {
    const left = (down - t) * spec.over, h = left * FLIGHT.glide;
    return {...straight('final', touch - dir * left, spec.over, 1 + 3 * smooth(1 - h / 12)),
      agl: h < 12 ? h * (.5 + h / 24) : h, gear: smooth((8500 - left) / 2500)};
  }
  if (t < clear) {
    const s = t - down, speed = spec.over + (TAXI - spec.over) * s / (clear - down);
    return straight('rollout', touch + dir * (spec.over + speed) * s / 2, speed, 4 * smooth(1 - s / 5));
  }
  if (t < parked) return along('taxi-in', inbound, inbound.length - taxi(parked - t), TAXI * unit((parked - t) / RAMP));
  if (t < visit.taxi) return along('parked', outbound, 0, 0);
  if (t < rollAt - 2) {
    const elapsed = t - visit.taxi, left = rollAt - 2 - t;
    return along('taxi', outbound, left < RAMP ? outbound.length - taxi(left) : taxi(elapsed), TAXI * unit(Math.min(elapsed, left) / RAMP));
  }
  if (t < rollAt) return straight('lineup', line, 0);
  if (t < lift) {
    const speed = spec.lift * (t - rollAt) / (lift - rollAt);
    return straight('roll', line + dir * speed * (t - rollAt) / 2, speed, 8 * smooth(1 - (lift - t) / 4));
  }
  // Accelerate, then bend away from the ramp. Ease into the bank and roll level on the new heading.
  const s = t - lift, gain = spec.lift * .85, speed = spec.lift + gain * unit(s / 50);
  const distance = spec.lift * s + gain * (s < 50 ? s * s / 100 : s - 25);
  const bend = unit((s - 50) / 35), side = -field.side * dir, angle = side * 42 * RAD, radius = speed * 35 / angle;
  const straightRun = distance - Math.max(0, s - 50) * speed, after = Math.max(0, s - 85) * speed;
  const u = line + dir * (spec.run + straightRun + radius * Math.sin(angle * bend) + after * Math.cos(angle));
  const slope = Math.tan(spec.climb * RAD);
  return {phase: 'climb', u, v: v + dir * (radius * (1 - Math.cos(angle * bend)) + after * Math.sin(angle)),
    agl: slope * (distance - 75 * (1 - Math.exp(-distance / 75))), speed, gear: 1 - smooth((s - 2) / 9),
    heading: table.heading + angle * bend / RAD, pitch: 8 + (spec.climb - 5) * smooth(s / 4),
    bank: side * 17 * smooth(Math.min(s - 48, 87 - s) / 4)};
}

// Automatic camera handoff at a stand uses the same acceleration as
// the taxi path. Keep following through the separate stop for lineup.
export function visitorActivity(a, t) {
  if (a.phase === 'parked') return 0;
  if (a.phase === 'taxi-in' || (a.phase === 'taxi' && t < a.movement.roll - 2 - RAMP))
    return smooth(a.speed / TAXI);
  return 1;
}

// Time at which the visitor began braking into its stand. The motion
// integrates a constant deceleration until the end of the taxi path.
export function standBrakingAt(a, t) {
  return a.phase === 'taxi-in' && a.speed < TAXI ? t - RAMP * (1 - a.speed / TAXI) : null;
}

export function trafficAt(world, sim, t, baseId) {
  const table = timetable(world, baseId), out = [];
  if (!table) return out;
  function draw(track, visit) {
    const p = pose(track, visit, t), {id, type, callsign} = visit, agl = p.agl ?? 0;
    const movement = t < visit.parked
      ? {approach: visit.from, down: visit.down, exit: visit.clear}
      : {taxi: Math.max(0, visit.taxi), roll: visit.rollAt, lift: visit.lift};
    out.push({id, type, callsign, radioId: visit.radioId, sequence: visit.sequence, movement, base: baseId, runway: table.runway, bank: 0, pitch: 0, gear: 1, ...p,
      ...placeOf(table.field, table.base, [p.u, p.v]), heading: ((p.heading ?? table.heading) + 360) % 360,
      alt: (table.field.surface + agl) / 1000, agl, ground: agl === 0, drawn: true});
  }
  for (const visit of table.visits) {
    if (visit.from > t) break;
    if (visit.until > t && !diverted(sim, baseId, visit.from)) draw(table, visit);
  }
  for (const flight of sim?.investigations ?? []) {
    if (flight.base !== baseId || t < flight.taxi || t >= flight.until) continue;
    // A normal visit lands first. Present each half of the response separately
    // so the same motion and radio code works in the opposite order.
    if (t >= flight.approach) {
      draw({...table, ...table.alert}, {...flight, from: flight.approach, parked: flight.until});
    } else if (t < flight.lift + Math.min(170, (flight.down - flight.lift) / 3)) {
      draw({...table, ...table.alert}, {...flight, down: 0, clear: 0, parked: 0});
    }
  }
  return out;
}

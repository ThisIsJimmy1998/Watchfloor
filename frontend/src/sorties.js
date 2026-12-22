// Sorties from the Fiery Cross airstrip. The exercise gives each apron of real aircraft a flying programme
// (watchfloor/tracks.py make_sorties: when a pair of fighters, or one of the large uncrewed aircraft, leaves its
// stands, starts its take-off run, touches down and is back). This file turns a sortie and a time into where
// each of its aircraft is: on its stand, taxiing out, rolling, flying its patrol, landing or taxiing in.
//
// Everything is in the island's own frame, in metres: u along the runway toward its south-western end (225 degrees
// true), v to the right of that, y above the pavement. The numbers of the airfield are scenes-reef.js's; a test
// holds the two together. Nothing here draws anything, and it is a pure function of the sortie and the time.
export const FIELD = {
  runway: 165, taxiway: 75,          // the centrelines, in v
  west: -1600, east: 1400,           // the runway's ends, in u
  throats: [-250, 250],              // where the apron joins the taxiway
  lane: 22,                          // the taxi lane along the front of the stands
  lineUp: -1570, turnOff: 440,       // the links used to reach the runway and to leave it
  touchdown: -1300,                  // where the wheels meet the runway
  bearing: 224.86,                   // the runway's true bearing as it is flown, toward the south-west
};
export const WING_DELAY = 20;        // seconds the second aircraft of a pair follows the first on the ground
const WING_TRAIL = 3;                // and in the air, with the pair closed up
const SPEED_UP = 50, SLOW_DOWN = 70;  // seconds from unstick to patrol speed, and from patrol speed to the speed over the threshold
const GLIDE = Math.tan(3 * Math.PI / 180), GLIDE_FROM = 9000;      // the approach: three degrees for the last nine kilometres
const LINE_UP = 45;                  // metres down the runway from the link at which an aircraft has turned onto the centreline
// How each kind flies: acceleration on the take-off run and the speed it leaves the ground at, the radius of
// its turns, its speed over the threshold and its braking on the runway (metres and seconds).
export const AIRFRAMES = {
  2: {push: 3.4, unstick: 78, turn: 3200, over: 72, brake: 2.3, climb: 9, descend: 9},        // a pair of fighters
  1: {push: 1.3, unstick: 52, turn: 2200, over: 50, brake: 1.6, climb: 24, descend: 20},      // one large uncrewed aircraft
};
const KNOT = .5144, RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v)), ease = v => { const t = unit(v); return t * t * (3 - 2 * t); };

// A path as points with the distance run to each, and the place a distance along it.
function path(points) {
  const run = [0];
  for (let i = 1; i < points.length; i++) run.push(run[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const at = d => {
    const s = Math.max(0, Math.min(run.at(-1), d));
    let i = 1;
    while (i < run.length - 1 && run[i] < s) i++;
    const f = run[i] > run[i - 1] ? (s - run[i - 1]) / (run[i] - run[i - 1]) : 0;
    return [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * f, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * f];
  };
  // where it is and which way it is going, the heading taken across `span` metres so that a corner is a turn
  const pose = (d, span) => { const a = at(d - span / 2), b = at(d + span / 2), here = at(d);
    return {u: here[0], v: here[1], heading: Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-6 ? Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD : null}; };
  return {length: run.at(-1), at, pose};
}

const laid = new WeakMap();
// The whole of one sortie's movement for the aircraft that stood at `spot` ([u, v] of its stand).
function plan(sortie, spot) {
  let bySpot = laid.get(sortie);
  if (!bySpot) laid.set(sortie, bySpot = new Map());
  const key = spot.join();
  if (bySpot.has(key)) return bySpot.get(key);
  const F = FIELD, air = AIRFRAMES[sortie.slots.length] || AIRFRAMES[2], [su, sv] = spot;
  // out: off the stand to the lane, along it to the western throat, down the taxiway to the far link, onto the runway
  const start = F.lineUp + LINE_UP;
  // The rear row uses the painted lane between rows. Going straight to
  // the front lane would taxi through the parked jet in the same column.
  const lane = sv < 0 ? -40 : F.lane;
  const out = path([[su, sv], [su, lane], [F.throats[0], lane], [F.throats[0], F.taxiway], [F.lineUp, F.taxiway], [F.lineUp, F.runway - 12], [start - 16, F.runway], [start, F.runway]]);
  // the run: from standing to unstick
  const rollTime = air.unstick / air.push, rollLength = air.unstick ** 2 / (2 * air.push), liftOff = start + rollLength;
  // the patrol: a racetrack across the bearing from the reef, its centre `range_km` out
  const theta = (sortie.bearing - F.bearing) * RAD, cu = sortie.range_km * 1000 * Math.cos(theta), cv = sortie.range_km * 1000 * Math.sin(theta);
  const ax = -Math.sin(theta), ay = Math.cos(theta), nx = Math.cos(theta), ny = Math.sin(theta), half = sortie.leg_km * 500, r = air.turn;
  const track = [];
  for (const [side, from] of [[1, -1], [-1, 1]]) {
    track.push([cu + ax * half * from + nx * r * side, cv + ay * half * from + ny * r * side], [cu - ax * half * from + nx * r * side, cv - ay * half * from + ny * r * side]);
    // the turn at the end of the leg, half a circle to the other side
    for (let k = 1; k < 12; k++) { const a = k / 12 * Math.PI; track.push([cu - ax * (half + r * Math.sin(a)) * from + nx * r * side * Math.cos(a), cv - ay * (half + r * Math.sin(a)) * from + ny * r * side * Math.cos(a)]); }
  }
  const lap = path([...track, track[0]]);
  const depart = [[liftOff, F.runway], [liftOff + 7000, F.runway], track[0]], final = [F.west - 10000, F.runway], home = [[...final], [F.touchdown, F.runway]];
  const airTime = sortie.on - (sortie.off + rollTime), speed = sortie.kn * KNOT;
  const fixed = path(depart).length + Math.hypot(track[0][0] - final[0], track[0][1] - final[1]) + path(home).length;
  const laps = Math.max(1, Math.round((speed * airTime - fixed) / lap.length));
  const flight = path([...depart, ...Array.from({length: laps}, () => [...track.slice(1), track[0]]).flat(), ...home]);
  // in: the landing run, off at the link, back up the taxiway to the eastern throat and along the lane to the stand
  const stop = F.touchdown + air.over ** 2 / (2 * air.brake);
  const back = path([[F.touchdown, F.runway], [Math.max(stop, F.turnOff), F.runway], [Math.max(stop, F.turnOff), F.taxiway], [F.throats[1], F.taxiway], [F.throats[1], lane], [su, lane], [su, sv]]);
  // the distance flown by a time in the air: it leaves the ground at its unstick speed, gathers its patrol speed,
  // and comes back to its speed over the threshold, and the whole of the path is flown in the time the sortie has
  const cruise = (flight.length - air.unstick * SPEED_UP / 2 - air.over * SLOW_DOWN / 2) / (airTime - SPEED_UP / 2 - SLOW_DOWN / 2);
  const flown = s => {
    const a = Math.max(0, Math.min(airTime, s)), up = Math.min(a, SPEED_UP), down = Math.max(0, a - (airTime - SLOW_DOWN));
    return air.unstick * up + (cruise - air.unstick) * up * up / (2 * SPEED_UP) + cruise * (a - up) - (cruise - air.over) * down * down / (2 * SLOW_DOWN);
  };
  const made = {out, rollTime, rollLength, flight, airTime, flown, cruise, back, air, climbOver: sortie.alt_m * air.climb, descendOver: sortie.alt_m * air.descend + 6000};
  bySpot.set(key, made);
  return made;
}

// Where one aircraft of a sortie is at time t. `wing` is 0 for the leader and 1 for the second of a pair; `spot`
// is its stand [u, v]. Returns {phase, u, v, y, heading}: heading in degrees clockwise from the runway's own
// (null on the stand, where it sits as it was parked), y its height in metres.
export function sortiePose(sortie, wing, t, spot) {
  const p = plan(sortie, spot), late = wing ? WING_DELAY : 0;
  const parked = {phase: 'parked', u: spot[0], v: spot[1], y: 0, heading: null};
  if (t < sortie.taxi + late || t >= sortie.in + late) return parked;
  // on the ground the second follows the first by its delay; in the air it closes up, and opens out again to land
  // (the second closes up only once it is off the ground itself)
  const air0 = sortie.off + p.rollTime, sinceUp = t - air0 - WING_DELAY, toGo = sortie.on - t;
  const lag = wing ? WING_TRAIL + (WING_DELAY - WING_TRAIL) * Math.max(1 - ease(sinceUp / 90), 1 - ease(toGo / 150)) : 0, at = t - (t < sortie.off + late ? late : lag);
  if (at < sortie.off) {
    // Only the lead can wait on the centreline. Hold the second jet on
    // the link, then use its stagger to line up as the lead accelerates.
    const taxi = ease((at - sortie.taxi) / (.88 * (sortie.off - sortie.taxi)));
    const hold = wing ? 90 : 0;
    const d = (p.out.length - hold) * taxi + hold * ease((t - sortie.off) / WING_DELAY);
    return {phase: 'taxi', ...p.out.pose(d, 24), y: 0};
  }
  if (at < air0) {
    const s = at - sortie.off, d = .5 * p.air.push * s * s;
    return {phase: 'roll', u: FIELD.lineUp + LINE_UP + d, v: FIELD.runway, y: 0, heading: 0};
  }
  if (at < sortie.on) {
    const d = p.flown(at - air0), left = p.flight.length - d;
    // down the last of the approach on a three-degree slope from where the descent has brought it
    const slope = Math.min(left, GLIDE_FROM) * GLIDE, y = Math.min(sortie.alt_m * ease(d / p.climbOver), slope + (sortie.alt_m - GLIDE_FROM * GLIDE) * ease((left - GLIDE_FROM) / p.descendOver));
    return {phase: 'air', ...p.flight.pose(d, 500), y};
  }
  const s = at - sortie.on, stopTime = (p.air.over - 8) / p.air.brake, runOut = p.air.over * stopTime - .5 * p.air.brake * stopTime ** 2;
  if (s < stopTime) return {phase: 'landing', u: FIELD.touchdown + p.air.over * s - .5 * p.air.brake * s * s, v: FIELD.runway, y: 0, heading: 0};
  const f = (s - stopTime) / Math.max(1, sortie.in - sortie.on - stopTime);
  // Keep rolling clear of the touchdown path. Starting from rest here
  // would let the second jet catch up while braking on the same strip.
  return {phase: 'taxi-in', ...p.back.pose(runOut + (p.back.length - runOut) * f * (2 - f), 24), y: 0};
}

// Every aircraft of an apron at time t: for each stand, the sortie it is away on (if any) and its pose.
// `spots` are the stands' places [[u, v], ...] in the order the sorties' `slots` number them.
export function apronAt(sorties, t, spots) {
  return spots.map((spot, slot) => {
    for (const sortie of sorties || []) {
      const wing = sortie.slots.indexOf(slot);
      if (wing < 0 || t < sortie.taxi || t >= sortie.in + WING_DELAY) continue;
      const pose = sortiePose(sortie, wing, t, spot);
      if (pose.phase !== 'parked') return {slot, sortie: sortie.n, ...pose};
    }
    return {slot, sortie: null, phase: 'parked', u: spot[0], v: spot[1], y: 0, heading: null};
  });
}
// How many aircraft stand on the apron at time t.
export const onApron = (sorties, t, spots) => apronAt(sorties, t, spots).filter(a => a.phase === 'parked').length;
// The stands of the Fiery Cross apron, as the scene lays them: two rows of four.
export const STANDS = Array.from({length: 8}, (_, i) => [-150 + (i % 4) * 100, -80 + Math.floor(i / 4) * 80]);

// Blue's three airfields as numbers: where each runway, taxiway, apron and parking place lies, and how each type of
// aircraft gets from its parking place to the runway and back. Nothing here draws anything (scenes-blue.js builds
// the places from these numbers and a test holds the two together) and nothing here knows the time.
//
// Each field has its own frame, in metres about the point it is drawn round (field-anchors.js: its main runway lies on the
// surveyed one, not at the rules' point for the base): u along the runway from a to b
// (`bearing`, degrees true), v to the right of that heading. So a point (u, v) is
// u sin B + v cos B east and -u cos B + v sin B south of the base's point.
//
// What is from knowledge and what is fill: the runways' number, designators, headings and lengths are the real
// fields' as far as they are publicly listed; which side the aprons and the base lie on follows the real places.
// Every taxiway, stand, building and distance within the field is laid out to be plausible, not surveyed.
import {toGeo, toLocal} from './world-frame.js';
import {anchorField, drawnBase, surveyedRunway} from './field-anchors.js';

const RAD = Math.PI / 180;
const [ANDERSEN, BASA, BAUTISTA] = ['ANDERSEN', 'BASA', 'BAUTISTA'].map(surveyedRunway);
// (stands: the centre of an aircraft parked there, facing the taxi lane in front of it)
export const FIELDS = {
  // Andersen Air Force Base, Guam: two parallel runways, 06L/24R (3,218 m) and 06R/24L (3,409 m), on the limestone
  // plateau at the island's north end, 162 to 184 m above the sea; the long main apron and the base lie south of them.
  ANDERSEN: {
    id: 'ANDERSEN', bearing: ANDERSEN.bearing, ruled: {bearing: 66, elevation: 188, surface: 188.3}, elevation: ANDERSEN.ground, surface: ANDERSEN.ground + .3, pad: {pitch: 62, bays: 4, lane: 69, first: 70},
    runways: [{v: 380, a: -1705, b: 1705, width: 61, low: '06R', high: '24L'}, {v: -380, a: -1609, b: 1609, width: 61, low: '06L', high: '24R'}],
    taxiway: 570, links: [-1665, -900, 0, 900, 1665], side: 1,
    apron: {a: -1500, b: 1300, near: 640, far: 930}, lane: 668, back: 880, throats: [-1380, -700, 0, 700, 1180],
    stands: [[-1230, 780], [-1110, 780], [-990, 780], [-870, 780]], spacing: 120,
    // (the north side: the cross taxiways to the far runway, its own taxiway and the north ramp)
    north: {taxiway: -570, cross: [-1560, 0, 1560], apron: {a: -700, b: 300, near: -640, far: -860}},
  },
  // Basa Air Base, Floridablanca, Pampanga: one runway, 03/21, on the plain below Mount Arayat; the base and its
  // aprons are south-east of the strip. Local u runs towards the south-west from the 21 threshold.
  BASA: {
    id: 'BASA', bearing: BASA.bearing, ruled: {bearing: 208, elevation: 3.4, surface: 3.7}, elevation: BASA.ground, surface: BASA.ground + .3, pad: {pitch: 40, bays: 4, lane: 62, first: 56},
    runways: [{v: 0, a: -1300, b: 1300, width: 45, low: '21', high: '03'}],
    taxiway: -170, links: [-1262, -500, 300, 1262], side: -1,
    apron: {a: -560, b: 520, near: -225, far: -430}, lane: -248, back: -402, throats: [-500, 300],
    stands: [[-330, -325], [-250, -325], [-170, -325], [-90, -325]], spacing: 80,
  },
  // Antonio Bautista Air Base, Puerto Princesa, Palawan: the air force's side of Puerto Princesa's one runway,
  // 09/27, which runs from the town to the shore of the Sulu Sea; the airport terminal is on the north side.
  BAUTISTA: {
    id: 'BAUTISTA', bearing: BAUTISTA.bearing, ruled: {bearing: 89, elevation: 3, surface: 3.3}, elevation: BAUTISTA.ground, surface: BAUTISTA.ground + .3, pad: {pitch: 40, bays: 3, lane: 54, first: 56},
    runways: [{v: 0, a: -1500, b: 1100, width: 45, low: '09', high: '27'}],
    taxiway: 150, links: [-1462, -400, 500, 1062], side: 1,
    apron: {a: -330, b: 560, near: 200, far: 395}, lane: 222, back: 372, throats: [-250, 500],
    stands: [[40, 297], [120, 297], [200, 297]], spacing: 80,
    civil: {apron: {a: -760, b: -120, near: -150, far: -330}, links: [-640, -220]},
  },
};
for (const {id, runways: [rw]} of Object.values(FIELDS)) anchorField(id, (rw.a + rw.b) / 2, rw.v);
export const fieldOf = base => FIELDS[base?.id || base] || null;
// A field and the point it is laid about, as it is drawn (on the surveyed runway) or as the rules know it: the same layout about
// the rules' own point for the base, at the heading and height it had when the rules' timings were set. The rules work out
// from it how soon an early recall can land and where an aircraft just off the ground can be seen from.
const ruledFields = Object.fromEntries(Object.entries(FIELDS).map(([id, f]) => [id, {...f, ...f.ruled}]));
export const layoutOf = (home, ruled = false) => ruled ? {field: ruledFields[home?.id] || null, base: home} : {field: fieldOf(home), base: drawnBase(home)};

// A point of a field's frame as metres east and south of the base's point, and back; and as a place on the Earth.
export function toSite(field, [u, v]) { const b = field.bearing * RAD; return [u * Math.sin(b) + v * Math.cos(b), -u * Math.cos(b) + v * Math.sin(b)]; }
export function toField(field, [x, z]) { const b = field.bearing * RAD; return [x * Math.sin(b) - z * Math.cos(b), x * Math.cos(b) + z * Math.sin(b)]; }
export function placeOf(field, base, p) { const [x, z] = toSite(field, p); return toGeo(drawnBase(base), x, z); }
export function fieldPoint(field, base, place) { const l = toLocal(drawnBase(base), place); return toField(field, [l.x, l.z]); }

// How each type flies near the ground, in metres and seconds: its acceleration down the runway and the speed it
// leaves the ground at, its speed over the threshold and its braking, the radius of its turns in the pattern, how
// steeply it first climbs, how fast it comes down from its cruising height, and where its turret is: metres ahead
// of the aircraft's middle and above the pavement. A Reaper is slow and takes a long run; the two big high-altitude
// aircraft and the flying wings leave the ground faster. The figures are plausible, not any manual's.
export const AIRFRAMES = {
  MQ9: {push: 1.45, unstick: 58, over: 56, brake: 1.5, turn: 1500, climb: 5, sink: 14, nose: 4.4, eye: 1.15, span: 20, length: 11},
  MQ4: {push: 1.9, unstick: 70, over: 64, brake: 1.4, turn: 2600, climb: 9, sink: 19, nose: 6.2, eye: 1.3, span: 39.9, length: 14.5},
  RQ4: {push: 2.0, unstick: 68, over: 62, brake: 1.4, turn: 2600, climb: 11, sink: 19, nose: 6.2, eye: 1.3, span: 39.9, length: 14.5},
  RQ170: {push: 2.3, unstick: 72, over: 66, brake: 1.9, turn: 2400, climb: 8, sink: 18, nose: 1.9, eye: 1.0, span: 11.6, length: 4.5},
  RQ180: {push: 2.0, unstick: 76, over: 68, brake: 1.6, turn: 3200, climb: 9, sink: 19, nose: 5.5, eye: 1.4, span: 40, length: 14},
};
export function typeOf(asset) {
  const tag = String(asset.roster?.id ?? asset.id ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return Object.keys(AIRFRAMES).sort((a, b) => b.length - a.length).find(k => tag.startsWith(k)) || 'MQ9';
}
export const airframeOf = asset => AIRFRAMES[typeOf(asset)];

// The parking place of each aircraft homed at a base: the base's stands in the order the exercise lists its aircraft.
export function standOf(world, asset) {
  const field = fieldOf(asset.home);
  if (!field) return null;
  const mates = world.assets.filter(a => a.home?.id === asset.home.id && a.kind !== 'satellite'), i = Math.max(0, mates.findIndex(a => a.id === asset.id));
  const stand = field.stands[i % field.stands.length];
  return {u: stand[0], v: stand[1], index: i % field.stands.length};
}

// The runway in use: into the wind. `wind` is the air's motion in metres a second east and south
// (weather-visuals.js steeringWind). Returns +1 to take off and land toward +u (from the low u end),
// -1 toward -u, and the designator painted at the end the run starts from.
export function runwayInUse(field, wind) {
  // (the rules book the runway by this choice, so it is made on the heading they were written for, not the surveyed one a degree off)
  const w = (field.ruled ?? field).bearing * RAD, wu = (wind?.x || 0) * Math.sin(w) - (wind?.z || 0) * Math.cos(w), dir = wu > 0 || (!wu && field.bearing >= 180) ? -1 : 1, rw = field.runways[0];
  return {dir, name: dir > 0 ? rw.low : rw.high, heading: (field.bearing + (dir > 0 ? 0 : 180)) % 360, headwind: -wu * dir};
}

export const LINE_UP = 55;            // metres down the runway from its end at which an aircraft is on the centreline, ready to roll
export const AIM_POINT = 320;         // metres in from the threshold at which the wheels meet the runway
// The way in from where the landing run ends (`stop`, in u): on to the next link, back along the taxiway, round
// the back of the stands and into the parking place from behind, so that the aircraft stops facing the lane.
export function wayIn(field, stand, dir, touch, stop) {
  const rw = field.runways[0], ahead = field.links.filter(l => (l - stop) * dir >= 30), off = ahead.length ? (dir > 0 ? Math.min(...ahead) : Math.max(...ahead)) : (dir > 0 ? field.links.at(-1) : field.links[0]);
  const throat = nearest(field.throats, stand.u + (off - stand.u) * .2), beside = stand.u + (throat > stand.u ? 1 : -1) * field.spacing / 2;
  return {off, points: [[touch, rw.v], [off - dir * 30, rw.v], [off, rw.v + field.side * 30], [off, field.taxiway], [throat, field.taxiway], [throat, field.lane], [beside, field.lane], [beside, field.back], [stand.u, field.back], [stand.u, stand.v]]};
}

// ---- The holding pad at each end of the runway: a paved bay between the parallel taxiway and the runway, just
// inboard of the end link, where an aircraft that is ready waits with its engine running. Each aircraft has its own
// place on it (the same number as its stand), clear of passing traffic on the taxiway, set at a slant so that it drives in from the taxiway and out again
// toward the runway without turning round. `dir` is the way the runway is in use (+1 toward +u).
export function padOf(field, dir) {
  const rw = field.runways[0], s = field.side, P = field.pad, link = dir > 0 ? field.links[0] : field.links.at(-1);
  const lane = rw.v + s * (rw.width / 2 + P.lane), edge = field.taxiway - s * 11.5, bayV = (lane + edge) / 2 + s * 2;
  const bays = Array.from({length: P.bays}, (_, i) => ({u: link + dir * (P.first + i * P.pitch), v: bayV, index: i,
    // (it stands facing outward and toward the runway, half-way between the two)
    heading: field.bearing + (dir > 0 ? 180 : 0) + (dir > 0 ? 1 : -1) * s * 45}));
  const far = link + dir * (P.first + (P.bays - 1) * P.pitch + P.pitch * .9);
  return {link, lane, bayV, bays, dir, box: [Math.min(link, far), Math.min(lane - s * 13, edge), Math.max(link, far), Math.max(lane - s * 13, edge)]};
}
export function bayOf(field, dir, index) { const pad = padOf(field, dir); return pad.bays[index % pad.bays.length]; }
// From its place on the pad onto the runway: forward at a slant to the pad's lane, along it to the end link, down
// the link and round onto the centreline.
export function wayOn(field, bay, dir) {
  const rw = field.runways[0], s = field.side, pad = padOf(field, dir), end = dir > 0 ? rw.a : rw.b, slant = Math.abs(bay.v - pad.lane), r = 30;
  // (the run starts where the aircraft has come round onto the centreline and straightened)
  const start = dir > 0 ? Math.max(end + LINE_UP, pad.link + r + 12) : Math.min(end - LINE_UP, pad.link - r - 12);
  const round = Array.from({length: 9}, (_, i) => { const a = i / 8 * Math.PI / 2; return [pad.link + dir * r * (1 - Math.cos(a)), rw.v + s * r * (1 - Math.sin(a))]; });
  return {start, points: [[bay.u, bay.v], [bay.u - dir * slant, pad.lane], [pad.link + dir * 12, pad.lane], [pad.link, pad.lane - s * 12], ...round, [start, rw.v]]};
}
// From its stand to its place on the pad: off the stand to the lane, to the throat, along the parallel taxiway
// toward the runway's end, and at a slant into the bay.
export function wayToPad(field, stand, bay, dir) {
  const slant = Math.abs(field.taxiway - bay.v), turnIn = bay.u + dir * slant, throat = nearest(field.throats, stand.u + (turnIn - stand.u) * .2);
  return {points: [[stand.u, stand.v], [stand.u, field.lane], [throat, field.lane], [throat, field.taxiway], [turnIn, field.taxiway], [bay.u, bay.v]]};
}
// And back from the pad to the stand, for an aircraft that goes unserviceable while it waits: on to the pad's
// lane, round by the end link to the taxiway, and home the way a landed aircraft goes.
export function wayFromPad(field, stand, bay, dir) {
  const s = field.side, pad = padOf(field, dir), slant = Math.abs(bay.v - pad.lane), throat = nearest(field.throats, stand.u + (pad.link - stand.u) * .2), beside = stand.u + (throat > stand.u ? 1 : -1) * field.spacing / 2;
  return {points: [[bay.u, bay.v], [bay.u - dir * slant, pad.lane], [pad.link + dir * 12, pad.lane], [pad.link, pad.lane + s * 12], [pad.link, field.taxiway], [throat, field.taxiway], [throat, field.lane], [beside, field.lane], [beside, field.back], [stand.u, field.back], [stand.u, stand.v]]};
}
const nearest = (list, to) => list.reduce((best, x) => Math.abs(x - to) < Math.abs(best - to) ? x : best, list[0]);

// The three bases of an exercise as places that stand in the world, where their fields are drawn: each has the shape the sensor view asks of
// anything it stands up (an id, a point, the width of its ground) and is marked as no requirement.
export const BASE_EXTENT = {ANDERSEN: 15000, BASA: 7000, BAUTISTA: 7000};
const pointOf = base => { const {lat, lon} = drawnBase(base); return {lat, lon}; };
const places = new WeakMap();
export function basePlaces(world) {
  if (!world?.bases) return [];
  let out = places.get(world.bases);
  if (!out) places.set(world.bases, out = Object.entries(world.bases).filter(([id]) => FIELDS[id]).map(([id, b]) =>
    ({id: 'BASE-' + id, key: 'BASE_' + id, base: id, name: b.name, ...pointOf({id, lat: b.lat, lon: b.lon}), extent_m: BASE_EXTENT[id], variant: 'true', issued: 0, deceivable: false})));
  return out;
}

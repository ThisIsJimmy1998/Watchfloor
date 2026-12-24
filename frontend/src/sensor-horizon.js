// Shared geodesy, pointing, and CPU weather data for Unreal sensor views.
import * as THREE from 'three';
import {toLocal, toGeo} from './world-frame.js';
import {worldDensity} from './wide-weather.js';
import {densityFor, topOf, rainOf} from './weather-visuals.js';
import {landRings, lakeRings, countryAt} from './region.js';

export const EARTH = 6371008.8;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const BASE = 1150, DECK = 3000, TOPM = 11000;      // metres: the cloud base, the depth of the low deck's own band, the height `topOf` spans above it
export const FAR_NODES = 128, FAR_STEP = 11000, FAR_SECONDS = 300;   // the field to the horizon: nodes, metres between them, seconds between readings
const LAND_CELLS = 2048;
import {RANGE_STEPS, COVERAGE_MAX} from './sensor-range.js';
export {RANGE_STEPS, COVERAGE_MAX};
const VEIL = .23;                                         // how much of the ground picture's veil a short look down is seen through (matched to its pictures)
export const REACH = 150000;                             // metres: the picture's frame is anchored no farther than this ahead of the aircraft
export const LIMITS = {up: 14, down: -89.5, wide: 42};    // degrees: how far the line of sight lifts above level and drops, and the lens's widest field

// Wind seas over a longer moving swell. Use doubles for map position
// and watch time so the GPU only handles small angles, even on either
// side of a frame change or clock hour.
const seaBands = [
  // Propagation angle from east towards south, wavelength (m), peak slope.
  [152, 121, .018], [192, 77, .021], [111, 43, .027], [231, 19, .025],
].map(([a, length, slope]) => {
  const k = 2 * Math.PI / length;
  return {kx: Math.cos(a * RAD) * k, kz: Math.sin(a * RAD) * k, omega: Math.sqrt(9.81 * k), slope};
});

export function wavePhases(frame, t, out = seaBands.map(() => new THREE.Vector4())) {
  const [x, z] = frame.mapAt;
  seaBands.forEach(({kx, kz, omega, slope}, i) => {
    out[i].set(frame.mapScale[0] * kx, kz, (kx * x + kz * z - omega * t) % (2 * Math.PI), slope);
  });
  return out;
}

// One 256-texel tile at 15 m per texel. Wrap the map origin in doubles
// before adding the local position, retaining fine detail across cells.
const surfaceSpan = 256 * 15;
export function surfaceUV(frame, out = new THREE.Vector4()) {
  return out.set(frame.mapScale[0] / surfaceSpan, frame.mapScale[1] / surfaceSpan,
    frame.mapAt[0] / surfaceSpan % 1, frame.mapAt[1] / surfaceSpan % 1);
}

// ---------------------------------------------------------------------------------------------------- geometry
// A place of the frame's map (metres east and south of its origin) at a height, as a point of space: axes east,
// up and south at the frame's origin, measured from the Earth's centre.
export function solid(m, h = 0) {
  const s = Math.hypot(m.x, m.z), f = s / EARTH, k = s > 1e-6 ? (EARTH + h) * Math.sin(f) / s : 0;
  return new THREE.Vector3(m.x * k, (EARTH + h) * Math.cos(f), m.z * k);
}
// Where a line of sight `pitch` degrees above level from `alt` metres up meets the sea: metres along the ground,
// or Infinity when it clears the horizon. And the dip of the horizon itself, degrees below level.
export function groundRange(alt, pitch) {
  const r = EARTH + alt, p = pitch * RAD, miss = r * Math.cos(p);
  if (p >= 0 || miss >= EARTH) return Infinity;
  const t = -r * Math.sin(p) - Math.sqrt(EARTH * EARTH - miss * miss);
  return EARTH * Math.atan2(t * Math.cos(p), r + t * Math.sin(p));
}
export const horizonDip = alt => Math.acos(EARTH / (EARTH + alt)) / RAD;
// The point of the Earth a free look's picture is laid out about: where the line of sight meets the sea, or as
// far toward it as the frame reaches.
export function anchorOf(free) {
  return toGeoAlong(free, free.yaw, Math.min(reachFrom(free.alt), groundRange(free.alt, free.pitch)));
}
// How far ahead of the camera the picture's frame may be anchored: as far as a frame reaches from a cruising
// aircraft; from low down no farther than most of the way to a horizon that is itself near (five kilometres off
// from two metres up), so that the ground in front of a camera on an apron is the ground the picture is laid out on.
export const reachFrom = alt => Math.min(REACH, 400 + .6 * Math.sqrt(2 * EARTH * Math.max(0, alt)));
function toGeoAlong(place, bearing, metres) { return toGeo(place, Math.sin(bearing * RAD) * metres, -Math.cos(bearing * RAD) * metres); }
// The camera of a free look in a frame: where it is in space, and its level axes there (east, north, up), its line
// of sight and the picture's right and up. `aspect` is the picture's width over its height.
export function gazeOf(frame, free, aspect) {
  const at = toLocal(frame, free), eye = solid(at, free.alt), up = eye.clone().normalize();
  const lat0 = frame.lat * RAD, axis = new THREE.Vector3(0, Math.sin(lat0), -Math.cos(lat0));
  const north = axis.clone().addScaledVector(up, -axis.dot(up)).normalize(), east = new THREE.Vector3().crossVectors(north, up);
  const y = free.yaw * RAD, p = free.pitch * RAD;
  const fwd = new THREE.Vector3().addScaledVector(east, Math.sin(y) * Math.cos(p)).addScaledVector(north, Math.cos(y) * Math.cos(p)).addScaledVector(up, Math.sin(p)).normalize();
  // (straight down or up the picture's top is the bearing the turret is turned to)
  const level = new THREE.Vector3().addScaledVector(east, Math.sin(y)).addScaledVector(north, Math.cos(y));
  const right = new THREE.Vector3().crossVectors(level, up).normalize(), top = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const tanX = Math.tan(free.fov * RAD / 2), tanY = tanX / aspect;
  return {at, eye, up, east, north, fwd, right, top, tanX, tanY, c0: free.alt * (2 * EARTH + free.alt)};
}
// The flat world the scenes are built in touches the Earth at the anchor. This is the turn and the shift from
// that world (x east, y up, z south about the frame's origin) to space, for a camera that must see both alike.
export function touching(anchor) {
  const s = Math.hypot(anchor.x, anchor.z), f = s / EARTH, ax = s > 1e-6 ? anchor.x / s : 1, az = s > 1e-6 ? anchor.z / s : 0;
  const n = new THREE.Vector3(Math.sin(f) * ax, Math.cos(f), Math.sin(f) * az), out = new THREE.Vector3(Math.cos(f) * ax, -Math.sin(f), Math.cos(f) * az), round = new THREE.Vector3(-az, 0, ax);
  const e1 = out.clone().multiplyScalar(ax).addScaledVector(round, -az), e3 = out.clone().multiplyScalar(az).addScaledVector(round, ax);
  const turn = new THREE.Matrix4().makeBasis(e1, n, e3), back = turn.clone().transpose(), foot = solid(anchor, 0);
  // a point of space as a point of the flat world, and a direction likewise
  const point = v => v.clone().sub(foot).applyMatrix4(back).add(new THREE.Vector3(anchor.x, 0, anchor.z));
  const way = v => v.clone().applyMatrix4(back);
  return {point, way};
}
// How far the Earth has fallen away under the flat world, metres, this far from where it touches.
export const drop = metres => metres * metres / (2 * EARTH);

// White-hot response changes slope around the temperature of open ground.
const GROUND_LEVEL = .47;
// What kind of country the land round a place is, is the region's rule now (region.js); kept here for what imports it.
export {countryAt};

// ------------------------------------------------------------------------------------------------- the far field
// The weather to the horizon on a lattice of the frame's map: density, rain and how high the top stands.
export function farField(world, frame, t, fixed = null) {
  const n = FAR_NODES, hours = Math.floor(t / FAR_SECONDS) * FAR_SECONDS / 3600, key = [frame.id, fixed ?? hours].join('/'), half = n * FAR_STEP / 2;
  let values = null;
  const fill = () => {
    values = new Float32Array(n * n * 4);
    const wx = world.weather;
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 4) {
      const g = toGeo(frame, (i + .5) * FAR_STEP - half, (j + .5) * FAR_STEP - half);
      const d = fixed != null ? densityFor(fixed) : worldDensity(wx, Math.max(-90, Math.min(90, g.lat)), g.lon, hours);
      values[o] = d; values[o + 1] = rainOf(d); values[o + 3] = topOf(wx, g.lat, g.lon, hours, d, fixed != null ? [] : wx.systems);
    }
    return values;
  };
  return {key, n, box: [-half, -half, 2 * half, 2 * half], get values() { return values ??= fill(); }};
}
// The map's land over the same square, drawn into a canvas: red the land itself, green the same blurred (how
// near a coast the water is, for its shallows), blue the same blurred broadly (how far inland the land is, for its heights).
export function landChart(frame, rings = null, lakes = null) {
  // (the region's own fine coast, with its lakes cut out of the land; the map's coarse one only if that is missing)
  if (!rings) { const fine = landRings(); rings = fine.length ? fine.map(r => r.points) : globalThis.CA_GEO?.land50 || []; lakes = fine.length ? lakeRings().map(r => r.points) : []; }
  rings = rings.concat(lakes || []);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = LAND_CELLS;
  const ctx = canvas.getContext('2d'), half = FAR_NODES * FAR_STEP / 2, k = LAND_CELLS / (2 * half), reach = half / 111194.93 * 1.5;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, LAND_CELLS, LAND_CELLS);
  const path = new Path2D();
  for (const points of rings) {
    let near = false;
    for (let i = 0; i < points.length && !near; i += 8) near = Math.abs(points[i][1] - frame.lat) < reach && Math.abs(points[i][0] - frame.lon) < reach / Math.max(.2, Math.cos(frame.lat * RAD));
    if (!near) continue;
    points.forEach(([lon, lat], i) => { const p = toLocal(frame, {lat, lon}); if (i) path.lineTo((p.x + half) * k, (p.z + half) * k); else path.moveTo((p.x + half) * k, (p.z + half) * k); });
    path.closePath();
  }
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#f00'; ctx.fill(path, 'evenodd');
  ctx.filter = 'blur(5px)'; ctx.fillStyle = '#0f0'; ctx.fill(path, 'evenodd');
  ctx.filter = 'blur(22px)'; ctx.fillStyle = '#00f'; ctx.fill(path, 'evenodd'); ctx.filter = 'none';
  return canvas;
}

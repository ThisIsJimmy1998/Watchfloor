// The view from an aircraft's turret when its line of sight is lifted off the target: the Earth to the horizon,
// the sky, and the weather seen from the side.
//
// The picture of a target (sensor-view.js) is a picture of the ground: one frame of the world, flat, with the
// atmosphere as a sheet over it. Lifted to the horizon the same camera sees four hundred kilometres of a curved
// Earth and cloud standing up from it, and none of that can be a sheet. So a free look is drawn in three parts:
//
//   the air     one pass at a third of the picture's size: the sky's own light along every line of sight (the air
//               model of sky-model.js), and the cloud marched through as a volume, each into a frame of its own. The cloud is the picture's own: where the line of sight crosses the deck's height the
//               volume is solid exactly where the evidence rule's mask is (sensor-atmosphere.js gives its readers
//               and its lattices as they are), with a low uneven base, a top that follows the field (a cumulus field a
//               kilometre deep, towers and a cyclone's wall many), rain under what rains and lightning inside it.
//               Far off, where a pixel spans many clouds, the mask's own pattern averages into a layer whose
//               thickness is the field's cover; beyond the picture's lattice the field is read from a coarser
//               one that reaches the horizon.
//   the world   the scenes, the ships and (close in) the sea and the country of the ground picture, drawn as they
//               are by the same camera into a frame of their own, each lowered by the Earth's curve.
//   the glass   one pass over the picture: the Earth's surface to the horizon where the world's own ground does
//               not reach (the sea with the sun's glitter and the wind's texture, the map's land, cloud shadow),
//               the sun's disc and the stars, the world laid on it, and over each thing the air as far as itself
//               (wfAerial in sky-model.js, by colour), then the cloud.
//
// Everything is a function of the view, the watch time and the picture's size.
import * as THREE from 'three';
import {contacts, contactUniforms, focusContacts, printGLSL, sceneSamples} from './sensor-film.js';
import {maskSource, ALT} from './sensor-atmosphere.js';
import {drawnBase} from './field-anchors.js';
import {toLocal, toGeo, METRES_PER_DEGREE} from './world-frame.js';
import {CHANNEL_POINTS, discharge, rainMotion, stormGLSL} from './storm-optics.js';
import {cloudVolume, cloudFolds} from './cloud-volume.js';
import {airGLSL, skyUniforms, skyRadiance, SUN_E, HAZE_TAKEN} from './sky-model.js';
import {worldDensity} from './wide-weather.js';
import {daylightAt, dusk as lampFade} from './night-light.js';
import {densityFor, topOf, rainOf, moonLocal} from './weather-visuals.js';
import {LATTICE_GLSL, STREET_GLSL} from './city-pattern.js';
import {pedestrianPose} from './pedestrians.js';
import {ruralGrid} from './regional-zones.js';
import {fieldsGLSL} from './country-fields.js';
import {branchMotion, canopyWind} from './tree-wind.js';
import {canopyUniform} from './canopy-shade.js';
import {leafMap, leafCut, leafCover} from './airfield-foliage.js';
import {riverOrigin} from './country-river.js';
import {seaTiles, worldPars} from './target-water.js';
import {landRings, lakeRings, countryAt} from './region.js';
import {CURVE} from './earth-curve.js';
import {regionTexture, nearbyWorks, nearbyWays, townNear, reliefInSight, REGION_HALF} from './region-maps.js';
import {stars as starCatalogue, planets, skyTurn, milkyWay, GALACTIC, faintest, tintOf} from './star-catalogue.js';

export const EARTH = 6371008.8;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const BASE = 1150, DECK = 3000, TOPM = 11000;      // metres: the cloud base, the depth of the low deck's own band, the height `topOf` spans above it
export const FAR_NODES = 128, FAR_STEP = 11000, FAR_SECONDS = 300;   // the field to the horizon: nodes, metres between them, seconds between readings
const LAND_CELLS = 2048;
import {RANGE_STEPS, COVERAGE_MAX, rangeFragment} from './sensor-range.js';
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

// ------------------------------------------------------------------------------------------------------ shaders
// (the share of the path's light taken out of a free look. A little more of the red than a plan picture loses: what is left of a
// path ten times as long would otherwise be violet)
const TAKEN_AHEAD = [HAZE_TAKEN[0] + .13, HAZE_TAKEN[1] - .02, HAZE_TAKEN[2] - .05];
const quad = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const f = v => Number.isInteger(v) ? v + '.' : String(v);
const vec = v => `vec3(${v.map(f).join(', ')})`;
// What both passes know: the camera, the Earth, the air.
const common = /* glsl */`
uniform vec3 hCam, hRight, hUp, hFwd, hSunDir, hSunL;
uniform vec2 hTan;
uniform float hC0, hMie, hPix, hAlt, hUnder;
varying vec2 vUv;
${airGLSL}
const float RE = ${EARTH.toFixed(1)}, HR = 8000., HM = 1500.;
#ifdef THERMAL
const vec3 BR = vec3(5.8e-6, 13.5e-6, 33.1e-6);        // (the thermal glass was matched with these)
#else
const vec3 BR = WF_BR;
#endif
vec3 rayOf(vec2 uv) { return normalize(hFwd + (uv.x * 2. - 1.) * hTan.x * hRight + (uv.y * 2. - 1.) * hTan.y * hUp); }
// The region's rule on this frame's map (region-maps.js): r the land's height (the square root of its share of
// 4,200 m), g how built-up, b the share of open ground worked, a the share of low coast in ponds.
uniform sampler2D hRegion, hNoise;
uniform vec4 hRegBox;
uniform float hReliefTop, hWindow;
uniform sampler2D wfField;
uniform vec4 wfFieldBox;
// The ground of the hand-built places standing in this view (their rectangles on the map: west, north, east, south
// edges in metres). Inside one the place lays all the land there is, with its own coast, hills and town; the region
// draws nothing of its own there, and what the place leaves unlaid is sea.
uniform vec4 hClaims[4], hMetro;
uniform vec2 hMetroCut;
float districtMargin(vec2 m) {
  vec2 margin = min(m - hMetro.xy, hMetro.zw - m);
  float edge = min(margin.x, margin.y);
  // The northward extension stops a few districts short of the bay.
  if (hMetroCut.x>hMetro.x && hMetroCut.y>hMetro.y)
    edge = min(edge,max(m.x-hMetroCut.x,m.y-hMetroCut.y));
  return edge;
}
uniform vec4 hPlain; // Centre, level radius and Basa foothill finish
bool claimed(vec2 at) {
  for (int i = 0; i < 4; i++) if (at.x > hClaims[i].x && at.y > hClaims[i].y && at.x < hClaims[i].z && at.y < hClaims[i].w) return true;
  return false;
}
// The land's height at a place of the map, read 2^lodM metres broad: the region's own, smooth at a kilometre, with the
// ridges and valleys finer than that cut into the high ground (none below 120 m: low ground is as flat as the rule has it).
// How clear of every standing place a point is: 0 at a place's edge, 1 four kilometres out. A place lays its ground
// flat to its cut edges, so the region's relief rises from nothing there: a range that began at its full height
// would stand along the edge as a cliff.
float claimDistance(vec2 at) {
  float c = 4000.;
  for (int i = 0; i < 4; i++) if (hClaims[i].z > hClaims[i].x) c = min(c, length(max(max(hClaims[i].xy - at, at - hClaims[i].zw), 0.)));
  return c;
}
float clearOf(vec2 at) {
  float c = claimDistance(at);
  if (hPlain.z > 0.) c = min(c, max(0.,length(at-hPlain.xy)-hPlain.z));
  return c / 4000.;
}
// The foreground is a PlaneGeometry split along the NE-SW diagonal.
// Bilinear heights cut across its crests and leave sky between surfaces.
float chartHeight(vec2 grid) {
  ivec2 cell = ivec2(floor(grid));
  vec2 uv = fract(grid);
  float diag = 1. - uv.x - uv.y;
  float h = abs(diag) * texelFetch(wfField,cell + (diag < 0. ? ivec2(1) : ivec2(0)),0).a
    + min(uv.x,1.-uv.y) * texelFetch(wfField,cell+ivec2(1,0),0).a
    + min(uv.y,1.-uv.x) * texelFetch(wfField,cell+ivec2(0,1),0).a;
  // Match the land mesh datum above the sea, tapering at a flat shore.
  return h + 3.02 * smoothstep(0.,12.,h);
}
float terrainHeight(vec2 at, float lodM, float reading) {
  float base = reading * reading * 4200. * smoothstep(0., 1., clearOf(at));
  float nearHeight = 0., useNear = 0.;
  if (hWindow > .5) {
    vec2 uv = (at - wfFieldBox.xy)/wfFieldBox.zw;
    vec2 edge = abs(uv - .5);
    useNear = 1. - smoothstep(.33,.45,max(edge.x,edge.y));
    if (useNear > 0.) {
      nearHeight = chartHeight(uv*vec2(textureSize(wfField,0))-.5);
      if (useNear >= 1.) return nearHeight;
    }
  }
  // Cut ravines only into the far map. The chart already contains its own.
  if (base > 120.) {
    float r1 = textureLod(hNoise, at / 23000. + vec2(.37, .81), max(0., lodM - 5.5)).r, r2 = textureLod(hNoise, at.yx / 6100. + vec2(.13, .47), max(0., lodM - 3.6)).r;
    base *= 1. - smoothstep(120., 600., base) * (.4 * abs(2. * r1 - 1.) + .16 * abs(2. * r2 - 1.));
  }
  return mix(base,nearHeight,useNear);
}
float groundAt(vec2 at, float lodM, out vec4 reg) {
  reg = texture2D(hRegion, (at - hRegBox.xy) / hRegBox.zw);
  if (claimed(at)) { if (districtMargin(at) < 0.) reg = vec4(0.); return 0.; }
  return terrainHeight(at, lodM, reg.r);
}
// where a ray (b = camera . direction) crosses the sphere h metres above the sea: both crossings, nearest first
bool shell(float b, float h, out float t0, out float t1) {
  float product = hC0 - h * (2. * RE + h);
  float disc = b * b - product;
  if (disc < 0.) { t0 = t1 = -1.; return false; }
  // Looking steeply down, b and the root can both be millions of metres.
  // Find the short crossing by their product to preserve sub-metre detail.
  float s = sqrt(disc); t1 = -b + s;
  t0 = b < 0. && t1 > 1. ? product / t1 : -b - s;
  return true;
}
float altAt(float b, float t) { float e = hC0 + t * (2. * b + t); return e / (2. * RE) * (1. - e / (4. * RE * RE)); }
${LATTICE_GLSL}
${STREET_GLSL}
// The country's own pattern. The cloud tile laid over land repeats every few kilometres, and to the horizon its
// repeats are a quilt of squares; this has no tile in it, so no patch of country is another patch. Six sizes from
// SIZE down, each turned from the last so that no line of the pattern runs with the map's, and each let go where a
// pixel is broader than it is (so far off it is the mean, not a shimmer). About .47, spread as the tile's is.
float hRand(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hValue(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hRand(i), hRand(i + vec2(1., 0.)), f.x), mix(hRand(i + vec2(0., 1.)), hRand(i + 1.), f.x), f.y);
}
float hPatch(vec2 m, float size, float px, int sizes) {
  float sum = 0., amp = 1.;
  for (int i = 0; i < 6; i++) {
    if (i >= sizes) break;
    float keep = 1. - smoothstep(.25, .9, px / size);
    if (keep > 0.) sum += amp * keep * (hValue(m / size) - .5);
    m = vec2(.8 * m.x - .6 * m.y, .6 * m.x + .8 * m.y) + vec2(1731., -977.); size *= .47; amp *= .55;
  }
  return .47 + sum / 1.7;
}
// a point of space as a place on the frame's map
vec2 mapOf(vec3 p) { vec2 q = p.xz / length(p); float s = dot(q, q); return q * RE * (1. + s * (.16666667 + s * .075)); }
#ifdef RELIEF
// The two passes use the same height test and refine the same crossing.
uniform sampler2D hPeaks;
float clearance(vec3 d, float b, float t) {
  vec4 reg;
  return altAt(b,t) - groundAt(mapOf(hCam + t*d), log2(max(t*hPix, 50.)), reg);
}
float crossing(vec3 d, float b, float lo, float hi, float above, float below) {
  for (int j=0; j<5; j++) {
    float mid = .5*(lo+hi);
    float gap = clearance(d,b,mid);
    if (gap < 0.) { hi=mid; below=-gap; }
    else { lo=mid; above=gap; }
  }
  return mix(lo,hi,above / max(above+below, .00001));
}
// The ray may start only metres above a wide plain. A fixed number of
// short steps used to stop there, leaving sky under the distant peaks.
float sightTerrain(vec3 d, float b, float water) {
  float r0, r1;
  if (!shell(b,hReliefTop,r0,r1) || r1<=0.) return 0.;
  float t = max(0.,r0), stopAt = water>0. ? min(water,r1) : r1;
  float last = t, above = 0.;
  // Even without a clear run, the linear then geometric minimum stride
  // covers the whole visible shell in fewer than 320 samples.
  float stride = max(84., .00042*stopAt);
  // A diagonal ray can also cross at most 4*n triangle edges on a
  // single n by n chart, including the diagonals within its cells.
  for (int i=0; i<1344; i++) {
    vec2 m = mapOf(hCam+t*d);
    if (stopAt-t > 800.) {
      // Leave room for both bilinear filters, the 375 m local height
      // samples, and projection scale. The lowest point on the segment
      // may lie between its endpoints when looking across the horizon.
      vec4 tops = textureLod(hPeaks,(m-hRegBox.xy)/hRegBox.zw,0.);
      tops = 4200.*tops*tops + 5.;
      vec4 span = vec4(.30,1.25,3.2,7.1) * (hRegBox.z/float(textureSize(hPeaks,0).x));
      float bottom = altAt(b,clamp(-b,t,min(stopAt,t+span.w)));
      float skip = bottom>tops.w ? span.w : bottom>tops.z ? span.z : bottom>tops.y ? span.y : bottom>tops.x ? span.x : 0.;
      if (skip>0.) {
        if (t+skip>=stopAt) return 0.;
        last=t; above=bottom-tops.x; t+=skip;
        continue;
      }
    }
    vec4 reg;
    float gap = altAt(b,t) - groundAt(m,log2(max(t*hPix,50.)),reg);
    if (gap<0.) return i==0 ? 0. : crossing(d,b,last,t,above,-gap);
    if (t>=stopAt) return 0.;
    last=t; above=gap;
    float stepM = max(max(stride,.015*t),.73*gap);
    if (hWindow>.5 && gap < stepM*1.4) {
      vec2 uv = (m-wfFieldBox.xy)/wfFieldBox.zw;
      if (max(abs(uv.x-.5),abs(uv.y-.5)) < .45) {
        // When grazing a hillside a sample either side of the crest
        // can miss it. Test the edge itself before entering the next face.
        float cells = float(textureSize(wfField,0).x);
        vec2 xy = uv*cells-.5;
        vec3 slope = vec3(d.xz,d.x+d.z);
        vec3 along = vec3(xy,xy.x+xy.y)*sign(slope);
        vec3 next = (floor(along+.001)+1.-along)/max(abs(slope),vec3(.00001));
        stepM = min(stepM, max(1.,min(min(next.x,next.y),next.z)*wfFieldBox.z/cells));
      }
    }
    t = min(stopAt,t+stepM);
  }
  return 0.;
}
#endif
vec2 airAt(float y) { return wfDensity(y); }
vec3 sunThrough(float y, float mu) { return wfSunThrough(y, mu); }
// the air between the camera and a point t metres along a ray, as columns of its two gases (the mean of a density
// that falls off with height, taken along a straight climb)
vec2 column(float y, float t) {
  vec2 a = airAt(hAlt), c = airAt(y), d = (hAlt - y) / vec2(HR, HM);
  return t * vec2(abs(d.x) < .02 ? a.x : (c.x - a.x) / d.x, abs(d.y) < .02 ? a.y : (c.y - a.y) / d.y);
}
// A steep look down is the target's picture lifted off it, and that picture has had most of its path light taken out
// (HAZE_TAKEN, sensor-view.js). The same is done here, and let go as the look rises to the horizon.
float dehaze(float up) { return smoothstep(.01, .36, -up) * smoothstep(900., 4000., hAlt); }
// (from high up the light of a long path over the ground is also balanced toward grey, as a camera's own white balance
// and its broad colour bands leave it: three pure wavelengths make a hundred kilometres of air violet)
vec3 balanced(vec3 T) { return mix(T, vec3(dot(T, vec3(.2126, .7152, .0722))), .3 * smoothstep(500., 3500., hAlt)); }
vec3 cleaned(vec3 L, float up) {
  float l = dot(L, vec3(.2126, .7152, .0722));
  // Preserve some separation between backlit ridges near the horizon.
  // This attenuates the path light only, never the opaque cloud layer.
  float clearAir=smoothstep(180.,840.,hAlt)*(1.-smoothstep(2300.,4500.,hAlt))
    *smoothstep(.008,.135,-up)*(1.-smoothstep(.32,.78,-up));
  return mix(L, l * vec3(.86, 1.01, 1.2), .3 * smoothstep(500., 3500., hAlt)) * (1. - ${vec(TAKEN_AHEAD)} * dehaze(up))*(1.-.22*clearAir);
}
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
`;

// The air and the cloud. 'mask' whether the picture's own cloud mask is read near at hand (false: the far field
// alone, a sky with no cloud close by), 'clouds' whether there is any cloud to march, 'towers' whether anything
// stands above the low deck, 'rain', 'thermal' an infrared picture, 'lit' a sun or a twilight to light it by.
const airShader = (layers, mean, {pattern = 1, mask = true, clouds = true, towers = true, rain = true, thermal = false, lit = true, flash = false, low = false, relief = false}) => /* glsl */`
${relief ? '#define RELIEF' : ''}
${mask ? '#define MASK' : ''}
${low ? '#define LOW' : ''}
${clouds ? '#define CLOUDS' : ''}
${towers ? '#define TOWERS' : ''}
${rain ? '#define RAIN' : ''}
${thermal ? '#define THERMAL' : ''}
${lit ? '#define LIT' : ''}
${flash ? '#define FLASH' : ''}
${maskSource(layers, mean, pattern)}
${common}
layout(location = 1) out highp vec4 hSecond;
layout(location = 2) out highp vec4 hThird;
uniform sampler2D hFar;
uniform vec4 hFarBox;
uniform vec2 hCentre, hSunMap, hStrike;
uniform float hTop, hFlash, hNight;
uniform vec4 hVeil;
uniform vec3 hCloudAmb;
${cloudFolds}
const float BASE = ${f(BASE)}, DECK = ${f(BASE + DECK)}, TOPM = ${f(TOPM)}, ALT = ${f(ALT)};

// The sky's own light along a ray to tEnd, and what is left of what lies beyond.
void air(vec3 d, float b, float tEnd, out vec3 scat, out vec3 trans) {
  #ifdef THERMAL
    // a thermal band: the air glows a little along the path and dims what is behind it
    vec2 od = vec2(0.);
    for (int i = 0; i < 6; i++) { float t = (float(i) + .5) * tEnd / 6.; od += airAt(altAt(b, t)) * tEnd / 6.; }
    float k = 1. - exp(-(od.x * 2.2e-6 + od.y * 2.4e-5));
    scat = vec3(.30 * k); trans = vec3(1. - k);
  #else
    float cosS = dot(d, hSunDir);
    // A ray just above the limb can be almost a thousand kilometres long.
    // Uniform intervals skip the dense air in the first few kilometres.
    // Concentrate samples at the eye along the longest, shallowest rays.
    float skew = .94 * smoothstep(62000., 360000., tEnd) *
      (1. - smoothstep(.012, .21, -b / RE));
    scat = vec3(0.); trans = vec3(1.);
    for (int i = 0; i < 12; i++) {
      float midStep = (float(i) + .5) / 12.;
      float t = mix(midStep, midStep * midStep + .0017, skew) * tEnd;
      float dt = mix(1., 2. * midStep, skew) * tEnd / 12.;
      float y = altAt(b, t);
      vec2 rho = airAt(y) * dt;
      float under = hUnder;
      #ifdef LIT
        // (under an overcast the air is lit by the cloud's grey underside, not by the sun: it is not blue)
        // (by the cover over each part of the look: beyond the overcast's edge the air is in the sun again, and the
        // horizon under the edge is the brightest thing in the picture)
        if (hUnder > 0. && t > 3800.) {
          float kf = clamp((texture2D(hFar, (mapOf(hCam + t * d) - hFarBox.xy) / hFarBox.zw).r - .12) / .68, 0., 1.);
          under = mix(under, .85 * smoothstep(.55,.95,kf*kf*(3.-2.*kf)), smoothstep(3800.,11500.,t));
        }
      #endif
      vec3 gas = BR * rho.x; float haze = hMie * rho.y;
      vec3 lost = gas + 1.1 * haze * WF_BM, keep = exp(-lost);
      scat += trans * wfGlow(y, dot(hCam + t * d, hSunDir) / (RE + y), cosS, gas, haze, under) * (1. - keep) / max(lost, vec3(1e-7));
      trans *= keep;
    }
  #endif
}

#ifdef CLOUDS
// How far the curls of a cloud stand out of it (its outline, coarse and fine; its top, in metres) and how much a closed
// deck smooths them. A thermal picture keeps the clouds it was matched with.
#ifdef THERMAL
  const vec4 CURL = vec4(.118, .044, 565., 185.), CALM = vec4(.5, .6, .95, 0.);
#else
  const vec4 CURL = vec4(.07, .02, 460., 60.), CALM = vec4(.7, .45, .92, .014);
#endif
const float EDGE_LOD = 7.2, MASS = 97000., CELL0 = 30000., CELL1 = 42000., FINE = 9400., ROUND = 6.283185307 * RK;
// The cloud standing over a place of the map. 'a' how much of the place is under it (1 inside a cloud; between 0
// and 1 at an edge, and where the reading is too broad to hold single clouds); 'core' how deep inside one; 'top'
// how high the deck's own top stands there, metres; 'wet' how hard it rains; 'tall' how far a tower may stand
// over the deck there (0 where nothing convects) and 'field' what the towers are cut from.
// What a tower is cut at, by how far up it the height is (0 its foot, 1 its top): a trunk that narrows a little as
// it climbs, an anvil that spreads where it stops.
// What a deep cloud's body is cut at, by how far up it the height is (0 its base, 1 its top): a trunk that narrows
// a little as it climbs, and from seven tenths of the way up an anvil spreading under the top.
// (so the strongest parts of a cluster are towers to the top, the rest of it shoulders that stop lower)
float bodyAt(float h) { return .3 + .15 * smoothstep(0., .55, h) - .11 * smoothstep(.72, .97, h); }
// A pattern in three dimensions from one in two: read afresh at every storey of height and eased from one storey to
// the next, so that what it shapes is rounded upward as well as sideways.
float storeys(vec2 q, float s, float level) {
  float f = floor(s), w = fract(s);
  w = w * w * (3. - 2. * w);
  vec2 o = vec2(.37, .71) * f;
  return mix(textureLod(soft, q + o, level).r, textureLod(soft, q + o + vec2(.37, .71), level).r, w);
}
struct Cloud { float a; float core; float top; float wet; float tall; float field; float foot; float edge; float bump; float broad; float prof; float thin; float scud; float turret; float cell; };
// 'y' is the height asked about (nothing is worked out for a height no cloud here reaches) and 'lod' the breadth
// of the reading, log2 metres. The mask is the picture's own everywhere: near the aircraft read with the picture's
// own lattices, beyond them with the field to the horizon, the same pattern on the same sheet of the world, so
// the far deck is the near one seen from farther off. Its top has the plan view's own masses and cells
// (sensor-atmosphere.js): masses of different height, cells with lanes between, drawn out along the wind.
// ('brief' 1: only the mask's edge is wanted; 2: that and what towers are cut from)
Cloud deckAt(vec2 m, float y, float lod, int brief) {
  Cloud k = Cloud(0., 0., BASE, 0., 0., -1., BASE, -1., 0., 0., 0., 0., 0., 0., .7);
  vec4 fa = texture2D(hFar, (m - hFarBox.xy) / hFarBox.zw);
  float kf = clamp((fa.r - .12) / .68, 0., 1.), cover = kf * kf * (3. - 2. * kf), lie = fa.a, thick = fa.r, weight = 1., nearby = 0.;
  k.wet = fa.g;
  vec2 place = placeOf(m);
  #ifdef MASK
    nearby = 1. - smoothstep(95000., 125000., length(m - hCentre));
    if (nearby > 0.) {
      vec4 sky = skyAt(place);
      cover = mix(cover, coverAt(m, sky), nearby); lie = mix(lie, sky.a, nearby); thick = mix(thick, sky.r, nearby); weight = sky.g;
    }
  #endif
  if (cover < .012) return k;
  k.broad = smoothstep(.45, .8, cover);
  float towers = smoothstep(.6, .84, thick), lieM = lie * TOPM, lieD = min(lieM, 3200.);
  if (y > BASE + 900. + lieM * 1.09 + 2200. * towers + 3000. * smoothstep(.66, .72, thick)) return k;
  vec3 sh = sheetOf(place);
  vec2 turns = sh.xy * (geo.w / ROUND);
  vec2 wq = sh.xy * geo.w, wv = vec2(dot(wq, vec2(-windWay.y, windWay.x)), dot(wq, windWay));
  float massR = -1.;
  #ifdef TOWERS
    // Deep convection has its own shape. It is not the fair-weather mask drawn up kilometres tall (which made walls
    // of pipes): where the weather convects and the sky under it is all cloud, a body stands from the deck's base to
    // the weather's top, its outline from the weather itself and the plan view's masses and cells read broadly
    // (bodies kilometres to tens of kilometres across), leaning and spreading down the wind near its top.
    // (it stands only where the weather's own cover is all but whole: by the field to the horizon, which is smooth; the
    // picture's nearer lattice of the rule's cover would cut the body along its every cell)
    if (brief != 1 && fa.r > .66) {
      // (from the field to the horizon alone, whose lattice is the broader: the picture's own nearer lattice would show)
      float lean = 14000. * smoothstep(6500., 10500., y - BASE), deepB = smoothstep(.7, .86, fa.r), lieB = fa.a * TOPM, thickB = fa.r;
      if (lean > 0.) { vec4 fu = texture2D(hFar, (m - windWay * lean - hFarBox.xy) / hFarBox.zw); deepB = max(deepB, smoothstep(.7, .86, fu.r)); lieB = max(lieB, fu.a * TOPM); thickB = max(thickB, fu.r); }
      float tallB = lieB + 2200. * deepB;
      // (well over anything that could stand here nothing more is asked: only how far down its top is)
      if (deepB > .02 && tallB > 3500. && y > BASE + 1.22 * tallB) { k.tall = 1.22 * tallB; k.prof = 9.; }
      else if (deepB > .02 && tallB > 3500.) {
        vec2 wvB = wv - vec2(0., .5 * lean), qm = turn * (wvB / vec2(MASS, MASS * 1.5)) + cellAt[1];
        float lm = max(lod - 7.566, 5.), lc = max(lod - 6.39, 4.6);
        float massB = textureLod(soft, qm, lm).r;
        massR = massB;
        // (the cells of a cluster, eight to fifteen kilometres across: the cloud tile again at a second size. The
        // deck's own cells are domes four kilometres across, too small to be a storm each)
        vec2 qc = wvB.yx / vec2(43000., 61000.) + cellAt[2] + vec2(.31, .77);
        float cellB = textureLod(soft, qc, lc).r;
        // (in a cyclone's wall and arms the weather is thicker again, and the towers stand shoulder to shoulder)
        // (what the picture's own nearer lattice knows and the broad one cannot hold, a cyclone's eye, is cut out of it)
        float carve = .7 * (1. - smoothstep(.45, .72, thick)) * nearby;
        float V = .42 * deepB + .24 * smoothstep(.86, .95, thickB) + .32 * (massB - .5) + .36 * (cellB - .5) - .6 * (1. - smoothstep(.7, .745, thickB)) - carve;
        float hRough = (y - BASE) / tallB;
        if (brief == 0 && (abs(V - bodyAt(hRough)) < .12 || (hRough > .86 && hRough < 1.2 && V > .3))) {
          // Near its surface the body is read again smoothly: each of the things it is made from is a lattice, and
          // read plainly its faces are the lattice's own flat facets with a crease along every line of it.
          vec2 em = vec2(exp2(lm - 1.) / 512.), ec = vec2(exp2(lc - 1.) / 512.), ef = windWay * lean, eu = vec2(.5 * hFarBox.z / ${f(FAR_NODES)}, 0.);
          massB = .25 * (textureLod(soft, qm + em, lm).r + textureLod(soft, qm - em, lm).r + textureLod(soft, qm + vec2(em.x, -em.y), lm).r + textureLod(soft, qm + vec2(-em.x, em.y), lm).r);
          cellB = .25 * (textureLod(soft, qc + ec, lc).r + textureLod(soft, qc - ec, lc).r + textureLod(soft, qc + vec2(ec.x, -ec.y), lc).r + textureLod(soft, qc + vec2(-ec.x, ec.y), lc).r);
          vec4 f4 = .25 * (texture2D(hFar, (m - ef + eu.xx - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m - ef - eu.xx - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m - ef + vec2(eu.x, -eu.x) - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m - ef + vec2(-eu.x, eu.x) - hFarBox.xy) / hFarBox.zw));
          if (lean > 0.) { vec4 g4 = .25 * (texture2D(hFar, (m + eu.xx - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m - eu.xx - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m + vec2(eu.x, -eu.x) - hFarBox.xy) / hFarBox.zw) + texture2D(hFar, (m + vec2(-eu.x, eu.x) - hFarBox.xy) / hFarBox.zw)); f4 = vec4(max(f4.r, g4.r), 0., 0., max(f4.a, g4.a)); }
          deepB = smoothstep(.7, .86, f4.r); lieB = f4.a * TOPM; thickB = f4.r; tallB = lieB + 2200. * deepB;
          #ifdef MASK
            if (nearby > 0. && carve > 0.) {
              vec2 es = vec2(4.3633e-4, -4.3633e-4);
              carve = .7 * (1. - smoothstep(.45, .72, mix(fa.r, .25 * (skyAt(place + es.xx).r + skyAt(place + es.yy).r + skyAt(place + es.xy).r + skyAt(place + es.yx).r), nearby))) * nearby;
            }
          #endif
          V = .42 * deepB + .24 * smoothstep(.86, .95, thickB) + .32 * (massB - .5) + .36 * (cellB - .5) - .6 * (1. - smoothstep(.7, .745, thickB)) - carve;
        }
        // (over a cell's core the top overshoots the anvil by a tenth; and the top itself is not a table: over the
        // cores it swells in domes a few kilometres across)
        float crown = 1. + .1 * smoothstep(.5, .7, cellB) * smoothstep(.45, .55, V);
        if (y > BASE + .8 * tallB) {
          float ld = max(lod - 6.14, 4.); vec2 qd = m / 36000. + drift[0], ed = vec2(exp2(ld - 1.) / 512.);
          crown += .12 * smoothstep(.45, .6, V) * (abs(.5 * (textureLod(soft, qd + ed, ld).r + textureLod(soft, qd - ed, ld).r + textureLod(soft, qd + vec2(ed.x, -ed.y), ld).r + textureLod(soft, qd + vec2(-ed.x, ed.y), ld).r) - 1.) - .3);
        }
        float h = (y - BASE) / (tallB * crown), P = bodyAt(h);
        k.tall = tallB * crown; k.prof = P;
        k.thin = smoothstep(.72, .9, h) * (1. - smoothstep(.4, .47, V));
        k.field = V;
        if (brief == 2) { k.field = V - P; return k; }
        if (abs(V - P) < .1 && lod < 11.5) {
          // Its side is cauliflower: rounded turrets three kilometres across with smaller ones on them and smaller
          // again for a lens that can hold them, each as tall as it is broad: domes that meet in creases (the greater
          // of two patterns at each size). They flatten into the anvil, whose rim is drawn out into fibres along the wind.
          float calm = 1. - .8 * smoothstep(.68, .86, h);
          float turrets = .1 * (max(storeys(m / 9000. + drift[0], y / 2700., max(lod - 4.14, 6.)), storeys(m.yx / 7300. + .37, y / 2300. + .5, max(lod - 3.83, 6.))) - .62);
          if (lod < 9.6) turrets += .042 * (1. - smoothstep(8.4, 9.6, lod)) * (max(storeys(m.yx / 3000. + drift[0].yx, y / 950., max(lod - 2.55, 6.)), storeys(m / 2500. + .71, y / 800. + .5, max(lod - 2.29, 6.))) - .62);
          if (lod < 7.2) turrets += .014 * (1. - smoothstep(6., 7.2, lod)) * (max(storeys(m / 1000. + .31, y / 330., max(lod - .97, 6.)), storeys(m.yx / 830. + .13, y / 270. + .5, max(lod - .7, 6.))) - .62);
          k.field += calm * turrets; k.turret = calm * turrets;
          if (h > .68) {
            float fibre = textureLod(coarse, vec2(wv.x / 2600., wv.y / 26000.) + cellAt[3], max(0., lod - 5.)).r - .5;
            if (lod < 8.5) fibre += .5 * (textureLod(coarse, vec2(wv.x / 700., wv.y / 9000.) + .43, max(0., lod - 3.)).r - .5);
            k.field += .12 * fibre * smoothstep(.7, .9, h);
          }
        }
        // (under what rains: shafts of it, with clear air between them, and ragged shreds of scud under the base)
        if (y < BASE && k.wet > 0. && lod < 11. && V > P - .04) {
          if (y > BASE - 450. && lod < 9.) k.scud = smoothstep(.57, .7, textureLod(coarse, m / 1700. + drift[0], max(0., lod - 2.9)).r);
          // (shafts a few kilometres through, each under its own part of the base)
          k.thin = smoothstep(.47, .56, textureLod(soft, vec2(wv.x / 38000., wv.y / 52000.) + cellAt[3], max(lod - 6.2, 4.5)).r);
        }
      }
    }
  #endif
  if (brief == 2) return k;
  // (above this nothing of the deck stands: only a body, which is done)
  if (y > BASE + 1250. + .6 * lieD) return k;
  float value;
  if (brief > 0) {
    #ifdef MASK
      if (nearby >= 1.) value = glance(m, sh.xy, sh.z, weight, lod);
      else if (nearby <= 0.) value = glanceSheet(turns, origin, lod);
      else value = mix(glanceSheet(turns, origin, lod), glance(m, sh.xy, sh.z, weight, lod), nearby);
    #else
      value = glanceSheet(turns, origin, lod);
    #endif
  } else {
    #ifdef MASK
      // (the mask's last cell of speckle is the rule's business, not a thing to draw as specks: the edge is read a
      // little broadly, which keeps its middle where the mask has it, and is given its own billows below)
      float lodM = max(lod, EDGE_LOD);
      if (nearby >= 1.) value = deck(m, sh.xy, sh.z, weight, lodM);
      else if (nearby <= 0.) value = deckSheet(turns, origin, lodM);
      else value = mix(deckSheet(turns, origin, lodM), deck(m, sh.xy, sh.z, weight, lodM), nearby);
    #else
      value = deckSheet(turns, origin, max(lod, EDGE_LOD));
    #endif
  }
  float e = value - thresholdOf(cover), blur = smoothstep(9.5, 13., lod), w = mix(.012 + CALM.w * smoothstep(5.5, 8., lod), .1, blur);
  k.edge = e;
  if (brief == 1 || e < -w - .07) return k;                 // (no cloud stands here, and none of its heaps reaches)
  // the masses and the cells of the top, riding the wind
  // (read between the tile's levels: taken from the nearest one, a wall seen from far off shows each level as a shelf)
  // (where a body's own reading of the masses has been taken, the deck under it uses the same)
  float mass = massR >= 0. ? massR : textureLod(soft, turn * (wv / vec2(MASS, MASS * 1.5)) + cellAt[1], max(lod - 7.566, 3.)).r;
  vec4 c = textureLod(lumps, wv / vec2(CELL0, CELL1) + cellAt[0] + vec2(.5, -.35) * (mass - .5), max(lod - 6.373, 2.));
  float pillow = smoothstep(.2, .95, c.r), fine = lod < 11.5 ? textureLod(lumps, turn * (wv / FINE) + cellAt[2] + .1 * (c.gb - .5), lod - 3.598).r : .5;
  // smaller heaps on the heaps, for a lens that can see them: a cloud's side is cauliflower, not a slope
  // Billows: rounded heads with creases between them, at three sizes, for a lens that can see them. Each is read
  // a little aside by the height, a different way for each size, so that a cloud's side is heads stacked on heads
  // and not a curtain hung from its outline.
  // (the broadest of them moves the cloud's outline a little as well; the finer ones only model its top and flanks:
  // fine noise on an outline that falls away slowly would ring the cloud with specks)
  float heap = e, bump = 0., up = y - ALT;
  if (lod < 7.5) {
    float na = textureLod(coarse, (m + up * vec2(.8, .45)) / 2300. + drift[0], max(0., lod - 3.3)).r, nb = textureLod(coarse, (m.yx + up * vec2(-.7, .6)) / 1700. + drift[0].yx, max(0., lod - 2.9)).r;
    float b1 = (1. - smoothstep(6., 7.5, lod)) * (.5 * (abs(2. * na - 1.) + abs(2. * nb - 1.)) - .28);
    heap += .03 * b1; bump += 240. * b1;
  }
  if (lod < 5.6) {
    bump += (1. - smoothstep(4.2, 5.6, lod)) * (80. * (abs(2. * textureLod(lumps, (m + up * vec2(-.5, .75)) / 640., max(0., lod - .82)).r - 1.) - .28)
      + (lod < 4. ? 24. * (1. - smoothstep(2.6, 4., lod)) * (abs(2. * textureLod(lumps, (m.yx + up * vec2(.6, -.4)) / 190., max(0., lod + .93)).r - 1.) - .28) : 0.));
  }
  // A rising thermal forms round heads with pockets under their rim.
  // Sample the vertical as well as the horizontal variation. Leave the
  // large cover pattern, the weather and the collection model untouched.
  if (lod < 9.) {
    vec3 at = foldsPoint(m, y);
    vec4 hull = textureLod(hFolds, at / 5350., max(0., lod - 6.38));
    float shape = hull.r - .746, gain = (1. - smoothstep(6., 9., lod)) * (1. - CALM.x * smoothstep(CALM.y, CALM.z, cover));     // (a closed deck is smoother than cumulus)
    // Erode the exposed flanks as well as the top. The coarse body
    // controls the lobe's width, small curls vary its outline with height.
    vec3 twist = vec3(.8*at.x-.6*at.z,at.y,.6*at.x+.8*at.z);
    float edge = textureLod(hFolds, twist / 1840. + (hull.gba-.5)*.066, max(.3,lod-4.85)).r - .746;
    bump = mix(bump, .48 * bump + CURL.z * shape + CURL.w * edge, gain);
    heap += (CURL.x * shape + CURL.y * edge) * gain;
    // The curds on each head, and the shreds the dry air makes of its rim: finer the nearer the cloud is. They bite
    // into the thinning edge only, so the cloud stands where the rule's mask has it.
    if (lod < 5.8) {
      float curd = textureLod(hFolds, twist.zxy / 610. + hull.gba * .1, max(0., lod - 3.25)).r - .746, near = 1. - smoothstep(4.2, 5.8, lod);
      heap += .046 * curd * near; bump += 130. * curd * near;
      if (lod < 4.) {
        float shred = textureLod(hFolds, vec3(at.x, at.z, -at.y) / 187. + .06 * curd, max(0., lod - 1.55)).r - .746;
        shred *= 1. - smoothstep(2.6, 4., lod);
        heap += .024 * shred; bump += 52. * shred;
      }
    }
  }
  k.bump = bump;
  // (how far up its cell of the deck this is, and on how high a mass: the lanes between cells are greyer than their tops)
  k.cell = clamp(.62 * pillow + .5 * smoothstep(.3, .72, mass) + .3 * (fine - .5), 0., 1.);
  // (ragged shreds under the base of a deck that rains, for a camera near enough to see them)
  if (y < BASE && y > BASE - 450. && k.wet > 0. && lod < 9.) k.scud = max(k.scud, smoothstep(.6, .72, textureLod(coarse, m / 1700. + drift[0], max(0., lod - 2.9)).r));
  // how deep the deck may be here: by the lie of the system, more on a cell's dome than in the lane beside it, and
  // by the mass it belongs to; and a cloud is about as tall as it is broad, a dome rising from its edge. (However deep
  // the weather, the deck itself is a deck: what stands kilometres tall in it is a body of its own, above.)
  float cap = 420. + lieD * (.34 + .2 * pillow + .09 * (fine - .5)) + 350. * clamp((mass - .3) * 2.5, 0., 1.);
  float x = clamp(heap / .16, 0., 1.), rise = 2600. + 2.6 * lieD;
  float sharp = min(cap, 140. + .16 * rise * x * (2. - x) + 1.5 * max(heap - .16, 0.) * 2.6 * lieD);
  sharp = max(140., sharp + bump * smoothstep(0., .05, heap) * (.6 + .4 * smoothstep(300., 1500., sharp)));
  // The little heads on the rim taper at their tips. Ease that change
  // away towards the middle of the cloud and at long range.
  float capRatio = clamp((y - BASE) / max(200., sharp), 0., 1.);
  heap -= .042 * smoothstep(.43, 1., capRatio) * (1. - smoothstep(.04, .17, heap));
  k.a = mix(smoothstep(-w, w, heap), cover, blur);
  k.core = mix(smoothstep(0., .13, e), cover * cover, blur);
  k.top = BASE + mix(sharp, (200. + cap) * cover * (.5 + .5 * cover), blur);
  k.edge = heap;
  // Bring up the underside of small broken clouds. A broad roll varies
  // the height between cells, the shorter folds take bites out of the rim.
  k.foot = BASE + clamp(82. + 177. * (mass - .5) + 125. * (c.g - .5)
    - .8 * bump + 154. * (1. - smoothstep(.01, .14, heap)), -105., 335.);
  return k;
}
// How solid the cloud is at a height over that place: the deck from its base to its top, and over it where the
// weather convects a tower: a trunk with hard sides that narrows a little as it climbs, an anvil spreading where
// it stops. Sets 'column' to the top of what stands here, for the light.
float solidAt(Cloud k, float y, float lod, out float column) {
  column = k.top;
  float soft = mix(.04, .12, smoothstep(5., 9., lod)), dens = 0.;
  if (k.a > .003) {
    float pinch = lod < 9.5 ? .041 * (1. - smoothstep(k.foot - 115., k.foot + 208., y)) : 0.;
    dens = k.a * smoothstep(k.foot - 132., k.foot + 170., y) * (1. - smoothstep(mix(BASE, k.top, 1. - soft), k.top, y)) * (pinch > 0. ? smoothstep(pinch - .014, pinch + .01, k.edge + .012) : 1.);
  }
  #ifdef TOWERS
    if (k.tall > 2000.) {
      float h = (y - BASE) / k.tall, s = mix(.006, .05, smoothstep(8., 12., lod)), in0 = k.field - k.prof;
      if (in0 > -s && h < 1.) {
        float body = smoothstep(-s, s, in0) * smoothstep(BASE - 130., BASE + 30., y) * (1. - smoothstep(.975, 1., h));
        // (the anvil is a sheet, thin toward its rim)
        body *= mix(1., .2 + .8 * smoothstep(0., .1, in0), k.thin);
        dens = max(dens, body);
        if (in0 > 0.) column = max(column, BASE + k.tall);
      }
    }
  #endif
  #ifdef RAIN
    // rain hangs under what rains: a veil under the deck, and under a body's core a shaft that hides what is behind it
    if (k.wet > 0. && y < BASE + 100.) {
      dens += .03 * k.wet * k.a;
      dens = max(dens, .55 * k.wet * k.a * k.scud * smoothstep(BASE - 400., BASE - 240., y));
      #ifdef TOWERS
        if (k.tall > 2000.) {
          float under = smoothstep(-.02, .1, k.field - k.prof);
          // (below the base 'thin' is the pattern the shafts are cut from)
          dens += k.wet * under * (.03 + 2.6 * k.thin);
          dens = max(dens, .7 * k.wet * under * k.scud * smoothstep(BASE - 430., BASE - 250., y));
        }
      #endif
    }
  #endif
  return dens;
}
// How far inside the cloud a height over a place is, metres, more or less (under nought: outside it). Its slope
// from one place to the next is which way the cloud's face lies there.
float depthIn(Cloud k, float y) {
  float d = min(min(k.top - y, y - k.foot + 86.), k.edge * 2500. + 30.);
  #ifdef TOWERS
    if (k.tall > 2000.) d = max(d, min((k.field - k.prof) * 22000., min(BASE + k.tall - y, y - BASE + 60.)));
  #endif
  return d;
}
float cloudAt(vec3 p, float y, float lod, out Cloud k, out float column) {
  k = deckAt(mapOf(p), y, lod, 0);
  return solidAt(k, y, lod, column);
}
// A ray through the weather, front to back. S the light gathered, T what is still seen through. Clear air is crossed
// in strides (the field to the horizon says how high anything stands, and where nothing does); where cloud can be,
// the steps are as fine as the lens can tell apart, and the face of each cloud is found where the ray went into it.
void march(vec3 d, float b, float tEnd, float jitter, vec3 full, vec3 fullT, inout vec3 S, inout float T) {
  float top0, top1;
  if (!shell(b, hTop, top0, top1) || top1 <= 0.) return;
  float t = max(top0, 0.), stop = min(tEnd, top1), cosS = dot(d, hSunDir), grain = clamp(hPix * 4., .009, .014);
  // Near a cloud the first metre of each ray matters. Screen-space
  // interleaving of full strides shows up as a repeating lattice across
  // the sky. Vary the first stride gently with the actual direction in
  // the cloud volume and restore the wider scatter only at long range.
  vec3 ray = vec3(d.xz, d.y);
  float curl = textureLod(hFolds, ray * 1.9, .92).g;
  float start = .5 + .21 * (curl - .5) + .046 * (jitter - .5);
  t += mix(start, jitter, smoothstep(2300., 14200., t)) * max(100., t * grain);
  float before = t; bool open = true;
  vec3 faceLight = vec3(0.), faceThrough = vec3(1.);
  float nearUntil = -1., hits = 0., lastInside = 0., lastTop = 0., lastLit = .6, sheetUntil = -1.;
  for (int i = 0; i < 72; i++) {
    if (t >= stop || T < .035) break;
    vec3 p = hCam + t * d;
    float y = altAt(b, t), climb = dot(d, p) / (RE + y), pace = max(100., t * grain);
    float stridePhase = mix(start, jitter, smoothstep(2300., 14200., t));
    bool last = i > 63;
    if (last) pace = max(pace, (stop - t) / float(72 - i));         // the last of them reach the end, broadly
    vec4 fa = texture2D(hFar, (mapOf(p) - hFarBox.xy) / hFarBox.zw);
    // (the highest anything can stand here: the deck, and towers where the weather is thick enough for them)
    float tw = smoothstep(.5, .75, fa.r), roof = BASE + 950. + (fa.a + .04) * TOPM * (.585 + .5 * tw) + 2200. * tw * tw + 3000. * smoothstep(.66, .72, fa.r);
    if (fa.r < .1 || y > roof || (y < BASE - 250. && fa.g <= 0.)) {
      float stride = max(pace, 2500. + .04 * t);
      if (y > roof) stride = climb < -.002 ? max(pace, .85 * (y - roof) / -climb) : max(pace, 4000. + .06 * t);
      else if (fa.r >= .1) { if (climb < 0.) break; stride = max(pace, .85 * (BASE - 250. - y) / max(climb, .002)); }
      // (each ray strides a little differently, or all of a row come down on the deck at one height and a thin edge
      // is drawn in stripes)
      before = t; open = true; t += min(stride, 9000. + .1 * t) * (.7 + .3 * stridePhase);
      continue;
    }
    // A broad look first, where it can be trusted. Above any deck only a tower could be here, and towers are broad.
    // At the deck's own height a broad reading of the mask is no bound on a fine one (a small cloud in clear air reads
    // as clear), so it is used only far off, where such a cloud is a pixel or two and the march would otherwise run
    // out of steps before the horizon; near the camera it drew small clouds as a scatter of dots.
    bool high = y > BASE + 1250. + .6 * min(fa.a * TOPM, 3200.);
    if (open && t >= nearUntil && !last && (high || pace > 260.)) {
      float span = high ? max(8. * pace, 3000.) : 2.2 * pace;
      Cloud kb = deckAt(mapOf(p), y, log2(span) - 1., high ? 2 : 1);
      // (with room for a tower's own heads, which the broad look does not read)
      if (high ? kb.field < -.11 : kb.edge < -.1) { before = t; t += span * (.6 + .35 * stridePhase); continue; }
      nearUntil = t + span;
    }
    // (close to the camera a cloud is wisps, not grains: read it broadly)
    // (the air is drawn at a third of the picture's samples and less: nothing finer than one of its own is asked for)
    float lod = max(log2(max(pace * (last ? .35 : .12), t * hPix * 4.)), 8.5 - t / 500.), top;
    Cloud k;
    float dens = cloudAt(p, y, lod, k, top);
    if (dens <= .02) {
      // nothing here; well inside a cloud's outline and above its top, come down most of the room there is
      before = t; open = true;
      // (and clear of any cloud's outline, as far as the mask says the nearest edge is)
      t += k.tall > 2000. && y > BASE + k.tall ? max(pace, clamp(.8 * (y - BASE - k.tall) / max(-climb, .02), 300., 9000.)) : k.tall > 2000. && y > k.top ? max(pace, clamp(-9000. * (k.field - k.prof + .07), 250., 3000.)) : k.core > .6 && y > top ? max(pace, min(.6 * (y - top) / max(-climb, .06), 1200. + .03 * t)) : max(pace, min(-1200. * k.edge, 1500.));
      continue;
    }
    if (open && t - before > 60.) {
      float lo = before, hi = t;
      // (to within what the lens can tell apart, however long the stride that found it)
      int halvings = int(clamp(ceil(log2((hi - lo) / max(t * hPix * 4., 12.))), 2., 6.));
      for (int j = 0; j < halvings; j++) {
        float mid = .5 * (lo + hi), ym = altAt(b, mid), tm;
        Cloud km;
        float dm = cloudAt(hCam + mid * d, ym, lod, km, tm);
        if (dm > .02) { hi = mid; y = ym; dens = dm; top = tm; k = km; } else lo = mid;
      }
      t = hi; p = hCam + t * d;
    }
    open = false; before = t;
    // (thin cloud is crossed in longer and longer steps: a veil is not worth a hundred of them)
    hits += 1.;
    if (hits > 5.) pace *= pow(1.3, hits - 5.);
    // (a long pace through thin cloud is thin cloud, not a wall)
    // (a cloud's edge is a few tens of metres of thinning, not hundreds: what is partly cloud is mostly cloud)
    // (and the flecks at its very edge are thin stuff one sees through, not grains)
    // (the face of a cloud is where it was found, and it is a face: what is taken there does not hang on how far into
    // its thinning edge the search happened to stop, or each ray would shade it for itself)
    // Extinction and colour must pass smoothly from mist into cloud.
    // A hard switch at the nominal base cuts a stripe through every cell.
    float cloudMix = smoothstep(k.foot - 152., k.foot + 42., y);
    bool face = hits < 1.5;
    // (a tower's side over the deck is whole: the mask's lanes under it are not windows in it)
    bool trunk = k.tall > 2000. && k.field - k.prof > -.03 && (y > k.top + 60. || k.a < .5);
    float path = min(min(pace, 1400.), stop - t);
    float mist = 1. - exp(-dens * path / 2600.);
    float opacity = trunk ? mix(1. / 85., dens / 500., k.thin) : mix(.5, 1., smoothstep(0., .03, k.edge)) / 85.;
    float through = face ? (trunk ? mix(.95, 1. - exp(-dens * path / 420.), k.thin)
      : mix(.1, .88, smoothstep(.015, .33, dens)) * smoothstep(-.012, .019, k.edge) + .025)
      : 1. - exp(-smoothstep(.02, .45, dens) * opacity * path);
    through = mix(mist, through, cloudMix);
    // The anvil is a sheet, too thin for these steps to sample fairly (taken step by step it was a scatter of dots):
    // it is crossed in one, by how thick it stands here and how flat the look lies through it.
    // (whatever of a body stands above seven tenths of its height is anvil: its top, its underside or its rim)
    float slab = 0., anvil = trunk ? smoothstep(.7, .76, (y - BASE) / k.tall) : 0., sheet = 0.;
    if (anvil > 0.) {
      float rim = clamp((.45 - k.field) / .11, 0., 1.);
      sheet = k.tall * (.28 - .25 * rim);
      if (anvil > .5) {
        // (once for a ray: what it meets of the same sheet again within a few kilometres has been counted)
        slab = sheet / max(abs(climb), .08);
        through = t < sheetUntil ? 0. : 1. - exp(-slab * (.03 + .97 * (1. - rim) * (1. - rim)) / 800.);
        sheetUntil = t + slab + 12000.;
      }
    }
    // A ridge can cut through even the first sample of a billow.
    // Count only the part in front of the face of the mountain.
    through *= smoothstep(0., min(165.,1.5*pace), stop-t);
    // Where the lower deck meets the hillside, carry the last wisps
    // a short way into the clear air over the slope. Fade with distance
    // to the actual crossing, never to the elevation of a lower valley.
    if (stop-t < 890. && y > BASE-240.) {
      float blend = smoothstep(.02,.2,k.a)*smoothstep(0.,820.,stop-t);
      through *= mix(.39,1.,blend);
    }
    vec3 color;
    #ifdef THERMAL
      // cold, and colder the higher it stands
      color = vec3(mix(.2, .05, smoothstep(BASE, 10000., y)));
    #else
      // the sun's light on this part of the cloud: what is left after the cloud between it and the sun
      vec3 direct = vec3(0.);
      #ifdef LIT
        // A reach toward the sun: as far as the lens can tell apart, so that a narrow lens sees each head lit and shaded.
        float mu = dot(p, hSunDir) / (RE + y), ch = sqrt(max(1. - mu * mu, 0.)), reach = clamp(max(t * hPix * 10., 2.2 * exp2(lod)), 60., 900.), y2 = y + mu * reach, top2;
        // (worked out for the samples that count: the first few of a ray, while they still show)
        float inside = lastInside;
        if (hits < 1.5) lastTop = top;
        #ifdef LOW
          // Ease between the underside and the side of a cloud. A
          // switch at eye level bisects nearby clouds during a climb.
          float below = smoothstep(-230., 215., y - hAlt) *
            (1. - smoothstep(BASE - 30., BASE + 300., hAlt)) * smoothstep(.16, .62, climb);     // (its flanks, low in the sky, face the sun or do not)
          if (below >= 1.) inside = lastInside = 1.;
          else
        #endif
        // Shade even a faint first contact. Its light is reused on the
        // rest of the ray so a hard opacity cutoff here made pale dots
        // in the shade where the next step hit dense cloud.
        if (hits < 1.5) {
          // (both read a little more broadly than the face itself was found, and alike: a slope taken between two
          // readings of different breadth is noise)
          Cloud k0 = k, ks = deckAt(mapOf(p + hSunDir * reach), y2, lod, 0);
          // (how deep in the cloud a reach toward the sun is: a shadow that comes on by degrees, not a coin tossed for each ray)
          top2 = ks.top; inside = lastInside = smoothstep(0., 90., depthIn(ks, y2)) * smoothstep(ks.foot - 110., ks.foot, y2); lastTop = top2;
          // Which way the face lies to the sun. On top, by how the top's own height changes a reach toward the sun;
          // on a side, by whether the cloud's outline (or a tower's) lies deeper or shallower that way.
          float run = reach * ch + 1., rise = (ks.top - k0.top) / run, flank = (ks.edge - k0.edge) * 2500. / run;
          float side = smoothstep(.12, .45, (k0.top - y) / max(k0.top - BASE, 250.));
          #ifdef TOWERS
            if (trunk) { flank = ((ks.field - ks.prof) - (k0.field - k0.prof)) * 22000. / run; side = smoothstep(0., .05, (BASE + k0.tall - y) / k0.tall); rise = 0.; }
          #endif
          lastLit = mix(max(0., (mu - rise * ch) / sqrt(1. + rise * rise)), clamp(.45 - flank, 0., 1.) * ch + .25 * mu, side);
          // (and where the deck climbs toward the sun, the cell that stands there shades this one's near side)
          if (!trunk) lastLit *= 1. - .55 * smoothstep(.01, .22, ks.cell - k0.cell);
          // (a body's face by the whole lie of it to the sun, up as well as across: how fast the body is left along the way to the sun)
          // (the anvil's top is in the sun and its underside is not)
          // (the anvil's top is in the sun; its underside is not, but for what comes through where it is thin)
          if (trunk) lastLit = mix(clamp(.55 - 19000. * ((ks.field - ks.prof) - (k0.field - k0.prof)) / reach, 0., 1.), mix(max(0., (mu - (ks.tall - k0.tall) / run * ch) / sqrt(1. + (ks.tall - k0.tall) * (ks.tall - k0.tall) / (run * run))), (.08 + .5 * exp(-sheet / 700.)) * (1. + 9. * k.turret), smoothstep(-.03, .03, climb)), anvil);
        }
        // lit where it faces the sun and nothing of the cloud stands before it; deep in, by what comes through
        float depth = max(0., top - y) / max(mu, .18), shade = (.06 + .94 * lastLit * (1. - .9 * inside)) * exp(-min(depth / 2600., .5));
        #ifdef TOWERS
          // and what stands tall farther toward the sun throws its shadow this far
          float far2 = 5000. + .05 * t;
          vec4 f2 = texture2D(hFar, (mapOf(p + hSunDir * far2) - hFarBox.xy) / hFarBox.zw);
          float k2 = clamp((f2.r - .12) / .68, 0., 1.), c2 = k2 * k2 * (3. - 2. * k2);
          shade *= 1. - .45 * c2 * smoothstep(300., 1500., BASE + 200. + (700. + f2.a * TOPM) * c2 * c2 - (max(y, top) + mu * far2));
        #endif
        direct = sunThrough(y, mu) * hSunL * (shade * (.25 + .5 * pow(max(cosS, 0.), 12.) * (1. - k.core)) + .045 * max(mu, .1));
        // (looked at against the sun a cloud's thin edge is silver with what comes through it, whichever way it faces,
        // and its body grey. The base is in its own shade.)
        if (!trunk) direct += sunThrough(y, mu) * hSunL * .4 * pow(max(cosS, 0.), 5.) * (1. - smoothstep(.0, .14, k.edge)) * (1. - k.core);
        direct *= .25 + .75 * smoothstep(BASE + 20., BASE + 280., y);
        // A shallow sun reaches the neighbouring folds even when the
        // crest is in shadow. Use the advected volume for its small
        // normals so turning the turret cannot rotate the light.
        if (!trunk && lod < 8.5 && y > BASE) {
          vec4 n = foldsAt(mapOf(p), y, lod + .72);
          float front = dot(n.gba, vec3(hSunDir.xz, mu));
          float fill = smoothstep(-.52,.53,front+.74*n.r);
          float slope = smoothstep(.01,.45,(top-y)/max(top-BASE,250.));
          float gain = smoothstep(BASE,BASE+350.,y)*(1.-smoothstep(6.8,8.5,lod));
          float strength = (.28+.42*slope) * gain;
          vec3 diffuse = sunThrough(y,mu)*hSunL*(.07+.2*fill)
            *exp(-min(1.5,depth/1470.))*(1.-.5*inside);
          direct = mix(direct, diffuse, strength);
          direct *= 1. + gain*(.38*(fill-.53) + clamp(.71*n.r,-.21,.21));
        }
        #ifdef LOW
          // Seen from beneath, a cloud is lit by what comes down through it: white where it is thin, grey where it is
          // deep, and never the blue of the sky it hides.
          if (below > 0.) {
            vec4 folds = foldsAt(mapOf(p), y, lod);
            float facing = dot(folds.gba, vec3(hSunDir.xz, mu));
            float altitude = smoothstep(BASE + 25., BASE + 495., y);
            float rim = smoothstep(-.37, .19, folds.r) * smoothstep(-.25, .61, facing);
            float light = mix(.8, .08, smoothstep(250., 2050., k.top - BASE));
            float scatter = mix(.43, 1., altitude) * (.72 + rim * .76 + folds.r * .38);
            float edge = pow(max(cosS, 0.), 8.) * (1. - smoothstep(.012, .15, k.edge));
            vec3 scattered = sunThrough(top, mu) * hSunL * max(mu, .12) * .31831 * (light * scatter + edge * .36);
            direct = mix(direct, scattered, below);
          }
        #endif
      #endif
      float lift = smoothstep(k.foot - 75., max(top, k.foot + 530.), y);
      // (the sky's light and the light of the cloud round it: what the sun does not reach is grey, not the sky's blue)
      // (and the creases between a cloud's heads are darker than the heads)
      float crease = trunk ? mix(.58, 1., smoothstep(-.014, .004, k.turret)) : mix(.42, 1., smoothstep(-150., 55., k.bump));
      color = (direct + mix(hCloudAmb, vec3(lum(hCloudAmb)), .64) * 1.1 * mix(.44, 1., lift) * (1. - .25 * k.core)) * crease;
      if (!trunk) color *= mix(.42, 1.06, smoothstep(.12, .82, k.cell));
      #ifdef LIT
        // (seen from above, a deck is told from a sheet of paper by its shaded sides: the light inside it evens them out
        // a good deal, but by no means altogether)
        if (!trunk) color *= mix(1., mix(.48, .86, smoothstep(.08, .66, lastLit * (1. - .85 * inside))), smoothstep(BASE, BASE + 700., hAlt));
      #endif
      color *= mix(.62, 1., cloudMix);
      #ifdef FLASH
        float off2 = dot(mapOf(p) - hStrike, mapOf(p) - hStrike);
        color += hFlash * vec3(.10, .115, .15) * (exp(-off2 / 1.4e7) + .12 * exp(-off2 / 4.0e8)) * (.3 + .7 * k.a);
      #endif
    #endif
    // the air in front of it
    #ifdef THERMAL
      vec2 col = column(y, t);
      float seen = exp(-(col.x * 2.2e-6 + col.y * 2.4e-5));
      color = color * seen + vec3(.30 * (1. - seen));
    #else
      // (as far as the first cloud the look meets; what lies deeper in it, or behind it, by the share of the whole path)
      if (hits < 1.5) {
        float lookUp = dot(d, hCam) / length(hCam);
        wfAerial(hAlt, lookUp, cosS, dot(hCam, hSunDir) / length(hCam), t, faceLight, faceThrough);
        faceLight = cleaned(faceLight, lookUp); faceThrough = balanced(faceThrough);
      }
      color = color * faceThrough + faceLight;
    #endif
    S += T * through * color; T *= 1. - through;
    t += pace;
    if (slab > 0.) { t += clamp(slab, 300., 7000.); before = t; open = true; }
  }
}
#endif

void main() {
  vec3 d = rayOf(vUv);
  float b = dot(hCam, d), s0, s1, tEnd;
  bool ground = shell(b, 0., s0, s1) && s0 > 0.;
  if (ground) tEnd = s0; else { float e0, e1; shell(b, 60000., e0, e1); tEnd = max(e1, 1000.); }
  // The land stands up: a look that would come down on the sea's level, or pass over its horizon, may meet a
  // mountain first. Walked from where the look comes under the highest ground of the map, by strides as long as
  // its clearance over the ground allows; the place found is where the air, the cloud and the picture end.
  float reliefAt = 0.;
  #ifdef RELIEF
  reliefAt = sightTerrain(d, b, ground ? s0 : 0.);
  if (reliefAt > 0.) { ground = true; s0 = reliefAt; tEnd = reliefAt; }
  #endif
  vec3 scat, trans;
  #ifdef THERMAL
    air(d, b, tEnd, scat, trans);
    // A short look down has the ground picture's own air (sensor-atmosphere.js), so the look lifted off a target is
    // the target's picture.
    if (ground) {
      float down = clamp(-b / length(hCam), 0., 1.), short0 = 1. - smoothstep(12000., 60000., tEnd), veil = hVeil.a * (.03 + .3 * pow(1. - down, 1.5));
      scat = mix(scat, hVeil.rgb * veil, short0); trans = mix(trans, vec3(1. - veil), short0);
    }
  #else
    // The sky behind everything: a look that comes down on the Earth is given the sky at its rim, so that the frame
    // the sky is kept in has no edge in it where the land and the sea begin.
    float bSky = max(b, -sqrt(max(hC0, 0.)) * .9999999), e0, e1;
    vec3 skyLight, skyThrough;
    shell(bSky, 60000., e0, e1);
    air(d, bSky, max(e1, 1000.), skyLight, skyThrough);
    scat = skyLight; trans = skyThrough;
    // the air in front of the ground, for the cloud that stands in it
    if (ground) wfAerial(hAlt, b / length(hCam), dot(d, hSunDir), dot(hCam, hSunDir) / length(hCam), s0, scat, trans);
  #endif
  vec3 S = vec3(0.); float T = 1., shade0 = 1.;
  #ifdef CLOUDS
    float jitter = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
    // Keep nearby contact with a mountain coherent from pixel to pixel.
    if (reliefAt > 0. && hAlt < 7800.) jitter = mix(.5,jitter,.42+.58*smoothstep(6000.,26000.,s0));
    vec3 fullT = trans;
    // the cloud the aircraft itself is in, if it is in one
    Cloud here;
    // (in cloud, that is: rain under the base, however heavy, is something seen through)
    float hereTop, inCloud = hAlt > BASE - 120. ? smoothstep(.03, .45, cloudAt(hCam, hAlt, 9.5, here, hereTop)) : 0.;
    march(d, b, ground ? s0 : 900000., jitter, scat, fullT, S, T);
    if (inCloud > 0.) {
      // Even at zero visibility, the nearest suspended droplets catch
      // different amounts of light. Keep the rays opaque and vary the
      // scattered light alone. Sample in metres so the filaments drift
      // with the cloud and hold their position when the gimbal turns.
      vec3 mistAt = foldsPoint(mapOf(hCam), hAlt);
      vec3 along = vec3(d.xz, d.y * 1.18);
      vec4 tuft = textureLod(hFolds,(mistAt+along*168.)/940.,.72);
      vec4 wisp = textureLod(hFolds,(mistAt+along*86.)/218.+(tuft.gba-.5)*.082,1.22);
      float eddy = clamp((tuft.r-.746)*.56 + (wisp.r-.746)*.32,-.14,.14);
      float lift = dot(d,hCam)/(RE+hAlt);
      #ifdef THERMAL
        vec3 glow = vec3(mix(.2, .05, smoothstep(BASE, 10000., hAlt)));
      #else
        // At dusk the deeper layers rapidly lose their diffuse light.
        vec3 glow = mix(hCloudAmb, vec3(lum(hCloudAmb)), .6) * .9 * mix(.3, 1., smoothstep(.002, .02, lum(hCloudAmb)));
        #ifdef LIT
          glow += sunThrough(hAlt, dot(hCam, hSunDir) / (RE + hAlt)) * hSunL * .07 * exp(-max(0., hereTop - hAlt) / 1600.);
        #endif
      #endif
      #ifdef THERMAL
        glow *= 1. - .52*eddy - .085*lift;
      #else
        float facing = max(0.,dot(d,hSunDir));
        float edge = exp(-max(0.,hereTop-hAlt)/920.);
        glow *= 1. + eddy + .145*lift + .18*edge*facing*facing;
        if (hFlash>.001) {
          vec2 delta = mapOf(hCam+d*160.)-hStrike;
          glow += hFlash*vec3(.09,.105,.135)*exp(-dot(delta,delta)/1.4e7)*(1.-eddy);
        }
      #endif
      S = mix(S, glow, inCloud); T *= 1. - inCloud;
    }
    #ifdef LIT
    #ifndef THERMAL
    if (ground) {
      // the shadow the cloud throws on the sea and the land where this ray comes down
      vec3 p = hCam + s0 * d;
      float mu = max(dot(p, hSunDir) / RE, .1);
      // A summit is closer to the cloud base than the shore is. The shadow
      // shortens on the slope and fades away as the ridge breaks through.
      float terrainY = reliefAt > 0. ? max(0.,altAt(b,s0)) : 0.;
      float shadowRun = max(0.,ALT - terrainY) / mu;
      Cloud over = deckAt(mapOf(p) + hSunMap * shadowRun, max(terrainY,ALT), log2(max(60., s0 * hPix * 2.)), 0);
      float coverTop = max(over.top, BASE + over.tall * smoothstep(-.08,.04,over.field-over.prof));
      shade0 = 1. - over.a * (.62 + .3 * over.core) * (1. - smoothstep(coverTop-240.,coverTop+70.,terrainY));
    }
    #endif
    #endif
  #endif
  // (a thermal picture keeps the air and the cloud in one frame; an optical one keeps them apart, and the glass
  // works out the air for each thing by its own distance)
  #ifdef THERMAL
    gl_FragColor = vec4(S + T * scat, 1. - T * lum(trans)); hThird = vec4(0.);
  #else
    #ifdef LIT
      if (!ground && T > .035) skyLight = cirrus(d, b, skyLight);
    #endif
    gl_FragColor = vec4(S, 1. - T); hThird = vec4(skyLight, lum(skyThrough));
  #endif
  hSecond = vec4(shade0, T, lum(trans), reliefAt * 1e-6);
}`;

// The glass: the Earth's own surface and the sky behind everything, the world laid on it, and the air over all.
// The stars: a point each, where the turn of the sky puts it, as bright as its magnitude beside the faintest the
// camera shows, hidden by the Earth, dimmed by the air and the cloud on the way (the air pass's own answer where the
// point falls) and covered by whatever of the world stands before it. One too bright for the picture spreads.
const starVertex = /* glsl */`
${common}
uniform mat3 hSky;                // a direction of the J2000 equator as one of space
uniform vec3 hStar;               // the faintest magnitude shown, a faint point's width in samples, how bright the faintest is
uniform sampler2D hAir, hSkyAir, hScene, hMask;
attribute vec4 tone;              // colour, magnitude
varying vec3 vStar;
void main() {
  vec3 d = hSky * position;
  float ahead = dot(d, hFwd), b = dot(hCam, d), s0, s1;
  vec2 at = vec2(dot(d, hRight), dot(d, hUp)) / (max(ahead, 1e-4) * hTan);
  bool hidden = ahead <= 0. || abs(at.x) > 1.03 || abs(at.y) > 1.04 || (shell(b, 0., s0, s1) && s0 > 0.);
  vec2 uv = clamp(at * .5 + .5, 0., 1.);
  float see = hidden ? 0. : (1. - texture2D(hAir, uv).a) * texture2D(hSkyAir, uv).a * (1. - texture2D(hScene, uv).a * min(1., texture2D(hMask, uv).r * (255. / ${COVERAGE_MAX}.)));
  float flux = hStar.z * pow(10., -.4 * (tone.a - hStar.x)) * (1. - smoothstep(hStar.x - .7, hStar.x + .5, tone.a)) * see;
  float peak = min(flux, 2.), wide = pow(flux / max(peak, 1e-5), .34);
  vStar = tone.rgb * peak;
  vUv = uv;
  gl_PointSize = hStar.y * wide;
  gl_Position = flux < .006 ? vec4(2., 2., 2., 1.) : vec4(at, 0., 1.);
}`;
const starFragment = /* glsl */`
varying vec3 vStar;
void main() {
  vec2 q = gl_PointCoord * 2. - 1.;
  float r2 = dot(q, q);
  gl_FragColor = vec4(vStar * exp(-5. * r2) * (1. - smoothstep(.7, 1., r2)), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const glassShader = ({thermal = false, world = true, stars = false, relief = false, survey = false, field = ''}) => /* glsl */`
${survey ? '#define SURVEY' : ''}
${field==='background' ? '#define FIELD_BACKGROUND' : field==='resolve' ? '#define FIELD_RESOLVE' : ''}
${relief ? '#define RELIEF' : ''}
${thermal ? '#define THERMAL' : ''}
${world ? '#define WORLD' : ''}
${stars ? '#define STARS' : ''}
${common}
${contacts}
${thermal ? '' : stormGLSL}
uniform sampler2D hAir, hAir2, hSkyAir, hScene, hMask, hLand;
uniform vec3 hGrit;               // where the detector's noise is read this moment, and how much of it there is
${printGLSL}
#ifdef FIELD_BACKGROUND
  layout(location = 1) out highp vec4 fieldCountry;
  layout(location = 2) out highp vec4 fieldWeights;
  layout(location = 3) out highp vec4 fieldAir;
#endif
#ifdef FIELD_RESOLVE
  uniform sampler2D hFieldFar, hFieldCountry, hFieldWeights, hFieldAir;
#endif
uniform vec3 hScud, hCloudAmb;
uniform vec2 hFoldsShift;
uniform vec4 hFarBox, hNear;       // hNear: the middle of the world's own ground on the map, where it starts to give way and where it has, how far it is trusted at all
uniform vec3 hSkyE, hZenith, hHorizon, hDeep;
uniform vec4 hSunDisc;          // the disc's radiance, and how far it is flattened (1: round)
uniform vec4 hWaves[4];         // wave vector, phase at the frame origin, slope
uniform float hCaps;            // whitecap cover
uniform vec2 hSunMap, hSeaAt, hAirCell, hWind;
uniform vec4 hSurfaceUV;
uniform vec4 hLandLight;
uniform float hRough, hExpo, hDay, hClock, hRainFall, hCountry, hLights;
uniform vec3 hCores[12];           // the high-rise cores nearest the look: place on the map, radius
uniform vec3 hWayRange;             // centre and guaranteed radius of the loaded road segments
uniform vec4 hWays[24];              // trunk roads and bridges nearest the aim: a straight piece each (a bridge's x0 is offset by 1e7)
uniform vec4 hFieldA[4], hFieldB[4];   // airfields: place and the runway's way on the map; its half-length and how many strips
uniform vec4 hMoonDisc, hPhase;    // the Moon's disc: its radiance and flattening; the way from it to the Sun across the sky, and the cosine of its phase
uniform vec3 hMoonDir, hMoonUp, hMilky, hLevel;
uniform mat3 hGal;                 // a direction of space as one of the galaxy's
uniform sampler2D hMilkyMap;
${fieldsGLSL}
// Read the same near coastline through the change in magnification.
// The relief pass still uses the region's broad chart for the mountains.
vec4 wfGrain(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return textureLod(hGroundGrain, (i + f + .5) / 256., 0.);
}
${worldPars.replace('uniform sampler2D wfField;', '').replace('uniform vec4 wfFieldBox;', '')}
// a disc of the Sun's size about a direction: how far a look is from its middle in radii, squared (flattened by the
// air where it stands on the horizon), and how far along and across a given way over the sky
float discAt(vec3 d, vec3 middle, float flatten, vec3 upHere, vec3 way, out float along) {
  vec3 off = d - middle;
  float lift = dot(off, upHere);
  along = dot(off, way) / .00465;
  return (dot(off, off) - lift * lift + lift * lift / (flatten * flatten)) / 2.16e-5;
}
void main() {
  vec3 d = rayOf(vUv);
  float b = dot(hCam, d), s0, s1;
  bool ground = shell(b, 0., s0, s1) && s0 > 0.;
  #ifdef THERMAL
    const vec2 spread = vec2(.36, .14);
  #else
    // (wide enough that one ray of the coarse pass that chanced on a shred of cloud is not a white square in the picture)
    const vec2 spread = vec2(.62, .25);
  #endif
  vec2 e1 = hAirCell * spread, e2 = hAirCell * vec2(-spread.y, spread.x);
  vec4 air = .25 * (texture2D(hAir, vUv + e1) + texture2D(hAir, vUv - e1) + texture2D(hAir, vUv + e2) + texture2D(hAir, vUv - e2));
  vec4 second = .25 * (texture2D(hAir2, vUv + e1) + texture2D(hAir2, vUv - e1) + texture2D(hAir2, vUv + e2) + texture2D(hAir2, vUv - e2));
  vec3 color = vec3(0.), countryC = vec3(0.);
  float lit = 0.;
  #ifdef WORLD
    vec4 mask = texture2D(hMask, vUv);
  #endif
  float fade = 1., graze = 0., onLand = 0., sheetBlend = 1., urbanJoin = 1.;
  #ifdef FIELD_RESOLVE
    // The sky and distant country change more slowly across the lens
    // than the airfield. Preserve full-resolution depth at the skyline.
    vec4 backdrop = texture2D(hFieldFar,vUv);
    vec4 region = texture2D(hFieldCountry,vUv);
    vec4 weights = texture2D(hFieldWeights,vUv);
    color = backdrop.rgb;
    countryC = region.rgb;
    lit = region.a;
    fade = weights.x; graze = weights.y; sheetBlend = weights.z; urbanJoin = weights.w;
    air = texture2D(hFieldAir,vUv);
    // Read a single range to avoid blending the sky (zero) with a ridge.
    ivec2 extent = textureSize(hFieldFar,0);
    s0 = texelFetch(hFieldFar,min(ivec2(vUv*vec2(extent)),extent-1),0).a * 1000.;
    ground = s0 > 0.;
  #else
  #ifdef RELIEF
  {
    // Where the air pass found the land standing in the look's way (its own answers for the samples round this one,
    // unblended), the place is found again here to the picture's own fineness, so a ridge has an edge.
    ivec2 size = textureSize(hAir2, 0), at = ivec2(floor(vUv * vec2(size) - .5));
    float near = 9e9, far = 0.; int hits = 0;
    for (int i = 0; i < 4; i++) {
      float h = texelFetch(hAir2, clamp(at + ivec2(i & 1, i >> 1), ivec2(0), size - 1), 0).a;
      if (h > 0.) { hits++; near = min(near, h); far = max(far, h); }
    }
    // A coarse atmospheric cell can contain both ground haze and
    // open sky. At the skyline use the final ray to decide which half
    // to filter. This also keeps a dark band out of the clear sky.
    if (far > 0. && hits < 4 && !ground) {
      float edge = sightTerrain(d, b, 0.);
      #ifdef WORLD
        // A pixel on the lip can cover the mesh even if its centre
        // narrowly misses the facet. Keep its air on the terrain side.
        if (edge <= 0. && mask.a > .5) edge = near*1e6;
      #endif
      if (edge > 0.) { ground = true; s0 = edge; }
      vec2 f = fract(vUv * vec2(size) - .5);
      vec4 same = vec4(0.), other = vec4(0.);
      float weight = 0., opposite = 0.;
      for (int j = 0; j < 4; j++) {
        ivec2 ofs = ivec2(j & 1, j >> 1);
        ivec2 p = clamp(at + ofs, ivec2(0), size-1);
        vec2 w = mix(1.-f, f, vec2(ofs));
        float a = max(.002,w.x*w.y);
        if ((texelFetch(hAir2,p,0).a>0.) == ground) {
          same += a*texelFetch(hAir,p,0);
          weight += a;
        } else {
          other += a*texelFetch(hAir,p,0);
          opposite += a;
        }
      }
      // Part of a pixel straddles the skyline. Retain a little of the
      // opposite atmosphere, so a slowly sloping night ridge doesn't
      // acquire a hard one-pixel stair at every new row of the frame.
      float overlap = smoothstep(.046,.91,opposite);
      #ifdef WORLD
        // The distant mesh behind this crest already fills the sky
        // samples. Mixing sky in again paints a white rim on the ridge.
        overlap *= 1. - min(1., mask.r + mask.a);
      #endif
      vec4 skyline = mix(same / max(weight,.001), other / max(opposite,.001), .48*overlap);
      air = mix(air,skyline,smoothstep(.04,.86,second.g));
    } else if (hits > 0) {
      // A broad interval around two overlapping hills may include a
      // valley. A binary search there can select the back of either hill.
      // Use the cheap local solve only on a single continuous surface.
      float first = near*1e6, last = far*1e6;
      float hit = 0.;
      if (hits==4 && last-first < .12*first) {
        float pad = max(8., .005*first);
        float lo = max(0., first-pad), hi = min(last+pad, ground ? s0 : 9e5);
        float above = clearance(d,b,lo), below = -clearance(d,b,hi);
        if (hi>lo && above>=0. && below>=0.) hit = crossing(d,b,lo,hi,above,below);
      }
      if (hit<=0.) hit = sightTerrain(d,b,ground ? s0 : 0.);
      if (hit>0.) { ground=true; s0=hit; }
    }
  }
  #endif
  // A sky ray just above the tangent can share a low-resolution sample
  // with a sea ray. There is no sea colour behind a sky ray to complete
  // the latter's short air column. Gather from the clear side of the rim
  // along the projected vertical, including in a banked turn.
  #ifdef THERMAL
  if (!ground) {
    float gap = (b + sqrt(max(0.,hC0))) / RE;
    float cell = 2. * hTan.y * hAirCell.y;
    if (gap < 1.95 * cell && gap >= 0.) {
      vec2 up = vec2(dot(hRight,hCam),dot(hUp,hCam)) / RE;
      vec2 uv = vUv + 1.74 * hAirCell * up / max(.2,length(up));
      float blend = 1. - smoothstep(0.,1.95*cell,gap);
      // The tangent is behind any cloud on the ray. Correct only the
      // transmitted background, or a horizontal seam cuts the billows
      // as the turret crosses the geometric horizon.
      air = mix(air,texture2D(hAir,uv),blend*smoothstep(.04,.86,second.g));
    }
  }
  #endif
  // (under cloud or in it nothing behind shows: none of it is worked out)
  if (air.a > .992) {
  } else if (ground) {
    vec3 p = hCam + s0 * d, n = p / RE;
    vec2 m = mapOf(p);
    float mu = dot(n, hSunDir), muv = max(dot(n, -d), .015), px = s0 * hPix / muv;
    float lod = log2(max(px, 1.));
    vec2 q = m / 9000.;
    // the map's coast has a point every few kilometres: a real one has bays and heads between them
    vec2 bend = vec2(textureLod(hNoise, m / 21000. + vec2(.11, .63), lod - 5.4).r, textureLod(hNoise, m / 21000. + vec2(.71, .29), lod - 5.4).r) - .47;
    vec2 bend2 = vec2(textureLod(hNoise, m / 5200. + vec2(.43, .17), lod - 3.3).r, textureLod(hNoise, m / 5200. + vec2(.83, .59), lod - 3.3).r) - .47;
    // (the region's coast has a point every kilometre or two: the bays and heads between them are smaller than they were)
    vec2 crook = 1500. * bend + 650. * bend2;
    // (read by how broad a pixel is across the look, not along it: at a grazing look the chart would be read as one grey)
    float landLod = log2(max(s0 * hPix * ${f(LAND_CELLS)} / hFarBox.z, 1.));
    vec4 land = textureLod(hLand, (m + crook - hFarBox.xy) / hFarBox.zw, landLod);
    float tidalWater = 0., inlandMargin = 1.;
    if (hWindow > .5) {
      vec2 delta = abs((m-wfFieldBox.xy)/wfFieldBox.zw - .5);
      float trust = 1.-smoothstep(.35,.46,max(delta.x,delta.y));
      if (trust>.001) {
        float span = clamp(.84*px, 2., 220.);
        vec2 localCoast = wfMapCoast(m, px);
        float distanceToSea = localCoast.x;
        inlandMargin = smoothstep(180.,870.,-distanceToSea);
        // At a low angle the horizon water blends over the detailed sea.
        // On a tidal river that would restore open-ocean whitecaps. Look
        // for opposing banks across the water, leaving open beaches alone.
        if (hWindow > 1.5 && distanceToSea < 420. && claimed(m)) {
          vec2 coord = (m - wfFieldBox.xy) / wfFieldBox.zw;
          vec2 dx = vec2(600. / wfFieldBox.z, 0.);
          vec2 dz = vec2(0., 600. / wfFieldBox.w);
          float across = max(textureLod(wfField, coord - dx, 0.).r, textureLod(wfField, coord + dx, 0.).r);
          float along = max(textureLod(wfField, coord - dz, 0.).r, textureLod(wfField, coord + dz, 0.).r);
          tidalWater = trust * (1. - smoothstep(-110., 94., min(across, along)))
            * (1. - smoothstep(184., 420., distanceToSea));
        }
        // The local material and the regional mesh share a forest floor
        // across a cut through the land. Let fields replace that floor at
        // the same rate that the regional coastline resumes its detail.
        sheetBlend = mix(1., localCoast.y, trust);
        float dry = 1.-smoothstep(-span,span,distanceToSea);
        float shallow = 1.-smoothstep(-1050.,1050.,distanceToSea);
        land.rg = mix(land.rg, vec2(dry,shallow),trust);
      }
    }
    #ifdef SURVEY
      land = vec4(0., land.g, 0., 0.);          // the land is all in the world's own frame (geo-terrain.js)
    #endif
    // Keep the same offshore shelf when a wide view crosses a local
    // area's boundary. The local geometry supplies all the dry ground.
    float edgeOfCity = districtMargin(m);
    bool urbanArea = hMetro.z > hMetro.x;
    if (urbanArea) sheetBlend = max(sheetBlend,inlandMargin * (1.-smoothstep(400.,3500.,abs(edgeOfCity))));
    bool localScene = claimed(m);
    #ifdef WORLD
      // At grazing angles the sea-level hit may fall in the local
      // rectangle even when the regional mesh covers the ray. Keep
      // that dry ground through the fade to the far chart.
      if (mask.a > .5 && inlandMargin > .99) localScene = false;
    #endif
    if (localScene) {
      // In a port the rectangle contains both banks and open water.
      // Let the modelled banks define the shipping channel. Restrict
      // the city blend to dry land along the outside edges.
      if (edgeOfCity < 0. || inlandMargin <= .001) land = vec4(0., land.g, 0., 0.);
      else {
        // The city continues into the neighbouring districts. In a
        // wide look allow irregular groups of streets, roofs and trees
        // to meet over the last few blocks. A single close building
        // retains its full silhouette, including low oblique views.
        float distancePx = s0 * hPix;

        float spread = clamp(1. + .69 * bend.x + .4 * bend2.y,.46,1.75);
        float nightRange = smoothstep(.15,.82,hLights);
        float reach = mix(2720.,3110.,nightRange);
        float approach = mix(.9,.48,nightRange);
        float grain = 676.*(hValue(m/755.)-.5)+368.*(hValue(m/340.)-.5);
        urbanJoin = mix(1., smoothstep(12., reach * spread, max(0.,edgeOfCity+grain)),
          inlandMargin * smoothstep(approach, mix(5.,3.2,nightRange), distancePx) * smoothstep(.15, .54, muv));
        // Where the detailed district has full coverage its gaps
        // belong to the river, even where it is narrower than a cell.
        land.r *= 1. - smoothstep(.94,.999,urbanJoin);
      }
    }
    // The land's height here and how its slope lies to the sun (from the height a little way toward it): the region's
    // own, the same that the look was stopped by.
    float high = 0., lie = 1.;
    vec4 reg = vec4(0.);
    if (land.b > .03) {
      vec4 r2; float run = max(450., 2.5 * px);
      high = groundAt(m, lod, reg);
      // (told a little more strongly than the sun alone would: a camera's picture of hills from far off has the haze
      // between them to part one ridge from the next, which this has not)
      lie = clamp(1. - 3.8 * (groundAt(m + hSunMap * run, lod, r2) - high) / run / max(mu, .25), .16, 2.1);
    }
    // (two readings of the country's pattern, broad and fine: neither has a tile in it)
    float pxm = s0 * hPix / sqrt(muv);
    float n1 = hPatch(m, 2250., pxm, 6), n2 = hPatch(m.yx + vec2(5300., -2900.), 523., pxm, 6);
    float shore = smoothstep(.44, .56, land.r + (n2 - .5) * .22 * smoothstep(.02, .3, land.g));
    #ifdef THERMAL
      // the sea is one warmth; the land warmer than it by day and cooler by night
      float sea = .47 + .02 * (n1 - .5), ground2 = mix(.36, .6, hDay) + .1 * (n2 - .5);
      // (slopes the sun is on are warmer by day; high ground is cooler; a town is warm, its streets and roofs apart)
      ground2 = ground2 * mix(1., lie, .35 * hDay) - .1 * smoothstep(300., 2600., high) + smoothstep(.3, .55, reg.g) * (.07 + .1 * (textureLod(hNoise, m / 190., max(0., lod - 1.)).r - .4));
      color = vec3(mix(sea, ground2, shore)) * mix(1., .93, 1. - second.r);
    #else
      vec3 sunl = hSunL * sunThrough(0., mu) * second.r, skyl = hSkyE * mix(.5, 1., second.r);
      float m0 = max(mu, 0.);
      vec2 fieldUV = m*hSurfaceUV.xy + hSurfaceUV.zw;
      float crossWidth = s0*hPix;
      float oblique = (1.-smoothstep(.038,.17,muv)) * smoothstep(1.5,9.,px);
      // ---- the sea: its own colour from below, the sky mirrored in it more and more toward the horizon, and the sun's glitter
      // Gusts and slicks are elongated downwind. Read the two octaves
      // independently, then distort the crossing seas with the gusts.
      vec2 wc = vec2(dot(m, hWind), dot(m, vec2(-hWind.y, hWind.x)));
      // Break the repeated bands of glitter seen from a high aircraft.
      // The two long swells disturb the direction and spacing of the
      // gusts. Blend them in at the same scale as the distant sea.
      vec2 swellShift = (.39*bend + .15*bend2) * smoothstep(3.,18.,px);
      vec2 w = wc / vec2(9000., 2850.) + swellShift;
      float s1n = textureLod(hNoise, w + hSeaAt, lod - 4.1).r;
      float s2n = textureLod(hNoise, w * 5.3 + .37 + hSeaAt * 4., lod - 1.7).r;
      float gust = .5 * (s1n + s2n);
      vec2 push = vec2(s2n, s1n) - .5;
      float rough = hRough * clamp(1. + .76 * push.y + .54 * push.x, .58, 1.65);
      vec2 tip = vec2(0.);
      vec2 warp = 54. * bend + 28. * bend2 + 11. * push;
      for (int i = 0; i < 4; i++) {
        vec4 band = hWaves[i];
        float freq = length(band.xy);
        float area = 1. - smoothstep(.52, 2.5, freq * px);
        float theta = dot(m + warp, band.xy) + band.z;
        // (each train comes in groups a few of its own lengths long: an even one rules lines across the sea)
        float group = textureLod(hNoise, (m + warp) * freq / 4800. * mat2(.8, .6, -.6, .8) + .23 * float(i), max(0., lod - 7.5)).r;
        theta += 5. * (textureLod(hNoise, (m + warp).yx * freq / 3900. + .31 * float(i), max(0., lod - 7.5)).r - .5);
        tip += band.xy * (area * band.w / freq) * cos(theta) * clamp(3.4 * group - .75, 0., 2.2);
        warp = vec2(warp.y, -warp.x) * .89;
      }
      // Small bright reflections break up the sun path. Ease out
      // the fine structure as the footprint of a pixel widens.
      float chop = textureLod(hNoise, w * 11.7 - .78 * push + hSeaAt * 8., max(0., lod + .75)).r;
      float fleck = textureLod(hNoise, m * mat2(.8, .6, -.6, .8) / 305. + .42 * push - hSeaAt.yx * 17., max(0., lod + 1.)).r;
      vec2 facets = vec2(chop, fleck) - .5;
      // (both tiles are a few hundred metres across. Once a pixel is wider than their detail all they have left to show
      // is their own repeat, in rows; past that the broad ground tile, read twice out of step, breaks up the glitter)
      float farChop = smoothstep(4., 13., px);
      if (farChop > 0.) {
        float level = max(0., log2(px / 15.));
        vec2 far = textureLod(hGroundGrain, fieldUV + hSeaAt, level).ba + textureLod(hGroundGrain, mat2(2.,1.,-1.,2.) * fieldUV + .41 + hSeaAt, level).rg - 1.;
        facets = mix(facets, 1.05 * far, farChop);
      }
      tip += .19 * facets;
      // An oblique pixel can span 40 m down the bay and less than a
      // metre across it. Isotropic mips then leave only the broad,
      // parallel swells. Integrate the short wind chop along the ray
      // and retain the cross-track glints. The fixed integer rotation
      // preserves wrapping at both map-cell and watch-clock boundaries.
      // Under magnification a grazing pixel can still resolve short
      // chop across its narrow side. Sample at 0.6 m instead of 3 m,
      // keeping the same whole-tile wrap for the map and the clock.
      float fineSea = (1.-smoothstep(.19,.34,muv)) * (1.-smoothstep(1.5,5.,px));
      if (fineSea > 0. && shore < 1.) {
        vec2 uv = mat2(15.,20.,-20.,15.)*fieldUV + hSeaAt;
        vec2 shortChop = textureLod(hGroundGrain,uv,max(0.,log2(max(px,.6)/.6))).rg - .5;
        tip = mix(tip, .26*tip + .095*shortChop, fineSea);
        facets = mix(facets,shortChop,fineSea);
      }
      if (oblique > 0. && shore < 1.) {
        mat2 turn = mat2(3.,4.,-4.,3.);
        vec2 uv = turn*fieldUV + hSeaAt;
        vec2 stepUV = turn*(d.xz*hSurfaceUV.xy) * min(px,180.) * .25;
        float level = max(0.,log2(max(crossWidth,px*.12)/3.));
        vec2 chopMean = .25 * (
          textureLod(hGroundGrain,uv-1.5*stepUV,level).rg +
          textureLod(hGroundGrain,uv-.5*stepUV,level).rg +
          textureLod(hGroundGrain,uv+.5*stepUV,level).rg +
          textureLod(hGroundGrain,uv+1.5*stepUV,level).rg) - .5;
        // (the tile comes round every 768 m, which from a height is a comb of stripes running to the horizon: a second
        // reading at another whole-number turn never falls into step with it)
        mat2 turnB = mat2(5.,-2.,2.,5.);
        vec2 uvB = turnB*fieldUV + .37 + hSeaAt, stepB = turnB*(d.xz*hSurfaceUV.xy) * min(px,180.) * .25;
        chopMean = .72 * (chopMean + .5 * (textureLod(hGroundGrain,uvB-stepB,level).gr + textureLod(hGroundGrain,uvB+stepB,level).gr) - .5) * (1. + 1.1 * bend2.x);
        float broken = 1.-smoothstep(55.,145.,px);
        tip = mix(tip, .24*tip + .137*chopMean*broken, oblique);
        facets = mix(facets,chopMean*broken,oblique);
        s1n = mix(s1n,.5,.65*oblique);
        s2n = mix(s2n,.5,.58*oblique);
      }
      tip *= clamp(5. * sqrt(hRough), .5, 1.2);
      vec3 ns = normalize(n - vec3(tip.x, 0., tip.y));
      vec3 h = normalize(hSunDir - d);
      float z = max(dot(h, ns), .001), vh = max(dot(-d, h), .001), tan2 = (1. - z * z) / (z * z);
      float D = exp(-tan2 / rough) / (3.14159 * rough * z * z * z * z), G = min(1., min(2. * z * muv / vh, 2. * z * m0 / vh));
      vec3 glint = .6 * sunl * (.02 + .98 * pow(1. - vh, 5.)) * D * G / (4. * max(muv, .04));
      float sparkle = clamp(1. + 4.2 * dot(facets, vec2(.8, .6)) + 1.45 * push.y, .08, 3.1);
      glint *= .59 * sparkle * (1. - .45 * fineSea);
      float F = min(.02 + .98 * pow(1. - muv, 5.), .02 + .34 * (1. - muv));
      // (waves lean: what they mirror is the sky some way above the horizon, bluer and darker than its rim)
      vec3 mirror = mix(hHorizon, hZenith, clamp(pow(muv, .4) + .2, 0., 1.)) * mix(.75, 1., second.r) * (1. - .95 * (s1n - .5) - .7 * (s2n - .5) + clamp(4.95 * dot(tip, normalize(d.xz + vec2(1e-6))), -.62, 1.));
      float shallow = smoothstep(.06, .5, land.g) * (.6 + .8 * (n1 - .5));
      vec3 water = mix(hDeep, vec3(.02, .15, .15), clamp(shallow, 0., .8)) * clamp(1. + 1.1 * (s1n - .5) + .8 * (s2n - .5) + .5 * farChop * facets.y, .5, 1.6);
      vec3 sea = water * (sunl * m0 + skyl) * .31831 * (1. - F) + mirror * F + glint;
      // whitecaps, as many as the wind raises: streaks of them where a pixel can hold one, a paler sea where it cannot
      // (two readings of the pattern at breadths and turns that never fall into step, or the sea shows a lattice)
      // (the pattern is small and repeats: each reading is pushed about by a broader one, or the sea shows a lattice)
      // Each whitecap is its own: a wave breaks somewhere in a patch of sea a few boat-lengths long, spreads down the
      // wind as a ragged streak and is gone in a few seconds. Which patches have one, where in the patch, and when,
      // are drawn by lot for each patch (and more of them where the gusts are), so that no pattern repeats: a small
      // tile cut at a level shows its own repeats as a lattice of dots at every height.
      float caps = 0.;
      // Break up the leading edge at metre scale, with a longer
      // and fainter patch of froth trailing down the wind line.
      float salt = textureLod(hNoise,wc/vec2(860.,246.)-vec2(hClock*.0045,0.),max(0.,lod-.3)).r;
      float capA = .34 * chop + .24 * fleck + .42 * salt;
      float many = min(.92, hCaps * 7.5 * (.35 + 1.3 * smoothstep(.38, .62, gust)));
      for (int i = 0; i < 2; i++) {
        vec2 q = wc / (i == 0 ? vec2(36., 14.) : vec2(23., 9.5)) + (i == 0 ? vec2(0.) : vec2(17.3, 5.7)) - vec2(hClock * (i == 0 ? .11 : .16), 0.);
        vec2 cell = floor(q), fq = fract(q);
        float h1 = fract(sin(dot(cell + 31.7 * float(i), vec2(127.1, 311.7))) * 43758.5453), h2 = fract(h1 * 57.31), h3 = fract(h1 * 113.7);
        float life = fract(hClock / (5. + 6. * h3) + h2);
        vec2 off = fq - vec2(.34+.32*h2, .34+.32*h3);
        float drift = off.x + .12 * (capA-.48);
        float across = off.y + (.12+.34*(h2-.5))*off.x + .11*(salt-.48);
        float width = (.028+.034*life) * (.44+.69*smoothstep(-.23,.02,drift));
        float tip = 1.-smoothstep(.052,.122,drift);
        float tail = smoothstep(-.3,-.08,drift + .1*(fleck-.5));
        float fizz = smoothstep(.33,.62,capA+.25*(chop-.47));
        float ribbon = 1.-smoothstep(.12*width,width,abs(across));
        float wake = (1.-smoothstep(.01,.10,abs(across))) * (.12+.53*fizz) * (1.-tip*.34);
        float broken = (ribbon*(.36+.94*fizz)+wake)*tip*tail;
        caps = max(caps, step(1.-many,h1)*broken*smoothstep(0.,.12,life)*(1.-smoothstep(.55,1.,life)));
      }
      // (past the size of a cap what is left is a scatter of pale specks, thicker where the wind is, and at last an even tone)
      float specks = hCaps * (.3 + 3.2 * smoothstep(.02, .3, facets.x + .5 * push.y));
      float foam = mix(mix(hCaps * .69, specks, 1. - smoothstep(40., 160., px)), caps, 1. - smoothstep(2.5, 19., px));
      // Kilometres of ruffled water and of slick between, drawn out down the wind: from high up and far off it is the
      // one thing that tells the sea from a painted board.
      float airs = textureLod(hNoise, (wc + 2600. * bend) / vec2(37000., 9800.) + .17 + .3 * hSeaAt, max(0., lod - 6.)).r - .47;
      sea *= clamp(1. + 1.9 * airs * smoothstep(5., 25., px), .5, 1.7);
      sea = mix(sea, vec3(.62) * (sunl * m0 + skyl) * .31831, clamp(foam, 0., 1.) * (1. - shore) * (1. - tidalWater));
      #ifdef SURVEY
      color = sea;
      #else
      // ---- the land of the map: country by its colour, its relief lit from the sun's side
      // forest on the hills, darker; fields and clearings on the low ground, paler and patched; bare rock high up
      // (as much of the low ground paler and patched as the country here is worked; the rest scrub and forest)
      float cty = reg.b;
      // (the paints are the standing places' own, measured side by side at Sanya's edges: forest and scrub olive, as a
      // place's ground is; fields as pale against it as the fields a place lays)
      vec3 veg = mix(mix(vec3(.09, .096, .022), vec3(.144, .138, .034), n1), vec3(.28, .21, .083), smoothstep(.4, .72, n2) * (1. - smoothstep(150., 700., high)) * min(1., 1.3 * cty));
      veg = mix(veg, vec3(.052, .067, .015), smoothstep(200., 900., high) * (.6 + .4 * n1));
      // (montane forest thins to grass and bare rock on the highest ranges)
      veg = mix(veg, vec3(.085, .09, .06), smoothstep(2300., 3000., high) * .7);
      veg = mix(veg, vec3(.14, .135, .125), smoothstep(3000., 3700., high) * (.5 + .5 * n2));
      // Resolve individual crops, field boundaries and country roads on
      // the low ground. The village mesh owns the streets and houses.
      float pxg = s0 * hPix / sqrt(muv), lowness = 1. - smoothstep(800., 2500., hAlt), nearby = (1. - smoothstep(12., 110., pxg)) * mix(1. - smoothstep(700., 1500., high), 1., lowness);
      vec3 emit = vec3(0.);
      vec3 roadPixel = vec3(s0 * hPix, px * d.xz);
      float crownShade = 0.;
      if (nearby > 0.) veg = mix(veg, groundFields(m, pxg, n2, cty, high, m0, muv, roadPixel, crownShade), nearby);
      // The grazing footprint on a forested slope can be far shorter
      // than on the flats below. Follow gullies in the relief, varying
      // the grain from wooded ravines to exposed spurs and talus.
      float wild = smoothstep(266.,876.,high);
      if (wild > 0.) {
        float swath = s0 * hPix / sqrt(max(muv,.24));
        float delta = clamp(swath*2.,72.,360.);
        float dl = log2(max(s0 * hPix, 50.));
        vec4 discardRegion;
        float mh = groundAt(m,dl,discardRegion);
        vec2 slope = (vec2(groundAt(m+vec2(delta,0.),dl,discardRegion),
          groundAt(m+vec2(0.,delta),dl,discardRegion))-mh)/delta;
        vec2 crossHill = -slope / max(length(slope),.05);
        vec2 turned = vec2(.8*m.x-.6*m.y,.6*m.x+.8*m.y);
        float tree = hPatch(m,163.,swath,6);
        float grit = hPatch(turned,55.,swath,5);
        float gullies = hPatch(m+vec2(n1,n2)*450.,707.,swath,5);
        float shade = .64 + .58*tree + .36*(grit-.44) + .35*(gullies-.44);
        vec3 canopy = mix(vec3(.034,.054,.021),vec3(.122,.127,.044),
          smoothstep(.22,.79,.43*n2 + .57*gullies + .39*(tree-.47)));
        canopy *= 1. + nearby * crownShade;
        float steep = length(slope) + .85*(tree-.46) + .38*(grit-.45);
        float bare = smoothstep(.595,1.03,steep) + .42*smoothstep(2270.,3260.,mh);
        float scree = smoothstep(.31,.67,grit+.48*(tree-.45));
        vec3 rock = mix(vec3(.075,.07,.052),vec3(.21,.185,.143),scree);
        veg = mix(veg,mix(canopy,rock,min(1.,bare))*shade,wild);
        float light = dot(crossHill,hSunMap)*min(1.,length(slope)*2.5);
        lie = mix(lie,clamp(.87 + 1.1*light + .42*(grit-.47),.15,1.85),wild*.46);
      }
      // At altitude the regional mesh drops away before the detailed
      // airfield or port does. Keep its fringe of scrub in the far
      // material too, so fields do not start on a rectangular border.
      float forestEdge = 0.;
      if (!urbanArea && hWindow > .5 && pxg > 3.) {
        float reach = clamp(3100.+3550.*(n1-.47)+1770.*(n2-.47),1300.,4000.);
        forestEdge = smoothstep(3.,18.,pxg) * (1.-smoothstep(0.,reach,claimDistance(m)));
      }
      if (forestEdge > 0.) {
        vec4 stand = wfGrain(m / 230. + 3.);
        vec4 copse = textureLod(hGroundGrain, (m / 47. + 7.5) / 256., max(0.,log2(pxg / 47.)));
        float cover = smoothstep(.28,.74,.48*stand.g+.32*copse.b+.1);
        vec3 forest = mix(vec3(.088,.124,.039),vec3(.026,.057,.028),cover);
        forest *= 1.+.37*(copse.r-.5);
        veg = mix(veg,forest,forestEdge);
      }
      // ---- ponds: along the low coast of the deltas the ground is cut into fishponds, dark water between pale bunds
      float pondy = reg.a * (1. - smoothstep(.78, .97, land.g)) * (1. - smoothstep(12., 40., reg.r * reg.r * 4200.)) * (1. - smoothstep(.2, .45, reg.g));
      if (pondy > .03) {
        vec2 pq = (m + 60. * vec2(n1, n2)) / vec2(260., 150.), pc = floor(pq), pf = fract(pq);
        float ph = fract(sin(dot(pc, vec2(91.7, 263.3))) * 43758.5453), bund = min(min(pf.x, 1. - pf.x) * 260., min(pf.y, 1. - pf.y) * 150.);
        vec3 pond = mix(vec3(.035, .075, .075), vec3(.07, .12, .095), fract(ph * 13.3)) * smoothstep(3., 7. + px, bund) + vec3(.2, .19, .16) * (1. - smoothstep(3., 7. + px, bund));
        pond = mix(vec3(.065, .1, .09), pond, 1. - smoothstep(30., 110., pxg));
        veg = mix(veg, pond, step(ph, 1.25 * pondy) * smoothstep(.03, .12, pondy));
      }
      // ---- towns and cities: blocks between streets, the grid turned district by district; pale sheds and dark parks
      // among the roofs; towers in the cores, each with its shadow; by night the lamps along the streets
      float boundary = sheetBlend;
      float urb = smoothstep(.3, .52, reg.g + .28 * (n2 - .5) * step(.04, reg.g));
      if (urbanArea && edgeOfCity > -7900.) {
        float finger = (n1-.5)*4300.+(n2-.5)*2600.;
        float inner = smoothstep(-5900.,-100.,edgeOfCity+finger);
        urb = max(urb, inner*(1.-smoothstep(180.,470.,high))*smoothstep(.16,.66,land.r));
      }
      if (urb > 0.) {
        float core = 0.;
        for (int i = 0; i < 12; i++) if (hCores[i].z > 0.) core = max(core, 1. - smoothstep(.35, 1., length(m - hCores[i].xy) / hCores[i].z));
        vec2 dq = floor(m / 2600. + .5), dm = (fract(m / 2600. + .5) - .5) * 2600.;
        // (the lattice city-build.js stands its buildings on: a district's angle and its block size, in arithmetic that is
        // the same here as there)
        float coreD = 0.;
        for (int i = 0; i < 12; i++) if (hCores[i].z > 0.) coreD = max(coreD, 1. - smoothstep(.35, 1., length(dq * 2600. - hCores[i].xy) / hCores[i].z));
        float ang = (hLatNoise(dq * .25 + vec2(30.,-17.)) - .5) * 1.12 + (hLat(dq) - .5) * .35;
        float ca = cos(ang), sa = sin(ang), size = coreD > .2 ? 80. : 140.;
        vec2 g = vec2(ca * m.x - sa * m.y, sa * m.x + ca * m.y), cellId = floor(g / size), gf = fract(g / size);
        float street = min(min(gf.x, 1. - gf.x), min(gf.y, 1. - gf.y)) * size, artery = min(min(abs(dm.x), abs(dm.y)), 1300. - max(abs(dm.x), abs(dm.y)));
        float hs = fract(sin(dot(cellId + 7. * dq, vec2(127.1, 311.7))) * 43758.5453), h2 = fract(hs * 37.7);
        vec3 roof = h2 > .88 ? vec3(.3, .33, .38) : h2 < .09 ? vec3(.055, .085, .04) : mix(vec3(.17, .16, .15), vec3(.33, .31, .29), hs);
        roof *= .85 + .3 * textureLod(hNoise, m / 31., max(0., lod - .5)).r;
        vec3 fabric = mix(vec3(.1, .1, .105), roof, smoothstep(4., 8. + px, street) * smoothstep(9., 15. + px, artery));
        float tall = step(.42, h2) * core;
        if (core > 0.) {
          vec2 sg = vec2(ca * hSunMap.x - sa * hSunMap.y, sa * hSunMap.x + ca * hSunMap.y), sc = floor((g + sg * size * .9) / size);
          float tallS = step(.42, fract(fract(sin(dot(sc + 7. * dq, vec2(127.1, 311.7))) * 43758.5453) * 37.7)) * core;
          fabric = mix(fabric, mix(vec3(.26, .3, .35), vec3(.4, .4, .39), hs), tall * .8 * smoothstep(8., 14., street * 2.));
          fabric *= 1. - .5 * tallS * (1. - tall) * m0;
        }
        // Where the buildings thin out, carry the alleys, sheet roofs and
        // tree courts through to the ground texture between districts.
        float neighbourhood = 1. - smoothstep(6., 39., pxg);
        if (neighbourhood > 0.) {
          vec2 lotSize = mix(vec2(15.,10.), vec2(22.,19.), hs);
          vec2 lot = g / lotSize;
          lot.x += floor(lot.y * .5) * .37;
          vec2 tile = mod(floor(lot), 251.);
          float tint = hLat(tile), roofing = hLat(tile.yx + vec2(117.,61.));
          vec2 edge = (.5 - abs(fract(lot) - .5)) * lotSize;
          // Use the average coverage of a city roof when a pixel is
          // larger than a room. Otherwise both sides of every street
          // darken together and form black stripes between districts.
          float resolve = 1. - smoothstep(1.2, 12., pxg);
          float home = mix(.73, smoothstep(.12, 1.46 + pxg * .41, min(edge.x, edge.y)), resolve);
          float rear = smoothstep(.53,.86, roofing * .77 + n2 * .23);
          vec3 patio = mix(vec3(.146,.137,.116), vec3(.055,.085,.046),rear);
          vec3 tin = mix(vec3(.122,.137,.144), vec3(.324,.315,.29), tint);
          tin = mix(tin, vec3(.16,.062,.042), step(.917,roofing));
          tin = mix(tin, vec3(.039,.098,.146), step(.93,tint));
          tin *= mix(.74,1.03,step(.54,fract(lot.y)));
          float span = min(3.5, .55 * pxg);
          float road = 1. - smoothstep(2.8 - span, 4.5 + span, min(street, artery * .42));
          vec3 parcel = mix(patio, tin, home * (1. - .86 * rear));
          parcel *= .81 + .39 * textureLod(hNoise, m / 1510., max(0., lod - 1.5)).r;
          vec3 asphalt = vec3(.123,.121,.118) * (.92 + .2 * hs);
          float line = (1. - smoothstep(.11,.4 + pxg, artery)) * step(.45, fract((dm.x + dm.y) * .09));
          asphalt += vec3(.18) * line * (1. - smoothstep(.25,2.,pxg));
          // The arterial reserves are planted and broken by shaded service lanes.
          float verge = smoothstep(6., 10., artery) * (1. - smoothstep(13., 18., artery));
          parcel = mix(parcel, vec3(.044,.078,.036) * (.69 + .75 * n1), verge * (.31 + .5 * n2));
          float curb = 1. - smoothstep(.37,1. + pxg, abs(artery - 8.7));
          asphalt = mix(asphalt,vec3(.32,.31,.27),curb * resolve);
          vec3 alley = smallLots(g,street,artery,hs,n2,pxg,veg);
          vec3 housing = mix(mix(parcel, asphalt, road),alley,.32 + .49*smoothstep(2.,11.,pxg));
          fabric = mix(fabric, housing, neighbourhood * (.96 - .32 * core));
        }
        // (from far off: the grey of roofs and streets run together, mottled district by district as a real city is,
        // lighter where sheds and concrete are, darker where the blocks are old and close)
        float mottle = textureLod(hNoise, m / 23000. + .15, max(3.6, lod - 5.5)).r, fleck = textureLod(hNoise, m.yx / 9000. + .7, max(2.5, lod - 4.1)).r;
        vec3 far = mix(vec3(.1, .106, .112), vec3(.205, .212, .215), clamp(.5 + 1.5 * (mottle - .5) + .9 * (fleck - .5), 0., 1.)) * (1. - .15 * core);
        fabric = mix(far, fabric, 1. - smoothstep(22., 85., pxg));
        // (no city is all roofs: wooded hills, parks and unbuilt ground stand in it, more of them toward its edge, and
        // one district is not the colour of the next)
        float leafy = smoothstep(.56, .74, .47 + .6 * (hLatNoise(m / 6500. + 40.) - .5) + .32 * (1. - smoothstep(.5, .95, reg.g)) - .25 * core);
        // A single park in the broad raster can otherwise cover all
        // of Santa Rita. Preserve the lots under its modelled houses.
        float villageRange = distance(m,hSantaRita);
        float streetEnd = villageRange + 390.*(n2-.47) + 215.*(hs-.5);
        float centre = 1.-smoothstep(960.,1560.,streetEnd);
        leafy *= 1.-.94*centre;
        float ward = smoothstep(.3, .7, textureLod(hNoise, m.yx / 61000. + .63, max(5., lod - 6.9)).r);
        fabric *= mix(vec3(.8, .8, .8), vec3(1.08, 1.08, 1.07), ward);
        // Where this layer meets a scene's modelled streets, break the
        // painted blocks into pockets separated by trees. Restrict the
        // transition to the first few blocks beyond the boundary.
        // Bilinear filtering can carry countryside across the corner of
        // a local rectangle even on its last covered pixel. Measure the
        // distance to the actual boundary as well as the filtered chart.
        float townMargin = urbanArea ? 1. : smoothstep(0., 510. + 320. * (n1 + n2 - 1.), claimDistance(m));
        float join = townMargin * smoothstep(.002, clamp(.06 + .11 * (n1 + n2 - 1.), .02, .15), sheetBlend);
        float outskirts = max(1. - smoothstep(.37, .995, sheetBlend),
          .81 * (1.-smoothstep(12500.,21500.,villageRange)));
        float gardens = smoothstep(.3, .69, .32 * n1 + .44 * n2 + .24 * h2) * (1.-.68*centre);
        // Under resolved houses use lawns, access lanes and parking.
        // The distant texture contains its own rooftops.
        if (villageRange < 21000. && pxg < 12.) {
          float lot = hRand(floor(g/70.));
          float drive = 1.-smoothstep(2.7,5.7+pxg,min(street,artery*.46));
          vec3 grass = mix(vec3(.037,.069,.028),vec3(.129,.139,.071),.58*n2+.42*lot);
          vec3 patio = mix(grass,vec3(.16,.147,.113),smoothstep(.59,.94,lot));
          patio *= .82+.38*hValue(m/9.);
          vec3 groundLot = mix(patio,vec3(.113,.109,.104),drive);
          float near = (1.-smoothstep(3.5,12.,pxg))*(1.-smoothstep(18000.,21000.,villageRange));
          fabric = mix(fabric,groundLot,near);
        }
        // When individual roofs shrink away, retain the warmer tones
        // of sheet metal and the variation between groups of houses.
        float rooftops = smoothstep(11., 35., pxg);
        vec3 district = mix(vec3(1.06, 1.015, .766), vec3(1.42, 1.37, .71) * (.69 + .72 * hs), rooftops);
        fabric *= mix(vec3(1.), district, outskirts);
        if (hMetro.z > hMetro.x) {
          float metro = 1.-smoothstep(1200.,7500.,-edgeOfCity);
          float suburb = metro * (.71+.19*hs) * (1.-.31*core);
          vec3 lots = smallLots(g, street, artery, hs, n2, pxg, veg);
          lots *= vec3(1.095,1.03,.974) * (.71+.26*n1+.25*n2+.18*h2);
          float wideLook = smoothstep(12.,44.,pxg);
          float mixIn = 1. - smoothstep(1400.,6900.,abs(edgeOfCity));
          fabric = mix(fabric,lots,suburb * (1.-.8*smoothstep(14.,53.,pxg)));
          vec3 smallRoofs = mix(vec3(.15,.135,.103),vec3(.369,.34,.266),
            smoothstep(.2,.74,hPatch(m,117.,pxg*.78,4)+.18*(hs-.5)));
          float blocks = hRand(floor(g/43.));
          smallRoofs *= mix(vec3(.81,.76,.73),vec3(1.12,1.13,1.19),blocks);
          fabric = mix(fabric,smallRoofs,.76*mixIn*wideLook);
          fabric *= mix(vec3(1.),vec3(1.32,1.22,1.01),mixIn);
          fabric = mix(fabric,veg,.66*mixIn*smoothstep(.51,.8,n2+.31*(n1-.55)));
          leafy *= 1.-.62*mixIn;
        }
        urb *= (1. - .88 * leafy) * join * (1. - .55 * gardens * outskirts);
        sheetBlend = max(sheetBlend, urb);
        veg = mix(veg, fabric, urb);
        lie = mix(lie, 1., urb);
        if (hLights > 0.) {
          float lamp = (1. - smoothstep(2., 6. + px, street)) * (.35 + .65 * hs) + .9 * (1. - smoothstep(6., 14. + px, artery)) + 1.1 * tall * step(.5, fract(hs * 91.));
          // (brighter toward a city's middle, district by district, and never an even sheet)
          float dense = mix(.22, 1., smoothstep(.45, .95, reg.g)) * (.45 + 1.1 * ward) * (.55 + .9 * textureLod(hNoise, m / 47000. + .2, max(4.4, lod - 6.5)).r);
          // (far off a core is not a pale disc: its light is its districts', brighter and darker one by one)
          float glow = mix((.3 + .22 * core * (.4 + 1.2 * hLat(dq))) * clamp(.35 + 2.2 * (mottle - .42) + 1.3 * (fleck - .5), .08, 2.), lamp * (1. - .9 * step(h2, .09)), 1. - smoothstep(18., 70., pxg)) * dense;
          // Side streets are patchier than arterials. Add pools of
          // light in courtyards and alleys between main roads.
          float beam = .5 + .5 * cos((g.y + g.x) * .17453 + 3.3*hs + 2.8*ward);
          float dots = .084 + .87 * pow(beam, 4.);
          glow *= mix(.62, dots * (.47 + .91 * h2), 1. - smoothstep(3.,24.,pxg));
          float litBlock = hValue(m/258.+71.);
          float strength = mix(.16,.82,smoothstep(.21,.74,litBlock));
          vec2 yardGrid = g/vec2(25.,34.);
          yardGrid.x += floor(yardGrid.y)*.426;
          vec2 site = floor(yardGrid);
          float seed = hRand(site+131.);
          vec2 shift = vec2(fract(seed*13.),fract(seed*67.))-.5;
          vec2 lampOffset = (fract(yardGrid)-.5-.64*shift)*vec2(25.,34.);
          float cover = 6.5+pxg*.45;
          float focus = exp(-dot(lampOffset,lampOffset)/(cover*cover));
          float pool = mix(focus*6.5/cover,.069,smoothstep(11.,31.,pxg));
          float yard = pool * smoothstep(.21,.67,seed) * (.41+1.12*hs);
          float radiance = glow*strength + (.05+yard*1.46)*dense*(.43+.86*h2);
          vec3 lampTone = mix(vec3(1., .47, .125), vec3(.94, .88, .77),
            clamp(.75*core+.36*h2+.31*step(.75,hs),0.,1.));
          // In sparse outskirts, keep the lamps among developed lots.
          float developed = urbanArea ? 1. : smoothstep(.22,.78,join);
          emit = mix(emit, hLights * radiance * .0051 * lampTone, urb * developed);
          lit = 1.;
        }
      }
      veg = fieldRiver(m, pxg, muv, roadPixel, veg);
      // ---- airfields: the runway on its true heading, its markings, an apron beside it; by night its edge lights
      if (land.b > .03) for (int i = 0; i < 4; i++) {
        vec4 fa = hFieldA[i], fb = hFieldB[i];
        if (fb.x <= 0.) continue;
        vec2 rel = m - fa.xy; float along = dot(rel, fa.zw), across = dot(rel, vec2(-fa.w, fa.z));
        if (abs(along) > fb.x + 700. || abs(across) > 1400.) continue;
        float lane = abs(across - 420. * clamp(floor(across / 420. + .5), 0., fb.y - 1.)), on = (1. - smoothstep(26., 30. + px, lane)) * (1. - smoothstep(fb.x - 5., fb.x + px, abs(along)));
        float grass = (1. - smoothstep(fb.x + 250., fb.x + 650., abs(along))) * (1. - smoothstep(170., 320., abs(across - 210. * (fb.y - 1.))));
        veg = mix(veg, vec3(.075, .1, .045), grass * .9);
        float apron = (1. - smoothstep(600., 760., abs(along + .1 * fb.x))) * smoothstep(-640., -560., across) * (1. - smoothstep(-330., -270., across));
        veg = mix(veg, vec3(.27, .265, .255), apron);
        veg = mix(veg, vec3(.13, .13, .135), on);
        veg = mix(veg, vec3(.5), on * (1. - smoothstep(.6, 1.2 + .3 * px, lane)) * step(.5, fract(along / 60.)) * (1. - smoothstep(8., 20., px)));
        if (hLights > 0.) {
          float end = abs(along) - fb.x;
          float phase = fract(hClock*.625 - step(0.,along)*.435);
          float edgeLamp = (1.-smoothstep(1.5,4.+px,abs(lane-30.))) * step(.75,fract(along/60.)) *
            (1.-smoothstep(fb.x,fb.x+px,abs(along)));
          float lead = 1. - smoothstep(12.,42.+px, abs(end-540.*(1.-phase/.595)));
          lead *= step(0.,end)*step(phase,.595)*(1.-smoothstep(1.,4.+px,lane));
          float red = (1.-smoothstep(3.,11.+px,length(vec2(lane-33.,end-4.)))) *
            (1.-smoothstep(.018,.081,abs(phase-.657)));
          emit += hLights * (1.-smoothstep(40.,160.,pxg)) *
            (vec3(1.,.95,.8)*edgeLamp*.023 + vec3(.82,.93,1.)*lead*.17 +
             vec3(1.,.06,.014)*red*.11 + vec3(1.,.76,.48)*.004*apron);
        }
      }
      // Keep the terrain's exposure consistent with the near scene.
      // Beyond a low camera the sides of wooded slopes are still
      // resolved after the horizontal field texture collapses to bands.
      // Read the vertical faces in east/height and south/height space.
      // Use the same elevation that stopped the ray. Only shade foliage,
      // leaving geometry, roads, airfields and distant lights in place.
      float slopes = oblique * smoothstep(9.,94.,high) *
        (1.-smoothstep(1350.,2480.,high)) * (1.-smoothstep(3.,12.,crossWidth)) *
        (1.-urb) * (1.-smoothstep(.02,.15,pondy));
      if (slopes > 0.) {
        // Across the slope use the short axis. Along the line of sight
        // the same texture can be dozens of metres deep in a single
        // pixel. Filter the receding axis to avoid a diagonal ripple.
        float reach = max(pxg,.43*px);
        vec4 grove = textureLod(hGroundGrain,fieldUV, max(0.,log2(reach/15.)));
        vec2 heightUV = vec2(high/1490.,high/1270.)+.0028*(grove.ag-.5);
        vec2 level = max(vec2(0.),log2(max(vec2(crossWidth/4.),reach*abs(d.xz)/vec2(5.,3.75))));
        vec4 xFace = textureLod(hGroundGrain,vec2(3.*fieldUV.x,heightUV.x),level.x);
        vec4 zFace = textureLod(hGroundGrain,vec2(4.*fieldUV.y,heightUV.y),level.y);
        vec4 tree = mix(xFace,zFace,d.x*d.x);
        float canopy = smoothstep(.18,.82,.52*tree.g+.31*tree.a+.17*grove.r);
        vec3 leaves = mix(vec3(.029,.056,.024),vec3(.148,.195,.083),canopy);
        leaves *= .85+.3*grove.b+.34*(tree.b-.5);
        // Low foothills west of Basa. The local chart has 375 m cells.
        // Sample smaller wooded folds in height and cross-slope metres.
        // No change to terrain intersections or the foreground range.
        if (hPlain.w>.5) {
          vec2 local=m-hPlain.xy;
          float hills = smoothstep(6800.,8700.,-local.x) *
            (1.-smoothstep(16000.,24000.,-local.x)) *
            (1.-smoothstep(14000.,22000.,abs(local.y))) *
            smoothstep(60.,160.,high)*(1.-smoothstep(420.,700.,high));
          if (hills>.001) {
            float level=max(0.,log2(crossWidth/3.));
            vec2 face=vec2(local.y,high);
            vec4 folds=textureLod(hGroundGrain,face/vec2(68000.,18500.),0.);
            vec4 groveFace=textureLod(hGroundGrain,(face+vec2(31.,18.)*(folds.rg-.5))/vec2(9700.,3800.),0.);
            vec4 crown=textureLod(hGroundGrain,(face+13.*(groveFace.gb-.5))/vec2(1300.,830.),level);
            float canopy=smoothstep(.14,.88,.35*folds.r+.39*groveFace.g+.26*crown.r);
            // Pale clearings on the exposed crests. Keep the shaded gullies
            // and streaks of woodland on the approach to each saddle.
            vec4 ignored;
            float farther=groundAt(m-vec2(310.,0.),lod,ignored);
            float exposed=1.-smoothstep(-6.,29.,farther-high+27.*(groveFace.r-.5));
            float opening=clamp(.14+.79*exposed+.57*(folds.b-.5)+.49*(groveFace.b-.5),0.,1.);
            vec3 shrubs=mix(vec3(.058,.084,.029),vec3(.19,.215,.101),canopy);
            shrubs=mix(shrubs,vec3(.44,.421,.29)*(.74+.51*canopy),opening);
            leaves=mix(leaves,shrubs*(.76+.54*crown.a),hills);
            lie=mix(lie,1.+.48*folds.g+.48*(groveFace.r-.5)+.48*exposed,hills);
          }
        }
        veg = mix(veg,leaves,.84*slopes);
        lie = mix(lie,clamp(.79+.21*lie+.5*(tree.r-.5),.4,1.5),slopes);
      }
      vec3 country = veg * (sunl * m0 * lie * hLandLight.a + skyl / max(hSkyE, 1e-6) * hLandLight.rgb) * .31831 + emit;
      // the shore: sand and surf where the land meets the water, the water pale and green over the shallows
      float edge = 1. - smoothstep(0., .09, abs(land.r + (n2 - .5) * .22 * smoothstep(.02, .3, land.g) - .5));
      country = mix(country, vec3(.30, .27, .21) * (sunl * m0 + skyl) * .31831, .6 * edge * (1. - smoothstep(60., 900., px)));
      sea += vec3(.55) * (sunl * m0 + skyl) * .31831 * .5 * edge * (1. - smoothstep(40., 700., px));
      // ---- the trunk roads and the great bridges: a pale ribbon over the land, and a bridge's over the water too
      // (its deck, and its shadow on the sea beside it), where a pixel is fine enough to hold one
      float wayRoad = 0., wayBridge = 0., median = 0., edging = 0.;
      // Match the single carriageway in the local meshes. Carry the
      // marked surface all the way to their ends, even where the land
      // beneath it fades into the surrounding woodland.
      float approach = 1. - min(smoothstep(.07, .7, boundary), smoothstep(4900., 7900., plainRange(m)));
      float roadWidth = mix(11., 6.1, approach);
      if (pxm < 90.) for (int i = 0; i < 24; i++) {
        vec4 w = hWays[i];
        if (w.z == w.x && w.w == w.y) continue;
        bool bridge = w.x > 5e6; if (bridge) w.x -= 1e7;
        vec2 ab = w.zw - w.xy, am = m - w.xy; float along = clamp(dot(am, ab) / dot(ab, ab), 0., 1.), off = length(am - along * ab);
        // Reject distant segments before evaluating subpixel coverage.
        if (off > 18. + px) continue;
        vec2 normal = vec2(-ab.y,ab.x) * inversesqrt(dot(ab,ab));
        float radius = roadRadius(roadPixel, normal);
        float width = bridge ? 16. : roadWidth;
        float on = roadCover(off, width, radius);
        if (bridge) wayBridge = max(wayBridge, on); else wayRoad = max(wayRoad, on);
        if (on > 0. && radius < 4.) {
          // Keep the local single carriageways, divide the wider expressways.
          median = max(median, roadCover(off,1.2,radius) * smoothstep(7.,10.,width));
          edging = max(edging, roadCover(abs(off-width+1.),.16,radius));
        }
      }
      // The local inland highway detours to a raised bridge, rejoining the
      // regional line at both ends. Beyond the detailed view use that line.
      // The GPU stores only the nearest segments. Fade the chart as a
      // whole before an omitted segment could leave a detached stub.
      float chartWeight = (1.-smoothstep(25.,90.,pxm)) *
        (1.-smoothstep(.73*hWayRange.z,hWayRange.z,length(m-hWayRange.xy)));
      wayRoad *= throughRoad(m, pxm) * chartWeight;
      wayBridge *= chartWeight;
      sheetBlend = max(sheetBlend, wayRoad);
      vec3 wayTone = mix(vec3(.163, .161, .15), vec3(.085, .087, .083), approach * wayRoad) * (.81 + .33 * n1 + .23 * (n2 - .5)) *
        (sunl * m0 * hLandLight.a + skyl * hLandLight.rgb / max(hSkyE, 1e-6)) * .31831;
      wayTone *= 1. + .74*edging - .52*median;
      if (hLights>0. && max(wayRoad,wayBridge)>0.) {
        float sequence=.5+.5*cos((m.x+.77*m.y)*.1346+5.1*n1);
        float lamps=mix(.22,pow(sequence,4.),1.-smoothstep(5.,42.,pxm));
        float segment=.21+.72*smoothstep(.45,.86,n1+.39*reg.g);
        wayTone += vec3(1.,.59,.23)*hLights*lamps*.0047*segment;
      }
      country = mix(country, wayTone, max(wayRoad, wayBridge) * .9);
      // Carry the surface across inlets between mapped abutments.
      sea = mix(sea, wayTone, max(wayBridge,wayRoad) * .95);
      color = mix(sea, country, shore); onLand = shore; countryC = country;
      #endif
    #endif
    // The sea meets its reflection at the tangent. The coarse air pass
    // already filters that edge. Dimming the water here a second time
    // makes a black crescent under the sky at wide angles.
    if (hNear.w > .5) fade = smoothstep(hNear.z, hNear.w, length(m - hNear.xy));
    // seen at a grazing angle the world's own water, like any water, is mostly the sky's mirror
    graze = .78 * (1. - smoothstep(.1, .3, muv)) * (1. - shore) * (1. - .76 * tidalWater);
  } else {
    // the disc of the sun (or at night the moon): flattened where it stands on the horizon, darker toward its limb. It
    // is far brighter than anything a picture can hold: what the lens makes of it is the lens's business (below).
    vec3 upHere = hCam / length(hCam);
    float along, r2 = discAt(d, hSunDir, hSunDisc.a, upHere, hPhase.xyz, along);
    float disc = (1. - smoothstep(.88, 1.06, r2)) * (1. - .35 * min(r2, 1.));
    // The Moon wherever it is in the sky, by day or night, with the part of it the Sun lights: the edge of that part
    // is half an ellipse across the disc, as wide as the cosine of the phase (and the rest of it is not quite black).
    float m2 = discAt(d, hMoonDir, hMoonDisc.a, upHere, hPhase.xyz, along);
    float moon = (1. - smoothstep(.94, 1.03, m2)) * (1. - .3 * min(m2, 1.) * min(m2, 1.));
    if (moon > 0.) {
      // its seas, where they are on the face it keeps toward us (north up, as the sky has it): darker by a third
      vec3 mo = d - hMoonDir, mr = cross(hMoonDir, hMoonUp);
      vec2 mq = vec2(dot(mo, mr), dot(mo, hMoonUp)) / .00465;
      float seas = 0.;
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(-.25, .5)) / vec2(.3, .27))));     // Imbrium
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(-.6, .1)) / vec2(.26, .42))));     // Procellarum
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(.25, .42)) / vec2(.19, .19))));    // Serenitatis
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(.42, .12)) / vec2(.22, .2))));     // Tranquillitatis
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(.76, .28)) / vec2(.1, .14))));     // Crisium
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(.68, -.08)) / vec2(.13, .19))));   // Fecunditatis
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(.47, -.3)) / vec2(.1, .1))));      // Nectaris
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(-.16, -.38)) / vec2(.22, .18))));  // Nubium
      seas = max(seas, 1. - smoothstep(.75, 1.1, length((mq - vec2(-.55, -.42)) / vec2(.12, .12))));  // Humorum
      moon *= 1. - .34 * seas;
    }
    moon *= mix(.008, 1., smoothstep(-.07, .07, along + hPhase.w * sqrt(max(0., 1. - max(0., m2 - along * along)))));
    #ifdef THERMAL
      color = vec3(hSunDisc.r * disc + hMoonDisc.r * moon);
    #else
      vec3 through = sunThrough(hAlt, dot(hCam, hSunDir) / (RE + hAlt));
      color = hSunDisc.rgb * through / max(lum(through), 1e-4) * disc;
      if (moon > 0.) { vec3 past = sunThrough(hAlt, dot(hCam, hMoonDir) / (RE + hAlt)); color += hMoonDisc.rgb * past / max(lum(past), 1e-4) * moon; }
      #ifdef STARS
        // the Milky Way: the galaxy's own light where the catalogue's outlines put it, when the sky is dark enough
        vec3 gq = hGal * d;
        float gb = asin(clamp(gq.z, -1., 1.)) / ${f(0.41887902)};
        if (abs(gb) < 1.) { float glow = texture2D(hMilkyMap, vec2(atan(gq.y, gq.x) / 6.2831853 + 1., gb * .5 + .5)).r; color += hMilky * glow * (.35 + .65 * glow) * (1. - smoothstep(.8, 1., abs(gb))); }
      #endif
    #endif
  }
  #endif
  #ifdef FIELD_BACKGROUND
    gl_FragColor = vec4(clamp(color,vec3(0.),vec3(16300.)),ground ? s0*.001 : 0.);
    fieldCountry = vec4(countryC,lit);
    fieldWeights = vec4(fade,graze,sheetBlend,urbanJoin);
    fieldAir = air;
  #else
  #ifndef THERMAL
    // the air between the camera and what stands behind everything here: the Earth where the look comes down on it, or all of the sky
    float lookUp = b / length(hCam), sunUp = dot(hCam, hSunDir) / length(hCam), cosS = dot(d, hSunDir);
    vec4 skyAir = texture2D(hSkyAir, vUv);
    vec3 farLight = skyAir.rgb, farThrough = vec3(skyAir.a);
    if (ground) wfAerial(hAlt, lookUp, cosS, sunUp, s0, farLight, farThrough);
    if (ground) { farLight = cleaned(farLight, lookUp); farThrough = balanced(farThrough); }
  #endif
  #ifdef WORLD
    vec4 scene = texture2D(hScene, vUv);
    // A saturated multisample can resolve to half the float16 maximum.
    // It is a light on the ground, distinct from the sun in the sky.
    // Bound it before night gain and preserve the surface coverage.
    if (any(isnan(scene.rgb)) || any(isinf(scene.rgb))) scene.rgb = vec3(0.);
    scene.rgb = clamp(scene.rgb, vec3(0.), vec3(64.));
    // Both coverage and the high part of the distance use multiples
    // of four. A quarter-covered fragment then survives the multisample
    // resolve without rounding either one off by a whole byte. On a
    // broad river that error used to hide isolated pixels of water.
    float thing = min(1., mask.r * (255. / ${COVERAGE_MAX}.));
    float objectRange = exp2(dot(mask.gb, vec2(1., 1. / ${RANGE_STEPS}.)) * 20. / max(mask.r, .02));
    #ifdef RELIEF
      // (what stands behind high ground is hidden by it: a town beyond a ridge is not drawn over the ridge)
      if (ground && thing > 0. && objectRange > max(s0 * 1.04 + 60., 450. * (1. - smoothstep(160., 400., hAlt)))) { thing = 0.; scene = vec4(0.); mask = vec4(0.); }
    #endif
    // (the world's frame holds what was drawn into it already weighted by how much of the pixel it covers)
    // In a free look the world's own sheet of country is drawn as the country beyond it is: the same fields, woods and
    // roads of the same place, in the same tones. The sheet still says where the land is (its coast is the world's)
    // and carries the shadows; what stands on it, and any scene's own ground, is the world's as ever.
    #ifdef THERMAL
      // A thermal camera low over an airfield sets its level and gain by what fills its picture, which is warm ground:
      // that goes to the middle of the scale and what is warmer or cooler than it is spread either side, so that
      // pavement, grass, roofs, engines and lamps stand apart. (From height the frame is left as the ground picture has it.)
      // What stands on the field is not black against the sky: sun-warmed by day, cool but not cold by night.
      // The frame is already coverage-weighted. A hard lower limit
      // would put the pavement, fuselage and foliage at the same grey.
      vec3 mid = mix(.39,.683,hDay) * scene.rgb + .021 * scene.a;
      mid += hLevel.y * max(vec3(0.),scene.rgb - hLevel.x * scene.a);
      scene.rgb = mix(scene.rgb,mid,hLevel.z);
    #else
      // (at night a lamp is far brighter than the frame that drew it could say: enough for the lens to bloom it a little)
      if (scene.a > .1 && hAlt < 3200.) scene.rgb *= mix(wfContact(vUv), 1., smoothstep(1500., 3200., hAlt));
      scene.rgb += max(scene.rgb - .75 * scene.a, 0.) * 4.15 * hDay;
      // Keep the colour of the actual light source. The unlit side of
      // a building still loses its colour as the lens opens up.
      lit = max(lit, smoothstep(.012,.115,lum(scene.rgb)));
    #endif
    // (the world's frame is lit and exposed as the ground picture is: what the glass does for the dusk and the night
    // is not done to it a second time, or a floodlit apron burns out)
    // The background shadow is measured where a ray lands, often
    // kilometres beyond a nearby hangar. Near objects are already lit
    // by the local sky. Apply its distant variation only on the sheet
    // itself or where its receiver is close to the sampled ground.
    float sameSurface = ground ? 1. - smoothstep(170.,1250.,abs(s0-objectRange)) : 0.;
    #ifdef SURVEY
      if (ground) sameSurface = max(sameSurface, 1. - smoothstep(.3, .6, abs(s0 - objectRange) / s0));
    #endif
    float atSurface = mix(1.,sameSurface*smoothstep(160.,880.,objectRange),thing);
    vec3 sheetC = scene.rgb / hExpo * mix(1.,mix(.5,1.,second.r),atSurface);
    #ifndef THERMAL
      // Alpha counts the terrain samples that passed the very same
      // multisample depth test as the objects in the other channels.
      if (ground && mask.a > 0.) sheetC = mix(sheetC, countryC * scene.a, mask.a * sheetBlend);
    #endif
    vec3 own = mix(sheetC, color * scene.a, graze * (1. - thing));
    own = mix(color * scene.a, own, urbanJoin);
    // Mesh colour already includes multisample coverage. Where both
    // ground and a backdrop share the pixel, together they hide the sky.
    float visible = ground ? mix(1.-fade,1.,thing) : (mask.a>0. ? 1. : thing);
    #ifdef THERMAL
      color = mix(color, color * (1. - scene.a) + own, visible);
    #else
      // each by the air as far as itself
      vec3 nearLight = farLight, nearThrough = farThrough;
      if (thing > 0. || !ground) {
        wfAerial(hAlt, lookUp, cosS, sunUp, thing > 0. ? objectRange : sqrt(max(hC0, 1.)), nearLight, nearThrough);
        nearLight = cleaned(nearLight, lookUp); nearThrough = balanced(nearThrough);
        if (ground) { nearLight = mix(farLight, nearLight, thing); nearThrough = mix(farThrough, nearThrough, thing); }
      }
      color = color * farThrough + farLight;
      color = mix(color, color * (1. - scene.a) + own * nearThrough + nearLight * scene.a, visible);
    #endif
  #elif !defined(THERMAL)
    color = color * farThrough + farLight;
  #endif
  // What stands in the world above the horizon (an aircraft on the apron, a hangar, a tower) hides the sky behind
  // it, and is veiled by the air as far as itself and no farther: not by the whole sky's light, which would wipe it out.
  float veil = 1.;
  #ifdef WORLD
    float wetPath = 0.;
    float dryPath = 0., surfaceHaze = 0.;
    if (thing > 0.) {
      vec2 rho = airAt(hAlt);
      float sigma = dot(BR, vec3(.3333)) * rho.x + 1.1 * hMie * rho.y;
      float nearPath = 1. - exp(-objectRange * sigma);
      // The low camera can see the same aircraft on both sides of the
      // horizon. Only the path up to its surface should contribute haze.
      float fullPath = ground ? max(.00001, 1. - exp(-max(0., s0) * sigma)) : 1.;
      // The range pass draws a solid silhouette even across moving
      // propellers and tinted canopies. Keep the sky visible through
      // their translucent pixels, including gaps between leaves.
      veil = mix(1., min(1., nearPath / fullPath), min(thing, scene.a));
      // A local ridge can cut off the ray well before the regional
      // skyline. Scaling the whole sky by distance still projects clouds
      // behind that ridge onto its face. Below the dry cloud base only
      // the short stretch of clear air in front of the ridge contributes.
      float faceAlt = altAt(b,objectRange);
      float foreground = ground ? smoothstep(250.,2400.,s0-objectRange) : 1.;
      dryPath = min(thing,scene.a) * foreground * smoothstep(40.,160.,faceAlt)
        * (1.-smoothstep(${f(BASE-220)},${f(BASE)},max(hAlt,faceAlt)))
        * (1.-smoothstep(.0,.4,max(hScud.x,hScud.z)));
      surfaceHaze = nearPath;
      // An opaque rain shaft can lie kilometres in front of a hillside.
      // As the path to the visible face lengthens, use the integrated
      // atmosphere for both scene objects and the regional terrain.
      if (hScud.x > .001 && air.a > .8) {
        wetPath = hScud.x * smoothstep(.80,.99,air.a) *
          (1.-exp(-max(0.,objectRange-220.)*(.00013+.00043*hScud.z)));
        veil = mix(veil,1.,wetPath);
      }
    }
  #endif
  vec3 beforeAir = color;
  #if defined(WORLD) && !defined(THERMAL)
    veil *= 1. - dryPath;                     // (what is under the dry base has no cloud before it)
  #endif
  color = color * (1. - air.a * veil) + air.rgb * veil;
  #ifdef WORLD
    #ifdef THERMAL
      color = mix(color,mix(beforeAir,vec3(.30),surfaceHaze),dryPath);
    #endif
    // The atmospheric march stops at the regional height grid. A hand-built
    // mountain can stand well in front of it. Finish the short path against
    // the visible face, using its actual altitude and range. Broken cloud
    // catches on the windward shoulder and thins toward the valley floor.
    if (thing > .001 && hScud.x > .001 && hAlt < 1660. && objectRange < 34000.) {
      float crest = altAt(b,objectRange);
      float nearby = (1.-wetPath)*min(thing,scene.a)*(1.-smoothstep(1120.,1660.,hAlt))*
        (1.-smoothstep(18600.,34000.,objectRange));
      // Under a wet deck a shallow ray to the horizon may contain
      // kilometres of rain *behind* the object. Integrate only to the
      // first surface, including just below horizontal.
      #ifndef THERMAL
        float shortRay = (1.-smoothstep(650.,1090.,hAlt))*(1.-smoothstep(.04,.31,abs(b)/RE));
        float film = 1.-exp(-max(0.,objectRange-45.)*(.000041+.000061*hScud.z));
        vec3 fog = mix(hCloudAmb,vec3(lum(hCloudAmb)),.46)*(.88+.08*max(dot(d,hSunDir),0.));
        fog *= mix(.34,1.,smoothstep(.002,.02,lum(hCloudAmb)));
        fog += hFlash * vec3(.075,.088,.11);
        color = mix(color,mix(beforeAir,fog,film),nearby*shortRay*hScud.x);
      #endif
      if (crest > 135. && crest < 1540.) {
        vec2 point = mapOf(hCam+d*objectRange) + hFoldsShift;
        float lod = log2(max(.1,objectRange*hPix));
        vec2 q = point + crest*vec2(.24,-.37);
        float roll = textureLod(hNoise,q/5300.,max(0.,lod-3.37)).r-.5;
        float folds = textureLod(hNoise,q.yx/1370.+roll*.19,max(0.,lod-1.42)).r-.5;
        float fringe = textureLod(hNoise,(q+crest*vec2(.26,.42))/347.+.09*folds,max(.5,lod+.6)).r-.5;
        float swirl = 345.*roll+168.*folds+74.*fringe;
        float bottom = hScud.y+swirl;
        float depth = smoothstep(bottom-135.,bottom+108.,crest);
        // A nearby wing or mast should remain legible. A distant wooded
        // crest may disappear entirely. More humid air increases opacity.
        float path = 1.-exp(-max(0.,objectRange-72.)*(.00053+.00061*hScud.z));
        float bank = depth*hScud.x*path*smoothstep(135.,365.,crest)*
          (1.-smoothstep(1120.,1540.,crest));
        #ifdef THERMAL
          vec3 mist = vec3(.198-.017*roll);
        #else
          vec3 mist = mix(hCloudAmb,vec3(lum(hCloudAmb)),.53);
          mist *= (.75+.23*roll+.16*folds+.07*fringe+.14*smoothstep(400.,1100.,crest))*
            mix(.32,1.,smoothstep(.002,.02,lum(hCloudAmb)));
          mist += vec3(.074,.086,.11)*hFlash;
        #endif
        color = mix(color,mist,bank*nearby);
      }
    }
  #endif
  #ifndef THERMAL
    // Rain between the camera and everything else: a few kilometres of it close the view with its own grey, land, hangars
    // and the foot of the sky alike.
    if (hScud.z > .01 && hAlt < 1300.) {
      float reach = ground ? s0 : max(0., 1250. - hAlt) / max(lookUp, .02);
      #ifdef WORLD
        reach = mix(reach, min(reach, objectRange), min(thing, scene.a));
      #endif
      float veiled = (1. - exp(-reach * (.00003 + .00024 * hScud.z))) * smoothstep(.01, .2, hScud.z) * (1. - smoothstep(1000., 1300., hAlt));
      color = mix(color, vec3(lum(hCloudAmb)) * vec3(.8, .83, .86) + .3 * hFlash * vec3(.10, .115, .15), veiled);
    }
    // Return stroke seen under the deck. The cloud hides the channel
    // from above. Its own scattered light is visible from either side.
    if (hFlash > .001 && hAlt < 1300.) {
      float end = ground ? s0 : 900000.;
      #ifdef WORLD
        if (thing > .45 && scene.a > .35) end = min(end,objectRange);
      #endif
      float bolt = filament(d,end) * (1.-smoothstep(1060.,1300.,hAlt));
      color += vec3(.71,.83,1.) * (2.1 * hFlash * bolt / sqrt(hExpo));
    }
    // Rain falling past the camera, where it rains on it: streaks close to the glass, leaning with the wind, each
    // gone in a moment. They are grey: they take a little of what is behind them and are a little lit themselves.
    if (hRainFall > 0.) {
      // Work in square pixels in the plane of the lens. Tilt the
      // streaks with the projected wind. Near the vanishing point
      // (especially straight down in calm air) they shorten to points.
      vec2 centred = (vUv-.5)*vec2(hTan.x/hTan.y,1.);
      float speed = length(hRainVector.xy);
      vec2 fallDir = speed > .02 ? hRainVector.xy/speed : vec2(0.,-1.);
      float stretch = mix(.14,1.08,smoothstep(.1,12.,speed));
      vec2 ru = vec2(dot(centred,vec2(-fallDir.y,fallDir.x)), -dot(centred,fallDir)/stretch);
      float streak = 0.;
      for (int i = 0; i < 3; i++) {
        float across = ru.x * (94. + 57. * float(i)), col = floor(across), fx = fract(across), h1 = fract(sin(col * (12.9898 + 3.7 * float(i))) * 43758.5453), h2 = fract(h1 * 91.7);
        float fall = fract(ru.y * (2.1 + 1.45 * h2) + hClock * (3.1 + 2.7 * h2) + 7. * h1), thin = .1 + .25 * h2;
        streak += step(.55, h2) * smoothstep(0., .03, fall) * (1. - smoothstep(.05 + .1 * h1, .09 + .14 * h1, fall)) * smoothstep(0., thin * .5, fx) * (1. - smoothstep(thin * .5, thin, fx)) * (.6 - .15 * float(i));
      }
      color = mix(color, vec3(lum(color)) * .92 + hHorizon * .245 + vec3(.006,.007,.009)/hExpo, hRainFall * min(streak, 1.) * .55);
      color = mix(color, vec3(lum(color)) * .96 + hHorizon * .08, hRainFall * .25);
    }
  #endif
  #ifndef THERMAL
    // (a camera opened up for the night has little colour left in what it sees)
    color = mix(color, vec3(lum(color)), .52 * hDay * (1. - .96 * lit * smoothstep(.00038, .0023, lum(color))));
  #endif
  // Four adjacent samples feed one bloom texel. A single non-finite
  // value here would taint the wide lens blur and black out the feed.
  // Keep headroom for all four highlights even on half-float targets.
  vec3 exposed = color * hExpo;
  #ifndef THERMAL
    // Graduated daylight response above the field. Retain the shape
    // of bright cloud banks and the distant slope through forward haze.
    // Use the ray and sun elevation so panning cannot pump exposure.
    float dayGlass=smoothstep(.035,.29,sunUp)*smoothstep(100.,650.,hAlt);
    float brightSky=smoothstep(-.20,.15,lookUp);
    float shoulder=max(0.,lum(exposed)-.31);
    float compression=dayGlass*(.16+.51*brightSky)*shoulder/(.39+shoulder);
    exposed*=1.-compression*vec3(1.06,1.,.91);
    exposed *= 1. + .13 * dehaze(lookUp);     // (and the middle of the scale is given back, as in the target's picture)
  #endif
  if (any(isnan(exposed)) || any(isinf(exposed))) exposed = vec3(0.);
  gl_FragColor = vec4(clamp(exposed, vec3(0.), vec3(16300.)), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // (only where this pass writes the picture itself: a frame the lens still has to bloom is printed after it)
  #if defined(TONE_MAPPING) && !defined(THERMAL)
    gl_FragColor.rgb = wfDetector(wfPrint(gl_FragColor.rgb), gl_FragCoord.xy + hGrit.xy, hGrit.z);
  #endif
  #endif
}`;

// ---------------------------------------------------------------------------------------------- the horizon view
// `tile` is the cloud tile (sensor-view.js), `layers` its three sizes, `atmosphere` the ground picture's own layer:
// its uniforms are the mask's, and it is asked to bring them up to date for the ground round the aircraft.
export function createHorizon(renderer, tile, layers, atmosphere, coast) {
  const half = THREE.DataUtils.toHalfFloat;
  const farData = new Uint16Array(FAR_NODES * FAR_NODES * 4), farMap = new THREE.DataTexture(farData, FAR_NODES, FAR_NODES, THREE.RGBAFormat, THREE.HalfFloatType);
  farMap.magFilter = farMap.minFilter = THREE.LinearFilter; farMap.wrapS = farMap.wrapT = THREE.ClampToEdgeWrapping;
  let farKey = '', farMost = 0, farTop = 0, landKey = '', landMap = null;
  const noise = new THREE.DataTexture(tile.texture.image.data, tile.texture.image.width, tile.texture.image.height, THREE.RedFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = noise.needsUpdate = true;
  const air = new THREE.WebGLRenderTarget(8, 8, {count: 3, type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  // Use the same coverage for the colour and the distance mask, especially
  // on foliage and narrow silhouettes seen against a bright sky.
  const scene = new THREE.WebGLRenderTarget(8, 8, {type: THREE.HalfFloatType, depthBuffer: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  const things = new THREE.WebGLRenderTarget(8, 8, {depthBuffer: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  // What in the world's frame is a thing standing in it, and how far off it stands (red: a thing; green: its distance,
  // on a scale of doublings out to a thousand kilometres), for the glass to veil it by its own distance.
  // Interpolate positions before measuring range. A large triangle can pass
  // under the lens even when all three corners are far beyond the runway.
  const white = new THREE.ShaderMaterial({uniforms: {wfCurve: {value: CURVE}, wfLeafMap: leafMap, wfCanopyWind: canopyWind},
    vertexShader: '#include <common>\nvarying vec3 vEyePoint;\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\nvEyePoint = mvPosition.xyz; }',
    fragmentShader: /* glsl */ `
      varying vec3 vEyePoint;
      void main() {
        ${rangeFragment}
      }`, toneMapped: false, side: THREE.DoubleSide});
  // Let the air behind a tree show through the same holes as in its colour
  // image. Otherwise a transparent corner of a branch hides the distance
  // of a road, a wall, or the sky behind it. Ordinary objects don't need
  // the extra texture or varying. A negative UV marks non-trees.
  white.defaultAttributeValues.wfLeafUV = [-1, -1];
  white.defaultAttributeValues.wfStep = [0];
  white.defaultAttributeValues.wfStride = [0, 0];
  white.onBeforeCompile = shader => {
    if (!shader.instancing) return;
    const uv = 'varying vec2 vLeafUV;\n';
    shader.vertexShader = uv + `
      ${branchMotion}
      attribute vec2 wfLeafUV, wfStride;
      attribute float wfStep;
      ${pedestrianPose}
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vLeafUV = leafSpecies(wfLeafUV);
      if (wfLeafUV.x >= 0.) bendTree(transformed);
      if (wfStride.y > 0.) {
        vec3 n = vec3(0.);
        posePedestrian(transformed, n, wfStep, wfStride.x, wfStride.y);
      }`);
    shader.fragmentShader = uv + 'uniform sampler2D wfLeafMap;\n' + leafCover +
      shader.fragmentShader.replace('void main() {', `
        void main() {
          if (vLeafUV.x >= 0.) {
            if (texture2D(wfLeafMap, vLeafUV).a * leafCover(vLeafUV) < ${leafCut}) discard;
          }`);
  };
  const u = {...atmosphere.uniforms, ...skyUniforms, ...contactUniforms(scene)};
  u.hSunL = u.wfSunE; u.hMie = u.wfHaze;
  u.hGrit = {value: new THREE.Vector3()};
  u.hFolds = {value: cloudVolume()};
  u.hFoldsShift = {value: new THREE.Vector2()};
  u.hScud = {value: new THREE.Vector3()};
  for (const key of ['hCam', 'hRight', 'hUp', 'hFwd', 'hSunDir', 'hCloudAmb', 'hSkyE', 'hZenith', 'hHorizon', 'hDeep']) u[key] = {value: new THREE.Vector3()};
  u.hSunDisc = {value: new THREE.Vector4(0, 0, 0, 1)}; u.hCaps = {value: 0};
  u.hWaves = {value: seaBands.map(() => new THREE.Vector4())};
  u.hSurfaceUV = {value: new THREE.Vector4()};
  for (const key of ['hTan', 'hCentre', 'hSunMap', 'hStrike', 'hSeaAt', 'hAirCell', 'hWind']) u[key] = {value: new THREE.Vector2()};
  for (const key of ['hC0', 'hPix', 'hAlt', 'hTop', 'hFlash', 'hNight', 'hRough', 'hExpo', 'hDay', 'hClock', 'hRainFall', 'hUnder', 'hCountry', 'hLights', 'hReliefTop']) u[key] = {value: 0};
  u.hFarBox = {value: new THREE.Vector4()}; u.hNear = {value: new THREE.Vector4()}; u.hVeil = {value: new THREE.Vector4()};
  u.hMoonDisc = {value: new THREE.Vector4(0, 0, 0, 1)}; u.hPhase = {value: new THREE.Vector4(1, 0, 0, 1)}; u.hMoonDir = {value: new THREE.Vector3(0, -1, 0)}; u.hMoonUp = {value: new THREE.Vector3(0, 0, 1)};
  u.hMilky = {value: new THREE.Vector3()}; u.hLevel = {value: new THREE.Vector3(.5, 1, 0)}; u.hGal = {value: new THREE.Matrix3()}; u.hSky = {value: new THREE.Matrix3()}; u.hStar = {value: new THREE.Vector3()};
  // the Milky Way's picture, and the stars and planets as points (the planets are the last five, placed for the hour)
  const galaxy = milkyWay(), milkyMap = new THREE.DataTexture(Uint8Array.from(galaxy.cells, v => v * 17), galaxy.width, galaxy.height, THREE.RedFormat);
  milkyMap.magFilter = milkyMap.minFilter = THREE.LinearFilter; milkyMap.wrapS = THREE.RepeatWrapping; milkyMap.wrapT = THREE.ClampToEdgeWrapping; milkyMap.needsUpdate = true;
  u.hMilkyMap = {value: milkyMap};
  const sky = starCatalogue(), WANDERERS = 5, starAt = new Float32Array(3 * (sky.count + WANDERERS)), starTone = new Float32Array(4 * (sky.count + WANDERERS));
  starAt.set(sky.unit);
  for (let i = 0; i < sky.count; i++) starTone.set([...tintOf(sky.bv[i]), sky.mag[i]], 4 * i);
  const starShape = new THREE.BufferGeometry();
  starShape.setAttribute('position', new THREE.BufferAttribute(starAt, 3)); starShape.setAttribute('tone', new THREE.BufferAttribute(starTone, 4));
  let wanderKey = null;
  u.hFar = {value: farMap}; u.hLand = {value: null}; u.hNoise = {value: noise};
  u.hGroundGrain = {value: seaTiles().grain};
  u.wfCanopyMap = canopyUniform();
  u.hSantaRita = {value: new THREE.Vector2()};
  u.hLaneGrid = {value: new THREE.Vector4()};
  u.hWayRange = {value: new THREE.Vector3()};
  Object.assign(u, coast);
  u.hWindow = {value: 0};
  u.hRainVector = {value: new THREE.Vector3()};
  u.hChannel = {value: Array.from({length: CHANNEL_POINTS}, () => new THREE.Vector4())};
  u.hDischarge = {value: new THREE.Vector3()};
  u.hPlain = {value: new THREE.Vector4()};
  u.hWash = {value: new THREE.Vector2(2e7, 2e7)};
  u.hMetroCut = {value: new THREE.Vector2()};
  u.hPeaks = {value: null}; u.hRegion = {value: null}; u.hRegBox = {value: new THREE.Vector4(0, 0, 1, 1)}; u.hMetro = {value: new THREE.Vector4(1, 1, -1, -1)};
  u.hClaims = {value: Array.from({length: 4}, () => new THREE.Vector4(1, 1, -1, -1))}; u.hLandLight = {value: new THREE.Vector4(.42, .58, .88, 1)};
  u.hCores = {value: Array.from({length: 12}, () => new THREE.Vector3())}; u.hFieldA = {value: Array.from({length: 4}, () => new THREE.Vector4())}; u.hWays = {value: Array.from({length: 24}, () => new THREE.Vector4())}; u.hFieldB = {value: Array.from({length: 4}, () => new THREE.Vector4())};
  let worksKey = '', regionNow = null;
  u.hAir = {value: air.textures[0]}; u.hAir2 = {value: air.textures[1]}; u.hSkyAir = {value: air.textures[2]}; u.hScene = {value: scene.texture}; u.hMask = {value: things.texture};
  const plane = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const airMesh = new THREE.Mesh(plane), glassMesh = new THREE.Mesh(plane), airScene = new THREE.Scene(), glassScene = new THREE.Scene();
  airMesh.frustumCulled = glassMesh.frustumCulled = false; airScene.add(airMesh); glassScene.add(glassMesh);
  const starPoints = new THREE.Points(starShape, new THREE.ShaderMaterial({uniforms: u, vertexShader: starVertex, fragmentShader: starFragment, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, toneMapped: true}));
  starPoints.frustumCulled = false; starPoints.renderOrder = 1; starPoints.visible = false; glassScene.add(starPoints);
  const made = new Map();
  // the lens's own frames and passes
  const frameOf = () => new THREE.WebGLRenderTarget(8, 8, {type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  const hdr = frameOf(), spread = [0, 1, 2].map(() => [frameOf(), frameOf()]);
  // Allocate only when the unrecordable FIELD camera actually uses it.
  let background;
  const farMesh=new THREE.Mesh(plane), farScene=new THREE.Scene();
  farMesh.frustumCulled=false;
  farScene.add(farMesh);
  const lens = {hGrit: {value: new THREE.Vector4()}, hSource: {value: null}, hStep: {value: new THREE.Vector2()}, hPicture: {value: hdr.texture}, hNear: {value: spread[0][0].texture}, hWide: {value: spread[1][0].texture}, hVeil: {value: spread[2][0].texture}};
  const post = (source, toneMapped = false) => new THREE.ShaderMaterial({uniforms: lens, vertexShader: quad, fragmentShader: 'uniform sampler2D hSource, hPicture, hNear, hWide, hVeil; uniform vec2 hStep; uniform vec4 hGrit; varying vec2 vUv;\n' + printGLSL + source, depthTest: false, depthWrite: false, toneMapped});
  const four = 'texture2D(hSource, vUv + hStep * vec2(-1., -1.)).rgb + texture2D(hSource, vUv + hStep * vec2(1., -1.)).rgb + texture2D(hSource, vUv + hStep * vec2(-1., 1.)).rgb + texture2D(hSource, vUv + hStep * vec2(1., 1.)).rgb';
  // what of the picture is brighter than white, by how much
  const excess = post(`void main() { vec3 c = .25 * (${four}); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * (max(0., l - 1.15) / max(l, 1e-4)), 1.); }`);
  const shrink = post(`void main() { gl_FragColor = vec4(.25 * (${four}), 1.); }`);
  const blur = post('void main() { vec3 c = .227 * texture2D(hSource, vUv).rgb; c += .1945 * (texture2D(hSource, vUv + hStep).rgb + texture2D(hSource, vUv - hStep).rgb) + .1216 * (texture2D(hSource, vUv + 2. * hStep).rgb + texture2D(hSource, vUv - 2. * hStep).rgb) + .054 * (texture2D(hSource, vUv + 3. * hStep).rgb + texture2D(hSource, vUv - 3. * hStep).rgb) + .0162 * (texture2D(hSource, vUv + 4. * hStep).rgb + texture2D(hSource, vUv - 4. * hStep).rgb); gl_FragColor = vec4(c, 1.); }');
  const sum = post('void main() { gl_FragColor = vec4(texture2D(hPicture, vUv).rgb + .055 * texture2D(hNear, vUv).rgb + .05 * texture2D(hWide, vUv).rgb + .1 * texture2D(hVeil, vUv).rgb, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nif (hGrit.w > .5) gl_FragColor.rgb = wfDetector(wfPrint(gl_FragColor.rgb), gl_FragCoord.xy + hGrit.xy, hGrit.z);\n}', true);
  const postMesh = new THREE.Mesh(plane), postScene = new THREE.Scene();
  postMesh.frustumCulled = false; postScene.add(postMesh);
  const material = (kind, needs, source) => {
    const key = kind + JSON.stringify(needs);
    let m = made.get(key);
    if (!m) made.set(key, m = new THREE.ShaderMaterial({uniforms: u, vertexShader: quad, fragmentShader: source(needs), depthTest: false, depthWrite: false, toneMapped: kind === 'glass'}));
    return m;
  };

  // Bring everything that does not depend on the picture's size up to date: the far field, the land, the camera,
  // the light. `near` is what atmosphere.update() returned for the ground round the aircraft (its `needs`), `wx`
  // the conditions there. Returns the camera's geometry and what the shaders were compiled for.
  function prepare({world, frame, view, t, size, near, wx, light, anchor, centre, ground, chart, claims = [], level = null, metro = [], surveyed = false}) {
    // 2 enables the short-fetch water check in a tidal scene.
    u.hWindow.value = chart ? ground?.tidal ? 2 : 1 : 0;
    u.hPlain.value.set(level?.x ?? 0, level?.z ?? 0, level?.ground.levelRadius ?? 0,
      level?.entry?.pir?.base === 'BASA' ? 1 : 0);
    // Treat adjoining urban sheets as one city. Do not fade away a
    // row of buildings on an avenue which continues onto the next sheet.
    const bounds = u.hMetro.value, inner = u.hMetroCut.value;
    inner.set(-1e7,-1e7);
    bounds.set(1,1,-1,-1);
    for (const district of metro) {
      const [x0,z0,x1,z1] = district.ground.lands[0].shape.bounds;
      const {x,z} = district;
      inner.x = Math.max(inner.x,x+x0);
      inner.y = Math.max(inner.y,z+z0);
      if (bounds.x > bounds.z) bounds.set(x+x0,z+z0,x+x1,z+z1);
      else bounds.set(Math.min(x+x0,bounds.x),Math.min(z+z0,bounds.y),
        Math.max(x+x1,bounds.z),Math.max(z+z1,bounds.w));
    }
    u.hClaims.value.forEach((v, i) => { const c = claims[i]; if (c) v.set(c[0], c[1], c[2], c[3]); else v.set(1, 1, -1, -1); });
    const free = view.free, thermal = view.mode === 'IR', g = gazeOf(frame, free, size.width / size.height);
    const flow = world.weather.flow;
    u.hFoldsShift.value.set(-flow.u * Math.cos(frame.lat * RAD), flow.v).multiplyScalar(METRES_PER_DEGREE * t / 3600);
    const far = farField(world, frame, t, view.cover ?? null);
    if (far.key !== farKey) {
      farKey = far.key; farMost = 0; farTop = 0;
      const values = far.values;
      for (let i = 0; i < values.length; i++) farData[i] = half(values[i]);
      for (let i = 0; i < values.length; i += 4) { farMost = Math.max(farMost, values[i]); if (values[i] > .12) farTop = Math.max(farTop, values[i + 3]); }
      farMap.needsUpdate = true;
    }
    u.hFarBox.value.fromArray(far.box);
    if (frame.id !== landKey) {
      landKey = frame.id; landMap?.dispose();
      u.hLaneGrid.value.fromArray(ruralGrid(frame).transform);
      landMap = new THREE.CanvasTexture(landChart(frame));
      landMap.magFilter = THREE.LinearFilter; landMap.minFilter = THREE.LinearMipmapLinearFilter; landMap.generateMipmaps = true; landMap.wrapS = landMap.wrapT = THREE.ClampToEdgeWrapping; landMap.flipY = false;
      u.hLand.value = landMap;
    }
    // the region's rule on this frame's map, and the cores and airfields nearest where the camera looks
    regionNow = regionTexture(frame, REGION_HALF);
    u.hSantaRita.value.set(regionNow.santaRita.x,regionNow.santaRita.z);
    u.hPeaks.value = regionNow.peaks; u.hRegion.value = regionNow.texture; u.hRegBox.value.fromArray(regionNow.box); { const at = toLocal(frame, free); regionNow.seen = reliefInSight(regionNow, at.x, at.z, free.alt); u.hReliefTop.value = regionNow.seen + 80; }
    { const key = [frame.id, Math.round(anchor.x / 15000), Math.round(anchor.z / 15000)].join('/');
      if (key !== worksKey) {
        worksKey = key;
        const works = nearbyWorks(frame, anchor);
        if (world.bases?.BASA) {
          const p = toLocal(frame, drawnBase('BASA'));
          u.hWash.value.fromArray(riverOrigin(p.x, p.z));
        }
        u.hCores.value.forEach((v, i) => { const c = works.cores[i]; if (c) v.set(c[0], c[1], c[2]); else v.set(0, 0, 0); });
        const slots = u.hWays.value, ways = nearbyWays(frame, anchor, slots.length + 1);
        const cutoff = ways[slots.length];
        let radius = 150000;
        if (cutoff) {
          const [x,z,a,b] = cutoff, dx = a-x, dz = b-z;
          const along = Math.max(0, Math.min(1, ((anchor.x-x)*dx + (anchor.z-z)*dz)/(dx*dx+dz*dz)));
          radius = Math.hypot(x+dx*along-anchor.x,z+dz*along-anchor.z);
        }
        u.hWayRange.value.set(anchor.x,anchor.z,Math.max(1,radius));
        slots.forEach((v,i) => {
          const w = ways[i];
          if (w) v.set(w[0] + (w[4] ? 1e7 : 0), w[1], w[2], w[3]);
          else v.set(0,0,0,0);
        });
        u.hFieldA.value.forEach((v, i) => { const f = works.fields[i]; if (f) { v.set(f[0], f[1], f[2], f[3]); u.hFieldB.value[i].set(f[4], f[5], 0, 0); } else u.hFieldB.value[i].set(0, 0, 0, 0); });
      } }
    u.hCam.value.copy(g.eye); u.hRight.value.copy(g.right); u.hUp.value.copy(g.top); u.hFwd.value.copy(g.fwd);
    u.hTan.value.set(g.tanX, g.tanY); u.hC0.value = g.c0; u.hAlt.value = free.alt; u.hPix.value = 2 * g.tanX / size.width;
    u.hCentre.value.set(centre.x, centre.z);
    // the sun where the aircraft is, as a direction of space
    // Well after dusk, with the sun's last light gone, the lamp of the picture is the moon if it is up.
    const ms = Date.parse(world.epoch) + t * 1000, s = wx.sun, moon = moonLocal(free.lat, free.lon, ms), moonlit = !thermal && s.y < -.24 && moon.y > -.04;
    const spaceOf = v => new THREE.Vector3().addScaledVector(g.east, v.x).addScaledVector(g.up, v.y).addScaledVector(g.north, -v.z).normalize();
    const lamp = moonlit ? moon : s, sunDir = spaceOf(lamp), moonDir = spaceOf(moon), sunTrue = spaceOf(s);
    // the Moon's own disc, wherever it is: where it stands, and which way across the sky the Sun that lights it lies
    u.hMoonDir.value.copy(moonDir);
    // (the sky's north across the Moon's face: its own north lies within a few degrees of it)
    { const T = skyTurn(free.lat, free.lon, ms), pole = new THREE.Vector3().addScaledVector(g.east, T[2]).addScaledVector(g.up, T[5]).addScaledVector(g.north, -T[8]);
      u.hMoonUp.value.copy(pole.addScaledVector(moonDir, -pole.dot(moonDir)).normalize()); }
    { const way = sunTrue.clone().addScaledVector(moonDir, -sunTrue.dot(moonDir)).normalize(); u.hPhase.value.set(way.x, way.y, way.z, Math.cos(moon.phase)); }
    u.hSunDir.value.copy(sunDir);
    const flatSun = Math.hypot(lamp.x, lamp.z) || 1;
    u.hSunMap.value.set(lamp.x / flatSun, lamp.z / flatSun);
    const day = wx.daylight ?? daylightAt(s.y), dusk = smooth(-.3, -.08, s.y);
    // (a camera balanced for daylight: the high sun's light, after the air, is white; the moon's is the sun's, far fainter)
    const power = moonlit ? .0036 * (.04 + .96 * moon.lit ** 1.5) : 1;
    u.wfSunE.value.set(...SUN_E).multiplyScalar(power);
    // more haze low down under thick weather and a slack humid sea; a little always
    const saturation = smooth(.41,.83,wx.local ?? 0);
    u.hScud.value.set(saturation,BASE-570*saturation-152*(wx.rain ?? 0),wx.rain ?? 0);
    if (thermal) u.wfHaze.value = 1.1e-5 * (1 + 1.6 * (wx.fog ?? 0));
    else {
      // The sky's light on the ground, on the cloud, and as the sea mirrors it, all from the one model (sky-model.js).
      const {sky, bounce, haze} = light, sunMu = lamp.y, at = mu => skyRadiance(5, mu, sunMu, mu * sunMu, haze).map(v => v * power);
      u.hSkyE.value.set(...sky);
      u.hCloudAmb.value.set(...sky.map((v, i) => (v + .6 * bounce[i]) / Math.PI));
      const grey = light.overcast, mean = sky.map(v => v / Math.PI);
      u.hZenith.value.set(...at(.8).map((v, i) => v + (mean[i] - v) * grey + .0004)); u.hHorizon.value.set(...at(.12).map((v, i) => v + (mean[i] - v) * grey + .0006));
    }
    u.hDeep.value.set(.006, .027, .058);
    // the detector's noise moves nine times a second; the FIELD look has no detector
    { const tick = Math.floor(t * 9); u.hGrit.value.set(tick * 37 % 256, tick * 19 % 256, view.fieldOnly ? 0 : 1); lens.hGrit.value.set(tick * 37 % 256, tick * 19 % 256, view.fieldOnly ? 0 : 1, thermal ? 0 : 1); }
    // the ground picture's own veil in a thermal band
    u.hVeil.value.set(.2, .2, .2, .31 * VEIL);
    // the disc: what the air leaves of it is the shader's to work out; where it stands on the horizon it is flattened by a fifth
    const rise = Math.asin(Math.max(-1, Math.min(1, lamp.y))) / RAD + horizonDip(free.alt);
    u.hSunDisc.value.set(1, .97, .92, 1 - .2 * (1 - smooth(0, 4, rise))).multiplyScalar(1);
    { const disc = moonlit || s.y <= -.09 ? 0 : thermal ? 900 : 1500, d4 = u.hSunDisc.value; d4.x *= disc; d4.y *= disc; d4.z *= disc; }
    // (the Moon by day is a pale thing no brighter than the sky round it; to a camera opened up for the night it is far
    // beyond what the picture holds; to a thermal camera a warm disc)
    const moonRise = Math.asin(Math.max(-1, Math.min(1, moon.y))) / RAD + horizonDip(free.alt), moonFill = .222 / ((2 * Math.atan(g.tanX) / RAD) * (2 * Math.atan(g.tanY) / RAD));
    // (a camera sets its exposure by the whole frame: the more of it the Moon fills, the less the Moon is burnt out)
    const moonPower = moonRise < -.6 ? 0 : thermal ? .9 : Math.min(.15 + 25.85 * (1 - dusk), Math.max(.025, .09 / moonFill / (1 + 43 * (1 - dusk))));
    u.hMoonDisc.value.set(moonPower, .98 * moonPower, .93 * moonPower, 1 - .2 * (1 - smooth(0, 4, moonRise)));
    u.hDay.value = thermal ? day : 1 - dusk;               // (to the thermal glass how warm the land is; to the stars how dark the sky)
    // the clock the sea's caps and the rain's streaks move by (a pure function of the watch's time)
    u.hClock.value = t % 3600;
    u.hCountry.value = countryAt(free.lat, free.lon);
    // (the lamps come on at dusk and thin a little after midnight by the place's own sun)
    { const late = 1 - .28 * smooth(.14, .26, -s.y) * smooth(-.1, .1, s.x); u.hLights.value = thermal ? 0 : lampFade(s.y) * late; }
    u.hLevel.value.set(GROUND_LEVEL, .94, 1 - smooth(800, 2500, free.alt));
    // rain on the camera: where it rains at the aircraft and the aircraft is under the cloud, not in or over it
    u.hRainFall.value = thermal ? 0 : Math.min(1, 1.6 * (wx.rain ?? 0)) * (1 - smooth(BASE - 250, BASE + 50, free.alt));
    // and how much of the sky over the aircraft is cloud, for the air beneath it
    // (only for a camera under the cloud: from above it the air beneath is the deck's to hide)
    u.hUnder.value = u.wfOvercast.value = .85 * smooth(.55, .95, wx.cover ?? 0) * (1 - smooth(BASE, BASE + 400, free.alt));
    if (u.hRainFall.value && wx.wind) {
      const motion = rainMotion(g, wx.wind);
      u.hRainVector.value.set(motion.right, motion.up, motion.ahead);
    }
    const blows = Math.max(1, wx.wind?.speed ?? 6.5);
    u.hRough.value = .003 + .00512 * blows;
    u.hCaps.value = Math.min(.08, 3.84e-6 * blows ** 3.41);
    wavePhases(frame, t, u.hWaves.value);
    surfaceUV(frame, u.hSurfaceUV.value);
    u.hSeaAt.value.set(-(t / 2250) % 1, 0);
    { const wl = Math.hypot(wx.wind?.x ?? 1, wx.wind?.z ?? 0) || 1; u.hWind.value.set((wx.wind?.x ?? 1) / wl, (wx.wind?.z ?? 0) / wl); }
    // a camera that sets its own exposure: the day as it is, the dusk and the night brought up
    u.hExpo.value = thermal ? 1 : light.exposure;
    u.hLandLight.value.set(u.hSkyE.value.x, u.hSkyE.value.y, u.hSkyE.value.z, 1);
    const lightning = !thermal && wx.lit && wx.flash > 0 && wx.strike;
    // Whether anything far brighter than the picture can hold may be in it, for the lens to bloom: the disc in or near
    // the frame, its glitter on the sea below it, a discharge at night.
    const off = Math.acos(Math.max(-1, Math.min(1, sunDir.dot(g.fwd)))) / RAD, corner = Math.atan(Math.hypot(g.tanX, g.tanY)) / RAD, up = rise > -.6;
    // (the glitter lies about where the sea would mirror the lamp: as far below level as the lamp is above it, on its
    // bearing, drawn out toward the horizon when the lamp is low)
    const mirror = sunDir.clone().addScaledVector(g.up, -2 * sunDir.dot(g.up)), glitter = Math.acos(Math.max(-1, Math.min(1, mirror.dot(g.fwd)))) / RAD;
    const moonOff = Math.acos(Math.max(-1, Math.min(1, moonDir.dot(g.fwd)))) / RAD;
    // (and a town's lamps, which the lens spreads into the glow a crew sees from far off)
    const bright = (!thermal && s.y < -.1 && regionNow.urban && townNear(free.lat, free.lon, 260)) || (!thermal && s.y < -.1 && free.alt < 4000 && !!ground) || (moonPower * u.hExpo.value > 1.2 && moonOff < corner + 8) || (up && off < corner + 10) || (up && !thermal && lamp.y > .01 && glitter < corner + 14 + 10 * (1 - smooth(.1, .5, lamp.y))) || !!lightning;
    u.hFlash.value = lightning ? wx.flash : 0;
    if (lightning) {
      const p = toLocal(frame, wx.strike);
      u.hStrike.value.set(p.x, p.z);
      u.hDischarge.value.copy(solid(p, BASE * .63)).sub(g.eye);
      if (free.alt < BASE + 150 && wx.strikeKm < 35.5) {
        const path = discharge(wx.seed, wx.strike, BASE);
        path.forEach(({x, y, z, gain}, i) => {
          const v = solid({x: p.x+x, z: p.z+z}, y).sub(g.eye);
          u.hChannel.value[i].set(v.x, v.y, v.z, gain);
        });
      } else u.hDischarge.value.set(0, -2e6, 0);
    }
    // what stands highest anywhere the picture can see
    const clouds = farMost >= .12 || !(near?.needs?.clear ?? true);
    const convects = farMost > .55;
    u.hTop.value = BASE + 900 + Math.max(farTop, .1) * TOPM * 1.09 + (convects ? 2200 : 0) + 200;
    u.hNear.value.set(anchor.x, anchor.z, ground ? ground.from : 0, ground ? ground.to : 0);
    const relief = regionNow.seen > 5 && !surveyed;
    const needs = {relief, low: free.alt < BASE + 300, pattern: near?.needs?.pattern ?? 1, mask: !!near && !(near.needs.clear), clouds, towers: clouds && (convects || BASE + 770 + .585 * farTop * TOPM > BASE + DECK - 200), rain: clouds && farMost > .62, thermal, lit: !thermal && (s.y > -.3 || moonlit), flash: !!lightning};
    airMesh.material = material('air', needs, n => airShader(layers, tile.mean, n));
    // The night sky: the turn from the catalogue's frame to space for this place and instant, the faintest star the
    // sky's own brightness leaves to the camera, and the planets where they are this ten minutes.
    const faint = thermal ? -9 : faintest(Math.asin(Math.max(-1, Math.min(1, s.y))) / RAD, moon, wx.fog ?? 0, free.alt);
    starPoints.visible = faint > -4.5;
    if (starPoints.visible) {
      const T = skyTurn(free.lat, free.lon, ms), E = g.east.toArray(), U = g.up.toArray(), N = g.north.toArray();
      const M = [0, 1, 2].flatMap(r => [0, 1, 2].map(c => E[r] * T[c] + U[r] * T[3 + c] - N[r] * T[6 + c]));
      u.hSky.value.set(...M);
      u.hGal.value.set(...[0, 1, 2].flatMap(r => [0, 1, 2].map(c => GALACTIC[3 * r] * M[3 * c] + GALACTIC[3 * r + 1] * M[3 * c + 1] + GALACTIC[3 * r + 2] * M[3 * c + 2])));
      u.hStar.value.set(faint, 2.7, .9);
      u.hMilky.value.set(.75, .83, 1).multiplyScalar(.13 * smooth(4.7, 5.8, faint) / u.hExpo.value);
      const key = Math.floor(ms / 600000);
      if (key !== wanderKey) {
        wanderKey = key;
        planets(key * 600000).forEach((p, i) => { starAt.set(p.unit, 3 * (sky.count + i)); starTone.set([...p.tint, p.mag], 4 * (sky.count + i)); });
        starShape.attributes.position.needsUpdate = starShape.attributes.tone.needsUpdate = true;
      }
    }
    const onRamp=view.fieldOnly && !thermal && free.agl<35;
    const options={thermal,world:true,stars:faint>4.7,relief,survey:surveyed};
    if (onRamp) {
      if (!background) {
        background=new THREE.WebGLRenderTarget(8,8,{count:4,type:THREE.HalfFloatType,depthBuffer:false,
          magFilter:THREE.LinearFilter,minFilter:THREE.LinearFilter});
        ['hFieldFar','hFieldCountry','hFieldWeights','hFieldAir'].forEach((name,i)=>{
          u[name]={value:background.textures[i]};
        });
      }
      farMesh.material=material('field',{...options,field:'background'},glassShader);
      options.field='resolve';
    }
    farMesh.visible=!!onRamp;
    glassMesh.material = material('glass',options,glassShader);
    return {gaze: g, needs, bright, moonlit, faint};
  }
  // Draw the air for a picture of this many samples, then (after the caller has drawn the world into scene() and
  // the things in it into things()) the glass onto the renderer's own canvas.
  let coverageSamples = 0;
  function drawAir(rw, rh, settled, fullWidth = rw, fullHeight = rh, detail = 1) {
    // Keep the same sample count through a change of live resolution.
    // Compiling a second pipeline mid-pan can cost more than the frame.
    coverageSamples = sceneSamples(renderer,fullWidth,fullHeight);
    const part = farMesh.visible ? (settled ? 4 : 7.5) : (settled ? 2.5 : 4) * (detail > .25 ? 1 : 1.35);
    const w = Math.max(96, Math.round(rw / part)), h = Math.max(72, Math.round(rh / part));
    if (air.width !== w || air.height !== h) air.setSize(w, h);
    u.hAirCell.value.set(1 / w, 1 / h);
    renderer.setRenderTarget(air); renderer.render(airScene, flat); renderer.setRenderTarget(null);
  }
  function fit(target, rw, rh) {
    // Use matching coverage for the scene and the range mask.
    if (target === scene || target === things) {
      const samples = coverageSamples;
      if (target.samples !== samples) {
        target.samples = samples;
        if (target.width === rw && target.height === rh) target.dispose();
      }
    }
    if (target.width !== rw || target.height !== rh) target.setSize(rw,rh);
    return target;
  }
  // Relinquish the large renderbuffers while using a plan-view sensor.
  // Keep compiled programs, the cloud volume and the weather tables.
  function release() {
    background?.setSize(1,1);
    if (scene.width <= 1) return;
    for (const target of [scene, things, air, hdr, ...spread.flat()]) target.setSize(1, 1);
  }
  // The lens. A camera never shows the sun as a disc on a clean sky: light far brighter than the picture can hold
  // spreads in the glass, tightly round its source, more faintly a long way from it, and as a veil over the whole
  // frame. The picture is drawn into a frame that can hold it, what is too bright is taken from it and spread at
  // three breadths, and the sum is what the sensor reads. Skipped when nothing that bright can be in the frame.
  function drawGlass(rw, rh, bright, camera, detail = 1) {
    focusContacts(u, camera, rh, detail);
    if (farMesh.visible) {
      // The high resolution pass still owns local buildings, ground,
      // coverage, weather, contact shadows and all foreground silhouettes.
      const divisor=rw>=1500 ? 2 : 3;
      renderer.setRenderTarget(fit(background,Math.ceil(rw/divisor),Math.ceil(rh/divisor)));
      renderer.render(farScene,flat);
    }
    u.hStar.value.y = 2.7 * Math.max(1, rh / 800);
    if (!bright) { renderer.setRenderTarget(null); renderer.render(glassScene, flat); return; }
    fit(hdr, rw, rh);
    renderer.setRenderTarget(hdr); renderer.render(glassScene, flat);
    const sizes = [[Math.max(32, rw >> 2), Math.max(20, rh >> 2)], [Math.max(16, rw >> 4), Math.max(10, rh >> 4)], [Math.max(8, rw >> 6), Math.max(6, rh >> 6)]];
    const pass = (material, source, target, dx = 0, dy = 0) => {
      lens.hSource.value = source.texture; lens.hStep.value.set(dx, dy);
      postMesh.material = material; renderer.setRenderTarget(target); renderer.render(postScene, flat);
    };
    let from = hdr;
    sizes.forEach(([w, h], i) => {
      const [a, b] = spread[i];
      fit(a, w, h); fit(b, w, h);
      // (four taps a texel and a half apart take in the sixteen texels under one of these)
      pass(i ? shrink : excess, from, a, 1 / from.width, 1 / from.height);
      for (let n = 0; n < (i === 2 ? 2 : 1); n++) { pass(blur, a, b, 1 / w, 0); pass(blur, b, a, 0, 1 / h); }
      from = a;
    });
    postMesh.material = sum; renderer.setRenderTarget(null); renderer.render(postScene, flat);
  }
  function dispose() {
    background?.dispose();
    for (const m of made.values()) m.dispose();
    u.hFolds.value.dispose(); farMap.dispose(); landMap?.dispose(); noise.dispose(); milkyMap.dispose(); starShape.dispose(); starPoints.material.dispose(); air.dispose(); scene.dispose(); things.dispose(); plane.dispose(); white.dispose();
    hdr.dispose(); for (const pair of spread) for (const f of pair) f.dispose(); for (const m of [excess, shrink, blur, sum]) m.dispose();
  }
  return {prepare, drawAir, drawGlass, release, scene: (rw, rh) => fit(scene, rw, rh), things: (rw, rh) => fit(things, rw, rh), white, uniforms: u, dispose};
}
export const _test = {airShader, glassShader, quad};

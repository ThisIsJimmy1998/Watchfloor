// The view from an aircraft's turret when its line of sight is lifted off the target: the Earth to the horizon,
// the sky, and the weather seen from the side.
//
// The picture of a target (sensor-view.js) is a picture of the ground: one frame of the world, flat, with the
// atmosphere as a sheet over it. Lifted to the horizon the same camera sees four hundred kilometres of a curved
// Earth and cloud standing up from it, and none of that can be a sheet. So a free look is drawn in three parts:
//
//   the air     one pass at a third of the picture's size: the sky's own light along every line of sight (Rayleigh
//               and Mie single scattering through an atmosphere that thins with height, the sun's light reddened
//               by the air it has crossed and cut off by the Earth's own shadow), and the cloud marched through
//               as a volume. The cloud is the picture's own: where the line of sight crosses the deck's height the
//               volume is solid exactly where the evidence rule's mask is (sensor-atmosphere.js gives its readers
//               and its lattices as they are), with a flat base, a top that follows the field (a cumulus field a
//               kilometre deep, towers and a cyclone's wall many), rain under what rains and lightning inside it.
//               Far off, where a pixel spans many clouds, the mask's own pattern averages into a layer whose
//               thickness is the field's cover; beyond the picture's lattice the field is read from a coarser
//               one that reaches the horizon.
//   the world   the scenes, the ships and (close in) the sea and the country of the ground picture, drawn as they
//               are by the same camera into a frame of their own, each lowered by the Earth's curve.
//   the glass   one pass over the picture: the Earth's surface to the horizon where the world's own ground does
//               not reach (the sea with the sun's glitter and the wind's texture, the map's land, cloud shadow),
//               the sun's disc and the stars, the world laid on it, and the air over everything.
//
// Everything is a function of the view, the watch time and the picture's size.
import * as THREE from 'three';
import {maskSource, ALT} from './sensor-atmosphere.js';
import {toLocal, toGeo} from './world-frame.js';
import {worldDensity} from './wide-weather.js';
import {densityFor, topOf, rainOf} from './weather-visuals.js';

export const EARTH = 6371008.8;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const BASE = 1150, DECK = 3000, TOPM = 11000;      // metres: the cloud base, the depth of the low deck's own band, the height `topOf` spans above it
export const FAR_NODES = 128, FAR_STEP = 11000, FAR_SECONDS = 300;   // the field to the horizon: nodes, metres between them, seconds between readings
const LAND_CELLS = 2048;
export const REACH = 150000;                             // metres: the picture's frame is anchored no farther than this ahead of the aircraft
export const LIMITS = {up: 14, down: -89.5, wide: 42};    // degrees: how far the line of sight lifts above level and drops, and the lens's widest field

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
  return toGeoAlong(free, free.yaw, Math.min(REACH, groundRange(free.alt, free.pitch)));
}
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
// near a coast the water is, for its shallows).
export function landChart(frame, rings = globalThis.CA_GEO?.land50 || []) {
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
  ctx.fillStyle = '#f00'; ctx.fill(path);
  ctx.filter = 'blur(5px)'; ctx.fillStyle = '#0f0'; ctx.fill(path); ctx.filter = 'none';
  return canvas;
}

// ------------------------------------------------------------------------------------------------------ shaders
const quad = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const f = v => Number.isInteger(v) ? v + '.' : String(v);
// What both passes know: the camera, the Earth, the air.
const common = /* glsl */`
uniform vec3 hCam, hRight, hUp, hFwd, hSunDir, hSunL, hAmb;
uniform vec2 hTan;
uniform float hC0, hMie, hPix, hAlt;
varying vec2 vUv;
const float RE = ${EARTH.toFixed(1)}, HR = 8000., HM = 1500.;
const vec3 BR = vec3(5.8e-6, 13.5e-6, 33.1e-6);
vec3 rayOf(vec2 uv) { return normalize(hFwd + (uv.x * 2. - 1.) * hTan.x * hRight + (uv.y * 2. - 1.) * hTan.y * hUp); }
// where a ray (b = camera . direction) crosses the sphere h metres above the sea: both crossings, nearest first
bool shell(float b, float h, out float t0, out float t1) {
  float disc = b * b - (hC0 - h * (2. * RE + h));
  if (disc < 0.) { t0 = t1 = -1.; return false; }
  float s = sqrt(disc); t0 = -b - s; t1 = -b + s;
  return true;
}
float altAt(float b, float t) { float e = hC0 + t * (2. * b + t); return e / (2. * RE) * (1. - e / (4. * RE * RE)); }
// a point of space as a place on the frame's map
vec2 mapOf(vec3 p) { vec2 q = p.xz / length(p); float s = dot(q, q); return q * RE * (1. + s * (.16666667 + s * .075)); }
vec2 airAt(float y) { return exp(-max(y, 0.) / vec2(HR, HM)); }
// the sun's light at a height where the sun stands at cosine mu from the zenith: what the air it has crossed leaves of it
vec3 sunThrough(float y, float mu) {
  vec2 rho = airAt(y) * vec2(HR, HM), col;
  if (mu >= 0.) col = rho / (mu + vec2(1. / 35.4, 1. / 81.7));
  else {
    // below level: the ray's lowest point decides, and under the sea's rim there is the Earth's shadow
    float low = (RE + y) * sqrt(max(0., 1. - mu * mu)) - RE;
    if (low < 0.) return vec3(0.);
    col = 2. * airAt(low) * vec2(HR * 35.4, HM * 81.7) - rho / (-mu + vec2(1. / 35.4, 1. / 81.7));
  }
  // (the ozone layer takes the orange out of a long slant: it is why a twilight sky is blue and not green)
  float slant = (1. - mu * mu) * (RE + y) * (RE + y) / ((RE + 22000.) * (RE + 22000.));
  return exp(-(BR * col.x + 1.1 * hMie * col.y + vec3(.65e-6, 1.88e-6, .085e-6) * 15000. * inversesqrt(max(1. - slant, .004))));
}
// the air between the camera and a point t metres along a ray, as columns of its two gases (the mean of a density
// that falls off with height, taken along a straight climb)
vec2 column(float y, float t) {
  vec2 a = airAt(hAlt), c = airAt(y), d = (hAlt - y) / vec2(HR, HM);
  return t * vec2(abs(d.x) < .02 ? a.x : (c.x - a.x) / d.x, abs(d.y) < .02 ? a.y : (c.y - a.y) / d.y);
}
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
`;

// The air and the cloud. 'mask' whether the picture's own cloud mask is read near at hand (false: the far field
// alone, a sky with no cloud close by), 'clouds' whether there is any cloud to march, 'towers' whether anything
// stands above the low deck, 'rain', 'thermal' an infrared picture, 'lit' a sun or a twilight to light it by.
const airShader = (layers, mean, {pattern = 1, mask = true, clouds = true, towers = true, rain = true, thermal = false, lit = true, flash = false}) => /* glsl */`
${mask ? '#define MASK' : ''}
${clouds ? '#define CLOUDS' : ''}
${towers ? '#define TOWERS' : ''}
${rain ? '#define RAIN' : ''}
${thermal ? '#define THERMAL' : ''}
${lit ? '#define LIT' : ''}
${flash ? '#define FLASH' : ''}
${maskSource(layers, mean, pattern)}
${common}
layout(location = 1) out highp vec4 hSecond;
uniform sampler2D hFar;
uniform vec4 hFarBox;
uniform vec2 hCentre, hSunMap, hStrike;
uniform float hTop, hFlash, hNight;
uniform vec3 hCloudAmb;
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
    float dt = tEnd / 10., cosS = dot(d, hSunDir);
    float pr = .0596831 * (1. + cosS * cosS), pm = .0795775 * .4224 / pow(1.5776 - 1.52 * cosS, 1.5) + .012;
    vec2 od = vec2(0.); scat = vec3(0.);
    for (int i = 0; i < 10; i++) {
      float t = (float(i) + .5) * dt, y = altAt(b, t);
      vec2 rho = airAt(y), mid = od + rho * dt * .5;
      vec3 T = exp(-(BR * mid.x + 1.1 * hMie * mid.y)), sunl = vec3(0.);
      #ifdef LIT
        sunl = sunThrough(y, dot(hCam + t * d, hSunDir) / (RE + y)) * hSunL;
      #endif
      scat += T * (sunl * (BR * rho.x * pr + hMie * rho.y * pm) + hAmb * (BR * rho.x + hMie * rho.y)) * dt;
      od += rho * dt;
    }
    trans = exp(-(BR * od.x + 1.1 * hMie * od.y));
  #endif
}

#ifdef CLOUDS
const float MASS = 97000., CELL0 = 30000., CELL1 = 42000., FINE = 9400., ROUND = 6.283185307 * RK;
// The cloud standing over a place of the map. 'a' how much of the place is under it (1 inside a cloud; between 0
// and 1 at an edge, and where the reading is too broad to hold single clouds); 'core' how deep inside one; 'top'
// how high the deck's own top stands there, metres; 'wet' how hard it rains; 'tall' how far a tower may stand
// over the deck there (0 where nothing convects) and 'field' what the towers are cut from.
// What a tower is cut at, by how far up it the height is (0 its foot, 1 its top): a trunk that narrows a little as
// it climbs, an anvil that spreads where it stops.
float towerAt(float h) { return .52 + .1 * smoothstep(0., .7, h) - .08 * smoothstep(.76, .9, h); }
struct Cloud { float a; float core; float top; float wet; float tall; float field; float foot; float edge; };
// 'y' is the height asked about (nothing is worked out for a height no cloud here reaches) and 'lod' the breadth
// of the reading, log2 metres. The mask is the picture's own everywhere: near the aircraft read with the picture's
// own lattices, beyond them with the field to the horizon, the same pattern on the same sheet of the world, so
// the far deck is the near one seen from farther off. Its top has the plan view's own masses and cells
// (sensor-atmosphere.js): masses of different height, cells with lanes between, drawn out along the wind.
// ('brief' 1: only the mask's edge is wanted; 2: that and what towers are cut from)
Cloud deckAt(vec2 m, float y, float lod, int brief) {
  Cloud k = Cloud(0., 0., BASE, 0., 0., 0., BASE, -1.);
  // A cloud is not a pillar: its sides roll in and out as they climb. The place is read a little aside by its height
  // (and not at all at the height the evidence rule takes the deck to stand at, where the cloud is the rule's own).
  if (lod < 8.6) {
    float sway = (1. - smoothstep(7.4, 8.6, lod)) * min(1., abs(y - ALT) / 300.), ph = dot(floor(m / 2300.), vec2(1.7, 2.9));
    m += sway * (70. * vec2(sin(y / 190. + ph), cos(y / 250. + 1.3 * ph)) + 28. * vec2(cos(y / 71. + 2. * ph), sin(y / 83.)));
  }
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
  float towers = smoothstep(.6, .84, thick);
  if (y > BASE + 900. + lie * TOPM * 1.09 + 2200. * towers) return k;
  vec3 sh = sheetOf(place);
  vec2 turns = sh.xy * (geo.w / ROUND);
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
      if (nearby >= 1.) value = deck(m, sh.xy, sh.z, weight, lod);
      else if (nearby <= 0.) value = deckSheet(turns, origin, lod);
      else value = mix(deckSheet(turns, origin, lod), deck(m, sh.xy, sh.z, weight, lod), nearby);
    #else
      value = deckSheet(turns, origin, lod);
    #endif
  }
  float e = value - thresholdOf(cover), blur = smoothstep(9.5, 13., lod), w = mix(.012, .1, blur);
  k.edge = e;
  if (brief == 1 || e < -w - .07) return k;                 // (no cloud stands here, and none of its heaps reaches)
  // the masses and the cells of the top, riding the wind
  vec2 wq = sh.xy * geo.w, wv = vec2(dot(wq, vec2(-windWay.y, windWay.x)), dot(wq, windWay));
  float mass = textureLod(coarse, turn * (wv / vec2(MASS, MASS * 1.5)) + cellAt[1], max(lod - 7.566, 3.)).r;
  vec4 c = textureLod(lumps, wv / vec2(CELL0, CELL1) + cellAt[0] + vec2(.5, -.35) * (mass - .5), max(lod - 6.373, 2.));
  if (brief == 2) {
    // how far what towers are cut from falls short of a tower at this height (-1: none can stand here at all)
    float tall = towers * (lie * TOPM * .5 + 2200. * towers), h = (y - (BASE + 420. + lie * TOPM * .44)) / max(tall, 1.);
    k.field = tall > 800. && h < 1. ? mass + .2 * (c.r - .5) - towerAt(max(h, 0.)) : -1.;
    return k;
  }
  float pillow = smoothstep(.2, .95, c.r), fine = lod < 11.5 ? textureLod(lumps, turn * (wv / FINE) + cellAt[2] + .1 * (c.gb - .5), lod - 3.598).r : .5;
  // smaller heaps on the heaps, for a lens that can see them: a cloud's side is cauliflower, not a slope
  float heap = e;
  if (lod < 9.5) heap += .04 * (textureLod(coarse, m / 1900. + drift[0], max(0., lod - 3.)).r - .5) * (1. - smoothstep(7.5, 9.5, lod));
  if (lod < 7.2) {
    vec2 q = m;
    heap += (.016 * (textureLod(lumps, q / 640., max(0., lod - .82)).r - .5) + (lod < 5.6 ? .007 * (textureLod(lumps, q.yx / 190., max(0., lod + .93)).r - .5) : 0.)) * (1. - smoothstep(5.8, 7.2, lod));
  }
  // how deep the deck may be here: by the lie of the system, more on a cell's dome than in the lane beside it, and
  // by the mass it belongs to; and a cloud is about as tall as it is broad, a dome rising from its edge
  float cap = 420. + lie * TOPM * (.34 + .2 * pillow + .09 * (fine - .5)) + 350. * clamp((mass - .3) * 2.5, 0., 1.);
  float x = clamp(heap / .16, 0., 1.), rise = 2600. + 2.6 * lie * TOPM;
  float sharp = min(cap, 180. + .16 * rise * x * (2. - x) + 1.5 * max(heap - .16, 0.) * 2.6 * lie * TOPM);
  k.a = mix(smoothstep(-w, w, e), cover, blur);
  k.core = mix(smoothstep(0., .13, e), cover * cover, blur);
  k.top = BASE + mix(sharp, (200. + cap) * cover * (.5 + .5 * cover), blur);
  k.tall = towers * (lie * TOPM * .5 + 2200. * towers);
  k.foot = BASE + 420. + lie * TOPM * .44;
  k.field = mass + .2 * (c.r - .5) + .9 * (heap - e);
  return k;
}
// How solid the cloud is at a height over that place: the deck from its base to its top, and over it where the
// weather convects a tower: a trunk with hard sides that narrows a little as it climbs, an anvil spreading where
// it stops. Sets 'column' to the top of what stands here, for the light.
float solidAt(Cloud k, float y, float lod, out float column) {
  column = k.top;
  if (k.a <= .003) return 0.;
  float soft = mix(.04, .12, smoothstep(5., 9., lod));
  float dens = k.a * smoothstep(BASE - 150., BASE + 200., y) * (1. - smoothstep(mix(BASE, k.top, 1. - soft), k.top, y));
  #ifdef TOWERS
    if (k.tall > 800.) {
      float h = (y - k.foot) / k.tall, s = mix(.012, .06, smoothstep(8., 12., lod));
      column = max(k.top, k.foot + k.tall * smoothstep(.5, .62, k.field) * k.core);
      if (h < 1. && h > -.6) {
        // (the anvil is thin toward its rim and does not reach far from its trunk)
        float th = towerAt(h);
        // (the anvil is thin and frays toward its rim)
        float fray = smoothstep(.7, .8, h);
        dens = max(dens, smoothstep(800., 2500., k.tall) * k.core * smoothstep(th - s, th + s + .05 * fray, k.field) * (1. - smoothstep(.9, 1., h)) * mix(1., .5 * smoothstep(th - s, th + .12, k.field), fray));
      }
    }
  #endif
  #ifdef RAIN
    // rain hangs under what rains, in shafts, heaviest under a tower
    if (k.wet > 0. && y < BASE + 100.) dens += .05 * k.wet * k.a * (.4 + 1.2 * smoothstep(.4, .65, k.field)) * (1. + 1.5 * step(300., k.tall));
  #endif
  return dens;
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
  t += jitter * max(100., t * grain);
  float before = t; bool open = true;
  float nearUntil = -1., hits = 0., lastInside = 0., lastTop = 0.;
  for (int i = 0; i < 72; i++) {
    if (t >= stop || T < .035) break;
    vec3 p = hCam + t * d;
    float y = altAt(b, t), climb = dot(d, p) / (RE + y), pace = max(100., t * grain);
    bool last = i > 63;
    if (last) pace = max(pace, (stop - t) / float(72 - i));         // the last of them reach the end, broadly
    vec4 fa = texture2D(hFar, (mapOf(p) - hFarBox.xy) / hFarBox.zw);
    // (the highest anything can stand here: the deck, and towers where the weather is thick enough for them)
    float tw = smoothstep(.5, .75, fa.r), roof = BASE + 950. + (fa.a + .04) * TOPM * (.585 + .5 * tw) + 2200. * tw * tw;
    if (fa.r < .1 || y > roof || (y < BASE - 250. && fa.g <= 0.)) {
      float stride = max(pace, 2500. + .04 * t);
      if (y > roof) stride = climb < -.002 ? max(pace, .85 * (y - roof) / -climb) : max(pace, 4000. + .06 * t);
      else if (fa.r >= .1) { if (climb < 0.) break; stride = max(pace, .85 * (BASE - 250. - y) / max(climb, .002)); }
      before = t; open = true; t += min(stride, 9000. + .1 * t);
      continue;
    }
    if (open && t >= nearUntil && !last) {
      // a broad look first: where no cloud's edge is within reach, clear air at the weather's own height is crossed in strides too
      // (above any deck only a tower could be here, and towers are broad: the look is broader and the stride longer)
      bool high = y > BASE + 950. + (fa.a + .04) * TOPM * .585;
      // (the look is half as broad as the stride it allows: a cloud too small for it to see is one too small for the stride to miss)
      float span = high ? max(8. * pace, 3000.) : max(2.2 * pace, 320.);
      Cloud kb = deckAt(mapOf(p), y, log2(span) - 1., high ? 2 : 1);
      if (kb.edge < -.06 || (high && kb.field < -.1)) { before = t; t += span * (.6 + .35 * jitter); continue; }
      nearUntil = t + span;
    }
    // (close to the camera a cloud is wisps, not grains: read it broadly)
    float lod = max(log2(max(pace * (last ? .35 : .12), t * hPix * 1.5)), 8.5 - t / 500.), top;
    Cloud k;
    float dens = cloudAt(p, y, lod, k, top);
    if (dens <= .02) {
      // nothing here; well inside a cloud's outline and above its top, come down most of the room there is
      before = t; open = true;
      // (and clear of any cloud's outline, as far as the mask says the nearest edge is)
      t += k.core > .6 && y > top ? max(pace, min(.6 * (y - top) / max(-climb, .06), 1200. + .03 * t)) : max(pace, min(-1200. * k.edge, 1500.));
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
    float through = 1. - exp(-(y < BASE ? dens / 2600. : smoothstep(.02, .45, dens) / 85.) * min(pace, 1400.));
    vec3 color;
    #ifdef THERMAL
      // cold, and colder the higher it stands
      color = vec3(mix(.2, .05, smoothstep(BASE, 10000., y)));
    #else
      // the sun's light on this part of the cloud: what is left after the cloud between it and the sun
      vec3 direct = vec3(0.);
      #ifdef LIT
        float mu = dot(p, hSunDir) / (RE + y), reach = 220. + .025 * t, y2 = y + mu * reach, top2;
        // (worked out for the samples that count: the first few of a ray, while they still show)
        float inside = lastInside;
        if (hits < 1.5) lastTop = top;
        if (hits < 5. && T * through > .04) { inside = lastInside = min(1., solidAt(deckAt(mapOf(p + hSunDir * reach), y2, lod + 1.5, 0), y2, lod + 1.5, top2) * step(BASE, y2)); lastTop = top2; }
        // lit through its top, or through its side where the sun's side of it is open
        float depth = max(0., top - y) / max(mu, .18), shade = exp(-inside * (2.1 + depth / 900.) - (1. - inside) * min(depth / 2600., .5));
        #ifdef TOWERS
          // and what stands tall farther toward the sun throws its shadow this far
          float far2 = 5000. + .05 * t;
          vec4 f2 = texture2D(hFar, (mapOf(p + hSunDir * far2) - hFarBox.xy) / hFarBox.zw);
          float k2 = clamp((f2.r - .12) / .68, 0., 1.), c2 = k2 * k2 * (3. - 2. * k2);
          shade *= 1. - .7 * c2 * smoothstep(300., 1500., BASE + 200. + (700. + f2.a * TOPM) * c2 * c2 - (max(y, top) + mu * far2));
        #endif
        // (and the lie of the top there: what rises toward the sun faces away from it)
        float facing = clamp(1. - .55 * (lastTop - top) / (reach * sqrt(max(1. - mu * mu, .04))), .45, 1.25);
        direct = sunThrough(y, mu) * hSunL * shade * facing * (.25 + .5 * pow(max(cosS, 0.), 12.) * (1. - k.core));
      #endif
      float lift = smoothstep(BASE, max(top, BASE + 600.), y);
      color = direct + hCloudAmb * mix(.32, 1., lift) * (1. - .35 * k.core);
      if (y < BASE) color *= .55;
      #ifdef FLASH
        float off2 = dot(mapOf(p) - hStrike, mapOf(p) - hStrike);
        color += hFlash * vec3(.10, .115, .15) * (exp(-off2 / 1.4e7) + .12 * exp(-off2 / 4.0e8)) * (.3 + .7 * k.a);
      #endif
    #endif
    // the air in front of it
    vec2 col = column(y, t);
    #ifdef THERMAL
      float seen = exp(-(col.x * 2.2e-6 + col.y * 2.4e-5));
      color = color * seen + vec3(.30 * (1. - seen));
    #else
      vec3 seen = exp(-(BR * col.x + 1.1 * hMie * col.y));
      color = color * seen + full * min(vec3(1.), (1. - seen) / max(vec3(.02), 1. - fullT));
    #endif
    S += T * through * color; T *= 1. - through;
    t += pace;
  }
}
#endif

void main() {
  vec3 d = rayOf(vUv);
  float b = dot(hCam, d), s0, s1, tEnd;
  bool ground = shell(b, 0., s0, s1) && s0 > 0.;
  if (ground) tEnd = s0; else { float e0, e1; shell(b, 60000., e0, e1); tEnd = max(e1, 1000.); }
  vec3 scat, trans;
  air(d, b, tEnd, scat, trans);
  // (a turret's camera is filtered against the blue veil of a short look down: the far haze it cannot help)
  if (ground) scat *= mix(.5, 1., smoothstep(12000., 70000., tEnd));
  vec3 S = vec3(0.); float T = 1., shade0 = 1.;
  #ifdef CLOUDS
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    vec3 fullT = trans;
    // the cloud the aircraft itself is in, if it is in one
    Cloud here;
    float hereTop, inCloud = smoothstep(.03, .45, cloudAt(hCam, hAlt, 9.5, here, hereTop));
    march(d, b, ground ? s0 : 900000., jitter, scat, fullT, S, T);
    if (inCloud > 0.) {
      // inside cloud there is no picture: one luminous grey, brighter toward its top, and wisps where it thins
      #ifdef THERMAL
        vec3 glow = vec3(mix(.2, .05, smoothstep(BASE, 10000., hAlt)));
      #else
        vec3 glow = hCloudAmb * .9;
        #ifdef LIT
          glow += sunThrough(hAlt, dot(hCam, hSunDir) / (RE + hAlt)) * hSunL * .07 * exp(-max(0., hereTop - hAlt) / 1600.);
        #endif
      #endif
      S = mix(S, glow, inCloud); T *= 1. - inCloud;
    }
    #ifdef LIT
    #ifndef THERMAL
    if (ground) {
      // the shadow the cloud throws on the sea and the land where this ray comes down
      vec3 p = hCam + s0 * d;
      float mu = max(dot(p, hSunDir) / RE, .1);
      Cloud over = deckAt(mapOf(p) + hSunMap * (ALT / mu), ALT, log2(max(60., s0 * hPix * 2.)), 0);
      shade0 = 1. - over.a * (.62 + .3 * over.core);
    }
    #endif
    #endif
  #endif
  // (what the cloud hides of the sky's own light behind it is hidden with it)
  gl_FragColor = vec4(S + T * scat, 1. - T * lum(trans));
  hSecond = vec4(shade0, T, lum(trans), 1.);
}`;

// The glass: the Earth's own surface and the sky behind everything, the world laid on it, and the air over all.
const glassShader = ({thermal = false, world = true, stars = false}) => /* glsl */`
${thermal ? '#define THERMAL' : ''}
${world ? '#define WORLD' : ''}
${stars ? '#define STARS' : ''}
${common}
uniform sampler2D hAir, hAir2, hScene, hMask, hLand, hNoise;
uniform vec4 hFarBox, hNear;       // hNear: the middle of the world's own ground on the map, where it starts to give way and where it has, how far it is trusted at all
uniform vec3 hSkyE, hZenith, hHorizon, hDeep, hSunDisc;
uniform vec2 hSunMap, hSeaAt, hAirCell, hWind;
uniform float hRough, hExpo, hDay;
void main() {
  vec3 d = rayOf(vUv);
  float b = dot(hCam, d), s0, s1;
  bool ground = shell(b, 0., s0, s1) && s0 > 0.;
  vec2 e1 = hAirCell * vec2(.55, .22), e2 = hAirCell * vec2(-.22, .55);
  vec4 air = .25 * (texture2D(hAir, vUv + e1) + texture2D(hAir, vUv - e1) + texture2D(hAir, vUv + e2) + texture2D(hAir, vUv - e2));
  vec4 second = .25 * (texture2D(hAir2, vUv + e1) + texture2D(hAir2, vUv - e1) + texture2D(hAir2, vUv + e2) + texture2D(hAir2, vUv - e2));
  vec3 color = vec3(0.);
  float fade = 1., graze = 0.;
  if (ground) {
    vec3 p = hCam + s0 * d, n = p / RE;
    vec2 m = mapOf(p);
    float mu = dot(n, hSunDir), muv = max(dot(n, -d), .015), px = s0 * hPix / muv;
    float lod = log2(max(px, 1.));
    vec2 q = m / 9000.;
    // the map's coast has a point every few kilometres: a real one has bays and heads between them
    vec2 bend = vec2(textureLod(hNoise, m / 21000. + vec2(.11, .63), lod - 5.4).r, textureLod(hNoise, m / 21000. + vec2(.71, .29), lod - 5.4).r) - .47;
    vec2 bend2 = vec2(textureLod(hNoise, m / 5200. + vec2(.43, .17), lod - 3.3).r, textureLod(hNoise, m / 5200. + vec2(.83, .59), lod - 3.3).r) - .47;
    vec4 land = texture2D(hLand, (m + 5200. * bend + 1300. * bend2 - hFarBox.xy) / hFarBox.zw);
    float n1 = textureLod(hNoise, q, lod - 4.1).r, n2 = textureLod(hNoise, q * 4.3 + .21, lod - 2.).r;
    float shore = smoothstep(.44, .56, land.r + (n2 - .5) * .22 * smoothstep(.02, .3, land.g));
    #ifdef THERMAL
      // the sea is one warmth; the land warmer than it by day and cooler by night
      float sea = .47 + .02 * (n1 - .5), ground2 = mix(.36, .6, hDay) + .1 * (n2 - .5);
      color = vec3(mix(sea, ground2, shore)) * mix(1., .93, 1. - second.r);
    #else
      vec3 sunl = hSunL * sunThrough(0., mu) * second.r, skyl = hSkyE * mix(.5, 1., second.r);
      float m0 = max(mu, 0.);
      // ---- the sea: its own colour from below, the sky mirrored in it more and more toward the horizon, and the sun's glitter
      // the wind's hand on the water: streaks and slicks drawn out along it, lost with distance
      vec2 w = vec2(dot(m, hWind), dot(m, vec2(-hWind.y, hWind.x)) * 3.2) / 9000. + hSeaAt;
      float s1n = textureLod(hNoise, w, lod - 4.1).r, s2n = textureLod(hNoise, w * 5.3 + .37, lod - 1.7).r;
      float rough = hRough * clamp(1. + .36 * (s1n - .5) + .3 * (s2n - .5) * (1. - smoothstep(4., 8., lod)), .6, 1.5);
      vec3 h = normalize(hSunDir - d);
      float z = max(dot(h, n), .001), vh = max(dot(-d, h), .001), tan2 = (1. - z * z) / (z * z);
      float D = exp(-tan2 / rough) / (3.14159 * rough * z * z * z * z), G = min(1., min(2. * z * muv / vh, 2. * z * m0 / vh));
      vec3 glint = .6 * sunl * (.02 + .98 * pow(1. - vh, 5.)) * D * G / (4. * max(muv, .04));
      float F = min(.02 + .98 * pow(1. - muv, 5.), .02 + .34 * (1. - muv));
      vec3 mirror = mix(hHorizon, hZenith, pow(muv, .4)) * mix(.75, 1., second.r) * (1. + .22 * (s1n - .5) + .16 * (s2n - .5));
      float shallow = smoothstep(.06, .5, land.g) * (.6 + .8 * (n1 - .5));
      vec3 water = mix(hDeep, vec3(.02, .15, .15), clamp(shallow, 0., .8)) * (1. + .3 * (s1n - .5) + .2 * (s2n - .5));
      vec3 sea = water * (sunl * m0 + skyl) * .31831 * (1. - F) + mirror * F + glint;
      // ---- the land of the map: country by its colour, its relief lit from the sun's side
      float rise = textureLod(hNoise, q + hSunMap * .018, lod - 4.1).r;
      vec3 veg = mix(vec3(.030, .052, .020), vec3(.085, .082, .045), smoothstep(.34, .7, n1));
      veg = mix(veg, vec3(.14, .12, .085), .55 * smoothstep(.6, .82, n2));
      vec3 country = veg * (sunl * m0 * clamp(1. + 3.2 * (n1 - rise), .45, 1.6) + skyl) * .31831;
      color = mix(sea, country, shore);
    #endif
    // what the camera has lost of each colour on the way, beside what the air pass takes of all of them alike
    #ifndef THERMAL
      vec2 col = column(0., s0);
      vec3 seen = exp(-(BR * col.x + 1.1 * hMie * col.y));
      color *= seen / max(lum(seen), 1e-4);
    #endif
    fade = mix(1., smoothstep(hNear.z, hNear.w, length(m - hNear.xy)), step(.5, hNear.w));
    // seen at a grazing angle the world's own water, like any water, is mostly the sky's mirror
    graze = .78 * (1. - smoothstep(.1, .3, muv));
  } else {
    #ifndef THERMAL
      float cosS = dot(d, hSunDir);
      // the sun's disc, the colour the air has left it (the air pass dims it with everything else)
      vec3 through = sunThrough(hAlt, dot(hCam, hSunDir) / (RE + hAlt));
      color = hSunDisc * through / max(lum(through), 1e-4) * smoothstep(.999985, .999991, cosS);
      #ifdef STARS
        vec3 cell = floor(d * 380.);
        float star = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        color += vec3(.9, .95, 1.) * hDay * smoothstep(.9965, 1., star) * (.4 + 2.5 * fract(star * 91.7));
      #endif
    #endif
  }
  #ifdef WORLD
    vec4 scene = texture2D(hScene, vUv);
    float thing = texture2D(hMask, vUv).r;
    // (the world's frame holds what was drawn into it already weighted by how much of the pixel it covers)
    vec3 own = mix(scene.rgb * mix(.5, 1., second.r), color * scene.a, graze * (1. - thing));
    color = mix(color, color * (1. - scene.a) + own, mix(1. - fade, 1., thing) * (ground ? 1. : thing));
  #endif
  color = color * (1. - air.a) + air.rgb;
  gl_FragColor = vec4(color * hExpo, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------------------------------------- the horizon view
// `tile` is the cloud tile (sensor-view.js), `layers` its three sizes, `atmosphere` the ground picture's own layer:
// its uniforms are the mask's, and it is asked to bring them up to date for the ground round the aircraft.
export function createHorizon(renderer, tile, layers, atmosphere) {
  const half = THREE.DataUtils.toHalfFloat;
  const farData = new Uint16Array(FAR_NODES * FAR_NODES * 4), farMap = new THREE.DataTexture(farData, FAR_NODES, FAR_NODES, THREE.RGBAFormat, THREE.HalfFloatType);
  farMap.magFilter = farMap.minFilter = THREE.LinearFilter; farMap.wrapS = farMap.wrapT = THREE.ClampToEdgeWrapping;
  let farKey = '', farMost = 0, farTop = 0, landKey = '', landMap = null;
  const noise = new THREE.DataTexture(tile.texture.image.data, tile.texture.image.width, tile.texture.image.height, THREE.RedFormat);
  noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.magFilter = THREE.LinearFilter; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.generateMipmaps = noise.needsUpdate = true;
  const air = new THREE.WebGLRenderTarget(8, 8, {count: 2, type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  const scene = new THREE.WebGLRenderTarget(8, 8, {type: THREE.HalfFloatType, depthBuffer: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  const things = new THREE.WebGLRenderTarget(8, 8, {depthBuffer: true, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter});
  const white = new THREE.MeshBasicMaterial({color: 0xffffff});
  const u = {...atmosphere.uniforms};
  for (const key of ['hCam', 'hRight', 'hUp', 'hFwd', 'hSunDir', 'hSunL', 'hAmb', 'hCloudAmb', 'hSkyE', 'hZenith', 'hHorizon', 'hDeep', 'hSunDisc']) u[key] = {value: new THREE.Vector3()};
  for (const key of ['hTan', 'hCentre', 'hSunMap', 'hStrike', 'hSeaAt', 'hAirCell', 'hWind']) u[key] = {value: new THREE.Vector2()};
  for (const key of ['hC0', 'hMie', 'hPix', 'hAlt', 'hTop', 'hFlash', 'hNight', 'hRough', 'hExpo', 'hDay']) u[key] = {value: 0};
  u.hFarBox = {value: new THREE.Vector4()}; u.hNear = {value: new THREE.Vector4()};
  u.hFar = {value: farMap}; u.hLand = {value: null}; u.hNoise = {value: noise};
  u.hAir = {value: air.textures[0]}; u.hAir2 = {value: air.textures[1]}; u.hScene = {value: scene.texture}; u.hMask = {value: things.texture};
  const plane = new THREE.PlaneGeometry(2, 2), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const airMesh = new THREE.Mesh(plane), glassMesh = new THREE.Mesh(plane), airScene = new THREE.Scene(), glassScene = new THREE.Scene();
  airMesh.frustumCulled = glassMesh.frustumCulled = false; airScene.add(airMesh); glassScene.add(glassMesh);
  const made = new Map();
  const material = (kind, needs, source) => {
    const key = kind + JSON.stringify(needs);
    let m = made.get(key);
    if (!m) made.set(key, m = new THREE.ShaderMaterial({uniforms: u, vertexShader: quad, fragmentShader: source(needs), depthTest: false, depthWrite: false, toneMapped: kind === 'glass'}));
    return m;
  };

  // Bring everything that does not depend on the picture's size up to date: the far field, the land, the camera,
  // the light. `near` is what atmosphere.update() returned for the ground round the aircraft (its `needs`), `wx`
  // the conditions there. Returns the camera's geometry and what the shaders were compiled for.
  function prepare({world, frame, view, t, size, near, wx, anchor, centre, ground}) {
    const free = view.free, thermal = view.mode === 'IR', g = gazeOf(frame, free, size.width / size.height);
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
      landMap = new THREE.CanvasTexture(landChart(frame));
      landMap.magFilter = THREE.LinearFilter; landMap.minFilter = THREE.LinearMipmapLinearFilter; landMap.generateMipmaps = true; landMap.wrapS = landMap.wrapT = THREE.ClampToEdgeWrapping; landMap.flipY = false;
      u.hLand.value = landMap;
    }
    u.hCam.value.copy(g.eye); u.hRight.value.copy(g.right); u.hUp.value.copy(g.top); u.hFwd.value.copy(g.fwd);
    u.hTan.value.set(g.tanX, g.tanY); u.hC0.value = g.c0; u.hAlt.value = free.alt; u.hPix.value = 2 * g.tanX / size.width;
    u.hCentre.value.set(centre.x, centre.z);
    // the sun where the aircraft is, as a direction of space
    const s = wx.sun, sunDir = new THREE.Vector3().addScaledVector(g.east, s.x).addScaledVector(g.up, s.y).addScaledVector(g.north, -s.z).normalize();
    u.hSunDir.value.copy(sunDir);
    const flatSun = Math.hypot(s.x, s.z) || 1;
    u.hSunMap.value.set(s.x / flatSun, s.z / flatSun);
    const day = smooth(-.1, .12, s.y), dusk = smooth(-.3, -.08, s.y);
    // (a camera balanced for daylight: the high sun's light, after the air, is white)
    u.hSunL.value.set(3.5, 3.8, 4.55);
    // more haze low down under thick weather and a slack humid sea; a little always
    u.hMie.value = 1.1e-5 * (1 + 1.6 * (wx.fog ?? 0));
    // light scattered more than once, and at night the little there is from the stars and the airglow
    u.hAmb.value.set(.018, .027, .042).multiplyScalar(3.3 * (.02 + .98 * day) * (.02 + .98 * dusk)).addScalar(.0004);
    u.hCloudAmb.value.set(.15, .19, .27).multiplyScalar(.004 + .996 * day).addScalar(.0009 + .012 * dusk);
    u.hSkyE.value.set(.42, .58, .88).multiplyScalar(.004 + .996 * day).addScalar(.0015 + .02 * dusk);
    u.hZenith.value.set(.045, .10, .24).multiplyScalar(.004 + .996 * day).addScalar(.0004);
    u.hHorizon.value.set(.42, .52, .66).multiplyScalar(.005 + .995 * day).addScalar(.0008 + .03 * dusk);
    u.hDeep.value.set(.006, .027, .058);
    u.hSunDisc.value.set(1, .96, .9).multiplyScalar(s.y > -.09 ? 12 + 250 * smooth(.02, .3, s.y) : 0);
    u.hDay.value = thermal ? day : 1 - dusk;               // (to the thermal glass how warm the land is; to the stars how dark the sky)
    u.hRough.value = .003 + .00512 * Math.max(1, wx.wind?.speed ?? 6.5);
    u.hSeaAt.value.set(0, 0);
    { const wl = Math.hypot(wx.wind?.x ?? 1, wx.wind?.z ?? 0) || 1; u.hWind.value.set((wx.wind?.x ?? 1) / wl, (wx.wind?.z ?? 0) / wl); }
    // a camera that sets its own exposure: the day as it is, the dusk and the night brought up
    u.hExpo.value = thermal ? 1 : 1 + 1.2 * (1 - smooth(-.03, .04, s.y)) + 12 * (1 - smooth(-.13, -.02, s.y)) + 30 * (1 - smooth(-.26, -.1, s.y));
    const lightning = !thermal && wx.lit && wx.flash > 0 && wx.strike;
    u.hFlash.value = lightning ? wx.flash : 0;
    if (lightning) { const p = toLocal(frame, wx.strike); u.hStrike.value.set(p.x, p.z); }
    // what stands highest anywhere the picture can see
    const clouds = farMost >= .12 || !(near?.needs?.clear ?? true);
    const convects = farMost > .55;
    u.hTop.value = BASE + 900 + Math.max(farTop, .1) * TOPM * 1.09 + (convects ? 2200 : 0) + 200;
    u.hNear.value.set(anchor.x, anchor.z, ground ? ground.from : 0, ground ? ground.to : 0);
    const needs = {pattern: near?.needs?.pattern ?? 1, mask: !!near && !(near.needs.clear), clouds, towers: clouds && (convects || BASE + 770 + .585 * farTop * TOPM > BASE + DECK - 200), rain: clouds && farMost > .62, thermal, lit: !thermal && s.y > -.3, flash: !!lightning};
    airMesh.material = material('air', needs, n => airShader(layers, tile.mean, n));
    glassMesh.material = material('glass', {thermal, world: true, stars: !thermal && s.y < .02}, glassShader);
    return {gaze: g, needs};
  }
  // Draw the air for a picture of this many samples, then (after the caller has drawn the world into scene() and
  // the things in it into things()) the glass onto the renderer's own canvas.
  function drawAir(rw, rh) {
    const w = Math.max(96, Math.round(rw / 3.5)), h = Math.max(72, Math.round(rh / 3.5));
    if (air.width !== w || air.height !== h) air.setSize(w, h);
    u.hAirCell.value.set(1 / w, 1 / h);
    renderer.setRenderTarget(air); renderer.render(airScene, flat); renderer.setRenderTarget(null);
  }
  function fit(target, rw, rh) { if (target.width !== rw || target.height !== rh) target.setSize(rw, rh); return target; }
  function drawGlass() { renderer.setRenderTarget(null); renderer.render(glassScene, flat); }
  function dispose() {
    for (const m of made.values()) m.dispose();
    farMap.dispose(); landMap?.dispose(); noise.dispose(); air.dispose(); scene.dispose(); things.dispose(); plane.dispose(); white.dispose();
  }
  return {prepare, drawAir, drawGlass, scene: (rw, rh) => fit(scene, rw, rh), things: (rw, rh) => fit(things, rw, rh), white, uniforms: u, dispose};
}

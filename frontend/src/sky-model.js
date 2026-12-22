// One clear-air model for every optical picture: from a parked aircraft three metres up, through the cruise
// heights, to a satellite. Air (Rayleigh), haze (Mie) and ozone, each with its own fall-off with height; light
// scattered once worked out along the path, light scattered more than once from a small table (after Hillaire 2020).
// Everything is a function of the sun's true position, the weather and the geometry of the look.
//
// UNITS. The sun above the air is SUN_E; after the air at noon it is about (3.3, 3.3, 3.4), white to a camera set
// for daylight. Radiance is irradiance x albedo / pi, as three.js has it. At dusk the camera opens up: every light
// a material is given already includes `exposure`, so a material never has to know about it.
//
// ----------------------------------------------------------------------------------------- FOR OTHER BUILDERS
// Add the shared uniforms to a material and the chunk to its fragment shader:
//
//   import {skyUniforms, skyGLSL} from './sky-model.js';
//   material.onBeforeCompile = s => { Object.assign(s.uniforms, skyUniforms);
//     s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + skyGLSL); ... }
//
// Directions are in scene axes (x east, y up, z south), lengths in metres. All results are in material light units
// (exposure already in them). What there is:
//
//   vec3  wfSunWay                     the way to the sun (uniform)
//   vec3  wfSunLight                   direct irradiance on a surface square to the sun, at the ground (uniform)
//   vec3  wfSkyLight                   irradiance of the whole sky on level ground (uniform)
//   vec3  wfGroundLight                light sent back up by the ground round the camera, as irradiance (uniform)
//   vec3  wfSkyAt(vec3 dir)            sky radiance in a direction, seen from the ground (below level: the ground's)
//   bool  wfSkyDrawn()                 whether this renderer has drawn a sky at all (skyMapGLSL: these four without the air)
//   vec3  wfSkyBlur(vec3 dir, float r) the same averaged over a lobe, r = 0 sharp .. 1 the whole sky: use it for
//                                      reflections in rough water, glass, painted metal
//   void  wfAerial(float height, float up, float cosSun, float sunUp, float metres, out vec3 L, out vec3 T)
//                                      the air along a path: light added, share let through. In physical units
//                                      (multiply L by wfExposure). `up` and `sunUp` are the cosines from the
//                                      zenith of the look and the sun, `cosSun` the cosine between them.
//
// Do NOT add aerial perspective in a material: the picture's last pass does it for everything, by range.
// The lights in the scene (a directional sun and a hemisphere sky) carry the same values, so a plain lit material
// needs nothing from here. `skyEnvironment(renderer)` gives a prefiltered environment map (PMREM) for a material's
// `envMap`; it is remade when the sun has moved by about a degree, so ask for it on each frame you use it.
//
// In JavaScript: `daylight(sunY)` the light on the ground, `skyRadiance()` and `airPath()` the same integrals the
// shaders do (used by the tests, and for a plan picture's air, which is one path for a whole row of the picture).
// Infrared and radar pictures use none of this.
import * as THREE from 'three';

export const EARTH_R = 6371008.8, AIR_TOP = 80000;
const HR = 8000, HM = 1500, HL = 800, LOW = 1.8, OZ = 25000, OW = 15000;
// (for the middles of a display's own red, green and blue, 640, 545 and 445 nm: at the 680 nm often used for red, ozone
// takes too little of it and every twilight comes out purple)
export const RAYLEIGH = [7.2e-6, 14.2e-6, 32.2e-6], OZONE = [1.5e-6, 1.65e-6, .1e-6];
export const HAZE_TINT = [.86, 1, 1.18];            // a tropical marine haze scatters blue a little more than red
export const SUN_E = [3.5, 3.8, 4.55];
export const HAZE = 2.6e-5;                         // the haze's scattering at sea level per metre, in fair weather: about 40 km of visibility
// The share of a plan picture's path light that its processing removes, by colour: a collected picture is delivered with
// what its darkest water shows subtracted, which is most of the light of the path and most of all the blue.
export const HAZE_TAKEN = [.66, .72, .82];
const MIE_EXT = 1.1, G = .76, ALBEDO = .13;         // its extinction beside its scattering, its forward lobe, the ground's mean albedo
const MU_LOW = -.4, COLS = 128, ROWS = 32;
const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------------------------------------- the air itself
const rayleighAt = h => Math.exp(-Math.max(h, 0) / HR);
const mieAt = h => Math.exp(-Math.max(h, 0) / HM) + LOW * Math.exp(-Math.max(h, 0) / HL);
const ozoneAt = h => Math.max(0, 1 - Math.abs(h - OZ) / OW);
const altitude = (h, mu, t) => { const e = h * (2 * EARTH_R + h) + t * (2 * mu * (EARTH_R + h) + t); return e / (Math.sqrt(EARTH_R * EARTH_R + e) + EARTH_R); };
export const horizonMu = h => -Math.sqrt(Math.max(0, h * (2 * EARTH_R + h))) / (EARTH_R + h);
// how far along a path leaves the air (or comes down on the sea), and where it enters if it starts above it
export function airSpan(h, mu, sea = true) {
  const r = EARTH_R + h, b = r * mu, cross = (H, near) => { const d = b * b - (h - H) * (2 * EARTH_R + h + H); return d < 0 ? NaN : -b + (near ? -1 : 1) * Math.sqrt(d); };
  const from = h > AIR_TOP ? cross(AIR_TOP, true) : 0, ground = sea && mu < 0 ? cross(0, true) : NaN;
  if (!(from >= 0)) return [0, 0];
  return [from, ground >= 0 ? ground : cross(AIR_TOP, false)];
}
// The columns of air a ray crosses on its way out, over the scale height of each: [air, haze, ozone].
function columnsOut(h, mu, steps = 48) {
  const end = airSpan(h, mu, false)[1], sum = [0, 0, 0];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) ** 2, b = ((i + 1) / steps) ** 2, y = altitude(h, mu, .5 * (a + b) * end), dt = (b - a) * end;
    sum[0] += rayleighAt(y) * dt; sum[1] += mieAt(y) * dt; sum[2] += ozoneAt(y) * dt;
  }
  return [sum[0] / HR, sum[1] / HM, sum[2] / OW];
}

// ------------------------------------------------------------------------------------------------- the tables
// Rows 0 to 31: columnsOut() by the height (square root) and by how far over its horizon the ray is (square root).
// Rows 32 to 63: light scattered more than once, over the sun's, by the height and the sun's cosine.
let table;
const rowHeight = j => AIR_TOP * .75 * (j / (ROWS - 1)) ** 2;
function tables() {
  if (table) return table;
  const data = new Float32Array(COLS * ROWS * 2 * 4); table = {data};
  for (let j = 0; j < ROWS; j++) {
    const h = rowHeight(j), low = horizonMu(h);
    for (let i = 0; i < COLS; i++) data.set(columnsOut(h, low + (1 - low) * (i / (COLS - 1)) ** 2 + 1e-7), 4 * (j * COLS + i));
  }
  // light from every side, scattered once and again and again: the sum of a series (its second order over one minus its ratio)
  const fine = 32, rows = 16, half = new Float32Array(fine * rows * 3), out = [0, 0, 0], ways = [];
  for (let a = 0; a < 8; a++) for (let b = 0; b < 4; b++) ways.push([1 - (a + .5) / 4, (b + .5) * PI / 4]);
  for (let j = 0; j < rows; j++) for (let i = 0; i < fine; i++) {
    const h = AIR_TOP * .75 * (j / (rows - 1)) ** 2 + 1, sun = MU_LOW + (1 - MU_LOW) * i / (fine - 1), sinS = Math.sqrt(Math.max(0, 1 - sun * sun));
    const second = [0, 0, 0], ratio = [0, 0, 0];
    for (const [mu, az] of ways) {
      const cosS = mu * sun + Math.sqrt(1 - mu * mu) * sinS * Math.cos(az), got = integrate(h, mu, sun, cosS, {steps: 14, iso: true});
      for (let c = 0; c < 3; c++) { second[c] += got.L[c] / ways.length; ratio[c] += got.f[c] / ways.length; }
    }
    for (let c = 0; c < 3; c++) half[3 * (j * fine + i) + c] = second[c] / (1 - Math.min(.95, ratio[c]));
  }
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const x = i / (COLS - 1) * (fine - 1), y = j / (ROWS - 1) * (rows - 1), i0 = Math.min(fine - 2, Math.floor(x)), j0 = Math.min(rows - 2, Math.floor(y)), a = x - i0, b = y - j0;
    for (let c = 0; c < 3; c++) { const at = (p, q) => half[3 * (q * fine + p) + c]; out[c] = (1 - b) * ((1 - a) * at(i0, j0) + a * at(i0 + 1, j0)) + b * ((1 - a) * at(i0, j0 + 1) + a * at(i0 + 1, j0 + 1)); }
    data.set(out, 4 * ((ROWS + j) * COLS + i));
  }
  table.many = true;
  return table;
}
const got3 = [0, 0, 0];
function read(x, y, first) {
  const {data} = tables(), u = clamp(x, 0, 1) * (COLS - 1), v = clamp(y, 0, 1) * (ROWS - 1), i = Math.min(COLS - 2, Math.floor(u)), j = Math.min(ROWS - 2, Math.floor(v)), a = u - i, b = v - j, o = 4 * ((first + j) * COLS + i);
  for (let c = 0; c < 3; c++) got3[c] = (1 - b) * ((1 - a) * data[o + c] + a * data[o + 4 + c]) + b * ((1 - a) * data[o + 4 * COLS + c] + a * data[o + 4 * COLS + 4 + c]);
  return got3;
}
const rowOf = h => Math.sqrt(clamp(h, 0, AIR_TOP) / (AIR_TOP * .75));
// What is left of the sun's light at a height, the sun `mu` from the zenith: by colour, nought behind the Earth.
export function sunThrough(h, mu, haze = HAZE) {
  const low = horizonMu(h), m = read(Math.sqrt(clamp((mu - low) / (1 - low), 0, 1)), rowOf(h), 0), up = smooth(-.0047, .0047, mu - low);
  return RAYLEIGH.map((r, c) => up * Math.exp(-(r * m[0] * HR + MIE_EXT * haze * HAZE_TINT[c] * m[1] * HM + OZONE[c] * m[2] * OW)));
}
const manyAt = (h, mu) => table?.many ? read((mu - MU_LOW) / (1 - MU_LOW), rowOf(h), ROWS) : (got3[0] = got3[1] = got3[2] = 0, got3);
const phaseR = c => .0596831 * (1 + c * c), phaseM = c => .0795775 * (1 - G * G) / (1 + G * G - 2 * G * c) ** 1.5;

// The light the air adds along a path and the share it lets through, with the sun at `sun` from the zenith and
// `cosS` between it and the path. In physical units, no exposure. `iso` is for the table above.
function integrate(h, mu, sun, cosS, {metres = Infinity, steps = 24, haze = HAZE, iso = false} = {}) {
  let [from, to] = airSpan(h, mu); const land = to < metres && mu < 0 && altitude(h, mu, to) < 1; to = Math.min(to, metres);
  const L = [0, 0, 0], f = [0, 0, 0], T = [1, 1, 1], pr = iso ? 1 / (4 * PI) : phaseR(cosS), pm = iso ? 1 / (4 * PI) : phaseM(cosS);
  if (to <= from) return {L, T, f};
  // steps crowd toward the end of the path that lies in the thick of the air
  const skew = mu < 0 ? (h > 20000 ? -1 : 0) : 1;
  const place = s => from + (to - from) * (skew > 0 ? s * s : skew < 0 ? 1 - (1 - s) ** 2 : s);
  for (let i = 0; i < steps; i++) {
    const a = place(i / steps), b = place((i + 1) / steps), t = .5 * (a + b), dt = b - a, y = Math.max(0, altitude(h, mu, t)), here = (sun * (EARTH_R + h) + t * cosS) / (EARTH_R + y);
    const r = rayleighAt(y), m = haze * mieAt(y), o = ozoneAt(y), S = sunThrough(y, here, haze), many = manyAt(y, here);
    for (let c = 0; c < 3; c++) {
      const h1 = m * HAZE_TINT[c], sc = RAYLEIGH[c] * r + h1, ext = RAYLEIGH[c] * r + MIE_EXT * h1 + OZONE[c] * o, step = Math.exp(-ext * dt), share = ext > 1e-12 ? (1 - step) / ext : dt;
      L[c] += T[c] * share * ((iso ? 1 : SUN_E[c]) * (S[c] * (RAYLEIGH[c] * r * pr + h1 * pm) + many[c] * sc));
      f[c] += T[c] * share * sc; T[c] *= step;
    }
  }
  if (iso && land) { const here = (sun * (EARTH_R + h) + to * cosS) / EARTH_R, S = sunThrough(0, here, haze); for (let c = 0; c < 3; c++) L[c] += T[c] * S[c] * Math.max(0, here) * ALBEDO / PI; }
  return {L, T, f};
}
export function airPath(h, mu, sun, cosS, metres = Infinity, haze = HAZE, steps = 24) { tables(); return integrate(h, mu, sun, cosS, {metres, steps, haze}); }
export const skyRadiance = (h, mu, sun, cosS, haze = HAZE) => airPath(h, mu, sun, cosS, Infinity, haze).L;

// ---------------------------------------------------------------------------------- the light on the ground
// The sky's irradiance on level ground by the sun's sine of elevation, once for the whole range.
let skies;
const SKIES = 71, SKY0 = -.4;
function skyTable() {
  if (skies) return skies;
  tables(); skies = new Float32Array(SKIES * 3);
  for (let i = 0; i < SKIES; i++) {
    const sun = SKY0 + (1 - SKY0) * i / (SKIES - 1), sinS = Math.sqrt(Math.max(0, 1 - sun * sun)), n = 6, m = 6;
    for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) {
      const mu = Math.sqrt((a + .5) / n), cosS = mu * sun + Math.sqrt(1 - mu * mu) * sinS * Math.cos((b + .5) * PI / m), {L} = integrate(2, mu, sun, cosS, {steps: 16});
      for (let c = 0; c < 3; c++) skies[3 * i + c] += L[c] * PI / (n * m);
    }
  }
  return skies;
}
// The night's own light (stars, airglow, the glow of towns), which never goes out.
export const NIGHT = [.0055, .0068, .0098];
const total = (sun, S, E) => .3 * (S[0] * Math.max(sun, 0) + E[0]) + .59 * (S[1] * Math.max(sun, 0) + E[1]) + .11 * (S[2] * Math.max(sun, 0) + E[2]);
const EXPOSURE_NIGHT = 44, wanted = y => .34 + 2.72 * smooth(-.16, .45, y);
// The light on level ground in clear air with the sun at `y` (the sine of its elevation): direct light square to the
// sun, the sky's, and how far the camera has opened. The ground is let go darker as the day ends, as an eye sees it,
// but never by more than the lens can make up.
export function daylight(y, haze = HAZE) {
  const t = skyTable(), x = clamp((y - SKY0) / (1 - SKY0), 0, 1) * (SKIES - 1), i = Math.min(SKIES - 2, Math.floor(x)), a = x - i;
  const sun = sunThrough(0, y, haze).map((v, c) => v * SUN_E[c]), sky = [0, 1, 2].map(c => (1 - a) * t[3 * i + c] + a * t[3 * i + 3 + c] + NIGHT[c]);
  const have = total(y, sun, sky);
  return {sun, sky, exposure: clamp(wanted(y) / have, .85, EXPOSURE_NIGHT)};
}

// The light at a place in the weather there (conditions() of weather-visuals.js), as irradiance without exposure: what
// is left of the sun's, the sky's with the grey the cloud lets down, what the ground sends back (`low` 0 over
// country and sea, 1 on the pale concrete of an airfield), the haze, how overcast the air is and the camera's exposure.
// `facing` (0 to 1) is how far the camera looks into a low sun: it then stops down for the bright side of the sky and
// the ground goes dark, as any camera's picture of a sunset has it. `above` (0 to 1) is a camera over the cloud, which
// is set for the sunlit tops and not for the shade under them. A camera low over pale concrete closes a little, since that
// is what fills its frame, and one under a storm leaves the day as dark as it is.
export function lightOn({sun: {y}, cover = 0, rain = 0, fog = 0}, low = 0, facing = 0, above = 0) {
  const haze = HAZE * (1 + 1.6 * fog), clear = daylight(y, haze), closed = smooth(.45, 1, cover), up = Math.max(0, y);
  const direct = (1 - .92 * closed) * (1 - .65 * rain), through = .34 * cover * (1 - .45 * rain);
  const white = total(y, clear.sun, clear.sky), sky = clear.sky.map((v, c) => v * (1 - .8 * closed) + through * (.88 * white + .12 * (clear.sun[c] * up + v)));
  const sunNow = clear.sun.map(v => v * direct), ground = [.055 + .235 * low, .075 + .195 * low, .06 + .16 * low];
  const bounce = ground.map((g, c) => g * (sunNow[c] * up + sky[c])), want = wanted(y) * (1 - .2 * closed - .34 * rain) * (1 - .15 * low);
  const glare = facing > 0 && y < .4 ? facing * (1 - smooth(.12, .4, y)) * total(0, [0, 0, 0], skyRadiance(5, .14, y, .14 * y + .99 * Math.sqrt(Math.max(0, 1 - y * y)) * .9, haze)) * (1 - .8 * closed) : 0;
  return {sun: sunNow, sky, bounce, haze, overcast: closed, exposure: clamp(1 / (((1 - above) * total(y, sunNow, sky) + above * white * (1 + .4 * closed)) / want + glare / .32), .3, EXPOSURE_NIGHT)};
}
// The air of a plan picture along one line of sight: from a collector `metres` from a point of the ground, seen from
// there at `elevation` (radians), to `short` metres above it. `toward` is the way from the ground to the collector.
export function airToward(sunWay, toward, elevation, metres, haze, short = 0) {
  const up = Math.sin(elevation), h = altitude(0, up, metres), mu = -(up * EARTH_R + metres) / (EARTH_R + h), cos = sunWay.x * toward.x + sunWay.y * toward.y + sunWay.z * toward.z;
  return airPath(h, mu, (sunWay.y * EARTH_R + metres * cos) / (EARTH_R + h), -cos, metres - short / Math.max(.05, up), haze);
}

// -------------------------------------------------------------------------------------------------- the shaders
let texture;
function airTable() {
  if (texture) return texture;
  const {data} = tables(), half = new Uint16Array(data.length);
  for (let i = 0; i < data.length; i++) half[i] = THREE.DataUtils.toHalfFloat(data[i]);
  texture = new THREE.DataTexture(half, COLS, 2 * ROWS, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  return texture;
}
export const skyUniforms = {
  wfAirTable: {get value() { return airTable(); }, set value(v) {}},
  wfSunE: {value: new THREE.Vector3(...SUN_E)}, wfHaze: {value: HAZE},
  wfOvercast: {value: 0},                                             // how much of the air under the cloud is out of the sun
  wfNightAir: {value: new THREE.Vector3()}, wfExposure: {value: 1},
  wfSunWay: {value: new THREE.Vector3(0, 1, 0)}, wfSunLight: {value: new THREE.Vector3()}, wfSkyLight: {value: new THREE.Vector3()}, wfGroundLight: {value: new THREE.Vector3()},
  wfSkyMap: {value: null},
};
const f = v => { const s = String(v); return /[.e]/.test(s) ? s : s + '.'; };
const vec = v => `vec3(${v.map(f).join(', ')})`;
// The air by itself: what the horizon view and the last pass of a plan picture are made of.
export const airGLSL = /* glsl */`
#ifndef WF_AIR
#define WF_AIR
uniform sampler2D wfAirTable;
uniform vec3 wfSunE, wfNightAir;
uniform float wfHaze, wfOvercast, wfExposure;
const float WF_RE = ${EARTH_R.toFixed(1)};
const vec3 WF_BR = ${vec(RAYLEIGH)}, WF_BO = ${vec(OZONE)}, WF_BM = ${vec(HAZE_TINT)};
float wfRow(float h) { return sqrt(clamp(h, 0., 60000.) / 60000.) * ${f((ROWS - 1) / (2 * ROWS))}; }
// what the air leaves of the sun's light at a height, the sun at cosine mu from the zenith
vec3 wfSunThrough(float h, float mu) {
  h = max(h, 0.);
  float low = -sqrt(h * (2. * WF_RE + h)) / (WF_RE + h), over = mu - low;
  if (over < -.0047) return vec3(0.);
  float x = sqrt(clamp(over / (1. - low), 0., 1.));
  vec3 m = textureLod(wfAirTable, vec2(x * ${f((COLS - 1) / COLS)} + ${f(.5 / COLS)}, wfRow(h) + ${f(.25 / ROWS)}), 0.).rgb;
  return exp(-(WF_BR * (m.x * ${f(HR)}) + WF_BM * (wfHaze * ${f(MIE_EXT * HM)} * m.y) + WF_BO * (m.z * ${f(OW)}))) * smoothstep(-.0047, .0047, over);
}
// light scattered more than once, over the sun's
vec3 wfScattered(float h, float mu) {
  return textureLod(wfAirTable, vec2(clamp((mu - ${f(MU_LOW)}) / ${f(1 - MU_LOW)}, 0., 1.) * ${f((COLS - 1) / COLS)} + ${f(.5 / COLS)}, .5 + wfRow(h) + ${f(.25 / ROWS)}), 0.).rgb;
}
vec3 wfFalls(float h) { return exp(-max(h, 0.) / vec3(${f(HR)}, ${f(HM)}, ${f(HL)})); }
vec2 wfDensity(float h) { vec3 e = wfFalls(h); return vec2(e.x, e.y + ${f(LOW)} * e.z); }
float wfHeight(float h, float mu, float t) { float e = h * (2. * WF_RE + h) + t * (2. * mu * (WF_RE + h) + t); return e / (2. * WF_RE) * (1. - e / (4. * WF_RE * WF_RE)); }
// The air's own light where the sun reaches it (or the grey under a cloud) for a path's scattering of each kind.
vec3 wfGlow(float h, float mu, float cosS, vec3 air, float haze, float under) {
  float pr = .0596831 * (1. + cosS * cosS), pm = ${f(.0795775 * (1 - G * G))} / pow(${f(1 + G * G)} - ${f(2 * G)} * cosS, 1.5);
  under *= 1. - smoothstep(850., 1350., h);
  vec3 many = wfScattered(h, mu) * wfSunE + wfNightAir;
  many = mix(many, vec3(dot(many, vec3(.2126, .7152, .0722))) * 1.7 + .045 * wfSunE * wfSunThrough(h, mu), under);
  return wfSunThrough(h, mu) * wfSunE * (1. - under) * (air * pr + haze * WF_BM * pm) + many * (air + haze * WF_BM);
}
// The air along a path of a few to a few hundred kilometres, in three pieces: exact columns, light by the piece.
void wfAerial(float h, float mu, float cosS, float sunMu, float metres, out vec3 L, out vec3 T) {
  L = vec3(0.); T = vec3(1.);
  // from above the air, start where the look comes into it
  float start = 0.;
  if (h > 60000.) { float b = (WF_RE + h) * mu, d = b * b - (h - 60000.) * (2. * WF_RE + h + 60000.); if (d < 0. || b > 0.) return; start = -b - sqrt(d); if (start > metres) return; }
  float h0 = wfHeight(h, mu, start), last = start;
  vec3 e0 = wfFalls(h0);
  for (int i = 0; i < 3; i++) {
    float t = i == 0 ? .22 : i == 1 ? .55 : 1.;
    t = mix(start, metres, mu < 0. && h > 20000. ? 1. - (1. - t) * (1. - t) : t);
    float h1 = max(wfHeight(h, mu, t), 0.), run = t - last;
    vec3 e1 = wfFalls(h1), rise = (h0 - h1) / vec3(${f(HR)}, ${f(HM)}, ${f(HL)});
    vec3 col = run * mix((e1 - e0) / (rise + 1e-9 * step(abs(rise), vec3(1e-9))), .5 * (e0 + e1), step(abs(rise), vec3(.02)));
    vec3 air = WF_BR * col.x; float haze = wfHaze * (col.y + ${f(LOW)} * col.z);
    float x = abs(h0 - h1) / 3800., y = min(h0, h1) + 3800. * x / (x + 2.);
    vec3 lost = air + ${f(MIE_EXT)} * haze * WF_BM, keep = exp(-lost);
    float here = (sunMu * (WF_RE + h) + .5 * (last + t) * cosS) / (WF_RE + y);
    L += T * wfGlow(y, here, cosS, air, haze, wfOvercast) * (1. - keep) / max(lost, vec3(1e-7));
    T *= keep; h0 = h1; e0 = e1; last = t;
  }
}
#endif
`;
// The lights and the sky as a picture to be reflected, without the air: enough for a surface that only mirrors.
// `wfSkyDrawn()` is false in a renderer that has drawn no sky (the hangar, a model's portrait): three.js binds a one-pixel
// blank there, and a material keeps whatever it reflected before.
export const skyMapGLSL = /* glsl */`
#ifndef WF_SKY
#define WF_SKY
uniform sampler2D wfSkyMap;
uniform vec3 wfSunWay, wfSunLight, wfSkyLight, wfGroundLight;
vec2 wfSkyUV(vec3 d) {
  float flatD = max(length(d.xz), 1e-5), flatS = max(length(wfSunWay.xz), 1e-5);
  float az = acos(clamp(dot(d.xz, wfSunWay.xz) / (flatD * flatS), -1., 1.)) * .31830989, el = asin(clamp(d.y, -1., 1.)) * .63661977;
  return vec2(az * ${f(63 / 64)} + ${f(.5 / 64)}, .5 + .5 * sign(el) * sqrt(abs(el)) * ${f(63 / 64)});
}
bool wfSkyDrawn() { return textureSize(wfSkyMap, 0).x > 8; }
vec3 wfSkyAt(vec3 d) { return textureLod(wfSkyMap, wfSkyUV(d), 0.).rgb; }
vec3 wfSkyBlur(vec3 d, float r) { return textureLod(wfSkyMap, wfSkyUV(d), 5. * clamp(r, 0., 1.)).rgb; }
#endif
`;
// The whole of it for a material: the air as well.
export const skyGLSL = airGLSL + skyMapGLSL;

// The sky as a small picture (azimuth from the sun, height above level), for reflections: drawn again only when the
// sun, the haze or the cloud has changed enough to see. The lights are set here as well.
const SKY_SIZE = 64;
const wfGrey = {value: 0};
let skyTarget, skyMesh, skyCamera, skyKey = '', drawnBy = null, stamp = 0;
function drawSky(renderer) {
  if (!skyTarget) {
    skyTarget = new THREE.WebGLRenderTarget(SKY_SIZE, SKY_SIZE, {type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter});
    skyCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({uniforms: skyUniforms, depthTest: false, depthWrite: false, toneMapped: false, name: 'sky picture',
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: airGLSL + /* glsl */`
varying vec2 vUv;
uniform vec3 wfSunWay, wfSkyLight, wfGroundLight;
uniform float wfGrey;
void main() {
  float s = 2. * vUv.y - 1., el = 1.5707963 * s * abs(s), az = 3.14159265 * vUv.x, mu = sin(abs(el));
  float cosS = mu * wfSunWay.y + cos(el) * length(wfSunWay.xz) * cos(az);
  float h = 5., b = (WF_RE + h) * mu, end = -b + sqrt(b * b + 60000. * (2. * WF_RE + 60000.));
  vec3 L = vec3(0.), T = vec3(1.);
  for (int i = 0; i < 16; i++) {
    float a = float(i) / 16., c = float(i + 1) / 16., t = .5 * (a * a + c * c) * end, dt = (c * c - a * a) * end, y = wfHeight(h, mu, t);
    vec2 rho = wfDensity(y) * dt; vec3 air = WF_BR * rho.x; float haze = wfHaze * rho.y;
    vec3 lost = air + 1.1 * haze * WF_BM, keep = exp(-lost);
    L += T * wfGlow(y, (wfSunWay.y * (WF_RE + h) + t * cosS) / (WF_RE + y), cosS, air, haze, 0.) * (1. - keep) / max(lost, vec3(1e-7));
    T *= keep;
  }
  L *= wfExposure;
  // under cloud the sky is the cloud's grey underside, brighter overhead than at its rim
  L = mix(L, wfSkyLight * .31830989 * (.72 + .56 * mu), wfGrey);
  if (s < 0.) L = mix(L, wfGroundLight * .31830989, smoothstep(0., .12, -s));
  gl_FragColor = vec4(min(L, vec3(60.)), 1.);
}`}));
    skyMesh.frustumCulled = false; skyMesh.material.uniforms = {...skyUniforms, wfGrey}; skyUniforms.wfSkyMap.value = skyTarget.texture;
  }
  const target = renderer.getRenderTarget();
  renderer.setRenderTarget(skyTarget); renderer.render(skyMesh, skyCamera); renderer.setRenderTarget(target);
}
// Set the model for a picture: the sun's direction in scene axes, the light that reaches the ground through the
// cloud there, and the haze. `lamp` scales the sun (the moon's light is the same light, much fainter).
export function setSky(renderer, {sun, haze = HAZE, overcast = 0, grey = overcast, exposure = 1, lamp = 1, sunLight, skyLight, groundLight}) {
  const u = skyUniforms;
  u.wfSunWay.value.copy(sun); u.wfHaze.value = haze; u.wfOvercast.value = overcast; wfGrey.value = grey; u.wfExposure.value = exposure;
  u.wfSunE.value.set(...SUN_E).multiplyScalar(lamp);
  u.wfNightAir.value.set(.00018, .00027, .00048);
  u.wfSunLight.value.copy(sunLight); u.wfSkyLight.value.copy(skyLight); u.wfGroundLight.value.copy(groundLight);
  const key = [sun.x.toFixed(2), sun.y.toFixed(3), sun.z.toFixed(2), haze.toExponential(1), grey.toFixed(2), lamp.toFixed(3), skyLight.y.toFixed(2), groundLight.y.toFixed(2)].join('/');
  if (renderer && (key !== skyKey || drawnBy !== renderer)) { skyKey = key; drawnBy = renderer; stamp++; drawSky(renderer); }
}
// A prefiltered environment map of that sky, for `envMap`. Made only when something asks for it.
let pmrem, dome, environment, madeAt = null;
export function skyEnvironment(renderer) {
  const {y} = skyUniforms.wfSunWay.value, key = Math.round(y * 50) + '/' + wfGrey.value.toFixed(1);
  if (environment && madeAt === key) return environment.texture;
  if (!skyTarget) return null;
  pmrem ??= new THREE.PMREMGenerator(renderer);
  if (!dome) {
    dome = new THREE.Scene();
    dome.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.ShaderMaterial({uniforms: skyUniforms, side: THREE.BackSide, toneMapped: false,
      vertexShader: 'varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: skyGLSL + 'varying vec3 vWay; void main() { gl_FragColor = vec4(wfSkyAt(normalize(vWay)), 1.); }'})));
  }
  const old = environment;
  environment = pmrem.fromScene(dome, 0, .1, 20); madeAt = key; old?.dispose();
  return environment.texture;
}
// Let go of what belongs to a renderer that is being closed.
export function releaseSky(renderer) {
  if (drawnBy !== renderer) return;
  skyTarget?.dispose(); skyMesh?.material.dispose(); skyMesh?.geometry.dispose(); environment?.dispose(); pmrem?.dispose(); texture?.dispose();
  skyTarget = skyMesh = environment = pmrem = texture = undefined; drawnBy = null; skyKey = ''; skyUniforms.wfSkyMap.value = null;
}

// ------------------------------------------------------------------------------------------------- the tone curve
// A daylight camera's curve, in place of ACES, which burns pale concrete and turns foliage fluorescent. Straight up to
// a middle grey, so an albedo under the noon sun is shown as that albedo, then a long shoulder that holds cloud tops
// and the sky round the sun. What nears the top of the scale loses its colour on the way, as it does on any detector whose
// three wells fill one after another. Set `renderer.toneMapping = THREE.CustomToneMapping` for an optical picture.
export const TONE = 'vec3 CustomToneMapping( vec3 color ) { color = max(color * toneMappingExposure, vec3(0.)); color *= (color + .005) / (color + .021); float l = dot(color, vec3(.2126, .7152, .0722)); color = mix(color, vec3(l), .06 + .34 * smoothstep(.45, 1.7, l)); vec3 z = max(color - .36, 0.) / .64; return min(color, vec3(.36)) + .64 * z / pow(1. + pow(z, vec3(1.35)), vec3(.7407407)); }';
const chunk = THREE.ShaderChunk, plain = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
if (!chunk.tonemapping_pars_fragment.includes(TONE)) {
  if (!chunk.tonemapping_pars_fragment.includes(plain)) throw new Error('sky-model: three.js has changed its tone mapping chunk');
  chunk.tonemapping_pars_fragment = chunk.tonemapping_pars_fragment.replace(plain, TONE);
}
export const toneOf = x => { x = Math.max(0, x); x *= (x + .005) / (x + .021); const z = Math.max(x - .36, 0) / .64; return Math.min(x, .36) + .64 * z / (1 + z ** 1.35) ** (1 / 1.35); };

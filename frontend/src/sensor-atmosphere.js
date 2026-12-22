// Weather is composited in the sensor's render target, before GSD enlargement,
// colour grading and recording. The only opaque mask is the one visible() samples.
//
// Written for one site drawn as a self-contained picture; this is the same atmosphere for the continuous
// world. Everything in it is a function of a place on the Earth and the watch time:
//
//   the mask     Within some tens of kilometres of a group of sites it is exactly the evidence rule's own
//                arithmetic (evidenceShown() in sensor-view.js): the cloud tile at three sizes, laid out in the
//                metres of that group's frame, against the threshold for the share of sky the rules say is
//                covered there. Far from any site nothing is evidence, and the same tile is laid out on the
//                Earth itself (a Mercator sheet, on which it is the same shape everywhere and closes on itself
//                round the globe) against the cover of the weather field at that very point, so a front has an
//                edge and a cyclone an eye. Between the two the one is faded into the other. The picture drawn
//                in one frame is therefore the picture drawn in the next: the sky does not move when the
//                world changes frame under a moving sensor.
//   the light    Cloud tops with relief and self-shadow under the real sun, their shadow on sea and ground,
//                rain under the dense cells, marine haze, a thin high veil round the storms, lightning inside
//                the strong cells; cold tops in infrared. None of it opens or closes a gap: the 50 percent
//                contour of the drawn cloud is the evidence rule's contour.
//   the tops     Inside that contour the deck has a top with a height, at every size between the single cloud and
//                the weather system: cells a few kilometres across with darker lanes between them, drawn out
//                along the wind; masses some fifteen kilometres across, which under showers become towers with
//                flat anvils standing over the deck; and the lie of the whole system from the field itself (the
//                canopy of a cyclone and the tall ring round its eye, the ropes of a front, the dome of a
//                cluster). Round a cyclone the cells are laid along its arms and turn with them. The sun lights
//                what faces it and the taller masses shade the lower deck down-sun of them.
import * as THREE from 'three';
import {steeringWind, coverOf, densityFor, rainOf, topOf, cycloneAt} from './weather-visuals.js';
import {worldDensity} from './wide-weather.js';
import {sunThrough, SUN_E} from './sky-model.js';
import {toLocal, siteGroups} from './world-frame.js';

export const ALT = 1700;                              // metres: the deck the line of sight is taken to cross
const RAD = Math.PI / 180, EARTH = 6371008.8, K0 = Math.cos(15 * RAD), RK = EARTH * K0, ROUND = 2 * Math.PI * RK;
const NEAR = 40000, FAR = 100000;                     // metres from a site: the evidence rule's own sky, and where the world's has taken over
const SKY_STEP = .05, SKY_NODES = 48, SKY_SECONDS = 10;   // the weather field round the picture: degrees between nodes, nodes, seconds between readings
const LOBES = [2300, 700, 150];                       // metres across the billow tile at its three sizes
const SHAFT = [1700, 4300];                           // metres across and along a rain band
const CELL = [30000, 42000], FINE_CELL = 9400, ROUGH = 46000, MASS = 97000;   // metres across the tiles laid for the deck's cells (the billow tile, eight cells to a side: across and along the wind, and a finer size), and for its rough and its masses (the cloud tile)
const TOP = 9;                                        // kilometres between the lowest deck and the highest canopy
const ARMS = {bands: 12, pitch: 2.3, core: 45000, along: 4};   // a cyclone's cells: bands round the eye, the arms' own pitch (weather-field.js), cells to an e-fold of radius
const wrap = v => v - Math.floor(v);
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat / 2));
// Two patterns faded together lose contrast; give it back about the mean, so the faded sky is as broken as either.
const join = (a, b, k, mean) => k <= 0 ? a : k >= 1 ? b : mean + ((1 - k) * (a - mean) + k * (b - mean)) / Math.sqrt(k * k + (1 - k) * (1 - k));

// The cloud tile's three sizes as they lie on the world sheet: [east, south] wave numbers, whole numbers of
// turns round the Earth (and still whole at an eighth of them), so the pattern has no seam at the antimeridian.
export function worldLayers(layers) {
  return layers.map(([size, c, sn, share]) => ({a: Math.round(c * ROUND / size / 8) * 8, b: Math.round(sn * ROUND / size / 8) * 8, share}));
}
// A point of a frame (metres east and south of its origin) as latitude and longitude from the origin, radians.
// Second order in distance: a few metres at fifty kilometres anywhere the theatre reaches.
function placeOf(frame, x, z) {
  const n = -z / EARTH, e = x / EARTH, tan = Math.tan(frame.lat * RAD);
  return {lat: frame.lat * RAD + n - .5 * e * e * tan, dlon: e / Math.cos(frame.lat * RAD) * (1 + n * tan)};
}
// How the world sheet lies under a frame at a watch time: which octave of the tile serves this latitude (the
// sheet stretches toward the poles, so the tile is laid twice as large each time it has shrunk by half, and
// faded from one size to the next), and the tile's phase at the frame's origin at each size, wrapped here in
// double precision. The fine structure rides the steering wind.
export function sheetOf(world, frame, t, layers, look = null) {
  const f = world.weather.flow, lat0 = frame.lat * RAD, octave = Math.max(0, Math.floor(Math.log2(K0 / Math.cos(lat0))));
  const hours = t / 3600, X = RK * frame.lon * RAD - RK * f.u * RAD * hours, Z = -RK * merc(lat0) + EARTH * f.v * RAD * hours;
  const phase = (k, a, b) => [wrap((a * X + b * Z) / (ROUND * k)), wrap((-b * X + a * Z) / (ROUND * k))];
  const scale = 2 ** octave, world3 = worldLayers(layers);
  // Rain bands and the high veil are drawn out along the wind, which is the same wind everywhere: a direction
  // fixed on the sheet. Seen from a slant the streamers of a shower lean along the line of sight as well.
  const wind = steeringWind(world.weather, 15), wl = wind.baseSpeed || 1, wx = wl > 1e-6 ? wind.x / wl : 1, wz = wl > 1e-6 ? wind.z / wl : 0;
  const here = steeringWind(world.weather, frame.lat), slope = look ? ALT / Math.tan(Math.max(4, look.elevation) * RAD) : 0, az = (look?.azimuth ?? 0) * RAD;
  let fx = here.x + 7 * Math.sin(az) * slope / ALT, fz = here.z - 7 * Math.cos(az) * slope / ALT;
  const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  const along = (across, down) => [wrap((-wz * X + wx * Z) / scale / across), wrap((wx * X + wz * Z) / scale / down)];
  // the deck's masses and its finer cells are turned off the wind's line (the shader's \`turn\`), so the two sizes never fall in step
  const mx = (-wz * X + wx * Z) / scale / MASS, mz = (wx * X + wz * Z) / scale / (1.5 * MASS);
  const cx = (-wz * X + wx * Z) / scale / FINE_CELL, cz = (wx * X + wz * Z) / scale / FINE_CELL;
  return {octave, scale, windWay: [wx, wz], shaft: along(...SHAFT), cells: [along(...CELL), [wrap(.8 * mx - .6 * mz), wrap(.6 * mx + .8 * mz)], [wrap(.8 * cx - .6 * cz), wrap(.6 * cx + .8 * cz)],
      [wrap((.8 * (-wz * X + wx * Z) + .6 * (wx * X + wz * Z)) / scale / ROUGH), wrap((-.6 * (-wz * X + wx * Z) + .8 * (wx * X + wz * Z)) / scale / ROUGH)]],
    origin: world3.map(l => phase(scale, l.a, l.b)), origin2: world3.map(l => phase(scale * 2, l.a, l.b)),
    lobes: LOBES.map((size, i) => i === 1 ? [wrap((.8 * X - .6 * Z) / (size * scale)), wrap((.6 * X + .8 * Z) / (size * scale))] : [wrap(X / (size * scale)), wrap(Z / (size * scale))]),
    fall: [fx, fz]};
}

// The weather field round a picture, on a lattice of the Earth (the same nodes whatever frame the picture is
// drawn in): density, and how far the sky here is the world's and not a site's. `centre` is the middle of the
// picture in frame metres. `fixed` (a share of sky) replaces the weather for the whole picture.
export function skyField(world, frame, centre, t, fixed = null) {
  const n = SKY_NODES, here = placeOf(frame, centre.x, centre.z), lat = here.lat / RAD, lonRel = here.dlon / RAD;
  const dLat = SKY_STEP, dLon = SKY_STEP * 2 ** Math.round(Math.log2(1 / Math.max(.02, Math.cos(frame.lat * RAD))));
  const i0 = Math.round((frame.lon + lonRel) / dLon) - n / 2, j0 = Math.round(lat / dLat) - n / 2, hours = Math.floor(t / SKY_SECONDS) * SKY_SECONDS / 3600;
  const key = [frame.id, i0, j0, dLon, fixed ?? hours].join('/');
  // degrees from the frame's origin of the first node, and across the lattice
  const box = [i0 * dLon - frame.lon - dLon / 2, j0 * dLat - frame.lat - dLat / 2, n * dLon, n * dLat];
  let values = null;
  const fill = () => {
    values = new Float32Array(n * n * 4);
    const home = siteGroups(world).find(g => g.frame === frame || g.frame.id === frame.id), wx = world.weather;
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o += 4) {
      const la = (j0 + j) * dLat, lo = (i0 + i) * dLon;
      let far = 1;
      if (home) for (const s of home.sites) far = Math.min(far, smooth(NEAR, FAR, Math.hypot((lo - s.lon) * 111194.93 * Math.cos(s.lat * RAD), (la - s.lat) * 111194.93)));
      values[o] = fixed != null ? densityFor(fixed) : worldDensity(wx, Math.max(-90, Math.min(90, la)), lo, hours);
      values[o + 3] = fixed != null ? topOf(wx, la, lo, hours, values[o], []) : topOf(wx, la, lo, hours, values[o]);       // how high the top stands
      values[o + 1] = far;                                  // the pattern: 0 the site's own layout, 1 the world's
      values[o + 2] = fixed != null ? 0 : far;              // the cover: 0 the rules' cloud fraction, 1 the field at the point
    }
    return values;
  };
  // (density, pattern weight, cover weight) at a place, by the lattice as the picture reads it
  const at = (latRad, dlonRad) => {
    values ??= fill();
    const u = Math.max(0, Math.min(n - 1.0001, (dlonRad / RAD - box[0]) / dLon - .5)), v = Math.max(0, Math.min(n - 1.0001, (latRad / RAD - frame.lat - box[1]) / dLat - .5));
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = (j * n + i) * 4, read = c => (1 - b) * ((1 - a) * values[o + c] + a * values[o + 4 + c]) + b * ((1 - a) * values[o + n * 4 + c] + a * values[o + n * 4 + 4 + c]);
    return {density: read(0), pattern: read(1), cover: read(2)};
  };
  return {key, n, box, at, get values() { return values ??= fill(); }};
}

// The cloud the picture draws at a point of the deck (frame metres), by the shader's own arithmetic: the tile
// value, the threshold it is held against, and their difference. `site` is the evidence rule's cover lattice
// (coverField() in sensor-view.js) and `drift` its drift (driftOf()). The evidence rule calls a point obscured
// when edge > .01; the picture is more than half opaque exactly there.
export function drawnCloud(tile, layers, {frame, sheet, sky, site, drift}, x, z) {
  const p = placeOf(frame, x, z), s = sky.at(p.lat, p.dlon);
  const cover = s.cover <= 0 ? site.at(x, z) : s.cover >= 1 ? coverOf(s.density) : site.at(x, z) + (coverOf(s.density) - site.at(x, z)) * s.cover;
  const threshold = tile.threshold(cover);
  if (cover < .012) return {cover, threshold, value: 0, edge: -2, weight: s.pattern, density: s.density};
  let own = 0, shared = 0;
  if (s.pattern < 1) own = tile.sample(x, z, drift);
  if (s.pattern > 0) {
    const qx = RK * p.dlon, qz = -RK * (merc(p.lat) - merc(frame.lat * RAD)), o = Math.log2(K0 / Math.cos(p.lat)), fade = smooth(sheet.octave + .35, sheet.octave + .65, o), world3 = worldLayers(layers);
    const lay = (k, origin) => world3.reduce((sum, l, i) => sum + l.share * tile.read((l.a * qx + l.b * qz) / (ROUND * k) + origin[i][0], (-l.b * qx + l.a * qz) / (ROUND * k) + origin[i][1]), 0);
    shared = join(fade < 1 ? lay(sheet.scale, sheet.origin) : 0, fade > 0 ? lay(sheet.scale * 2, sheet.origin2) : 0, fade, tile.mean);
  }
  const value = join(own, shared, s.pattern, tile.mean);
  return {cover, threshold, value, edge: value - threshold, weight: s.pattern, density: s.density};
}

// What a picture needs of the atmosphere, from everything within `reach` metres of its middle: whether any
// cloud, rain or veil stands there at all, and which layout of the cloud tile serves all of it.
export function needsOf(world, frame, spot, reach, sky, site, sheet) {
  // the weather lattice's nodes over the reach, with a node to spare
  const p = placeOf(frame, spot.x, spot.z), n = sky.n, values = sky.values, dLat = sky.box[3] / n, dLon = sky.box[2] / n;
  const rLat = reach / 111194.93 + dLat, rLon = reach / (111194.93 * Math.max(.02, Math.cos(p.lat))) + dLon;
  const range = (centre, r, first, step) => [Math.max(0, Math.floor((centre - r - first) / step - .5)), Math.min(n - 1, Math.ceil((centre + r - first) / step - .5))];
  const [i0, i1] = range(p.dlon / RAD, rLon, sky.box[0], dLon), [j0, j1] = range(p.lat / RAD - frame.lat, rLat, sky.box[1], dLat);
  let thickest = 0, least = 1, most = 0, fixedCover = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const o = (j * n + i) * 4;
    thickest = Math.max(thickest, values[o]); least = Math.min(least, values[o + 1]); most = Math.max(most, values[o + 1]);
    if (values[o + 2] < 1) fixedCover = 1;
  }
  // the rules' own cover counts wherever the picture may read it: its lattice is in the frame's metres
  let covered = 0;
  if (fixedCover) {
    const m = site.n, step = site.box[2] / m, near = (centre, first) => [Math.max(0, Math.floor((centre - reach - first) / step - 1.5)), Math.min(m - 1, Math.ceil((centre + reach - first) / step + .5))];
    const [a0, a1] = near(spot.x, site.box[0]), [b0, b1] = near(spot.z, site.box[1]);
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) covered = Math.max(covered, site.values[j * m + i]);
  }
  const clear = thickest < .12 && covered < .012;
  // one octave of the world's layout serves the whole picture where the fade between two does not come into it
  const edge = lat => smooth(sheet.octave + .35, sheet.octave + .65, Math.log2(K0 / Math.max(1e-6, Math.cos(lat))));
  const oneOctave = edge(p.lat - rLat * RAD) === 0 && edge(p.lat + rLat * RAD) === 0;
  return {clear, veil: thickest > .3, rain: thickest > .62, pattern: most <= 0 ? 0 : !oneOctave ? 3 : least >= 1 ? 1 : 2, thickest, covered};
}

// A seamless heightfield of overlapping domes for cloud-top relief. Bake slopes for
// lighting and use mip levels to lose fine structure as the ground footprint widens.
let detail;
function billows() {
  if (detail) return detail;
  const n = 256, cells = 8, h = new Float32Array(n * n), rgba = new Uint8ClampedArray(4 * n * n);
  let s = 64327;
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lobes = Array.from({length: cells * cells}, () => [random(), random(), .55 + .45 * random()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x * cells / n, v = y * cells / n, col = Math.floor(u), row = Math.floor(v);
    let top = 0;
    for (let j = row - 1; j <= row + 1; j++) for (let i = col - 1; i <= col + 1; i++) {
      const [a, b, r] = lobes[((j + cells) % cells) * cells + (i + cells) % cells];
      top = Math.max(top, r - (u - i - a) ** 2 - (v - j - b) ** 2);
    }
    h[y * n + x] = Math.sqrt(top);
  }
  const at = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = 4 * (y * n + x);
    rgba[i] = 255 * at(x, y);
    rgba[i + 1] = 128 + 1500 * (at(x - 1, y) - at(x + 1, y));
    rgba[i + 2] = 128 + 1500 * (at(x, y - 1) - at(x, y + 1));
    rgba[i + 3] = random() * 255;
  }
  detail = new THREE.DataTexture(new Uint8Array(rgba.buffer), n, n);
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping;
  detail.magFilter = THREE.LinearFilter;
  detail.minFilter = THREE.LinearMipmapLinearFilter;
  detail.generateMipmaps = detail.needsUpdate = true;
  return detail;
}

const vertexShader = `
varying vec2 ground;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  ground = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const g = v => Number.isInteger(v) ? v + '.' : String(v);
// The readers of the cloud tile, as GLSL: one for each way of reading it (see the fragment shader below).
function readersOf(layers) {
  const world3 = worldLayers(layers);
  const look = (map, uv, lod) => lod ? `textureLod(${map}, ${uv}, ${lod}).r` : `texture2D(${map}, ${uv}).r`;
  const own = (count, map, lod, from = 0) => layers.slice(from, count).map(([size, c, sn, share], k, list, i = k + from) => `${share.toFixed(2)} * ${look(map, `vec2(${c.toFixed(4)} * p.x + ${sn.toFixed(4)} * p.y, ${(-sn).toFixed(4)} * p.x + ${c.toFixed(4)} * p.y) / ${size.toFixed(1)} + drift[${i}]`, lod && `${lod} - ${Math.log2(size / 512).toFixed(3)}`)}`).join(' + ');
  const shared = (count, map, lod, from = 0) => world3.slice(from, count).map((l, k, list, i = k + from) => `${l.share.toFixed(2)} * ${look(map, `vec2(${g(l.a)} * q.x + ${g(l.b)} * q.y, ${g(-l.b)} * q.x + ${g(l.a)} * q.y) + at[${i}]`, lod && `${lod} - ${Math.log2(layers[i][0] / 512).toFixed(3)}`)}`).join(' + ');
  // one of these for each way of reading: the tile at a point of the deck, p in the frame, q on the sheet, o the
  // octave the latitude calls for; weight 0 the site's own layout, 1 the world's
  const reader = (name, count, map, soft, from = 0) => `
float ${name}Own(vec2 p${soft ? ', float lod' : ''}) { return ${own(count, map, soft && 'lod', from)}; }
float ${name}Sheet(vec2 q, vec2 at[3]${soft ? ', float lod' : ''}) { return ${shared(count, map, soft && 'lod', from)}; }
float ${name}(vec2 p, vec2 q, float o, float weight${soft ? ', float lod' : ''}) {
  vec2 turns = q * (geo.w / ${ROUND.toFixed(1)});
  #if PATTERN == 0
    return ${name}Own(p${soft ? ', lod' : ''});
  #elif PATTERN == 1
    return ${name}Sheet(turns, origin${soft ? ', lod' : ''});
  #elif PATTERN == 2
    float mine = ${name}Own(p${soft ? ', lod' : ''}), world = ${name}Sheet(turns, origin${soft ? ', lod' : ''});
    return weight <= 0. ? mine : weight >= 1. ? world : ${count === 3 ? 'join' : 'mix'}(mine, world, weight);
  #else
    float fade = smoothstep(octave + .35, octave + .65, o), mine = 0., world = 0.;
    if (weight < 1.) mine = ${name}Own(p${soft ? ', lod' : ''});
    if (weight > 0.) world = fade <= 0. ? ${name}Sheet(turns, origin${soft ? ', lod' : ''}) : fade >= 1. ? ${name}Sheet(.5 * turns, origin2${soft ? ', lod - 1.' : ''})
      : ${count === 3 ? 'join' : 'mix'}(${name}Sheet(turns, origin${soft ? ', lod' : ''}), ${name}Sheet(.5 * turns, origin2${soft ? ', lod - 1.' : ''}), fade);
    return weight <= 0. ? mine : weight >= 1. ? world : ${count === 3 ? 'join' : 'mix'}(mine, world, weight);
  #endif
}`;
  return reader;
}
// What every reading of the mask needs first: the samplers and the lie of the frame, the weather lattice, the cover
// and the threshold it sets. `mean` is the tile's own mean.
const maskHead = mean => `uniform sampler2D tile, soft, coarse, quantile, lobes, lumps, skyMap, siteMap;
uniform vec4 skyBox, siteBox, geo;                   // geo: latitude of the frame's origin, its tangent, its secant; 1 / (octave scale)
uniform vec2 drift[3], origin[3], origin2[3], lobeAt[3], cellAt[4], shaftAt, windWay, fall, fallClock;
uniform vec4 storm;                                  // a cyclone: its eye in the frame's metres, its radius, how far its arms have turned
uniform vec2 offset, shadow, aim, toward, strike, sunWay;
uniform float octave, shadowOn, mistGate, hazeBase, flash, daylight, elevation, slant, severe, veilOn, merc0, sunTan;
uniform vec3 sun, airTone, cloudSun, cloudSky, cloudMul, cloudAdd;
const mat2 turn = mat2(.8,.6,-.6,.8);
const float INV_EARTH = ${(1 / EARTH).toExponential(9)}, RK = ${RK.toFixed(1)}, K0 = ${K0.toFixed(9)}, MEAN = ${mean.toFixed(6)};

// A point of the frame as latitude (radians) and longitude from the frame's origin (radians).
vec2 placeOf(vec2 p) {
  float n = -p.y * INV_EARTH, e = p.x * INV_EARTH;
  return vec2(geo.x + n - .5 * e * e * geo.y, e * geo.z * (1. + n * geo.y));
}
float merc(float lat) { return log(tan(.785398163 + .5 * lat)); }
// density, how far the pattern and the cover here are the world's (not a site's), and how high the top stands
vec4 skyAt(vec2 place) {
  return texture2D(skyMap, clamp((vec2(degrees(place.y), degrees(place.x - geo.x)) - skyBox.xy) / skyBox.zw, 0., 1.));
}
float coverAt(vec2 p, vec4 sky) {
  float k = clamp((sky.r - .12) / .68, 0., 1.), field = k * k * (3. - 2. * k);
  #if PATTERN == 1
    return field;
  #else
    return mix(texture2D(siteMap, clamp((p - siteBox.xy) / siteBox.zw, 0., 1.)).r, field, sky.b);
  #endif
}
float thresholdOf(float cover) {
  return cover < .012 ? 2. : texture2D(quantile, vec2(cover * ${(255 / 256).toFixed(5)} + ${(.5 / 256).toFixed(5)}, .5)).r;
}
float join(float a, float b, float k) { return MEAN + ((1. - k) * (a - MEAN) + k * (b - MEAN)) * inversesqrt(k * k + (1. - k) * (1. - k)); }
`;
const SHEET_OF = `// Where a place lies on the world sheet, in metres from the frame's origin, and the octave it calls for.
vec3 sheetOf(vec2 place) {
  return vec3(RK * place.y, -RK * (merc(place.x) - merc0), log2(K0 / cos(place.x)));
}
`;
// The mask on its own, for another shader that has to draw the same cloud (sensor-horizon.js, which sees it from
// the side): the readers of the picture's own mask (`pattern`, the tile itself) and of the same pattern read a
// given breadth across (`deck`, from the tile's coarser levels; `glance` the same from the nearest one of them, for a look that only asks whether cloud is near). It is given this layer's uniforms.
export const maskSource = (layers, mean, pattern) => `#define PATTERN ${pattern}\n${maskHead(mean)}${readersOf(layers)('pattern', 3, 'tile', false)}${readersOf(layers)('deck', 3, 'soft', true)}${readersOf(layers)('glance', 3, 'coarse', true)}\n${SHEET_OF}`;
// The shader is compiled for what a picture needs and no more (a software renderer runs every branch it is
// given): `pattern` 0 the site's own layout over the whole picture, 1 the world's at one octave, 2 both of those
// and the fade between, 3 that and the fade from one octave to the next (high latitudes only); `shadow` whether cloud shadow falls (not at night, not in infrared); `thermal` an infrared
// picture, which has cold tops and no sunlit relief to work out; `veil` and `rain` whether anything near the
// picture is dense enough for the high veil, or for rain; `slant` an aircraft's oblique look, which resolves a
// shower into streamers; `detail` how many sizes of billow a pixel of this picture can hold (1 to 3: the smaller
// ones average away as the field widens); `near` a picture close enough to light a cloud by
// its own outline, `wide` one wide enough that the deck's cells and masses throw shadows worth following (between
// the two a picture has both, each faded into the other); `raking` a wide picture under a sun low enough for long
// shadows; `cyclone` a picture within a cyclone's arms (2: wholly within its canopy and clear of its eye); `bank2` see the readers below; `clear` a
// sky with no cloud anywhere near the picture, where only the haze is left to draw.
const fragmentShader = (layers, mean, {pattern = 2, shadow = true, thermal = false, veil = true, rain = true, slant = true, detail = 3, near = true, bank2 = true, wide = true, raking = false, cyclone = 0, clear = false} = {}) => {
  const world3 = worldLayers(layers);
  // The tile is read three ways. The mask and its shadow read the tile itself (`tile`: no coarser levels), exactly
  // as the evidence rule's sample() does. The lie of a cloud's own top reads `soft`, the same tile with its coarser
  // levels, at the level a few pixels span. What is broad and faint (the deck's masses, a rain band) reads
  // `coarse`, the same again taking the one nearest level: half the work, and nothing there to show the step.
  // The billow tile likewise: `lobes` for a cloud's own billows, `lumps` for the deck's cells.
  const reader = readersOf(layers);
  return /* glsl */`
#define PATTERN ${pattern}
${shadow ? '#define SHADOW' : ''}
${thermal ? '#define THERMAL' : ''}
${veil ? '#define VEIL' : ''}
${rain ? '#define RAIN' : ''}
${slant ? '#define SLANT' : ''}
${near ? '#define NEAR' : ''}
${wide ? '#define WIDE' : ''}
${raking ? '#define RAKING' : ''}
${cyclone ? '#define CYCLONE ' + cyclone : ''}
${bank2 ? '#define BANK2' : ''}
#define DETAIL ${detail}
${clear ? '#define CLEAR' : ''}
varying vec2 ground;
${maskHead(mean)}
// The mask: the tile itself at its three sizes, as the evidence rule reads it.
${reader('pattern', 3, 'tile', false)}
// The two finer sizes, each read a few pixels broad: the lie of a cloud's own top, for a picture close enough to
// see it. (The broadest size barely tilts it. The finest alone does for a single cloud; the second comes in as
// the field widens, where one size would show its own repeat as a weave.)
${reader('bank', 1, 'soft', true)}
${bank2 ? reader('bankB', 2, 'soft', true, 1) : ''}
${SHEET_OF}
// The relief of the cloud top, in kilometres over the lie of the system, laid in the wind's frame and drawn out
// along it. 'Masses' ten to twenty-five kilometres across are read from the cloud tile's coarser levels (the
// turbulence the clouds themselves are cut from). On them stand 'cells' at two sizes, some four kilometres and
// some one across, read from the tile of billows: rounded domes with a crease between each and the next. The
// masses push the cells about and the larger cells the smaller, so no two patches of deck are the same patch.
vec2 windFrame(vec2 w) { return vec2(dot(w, vec2(-windWay.y, windWay.x)), dot(w, windWay)); }
float massAt(vec2 wv, float lod) {
  return textureLod(coarse, turn * (wv / vec2(${g(MASS)}, ${g(MASS * 1.5)})) + cellAt[1], max(lod - ${Math.log2(MASS / 512).toFixed(3)}, 3.)).r;
}
// The rough of the top where the mass is m: the cloud tile once more, at a size between the cells and the
// masses. It is what a wide picture has for the outline of each cloud, which it cannot see.
float roughAt(vec2 wv, float m, float lod) {
  return textureLod(coarse, (wv / ${g(ROUGH)}) * turn + cellAt[3] + vec2(.3, -.21) * (m - .5), max(lod + ${(1.2 - Math.log2(ROUGH / 512)).toFixed(3)}, 0.)).r;
}
// How far a mass stands over the deck: a layer undulates; convection ('towers' 0 to 1) stands up in towers,
// and a tower that has reached its ceiling spreads flat.
float standing(float m, float towers) {
  return mix(.35, 2.4, towers) * mix(clamp((m - .3) * 2.5, 0., 1.), smoothstep(.42, .72, m), towers);
}
// w on the world sheet (it rides the wind), cl in the frame. Gives back the way the top falls (rise over run,
// in the frame), how far the point is from the creases round its cells (0 in a lane, 1 on a dome), how far up
// its smaller cell it is, and the mass.
float relief(vec2 w, vec2 cl, float towers, float lod, out vec2 lean, out float dome, out float fine, out float mass) {
  vec2 across = vec2(-windWay.y, windWay.x), wv = windFrame(w);
  mass = massAt(wv, lod);
  #if !defined(CYCLONE) || CYCLONE < 2
  vec4 c = textureLod(lumps, wv / vec2(${g(CELL[0])}, ${g(CELL[1])}) + cellAt[0] + vec2(.5, -.35) * (mass - .5), max(lod + ${(8.5 - Math.log2(CELL[0])).toFixed(3)}, 2.));
  vec2 fall1 = across * (c.g - .5) + windWay * ((c.b - .5) * ${(CELL[0] / CELL[1]).toFixed(4)});
  #else
  vec4 c = vec4(0.); vec2 fall1 = vec2(0.);
  #endif
  #ifdef CYCLONE
  // Within a cyclone the larger cells lie along its arms, long and narrow, and turn with them.
  vec2 v = cl - storm.xy;
  // (not about the eye itself, where arms drawn to a point would be spokes: there the cells are a layer's again)
  float r = max(length(v), 3000.), cyc = (1. - smoothstep(.45 * storm.z, 1.05 * storm.z, r)) * smoothstep(25000., 70000., r);
  {
    float th = atan(-v.y, v.x) - storm.w, run = ${g(ARMS.pitch)} * log(r / ${g(ARMS.core)} + 1.);
    float size = ${(2 * Math.PI / (ARMS.pitch * ARMS.bands)).toFixed(5)} * (r + ${g(ARMS.core)});      // metres across the tile here
    vec4 a = textureLod(lumps, vec2(${(ARMS.bands / (2 * Math.PI)).toFixed(5)} * (th + run), ${g(ARMS.along)} * log(r / 1000.)) + vec2(.9, -.6) * (mass - .5), max(lod + 8.5 - log2(size), 2.));
    // (which way is downhill, from the tile's own axes: across the arms, and along them)
    vec2 outward = v / r, around = vec2(v.y, -v.x) / r;
    vec2 fallA = (a.g - .5) * ${(ARMS.bands / (2 * Math.PI)).toFixed(5)} * (around / r + outward * (${g(ARMS.pitch)} / (r + ${g(ARMS.core)}))) + (a.b - .5) * ${g(ARMS.along)} * outward / r;
    c = mix(c, a, cyc); fall1 = mix(fall1, fallA * ${g(CELL[0])}, cyc);
  }
  #endif
  vec4 f = textureLod(lumps, turn * (wv / ${g(FINE_CELL)}) + cellAt[2] + .1 * (c.gb - .5), lod + ${(9.6 - Math.log2(FINE_CELL)).toFixed(3)});
  vec2 fall2 = (f.gb - .5) * turn;
  fall2 = across * fall2.x + windWay * fall2.y;
  // (convection bubbles: its tops are lumpier than a layer's)
  float amp1 = mix(.45, .7, towers), amp2 = mix(.2, .3, towers), ceiling = towers * smoothstep(.66, .8, mass);
  // (a dome's slope steepens to a wall at its edge: taken at half, the cells are pillows and not plates)
  lean = 11. * (amp1 / ${g(CELL[0] / 1000)} * fall1 + amp2 / ${g(FINE_CELL / 1000)} * fall2) * (1. - .5 * ceiling);
  dome = 1. - max(1. - smoothstep(.25, .95, c.r), .6 * (1. - smoothstep(.25, .95, f.r)));
  fine = f.r;
  return standing(mass, towers) + amp1 * c.r + amp2 * f.r;
}

#ifdef RAIN
// Rain is a set of wind-sheared shafts below the deck. From orbit only the
// diffuse curtain is resolved. At slant angles it breaks into finer streamers.
float showers(vec2 q, vec2 local, float lod) {
  float bands = textureLod(coarse, q, lod - ${Math.log2(SHAFT[0] / 512).toFixed(3)}).r;
  #ifdef SLANT
    // Only fall speed supplies vertical motion. The bands themselves ride the wind with the storm;
    // the streamers are laid about the aim, leaning along the look.
    vec2 lean = vec2(dot(local, vec2(-fall.y, fall.x)), dot(local, fall));
    float streak = textureLod(lobes, vec2(lean.x / 940., lean.y / 24000. - fallClock.x), 0.).a;
    float sheet = textureLod(lobes, vec2(lean.x / 3100., lean.y / 62000. - fallClock.y) + .37, 0.).a;
    return .12 + .36 * bands + .34 * sheet + .26 * smoothstep(.46,.91,streak);
  #else
    return .15 + .32 * bands;
  #endif
}
#endif

void main() {
  // The far end of a shallow frame has a longer path through the surface layer.
  float distanceFactor = clamp(-dot(ground - aim, toward) * slant, -.6, .8);
  #ifdef THERMAL
  vec3 airColor = vec3(.2);
  const float thin = .31;                              // a thermal band sees a third of the haze the eye does
  #else
  vec3 airColor = airTone;                             // (mist and rain, lit as the day is: the clear air is the last pass's, sensor-film.js)
  const float thin = 1.;
  #endif
  #ifdef CLEAR
  float clearAir = min(.66, hazeBase * (1. + .62 * distanceFactor));
  gl_FragColor = vec4(airColor * clearAir, clearAir);
  #else
  // The line of sight crosses the deck toward the collector: the cloud over a ground point is the deck's at that offset.
  vec2 cloud = ground + offset;
  vec2 place = placeOf(cloud);
  vec4 sky = skyAt(place);
  vec3 sheet = sheetOf(place);
  float cover = coverAt(cloud, sky), threshold = thresholdOf(cover);
  float pixel = max(length(dFdx(ground)), length(dFdy(ground))), lod = log2(max(pixel, .01));
  float d = cover < .012 ? MEAN : pattern(cloud, sheet.xy, sheet.z, sky.g), edge = cover < .012 ? -2. : d - threshold;
  float rain = smoothstep(.62, .88, sky.r), deep = smoothstep(.72, severe, sky.r);

  float fog = min(1., mistGate * smoothstep(.12, .55, sky.r) + .62 * rain + .13 * cover);
  float air = hazeBase + fog * (.20 + .27 * d) * (1.2 - .65 * elevation) * thin;
  vec2 world = sheet.xy * geo.w;
  #ifdef RAIN
  // rain shows where the eye gets under the cloud: in the gaps and along the edges of the dense cells
  air += .41 * rain * showers(vec2(dot(world, vec2(-windWay.y, windWay.x)) / ${g(SHAFT[0])}, dot(world, windWay) / ${g(SHAFT[1])}) + shaftAt, ground - aim, lod) * (.45 + .55 * smoothstep(-.3, .0, edge)) * thin;
  #endif
  air = min(.66, air * (1. + .62 * distanceFactor));
  #ifndef THERMAL
  airColor *= 1. - .22 * rain;
  #endif

  float shade = 0.;
  #ifdef SHADOW
  {
    // the cloud the sun's ray met on its way down to this ground (the sky over there is taken to be as covered
    // as here, and the sheet to lie as it does here: a few kilometres make no odds to either)
    vec2 from = ground + shadow;
    vec3 s = vec3(sheet.xy + (shadow - offset) * (K0 / cos(place.x)), sheet.z);
    float e = pattern(from, s.xy, s.z, sky.g) - threshold;
    shade = shadowOn * smoothstep(-.075, .10, e) * (.82 + .3 * smoothstep(.0, .3, e));
  }
  #endif
  // Compose ground shadow, then marine haze, then opaque tops, in premultiplied colour.
  vec4 result = vec4(airColor * air, air + shade * (1. - air));
  float opacity = 0.;
  if (edge > -.07) {
    // The top of the deck: its cells and masses, over the lie of the system the weather field gives.
    float towers = smoothstep(.55, .8, sky.r), stretch = K0 / cos(place.x);
    vec2 lean;
    float dome, fineDome, mass, top = relief(world, cloud, towers, lod, lean, dome, fineDome, mass);
    float blur = lod + 9.2;                                  // the billow tile is 256 texels across; read soft, so its domes do not crease
    float slope = 0., lee = 0., shaded = 0.;
    vec2 warp = vec2(d, dome * .6 + .2) - .5;
    #ifndef THERMAL
    #ifdef NEAR
    {
      // Close to, a cloud is lit by its own outline: the bank read a few pixels broad, here and a little way
      // toward the sun. Lit faces, shaded faces, and the soft shadow a tower throws on the bank behind it.
      float near = 1. - smoothstep(12., 20., pixel), reach = max(150., 9. * pixel);
      vec2 sunSheet = sheet.xy + sunWay * (reach * stretch);
      float lie = bank(cloud, sheet.xy, sheet.z, sky.g, lod + 2.2);
      float drop = lie - bank(cloud + sunWay * reach, sunSheet, sheet.z, sky.g, lod + 2.2);
      #ifdef BANK2
      float second = smoothstep(5., 9., pixel), lieB = bankB(cloud, sheet.xy, sheet.z, sky.g, lod + 2.2);
      lie += second * lieB; drop += second * (lieB - bankB(cloud + sunWay * reach, sunSheet, sheet.z, sky.g, lod + 2.2));
      #endif
      slope = near * (6. + 4. * towers) * drop;
      lee = near * (.3 + .2 * towers) * smoothstep(.0, .13, -drop - .003 - sun.y * .022);
      warp.y = lie * 1.4 - .5;
    }
    #endif
    #ifdef SHADOW
    {
      // What stands between this top and the sun.
      float here = ${g(TOP)} * sky.a + top;
      vec2 sunSky = vec2(-sunWay.y, sunWay.x * geo.z) * INV_EARTH;       // a metre toward the sun, as latitude and longitude
      #ifdef WIDE
      // Across a wide field the masses shade what lies down-sun of them, and are lit as they fall toward the sun
      // (they have no slope of their own to read: it is how far they fall over that step).
      // (over a step long enough to be a slope and not the grain of the tile). Its rough is read here and a few
      // pixels toward the sun, as a cloud's own outline is close to.
      float wide = smoothstep(12., 20., pixel), far = clamp(.9 / sunTan, 2.4, 3.2);
      vec2 wv = windFrame(world), wvSun = windFrame(sunWay) * (stretch * geo.w);
      float standSun = standing(massAt(wv + wvSun * (far * 1000.), lod), towers), stand = standing(mass, towers);
      shaded = wide * smoothstep(0., .5, standSun - stand - far * sunTan);
      lean += wide * (stand - standSun) / far * sunWay;
      slope += wide * 6. * (roughAt(wv, mass, lod) - roughAt(wv + wvSun * max(6. * pixel, 180.), mass, lod));
      #endif
      #ifdef RAKING
      // Under a low sun the taller masses lay long shadows across the lower deck: the towers and the lie of the
      // system are looked for nine kilometres up-sun as well.
      {
        vec4 there = skyAt(place + sunSky * 9000.);
        float h = smoothstep(.12, .3, there.r) * (${g(TOP)} * there.a + standing(massAt(windFrame(world + sunWay * (9000. * stretch * geo.w)), lod), smoothstep(.55, .8, there.r)) + .4);
        shaded = max(shaded, smoothstep(0., 1.6, h - here - 9. * sunTan));
      }
      #endif
    }
    #endif
    #endif
    // Billows at three sizes, each only where a pixel can hold it. Deflect successive lobes with the bank
    // itself, avoiding the regular grid a tile of domes would show. Across a wide field the deck's own smaller
    // cells are its finest grain.
    float tuft = .45 * (fineDome - .7);
    vec2 grade = vec2(0.);
    #if DETAIL > 1
    float grainy = 1. - smoothstep(14., 24., pixel);
    vec3 a = textureLod(lobes, world / ${g(LOBES[0])} + lobeAt[0] + .55 * warp, blur - ${Math.log2(LOBES[0]).toFixed(3)}).rgb - .5;
    tuft = mix(tuft, .58 * a.r, grainy);
    grade = .74 * grainy * a.gb;
    #ifndef THERMAL
    float mid = 1. - smoothstep(16., 24., pixel);
    vec3 b = textureLod(lobes, turn * (world / ${g(LOBES[1])}) + lobeAt[1] + .9 * warp.yx + .05 * a.gb, blur - ${Math.log2(LOBES[1]).toFixed(3)}).rgb - .5;
    tuft += .42 * mid * b.r; grade += .68 * mid * (b.gb * turn);
    #if DETAIL > 2
    float closeUp = 1. - smoothstep(4., 14., pixel);
    vec3 c = textureLod(lobes, world / ${g(LOBES[2])} + lobeAt[2] + .13 * b.gb + 1.7 * warp, blur - ${Math.log2(LOBES[2]).toFixed(3)}).rgb - .5;
    tuft += .21 * closeUp * c.r; grade += .47 * closeUp * c.gb;
    #endif
    #endif
    #endif
    // Use the existing quantile for visibility. Only the transition around
    // its boundary is feathered. The fine texture cannot open a new gap.
    float boundary = edge - .01;
    float erosion = clamp(2.4 * tuft, -.65, .65) * min(.044, abs(boundary));
    opacity = smoothstep(-.052, .052, boundary + erosion);
    // How thick the cloud is here. A solid deck is thin along the lanes between its cells; broken cloud has its
    // gaps for lanes. Convection fills them in, and its towers are the thickest cloud there is.
    float tower = towers * smoothstep(.42, .72, mass), body = smoothstep(.3, .7, mass);
    // (the canopy of a great storm is ice cloud drawn smooth: its creases are faint)
    float canopy = smoothstep(.72, .95, sky.a);
    float lane = (1. - dome) * (.35 + .65 * smoothstep(.35, .9, cover)) * (1. - .5 * towers) * (1. - .6 * canopy);
    // (among towers the deck between them is the lower, thinner cloud)
    float thick = clamp(.9 + .12 * body - .16 * towers * (1. - tower) - .5 * lane + .16 * tower + .5 * tuft * (1. - lane), 0., 1.15);
    #ifdef THERMAL
    vec3 color = vec3(.25 - .04 * thick - .05 * sky.a - .008 * top);     // cold tops, darker than any sea: the higher, the darker
    #else
    // (a cloud top is bright in its own shade: the light inside it has been scattered many times)
    float warmth = 1. - smoothstep(.12, .49, sun.y);
    // (across a wide field a billow is a few pixels: it is the grain of the deck, and is drawn as lightly as grain)
    float grain = mix(.7, .3, smoothstep(8., 26., pixel));
    // (under a high sun the relief is drawn more than twice as steep as it stands, as any picture of cloud from orbit seems to the eye)
    vec2 tilt = mix(1., 2.5, smoothstep(.1, .6, sun.y)) * (1. - .45 * canopy) * lean + grain * grade;
    vec3 normal = normalize(vec3(tilt.x, 1., tilt.y));
    // a low sun rakes the deck: every rise is lit on one side and shaded on the other
    float facing = dot(normal, sun) / max(sun.y, .14);
    float lit = clamp(mix(1., facing, .8) + (1.1 + 1.7 * warmth) * slope - 2.4 * lee, 0., 2.);
    float rim = (1. - smoothstep(.0, .13, edge)) * smoothstep(.0, .4, slope);
    // (what is not in the sun is lit by the sky and by the cloud round it, which has scattered the sun's light many times)
    vec3 direct = cloudSun, skyLight = cloudSky + .34 * cloudSun;
    // thin cloud is grey-blue, thick cloud white; what stands in another's shade keeps only the sky's light
    vec3 color = skyLight * (.52 + .42 * thick) * (1. - .12 * shaded) + direct * ((.13 + .47 * thick) * lit * (1. - .78 * shaded) + .25 * rim);
    // the ragged cloud round a shower is grey
    color *= 1. - rain * (1. - towers) * .2;
    color = mix(vec3(.05,.066,.10) * (.55 + thick), color, smoothstep(-.14, -.04, sun.y));
    // From above a discharge lights the inside of the storm, with a narrow
    // branching channel diffused through the tops and a much broader halo.
    if (flash > 0.) {
      vec2 q = (ground - strike) / 7000.;
      float bend = d - .5 + .23 * sin(q.y * 31. + strike.x * .001);
      float x = q.x + bend * .14 + q.y * .3;
      float fork = abs(x + .74 * (q.y - .035) + .015 * sin(q.y * 135.));
      float line = min(abs(x), fork + max(0., .035 - q.y));
      float halo = exp(-dot(q, q) * 2.2);
      float arc = exp(-line * 150.) * exp(-q.y * q.y * 12.);
      color += flash * vec3(.58,.72,1.) * (halo * (.34 + .65 * (tuft + .5)) + 1.45 * arc);
    }
    #endif
    #ifndef THERMAL
    color = max(vec3(0.), color * cloudMul + cloudAdd);
    #endif
    result = mix(result, vec4(color, 1.), opacity);
  }
  #ifdef VEIL
  // A thin high veil round the storms: ice cloud above the deck, thickest over its gaps' edges. It dims, it never hides.
  {
    float veil = veilOn * smoothstep(.3, .74, sky.r) * (.35 + .65 * smoothstep(-.25, .05, edge)) * (1. - .7 * opacity);
    #ifdef THERMAL
    vec3 ice = vec3(.16);
    #else
    vec3 ice = mix(vec3(.055,.07,.105), cloudSky + .5 * cloudSun, smoothstep(-.14, -.04, sun.y));
    #endif
    result = mix(result, vec4(ice, 1.), veil);
  }
  #endif
  gl_FragColor = result;
  #endif
}`;
};

// The atmosphere of the sensor picture: one sheet on the ground under the camera, drawn last.
//   tile     the evidence rule's cloud tile (clouds() in sensor-view.js): {texture, quantile, sample, read, threshold, mean}
//   layers   its three sizes [metres across, cos and sin of its turn, share]
export function createAtmosphere(tile, layers) {
  const uniforms = {};
  for (const key of ['offset', 'shadow', 'aim', 'toward', 'strike', 'sunWay', 'shaftAt', 'windWay', 'fall', 'fallClock']) uniforms[key] = {value: new THREE.Vector2()};
  for (const key of ['octave', 'shadowOn', 'mistGate', 'hazeBase', 'flash', 'daylight', 'elevation', 'slant', 'severe', 'veilOn', 'merc0', 'sunTan']) uniforms[key] = {value: 0};
  for (const key of ['drift', 'origin', 'origin2', 'lobeAt']) uniforms[key] = {value: [0, 1, 2].map(() => new THREE.Vector2())};
  for (const key of ['skyBox', 'siteBox', 'geo', 'storm']) uniforms[key] = {value: new THREE.Vector4(0, 0, 1, 1)};
  uniforms.cellAt = {value: [0, 1, 2, 3].map(() => new THREE.Vector2())};
  for (const key of ['sun', 'airTone', 'cloudSun', 'cloudSky', 'cloudMul', 'cloudAdd']) uniforms[key] = {value: new THREE.Vector3()};
  uniforms.tile = {value: tile.texture};
  // the same tile with its coarser levels, for everything drawn soft
  const softTile = new THREE.DataTexture(tile.texture.image.data, tile.texture.image.width, tile.texture.image.height, THREE.RedFormat);
  softTile.wrapS = softTile.wrapT = THREE.RepeatWrapping; softTile.magFilter = THREE.LinearFilter; softTile.minFilter = THREE.LinearMipmapLinearFilter; softTile.generateMipmaps = softTile.needsUpdate = true;
  uniforms.soft = {value: softTile};
  const nearest = source => { const t = new THREE.DataTexture(source.image.data, source.image.width, source.image.height, source.format);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = t.needsUpdate = true; return t; };
  const coarseTile = nearest(tile.texture), lumpTile = nearest(billows());
  uniforms.coarse = {value: coarseTile}; uniforms.lumps = {value: lumpTile};
  uniforms.quantile = {value: tile.quantile};
  uniforms.lobes = {value: billows()};
  const half = THREE.DataUtils.toHalfFloat;
  const skyData = new Uint16Array(SKY_NODES * SKY_NODES * 4), skyMap = new THREE.DataTexture(skyData, SKY_NODES, SKY_NODES, THREE.RGBAFormat, THREE.HalfFloatType);
  let siteData = null, siteMap = null, skyKey = '', siteKey = '';
  skyMap.magFilter = skyMap.minFilter = THREE.LinearFilter; skyMap.wrapS = skyMap.wrapT = THREE.ClampToEdgeWrapping;
  uniforms.skyMap = {value: skyMap}; uniforms.siteMap = {value: null};
  const materials = new Map();
  const materialFor = needs => {
    const key = needs.clear ? 'clear' + (needs.thermal ? '/ir' : '') : [needs.pattern, needs.shadow ? 'shadow' : '', needs.thermal ? 'ir' : '', needs.veil ? 'veil' : '', needs.rain ? 'rain' : '', needs.slant ? 'slant' : '', needs.near ? 'near' : '', needs.wide ? 'wide' : '', needs.raking ? 'raking' : '', needs.cyclone ? 'cyclone' + needs.cyclone : '', needs.bank2 ? 'bank2' : '', needs.detail].join('/');
    if (!materials.has(key)) materials.set(key, new THREE.ShaderMaterial({vertexShader, fragmentShader: fragmentShader(layers, tile.mean, needs), uniforms,
      // The optical film reads the sheet's alpha as the strength of
      // ground contact shadows. Cloud extinguishes that signal along
      // with the light from the ground, even when its own RGB is bright.
      transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, name: 'atmosphere/' + key}));
    return materials.get(key);
  };
  // Project on the ground, then displace the cloud lookup towards the observer.
  // A physical plane at 1700 m clips out of the camera at low elevation.
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), materialFor({clear: true}));
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  mesh.name = 'atmosphere';

  // Bring the atmosphere to a picture. Everything is worked out from what is passed: nothing is kept from the
  // picture before, so an exposure redrawn from its record is the same exposure.
  //   world, frame, t      the exercise, the frame the picture is drawn in (world-frame.js), the watch time
  //   view                 the look: mode, azimuth, elevation, orbital
  //   aim, spot            where the sensor is aimed and the footprint of the picture {x, z, radius}, frame metres
  //   site, drift          the evidence rule's cover lattice and drift (coverField(), driftOf() in sensor-view.js)
  //   weather              conditions() at the aim (weather-visuals.js)
  //   flashes              false to leave lightning out (reduced motion)
  //   pixel                metres of ground under one rendered pixel at the aim, if known
  //   light, air           the light of the place (lightOn() in sky-model.js) and what the cloud is given back of the air under it
  function update({world, frame, t, view, aim, spot, site, drift, weather, flashes = true, pixel = null, light = null, air = null}) {
    const u = uniforms, thermal = view.mode === 'IR', el = Math.max(4, view.elevation) * RAD, az = view.azimuth * RAD, slope = ALT / Math.tan(el);
    const size = spot.radius * 2.6 + 2000;
    mesh.position.set(spot.x, 0, spot.z); mesh.scale.set(size, 1, size);
    const sky = skyField(world, frame, spot, t, view.cover ?? null), sheet = sheetOf(world, frame, t, layers, view);
    if (sky.key !== skyKey) {
      skyKey = sky.key;
      const values = sky.values;
      for (let i = 0; i < values.length; i++) skyData[i] = half(values[i]);
      skyMap.needsUpdate = true;
    }
    u.skyBox.value.fromArray(sky.box);
    if (site.key !== siteKey || !siteMap) {
      siteKey = site.key;
      if (!siteMap || siteData.length !== site.values.length) {
        siteMap?.dispose();
        siteData = new Uint16Array(site.values.length);
        siteMap = new THREE.DataTexture(siteData, site.n, site.n, THREE.RedFormat, THREE.HalfFloatType);
        siteMap.magFilter = siteMap.minFilter = THREE.LinearFilter; siteMap.wrapS = siteMap.wrapT = THREE.ClampToEdgeWrapping;
        u.siteMap.value = siteMap;
      }
      for (let i = 0; i < siteData.length; i++) siteData[i] = half(unit(site.values[i]));
      siteMap.needsUpdate = true;
    }
    u.siteBox.value.fromArray(site.box);
    const lat0 = frame.lat * RAD;
    u.geo.value.set(lat0, Math.tan(lat0), 1 / Math.cos(lat0), 1 / sheet.scale);
    u.octave.value = sheet.octave;
    // (the card reads a texel at its middle, the rule's sample() at its corner: half a texel between them)
    const texel = .5 / tile.texture.image.width;
    drift.forEach((v, i) => u.drift.value[i].set(v[0] + texel, v[1] + texel));
    sheet.origin.forEach((v, i) => u.origin.value[i].set(v[0] + texel, v[1] + texel));
    sheet.origin2.forEach((v, i) => u.origin2.value[i].set(v[0] + texel, v[1] + texel));
    sheet.lobes.forEach((v, i) => u.lobeAt.value[i].fromArray(v));
    sheet.cells.forEach((v, i) => u.cellAt.value[i].fromArray(v));
    u.shaftAt.value.fromArray(sheet.shaft); u.windWay.value.fromArray(sheet.windWay); u.fall.value.fromArray(sheet.fall);
    // the streamers of a shower fall at seven metres a second: seen from a slant they run along the look
    u.fallClock.value.set(wrap(7 * slope / ALT * t / 24000), wrap(7 * slope / ALT * t / 62000));
    u.offset.value.set(Math.sin(az) * slope, -Math.cos(az) * slope);
    u.aim.value.set(aim.x, aim.z); u.toward.value.set(Math.sin(az), -Math.cos(az));
    u.slant.value = ALT / 5200 / Math.tan(el) / Math.max(1, view.extent || 1);
    const {sun, daylight, wind} = weather, flat = Math.hypot(sun.x, sun.z) || 1;
    u.sun.value.set(sun.x, sun.y, sun.z);
    u.sunWay.value.set(sun.x / flat, sun.z / flat);
    // (the shadow of a deck under a sun on the horizon would lie a hundred kilometres off: it is followed as far as fourteen)
    u.shadow.value.set(sun.x, sun.z).multiplyScalar(ALT / Math.max(.12, sun.y));
    u.shadowOn.value = thermal ? 0 : .62 * daylight * unit((sun.y - .01) / .08);
    u.merc0.value = merc(lat0);
    u.sunTan.value = Math.max(.02, sun.y) / flat;
    u.daylight.value = daylight;
    u.elevation.value = Math.sin(el);
    // path radiance: a slanting look through more air is flatter and bluer; a thermal band sees a third of it
    u.hazeBase.value = thermal ? (.03 + .3 * (1 - Math.sin(el)) ** 1.5) * .31 : 0;
    if (light) {
      const {exposure: e, sky: from, bounce} = light, over = sunThrough(ALT, sun.y, light.haze), up = Math.max(0, sun.y);
      u.cloudSun.value.set(...over.map((v, c) => v * SUN_E[c] * Math.max(.16, up) * e / Math.PI));
      u.cloudSky.value.set(...from.map((v, c) => (v + bounce[c]) * e / Math.PI));
      u.airTone.value.copy(u.cloudSun.value).multiplyScalar(.32).add(u.cloudSky.value);
    }
    if (air) { u.cloudMul.value.copy(air.cloud.mul); u.cloudAdd.value.copy(air.cloud.add); } else { u.cloudMul.value.setScalar(1); u.cloudAdd.value.setScalar(0); }
    // mist lies on a slack sea under a low sun; the weather at each point says how much
    u.mistGate.value = (1 - smooth(6, 12, wind.speed)) * (1 - smooth(.02, .32, sun.y)) * (.5 + .5 * smooth(-.22, .02, sun.y));
    u.severe.value = world.weather.severe ?? .86;
    u.veilOn.value = .2;
    const lit = flashes && view.mode === 'EO' && weather.flash > 0 && weather.strike;
    u.flash.value = lit ? weather.flash : 0;
    // the exercise's cyclone, if the picture lies within its arms
    const eye = view.cover == null ? cycloneAt(world.weather, t / 3600) : null, centre = eye && toLocal(frame, eye);
    if (eye) u.storm.value.set(centre.x, centre.z, eye.km * 1000, eye.turned % (2 * Math.PI));
    // (how far the picture's middle is from the eye, and how far the picture reaches round its middle)
    const away = eye ? Math.hypot(centre.x - spot.x, centre.z - spot.z) : 0, around = (spot.whole === false ? 4 * spot.radius + 60000 : spot.radius * 1.05) + slope + 12000;
    if (lit) { const p = toLocal(frame, weather.strike); u.strike.value.set(p.x, p.z); }
    // What this picture needs of the shader. The reach is everywhere the picture reads the deck: its footprint,
    // the lean of the line of sight, the run of the shadow.
    const reach = (spot.whole === false ? 4 * spot.radius + 60000 : spot.radius * 1.05) + slope + u.shadow.value.length() + 400;
    const needs = {...needsOf(world, frame, spot, reach, sky, site, sheet), shadow: u.shadowOn.value > 0, thermal, slant: !view.orbital,
      // an oblique picture is finer in its foreground than at its aim, and coarser toward its horizon
      detail: pixel == null || !view.orbital || pixel < 14 ? 3 : pixel < 24 ? 2 : 1,
      near: pixel == null || !view.orbital || pixel < 20, wide: pixel == null || (view.orbital && pixel > 12),
      bank2: view.orbital && (pixel == null || pixel > 5),
      raking: u.shadowOn.value > 0 && u.sunTan.value < .6 && (pixel == null || (view.orbital && pixel > 12)),
      cyclone: !eye ? 0 : away + around < .45 * eye.km * 1000 && away - around > 70000 ? 2 : away - around < 1.05 * eye.km * 1000 ? 1 : 0,
    };
    mesh.material = materialFor(needs);
    return {sky, sheet, needs};
  }
  // Lightning is for a watch run near its own pace: run fast, one flash in each frame would only strobe. How far
  // to let a flash show at watch time t, from how fast the watch has moved since the last time this was asked
  // (wall-clock: it smooths what is seen live, and a held or redrawn picture is asked twice at one time and flashes in full).
  let asked = null;
  function calm(t, now = globalThis.performance?.now() ?? 0) {
    const pace = asked ? Math.abs(t - asked.t) / Math.max(.001, (now - asked.now) / 1000) : 0;
    asked = {t, now};
    return 1 - smooth(4, 12, pace);
  }
  return {mesh, update, calm, uniforms, dispose() { mesh.geometry.dispose(); for (const m of materials.values()) m.dispose(); skyMap.dispose(); siteMap?.dispose(); softTile.dispose(); coarseTile.dispose(); lumpTile.dispose(); }};
}
export const _test = {fragmentShader, vertexShader, placeOf, join, merc, NEAR, FAR, SKY_STEP, SKY_NODES, SKY_SECONDS, RK, ROUND, K0, LOBES, CELL, FINE_CELL, ROUGH, MASS, TOP, rainOf};

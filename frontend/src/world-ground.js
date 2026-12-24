// The world outside the target scenes: one sea and one sheet of country for the whole theatre, drawn round
// wherever a sensor is pointed. The sea is the water engine's (target-water.js), the country the ground
// engine's (target-ground.js); this file tells them where the coast of the map runs and what the scenes in
// view have charted for themselves.
//
//   coastField()   charts the map's coastline (Natural Earth 1:50m, the one the globe draws) over a window of
//                  at least 96 km round the aim: metres to the shore at every cell. The map has a vertex every few
//                  kilometres; the shaders add the smaller bays and points a real coast has (worldPars).
//   mainland       a scene that stands on a real coast lays a rectangle of its own ground. Its shore is carried
//                  on from where it leaves that rectangle, the country is carried on from its cut edges, and the
//                  map's coast takes over with distance: the scene is the authority on its own ground, the map
//                  beyond it, and there is no strip of sea behind the base.
//   createWorldGround()  the two meshes and their upkeep as the aim moves.
import {landRings, lakeRings} from './region.js';
import {regionTexture, nearbyWorks, REGION_HALF} from './region-maps.js';
import * as THREE from 'three';
import {worldSea, seaMotion, setSeaWeather, COAST_CELLS} from './target-water.js';
import {worldLand} from './target-ground.js';
import {radarLand} from './radar-land.js';
import {elevations, reliefSurface} from './regional-relief.js';
import {toLocal, toGeo} from './world-frame.js';
import {createGeoTerrain, padsOf, yieldPlain, yieldTraffic} from './geo-terrain.js';
import {createGeoBuildings} from './geo-buildings.js';
import {createGeoPlants} from './geo-plants.js';

const CELLS = 256, SPAN = 96000, SNAP = 12000, FAR = 2e4;
const BLEND = 5000, REACH = 26000, TAME = 2200, CLEAR = 4000, LAP = 16;
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = unit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180;
// The sea of the open theatre in the north-east monsoon, where no scene says otherwise.
const OPEN_SEA = {wind: {from: 50, speed: 6.5}, swell: {from: 62, height: 1.3, length: 120}, deep: new THREE.Color(0x143a55).multiplyScalar(.82), tone: [.035, .055]};
const COUNTRY = {color: new THREE.Color(0x68735a), tone: [.28, .56]};

let ringCache = null;
function rings() {
  // (the region's own fine coast where the pictures are drawn; the map's coarse one only if that is missing)
  const fine = landRings();
  if (fine.length) return fine;
  const source = globalThis.CA_GEO?.land50;
  if (!source?.length) return [];
  if (ringCache?.source === source) return ringCache.rings;
  const out = source.map(points => { let a = 180, b = 90, c = -180, d = -90; for (const [lon, lat] of points) { a = Math.min(a, lon); b = Math.min(b, lat); c = Math.max(c, lon); d = Math.max(d, lat); } return {points, box: [a, b, c, d]}; });
  ringCache = {source, rings: out};
  return out;
}
// Is this place land on the map? (The plain map: none of the detail the shaders add.)
export function landAt(lat, lon) {
  for (const {points, box} of rings()) {
    if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3]) continue;
    let odd = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if ((ay > lat) !== (by > lat) && lon < ax + (bx - ax) * (lat - ay) / (by - ay)) odd = !odd; }
    if (odd) return true;
  }
  return false;
}

// Metres to the nearest edge of a set of closed outlines at the centre of every cell of a grid, negative inside.
// The outlines are filled along each row, their edges are sampled, and each cell learns its nearest sample
// from its neighbours in two sweeps (the chart of a scene is drawn the same way). Returns null when no outline
// comes near the grid and none covers it: open water.
function distances(outlines, x0, z0, cell, n, holes = []) {
  const total = n * n, cover = new Uint8Array(total), x1 = x0 + n * cell, z1 = z0 + n * cell, pad = cell * 3, xs = [];
  let px = new Float32Array(1024), pz = new Float32Array(1024), count = 0, covered = false;
  // (`holes` are outlines of water inside the land, lakes: filled after the land, as not covered)
  let turn = 0;
  for (const points of holes.length ? outlines.concat(holes) : outlines) {
    const mark = turn++ < outlines.length ? 1 : 0;
    // only the edges that cross the grid's rows matter to it, however long the outline is
    const edges = [];
    for (let i = 0, k = points.length - 1; i < points.length; k = i++) { const a = points[i], b = points[k]; if (Math.max(a[1], b[1]) >= z0 && Math.min(a[1], b[1]) <= z1) edges.push(a[0], a[1], b[0], b[1]); }
    if (!edges.length) continue;
    for (let j = 0; j < n; j++) {
      const z = z0 + (j + .5) * cell;
      xs.length = 0;
      for (let e = 0; e < edges.length; e += 4) { const az = edges[e + 1], bz = edges[e + 3]; if ((az > z) !== (bz > z)) xs.push(edges[e] + (edges[e + 2] - edges[e]) * (z - az) / (bz - az)); }
      if (!xs.length) continue;
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] - x0) / cell - .5)), i1 = Math.min(n - 1, Math.floor((xs[k + 1] - x0) / cell - .5));
        for (let i = i0; i <= i1; i++) { cover[j * n + i] = mark; if (mark) covered = true; }
      }
    }
    for (let e = 0; e < edges.length; e += 4) {
      const ax = edges[e], az = edges[e + 1], bx = edges[e + 2], bz = edges[e + 3];
      if (Math.max(ax, bx) < x0 - pad || Math.min(ax, bx) > x1 + pad || Math.max(az, bz) < z0 - pad || Math.min(az, bz) > z1 + pad) continue;
      const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (cell * .5)));
      for (let k = 0; k < steps; k++) {
        const f = (k + .5) / steps, x = ax + (bx - ax) * f, z = az + (bz - az) * f;
        if (!(x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad)) continue;
        if (count === px.length) { const gx = new Float32Array(count * 2), gz = new Float32Array(count * 2); gx.set(px); gz.set(pz); px = gx; pz = gz; }
        px[count] = x; pz[count++] = z;
      }
    }
  }
  if (!count && !covered) return null;
  const out = new Float32Array(total);
  if (!count) { for (let o = 0; o < total; o++) out[o] = cover[o] ? -FAR : FAR; return out; }
  const near = new Int32Array(total).fill(-1), d2 = new Float32Array(total).fill(1e18);
  const offer = (o, cx, cz, s) => { if (s < 0) return; const dx = px[s] - cx, dz = pz[s] - cz, d = dx * dx + dz * dz; if (d < d2[o]) { d2[o] = d; near[o] = s; } };
  const X = i => x0 + (i + .5) * cell, Z = j => z0 + (j + .5) * cell;
  for (let s = 0; s < count; s++) {
    const i = Math.max(0, Math.min(n - 1, Math.floor((px[s] - x0) / cell))), j = Math.max(0, Math.min(n - 1, Math.floor((pz[s] - z0) / cell)));
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (i + di >= 0 && i + di < n && j + dj >= 0 && j + dj < n) offer((j + dj) * n + i + di, X(i + di), Z(j + dj), s);
  }
  for (let j = 0; j < n; j++) {
    const cz = Z(j);
    for (let i = 0, o = j * n; i < n; i++, o++) { const cx = X(i); if (i) offer(o, cx, cz, near[o - 1]); if (j) { offer(o, cx, cz, near[o - n]); if (i) offer(o, cx, cz, near[o - n - 1]); if (i + 1 < n) offer(o, cx, cz, near[o - n + 1]); } }
    for (let i = n - 2, o = j * n + n - 2; i >= 0; i--, o--) offer(o, X(i), cz, near[o + 1]);
  }
  for (let j = n - 1; j >= 0; j--) {
    const cz = Z(j);
    for (let i = n - 1, o = j * n + n - 1; i >= 0; i--, o--) { const cx = X(i); if (i + 1 < n) offer(o, cx, cz, near[o + 1]); if (j + 1 < n) { offer(o, cx, cz, near[o + n]); if (i + 1 < n) offer(o, cx, cz, near[o + n + 1]); if (i) offer(o, cx, cz, near[o + n - 1]); } }
    for (let i = 1, o = j * n + 1; i < n; i++, o++) offer(o, X(i), cz, near[o - 1]);
  }
  for (let o = 0; o < total; o++) { const d = near[o] < 0 ? FAR : Math.min(FAR, Math.sqrt(d2[o])); out[o] = cover[o] ? -d : d; }
  return out;
}
// The same field from a survey instead of outlines: `wet` says how much of the ground at a place is sea (nought to one,
// null where nothing is known). The shore runs where that passes three quarters, found between neighbouring cells.
function surveyedShore(wet, x0, z0, cell, n) {
  const water = new Float32Array(n * n), points = [];
  let land = false;
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) { const w = wet(x0 + (i + .5) * cell, z0 + (j + .5) * cell); water[o] = (w ?? 1) - .75; if (water[o] < 0) land = true; }
  if (!land) return null;
  const X = i => x0 + (i + .5) * cell, Z = j => z0 + (j + .5) * cell, near = new Int32Array(n * n).fill(-1), d2 = new Float32Array(n * n).fill(1e18);
  const offer = (o, x, z, s) => { if (s < 0) return; const dx = points[2 * s] - x, dz = points[2 * s + 1] - z, d = dx * dx + dz * dz; if (d < d2[o]) { d2[o] = d; near[o] = s; } };
  // A coast rebuild used to allocate three arrays for every cell.
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) for (let q = 0; q < 2; q++) {
    const p = 1 - q, k = o + (q ? n : 1);
    if (i + p >= n || j + q >= n || (water[o] < 0) === (water[k] < 0)) continue;
    const f = water[o] / (water[o] - water[k]), s = points.length / 2;
    points.push(X(i) + p * f * cell, Z(j) + q * f * cell);
    offer(o, X(i), Z(j), s); offer(k, X(i + p), Z(j + q), s);
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0, o = j * n; i < n; i++, o++) { const x = X(i), z = Z(j); if (i) offer(o, x, z, near[o - 1]); if (j) { offer(o, x, z, near[o - n]); if (i) offer(o, x, z, near[o - n - 1]); if (i + 1 < n) offer(o, x, z, near[o - n + 1]); } }
    for (let i = n - 2, o = j * n + n - 2; i >= 0; i--, o--) offer(o, X(i), Z(j), near[o + 1]);
  }
  for (let j = n - 1; j >= 0; j--) {
    for (let i = n - 1, o = j * n + n - 1; i >= 0; i--, o--) { const x = X(i), z = Z(j); if (i + 1 < n) offer(o, x, z, near[o + 1]); if (j + 1 < n) { offer(o, x, z, near[o + n]); if (i + 1 < n) offer(o, x, z, near[o + n + 1]); if (i) offer(o, x, z, near[o + n - 1]); } }
    for (let i = 1, o = j * n + 1; i < n; i++, o++) offer(o, X(i), Z(j), near[o - 1]);
  }
  for (let o = 0; o < n * n; o++) { const d = near[o] < 0 ? FAR : Math.min(FAR, Math.sqrt(d2[o])); water[o] = water[o] < 0 ? -d : d; }
  return water;
}
// The map's rings as outlines in a frame. A frame is used for many pictures, so each is worked out once.
const projected = new Map();
function outlinesIn(frame) {
  let out = projected.get(frame.id);
  if (out) return out;
  out = rings().map(ring => ({box: ring.box, points: null, ring}));
  projected.set(frame.id, out);
  if (projected.size > 6) projected.delete(projected.keys().next().value);
  return out;
}

// A scene's piece of the mainland, in the scene's own metres: the rectangle it lays (`box`), the sides on which
// that rectangle is a cut through country that runs on, and the same outline with those sides carried far off,
// so that its shore continues from the points where it left the rectangle.
export function mainlandOf(ground) {
  // (an airfield that has given its coast up to the survey has none of its own: yieldPlain in geo-terrain.js)
  if (ground?.surveyed) return null;
  // A complete island owns its coast too, but has no cut sides. Two vertices
  // on an almost vertical stretch must never extend a promontory to infinity.
  // (a scene that has left its coast and country to the survey claims none of either)
  if (ground?.yielding) return null;
  const land = ground?.island ? ground.lands[0] : ground?.lands?.find(l => l.mainland);
  if (!land) return null;
  const p = land.points, b = p.reduce((q, [x, z]) => [Math.min(q[0], x), Math.min(q[1], z), Math.max(q[2], x), Math.max(q[3], z)], [Infinity, Infinity, -Infinity, -Infinity]);
  const on = [x => Math.abs(x[0] - b[0]) < .5, x => Math.abs(x[1] - b[1]) < .5, x => Math.abs(x[0] - b[2]) < .5, x => Math.abs(x[1] - b[3]) < .5];
  // A gently rounded beach can have several successive samples within
  // half a metre of its westernmost point. Honour explicit mesh edges
  // where a district supplies them.
  const cut = ground.cutSides ?? on.map(side => !ground.island && p.some((v, i) => side(v) && side(p[(i + 1) % p.length])));
  const BIG = 150000, carried = land.chartPoints ?? p.map(v => [cut[0] && on[0](v) ? -BIG : cut[2] && on[2](v) ? BIG : v[0], cut[1] && on[1](v) ? -BIG : cut[3] && on[3](v) ? BIG : v[1]]);
  return {box: b, cut, carried, continuousCity: !!ground.continuousCity, metroOuter: !!ground.metroOuter, color: land.color, tone: [land.sar, land.ir], reach: ground.coastReach ?? REACH};
}

// The chart of the map's coast round (cx, cz) in a frame. `mainlands` are [{x, z, box, carried}] in frame
// metres: the scenes whose ground is part of the coast. Returns the fields and a reader in metres.
// Reserve the whole diagonal of a plan image before the sensor rotates.
// The shore texture fades in its outer 3% and the snapped chart centre can
// drift half a grid step. Keep both margins outside every visible corner.
export function planSpan(diagonal, offset = 0) {
  return SPAN * Math.max(1, Math.ceil((diagonal + 2 * offset + SNAP) / (.93 * SPAN)));
}

export function coastField(frame, cx, cz, mainlands = [], span = SPAN, survey = null) {
  const n = CELLS, cell = span / n, x0 = cx - span / 2, z0 = cz - span / 2;
  // the rings of the map that come near the window
  let a = 180, b = 90, c = -180, d = -90;
  for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5], [.5, 0], [.5, 1], [0, .5], [1, .5]]) { const g = toGeo(frame, x0 + u * span, z0 + v * span); a = Math.min(a, g.lon); b = Math.min(b, g.lat); c = Math.max(c, g.lon); d = Math.max(d, g.lat); }
  const outlines = [];
  if (!survey) for (const ring of outlinesIn(frame)) {
    if (ring.box[2] < a - .1 || ring.box[0] > c + .1 || ring.box[3] < b - .1 || ring.box[1] > d + .1) continue;
    ring.points ??= ring.ring.points.map(([lon, lat]) => { const p = toLocal(frame, {lat, lon}); return [p.x, p.z]; });
    outlines.push(ring.points);
  }
  const waters = [];
  if (!survey) for (const lake of lakeRings()) {
    if (lake.box[2] < a - .1 || lake.box[0] > c + .1 || lake.box[3] < b - .1 || lake.box[1] > d + .1) continue;
    waters.push(lake.points.map(([lon, lat]) => { const p = toLocal(frame, {lat, lon}); return [p.x, p.z]; }));
  }
  const charted = survey ? surveyedShore(survey, x0, z0, cell, n) : distances(outlines, x0, z0, cell, n, waters), shore = charted || new Float32Array(n * n).fill(FAR), wild = new Float32Array(n * n).fill(survey ? 0 : 1), clear = new Float32Array(n * n).fill(1);
  const near = mainlands.filter(m => m.x + m.box[2] > x0 - REACH && m.x + m.box[0] < x0 + span + REACH && m.z + m.box[3] > z0 - REACH && m.z + m.box[1] < z0 + span + REACH);
  if (near.length) {
    const own = near.map(m => distances([m.carried.map(([x, z]) => [x + m.x, z + m.z])], x0, z0, cell, n) || new Float32Array(n * n).fill(FAR));
    for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) {
      const x = x0 + (i + .5) * cell, z = z0 + (j + .5) * cell;
      let sum = shore[o], weight = 1, closest = Infinity, natural = Infinity;
      // (a surveyed coast needs no easing toward a scene's: the scene's word holds on the ground and sea cut out for it,
      // padsOf in geo-terrain.js, and the survey's everywhere else)
      if (survey) {
        near.forEach((m, k) => {
          const out = i => m.cut[i] ? 0 : Math.min(6500, m.reach ?? REACH);
          if (x > m.x + m.box[0] - out(0) && z > m.z + m.box[1] - out(1) && x < m.x + m.box[2] + out(2) && z < m.z + m.box[3] + out(3)) shore[o] = own[k][o];
          closest = Math.min(closest, Math.hypot(Math.max(m.x + m.box[0] - x, 0, x - m.x - m.box[2]), Math.max(m.z + m.box[1] - z, 0, z - m.z - m.box[3])));
        });
        clear[o] = Math.min(1, closest / CLEAR);
        continue;
      }
      near.forEach((m, k) => {
        const dist = Math.hypot(Math.max(m.x + m.box[0] - x, 0, x - m.x - m.box[2]), Math.max(m.z + m.box[1] - z, 0, z - m.z - m.box[3]));
        closest = Math.min(closest, dist);
        // A city inside a larger conurbation meets the neighbouring streets
        // at grade. Only rural/coastal edges need a belt of scrub.
        if (!m.continuousCity) natural = Math.min(natural, dist);
        const reach = m.reach ?? REACH;
        if (dist >= reach) return;
        // the scene's word is law on its own ground and fades with distance from it
        const w = dist < 1 ? 1e9 : (BLEND / dist) ** 2 * (1 - smooth(.6 * reach, reach, dist));
        sum += w * own[k][o]; weight += w;
      });
      shore[o] = sum / weight; wild[o] = survey ? 0 : smooth(0, TAME, natural); clear[o] = Math.min(1, closest / CLEAR);
    }
  }
  // The sea is not drawn seventy metres inland and beyond. These cells are far broader than the survey's, so it is kept
  // under the first two of them ashore, where the land covers it, or it would leave a gap off the finer shore.
  if (survey) for (let o = 0; o < n * n; o++) if (shore[o] < -60 && shore[o] > -2 * cell) shore[o] = -60;
  const at = (x, z) => {
    const u = (x - x0) / cell - .5, v = (z - z0) / cell - .5;
    if (u < 0 || v < 0 || u > n - 1 || v > n - 1) return {shore: FAR, wild: 0};
    const i = Math.min(n - 2, Math.floor(u)), j = Math.min(n - 2, Math.floor(v)), fu = u - i, fv = v - j, o = j * n + i;
    const mix = f => (1 - fv) * ((1 - fu) * f[o] + fu * f[o + 1]) + fv * ((1 - fu) * f[o + n] + fu * f[o + n + 1]);
    return {shore: mix(shore), wild: mix(wild)};
  };
  return {shore, wild, clear, n, cell, box: [x0, z0, span, span], at, land: !!charted || near.length > 0};
}

// Wind, swell and water colour where the aim is: each scene's own sea at the scene, the open theatre's far
// from any, and between two scenes whichever is nearer, turning from one to the other about half way.
// `weather` (conditions() at the aim, weather-visuals.js) is the wind of the watch: over the open theatre the sea
// runs before it, with a swell to match; a scene keeps the wind its coast was charted for, freshened as the
// weather freshens. With no weather it is the sea of the open theatre as it always was.
function seaAt(aim, scenes, weather = null) {
  const blank = () => ({wx: 0, wz: 0, speed: 0, sx: 0, sz: 0, height: 0, length: 0, r: 0, g: 0, b: 0, sar: 0, ir: 0});
  const add = (sum, s, w) => {
    sum.wx += w * Math.sin(s.wind.from * RAD); sum.wz += w * Math.cos(s.wind.from * RAD); sum.speed += w * s.wind.speed;
    sum.sx += w * Math.sin(s.swell.from * RAD); sum.sz += w * Math.cos(s.swell.from * RAD); sum.height += w * s.swell.height; sum.length += w * s.swell.length;
    sum.r += w * s.deep.r; sum.g += w * s.deep.g; sum.b += w * s.deep.b; sum.sar += w * s.tone[0]; sum.ir += w * s.tone[1];
  };
  const local = blank(), mix = blank();
  let total = 0, nearest = Infinity;
  for (const s of scenes) {
    if (!s.ground?.sea?.length) continue;
    const d = Math.hypot(s.x - aim.x, s.z - aim.z), w = 1 / (d + 1) ** 4;
    nearest = Math.min(nearest, d); total += w;
    add(local, {wind: s.ground.wind, swell: s.ground.swell, deep: s.ground.sea[0].wfDeep.value, tone: s.ground.sea[0].wfTone.value.toArray()}, w);
  }
  const open = total ? smooth(10000, 40000, nearest) : 1;
  for (const key of Object.keys(mix)) mix[key] = total ? local[key] / total * (1 - open) : 0;
  const deg = (x, z) => (Math.atan2(x, z) / RAD + 360) % 360;
  let far = OPEN_SEA, fresh = 1;
  if (weather) {
    const w = weather.wind, from = deg(-w.x, w.z), speed = Math.max(1.5, w.steady ?? w.baseSpeed);
    far = {...OPEN_SEA, wind: {from, speed}, swell: {from: (from + 12) % 360, height: Math.min(4.5, 1.3 * (speed / 6.5) ** 1.2), length: Math.min(260, 120 * Math.sqrt(speed / 6.5))}};
    fresh = speed / Math.max(1.5, w.baseSpeed);
  }
  add(mix, far, open);
  // (the freshening is the weather's wherever the sea is: a squall over a harbour roughens the harbour)
  mix.speed = (mix.speed - open * far.wind.speed) * fresh + open * far.wind.speed;
  return {wind: {from: deg(mix.wx, mix.wz), speed: mix.speed}, swell: {from: deg(mix.sx, mix.sz), height: mix.height, length: mix.length},
    deep: new THREE.Color(mix.r, mix.g, mix.b), tone: [mix.sar, mix.ir]};
}

export function createWorldGround(native = null) {
  const data = new Uint16Array(CELLS * CELLS * 4), texture = new THREE.DataTexture(data, CELLS, CELLS, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  // with no window charted yet the whole field is open sea
  for (let o = 0; o < CELLS * CELLS; o++) data[o * 4] = THREE.DataUtils.toHalfFloat(FAR);
  texture.needsUpdate = true;
  const field = {wfField: {value: texture}, wfFieldBox: {value: new THREE.Vector4(-SPAN / 2, -SPAN / 2, SPAN, SPAN)}, wfGeoScale: {value: new THREE.Vector2(1, 1)},
    wfCoastShift: {value: COAST_CELLS.map(() => new THREE.Vector2())}};
  const sea = worldSea(field,native), land = worldLand(field);
  // (cut fine enough to follow the Earth's curve in a free look, where every vertex falls by its own distance from
  // the point looked at: a sheet of two triangles a hundred kilometres across would sink whole by its corners' fall)
  { const fine = new THREE.PlaneGeometry(1, 1, 96, 96).rotateX(-Math.PI / 2); sea.mesh.geometry.dispose(); land.mesh.geometry.dispose(); sea.mesh.geometry = fine; land.mesh.geometry = fine; }
  const flat = land.mesh.geometry, surface = reliefSurface(CELLS, SPAN / CELLS);
  land.mesh.position.y = 3.02;                     // a hair over a scene's own ground, which it laps at the cut edges
  land.mesh.renderOrder = -1; sea.mesh.renderOrder = -2;
  // the surveyed country (geo-terrain.js), which takes the sheet's place wherever its tiles have arrived. Whoever draws
  // the world handles the two as one: one place in the scene, one pair of materials.
  const geo = createGeoTerrain(), towns = createGeoBuildings(geo), plants = createGeoPlants(geo), pads = new Map(), country = new THREE.Object3D();
  country.name = 'country'; country.add(land.mesh, geo.group); geo.group.visible = false;
  land.mesh.renderOrder = 1;
  Object.defineProperty(country, 'material', {get: () => land.mesh.material, set: m => { land.mesh.material = m; geo.setPass(m === land.mask); }});
  towns.group.add(plants.group);
  let surveyed = false, settledAt = -1, refined = {spot: '', left: 0}, built = [];
  let charted = '', current = null, motionKey = '', motion = null, radarChart = null;

  // A scene the survey has better (`ground.yields`) steps out of the world while the survey is drawn: its models, its chart
  // of the water and its claim on the ground.
  const standing = scenes => surveyed && scenes.some(s => s.ground?.yields) ? scenes.filter(s => !s.ground?.yields) : scenes;
  function stepAside(scenes) {
    for (const s of scenes) if (s.ground?.yields && s.entry) for (const o of s.entry.scn.group.children) {
      if (surveyed) { o.userData.stood ??= o.visible; o.visible = false; } else if (o.userData.stood != null) { o.visible = o.userData.stood; delete o.userData.stood; }
    }
  }

  // Wide pictures can retire both meshes and still need the shoreline
  // where a local piece of ground joins the country. Keep one chart for
  // both paths, cached by frame, centre and the scenes that shape it.
  function chart({frame, aim, scenes, span = SPAN}) {
    scenes = standing(scenes);
    const mainlands = [];
    for (const s of scenes) { const m = mainlandOf(s.ground); if (m) mainlands.push({...m, x: s.x, z: s.z, key: s.key}); }
    const cx = Math.round(aim.x / SNAP) * SNAP, cz = Math.round(aim.z / SNAP) * SNAP;
    const levelled = scenes.filter(s => s.ground?.levelRadius).map(s => [s.x, s.z, s.ground.levelRadius, (s.ground.plainLevel ?? 3.02) - 3.02]);
    // The fixed shoreline is independent of surface arrivals. Only legacy
    // tile stores need to rechart as photographs sharpen.
    const spot = [frame.id, cx, cz, span].join('/');
    if (surveyed && !geo.store.relief && (spot !== refined.spot || !geo.store.pending() && refined.left > 0 && geo.store.version !== settledAt)) {
      refined = {spot, left: spot === refined.spot ? refined.left - 1 : 2};
      settledAt = geo.store.version;
    }
    const key = [frame.id, surveyed ? settledAt : 'map', cx, cz, span, mainlands.map(m => m.key).join('+'), ...levelled].join('/');
    if (key !== charted) {
      charted = key;
      const cover = [0, 0, 0, 0];
      const wet = geo.store.relief ? geo.wetAt : (x, z) => geo.coverAt(x, z, cover)?.[3] ?? null;
      current = coastField(frame, cx, cz, mainlands, span, surveyed ? wet : null);
      // (`cover` is there for what grows or is built on the ground: the survey's shares of wood, crop, town and water)
      if (surveyed) Object.assign(current, {surveyed: true, cover: geo.coverAt, relief: current.land ? {heightAt: (x, z) => geo.heightAt(x, z) - 3.02, top: 0, samples: new Float32Array(CELLS * CELLS)} : null});
      else current.relief = current.land ? elevations(frame, current, levelled) : null;
      const half = THREE.DataUtils.toHalfFloat;
      for (let o = 0; o < CELLS * CELLS; o++) { data[o * 4] = half(Math.max(-FAR, Math.min(FAR, current.shore[o]))); data[o * 4 + 1] = half(current.wild[o]); data[o * 4 + 2] = half(current.clear[o]); data[o * 4 + 3] = current.relief ? half(current.relief.samples[o]) : 0; }
      texture.needsUpdate = true;
      field.wfFieldBox.value.fromArray(current.box);
      field.wfGeoScale.value.fromArray(frame.mapScale);
      const wrap = (v, period) => ((v % period) + period) % period;
      COAST_CELLS.forEach((cell, i) => field.wfCoastShift.value[i].set(wrap(frame.mapAt[0] / cell, 256), wrap(frame.mapAt[1] / cell, 256)));
      const [mx, mz] = frame.mapAt, hill = land.uniforms.wfHillShift.value;
      const west = toLocal(frame, {lat: 15.36, lon: 120});
      land.uniforms.wfLuzon.value.set(west.x, west.z);
      hill[0].set(wrap(mx / 19000, 1), wrap(mz / 19000, 1)); hill[1].set(wrap(mz / 6100, 1), wrap(mx / 6100, 1));
      hill[2].set(wrap((mx + mz * .6) / 1700, 1), wrap((mz + mx * .6) / 1700, 1)); hill[3].set(wrap(mx / 23000, 256), wrap(mz / 23000, 256));
      // Over open water the regional land mesh is hidden. A reef has its
      // own chart and ground. Build the regional texture when land enters
      // the chart, including when a zoom brings a distant coast into view.
      if (current.land && !surveyed) {
        const region = regionTexture(frame, REGION_HALF), works = nearbyWorks(frame, {x: cx, z: cz});
        land.uniforms.wfRegion.value = region.texture; land.uniforms.wfRegBox.value.fromArray(region.box);
        land.uniforms.wfCores.value.forEach((v, i) => { const c = works.cores[i]; if (c) v.set(c[0], c[1], c[2]); else v.set(0, 0, 0); });
      }
    }
    return {mainlands, cx, cz};
  }

  // Bring the sea and the country to this picture: `frame` from world-frame.js, `aim` and the `footprint` of
  // the picture on the ground in frame metres, `scenes` the built scenes in view [{x, z, ground}] nearest first.
  function update({frame, aim, footprint, scenes, t, weather = null, tide = 0, free = false, radar = false}) {
    scenes = standing(scenes);
    const span = footprint.diagonal ? planSpan(footprint.diagonal, Math.hypot(footprint.x-aim.x, footprint.z-aim.z)) : SPAN;
    const {mainlands, cx, cz} = chart({frame, aim, scenes, span});
    if (radar && current.land && !surveyed && radarChart !== current) {
      const map = land.uniforms.wfSurvey;
      map.value = radarLand(frame, current, map.value);
      radarChart = current;
    }
    // the ground each scene lays for itself is left to it
    // (whether the lamps are lit: on at dusk, thinner after midnight)
    { const sunUp = weather?.sun?.y ?? 1; land.uniforms.wfLights.value = (1 - Math.max(0, Math.min(1, (sunUp + .14) / .11))) * (sunUp < -.2 && weather?.sun?.x > 0 ? .72 : 1); }
    land.uniforms.wfHole.value.forEach((hole, i) => {
      const m = mainlands[i];
      if (!m) return hole.set(1, 1, -1, -1);
      // A small yard on one side of a narrow bay must leave the other shore visible.
      const beyond = m.reach < REACH ? -m.reach : -1e5;
      // Urban sheets already meet at the same elevation and share
      // vertices along their cuts. A strip of regional ground between
      // them would write over both sheets in the distance buffer.
      const lap = m.continuousCity || m.metroOuter ? 0 : LAP;
      hole.set(m.x + m.box[0] + (m.cut[0] ? lap : beyond), m.z + m.box[1] + (m.cut[1] ? lap : beyond), m.x + m.box[2] - (m.cut[2] ? lap : beyond), m.z + m.box[3] - (m.cut[3] ? lap : beyond));
    });
    // the country takes the colour of the nearest scene's own ground, so the joint does not show
    const home = mainlands.find(m => Math.hypot(m.x - aim.x, m.z - aim.z) < 60000);
    land.uniforms.wfBase.value.copy(home ? new THREE.Color(home.color) : COUNTRY.color);
    land.uniforms.wfTone.value.set(...(home ? home.tone : COUNTRY.tone), 0);
    land.mesh.visible = current.land && !surveyed;
    country.visible = current.land || surveyed;
    // Two nearby shore charts, a third when space permits, then the map.
    const withChart = scenes.filter(s => s.ground?.chart?.cols > 1 && !s.ground.surveyed);
    const give = (s, chart, bed, box) => {
      if (!s) { chart.value = sea.open.chart; bed.value = sea.open.bed; box.value.set(-1e7, -1e7, 1, 1); return; }
      const c = s.ground.chart; chart.value = c.chart; bed.value = c.bed; box.value.set(c.box[0] + s.x, c.box[1] + s.z, c.box[2], c.box[3]);
    };
    give(withChart[0], sea.uniforms.wfChart, sea.uniforms.wfBed, sea.uniforms.wfChartBox);
    give(withChart[1], sea.uniforms.wfChartB, sea.uniforms.wfBedB, sea.uniforms.wfChartBoxB);
    sea.uniforms.wfUseB.value = withChart[1] ? 1 : 0;
    sea.outerChart(withChart[2], aim, footprint.size);
    setSeaWeather(weather ? {gust: weather.wind.gust * weather.wind.baseSpeed / Math.max(1.5, weather.wind.steady), rain: weather.rain, tide, wind: weather.wind} : {});
    const state = seaAt(aim, scenes, weather), k = [state.wind.from, state.wind.speed, state.swell.from, state.swell.height, state.swell.length].map(v => v.toFixed(3)).join();
    if (k !== motionKey) { motionKey = k; motion = seaMotion(state.wind, state.swell); motion.set(sea.uniforms); }
    sea.uniforms.wfDeep.value.copy(state.deep); sea.uniforms.wfTone.value.fromArray(state.tone);
    motion.animate(sea.uniforms, t);
    sea.mesh.position.x = footprint.x;
    sea.mesh.position.z = footprint.z;
    sea.mesh.scale.set(footprint.size, 1, footprint.size);
    if (free && current.relief?.top > .1) {
      surface.fit(current, footprint);
      land.mesh.geometry = surface.geometry;
      land.mesh.position.set(cx, 3.02, cz);
      land.mesh.scale.set(1, 1, 1);
    } else {
      land.mesh.geometry = flat;
      land.mesh.position.set(footprint.x, 3.02, footprint.z);
      land.mesh.scale.copy(sea.mesh.scale);
    }
    return current;
  }
  // A held view only needs a draw when there is work it can actually do.
  // Do not poll the diagnostic stats or keep redrawing for workers in flight.
  const store = geo.store;
  let opening = false, blocked = 0, building = 0, waiting = 0, revision = 0;
  function surveyPending() {
    return store.state === 'open' && (opening || store.arrived > blocked || store.pending() < waiting ||
      store.building() < building || (surveyed && plants.deferred));
  }

  // The surveyed country for a picture whose camera is placed: called before update(), which then keeps the sheet and the
  // coast in step with it. `eye` is the free look's camera ({alt}) or null for a picture of the ground, `sight` how
  // steep the line of sight is there. Returns whether the survey covers the picture.
  function survey(renderer, {frame, camera, height, scenes, aim, eye = null, sight = 0, pixel = 0, reach, weather = null}) {
    const before = store.version, queued = store.arrived, covered = surveyed, completed = store.building() < building;
    geo.upload(renderer);
    built = padsOf(scenes.filter(s => !s.ground?.yields), pads, mainlandOf);
    const sun = weather?.sun?.y ?? 1, home = scenes.map(s => s.ground?.lands?.find(l => l.mainland && !l.mesh.userData.yields)).find(Boolean);
    const picture = {frame, camera, height, places: built, pixel, reach,
      // nothing may rise between the eye and what it looks at, nor swallow an aircraft whose climb was drawn over lower ground
      sight: eye ? {x: camera.position.x, z: camera.position.z, slope: .32, height: eye.alt - Math.min(70, .3 * (eye.agl ?? eye.alt))} : sight ? {x: aim.x, z: aim.z, slope: sight, height: 4} : null,
      curved: eye ? aim : null, horizon: eye ? Math.sqrt(2 * 6371008.8 * Math.max(2, eye.alt)) : 0,
      lights: (1 - Math.max(0, Math.min(1, (sun + .14) / .11))) * (sun < -.2 && weather?.sun?.x > 0 ? .72 : 1), daylight: weather?.daylight ?? 1,
      edge: new THREE.Color(home?.color ?? 0x68735a)};
    geo.uniforms.gShore.value = texture; if (charted && current?.surveyed) geo.uniforms.gShoreBox.value.fromArray(current.box); else geo.uniforms.gShoreBox.value.set(0, 0, 0, 0);
    surveyed = geo.update(picture);
    // (a view just opened takes the broad tiles kept ready for it, level by level, before its first picture is drawn)
    if (!surveyed && geo.store.arrived) { geo.upload(renderer); surveyed = geo.update(picture); }
    stepAside(scenes);
    geo.group.visible = towns.group.visible = surveyed;
    for (const s of scenes) if (s.ground && (s.ground.works || s.ground.whole)) leaveCountry(s, surveyed);
    if (surveyed) for (const s of scenes) if (s.ground && s.entry) { yieldPlain(s.entry.scn.group, s.ground); yieldTraffic(s.entry.scn.group, s.ground); }
    const about = {frame, camera, eye: camera.position, aim, angle: 2 / (camera.projectionMatrix.elements[5] * height), pixel, claims: built.concat(standingPiers(scenes)), night: geo.uniforms.gLights.value,
      curve: eye ? {x: aim.x, z: aim.z, k: 1 / (2 * 6371008.8)} : null};
    let planted = false;
    if (surveyed) { towns.update(about); planted = plants.update(about); land.mesh.visible = false; }
    // Uploads advance the store version even for open water. If the cache
    // could take no tiles, wait for a new arrival or camera movement.
    blocked = store.version === before ? queued : 0;
    opening = store.state === 'opening';
    building = store.building(); waiting = store.pending();
    if (covered !== surveyed || store.version !== before || completed || planted) revision++;
    return surveyed;
  }
  function dispose() {
    plants.dispose(); towns.dispose(); geo.dispose();
    texture.dispose();
    land.uniforms.wfSurvey.value?.dispose();
    flat.dispose();
    surface.geometry.dispose();
    land.mask.dispose();
    for (const m of [sea.mesh, land.mesh]) m.material.dispose();
  }
  return {sea: sea.mesh, land: country, sheet: land.mesh, landMask: land.mask, towns: towns.group, chart, update, survey, surveyPending, surveyVersion: () => revision, geo, landStats: () => { const land = geo.stats(); return {...land, tilePending: land.pending, pending: land.pending + (surveyed ? plants.stats().left : 0), planted: plants.stats().squares}; }, dispose, coast: field, field: () => current};
}
// A scene on a mapped coast draws a flat copy of it where there is no survey, and puts it away where there is: its land that
// `yields`, and all of a scene whose ground is `whole` but what is marked `real` (it stands where the thing itself does).
export function leaveCountry({ground, entry}, surveyed) {
  if (ground.yielding === surveyed) { if (!ground.whole) return; }
  ground.yielding = surveyed;
  for (const l of ground.lands) if (l.mesh.userData.yields) l.mesh.visible = (l.mesh.userData.yields === 'fill') === surveyed;
  if (ground.whole && entry) { entry.scn.group.userData.yielding = surveyed; for (const o of entry.scn.group.children) if (o.userData.real) o.visible = surveyed; else if (!o.userData.yields) o.visible = !surveyed; }
}
// The mapped piers and breakwaters a scene stands up itself (`ground.standing`: the first point of each on the map), so that the
// survey's own plain ones are not drawn inside them.
function standingPiers(scenes) { const out = []; for (const {x, z, ground} of scenes) for (const [a, b] of ground?.standing || []) out.push({box: [x + a - 3, z + b - 3, x + a + 3, z + b + 3]}); return out; }
export const _test = {distances, surveyedShore, seaAt, CELLS, SPAN, LAP};

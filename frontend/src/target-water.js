// The water of every target scene, in metres: one sea surface whose colour follows a chart of depth and
// bottom, whose texture follows wind, swell and shelter, and which breaks where the chart says the coast is.
// x is east, z is south, the water surface is y = 0. Nothing here needs a canvas, so scenes build under node.
//
// How the pieces fit:
//   note()         scenes describe their coast as they are laid out: land outlines, shoals, plumes
//   chartOf()      once the scene is complete, one chart is drawn from all of it: distance to the shore,
//                  depth, exposure to wind and to swell, and what the bottom and the shoreline are
//   placeChart()   a place more than one scene stands in (an atoll 17 km long with a requirement at each end) is
//                  charted once for all of them: the whole of it coarsely, with a finer window on each site
//   seaMaterial()  the surface shader reads that chart, the sun, and where the collector really is
//   wake()         a moving hull lays its own Kelvin pattern and turbulent wake over the surface
//   worldSea()     the one sea of the continuous world: the same surface, reading the charts of the scenes in
//                  view and, where no scene has charted the water, the coast of the map (world-ground.js)
import * as THREE from 'three';
import {inside} from './land-outlines.js';
import {look} from './target-core.js';
import {showerPars,showerFragment} from './water-rain.js';
import {seaPars as nativeSeaPars, seaOptics} from './unreal-sea.js';
import {wakeClock, foamPars} from './water-foam.js';
import {hullReflections} from './hull-reflection.js';

export function random(seed) {
  let s = 0;
  for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const RAD = Math.PI / 180, G = 9.81;
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = unit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// The picture replays at up to 3,600 times real time and is redrawn a few times a second, so a sea moving
// at its true speed would be unrelated noise from one frame to the next. Wave phase therefore advances at a
// small fraction of its real rate: still in an exposure, drifting at the default playback speed, never boiling.
const SLOW = 1 / 200;

// The weather of the moment on every sea (weather-visuals.js conditions(); the continuous world sets it for each
// picture): x how hard the wind is blowing against its steady strength (gusts roughen the short waves and raise
// whitecaps without moving a crest), y rain (0 to 1), z the tide in metres about mean level (it deepens and
// shoals the water over a reef; the shoreline and everything afloat stay where the scene put them).
// Left alone it is a steady breeze, no rain and mean tide: the sea as it was before there was weather.
const seaWeather = {value: new THREE.Vector4(1, 0, 0, 0)};
// Air blowing over a sheltered bay need not come from the direction
// of its swell. Retain both and leave a calm default for still previews.
const air = {value:new THREE.Vector3()};
export function setSeaWeather({gust=0,rain=0,tide=0,wind}={}) {
  seaWeather.value.set(Math.max(.55, Math.min(1.6, 1 + 1.6 * gust)), unit(rain), tide, 0);
  const speed=wind && Math.hypot(wind.x,wind.z);
  if (speed>.001) air.value.set(wind.x/speed,wind.z/speed,wind.speed ?? speed);
  else air.value.set(0,0,0);
}

// ---------------------------------------------------------------------------------------------------
// What a scene says about its coast while it is being laid out. finishGround() collects it.
const pending = [];
export function note(g, record) { pending.push({g, ...record}); return record; }
// Everything noted under `group` since the last scene was finished. Notes left by a scene that was never
// finished (a test that calls a scene function directly) are dropped, not inherited.
// What `lay` notes, kept apart from the scene that is being laid out round it.
export function gathered(lay) { const kept = pending.splice(0); try { lay(); return pending.splice(0); } finally { pending.push(...kept); } }
export function taken(group) {
  const mine = pending.filter(r => { for (let o = r.g; o; o = o.parent) if (o === group) return true; return false; });
  pending.length = 0;
  return mine;
}

// ---------------------------------------------------------------------------------------------------
// Two shared tiles. `grain` is independent noise in four channels. `waves` is a patch of wind sea: its slope
// in red and green, the mean square slope in blue and its height in alpha, with every mip level computed
// here so that a coarse look gets the true average slope and the roughness it can no longer see.
let tiles;
export function seaTiles() {
  if (tiles) return tiles;
  const N = 256, rnd = random('watchfloor/sea');
  const noise = new Uint8Array(N * N * 4);
  for (let i = 0; i < noise.length; i++) noise[i] = Math.floor(rnd() * 256);
  const grain = new THREE.DataTexture(noise, N, N, THREE.RGBAFormat);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.magFilter = THREE.LinearFilter; grain.minFilter = THREE.LinearMipmapLinearFilter;
  grain.generateMipmaps = true; grain.needsUpdate = true;

  // A wind sea is a sum of wave trains spread about the wind (+u). Whole numbers of waves fit the tile, so it
  // repeats without a seam; the shader lays it at several sizes and angles so that no repeat shows.
  const cos = Float32Array.from({length: N}, (_, i) => Math.cos(i / N * Math.PI * 2)), sin = Float32Array.from({length: N}, (_, i) => Math.sin(i / N * Math.PI * 2));
  let h = new Float32Array(N * N), su = new Float32Array(N * N), sv = new Float32Array(N * N);
  for (let c = 0; c < 60; c++) {
    const octave = rnd(), k = 4 * 11 ** octave, spread = (rnd() + rnd() + rnd() - 1.5) * (.8 + .9 * octave);      // short waves run further off the wind
    const ku = Math.max(1, Math.round(k * Math.cos(spread))), kv = Math.round(k * Math.sin(spread)), phase = Math.floor(rnd() * N);
    const kk = Math.hypot(ku, kv), a = kk ** -1.5 * Math.exp(-.62 * (8 / kk) ** 2);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const at = (ku * i + kv * j + phase) & (N - 1), o = j * N + i;
      h[o] += a * cos[at]; su[o] -= a * ku * sin[at]; sv[o] -= a * kv * sin[at];
    }
  }
  let mean = 0, high = 0;
  for (let i = 0; i < N * N; i++) { mean += su[i] * su[i] + sv[i] * sv[i]; high = Math.max(high, Math.abs(h[i])); }
  const norm = 1 / Math.sqrt(mean / (N * N));
  let sq = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { su[i] *= norm; sv[i] *= norm; sq[i] = su[i] * su[i] + sv[i] * sv[i]; h[i] = .5 + .5 * h[i] / high; }
  const byte = v => Math.max(0, Math.min(255, Math.round(v * 255))), mipmaps = [];
  for (let n = N; n >= 1; n >>= 1) {
    const data = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) data.set([byte(.5 + su[i] / 8), byte(.5 + sv[i] / 8), byte(sq[i] / 16), byte(h[i])], i * 4);
    mipmaps.push({data, width: n, height: n});
    if (n === 1) break;
    const m = n >> 1, half = src => { const out = new Float32Array(m * m);
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) out[j * m + i] = (src[2 * j * n + 2 * i] + src[2 * j * n + 2 * i + 1] + src[(2 * j + 1) * n + 2 * i] + src[(2 * j + 1) * n + 2 * i + 1]) / 4;
      return out; };
    su = half(su); sv = half(sv); sq = half(sq); h = half(h);
  }
  const waves = new THREE.DataTexture(mipmaps[0].data, N, N, THREE.RGBAFormat);
  waves.mipmaps = mipmaps; waves.generateMipmaps = false;
  waves.wrapS = waves.wrapT = THREE.RepeatWrapping; waves.magFilter = THREE.LinearFilter; waves.minFilter = THREE.LinearMipmapLinearFilter;
  waves.anisotropy = 8; waves.needsUpdate = true;
  return tiles = {grain, waves};
}

// ---------------------------------------------------------------------------------------------------
// The chart of one scene's coast.
const boundsOf = points => points.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity]);
const DEEP = 90;                       // metres: deeper than any colour can tell
// How far the bed lies below the waterline `d` metres off each kind of shore.
const beachDepth = d => d < 60 ? .04 + .05 * d : 3 + (d - 60) * .32;
const stoneDepth = d => 1.2 + .55 * d;
const OPEN = {shore: 1e3, depth: DEEP, wind: 1, swell: 1, surf: 0, reef: 0, turbid: 0};

// For every cell of a grid, the nearest of a set of points: its index and the square of the distance to it.
// Each cell learns its nearest point from its neighbours in two sweeps, and keeps the point itself, so the
// distance is exact to a fraction of a cell. Points up to `pad` metres outside the grid count too.
// Where only the first `limit` metres matter and the points are few, each point is offered to the cells round it instead.
function nearest(grid, px, pz, pad = 0, limit = 0) {
  const {x0, z0, cell, cols, rows} = grid, n = cols * rows, near = new Int32Array(n).fill(-1), d2 = new Float32Array(n).fill(1e12);
  const offer = (o, cx, cz, s) => { if (s < 0) return; const dx = px[s] - cx, dz = pz[s] - cz, d = dx * dx + dz * dz; if (d < d2[o]) { d2[o] = d; near[o] = s; } };
  const X = i => x0 + (i + .5) * cell, Z = j => z0 + (j + .5) * cell, x1 = x0 + cols * cell, z1 = z0 + rows * cell;
  if (limit && px.length * (2 * limit / cell) ** 2 < 8 * n) {
    for (let s = 0; s < px.length; s++) {
      const i0 = Math.max(0, Math.floor((px[s] - limit - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((px[s] + limit - x0) / cell)), j0 = Math.max(0, Math.floor((pz[s] - limit - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((pz[s] + limit - z0) / cell));
      for (let j = j0; j <= j1; j++) { const dz = pz[s] - Z(j), row = j * cols; for (let i = i0; i <= i1; i++) { const dx = px[s] - (x0 + (i + .5) * cell), d = dx * dx + dz * dz; if (d < d2[row + i]) { d2[row + i] = d; near[row + i] = s; } } }
    }
    return {near, d2};
  }
  let any = false;
  for (let s = 0; s < px.length; s++) {
    if (px[s] < x0 - pad || px[s] > x1 + pad || pz[s] < z0 - pad || pz[s] > z1 + pad) continue;
    let i = Math.floor((px[s] - x0) / cell), j = Math.floor((pz[s] - z0) / cell);
    if (pad) { i = Math.max(0, Math.min(cols - 1, i)); j = Math.max(0, Math.min(rows - 1, j)); }
    any = true;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (i + di >= 0 && i + di < cols && j + dj >= 0 && j + dj < rows) offer((j + dj) * cols + i + di, X(i + di), Z(j + dj), s);
  }
  if (any) {
    for (let j = 0; j < rows; j++) {
      const cz = Z(j);
      for (let i = 0, o = j * cols; i < cols; i++, o++) { const cx = x0 + (i + .5) * cell; if (i) offer(o, cx, cz, near[o - 1]); if (j) { offer(o, cx, cz, near[o - cols]); if (i) offer(o, cx, cz, near[o - cols - 1]); if (i + 1 < cols) offer(o, cx, cz, near[o - cols + 1]); } }
      for (let i = cols - 2, o = j * cols + cols - 2; i >= 0; i--, o--) offer(o, x0 + (i + .5) * cell, cz, near[o + 1]);
    }
    for (let j = rows - 1; j >= 0; j--) {
      const cz = Z(j);
      for (let i = cols - 1, o = j * cols + cols - 1; i >= 0; i--, o--) { const cx = x0 + (i + .5) * cell; if (i + 1 < cols) offer(o, cx, cz, near[o + 1]); if (j + 1 < rows) { offer(o, cx, cz, near[o + cols]); if (i + 1 < cols) offer(o, cx, cz, near[o + cols + 1]); if (i) offer(o, cx, cz, near[o + cols - 1]); } }
      for (let i = 1, o = j * cols + 1; i < cols; i++, o++) offer(o, x0 + (i + .5) * cell, cz, near[o - 1]);
    }
  }
  return {near, d2};
}
// The distance from each cell of a grid to a path, out to `reach` metres and no further (beyond it, infinity):
// each stretch of the path is offered to the cells round it.
function beside(grid, path, reach) {
  const {x0, z0, cell, cols, rows} = grid, out = new Float32Array(cols * rows).fill(Infinity);
  for (let k = 0; k + 1 < path.length; k++) {
    const ax = path[k][0], az = path[k][1], ux = path[k + 1][0] - ax, uz = path[k + 1][1] - az, uu = ux * ux + uz * uz || 1;
    const i0 = Math.max(0, Math.floor((Math.min(ax, ax + ux) - reach - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((Math.max(ax, ax + ux) + reach - x0) / cell));
    const j0 = Math.max(0, Math.floor((Math.min(az, az + uz) - reach - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((Math.max(az, az + uz) + reach - z0) / cell));
    for (let j = j0; j <= j1; j++) {
      const dz = z0 + (j + .5) * cell - az, row = j * cols;
      for (let i = i0; i <= i1; i++) { const dx = x0 + (i + .5) * cell - ax, t = unit((dx * ux + dz * uz) / uu), ex = dx - t * ux, ez = dz - t * uz, d = ex * ex + ez * ez; if (d < out[row + i]) out[row + i] = d; }
    }
  }
  for (let o = 0; o < out.length; o++) out[o] = out[o] > reach * reach ? Infinity : Math.sqrt(out[o]);
  return out;
}
// The same, roughly and with no limit, for what only needs to know about how far off a reef is: worked out on
// every few cells and read between them.
function roughlyBeside(grid, path) {
  const k = Math.max(1, Math.round(100 / grid.cell)), low = {x0: grid.x0, z0: grid.z0, cell: grid.cell * k, cols: Math.ceil(grid.cols / k) + 1, rows: Math.ceil(grid.rows / k) + 1}, px = [], pz = [];
  for (let s = 0; s + 1 < path.length; s++) { const [ax, az] = path[s], [bx, bz] = path[s + 1], steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (low.cell * .5)));
    for (let q = 0; q <= steps; q++) { px.push(ax + (bx - ax) * q / steps); pz.push(az + (bz - az) * q / steps); } }
  const {d2} = nearest(low, Float32Array.from(px), Float32Array.from(pz), 1500), d = d2.map(Math.sqrt), out = new Float32Array(grid.cols * grid.rows);
  for (let j = 0, o = 0; j < grid.rows; j++) {
    const v = Math.min(low.rows - 1.001, Math.max(0, (j + .5) / k - .5)), q = Math.floor(v), c = v - q;
    for (let i = 0; i < grid.cols; i++, o++) { const u = Math.min(low.cols - 1.001, Math.max(0, (i + .5) / k - .5)), p = Math.floor(u), a = u - p, at = q * low.cols + p;
      out[o] = (1 - c) * ((1 - a) * d[at] + a * d[at + 1]) + c * ((1 - a) * d[at + low.cols] + a * d[at + low.cols + 1]); }
  }
  return out;
}
// The cells of a grid that lie inside a closed outline, marked in `mask`.
function fill(grid, points, bounds, mask) {
  const {x0, z0, cell, cols, rows} = grid;
  const j0 = Math.max(0, Math.floor((bounds[1] - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((bounds[3] - z0) / cell));
  if (j0 > j1) return;
  // only the edges that cross the grid's rows matter to it, however long the outline is
  const zLow = z0 + (j0 + .5) * cell, zHigh = z0 + (j1 + .5) * cell, edges = [];
  for (let i = 0, k = points.length - 1; i < points.length; k = i++) { const a = points[i], b = points[k]; if (Math.max(a[1], b[1]) >= zLow && Math.min(a[1], b[1]) <= zHigh) edges.push(a[0], a[1], b[0], b[1]); }
  const xs = [];
  for (let j = j0; j <= j1; j++) {
    const z = z0 + (j + .5) * cell;
    xs.length = 0;
    for (let e = 0; e < edges.length; e += 4) { const az = edges[e + 1], bz = edges[e + 3]; if ((az > z) !== (bz > z)) xs.push(edges[e] + (edges[e + 2] - edges[e]) * (z - az) / (bz - az)); }
    if (!xs.length) continue;
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k] - x0) / cell - .5)), i1 = Math.min(cols - 1, Math.floor((xs[k + 1] - x0) / cell - .5));
      for (let i = i0; i <= i1; i++) mask[j * cols + i] = 1;
    }
  }
}

// What a set of lands, shoals, lagoons, channels and plumes makes of the water on one grid
// ({x0, z0, cell, cols, rows}): distance to the shore, depth, how the nearest shore takes the sea, reef and
// sediment. `rawDepth` is the depth before it is softened, which is what stops a wave.
function fieldsOn(grid, {lands = [], shoals = [], lagoons = [], channels = [], plumes = []}) {
  const {x0, z0, cell, cols, rows} = grid, n = cols * rows, x1 = x0 + cols * cell, z1 = z0 + rows * cell;
  const X = i => x0 + (i + .5) * cell, Z = j => z0 + (j + .5) * cell;
  // 1. Where the land is: every outline filled at the cell centres.
  const cover = new Uint8Array(n);
  for (const l of lands) { l.bounds ??= boundsOf(l.points); fill(grid, l.points, l.bounds, cover); }
  // 2. The shoreline itself: points along every outline that face water (an edge buried in other land is not
  //    a shore). Each carries how its shore takes the sea.
  const sx = [], sz = [], ss = [], reach = 900;
  lands.forEach((land, self) => {
    const {points, bounds} = land;
    if (bounds[2] < x0 - reach || bounds[0] > x1 + reach || bounds[3] < z0 - reach || bounds[1] > z1 + reach) return;
    let area = 0;
    for (let i = 0, k = points.length - 1; i < points.length; k = i++) area += (points[k][0] - points[i][0]) * (points[k][1] + points[i][1]);
    const turn = area > 0 ? 1 : -1;
    for (let i = 0; i < points.length; i++) {
      const [ax, az] = points[i], [bx, bz] = points[(i + 1) % points.length], len = Math.hypot(bx - ax, bz - az);
      if (len < 1e-6) continue;
      const ox = (bz - az) / len * turn, oz = -(bx - ax) / len * turn, steps = Math.max(1, Math.ceil(len / (cell * .5)));
      for (let k = 0; k < steps; k++) {
        const f = (k + .5) / steps, x = ax + (bx - ax) * f, z = az + (bz - az) * f, tx = x + ox * .6, tz = z + oz * .6;
        if (lands.some((other, o) => o !== self && tx >= other.bounds[0] && tx <= other.bounds[2] && tz >= other.bounds[1] && tz <= other.bounds[3] && inside(other.points, tx, tz))) continue;
        sx.push(x); sz.push(z); ss.push(land.surf);
      }
    }
  });
  // 3. Distance to the nearest shore point. A grid that is a window on a wider place (`grid.window`) also
  //    hears of shores just outside it, so that it agrees with the charts round it.
  const {near, d2} = nearest(grid, Float32Array.from(sx), Float32Array.from(sz), grid.window ? reach : 0, grid.place ? 1000 : 0);
  const shore = new Float32Array(n), surf = new Float32Array(n);
  for (let o = 0; o < n; o++) { const d = near[o] < 0 ? 1e3 : Math.sqrt(d2[o]); shore[o] = cover[o] ? -d : d; surf[o] = near[o] < 0 ? 0 : ss[near[o]]; }

  // 4. Depth: deep unless a shoal says otherwise, shelving up to every beach and stone slope.
  const depth = new Float32Array(n).fill(DEEP), reef = new Float32Array(n);
  // the distance from every cell to a path, worked out once for all the bands that follow it, as far as the widest of them reaches
  const widest = new Map(), along = new Map(), pathDistance = path => { if (!along.has(path)) along.set(path, beside(grid, path, widest.get(path))); return along.get(path); };
  for (const s of [...shoals, ...channels]) if (s.path) widest.set(s.path, Math.max(widest.get(s.path) || 0, s.width * .75));
  for (const s of shoals) {
    if (s.path && s.x == null) { const q = boundsOf(s.path); s.x = (q[0] + q[2]) / 2; s.z = (q[1] + q[3]) / 2; s.rx = (q[2] - q[0]) / 2 + s.width / 2; s.rz = (q[3] - q[1]) / 2 + s.width / 2; }
    const wobble = random(`shoal/${s.x}/${s.z}/${s.rx}`), ph = [wobble() * 7, wobble() * 7, wobble() * 7];
    const i0 = Math.max(0, Math.floor((s.x - s.rx * 1.3 - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((s.x + s.rx * 1.3 - x0) / cell));
    const j0 = Math.max(0, Math.floor((s.z - s.rz * 1.3 - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((s.z + s.rz * 1.3 - z0) / cell));
    if (i0 > i1 || j0 > j1) continue;
    const lay = (o, rho) => {
      const w = smooth(1.18, .72, rho);
      if (w <= 0) return;
      depth[o] = Math.min(depth[o], s.depth * (DEEP / s.depth) ** (1 - w));        // the slope steepens as it falls away
      // A mixed seabed may specify partial coral cover. This masks
      // the tint of the bottom without changing the charted depth.
      if (s.reef) reef[o] = Math.max(reef[o], Number(s.reef) * smooth(.08, .94, w));
    };
    if (s.path) {
      // a reef drawn as a band along a path is charted like any other shoal, by its distance from the path
      const from = pathDistance(s.path), half = s.width / 2, far = half * 1.4, fine = cell < 14 ? .03 : 0;      // a wobble shorter than the cells would only be noise
      for (let j = j0; j <= j1; j++) for (let i = i0, o = j * cols + i0; i <= i1; i++, o++) {
        if (from[o] > far) continue;
        const x = x0 + (i + .5) * cell, z = z0 + (j + .5) * cell;
        lay(o, from[o] / half * (1 + .08 * Math.sin(x / 131 + z / 57 + ph[0]) + .06 * Math.sin(x / 47 - z / 89 + ph[1]) + .04 * Math.sin((x + z) / 23 + ph[2]) + fine * Math.sin(x / 11 - z / 17)));       // a reef edge is never a ruled line
      }
      continue;
    }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (X(i) - s.x) / s.rx, dz = (Z(j) - s.z) / s.rz;
      let rho;
      if (s.square) { const qx = Math.abs(dx), qz = Math.abs(dz), edge = Math.min(s.rx, s.rz) * .35;       // a shelf: a rectangle with soft ends
        rho = 1 + (Math.hypot(Math.max(0, (qx - 1) * s.rx + edge), Math.max(0, (qz - 1) * s.rz + edge)) + Math.min(0, Math.max((qx - 1) * s.rx + edge, (qz - 1) * s.rz + edge)) - edge) / (Math.min(s.rx, s.rz) * .8);
      } else {
        rho = Math.hypot(dx, dz);
        if (rho > 1.4) continue;
        // an irregular edge; the middle of the shoal does not need it
        if (rho > .6) { const a = Math.atan2(dz, dx); rho *= 1 + .07 * Math.sin(3 * a + ph[0]) + .05 * Math.sin(5 * a + ph[1]) + .03 * Math.sin(9 * a + ph[2]); }
      }
      lay(j * cols + i, rho);
    }
  }
  // A lagoon: everything inside an outline, its floor rolling a little, shoaling over an apron of sand to the
  // reef that rings it. The reef itself is a band along `rim`; where the rim is broken the apron is too.
  // Pack the distance into a coral lagoon in bed.a. High island
  // charts use that channel for hills and have no lagoon record.
  const basin = lagoons.some(l => l.reef && l.rim) ? new Uint8Array(n) : null;
  for (const lagoon of lagoons) {
    lagoon.bounds ??= boundsOf(lagoon.outline);
    const q = lagoon.bounds;
    if (q[2] < x0 || q[0] > x1 || q[3] < z0 || q[1] > z1) continue;
    const within = new Uint8Array(n), from = lagoon.rim ? roughlyBeside(grid, lagoon.rim) : null, {apron} = lagoon;
    fill(grid, lagoon.outline, q, within);
    // the floor rolls: 1 + .14 sin(x / 1900 + 1.3) sin(z / 1400 + .4) + .08 sin((x - z) / 640 + 2.1) + .05 sin((x + 2z) / 310),
    // from the sines and cosines of each column and row
    const col = Float64Array.from({length: cols * 5}, (_, k) => { const x = X(Math.floor(k / 5)); return [Math.sin(x / 1900 + 1.3), Math.sin(x / 640 + 2.1), Math.cos(x / 640 + 2.1), Math.sin(x / 310), Math.cos(x / 310)][k % 5]; });
    for (let j = 0, o = 0; j < rows; j++) {
      const z = Z(j), a = .14 * Math.sin(z / 1400 + .4), sb = Math.sin(z / 640), cb = Math.cos(z / 640), sc = Math.sin(z / 155), cc = Math.cos(z / 155);
      for (let i = 0, k = 0; i < cols; i++, o++, k += 5) {
        if (!within[o]) continue;
        const floor = lagoon.depth * (1 + a * col[k] + .08 * (col[k + 1] * cb - col[k + 2] * sb) + .05 * (col[k + 3] * cc + col[k + 4] * sc));
        let d = floor;
        if (from && from[o] < apron.width) { const rise = 1 - smooth(0, apron.width, from[o]); d = floor - (floor - apron.depth) * rise * Math.sqrt(rise); }
        if (d < depth[o]) depth[o] = d;
        if (lagoon.reef) {
          reef[o] = 1;
          if (from) basin[o] = Math.round(255 * smooth(.21, .98, from[o] / apron.width));
        }
      }
    }
  }
  // A channel is cut through whatever shoals it crosses: it can only deepen.
  for (const ch of channels) {
    const from = pathDistance(ch.path), half = ch.width / 2;
    for (let o = 0; o < n; o++) {
      if (from[o] > half * 1.3) continue;
      const w = smooth(1.3, .55, from[o] / half);
      if (depth[o] < ch.depth) depth[o] += (ch.depth - depth[o]) * w;
    }
  }
  for (let o = 0; o < n; o++) {
    const d = shore[o];
    if (d <= 0) { depth[o] = 0; continue; }
    if (surf[o] > .8) depth[o] = Math.min(depth[o], beachDepth(d)); else if (surf[o] > .3) depth[o] = Math.min(depth[o], stoneDepth(d));
  }
  const blur = (src, r) => {                      // a box blur, used to take the seams out of nearest-shore fields
    const tmp = new Float32Array(n), out = new Float32Array(n);
    for (let j = 0; j < rows; j++) { let sum = 0, count = 0; for (let i = -r; i < cols; i++) { if (i + r < cols) { sum += src[j * cols + i + r]; count++; } if (i - r - 1 >= 0) { sum -= src[j * cols + i - r - 1]; count--; } if (i >= 0) tmp[j * cols + i] = sum / count; } }
    for (let i = 0; i < cols; i++) { let sum = 0, count = 0; for (let j = -r; j < rows; j++) { if (j + r < rows) { sum += tmp[(j + r) * cols + i]; count++; } if (j - r - 1 >= 0) { sum -= tmp[(j - r - 1) * cols + i]; count--; } if (j >= 0) out[j * cols + i] = sum / count; } }
    return out;
  };
  // (cells tens of metres across are soft enough as they are: softened again, a reef flat would lose half its width)
  const soft = blur(surf, grid.coarse ? 1 : 3), softReef = blur(reef, grid.coarse ? 1 : 2), bedDepth = grid.coarse ? depth : blur(depth, 1);

  // 5. Sediment in the water: each plume streaks away from its source, widening and thinning.
  const turbid = new Float32Array(n);
  for (const p of plumes) {
    const a = p.heading * RAD, ux = Math.sin(a), uz = -Math.cos(a), wob = random(`plume/${p.x}/${p.z}`), ph = [wob() * 7, wob() * 7], far = p.length * 1.1;
    const i0 = Math.max(0, Math.floor((p.x - far - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((p.x + far - x0) / cell));
    const j0 = Math.max(0, Math.floor((p.z - far - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((p.z + far - z0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = X(i) - p.x, dz = Z(j) - p.z, s = dx * ux + dz * uz, across = -dx * uz + dz * ux;
      if (s < -p.width * 2 || s > far) continue;
      const sigma = p.width * (.55 + .9 * Math.max(0, s) / p.length) + Math.max(0, s) * .1;
      const bend = p.width * (.5 * Math.sin(s / p.length * 5 + ph[0]) + .28 * Math.sin(s / p.length * 11 + ph[1])) * smooth(0, .3, s / p.length);
      const c = p.strength * smooth(-p.width * 1.6, p.width * .4, s) * (1 - smooth(.5, 1, s / p.length)) * Math.exp(-(((across - bend) / sigma) ** 2)) * Math.sqrt(p.width * .55 / sigma + .25);
      if (c > turbid[j * cols + i]) turbid[j * cols + i] = c;
    }
  }
  return {shore, depth: bedDepth, rawDepth: depth, surf: soft, reef: softReef, turbid, basin};
}

// Exposure. Waves arrive from a spread of bearings about the wind and about the swell; land and drying
// reef stop them. Wind sea grows again with fetch behind an obstacle; swell does not. Worked out on blocks
// of `f` cells, softened, and carried back to the grid's own. `crisp` softens open water with open water only,
// so that the sea outside a reef a block wide is as open at the reef's edge as it is a kilometre off. `shadow`
// is how far behind an obstacle its lee is still out of the swell: a whole lagoon, behind an atoll's rim.
function exposureOn(grid, depth, wind, swell, f = 7, crisp = false, shadow = 5000) {
  const {cell, cols, rows} = grid, n = cols * rows;
  const lc = Math.ceil(cols / f), lr = Math.ceil(rows / f), block = new Uint8Array(lc * lr);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (depth[j * cols + i] < 1.1) block[Math.floor(j / f) * lc + Math.floor(i / f)] = 1;
  // how far each block is from the nearest thing that stops a wave, a little under-told, so that a ray can
  // stride over open water and still meet the same obstacle at the same step
  const clear = new Float32Array(lc * lr).fill(1e6);
  for (let o = 0; o < clear.length; o++) if (block[o]) clear[o] = 0;
  for (let j = 0; j < lr; j++) for (let i = 0, o = j * lc; i < lc; i++, o++) { let d = clear[o]; if (i && clear[o - 1] + 1 < d) d = clear[o - 1] + 1; if (j) { if (clear[o - lc] + 1 < d) d = clear[o - lc] + 1; if (i && clear[o - lc - 1] + 1.4143 < d) d = clear[o - lc - 1] + 1.4143; if (i + 1 < lc && clear[o - lc + 1] + 1.4143 < d) d = clear[o - lc + 1] + 1.4143; } clear[o] = d; }
  for (let j = lr - 1; j >= 0; j--) for (let i = lc - 1, o = j * lc + lc - 1; i >= 0; i--, o--) { let d = clear[o]; if (i + 1 < lc && clear[o + 1] + 1 < d) d = clear[o + 1] + 1; if (j + 1 < lr) { if (clear[o + lc] + 1 < d) d = clear[o + lc] + 1; if (i + 1 < lc && clear[o + lc + 1] + 1.4143 < d) d = clear[o + lc + 1] + 1.4143; if (i && clear[o + lc - 1] + 1.4143 < d) d = clear[o + lc - 1] + 1.4143; } clear[o] = d; }
  const step = cell * f, exposure = (from, reach, regrow) => {
    const out = new Float32Array(lc * lr), rays = Float64Array.from([-60, -40, -20, 0, 20, 40, 60].flatMap(off => { const a = (from + off) * RAD; return [Math.sin(a), -Math.cos(a), Math.cos(off * RAD * 1.2) ** 2]; }));
    let total = 0;
    for (let r = 2; r < rays.length; r += 3) total += rays[r];
    const most = Math.ceil(reach / step);
    for (let j = 0; j < lr; j++) for (let i = 0; i < lc; i++) {
      if (block[j * lc + i]) continue;
      let e = 0;
      for (let r = 0; r < rays.length; r += 3) {
        const dx = rays[r], dz = rays[r + 1], w = rays[r + 2];
        let hit = 0;
        for (let k = 1; k <= most;) { const p = (i + dx * k + .5) | 0, q = (j + dz * k + .5) | 0; if (i + dx * k < -.5 || j + dz * k < -.5) break; if (p < 0 || q < 0 || p >= lc || q >= lr) break; if (block[q * lc + p]) { hit = k; break; }
          const free = clear[q * lc + p] * .92 - 1.5; k += free > 1 ? free | 0 : 1; }
        e += w * (hit ? regrow ? smooth(0, regrow, hit * step) : 0 : 1);
      }
      out[j * lc + i] = e / total;
    }
    // soften, then carry up to the chart's own cells
    const pass = src => { const dst = new Float32Array(lc * lr);
      for (let j = 0; j < lr; j++) for (let i = 0; i < lc; i++) {
        if (crisp && block[j * lc + i]) continue;
        let sum = 0, c = 0;
        for (let q = Math.max(0, j - 1); q <= Math.min(lr - 1, j + 1); q++) for (let p = Math.max(0, i - 1); p <= Math.min(lc - 1, i + 1); p++) { if (crisp && block[q * lc + p]) continue; sum += src[q * lc + p]; c++; }
        dst[j * lc + i] = sum / c;
      }
      return dst; };
    const low = crisp ? pass(out) : pass(pass(out)), fine = new Float32Array(n);
    for (let j = 0, o = 0; j < rows; j++) {
      const v = Math.max(0, Math.min(lr - 1.001, (j + .5) / f - .5)), q = Math.floor(v), c = v - q, r0 = q * lc, r1 = Math.min(lr - 1, q + 1) * lc;
      for (let i = 0; i < cols; i++, o++) {
        const u = Math.max(0, Math.min(lc - 1.001, (i + .5) / f - .5)), p = Math.floor(u), a = u - p, p1 = Math.min(lc - 1, p + 1);
        fine[o] = (1 - c) * ((1 - a) * low[r0 + p] + a * low[r0 + p1]) + c * ((1 - a) * low[r1 + p] + a * low[r1 + p1]);
      }
    }
    return fine;
  };
  return {wind: exposure(wind.from, 3000, 1100), swell: exposure(swell.from, shadow, 0)};
}
// The fields of a chart as the two textures the sea reads: distance to the shore, depth and the two exposures
// in one; sediment, reef and the nature of the shore in the other. Several grids of one size are laid side by
// side in the same pair (`slots`): the finer windows a chart of a whole place carries for its sites.
function written(fields, grid, slot = 0, slots = 1, into = null) {
  const {cols, rows} = grid, n = cols * rows, wide = cols * slots, toHalf = THREE.DataUtils.toHalfFloat;
  const half = into?.half ?? new Uint16Array(wide * rows * 4), bedData = into?.bedData ?? new Uint8Array(wide * rows * 4);
  for (let j = 0, o = 0; j < rows; j++) for (let i = 0; i < cols; i++, o++) {
    const k = (j * wide + slot * cols + i) * 4;
    half[k] = toHalf(Math.max(-400, Math.min(1000, fields.shore[o]))); half[k + 1] = toHalf(fields.depth[o]); half[k + 2] = toHalf(fields.wind[o]); half[k + 3] = toHalf(fields.swell[o]);
    bedData[k] = Math.round(255 * unit(fields.turbid[o])); bedData[k + 1] = Math.round(255 * unit(fields.reef[o])); bedData[k + 2] = Math.round(255 * unit(fields.surf[o]));
    bedData[k + 3] = fields.basin ? 255 - fields.basin[o] : 255;
  }
  return {half, bedData, wide, rows};
}
function textured({half, bedData, wide, rows}) {
  const chart = new THREE.DataTexture(half, wide, rows, THREE.RGBAFormat, THREE.HalfFloatType), bed = new THREE.DataTexture(bedData, wide, rows, THREE.RGBAFormat);
  for (const t of [chart, bed]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; }
  return {chart, bed};
}
// What a chart says at a point in metres, for callers that do not draw (the ground, the tests).
const reading = (grid, f, x, z) => {
  const i = Math.max(0, Math.min(grid.cols - 1, Math.floor((x - grid.x0) / grid.cell))), j = Math.max(0, Math.min(grid.rows - 1, Math.floor((z - grid.z0) / grid.cell))), o = j * grid.cols + i;
  return {shore: f.shore[o], depth: f.depth[o], wind: f.wind[o], swell: f.swell[o], surf: f.surf[o], reef: f.reef[o], turbid: f.turbid[o]};
};
const holds = (grid, x, z) => x >= grid.x0 && z >= grid.z0 && x <= grid.x0 + grid.cols * grid.cell && z <= grid.z0 + grid.rows * grid.cell;
function openChart() {
  const {chart, bed} = openTextures();
  return {chart, bed, box: [-1e7, -1e7, 2e7, 2e7], cols: 1, rows: 1, cell: 2e7, at: () => ({...OPEN}), level: 0};
}

// Draws the chart for a scene from its lands ({points, surf}), shoals and plumes. `surf` is how far a
// shoreline lets the sea break on it: 1 on a beach, about half on armour stone, 0 on a wall.
// Returns textures for the shader and the same fields for anyone who asks in metres.
// `whole` charts everything the scene declared at the cell size its frame would have had, so that a reef or a
// runway that runs out of the frame still has its shallows and its surf when the picture is wider than the site.
export function chartOf({lands = [], shoals = [], lagoons = [], channels = [], plumes = []}, extent, wind, swell, {whole = false} = {}) {
  const open = () => ({...openChart(), swellFrom: swell.from});
  if (!lands.length && !shoals.length && !plumes.length && !lagoons.length) return open();
  // the charted box: everything the scene declared, with room for the sea to settle, inside twice the frame
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x0, z0, x1, z1) => { b = [Math.min(b[0], x0), Math.min(b[1], z0), Math.max(b[2], x1), Math.max(b[3], z1)]; };
  for (const l of lands) { l.bounds = boundsOf(l.points); grow(...l.bounds); }
  for (const s of shoals) {
    if (s.path) { const q = boundsOf(s.path); s.x = (q[0] + q[2]) / 2; s.z = (q[1] + q[3]) / 2; s.rx = (q[2] - q[0]) / 2 + s.width / 2; s.rz = (q[3] - q[1]) / 2 + s.width / 2; }
    grow(s.x - s.rx * 1.3, s.z - s.rz * 1.3, s.x + s.rx * 1.3, s.z + s.rz * 1.3);
  }
  for (const l of lagoons) grow(...boundsOf(l.outline));
  for (const p of plumes) grow(p.x - p.length, p.z - p.length, p.x + p.length, p.z + p.length);
  const pad = 80 + extent * .08, limit = whole ? extent * 4 : extent * 1.05;
  // A coastline may continue across a district boundary. Trace it in full
  // but fade this chart past the detailed district's own waterline. Beyond
  // that overlap the regional coast must control both the sea and the land.
  const window = lands.find(l => l.chartBounds)?.chartBounds;
  if (window) b = [Math.max(b[0], window[0]), Math.max(b[1], window[1]), Math.min(b[2], window[2]), Math.min(b[3], window[3])];
  b = [Math.max(-limit, b[0] - pad), Math.max(-limit, b[1] - pad), Math.min(limit, b[2] + pad), Math.min(limit, b[3] + pad)];
  const [x0, z0] = b, width = b[2] - b[0], height = b[3] - b[1];
  if (!(width > 0 && height > 0)) return open();
  const cell = Math.max(Math.min(Math.max(width, height), whole ? extent * 2.1 : Infinity) / 448, Math.max(width, height) / 1024), cols = Math.max(2, Math.ceil(width / cell)), rows = Math.max(2, Math.ceil(height / cell));
  const grid = {x0, z0, cell, cols, rows}, fields = fieldsOn(grid, {lands, shoals, lagoons, channels, plumes});
  Object.assign(fields, exposureOn(grid, fields.rawDepth, wind, swell));
  const {chart, bed} = textured(written(fields, grid));
  const at = (x, z) => x < b[0] || x > b[2] || z < b[1] || z > b[3] ? {...OPEN} : reading(grid, fields, x, z);
  return {chart, bed, box: [x0, z0, cols * cell, rows * cell], cols, rows, cell, at, swellFrom: swell.from, level: 0};
}

// ---------------------------------------------------------------------------------------------------
// A place that more than one scene stands in is charted once, whichever scene asks, so that every scene shows
// the same water. A whole atoll is far too wide to chart at the cell a site needs, so the chart of a place is
// in two sizes: one grid over all of it at a cell of some tens of metres, and a window over each site
// (`place.sites`: {name: {x, z, extent}}) at the cell a scene's own chart has. Everything is in the place's
// own metres. `records` are what its layout noted.
const WHOLE = 544, WINDOW = 320, REACH = .72;        // cells across the whole place and across a site's window; a window's half-width in site frames
const placeCharts = new Map();
function windowOf(site) { const half = site.extent * REACH, cell = half * 2 / WINDOW; return {x0: site.x - half, z0: site.z - half, cell, cols: WINDOW, rows: WINDOW, window: true, place: true}; }
function placeChart(place, records) {
  if (placeCharts.has(place.name)) return placeCharts.get(place.name);
  const {wind, swell} = place.sea;
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = q => { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; };
  for (const l of records.lands) grow(boundsOf(l.points));
  for (const s of records.shoals) grow(s.path ? boundsOf(s.path).map((v, i) => v + (i < 2 ? -s.width : s.width)) : [s.x - s.rx * 1.3, s.z - s.rz * 1.3, s.x + s.rx * 1.3, s.z + s.rz * 1.3]);
  for (const l of records.lagoons) grow(boundsOf(l.outline));
  for (const s of Object.values(place.sites)) { const w = windowOf(s); grow([w.x0, w.z0, w.x0 + w.cols * w.cell, w.z0 + w.rows * w.cell]); }
  const pad = 700, width = b[2] - b[0] + 2 * pad, height = b[3] - b[1] + 2 * pad, cell = Math.max(width, height) / WHOLE;
  const grid = {x0: b[0] - pad, z0: b[1] - pad, cell, cols: Math.ceil(width / cell), rows: Math.ceil(height / cell), place: true, coarse: true};
  const fields = fieldsOn(grid, records);
  Object.assign(fields, exposureOn(grid, fields.rawDepth, wind, swell, 2, true, Math.hypot(width, height)));
  const made = {place, records, grid, fields, ...textured(written(fields, grid)), windows: {}, names: Object.keys(place.sites)};
  // the windows, side by side in one pair of textures
  let sheet = null;
  made.names.forEach((name, slot) => {
    const w = windowOf(place.sites[name]), f = windowFields(made, w, records);
    made.windows[name] = {grid: w, fields: f, slot};
    sheet = written(f, w, slot, made.names.length, sheet);
  });
  made.sheet = sheet; made.inset = textured(sheet);
  placeCharts.set(place.name, made);
  return made;
}
// A window's fields: what the records make of its own cells, and the exposure the whole place's chart has
// there (the reef that shelters a site may lie far outside its window).
function windowFields(made, grid, records) {
  const f = fieldsOn(grid, records), n = grid.cols * grid.rows, wind = new Float32Array(n), swell = new Float32Array(n), big = made.grid, fw = made.fields.wind, fs = made.fields.swell;
  for (let j = 0, o = 0; j < grid.rows; j++) {
    const v = Math.max(0, Math.min(big.rows - 1.001, (grid.z0 + (j + .5) * grid.cell - big.z0) / big.cell - .5)), q = Math.floor(v), c = v - q;
    for (let i = 0; i < grid.cols; i++, o++) {
      const u = Math.max(0, Math.min(big.cols - 1.001, (grid.x0 + (i + .5) * grid.cell - big.x0) / big.cell - .5)), p = Math.floor(u), a = u - p, at = q * big.cols + p;
      wind[o] = (1 - c) * ((1 - a) * fw[at] + a * fw[at + 1]) + c * ((1 - a) * fw[at + big.cols] + a * fw[at + big.cols + 1]);
      swell[o] = (1 - c) * ((1 - a) * fs[at] + a * fs[at + 1]) + c * ((1 - a) * fs[at + big.cols] + a * fs[at + big.cols + 1]);
    }
  }
  return Object.assign(f, {wind, swell});
}
const boxOf = (grid, ox = 0, oz = 0) => [grid.x0 - ox, grid.z0 - oz, grid.cols * grid.cell, grid.rows * grid.cell];
// The chart a scene standing at `siteName` gives the sea. `own` are the scene's own records, already in the
// place's metres. A scene that draws the place carries the whole of it, with its own site's window redrawn if
// it has added anything to the water there. A scene built `shared` leaves the place to the scene that draws
// it and charts only its own window, and that only if it has something of its own in the water.
function standingChart(place, records, siteName, own, shared) {
  const made = placeChart(place, records), site = place.sites[siteName], here = made.windows[siteName], added = own.lands.length + own.shoals.length + own.plumes.length > 0;
  const mine = added ? windowFields(made, here.grid, {lands: [...records.lands, ...own.lands], shoals: [...records.shoals, ...own.shoals], lagoons: records.lagoons, channels: records.channels, plumes: own.plumes}) : here.fields;
  const read = (x, z) => {
    const px = x + site.x, pz = z + site.z;
    if (holds(here.grid, px, pz)) return reading(here.grid, mine, px, pz);
    if (!shared) for (const name of made.names) { const w = made.windows[name]; if (w !== here && holds(w.grid, px, pz)) return reading(w.grid, w.fields, px, pz); }
    return !shared && holds(made.grid, px, pz) ? reading(made.grid, made.fields, px, pz) : {...OPEN};
  };
  if (shared) {
    if (!added) return {...openChart(), swellFrom: place.sea.swell.from};
    const {chart, bed} = textured(written(mine, here.grid));
    return {chart, bed, box: boxOf(here.grid, site.x, site.z), cols: WINDOW, rows: WINDOW, cell: here.grid.cell, at: read, swellFrom: place.sea.swell.from, level: 1, own: [chart, bed]};
  }
  // each scene has its own handle on the place's textures (they are drawn once and shared), so that each can say where its own windows are
  const chart = made.chart.clone(), bed = made.bed.clone();
  let inset = made.inset, owned = [chart, bed];
  if (added) {
    inset = textured(written(mine, here.grid, here.slot, made.names.length, {half: made.sheet.half.slice(), bedData: made.sheet.bedData.slice(), wide: made.sheet.wide, rows: made.sheet.rows}));
    owned.push(inset.chart, inset.bed);
  }
  chart.needsUpdate = bed.needsUpdate = true;
  return {chart, bed, box: boxOf(made.grid, site.x, site.z), cols: made.grid.cols, rows: made.grid.rows, cell: made.grid.cell, at: read, swellFrom: place.sea.swell.from, level: 0, own: owned,
    inset: {chart: inset.chart, bed: inset.bed, boxes: made.names.map(name => boxOf(made.windows[name].grid, site.x, site.z)), guard: .5 / WINDOW}};
}
// What the sea's shader needs to find a chart's windows rides on the chart's own texture.
const tagged = c => { c.chart.userData.wf = {box: c.box, level: c.level || 0, inset: c.inset || null}; return c; };

// ---------------------------------------------------------------------------------------------------
// The coast of the map, for the sea and the land of the continuous world (world-ground.js fills the uniforms).
// The map's coastline has a vertex every few kilometres, so the field holds only its broad run; the bays,
// points and islets a real coast has at every smaller size are added here, the same for the water and the land
// because both ask this one function. Detail finer than a pixel is left out: it would only be noise.
//   wfField     R: metres to the map's coast (land negative). G: how far the coast is the world's to shape
//               (0 beside a scene, whose own outline says exactly where the shore runs)
//   wfGeoScale  frame metres to the map's own metres, and wfCoastShift where this frame lies on the map, so a
//               headland is the same headland whichever frame the picture is drawn in
export const COAST_CELLS = [3600, 1250, 420, 140, 46, 15, 5, 1.7], COAST_REACH = [1700, 700, 270, 100, 36, 13, 4.6, 1.6];
export const worldPars = /* glsl */`
uniform sampler2D wfField;
uniform vec4 wfFieldBox;
uniform vec2 wfGeoScale, wfCoastShift[8];
vec2 wfMapCoast(vec2 wp, float pixel) {
  vec2 fuv = (wp - wfFieldBox.xy) / wfFieldBox.zw, fe = abs(fuv - .5) * 2.;
  vec4 f = texture2D(wfField, clamp(fuv, 0., 1.));
  float known = 1. - smoothstep(.94, 1., max(fe.x, fe.y)), d = mix(2e4, f.r, known), wild = f.g * known;
  if (wild > .001 && abs(d) < 3200.) {
    vec2 gp = wp * wfGeoScale;
    float n = 0.;
    ${COAST_CELLS.map((cell, i) => `if (pixel < ${(cell * 1.2).toFixed(1)}) n += ${COAST_REACH[i].toFixed(1)} * (1. - smoothstep(${(cell * .5).toFixed(2)}, ${(cell * 1.2).toFixed(2)}, pixel)) * (wfGrain(gp / ${cell.toFixed(1)} + wfCoastShift[${i}]).${'rgba'[i % 4]} - .5);`).join('\n    ')}
    d += wild * n;
  }
  return vec2(d, wild);
}
`;

// ---------------------------------------------------------------------------------------------------
// The surface. A standard material, so the sun, the sky light and every shadow fall on the sea as they do
// on the land; its colour, its roughness and its reflection are worked out here.
const WAVE_SIZES = [293, 79, 21.3, 5.7], WAVE_TURNS = [0, .37, -.29, .61], WAVE_SHARE = [.16, .24, .28, .32];
const TRAINS = [[0, 1, .45], [.21, .78, .3], [-.16, 1.31, .3], [-.38, .57, .2]];      // bearing offset, wavelength, share of the swell height

const seaPars = /* glsl */`
${foamPars}
uniform float wfSensor;
uniform vec3 wfEye, wfDeep;
uniform float wfIsland, wfEstuary;
uniform sampler2D wfWaves, wfGrainMap, wfChart, wfBed, wfInset, wfInsetBed;
uniform vec4 wfChartBox, wfInsetBox[2], wfWind, wfAxis[4], wfTrain[4];
uniform vec2 wfShift[4], wfGust, wfTone, wfSwellFrom;
uniform vec4 wfWeather;
uniform float wfInsetGuard;
varying vec3 wfWorld;
vec4 wfGrain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(wfGrainMap, (i + f + .5) / 256.); }
// One chart laid over what is known of the water so far: its own grid, and over that the finer windows it
// carries for the sites that stand in it (side by side in one texture). Each fades in over its last few cells.
void wfLay(sampler2D chartMap, sampler2D bedMap, vec4 box, sampler2D insetMap, sampler2D insetBedMap, vec4 insetBox[2], float use, vec2 wp, inout vec4 chart, inout vec4 bed, inout float charted) {
  vec2 uv = (wp - box.xy) / box.zw, e = abs(uv - .5) * 2.;
  float w = (1. - smoothstep(.93, 1., max(e.x, e.y))) * use;
  if (w <= 0.) return;
  uv = clamp(uv, 0., 1.);
  vec4 c = texture2D(chartMap, uv), b = texture2D(bedMap, uv);
  for (int i = 0; i < 2; i++) {
    if (insetBox[i].z <= 0.) continue;
    vec2 iv = (wp - insetBox[i].xy) / insetBox[i].zw, ie = abs(iv - .5) * 2.;
    float k = 1. - smoothstep(.9, 1., max(ie.x, ie.y));
    if (k <= 0.) continue;
    vec2 at = vec2((float(i) + clamp(iv.x, wfInsetGuard, 1. - wfInsetGuard)) * .5, clamp(iv.y, 0., 1.));
    c = mix(c, texture2D(insetMap, at), k); b = mix(b, texture2D(insetBedMap, at), k);
  }
  chart = mix(chart, c, w); bed = mix(bed, b, w); charted = max(charted, w);
}
`;
// How open the water at another point is to wind and to swell. The charts' own grids answer: a window carries
// the same exposure as the chart it is a window on.
const seaReach = world => /* glsl */`
vec2 wfOpenAt(vec2 p) {
  vec2 e = vec2(1.);
  ${world ? `if (wfChartBoxC.z > 0.) {
    vec2 cv = (p - wfChartBoxC.xy) / wfChartBoxC.zw, ce = abs(cv - .5) * 2.;
    float wc = 1. - smoothstep(.93, 1., max(ce.x, ce.y));
    if (wc > 0.) e = mix(e, texture2D(wfInsetB, clamp(cv, 0., 1.)).ba, wc);
  }
  vec2 bv = (p - wfChartBoxB.xy) / wfChartBoxB.zw, be = abs(bv - .5) * 2.;
  float wb = (1. - smoothstep(.93, 1., max(be.x, be.y))) * wfUseB;
  if (wb > 0.) e = mix(e, texture2D(wfChartB, clamp(bv, 0., 1.)).ba, wb);` : ''}
  vec2 uv = (p - wfChartBox.xy) / wfChartBox.zw, ue = abs(uv - .5) * 2.;
  float w = 1. - smoothstep(.93, 1., max(ue.x, ue.y));
  if (w > 0.) e = mix(e, texture2D(wfChart, clamp(uv, 0., 1.)).ba, w);
  return e;
}
`;
// The bed chart can also store the heights of wooded shores. Estimate
// the angle subtended by the coast along the reflected direction. The
// samples are in scene metres and move with the surface normals, so even
// a shallow view from the other side of the bay picks up the right ridge.
const seaReflection = /* glsl */`
float wfHills(sampler2D bedMap, vec4 box, vec2 wp, vec3 bounce, float shore, float spread) {
  vec2 uv = (wp - box.xy) / box.zw;
  float run = max(.03, length(bounce.xz));
  vec2 stepUV = bounce.xz / (run * box.zw);
  float grade = abs(bounce.y) / run;
  float d = max(13., shore * 1.07);
  float top = 0.;
  for (int i = 0; i < 10; i++) {
    float h = texture2D(bedMap, uv + d * stepUV).a;
    top = max(top, h * 255. / d);
    d = d * 1.41 + 12.;
  }
  float m = .034 + .61 * spread;
  return smoothstep(-m, m, top - grade) * smoothstep(0., m, top);
}
`;
const seaMain = /* glsl */`
  vec2 wp = wfWorld.xz;
  float wfPixel = max(length(dFdx(wp)), length(dFdy(wp)));               // metres of sea under one pixel
  // ---- the chart: distance to the shore, depth, exposure to wind and swell; and the bed
  vec4 chart = vec4(1e3, ${DEEP}., 1., 1.), bed = vec4(0.);
  float charted = 0.;
  #ifdef WF_WORLD
    // Outside every scene's chart the water is the world's: the coast of the map, shelving off its beaches.
    float wfShoreW = wfMapCoast(wp, wfPixel).x;
    chart = vec4(min(wfShoreW, 1e3), wfShoreW < 60. ? .04 + .05 * max(wfShoreW, 0.) : min(${DEEP}., 3. + (wfShoreW - 60.) * .32), 1., 1.);
    bed = vec4(0., 0., 1. - smoothstep(300., 400., wfShoreW), 0.);
    // A third island fits a broad shot. Its chart borrows the second
    // inset pair only when those detail windows are not in use.
    if (wfChartBoxC.z > 0.) {
      wfLay(wfInsetB, wfInsetBedB, wfChartBoxC, wfInsetB, wfInsetBedB, wfInsetBoxB, 1., wp, chart, bed, charted);
    }
    // Two scenes' charts may cover this water. The closer study goes on top: a scene's chart of its own site
    // over another's chart of the whole place, otherwise the chart of the scene the sensor is on.
    if (wfBOver > .5) {
      wfLay(wfChart, wfBed, wfChartBox, wfInset, wfInsetBed, wfInsetBox, 1., wp, chart, bed, charted);
      wfLay(wfChartB, wfBedB, wfChartBoxB, wfInsetB, wfInsetBedB, wfInsetBoxB, wfUseB, wp, chart, bed, charted);
    } else {
      wfLay(wfChartB, wfBedB, wfChartBoxB, wfInsetB, wfInsetBedB, wfInsetBoxB, wfUseB, wp, chart, bed, charted);
      wfLay(wfChart, wfBed, wfChartBox, wfInset, wfInsetBed, wfInsetBox, 1., wp, chart, bed, charted);
    }
    if (charted < .01 && wfShoreW < -70.) discard;        // well inland: the land covers it
    float coastal = 1.;
  #else
    wfLay(wfChart, wfBed, wfChartBox, wfInset, wfInsetBed, wfInsetBox, 1., wp, chart, bed, charted);
    float coastal = charted;
  #endif
  float clearBay = 0.;
  if (wfIsland > .5) {
    vec4 box = wfChartBox;
    #ifdef WF_WORLD
    if (wfIsland > 1.5) box = wfChartBoxB;
    #endif
    vec2 side = abs((wp - box.xy) / box.zw - .5);
    clearBay = 1. - smoothstep(.35,.5,max(side.x,side.y));
  }
  float shore = chart.r, expWind = chart.b, expSwell = chart.a, turbid = bed.r, reef = bed.g, surfable = bed.b;
  vec2 seaXY = mat2(.809, .588, -.588, .809) * wp;
  vec4 broad = wfGrain(seaXY / 210. + 3.7);
  vec4 lump = wfGrain((wp + 34. * broad.bg) / 37.);
  float depth = max(.05, chart.g * (.8 + .4 * broad.r) - .5 * (lump.g - .5) * smoothstep(1., 4., chart.g) + wfWeather.z * smoothstep(.25, 1.2, chart.g));
  #ifdef WF_WORLD
    // On the open coast the shelf widens in broken patches. Leave the local
    // charts in charge of the water around every hand-built harbour and reef.
    float bank = smoothstep(.34, .72, .67 * broad.g + .33 * lump.a) * (1. - charted);
    bank *= (1. - smoothstep(130., 460., shore)) * smoothstep(8., 90., shore);
    depth = mix(depth, min(depth, 3.4 + 9. * broad.a), bank);
    reef = max(reef, bank);
  #endif

  // ---- the surface: wind sea at four sizes and a swell of four trains. Each layer gives the slope this pixel
  // can resolve and the variance of the slopes it cannot; the first drives the shading, the second the glitter.
  // gusts a few hundred metres across, within the broader streets of wind a wide swath shows
  // (two sizes of gust, each laid at its own angle: one lattice of noise laid square to the picture shows its squares in a wide field)
  float gust = .4 * wfGrain(vec2(.857 * wp.x + .515 * wp.y, -.515 * wp.x + .857 * wp.y) / 470. + wfGust).b + .28 * wfGrain(vec2(.682 * wp.x - .731 * wp.y, .731 * wp.x + .682 * wp.y) / 830. - wfGust * .6).r
    + .32 * wfGrain(vec2(.866 * wp.x + .5 * wp.y, -.5 * wp.x + .866 * wp.y) / 2900. + wfGust * .18).g, shallow = smoothstep(.15, 1.2, depth);
  float energy = (.06 + .94 * expWind) * (.5 + gust) * shallow * wfWeather.x;
  // Gentle refraction and small differences in travel time keep wave
  // trains coherent at close range and break up the tile at wide scales.
  vec2 drift = (broad.ba - .5) * 52. + (lump.ar - .5) * 6.2;
  vec2 waveXY = wp + drift;
  vec2 slope = vec2(0.), swellSlope = vec2(0.);
  float rough = .0022, crest = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 ua = wfAxis[i].xy, va = vec2(-ua.y, ua.x);
    vec4 t = texture2D(wfWaves, vec2(dot(waveXY, ua), dot(waveXY, va)) * wfAxis[i].z + wfShift[i]);
    vec2 s = (t.rg - .5) * 8.;
    float share = wfAxis[i].w * energy;
    slope += sqrt(share) * (s.x * ua + s.y * va);
    rough += share * max(t.b * 16. - dot(s, s), 0.);
    crest += t.a * (i == 0 ? .5 : i == 1 ? .32 : i == 2 ? .18 : 0.);
  }
  float swellEnergy = expSwell * smoothstep(.3, 2.5, depth) * (1. + .8 * smoothstep(14., 3., depth));
  for (int i = 0; i < 4; i++) {
    float k = length(wfTrain[i].xy), seen = 1. - smoothstep(.16, .42, wfPixel * k / 6.2832), a = wfTrain[i].z * swellEnergy;
    swellSlope += wfTrain[i].xy / k * a * seen * cos(dot(waveXY, wfTrain[i].xy) - wfTrain[i].w);
    rough += .5 * a * a * (1. - seen * seen);
  }
  slope += swellSlope;

  // ---- white water. Whitecaps where the wind sea is steepest; surf where the swell meets a shore that lets
  // it break; a line of swash at the water's edge that stays where it is.
  float lace = .55 * wfGrain(wp / 2.3 + wfGust * 40.).r + .45 * wfGrain(wp / .7 - wfGust * 90.).g;
  // (a gale goes on whitening the sea past the fresh breeze at which the first caps are everywhere, and a gust whitens it for its moment)
  float capsAt = mix(.81, .7, clamp((wfWind.z - 3.) / 9., 0., 1.)) - .07 * clamp((wfWind.z - 12.) / 10., 0., 1.) - .06 * (wfWeather.x - 1.) + .16 * (1. - expWind) - .05 * (gust - .5);
  float foam = smoothstep(capsAt, capsAt + .035, crest) * (.55 + .6 * lace) * shallow;
  // a crest that has broken leaves a streak of thinning foam upwind of itself
  vec2 back = waveXY - wfWind.xy * 3.5;
  float behind = .5 * texture2D(wfWaves, vec2(dot(back, wfAxis[0].xy), dot(back, vec2(-wfAxis[0].y, wfAxis[0].x))) * wfAxis[0].z + wfShift[0]).a
    + .32 * texture2D(wfWaves, vec2(dot(back, wfAxis[1].xy), dot(back, vec2(-wfAxis[1].y, wfAxis[1].x))) * wfAxis[1].z + wfShift[1]).a + .09;
  foam += smoothstep(capsAt - .004, capsAt + .05, behind) * .2 * lace * shallow;
  float sea = expSwell * .8 + expWind * .2, seaward = sea;
  if (charted > .01) {
    // the swell one and two wave-lengths to seaward: a reef crest breaks what the water outside it carries
    vec2 off = wfOpenAt(wp + wfSwellFrom * 50.), far = wfOpenAt(wp + wfSwellFrom * 120.);
    seaward = max(sea, mix(1., max(off.y * .8 + off.x * .2, .85 * (far.y * .8 + far.x * .2)), charted));
  }
  float along = wfGrain((seaXY + 24. * broad.ga) / 61.).a;
  // Crossing roughness shoulders the crests. On the near side, thin
  // broken scallops run up a beach in a different rhythm to the swell.
  vec2 rollXY = vec2(dot(waveXY, wfSwellFrom), dot(waveXY, vec2(-wfSwellFrom.y, wfSwellFrom.x)));
  vec4 current = wfGrain(rollXY / vec2(38., 6.4) + .32 * lump.ga);
  float spray = smoothstep(.29, .78, .49 * current.a + .28 * lace + .23 * lump.g);
  if (shore < 160.) {
    float reach = 10. + 70. * seaward;                                      // how far out the swell starts to break
    // lines of surf are broken along their length and come only to a shore that shelves; stone and rock just wash at the foot
    float broken = smoothstep(.3, .62, wfGrain(vec2(shore / 55., along * 3.) + wp / 173.).g);
    float roll = pow(max(0., sin(shore * 6.2832 / (19. + 10. * along) - wfGust.x * 700. + along * 9.)), 5.) * broken;
    float surf = roll * smoothstep(reach, reach * .35, shore) * smoothstep(1.5, 6., shore) * smoothstep(.12, .5, seaward) * smoothstep(.75, .95, surfable);
    float swash = (1. - smoothstep(1.2 + 7. * seaward, 2.5 + 11. * seaward, shore + 3.5 * (lace - .5)));
    float edge = (1. - smoothstep(.0, 1.6, shore)) * .5;                    // even the calmest beach has a wet white line
    float lipDist = 5.5 + 8. * seaward + (lump.r - .5) * 5. + spray * 3.;
    float sweep = abs(shore - lipDist - 2. * sin(wfGust.x * 450. + along * 5.));
    float trace = (1. - smoothstep(.13, 2.14, sweep)) * spray * (.33 + .64 * seaward);
    foam += surfable * ((surf * (.35 + .9 * lace) + swash * (.45 + .75 * lace)) *
      (.25 + .75 * seaward) + edge * surfable + trace * surfable);
  }
  // a reef rim or a bar breaks the swell wherever the water shoals to wading depth with the sea behind it
  float breaking = seaward * (1. - smoothstep(.45, 1.35, depth)) * smoothstep(.02, .3, depth) * smoothstep(.25, .7, seaward) * step(1.5, shore);
  // Receding foam is torn into islands, then drawn off the bank
  // in fine streaks. Average sub-pixel flecks out of wide shots.
  float bubbly = mix(smoothstep(.28, .69, lace), .53, smoothstep(1., 5., wfPixel));
  float washover = smoothstep(.42, .72, .46 * along + .32 * lump.b + .22 * bubbly);
  float rim = smoothstep(.55, 1.2, depth) * (1. - smoothstep(1.2, 2.9, depth));
  // White lace along the crest, tapering into streaks over the flat.
  float crestDepth = depth + .15 * (spray - .48) + .2 * (bubbly - .5);
  float lips = smoothstep(.43, .73, crestDepth) * (1. - smoothstep(.81, 1.48, crestDepth));
  float comb = smoothstep(.36, .78, .39 * current.g + .34 * crest + .27 * lace);
  foam += breaking * (.22 + .87 * bubbly) * (.47 + .87 * along) *
    (.019 + .9 * lips + .14 * comb + .48 * spray * lips);
  foam += reef * rim * seaward * washover * (.23 + .64 * bubbly);
  foam = clamp(foam, 0., 1.);

  // ---- what the water column sends back: the bed seen through the depth of water over it, or the colour of
  // deep water where the bed is out of sight. Red light dies in the first few metres, green carries, blue carries furthest.
  vec2 rockXY = wp + (lump.rb - .5) * 16. + (broad.ga - .5) * 37.;
  vec4 fine = wfGrain((seaXY + .9 * drift) / 4.3), head = wfGrain(rockXY / 13. + 11.);
  // coral sand is nearly white; the bed of a mainland harbour is grey-brown mud
  vec3 sand = mix(vec3(.25, .23, .17), vec3(.49, .45, .32), reef) * (.86 + .28 * lump.r);
  // coral heads stand in clusters on a reef: dark olive knolls from a few metres to a few tens across, each in a halo of clean sand
  float knoll = .48 * head.r + .28 * fine.g + .24 * lump.b;
  float cluster = smoothstep(.34, .68, wfGrain((rockXY + drift) / 122. + 9.).a);
  float heads = smoothstep(.53, .77, knoll) * cluster * smoothstep(.6, 1.6, depth);
  float halo = smoothstep(.49, .62, knoll) * cluster * (1. - heads);
  float grass = smoothstep(.56, .74, .65 * wfGrain(wp / 95. + 5.).g + .35 * lump.b) * smoothstep(1.2, 3., depth) * (1. - reef) * .5;
  // a reef flat is pavement and rubble in wading depth: brown and olive with algae, streaked with sand, darkest at its seaward crest
  vec2 warped = rockXY + (fine.rg - .5) * 5. + (head.ba - .5) * 15.;
  vec4 turf = wfGrain(warped / 27. + 4.), rubble = wfGrain(wp / 1.3 + 2.), gravel = wfGrain(warped / 3.1);
  float algal = smoothstep(.34, .66, .34 * turf.r + .22 * lump.a + .2 * gravel.b + .14 * fine.b + .1 * rubble.r);
  float fingers = smoothstep(.14, .81, .45 * current.b + .38 * current.g + .17 * turf.r);
  vec3 pavement = mix(vec3(.19, .19, .153), vec3(.071, .104, .09), algal) *
    (.51 + .31 * rubble.g + .24 * gravel.r + .39 * fingers);
  pavement = mix(pavement, sand * .8, smoothstep(.6, .78, .45 * broad.b + .35 * turf.g + .2 * gravel.g) * .7);
  float flat_ = reef * (1. - smoothstep(.66, 2.25, depth + 1.21 * (fingers - .5))) * (.92 + .08 * broad.g);
  vec3 floorTint = mix(sand * (1. + .12 * halo), pavement, flat_);
  floorTint = mix(floorTint, vec3(.085, .1, .055), max(reef * heads * .8, grass));
  float wisps = .55 + .9 * wfGrain(wp / 140. + lump.rg * .6).r;
  float murk = (1. - reef) * (.085 + .25 * (1. - expSwell)) * (1. - smoothstep(0., 700., shore)) * coastal;       // harbour and inshore water is never clear
  murk *= 1. - .86 * clearBay;
  float silt = clamp(turbid * wisps + murk, 0., 1.);
  vec3 clarity = vec3(.34, .062, .036) + silt * vec3(.5, .55, .7);
  // harbour murk is grey-green; fines from coral sand are milky and bright
  vec3 body = mix(mix(wfDeep, vec3(.2, .23, .16), murk * .35), vec3(.4, .5, .44), clamp(turbid * wisps, 0., 1.));
  // Deep blue gullies cut between the banks. Sunlit lobes of sand and
  // olive coral darken towards the drop-off instead of ending in a disc.
  vec2 groove = mat2(.45, .893, -.893, .45) * (rockXY + 11. * turf.rg);
  vec4 ridges = wfGrain(groove / vec2(114., 32.));
  float gutter = smoothstep(.27, .76, .52 * ridges.a + .31 * broad.g + .17 * turf.b);
  float transition = smoothstep(1.4, 4.1, depth) * smoothstep(8., 206., shore);
  float cleft = smoothstep(.32, .84, .33 * broad.g + .27 * turf.g + .4 * ridges.r);
  float highBank = smoothstep(3.6, 9., depth) * (1. - smoothstep(400., 830., shore));
  float lagoon = smoothstep(8., 14., depth) * (1. - smoothstep(21., 30., depth));
  float lens = 1. + reef * transition * (.22 + .82 * gutter + 1.28 * cleft);
  lens = mix(lens, 1.2 + .65 * gutter, lagoon);
  lens += 1.2 * reef * highBank * (1. - smoothstep(.3, .56, surfable));
  vec3 attenuation = exp(-2.1 * clarity * depth * lens);
  // Fine sediment from an inland river absorbs blue light. Use the
  // chart's plume for the river's meanders and its fan at the mouth.
  if (wfEstuary > .5) {
    float mud = smoothstep(.025,.51,turbid * (.73+.27*wisps));
    // The river has only a short fetch. Keep the bright line of
    // breakers on the open strand and let it die out upriver.
    foam *= 1. - .984 * mud * (1. - smoothstep(.08,.62,expSwell));
    vec3 clay = mix(vec3(.046,.07,.064),vec3(.105,.068,.054),smoothstep(.38,.83,.65*broad.r+.35*ridges.a));
    if (wfEstuary > 1.5) clay = mix(vec3(.079,.188,.168),vec3(.253,.357,.288),.54*broad.g+.46*ridges.b);
    body = mix(body,clay*(.69+.39*wisps),mud);
    floorTint = mix(floorTint,vec3(.108,.078,.042)*(.82+.27*turf.b),mud);
  }
  vec3 column = body + (floorTint - body) * attenuation;
  // The broad turquoise inner slope, darker blue holes in the lagoon
  // and the pale green tongues of sand beside the reef flat. Reuse the
  // seabed grain so the two sizes of colour follow the same ledges.
  float shelf = smoothstep(.65, 3.1, depth) * (1. - smoothstep(6., 22., depth * lens));
  float pools = smoothstep(.32, .77, .35 * broad.a + .2 * lump.g + .2 * turf.b + .25 * ridges.g);
  float clearReef = reef * (1. - silt);
  column *= 1. - .35 * pools * clearReef * smoothstep(4., 14., depth);
  column = mix(column, vec3(.01, .218, .255), shelf * clearReef * (.42 - .21 * pools) * (1. - heads));
  column += vec3(.025, .043, .047) * clearReef * halo * shelf;
  // Dissolved minerals lend deeper lagoon water a cool translucent blue.
  column += vec3(.001, .019, .027) * clearReef * lagoon * (1. - pools);
  // Sand channels run across the shelf between broken coral heads.
  // Warp both scales by the same bed contours so they join naturally.
  float beach = smoothstep(.43, .71, .38 * turf.a + .36 * head.b + .26 * fine.r);
  float clearShelf = shelf * clearReef * (1. - heads);
  column = mix(column, vec3(.048, .394, .389), .37 * clearShelf * beach * (1. - pools));
  column = mix(column, vec3(.012, .12, .22), .34 * clearShelf * pools);
  // Blue water drops away sharply on the exposed side. Fine pale sand
  // settled behind the same crest colours the bottom of sheltered pools.
  float oceanSide = smoothstep(.52, .93, seaward) * smoothstep(32., 193., shore);
  float apron = smoothstep(1.2, 3.8, depth) * (1. - smoothstep(6., 10., depth));
  column = mix(column, wfDeep, .64 * clearReef * apron * oceanSide);
  column = mix(column, vec3(.014, .281, .276), .38 * clearReef * apron *
    (1. - oceanSide) * (1. - heads) * smoothstep(42., 214., shore));
  // Backlit sand, troughs and small sparkles moving over the floor.
  // Thin patterns are averaged into the broad colour in wide pictures.
  float focus = 1. - smoothstep(.12, 1.2, wfPixel);
  float shafts = 1. - smoothstep(.5, 6.7, depth);
  float waveLens = smoothstep(.63, .95, .58 * gravel.a + .24 * fine.g + .18 * crest);
  float ray = 1. - smoothstep(.018, .125, abs(.41 * rubble.g + .29 * gravel.a + .3 * lace - .48));
  column *= 1. + (waveLens * .29 + (ray - .25) * .16) * shafts * focus * (1. - silt);
  // The tideline shadows the foot of an exposed wall or stone beach.
  float wall = 1. - smoothstep(0., 3.8 + 3.2 * lump.r, abs(shore));
  column *= 1. - .48 * wall * (1. - surfable * .75);
  // A little yellow light makes it through to the white coral sand
  // under the knee-deep tidal flats in a clear tropical bay.
  float tidalFlat = clearBay * (1. - smoothstep(.45, 2.5, depth)) * (1. - grass);
  column *= vec3(1. + .19 * tidalFlat, 1. + .12 * tidalFlat, 1. - .21 * tidalFlat);
  // Long streaks of reflected sky between darker gusts. Use a wind
  // frame to keep the streaks fixed to the sea when the camera turns.
  vec2 windUV = vec2(dot(wp, wfWind.xy), dot(wp, vec2(-wfWind.y, wfWind.x)));
  vec4 lanes = wfGrain(windUV / vec2(82., 8.) + 1.6 * lump.rg + wfGust * 4.);
  float line = smoothstep(.53, .92, .67 * lanes.r + .33 * lace);
  float glitterLane = line * smoothstep(.1, .82, energy) * (1. - smoothstep(4., 15., wfPixel));
  column *= .85 + .18 * gust + .11 * broad.b + .18 * glitterLane;
  column += vec3(.006, .013, .014) * glitterLane;
`;
const seaFragment = /* glsl */`
  ${seaMain}
  vec3 wfShine = vec3(0.);
  float wfThrough = 1.;
  // Rain beats the surface flat and matt: the water goes grey, the sun's path is put out, the sky is no longer mirrored.
  float wet = wfWeather.y * (.75 + .5 * wfGrain(wp / 9. + wfGust * 60.).b);
  rough += .05 * wet;
  if (wfSensor < .5) {
    ${showerFragment}
    if (wfIsland < .5 && wfEstuary < .5 && charted > .01 && clearReef > .02) {
      // The inner shelf runs underwater for some distance behind the
      // crest. Farther in, only crowns of the small reefs catch the sun.
      float inner = max(0., charted - bed.a);
      if (inner > 0.) {
        float cover = smoothstep(.32,.78,.54*broad.g+.31*ridges.g+.15*turf.b);
        float crowns = smoothstep(.52,.77,.34*broad.b+.37*lump.a+.29*head.r);
        float tint = mix(.71,.96,cover) * (1. - .61*crowns);
        vec3 blue = mix(vec3(.007,.061,.117),wfDeep,.58*cover);
        // Sand plumes spill past the apron, breaking the outline of the
        // shallow heads while the channels retain their dark blue colour.
        float spill = smoothstep(.02,.13,inner) * (1.-smoothstep(.31,.83,inner));
        vec3 cyan = mix(vec3(.014,.256,.258),vec3(.01,.16,.21),cover);
        float tongue = spill * clearReef * smoothstep(1.,3.,depth) * (1.-smoothstep(7.2,14.,depth));
        column = mix(column,cyan,tongue*(.68-.33*heads));
        float pool = smoothstep(.18,.83,inner+.22*(gutter-.5)+.12*(turf.b-.5));
        column = mix(column,blue,clearReef*pool*tint);
      }
      // Close enough to see through individual moving ripples. Small
      // shell fragments sit on the sand, in the gaps between algae.
      if (wfPixel < .77 && depth < 4.) {
        vec2 bedXY = wp + slope * (.08+.23*depth);
        vec4 chips = wfGrain(bedXY/.44 + .31*rubble.rb);
        vec4 flecks = wfGrain(bedXY/.137);
        float lines = dot(chips.ag-.5,vec2(.46,.54)) + .24*(rubble.b-.5);
        float sandLine = 1.-smoothstep(.012,.076,abs(lines));
        float detail = (1.-smoothstep(.15,.77,wfPixel)) *
          (1.-smoothstep(.68,4.,depth)) * clearReef;
        float cracks = smoothstep(.44,.72,.57*chips.b+.23*rubble.b+.2*flecks.r);
        float shelly = smoothstep(.59,.86,.45*chips.r+.55*flecks.g);
        column *= 1.+detail*(.24-.43*cracks+.18*sandLine+.17*(flecks.b-.5));
        column += vec3(.132,.118,.076)*shelly*detail*(.45+.55*flat_);
      }
    }
    // Resolve isolated breaking crests into spray, then milky windrows.
    // The two scales merge into the ordinary whitecap at a distance.
    if (wfPixel < .85 && depth > 4. && shore > 30. && crest > capsAt - .095) {
      float scale = (1. - smoothstep(.08, .85, wfPixel)) * smoothstep(4., 13., depth)
        * smoothstep(30., 72., shore) * smoothstep(capsAt - .095, capsAt - .028, crest);
      vec2 capUV = windUV;
      vec4 torn = wfGrain(capUV / vec2(.38, .91) + vec2(wfShoreClock * 3., 0.) + 1.18 * rubble.gb);
      vec4 droplets = wfGrain(capUV / vec2(.097, .16) + vec2(wfShoreClock * 11., 0.) + .92 * torn.bg);
      float fissure = abs(.55 * torn.a + .25 * lace + .2 * droplets.g - .48);
      float glisten = 1. - smoothstep(.012, .076, fissure);
      float broken = smoothstep(.29, .8, .41 * torn.g + .42 * droplets.b + .17 * lace);
      float fresh = .15 + .47 * broken + .27 * glisten + .26 * droplets.a;
      float mist = (.06 + .19 * torn.r + .26 * broken) * smoothstep(.39, .85, droplets.g);
      foam = mix(foam, clamp(foam * fresh + mist, 0., 1.), scale);
      column += vec3(.019, .052, .057) * scale * (.49 + .51 * torn.b);
    }
    // In a close view an unbroken band of white at the chart's
    // waterline can look like paint. Open small holes in the foam:
    // the same fragments continue up the bank on the sandy islands.
    if (shore < 22. && surfable > .43 && wfPixel < 1.2 && wfEstuary < .5 && wfIsland < .5) {
      vec2 foamEdge = wfLace(wfGrainMap,wp);
      float beach = (1. - smoothstep(10.,22.,shore)) *
        (1. - smoothstep(.18,1.2,wfPixel)) * smoothstep(.43,.82,surfable);
      float sheet = 1. - smoothstep(.31,1.83,shore + .4*(lace-.5));
      float surf = clamp(.29+.93*foamEdge.x+.36*foamEdge.y,0.,1.);
      float fringe = clamp(.60+.42*foamEdge.x+.20*foamEdge.y,0.,1.);
      foam = mix(foam, mix(foam*surf,fringe,sheet), beach);
      column = mix(column,vec3(.24,.276,.243),beach*sheet);
    }
    #ifdef WF_NATIVE_SEA
    ${seaOptics}
    #endif
    diffuseColor.rgb = mix(mix(column, vec3(.33, .39, .42), .32 * wet), vec3(.82, .84, .84), foam);
    #if NUM_DIR_LIGHTS > 0
      vec3 toEye = normalize(wfEye - wfWorld);
      vec3 sunWay = inverseTransformDirection(directionalLights[0].direction, viewMatrix), sunLight = directionalLights[0].color;
      vec3 facet = normalize(vec3(-slope.x, 1., -slope.y));
      // The mirror of the sky. Unresolved roughness lifts the grazing cosine: a rough sea never reaches the
      // reflectance of a flat one toward the horizon.
      float cosEye = sqrt(max(dot(facet, toEye), 0.) * max(dot(facet, toEye), 0.) + .55 * rough);
      float mirror = .02 + .98 * pow(1. - min(cosEye, 1.), 5.);
      vec3 bounce = reflect(-toEye, facet);
      float low = pow(1. - clamp(abs(bounce.y), 0., 1.), 2.6);
      #if NUM_HEMI_LIGHTS > 0
        vec3 skyLight = hemisphereLights[0].skyColor;
      #else
        vec3 skyLight = vec3(1.);
      #endif
      float nearSun = pow(max(dot(bounce, sunWay), 0.), 6.);
      vec3 heaven = skyLight * mix(vec3(.05, .075, .125), vec3(.30, .33, .36), low) + sunLight * .035 * nearSun;
      // The sun's glitter: the share of facets tilted to throw the sun at the collector (Cox and Munk).
      vec3 halfWay = normalize(sunWay + toEye);
      vec2 need = -halfWay.xz / max(halfWay.y, .05) - slope;
      float glint = exp(-dot(need, need) / rough) / (3.1416 * rough);
      // single glints show only where a pixel is a few facets wide: tens of metres of sea average to an even sheen
      float fleck = wfGrain(wp / max(wfPixel * 1.6, .35) + wfGust * 300.).a;
      float sparkle = mix(.52 + 2.9 * fleck * fleck * fleck * fleck, 1., smoothstep(3., 14., wfPixel));
      float towardSun = .02 + .98 * pow(1. - clamp(dot(toEye, halfWay), 0., 1.), 5.);
      // (the full figure would saturate any detector; the picture keeps a share of it, enough to burn out the middle of the path)
      vec3 glitter = sunLight * towardSun * min(.4 * glint * sparkle / (4. * max(toEye.y, .06) * pow(max(halfWay.y, .3), 4.)), 9.);
      if (clearBay > .0 && shore < 1600.) {
        float reflected;
        #ifdef WF_WORLD
        if (wfIsland > 1.5)
          reflected = wfHills(wfBedB,wfChartBoxB,wp,bounce,shore,rough);
        else
        #endif
          reflected = wfHills(wfBed,wfChartBox,wp,bounce,shore,rough);
        reflected *= clearBay * (1. - smoothstep(950.,1600.,shore));
        vec3 slopeTint = skyLight * vec3(.045,.077,.042) * (.72 + .44 * broad.g);
        heaven = mix(heaven, slopeTint, reflected * .93);
        glitter *= 1. - .91 * reflected;
      }
      wfShine = (heaven * mirror + glitter) * (1. - foam) * (1. - .55 * wet);
      wfThrough = 1. - mirror * (1. - foam);
      // Wave faces turned to the sun are a little brighter than those turned away, in or out of the glitter.
      diffuseColor.rgb *= 1. + clamp(3.2 * dot(slope, sunWay.xz), -.45, .8) * (1. - foam);
    #endif
  } else if (wfSensor < 1.5) {
    // Radar: backscatter from wind ripples. Rough water is a little brighter, sheltered water is darkest;
    // the long waves show by tilting the ripples toward and away from the radar; breaking water is bright.
    // (a gust changes the backscatter by a shade, not by half: sea clutter is even, and what shows in it is the long waves and the speckle)
    float ripple = wfTone.x * (.9 + 2.4 * (.06 + .94 * expWind) * (.82 + .36 * gust) * shallow * wfWeather.x);
    #if NUM_DIR_LIGHTS > 0
      vec3 radarWay = inverseTransformDirection(directionalLights[0].direction, viewMatrix);
      ripple *= 1. + clamp(5. * dot(slope, radarWay.xz), -.75, 2.);
    #endif
    ripple *= .86 + .26 * lanes.b + .18 * glitterLane;
    diffuseColor.rgb = vec3(pow(clamp(ripple + .54 * foam, 0., 1.), 1.6));
  } else {
    // Infrared: the sea is one cool temperature. Shoal water and foam differ by a shade, no more.
    diffuseColor.rgb = vec3(.08 + .8 * (wfTone.y + .025 * (1. - smoothstep(0., 5., depth)) * coastal + .05 * foam + .15 * slope.x * slope.y - .012 * wet));
  }
`;

function seaMaterial(uniforms, name, world = false) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 1, metalness: 0});
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 wfWorld;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwfWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (world ? '#define WF_WORLD\n' : '') + seaPars
        + (world ? worldPars + 'uniform sampler2D wfChartB, wfBedB, wfInsetB, wfInsetBedB;\nuniform vec4 wfChartBoxB, wfInsetBoxB[2], wfChartBoxC;\nuniform float wfUseB, wfBOver;\n' : '') + seaReach(world) + seaReflection + showerPars
        + (uniforms.wfUseNativeSea ? '\n#define WF_NATIVE_SEA\n' + nativeSeaPars : ''))
      .replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n')
      .replace('#include <color_fragment>', seaFragment)
      .replace('#include <opaque_fragment>', 'outgoingLight = totalDiffuse * wfThrough + wfShine;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => uniforms.wfUseNativeSea ? name+'-native' : name;
  return m;
}

// The sea of one scene. `color` is the colour of deep water there. `wind` is {from: bearing in degrees,
// speed: metres a second}; `swell` is {from, height, length} in degrees and metres. Left out, the north-east
// monsoon blows and the swell comes from the open side of the coast.
function seaUniforms(color) {
  const {grain, waves} = seaTiles();
  return {
    wfSensor: look.sensor, wfEye: look.eye, wfIsland: {value: 0}, wfEstuary: {value: 0},
    wfShoreClock: wakeClock, wfWaves: {value: waves}, wfGrainMap: {value: grain}, wfChart: {value: null}, wfBed: {value: null}, wfChartBox: {value: new THREE.Vector4(-1e7, -1e7, 2e7, 2e7)},
    wfDeep: {value: new THREE.Color(color).multiplyScalar(.82)}, wfWind: {value: new THREE.Vector4()}, wfTone: {value: new THREE.Vector2(.035, .055)},
    wfAxis: {value: WAVE_SIZES.map(() => new THREE.Vector4())}, wfTrain: {value: TRAINS.map(() => new THREE.Vector4())}, wfShift: {value: WAVE_SIZES.map(() => new THREE.Vector2())},
    wfGust: {value: new THREE.Vector2()}, wfSwellFrom: {value: new THREE.Vector2()}, wfWeather: seaWeather, wfAir: air, wfImpact: {value:new THREE.Vector2()},
    wfInset: {value: openTextures().chart}, wfInsetBed: {value: openTextures().bed}, wfInsetBox: {value: [new THREE.Vector4(), new THREE.Vector4()]}, wfInsetGuard: {value: 0},
  };
}
// Tell a sea where the windows of one of its charts lie. `info` is what tagged() left on the chart's texture
// (boxes in the scene's own metres); `placed` is the chart's box as the sea has been given it, which says where
// the scene stands.
function lodge(uniforms, slot, info, placed) {
  const boxes = uniforms['wfInsetBox' + slot].value, inset = info?.inset;
  if (!inset) {
    for (const b of boxes) b.set(0, 0, 0, 0);
    // The renderer still binds samplers whose windows are closed. Drop the
    // previous coast's textures unless a third chart is using this pair.
    if (slot !== 'B' || !uniforms.wfChartBoxC.value.z) {
      const {chart, bed} = openTextures();
      uniforms['wfInset' + slot].value = chart;
      uniforms['wfInsetBed' + slot].value = bed;
    }
    return;
  }
  const ox = placed.x - info.box[0], oz = placed.y - info.box[1];
  uniforms['wfInset' + slot].value = inset.chart; uniforms['wfInsetBed' + slot].value = inset.bed; uniforms.wfInsetGuard.value = inset.guard;
  boxes.forEach((b, i) => { const q = inset.boxes[i]; if (q) b.set(q[0] + ox, q[1] + oz, q[2], q[3]); else b.set(0, 0, 0, 0); });
}
// How a sea moves under a given wind and swell: `set` writes what does not change with time into a sea's
// uniforms, `animate` the wave phase at a watch time. Offsets are wrapped here, in double precision, so a
// late hour of the day is as smooth as the first.
export function seaMotion(wind, swell) {
  const blow = (wind.from + 180) * RAD, wx = Math.sin(blow), wz = -Math.cos(blow), variance = .003 + .00512 * wind.speed, grow = Math.max(.6, Math.min(1.45, (wind.speed / 6.5) ** 2));
  const run = (swell.from + 180) * RAD;
  const layers = WAVE_SIZES.map((size, i) => { const a = WAVE_TURNS[i], s = size * (i < 2 ? grow : 1); return {ux: wx * Math.cos(a) - wz * Math.sin(a), uz: wz * Math.cos(a) + wx * Math.sin(a), size: s, speed: Math.sqrt(G * s / 8 / (2 * Math.PI))}; });
  const trains = TRAINS.map(([off, len, share]) => { const k = 2 * Math.PI / (swell.length * len), a = run + off; return {kx: Math.sin(a) * k, kz: -Math.cos(a) * k, slope: swell.height / 2 * share * k, omega: Math.sqrt(G * k)}; });
  return {
    set(uniforms) {
      uniforms.wfWind.value.set(wx, wz, wind.speed, variance);
      uniforms.wfSwellFrom.value.set(Math.sin(swell.from * RAD), -Math.cos(swell.from * RAD));
      layers.forEach((l, i) => uniforms.wfAxis.value[i].set(l.ux, l.uz, 1 / l.size, variance * WAVE_SHARE[i]));
    },
    animate(uniforms, t) {
      layers.forEach((l, i) => uniforms.wfShift.value[i].set((-l.speed * t * SLOW / l.size) % 1, 0));
      trains.forEach((w, i) => uniforms.wfTrain.value[i].set(w.kx, w.kz, w.slope, (w.omega * t * SLOW) % (2 * Math.PI)));
      // Short-lived drops run on the watch itself. Wrap on the CPU so
      // a late still has the same precision as the opening picture.
      uniforms.wfImpact.value.set((1.37*t)%256,(1.79*t)%256);
      uniforms.wfGust.value.set((wx * t * SLOW * 3 / 520) % 256, (wz * t * SLOW * 3 / 520) % 256);
    },
  };
}
export const setWakeClock = t => { wakeClock.value = (t * SLOW * .2) % 256; };

// The continuous world has one sea. A and B have their own inset charts
// for close views. In a wide overview a third, distant, chart C can take
// the place of B's fine windows. This does not need any new samplers,
// texture copies or extra passes. The map supplies the rest of the coast.
export function worldSea(field,native = null) {
  const {chart, bed} = openTextures();
  const uniforms = {...seaUniforms(0x143a55), ...field, wfChartB: {value: chart}, wfBedB: {value: bed}, wfChartBoxB: {value: new THREE.Vector4(-1e7, -1e7, 2e7, 2e7)}, wfUseB: {value: 0},
    wfInsetB: {value: chart}, wfInsetBedB: {value: bed}, wfInsetBoxB: {value: [new THREE.Vector4(), new THREE.Vector4()]}, wfBOver: {value: 0}};
  uniforms.wfChartBoxC = {value: new THREE.Vector4(0,0,0,0)};
  uniforms.wfChart.value = chart; uniforms.wfBed.value = bed;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), seaMaterial(uniforms, 'wf-sea-world', true));
  native?.bindSea(mesh,uniforms);
  mesh.receiveShadow = true; mesh.name = 'world sea'; mesh.frustumCulled = false;
  function outerChart(scene, aim, span) {
    const box = uniforms.wfChartBoxC.value;
    // Release the last binding even when the new neighbour has no insets.
    if (box.z > 0) {
      box.set(0,0,0,0);
      uniforms.wfInsetB.value = chart;
      uniforms.wfInsetBedB.value = bed;
    }
    if (!scene) return;
    const c = scene.ground.chart, info = c.chart.userData.wf;
    // Height and sediment maps have their own interpretation of bed.a.
    if (info?.heights || info?.sediment) return;
    const second = uniforms.wfChartB.value.userData.wf;
    if (second?.inset) {
      if (span < 50000) return;
      const placed = uniforms.wfChartBoxB.value;
      const x = aim.x - placed.x + second.box[0];
      const z = aim.z - placed.y + second.box[1];
      for (const [u,v,w,h] of second.inset.boxes) {
        if (Math.abs(x-u-w/2) < w/2 + 8000 && Math.abs(z-v-h/2) < h/2 + 8000) return;
      }
    }
    box.set(c.box[0]+scene.x,c.box[1]+scene.z,c.box[2],c.box[3]);
    uniforms.wfInsetB.value = c.chart;
    uniforms.wfInsetBedB.value = c.bed;
  }
  // Whoever hands this sea a chart hands it a texture and a box. The windows a chart carries, and which of two
  // charts is the closer study, ride on the texture (tagged()): find them as the picture is drawn.
  mesh.onBeforeRender = () => {
    const a = uniforms.wfChart.value?.userData.wf, b = uniforms.wfUseB.value > 0 ? uniforms.wfChartB.value?.userData.wf : null;
    lodge(uniforms, '', a, uniforms.wfChartBox.value);
    lodge(uniforms, 'B', uniforms.wfChartBoxC.value.z > 0 ? null : b, uniforms.wfChartBoxB.value);
    uniforms.wfIsland.value = a?.heights ? 1 : b?.heights ? 2 : 0;
    uniforms.wfEstuary.value = a?.sediment || b?.sediment || 0;
    uniforms.wfBOver.value = (b?.level || 0) > (a?.level || 0) ? 1 : 0;
  };
  return {mesh, uniforms, outerChart, open: {chart, bed}};
}
let openPair;
function openTextures() {
  if (openPair) return openPair;
  const chart = new THREE.DataTexture(new Float32Array([1e3, DEEP, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType), bed = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  chart.needsUpdate = bed.needsUpdate = true;
  return openPair = {chart, bed};
}

export function sea(g, extent, color = 0x143a55, {wind, swell} = {}) {
  const size = extent * 14, uniforms = seaUniforms(color);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), seaMaterial(uniforms, 'wf-sea'));
  mesh.receiveShadow = true; mesh.name = 'sea'; mesh.userData.sea = true;
  g.add(mesh);
  note(g, {type: 'sea', mesh, uniforms, extent, wind, swell});
  return mesh;
}

// Called by finishGround(): draw the chart, hand it to the sea and set the sea moving with the watch clock.
// A scene that stands in a place (`stand`: {place, records, site, shared}) takes its chart, its wind and its
// swell from the place, and adds to the chart only what it has put in the water itself.
export function finishWater(group, extent, records) {
  const pick = type => records.filter(r => r.type === type);
  const seas = pick('sea'), lands = pick('land'), shoals = pick('shoal'), plumes = pick('plume'), lagoons = pick('lagoon'), channels = pick('channel'), stand = pick('place')[0];
  const first = seas[0] || {};
  extent = Math.max(extent, first.extent || 0);           // a scene may lay a wider sea than its frame: chart all of it
  let wind, swell, chart;
  if (stand) {
    const site = stand.place.sites[stand.site], shift = ([x, z]) => [x + site.x, z + site.z];
    const move = ({g, ...r}) => r.points ? {...r, points: r.points.map(shift), bounds: undefined} : r.path ? {...r, path: r.path.map(shift), x: undefined} : {...r, x: r.x + site.x, z: r.z + site.z};
    ({wind, swell} = stand.place.sea);
    chart = standingChart(stand.place, stand.records, stand.site, {lands: lands.filter(l => !l.ofPlace).map(move), shoals: shoals.map(move), plumes: plumes.map(move)}, stand.shared);
  } else {
    wind = {from: 50, speed: 6.5, ...first.wind};
    // the swell comes from the open sea: from the north-east with the monsoon, unless the land lies that way
    let from = 62;
    if (lands.length) {
      let ax = 0, az = 0, area = 0;
      for (const l of lands) { const b = boundsOf(l.points), a = (b[2] - b[0]) * (b[3] - b[1]); ax += a * (b[0] + b[2]) / 2; az += a * (b[1] + b[3]) / 2; area += a; }
      ax /= area; az /= area;
      if (area > .18 * extent * extent && Math.hypot(ax, az) > .16 * extent) from = (Math.atan2(-ax, az) / RAD + 360) % 360;
    }
    swell = {from, height: 1.1, length: 115, ...first.swell};
    chart = chartOf({lands, shoals, lagoons, channels, plumes}, extent, wind, swell, {whole: true});
  }
  tagged(chart);
  const motion = seaMotion(wind, swell);
  for (const {uniforms} of seas) {
    uniforms.wfChart.value = chart.chart; uniforms.wfBed.value = chart.bed; uniforms.wfChartBox.value.fromArray(chart.box);
    lodge(uniforms, '', chart.chart.userData.wf, uniforms.wfChartBox.value);
    motion.set(uniforms);
  }
  // Wave phase as a function of the watch time alone.
  const reflect = hullReflections(group, seaTiles().grain, wakeClock, wind);
  const animate = t => { for (const {uniforms} of seas) motion.animate(uniforms, t); setWakeClock(t); reflect?.(); };
  animate(0);
  // the chart goes when the scene goes: with its sea, or, for a scene that has none of its own, with a keeper left in the group
  const own = chart.own || (chart.cols > 1 ? [chart.chart, chart.bed] : []), release = () => { for (const t of own) t.dispose(); };
  for (const {mesh} of seas) mesh.geometry.addEventListener('dispose', () => { release(); mesh.material.dispose(); });
  if (!seas.length && own.length) { const keeper = new THREE.Object3D(); keeper.name = 'chart'; keeper.geometry = new THREE.BufferGeometry(); keeper.geometry.addEventListener('dispose', release); group.add(keeper); }
  return {chart, wind, swell, animate, sea: seas.map(s => s.uniforms)};
}

// ---------------------------------------------------------------------------------------------------
// The wake of a moving hull, laid over the sea in the ship's own frame (bow along +x, metres).
// Three things an analyst reads, each scaled by the speed and by the hull:
//   the Kelvin pattern  divergent waves inside a V of 19.5 degrees a side with transverse waves between them,
//                       their length 2 pi U^2 / g, their strength rising with the Froude number U / sqrt(g L)
//   the turbulent wake  white water as wide as the hull at the stern, narrowing as it fades over a distance
//                       the hull covers in some tens of seconds, then a smooth scar that lasts far longer
//   the bow wave        broken water thrown off the stem along the first of the divergent crests
// It blends as light added to the sea and light taken from it, so it sits correctly on deep water or shoal.
const KNOT = .5144;

const wakePars = /* glsl */`
uniform float wfSensor, wfWakeClock;
uniform vec3 wfEye;
uniform sampler2D wfGrainMap;
uniform vec4 wfHull;          // length, beam, speed in metres a second, length of wake drawn
uniform float wfChurn;        // how white the water astern is churned: 1 for a screw, less for something towed
varying vec3 wfWorld;
varying vec2 wfLocal, wfAhead;
vec4 wfGrain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(wfGrainMap, (i + f + .5) / 256.); }
// One Kelvin system from a source at x0: returns the slope along the track and across it, and the foam on its outer crests.
vec3 wfKelvin(vec2 q, float x0, float k0, float pixel, float gain) {
  float xi = x0 - q.x, eta = abs(q.y);
  if (xi <= .5) return vec3(0.);
  float t = eta / xi, inside = 1. - 8. * t * t;
  if (inside <= 0.) return vec3(0.);
  float root = sqrt(inside), tt = 2. * t / (1. + root), td = (1. + root) / max(4. * t, 1e-4);
  float decay = gain / sqrt(1. + xi * k0 * .12);
  // transverse waves: crests square to the track, bowed back toward the arms
  float kt = k0 * (1. + tt * tt), seenT = 1. - smoothstep(.2, .45, pixel * kt / 6.2832);
  float at = decay * seenT * wfHull.y / (wfHull.y + 2.5 / k0) * (.35 + .65 * root);
  float pt = k0 * xi * (1. + t * tt) * sqrt(1. + tt * tt);
  // divergent waves: crests fanning out from the track; the shortest, nearest the track, are cut off by the hull's own size
  float kd = k0 * (1. + td * td), seenD = (1. - smoothstep(.2, .45, pixel * kd / 6.2832)) * exp(-kd * wfHull.y * .11);
  float ad = decay * seenD * (1.2 - .7 * root);
  float pd = k0 * xi * (1. + t * td) * sqrt(1. + td * td);
  float st = at * cos(pt), sd = ad * cos(pd + .8);
  float side = sign(q.y);
  vec2 nt = normalize(vec2(-1., side * tt)), nd = normalize(vec2(-1., side * td));
  vec2 slope = st * nt + sd * nd;
  float lip = pow(max(0., sin(pd + .8)), 4.) * ad * (1. - smoothstep(.1, .6, root)) * exp(-xi / (wfHull.x * 1.3));        // the crests along the arms break, near the hull
  if (wfSensor < .5) {
    // Fade the last fraction of a crest into the adjoining water. The
    // analytic solution stops abruptly where its two branches coincide.
    float edge = smoothstep(.0, .29, root);
    slope *= edge;
    lip *= edge;
  }
  return vec3(slope, lip);
}
`;
const wakeFragment = /* glsl */`
  vec2 q = wfLocal;
  float L = wfHull.x, B = wfHull.y, U = wfHull.z, pixel = max(length(dFdx(q)), length(dFdy(q)));
  float k0 = 9.81 / (U * U), froude = U / sqrt(9.81 * L);
  float astern = -L * .5 - q.x, run = astern / wfHull.w, fade = 1. - smoothstep(.55, 1., run);
  // Wind bends wavelets away from a perfect V. Break up the optical
  // reflections with a long swell and independent ripples. Restrict drift
  // near the stem so white water stays attached to the hull.
  vec4 swell = vec4(.5), ripples = vec4(.5);
  vec2 waveAt = q;
  if (wfSensor < .5) {
    vec2 p = vec2(.93 * q.x + .37 * q.y, -.37 * q.x + .93 * q.y);
    swell = wfGrain(p / vec2(34., 29.) + vec2(wfWakeClock, 0.));
    ripples = wfGrain(p / vec2(9.4, 5.2) + .71 * swell.ba + vec2(wfWakeClock * 2., 0.));
    float spread = smoothstep(.1, .97, (.5 * L - q.x) / L);
    vec2 drift = (swell.rg - .5) * vec2(4.4, 3.7) + (ripples.ga - .5) * vec2(1.4, 1.63);
    waveAt += drift * (.27 + .6 * spread);
    q += drift * smoothstep(-.21, .17, astern / L) * vec2(.19, .66 + .88 * run);
  }
  float waves = smoothstep(.07, .34, froude) * (1. - .6 * smoothstep(.42, .85, froude));      // a planing hull makes less wave for its speed
  vec3 bow = wfKelvin(waveAt, L * .42, k0, pixel, .6 * waves), stern = wfKelvin(waveAt, -L * .46, k0, pixel, .34 * waves);
  vec2 slopeHere = (bow.xy + stern.xy) * fade;
  // the churned water astern
  vec4 streak = wfGrain(vec2(q.x / 14. + wfWakeClock, q.y / 2.2)), lace = wfGrain(vec2(q.x / 3.1 + wfWakeClock * 4., q.y / 1.3));
  float life = U * (14. + .08 * L);                                   // metres over which the white water dies
  float white = exp(-max(astern, 0.) / life) * smoothstep(-L * .04, L * .02, astern);
  float half_ = B * (.46 - .2 * (1. - white)) * (1. + .25 * (streak.r - .5));
  float core = (1. - smoothstep(half_ * .55, half_ * 1.05, abs(q.y))) * white;
  float churn = clamp(core * (.5 + 1.1 * lace.g) * (.55 + .9 * streak.g) * smoothstep(1.2, 4.5, U), 0., 1.) * wfChurn;
  float scarHalf = B * (.5 + .45 * sqrt(max(astern, 0.) / L));
  float scar = (1. - smoothstep(scarHalf * .6, scarHalf * 1.1, abs(q.y))) * smoothstep(0., L * .1, astern) * fade * exp(-max(astern, 0.) / (life * 7.)) * smoothstep(.8, 3., U);
  // the bow wave: white water thrown off the stem, lying along the first divergent crest
  float ahead = L * .5 - q.x, crestAt = .3536 * max(ahead - L * .05, 0.) + B * .5 * (1. - exp(-max(ahead, 0.) / (L * .16)));
  float thrown = wfChurn * smoothstep(2.5, 9., U) * exp(-max(ahead, 0.) / (L * (.14 + .4 * waves))) * smoothstep(-L * .01, L * .03, ahead);   // the white dies within a ship's length
  float spray = (1. - smoothstep(0., B * (.1 + .25 * thrown) + .6, abs(abs(q.y) - crestAt - B * .06))) * thrown * (.3 + .8 * lace.r);
  // The narrow shoulder of white water stays close to the ship while
  // the bow wave peels away. Trails on opposite sides break independently.
  vec4 eddy = wfGrain(vec2(q.x / 8. + wfWakeClock * 2., q.y / 4.) + streak.ba);
  float detail = 1. - smoothstep(.7, 4., pixel);
  float bubbles = mix(.52, smoothstep(.32, .71, .64 * lace.a + .36 * eddy.g), detail);
  float fringe = (.55 * streak.b + .45 * eddy.r - .5) * B;
  float abeam = abs(q.y) - B * (.045 + .46 * smoothstep(0., L * .23, ahead));
  float shoulder = 1. - smoothstep(.025 * B, .18 * B + .4, abs(abeam + .25 * fringe));
  float flow = wfChurn * smoothstep(1.6, 6.5, U) * smoothstep(-L * .01, L * .055, ahead);
  shoulder *= flow * (1. - smoothstep(.0, .32 * L, astern)) * (.36 + .53 * bubbles);
  float curl = abs(abs(q.y) - crestAt + B * .07 + fringe * .34);
  float sprayLine = (1. - smoothstep(.05, .09 * B + .44, curl)) * thrown * (.34 + .89 * bubbles);
  // Separate braids of prop wash widen, then lose their boundaries.
  float trail = max(astern, 0.) / L;
  float braid = abs(abs(q.y + fringe * .64) - B * (.18 + .12 * sqrt(trail)));
  float froth = (1. - smoothstep(.0, B * (.18 + .09 * trail), braid)) * flow * white;
  churn = mix(churn, froth * (1.04 + .76 * bubbles), .53);
  float foamHere = clamp(churn + spray + sprayLine + shoulder + (bow.z + stern.z) * fade * .9 * (.4 + lace.b), 0., 1.);
  float mist = scar * (.45 + .55 * eddy.a) * (.34 + .66 * white);
  vec3 wfAdd = vec3(0.);
  float wfKeep = 1.;
  // slopes into the world's frame: the group's heading is in the model matrix
  vec2 worldSlope = slopeHere.x * wfAhead + slopeHere.y * vec2(-wfAhead.y, wfAhead.x);
  if (wfSensor < .5) {
    // Deeper bubbles leave a green-blue patch. Fresh foam curls around
    // translucent holes in the wash and shreds into narrow wind streaks.
    float breaker = smoothstep(.18, .68, .47 * swell.a + .53 * ripples.b);
    worldSlope *= (.04 + .61 * breaker) * (.26 + .93 * eddy.g);
    vec2 shear = vec2(q.x / 1.16 + wfWakeClock * 8., q.y / .56);
    vec4 fines = wfGrain(shear + 2.23 * lace.rg + .73 * eddy.ab);
    float zoom = 1. - smoothstep(.14, .91, pixel);
    vec4 suds = wfGrain(q / vec2(.31, .19) + vec2(wfWakeClock * 23., 0.) + 1.21 * fines.rg);
    float tooth = clamp(.5 + zoom * (1.17 * suds.b - .585) + detail * .66 * (fines.g - .5), 0., 1.);
    vec2 wiggle = vec2(.86 * q.x + .51 * q.y, -.51 * q.x + .86 * q.y);
    vec4 rolls = wfGrain(wiggle / vec2(4.81, 1.63) + vec2(wfWakeClock * 3., wfWakeClock) + 1.32 * eddy.ba);
    float sprayNoise = dot(fines.rgb, vec3(.3, .49, .21));
    float stipple = mix(.5, .57 * sprayNoise + .43 * tooth, detail);
    float swirls = smoothstep(.22, .79, .59 * lace.b + .22 * ripples.g + .19 * streak.a);
    float pores = smoothstep(.21, .81, .63 * stipple + .37 * swirls);
    float groove = (swirls - .42) * 6.;
    float ribbon = exp(-groove * groove) * eddy.r * detail;
    float dieOff = .32 + .68 * exp(-.84 * trail);
    float whorl = smoothstep(.22, .71, .59 * rolls.r + .21 * eddy.r + .2 * fines.g);
    float whiteCap = clamp(.22 + .57 * pores + .33 * ribbon + .31 * whorl, .14, 1.);
    float bowRim = smoothstep(.27, .73, .37 * eddy.r + .35 * fines.b + .28 * streak.b);
    float bowFlecks = (1. - smoothstep(.11 * B, .34 * B + .91, curl)) * thrown * bowRim;
    float whiteTails = churn * (.57 + .52 * dieOff) * (.57 + .54 * swirls + .21 * whorl);
    float rawFoam = whiteTails + (.46 * spray + .79 * sprayLine + .68 * bowFlecks)
      + shoulder * (.7 + .34 * pores) + (bow.z + stern.z) * fade * breaker * (.46 + lace.g);
    float radiance = clamp((.39 * whiteCap + .61 * stipple) * 1.58 + .23 * rawFoam, 0., 1.);
    float film = smoothstep(.025, .97, rawFoam * (.73 + .69 * whiteCap));
    float tufts = smoothstep(.56, .94, .54 * tooth + .46 * fines.r);
    float flung = smoothstep(.51, .91, .63 * lace.r + .37 * rolls.b);
    float flanks = (1. - smoothstep(B * .32, B * .68, abs(q.y))) * white * flow;
    float sideSpray = thrown * (1. - smoothstep(.17 * B, .48 * B + .53, curl));
    float flecks = (flanks + sideSpray) * (.26 + .43 * flung) * tufts;
    float wash = rawFoam * (.32 + .56 * whiteCap) + .084 * film + flecks;
    foamHere = min(.974, wash * (.82 + .29 * tooth) + .16 * wash * whorl);
    vec3 waterTint = mix(vec3(.135, .41, .5), vec3(.29, .63, .67), radiance);
    float whites = smoothstep(.31, .98, .39 * radiance + .26 * film + .19 * whorl + .24 * tooth + .34 * tufts);
    diffuseColor.rgb = mix(waterTint, vec3(.98, .995, .97), whites);
    mist *= (.64 + .87 * ripples.a) * (1. - .21 * swirls);
    #if NUM_DIR_LIGHTS > 0
      vec3 toEye = normalize(wfEye - wfWorld);
      vec3 sunWay = inverseTransformDirection(directionalLights[0].direction, viewMatrix), sunLight = directionalLights[0].color;
      #if NUM_HEMI_LIGHTS > 0
        vec3 skyLight = hemisphereLights[0].skyColor;
      #else
        vec3 skyLight = vec3(1.);
      #endif
      // a wave face turned to the sun or to the bright low sky adds light; one turned away loses what the sea reflected
      float facing = 3.2 * dot(worldSlope, sunWay.xz) + 2.2 * dot(worldSlope, -toEye.xz) * (1. - toEye.y);
      vec3 halfWay = normalize(sunWay + toEye);
      vec2 need = -halfWay.xz / max(halfWay.y, .05);
      float inGlint = exp(-dot(need, need) / .04) * 6.;                    // inside the sun's glitter the pattern stands out many times over
      facing *= 1. + inGlint;
      wfAdd = (skyLight * vec3(.034, .05, .066) + sunLight * .012 * inGlint) * clamp(facing, 0., 4.);
      wfKeep = 1. - clamp(-facing, 0., 1.) * .38;
      // the scar: water stirred smooth and aerated, a shade lighter and greener than the sea beside it
      wfAdd += skyLight * vec3(.019, .073, .084) * mist * (.58 + .84 * streak.b);
      float cloud = (flanks + sideSpray) * (.58 + .53 * rolls.b) * (1. - .89 * foamHere);
      wfAdd += skyLight * vec3(.025, .117, .136) * cloud;
      wfKeep *= 1. - .18 * mist;
    #endif
  } else if (wfSensor < 1.5) {
    // Radar: the smooth scar returns nothing, a dark line with a bright edge; the arms are thin bright lines.
    float edge = (1. - smoothstep(0., scarHalf * .5 + pixel, abs(abs(q.y) - scarHalf))) * smoothstep(0., L * .1, astern) * fade * smoothstep(.8, 3., U);
    diffuseColor.rgb = vec3(pow(.5, 1.6));
    // (a face tilted toward the radar is bright and the face behind it dark: one bright crest to a wavelength)
    wfAdd = vec3(pow(clamp(.03 * edge + .7 * max(slopeHere.x + slopeHere.y, 0.), 0., 1.), 1.6));
    wfKeep = 1. - .75 * scar - .3 * (1. - scar) * clamp(-6. * (slopeHere.x + slopeHere.y), 0., 1.);
    foamHere *= .9 * exp(-max(astern, 0.) / (life * .35));
  } else {
    // Infrared: stirred water is a fraction of a degree off the skin of the sea around it.
    diffuseColor.rgb = vec3(.08 + .8 * .2);
    wfAdd = vec3(.006 * scar + .01 * length(slopeHere));
    foamHere *= .1;
  }
  diffuseColor.a = foamHere;
`;
let wakePaint;
function wakeMaterial(hull, churn) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: 1, metalness: 0, transparent: true, depthWrite: false,
    // (a wake changes the colour of the water under it and nothing else: it must leave the frame's own alpha alone,
    // or drawn into a frame that is laid over another picture, as a free look's is, it blots out what is behind it
    // wherever no sea was drawn beneath it, and the wake is a dark wedge)
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
  const uniforms = {wfSensor: look.sensor, wfEye: look.eye, wfWakeClock: wakeClock, wfGrainMap: {value: seaTiles().grain}, wfHull: {value: hull}, wfChurn: {value: churn}};
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 wfWorld;\nvarying vec2 wfLocal, wfAhead;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfWorld = (modelMatrix * vec4(transformed, 1.)).xyz; wfLocal = transformed.xz; wfAhead = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xz);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + wakePars).replace('#include <color_fragment>', wakeFragment)
      .replace('#include <opaque_fragment>', 'outgoingLight = totalDiffuse * foamHere + wfAdd;\ndiffuseColor.a = wfKeep * (1. - foamHere);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'wf-wake';
  return m;
}
// The wake of a hull of length L and beam B at `speed` knots, added to the ship's own group (bow along +x).
// A hull making no way leaves none.
export function wake(g, {L, B}, speed, {churn = 1} = {}) {
  if (!(speed > .4)) return null;
  const U = speed * KNOT, drawn = Math.max(90, Math.min(2600, U * (60 + .4 * L))), reach = L + drawn, halfWidth = .3536 * reach + B * 2;
  const shape = new THREE.BufferGeometry();
  // a wedge from just ahead of the stem to the end of the wake: no wider than the Kelvin arms
  const x1 = L * .56, x0 = -L / 2 - drawn, w1 = B * 1.6;
  shape.setAttribute('position', new THREE.Float32BufferAttribute([x1, 0, -w1, x1, 0, w1, x0, 0, halfWidth, x0, 0, -halfWidth], 3));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  shape.setIndex([0, 2, 1, 0, 3, 2]);
  const mesh = new THREE.Mesh(shape, wakeMaterial(new THREE.Vector4(L, B, U, drawn), churn));
  mesh.position.y = .05; mesh.renderOrder = 2; mesh.receiveShadow = true; mesh.name = 'wake';
  mesh.userData.wake = {L, B, knots: speed, length: drawn, white: U * (14 + .08 * L) * 3, kelvin: 2 * Math.PI * U * U / G};
  g.add(mesh);
  return mesh;
}
export const _test = {seaTiles, SLOW, KNOT, DEEP, TRAINS, WAVE_SIZES};

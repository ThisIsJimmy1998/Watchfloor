// The water of every target scene, in metres: one sea surface whose colour follows a chart of depth and
// bottom, whose texture follows wind, swell and shelter, and which breaks where the chart says the coast is.
// x is east, z is south, the water surface is y = 0. Nothing here needs a canvas, so scenes build under node.
//
// How the pieces fit:
//   note()         scenes describe their coast as they are laid out: land outlines, shoals, plumes
//   chartOf()      once the scene is complete, one chart is drawn from all of it: distance to the shore,
//                  depth, exposure to wind and to swell, and what the bottom and the shoreline are
//   seaMaterial()  the surface shader reads that chart, the sun, and where the collector really is
//   wake()         a moving hull lays its own Kelvin pattern and turbulent wake over the surface
//   worldSea()     the one sea of the continuous world: the same surface, reading the charts of the scenes in
//                  view and, where no scene has charted the water, the coast of the map (world-ground.js)
import * as THREE from 'three';
import {look} from './target-core.js';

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
export function setSeaWeather({gust = 0, rain = 0, tide = 0} = {}) { seaWeather.value.set(Math.max(.55, Math.min(1.6, 1 + 1.6 * gust)), unit(rain), tide, 0); }

// ---------------------------------------------------------------------------------------------------
// What a scene says about its coast while it is being laid out. finishGround() collects it.
const pending = [];
export function note(g, record) { pending.push({g, ...record}); return record; }
// Everything noted under `group` since the last scene was finished. Notes left by a scene that was never
// finished (a test that calls a scene function directly) are dropped, not inherited.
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
const inside = (points, x, z) => {
  let odd = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, az] = points[i], [bx, bz] = points[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) odd = !odd;
  }
  return odd;
};
const boundsOf = points => points.reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity]);
const DEEP = 90;                       // metres: deeper than any colour can tell
// How far the bed lies below the waterline `d` metres off each kind of shore.
const beachDepth = d => d < 60 ? .04 + .05 * d : 3 + (d - 60) * .32;
const stoneDepth = d => 1.2 + .55 * d;

// Draws the chart for a scene from its lands ({points, surf}), shoals and plumes. `surf` is how far a
// shoreline lets the sea break on it: 1 on a beach, about half on armour stone, 0 on a wall.
// Returns textures for the shader and the same fields for anyone who asks in metres.
// `whole` charts everything the scene declared at the cell size its frame would have had, so that a reef or a
// runway that runs out of the frame still has its shallows and its surf when the picture is wider than the site.
export function chartOf({lands = [], shoals = [], plumes = []}, extent, wind, swell, {whole = false} = {}) {
  const open = () => {
    const chart = new THREE.DataTexture(new Float32Array([1e3, DEEP, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType);
    const bed = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    chart.needsUpdate = bed.needsUpdate = true;
    return {chart, bed, box: [-1e7, -1e7, 2e7, 2e7], cols: 1, rows: 1, cell: 2e7, at: () => ({shore: 1e3, depth: DEEP, wind: 1, swell: 1, surf: 0, reef: 0, turbid: 0}), swellFrom: swell.from};
  };
  if (!lands.length && !shoals.length && !plumes.length) return open();
  // the charted box: everything the scene declared, with room for the sea to settle, inside twice the frame
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = (x0, z0, x1, z1) => { b = [Math.min(b[0], x0), Math.min(b[1], z0), Math.max(b[2], x1), Math.max(b[3], z1)]; };
  for (const l of lands) { l.bounds = boundsOf(l.points); grow(...l.bounds); }
  for (const s of shoals) {
    // a reef drawn as a band along a path is charted like any other shoal, by its distance from the path
    if (s.path) { const q = boundsOf(s.path); s.x = (q[0] + q[2]) / 2; s.z = (q[1] + q[3]) / 2; s.rx = (q[2] - q[0]) / 2 + s.width / 2; s.rz = (q[3] - q[1]) / 2 + s.width / 2; }
    grow(s.x - s.rx * 1.3, s.z - s.rz * 1.3, s.x + s.rx * 1.3, s.z + s.rz * 1.3);
  }
  for (const p of plumes) grow(p.x - p.length, p.z - p.length, p.x + p.length, p.z + p.length);
  const pad = 80 + extent * .08, limit = whole ? extent * 4 : extent * 1.05;
  b = [Math.max(-limit, b[0] - pad), Math.max(-limit, b[1] - pad), Math.min(limit, b[2] + pad), Math.min(limit, b[3] + pad)];
  const [x0, z0] = b, width = b[2] - b[0], height = b[3] - b[1];
  if (!(width > 0 && height > 0)) return open();
  const cell = Math.max(Math.min(Math.max(width, height), whole ? extent * 2.1 : Infinity) / 448, Math.max(width, height) / 1024), cols = Math.max(2, Math.ceil(width / cell)), rows = Math.max(2, Math.ceil(height / cell)), n = cols * rows;
  const X = i => x0 + (i + .5) * cell, Z = j => z0 + (j + .5) * cell;

  // 1. Where the land is: every outline filled at the cell centres.
  const cover = new Uint8Array(n);
  for (const {points, bounds} of lands) {
    const j0 = Math.max(0, Math.floor((bounds[1] - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((bounds[3] - z0) / cell));
    for (let j = j0; j <= j1; j++) {
      const z = Z(j), xs = [];
      for (let i = 0, k = points.length - 1; i < points.length; k = i++) {
        const [ax, az] = points[i], [bx, bz] = points[k];
        if ((az > z) !== (bz > z)) xs.push(ax + (bx - ax) * (z - az) / (bz - az));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] - x0) / cell - .5)), i1 = Math.min(cols - 1, Math.floor((xs[k + 1] - x0) / cell - .5));
        for (let i = i0; i <= i1; i++) cover[j * cols + i] = 1;
      }
    }
  }
  // 2. The shoreline itself: points along every outline that face water (an edge buried in other land is not
  //    a shore). Each carries how its shore takes the sea.
  const sx = [], sz = [], ss = [];
  lands.forEach((land, self) => {
    const {points} = land;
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
  // 3. Distance to the nearest shore point, carried outward cell to cell (each cell keeps the shore point
  //    itself, so the distance is exact to a fraction of a cell).
  const near = new Int32Array(n).fill(-1), d2 = new Float32Array(n).fill(1e12), px = Float32Array.from(sx), pz = Float32Array.from(sz);
  const offer = (o, cx, cz, s) => { if (s < 0) return; const dx = px[s] - cx, dz = pz[s] - cz, d = dx * dx + dz * dz; if (d < d2[o]) { d2[o] = d; near[o] = s; } };
  for (let s = 0; s < px.length; s++) {
    const i = Math.floor((px[s] - x0) / cell), j = Math.floor((pz[s] - z0) / cell);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (i + di >= 0 && i + di < cols && j + dj >= 0 && j + dj < rows) offer((j + dj) * cols + i + di, X(i + di), Z(j + dj), s);
  }
  if (px.length) {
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
  const shore = new Float32Array(n), surf = new Float32Array(n);
  for (let o = 0; o < n; o++) { const d = near[o] < 0 ? 1e3 : Math.sqrt(d2[o]); shore[o] = cover[o] ? -d : d; surf[o] = near[o] < 0 ? 0 : ss[near[o]]; }

  // 4. Depth: deep unless a shoal says otherwise, shelving up to every beach and stone slope.
  const depth = new Float32Array(n).fill(DEEP), reef = new Float32Array(n);
  for (const s of shoals) {
    const wobble = random(`shoal/${s.x}/${s.z}/${s.rx}`), ph = [wobble() * 7, wobble() * 7, wobble() * 7];
    const i0 = Math.max(0, Math.floor((s.x - s.rx * 1.3 - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((s.x + s.rx * 1.3 - x0) / cell));
    const j0 = Math.max(0, Math.floor((s.z - s.rz * 1.3 - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((s.z + s.rz * 1.3 - z0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (X(i) - s.x) / s.rx, dz = (Z(j) - s.z) / s.rz;
      let rho;
      if (s.path) {
        const x = X(i), z = Z(j);
        let best = Infinity;
        for (let k = 0; k + 1 < s.path.length; k++) { const [ax, az] = s.path[k], [bx, bz] = s.path[k + 1], ux = bx - ax, uz = bz - az, t = unit(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)); best = Math.min(best, Math.hypot(x - ax - t * ux, z - az - t * uz)); }
        rho = best / (s.width / 2);
        if (rho > 1.4) continue;
        rho *= 1 + .08 * Math.sin(x / 131 + z / 57 + ph[0]) + .06 * Math.sin(x / 47 - z / 89 + ph[1]) + .04 * Math.sin((x + z) / 23 + ph[2]) + .03 * Math.sin(x / 11 - z / 17);       // a reef edge is never a ruled line
      } else if (s.square) { const qx = Math.abs(dx), qz = Math.abs(dz), edge = Math.min(s.rx, s.rz) * .35;       // a shelf: a rectangle with soft ends
        rho = 1 + (Math.hypot(Math.max(0, (qx - 1) * s.rx + edge), Math.max(0, (qz - 1) * s.rz + edge)) + Math.min(0, Math.max((qx - 1) * s.rx + edge, (qz - 1) * s.rz + edge)) - edge) / (Math.min(s.rx, s.rz) * .8);
      } else {
        rho = Math.hypot(dx, dz);
        if (rho > 1.4) continue;
        // an irregular edge; the middle of the shoal does not need it
        if (rho > .6) { const a = Math.atan2(dz, dx); rho *= 1 + .07 * Math.sin(3 * a + ph[0]) + .05 * Math.sin(5 * a + ph[1]) + .03 * Math.sin(9 * a + ph[2]); }
      }
      const w = smooth(1.18, .72, rho), o = j * cols + i;
      if (w <= 0) continue;
      depth[o] = Math.min(depth[o], s.depth * (DEEP / s.depth) ** (1 - w));        // the slope steepens as it falls away
      if (s.reef) reef[o] = Math.max(reef[o], smooth(.25, .8, w));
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
  const soft = blur(surf, 3), softReef = blur(reef, 2), bedDepth = blur(depth, 1);

  // 5. Exposure. Waves arrive from a spread of bearings about the wind and about the swell; land and drying
  //    reef stop them. Wind sea grows again with fetch behind an obstacle; swell does not.
  const f = 7, lc = Math.ceil(cols / f), lr = Math.ceil(rows / f), block = new Uint8Array(lc * lr);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (depth[j * cols + i] < 1.1) block[Math.floor(j / f) * lc + Math.floor(i / f)] = 1;
  const step = cell * f, exposure = (from, reach, regrow) => {
    const out = new Float32Array(lc * lr), rays = [-60, -40, -20, 0, 20, 40, 60].map(off => { const a = (from + off) * RAD; return [Math.sin(a), -Math.cos(a), Math.cos(off * RAD * 1.2) ** 2]; });
    const total = rays.reduce((s, r) => s + r[2], 0), most = Math.ceil(reach / step);
    for (let j = 0; j < lr; j++) for (let i = 0; i < lc; i++) {
      if (block[j * lc + i]) continue;
      let e = 0;
      for (const [dx, dz, w] of rays) {
        let hit = 0;
        for (let k = 1; k <= most; k++) { const p = (i + dx * k + .5) | 0, q = (j + dz * k + .5) | 0; if (i + dx * k < -.5 || j + dz * k < -.5) break; if (p < 0 || q < 0 || p >= lc || q >= lr) break; if (block[q * lc + p]) { hit = k; break; } }
        e += w * (hit ? regrow ? smooth(0, regrow, hit * step) : 0 : 1);
      }
      out[j * lc + i] = e / total;
    }
    // soften, then carry up to the chart's own cells
    const pass = src => { const dst = new Float32Array(lc * lr);
      for (let j = 0; j < lr; j++) for (let i = 0; i < lc; i++) { let sum = 0, c = 0; for (let q = Math.max(0, j - 1); q <= Math.min(lr - 1, j + 1); q++) for (let p = Math.max(0, i - 1); p <= Math.min(lc - 1, i + 1); p++) { sum += src[q * lc + p]; c++; } dst[j * lc + i] = sum / c; }
      return dst; };
    const low = pass(pass(out)), fine = new Float32Array(n);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = Math.max(0, Math.min(lc - 1.001, (i + .5) / f - .5)), v = Math.max(0, Math.min(lr - 1.001, (j + .5) / f - .5)), p = Math.floor(u), q = Math.floor(v), a = u - p, c = v - q;
      const at = (pp, qq) => low[Math.min(lr - 1, qq) * lc + Math.min(lc - 1, pp)];
      fine[j * cols + i] = (1 - c) * ((1 - a) * at(p, q) + a * at(p + 1, q)) + c * ((1 - a) * at(p, q + 1) + a * at(p + 1, q + 1));
    }
    return fine;
  };
  const toWind = exposure(wind.from, 3000, 1100), toSwell = exposure(swell.from, 5000, 0);

  // 6. Sediment in the water: each plume streaks away from its source, widening and thinning.
  const turbid = new Float32Array(n);
  for (const p of plumes) {
    const a = p.heading * RAD, ux = Math.sin(a), uz = -Math.cos(a), wob = random(`plume/${p.x}/${p.z}`), ph = [wob() * 7, wob() * 7], reach = p.length * 1.1;
    const i0 = Math.max(0, Math.floor((p.x - reach - x0) / cell)), i1 = Math.min(cols - 1, Math.ceil((p.x + reach - x0) / cell));
    const j0 = Math.max(0, Math.floor((p.z - reach - z0) / cell)), j1 = Math.min(rows - 1, Math.ceil((p.z + reach - z0) / cell));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = X(i) - p.x, dz = Z(j) - p.z, s = dx * ux + dz * uz, across = -dx * uz + dz * ux;
      if (s < -p.width * 2 || s > reach) continue;
      const sigma = p.width * (.55 + .9 * Math.max(0, s) / p.length) + Math.max(0, s) * .1;
      const bend = p.width * (.5 * Math.sin(s / p.length * 5 + ph[0]) + .28 * Math.sin(s / p.length * 11 + ph[1])) * smooth(0, .3, s / p.length);
      const c = p.strength * smooth(-p.width * 1.6, p.width * .4, s) * (1 - smooth(.5, 1, s / p.length)) * Math.exp(-(((across - bend) / sigma) ** 2)) * Math.sqrt(p.width * .55 / sigma + .25);
      if (c > turbid[j * cols + i]) turbid[j * cols + i] = c;
    }
  }

  const half = new Uint16Array(n * 4), bedData = new Uint8Array(n * 4), toHalf = THREE.DataUtils.toHalfFloat;
  for (let o = 0; o < n; o++) {
    half[o * 4] = toHalf(Math.max(-400, Math.min(1000, shore[o]))); half[o * 4 + 1] = toHalf(bedDepth[o]); half[o * 4 + 2] = toHalf(toWind[o]); half[o * 4 + 3] = toHalf(toSwell[o]);
    bedData[o * 4] = Math.round(255 * unit(turbid[o])); bedData[o * 4 + 1] = Math.round(255 * unit(softReef[o])); bedData[o * 4 + 2] = Math.round(255 * unit(soft[o])); bedData[o * 4 + 3] = 255;
  }
  const chart = new THREE.DataTexture(half, cols, rows, THREE.RGBAFormat, THREE.HalfFloatType), bed = new THREE.DataTexture(bedData, cols, rows, THREE.RGBAFormat);
  for (const t of [chart, bed]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; }
  // the same chart for callers that work in metres (the ground shader's CPU side, the tests)
  const at = (x, z) => {
    const i = Math.max(0, Math.min(cols - 1, Math.floor((x - x0) / cell))), j = Math.max(0, Math.min(rows - 1, Math.floor((z - z0) / cell))), o = j * cols + i;
    const out = x < b[0] || x > b[2] || z < b[1] || z > b[3];
    return out ? {shore: 1e3, depth: DEEP, wind: 1, swell: 1, surf: 0, reef: 0, turbid: 0}
      : {shore: shore[o], depth: bedDepth[o], wind: toWind[o], swell: toSwell[o], surf: soft[o], reef: softReef[o], turbid: turbid[o]};
  };
  return {chart, bed, box: [x0, z0, cols * cell, rows * cell], cols, rows, cell, at, swellFrom: swell.from};
}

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
uniform float wfSensor;
uniform vec3 wfEye, wfDeep;
uniform sampler2D wfWaves, wfGrainMap, wfChart, wfBed;
uniform vec4 wfChartBox, wfWind, wfAxis[4], wfTrain[4];
uniform vec2 wfShift[4], wfGust, wfTone, wfSwellFrom;
uniform vec4 wfWeather;
varying vec3 wfWorld;
vec4 wfGrain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(wfGrainMap, (i + f + .5) / 256.); }
`;
const seaMain = /* glsl */`
  vec2 wp = wfWorld.xz;
  float wfPixel = max(length(dFdx(wp)), length(dFdy(wp)));               // metres of sea under one pixel
  // ---- the chart: distance to the shore, depth, exposure to wind and swell; and the bed
  vec2 cuv = (wp - wfChartBox.xy) / wfChartBox.zw, cedge = abs(cuv - .5) * 2.;
  float charted = 1. - smoothstep(.93, 1., max(cedge.x, cedge.y));
  vec4 openChart = vec4(1e3, ${DEEP}., 1., 1.), openBed = vec4(0.);
  float coastal = charted;
  #ifdef WF_WORLD
    // Outside every scene's chart the water is the world's: the coast of the map, shelving off its beaches.
    float wfShoreW = wfMapCoast(wp, wfPixel).x;
    vec2 buv = (wp - wfChartBoxB.xy) / wfChartBoxB.zw, bedge = abs(buv - .5) * 2.;
    float chartedB = (1. - smoothstep(.93, 1., max(bedge.x, bedge.y))) * wfUseB;
    if (charted < .01 && chartedB < .01 && wfShoreW < -70.) discard;        // well inland: the land covers it
    openChart = vec4(min(wfShoreW, 1e3), wfShoreW < 60. ? .04 + .05 * max(wfShoreW, 0.) : min(${DEEP}., 3. + (wfShoreW - 60.) * .32), 1., 1.);
    openBed = vec4(0., 0., 1. - smoothstep(300., 400., wfShoreW), 0.);
    if (chartedB > 0.) { openChart = mix(openChart, texture2D(wfChartB, clamp(buv, 0., 1.)), chartedB); openBed = mix(openBed, texture2D(wfBedB, clamp(buv, 0., 1.)), chartedB); }
    coastal = 1.;
  #endif
  vec4 chart = mix(openChart, texture2D(wfChart, clamp(cuv, 0., 1.)), charted);
  vec4 bed = mix(openBed, texture2D(wfBed, clamp(cuv, 0., 1.)), charted);
  float shore = chart.r, expWind = chart.b, expSwell = chart.a, turbid = bed.r, reef = bed.g, surfable = bed.b;
  vec4 lump = wfGrain(wp / 37.), broad = wfGrain(wp / 210. + 3.7);
  float depth = max(.05, chart.g * (.8 + .4 * broad.r) - .5 * (lump.g - .5) * smoothstep(1., 4., chart.g) + wfWeather.z * smoothstep(.25, 1.2, chart.g));

  // ---- the surface: wind sea at four sizes and a swell of four trains. Each layer gives the slope this pixel
  // can resolve and the variance of the slopes it cannot; the first drives the shading, the second the glitter.
  // gusts a few hundred metres across, within the broader streets of wind a wide swath shows
  float gust = .68 * wfGrain(wp / 520. + wfGust).b + .32 * wfGrain(vec2(.866 * wp.x + .5 * wp.y, -.5 * wp.x + .866 * wp.y) / 2900. + wfGust * .18).g, shallow = smoothstep(.15, 1.2, depth);
  float energy = (.06 + .94 * expWind) * (.5 + gust) * shallow * wfWeather.x;
  vec2 slope = vec2(0.), swellSlope = vec2(0.);
  float rough = .0022, crest = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 ua = wfAxis[i].xy, va = vec2(-ua.y, ua.x);
    vec4 t = texture2D(wfWaves, vec2(dot(wp, ua), dot(wp, va)) * wfAxis[i].z + wfShift[i]);
    vec2 s = (t.rg - .5) * 8.;
    float share = wfAxis[i].w * energy;
    slope += sqrt(share) * (s.x * ua + s.y * va);
    rough += share * max(t.b * 16. - dot(s, s), 0.);
    crest += t.a * (i == 0 ? .5 : i == 1 ? .32 : i == 2 ? .18 : 0.);
  }
  float swellEnergy = expSwell * smoothstep(.3, 2.5, depth) * (1. + .8 * smoothstep(14., 3., depth));
  for (int i = 0; i < 4; i++) {
    float k = length(wfTrain[i].xy), seen = 1. - smoothstep(.16, .42, wfPixel * k / 6.2832), a = wfTrain[i].z * swellEnergy;
    swellSlope += wfTrain[i].xy / k * a * seen * cos(dot(wp, wfTrain[i].xy) - wfTrain[i].w);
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
  vec2 back = wp - wfWind.xy * 3.5;
  float behind = .5 * texture2D(wfWaves, vec2(dot(back, wfAxis[0].xy), dot(back, vec2(-wfAxis[0].y, wfAxis[0].x))) * wfAxis[0].z + wfShift[0]).a
    + .32 * texture2D(wfWaves, vec2(dot(back, wfAxis[1].xy), dot(back, vec2(-wfAxis[1].y, wfAxis[1].x))) * wfAxis[1].z + wfShift[1]).a + .09;
  foam += smoothstep(capsAt - .004, capsAt + .05, behind) * .2 * lace * shallow;
  float sea = expSwell * .8 + expWind * .2, seaward = sea;
  if (charted > .01) {
    // the swell one and two wave-lengths to seaward: a reef crest breaks what the water outside it carries
    vec4 off = texture2D(wfChart, clamp(cuv + wfSwellFrom * 50. / wfChartBox.zw, 0., 1.)), far = texture2D(wfChart, clamp(cuv + wfSwellFrom * 120. / wfChartBox.zw, 0., 1.));
    seaward = max(sea, mix(1., max(off.a * .8 + off.b * .2, .85 * (far.a * .8 + far.b * .2)), charted));
  }
  float along = wfGrain(wp / 61.).a;
  if (shore < 160.) {
    float reach = 10. + 70. * seaward;                                      // how far out the swell starts to break
    // lines of surf are broken along their length and come only to a shore that shelves; stone and rock just wash at the foot
    float broken = smoothstep(.3, .62, wfGrain(vec2(shore / 55., along * 3.) + wp / 173.).g);
    float roll = pow(max(0., sin(shore * 6.2832 / (19. + 10. * along) - wfGust.x * 700. + along * 9.)), 5.) * broken;
    float surf = roll * smoothstep(reach, reach * .35, shore) * smoothstep(1.5, 6., shore) * smoothstep(.12, .5, seaward) * smoothstep(.75, .95, surfable);
    float swash = (1. - smoothstep(1.2 + 7. * seaward, 2.5 + 11. * seaward, shore + 3.5 * (lace - .5)));
    float edge = (1. - smoothstep(.0, 1.6, shore)) * .5;                    // even the calmest beach has a wet white line
    foam += surfable * ((surf * (.35 + .9 * lace) + swash * (.45 + .75 * lace)) * (.25 + .75 * seaward) + edge * surfable);
  }
  // a reef rim or a bar breaks the swell wherever the water shoals to wading depth with the sea behind it
  float breaking = seaward * (1. - smoothstep(.45, 1.35, depth)) * smoothstep(.02, .3, depth) * smoothstep(.25, .7, seaward) * step(1.5, shore);
  foam += breaking * (.3 + 1.1 * lace) * (.6 + .6 * along);
  foam = clamp(foam, 0., 1.);

  // ---- what the water column sends back: the bed seen through the depth of water over it, or the colour of
  // deep water where the bed is out of sight. Red light dies in the first few metres, green carries, blue carries furthest.
  vec4 fine = wfGrain(wp / 4.3), head = wfGrain(wp / 13. + 11.);
  // coral sand is nearly white; the bed of a mainland harbour is grey-brown mud
  vec3 sand = mix(vec3(.25, .23, .17), vec3(.56, .51, .39), reef) * (.86 + .28 * lump.r);
  // coral heads stand in clusters on a reef: dark olive knolls from a few metres to a few tens across, each in a halo of clean sand
  float knoll = .5 * head.r + .3 * fine.g + .2 * lump.b, cluster = smoothstep(.42, .62, wfGrain(wp / 150. + 9.).a);
  float heads = smoothstep(.66, .74, knoll) * cluster * smoothstep(.6, 1.6, depth);
  float halo = smoothstep(.58, .66, knoll) * cluster * (1. - heads);
  float grass = smoothstep(.56, .74, .65 * wfGrain(wp / 95. + 5.).g + .35 * lump.b) * smoothstep(1.2, 3., depth) * (1. - reef) * .5;
  // a reef flat is pavement and rubble in wading depth: brown and olive with algae, streaked with sand, darkest at its seaward crest
  vec2 warped = wp + (fine.rg - .5) * 9. + (head.ba - .5) * 22.;
  vec4 turf = wfGrain(warped / 27. + 4.), rubble = wfGrain(wp / 1.3 + 2.), gravel = wfGrain(warped / 3.1);
  float algal = smoothstep(.34, .66, .34 * turf.r + .22 * lump.a + .2 * gravel.b + .14 * fine.b + .1 * rubble.r);
  vec3 pavement = mix(vec3(.25, .21, .13), vec3(.1, .11, .065), algal) * (.7 + .35 * rubble.g + .25 * gravel.r);
  pavement = mix(pavement, sand * .8, smoothstep(.6, .78, .45 * broad.b + .35 * turf.g + .2 * gravel.g) * .7);
  float flat_ = reef * (1. - smoothstep(.8, 2.2, depth)) * (.8 + .2 * broad.g);
  vec3 floorTint = mix(sand * (1. + .12 * halo), pavement, flat_);
  floorTint = mix(floorTint, vec3(.085, .1, .055), max(reef * heads * .8, grass));
  float wisps = .55 + .9 * wfGrain(wp / 140. + lump.rg * .6).r;
  float murk = (1. - reef) * (.1 + .35 * (1. - expSwell)) * smoothstep(700., 0., shore) * coastal;       // harbour and inshore water is never clear
  float silt = clamp(turbid * wisps + murk, 0., 1.);
  vec3 clarity = vec3(.34, .062, .036) + silt * vec3(.5, .55, .7);
  // harbour murk is grey-green; fines from coral sand are milky and bright
  vec3 body = mix(mix(wfDeep, vec3(.2, .23, .16), murk * .35), vec3(.4, .5, .44), clamp(turbid * wisps, 0., 1.));
  vec3 column = body + (floorTint - body) * exp(-2.1 * clarity * depth);
`;
const seaFragment = /* glsl */`
  ${seaMain}
  vec3 wfShine = vec3(0.);
  float wfThrough = 1.;
  // Rain beats the surface flat and matt: the water goes grey, the sun's path is put out, the sky is no longer mirrored.
  float wet = wfWeather.y * (.75 + .5 * wfGrain(wp / 9. + wfGust * 60.).b);
  rough += .05 * wet;
  if (wfSensor < .5) {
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
      float sparkle = mix(.45 + 1.1 * wfGrain(wp / max(wfPixel * 1.6, .35) + wfGust * 300.).a, 1., smoothstep(3., 14., wfPixel));
      float towardSun = .02 + .98 * pow(1. - clamp(dot(toEye, halfWay), 0., 1.), 5.);
      // (the full figure would saturate any detector; the picture keeps a share of it, enough to burn out the middle of the path)
      vec3 glitter = sunLight * towardSun * min(.4 * glint * sparkle / (4. * max(toEye.y, .06) * pow(max(halfWay.y, .3), 4.)), 9.);
      wfShine = (heaven * mirror + glitter) * (1. - foam) * (1. - .55 * wet);
      wfThrough = 1. - mirror * (1. - foam);
      // Wave faces turned to the sun are a little brighter than those turned away, in or out of the glitter.
      diffuseColor.rgb *= 1. + clamp(3.2 * dot(slope, sunWay.xz), -.45, .8) * (1. - foam);
    #endif
  } else if (wfSensor < 1.5) {
    // Radar: backscatter from wind ripples. Rough water is a little brighter, sheltered water is darkest;
    // the long waves show by tilting the ripples toward and away from the radar; breaking water is bright.
    float ripple = wfTone.x * (.9 + 2.4 * energy);
    #if NUM_DIR_LIGHTS > 0
      vec3 radarWay = inverseTransformDirection(directionalLights[0].direction, viewMatrix);
      ripple *= 1. + clamp(5. * dot(slope, radarWay.xz), -.75, 2.);
    #endif
    diffuseColor.rgb = vec3(pow(clamp(ripple + .5 * foam, 0., 1.), 1.6));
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
      .replace('#include <common>', '#include <common>\n' + (world ? '#define WF_WORLD\n' : '') + seaPars + (world ? worldPars + 'uniform sampler2D wfChartB, wfBedB;\nuniform vec4 wfChartBoxB;\nuniform float wfUseB;\n' : ''))
      .replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n')
      .replace('#include <color_fragment>', seaFragment)
      .replace('#include <opaque_fragment>', 'outgoingLight = totalDiffuse * wfThrough + wfShine;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => name;
  return m;
}

// The sea of one scene. `color` is the colour of deep water there. `wind` is {from: bearing in degrees,
// speed: metres a second}; `swell` is {from, height, length} in degrees and metres. Left out, the north-east
// monsoon blows and the swell comes from the open side of the coast.
function seaUniforms(color) {
  const {grain, waves} = seaTiles();
  return {
    wfSensor: look.sensor, wfEye: look.eye,
    wfWaves: {value: waves}, wfGrainMap: {value: grain}, wfChart: {value: null}, wfBed: {value: null}, wfChartBox: {value: new THREE.Vector4(-1e7, -1e7, 2e7, 2e7)},
    wfDeep: {value: new THREE.Color(color).multiplyScalar(.82)}, wfWind: {value: new THREE.Vector4()}, wfTone: {value: new THREE.Vector2(.035, .055)},
    wfAxis: {value: WAVE_SIZES.map(() => new THREE.Vector4())}, wfTrain: {value: TRAINS.map(() => new THREE.Vector4())}, wfShift: {value: WAVE_SIZES.map(() => new THREE.Vector2())},
    wfGust: {value: new THREE.Vector2()}, wfSwellFrom: {value: new THREE.Vector2()}, wfWeather: seaWeather,
  };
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
      uniforms.wfGust.value.set((wx * t * SLOW * 3 / 520) % 256, (wz * t * SLOW * 3 / 520) % 256);
    },
  };
}
export const setWakeClock = t => { wakeClock.value = (t * SLOW * .2) % 256; };

// The sea of the continuous world: one surface for the whole picture. It reads the chart of the scene the
// sensor is on (wfChart), of one neighbour whose chart overlaps the picture (wfChartB), and beyond both the
// coast of the map (worldPars, fed by world-ground.js). The caller sets its wind, swell and colour from the
// scenes about and moves it with seaMotion().
export function worldSea(field) {
  const {chart, bed} = openChart();
  const uniforms = {...seaUniforms(0x143a55), ...field, wfChartB: {value: chart}, wfBedB: {value: bed}, wfChartBoxB: {value: new THREE.Vector4(-1e7, -1e7, 2e7, 2e7)}, wfUseB: {value: 0}};
  uniforms.wfChart.value = chart; uniforms.wfBed.value = bed;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), seaMaterial(uniforms, 'wf-sea-world', true));
  mesh.receiveShadow = true; mesh.name = 'world sea'; mesh.frustumCulled = false;
  return {mesh, uniforms, open: {chart, bed}};
}
let openTextures;
function openChart() {
  if (openTextures) return openTextures;
  const chart = new THREE.DataTexture(new Float32Array([1e3, DEEP, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType), bed = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
  chart.needsUpdate = bed.needsUpdate = true;
  return openTextures = {chart, bed};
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
export function finishWater(group, extent, records) {
  const seas = records.filter(r => r.type === 'sea'), lands = records.filter(r => r.type === 'land'), shoals = records.filter(r => r.type === 'shoal'), plumes = records.filter(r => r.type === 'plume');
  const first = seas[0] || {};
  extent = Math.max(extent, first.extent || 0);           // a scene may lay a wider sea than its frame: chart all of it
  const wind = {from: 50, speed: 6.5, ...first.wind};
  // the swell comes from the open sea: from the north-east with the monsoon, unless the land lies that way
  let from = 62;
  if (lands.length) {
    let ax = 0, az = 0, area = 0;
    for (const l of lands) { const b = boundsOf(l.points), a = (b[2] - b[0]) * (b[3] - b[1]); ax += a * (b[0] + b[2]) / 2; az += a * (b[1] + b[3]) / 2; area += a; }
    ax /= area; az /= area;
    if (area > .18 * extent * extent && Math.hypot(ax, az) > .16 * extent) from = (Math.atan2(-ax, az) / RAD + 360) % 360;
  }
  const swell = {from, height: 1.1, length: 115, ...first.swell};
  const chart = chartOf({lands, shoals, plumes}, extent, wind, swell, {whole: true});
  const motion = seaMotion(wind, swell);
  for (const {uniforms} of seas) {
    uniforms.wfChart.value = chart.chart; uniforms.wfBed.value = chart.bed; uniforms.wfChartBox.value.fromArray(chart.box);
    motion.set(uniforms);
  }
  // Wave phase as a function of the watch time alone.
  const animate = t => { for (const {uniforms} of seas) motion.animate(uniforms, t); setWakeClock(t); };
  animate(0);
  for (const {mesh} of seas) mesh.geometry.addEventListener('dispose', () => { chart.chart.dispose(); chart.bed.dispose(); mesh.material.dispose(); });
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
const wakeClock = {value: 0};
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
  float lip = pow(max(0., sin(pd + .8)), 4.) * ad * smoothstep(.6, .1, root) * exp(-xi / (wfHull.x * 1.3));        // the crests along the arms break, near the hull
  return vec3(slope, lip);
}
`;
const wakeFragment = /* glsl */`
  vec2 q = wfLocal;
  float L = wfHull.x, B = wfHull.y, U = wfHull.z, pixel = max(length(dFdx(q)), length(dFdy(q)));
  float k0 = 9.81 / (U * U), froude = U / sqrt(9.81 * L);
  float astern = -L * .5 - q.x, run = astern / wfHull.w, fade = 1. - smoothstep(.55, 1., run);
  float waves = smoothstep(.07, .34, froude) * (1. - .6 * smoothstep(.42, .85, froude));      // a planing hull makes less wave for its speed
  vec3 bow = wfKelvin(q, L * .42, k0, pixel, .6 * waves), stern = wfKelvin(q, -L * .46, k0, pixel, .34 * waves);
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
  float foamHere = clamp(churn + spray + (bow.z + stern.z) * fade * .9 * (.4 + lace.b), 0., 1.);   // breaking crests on the arms: thinner than the wake astern
  vec3 wfAdd = vec3(0.);
  float wfKeep = 1.;
  // slopes into the world's frame: the group's heading is in the model matrix
  vec2 worldSlope = slopeHere.x * wfAhead + slopeHere.y * vec2(-wfAhead.y, wfAhead.x);
  if (wfSensor < .5) {
    diffuseColor.rgb = vec3(.84, .86, .86);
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
      wfAdd += skyLight * vec3(.008, .02, .022) * scar * (.6 + .8 * streak.b);
      wfKeep *= 1. - .12 * scar;
    #endif
  } else if (wfSensor < 1.5) {
    // Radar: the smooth scar returns nothing, a dark line with a bright edge; the arms are thin bright lines.
    float edge = (1. - smoothstep(0., scarHalf * .5 + pixel, abs(abs(q.y) - scarHalf))) * smoothstep(0., L * .1, astern) * fade * smoothstep(.8, 3., U);
    diffuseColor.rgb = vec3(pow(.5, 1.6));
    wfAdd = vec3(pow(clamp(.03 * edge + .9 * abs(slopeHere.x + slopeHere.y), 0., 1.), 1.6));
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
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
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

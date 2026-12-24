// The one leaf sheet every plant is drawn from: 4 x 4 pictures of 512 px,
// painted once in memory. The first row holds sprays (acacia leaflets, mango
// leaves, casuarina needles, a coconut frond). The next two rows hold whole
// trees seen from the side and from above. They are pictures of the models in
// plant-models.js, taken here by a small software camera, so the far trees
// have the limbs, gaps and shaded skirts of the near ones. The last row holds
// a banana blade, a bamboo plume, two barks and a tuft of grass.
// Values are light, multiplied by the plant's colour. Whole broadleaf trees
// pack the light into green and two components of the branch normal into
// red and blue, so changing sunlight still picks out the boughs at distance.
import * as THREE from 'three';
import {random} from './target-water.js';
import {TILE, GRID, LEAF, STORED, SPAN, TALL, ROOF, broadleaf, coconut, casuarina} from './plant-models.js';

export const CELL = 512, SIZE = CELL * GRID;
let picture;

function paint() {
  const px = new Uint8Array(SIZE * SIZE * 4), rnd = random('leaf sheet');
  // Transparent texels keep the colour of a leaf for the smaller mip levels.
  new Uint32Array(px.buffer).fill(0x00788c80);
  let ox = 0, oy = 0;
  const at = tile => { ox = tile % GRID * CELL; oy = Math.floor(tile / GRID) * CELL; };
  const dot = (x, y, r, g, b) => {
    if (x < 2 || y < 2 || x >= CELL - 2 || y >= CELL - 2) return;
    const o = 4 * ((y + oy) * SIZE + x + ox);
    px[o] = Math.min(255, r); px[o + 1] = Math.min(255, g); px[o + 2] = Math.min(255, b); px[o + 3] = 255;
  };
  const profiles = new Map(), profile = blunt => {
    if (!profiles.has(blunt)) profiles.set(blunt, Float32Array.from({length: 64}, (_, i) => Math.min(1, 1.35 * Math.sin(Math.PI * ((i + .5) / 64) ** blunt) ** .8)));
    return profiles.get(blunt);
  };
  // One leaf: pointed at both ends, a pale midrib, one half turned from the
  // light. `warm` moves it towards yellow and brown.
  function leaf(x, y, angle, length, width, light, warm = 0, blunt = .5) {
    const c = Math.cos(angle), s = Math.sin(angle), ex = x + c * length, ey = y + s * length;
    const x0 = Math.floor(Math.min(x, ex) - width), x1 = Math.ceil(Math.max(x, ex) + width);
    const y0 = Math.floor(Math.min(y, ey) - width), y1 = Math.ceil(Math.max(y, ey) + width);
    const r = light * (1 + warm), blue = light * (1 - .5 * warm);
    const shape = profile(blunt), wide = width + .35, side = (v, k, lo, hi) => Math.abs(k) < 1e-6 ? [-1e9, 1e9] : k > 0 ? [(lo + v) / k, (hi + v) / k] : [(hi + v) / k, (lo + v) / k];
    for (let j = y0; j <= y1; j++) {
      // The run of this row that lies inside the leaf's own rectangle.
      const dy = j - y, [a, b] = side(dy * c, s, -wide, wide), [e, f] = side(-dy * s, c, 0, length);
      const from = Math.max(x0, Math.ceil(x + Math.max(a, e))), to = Math.min(x1, Math.floor(x + Math.min(b, f)));
      for (let i = from; i <= to; i++) {
        const dx = i - x, t = (dx * c + dy * s) / length;
        if (t < 0 || t > 1) continue;
        const d = dy * c - dx * s;
        if (Math.abs(d) > width * shape[Math.floor(t * 63.99)] + .35) continue;
        const rib = width > 2.6 && Math.abs(d) < .9 ? 1.22 : d < 0 ? .84 : 1.05, k = rib * (.84 + .24 * t);
        dot(i, j, r * k, light * k, blue * k);
      }
    }
  }
  function twig(x, y, u, v, r, light = 60) {
    const n = Math.ceil(Math.hypot(u - x, v - y));
    for (let i = 0; i <= n; i++) for (let a = -r; a <= r; a += .8) for (let b = -r; b <= r; b += .8)
      dot(Math.round(x + (u - x) * i / n + a), Math.round(y + (v - y) * i / n + b), light * 1.5, light, light * 1.1);
  }
  // A spray grows from the foot of its picture. Shoots fork outward from the
  // spine. Leaves are laid from the shaded back to the lit front.
  function spray(tile, shoots, body) {
    at(tile);
    const tips = [];
    for (let i = 0; i < shoots; i++) {
      const f = i / shoots, a = i * 2.39996, r = Math.sqrt(f);
      const x = 256 + 196 * r * Math.cos(a) * (.9 + .2 * rnd()), y = 262 + 196 * r * Math.sin(a) * (.9 + .2 * rnd());
      tips.push([x, y, a]);
      twig(256, 90 + 100 * rnd(), (x + 256) / 2, (y + 190) / 2, 1.8);
      twig((x + 256) / 2, (y + 190) / 2, x, y, 1.1);
    }
    const jobs = [];
    for (const [x, y, a] of tips) body(x, y, a, jobs);
    jobs.sort((p, q) => p[0] - q[0]);
    for (const [, ...job] of jobs) leaf(...job);
  }
  // Rain tree: twice-feathered, many small leaflets in flat plates.
  spray(TILE.ACACIA, 46, (x, y, a, jobs) => {
    const z = rnd(), base = 88 + 92 * z;
    for (let p = 0; p < 7; p++) {
      const q = a + (p - 3) * .52 + .3 * (rnd() - .5), l = 34 + 22 * rnd(), warm = .16 * (rnd() - .3);
      for (let t = 0; t < 9; t++) for (const s of [-1, 1])
        jobs.push([z + rnd() * .2, x + Math.cos(q) * l * t / 9, y + Math.sin(q) * l * t / 9, q + s * 1.1, 8 + 4 * rnd(), 2.3 + rnd(), base * (.8 + .4 * rnd()), warm]);
    }
  });
  // Mango, talisay: rosettes of long leaves with a drooping skirt.
  spray(TILE.MANGO, 34, (x, y, a, jobs) => {
    const z = rnd(), base = 82 + 90 * z, young = rnd() < .16 ? .3 : 0;
    for (let i = 0; i < 17; i++) {
      const q = i * 2.4 + a, r = 7 * rnd();
      jobs.push([z + rnd() * .25, x + r * Math.cos(q), y + r * Math.sin(q), q + .5 * (rnd() - .5), 24 + 22 * rnd(), 4.6 + 3 * rnd(), base * (.72 + .55 * rnd()), young + .14 * (rnd() - .4)]);
    }
  });
  // Casuarina: hanging green twigs, no leaves to speak of.
  at(TILE.NEEDLE);
  for (let i = 0; i < 26; i++) {
    const x = 256 + 235 * (rnd() + rnd() - 1), y = 60 + 170 * rnd();
    twig(256 + (x - 256) * .3, 40 + 40 * rnd(), x, y, 1.2, 66);
    for (let j = 0; j < 30; j++) {
      const f = rnd(), u = 256 + (x - 256) * (.3 + .7 * f) + 10 * (rnd() - .5), l = (50 + 230 * rnd()) * (1 - .45 * Math.abs(u - 256) / 256);
      leaf(u, 50 + (y - 50) * f, 1.57 + .5 * (rnd() - .5) + (u - 256) * .0016, l, 1.3 + .7 * rnd(), 84 + 100 * rnd(), .1 * (rnd() - .5));
    }
  }
  // Coconut frond: rib along the picture, narrow leaflets swept to the tip.
  at(TILE.FROND);
  for (let i = 0; i < 66; i++) {
    const t = i / 66, x = 26 + 462 * t;
    for (const s of [-1, 1]) {
      const q = s * (1.22 - .72 * t ** 1.6 + .16 * (rnd() - .5)), full = Math.min(1, .35 + 3.2 * t) * (1 - .62 * t ** 3);
      if (rnd() < .04) continue;
      leaf(x + 2 * rnd(), 256, q, 236 * full * (.88 + .16 * rnd()), 2.3 + 1.1 * rnd(), 118 + 96 * rnd(), .13 * rnd(), .75);
    }
  }
  for (let x = 2; x < 505; x++) for (let j = -4; j <= 4; j++) if (Math.abs(j) < 4.4 * (1 - .75 * x / 512)) dot(x, 256 + j, 236, 216, 150);
  // Banana: one broad blade, split by the wind along its veins.
  at(TILE.BANANA);
  let split = 0;
  for (let x = 4; x < 508; x++) for (const s of [-1, 1]) {
    if (rnd() < .025) split = 3 + 5 * rnd();
    const t = x / 512, w = 236 * Math.min(1, 5 * t) * Math.sqrt(Math.max(0, 1 - t ** 5));
    const deep = split > 0 ? w * .35 : w; split -= .5;
    for (let d = 0; d < deep; d++) {
      const k = (d < 7 ? 235 : 142 + 26 * Math.sin((x + d * .4) * .55) + 14 * rnd()) * (1 - .18 * d / 236);
      const dry = d > w - 9 ? .35 : 0;
      dot(x, 256 + s * d, k * (1 + dry), k * (1 - .2 * dry), k * .9);
    }
  }
  spray(TILE.BAMBOO, 30, (x, y, a, jobs) => {
    const z = rnd(), base = 92 + 86 * z;
    for (let i = 0; i < 20; i++) {
      const q = 1.57 + 2 * (rnd() - .5) + .3 * Math.cos(a);
      jobs.push([z + .2 * rnd(), x + 30 * (rnd() - .5), y + 34 * (rnd() - .5) - 20, q, 26 + 26 * rnd(), 2.4 + 1.6 * rnd(), base * (.74 + .5 * rnd()), .22 * rnd()]);
    }
  });
  // Bark: fissured hardwood on the left, ringed palm stem on the right.
  at(TILE.BARK);
  const wave = Array.from({length: 64}, () => rnd());
  const wander = (a, n) => { const i = Math.floor(a), f = a - i; return wave[(i + n) & 63] * (1 - f) + wave[(i + 1 + n) & 63] * f; };
  for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
    let k;
    if (x < 256) {
      const u = x / 13 + 2.4 * wander(y / 47, 3) + .8 * wander(y / 11, 17), crack = Math.abs(u - Math.floor(u) - .5) * 2;
      k = 116 + 74 * Math.min(1, crack * 2.6) * (.6 + .5 * wander(y / 21 + Math.floor(u) * 7, 29)) + 26 * (rnd() - .5) - 42 * (wander(x / 60 + y / 90, 5) > .72);
    } else {
      const ring = (y / 21 + .3 * wander(x / 30, 9)) % 1;
      k = 158 + 40 * ring - (ring < .16 ? 66 : 0) + 24 * (rnd() - .5) + 26 * (wander(x / 9, 2) - .5);
    }
    const o = 4 * ((y + oy) * SIZE + x + ox);
    px[o] = k; px[o + 1] = k * .985; px[o + 2] = k * .96; px[o + 3] = 255;
  }
  at(TILE.GRASS);
  for (let i = 0; i < 150; i++) {
    const x = 256 + 400 * (rnd() - .5) * (.5 + .5 * rnd()), lean = (x - 256) * .0022 + .7 * (rnd() - .5);
    leaf(x, 4, 1.57 - lean, (190 + 300 * rnd()) * (1 - .3 * Math.abs(x - 256) / 200), 4 + 3 * rnd(), 84 + 110 * rnd(), .5 * rnd() ** 2, .42);
  }

  // The camera for the impostors. A quarter-size copy of each spray stands in
  // for its small mip levels.
  const small = CELL / 4, sheet = SIZE / 4, lo = new Uint8Array(sheet * sheet * 4);
  for (const tile of [TILE.ACACIA, TILE.MANGO, TILE.NEEDLE, TILE.FROND, TILE.BARK]) {
    const cx = tile % GRID * small, cy = Math.floor(tile / GRID) * small;
    for (let y = cy; y < cy + small; y++) for (let x = cx; x < cx + small; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const o = 4 * ((4 * y + j) * SIZE + 4 * x + i);
        if (px[o + 3]) { r += px[o]; g += px[o + 1]; b += px[o + 2]; a++; }
      }
      const o = 4 * (y * sheet + x), n = Math.max(1, a);
      lo[o] = r / n; lo[o + 1] = g / n; lo[o + 2] = b / n; lo[o + 3] = a * 15;
    }
  }
  const depth = new Float32Array(CELL * CELL);
  function photograph(g, tile, above, fit) {
    at(tile);
    const broad = tile % GRID !== 3;
    // Zero slope in gaps. Mip filtering then softens the normals around
    // the silhouette without tilting them towards one side of the tree.
    if (broad) {
      const pixels = new Uint32Array(px.buffer);
      for (let y = 0; y < CELL; y++) {
        const row = (oy + y) * SIZE + ox;
        pixels.fill(0x00808c80, row, row + CELL);
      }
    }
    depth.fill(-1e9);
    const p = g.attributes.position.array, c = g.attributes.color.array, n = g.attributes.normal.array, t = g.attributes.uv.array, ix = g.index.array;
    let crown = 0;
    for (let i = 1; i < p.length; i += 3) crown = Math.max(crown, p[i] * fit);
    const X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0];
    for (let f = 0; f < ix.length; f += 3) {
      for (let i = 0; i < 3; i++) {
        const v = ix[f + i] * 3, x = p[v] * fit, y = p[v + 1] * fit, z = p[v + 2] * fit;
        X[i] = (above ? x / SPAN / ROOF : x / SPAN) * 256 + 256;
        Y[i] = above ? z / SPAN / ROOF * 256 + 256 : (y + .02) / TALL * CELL;
        Z[i] = above ? y : z;
      }
      const area = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
      if (Math.abs(area) < .5) continue;
      const x0 = Math.max(3, Math.ceil(Math.min(...X))), x1 = Math.min(CELL - 4, Math.floor(Math.max(...X)));
      const y0 = Math.max(0, Math.ceil(Math.min(...Y))), y1 = Math.min(CELL - 4, Math.floor(Math.max(...Y)));
      // Everything a face carries is linear across it: height, atlas place, and
      // the three channels of light. Step them along each row.
      const at = [0, 1, 2].map(i => {
        const v = ix[f + i], lift = .74 + .36 * n[3 * v + 1], k = lift * STORED * 1.32;
        const red = c[3 * v] / LEAF[0], green = c[3 * v + 1] / LEAF[1], blue = c[3 * v + 2] / LEAF[2];
        const sample = [Z[i], t[2 * v] * sheet, t[2 * v + 1] * sheet];
        // Project the near model's normals onto the picture. Leave more sky
        // light on the upper leaves, which the distant cards shade a second time.
        if (broad) return [...sample, n[3 * v], k * (.25 * red + .65 * green + .1 * blue) * (above ? 1.28 : 1.14), n[3 * v + (above ? 2 : 1)]];
        return [...sample, k * red, k * green, k * blue];
      });
      const ax = (Y[2] - Y[0]) / area, bx = -(Y[1] - Y[0]) / area, step = at[0].map((v, i) => ax * (at[1][i] - v) + bx * (at[2][i] - v));
      const [dz, ds, dt, dr, dg, db] = step;
      for (let y = y0; y <= y1; y++) {
        const u0 = ((x0 - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / area, v0 = ((X[1] - X[0]) * (y - Y[0]) - (x0 - X[0]) * (Y[1] - Y[0])) / area;
        // The run of the row inside the face: u, v and 1 - u - v all positive.
        let from = 0, to = x1 - x0;
        for (const [start, slope] of [[u0, ax], [v0, bx], [1 - u0 - v0, -ax - bx]]) {
          if (slope > 1e-12) from = Math.max(from, Math.ceil(-start / slope));
          else if (slope < -1e-12) to = Math.min(to, Math.floor(start / -slope));
          else if (start < 0) to = -1;
        }
        if (from > to) continue;
        const w0 = 1 - u0 - v0, start = i => w0 * at[0][i] + u0 * at[1][i] + v0 * at[2][i] + from * step[i];
        let z = start(0), s = start(1), r = start(2), red = start(3), green = start(4), blue = start(5);
        let q = y * CELL + x0 + from, e = 4 * ((y + oy) * SIZE + x0 + from + ox);
        for (let i = from; i <= to; i++, q++, e += 4, z += dz, s += ds, r += dt, red += dr, green += dg, blue += db) {
          if (z <= depth[q]) continue;
          const o = 4 * ((r | 0) * sheet + (s | 0));
          if (lo[o + 3] < 96) continue;
          depth[q] = z;
          // From above, the lower boughs lie in the shade of the head.
          const under = above ? .52 + .32 * Math.min(1, Math.max(0, (z / crown - .55) / .45)) : 1;
          px[e] = broad ? 128 + 127 * red : Math.min(255, lo[o] * red * under);
          px[e + 1] = Math.min(255, lo[o + 1] * green * under);
          px[e + 2] = broad ? 128 + 127 * blue : Math.min(255, lo[o + 2] * blue * under);
          px[e + 3] = 255;
        }
      }
    }
    g.dispose();
  }
  const cast = [() => broadleaf('dome', 1, 1), () => broadleaf('umbrella', 1, 2), () => broadleaf('tiered', 1, 3), () => coconut(1, 4)];
  cast.forEach((make, i) => {
    photograph(make(), TILE.SIDE + i, false, i === 3 ? 1.72 : 1);
    photograph(make(), TILE.TOP + i, true, i === 3 ? 1.72 : 1);
  });
  return px;
}

export function atlasPixels() { return picture ??= paint(); }

// The live world shares one of these across its sites. Its texels outlive the
// texture, so a district that comes back does not paint them again.
export function createLeafAtlas() {
  const map = new THREE.DataTexture(atlasPixels(), SIZE, SIZE, THREE.RGBAFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

// Paint the sheet while the player reads the briefing, before a camera opens.
if (typeof requestIdleCallback === 'function') requestIdleCallback(() => atlasPixels(), {timeout: 8000});

// Plant geometry, in units of the plant: every species stands on y = 0 and
// one instance matrix gives it its size. A crown is a set of leaf masses held
// up by real limbs. Each mass carries its own cards, normals that bulge with
// the mass, and a shade that falls towards the inside and the underside of the
// tree, so a crown has sunlit heads, dark gaps and a dark skirt before any
// shadow map is drawn. leaf-atlas.js photographs the same models for the
// impostors, so a tree keeps its outline when it changes level.
import * as THREE from 'three';
import {hash} from './target-works.js';

export const TILE = {
  ACACIA: 0, MANGO: 1, NEEDLE: 2, FROND: 3,      // sprays
  SIDE: 4, TOP: 8,                               // four pictures of whole trees from the side, then from above
  BANANA: 12, BAMBOO: 13, BARK: 14, GRASS: 15,
};
export const GRID = 4;
export const tileUV = (tile, u, v) => [(tile % GRID + .004 + .992 * u) / GRID, (Math.floor(tile / GRID) + .004 + .992 * v) / GRID];
// Impostor pictures are stored relative to this leaf colour.
// LUSH sets every plant against the painted canopy beyond it.
const LUSH = .87;
export const LEAF = [.082, .118, .036], STORED = .34;

const tau = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const BARK = {grey: [.155, .128, .098], brown: [.118, .087, .06], palm: [.205, .172, .13], cane: [.16, .165, .06]};

export function builder(toneValue = .42) {
  const position = [], normal = [], color = [], uv = [], index = [];
  const api = {
    vertex(p, n, c, k, tile, u, v) {
      position.push(p[0], p[1], p[2]);
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      normal.push(n[0] / l, n[1] / l, n[2] / l);
      color.push(c[0] * k * LUSH, c[1] * k * LUSH, c[2] * k * LUSH);
      const [s, t] = tileUV(tile, u, v);
      uv.push(s, t);
      return position.length / 3 - 1;
    },
    face(...i) { index.push(...i); },
    // A limb through rows of [x, y, z, radius]. Bark runs along it in metres of the plant.
    tube(rows, sides, paint, {k0 = .8, k1 = 1, half = 0} = {}) {
      let along = 0, first = position.length / 3;
      for (let j = 0; j < rows.length; j++) {
        const [x, y, z, r] = rows[j], a = rows[Math.max(0, j - 1)], b = rows[Math.min(rows.length - 1, j + 1)];
        if (j) along += Math.hypot(x - rows[j - 1][0], y - rows[j - 1][1], z - rows[j - 1][2]);
        const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        const e = Math.abs(d.y) > .8 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
        const s = new THREE.Vector3().crossVectors(d, e).normalize(), t = new THREE.Vector3().crossVectors(s, d);
        const k = mix(k0, k1, j / (rows.length - 1));
        for (let i = 0; i < sides; i++) {
          const q = tau * i / sides, c = Math.cos(q), w = Math.sin(q);
          const n = [c * s.x + w * t.x, c * s.y + w * t.y, c * s.z + w * t.z];
          // Mirror the bark round the limb so that it closes without a seam.
          const round = Math.abs(i / sides * 2 - 1);
          api.vertex([x + r * n[0], y + r * n[1], z + r * n[2]], n, paint, k, TILE.BARK,
            .02 + .46 * round + .5 * half, .02 + .96 * Math.abs((along * 1.15) % 2 - 1));
          if (j) {
            const v = first + j * sides + i, m = i === sides - 1 ? v + 1 - sides : v + 1;
            index.push(v - sides, m - sides, v, m - sides, m, v);
          }
        }
      }
    },
    // A leaf card: centre, half-extents along `right` and `up`, bowed by `bow` towards `out`.
    // `rows` 1 or more adds a fold down the middle.
    card(c, right, up, out, bow, tile, paint, shade, normalAt, flip = false, rows = 0) {
      const base = position.length / 3, last = Math.max(1, rows);
      for (let j = 0; j <= last; j++) for (const s of rows ? [-1, 0, 1] : [-1, 1]) {
        const t = 2 * j / last - 1, b = bow * (1 - .5 * (s * s + t * t)) * (rows ? 1.4 : 1);
        const p = [0, 1, 2].map(i => c[i] + s * right[i] + t * up[i] + b * out[i]);
        api.vertex(p, normalAt(p), paint, shade(p), tile, (flip ? -s : s) * .5 + .5, t * .5 + .5);
      }
      const n = rows ? 3 : 2;
      for (let j = 0; j < last; j++) for (let i = 0; i < n - 1; i++) {
        const v = base + j * n + i;
        index.push(v, v + 1, v + n, v + 1, v + n + 1, v + n);
      }
    },
    geometry() {
      const g = new THREE.BufferGeometry();
      for (const [name, data] of Object.entries({position, normal, color}))
        g.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
      g.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(position.length / 3 * 2).fill(toneValue), 2));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('wfLeafUV', g.attributes.uv);
      g.setIndex(index);
      return g;
    },
  };
  return api;
}

// Leaf masses, [x, y, z, radius, flatness], for the broadleaf habits.
function masses(form, n, seed) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const h = k => hash(i + 17 * seed, k), a = i * 2.39996 + .9 * h(3), f = (i + .5) / n;
    if (form === 'umbrella') {                       // rain tree: a wide, nearly flat roof on spreading limbs
      const r = .92 * Math.sqrt(f) * (.86 + .22 * h(1));
      list.push([r * Math.cos(a), 1.5 - .34 * r * r + .16 * (h(2) - .5), r * Math.sin(a), .42 - .08 * f + .07 * h(5), .52]);
    } else if (form === 'tiered') {                  // talisay: storeys of horizontal branches on one straight stem
      const tier = i % 3, level = [.82, 1.27, 1.7][tier], reach = [.78, .6, .27][tier] * (.8 + .3 * h(1));
      const b = tau * Math.floor(i / 3) / Math.ceil(n / 3) + tier * .9 + .5 * h(3);
      list.push([reach * Math.cos(b), level + .1 * (h(2) - .5), reach * Math.sin(b), .4 - .045 * tier + .06 * h(5), .52]);
    } else {                                         // mango, narra: a deep, heavy-headed dome
      const y = 1 - 1.5 * f, r = Math.sqrt(Math.max(0, 1 - y * y * .92));
      list.push([.74 * r * Math.cos(a) * (.85 + .28 * h(1)), 1.15 + .5 * y + .1 * (h(2) - .5), .74 * r * Math.sin(a) * (.85 + .28 * h(6)), .41 + .13 * h(5) - .06 * f, .8]);
    }
  }
  return list;
}

const LEAVES = {
  dome: {tile: TILE.MANGO, tints: [[.055, .09, .028], [.068, .1, .031], [.086, .112, .036]], bark: BARK.brown, stem: .072},
  umbrella: {tile: TILE.ACACIA, tints: [[.08, .114, .034], [.068, .105, .033], [.094, .122, .038]], bark: BARK.grey, stem: .084},
  tiered: {tile: TILE.MANGO, tints: [[.066, .102, .03], [.082, .11, .033], [.108, .106, .036]], bark: BARK.grey, stem: .058},
};
// detail 0: a street tree of about a hundred and thirty triangles. 1: the trees beside the field.
export function broadleaf(form = 'dome', detail = 1, seed = 1) {
  const b = builder(), {tile, tints, bark, stem} = LEAVES[form];
  const list = masses(form, detail ? (form === 'dome' ? 13 : 12) : 7, seed);
  const fork = form === 'tiered' ? .62 : form === 'umbrella' ? .52 : .46;
  const lean = [.05 * (hash(seed, 8) - .5), .05 * (hash(seed, 9) - .5)];
  const top = form === 'tiered' ? 1.72 : fork;
  const sides = detail ? 7 : 4;
  const trunk = [[0, -.02, 0, stem * 1.75], [0, .05, 0, stem * 1.2]];
  if (detail) trunk.push([lean[0] * .5, .2, lean[1] * .5, stem]);
  if (form === 'tiered') trunk.push([lean[0], .8, lean[1], stem * .8], [lean[0], top, lean[1], stem * .25]);
  else trunk.push([lean[0], fork, lean[1], stem * .86], [lean[0] * 1.5, fork + .34, lean[1] * 1.5, stem * .14]);
  b.tube(trunk, sides, bark, {k0: .7, k1: .62});
  list.forEach(([x, y, z, r], i) => {
    if (!detail && i % 2) return;
    const y0 = form === 'tiered' ? y - .13 : fork * (.86 + .3 * hash(i, 71 + seed)), dx = x - lean[0], dz = z - lean[1];
    const w = stem * (form === 'tiered' ? .32 : .5);
    const rise = form === 'tiered' ? .03 : .42 * (y - y0);
    b.tube([[lean[0], y0, lean[1], w], ...(detail ? [[lean[0] + dx * .4, y0 + rise, lean[1] + dz * .4, w * .7]] : []),
      [lean[0] + dx * .92, y - r * .22, lean[1] + dz * .92, w * .3]], detail ? 4 : 3, bark, {k0: .5, k1: .42});
  });
  const crown = [0, form === 'umbrella' ? 1.05 : 1.12, 0], roof = Math.max(...list.map(m => m[1] + m[3] * m[4]));
  list.forEach(([x, y, z, r, flat], i) => {
    const cards = detail ? 14 : 6;
    for (let j = 0; j < cards; j++) {
      const k = i * 31 + j + seed * 977, h = n => hash(k, n);
      // Spread the cards over the outside of the mass, more of them above than below.
      const cy = 1 - 1.62 * (j + .5) / cards, sy = Math.sqrt(Math.max(0, 1 - cy * cy)), a = j * 2.39996 + 5 * hash(i, 4);
      const n = [sy * Math.cos(a), cy, sy * Math.sin(a)];
      const e = r * (detail ? .69 : .98) * (.82 + .4 * h(5));
      const d = r * (.62 + .24 * h(7));
      const c = [x + n[0] * d, y + n[1] * d * flat, z + n[2] * d];
      // Lay a card along the surface, then tip it so that it never shows as a plate.
      const tip = new THREE.Vector3(n[0], n[1] * .9 + .25, n[2]).normalize();
      const right = new THREE.Vector3(-Math.sin(a), .5 * (h(8) - .5), Math.cos(a)).normalize();
      const up = new THREE.Vector3().crossVectors(right, tip).normalize().multiplyScalar(cy > -.2 ? -1 : 1);
      const twist = 1.1 * (h(2) - .5) + (j % 3 ? 0 : .9), roll = 6.28 * h(3);
      const out = tip.clone().applyAxisAngle(right, twist);
      up.applyAxisAngle(right, twist);
      const R = right.clone().applyAxisAngle(out, roll * .25), U = up.clone().applyAxisAngle(out, roll * .25);
      const paint = tints[Math.floor(h(11) * 3) % 3], own = .82 + .36 * h(12);
      b.card(c, R.multiplyScalar(e).toArray(), U.multiplyScalar(e * (.86 + .24 * h(14))).toArray(), out.toArray(), r * .2, tile, paint,
        p => {
          const local = (p[1] - y) / (r * flat), high = (p[1] - crown[1]) / (roof - crown[1]);
          const inside = Math.hypot(p[0], (p[1] - crown[1]) * 1.2, p[2]);
          return own * (.5 + .5 * clamp(local * .5 + .5) + .42 * clamp(high * .6 + .4) + .42 * clamp(inside - .35));
        },
        p => [(p[0] - x) / r + .55 * p[0], (p[1] - y) / (r * flat) + .34 + .45 * (p[1] - crown[1]), (p[2] - z) / r + .55 * p[2]],
        h(15) > .5, detail ? 1 : 0);
    }
  });
  return b.geometry();
}

// Coconut. A slender ringed stem that sweeps out of a swollen foot, then a
// full head: a spear of new leaves, arching green fronds, yellowing older ones
// hanging below the nuts. The leaflets hang from the rib in two curtains.
export function coconut(detail = 1, seed = 1) {
  const b = builder(), sway = u => .113 * u * (2 - u), off = u => .033 * u * (1 - u);
  const levels = detail > 0 ? [0, .015, .05, .12, .26, .42, .58, .74, .88, .97, 1] : detail ? [0, .06, .5, 1] : [0, .04, .3, .7, 1];
  b.tube(levels.map(u => [sway(u), u - .01 * (u === 0), off(u), .0098 - .0028 * u + .011 * Math.exp(-u * 26) + .004 * clamp((u - .94) * 16)]),
    detail > 0 ? 8 : detail ? 4 : 5, BARK.palm, {k0: .78, k1: 1, half: 1});
  const head = [sway(1), 1, 0], count = detail > 0 ? 27 : detail ? 12 : 17, pieces = detail > 0 ? 8 : detail ? 3 : 4;
  const greens = [[.098, .13, .032], [.084, .122, .032], [.112, .14, .036], [.074, .108, .03]];
  for (let j = 0; j < count; j++) {
    const h = n => hash(j + 41 * seed, n), age = (j + .5) / count, a = j * 2.39996 + .35 * (h(1) - .5);
    const x = Math.cos(a), z = Math.sin(a), dead = age > .93 && h(4) > .25;
    const length = (.27 + .18 * Math.sin(Math.PI * clamp(.22 + age * .75))) * (.88 + .22 * h(2)) * (dead ? .82 : 1);
    // Launch angle falls from nearly upright to below the horizon. The
    // frond then bends under its own weight, most of all beyond half way.
    const launch = mix(1.36, -.62, age ** .92) + .2 * (h(3) - .5), bend = mix(.75, 1.25, age) * (.8 + .5 * h(5)) * (dead ? .55 : 1);
    const paint = dead ? [.17, .115, .058] : age > .8 ? [.135, .132, .036] : greens[Math.floor(h(6) * 4) % 4];
    const width = (.058 + .02 * h(7)) * (dead ? .6 : 1), curl = .5 * (h(8) - .5), twist = .9 * (h(9) - .5);
    let r = 0, y = 0, angle = launch, row = 0;
    for (let i = 0; i <= pieces; i++) {
      const t = i / pieces;
      if (i) { angle = launch - bend * t ** 1.5; r += Math.cos(angle) * length / pieces; y += Math.sin(angle) * length / pieces; }
      const ca = Math.cos(a + curl * t * t), sa = Math.sin(a + curl * t * t);
      const p = [head[0] + ca * (r + .006), 1 + y - .006, head[2] + sa * (r + .006)];
      const w = width * (detail < 0 ? 1.25 : 1), roll = twist * t;
      // The curtains hang more steeply as the frond levels out.
      const hang = (.42 + .5 * Math.max(0, Math.cos(angle))) * (.65 + .5 * t);
      const across = [-sa, 0, ca], up = [-ca * Math.sin(angle), Math.cos(angle), -sa * Math.sin(angle)];
      const light = 1.5 * (.62 + .34 * t) * (1.08 - .46 * age) * (.86 + .26 * h(12));
      for (const s of [-1, 0, 1]) {
        const o = Math.abs(s), co = Math.cos(hang + s * roll), si = Math.sin(hang + s * roll);
        const q = [0, 1, 2].map(n => p[n] + s * w * co * across[n] - o * w * si * (up[n] * .55 + (n === 1 ? .45 : 0)));
        const nn = [0, 1, 2].map(n => up[n] + s * .55 * across[n] + (n === 1 ? .35 : 0));
        const v = b.vertex(q, nn, paint, light * (s ? .92 : 1.12), TILE.FROND, t, .5 + .5 * s);
        if (s === -1) row = v;
      }
      if (i) b.face(row - 3, row - 2, row, row - 2, row + 1, row, row - 2, row - 1, row + 1, row - 1, row + 2, row + 1);
    }
  }
  // Nuts under the head, in two bunches.
  if (detail > 0) for (let j = 0; j < 7; j++) {
    const a = j * 2.2 + 2, r = .021 + .008 * hash(j, 3), y = .972 - .014 * hash(j, 6), s = .0105;
    b.tube([[head[0] + r * Math.cos(a), y + s, head[2] + r * Math.sin(a), s * .35], [head[0] + r * Math.cos(a), y, head[2] + r * Math.sin(a), s],
      [head[0] + r * Math.cos(a), y - s, head[2] + r * Math.sin(a), s * .3]], 5, j % 3 ? [.11, .125, .03] : [.17, .1, .035]);
  }
  return b.geometry();
}

// Casuarina (agoho): a tall feathery cone with drooping needle sprays.
export function casuarina(detail = 1, seed = 1) {
  const b = builder(), n = detail ? 78 : 24;
  b.tube([[0, -.02, 0, .06], [0, .08, 0, .042], [.02, .9, .01, .027], [.03, 1.95, .02, .006]], detail ? 6 : 4, BARK.brown, {k0: .8, k1: .7});
  for (let i = 0; i < n; i++) {
    const h = k => hash(i + 53 * seed, k), f = (i + .4) / n, a = i * 2.39996 + h(1), y = .42 + 1.5 * f;
    const reach = (.5 * (1 - f) ** .7 + .09) * (.75 + .5 * h(2)), x = Math.cos(a), z = Math.sin(a);
    if (detail && i % 2) b.tube([[.02 * f, y - .06, .01, .01], [x * reach * .7, y + .06, z * reach * .7, .004]], 3, BARK.brown, {k0: .5, k1: .5});
    const e = .13 + .1 * (1 - f) + .05 * h(3), lift = .15 + .4 * f;
    for (const turn of detail ? [-.55, .55] : [0]) {
      const c = [x * reach * (.45 + .5 * h(9)), y - .02, z * reach * (.45 + .5 * h(9))], ca = Math.cos(a + turn), sa = Math.sin(a + turn);
      b.card(c, [ca * e * .62, lift * e * .6, sa * e * .62], [.1 * ca, -e * 1.35, .1 * sa], [-sa, .2, ca], .05, TILE.NEEDLE,
        [[.058, .085, .038], [.068, .092, .04]][i & 1], p => 1.5 * (.45 + .5 * clamp(Math.hypot(p[0], p[2]) * 2.2) + .16 * f) * (.85 + .3 * h(5)),
        p => [p[0] * 2.4, .5 + (p[1] - y), p[2] * 2.4], h(6) > .5);
    }
  }
  return b.geometry();
}

// A banana stool: a few fleshy stems with long, split, arching blades.
export function banana(detail = 1, seed = 1) {
  const b = builder(), stems = detail ? 4 : 2;
  for (let s = 0; s < stems; s++) {
    const g = k => hash(s + 19 * seed, k), a0 = s * 2.4, x0 = s ? .26 * Math.cos(a0) : 0, z0 = s ? .26 * Math.sin(a0) : 0, tall = s ? .5 + .35 * g(1) : 1;
    b.tube([[x0, 0, z0, .055 * tall], [x0 * 1.1, .55 * tall, z0 * 1.1, .036 * tall]], 5, [.13, .125, .05]);
    const leaves = detail ? 8 : 5;
    for (let i = 0; i < leaves; i++) {
      const h = k => hash(i + 100 * s + 7 * seed, k), a = i * 2.39996 + a0, launch = 1.35 - .95 * i / leaves, length = tall * (.5 + .2 * h(2));
      let r = 0, y = .55 * tall, row = 0, angle = launch;
      const rows = detail ? 5 : 3;
      for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        if (j) { angle = launch - (1 + .8 * h(3)) * t ** 1.6; r += Math.cos(angle) * length / rows; y += Math.sin(angle) * length / rows; }
        for (const q of [-1, 0, 1]) {
          const w = .1 * tall * q, drop = Math.abs(q) * .05 * tall;
          const v = b.vertex([x0 * 1.1 + Math.cos(a) * r - Math.sin(a) * w, y - drop, z0 * 1.1 + Math.sin(a) * r + Math.cos(a) * w],
            [-Math.sin(a) * q * .5, 1, Math.cos(a) * q * .5], [.1, .15, .036], 1.3 * (.7 + .4 * t) * (.8 + .4 * h(5)), TILE.BANANA, t, .5 + .5 * q);
          if (q < 0) row = v;
        }
        if (j) b.face(row - 3, row - 2, row, row - 2, row + 1, row, row - 2, row - 1, row + 1, row - 1, row + 2, row + 1);
      }
    }
  }
  return b.geometry();
}

// Bamboo: a fountain of canes out of one clump, plumed for the outer two thirds.
export function bamboo(detail = 1, seed = 1) {
  const b = builder(), canes = detail ? 20 : 9;
  for (let i = 0; i < canes; i++) {
    const h = k => hash(i + 29 * seed, k), a = i * 2.39996, x = Math.cos(a), z = Math.sin(a), root = .16 * Math.sqrt(i / canes);
    const tall = 1.35 + .6 * h(1), reach = (.2 + .75 * (i / canes)) * (.7 + .5 * h(2));
    const at = t => [x * (root + reach * t ** 2.1), tall * (t - .24 * t ** 3 * (i / canes + .3)), z * (root + reach * t ** 2.1)];
    b.tube([0, .4, .75, 1].map(t => [...at(t), .014 * (1.1 - t)]), 3, BARK.cane, {k0: .55, k1: .9});
    for (let j = 0; j < (detail ? 4 : 3); j++) {
      const t = .42 + .6 * (j + .4 * h(j + 5)) / (detail ? 4 : 3), p = at(Math.min(1, t)), e = .2 + .09 * h(j + 9), q = a + 2 * (h(j + 3) - .5);
      const ca = Math.cos(q), sa = Math.sin(q);
      b.card([p[0] + .05 * x, p[1] - .02, p[2] + .05 * z], [ca * e, .12 * e, sa * e], [-.3 * sa * e, -e, .3 * ca * e], [-sa, .3, ca], .06, TILE.BAMBOO,
        [[.092, .125, .035], [.115, .138, .04]][i & 1], v => .75 + .45 * clamp(v[1] / 1.6) + .4 * clamp(Math.hypot(v[0], v[2]) - .1), v => [v[0], .35 + .5 * v[1], v[2]], h(j) > .5);
    }
  }
  return b.geometry();
}

// A hedge or garden shrub, rooted at the ground and leafy to the foot.
export function shrub(detail = 1, seed = 1) {
  const b = builder(.39), n = detail ? 24 : 9;
  for (let i = 0; i < n; i++) {
    const h = k => hash(i + 61 * seed, k), f = (i + .5) / n, y = 1 - .98 * f, s = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996;
    const c = [s * .62 * Math.cos(a), .16 + .6 * y, s * .62 * Math.sin(a)], e = .36 + .14 * h(1), t = 1.2 * (h(2) - .5);
    b.card(c, [-Math.sin(a) * e, .3 * (h(3) - .5) * e, Math.cos(a) * e], [Math.cos(a) * Math.sin(t) * e, Math.cos(t) * e, Math.sin(a) * Math.sin(t) * e],
      [Math.cos(a), .4, Math.sin(a)], .12, i % 2 ? TILE.MANGO : TILE.ACACIA, [[.07, .106, .032], [.088, .118, .036]][i & 1],
      p => .55 + .85 * clamp(p[1]) + .1 * h(4), p => [p[0], p[1] + .1, p[2]], h(5) > .5);
  }
  return b.geometry();
}

// The impostor: a cross of two side pictures under four tilted pictures of
// the crown from above. Twelve triangles. The shader picks one of the four
// species for each instance by moving all of its cards along the atlas row.
export function impostor() {
  const b = builder(.39), paint = LEAF.map(c => c / STORED);
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI / 2 + .3, x = Math.cos(a), z = Math.sin(a), n = [];
    for (const t of [0, 1]) for (const s of [-1, 1]) {
      const p = [x * s * SPAN, -.02 + TALL * t, z * s * SPAN];
      n.push(b.vertex(p, [p[0], t ? .9 : .25, p[2]], paint, 1, TILE.SIDE, .5 + .5 * s, t));
    }
    b.face(n[0], n[1], n[2], n[1], n[3], n[2]);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + .3, x = Math.cos(a), z = Math.sin(a), n = [];
    // Each quarter of the roof falls away from the crown's axis, one quarter
    // of the picture from above on each, so that they join into one crown.
    for (const [u, v, h] of [[0, 0, 1.78], [1, 0, 1.4], [0, 1, 1.4], [1, 1, 1.02]]) {
      const px = SPAN * (u * x - v * z), pz = SPAN * (u * z + v * x);
      n.push(b.vertex([px, h, pz], [px, .9, pz], paint, 1, TILE.TOP, .5 + .5 * px / SPAN / ROOF, .5 + .5 * pz / SPAN / ROOF));
    }
    b.face(n[0], n[2], n[1], n[1], n[2], n[3]);
  }
  return b.geometry();
}
// The frame of the side pictures, and how far the turned roof reaches into the picture from above.
export const SPAN = 1.3, TALL = 2.36, ROOF = 1.43;

// Closed forest: the same tree sunk into its neighbours. Its stem is below the
// ground and the lower half of its crown stands in the shade of the stand.
// Three leaves of roof instead of four: ten triangles.
export function thicket() {
  const b = builder(.39), paint = LEAF.map(c => c / STORED), shade = y => Math.max(.38, Math.min(1, .5 + .45 * y));
  for (let i = 0; i < 2; i++) {
    const a = i * Math.PI / 2 + .3, x = Math.cos(a), z = Math.sin(a), n = [];
    for (const t of [0, 1]) for (const s of [-1, 1]) {
      const p = [x * s * SPAN, -.74 + TALL * t, z * s * SPAN];
      n.push(b.vertex(p, [p[0], t ? .9 : .25, p[2]], paint, shade(p[1]), TILE.SIDE, .5 + .5 * s, t));
    }
    b.face(n[0], n[1], n[2], n[1], n[3], n[2]);
  }
  const r = SPAN * 1.14, at = (a, k, h) => {
    const x = r * k * Math.cos(a), z = r * k * Math.sin(a);
    return b.vertex([x, h, z], [x, .9, z], paint, shade(h), TILE.TOP, .5 + .5 * x / SPAN / ROOF, .5 + .5 * z / SPAN / ROOF);
  };
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + .5, n = [at(a, 0, 1.08), at(a, 1, .52), at(a + Math.PI / 3, 1, .4), at(a + Math.PI * 2 / 3, 1, .52)];
    b.face(n[0], n[2], n[1], n[0], n[3], n[2]);
  }
  return b.geometry();
}

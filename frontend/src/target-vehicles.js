// Aircraft, vehicles, radars and launchers, and the nets, covers and smoke that hide them, in metres.
// Each stands on the ground at y = 0 of the group it is added to. Sizes follow the recognition keys in target-data.js.
//
// Every model is drawn the way an imagery analyst would check it: the planform first (what a satellite sees),
// then the height and what it stands on (what casts the shadow), then the features that tell one type from
// another. Each is one merged mesh (see kit() in target-core.js) whose geometry is built once and shared by
// every copy, so a hardstand of a hundred vehicles is a hundred draw calls and one geometry.
import * as THREE from 'three';
import {M, C, kit, kitMesh, tone} from './target-core.js';

const TAU = Math.PI * 2, SIDES = [-1, 1];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)];

// ------------------------------------------------------------------ pattern: seeded, never Math.random()
function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ h >>> 15, 0x85ebca6b); h = Math.imul(h ^ h >>> 13, 0xc2b2ae35);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
// Smooth value noise in 0..1 over the plane.
function lump(seed, u, v) {
  const i = Math.floor(u), j = Math.floor(v); let f = u - i, g = v - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return lerp(lerp(hash(seed, i, j), hash(seed, i + 1, j), f), lerp(hash(seed, i, j + 1), hash(seed, i + 1, j + 1), f), g);
}

// ------------------------------------------------------------------ skin: the faces of one model
// Faces are collected with a paint each, smoothed within a group, and then poured into a kit as one part
// per paint. `warp` moves every point first (a deflated decoy is the inflated one, warped).
function skin() {
  const P = [], paints = [], groups = [];
  let group = 1;
  const s = {
    smooth() { group++; return s; },
    tri(a, b, c, paint, flat = false) { P.push(a, b, c); paints.push(paint); groups.push(flat ? 0 : group); return s; },
    // corners go anticlockwise seen from outside
    quad(a, b, c, d, paint, flat = false) { s.tri(a, b, c, paint, flat); return s.tri(a, c, d, paint, flat); },
    get triangles() { return paints.length; },
    // The faces as one geometry for each paint, ready for a kit. Stamping these is how many copies of a small part are laid cheaply.
    parts(warp) {
      const pts = warp ? P.map(warp) : P, sums = new Map(), keys = new Array(pts.length), faces = [];
      for (let i = 0; i < pts.length; i += 3) {
        const a = pts[i], b = pts[i + 1], c = pts[i + 2];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        faces.push(n);
        if (groups[i / 3]) for (let j = 0; j < 3; j++) {
          const p = pts[i + j], key = keys[i + j] = groups[i / 3] + '|' + Math.round(p[0] * 400) + '|' + Math.round(p[1] * 400) + '|' + Math.round(p[2] * 400);
          const sum = sums.get(key); if (sum) { sum[0] += n[0]; sum[1] += n[1]; sum[2] += n[2]; } else sums.set(key, [...n]);
        }
      }
      const buckets = new Map();
      for (let f = 0; f < faces.length; f++) {
        const n = faces[f], area = Math.hypot(n[0], n[1], n[2]);
        if (area < 1e-9) continue;                                       // a ring closed to a point leaves slivers
        const paint = paints[f], id = paint.color + '|' + paint.sar + '|' + paint.ir;
        let b = buckets.get(id); if (!b) buckets.set(id, b = {paint, position: [], normal: []});
        for (let j = 0; j < 3; j++) {
          const p = pts[3 * f + j], m = groups[f] ? sums.get(keys[3 * f + j]) : n, l = Math.hypot(m[0], m[1], m[2]) || 1;
          b.position.push(p[0], p[1], p[2]); b.normal.push(m[0] / l, m[1] / l, m[2] / l);
        }
      }
      return [...buckets.values()].map(b => {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(b.position, 3)); geometry.setAttribute('normal', new THREE.Float32BufferAttribute(b.normal, 3));
        return {geometry, paint: b.paint};
      });
    },
    into(k, matrix, warp) {
      for (const {geometry, paint} of s.parts(warp)) { k.part(geometry, paint, matrix); geometry.dispose(); }
      return k;
    },
  };
  return s;
}
const centre = ring => { const c = [0, 0, 0]; for (const p of ring) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; } return c.map(v => v / ring.length); };
const pick = paint => typeof paint === 'function' ? paint : () => paint;

// A skin stretched over a row of closed rings of equal count. Each face is turned to look away from the
// body's axis, so a mirrored part needs no care. `paint` is a tone, or (centre, normal, i, j) => tone.
function loft(s, rings, paint, {caps = [false, false], capPaint, flat = false} = {}) {
  s.smooth();
  const at = pick(paint), mids = rings.map(centre), n = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i], B = rings[i + 1], axis = mix(mids[i], mids[i + 1], .5);
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n, a = A[j], b = B[j], c = B[k], d = A[k];
      const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = d[0] - b[0], vy = d[1] - b[1], vz = d[2] - b[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz); if (l < 1e-12) continue;
      const m = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4];
      const out = nx * (m[0] - axis[0]) + ny * (m[1] - axis[1]) + nz * (m[2] - axis[2]) >= 0, sign = out ? 1 : -1;
      const p = at(m, [sign * nx / l, sign * ny / l, sign * nz / l], i, j);
      if (out) s.quad(a, b, c, d, p, flat); else s.quad(d, c, b, a, p, flat);
    }
  }
  caps.forEach((on, e) => {
    if (!on) return;
    const R = rings[e ? rings.length - 1 : 0], mid = mids[e ? rings.length - 1 : 0], other = mids[e ? rings.length - 2 : 1], p = capPaint || at(mid, [0, 0, 0], e ? rings.length - 1 : 0, 0);
    for (let j = 0; j < n; j++) {
      const a = R[j], b = R[(j + 1) % n];
      const ux = a[0] - mid[0], uy = a[1] - mid[1], uz = a[2] - mid[2], vx = b[0] - mid[0], vy = b[1] - mid[1], vz = b[2] - mid[2];
      const out = (uy * vz - uz * vy) * (mid[0] - other[0]) + (uz * vx - ux * vz) * (mid[1] - other[1]) + (ux * vy - uy * vx) * (mid[2] - other[2]) >= 0;
      if (out) s.tri(mid, a, b, p, true); else s.tri(mid, b, a, p, true);
    }
  });
}
// The cross-section of a body at station x: a superellipse about (y, z), half-width w, reaching `up` above
// and `down` below. e = 2 is an ellipse, more is boxier, less is a lens with sharp chines.
function section(x, y, z, w, up, down, n = 12, e = 2) {
  const p = 2 / e;
  return Array.from({length: n}, (_, i) => {
    const a = i / n * TAU, c = Math.cos(a), q = Math.sin(a);
    return [x, y + (c >= 0 ? up : -down) * Math.abs(c) ** p, z + w * Math.sign(q) * Math.abs(q) ** p];
  });
}
// Monotone interpolation between hand-set stations [x, ...values], so a narrow waist never overshoots.
function spline(rows) {
  rows = [...rows].sort((a, b) => a[0] - b[0]);
  const slopes = rows.map((row, i) => row.map((v, k) => {
    const a = i ? (v - rows[i - 1][k]) / (row[0] - rows[i - 1][0]) : null, b = i < rows.length - 1 ? (rows[i + 1][k] - v) / (rows[i + 1][0] - row[0]) : null;
    return a === null ? b : b === null ? a : a * b <= 0 ? 0 : 2 * a * b / (a + b);
  }));
  return x => {
    let i = 0; while (i < rows.length - 2 && x > rows[i + 1][0]) i++;
    const h = rows[i + 1][0] - rows[i][0], t = clamp((x - rows[i][0]) / h);
    return rows[i].map((v, k) => k ? (2 * t * t * t - 3 * t * t + 1) * v + (t * t * t - 2 * t * t + t) * h * slopes[i][k] + (3 * t * t - 2 * t * t * t) * rows[i + 1][k] + (t * t * t - t * t) * h * slopes[i + 1][k] : x);
  };
}
// A body lofted along x through stations [x, y, w, up, down, e] at lateral offset z.
function body(s, rows, paint, {z = 0, n = 14, step = .5, caps = [true, true], capPaint, xs} = {}) {
  const at = spline(rows.map(r => [r[0], r[1], r[2], r[3], r[4], r[5] ?? 2])), x0 = Math.min(...rows.map(r => r[0])), x1 = Math.max(...rows.map(r => r[0]));
  const count = Math.max(2, Math.round((x1 - x0) / step));
  xs ??= Array.from({length: count + 1}, (_, i) => lerp(x1, x0, i / count));
  loft(s, xs.map(x => { const [, y, w, up, down, e] = at(x); return section(x, y, z, Math.max(0, w), Math.max(0, up), Math.max(0, down), n, Math.max(1, e)); }), paint, {caps, capPaint});
}
// Aerofoil thickness along the chord (0 at both edges, 1 at a third of the chord), and a fat rounded one for an inflated skin.
const foil = v => 2.598 * Math.sqrt(v) * (1 - v), pillow = v => (1 - (2 * v - 1) ** 2) ** .3;
const CHORD = [0, .03, .12, .3, .55, .8, 1];
// A wing, tailplane or fin through stations [span, lead x, trail x, thickness, lift]. `place(x, h, span)` puts
// a point of the flat surface into the model: a wing lies in the horizontal, a fin stands up.
function surface(s, stations, place, paint, {profile = foil, chord = CHORD, tip = true, root = false} = {}) {
  const rings = stations.map(([span, lead, trail, thick, lift = 0]) => [
    ...chord.map(v => place(lerp(lead, trail, v), lift + thick / 2 * profile(v), span)),
    ...chord.slice(1, -1).reverse().map(v => place(lerp(lead, trail, v), lift - thick / 2 * profile(v), span))]);
  loft(s, rings, paint, {caps: [root, tip]});
}
// A round bar or cone from a to b. `turn` twists the ring, so a four-sided tube can present flats or edges.
function tube(s, a, b, r0, r1, n, paint, {caps = [true, true], capPaint, turn = 0} = {}) {
  const axis = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const u = new THREE.Vector3(0, 1, 0).cross(axis); if (u.lengthSq() < 1e-8) u.set(1, 0, 0); u.normalize();
  const v = new THREE.Vector3().crossVectors(axis, u);
  const ring = (p, r) => Array.from({length: n}, (_, i) => { const t = turn + i / n * TAU, c = Math.cos(t) * r, q = Math.sin(t) * r; return [p[0] + c * u.x + q * v.x, p[1] + c * u.y + q * v.y, p[2] + c * u.z + q * v.z]; });
  loft(s, [ring(a, r0), ring(b, r1)], paint, {caps, capPaint, flat: n <= 4});
}
// A box about (cx, cy, cz): length along x, height, width along z, turned by `yaw` about the vertical and
// then pitched nose-up by `pitch`. `skip` names faces to leave out: x X y Y z Z for the low and high ends.
function slab(s, cx, cy, cz, l, h, w, paint, {yaw = 0, pitch = 0, skip = ''} = {}) {
  const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), at = pick(paint);
  const P = (i, j, k) => { const x = i * l / 2, y = j * h / 2, z = k * w / 2, x1 = x * cp - y * sp, y1 = x * sp + y * cp; return [cx + x1 * cy_ + z * sy, cy + y1, cz - x1 * sy + z * cy_]; };
  const face = (name, a, b, c, d, n) => { if (!skip.includes(name)) s.quad(a, b, c, d, at(mix(a, c, .5), n), true); };
  face('Y', P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), [0, 1, 0]);
  face('y', P(-1, -1, 1), P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), [0, -1, 0]);
  face('X', P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), [1, 0, 0]);
  face('x', P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), P(-1, -1, -1), [-1, 0, 0]);
  face('Z', P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), [0, 0, 1]);
  face('z', P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), [0, 0, -1]);
}
// A flat patch seen from above (a marking, a hatch, a stain): corners [x, z] at height y.
function decal(s, y, corners, paint) {
  facing(s, corners.map(([x, z]) => [x, y, z]), [0, 1, 0], paint);
}
// A flat polygon turned to face `dir`.
function facing(s, p, dir, paint) {
  const a = p[0], b = p[1], c = p[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
  if ((uy * vz - uz * vy) * dir[0] + (uz * vx - ux * vz) * dir[1] + (ux * vy - uy * vx) * dir[2] < 0) p = [...p].reverse();
  for (let i = 1; i < p.length - 1; i++) s.tri(p[0], p[i], p[i + 1], paint, true);
}
// A ball, or with `squash` a flattened or stretched one.
function ball(s, x, y, z, r, paint, n = 8, m = 5, squash = 1) {
  loft(s, Array.from({length: m + 1}, (_, i) => { const a = i / m * Math.PI, q = Math.max(.002, Math.sin(a)) * r;
    return Array.from({length: n}, (_, j) => [x + q * Math.cos(j / n * TAU), y + r * squash * Math.cos(a), z + q * Math.sin(j / n * TAU)]); }), paint);
}
const disc = (s, x, y, z, r, paint, n = 10) => decal(s, y, Array.from({length: n}, (_, i) => [x + Math.cos(i / n * TAU) * r, z + Math.sin(i / n * TAU) * r]), paint);
// A road wheel on a cross axle: the tyre, and a paler hub on the outer face. `side` is -1 port, +1 starboard.
const TYRE = tone(0x1d1e20, .55, .5), HUB = tone(0x565b55, .9, .5);
function wheel(s, x, z, r, w, side, {n = 10, hub = HUB, tyre = TYRE} = {}) {
  tube(s, [x, r, z - side * w / 2], [x, r, z + side * w / 2], r, r, n, tyre, {caps: [false, true]});
  tube(s, [x, r, z + side * (w / 2 + .01)], [x, r, z + side * (w / 2 + .03)], r * .55, r * .5, Math.max(5, n - 4), hub, {caps: [false, true]});
}
// Geometry is built once for each kind of model and shared by every copy.
const built = new Map();
function shared(key, build) {
  if (!built.has(key)) { const k = kit(); build(k); built.set(key, k.geometry()); }
  return built.get(key);
}
// Stand one copy of a model on the group at (x, z), turned to its heading.
function stand(g, geometry, x, z, heading = 0, y = 0) {
  const mesh = kitMesh(geometry);
  mesh.position.set(x, y, z); mesh.rotation.y = heading; g.add(mesh);
  return mesh;
}

// ------------------------------------------------------------------ the fighter
// A twin-engined, twin-finned air-superiority fighter of the J-11 family: 22.0 m from radome to tail sting,
// 15.0 m across the wingtip rails, standing 5.9 m to the fin tips. Nose along +x, starboard is +z. The key's
// first test is the shadow: the airframe stands on its undercarriage, the wing 2.5 m clear of the apron.
const JET = {
  skin: tone(0x69727a, .95, .62), warm: tone(0x69727a, .95, .8), warmBelly: tone(0x8a939a, .95, .78), panel: tone(0x626b73, .95, .62), belly: tone(0x8a939a, .95, .6), radome: tone(0x4a5157, .7, .58),
  glass: tone(0x18212a, .6, .4), frame: tone(0x3d444a, .9, .6), metal: tone(0x4f4d4b, 1, .92), petal: tone(0x2a2928, 1, .98),
  pipe: tone(0x0e0d0d, .3, 1), duct: tone(0x121416, .25, .5), cap: tone(0x9ba3a7, .6, .58), leg: tone(0xbfc4c6, .95, .5),
  mark: tone(0x7d5552, .95, .62), number: tone(0x9aa3aa, .95, .62), store: tone(0xb9bec0, .95, .5), rail: tone(0x50575d, .95, .6),
  line: tone(0x555d64, .95, .62),
};
// Planform shared by the aircraft and its decoy: [span from the root, leading edge x, trailing edge x].
const WING = {root: 1.9, y: 2.62, stations: [[0, 1.6, -4.25, .3], [5.3, -3.17, -5.1, .1]]};
const TAILPLANE = {root: 2.25, y: 2.62, stations: [[0, -6.35, -9.85, .2], [2.7, -9.05, -10.4, .08]]};
const FIN = {z: 2.15, y: 2.95, stations: [[0, -4.7, -8.5, .22], [2.55, -6.84, -8.62, .12], [3, -7.3, -8.5, .1]]};

function fighterModel(k) {
  const s = skin(), c = JET;
  const coat = (p, n) => p[0] > 8.45 ? c.radome : n[1] < -.35 ? c.belly : hash(7, Math.floor(p[0] / 1.7), Math.floor(p[2] / 1.2 + 9)) > .7 ? c.panel : c.skin;
  // forebody and dorsal spine
  body(s, [[11, 2.42, 0, 0, 0], [10.8, 2.43, .1, .1, .1], [10, 2.48, .3, .3, .3], [9.2, 2.55, .44, .44, .44], [8.4, 2.62, .54, .56, .54], [7.6, 2.7, .62, .62, .62],
    [6.5, 2.75, .68, .7, .7], [5.5, 2.78, .72, .8, .78], [4.5, 2.8, .74, .9, .8], [3, 2.8, .78, .88, .75], [1, 2.8, .74, .7, .6], [-1, 2.8, .62, .5, .5], [-3, 2.85, .4, .26, .4], [-4.6, 2.9, .1, .1, .2]],
    (p, n) => p[0] < 8.4 && p[0] > 7.65 && n[1] > .75 ? c.frame : coat(p, n), {n: 14, step: .45, caps: [false, false]});
  // the lifting centre body: leading-edge extensions sharpening forward into the cockpit sides
  body(s, [[6.6, 2.72, .7, .05, .05, 1.4], [5.5, 2.72, .95, .1, .1, 1.4], [4.5, 2.72, 1.22, .18, .16, 1.5], [3.5, 2.72, 1.62, .28, .24, 1.7], [2.5, 2.72, 1.95, .36, .32, 2.2],
    [1.5, 2.72, 2.05, .4, .36, 2.6], [0, 2.72, 2.08, .42, .38, 3], [-3, 2.72, 2.1, .4, .38, 3], [-5.5, 2.7, 2.1, .34, .34, 3], [-6.8, 2.68, 2.1, .26, .28, 3], [-7.5, 2.68, 2.02, .2, .22, 3]],
    (p, n) => p[0] < -6.1 && n[1] > -.35 && Math.abs(p[2]) < 1.95 ? c.metal : coat(p, n), {n: 16, step: .6, caps: [false, true], capPaint: c.metal});
  // the sting between the engines, carrying the brake parachute
  body(s, [[-6.6, 2.7, .55, .3, .3, 2.5], [-9, 2.7, .42, .26, .26, 2.5], [-10.3, 2.7, .3, .2, .2, 2.3], [-10.9, 2.7, .16, .12, .12], [-11, 2.7, 0, 0, 0]], (p, n) => p[0] < -10.3 ? c.cap : coat(p, n), {n: 10, step: .7, caps: [false, false]});
  for (const side of SIDES) {
    const z = side * 1.32;
    // engine nacelle from the raked intake to the nozzle; the after part is bare, heat-stained metal
    body(s, [[2.9, 1.74, .56, .52, .62, 5], [1.5, 1.74, .6, .6, .66, 4], [-1, 1.76, .66, .66, .68, 3], [-4, 1.78, .68, .68, .68, 2.3], [-7, 1.8, .66, .66, .66], [-8.3, 1.8, .62, .62, .62]],
      (p, n) => p[0] < -6.4 ? c.metal : p[0] < -3 ? n[1] < -.35 ? c.warmBelly : c.warm : n[1] < -.35 ? c.belly : c.skin, {z, n: 12, step: .8, caps: [false, false]});
    slab(s, 3.02, 2.24, z, .5, .06, 1.12, c.skin);                                  // the intake's upper lip runs forward of the lower
    loft(s, [section(2.9, 1.74, z, .56, .52, .62, 12, 5), section(2.84, 1.72, z, .48, .44, .54, 12, 5), section(2.3, 1.72, z, .44, .4, .5, 12, 5)], c.duct, {caps: [false, true]});
    // the nozzle: dark petals closing to a hot pipe
    const ring = (x, r) => section(x, 1.8, z, r, r, r, 12);
    loft(s, [ring(-8.3, .62), ring(-8.9, .6), ring(-9.6, .47), ring(-9.58, .42)], (p, n, i) => i < 1 ? c.metal : c.petal);
    loft(s, [ring(-9.58, .42), ring(-8.9, .4)], c.pipe, {caps: [false, true]});
    // the boom outboard of the engine that carries the fin and the tailplane
    body(s, [[-4.4, 2.68, .34, .3, .3, 3], [-7.5, 2.66, .34, .24, .24, 3], [-9, 2.64, .28, .16, .16, 2.5], [-9.5, 2.64, .1, .06, .06]], coat, {z: side * 2.14, n: 8, step: 1.3, caps: [true, true]});
    // wing, with a slight droop to the tip
    const wing = (x, h, sp) => [x, WING.y + h - sp * .034, side * (WING.root + sp)];
    surface(s, WING.stations, wing, (p, n) => n[1] < 0 ? c.belly : c.skin);
    const top = (sp, x) => { const t = sp / 5.3, lead = lerp(1.6, -3.17, t), trail = lerp(-4.25, -5.1, t), v = clamp((x - lead) / (trail - lead), .001, .999);
      return wing(x, lerp(.3, .1, t) / 2 * foil(v) + .03, sp); };
    // slat and flaperon hinge lines, and the national marking in subdued paint, on the upper skin
    const strip = (s0, v0, s1, v1, w, paint) => { const at = (sp, v) => { const t = sp / 5.3; return lerp(lerp(1.6, -3.17, t), lerp(-4.25, -5.1, t), v); };
      facing(s, [top(s0, at(s0, v0)), top(s1, at(s1, v1)), top(s1, at(s1, v1) - w), top(s0, at(s0, v0) - w)], [0, 1, 0], paint); };
    strip(.25, .1, 5.2, .16, .07, c.line); strip(.2, .72, 3.6, .7, .07, c.line); strip(3.6, .7, 5.2, .66, .07, c.line);
    const mark = (sp, x, r) => { const o = top(sp, x); disc(s, o[0], o[1] + .012, o[2], r, c.mark, 8); for (const d of [-1, 1]) decal(s, o[1] + .012, [[o[0] - r * .3, o[2] + d * r * 1.2], [o[0] + r * .3, o[2] + d * r * 1.2], [o[0] + r * .3, o[2] + d * r * 2.3], [o[0] - r * .3, o[2] + d * r * 2.3]], c.mark); };
    mark(3.15, -3, .34);
    // wingtip launch rail and its missile: the span is measured across the rails
    slab(s, -3.9, 2.4, side * 7.36, 3.4, .16, .28, c.rail);
    tube(s, [-2.35, 2.22, side * 7.36], [-5.3, 2.22, side * 7.36], .085, .085, 6, c.store, {capPaint: c.rail});
    tube(s, [-2.05, 2.22, side * 7.36], [-2.35, 2.22, side * 7.36], .02, .085, 6, c.rail, {caps: [false, false]});
    slab(s, -5.05, 2.22, side * 7.36, .4, .4, .03, c.store); slab(s, -5.05, 2.22, side * 7.36, .4, .03, .26, c.store);
    // underwing pylons; the inboard pair carry medium-range missiles
    for (const [zp, xp, armed] of [[3.7, -1.5, true], [5.3, -2.7, false]]) {
      slab(s, xp, 2.27, side * zp, 2.3, .26, .13, c.rail);
      if (!armed) continue;
      tube(s, [xp + 1.75, 2.02, side * zp], [xp - 1.95, 2.02, side * zp], .1, .1, 6, c.store, {capPaint: c.rail});
      tube(s, [xp + 2.1, 2.02, side * zp], [xp + 1.75, 2.02, side * zp], .02, .1, 6, c.radome, {caps: [false, false]});
      for (const xf of [xp - 1.7, xp - .1]) { slab(s, xf, 2.02, side * zp, .45, .5, .03, c.store); slab(s, xf, 2.02, side * zp, .45, .03, .5, c.store); }
    }
    // all-moving tailplane
    surface(s, TAILPLANE.stations, (x, h, sp) => [x, TAILPLANE.y + h, side * (TAILPLANE.root + sp)], (p, n) => n[1] < 0 ? c.belly : c.skin);
    // fin, with its dielectric cap, and the ventral strake under the boom
    surface(s, FIN.stations, (x, h, sp) => [x, FIN.y + sp, side * FIN.z + h], p => p[1] > FIN.y + 2.5 ? c.cap : c.skin);
    surface(s, [[0, -6.3, -8.35, .1], [.85, -6.95, -8.25, .05]], (x, h, sp) => [x, 2.42 - sp, side * 2.14 + h], c.skin);
    for (const face of [-1, 1]) {                                                  // the marking on each face of the fin
      const zf = side * FIN.z + face * .1;
      disc2(s, [-7.1, 4.5, zf], [0, 0, face], .24, c.mark, 8);
      for (const d of SIDES) facing(s, [[-7.1 + d * .3, 4.43], [-7.1 + d * .62, 4.43], [-7.1 + d * .62, 4.57], [-7.1 + d * .3, 4.57]].map(([x, y]) => [x, y, zf]), [0, 0, face], c.mark);
    }
    // main undercarriage: one large wheel outboard of each nacelle, its leg raked up into the wing root
    wheel(s, -.9, side * 2.2, .52, .36, side, {hub: c.leg, n: 12});
    tube(s, [-.9, .52, side * 1.96], [-.55, 2.38, side * 2.02], .1, .12, 6, c.leg);
    tube(s, [-.9, .52, side * 1.9], [-.9, .52, side * 2.24], .07, .07, 5, c.leg);
    tube(s, [-.75, 1.3, side * 1.98], [.35, 2.3, side * 1.75], .05, .05, 4, c.leg);     // drag brace
    slab(s, -.2, 1.9, side * 2.42, 1.7, .9, .04, c.belly, {pitch: .12});               // the leg's door hangs open beside it
    // tactical number on the nose, in pale outline paint
    for (let d = 0; d < 4; d++) { const x = 8.2 - d * .34, z = side * (lerp(.57, .66, d / 4) + .03);
      facing(s, [[x, 2.5, z], [x - .24, 2.5, z], [x - .24, 2.92, z], [x, 2.92, z]], [0, 0, side], c.number); }
  }
  // canopy over a single seat, the windscreen frame, and the search-and-track ball ahead of it
  const hood = [[7.78, .05, .02], [7.3, .38, .3], [6.8, .47, .52], [6.2, .5, .62], [5.5, .48, .58], [4.9, .42, .42], [4.35, .3, .16]];
  loft(s, hood.map(([x, w, h]) => section(x, 3.22 + (7.6 - x) * .115, 0, w, h, .2, 12)), (p, n, i) => i === 1 || i === 5 ? c.frame : c.glass, {caps: [false, false]});
  loft(s, [section(7.95, 3.32, .12, .11, .1, .05, 8), section(7.85, 3.33, .12, .11, .13, .05, 8)], c.glass, {caps: [true, true]});
  // nose undercarriage: a single wheel with its mudguard, leg and landing lamp
  wheel(s, 5.3, 0, .34, .22, 1, {hub: c.leg, n: 10});
  tube(s, [5.3, .34, -.14], [5.3, .34, .14], .05, .05, 5, c.leg);
  tube(s, [5.3, .34, -.14], [5.45, 2.1, 0], .07, .09, 6, c.leg);
  tube(s, [5.42, 1.2, 0], [4.5, 2.05, 0], .045, .045, 4, c.leg);
  slab(s, 5.3, .74, .11, .7, .05, .28, c.leg);
  slab(s, 5.6, 1.55, 0, .12, .2, .2, c.cap);
  slab(s, 5.9, 1.7, .34, 1.2, .62, .04, c.belly);
  // blade aerials on the spine, and the airbrake's outline behind the cockpit
  slab(s, 2.2, 3.72, 0, .5, .3, .04, c.rail); slab(s, -1.6, 3.32, 0, .4, .25, .04, c.rail);
  s.into(k);
}

// ------------------------------------------------------------------ the inflatable decoy
// The same outline as the fighter, seen from overhead, made of air beams welded at seams. It lies on its belly:
// no undercarriage, nothing beneath the wing, so its shadow touches it all round. The proportions are a little
// off (a blunt nose, fat round edges, short soft fins that lean with the wind), it is cold, and radar passes
// through it. A collapsed one is the same skin with the air let out.
const DECOY = {skin: tone(0x717a82, .1, .4), seam: tone(0x636b73, .1, .4), nose: tone(0x565d63, .1, .4), glass: tone(0x26303a, .1, .4),
  pipe: tone(0x33312f, .1, .4), rim: tone(0x4b4e4e, .1, .44), bag: tone(0x8f8468, .12, .44), rope: tone(0x3b3d3a, .08, .44)};
function decoyModel(k, collapsed) {
  const s = skin(), c = DECOY, ribbed = (p, n) => n[1] < -.2 ? c.seam : c.skin;
  // a round-nosed body tube resting on the ground, bulging between its seams
  const bulge = x => 1 + .07 * Math.cos(x * TAU / 1.5);
  const xs = Array.from({length: 61}, (_, i) => 10.85 - i * .3625);
  const tubeAt = spline([[10.85, 0, 0], [10.6, .34, .3], [10, .52, .48], [8.4, .64, .6], [6.5, .74, .7], [4.5, .8, .74], [1, .8, .7], [-3, .7, .62], [-6.6, .56, .5], [-9.5, .4, .36], [-10.6, .26, .24], [-10.9, 0, 0]]);
  loft(s, xs.map(x => { const [, w, h] = tubeAt(x), b = bulge(x); return section(x, h * b, 0, w * b, h * b, h * b, 12, 2.4); }),
    (p, n) => Math.cos(p[0] * TAU / 1.5) < -.93 ? c.seam : p[0] > 8.4 ? c.nose : p[0] > 4.6 && p[0] < 7.7 && n[1] > .55 ? c.glass : c.skin);
  // the centre body: one broad cushion
  body(s, [[6.4, .35, .7, .3, .35, 2], [5.5, .4, .98, .36, .4, 2.2], [4.5, .42, 1.25, .4, .42, 2.4], [3.5, .45, 1.64, .43, .45, 2.6], [2.5, .47, 1.97, .45, .47, 2.8], [0, .48, 2.12, .46, .48, 3], [-5.5, .46, 2.12, .44, .46, 3], [-7.4, .4, 2.05, .36, .4, 3]],
    (p, n) => Math.cos((p[0] + .4) * TAU / 1.5) < -.9 ? c.seam : c.skin, {n: 16, step: .45, caps: [true, true]});
  for (const side of SIDES) {
    // jet pipes: two stub tubes with painted ends
    const ring = (x, r) => section(x, r, side * 1.32, r, r, r, 10);
    loft(s, [ring(-7.2, .5), ring(-8.6, .5), ring(-9.5, .42)], c.skin, {caps: [false, true], capPaint: c.pipe});
    // wing and tailplane: fat cushions lying on the apron, a touch too blunt at the tip
    const beams = (stations, n) => Array.from({length: n + 1}, (_, i) => { const t = i / n, [s0, l0, t0, h0] = stations[0], [s1, l1, t1, h1] = stations[1];
      return [lerp(s0, s1, t), lerp(l0, l1, t), lerp(t0, t1, t), lerp(h0, h1, t) * (i % 2 ? 1 : .8)]; });
    surface(s, beams([[0, 1.6, -4.3, .62], [5.45, -3.05, -5.25, .4]], 12), (x, h, sp) => [x, lerp(.31, .2, sp / 5.45) + h, side * (1.9 + sp)], ribbed, {profile: pillow, chord: [0, .04, .14, .32, .55, .78, .94, 1]});
    surface(s, beams([[0, -6.35, -9.85, .46], [2.7, -8.95, -10.45, .32]], 6), (x, h, sp) => [x, lerp(.23, .16, sp / 2.7) + h, side * (2.2 + sp)], ribbed, {profile: pillow, chord: [0, .05, .2, .5, .8, .95, 1]});
    // fin: short, thick and soft, leaning downwind; flat on the tailplane once the air is out
    const lean = collapsed ? side * 1.2 + .25 : .3, cosL = Math.cos(lean), sinL = Math.sin(lean);
    surface(s, [[0, -4.9, -8.4, .4], [1.1, -5.9, -8.55, .36], [2.2, -6.9, -8.5, .26]], (x, h, sp) => [x, .8 + sp * cosL - h * sinL, side * 2.1 + sp * sinL + h * cosL], ribbed, {profile: pillow, chord: [0, .08, .3, .6, .9, 1]});
    // ballast bags and their tie-down lines at the wingtip and tail
    for (const [bx, bz, tx, tz] of [[-4.3, 8.3, -4.2, 7.2], [-10.3, 5.7, -9.8, 4.8]]) {
      slab(s, bx, .09, side * bz, .6, .18, .4, c.bag, {yaw: side * .5});
      decal(s, .03, [[bx, side * bz - .03], [bx, side * bz + .03], [tx, side * tz + .03], [tx, side * tz - .03]], c.rope);
    }
  }
  // Where a soft skin meets the apron there is always a dark crease: the outline is ringed by its own contact shadow.
  const rim = .16, ground = pts => decal(s, .02, pts, c.rim);
  for (let i = 0; i < xs.length - 1; i += 2) { const a = xs[i], b = xs[Math.min(xs.length - 1, i + 2)], wa = tubeAt(a)[1] * 1.07 + rim, wb = tubeAt(b)[1] * 1.07 + rim; ground([[a + (i ? 0 : rim), -wa], [a + (i ? 0 : rim), wa], [b, wb], [b, -wb]]); }
  ground([[6.5, -.8], [6.5, .8], [2.5, 2.1 + rim], [-7.4 - rim, 2.2 + rim], [-7.4 - rim, -2.2 - rim], [2.5, -2.1 - rim]]);
  for (const side of SIDES) {
    ground([[1.6 + rim * 1.5, side * 1.9], [-3.05 + rim * 1.5, side * (7.35 + rim)], [-5.25 - rim, side * (7.35 + rim)], [-4.3 - rim, side * 1.9]]);
    ground([[-6.35 + rim * 1.5, side * 2.2], [-8.95 + rim * 1.5, side * (4.9 + rim)], [-10.45 - rim, side * (4.9 + rim)], [-9.85 - rim, side * 2.2]]);
    ground([[-7.2, side * (1.32 - .5 - rim)], [-7.2, side * (1.32 + .5 + rim)], [-9.5 - rim, side * (1.32 + .45 + rim)], [-9.5 - rim, side * (1.32 - .45 - rim)]]);
  }
  slab(s, 11.9, .09, .2, .6, .18, .4, c.bag, {yaw: .3}); decal(s, .03, [[11.9, .17], [11.9, .23], [10.7, .03], [10.7, -.03]], c.rope);
  // Letting the air out: the skin settles into folds, the nose and the starboard wing slump and the whole outline shrinks unevenly.
  const warp = collapsed && (([x, y, z]) => {
    const air = .1 + .5 * lump(31, x * .21 + 4, z * .27 + 9) ** 2 * clamp((6 - x) / 8), fold = .1 * Math.sin(x * 3.1 + z * 1.7) * Math.sin(z * 2.3 - x * .8);
    let x1 = x, z1 = z;
    if (x > 3) { z1 += (x - 3) ** 2 * .055; x1 = 3 + (x - 3) * .86; }               // the nose kinks to one side
    if (z1 > 3.2) { x1 -= (z1 - 3.2) * .45; z1 = 3.2 + (z1 - 3.2) * .62; }           // the starboard wing folds back
    if (z < -4.5) { z1 = -4.5 + (z + 4.5) * .8; x1 += (z + 4.5) * .2; }
    return [x1 + .12 * Math.sin(z * 2.1 + x), Math.max(.012, y * air + (y > .05 ? fold * clamp(y) + .06 : 0)), z1 + .1 * Math.sin(x * 1.7)];
  });
  s.into(k, undefined, warp || undefined);
}

// ------------------------------------------------------------------ the strike drone
// A medium-altitude armed drone of the Wing Loong II class: 11.0 m long, 20.0 m across a long straight wing,
// a slender fuselage with a bulged nose for the satellite aerial, a V tail and a pusher propeller.
const UAV = {skin: tone(0xb9bec1, .8, .6), belly: tone(0xc9cdcf, .8, .56), dark: tone(0x555c62, .6, .5), nose: tone(0x8e969b, .6, .52), engine: tone(0x6f7172, .9, .88),
  prop: tone(0x1c1d1f, .5, .5), leg: tone(0xd3d6d6, .9, .5), ball: tone(0x23282c, .7, .5), store: tone(0x8a9093, .9, .5), mark: tone(0xa65a52, .8, .55), exhaust: tone(0x1a1716, .6, 1)};
function uavModel(k) {
  const s = skin(), c = UAV, coat = (p, n) => n[1] < -.35 ? c.belly : c.skin;
  body(s, [[5.5, 1.62, 0, 0, 0], [5.38, 1.63, .13, .13, .13], [4.9, 1.68, .34, .4, .34], [4.1, 1.72, .46, .7, .44], [3.2, 1.74, .52, .78, .5], [2.2, 1.75, .55, .6, .54, 2.4], [.5, 1.75, .56, .52, .56, 2.6],
    [-2, 1.75, .54, .5, .54, 2.6], [-3.6, 1.76, .5, .48, .5, 2.3], [-4.6, 1.78, .44, .44, .44], [-5.02, 1.78, .36, .36, .36]],
    (p, n) => p[0] > 4.95 ? c.nose : p[0] < -3.9 ? c.engine : p[0] > 2.6 && p[0] < 4.7 && n[1] > .8 ? c.nose : coat(p, n), {n: 12, step: .42, caps: [false, true], capPaint: c.engine});
  // pusher propeller: spinner and three blades
  tube(s, [-5.02, 1.78, 0], [-5.5, 1.78, 0], .2, .03, 8, c.dark, {caps: [false, true]});
  for (let b = 0; b < 3; b++) { const a = .5 + b * TAU / 3, tip = [-5.2, 1.78 + Math.cos(a) * 1.15, Math.sin(a) * 1.15];
    tube(s, [-5.2, 1.78, 0], tip, .09, .05, 4, c.prop, {turn: .5}); }
  // exhaust stubs and the cooling scoop on the engine cowl
  for (const side of SIDES) slab(s, -4.2, 1.95, side * .5, .5, .14, .1, c.exhaust);
  slab(s, -3.4, 2.32, 0, 1, .16, .3, c.dark);
  for (const side of SIDES) {
    // the wing: high aspect ratio, a little dihedral, an upturned tip
    const wing = (x, h, sp) => [x, 1.52 + sp * .045 + h, side * (.45 + sp)];
    surface(s, [[0, .95, -.75, .2], [4.5, .72, -.58, .15], [9.4, .42, -.36, .09]], wing, coat);
    surface(s, [[0, .4, -.36, .06], [.5, .2, -.3, .04]], (x, h, sp) => [x, 1.52 + 9.4 * .045 + sp, side * (9.84 + sp * .28) + h], c.skin);
    // flap and aileron hinge line, and the marking
    const y = sp => 1.52 + sp * .045 + .1;
    decal(s, y(1) , [[-.38, side * 1.45], [-.33, side * 1.45], [-.2, side * 9.6], [-.25, side * 9.6]], c.dark);
    disc(s, .1, y(6.2) - .02, side * 6.6, .3, c.mark, 8);
    // V tail
    const cant = .7, cosC = Math.cos(cant), sinC = Math.sin(cant);
    surface(s, [[0, -3.3, -4.5, .12], [3.05, -4.35, -5.05, .07]], (x, h, sp) => [x, 1.95 + sp * sinC + h * cosC, side * (.3 + sp * cosC) - side * h * sinC], c.skin);
    // main undercarriage on sprung legs splayed from the fuselage
    wheel(s, -.7, side * 1.5, .26, .16, side, {hub: c.leg, n: 8});
    tube(s, [-.6, 1.4, side * .45], [-.7, .3, side * 1.42], .07, .05, 5, c.leg);
    // two pylons a side, each with a pair of small air-to-surface missiles
    for (const zp of [2.7, 4.3]) {
      slab(s, .1, 1.52 + (zp - .45) * .045 - .2, side * zp, .9, .22, .08, c.dark);
      for (const d of SIDES) { const zm = side * zp + d * .16, ym = 1.52 + (zp - .45) * .045 - .4;
        tube(s, [.95, ym, zm], [-.75, ym, zm], .085, .085, 5, c.store, {capPaint: c.dark}); tube(s, [1.15, ym, zm], [.95, ym, zm], .02, .085, 5, c.ball, {caps: [false, false]}); }
    }
  }
  slab(s, -4.3, 1.1, 0, .9, .6, .05, c.skin);                                        // ventral fin
  // nose leg, and the sensor ball under the chin
  wheel(s, 3.5, 0, .22, .14, 1, {hub: c.leg, n: 8});
  tube(s, [3.5, .22, -.1], [3.55, 1.3, 0], .045, .06, 5, c.leg);
  ball(s, 4.45, 1.12, 0, .27, c.ball);
  slab(s, 1.6, 2.36, 0, .3, .22, .03, c.dark); slab(s, -1.2, 2.33, 0, .3, .2, .03, c.dark);
  s.into(k);
}

// ------------------------------------------------------------------ road vehicles
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const GLASS = tone(0x1c262d, .5, .45), STEEL = tone(0x2e3133, .9, .52), UNDER = tone(0x2f3231, .12, .5), LAMP = tone(0xd9d4c2, .8, .5);
// A cross-section given as [z, y] corners, set at station x.
const outline = (x, corners, z = 0) => corners.map(([cz, cy]) => [x, cy, z + cz]);
const rect = (x, y0, y1, w, z = 0) => outline(x, [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], z);
// The dark the ground keeps under a parked vehicle: seen from a low look it is what seats the vehicle on the hardstand.
const under = (s, x0, x1, w) => decal(s, .02, [[x0, -w / 2], [x1, -w / 2], [x1, w / 2], [x0, w / 2]], UNDER);
// A forward-control cab with its nose at `front`: raked windscreen, side glass, bumper and lamps. Returns its roof height.
function cab(s, front, l, w, y0, h, paint, {bumper = STEEL} = {}) {
  const back = front - l, roof = y0 + h, sill = y0 + h * .48;
  loft(s, [rect(back, y0, roof, w), rect(front - .5, y0, roof, w), outline(front, [[-w / 2, y0], [w / 2, y0], [w / 2, sill], [-w / 2, sill]])], paint, {caps: [true, true], flat: true});
  const lean = t => front - .5 * t + .02;                                           // on the windscreen's slope, t = 0 at the sill
  facing(s, [[lean(.08), lerp(sill, roof, .08), -w / 2 + .12], [lean(.08), lerp(sill, roof, .08), w / 2 - .12], [lean(.9), lerp(sill, roof, .9), w / 2 - .12], [lean(.9), lerp(sill, roof, .9), -w / 2 + .12]], [1, .5, 0], GLASS);
  for (const side of SIDES) facing(s, [[front - .62, sill + .05, side * (w / 2 + .02)], [back + .35, sill + .05, side * (w / 2 + .02)], [back + .35, roof - .2, side * (w / 2 + .02)], [front - .62, roof - .2, side * (w / 2 + .02)]], [0, 0, side], GLASS);
  slab(s, front + .08, y0 - .08, 0, .22, .34, w, bumper);
  for (const side of SIDES) slab(s, front + .01, y0 + .22, side * (w / 2 - .32), .04, .2, .34, LAMP);
  return roof;
}
// The running gear of a lorry: frame rails, axles and tyres.
function chassis(s, x0, x1, axles, {r = .56, w = .36, track = 2.1, y = .95, n = 8} = {}) {
  slab(s, (x0 + x1) / 2, y, 0, x1 - x0, .3, .95, STEEL);
  for (const x of axles) { slab(s, x, r, 0, .22, .22, track, STEEL); for (const side of SIDES) wheel(s, x, side * track / 2, r, w, side, {n}); }
}

// A 6x6 cargo lorry, 9 m long. It carries a canvas tilt over its load bed, or, as a launcher's reload vehicle
// (load 'canisters'), two spare missile canisters in cradles with a loading crane folded behind the cab.
function truckModel(k, color, load) {
  const s = skin(), body = tone(color, .9, .6), hot = tone(color, .9, .78), bed = tone(shade(color, .82), .9, .58), canvas = tone(shade(color, 1.12), .55, .55), bow = tone(shade(color, .98), .55, .55);
  under(s, -4.45, 4.6, 2.5);
  chassis(s, -4.4, 4.3, [3.05, -1.75, -3.15]);
  cab(s, 4.5, 2.15, 2.5, 1.02, 1.85, (p, n) => n[1] > .9 ? hot : body);
  slab(s, 2.02, 1.75, -.55, .3, 1.15, 1.15, STEEL, {skip: 'y'});                    // spare wheel behind the cab
  slab(s, .4, .82, 1.02, 1.3, .5, .5, STEEL);                                       // fuel tank
  slab(s, -1.2, 1.3, 0, 6.5, .3, 2.5, bed);
  if (load === 'canisters') {
    const lid = tone(0xb3aa88, 1, .55);
    for (const z of [-.6, .6]) {
      const ring = (x, k2) => Array.from({length: 10}, (_, j) => [x, 2.05 + Math.cos(j / 10 * TAU) * .46 * k2, z + Math.sin(j / 10 * TAU) * .46 * k2]);
      loft(s, [ring(-4.4, .5), ring(-4.3, 1), ring(1.5, 1), ring(1.62, .86), ring(1.7, .5)], (p, n, i) => i === 1 ? body : lid, {caps: [true, true]});
    }
    for (const x of [-3.6, -1.4, .8]) slab(s, x, 1.62, 0, .2, .36, 2.3, STEEL, {skip: 'y'});
    tube(s, [1.9, 1.45, .8], [1.9, 3.3, .8], .14, .12, 6, STEEL); slab(s, .5, 3.25, .8, 3, .2, .2, STEEL);      // loading crane, folded
  } else {
    slab(s, -1.2, 1.75, 1.22, 6.5, .6, .06, bed); slab(s, -1.2, 1.75, -1.22, 6.5, .6, .06, bed); slab(s, -4.43, 1.75, 0, .06, .6, 2.5, bed);
    // the tilt sags a little between its hoops
    const hoop = (x, lift) => outline(x, [[-1.25, 1.5], [1.25, 1.5], [1.25, 2.85], [.8, 3.2 + lift], [-.8, 3.2 + lift], [-1.25, 2.85]]);
    loft(s, [1.95, .9, -.2, -1.25, -2.3, -3.35, -4.4].map((x, i) => hoop(x, i % 2 ? -.06 : 0)), (p, n, i) => i % 2 ? bow : canvas, {caps: [true, true]});
  }
  s.into(k);
}
// An airfield refueller: a 6x6 with an elliptical tank, a catwalk and manhole lids along its top, and a pump cabinet at the back.
function bowserModel(k) {
  const s = skin(), body = tone(C.olive, .9, .7), tank = tone(0xa7aa9c, .9, .6), walk = tone(0x7d8176, .9, .6), band = tone(0xb5502f, .9, .6);
  under(s, -4.6, 5, 2.5);
  chassis(s, -4.5, 4.7, [3.4, -1.9, -3.3]);
  cab(s, 4.95, 2.1, 2.5, 1.02, 1.8, body);
  const ring = (x, k2) => section(x, 2.2, 0, 1.2 * k2, .92 * k2, .92 * k2, 14, 2.4);
  loft(s, [ring(2.55, .55), ring(2.4, .9), ring(2.2, 1), ring(-3.1, 1), ring(-3.3, .9), ring(-3.45, .55)], (p, n, i) => p[0] > .1 && p[0] < .5 ? band : tank, {caps: [true, true]});
  slab(s, -.45, 3.15, 0, 5.4, .06, .7, walk);
  for (const x of [1.3, -.4, -2.1]) tube(s, [x, 3.1, 0], [x, 3.3, 0], .3, .3, 8, walk);
  slab(s, -4.05, 1.85, 0, 1.1, 1.5, 2.4, body);                                     // pump and hose-reel cabinet
  facing(s, [[-4.61, 1.3, -1], [-4.61, 1.3, 1], [-4.61, 2.4, 1], [-4.61, 2.4, -1]], [-1, 0, 0], STEEL);
  slab(s, -.4, 1.25, 0, 5.6, .3, 2.3, STEEL);
  s.into(k);
}
// A parabolic dish of radius r opening along `axis` from its vertex at c, with its feed on three struts.
function dish(s, c, axis, r, depth, paint, dark) {
  const a = new THREE.Vector3(...axis).normalize(), u = new THREE.Vector3(0, 1, 0).cross(a); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize();
  const v = new THREE.Vector3().crossVectors(a, u), n = 14, m = 4;
  const at = (i, j, back = 0) => { const q = r * i / m, t = j / n * TAU, h = depth * (i / m) ** 2 - back; return [0, 1, 2].map(e => c[e] + a.getComponent(e) * h + (u.getComponent(e) * Math.cos(t) + v.getComponent(e) * Math.sin(t)) * q); };
  s.smooth();
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    for (const back of [0, .04]) {
      const q = [at(i, j, back), at(i + 1, j, back), at(i + 1, j + 1, back), at(i, j + 1, back)], e1 = new THREE.Vector3(q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]), e2 = new THREE.Vector3(q[3][0] - q[1][0], q[3][1] - q[1][1], q[3][2] - q[1][2]);
      const up = e1.cross(e2).dot(a) > 0, want = back === 0;
      if (up === want) s.quad(q[0], q[1], q[2], q[3], back ? dark : paint); else s.quad(q[3], q[2], q[1], q[0], back ? dark : paint);
    }
    s.smooth();
  }
  const focus = [0, 1, 2].map(e => c[e] + a.getComponent(e) * r * .8);
  for (let j = 0; j < 3; j++) tube(s, at(m, j * n / 3 + 1), focus, .025, .025, 3, dark, {caps: [false, false]});
  tube(s, focus, [0, 1, 2].map(e => focus[e] - a.getComponent(e) * .3), .12, .09, 6, dark);
}
// The drone crew's control van: a 6x6 carrying an air-conditioned shelter, with the satellite dish that is its recognition feature.
function vanModel(k) {
  const s = skin(), body = tone(0x9aa08f, .9, .7), roof = tone(0xa9af9f, .9, .66), trim = tone(0x7c8273, .9, .7), white = tone(0xe6e8e4, .9, .5), back = tone(0x8d9296, .9, .5), hot = tone(0x4a4c48, .9, .92);
  under(s, -4.45, 5.05, 2.55);
  chassis(s, -4.4, 4.8, [3.5, -1.9, -3.3]);
  cab(s, 5, 2.1, 2.5, 1.02, 1.8, body);
  slab(s, -1.05, 2.35, 0, 6.7, 2.3, 2.55, (p, n) => n[1] > .9 ? roof : body);        // the shelter
  slab(s, -1.05, 1.1, 0, 6.7, .2, 2.55, trim);
  for (const side of SIDES) { slab(s, -3.2, .95, side * 1.05, 1.3, .5, .4, trim); slab(s, .9, .95, side * 1.05, 1.1, .5, .4, trim); }
  facing(s, [[-1.9, 1.3, 1.29], [-2.8, 1.3, 1.29], [-2.8, 3.2, 1.29], [-1.9, 3.2, 1.29]], [0, 0, 1], trim);           // crew door, and its steps
  slab(s, -2.35, .8, 1.5, .8, .08, .4, STEEL); slab(s, -2.35, .45, 1.75, .8, .08, .4, STEEL);
  slab(s, 1.55, 3.68, 0, 1.3, .36, 1.5, white); slab(s, 1.55, 3.87, 0, .7, .04, .7, STEEL);                          // air conditioner
  slab(s, 2.1, 2.6, -1.36, .5, .9, .16, hot);                                                                         // generator exhaust on the shelter's flank
  // the dish on its pedestal at the rear of the roof, looking up at the satellite
  tube(s, [-2.6, 3.5, 0], [-2.6, 4.25, 0], .16, .12, 6, trim);
  dish(s, [-2.6, 4.3, 0], [-.45, .8, .38], 1.2, .34, white, back);
  tube(s, [.2, 3.5, -.9], [.2, 7.2, -.9], .035, .02, 4, STEEL);                                                       // whip aerial
  slab(s, -.4, 3.56, .7, 1.2, .12, .6, trim);
  s.into(k);
}
// A weapons trolley: a low yellow cart with a towbar, loaded with two air-to-air missiles or a pair of bombs.
function trolleyModel(k, load) {
  const s = skin(), frame = tone(C.yellow, .8, .5), store = tone(0xc9cdcd, .9, .5), fin = tone(0x8d9396, .9, .5), bomb = tone(0x4f5747, .9, .5), nose = tone(0x33373a, .7, .5);
  under(s, -1.5, 1.5, 1.3);
  slab(s, 0, .5, 0, 3, .12, 1.4, frame, {skip: 'y'});
  for (const x of [-1.05, 1.05]) for (const side of SIDES) wheel(s, x, side * .62, .22, .14, side, {n: 6});
  tube(s, [1.5, .46, 0], [2.3, .3, 0], .04, .04, 4, frame);
  for (const x of [-.9, .9]) slab(s, x, .66, 0, .14, .2, 1.2, STEEL);
  for (const side of SIDES) {
    const z = side * .34;
    if (load) { loft(s, [[-1.05, .02], [-.85, .16], [.2, .2], [.9, .14], [1.15, .02]].map(([x, r]) => section(x, .96, z, r, r, r, 8)), p => p[0] > .85 ? nose : bomb);
      slab(s, -.95, .96, z, .3, .42, .03, bomb); slab(s, -.95, .96, z, .3, .03, .42, bomb); }
    else { tube(s, [1.2, .86, z], [-1.4, .86, z], .09, .09, 6, store, {capPaint: fin}); tube(s, [1.45, .86, z], [1.2, .86, z], .02, .09, 6, nose, {caps: [false, false]});
      for (const x of [-1.2, .1]) { slab(s, x, .86, z, .34, .4, .025, fin); slab(s, x, .86, z, .34, .025, .4, fin); } }
  }
  s.into(k);
}
// A 12 m coach.
function busModel(k, color) {
  const s = skin(), body = tone(color, .9, .6), roof = tone(shade(color, .9), .9, .62), skirt = tone(shade(color, .55), .9, .6), unit = tone(0xd8dad6, .9, .7);
  under(s, -6, 6, 2.55);
  const ring = (x, top = 3.2, y0 = .42) => outline(x, [[-1.27, y0], [1.27, y0], [1.27, top - .32], [1.02, top], [-1.02, top], [-1.27, top - .32]]);
  loft(s, [ring(-6), ring(5.8), ring(6, 2.95)], (p, n) => n[1] > .5 ? roof : p[1] < .95 ? skirt : body, {caps: [true, true], flat: true});
  for (const side of SIDES) {
    for (let i = 0; i < 7; i++) facing(s, [[4.5 - i * 1.48, 1.7, side * 1.29], [3.2 - i * 1.48, 1.7, side * 1.29], [3.2 - i * 1.48, 2.62, side * 1.29], [4.5 - i * 1.48, 2.62, side * 1.29]], [0, 0, side], GLASS);
    for (const x of [3.9, -3.5]) wheel(s, x, side * 1.08, .5, .34, side, {n: 8});
    slab(s, 6.02, .85, side * .9, .04, .22, .4, LAMP);
  }
  facing(s, [[6.02, 1.45, -1.12], [6.02, 1.45, 1.12], [6.02, 2.58, 1.05], [6.02, 2.58, -1.05]], [1, 0, 0], GLASS);
  facing(s, [[-6.02, 1.9, -1], [-6.02, 1.9, 1], [-6.02, 2.7, 1], [-6.02, 2.7, -1]], [-1, 0, 0], GLASS);
  slab(s, -1.2, 3.33, 0, 2.6, .26, 1.6, unit);
  for (const x of [2.6, -4.2]) slab(s, x, 3.24, 0, .8, .08, .8, skirt);
  s.into(k);
}

// ------------------------------------------------------------------ the amphibious fighting vehicle
// An 8x8 amphibious infantry fighting vehicle of the kind a marine brigade stages for embarkation: boat-shaped bow
// with a trim vane, a small turret with a 30 mm gun, eight wheels, in the marines' blue-grey disruptive pattern.
// It is 7.0 m long and 2.9 m wide, and it is cheap: a hardstand holds a hundred of them.
const IFV = {base: tone(0x566878, .9, .6), dark: tone(0x34424f, .9, .6), pale: tone(0x98a4ab, .9, .6), deck: tone(0x4c5d6b, .9, .6), hot: tone(0x2b3238, .9, .86), gun: tone(0x25292c, .95, .55)};
function ifvModel(k) {
  const s = skin(), c = IFV;
  under(s, -3.5, 3.5, 2.95);
  const ring = (x, yb, ys, yt, wb, ws, wt) => outline(x, [[-wb, yb], [wb, yb], [ws, ys], [ws, ys + .4], [wt, yt], [-wt, yt], [-ws, ys + .4], [-ws, ys]]);
  loft(s, [ring(-3.5, .55, 1.05, 1.95, .95, 1.45, 1.2), ring(2.1, .45, 1.05, 1.95, .95, 1.45, 1.2), ring(3.05, .62, 1.05, 1.55, .95, 1.42, 1.15), ring(3.5, .9, 1.08, 1.3, .8, 1.25, 1.05)],
    (p, n) => n[1] > .8 ? c.deck : hash(3, Math.round(p[0] * 1.1), Math.round(p[2])) > .55 ? c.dark : c.base, {caps: [true, true], flat: true});
  for (const x of [2.45, 1.05, -.95, -2.35]) for (const side of SIDES) {
    tube(s, [x, .55, side * 1.07], [x, .55, side * 1.47], .55, .55, 8, TYRE, {caps: [false, true]});
    disc2(s, [x, .55, side * 1.485], [0, 0, side], .3, HUB, 5);
  }
  // disruptive patches on the roof and flanks
  for (const [x0, x1, z0, z1, p] of [[-3.3, -1.9, -1.1, .2, c.dark], [-1.2, -.2, .3, 1.15, c.pale], [-2.6, -1.7, .5, 1.1, c.dark], [.9, 1.9, -1.1, -.3, c.pale], [-.6, .5, -1.15, -.5, c.dark]])
    decal(s, 1.975, [[x0, z0], [x1, z0 + .15], [x1 - .1, z1], [x0 + .2, z1 - .1]], p);
  decal(s, 1.975, [[1.05, .25], [2, .25], [2, 1.1], [1.05, 1.1]], c.hot);               // engine louvres beside the driver
  disc(s, 1.55, 1.98, -.62, .34, c.dark, 6);                                         // driver's hatch
  slab(s, 2.58, 1.8, 0, .6, .05, 2.2, c.pale, {pitch: -.4});                       // trim vane folded on the glacis
  // turret and gun
  const turret = (y, k2) => [[1.05, 0], [.6, .72], [-.75, .8], [-1.05, .45], [-1.05, -.45], [-.75, -.8], [.6, -.72]].map(([x, z]) => [.1 + x * k2, y, z * k2]);
  loft(s, [turret(1.95, 1), turret(2.48, .8)], (p, n) => n[1] > .5 ? c.deck : c.base, {caps: [false, true], capPaint: c.deck, flat: true});
  tube(s, [.9, 2.24, .1], [3.4, 2.24, .1], .07, .055, 4, c.gun, {caps: [false, true]});
  slab(s, -.3, 2.6, -.38, .4, .24, .34, c.dark); disc(s, -.35, 2.5, .32, .27, c.dark, 6);
  slab(s, -3.52, 1.25, 0, .04, 1.1, 1.5, c.dark);                                    // rear door
  for (const side of SIDES) tube(s, [-3.3, .8, side * .6], [-3.54, .8, side * .6], .2, .2, 6, c.gun, {caps: [false, true]});   // water jets
  s.into(k);
}
// A flat disc facing `dir` (a wheel hub, a lens).
function disc2(s, c, dir, r, paint, n = 6) {
  const a = new THREE.Vector3(...dir).normalize(), u = new THREE.Vector3(0, 1, 0).cross(a); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize();
  const v = new THREE.Vector3().crossVectors(a, u);
  facing(s, Array.from({length: n}, (_, i) => { const t = i / n * TAU; return [0, 1, 2].map(e => c[e] + (u.getComponent(e) * Math.cos(t) + v.getComponent(e) * Math.sin(t)) * r); }), dir, paint);
}

// ------------------------------------------------------------------ people
// A loose crowd on foot: knots of two to six with stragglers between, as passengers wait for a ferry. One mesh for
// the whole crowd. People are faint on radar and warm in infrared.
const CLOTHES = [0xc9c2b2, 0x8a6f5e, 0x4f6f8a, 0xb24a3a, 0x2f3338, 0xe3e1da, 0x5b6b4a, 0x9a8f3f].map(c => tone(c, .1, .8)), HAIR = tone(0x1d1a18, .1, .78), LUGGAGE = [0x2a2c30, 0x7a2f2a, 0x2f4a6a].map(c => tone(c, .2, .5));
function crowdModel(k, n, spread) {
  const s = skin();
  let i = 0, knot = 0;
  while (i < n) {
    const size = Math.min(n - i, 1 + Math.floor(hash(11, knot) ** 1.6 * 6)), a = knot * 2.4 + hash(12, knot), r = spread * Math.sqrt((knot + .6) / (n / 2.6)) * (.75 + .5 * hash(13, knot));
    const kx = Math.cos(a) * Math.min(r, spread), kz = Math.sin(a) * Math.min(r, spread);
    for (let m = 0; m < size; m++, i++) {
      const b = m * 2.1 + hash(14, i) * 2, d = size > 1 ? .45 + .55 * Math.sqrt(m) * (.7 + .5 * hash(15, i)) : 0, x = kx + Math.cos(b) * d, z = kz + Math.sin(b) * d;
      const tall = 1.5 + .3 * hash(16, i), turn = hash(17, i) * TAU, cloth = CLOTHES[Math.floor(hash(18, i) * CLOTHES.length)], legs = CLOTHES[4 + Math.floor(hash(19, i) * 2) * 2 % 4];
      const ring = (y, w, t) => [[w, t], [-w, t], [-w, -t], [w, -t]].map(([px, pz]) => [x + px * Math.cos(turn) + pz * Math.sin(turn), y, z - px * Math.sin(turn) + pz * Math.cos(turn)]);
      loft(s, [ring(0, .11, .16), ring(tall * .5, .12, .19), ring(tall * .52, .13, .24), ring(tall * .84, .12, .24)], (p, nn, seg) => seg ? cloth : legs, {caps: [false, true], flat: true});
      loft(s, [ring(tall * .86, .09, .09), ring(tall, .1, .1)], HAIR, {caps: [false, true], flat: true});
      if (hash(20, i) > .72) slab(s, x + .4 * Math.cos(turn + 1.2), .3, z + .4 * Math.sin(turn + 1.2), .28, .6, .42, LUGGAGE[i % 3], {yaw: turn});
    }
    knot++;
  }
  s.into(k);
}

// ------------------------------------------------------------------ mines on rail cradles
// Moored mines staged for loading: black cylinders 2.0 m long and 1.1 m across, each lying across a wheeled
// cradle on a pair of rails, 2.6 m apart along the rail, the rows 5 m apart.
const MINE = {case: tone(C.black, .9, .45), band: tone(0x3d4246, .9, .45), lug: tone(0x8c9092, .9, .45), cradle: tone(C.dark, .8, .5), rail: tone(0x55514b, .85, .52), tie: tone(0x4a4640, .4, .5)};
function minesModel(k, rows, n) {
  const s = skin(), c = MINE, length = n * 2.6, one = skin(), place = new THREE.Matrix4();
  // one mine on its cradle, stamped along every rail
  slab(one, 0, .36, 0, 1.5, .2, 1.5, c.cradle, {skip: 'y'});
  for (const side of SIDES) { slab(one, 0, .58, side * .5, 1.1, .26, .12, c.cradle, {skip: 'y'}); slab(one, side * .55, .16, 0, .28, .28, 1.2, c.cradle, {skip: 'yY'}); }
  loft(one, [[-1, .3], [-.86, .55], [-.14, .55], [.14, .55], [.86, .55], [1, .3]].map(([dz, rr]) => Array.from({length: 8}, (_, j) => [Math.cos(j / 8 * TAU) * rr, 1.1 + Math.sin(j / 8 * TAU) * rr, dz])),
    (p, nn, seg) => seg === 2 ? c.band : c.case, {caps: [true, true]});
  slab(one, 0, 1.68, 0, .16, .1, .16, c.lug, {skip: 'y'});
  const unit = one.parts();
  for (let r = 0; r < rows; r++) {
    const z = r * 5;
    for (const side of SIDES) slab(s, 0, .09, z + side * .55, length, .18, .1, c.rail, {skip: 'y'});
    for (let t = 0; t <= n; t += 2) slab(s, -length / 2 + t * 2.6, .03, z, .25, .06, 1.6, c.tie, {skip: 'y'});
    for (let i = 0; i < n; i++) { place.makeTranslation(-length / 2 + 1.3 + i * 2.6, 0, z); for (const {geometry, paint} of unit) k.part(geometry, paint, place); }
  }
  for (const {geometry} of unit) geometry.dispose();
  s.into(k);
}

// ------------------------------------------------------------------ the mobile crane
// A five-axle all-terrain crane with its outriggers down and its telescopic boom raised: the boom's tip is 26 m
// out from the slewing ring along `angle` (degrees from +x toward +z), and the hook hangs from it.
const CRANE = {paint: tone(C.yellow, .9, .6), dark: tone(0x2b2d2e, .9, .6), weight: tone(0x3d4043, .95, .55), boom: tone(shade(C.yellow, .92), .95, .55), cable: tone(0x1a1b1c, .5, .5), pad: tone(0x77756c, .8, .5)};
function craneModel(k, angle) {
  const s = skin(), c = CRANE;
  under(s, -4.2, 7.8, 3);
  slab(s, 1.8, 1.25, 0, 12, .7, 2.9, c.paint, {skip: 'y'});
  for (const x of [6.3, 4.7, .4, -1.2, -2.8]) for (const side of SIDES) wheel(s, x, side * 1.2, .66, .5, side, {n: 8});
  cab(s, 7.8, 1.6, 2.9, 1.0, 1.25, c.paint);
  slab(s, 5.6, 1.9, 0, 1.6, .6, 2.6, c.dark);                                        // engine housing
  for (const x of [3.3, -3.9]) {                                                     // outrigger beams and jacks
    slab(s, x, 1.05, 0, .5, .3, 7.4, c.paint);
    for (const side of SIDES) { tube(s, [x, 1.05, side * 3.6], [x, .1, side * 3.6], .13, .13, 6, c.dark); slab(s, x, .05, side * 3.6, .9, .1, .9, c.pad); }
  }
  tube(s, [0, 1.6, 0], [0, 1.95, 0], 1.25, 1.25, 12, c.dark);                        // slewing ring
  // the upper works turn with the boom
  const u = skin(), pitch = .61, reach = 26 + 1.8, length = reach / Math.cos(pitch), tipY = 3.2 + reach * Math.tan(pitch);
  slab(u, -.6, 2.3, 0, 5.4, .7, 2.7, c.paint);
  slab(u, -3.6, 2.6, 0, 1.5, 1.5, 3, c.weight);
  loft(u, [rect(1.2, 2.65, 4.2, 1, -.95), rect(2.5, 2.65, 4.2, 1, -.95), rect(2.95, 2.65, 3.4, 1, -.95)], c.paint, {caps: [true, true], flat: true});     // operator's cab
  facing(u, [[2.6, 4.2, -1.4], [2.6, 4.2, -.5], [3, 3.46, -.5], [3, 3.46, -1.4]], [1, .6, 0], GLASS);
  facing(u, [[1.4, 3.2, -1.46], [2.4, 3.2, -1.46], [2.4, 4.05, -1.46], [1.4, 4.05, -1.46]], [0, 0, -1], GLASS);
  const along = d => [-1.8 + d * Math.cos(pitch), 3.2 + d * Math.sin(pitch), 0];
  [[0, .42, 1.15], [.4, .7, .95], [.68, 1, .75]].forEach(([a, b, w]) => { const m = along(length * (a + b) / 2); slab(u, m[0], m[1], .25, length * (b - a) + .3, w, w, c.boom, {pitch}); });
  const lift = along(length * .3); tube(u, [1.6, 2.7, .25], [lift[0], lift[1] - .5, .25], .2, .16, 6, c.dark);
  const tip = along(length);
  slab(u, tip[0], tip[1], .25, 1.1, .9, 1, c.dark, {pitch});
  tube(u, [tip[0] + .2, tip[1], .25], [tip[0] + .2, 7.2, .25], .035, .035, 4, c.cable, {caps: [false, false]});
  slab(u, tip[0] + .2, 6.7, .25, .5, 1, .7, c.paint); tube(u, [tip[0] + .2, 6.2, .25], [tip[0] + .2, 5.6, .25], .1, .16, 5, c.dark);
  s.into(k); u.into(k, new THREE.Matrix4().makeRotationY(-angle * Math.PI / 180));
}

// ------------------------------------------------------------------ camouflage
// Vehicles of the coastal-defence and radar troops wear a pixellated pattern of field green, dark green, sand and
// black-green. It is laid as square cells of colour on panels cut into tiles, a pure function of the cell.
const PATTERN = [C.olive, 0x47533a, 0x978f68, 0x2e362b];
function camo(seed, sar = .95, ir = .6, cell = .45) {
  const tones = PATTERN.map(c => tone(c, sar, ir));
  return p => {
    const i = Math.floor((p[0] + 40) / cell), j = Math.floor((p[2] + 40 + p[1] * .8) / cell);
    const a = lump(seed, i / 4.2, j / 4.2) + .14 * (hash(seed + 5, i, j) - .5), b = lump(seed + 11, i / 3.3, j / 3.3) + .14 * (hash(seed + 9, i, j) - .5);
    return tones[a > .62 ? 1 : b > .68 ? 2 : a < .29 ? 3 : 0];
  };
}
// A box whose faces are cut into tiles of about `cell`, so a pattern can be painted on it. No underside.
function block(s, cx, cy, cz, l, h, w, paint, cell = .45, skip = '') {
  const at = pick(paint), x0 = cx - l / 2, y0 = cy - h / 2, z0 = cz - w / 2;
  const face = (name, o, du, dv, lu, lv, n) => {
    if (skip.includes(name)) return;
    const nu = Math.max(1, Math.round(lu / cell)), nv = Math.max(1, Math.round(lv / cell)), P = (a, b) => [o[0] + du[0] * lu * a / nu + dv[0] * lv * b / nv, o[1] + du[1] * lu * a / nu + dv[1] * lv * b / nv, o[2] + du[2] * lu * a / nu + dv[2] * lv * b / nv];
    for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = [P(a, b), P(a + 1, b), P(a + 1, b + 1), P(a, b + 1)]; facing(s, q, n, at(mix(q[0], q[2], .5), n)); }
  };
  face('Y', [x0, y0 + h, z0], [1, 0, 0], [0, 0, 1], l, w, [0, 1, 0]);
  face('X', [x0 + l, y0, z0], [0, 0, 1], [0, 1, 0], w, h, [1, 0, 0]); face('x', [x0, y0, z0], [0, 0, 1], [0, 1, 0], w, h, [-1, 0, 0]);
  face('Z', [x0, y0, z0 + w], [1, 0, 0], [0, 1, 0], l, h, [0, 0, 1]); face('z', [x0, y0, z0], [1, 0, 0], [0, 1, 0], l, h, [0, 0, -1]);
}
// The pads at the radar site stand half a metre proud of the group the scene builds them in (works.pad), and
// the radar and the launcher are placed on a pad: they stand on its top.
const PAD_TOP = .5;

// ------------------------------------------------------------------ the air-search radar
// A long-range air-search radar on a 12.0 m semi-trailer: an equipment cabin at the towing end, a bogie at the
// other, four outriggers down, and amidships a turntable carrying a flat rectangular array 10.0 m wide that
// turns six times a minute. A covered cable run crosses the pad to an open trench and the generator hut.
const RADAR = {face: tone(0xcfd3d0, 1, .6), row: tone(0xb1b6b3, 1, .6), frame: tone(0x4d5640, 1, .6), box: tone(0x6b7360, 1, .68), steel: tone(0x3a3f3a, .95, .55), pad: tone(0x8a8a82, .8, .5),
  hut: tone(0x8f958a, .9, .8), hutRoof: tone(0x9da396, .9, .78), louvre: tone(0x3c403c, .9, .92), stack: tone(0x2a2a29, .9, 1), trench: tone(0x4a3f30, .2, .45), spoil: tone(0x9d8d68, .3, .5),
  duct: tone(0x7b7a72, .5, .52), cable: tone(0x1c1d1e, .4, .5), drum: tone(0x8a6a3a, .6, .5), tank: tone(0xb9bcb4, .9, .6)};
function radarSiteModel(k) {
  const s = skin(), c = RADAR, paint = camo(21, .95, .65);
  under(s, -6, 6, 3);
  block(s, 0, 1.2, 0, 12, .4, 2.9, paint);                                           // the trailer bed
  slab(s, 0, .9, 0, 11.4, .24, 1, c.steel);
  for (const x of [-2.75, -4.05, -5.35]) for (const side of SIDES) wheel(s, x, side * 1.2, .55, .4, side, {n: 8});
  block(s, 3.8, 2.65, 0, 4.4, 2.5, 2.9, paint);                                      // equipment cabin
  facing(s, [[3.2, 1.5, 1.47], [4.1, 1.5, 1.47], [4.1, 3.4, 1.47], [3.2, 3.4, 1.47]], [0, 0, 1], c.steel);
  slab(s, 3.65, 1.05, 1.75, .9, .08, .5, c.steel); slab(s, 3.65, .6, 2.1, .9, .08, .5, c.steel);
  slab(s, 4.6, 4.08, .5, 1.3, .36, 1.3, c.box); slab(s, 2.6, 4.05, -.6, 1, .3, 1, c.box);          // air conditioners on the cabin roof
  for (const side of SIDES) tube(s, [5.2, 1, side * 1.1], [5.2, .08, side * 1.1], .1, .1, 5, c.steel);
  block(s, -5.2, 1.95, 0, 1.6, 1.1, 2.6, paint);                                     // hydraulic power pack over the bogie
  for (const x of [1.25, -1.9]) {                                                    // outriggers, their jacks and pads
    slab(s, x, 1.15, 0, .45, .3, 6.9, c.frame);
    for (const side of SIDES) { tube(s, [x, 1.15, side * 3.35], [x, .12, side * 3.35], .14, .14, 6, c.steel); slab(s, x, .06, side * 3.35, 1, .12, 1, c.pad); }
  }
  block(s, 0, 1.75, 0, 2.7, .7, 2.7, paint);                                         // turntable housing and the fixed pedestal
  tube(s, [0, 2.1, 0], [0, 3.4, 0], .85, .7, 12, c.frame);
  // cables from the cabin across the pad in a covered duct, then an open trench with its spoil alongside
  const run = (a, b, w, y, paint2) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); slab(s, (a[0] + b[0]) / 2, y / 2, (a[1] + b[1]) / 2, l, y, w, paint2, {yaw: -Math.atan2(dz, dx), skip: 'y'}); };
  run([4.6, 1.5], [4.6, 3.2], .5, .12, c.duct); run([4.6, 3.2], [12, 8], .6, .12, c.duct);
  run([12, 8], [19.2, 12.6], 1.1, .04, c.trench); run([12.4, 9.5], [18.6, 13.5], 1.5, .5, c.spoil);
  for (let i = 0; i < 3; i++) run([12 + i * 2.2, 8 + i * 1.4], [13.2 + i * 2.2, 8.77 + i * 1.4], 1.5, .14, c.duct);   // the first trench covers are on
  for (const dz of [-.25, 0, .25]) run([13, 8.64 + dz], [19, 12.47 + dz], .07, .09, c.cable);
  tube(s, [10.5, .75, 10.6], [10.5, .75, 11.6], .75, .75, 10, c.drum, {capPaint: c.drum}); tube(s, [10.5, .75, 10.75], [10.5, .75, 11.45], .5, .5, 8, c.cable, {caps: [false, false]});
  // the generator hut: louvred, its exhaust stack hot, a day tank beside it
  const hx = 22, hz = 14;
  loft(s, [-3.5, 3.5].map(x => outline(hx + x, [[-2, 0], [2, 0], [2, 2.9], [0, 3.25], [-2, 2.9]], hz)), (p, n) => n[1] > .3 ? c.hutRoof : c.hut, {caps: [true, true], flat: true});
  for (const x of [-2, 0, 2]) facing(s, [[hx + x - .7, .9, hz - 2.02], [hx + x + .7, .9, hz - 2.02], [hx + x + .7, 2.3, hz - 2.02], [hx + x - .7, 2.3, hz - 2.02]], [0, 0, -1], c.louvre);
  facing(s, [[hx - 3.52, 0, hz - .5], [hx - 3.52, 0, hz + .5], [hx - 3.52, 2.1, hz + .5], [hx - 3.52, 2.1, hz - .5]], [-1, 0, 0], c.louvre);
  tube(s, [hx + 2.4, 3, hz + .9], [hx + 2.4, 4.3, hz + .9], .16, .16, 6, c.stack);
  tube(s, [hx - 1.5, .95, hz + 3.1], [hx + 1.5, .95, hz + 3.1], .7, .7, 10, c.tank); for (const x of [-1, 1]) slab(s, hx + x, .2, hz + 3.1, .3, .4, 1.2, c.steel);
  s.into(k, new THREE.Matrix4().makeTranslation(0, PAD_TOP, 0));
}
// The rotating part, about its own vertical axis: the yoke, the array leaning back 11 degrees, the truss and
// transmitter cabinets on its back, and the identification aerial along its top edge.
function radarHeadModel(k) {
  const s = skin(), c = RADAR, W = 10, H = 5.4, lean = .2, base = 1.5;
  tube(s, [0, 0, 0], [0, .5, 0], .95, .95, 12, c.frame); tube(s, [0, .5, 0], [0, base + .4, 0], .5, .42, 8, c.frame);
  // local frame of the array: a across, b up the face, n out of the face (the face looks along +z, leaning back)
  const P = (a, b, n) => [a, base + b * Math.cos(lean) + n * Math.sin(lean), -b * Math.sin(lean) + n * Math.cos(lean) + .55];
  const quad = (a0, a1, b0, b1, n, paint, out) => facing(s, [P(a0, b0, n), P(a1, b0, n), P(a1, b1, n), P(a0, b1, n)], out, paint);
  const front = [0, Math.sin(lean), Math.cos(lean)], rear = front.map(v => -v), rows = 18, cols = 5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)                      // rows of radiating elements, in five panels
    quad(-W / 2 + i * W / cols + .04, -W / 2 + (i + 1) * W / cols - .04, j * H / rows, (j + .72) * H / rows, .13, j % 2 ? c.row : c.face, front);
  quad(-W / 2, W / 2, 0, H, .1, c.frame, front); quad(-W / 2, W / 2, 0, H, -.1, c.box, rear);
  for (const a of SIDES) facing(s, [P(a * W / 2, 0, -.1), P(a * W / 2, 0, .1), P(a * W / 2, H, .1), P(a * W / 2, H, -.1)], [a, 0, 0], c.frame);
  for (const b of [0, H]) facing(s, [P(-W / 2, b, -.1), P(W / 2, b, -.1), P(W / 2, b, .1), P(-W / 2, b, .1)], [0, b ? 1 : -1, 0], c.frame);
  const beam = (a0, b0, a1, b1, t) => tube(s, P(a0, b0, -.1 - t), P(a1, b1, -.1 - t), t, t, 4, c.frame, {turn: Math.PI / 4});
  for (const b of [.3, 1.9, 3.5, 5.1]) beam(-W / 2 + .1, b, W / 2 - .1, b, .11);
  for (const a of [-4.6, -2.3, 0, 2.3, 4.6]) beam(a, .1, a, H - .1, .1);
  for (const a of SIDES) { beam(a * 4.6, .3, a * 2.3, 1.9, .07); beam(a * 2.3, 3.5, a * 4.6, 5.1, .07); }
  for (const a of [-3.45, -1.15, 1.15, 3.45]) { const m = P(a, 2.7, -.55); slab(s, m[0], m[1], m[2], 1.5, 1.1, .6, c.box); }     // transmitter cabinets
  tube(s, [0, base + .2, 0], P(0, 2.7, -.3), .3, .3, 6, c.frame); for (const a of SIDES) tube(s, [0, base - .4, -.3], P(a * 2.3, 3.5, -.3), .09, .09, 4, c.frame);
  const top = P(0, H + .35, 0); slab(s, top[0], top[1], top[2], 6.4, .22, .3, c.face); for (const a of [-2.4, 2.4]) tube(s, P(a, H, 0), P(a, H + .3, 0), .05, .05, 4, c.frame);
  s.into(k);
}

// ------------------------------------------------------------------ the anti-ship missile launcher
// A coastal-defence transporter-erector-launcher on an 8x8: 12.0 m long, 3.0 m wide, cab forward, and on the rear
// two thirds a pack of three missile canisters hinged at the tail and raised to fire over the cab, jacks down.
const TEL = {steel: tone(0x34382f, .95, .55), lid: tone(0xb3aa88, 1, .55), dark: tone(0x23261f, .9, .55), hot: tone(0x2d2f2a, .95, .9), ram: tone(0xaeb4b0, 1, .55), pad: tone(0x8a8a82, .8, .5)};
function telModel(k) {
  const s = skin(), c = TEL, paint = camo(57, .95, .6), elevation = .42, hinge = [-5.5, 2.05, 0];
  under(s, -6, 6, 3.05);
  block(s, -.9, 1.5, 0, 10.2, .7, 2.9, paint);                                        // the hull over the axles
  slab(s, 0, 1, 0, 11.6, .3, 1.1, c.steel);
  for (const x of [4.55, 2.85, -2.35, -4.05]) for (const side of SIDES) wheel(s, x, side * 1.25, .7, .5, side, {n: 10});
  cab(s, 5.8, 1.7, 3, 1.15, 1.7, paint, {bumper: c.steel});
  block(s, 3.25, 2.4, 0, 1.9, 1.1, 2.9, paint);                                       // power pack and electronics behind the cab
  slab(s, 3.3, 2.98, .9, 1, .06, .8, c.hot); tube(s, [2.5, 2.9, -1.2], [2.5, 3.5, -1.2], .09, .09, 5, c.hot);
  for (const x of [1.55, -5.5]) for (const side of SIDES) { slab(s, x, 1.2, side * 1.5, .5, .4, .3, c.steel); tube(s, [x, 1.3, side * 1.62], [x, .12, side * 1.62], .11, .11, 5, c.ram); slab(s, x, .06, side * 1.62, .7, .12, .6, c.pad); }
  // the pack, built lying flat from its hinge and then raised
  const u = skin(), length = 7.8, r = .46;
  slab(u, length / 2 - .2, .14, 0, length - .6, .28, 2.5, c.steel);
  for (const x of [.5, 2.6, 4.7, 6.8]) slab(u, x, .7, 0, .22, .9, 2.94, c.steel, {skip: 'y'});
  for (const z of [-.98, 0, .98]) {
    const ring = (x, k2) => Array.from({length: 10}, (_, j) => [x, .8 + Math.cos(j / 10 * TAU) * r * k2, z + Math.sin(j / 10 * TAU) * r * k2]);
    loft(u, Array.from({length: 14}, (_, i) => ring(i * length / 13, 1)), paint, {caps: [true, false], capPaint: c.dark});
    loft(u, [ring(length, 1), ring(length + .12, .86), ring(length + .2, .5)], c.lid, {caps: [false, true]});
  }
  const m = new THREE.Matrix4().makeTranslation(...hinge).multiply(new THREE.Matrix4().makeRotationZ(elevation));
  for (const side of SIDES) {                                                        // elevating rams from the hull to the cradle
    const top = new THREE.Vector3(3.6, .1, side * .75).applyMatrix4(m);
    tube(s, [-1.6, 1.85, side * .75], [top.x, top.y, top.z], .13, .1, 6, c.ram);
  }
  slab(s, -5.5, 1.95, 0, .5, .3, 2.6, c.steel);
  s.into(k); u.into(k, m);
}

// ------------------------------------------------------------------ camouflage, concealment and deception
// These hide what is beneath from some sensors and not from others, so each is its own mesh with a material
// that setMode() can switch off: netting, tarpaulins and fabric covers vanish from radar, which sees through
// them; smoke is opaque to a camera, thin in infrared and absent on radar.
//
// A sheet draped over a rectangle: `height(u, v)` in metres over the ground, `colour(u, v, h)` as a multiple of
// the material's own colour. One indexed mesh.
function sheet(l, w, cell, height, colour) {
  const nu = Math.max(2, Math.round(l / cell)), nv = Math.max(2, Math.round(w / cell)), position = [], color = [], index = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = (i / nu - .5) * l, v = (j / nv - .5) * w, h = height(u, v), c = colour(u, v, h);
    position.push(u, h, v); color.push(c[0], c[1], c[2]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index); g.computeVertexNormals(); g.computeBoundingSphere(); g.userData.shared = true;
  return g;
}
const sheets = new Map();
function drape(g, key, build, material, x, z, rot, y = 0) {
  if (!sheets.has(key)) sheets.set(key, build());
  const mesh = new THREE.Mesh(sheets.get(key), material);
  mesh.position.set(x, y, z); mesh.rotation.y = rot; mesh.castShadow = mesh.receiveShadow = true; g.add(mesh);
  return mesh;
}
const ratio = (hex, base) => { const a = new THREE.Color(hex), b = new THREE.Color(base); return [a.r / b.r, a.g / b.g, a.b / b.b]; };
const smoothstep = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// Camouflage netting: garnished net hung on poles, sagging between them and pegged down all round, so no look,
// however low, sees in under its edge. Mottled in the colours of scrub and shadow; a little of what is beneath
// shows through as tone, never as shape.
const NET = 0x55614a, GARNISH = [0x3f4a37, 0x6f6a4c, 0x4d5a45, 0x55614a, 0x2f392c].map(c => ratio(c, NET));
function netSheet(l, w, top) {
  const margin = Math.min(w * .22, 14, top * .4), poles = clamp(Math.min(l, w) / 4, 9, 16), sag = Math.min(3.2, top * .12), su = l / Math.max(1, Math.round(l / poles)), sv = w / Math.max(1, Math.round(w / poles));
  return sheet(l, w, Math.max(2.5, Math.min(l, w) / 26), (u, v) => {
    const edge = Math.min(l / 2 - Math.abs(u), w / 2 - Math.abs(v)), rise = smoothstep(edge / margin) ** .8;
    const hung = .25 * (1 + Math.cos(TAU * u / su)) * (1 + Math.cos(TAU * v / sv));     // 1 at a pole, 0 midway between four
    return .3 + rise * (top - sag * (1 - hung)) + rise * .5 * (lump(5, u * .22, v * .22) - .5);
  }, (u, v) => {
    const a = lump(41, u / 9 + 50, v / 9 + 50) + .3 * (lump(42, u / 2.6, v / 2.6) - .5), b = lump(43, u / 14 + 9, v / 14 + 9);
    const c = GARNISH[a > .66 ? 0 : a < .34 ? 1 : b > .62 ? 2 : b < .3 ? 4 : 3], k = .9 + .2 * hash(44, Math.round(u * 2), Math.round(v * 2));
    return [c[0] * k, c[1] * k, c[2] * k];
  });
}
// A tarpaulin weighted down over whatever stands on a pad: it takes the lumps of what it covers.
const TARP = [C.tarp, 0x666c50, 0x7a7f63, 0x5d624a].map(c => ratio(c, C.tarp));
function tarpSheet(l, w) {
  const margin = Math.min(4, Math.min(l, w) * .2), seed = Math.round(l * 7 + w * 13);
  return sheet(l, w, Math.max(.8, Math.min(l, w) / 44), (u, v) => {
    const edge = Math.min(l / 2 - Math.abs(u), w / 2 - Math.abs(v)), rise = smoothstep(edge / margin);
    const load = lump(seed, u / 11 + 3, v / 9 + 7), bulk = smoothstep((load - .3) / .4);
    return .08 + rise * (1.3 + 3.1 * bulk + .22 * (lump(seed + 1, u * .9, v * .9) - .5)) + PAD_TOP * rise;
  }, (u, v, h) => {
    const seam = Math.abs(((u + l / 2) % 6) - 3) > 2.75 ? .86 : 1, fade = TARP[Math.floor(lump(seed + 2, u / 7, v / 7) * 3.99)], k = seam * (.93 + .14 * lump(seed + 3, u * 1.4, v * 1.4)) * (h < .3 ? .75 : 1);
    return [fade[0] * k, fade[1] * k, fade[2] * k];
  });
}
// A fabric shelter over a submarine berth: a tall barrel vault on ribs, long enough and high enough to take a
// ballistic-missile boat with its sail, closed at both ends, so that an empty berth and a full one look alike.
const COVER = 0x9da39a;
function coverSheet(l, w) {
  const rise = Math.max(9, w * .8), bays = Math.max(2, Math.round(l / 6)), cell = l / bays / 3;
  // the sheet's width is the arch's girth: v runs over the vault from one waterline to the other
  const girth = w * 2.9, g = sheet(l, girth, cell, () => 0, (u, v) => {
    const rib = Math.abs((((u + l / 2) / (l / bays)) % 1) - .5) > .42 ? .72 : 1, bay = Math.floor((u + l / 2) / (l / bays)), k = rib * (.94 + .1 * hash(61, bay)) * (.92 + .12 * lump(62, u / 5, v / 3));
    return [k, k, k * (.98 + .04 * hash(63, bay))];
  });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), t = p.getZ(i) / girth + .5, a = Math.PI * t, end = smoothstep((l / 2 - Math.abs(u)) / 5), between = Math.abs((((u + l / 2) / (l / bays)) % 1) - .5) < .42 ? 1 : 0;
    const out = Math.sin(a) ** .55, sag = 1 - .035 * between * Math.sin(a);                 // the fabric draws in a little between the ribs
    p.setXYZ(i, u, .1 + rise * out * sag * (.25 + .75 * end), -Math.cos(a) * w / 2 * (.35 + .65 * end ** .5) * sag);
  }
  g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// A smoke screen: several hundred metres of drifting, billowing obscurant, laid by generators upwind. Every puff
// is a soft disc turned to face the sensor, born upwind, carried downwind as it grows and thins; the screen as a
// whole stays where it was laid. The watch clock drives it, so a replay shows the same smoke.
let puffMap;
function puff() {
  if (puffMap) return puffMap;
  const size = 64, data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x / (size - 1) * 2 - 1, dy = y / (size - 1) * 2 - 1, a = Math.atan2(dy, dx), r = Math.hypot(dx, dy) / (.8 + .12 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 7));
    const v = Math.round(255 * smoothstep(1 - r) ** .55 * (.82 + .18 * lump(71, x / 9, y / 9)));
    data.set([v, v, v, 255], 4 * (y * size + x));
  }
  puffMap = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  puffMap.magFilter = puffMap.minFilter = THREE.LinearFilter; puffMap.needsUpdate = true;
  return puffMap;
}
const smokeClock = {value: 0}, WIND = [.92, -.39], WIND_SPEED = 3.5;
function smokeMaterial(mode) {
  const eo = mode === 'EO', m = M(0xd9dcd9, 0, .45, {transparent: true, opacity: eo ? .85 : .24, depthWrite: false, roughness: 1, hide: eo ? {SAR: true, IR: true} : {SAR: true, EO: true}});
  if (m.userData.smoke) return m;
  m.userData.smoke = true; m.alphaMap = puff();
  // Each vertex knows its puff's birthplace, its corner of the disc and its timing; the shader moves the puff
  // downwind with the clock and turns the disc to the sensor.
  m.onBeforeCompile = shader => {
    shader.uniforms.wfClock = smokeClock; shader.uniforms.wfWind = {value: new THREE.Vector3(WIND[0], 0, WIND[1])};
    shader.vertexShader = 'attribute vec2 corner;\nattribute vec4 puff;\nuniform float wfClock;\nuniform vec3 wfWind;\nvarying vec2 vPuff;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', `float age = fract(puff.x + wfClock * puff.w);
        vec3 transformed = position + wfWind * (age - .5) * puff.z + vec3(0., age * puff.y * .5, 0.);
        float grow = puff.y * (.62 + .6 * age);
        vPuff = vec2(pow(sin(3.14159 * age), .7), .8 + .3 * fract(puff.x * 7.31) + .12 * transformed.y / (puff.y + 1.));`)
      .replace('#include <project_vertex>', `vec4 wfAt = modelMatrix * vec4(transformed, 1.); vec2 wfOff = wfAt.xz - wfCurve.xy; wfAt.y -= wfCurve.z * dot(wfOff, wfOff);   // (the Earth's fall in a free look: earth-curve.js)
        vec4 mvPosition = viewMatrix * wfAt;
        mvPosition.xy += corner * grow;
        gl_Position = projectionMatrix * mvPosition;`);
    shader.fragmentShader = 'varying vec2 vPuff;\n' + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vPuff.x; diffuseColor.rgb *= min(1.12, vPuff.y);');
  };
  m.customProgramCacheKey = () => 'wf-smoke';
  return m;
}
const screens = new Map();
function smokeGeometry(r, n) {
  const key = r + '|' + n;
  if (screens.has(key)) return screens.get(key);
  const count = n * 13, position = [], normal = [], uv = [], corner = [], puffs = [], index = [], span = r * 1.1;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996, d = r * .86 * Math.sqrt((i + .5) / count), size = r * (.2 + .15 * hash(81, i)), low = hash(82, i) ** 1.5;
    const x = Math.cos(a) * d, z = Math.sin(a) * d * .72, y = 6 + low * Math.min(70, r * .22) + size * .12;
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      position.push(x, y, z); normal.push(0, 1, 0); uv.push(cx * .5 + .5, cy * .5 + .5); corner.push(cx, cy);
      puffs.push(hash(83, i), size, span, WIND_SPEED / span * (.7 + .6 * hash(84, i)));
    }
    index.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('corner', new THREE.Float32BufferAttribute(corner, 2)); g.setAttribute('puff', new THREE.Float32BufferAttribute(puffs, 4));
  g.setIndex(index); g.userData.shared = true;
  screens.set(key, g);
  return g;
}

// ------------------------------------------------------------------ what the scenes call
// Each adds one thing to the group `g`, standing on the group's y = 0 at (x, z); headings are radians about the vertical.
const BUS_COLOURS = [C.white, C.yellow, 0x9fc0c9];
export const vehicles = {
  vehicle(g, x, z, h) { return stand(g, shared('ifv', ifvModel), x, z, h); },
  bus(g, x, z, h) { const color = BUS_COLOURS[Math.abs(Math.round(x + z)) % 3]; return stand(g, shared('bus/' + color, k => busModel(k, color)), x, z, h); },
  // n people within about `spread` metres; crowds of one size share a model and are turned so no two look alike
  crowd(g, x, z, n, spread) { return stand(g, shared('crowd/' + n + '/' + spread, k => crowdModel(k, n, spread)), x, z, hash(91, Math.round(x), Math.round(z)) * TAU); },
  // `rows` rails 5 m apart running east-west, `n` mines on each
  mines(g, x, z, rows, n) { return stand(g, shared('mines/' + rows + '/' + n, k => minesModel(k, rows, n)), x, z); },
  mobileCrane(g, x, z, angle, y = 0) { return stand(g, shared('crane/' + angle, k => craneModel(k, angle)), x, z, 0, y); },
  // `load` is 'tilt' (a canvas-covered load bed) or 'canisters' (a launcher's reload vehicle with two spare rounds)
  truck(g, x, z, h, color = C.olive, load = 'tilt') { return stand(g, shared('truck/' + color + '/' + load, k => truckModel(k, color, load)), x, z, h); },
  tel(g, x, z, h) { return stand(g, shared('tel', telModel), x, z, h, PAD_TOP); },
  // The antenna turns with the watch clock (userData.spin, radians a second about its own axis); `phase` sets where in the turn it starts.
  radar(g, x, z, phase = 0) {
    stand(g, shared('radar/site', radarSiteModel), x, z);
    const mount = new THREE.Group(), head = kitMesh(shared('radar/head', radarHeadModel));
    mount.position.set(x, PAD_TOP + 3.4, z); mount.rotation.y = phase; head.userData.spin = .6; mount.add(head); g.add(mount);
    return head;
  },
  // Decoys come inflated or collapsed; each kind is built once.
  fighter(g, x, z, h, decoy = false, collapsed = false) {
    return stand(g, shared(decoy ? collapsed ? 'decoy/flat' : 'decoy' : 'fighter', k => decoy ? decoyModel(k, collapsed) : fighterModel(k)), x, z, h);
  },
  uav(g, x, z, h) { return stand(g, shared('uav', uavModel), x, z, h); },
  van(g, x, z, h) { return stand(g, shared('van', vanModel), x, z, h); },
  bowser(g, x, z, h) { return stand(g, shared('bowser', bowserModel), x, z, h); },
  trolley(g, x, z, h = 0) { const load = hash(92, Math.round(x), Math.round(z)) > .5 ? 1 : 0; return stand(g, shared('trolley/' + load, k => trolleyModel(k, load)), x, z, h); },
  tarp(g, x, z, l, w) { return drape(g, 'tarp/' + l + '/' + w, () => tarpSheet(l, w), M(C.tarp, .15, .5, {vertexColors: true, roughness: .9, hide: {SAR: true}}), x, z, 0); },
  // `top` is the height the net is held at. Left out, a net narrow enough to hang from a ship's mastheads is
  // rigged at 36 m, and anything wider stands on poles at 12 m: clear of parked vehicles even where the scene
  // measures from the water and the hardstand stands four metres above it.
  net(g, x, z, l, w, rot = 0, top = w > 80 ? 12 : 36) {
    const build = () => netSheet(l, w, top), key = 'net/' + l + '/' + w + '/' + top, look = {transparent: true, opacity: .94, roughness: 1};
    // the garnish is colour: a camera sees the mottle, a thermal imager sees one even, ambient sheet
    drape(g, key, build, M(NET, 0, .5, {...look, hide: {SAR: true, EO: true}}), x, z, rot);
    return drape(g, key, build, M(NET, 0, .5, {...look, vertexColors: true, hide: {SAR: true, IR: true}}), x, z, rot);
  },
  // `n` sets how thick the screen is laid; it covers about r metres either way from (x, z).
  smoke(g, x, z, r, n = 9) {
    const geometry = smokeGeometry(r, n), clock = new THREE.Object3D(), group = new THREE.Group();
    clock.userData.spin = 1;                                                        // the scene sets rotation.y = t * spin: this is the watch clock
    group.position.set(x, 0, z); group.add(clock);
    for (const mode of ['EO', 'IR']) {
      const mesh = new THREE.Mesh(geometry, smokeMaterial(mode));
      mesh.renderOrder = 5; mesh.frustumCulled = false; mesh.castShadow = false;
      mesh.onBeforeRender = () => { smokeClock.value = clock.rotation.y; };
      group.add(mesh);
    }
    g.add(group);
    return group;
  },
  cover(g, x, z, l, w, rot = 0) { return drape(g, 'cover/' + l + '/' + w, () => coverSheet(l, w), M(COVER, .1, .5, {vertexColors: true, roughness: .85, side: THREE.DoubleSide, hide: {SAR: true}}), x, z, rot); },
};

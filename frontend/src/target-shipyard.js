// The shipyard: the shapes every vessel in the target scenes is put together from, in metres. A model is
// built on a kit (target-core.js), so a whole ship is one mesh carrying its optical colour, radar return and
// infrared brightness on every vertex. x runs forward (bow at +L/2), y up from the waterline, z to starboard.
//
// What an analyst reads off a ship is its plan outline, the steps and shadows of its upperworks, and where
// the class's deck features lie along its length. So the hull is lofted from stations with flare, sheer and
// a raked stem, the upperworks are faceted blocks in tiers, and paint (deck markings, boot-topping, rust)
// is laid on as plates and shell decals a few centimetres proud of the steel.
import * as THREE from 'three';
import {kit, tone} from './target-core.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const balls = [new THREE.IcosahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 1)];
const domeShape = new THREE.SphereGeometry(1, 10, 4, 0, TAU, 0, Math.PI / 2);
const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3();
const u = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();

// A darker or lighter shade of a tone's colour with the same radar and infrared values: paint, not metal.
export function shade(paint, k) {
  const c = new THREE.Color(paint.color); c.multiplyScalar(k);
  return tone(c.getHex(), paint.sar, paint.ir);
}
// Paint laid on a surface: its own colour, the radar and infrared tones of what it is painted on.
export const painted = (color, on) => tone(color, on.sar, on.ir);

// A small seeded generator for weathering: the same ship is streaked the same way every time it is built.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

// Follow a deckhouse's sloping walls and clipped corners. The wall shows
// between the panes as mullions. A paler upper section picks up the sky.
function glaze(m, lo, hi, y, height, {glass, sill, h, aft = false}) {
  const centre = lo.reduce(([x, z], p) => [x + p[0] / lo.length, z + p[1] / lo.length], [0, 0]);
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length;
    const dx = lo[j][0] - lo[i][0], dz = lo[j][1] - lo[i][1], length = Math.hypot(dx, dz);
    if (aft ? dz > 0 : dz < 0) continue;
    const portion = dz ? 1 : Math.min(1, 9 / length);
    const start = !dz && (aft ? dx < 0 : dx > 0) ? 1 - portion : 0;
    const panes = Math.max(1, Math.round(portion * length / (1.55 * h)));
    // Interpolate along the two uprights at the window height, then across.
    const point = (along, rise) => {
      const f = (sill + rise * h) / height, t = start + along * portion;
      const coord = k => (lo[i][k] * (1 - f) + hi[i][k] * f) * (1 - t) + (lo[j][k] * (1 - f) + hi[j][k] * f) * t;
      return [coord(0) + .05 * dz / length, y + sill + rise * h, coord(1) - .05 * dx / length];
    };
    const sky = painted(dx && dz ? 0x809aa7 : 0x526e80, glass);
    for (let n = 0; n < panes; n++) {
      const a = (n + .075) / panes, b = (n + .925) / panes;
      const pane = (bottom, top, paint) => m.face(paint,
        [point(a, bottom), point(b, bottom), point(b, top), point(a, top)], [centre[0], y + sill, centre[1]]);
      pane(0, .72, glass);
      pane(.72, 1, sky);
    }
  }
}

export function yard() {
  const k = kit(), soups = new Map();
  const soup = paint => { const key = paint.color + ',' + paint.sar + ',' + paint.ir; let s = soups.get(key); if (!s) soups.set(key, s = {paint, p: [], n: []}); return s; };
  const m = {
    kit: k,
    // One triangle. Given vertex normals it is wound to face the way they point; without, it is flat.
    tri(paint, p, q, r, np, nq, nr) {
      u.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); v.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); w.crossVectors(u, v);
      const len = w.length(); if (len < 1e-7) return m;
      w.divideScalar(len);
      const s = soup(paint);
      if (np) {
        if (w.x * (np[0] + nq[0] + nr[0]) + w.y * (np[1] + nq[1] + nr[1]) + w.z * (np[2] + nq[2] + nr[2]) < 0) { [q, r] = [r, q]; [nq, nr] = [nr, nq]; }
        s.p.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]); s.n.push(np[0], np[1], np[2], nq[0], nq[1], nq[2], nr[0], nr[1], nr[2]);
      } else { s.p.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]); for (let i = 0; i < 3; i++) s.n.push(w.x, w.y, w.z); }
      return m;
    },
    quad(paint, p, q, r, t, n) { m.tri(paint, p, q, r, n?.[0], n?.[1], n?.[2]); return m.tri(paint, p, r, t, n?.[0], n?.[2], n?.[3]); },
    // A flat convex polygon that faces away from the point `from` (the middle of the solid it closes).
    face(paint, pts, from) {
      if (from) {
        u.set(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]); v.set(pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]); w.crossVectors(u, v);
        if (w.x * (pts[0][0] - from[0]) + w.y * (pts[0][1] - from[1]) + w.z * (pts[0][2] - from[2]) < 0) pts = pts.slice().reverse();
      }
      for (let i = 2; i < pts.length; i++) m.tri(paint, pts[0], pts[i - 1], pts[i]);
      return m;
    },
    box(x, z, l, wd, h, paint, y0 = 0, yaw = 0) { k.box(x, z, l, wd, h, paint, y0, yaw); return m; },
    // Paint or a thin fitting lying on a deck at height y: one upward face, no sides.
    plate(x, z, l, wd, paint, y, yaw = 0) {
      const c = Math.cos(yaw), s = Math.sin(yaw), P = (dx, dz) => [x + dx * c + dz * s, y, z - dx * s + dz * c];
      return m.face(paint, [P(-l / 2, -wd / 2), P(-l / 2, wd / 2), P(l / 2, wd / 2), P(l / 2, -wd / 2)], [x, y - 1, z]);
    },
    // A prism between two outlines of [x, z] corners at heights y0 and y1, roofed, open beneath.
    prism(lower, upper, y0, y1, paint, top = paint) {
      const n = lower.length, c = [0, (y0 + y1) / 2, 0];
      for (const p of lower) { c[0] += p[0] / n; c[2] += p[1] / n; }
      const lo = lower.map(p => [p[0], y0, p[1]]), hi = upper.map(p => [p[0], y1, p[1]]);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.face(paint, [lo[i], lo[j], hi[j], hi[i]], c); }
      return m.face(top, hi, c);
    },
    // A deckhouse: a rectangle from x0 (aft) to x1 (forward), half-width hw, whose top is drawn in by `a` aft,
    // `f` forward and `s` each side, with its corners cut by `cut`. Faceted warship structures are these.
    house(x0, x1, hw, y0, h, paint, {f = 0, a = 0, s = 0, cut = 0, top = paint, z = 0, glazing} = {}) {
      const outline = (xa, xb, r, c) => c > 0 ? [[xa, z - r + c], [xa + c, z - r], [xb - c, z - r], [xb, z - r + c], [xb, z + r - c], [xb - c, z + r], [xa + c, z + r], [xa, z + r - c]]
        : [[xa, z - r], [xb, z - r], [xb, z + r], [xa, z + r]];
      const r1 = Math.max(.05, hw - s);
      const lo = outline(x0, x1, hw, cut), hi = outline(x0 + a, x1 - f, r1, cut > 0 ? Math.min(cut, r1 * .6) : 0);
      if (glazing) glaze(m, lo, hi, y0, h, glazing);
      return m.prism(lo, hi, y0, y0 + h, paint, top);
    },
    // A round or many-sided bar between two points: masts, booms, barrels, pipes, spuds.
    tube(p, q, r, paint, n = 6, r2 = r) {
      u.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
      v.set(Math.abs(u.y) > .9 ? 1 : 0, Math.abs(u.y) > .9 ? 0 : 1, 0).cross(u).normalize(); w.crossVectors(u, v);
      const lo = [], hi = [], nor = [], smooth = n >= 8, ax = [u.x, u.y, u.z], e1 = [v.x, v.y, v.z], e2 = [w.x, w.y, w.z];
      for (let i = 0; i < n; i++) {
        const a = (i + .5) * TAU / n, c = Math.cos(a), s = Math.sin(a), d = [c * e1[0] + s * e2[0], c * e1[1] + s * e2[1], c * e1[2] + s * e2[2]];
        lo.push([p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r]); hi.push([q[0] + d[0] * r2, q[1] + d[1] * r2, q[2] + d[2] * r2]); nor.push(d);
      }
      const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (smooth) m.quad(paint, lo[i], lo[j], hi[j], hi[i], [nor[i], nor[j], nor[j], nor[i]]); else m.face(paint, [lo[i], lo[j], hi[j], hi[i]], mid);
      }
      if (r2 > .02) m.face(paint, hi, mid);
      if (r > .02 && ax[1] < .5) m.face(paint, lo, mid);
      return m;
    },
    post(x, z, r, h, paint, y0 = 0, n = 8, r2 = r) { return m.tube([x, y0, z], [x, y0 + h, z], r, paint, n, r2); },
    disc(x, z, r, paint, y, n = 18) {
      const pts = []; for (let i = 0; i < n; i++) { const a = i * TAU / n; pts.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); }
      return m.face(paint, pts, [x, y - 1, z]);
    },
    ring(x, z, r0, r1, paint, y, n = 24, a0 = 0, a1 = TAU) {
      for (let i = 0; i < n; i++) {
        const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
        m.face(paint, [[x + Math.cos(a) * r0, y, z + Math.sin(a) * r0], [x + Math.cos(b) * r0, y, z + Math.sin(b) * r0], [x + Math.cos(b) * r1, y, z + Math.sin(b) * r1], [x + Math.cos(a) * r1, y, z + Math.sin(a) * r1]], [x, y - 1, z]);
      }
      return m;
    },
    ball(x, y, z, r, paint, detail = 0, sy = 1) { k.part(balls[detail], paint, matrix.compose(at.set(x, y, z), turn.identity(), size.set(r, r * sy, r))); return m; },
    dome(x, z, r, paint, y0, sy = 1) { k.part(domeShape, paint, matrix.compose(at.set(x, y0, z), turn.identity(), size.set(r, r * sy, r))); return m; },
    get triangles() { let n = k.triangles; for (const s of soups.values()) n += s.p.length / 9; return n; },
    geometry() {
      for (const s of soups.values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3));
        k.part(g, s.paint); g.dispose();
      }
      soups.clear();
      return k.geometry();
    },
  };
  return m;
}

// ---- The hull. Stations from stern to bow give the half-breadth at the deck and at the waterline, the
// height of the deck (sheer, raised forecastle and poop) and how far the stem and stern overhang the
// waterline. The shell is smooth along its length and is painted in bands: antifouling below the water,
// boot-topping at it, the side above. Returns the functions the fittings are placed with.
//   L, B        length overall and beam: the deck outline measures exactly these
//   D           height of the deck above the water amidships
//   bow, stern  the share of the length over which the deck outline draws in at each end
//   bp, bq      fullness of the bow outline (1.6, 1 a fine entry; 2, .5 a round bluff bow)
//   tw          width of the transom as a share of the beam (0: a rounded or pointed stern)
//   rake, aftRake  overhang of the stem and of the stern beyond the waterline, metres
//   flare       how much finer the waterline is than the deck at the stem; tuck: the same at the stern
//   sheerF, sheerA  rise of the deck at the stem and the stern
//   raised      [{from, to, rise}] decks standing above the main deck (forecastle, poop)
//   bulwark     [{from, to, h}] solid bulwarks along the deck edge (from and to measured from the hull's own middle)
export function loft(model, form, paints) {
  const {L, B, D, shift = 0, bow = .22, bp = 1.7, bq = 1, stern = .1, tw = .8, sp = 2, sq = 1, rake = 0, aftRake = 0, flare = .3, fe = 1.4, tuck = .12, mid = .97,
    sheerF = 0, sheerA = 0, raised = [], bulwark = [], boot = .7, below = 1.6, curve = 1.5, count = 9, bowCount = 13, sternCount = 7} = form;
  // `shift` moves the whole hull along x (a hull that is not centred on the model's origin): the caller's x is the model's
  const sx = p => [p[0] + shift, p[1], p[2]];
  const m = shift ? {quad: (paint, a, b, c, d, n) => model.quad(paint, sx(a), sx(b), sx(c), sx(d), n), face: (paint, pts, from) => model.face(paint, pts.map(sx), from && sx(from))} : model;
  const half = B / 2, U = x => (L / 2 - x) / (bow * L), W = x => (x + L / 2) / (stern * L);
  const deckHalf = x => {
    let h = half; const a = U(x), b = W(x);
    if (a < 1) h *= Math.pow(1 - Math.pow(1 - Math.max(0, a), bp), bq);
    if (b < 1) h *= tw + (1 - tw) * Math.pow(1 - Math.pow(1 - Math.max(0, b), sp), sq);
    return Math.max(h, .12);
  };
  const waterHalf = x => {
    let h = deckHalf(x) * mid; const a = U(x), b = W(x);
    if (a < 1) h *= 1 - flare * Math.pow(1 - Math.max(0, a), fe);
    if (b < 1) h *= 1 - tuck * (1 - Math.max(0, b));
    return Math.max(h, .1);
  };
  const deckY = x => {
    let d = D + sheerF * Math.pow(Math.max(0, x / (L / 2)), 2.4) + sheerA * Math.pow(Math.max(0, -x / (L / 2)), 2.4);
    for (const r of raised) if (x >= r.from && x <= r.to) d += r.rise;
    return d;
  };
  const wallH = x => { let h = 0; for (const r of bulwark) if (x >= r.from && x <= r.to) h = Math.max(h, r.h); return h; };
  // a point on the shell at station x, at the share s of the deck's height (s < 0 is under water)
  const shell = (x, s, side) => {
    const a = U(x), b = W(x), d = deckY(x), wl = waterHalf(x), k = Math.min(1.3, 1 - s);
    const breadth = s <= 0 ? wl : wl + (deckHalf(x) - wl) * Math.pow(s, curve);
    return [x - (a < 1 ? rake * (1 - Math.max(0, a)) ** 2 * k : 0) + (b < 1 ? aftRake * (1 - Math.max(0, b)) ** 2 * k : 0), s * d, side * breadth];
  };
  // stations: close together where the outline turns at the ends, and a pair at every break in the deck
  const xs = [];
  for (let i = 0; i <= sternCount; i++) xs.push(-L / 2 + stern * L * (tw ? i / sternCount : (i / sternCount) ** 1.8));
  for (let i = 1; i < count; i++) xs.push(-L / 2 + stern * L + (L - (bow + stern) * L) * i / count);
  for (let i = 0; i <= bowCount; i++) xs.push(L / 2 - bow * L * (1 - i / bowCount) ** 1.7);
  for (const r of [...raised, ...bulwark]) for (const x of [r.from, r.to]) if (Math.abs(x) < L / 2 - .1) xs.push(x - .03, x + .03);
  xs.sort((a, b) => a - b);
  const st = xs.filter((x, i) => i === 0 || x - xs[i - 1] > .02);
  // The lower paint can extend just above the sea. Keep the original loft
  // stations and normals, including the taper around the bow and transom.
  const n = st.length, rows = st.map(x => {
    const d = deckY(x);
    return [-below / d, (form.antiRise ?? 0) / d, boot / d, .5, .8, 1];
  });
  const band = [paints.anti ?? paints.boot, paints.boot, paints.low ?? paints.side, paints.side, paints.side];
  for (const side of [-1, 1]) {
    const P = st.map((x, i) => rows[i].map(s => shell(x, s, side)));
    const N = P.map((col, i) => col.map((p, j) => {
      const a = P[Math.max(0, i - 1)][j], b = P[Math.min(n - 1, i + 1)][j], c = col[Math.max(0, j - 1)], d = col[Math.min(5, j + 1)];
      u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v.set(d[0] - c[0], d[1] - c[1], d[2] - c[2]); w.crossVectors(u, v).normalize();
      if (w.z * side < 0) w.negate();
      return [w.x, w.y, w.z];
    }));
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < 5; j++)
      m.quad(band[j], P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]);
    // bulwark: the shell carried up past the deck, capped, with an inner face
    for (let i = 0; i < n - 1; i++) {
      const h0 = wallH(st[i] + .001), h1 = wallH(st[i + 1] - .001);
      if (h0 < .05 || h1 < .05) continue;
      const a = P[i][5], b = P[i + 1][5], t = .28 * side;
      const a1 = [a[0], a[1] + h0, a[2]], b1 = [b[0], b[1] + h1, b[2]], a2 = [a[0], a[1] + h0, a[2] - t], b2 = [b[0], b[1] + h1, b[2] - t];
      m.quad(paints.side, a, b, b1, a1, [N[i][5], N[i + 1][5], N[i + 1][5], N[i][5]]);
      m.face(paints.side, [a1, b1, b2, a2], [a[0], a[1], a[2]]);
      m.face(paints.inner ?? paints.side, [a2, b2, [b[0], b[1], b[2] - t], [a[0], a[1], a[2] - t]], [a[0], a[1] + 1, a[2] + t * 4]);
    }
  }
  // the deck, a strip between the sheer lines; a break between two decks is a bulkhead
  for (let i = 0; i < n - 1; i++) {
    const a = deckY(st[i]), b = deckY(st[i + 1]), wa = deckHalf(st[i]), wb = deckHalf(st[i + 1]);
    m.face(Math.abs(a - b) > .6 ? paints.bulkhead ?? paints.side : paints.deck, [[st[i], a, -wa], [st[i], a, wa], [st[i + 1], b, wb], [st[i + 1], b, -wb]], [st[i], a - 3, 0]);
  }
  // close the transom and the stem bar, band by band, and carry any bulwark round them
  for (const [i, out] of [[0, -1], [n - 1, 1]]) {
    const x = st[i], col = [-1, 1].map(side => rows[i].map(s => shell(x, s, side))), h = wallH(x + (i ? -.01 : .01));
    for (let j = 0; j < 5; j++) m.face(band[j], [col[0][j], col[1][j], col[1][j + 1], col[0][j + 1]], [x - out * 2, 1, 0]);
    if (h > .05) {
      const a = col[0][5], b = col[1][5], t = .28 * out;
      m.face(paints.side, [a, b, [b[0], b[1] + h, b[2]], [a[0], a[1] + h, a[2]]], [x - out * 2, a[1], 0]);
      m.face(paints.side, [[a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], [b[0] - t, b[1] + h, b[2]], [a[0] - t, a[1] + h, a[2]]], [x, a[1], 0]);
      m.face(paints.inner ?? paints.side, [[a[0] - t, a[1], a[2]], [b[0] - t, b[1], b[2]], [b[0] - t, b[1] + h, b[2]], [a[0] - t, a[1] + h, a[2]]], [x, a[1], 0]);
    }
  }
  const api = {
    L, B, deckY: x => deckY(x - shift), half: x => deckHalf(x - shift), shell: (x, s, side) => sx(shell(x - shift, s, side)),
    // Paint on the side of the hull between two stations and two heights above the water, one side (-1 port, 1 starboard).
    decal(paint, x0, x1, y0, y1, side, proud = .06) {
      x0 -= shift; x1 -= shift;
      const steps = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 6)), tall = Math.abs(y1 - y0) > 2.5 ? 3 : 1;
      const pt = (x, y) => { const p = shell(x, clamp(y / deckY(x), -.2, 1), side); return [p[0], p[1], p[2] + side * proud]; };
      for (let i = 0; i < steps; i++) for (let j = 0; j < tall; j++) {
        const xa = x0 + (x1 - x0) * i / steps, xb = x0 + (x1 - x0) * (i + 1) / steps, ya = y0 + (y1 - y0) * j / tall, yb = y0 + (y1 - y0) * (j + 1) / tall;
        m.face(paint, [pt(xa, ya), pt(xb, ya), pt(xb, yb), pt(xa, yb)], [xa, ya, 0]);
      }
      return api;
    },
    // Paint or plating over a stretch of the deck from x0 to x1, held `inset` inside the deck edge and inside |z| <= limit.
    patch(paint, x0, x1, {inset = 0, lift = .05, limit = Infinity} = {}) {
      x0 -= shift; x1 -= shift;
      const steps = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 5));
      for (let i = 0; i < steps; i++) {
        const xa = x0 + (x1 - x0) * i / steps, xb = x0 + (x1 - x0) * (i + 1) / steps, wa = Math.min(limit, deckHalf(xa) - inset), wb = Math.min(limit, deckHalf(xb) - inset), ya = deckY(xa) + lift, yb = deckY(xb) + lift;
        m.face(paint, [[xa, ya, -wa], [xa, ya, wa], [xb, yb, wb], [xb, yb, -wb]], [xa, ya - 3, 0]);
      }
      return api;
    },
    // A painted line or waterway along both deck edges, `inset` from the edge and `width` wide.
    edge(paint, x0, x1, inset, width, lift = .07) {
      x0 -= shift; x1 -= shift;
      const steps = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 5));
      for (let i = 0; i < steps; i++) for (const side of [-1, 1]) {
        const xa = x0 + (x1 - x0) * i / steps, xb = x0 + (x1 - x0) * (i + 1) / steps, wa = deckHalf(xa) - inset, wb = deckHalf(xb) - inset, ya = deckY(xa) + lift, yb = deckY(xb) + lift;
        m.face(paint, [[xa, ya, side * wa], [xb, yb, side * wb], [xb, yb, side * (wb - width)], [xa, ya, side * (wa - width)]], [xa, ya - 3, 0]);
      }
      return api;
    },
    // Wear on the deck: patches of plating a little darker or lighter than the paint round them, seeded, kept `inset` inside the edge.
    wear(paint, rnd, count, {x0 = shift - L / 2 + 4, x1 = shift + L / 2 - 8, inset = 1.2, size = [2, 7], lift = .03} = {}) {
      for (let i = 0; i < count; i++) {
        const x = x0 + rnd() * (x1 - x0), l = size[0] + rnd() * (size[1] - size[0]), wide = 1 + rnd() * 2.2, room = deckHalf(x - shift) - inset - wide / 2;
        if (room > 0) model.plate(x, (rnd() * 2 - 1) * room, Math.min(l, 2 * (deckHalf(x - shift))), wide, shade(paint, .82 + rnd() * .34), deckY(x - shift) + lift);
      }
      return api;
    },
    // Rust and run-off: narrow streaks from the deck edge (or from height `from`) down the side, seeded.
    streaks(paint, rnd, count, {x0 = shift - L / 2 + 3, x1 = shift + L / 2 - 6, len = [.25, .7], width = [.25, .7], from = 1} = {}) {
      for (let i = 0; i < count; i++) {
        const x = x0 + rnd() * (x1 - x0), side = rnd() < .5 ? -1 : 1, d = deckY(x - shift), wide = width[0] + rnd() * (width[1] - width[0]), top = d * from, drop = d * (len[0] + rnd() * (len[1] - len[0]));
        api.decal(paint, x - wide / 2, x + wide / 2, top, Math.max(.2, top - drop), side);
      }
      return api;
    },
  };
  return api;
}

// ---- Fittings shared between classes. Each takes the model, a place on deck (x forward, z to starboard, y0 the deck) and tones.

// A turreted gun: a faceted house with the barrel trained forward (or aft with dir = -1).
export function gun(m, x, z, y0, paint, {l = 5.2, w = 4, h = 2.6, barrel = 7, dir = 1, dark = shade(paint, .45)} = {}) {
  m.post(x, z, w * .46, .5, dark, y0, 12);
  m.house(x - l / 2, x + l / 2, w / 2, y0 + .5, h, paint, {f: dir > 0 ? l * .32 : l * .12, a: dir > 0 ? l * .12 : l * .32, s: w * .14, cut: w * .18});
  m.tube([x + dir * l * .2, y0 + .5 + h * .55, z], [x + dir * (l * .2 + barrel), y0 + .5 + h * .55 + barrel * .05, z], .28, dark, 6, .2);
}
// A close-in weapon: drum mount, gun and its radar dome.
export function ciws(m, x, z, y0, paint, dir = 1) {
  const dark = shade(paint, .5);
  m.post(x, z, 1.25, 1.1, paint, y0, 10); m.house(x - 1, x + 1, .9, y0 + 1.1, 1.5, paint, {s: .2, f: .3, a: .3});
  m.tube([x + dir * .6, y0 + 1.9, z], [x + dir * 3.2, y0 + 2.05, z], .3, dark, 6); m.dome(x - dir * .3, z, .6, tone(0xd8dcdc, paint.sar, paint.ir), y0 + 2.6);
}
// A field of vertical-launch cells: a dark frame with a lid on every cell, nx along the ship by nz across.
export function cells(m, x, z, y0, nx, nz, {pitch = 1.42, frame = tone(0x2b2f33, .9, .5), lid = tone(0x4d5359, .9, .5), h = .45} = {}) {
  const l = nx * pitch + .8, w = nz * pitch + .8;
  m.box(x, z, l, w, h, frame, y0);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
    m.plate(x + (i - (nx - 1) / 2) * pitch, z + (j - (nz - 1) / 2) * pitch, pitch * .7, pitch * .7, (i + j) % 7 === 3 ? shade(lid, .86) : lid, y0 + h + .04);
  // the gap down the middle of the block where the two halves of the launcher meet
  if (nz % 2 === 0) m.plate(x, z, l - .8, .22, shade(frame, .7), y0 + h + .05);
  return {l, w};
}
// A funnel: raked, faceted, with a black cap and the hot uptakes showing in infrared.
export function funnel(m, x, z, y0, l, w, h, paint, {rake = .12, cap = tone(0x1c1d1f, .9, .95), hot = tone(0x2a2422, .9, .98), band, taper = .14, cut = .25} = {}) {
  const top = y0 + h, back = h * rake;
  m.house(x - l / 2, x + l / 2, w / 2, y0, h, paint, {f: l * taper + back, a: l * taper - back, s: w * taper, cut: w * cut});
  if (band) m.house(x - l / 2 + (l * taper - back) * .55 - .08, x + l / 2 - (l * taper + back) * .55 + .08, w / 2 - w * taper * .55 + .08, y0 + h * .55, h * .2, band, {f: (l * taper + back) * .2, a: (l * taper - back) * .2, s: w * taper * .2, cut: w * cut});
  const cl = l * (1 - 2 * taper), cw = w * (1 - 2 * taper);
  m.house(x - back - cl / 2 - .1, x - back + cl / 2 + .1, cw / 2 + .1, top, .7, cap, {cut: cw * cut});
  m.plate(x - back, z, cl * .7, cw * .6, hot, top + .74);
  return top + .7;
}
// A lattice mast drawn as its legs, a platform and a yard; `h` high from y0.
export function latticeMast(m, x, z, y0, h, paint, {spread = 1.6, yard = 6} = {}) {
  for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) m.tube([x + dx * spread, y0, z + dz * spread], [x + dx * .3, y0 + h, z + dz * .3], .16, paint, 4);
  for (const f of [.35, .65]) { const r = spread * (1 - f) + .3 * f + .15; m.box(x, z, r * 2, r * 2, .14, paint, y0 + h * f); }
  m.box(x, z, 1.6, 1.6, .25, paint, y0 + h); m.tube([x, y0 + h * .82, z - yard / 2], [x, y0 + h * .82, z + yard / 2], .1, paint, 4);
  m.post(x, z, .09, h * .28, paint, y0 + h, 4);
}
// A pole mast with a yard and a radar bar.
export function poleMast(m, x, z, y0, h, paint, {yard = 4, r = .28, scanner = 2.4} = {}) {
  m.post(x, z, r, h, paint, y0, 6, r * .5);
  if (yard) m.tube([x, y0 + h * .78, z - yard / 2], [x, y0 + h * .78, z + yard / 2], .08, paint, 4);
  if (scanner) m.box(x + .3, z, .3, scanner, .35, paint, y0 + h * .55);
}
// A slewing deck crane: pedestal, machinery house and a jib trained to `bearing` (0 forward, 90 to starboard) and topped up `lift` radians.
export function deckCrane(m, x, z, y0, post, jib, bearing, paint, {lift = .35, r = 1, cab = 3, hook = true, dark = shade(paint, .55)} = {}) {
  const a = bearing * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), top = y0 + post;
  m.post(x, z, r, post, paint, y0, 10, r * .85);
  m.box(x - c * cab * .15, z - s * cab * .15, cab * 1.25, cab, cab * .8, paint, top, -a);
  const foot = [x + c * cab * .45, top + cab * .4, z + s * cab * .45], run = Math.cos(lift) * jib, head = [foot[0] + c * run, foot[1] + Math.sin(lift) * jib, foot[2] + s * run];
  m.tube(foot, head, jib > 18 ? .7 : .5, paint, 4, jib > 18 ? .4 : .3);
  if (hook) { m.tube(head, [head[0], Math.max(y0 + 2.5, head[1] - Math.sin(lift) * jib - cab * .2), head[2]], .07, dark, 3); m.box(head[0], head[2], .8, .8, .9, dark, Math.max(y0 + 1.6, head[1] - Math.sin(lift) * jib - cab * .2 - .9)); }
  // the topping wires from the house top to the jib head
  m.tube([x - c * cab * .5, top + cab * .8 + 1.6, z - s * cab * .5], head, .06, dark, 3); m.post(x - c * cab * .5, z - s * cab * .5, .18, 1.6, paint, top + cab * .8, 4);
  return head;
}
// A ship's boat on its chocks: a pointed hull with a canopy.
export function boat(m, x, z, y0, l, paint, {yaw = 0, cover = shade(paint, .8), beam = l * .34} = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c], h = beam * .6;
  const o = [[-l / 2, -beam * .4], [l * .2, -beam / 2], [l / 2, 0], [l * .2, beam / 2], [-l / 2, beam * .4]].map(p => P(...p));
  const t = [[-l * .46, -beam * .32], [l * .15, -beam * .4], [l * .4, 0], [l * .15, beam * .4], [-l * .46, beam * .32]].map(p => P(...p));
  m.prism(o.map(p => [x + (p[0] - x) * .8, z + (p[1] - z) * .55]), o, y0, y0 + h * .55, paint);
  m.prism(o, t, y0 + h * .55, y0 + h, cover);
}
// A helicopter spotted on deck, nose forward: fuselage, tail boom, tail rotor and a four-bladed main rotor.
export function helicopter(m, x, z, y0, {paint = tone(0x6b757c, .8, .7), yaw = 0, k = .82} = {}) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (dx, dy, dz) => [x + k * (dx * c + dz * s), y0 + k * dy, z + k * (-dx * s + dz * c)], dark = tone(0x202326, .5, .55);
  const O = pts => pts.map(([dx, dz]) => { const p = P(dx, 0, dz); return [p[0], p[2]]; }), at = (dx, dz) => { const p = P(dx, 0, dz); return [p[0], p[2]]; };
  m.prism(O([[-3.2, -.9], [2.6, -1.1], [5.2, -.5], [5.2, .5], [2.6, 1.1], [-3.2, .9]]), O([[-3, -.7], [2.2, -.9], [3.9, -.4], [3.9, .4], [2.2, .9], [-3, .7]]), y0 + k * .6, y0 + k * 2.9, paint);
  m.tube(P(-3, 2.1, 0), P(-8.6, 2.6, 0), .5 * k, paint, 5, .26 * k); m.tube(P(-8.4, 2.3, 0), P(-9.3, 4.6, 0), .3 * k, paint, 4, .18 * k);
  m.tube(P(-8.2, 2.5, -1.6), P(-8.2, 2.5, 1.6), .12, paint, 4);
  m.tube(P(.2, 2.9, 0), P(.2, 3.7, 0), .32 * k, dark, 5);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; m.tube(P(.2, 3.72, 0), P(.2 + Math.cos(a) * 7.2, 3.75, Math.sin(a) * 7.2), .19, dark, 3); }
  for (const dz of [-1.3, 1.3]) m.box(...at(1.2, dz), .8 * k, .4 * k, .6 * k, dark, y0, yaw);
  m.box(...at(-7.6, 0), .5 * k, .3 * k, .5 * k, dark, y0, yaw);
}
// A landing spot: the circle, the athwartships line and the aiming point, painted on a flight deck.
export function landingSpot(m, x, z, r, y, paint, {line = .45, cross = true} = {}) {
  m.ring(x, z, r - line, r, paint, y, 28);
  if (cross) { m.plate(x, z, line, r * 1.5, paint, y); m.plate(x + r * .2, z, r * .9, line, paint, y); }
}
// A pair of kingposts joined by a cross-tree, with cargo booms topped fore and aft: a goalpost mast.
export function kingposts(m, x, y0, h, spread, paint, {booms = [1, -1], boom = 14, r = .55, lift = .5} = {}) {
  for (const z of [-spread, spread]) m.post(x, z, r, h, paint, y0, 8, r * .8);
  m.box(x, 0, 1.2, spread * 2 + 1.4, 1.1, paint, y0 + h - 1.1); m.post(x, 0, .22, 4.5, paint, y0 + h, 4);
  for (const dir of booms) for (const z of [-spread, spread])
    m.tube([x + dir * .7, y0 + 1.6, z], [x + dir * (.7 + boom * Math.cos(lift)), y0 + 1.6 + boom * Math.sin(lift), z * .5], .24, paint, 5, .16);
}
// A canvas awning rigged on stanchions over a stretch of deck: a ridge with the sides let down.
export function awning(m, x, z, l, w, y, paint = tone(0xcfcab8, .3, .5)) {
  const ridge = y + 2.6, eave = y + 1.7, n = Math.max(2, Math.round(l / 18)), pole = shade(paint, .6);
  for (let i = 0; i < n; i++) {
    const x0 = x - l / 2 + i * l / n + .15, x1 = x - l / 2 + (i + 1) * l / n - .15, tint = i % 2 ? shade(paint, .94) : paint;
    // each panel is drawn with an underside as well: it is the underside that throws the awning's shadow on the deck
    for (const s of [-1, 1]) for (const from of [y - 5, y + 50]) m.face(tint, [[x0, ridge, z], [x1, ridge, z], [x1, eave, z + s * w / 2], [x0, eave, z + s * w / 2]], [x, from, z]);
  }
  for (let i = 0; i <= n; i++) for (const s of [-1, 0, 1]) m.post(x - l / 2 + i * l / n, z + s * w / 2 * .98, .12, (s ? eave : ridge) - y, pole, y, 4);
}
// A twenty- or forty-foot container.
export const container = (m, x, z, y0, paint, long = true, yaw = 0) => m.box(x, z, long ? 12.2 : 6.1, 2.44, 2.6, paint, y0, yaw);
// A thin wall standing on a deck between two points: breakwaters, coamings, screens.
export function wall(m, x0, z0, x1, z1, h, paint, y0, t = .2) {
  const dx = x1 - x0, dz = z1 - z0;
  return m.box((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(dx, dz), t, h, paint, y0, Math.atan2(-dz, dx));
}
// A row of white life-raft canisters along x.
export function rafts(m, x, z, y0, n, paint = tone(0xe6e8e4, .8, .5)) {
  for (let i = 0; i < n; i++) m.tube([x + i * 1.5 - .55, y0 + .45, z], [x + i * 1.5 + .55, y0 + .45, z], .38, paint, 6);
}
// A dark band of windows round a house from x0 to x1 at half-width hw: across the front, and back along both sides.
export function windows(m, x0, x1, hw, y, paint, {h = .9, front = true, aft = false, z = 0} = {}) {
  if (front) m.box(x1 + .04, z, .12, hw * 2 - .8, h, paint, y);
  if (aft) m.box(x0 - .04, z, .12, hw * 2 - .8, h, paint, y);
  for (const s of [-1, 1]) m.box((x0 + x1) / 2, z + s * (hw + .04), x1 - x0 - .8, .12, h, paint, y);
}

// ---- A submarine's pressure hull. Afloat, only what stands above the water is drawn: a rounded back that
// measures the full length and beam at the waterline, highest amidships and running awash toward the tail.
// `dock` draws the whole body of revolution for a boat out of the water: the origin stays where the waterline
// was, and the lowest point of the model is the keel (the dock's own blocks go under that).
// Returns top(x), the height of the hull's back, and surface(x, z), the height of the plating off the centreline.
export function pressureHull(m, {L, B, fb, nose = .1, tail = .36, dock = false}, paints) {
  const R = B / 2, dry = dock, seg = dry ? 20 : 8, axis = fb - R;     // twenty sides put a vertex on the keel, the crown and each beam end
  const radius = x => {
    const a = (L / 2 - x) / (nose * L), b = (x + L / 2) / (tail * L); let r = R;
    if (a < 1) r *= Math.sqrt(1 - Math.pow(1 - Math.max(0, a), 2.2));
    if (b < 1) r *= .04 + .96 * (1 - Math.pow(1 - Math.max(0, b), 1.35));
    return Math.max(r, .06);
  };
  const crown = x => fb * Math.pow(radius(x) / R, 1.25);
  const top = x => dry ? axis + radius(x) : crown(x);
  const surface = (x, z) => { const r = radius(x), k = Math.sqrt(Math.max(0, 1 - (z / r) ** 2)); return dry ? axis + r * k : crown(x) * k; };
  const xs = [];
  for (let i = 0; i <= 9; i++) xs.push(-L / 2 + tail * L * (i / 9) ** 1.3);
  for (let i = 1; i < 6; i++) xs.push(-L / 2 + tail * L + (1 - nose - tail) * L * i / 6);
  for (let i = 0; i <= 9; i++) xs.push(L / 2 - nose * L * (1 - i / 9) ** 1.8);
  const ring = x => {
    const r = radius(x), pts = [];
    if (dry) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pts.push([x, axis + r * Math.sin(a), r * Math.cos(a)]); }
    else { pts.push([x, -1.4, r]); for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI; pts.push([x, crown(x) * Math.sin(a), r * Math.cos(a)]); } pts.push([x, -1.4, -r]); }
    return pts;
  };
  const P = xs.map(ring), n = xs.length, rows = P[0].length;
  const N = P.map((col, i) => col.map((p, j) => {
    const a = P[Math.max(0, i - 1)][j], b = P[Math.min(n - 1, i + 1)][j], c = col[dry ? (j + rows - 2) % (rows - 1) : Math.max(0, j - 1)], d = col[dry ? (j + 1) % (rows - 1) : Math.min(rows - 1, j + 1)];
    u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); v.set(d[0] - c[0], d[1] - c[1], d[2] - c[2]); w.crossVectors(u, v).normalize();
    const cy = dry ? axis : -R;
    if (w.y * (p[1] - cy) + w.z * p[2] < 0) w.negate();
    return [w.x, w.y, w.z];
  }));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rows - 1; j++) {
    const y = (P[i][j][1] + P[i][j + 1][1] + P[i + 1][j][1] + P[i + 1][j + 1][1]) / 4;
    const paint = dry ? (y < -.7 ? paints.anti : y < .5 ? paints.line : paints.hull) : y < .5 ? paints.line : paints.hull;
    m.quad(paint, P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], [N[i][j], N[i + 1][j], N[i + 1][j + 1], N[i][j + 1]]);
  }
  return {top, surface, radius, R, axis, keel: axis - R};
}
// A raised structure faired onto a rounded hull from x0 to x1: half-width hw(x), height h(x) above the hull's back.
// Missile decks and casings are these; a narrow low one is the walkway along a submarine's back.
export function fairing(m, hull, x0, x1, hw, h, paint, top = paint, steps = 10) {
  const sec = i => { const x = x0 + (x1 - x0) * i / steps, r = Math.min(hw(x), hull.radius(x) * .96), t = hull.top(x) + h(x); return [[x, hull.surface(x, r * 1.12) - .05, -r * 1.12], [x, t, -r * .86], [x, t, r * .86], [x, hull.surface(x, r * 1.12) - .05, r * 1.12]]; };
  for (let i = 0; i < steps; i++) {
    const a = sec(i), b = sec(i + 1), c = [a[0][0], a[0][1] - 1, 0];
    m.face(paint, [a[0], b[0], b[1], a[1]], c); m.face(top, [a[1], b[1], b[2], a[2]], c); m.face(paint, [a[2], b[2], b[3], a[3]], c);
  }
  const a = sec(0), b = sec(steps);
  m.face(paint, a, [a[0][0] + 1, a[0][1], 0]); m.face(paint, b, [b[0][0] - 1, b[0][1], 0]);
}

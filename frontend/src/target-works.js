// Buildings and site works ashore, in metres: everything man-made and fixed at a shore installation.
// A site is drawn as a `draft`: every shed, crane, tank, fence and painted line of it is merged into one
// mesh that carries all three sensor tones, so a whole base costs a handful of draw calls. Stains,
// rubber and wheel tracks, which must let the ground show through, are a few thin transparent layers.
// The five things the scenes have always called (`building`, `pad`, `dome`, `plant`, `staging`) keep
// their arguments; they are now built from the same parts.
import * as THREE from 'three';
import {M, SURFACE, look, kit, kitMesh, tone, unitBox} from './target-core.js';

// ---- Tones. Colour, radar return, infrared brightness. Sheet steel and lattice are bright on radar,
// smooth concrete and asphalt dark; asphalt and metal roofing hold the day's heat. Paint means nothing
// to radar, so a marking carries the radar tone of the surface it is painted on.
export const P = {
  concrete: tone(0x9a9b97, .16, .56), fresh: tone(0xbcbbb2, .16, .54), old: tone(0x878985, .16, .58), tarmac: tone(0x4f5356, .1, .66), patch: tone(0x3f4346, .1, .68),
  joint: tone(0x7d7f7c, .16, .56), kerb: tone(0xb4b3ab, .3, .55), gravel: tone(0xa39c8b, .3, .55),
  wall: tone(0xb9b5a8, .7, .55), cream: tone(0xcfc8b4, .7, .54), render: tone(0xa9a59a, .7, .55), brick: tone(0x9c7f6c, .65, .56),
  roofBlue: tone(0x5d83a6, .92, .7), roofGrey: tone(0xaeb4b9, .94, .72), roofRed: tone(0x9a5646, .6, .64), roofGreen: tone(0x5e7d6a, .92, .68), roofFlat: tone(0x8d8a80, .45, .62),
  roofDark: tone(0x4d555c, .9, .7), glass: tone(0x2d3f4b, .5, .42), door: tone(0x7b8288, .9, .6), void: tone(0x16181a, .12, .4),
  steel: tone(0x8a9096, .95, .58), galv: tone(0xb9bec2, .95, .6), dark: tone(0x33373b, .7, .5), black: tone(0x1b1c1e, .5, .5), rubber: tone(0x1d1e20, .25, .55),
  white: tone(0xe7e8e3, .9, .5), tank: tone(0xe2e3de, .95, .5), red: tone(0xb5382c, .9, .55), green: tone(0x2f7d4f, .9, .55), orange: tone(0xd9661f, .9, .55),
  crane: tone(0xb8bcbb, .98, .58), craneRed: tone(0xb64a30, .98, .58), plant: tone(0xe0a21c, .95, .62), hot: tone(0x3a3d40, .9, .96),
  earth: tone(0x8c7f63, .5, .5), spoil: tone(0x7a6c52, .45, .5), turned: tone(0x4a3f30, .2, .45), coral: tone(0xe9e1c8, .34, .52), graded: tone(0xddd3b6, .3, .54),
  sandbag: tone(0xb8a983, .4, .52), timber: tone(0x8a6c48, .35, .52), pipe: tone(0x9aa3a8, .9, .55), cable: tone(0x26282a, .6, .5), court: tone(0x4f8a6a, .2, .58), lawn: tone(0x64794c, .38, .5), track: tone(0xa85a44, .2, .6),
  rock: tone(0x6e6b63, .55, .55), rockLight: tone(0x8b877c, .55, .55), rockDark: tone(0x57544d, .55, .55),
};
// A painted marking on a surface: the paint's colour, the surface's radar tone, a little cooler in infrared.
// (The ground carries a texture that darkens it a little and paint does not, hence the factor: without it paint would show on radar.)
export const paint = (color, on = P.concrete) => tone(color, on.sar * .92, on.ir - .1);
const WHITE = 0xe9eae4, YELLOW = 0xd8a820, REDPAINT = 0xb8402f;
const shade = (t, k) => { const c = new THREE.Color(t.color).multiplyScalar(k); return tone(c.getHex(), t.sar, t.ir, t.surface); };
// The same paint on profiled sheet: the walls of sheds and hangars, which would otherwise read as rendered brick.
const clad = t => tone(t.color, t.sar, t.ir, SURFACE.sheet);
// A repeatable number in 0..1 from two integers: weathering and clutter must not change between replays.
export function hash(a, b = 0) {
  let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// ---- Unit shapes, not indexed, so the kit copies them without converting each time.
const plain = g => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
const BOX = unitBox.toNonIndexed(), TUBE = new THREE.CylinderGeometry(1, 1, 1, 16).toNonIndexed(), POLE = new THREE.CylinderGeometry(1, 1, 1, 6).toNonIndexed();
const QUAD = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).toNonIndexed(), ROUND = new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2).toNonIndexed();
const PATCH = new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2).toNonIndexed();
const CONE = new THREE.ConeGeometry(1, 1, 16).translate(0, .5, 0).toNonIndexed(), BALL = new THREE.SphereGeometry(1, 18, 12).toNonIndexed();
const HOOP = new THREE.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2).toNonIndexed();
// A convex solid from loose triangles: each is turned to face away from the middle, so no part is built inside out.
function convex(triangles) {
  const c = [0, 0, 0], all = triangles.flat(), position = [];
  for (const p of all) for (let i = 0; i < 3; i++) c[i] += p[i] / all.length;
  for (let [p, q, r] of triangles) {
    const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (Math.hypot(...n) < 1e-9) continue;
    const out = n[0] * ((p[0] + q[0] + r[0]) / 3 - c[0]) + n[1] * ((p[1] + q[1] + r[1]) / 3 - c[1]) + n[2] * ((p[2] + q[2] + r[2]) / 3 - c[2]);
    if (out < 0) [q, r] = [r, q];
    position.push(...p, ...q, ...r);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  return plain(g);
}
// A unit block whose top is smaller than its base: a berm, a mound, a hipped or (top width 0) a gabled roof.
const tapers = new Map();
function taper(topL, topW, shiftX = 0, shiftZ = 0) {
  const key = [topL, topW, shiftX, shiftZ].map(v => v.toFixed(3)).join();
  if (!tapers.has(key)) {
    const b = [[-.5, 0, -.5], [-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5]], t = b.map(([x, , z]) => [x * topL + shiftX, 1, z * topW + shiftZ]), tri = [];
    const quad = (p, q, r, s) => tri.push([p, q, r], [p, r, s]);
    quad(...b); quad(...t); for (let i = 0; i < 4; i++) quad(b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i]);
    tapers.set(key, convex(tri));
  }
  return tapers.get(key);
}
// A barrel vault lying along x: 1 long, 1 wide, 1 high.
const VAULT = (() => {
  const n = 10, tri = [], at = (x, i) => [x, Math.sin(i / n * Math.PI), .5 * Math.cos(i / n * Math.PI)];
  for (let i = 0; i < n; i++) {
    tri.push([at(-.5, i), at(-.5, i + 1), at(.5, i + 1)], [at(-.5, i), at(.5, i + 1), at(.5, i)]);
    for (const x of [-.5, .5]) tri.push([[x, 0, 0], at(x, i), at(x, i + 1)]);
  }
  return convex(tri);
})();
// Block figures for painted numbers: the lit bars of a seven-segment figure, top, upper right, lower right, bottom, lower left, upper left, middle.
const FIGURES = {0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd', L: 'fed', R: 'abfge', C: 'afed', H: 'fbgec', A: 'abcefg', P: 'abfge', E: 'afged'};

// An outline with every side moved inward by `by` metres: where a seawall crest or a perimeter road runs inside a shore.
export function inset(points, by) {
  const n = points.length; let area = 0;
  for (let i = 0; i < n; i++) { const [x0, z0] = points[i], [x1, z1] = points[(i + 1) % n]; area += x0 * z1 - x1 * z0; }
  const side = Math.sign(area) || 1, normal = i => { const [x0, z0] = points[i], [x1, z1] = points[(i + 1) % n], l = Math.hypot(x1 - x0, z1 - z0); return [-(z1 - z0) / l * side, (x1 - x0) / l * side]; };
  return points.map(([x, z], i) => { const a = normal((i + n - 1) % n), b = normal(i), k = by / Math.max(.2, 1 + a[0] * b[0] + a[1] * b[1]); return [x + (a[0] + b[0]) * k, z + (a[1] + b[1]) * k]; });
}

// Record the local frame at the instant a load is drawn. Keep these
// placements on the existing kit, without creating scene objects for
// several hundred boxes or changing the geometry of the original lens.
export function recordFreight(d) {
  const loads=[], colours=new Map();
  d.freight=(id,x,y,z,first,{color,sar,ir})=>{
    const [px,pz]=d.where(x,z), [fx,fz]=d.where(x+1,z);
    const key=color+'/'+sar+'/'+ir;
    if (!colours.has(key)) colours.set(key,
      [...new THREE.Color(color).toArray(),sar,ir].map(n=>Math.round(n*255)));
    loads.push({id,x:px,y:d.level+y,z:pz,yaw:Math.atan2(pz-fz,fx-px),
      // Group whole stacks by their centre so no LOD boundary can cut a box.
      cell:Math.floor(px/40)*65536+Math.floor(pz/40),
      faces:[first,d.kit.triangles],paint:colours.get(key)});
  };
  return loads;
}

const up = new THREE.Vector3(0, 1, 0);
// ---- A draft of a site. Places are (x east, z south) on the ground the draft will stand on; `y0` is height above it.
// `yaw` turns a part anticlockwise seen from above, as a mesh's rotation.y does.
// With `patina`, every stain but rubber is one mesh and one draw (see patina below).
// `settle` (settlement.js) carries each part drawn to where its block of the yard stands on the real ground.
export function draft({lights, patina: joined = false, settle = null} = {}, batch = {}) {
  const frame = new THREE.Matrix4(), stack = [], local = new THREE.Matrix4(), world = new THREE.Matrix4();
  const q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const {layers = new Map(), runwayPaint = [], towerShafts = []} = batch;
  const claims = [];
  const squares = new Map(), SQUARE = 96, NEAR = 30;
  let turned = 0, held = null;
  const OPEN = {map: (x, z) => [x, z], matrix: new THREE.Matrix4(), yaw: 0};
  // The block a point of the site belongs to; the one in force inside a frame. Null: it stands in none and is not built.
  const block = (x, z) => held || settle.at(x, z);
  const d = {
    kit: batch.kit ?? kit(), claims,
    // Neighbouring works on the same datum can share one draw and stain
    // layers while retaining their own coordinates and lot reservations.
    // Finish the parent once after drawing all of its districts.
    district() {
      return draft({lights, patina: joined, settle}, {kit:d.kit, layers, runwayPaint, towerShafts});
    },
    // Any unit shape, placed, sized and turned in the frame in force.
    put(geometry, paintOf, x, y, z, sx, sy, sz, yaw = 0, tilt = 0, roll = 0) {
      local.compose(p.set(x, y, z), q.setFromEuler(e.set(roll, yaw, tilt, 'YZX')), s.set(sx, sy, sz));
      world.multiplyMatrices(frame, local);
      if (settle) { const b = block(world.elements[12], world.elements[14]); if (!b) return d; world.premultiply(b.matrix); }
      d.kit.part(geometry, paintOf, world);
      return d;
    },
    // Build a part in its own frame: origin at (x, z), turned by yaw, raised by y.
    in(x, z, yaw, build, y = 0) {
      stack.push([frame.clone(), turned]);
      frame.multiply(local.compose(p.set(x, y, z), q.setFromAxisAngle(up, yaw), one)); turned += yaw;
      const was = held;
      if (settle && !held && (x || z)) held = settle.at(frame.elements[12], frame.elements[14]);
      build(d);
      held = was;
      [, turned] = stack[stack.length - 1]; frame.copy(stack.pop()[0]);
      return d;
    },
    // Elevation of the current deck for scenery sharing the site frame.
    get level() { return frame.elements[13]; },
    // Where a point of the frame in force lies on the site.
    where(x, z) { p.set(x, 0, z).applyMatrix4(frame); const b = settle && block(p.x, p.z); return b ? b.map(p.x, p.z) : [p.x, p.z]; },
    // The settlement, where the frame in force is not yet held by one block of it.
    get site() { return held ? null : settle; },
    // The turn of the block a point stands in, to add to a heading of the yard's.
    turnAt(x, z) { if (!settle) return 0; p.set(x, 0, z).applyMatrix4(frame); return block(p.x, p.z)?.yaw ?? 0; },
    // Draw with one block whatever the place (its name), or on the real ground itself, in no block (null).
    as(name, build) { const was = held; if (settle) held = name == null ? OPEN : settle.named(name); build(d); held = was; return d; },
    // Optional lamps share the frame of a permanent fixture in a
    // district. Scene-local elevations may include several raised decks.
    bulb(x, z, kind, size, y) {
      if (lights) lights.bulb(...d.where(x, z), kind, size, frame.elements[13] + y);
      return d;
    },
    // Ground a structure stands on, so that trees and clutter can be kept off it.
    claim(x, z, l, w, margin = 3, yaw = 0) {
      const [cx, cz] = d.where(x, z), c = [cx, cz, l / 2 + margin, w / 2 + margin, turned + yaw + d.turnAt(x, z)], reach = Math.hypot(c[2], c[3]) + NEAR;
      claims.push(c);
      // (kept by the squares of ground it can reach, so that asking about a point looks at its own square and not at every claim)
      for (let i = Math.floor((cx - reach) / SQUARE); i <= Math.floor((cx + reach) / SQUARE); i++) for (let j = Math.floor((cz - reach) / SQUARE); j <= Math.floor((cz + reach) / SQUARE); j++) {
        const key = i + ',' + j, list = squares.get(key); if (list) list.push(c); else squares.set(key, [c]); }
      return d;
    },
    taken(x, z, margin = 0) {
      const near = margin <= NEAR ? squares.get(Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE)) : claims;
      return !!near && near.some(([cx, cz, hl, hw, yaw]) => { const dx = x - cx, dz = z - cz, c = Math.cos(yaw), sn = Math.sin(yaw);
        return Math.abs(dx * c - dz * sn) < hl + margin && Math.abs(dx * sn + dz * c) < hw + margin; });
    },
    box: (x, z, l, w, h, paintOf, y0 = 0, yaw = 0) => d.put(BOX, paintOf, x, y0 + h / 2, z, l, h, w, yaw),
    // Paint or a thin surface lying on the ground: no thickness, so it never hides what stands on it.
    plate: (x, z, l, w, paintOf, y = .05, yaw = 0) => d.put(QUAD, paintOf, x, y, z, l, 1, w, yaw),
    spot: (x, z, r, paintOf, y = .05) => d.put(ROUND, paintOf, x, y, z, r, 1, r),
    hoop: (x, z, r, paintOf, y = .05) => d.put(HOOP, paintOf, x, y, z, r, 1, r),
    cyl: (x, z, r, h, paintOf, y0 = 0) => d.put(TUBE, paintOf, x, y0 + h / 2, z, r, h, r),
    pole: (x, z, r, h, paintOf, y0 = 0) => d.put(POLE, paintOf, x, y0 + h / 2, z, r, h, r),
    cone: (x, z, r, h, paintOf, y0 = 0) => d.put(CONE, paintOf, x, y0, z, r, h, r),
    ball: (x, z, r, paintOf, y) => d.put(BALL, paintOf, x, y, z, r, r, r),
    // A cylinder lying on its side along the direction yaw: pipes, horizontal tanks, fenders, drums.
    lie: (x, z, r, length, paintOf, y, yaw = 0) => d.put(TUBE, paintOf, x, y, z, r, length, r, yaw, Math.PI / 2),
    // A block tapering to a top of topL by topW (as fractions of the base): roofs, berms, mounds.
    taper: (x, z, l, w, h, paintOf, y0 = 0, yaw = 0, topL = 1, topW = 0, shiftX = 0, shiftZ = 0) => d.put(taper(topL, topW, shiftX, shiftZ), paintOf, x, y0, z, l, h, w, yaw),
    vault: (x, z, l, w, h, paintOf, y0 = 0, yaw = 0) => d.put(VAULT, paintOf, x, y0, z, l, h, w, yaw),
    // A straight member between two points: a wall, a fence, a pipe, a beam (h > 0), or paint (h = 0).
    run(x0, z0, x1, z1, w, h, paintOf, y0 = 0) {
      const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(z0 - z1, x1 - x0);
      return h ? d.box((x0 + x1) / 2, (z0 + z1) / 2, l, w, h, paintOf, y0, yaw) : d.plate((x0 + x1) / 2, (z0 + z1) / 2, l, w, paintOf, y0, yaw);
    },
    // A painted line, continuous or broken into dashes.
    line(x0, z0, x1, z1, w, paintOf, y = .06, dash = 0, gap = 0, emit = d.run) {
      const l = Math.hypot(x1 - x0, z1 - z0);
      // Native sections are captured before the browser bends long faces.
      // A 170 m chord deviates from the ground by at most 0.57 mm.
      // Filtered bands also sample a distance-dependent margin at each
      // corner, so constrain its interpolation near a parked camera.
      const chord = emit === d.run ? 170 : 30;
      if (runwayPaint.length && !dash && l > chord && w <= 1 && (paintOf.color === WHITE || paintOf.color === YELLOW)) {
        const n = Math.ceil(l / chord);
        const x = i => x0 + (x1 - x0) * i / n, z = i => z0 + (z1 - z0) * i / n;
        for (let i = 0; i < n; i++) emit(x(i), z(i), x(i+1), z(i+1), w, 0, paintOf, y);
        return d;
      }
      if (!dash) return emit(x0, z0, x1, z1, w, 0, paintOf, y);
      const ux = (x1 - x0) / l, uz = (z1 - z0) / l;
      for (let a = 0; a + dash <= l + .01; a += dash + gap) emit(x0 + ux * a, z0 + uz * a, x0 + ux * (a + dash), z0 + uz * (a + dash), w, 0, paintOf, y);
      return d;
    },
    path(points, w, paintOf, y = .06, dash = 0, gap = 0) { for (let i = 1; i < points.length; i++) d.line(...points[i - 1], ...points[i], w, paintOf, y, dash, gap); return d; },
    // Part of a circle, as chords: angles in radians, 0 along +x, turning toward +z.
    arc(cx, cz, r, a0, a1, w, paintOf, y = .06, n = 10) {
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
        d.run(cx + Math.cos(a) * r, cz + Math.sin(a) * r, cx + Math.cos(b) * r, cz + Math.sin(b) * r, w, 0, paintOf, y); }
      return d;
    },
    // Painted figures `height` tall reading from the south (their tops to the north) at yaw 0.
    figures(text, x, z, height, paintOf, y = .06, yaw = 0) {
      const w = height * .5, t = height * .15, pitch = w + height * .22, chars = String(text).split('');
      return d.in(x, z, yaw, () => chars.forEach((ch, i) => {
        const cx = (i - (chars.length - 1) / 2) * pitch, lit = FIGURES[ch] || '';
        const bar = {a: [0, -height / 2 + t / 2, w, t], d: [0, height / 2 - t / 2, w, t], g: [0, 0, w, t], b: [w / 2 - t / 2, -height / 4, t, height / 2], c: [w / 2 - t / 2, height / 4, t, height / 2],
          e: [-w / 2 + t / 2, height / 4, t, height / 2], f: [-w / 2 + t / 2, -height / 4, t, height / 2]};
        for (const sgm of lit) { const [bx, bz, bl, bw] = bar[sgm]; d.plate(cx + bx, bz, bl, bw, paintOf, y); }
      }));
    },
    // A thin transparent layer over the ground: 'rubber', 'oil', 'grime', 'pale' (dust and wheel tracks), 'damp'.
    stain(kind, x, z, l, w, yaw = 0, round = false, y = .05) {
      if (!layers.has(kind)) layers.set(kind, []);
      const out = layers.get(kind), g = kind === 'shade' ? PATCH : round ? ROUND : QUAD, a = g.attributes.position;
      local.compose(p.set(x, y, z), q.setFromAxisAngle(up, yaw), s.set(round ? l / 2 : l, 1, round ? w / 2 : w)); world.multiplyMatrices(frame, local);
      if (settle) { const b = block(world.elements[12], world.elements[14]); if (!b) return d; world.premultiply(b.matrix); }
      for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(world); out.push(p.x, p.y, p.z); }
      return d;
    },
    // The dark a parked vehicle keeps under it, where the sky does not reach: three discs one inside the other, so
    // the edge is soft. `y` is the ground its wheels stand on.
    shade(x, z, l, w, yaw = 0, y = .05) {
      for (const k of [1.24, 1.02, .8]) d.stain('shade', x, z, l * k, w * (k + .12), yaw, true, y + .016);
      return d;
    },
    // Chain link between two points: one sheet, its wire an alpha pattern that thins to an even haze with distance.
    wire(x0, z0, x1, z1, h, y0 = 0) {
      if (!layers.has('wire')) layers.set('wire', []);
      const out = layers.get('wire');
      let b = null;
      if (settle) { p.set((x0 + x1) / 2, 0, (z0 + z1) / 2).applyMatrix4(frame); b = block(p.x, p.z); if (!b) return d; }
      for (const [x, z, y] of [[x0, z0, y0], [x1, z1, y0], [x1, z1, y0 + h], [x0, z0, y0], [x1, z1, y0 + h], [x0, z0, y0 + h]]) {
        p.set(x, y, z).applyMatrix4(frame); if (b) p.applyMatrix4(b.matrix); out.push(p.x, p.y, p.z);
      }
      return d;
    },
    // A district can need its occupied lots for many more passes after
    // its last wall is up. Return the finished geometry and release the
    // expanded corner lists, retaining the claims and placement frame.
    flush(g, y = 0, material = null) {
      const group = d.build(g, y, material);
      d.kit = kit();
      layers.clear();
      runwayPaint.length = 0;
      towerShafts.length = 0;
      return group;
    },
    // The finished site: one mesh, and one more for each kind of stain. It belongs to its scene alone.
    build(g, y = 0, material = null) {
      const group = new THREE.Group(), geometry = d.kit.geometry();
      geometry.userData.shared = false;
      if (runwayPaint.length) geometry.userData.runwayPaint = runwayPaint.slice();
      if (towerShafts.length) geometry.userData.towerShafts = towerShafts.slice();
      const solid = kitMesh(geometry);
      solid.userData.blockMetres = 184;
      if (material) solid.material = material;
      group.add(solid);
      const loose = joined ? [...layers.keys()].filter(kind => kind !== 'rubber' && kind !== 'touchdown') : [];
      for (const [kind, position] of layers) {
        if (loose.length > 1 && loose.includes(kind)) {
          if (kind === loose[0]) group.add(patina(loose.map(k => [k, layers.get(k)])));
          continue;
        }
        const touchdown = kind === 'touchdown';
        const wire = kind === 'wire', optical = wire || kind === 'shade';
        const [color, sar, ir, opacity] = STAINS[touchdown ? 'rubber' : kind], flatGeometry = new THREE.BufferGeometry();
        flatGeometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); flatGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(position.map((v, i) => i % 3 === 1 ? 1 : 0), 3));
        const mat = M(color, sar, ir, {transparent: true, opacity: touchdown ? .88 : opacity, depthWrite: false, roughness: 1, ...(wire ? {side: THREE.DoubleSide} : {}), hide: optical ? {SAR: true, IR: true} : {SAR: true}});
        if (touchdown) {
          const uv = new Float32Array(position.length / 3 * 2);
          const corner = QUAD.attributes.uv.array;
          for (let i = 0; i < uv.length; i += corner.length) uv.set(corner, i);
          flatGeometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
          if (!mat.alphaMap) {
            mat.alphaMap = tyreTraces();
            mat.addEventListener('dispose', () => mat.alphaMap.dispose());
          }
        }
        if (wire) {
          // Metres along the run and up it, in meshes of 9 cm. Each sheet is six corners from one post line to the next.
          flatGeometry.setAttribute('uv', new THREE.BufferAttribute(wireUV(position), 2));
          if (!mat.alphaMap) { mat.alphaMap = chainLink(); mat.addEventListener('dispose', () => mat.alphaMap.dispose()); }
        }
        const mesh = new THREE.Mesh(flatGeometry, mat);
        mesh.receiveShadow = true; mesh.renderOrder = 1; mesh.name = touchdown ? 'stain/rubber' : 'stain/' + kind;
        group.add(mesh);
      }
      group.position.y = y; group.name = 'works';
      if (g) g.add(group);
      return group;
    },
  };
  return Object.assign(d, parts(d, lights, runwayPaint, towerShafts));
}
// colour, radar, infrared, opacity. Radar does not see a stain: these layers are hidden from it.
const STAINS = {rubber: [0x18191b, .1, .74, .17], oil: [0x24221f, .1, .6, .34], grime: [0x3c3a36, .2, .6, .16], pale: [0xf3ecd6, .3, .5, .4], damp: [0x55492f, .3, .44, .36], scuff: [0xdad9d2, .2, .5, .22], rut: [0x6a5c41, .3, .47, .2],
  shade: [0x050505, .1, .5, .3], wire: [0x8e9490, .1, .5, .9]};

function wireUV(position) {
  const uv = new Float32Array(position.length / 3 * 2);
  for (let i = 0; i < position.length; i += 18) {
    const run = Math.hypot(position[i + 3] - position[i], position[i + 5] - position[i + 2]) / .09, rise = (position[i + 7] - position[i + 1]) / .09;
    uv.set([0, 0, run, 0, run, rise, 0, 0, run, rise, 0, rise], i / 3 * 2);
  }
  return uv;
}
// Several kinds of stain in one draw: each corner carries its own colour, opacity and warmth, in the order the kinds
// were first laid, so they blend as separate layers would. A warmth below nothing is a kind infrared does not see.
// The mesh keeps the name 'stain/grime': the tyre contacts are in it.
function patina(kinds) {
  const total = kinds.reduce((n, [, p]) => n + p.length / 3, 0), position = new Float32Array(total * 3), normal = new Float32Array(total * 3);
  const color = new Float32Array(total * 4), heat = new Float32Array(total), uv = new Float32Array(total * 2).fill(.5 / 64);   // a solid spot of the wire pattern
  const paint = new THREE.Color();
  let at = 0;
  for (const [kind, points] of kinds) {
    const [hex, , ir, opacity] = STAINS[kind], n = points.length / 3, unseen = kind === 'wire' || kind === 'shade';
    paint.set(hex); position.set(points, at * 3);
    if (kind === 'wire') uv.set(wireUV(points), at * 2);
    for (let i = at; i < at + n; i++) { normal[3 * i + 1] = 1; color.set([paint.r, paint.g, paint.b, opacity], 4 * i); heat[i] = unseen ? -1 : ir; }
    at += n;
  }
  const g = new THREE.BufferGeometry();
  for (const [name, array, size] of [['position', position, 3], ['normal', normal, 3], ['color', color, 4], ['heat', heat, 1], ['uv', uv, 2]]) g.setAttribute(name, new THREE.BufferAttribute(array, size));
  const m = M(0xffffff, .1, .5, {transparent: true, vertexColors: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, hide: {SAR: true}});
  if (!m.alphaMap) {
    m.alphaMap = chainLink(); m.addEventListener('dispose', () => m.alphaMap.dispose());
    m.onBeforeCompile = shader => {
      shader.uniforms.wfSensor = look.sensor;
      shader.vertexShader = 'attribute float heat; varying float vHeat;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHeat = heat;');
      shader.fragmentShader = 'uniform float wfSensor; varying float vHeat;\n' + shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\nif (wfSensor > .5) { if (vHeat < 0.) discard; diffuseColor.rgb = vec3(.08 + .8 * vHeat); }');
    };
    m.customProgramCacheKey = () => 'wf-patina';
  }
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true; mesh.renderOrder = 1; mesh.name = 'stain/grime';
  return mesh;
}

// Woven wire, one diamond to the tile. The mip levels carry how much of the view the wire takes up.
function chainLink() {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const a = Math.abs((x + y) / n % 1 - .5), b = Math.abs(((x - y) / n + 1) % 1 - .5), strand = Math.max(a, b);
    data.fill(Math.round(255 * Math.max(0, Math.min(1, (strand - .44) * 40))), 4 * (y * n + x), 4 * (y * n + x) + 4);
  }
  const map = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.generateMipmaps = true; map.anisotropy = 8;
  map.minFilter = THREE.LinearMipmapLinearFilter; map.magFilter = THREE.LinearFilter; map.needsUpdate = true;
  return map;
}


// One filtered mask per material cache replaces hundreds of overlapping
// transparent rectangles. A pass leaves paired main-gear marks, starting
// abruptly at wheel spin-up and drifting slightly as the aircraft rolls.
function tyreTraces() {
  const width = 1024, height = 384, data = new Uint8Array(width * height * 2);
  for (let i = 0; i < 268; i++) {
    const start = 14 + Math.floor(554 * hash(i, 1) ** 1.47);
    const length = Math.floor(65 + 366 * hash(i, 2));
    const gauge = 30 + 64 * hash(i, 3);
    const offset = (hash(i, 4) + hash(i, 5) - 1) * 65;
    const steer = (hash(i, 6) - .5) * 22;
    const radius = 2.4 + 3.4 * hash(i, 7);
    const strength = 19 + 78 * hash(i, 8) ** 2;
    for (let j = 0; j < length; j++) {
      const t = j / length;
      const mid = height / 2 + offset * (1 - .26 * t) + steer * t;
      const wear = strength * Math.min(1, j / 5) * (1 - t) * (.73 + .4 * hash(i, j + 10));
      for (const side of [-1, 1]) {
        const centre = mid + side * gauge;
        for (let y = Math.ceil(centre - radius); y < centre + radius; y++) {
          const d = Math.abs(y - centre) / radius;
          const alpha = wear * (1 - d * d) * (.73 + .27 * Math.cos(8 * d));
          const k = (y * width + start + j) * 2 + 1;
          data[k] += Math.round(alpha * (1 - data[k] / 255));
        }
      }
    }
  }
  const map = new THREE.DataTexture(data, width, height, THREE.RGFormat);
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

// ---- The parts of a base. Each is drawn about its own (x, z), turned by `yaw`.
function parts(d, lights, runwayPaint, towerShafts) {
  const cars = [0xdcdcd6, 0xb9bcbf, 0x2b2d30, 0x8d2f2a, 0x3d566e, 0xc9c5b4, 0x55595c, 0xe8e8e4];
  const boxes = [0x9a3b32, 0x2e6a83, 0x8a7a55, 0x3f6b4f, 0xb9b5a8, 0x345a7a, 0xa5562c, 0x6b6f72];
  // Single-sided metal sheets, signs and panes. Local +z is the street
  // face. Use two triangles wherever a sheet sits flush on a wall.
  const panel = (x, z, width, y, height, side, finish) =>
    d.put(QUAD, finish, x, y + height * .5, z, width, 1, height, 0, 0, side * Math.PI / 2);
  // A straight member in the local vertical plane of a truss.
  const spar = (x0, y0, x1, y1, z, t, finish) =>
    d.put(BOX, finish, (x0 + x1) * .5, (y0 + y1) * .5, z, Math.hypot(x1 - x0, y1 - y0), t, t, 0, Math.atan2(y1 - y0, x1 - x0));
  const rib = shade(P.galv, .73);
  // Fitted within the existing rail gauge and slewing envelope. Flat
  // stripes and the ladder rungs share the side panels' draw.
  function craneLegs() {
    for (const s of [-1,1]) for (const u of [-5,5]) {
      const v=5.25*s;
      for (let j=-2;j<=2;j++) {
        const x=u+.564*j;
        d.put(QUAD,P.dark,x,1.47,v+.792*s,.249,1,.614,0,.479*s,s*Math.PI/2);
      }
      panel(u,v+.524*s,.39,2.08,.637,s,P.plant);
      for (const x of [-.94,.94]) {
        panel(u+x,v+.631*s,.718,.14,.742,s,P.rubber);
        panel(u+x,v+.655*s,.352,.317,.391,s,P.steel);
      }
      d.box(u,v,1.18,1.18,.25,P.steel,5.87);
      d.box(u-.278,v+.49*s,.186,.158,6.1,P.steel,5.96);
    }
    const x=5, z=5.997;
    for (const u of [-.31,.31]) {
      d.box(x+u,z,.078,.107,11.8,P.galv,1.91);
      for (const h of [2.17,6.11,10.71]) d.box(x+u,z-.137,.08,.335,.082,rib,h);
    }
    for (let i=0;i<37;i++) panel(x,z,.648,2.08+i*.297,.059,1,P.galv);
    // A folding step and a short platform beside the slewing ring.
    d.box(4.96,4.94,1.79,2.07,.185,P.steel,13.11);
    for (const h of [13.67,14.14]) d.box(5.791,4.976,.072,2.13,.072,P.plant,h);
    for (const v of [3.94,5.88]) d.box(5.791,v,.082,.082,1.14,P.plant,13.1);
  }

  function craneHouse(paintOf,tip,rise) {
    // Projecting cabin, sill, mullions, sun visor and an access walk
    // across the slatted motor housing.
    d.box(2.41,2,2.33,1.78,.59,paintOf,15.36);
    for (const side of [-1,1]) {
      d.box(2.48,2+side*.785,2.193,.114,.117,P.steel,16.91);
      for (const x of [1.43,2.594,3.465])
        d.box(x,2+side*.793,.121,.124,1.729,paintOf,15.89);
      for (const y of [14.98,15.52]) d.box(-2.97,side*3.151,9.14,.073,.073,P.plant,y);
      for (const x of [-7.437,-5.22,-2.97,-.75,1.54])
        d.box(x,side*3.151,.086,.086,1.09,P.steel,14.46);
      const z=side*2.815;
      panel(-2.229,z,1.18,14.54,2.39,side,P.door);
      panel(-2.229,z+side*.038,.83,15.913,.714,side,P.glass);
      panel(.067,z,1.958,16.082,1.093,side,P.dark);
      for (let j=0;j<6;j++) panel(.067,z+side*.039,1.864,16.104+j*.172,.07,side,P.steel);
      for (let k=0;k<4;k++) panel(-8.16,side*2.334,2.58,14.536+.534*k,.082,side,rib);
      d.bulb(-5.12,side*3.11,'flood',1.06,14.13);
      d.box(-5.12,side*3.11,.68,.29,.154,P.white,14.082);
    }
    d.box(3.504,2,.083,.074,1.672,paintOf,15.9);
    d.box(-5.189,0,1.66,1.974,.552,P.steel,18.71);
    d.plate(-5.189,0,1.413,1.716,P.roofDark,19.28);
    for (let j=-2;j<=2;j++) d.plate(-5.189+j*.281,0,.079,1.76,P.galv,19.301);
    d.bulb(3.503,2.73,'warm',.774,17.367);
    d.bulb(tip,0,'red',1.12,18.706+rise);
  }
  return {
    // A shed or workshop: `style` is 'pitch' (ridge along its length), 'vault', 'hip' or 'flat'. `doors` roller doors open on its +z side.
    shed(x, z, l, w, h, {yaw = 0, wall = P.wall, roof = P.roofBlue, style = 'pitch', doors = 0, seed = 1, plant = true, apron = 0, onStructure} = {}) {
      return d.in(x, z, yaw, () => {
        d.claim(0, 0, l, w);
        // Keep the driveway stripes and safety posts when a native
        // workshop supplies the facade, loading bays and roof.
        let start=d.kit.triangles;
        d.box(0, 0, l, w, h, style === 'pitch' || style === 'vault' ? clad(wall) : wall);
        const rise = style === 'flat' ? 0 : style === 'vault' ? Math.min(7, w * .22) : Math.max(1, Math.min(4.5, w * .11));
        if (style === 'pitch') {
          d.taper(0, 0, l + 1, w + 1.4, rise, roof, h, 0, 1, 0);
          d.box(0, 0, l * .82, 1, .45, shade(roof, .8), h + rise - .2);
          // replaced and translucent sheets: a metal roof is never one even colour
          const slope = Math.atan2(rise, w / 2 + .7);
          const sheets = Math.min(40, Math.max(2, Math.round(l / 3.6))), span = (w * .5 + .7) / Math.cos(slope);
          const seam = shade(roof, .69), skylight = shade(P.galv, 1.26);
          for (const side of [-1, 1]) {
            const skin = (x, u, width, depth, paintOf) => d.put(QUAD, paintOf, x, h + rise * (1 - u) + (paintOf === skylight ? .12 : .095),
              side * u * (w * .5 + .7), width, 1, depth * span, 0, 0, side * slope);
            for (let i = 0; i < sheets; i++) {
              const dx = l / sheets, x0 = -l * .5 + i * dx;
              skin(x0, .5, .13, .97, seam);
              if (i % 3 === 1 && w > 14) {
                skin(x0 + dx * .49, .42, dx * .62, .33, rib);
                skin(x0 + dx * .49, .42, dx * .52, .28, skylight);
              }
            }
            d.box(0, side * (w * .5 + .55), l + .4, .4, .32, seam, h - .27);
          }
          for (let i = 0; i < Math.round(l / 14); i++) { const side = hash(seed, i) > .5 ? 1 : -1, px = (hash(seed + 7, i) - .5) * (l - 8), pz = side * w * (.18 + .12 * hash(seed + 3, i));
            d.put(QUAD, hash(seed + 5, i) > .45 ? shade(roof, 1.22) : shade(roof, .82), px, h + rise * (1 - Math.abs(pz) / (w / 2 + .7)) + .06, pz, 2 + 4 * hash(seed + 9, i), 1, w * .2, 0, 0, side * slope); }
        } else if (style === 'hip') d.taper(0, 0, l + 1, w + 1, rise, roof, h, 0, Math.max(.05, 1 - w / l * .9), 0);
        else if (style === 'vault') { d.vault(0, 0, l + .8, w + .8, rise, roof, h); for (let i = 1; i < l / 8; i++) d.put(VAULT, shade(roof, .86), -l / 2 + i * 8, h, 0, .35, rise + .08, w + 1); }
        else {
          d.plate(0, 0, l - .8, w - .8, roof, h + .02);
          for (const [bx, bz, bl, bw] of [[0, -w / 2 + .2, l, .4], [0, w / 2 - .2, l, .4], [-l / 2 + .2, 0, .4, w], [l / 2 - .2, 0, .4, w]]) d.box(bx, bz, bl, bw, .7, wall, h);
          if (plant) for (let i = 0; i < Math.max(1, Math.round(l * w / 420)); i++) { const px = (hash(seed, i) - .5) * (l - 6), pz = (hash(seed + 2, i) - .5) * (w - 5);
            if (hash(seed + 4, i) > .4) {
              d.box(px, pz, 2.4, 1.6, 1.3, P.galv, h);
              d.spot(px, pz, .62, P.dark, h + 1.34);
              d.plate(px, pz, 1.4, .16, P.steel, h + 1.4, seed);
            } else {
              d.box(px, pz, 3.6, 3, 2.4, wall, h);
              d.plate(px, pz, 3.75, 3.15, P.roofGrey, h + 2.42);
              panel(px, pz + 1.53, 1.2, h + .2, 1.96, 1, P.door);
            } }
          for (let u = 6; u < l - 2; u += 6) d.plate(u - l / 2, 0, .12, w - .9, shade(roof, .68), h + .04);
        }
        // High strip windows and standing seams on the sides of sheds.
        if (style === 'pitch' || style === 'vault') {
          const bays = Math.min(20, Math.max(2, Math.round(l / 7)));
          for (const side of [-1, 1]) {
            d.box(0, side * (w / 2 + .06), l - .3, .22, .48, P.render);
            for (let i = 0; i < bays; i++) {
              const bx = ((i + .5) / bays - .5) * l, z = side * (w / 2 + .04);
              panel(bx - l * .45 / bays, z, .23, .4, h - .41, side, rib);
              if (h > 4.5) {
                panel(bx, z, l * .74 / bays, h * .8, h * .125, side, P.glass);
                panel(bx, z + side * .036, .19, h * .8, h * .125, side, P.galv);
              }
            }
          }
        }
        if (plant && style !== 'flat') for (let i = 0; i < Math.round(l / 22); i++) d.cyl(-l / 2 + (i + .5) * l / Math.round(l / 22), 0, .55, .7, P.galv, h + rise);
        for (let i = 0; i < doors; i++) { const dx = -l / 2 + (i + .5) * l / doors, dw = Math.min(7, l / doors * .6), dh = Math.min(5.5, h * .72);
          const open = hash(seed + 11, i) > .7;
          d.box(dx, w / 2 + .08, dw, .16, dh, open ? P.void : P.door);
          if (!open) for (let row = 1; row < 6; row++) panel(dx, w / 2 + .19, dw, dh * row / 6, .075, 1, P.dark);
          d.box(dx, w / 2 + .48, dw + .6, 1.12, .26, P.roofDark, dh);
          if (apron) {
            onStructure?.(start,d.kit.triangles);
            d.plate(dx, w / 2 + apron / 2, dw + 3, apron, P.fresh, .04);
            for (const side of [-1, 1]) {
              d.plate(dx + side * (dw / 2 + .5), w / 2 + apron / 2, .2, apron, paint(WHITE), .07);
              d.box(dx + side * (dw / 2 + .3), w / 2 + .31, .3, .38, 1, P.plant);
            }
            start=d.kit.triangles;
          }
        }
        if (onStructure && d.kit.triangles>start) onStructure(start,d.kit.triangles);
      });
    },
    // A multi-storey block (barracks, headquarters, offices): bands of windows down the long sides, a flat roof with plant or a hipped one.
    block(x, z, l, w, floors, {yaw = 0, wall = P.cream, roof = P.roofFlat, hip = false, seed = 1} = {}) {
      const h = floors * 3.3 + .6;
      return d.in(x, z, yaw, () => {
        d.shed(0, 0, l, w, h, {wall, roof, style: hip ? 'hip' : 'flat', seed});
        const bays = Math.max(2, Math.round((l - 3) / 4.3)), pitch = (l - 3) / bays;
        for (const side of [-1, 1]) {
          const edge = side * (w / 2 + .055);
          for (let f = 0; f < floors; f++) {
            const sill = f * 3.3 + 1.3;
            d.box(0, edge, l - 2.1, .74, .22, P.kerb, sill - .22);
            for (let i = 0; i < bays; i++) {
              const x = ((i + .5) - bays / 2) * pitch;
              panel(x, edge, pitch * .78, sill, 1.56, side, hash(seed + f, i) > .8 ? P.steel : P.glass);
              panel(x, edge + side * .025, .15, sill, 1.56, side, wall);
            }
          }
          d.box(-l * .21, edge, 1.32, .68, h - .4, shade(wall, .76), .4);
        }
        if (!hip) { d.box(-l * .3, 0, 4, 3.4, 2.6, wall, h); d.box(l * .3, 0, 4, 3.4, 2.6, wall, h); }
        d.box(0, w / 2 + 1.2, 5, 2.4, 3.2, wall); d.plate(0, w / 2 + 4.4, 7, 4, P.fresh, .04);
      });
    },
    // A row of aircraft shelters, their doors on the +z side. `open` lists the bays whose doors stand open.
    hangars(x, z, bays, bayW, depth, h, {yaw = 0, wall = P.render, roof = P.roofGrey, open = [], rise = h * .2, recess = 0, onBays} = {}) {
      return d.in(x, z, yaw, () => {
        const total = bays * bayW;
        d.claim(0, 0, total, depth + 10);
        d.box(0, -depth / 2 - 3.2, total - 2, 6.4, 4.2, wall); d.plate(0, -depth / 2 - 3.2, total - 3, 5.4, P.roofFlat, 4.22);
        const start = d.kit.triangles;
        for (let i = 0; i < bays; i++) {
          const bx = -total / 2 + (i + .5) * bayW;
          const raised = open.includes(i), inset = raised ? Math.min(recess, depth - 1) : 0;
          d.box(bx, -inset / 2, bayW - .5, depth - inset, h, clad(wall));
          d.vault(bx, 0, depth + .8, bayW, rise, i % 2 ? roof : shade(roof, .95), h, Math.PI / 2);
          if (inset > 0) {
            const z = (depth - inset) / 2;
            d.box(bx, z, bayW - .5, inset, 1, wall, h - 1);
            d.box(bx, z, bayW - .5, inset, .3, P.joint);
            for (const side of [-1,1]) {
              d.box(bx + side * (bayW / 2 - 1.25), z, 2, inset, h - 1, wall);
              d.box(bx + side * (bayW / 2 - 2.36), z, .21, inset, h - 1.1, P.dark);
            }
            for (let n = 1; n < inset; n += 3.4)
              d.box(bx, depth / 2 - n, bayW - 4.7, .26, .29, P.steel, h - 1.29);
          }
          d.box(bx, depth / 2 + .1 - inset, bayW - 4.5, .2, h - 1, raised ? P.void : P.door);
          if (!raised) for (const k of [-1, 0, 1]) d.box(bx + k * (bayW - 4.5) / 4, depth / 2 + .22, .18, .06, h - 1, P.dark);
          d.box(bx, depth / 2 + .9, bayW - 3, 1.8, .5, shade(roof, .8), h - .2);
          for (let j = -2; j <= 2; j++) {
            d.vault(bx, depth * j * .18, .28, bayW + .18, rise + .16, rib, h, Math.PI / 2);
            panel(bx + j * bayW * .15, depth / 2 + .13, bayW * .122, h + .21, h * .056, 1, P.glass);
          }
          d.cyl(bx, -depth * .2, .6, .9, P.galv, h + rise - .15);
        }
        onBays?.(start, d.kit.triangles);
      });
    },
    // A large maintenance hangar: vaulted roof, sliding doors on the +z side that run out on rails past its corners, a lean-to down one side.
    hall(x, z, l, w, h, {yaw = 0, wall = P.render, roof = P.roofGrey, open = 0} = {}) {
      return d.in(x, z, yaw, () => {
        d.shed(0, 0, l, w, h, {wall, roof, style: 'vault', plant: false});
        d.box(-l / 2 - 5, 0, 10, w * .8, h * .36, wall); d.plate(-l / 2 - 5, 0, 9, w * .8 - 1, P.roofFlat, h * .36 + .02);
        d.box(0, w / 2 + .3, l + 14, .5, .5, P.steel, h * .78);
        const leaf = (l - 4) / 4;
        for (let i = 0; i < 4; i++) { const slid = i < 2 ? -open : open; d.box(-l / 2 + 2 + (i + .5) * leaf + slid * leaf * .9, w / 2 + .3 + (i % 2) * .35, leaf, .3, h * .78, P.door); }
        for (let i = 0; i < 4; i++) {
          const bx = -l / 2 + 2 + (i + .5) * leaf + (i < 2 ? -open : open) * leaf * .9;
          const z = w / 2 + .49 + (i % 2) * .35;
          for (let j = -2; j <= 2; j++) {
            panel(bx + j * leaf / 5, z, leaf * .148, h * .57, h * .091, 1, P.glass);
            panel(bx + (j - .46) * leaf / 5, z, .21, 0, h * .75, 1, P.galv);
          }
        }
        if (open) d.box(0, w / 2 + .1, leaf * 1.8 * open, .1, h * .76, P.void);
      });
    },
    // A control tower on a base building: shaft, a glazed cab that overhangs it, aerials. Its height is read from its shadow.
    tower(x, z, height = 30, {yaw = 0, wall = P.cream, cab = null} = {}) {
      return d.in(x, z, yaw, () => {
        d.block(-11, 3, 26, 13, 2, {wall, seed: 5});
        d.claim(0, 0, 10, 10);
        const first = d.kit.triangles * 3;
        d.pole(0, 0, 3.4, height - 4, wall);
        if (cab) towerShafts.push([first, d.kit.triangles * 3, d.level]);
        d.cyl(0, 0, 4.2, .8, P.concrete, height - 4.6);
        d.cyl(0, 0, 4.4, 1.1, wall, height - 4);
        if (cab) d.put(cab, P.glass, 0, height - 1.7, 0, 4.9, 2.4, 4.9);
        else d.cyl(0, 0, 4.9, 2.4, P.glass, height - 2.9);
        d.cyl(0, 0, 5.4, .5, P.roofFlat, height - .5);
        d.pole(1.6, -1, .12, 5, P.galv, height); d.pole(-2, 1.4, .1, 3.4, P.galv, height); d.box(-1, -2.2, 1.6, 1.2, 1.1, P.galv, height); d.ball(2.2, 2, .9, P.white, height + .9);
      });
    },
    // A vertical storage tank: shell, cone roof, rim walkway, a stair up the side.
    tank(x, z, r, h, paintOf = P.tank) {
      d.claim(x, z, r * 2, r * 2, 2);
      d.cyl(x, z, r, h, paintOf); d.cone(x, z, r, r * .16, shade(paintOf, .94), h); d.cyl(x, z, r + .12, .28, shade(paintOf, .7), h - .3);
      d.box(x + r * .72, z + r * .72, 1, 1, h, P.galv, 0, Math.PI / 4); d.cyl(x, z, .5, .5, P.galv, h + r * .16 - .1);
      if (r >= 5) {
        // Rim guard, vent covers and fine radial seams on the silver roof.
        const rim = .96 * r, chord = 2 * rim * Math.sin(Math.PI / 16);
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8, mid = a + Math.PI / 16;
          const point = (theta, radius) => [x + Math.sin(theta) * radius, z + Math.cos(theta) * radius];
          d.box(...point(a, rim), .11, .11, 1.08, P.steel, h);
          d.box(...point(mid, rim * Math.cos(Math.PI / 16)), chord, .12, .13, P.steel, h + 1, mid);
          d.put(BOX, rib, x + Math.sin(a) * rim / 2, h + .09 * r, z + Math.cos(a) * rim / 2, rim, .08, .1, a - Math.PI / 2, -.158);
        }
        d.pole(x, z - r * .65, .72, .34, P.dark, h + r * .06);
        d.pole(x, z - r * .65, .9, .2, paintOf, h + r * .06 + .34);
      }
      return d;
    },
    // A bunded farm with one header per row, along x.
    tankFarm(x, z, cols, rows, r, h, {yaw = 0, paintOf = P.tank, pitch = r * 2.7, onTank, utilities} = {}) {
      return d.in(x, z, yaw, () => {
        const l = cols * pitch + 6, w = rows * pitch + 6;
        d.claim(0, 0, l + 16, w + 4);
        d.plate(0, 0, l, w, P.gravel, .03);
        for (const [bx, bz, bl, bw] of [[0, -w / 2, l, .5], [0, w / 2, l, .5], [-l / 2, 0, .5, w], [l / 2, 0, .5, w]]) d.box(bx, bz, bl, bw, 1.3, P.concrete);
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const tx = (i - (cols - 1) / 2) * pitch, tz = (j - (rows - 1) / 2) * pitch;
          const start = d.kit.triangles;
          d.tank(tx, tz, r, h, paintOf);
          onTank?.(start, d.kit.triangles, tx, tz);
          // In the compact mesh, too, the branch ends at the row header.
          if (!utilities) d.box(tx, tz + pitch / 4 - .5, .4, pitch / 2 - 1, .4, P.pipe, .5);
          d.stain('grime', tx, tz, r * 2.9, r * 2.9, 0, true);
        }
        if (utilities) return utilities(d, {cols, rows, r, h, pitch, l});
        // Distant depots share the connection layout, with a much lower
        // triangle cost than the close-up pipework on the reef.
        const a=-(cols-1)*pitch/2-.2, trunk=l/2-1.8, pump=l/2+8;
        const first=(1-rows/2)*pitch-1, last=first+(rows-1)*pitch;
        for (let j=0; j<rows; j++) {
          const end=first+j*pitch;
          d.box((a+trunk)/2,end,trunk-a,.5,.5,P.pipe,.5);
          for (let u=a+4; u<trunk; u+=8) d.box(u,end,.55,.72,.54,P.old);
        }
        const lo=Math.min(first,0);
        d.box(trunk,(lo+last)/2,.51,last-lo+.5,.51,P.steel,.495);
        d.box(trunk,0,.48,.48,1.48,P.pipe,.56);
        d.box((trunk+pump-4.5)/2,0,pump-4.5-trunk,.44,.44,P.steel,1.6);
        d.box(pump,0,9,7,3.6,P.wall);
        d.box(pump,0,9.4,7.4,.19,P.roofGrey,3.58);
        d.box(pump,5.5,4,2,1.6,P.pipe);
        for (const s of [-1,1]) {
          d.box(pump-2.48,s*3.55,2.1,.13,2.7,P.roofBlue);
          d.box(pump+1.22,s*3.55,3.3,.13,.71,P.dark,2.1);
        }
      });
    },
    // A high floodlight mast: thin, so it shows in imagery as a base, a head and a long shadow.
    mast(x, z, h = 26, yaw = 0) { d.box(x, z, 1.6, 1.6, .5, P.concrete); d.pole(x, z, .38, h, P.galv); d.box(x, z, 4.2, 1.1, .5, P.steel, h, yaw); d.box(x, z, 4.6, .3, .9, P.dark, h - .5, yaw);
      if (lights) for (const s of [-1, 1]) d.bulb(x + s * 1.54 * Math.cos(yaw),
        z - s * 1.54 * Math.sin(yaw), 'flood', 1.91, h + .57);
      return d; },
    lamps(x0, z0, x1, z1, n, h = 9) { for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : .5, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; d.pole(x, z, .12, h, P.galv); d.box(x, z, 1.6, .3, .18, P.galv, h);
      d.bulb(x, z, 'street', 1.1, h + .2); } return d; },
    // A lattice aerial mast with guy anchors.
    aerial(x, z, h = 30) { d.pole(x, z, .3, h, P.galv); d.box(x, z, 2.4, .2, .2, P.galv, h * .8); d.box(x, z, .2, 2.4, .2, P.galv, h * .6); for (let i = 0; i < 3; i++) d.box(x + Math.cos(i * 2.1) * h * .4, z + Math.sin(i * 2.1) * h * .4, 1, 1, .4, P.concrete); return d; },
    // A satellite dish on a pedestal, looking up toward `yaw`.
    dish(x, z, r = 4, yaw = 0) { d.cyl(x, z, .5, r * .9, P.galv); d.put(CONE, P.white, x, r * 1.25, z, r, -r * .32, r, yaw, .7); d.put(ROUND, P.galv, x, r * 1.25, z, r * .96, 1, r * .96, yaw, .7); return d; },
    // A chain-link fence along a line of points.
    fence(points, h = 2.6, paintOf = P.steel) { for (let i = 1; i < points.length; i++) d.run(...points[i - 1], ...points[i], .14, h, paintOf); return d; },
    wall(points, h = 1.2, w = .6, paintOf = P.concrete) { for (let i = 1; i < points.length; i++) d.run(...points[i - 1], ...points[i], w, h, paintOf); return d; },
    // A road laid on the ground through points, with a broken centreline if it is wide enough for two lanes.
    road(points, w = 7, paintOf = P.tarmac, y = .05) {
      for (let i = 1; i < points.length; i++) { const [x0, z0] = points[i - 1], [x1, z1] = points[i];
        d.run(x0, z0, x1, z1, w, 0, paintOf, y); if (i > 1) d.spot(x0, z0, w / 2, paintOf, y);
        d.claim((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), w, 2, Math.atan2(z0 - z1, x1 - x0)); }
      if (w >= 6.5) d.path(points, .16, paint(WHITE, paintOf), y + .03, 3, 6);
      return d;
    },
    // A car park of marked bays, partly full. Cars are small, mixed in colour and parked nose to the line.
    carPark(x, z, cols, rows, {yaw = 0, seed = 1, fill = .6, surface = P.tarmac} = {}) {
      return d.in(x, z, yaw, () => {
        const l = cols * 2.6, w = rows * 5.2 + (rows - 1) * 6.5;
        d.claim(0, 0, l + 4, w + 4, 1); d.plate(0, 0, l + 4, w + 4, surface, .05);
        for (let r = 0; r < rows; r++) { const rz = -w / 2 + 2.6 + r * 11.7;
          for (let c = 0; c <= cols; c++) d.plate(-l / 2 + c * 2.6, rz, .12, 5, paint(WHITE, surface), .08);
          for (let c = 0; c < cols; c++) if (hash(seed + r * 31, c) < fill) d.car(-l / 2 + (c + .5) * 2.6, rz + (hash(seed, c + r * 17) - .5) * .5, Math.PI / 2, Math.floor(hash(seed + 9, c + r * 13) * cars.length)); }
      });
    },
    car(x, z, yaw = 0, colour = 0) { const body = tone(cars[colour % cars.length], .85, .6); return d.in(x, z, yaw, () => { d.box(0, 0, 4.4, 1.8, .9, body, .25); d.box(-.3, 0, 2.3, 1.6, .6, P.glass, 1.15); d.plate(-.3, 0, 1.5, 1.4, body, 1.76); }); },
    // A utility lorry with a flat or box body: base transport, not a fighting vehicle.
    lorry(x, z, yaw = 0, colour = 0x7c8a90, boxed = false) { const body = tone(colour, .9, .6); return d.in(x, z, yaw, () => { d.box(2.3, 0, 1.9, 2.3, 2.3, body, .4); d.plate(2.3, 0, 1.2, 2, P.glass, 2.72); d.box(-1, 0, 4.6, 2.3, boxed ? 2.4 : .5, boxed ? P.white : P.steel, .9);
      for (const wx of [2.2, -1.8]) d.box(wx, 0, .9, 2.4, .9, P.rubber); }); },
    // A stack of shipping containers: `cols` along x, `rows` across, up to `tiers` high.
    containers(x, z, cols, rows, tiers = 2, {yaw = 0, seed = 1, length = 12.2, detailed = false} = {}) {
      return d.in(x, z, yaw, () => { d.claim(0, 0, cols * (length + .6), rows * 2.9, 2);
        const height = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows ? Math.floor(hash(seed + c * 7, r) * (tiers + 1)) : 0;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
          const n = height(c, r);
          const cx = (c - (cols - 1) / 2) * (length + .6), cz = (r - (rows - 1) / 2) * 2.9;
          for (let t = 0; t < n; t++) {
            const metal = tone(boxes[Math.floor(hash(seed + c * 13 + t * 5, r + 3) * boxes.length)], .95, .6);
            const y = t * 2.59, first = d.kit.triangles;
            d.box(cx, cz, length, 2.44, 2.59, metal, y);
            if (t === n - 1) {
              const top = y + 2.63, fold = shade(metal, .7);
              d.plate(cx, cz, length - .35, 2.09, shade(metal, 1.28), top);
              for (let j = -1; j <= 1; j++) d.plate(cx + length * j / 3.5, cz, .11, 1.98, fold, top + .024);
            }
            // Only exposed walls need door locks, corrugations and labels.
            const lip = shade(metal, .52);
            for (const side of [-1, 1]) {
              if (height(c, r + side) <= t) {
                const face = cz + side * 1.26;
                panel(cx, face, length - .21, y + .04, .15, side, lip);
                panel(cx - length * .31, face + side * .035, length * .18, y + 1.63, .48, side, P.cream);
                if (detailed) {
                  const repeats = Math.round(length / .71);
                  for (let j = 0; j < repeats; j++) panel(cx + ((j + .5) / repeats - .5) * length, face, .11, y + .17, 2.22, side, lip);
                  panel(cx, face, length - .13, y + 2.42, .13, side, shade(metal, 1.38));
                }
              }
              if (detailed && height(c + side, r) <= t) d.in(cx + side * (length / 2 + .03), cz, side * Math.PI / 2, () => {
                panel(0, 0, 2.15, y + .15, 2.27, 1, lip);
                for (const a of [-1, 1]) {
                  panel(.52 * a, .025, .97, y + .19, 2.18, 1, metal);
                  panel(.77 * a, .046, .085, y + .12, 2.35, 1, P.galv);
                  panel(.58 * a, .047, .38, y + .73, .11, 1, P.dark);
                }
              });
            }
            if (length===12.2 || length===6.1)
              d.freight?.(length===12.2?'freight_40':'freight_20',cx,y,cz,first,metal);
          }
        }
      });
    },
    // A rail-mounted portal crane on the quay: four legs on a gauge of 10.5 m, a slewing house and a luffing lattice jib, here slewed to `slew` (0 along +x).
    portalCrane(x, z, {yaw = 0, slew = 0, paintOf = P.crane, jib = 38} = {}) {
      return d.in(x, z, yaw, () => {
        for (const lx of [-5, 5]) for (const lz of [-5.25, 5.25]) { d.box(lx, lz, 1, 1, 13, paintOf); d.box(lx, lz, 3.4, 1.2, 1.2, P.dark); }
        for (const lz of [-5.25, 5.25]) d.box(0, lz, 11, .9, 1.1, paintOf, 12); for (const lx of [-5, 5]) d.box(lx, 0, .9, 11.4, 1.1, paintOf, 12);
        for (const side of [-1, 1]) {
          spar(-5, 6, 0, 12.4, side * 5.25, .54, paintOf);
          spar(5, 6, 0, 12.4, side * 5.25, .54, paintOf);
          for (const sx of [-1, 1]) d.box(5 * sx, side * 5.25, 3, 1.54, .66, P.plant, 1.14);
        }
        craneLegs();
        d.cyl(0, 0, 3.2, 1.2, P.dark, 13.1);
        d.in(0, 0, slew, () => {
          d.box(-2.5, 0, 9, 5.4, 4.4, paintOf, 14.3); d.plate(-2.5, 0, 8.6, 5, P.roofGrey, 18.72); d.box(-8, 0, 3, 4.6, 2.4, P.dark, 14.3); d.box(2.4, 2, 2.2, 1.6, 2.2, P.glass, 15.4);
          const lift = .62, run = jib * Math.cos(lift), rise = jib * Math.sin(lift);
          for (const sz of [-1.1, 1.1]) d.put(BOX, paintOf, 1 + run / 2, 18 + rise / 2, sz, jib, .5, .5, 0, lift);
          for (let i = 1; i < 9; i++) d.put(BOX, paintOf, 1 + run * i / 9, 18 + rise * i / 9, 0, .4, .4, 2.6, 0, lift);
          d.box(1 + run, 0, 1.6, 1.2, 1.2, P.craneRed, 18 + rise - .6); d.box(1 + run + .3, 0, .16, .16, rise + 6, P.cable, 12);
          const peak = 28, tip = 1 + run;
          for (const side of [-1, 1]) {
            const z = side * 1.1;
            spar(-5, 18, -2, peak, z, .46, paintOf);
            spar(1, 18, -2, peak, z, .46, paintOf);
            spar(-2, peak, tip, 18 + rise, z, .13, P.cable);
            spar(-2, peak, 1 + run * .62, 18 + rise * .62, z, .12, P.cable);
            spar(1, 20, tip, 18 + rise, z, .25, paintOf);
            for (let i = 0; i < 12; i++) {
              const point = j => [1 + run * j / 12, 18 + rise * j / 12 + (j % 2 ? 2 - j / 6 : 0)];
              spar(...point(i), ...point(i + 1), z, .24, paintOf);
            }
            for (let j = 0; j < 6; j++) panel(-5.9 + j * .65, side * 2.75, .36, 15.2, 2.1, side, rib);
            d.box(1 + run, z * .48, .14, .13, rise + 6, P.cable, 12);
          }
          d.box(-2, 0, .56, 2.66, .48, P.dark, peak - .21);
          d.box(2.4, 2, 2.6, 2.1, .22, paintOf, 17.61);
          d.box(tip, 0, 1.1, 1.42, .9, P.dark, 11.15);
          d.box(tip, 0, .7, .48, .85, P.plant, 10.36);
          d.box(-2, 0, 11, 6.4, .25, rib, 14.23);
          craneHouse(paintOf,tip,rise);
        });
      });
    },
    // Crane rails let into a quay or dock side: two dark lines a gauge apart.
    rails(x0, z0, x1, z1, gauge = 10.5, y = .06) { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * gauge / 2, nz = (x1 - x0) / l * gauge / 2;
      for (const sgn of [-1, 1]) d.run(x0 + nx * sgn, z0 + nz * sgn, x1 + nx * sgn, z1 + nz * sgn, .5, 0, P.dark, y); return d; },
    // Short mooring lines. Heights are relative to the wharf deck.
    mooring(x0, z0, y0, x1, z1, y1, sag = .24, color = P.timber) {
      const length = Math.hypot(x1 - x0, z1 - z0);
      const point = f => [x0 + (x1 - x0) * f, z0 + (z1 - z0) * f,
        y0 + (y1 - y0) * f - 4 * f * (1 - f) * sag];
      const yaw = Math.atan2(z0 - z1, x1 - x0), n = Math.max(3, Math.ceil(length / 3.6));
      for (let i = 0; i < n; i++) {
        const [x, z, y] = point(i / n), [xx, zz, yy] = point((i + 1) / n);
        d.put(BOX, color, (x + xx) * .5, (y + yy) * .5, (z + zz) * .5,
          Math.hypot(length / n, yy - y) + .024, .113, .113, yaw, Math.atan2(yy - y, length / n));
      }
      return d;
    },
    // Mooring bollards along a quay edge.
    bollards(x0, z0, x1, z1, n, paintOf = P.black, onBollard) {
      for (let i = 0; i < n; i++) {
        const f = n > 1 ? i / (n - 1) : .5, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f;
        const first=d.kit.triangles;
        d.cyl(x, z, .42, .7, paintOf); d.cyl(x, z, .62, .22, paintOf, .7);
        onBollard?.(x,z,first,d.kit.triangles);
      }
      return d;
    },
    // The furniture of a quay face running from (x0, z0) to (x1, z1) with the water on its right hand: coping, a yellow safety line,
    // bollards, and rubber fenders hung down the face. `drop` is the height of the deck above the water.
    quay(x0, z0, x1, z1, {drop = 4.2, spacing = 26, fenders = true, coping = true, dressed = false, bollardStation, onBollard, onBumper} = {}) {
      const l = Math.hypot(x1 - x0, z1 - z0);
      return d.in(x0, z0, Math.atan2(z0 - z1, x1 - x0), () => {
        if (coping) { d.plate(l / 2, -.7, l, 1.4, P.kerb, .07); d.plate(l / 2, -2.6, l, .3, paint(YELLOW), .07); }
        const n = Math.max(2, Math.round(l / spacing) + 1);
        // Move the post, its mounting plate and paint together. Drainage stays on the pour grid.
        const stations = Array.from({length:n}, (_, i) => {
          const u = 4 + (l - 8) * (i / (n - 1));
          return bollardStation ? bollardStation(u) : u;
        });
        for (const x of stations) d.bollards(x, -1.1, x, -1.1, 1, P.black, onBollard);
        if (coping) for (let i = 0; i < n; i++) {
          const x = stations[i];
          d.plate(x, -1.18, 2.55, 2.22, P.old, .105);
          for (const s of [-1, 1]) d.plate(x + s * 1.32, -.7, .46, 1.27, paint(YELLOW), .12, -.36);
          if (i > 0) {
            const j = 4 + (i - .5) * (l - 8) / (n - 1);
            d.plate(j, -1.45, .18, 2.83, P.joint, .095);
            d.box(j, -.23, 3.2, .4, .28, P.fresh);
            d.plate(j, -1.17, 2.47, .68, P.dark, .12);
            for (let k = -3; k <= 3; k++) d.plate(j + k * .29, -1.17, .1, .68, P.steel, .15);
          }
        }
        if (fenders) for (let i = 0; i < Math.round(l / 9); i++) {
          const x = 4.5 + i * (l - 9) / Math.max(1, Math.round(l / 9) - 1);
          const h = Math.min(3, drop - .8), base = .8 - drop;
          const first=d.kit.triangles;
          d.box(x, .35, 1.1, .7, h, P.rubber, base);
          if (!dressed) continue;
          d.box(x, .72, .87, .09, h - .21, P.dark, base + .11);
          d.box(x, .78, .12, .06, h - .29, P.rubber, base + .15);
          d.box(x, .064, 1.56, .23, .23, P.steel, -.34);
          onBumper?.(x,0,first,d.kit.triangles);
          if (i % 3) {
            d.box(x + .87, .026, .32 + .28 * Math.cos(i), .08, h * .78, P.joint, -.27 - .78 * h);
            continue;
          }
          // Short ladders are recessed between fenders, capped with yellow
          // handholds. A darker tide line follows the wall beneath them.
          for (const s of [-1, 1]) {
            d.box(x + 3.2 + s * .43, .26, .077, .12, drop + .55, P.steel, -drop + .18);
            d.box(x + 3.2 + s * .43, .05, .105, .52, .119, P.plant, .673);
          }
          for (let j = 0; j < Math.floor(drop / .36); j++) d.box(x + 3.2, .26, .86, .11, .088, P.galv, -.21 - j * .36);
        }
        if (dressed) {
          d.box(l / 2, .04, l, .13, .56, P.rockDark, -drop - .04);
          d.box(l / 2, .044, l, .16, .19, P.old, -.19);
          for (let j = 0; j < l / 16 - .5; j++) d.box(7.3 + j * 16, .069, .09, .08, drop - .64, P.joint, -drop + .51);
        }
      });
    },
    // A floating pneumatic fender between a hull and the quay, and the steel camel that holds a big ship off.
    fender(x, z, yaw = 0, y = 0) { d.lie(x, z, 1.65, 6.5, P.rubber, .5 + y, yaw); for (const k of [-2, 0, 2]) d.lie(x + Math.cos(yaw) * k, z - Math.sin(yaw) * k, 1.75, .5, P.dark, .5 + y, yaw); return d; },
    camel(x, z, l = 14, w = 6, yaw = 0, y = 0) { return d.in(x, z, yaw, () => { d.box(0, 0, l, w, 1.7, P.dark, -.5); d.plate(0, 0, l - .6, w - .6, tone(0x6a5a45, .8, .55), 1.22); for (const sz of [-1, 1]) d.box(0, sz * (w / 2 + .3), l - 1, .6, 1.4, P.rubber, -.2); }, y); },
    // A brow from the quay to a hull side: `rise` is how much higher the ship end is.
    brow(x, z, length, rise, yaw = 0) { const a = Math.atan2(rise, length), l = Math.hypot(length, rise);
      return d.in(x, z, yaw, () => { d.put(BOX, P.galv, length / 2, rise / 2 + .15, 0, l, .3, 1.6, 0, a); for (const sz of [-.8, .8]) d.put(BOX, P.white, length / 2, rise / 2 + .8, sz, l, 1, .08, 0, a); d.box(-1.6, 0, 3.2, 2.4, .5, P.galv); }); },
    // The light at a breakwater head: a banded tower with a lantern.
    light(x, z, colour = P.red, h = 11) { d.cyl(x, z, 3, .8, P.concrete); d.cyl(x, z, 1.5, h, P.white, .8); d.cyl(x, z, 1.56, h * .3, colour, .8 + h * .35); d.cyl(x, z, 2.1, .3, P.dark, h + .8); d.cyl(x, z, 1, 1.8, colour, h + 1.1); d.cone(x, z, 1.2, .9, P.dark, h + 2.9);
      return d.bulb(x, z, colour === P.green ? 'green' : 'red', 2.38, h + 3.74); },
    // A jet-blast fence: a leaning louvred steel face on braced frames, between two points, throwing the blast up from its (left-hand) face.
    blastFence(x0, z0, x1, z1, h = 4) {
      const l = Math.hypot(x1 - x0, z1 - z0);
      return d.in(x0, z0, Math.atan2(z0 - z1, x1 - x0), () => { d.put(BOX, P.galv, l / 2, h / 2, 0, l, h * 1.12, .25, 0, 0, -.42); d.box(l / 2, 1.9, l, 3.8, .12, P.concrete, 0);
        for (let i = 0; i <= Math.round(l / 5); i++) { const fx = i * l / Math.round(l / 5); d.put(BOX, P.steel, fx, h / 2, 1.5, .25, h * 1.05, .25, 0, 0, .36); d.box(fx, 1.4, .25, 2.6, .2, P.steel, .1); } });
    },
    // An earth berm from point to point: bulldozed, so its crest wanders in height and its sides slope.
    berm(x0, z0, x1, z1, {base = 11, h = 4.5, crest = .22, seed = 1, paintOf = P.earth} = {}) {
      const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(l / 12)), piece = l / n;
      return d.in(x0, z0, Math.atan2(z0 - z1, x1 - x0), () => { for (let i = 0; i < n; i++) { const k = hash(seed, i);
        d.taper((i + .5) * piece, (k - .5) * .5, piece + (i === 0 || i === n - 1 ? 7 : 1.5), base * (.97 + .06 * hash(seed + 2, i)), h * (.92 + .12 * k), shade(paintOf, .93 + .14 * hash(seed + 5, i)), 0, 0, i === 0 || i === n - 1 ? .7 : 1, crest, i === 0 ? .12 : i === n - 1 ? -.12 : 0, (hash(seed + 3, i) - .5) * .06); } });
    },
    // A heap of spoil, sand or aggregate: a few overlapping mounds.
    heap(x, z, r, h, paintOf = P.spoil, seed = 1) { for (let i = 0; i < 3; i++) { const a = hash(seed, i) * 6.28, o = i ? r * .45 : 0, k = i ? .6 + .3 * hash(seed + 1, i) : 1;
      d.put(CONE, shade(paintOf, .92 + .16 * hash(seed + 2, i)), x + Math.cos(a) * o, 0, z + Math.sin(a) * o, r * k, h * k, r * k * (.8 + .3 * hash(seed + 4, i)), a); } return d; },
    // A portable site cabin.
    cabin(x, z, yaw = 0, colour = P.white, l = 9) { return d.in(x, z, yaw, () => { d.box(0, 0, l, 3, 2.7, colour, .2); d.plate(0, 0, l - .3, 2.7, P.roofGrey, 2.92); d.box(l * .2, 1.52, 1, .06, 2, P.dark, .3); d.box(-l * .2, 1.52, 1.4, .06, .9, P.glass, 1.3); }); },
    // Construction materials laid down: 'pallets', 'pipes', 'rebar', 'blocks', 'drums' (cable drums), 'timber', 'bags'.
    materials(x, z, kind, {yaw = 0, n = 6, seed = 1} = {}) {
      return d.in(x, z, yaw, () => { for (let i = 0; i < n; i++) { const cx = (i % 3 - 1) * 4.2 + (hash(seed, i) - .5) * .6, cz = (Math.floor(i / 3) - (Math.ceil(n / 3) - 1) / 2) * 3.4 + (hash(seed + 1, i) - .5) * .5;
        if (kind === 'pipes') { for (let j = 0; j < 4; j++) d.lie(cx * 1.7, cz * .5 + j * .7 - 1, .3, 9, j % 2 ? P.pipe : shade(P.pipe, .85), .32 + (i % 2) * .5); }
        else if (kind === 'rebar') d.box(cx * 1.6, cz * .6, 11, .9, .35, tone(0x7a4a36, .9, .58), .1 + (i % 2) * .2, (hash(seed + 2, i) - .5) * .1);
        else if (kind === 'blocks') d.box(cx * .8, cz * .9, 2.4, 2.4, 1.2 * (1 + Math.floor(hash(seed + 3, i) * 2)), shade(P.fresh, .92 + .1 * hash(seed + 6, i)));
        else if (kind === 'drums') { d.put(TUBE, P.timber, cx, 1.1, cz, 1.1, 1.3, 1.1, 0, 0, Math.PI / 2); d.put(TUBE, P.cable, cx, 1.1, cz, .8, 1.05, .8, 0, 0, Math.PI / 2); }
        else if (kind === 'timber') d.box(cx, cz, 3.6, 1.2, .5 + .4 * hash(seed + 3, i), P.timber, .1, (hash(seed + 2, i) - .5) * .2);
        else if (kind === 'bags') d.box(cx * .8, cz * .8, 1.3, 1.3, 1, shade(P.white, .9 + .1 * hash(seed + 3, i)), .15);
        else { d.box(cx * .8, cz * .9, 1.2, 1.1, .14, P.timber); d.box(cx * .8, cz * .9, 1.1, 1, .5 + .9 * hash(seed + 3, i), [P.sandbag, P.fresh, tone(0x4f6f8a, .5, .5), P.white][Math.floor(hash(seed + 4, i) * 4)], .14); } } });
    },
    // Tracked construction plant in site yellow: an excavator with its boom reaching forward, or a bulldozer with its blade.
    excavator(x, z, yaw = 0, reach = 6) { return d.in(x, z, yaw, () => { for (const sz of [-1.3, 1.3]) d.box(0, sz, 4.4, .7, .9, P.dark);
      d.box(-.3, 0, 3.4, 2.7, 1.5, P.plant, .9); d.box(.4, -.7, 1.5, 1.1, 1.3, P.glass, 2.3); d.box(-1.6, 0, 1.2, 2.6, .9, P.dark, 1.6);
      d.put(BOX, P.plant, 1.2 + reach * .3, 3.6, .6, reach * .8, .5, .45, 0, .55); d.put(BOX, P.plant, 1.2 + reach * .8, 3.2, .6, reach * .62, .4, .4, 0, -.85); d.box(1.2 + reach * 1.02, .6, 1, 1.1, .9, P.dark, .3); }); },
    dozer(x, z, yaw = 0) { return d.in(x, z, yaw, () => { for (const sz of [-1.2, 1.2]) d.box(0, sz, 4.2, .6, 1, P.dark); d.box(-.2, 0, 3.4, 2, 1.3, P.plant, .8); d.box(-.8, 0, 1.5, 1.7, 1.3, P.glass, 2.1); d.box(2.7, 0, .4, 3.6, 1.3, P.steel, .1); }); },
    roller(x, z, yaw = 0) { return d.in(x, z, yaw, () => { d.lie(1.6, 0, .75, 2.1, P.steel, .75, Math.PI / 2); d.box(-.8, 0, 2.6, 1.9, 1.3, P.plant, .5); d.box(-.6, 0, 1.2, 1.5, 1, P.glass, 1.8); d.lie(-1.6, 0, .7, 2, P.rubber, .7, Math.PI / 2); }); },
    // A trench of turned ground with its spoil thrown up along one side: how a cable run shows before it is backfilled.
    trench(points, w = 1.5) {
      for (let i = 1; i < points.length; i++) { const [x0, z0] = points[i - 1], [x1, z1] = points[i], l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l;
        d.run(x0, z0, x1, z1, w, 0, P.turned, .07); d.spot(x1, z1, w / 2, P.turned, .07);
        const n = Math.max(1, Math.round(l / 7));
        for (let j = 0; j < n; j++) { const f0 = j / n, f1 = (j + 1) / n, o = w * .5 + 1 + .25 * hash(i * 31 + j, 5);
          d.in(x0 + (x1 - x0) * (f0 + f1) / 2 + nx * o, z0 + (z1 - z0) * (f0 + f1) / 2 + nz * o, Math.atan2(z0 - z1, x1 - x0), () => d.taper(0, 0, l / n + .6, 2, .5 + .3 * hash(i * 17 + j, 2), shade(P.graded, .9 + .12 * hash(j, i)), 0, 0, .9, .25)); } }
      return d;
    },
    // Wheel tracks worn through points: two pale ruts a track-width apart, wandering a little.
    tracks(points, gauge = 2.2, kind = 'rut', seed = 1) {
      for (let i = 1; i < points.length; i++) { const [x0, z0] = points[i - 1], [x1, z1] = points[i], l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l, nz = (x1 - x0) / l, yaw = Math.atan2(z0 - z1, x1 - x0);
        for (const sgn of [-1, 1]) for (const o of [0, .5]) d.stain(kind, (x0 + x1) / 2 + nx * sgn * (gauge / 2 + o), (z0 + z1) / 2 + nz * sgn * (gauge / 2 + o), l + .6, .6 + .3 * hash(seed, i), yaw);
        d.stain(kind, (x0 + x1) / 2, (z0 + z1) / 2, l, gauge + 2.6, yaw, false, .03); }
      return d;
    },
    // The paint of a runway lying along x from x0 to x1, centred on z: thresholds, numbers, centreline, aiming points,
    // touchdown-zone bars and side stripes, with the rubber that landings leave. `ends` says which ends have a threshold in view.
    runway(x0, x1, z, width, {surface = P.old, numbers = ['09', '27'], ends = [true, true], y = .06, seed = 3, stripe = d.line} = {}) {
      const range = [d.kit.triangles * 3];
      runwayPaint.push(range);
      const white = paint(WHITE, surface), half = width / 2;
      stripe(x0 + 2, z - half + 1.5, x1 - 2, z - half + 1.5, .9, white, y); stripe(x0 + 2, z + half - 1.5, x1 - 2, z + half - 1.5, .9, white, y);
      [[x0, 1], [x1, -1]].forEach(([end, dir], side) => {
        if (!ends[side]) return;
        const keys = Math.floor((width - 9) / 3.6 / 2) * 2;
        for (let i = 0; i < keys; i++) { const off = (i - (keys - 1) / 2) * 3.6 + Math.sign(i - (keys - 1) / 2) * 1.4; d.plate(end + dir * 21, z + off, 30, 1.8, white, y); }
        d.plate(end + dir * 4.5, z, 1.8, width - 3, white, y);
        d.figures(numbers[side], end + dir * 46, z, 9, white, y, -dir * Math.PI / 2);
        for (const sz of [-1, 1]) d.plate(end + dir * 400, z + sz * 14, 52, 8, white, y);
        [[150, 3], [300, 3], [450, 2], [600, 2], [750, 1], [900, 1]].forEach(([at, bars]) => { for (const sz of [-1, 1]) for (let b = 0; b < bars; b++) d.plate(end + dir * (at + 11), z + sz * (10 + b * 3.2), 22.5, 1.8, white, y); });
        // Turn the same paired traces in towards the centre at each end.
        const span = 890 + 120 * hash(seed, side);
        d.stain('touchdown', end + dir * (112 + span / 2), z, span, 20 + 3 * hash(seed + 1, side),
          dir > 0 ? 0 : Math.PI, false, y - .02);
      });
      const a = x0 + (ends[0] ? 70 : 10), b = x1 - (ends[1] ? 70 : 10);
      stripe(a, z, b, z, .9, white, y, 30, 20);
      range.push(d.kit.triangles * 3);
      return d;
    },
    // A helicopter landing mark: a circle and an H.
    helipad(x, z, r = 12, on = P.concrete) { const white = paint(WHITE, on); d.hoop(x, z, r, white, .07); d.figures('H', x, z, r * .9, white, .07); return d; },
    // A sports court painted on a slab: every garrison has them, and they give scale.
    court(x, z, yaw = 0, detailed = false) {
      return d.in(x, z, yaw, () => {
        d.plate(0, 0, 32, 19, P.court, .05);
        const w = paint(WHITE, P.court);
        d.plate(0,0,.12,15,w,.08);
        d.arc(0,0,1.8,0,2*Math.PI,.12,w,.08,28);
        for (const s of [-1,1]) {
          d.plate(0,s*7.5,28,.12,w,.08);
          d.plate(s*14,0,.12,15,w,.08);
          d.box(s*14.6,0,.24,.24,3.42,P.steel);
          if (!detailed) {
            d.box(s*14.45,0,.1,1.8,1.05,P.white,2.92);
            continue;
          }
          d.plate(s*8.2,0,.12,4.9,w,.08);
          for (const v of [-2.45,2.45]) d.plate(s*11.1,v,5.8,.12,w,.08);
          const a = s>0 ? Math.PI/2 : -Math.PI/2;
          d.arc(s*8.2,0,1.8,a,a+Math.PI,.12,w,.08,12);
          d.arc(s*12.4,0,6.7,a,a+Math.PI,.12,w,.08,22);
          for (const v of [-6.7,6.7]) d.plate(s*13.2,v,1.6,.12,w,.08);
          // Upright boards on cantilever supports, with rims facing in.
          d.box(s*13.7,0,1.86,.17,.15,P.steel,3.28);
          d.box(s*12.8,0,.09,1.8,1.05,P.white,2.92);
          d.hoop(s*12.49,0,.26,P.orange,3.05);
        }
      });
    },
  };
}

// Side of a revetted pad. Keep the bulldozer's seeded offsets and
// heights, but carry each slope continuously round the open end.
function padFlank(d, x, half, seed) {
  const start = -half - 4, end = half - 1, n = Math.max(2, Math.round((end - start) / 12));
  const step = (end - start) / n, left = [], right = [], arc = [], segments = 18;
  for (let i = 0; i < n; i++) {
    const k = hash(seed, i), centre = x - (k - .5) * .5;
    const width = Math.min(5.5 * (.97 + .06 * hash(seed + 2, i)), Math.abs(centre) - half - 1.5);
    const ridge = centre - width * (hash(seed + 3, i) - .5) * .12, height = 4.5 * (.92 + .12 * k);
    function station(t, z, topZ = z) {
      return [[centre + t * width, 0, z], [ridge + t * width * .22, height, topZ]];
    }
    // Start under the north run with the same battered end as d.berm.
    const z = i ? start + (i + .5) * step : start - 3.5;
    const topZ = i ? z : z + .27 * (step + 7);
    left.push(station(-1, z, topZ));
    right.push(station(1, z, topZ));
    if (i === n - 1) {
      const shoulder = end - 3;
      left.push(station(-1, shoulder));
      right.push(station(1, shoulder));
      for (let j = 1; j < segments; j++) {
        const angle = j * Math.PI / segments, v = Math.sin(angle);
        arc.push(station(-Math.cos(angle), shoulder + 11 * v, shoulder + 1.65 * v));
      }
    }
  }

  // A pair of rings, each ordered from the north down the left side,
  // round the toe and back up the right. Share normals round the toe,
  // but keep the crease at the crest and the underside sharp.
  const ring = [...left, ...arc, ...right.reverse()], count = ring.length;
  const positions = ring.flat(2), faces = [];
  for (let i = 0; i < count; i++) {
    const a = 2 * i, b = 2 * ((i + 1) % count);
    faces.push(a,b,b+1, a,b+1,a+1);
  }
  const floor = count * 2, top = floor + count;
  for (const [p] of ring) positions.push(...p);
  for (const [,p] of ring) positions.push(...p);
  function deck(a,b,c) {
    faces.push(top+a,top+b,top+c, floor+a,floor+c,floor+b);
  }
  for (let i = 0; i < n; i++) {
    const j = count - 1 - i;
    deck(i,i+1,j-1);
    deck(i,j-1,j);
  }
  for (let i = 1; i < segments; i++) deck(n,n+i,n+i+1);
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setIndex(faces);
  shape.computeVertexNormals();
  const first = d.kit.triangles * 3;
  d.put(shape, shade(P.earth, .93 + .14 * hash(seed + 5, n - 1)), 0, 0, 0, 1, 1, 1);
  shape.dispose();

  // Bake optical wear once, after the kit has expanded the indexed
  // faces. Carry a common wash down each slope, with damp soil at the
  // foot. Match the duplicated vertices at the sharp normal changes.
  const wear = [];
  for (let i = 0; i < count; i++) {
    const wash = hash(seed + 29, i) ** 3;
    const sand = .96 + .14 * hash(seed + 13, i);
    wear[2*i] = wear[floor+i] = sand * (.86 - .13 * wash);
    wear[2*i+1] = wear[top+i] = sand * (1.03 - .075 * wash);
  }
  return color => {
    for (let i = 0; i < faces.length; i++) {
      const j = first + i, k = wear[faces[i]];
      color.setXYZ(j, color.getX(j) * k, color.getY(j) * k, color.getZ(j) * k);
    }
  };
}

// ---- The five structures the scenes and the ground scatter have always called.
const made = new Map();
const once = (key, build) => { if (!made.has(key)) made.set(key, build()); return made.get(key); };
const shared = build => { const d = draft(); build(d); return d.kit.geometry(); };
const stand = (g, geometry, x, z, rot = 0, name = '') => { const m = kitMesh(geometry); m.position.set(x, 0, z); m.rotation.y = rot; m.name = name; g.add(m); return m; };

export const works = {
  draft,
  // A building l by w by h standing at (x, z): what it is follows from its proportions, as it does in imagery.
  // Long and narrow and tall enough is an accommodation block, broad is a steel shed, small is a hut.
  building(g, x, z, l, w, h, color = 0xb5b2a8, rot = 0) {
    const seed = Math.round(l * 13 + w * 71 + h * 29), wall = tone(color, .7, .55), d = draft();
    if (h >= 9.5 && l >= 3 * w) d.block(0, 0, l, w, Math.max(2, Math.round((h - .6) / 3.3)), {wall, hip: hash(seed, 1) > .6, roof: hash(seed, 1) > .6 ? P.roofRed : P.roofFlat, seed});
    else if (w >= 24) d.shed(0, 0, l, w, h, {wall, roof: [P.roofBlue, P.roofGrey, P.roofBlue, P.roofGreen][Math.floor(hash(seed, 2) * 4)], style: w > 52 ? 'vault' : 'pitch', doors: Math.max(2, Math.round(l / 30)), seed, apron: 8});
    else d.shed(0, 0, l, w, h, {wall, roof: [P.roofFlat, P.roofBlue, P.roofRed, P.roofGrey, P.roofFlat][Math.floor(hash(seed, 3) * 5)], style: hash(seed, 4) > .5 ? 'flat' : hash(seed, 5) > .5 ? 'hip' : 'pitch', doors: l > 24 ? 1 : 0, seed});
    const geometry = d.kit.geometry(); geometry.userData.shared = false;
    return stand(g, geometry, x, z, rot, 'building');
  },
  // A newly cleared pad `size` square, its top half a metre above the ground it is added to: bright graded coral fill with battered edges,
  // a cast slab in the middle still showing its pour joints, and survey stakes at the corners. Revetted, it has bulldozed earth berms on
  // its north, west and east sides and stands open to the south.
  pad(g, x, z, size, revetted) {
    return stand(g, once(`pad/${size}/${!!revetted}`, () => {
      const d = draft(), weather = [];
      const half = size / 2, slab = Math.round(size * .56);
      d.taper(0, 0, size + 3, size + 3, .5, P.coral, 0, 0, size / (size + 3), size / (size + 3)); d.plate(0, 0, size, size, P.coral, .51);
      for (let i = 0; i < 14; i++) d.plate((hash(i, 3) - .5) * (size - 8), (hash(i, 4) - .5) * (size - 8), 4 + 9 * hash(i, 5), 3 + 7 * hash(i, 6), shade(P.coral, .93 + .09 * hash(i, 7)), .515 + i * .0005, hash(i, 8) * 3);
      d.plate(0, 0, slab, slab, P.fresh, .53); for (const o of [-slab / 4, 0, slab / 4]) { d.plate(o, 0, .14, slab, P.joint, .54); d.plate(0, o, slab, .14, P.joint, .54); }
      for (const [bx, bz, bl, bw] of [[0, -slab / 2, slab + .4, .3], [0, slab / 2, slab + .4, .3], [-slab / 2, 0, .3, slab], [slab / 2, 0, .3, slab]]) d.box(bx, bz, bl, bw, .12, P.timber, .5);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { d.pole(sx * (half - 1), sz * (half - 1), .09, 1.3, P.orange, .5); d.plate(sx * (half - 1), sz * (half - 1), .9, .9, P.orange, .54); }
      if (revetted) { const o = half + 7;
        d.berm(-o - 4, -o, o + 4, -o, {seed: 3});
        weather.push(padFlank(d, -o, half, 11), padFlank(d, o, half, 19));
      }
      const geometry = d.kit.geometry();
      for (const tint of weather) tint(geometry.attributes.color);
      return geometry;
    }), x, z, 0, 'pad');
  },
  // A weather radar: a white radome of 6 m on a lattice mast, with its equipment cabin, standing in the open.
  dome(g, x, z) {
    return stand(g, once('dome', () => shared(d => {
      d.box(0, 0, 7, 7, .3, P.fresh, .5);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { d.put(BOX, P.galv, sx * 1.9, 5.8, sz * 1.9, .3, 10.2, .3, 0, sx * .09, -sz * .09); }
      for (const y of [3.4, 6.2, 9]) for (const [bx, bz, bl, bw] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) { const k = 2.2 - (y - .8) * .09; d.box(bx * k, bz * k, bl * 2 * k + .2, bw * 2 * k + .2, .2, P.galv, y); }
      d.box(0, 0, 4.6, 4.6, .3, P.steel, 10.8); for (const [bx, bz, bl, bw] of [[0, -2.3, 4.6, .08], [0, 2.3, 4.6, .08], [-2.3, 0, .08, 4.6], [2.3, 0, .08, 4.6]]) d.box(bx, bz, bl, bw, 1, P.galv, 11.1);
      d.cyl(0, 0, 1.5, .7, P.white, 11.1); d.ball(0, 0, 3.05, P.white, 14.1);
      // Keep the equipment cabin on the original slab. Its plinth
      // straddles a pour joint and the service door opens to the south.
      d.box(8, 3, 5.18, 3.58, .18, P.concrete, .5);
      d.box(8, 3, 5, 3.4, 2.56, P.white, .67);
      d.box(8, 3, 5.15, 3.55, .11, P.roofGrey, 3.21);
      d.box(7.52, 4.93, 1.67, .62, .2, P.fresh, .5);
      d.box(7.52, 4.717, 1.39, .08, 2.17, P.steel, .68);
      d.box(7.52, 4.764, 1.2, .055, 2.05, shade(P.white, .7), .7);
      d.box(7.97, 4.82, .09, .105, .34, P.dark, 1.57);
      d.box(7.52, 4.84, 1.64, .38, .09, P.galv, 2.84);
      d.box(4.6, 2.4, 4, .3, .25, P.cable, .5);
      d.box(8, .4, 1.4, 1, 1.1, P.galv, .5);
    })), x, z, 0, 'dome');
  },
  // A desalination plant: a long low building, and a row of four cylindrical storage tanks joined by a pipe manifold.
  plant(g, x, z) {
    return stand(g, once('plant', () => shared(d => {
      d.in(0, 0, 0, () => {
        d.shed(0, -10, 34, 12, 5.4, {wall: tone(0xa9b5b8, .8, .6), roof: P.roofGrey, style: 'pitch', doors: 2, seed: 9});
        for (let i = 0; i < 4; i++) { const tx = -15 + i * 10; d.tank(tx, 10, 4, 7); d.box(tx, 3.6, .5, 5, .5, P.pipe, .4); d.box(tx, 5.9, .9, .9, 1, P.dark, .2); }
        d.box(0, 1.2, 32, .6, .6, P.pipe, .4); d.box(-16.5, -1.6, .6, 6, .6, P.pipe, .4);
        for (let i = 0; i < 3; i++) d.box(-10 + i * 6, -2.2, 4.4, 1.5, 1.6, tone(0x4f7f9a, .9, .55), 0);
        d.box(19, -6, 2.6, 2.6, 2.4, P.galv);
      }, .5);
    })), x, z, 0, 'plant');
  },
  // Staging round a hull in dock, `l` long (north to south) and `w` between its two faces: scaffold towers of standards and ledgers with
  // boarded lifts down both sides, and gangways across the hull between them.
  staging(g, x, z, l, w) {
    return stand(g, once(`staging/${l}/${w}`, () => shared(d => {
      const tube = tone(0xb9a15a, .85, .5), board = tone(0x9c8552, .5, .52), net = tone(0x4f7a5c, .4, .5), bays = Math.round(l / 6);
      for (const sx of [-1, 1]) {
        const fx = sx * (w / 2 + 1);
        for (let i = 0; i <= bays; i++) for (const o of [-1, 1]) d.box(fx + o * .9, -l / 2 + i * l / bays, .14, .14, 13, tube);
        for (const y of [3, 6, 9, 12]) { d.box(fx, 0, 1.9, l, .12, board, y); d.box(fx + sx * .95, 0, .08, l, 1, tube, y + .1); }
        for (let i = 0; i < bays - 2; i += 3) d.box(fx + sx * 1, -l / 2 + (i + 1.5) * l / bays, .06, l / bays * 2.6, 5.6, net, 6.3);
        d.box(fx + sx * 2.6, -l / 2 + 8, 2.4, 6, 12, tube, 0); d.box(fx + sx * 2.6, l / 2 - 8, 2.4, 6, 12, tube, 0);
      }
      for (let i = 0; i < 6; i++) { const gz = -l / 2 + (i + .5) * l / 6; d.box(0, gz, w + 2, 1.2, .14, board, 12); for (const o of [-.6, .6]) d.box(0, gz + o, w + 2, .06, 1, tube, 12.1); }
    })), x, z, 0, 'staging');
  },
};

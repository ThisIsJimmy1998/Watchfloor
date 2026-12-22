// Aircraft, vehicles, radars and launchers, and the nets, covers and smoke that hide them, in metres.
// Each stands on the ground at y = 0 of the group it is added to. Sizes follow the recognition keys in target-data.js.
//
// Every model is drawn the way an imagery analyst would check it: the planform first (what a satellite sees),
// then the height and what it stands on (what casts the shadow), then the features that tell one type from
// another. Each is one merged mesh (see kit() in target-core.js) whose geometry is built once and shared by
// every copy, so a hardstand of a hundred vehicles is a hundred draw calls and one geometry.
import * as THREE from 'three';
import {COAT, aircraftMaterial, aircraftWheel, gearLinkage, stencil} from './aircraft-finish.js';
import {closeDetail} from './aircraft-lod.js';
import {ferryCrowd} from './ferry-crowd.js';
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
function loft(s, rings, paint, {caps = [false, false], capPaint, flat = false, crease} = {}) {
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
      // Keep the normals of opposite skins separate at a sharp trailing edge.
      const sharp = flat || j === crease || k === crease;
      if (out) s.quad(a, b, c, d, p, sharp); else s.quad(d, c, b, a, p, sharp);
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
function surface(s, stations, place, paint, {profile = foil, chord = CHORD, tip = true, root = false, crease} = {}) {
  const rings = stations.map(([span, lead, trail, thick, lift = 0]) => [
    ...chord.map(v => place(lerp(lead, trail, v), lift + thick / 2 * profile(v), span)),
    ...chord.slice(1, -1).reverse().map(v => place(lerp(lead, trail, v), lift - thick / 2 * profile(v), span))]);
  loft(s, rings, paint, {caps: [root, tip], crease});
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
// A canard delta drawn from the supplied J-20 photos. Keep the exercise's
// existing 22 by 15 m footprint, wheel stance and sensor palette.
const JET = {
  skin: tone(0x747e89, .95, .62), panel: tone(0x606a78, .95, .62), belly: tone(0x929ba2, .95, .6), radome: tone(0x495561, .7, .58),
  glass: tone(0x1a2231, .6, .4), frame: tone(0x373f49, .9, .6), metal: tone(0x4f4d4b, 1, .92),
  petal: tone(0x2a2928, 1, .98), pipe: tone(0x0e0d0d, .3, 1), duct: tone(0x121416, .25, .5),
  cap: tone(0xc1c9cc, .9, .58), leg: tone(0xbfc4c6, .95, .5), mark: tone(0xa4adb1, .95, .62), line: tone(0x414c56, .95, .62),
};
// [lateral station, leading x, trailing x, thickness] for both silhouettes.
const DELTA = [[1.92, .92, -8.55, .51], [7.5, -4.68, -6.39, .11]];
const CANARD = [[1.52, 4.69, 1.18, .22], [4.76, 2.25, 1.39, .08]];

// Bake an irregular two-tone finish into the existing colour stream. Use
// positions in metres so the same patch continues over adjoining fairings.
// The greys come from the daylight reference, with darker outer panels.
function jetLivery(geometry) {
  if (geometry.userData.livery) return;
  const {position:p,normal,color}=geometry.attributes;
  const ref=new THREE.Color(JET.skin.color);
  const dark=new THREE.Color(0x535c68), light=new THREE.Color(0x7e8791);
  const colour=new THREE.Color(), smooth=THREE.MathUtils.smoothstep;
  const glazing=new THREE.Color(JET.glass.color), reflected=new THREE.Color(0x8696a7);
  for(let i=0;i<p.count;i++) {
    colour.fromBufferAttribute(color,i);
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
    if(Math.abs(colour.r-glazing.r)+Math.abs(colour.b-glazing.b)<1e-6) {
      // Follow the curved crown with a broad sky reflection and a narrower
      // windscreen glint. Keep smoke visible down at the sill.
      const up=normal.getY(i);
      const sky=.46*smooth(up,.31,.97);
      const windscreen=smooth(x,4.61,6.57)*(1-smooth(x,6.79,7.48));
      const glint=Math.exp(-((up-.82)**2)*52)*(.11+.32*windscreen);
      colour.lerp(reflected,.045+sky+glint);
      color.setXYZ(i,colour.r,colour.g,colour.b);
      continue;
    }
    if (Math.abs(colour.r-ref.r)+Math.abs(colour.b-ref.b)>1e-6) continue;
    const u=x*.391+z*.214+Math.sin(.63*x+.51*z)*.273;
    const v=z*.67+y*.391+Math.sin(x*1.013)*.37;
    const patch=.73*lump(127,u,v)+.27*lump(42,u*2.61,v*2.24);
    const amount=patch+.102*smooth(Math.abs(z),3.7,6.1)+.215*smooth(y,3.51,5.1);
    colour.copy(light).lerp(dark,.083+.736*smooth(amount,.487,.57));
    colour.multiplyScalar(.92+.116*lump(3560,x*.65,z*.96));
    color.setXYZ(i,colour.r,colour.g,colour.b);
  }
  geometry.userData.livery=true;
}

// The flyby uses its own restrained markings and a closed belly. The
// parked version keeps its original palette, markings and undercarriage.
export function airborneFighter(body) {
  fighterModel(body,true);
  const result=body.geometry();
  jetLivery(result);
  return result;
}

// Route both kit primitives and painted skin faces to one moving part. Static
// aircraft keep their original combined kit and paint order.
function sortiePart(k, s, parts, name, draw) {
  if (!parts) return draw(k, s);
  const piece = kit(), faces = skin();
  draw(piece, faces);
  faces.into(piece);
  parts[name] = piece.geometry();
}

const sorties = new Map();
export function sortieParts(kind) {
  if (sorties.has(kind)) return sorties.get(kind);
  const body = kit(), parts = {};
  if (kind === 'fighter') fighterModel(body, false, parts);
  else if (kind === 'uav') uavModel(body, parts);
  else throw new RangeError('Unknown sortie aircraft ' + kind);
  parts.body = body.geometry();
  if (kind === 'fighter') Object.values(parts).forEach(jetLivery);
  sorties.set(kind, parts);
  return parts;
}

function fighterModel(k,flying=false,parts) {
  const s=skin(), c=flying ? {
    ...JET,
    glass:{...JET.glass,coat:COAT.glass},
    metal:{...JET.metal,coat:COAT.alloy},
    petal:{...JET.petal,coat:COAT.alloy},
  } : JET;
  const accent=flying ? tone(0x8c403d,.95,.62) : c.mark;
  const coat = (p,n) => n[1]<-.32 ? c.belly : c.skin;
  // A pointed, creased forebody. The ridge at each shoulder rises into
  // the rear fairing, with a broad shallow trough between the two.
  const forward = [[11,2.32,.018,.012,.013,1.69],[10.46,2.375,.367,.289,.234,1.69],
    [9.51,2.466,.745,.574,.512,1.72],[8.37,2.521,.932,.726,.675,1.67],
    [7.51,2.54,1.004,.794,.701,1.63],[6.08,2.558,1.074,.849,.812,1.64],
    [5.07,2.59,1.183,.928,.846,1.74],[3.5,2.62,1.654,.98,.9,2.04],
    [1.53,2.62,2.121,.971,.91,2.31],[-.28,2.62,2.279,.907,.954,2.55],
    [-2.34,2.62,2.369,.845,1,2.66],[-4.71,2.57,2.339,.819,.908,2.67],
    [-6.47,2.532,2.271,.797,.872,2.666],[-8.073,2.497,2.023,.584,.698,2.81],
    [-8.553,2.461,1.748,.418,.573,2.92],[-8.687,2.47,1.5,.27,.423,2.795]];
  const contour=spline(forward);
  const smooth=THREE.MathUtils.smoothstep;
  function at(x,angle,lift=.014) {
    const [,y,w,up,down,e]=contour(x),u=Math.sin(angle),v=Math.cos(angle);
    const z=(w+lift)*Math.sign(u)*Math.abs(u)**(2/e);
    const crest=smooth(-x,-1.5,6.1)*smooth(x,-8.82,-7.75);
    const ridge=d=>Math.exp(-d*d);
    const relief=.093*ridge((Math.abs(z)-1.24)/.39)-.316*ridge(z/.915);
    const h=(v>=0 ? up+lift : -down-lift)*Math.abs(v)**(2/e);
    return [x,y+h+crest*relief*smooth(v,.08,.704),z];
  }
  const ring=(x,lift=0)=>Array.from({length:36},(_,i)=>at(x,TAU*i/36,lift));
  const stations=forward.flatMap(([x],i)=> {
    const next=forward[i+1]?.[0];
    if (next==null) return [x];
    const count=Math.ceil((x-next)/.318);
    return Array.from({length:count},(_,j)=>lerp(x,next,j/count));
  });
  loft(s,stations.map(x=>ring(x)),(p,n)=>p[0]>8.37 ? c.radome : coat(p,n),{caps:[true,true]});
  for(const u of [8.37,3.702,-.32,-5.97]) loft(s,[ring(u+.014,.01),ring(u-.014,.01)],c.line);
  // The dark sill is sunk into the skin. Give the acrylic a narrow lip,
  // a copper highlight over the windscreen and two tapered canopy hoops.
  const hood=[[7.691,.164,.064],[7.415,.344,.256],[6.998,.514,.507],
    [6.306,.603,.671],[5.496,.614,.68],[4.781,.527,.511],
    [4.175,.384,.303],[3.887,.259,.182],[3.712,.137,.059]];
  const arch=spline(hood);
  const hoodRows=Array.from({length:27},(_,i)=>{
    const [x,w,h]=arch(lerp(7.691,3.712,i/26));
    const base=3.263+(7.691-x)*.062;
    return Array.from({length:19},(_,j)=>{
      const a=(j-9)*.191;
      return [x,base+h*Math.cos(a),w*Math.sin(a)];
    });
  });
  const copper=tone(0x4a4746,.6,.4);
  loft(s,hoodRows,(p,n,i,j)=>{
    if (j===0||j>=17||i===4||i===20||i>=24) return c.frame;
    if (i===3&&j>5&&j<12) return copper;
    return c.glass;
  },{caps:[true,true]});
  function hub(s,x,z,r,w,side) {
    const at=(a,d)=>[x+r*d*Math.sin(a),r+r*d*Math.cos(a),z+side*w*.467];
    for(let i=0;i<8;i++) {
      const angle=i*TAU/8;
      for(const [d,size,paint] of [[.365,.067,c.line],[.223,.041,c.leg]]) {
        const [u,h,b]=at(angle,d);
        facing(s,Array.from({length:7},(_,j)=>[u+size*r*Math.cos(j*TAU/7),h+size*r*Math.sin(j*TAU/7),b]),
          [0,0,side],paint);
      }
    }
  }
  // Clipped corners follow the sloping lower skin. Raised ribs and the
  // diagonal braces catch the sun underneath a parked aircraft.
  function door(s,x,y,z,side,l,h) {
    const place=(u,v,b=0)=>[x+l*(u-.5-.105*v),y-h*v,z+side*(.307*v+b)];
    const corners=[[0,0],[1,0],[.973,.736],[.815,1],[.167,.916],[.032,.768]];
    const shell=corners.map(([u,v])=>place(u,v));
    const back=corners.map(([u,v])=>place(u,v,-.049));
    facing(s,shell,[0,.307,side],c.belly);
    facing(s,back,[0,-.307,-side],c.line);
    for(let i=0;i<corners.length;i++) {
      const j=(i+1)%corners.length;
      facing(s,[shell[i],shell[j],back[j],back[i]],[i<3?1:-1,i===0?1:-1,0],c.mark);
    }
    for(const u of [.232,.768]) {
      tube(s,place(u,.058,-.079),place(u,.824,-.073),.03,.023,6,c.leg);
      tube(s,place(u-.073,.04,.014),place(u+.075,.04,.014),.026,.026,6,c.line);
    }
    tube(s,place(.18,.235,-.073),place(.81,.263,-.073),.024,.024,6,c.leg);
    tube(s,place(.31,.695,-.073),place(.737,.21,-.073),.024,.024,6,c.leg);
  }
  // Thin pale perimeter, a recessed trailing joint and segmented centre panels.
  const chord = [0,.012,.026,.064,.072,.11,.18,.27,.39,.54,.69,.744,.75,.757,.82,.92,.93,.982,1];
  const coatFoil = (p,n,i,j) => {
    const f = chord[Math.min(j,36-j)];
    if (f < .065 || f >= .93) return c.cap;
    if (f >= .744 && f < .757) return c.line;
    return n[1] < -.25 ? c.belly : coat(p,n);
  };
  for (const side of SIDES) {
    const z = side * 1.23;
    // Small subdued serial, step pad and a pair of removable cheek panels.
    k.part(stencil(flying?'R8':'1208',.235,(u,v) => at(6.69+side*u,side*(1.36-v),.022)),c.mark);
    for (const [x,a,w,h] of [[5.22,1.17,.72,.4],[1.42,.25,1.38,.31],[-4.88,.31,1.15,.32]]) {
      const path = [[.13,0],[.88,0],[1,.18],[1,.82],[.88,1],[.13,1],[0,.81],[0,.19],[.13,0]];
      for (let i=1; i<path.length; i++) {
        const pt = ([u,v]) => at(x+u*w,side*(a+v*h));
        tube(s,pt(path[i-1]),pt(path[i]),.014,.014,5,c.line,{caps:[false,false]});
      }
      for(const u of [.11,.89]) for(const v of [.096,.904]) {
        const x0=x+u*w,t=side*(a+v*h);
        facing(s,Array.from({length:7},(_,j)=>at(x0+.029*Math.sin(TAU*j/7),t+.023*Math.cos(TAU*j/7),.026)),
          [0,Math.cos(t),Math.sin(t)],c.mark);
      }
    }
    // A slim raised bead along the edge of the dark sill.
    const bead=j=>hoodRows[j][side>0 ? 18 : 0];
    for(let j=1;j<=25;j+=2) tube(s,bead(j-1),bead(j+1),.019,.019,6,c.line,{caps:[false,false]});
    // Small pale labels by the cockpit and down the crown, with a line
    // of rectangular service panels around the broad wing fairing.
    const patch=(u,a,w,h,paint)=>{
      const corners=[[-.44,-.5],[.38,-.5],[.5,-.261],[.5,.441],[.401,.5],[-.5,.5]];
      const points=corners.map(([t,v])=>at(u+w*t,side*(a+h*v),.016));
      facing(s,points,[0,Math.cos(a),side*Math.sin(a)],paint);
    };
    for(const [u,a,w,h] of [[8.06,.263,.144,.157],[3.318,.279,.373,.119],
      [1.672,.116,.239,.068],[-2.267,.617,.188,.059],[-6.82,1.173,.225,.091]]) patch(u,a,w,h,c.cap);
    for (const [u,a] of [[3.101,.587],[.319,.226],[-3.17,.389],[-6.615,.832]]) patch(u,a,.264,.069,c.panel);
    for(let j=0;j<5;j++) {
      patch(-2.7+j*.084,.11,.048,.099,c.line);
      patch(4.11+j*.063,.494,.042,.079,c.line);
    }
    // Recessed shoulder inlets, separate rounded rear fairings and dark collars.
    const mouth = (x, w, h) => section(x, 2.41, side*1.49, w, h, h, 24, 3.3)
      .map(([u, v, d]) => [u + (v-2.41)*.42, v, d + side*(v-2.41)*.27]);
    loft(s, [mouth(4.65, .47, .51), mouth(4.49, .54, .58), section(2.73, 2.5, side*1.37, .83, .69, .81, 24, 3),
      section(-.52, 2.52, side*1.29, .92, .77, .82, 24, 3)], (p, n, i) => i ? coat(p, n) : c.mark);
    loft(s, [mouth(4.65, .47, .51), mouth(4.47, .39, .43)], c.duct);
    facing(s, mouth(4.47, .39, .43), [1, 0, 0], c.duct);
    body(s, [[-2.1, 2.57, .64, .65, .69], [-5, 2.52, .96, .87, .91], [-7.04, 2.47, .9, .85, .88],
      [-8.79, 2.39, .79, .77, .79], [-9.82, 2.37, .7, .7, .7]],
      (p,n)=>p[0]<-9.142 || p[0]<-8.12 && n[1]<.47 ? c.metal : coat(p,n),{z,n:28,step:.44});
    const collar=(x,r,offset=0)=>section(x,2.37,z,r,r,r,40)
      .map(([u,v,d],i)=>[u+offset*(1+Math.cos(i*Math.PI/2)),v,d]);
    loft(s,[collar(-9.82,.7),collar(-9.87,.72),collar(-10.19,.69),collar(-10.35,.68,.034),
      collar(-11,.55,.061)],(p,n,i,j)=>i<2||j%4<2 ? c.metal : c.petal);
    // Give the recessed centres an inward-facing wall and a dark back
    // face so that the background never shows through the collars.
    const tip=collar(-11,.55,.061),rim=collar(-11,.49,.061),core=collar(-10.64,.455);
    for(let j=0;j<tip.length;j++) {
      const next=(j+1)%tip.length;
      facing(s,[tip[j],tip[next],rim[next],rim[j]],[-1,0,0],c.metal);
      facing(s,[rim[j],rim[next],core[next],core[j]],[0,2.37-rim[j][1],z-rim[j][2]],c.pipe);
    }
    facing(s,core,[-1,0,0],c.pipe);
    loft(s,[collar(-9.232,.786),collar(-9.161,.792)],c.petal);
    // Preserve the slim constant-width pale border all the way from root
    // to tip. Each section has its own chord fraction at the paint break.
    function panel(rows,base,rise,seams) {
      const sections=rows.map(([d,lead,trail,h])=>{
        const border=Math.min(.144,.194/(lead-trail));
        const t=[0,.018,border,.167,.224,.318,.397,.46,.55,.634,.703,.744,.752,.812,.853,1-border*.69,.988,1];
        const vertex=(v,direction)=>[lerp(lead,trail,v),base+(d-rows[0][0])*rise+direction*h*.5*foil(v),side*d];
        return [...t.map(v=>vertex(v,1)),...t.slice(1,-1).reverse().map(v=>vertex(v,-1))];
      });
      loft(s,sections,(p,n,i,j)=>{
        const edge=Math.min(j,33-j);
        if(i===rows.length-2 || edge<=1 || edge>=15) return c.cap;
        if(edge===11 || edge>10 && seams.includes(i)) return c.line;
        return coat(p,n);
      },{caps:[false,true],capPaint:c.cap,crease:17});
    }
    const station=t=>DELTA[0].map((v,j)=>lerp(v,DELTA[1][j],t));
    const breaks=[0,.082,.158,.21,.215,.267,.316,.368,.419,.486,.525,.53,.597,.65,.701,.77,.775,.829,.896,.961,1];
    panel(breaks.map(station),2.68,-.025,[3,10,15]);
    panel([0,.082,.22,.354,.54,.76,.929,1].map(t=>CANARD[0].map((u,j)=>lerp(u,CANARD[1][j],t))),2.91,.041,[]);
    // The wing marks are traced on the surface so their leading corner
    // follows the camber at close range and the bars stay level in plan.
    const stamp=(x,d,offset=.014)=>{
      const [,lead,trail,h]=station((d-1.92)/(7.5-1.92));
      return [x,2.68+offset+.5*h*foil((lead-x)/(lead-trail))-(d-1.92)*.025,side*d];
    };
    const cx=-5.178, span=5.624;
    for(const sign of SIDES) {
      const rect=(u,v,dx,dz,shade,lift)=>{
        const corner=(a,b)=>stamp(cx+u+a*dx,span+v+b*dz,lift);
        facing(s,[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)],[0,1,0],shade);
      };
      rect(0,.507*sign,.068,.312,c.mark,.017);
      rect(0,.507*sign,.033,.272,c.panel,.024);
    }
    const star=i=>{
      const a=i*TAU/10,r=i%2 ? .113 : .243;
      return stamp(cx+r*Math.cos(a),span+r*Math.sin(a),.028);
    };
    if(flying) {
      // Red diamond over two bars, drawn only on the flyby model.
      for(const sign of SIDES) {
        const triangle=[[.328,0],[-.284,.34*sign],[-.147,0]];
        facing(s,triangle.map(([u,v])=>stamp(cx+u,span+v,.026)),[0,1,0],accent);
      }
    } else {
      for(let i=0;i<10;i++) facing(s,[stamp(cx,span,.025),star(i),star(i+1)],[0,1,0],c.mark);
    }
    for(const u of [-4.843,-6.211]) {
      const point=(x,d)=>stamp(u+x,7.187+d,.014);
      facing(s,[point(-.036,-.182),point(.036,-.182),point(.036,.164),point(-.036,.164)],[0,1,0],c.panel);
    }
    // Small white rectangles break up the dark perimeter near each tip.
    for(const u of [-4.873,-5.824]) {
      const at=(x,d)=>stamp(u+x,7.224+d,.018);
      facing(s,[at(-.052,-.027),at(.052,-.027),at(.052,.027),at(-.052,.027)],[0,1,0],c.cap);
    }
    const lamp=side>0 ? tone(0x45705d,.54,.52) : tone(0xa4443d,.54,.52);
    if (flying) lamp.coat=COAT.glass;
    ball(s,...stamp(-4.975,7.167),.055,lamp,8,4);
    // The twin fins splay outward above the shoulders. Short ventral fins echo them below.
    body(s, [[-5.98, 2.65, .23, .24, .21], [-8.12, 2.71, .32, .25, .19], [-9.54, 2.72, .09, .14, .13]],
      coat, {z: side*1.98, n: 8, step: 1});
    surface(s, [[0, -5.97, -9.42, .24], [2.84, -8.54, -9.88, .12], [3.1, -8.82, -9.91, .08]],
      (x, h, d) => [x, 2.8 + d, side*(2 + d*.52) + h], (p, n, i, j) => i ? (flying ? accent : c.cap) : coatFoil(p, n, i, j), {chord,crease:chord.length-1});
    surface(s, [[0, -6.11, -9.41, .16], [1.16, -8.01, -9.51, .06]], (x, h, d) => [x, 2.49 - d, side*(1.95 + .41*d) + h], c.panel, {chord,crease:chord.length-1});
    if(flying) {
      // Flush belly seams replace the wheels and open doors. Follow the
      // narrowing underside, including the flat ahead of the wing.
      for(const [x,a,length,width] of [[4.47,.003,1.79,.358],[-2.438,.706,2.351,.409]]) {
        const point=(u,v)=>at(x+u*length,Math.PI-side*(a+v*width),.008);
        const sideDir=[0,-1,side*Math.sin(a)];
        for(const edge of [0,1]) {
          for(let i=0;i<12;i++) {
            const lo=i/12, hi=(i+1)/12;
            facing(s,[point(lo,edge),point(hi,edge),point(hi,edge+.021),point(lo,edge+.021)],sideDir,c.line);
          }
          for(let i=0;i<5;i++) {
            const lo=i/5, hi=(i+1)/5;
            facing(s,[point(edge,lo),point(edge+.006,lo),point(edge+.006,hi),point(edge,hi)],sideDir,c.line);
          }
        }
      }
      continue;
    }
    // main undercarriage: one large wheel outboard of each nacelle, its leg raked up into the wing root
    const name = side < 0 ? 'port' : 'starboard';
    sortiePart(k, s, parts, name, (k, s) => {
      aircraftWheel(k,-.9,side*2.2,.52,.36,false,TYRE,24);
      hub(s,-.9,side*2.2,.52,.36,side);
      gearLinkage(k,-.9,side*1.96,.52,[-.55,2.38,side*2.02]);
      tube(s, [-.9, .52, side * 1.96], [-.55, 2.38, side * 2.02], .1, .12, 6, c.leg);
      tube(s, [-.9, .52, side * 1.9], [-.9, .52, side * 2.24], .07, .07, 5, c.leg);
      tube(s, [-.75, 1.3, side * 1.98], [.35, 2.3, side * 1.75], .05, .05, 4, c.leg);     // drag brace
    });
    sortiePart(k, s, parts, name + '_door', (_, s) =>
      door(s,-.667,2.535,side*2.305,side,1.64,.997));
  }
  if(flying) {s.into(k); return;}
  // nose undercarriage: a single wheel with its mudguard, leg and landing lamp
  sortiePart(k, s, parts, 'nose', (k, s) => {
    aircraftWheel(k,5.3,0,.34,.22,false,TYRE,24);
    for(const side of SIDES) hub(s,5.3,0,.34,.22,side);
    gearLinkage(k,5.3,-.14,.34,[5.45,2.1,0]);
    tube(s, [5.3, .34, -.14], [5.3, .34, .14], .05, .05, 5, c.leg);
    tube(s, [5.3, .34, -.14], [5.45, 2.1, 0], .07, .09, 6, c.leg);
    tube(s, [5.42, 1.2, 0], [4.5, 2.05, 0], .045, .045, 4, c.leg);
    // A curved cover carried by the fork, with a turned edge along both
    // sides. The circular face of the nose lamp is recessed in its casing.
    const cover=(angle,r,z)=>[5.3+r*Math.sin(angle),.34+r*Math.cos(angle),z];
    for(let j=0;j<10;j++) {
      const a=-.738+j*.121,b=a+.121;
      for(const r of [.385,.409]) {
        const n=r>.4?1:-1;
        facing(s,[cover(a,r,-.151),cover(a,r,.151),cover(b,r,.151),cover(b,r,-.151)],
          [n*Math.sin(a),n*Math.cos(a),0],r>.4?c.belly:c.line);
      }
      for(const side of SIDES) {
        const z=side*.151;
        facing(s,[cover(a,.385,z),cover(a,.409,z),cover(b,.409,z),cover(b,.385,z)],[0,0,side],c.leg);
      }
    }
    tube(s,[5.31,.574,-.132],[5.103,.69,-.142],.033,.023,6,c.leg);
    tube(s,[5.412,1.53,-.035],[5.623,1.531,0],.087,.111,10,c.line);
    tube(s,[5.622,1.531,0],[5.647,1.531,0],.087,.079,10,c.cap);
    tube(s,[5.493,1.532,0],[5.345,1.19,-.042],.029,.025,6,c.leg);
  });
  sortiePart(k, s, parts, 'nose_door', (_, s) =>
    door(s,5.838,1.918,.346,1,1.363,.651));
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
  const xs = Array.from({length: 117}, (_, i) => 10.85 - i * .1875);
  const tubeAt = spline([[10.85, 0, 0], [10.6, .34, .3], [10, .52, .48], [8.4, .64, .6], [6.5, .74, .7], [4.5, .8, .74], [1, .8, .7], [-3, .7, .62], [-6.6, .56, .5], [-9.5, .4, .36], [-10.6, .26, .24], [-10.9, 0, 0]]);
  loft(s, xs.map(x => { const [, w, h] = tubeAt(x), b = bulge(x); return section(x, h * b, 0, w * b, h * b, h * b, 20, 2.4); }),
    (p, n) => Math.cos(p[0] * TAU / 1.5) < -.93 ? c.seam : p[0] > 8.4 ? c.nose : p[0] > 4.6 && p[0] < 7.7 && n[1] > .55 ? c.glass : c.skin);
  // the centre body: one broad cushion
  body(s, [[6.4, .35, .7, .3, .35, 2], [5.5, .4, .98, .36, .4, 2.2], [4.5, .42, 1.25, .4, .42, 2.4], [3.5, .45, 1.64, .43, .45, 2.6], [2.5, .47, 1.97, .45, .47, 2.8], [0, .48, 2.12, .46, .48, 3], [-5.5, .46, 2.12, .44, .46, 3], [-7.4, .4, 2.05, .36, .4, 3]],
    (p, n) => Math.cos((p[0] + .4) * TAU / 1.5) < -.9 ? c.seam : c.skin, {n: 24, step: .31, caps: [true, true]});
  for (const side of SIDES) {
    // jet pipes: two stub tubes with painted ends
    const ring = (x, r) => section(x, r, side * 1.32, r, r, r, 18);
    loft(s, [ring(-7.2, .5), ring(-7.86,.56), ring(-8.22,.44), ring(-8.31,.44), ring(-8.82,.5), ring(-9.5, .42)], (p,n,i)=>i===2 ? c.seam : c.skin, {caps: [false, true], capPaint: c.pipe});
    // Rounded cushion versions of the same wing and foreplane.
    // A short, dark weld followed by a soft bulge between each pair of ribs.
    for (const plan of [DELTA, CANARD]) {
      const [[root, lead, trail], [tip, a, b]] = plan, ribs = plan === DELTA ? 7 : 3;
      const stations = [];
      for (let i=0; i<ribs; i++) for (const f of [0,.09,.31,.62,.83]) {
        const t = (i+f)/ribs, depth = lerp(.31,.2,t), h = depth*(.72+.28*Math.sin(f*Math.PI)**.6);
        stations.push([lerp(root,tip,t),lerp(lead,a,t),lerp(trail,b,t),2*h,h]);
      }
      stations.push([tip,a,b,.29,.145]);
      surface(s, stations, (x,h,d) => [x,h,side*d],
        (p,n,i) => i%5===0 || n[1]<-.25 ? c.seam : c.skin,
        {profile:pillow, chord:[0,.022,.078,.15,.28,.41,.59,.75,.86,.94,.98,1]});
    }
    // fin: short, thick and soft, leaning downwind; flat against the body once the air is out
    const lean = collapsed ? side * 1.2 + .25 : .3, cosL = Math.cos(lean), sinL = Math.sin(lean);
    surface(s, [[0, -6, -9.4, .4], [1.1, -7, -9.5, .36], [2.2, -8.2, -9.72, .26]], (x, h, sp) => [x, .8 + sp * cosL - h * sinL, side * 2.1 + sp * sinL + h * cosL], ribbed, {profile: pillow, chord: [0, .08, .3, .6, .9, 1]});
    // ballast bags and their tie-down lines at the wingtip and tail
    for (const [bx, bz, tx, tz] of [[-5.3, 8.3, -5.4, 7.4], [-9.8, 3.72, -8.1, 2.7]]) {
      const bag = [[.32,.02,.04],[.25,.16,.1],[0,.21,.09],[-.25,.17,.1],[-.32,.02,.04]];
      loft(s, bag.map(([x,w,h]) => section(bx+x,h,side*(bz-x*.45),w,h,h,10,2.9)),c.bag,{caps:[true,true]});
      const knot = [bx,.2,side*bz], slack = [lerp(bx,tx,.52),.048,side*lerp(bz,tz,.52)];
      tube(s,knot,slack,.027,.024,6,c.rope);
      tube(s,slack,[tx,.13,side*tz],.024,.024,6,c.rope);
    }
  }
  // Where a soft skin meets the apron there is always a dark crease: the outline is ringed by its own contact shadow.
  const rim = .16, ground = pts => decal(s, .02, pts, c.rim);
  for (let i = 0; i < xs.length - 1; i += 2) { const a = xs[i], b = xs[Math.min(xs.length - 1, i + 2)], wa = tubeAt(a)[1] * 1.07 + rim, wb = tubeAt(b)[1] * 1.07 + rim; ground([[a + (i ? 0 : rim), -wa], [a + (i ? 0 : rim), wa], [b, wb], [b, -wb]]); }
  ground([[6.5, -.8], [6.5, .8], [2.5, 2.1 + rim], [-7.4 - rim, 2.2 + rim], [-7.4 - rim, -2.2 - rim], [2.5, -2.1 - rim]]);
  for (const side of SIDES) {
    for (const [[root, a, b], [tip, x, y]] of [DELTA, CANARD]) {
      ground([[a + rim, side*root], [x + rim, side*(tip + rim)], [y - rim, side*(tip + rim)], [b - rim, side*root]]);
    }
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
function uavModel(k,parts) {
  const s = skin(), c = UAV, coat = (p, n) => n[1] < -.35 ? c.belly : c.skin;
  const hull = [[5.5, 1.62, 0, 0, 0], [5.38, 1.63, .13, .13, .13], [4.9, 1.68, .34, .4, .34], [4.1, 1.72, .46, .7, .44], [3.2, 1.74, .52, .78, .5], [2.2, 1.75, .55, .6, .54, 2.4], [.5, 1.75, .56, .52, .56, 2.6],
    [-2, 1.75, .54, .5, .54, 2.6], [-3.6, 1.76, .5, .48, .5, 2.3], [-4.6, 1.78, .44, .44, .44], [-5.02, 1.78, .36, .36, .36]];
  body(s,hull,(p,n) => p[0]>4.95 ? c.nose : p[0]<-3.9 ? c.engine :
    p[0]>2.6 && p[0]<4.7 && n[1]>.8 ? c.nose : coat(p,n),
    {n:32,step:.19,caps:[false,true],capPaint:c.engine});
  const contour = spline(hull.map(([x,y,w,u,d,e=2]) => [x,y,w,u,d,e]));
  for (const u of [4.95,2.55,1.35,-1.18,-2.92,-3.91,-4.75]) {
    const seam = [u-.012,u+.012].map(x => {
      const [,y,w,up,down,e] = contour(x);
      return section(x,y,0,w+.009,up+.009,down+.009,32,e);
    });
    loft(s,seam,c.dark);
  }
  // Swept propeller blades twist from a thick hub to narrow pale tips.
  body(s,[[-5.02,1.78,.205,.205,.205],[-5.23,1.78,.2,.2,.2],[-5.43,1.78,.12,.12,.12],
    [-5.5,1.78,.015,.015,.015]],c.dark,{n:24,step:.06});
  // Leave the spinner on the body. Blades stay in body coordinates.
  sortiePart(k, s, parts, 'prop', (_, s) => {
    for (let b=0;b<3;b++) {
      const angle=.5+b*TAU/3, cos=Math.cos(angle), sin=Math.sin(angle);
      const sections = [[.15,.058,0],[.34,.094,.01],[.59,.102,.055],[.87,.087,.067],[1.04,.064,.029],[1.13,.052,.01],[1.15,.028,0]];
      const blade=sections.map(([r,w,skew]) => Array.from({length:12},(_,i) => {
        const t=i*TAU/12, chord=w*Math.cos(t), d=skew+chord;
        return [-5.21+chord*(.75-r*.42)+w*.14*Math.sin(t),1.78+r*cos-d*sin,r*sin+d*cos];
      }));
      loft(s,blade,(p,n,i) => i<4 ? c.prop : c.leg,{caps:[false,true]});
    }
  });
  // A raised cooling fairing with a lipped scoop and recessed grilles.
  const scoop=(x,y,w,h) => section(x,y,0,w,h,h,20,2.8);
  loft(s,[scoop(-2.92,2.32,.16,.077),scoop(-3.04,2.32,.19,.105),
    scoop(-3.66,2.29,.2,.14),scoop(-4.14,2.19,.08,.04)],c.skin);
  facing(s,scoop(-2.92,2.32,.16,.077),[1,0,0],c.ball);
  const chord=[0,.01,.03,.06,.11,.17,.28,.42,.56,.7,.744,.76,.87,.98,1];
  for (const side of SIDES) {
    for (let i=0;i<6;i++) {
      const x=-3.91-i*.117, [,y,w]=contour(x);
      tube(s,[x,y+.08,side*w],[x-.027,y+.196,side*(w-.022)],.029,.025,8,c.exhaust);
    }
    // Fine lines around the curved service covers are drawn on the skin,
    // including a slanted top edge that follows the taper toward the nose.
    function skinPoint(x,t,lift=.009) {
      const [,y,w,up,down,e]=contour(x),a=Math.sin(t),b=Math.cos(t);
      return [x,y+Math.sign(b)*((b>0?up:down)+lift)*Math.abs(b)**(2/e),
        side*(w+lift)*Math.sign(a)*Math.abs(a)**(2/e)];
    }
    const seal=tone(0x777e86,.8,.59);
    for(const [u,len,a,h] of [[3.83,.583,.75,.476],[1.494,.841,.906,.601],
      [-2.134,.614,.62,.465],[-3.672,.545,1.105,.433]]) {
      const shape=[[.053,0],[.915,0],[1,.121],[1,.893],[.934,1],
        [.111,1],[.018,.878],[0,.194],[.053,0]];
      const pt=([du,dv])=>skinPoint(u+du*len,a+dv*h);
      for(let j=0;j<shape.length-1;j++) tube(s,pt(shape[j]),pt(shape[j+1]),.0065,.0065,5,seal,{caps:[false,false]});
      const lip=[[.08,.215],[.124,.215],[.124,.388],[.08,.388]];
      facing(s,lip.map(pt),[0,Math.cos(a),side*Math.sin(a)],c.dark);
    }
    for(const [u,colour] of [[.445,c.mark],[1.236,c.dark],[-2.76,c.dark]]) {
      facing(s,[[u,.092],[u+.211,.092],[u+.211,.209],[u,.209]].map(([x,t])=>skinPoint(x,t)),
        [0,1,side*.15],colour);
    }
    k.part(stencil('207',.18,(u,v) => {
      const x=3.24+u*side,[,y,w]=contour(x);
      return [x,y+v+.054,side*(w+.007-v*v*.62)];
    }),c.dark);
    const wing = (x,h,sp) => [x,1.52+sp*.045+h,side*(.45+sp)];
    const shape=spline([[0,.95,-.75,.2],[4.5,.72,-.58,.15],[9.4,.42,-.36,.09]]);
    const stations=[0,.38,1.9,1.93,3.6,3.63,4.5,5.01,5.04,6.46,6.49,7.95,7.98,9.32,9.4];
    const panel=(p,n,i,j) => j===10 || j===17 ? c.dark : i===13 ? c.mark :
      (i>0 && i%2===0 && i!==6) || j===0 ? c.nose : coat(p,n);
    surface(s,stations.map(shape),wing,panel,{chord});
    surface(s,[[0,.4,-.36,.06],[.1,.36,-.34,.055],[.45,.22,-.3,.04],[.5,.2,-.3,.04]],
      (x,h,sp) => [x,1.52+9.4*.045+sp,side*(9.84+sp*.28)+h],(p,n,i) => i===2 ? c.mark : c.skin,{chord});
    const badge = Array.from({length:24},(_,i) => {
      const x=.085+.285*Math.cos(i*TAU/24), sp=6.2+.285*Math.sin(i*TAU/24);
      const [,a,b,h]=shape(sp);
      return wing(x,h*.5*foil((x-a)/(b-a))+.011,sp);
    });
    loft(s,[badge,badge.map(([x,y,z]) => [x,y-.028,z])],c.mark,{caps:[true,false]});
    const badgePoint=(u,v)=>{
      const x=.085+u,d=6.2+v,[,a,b,h]=shape(d);
      return wing(x,h*.5*foil((x-a)/(b-a))+.017,d);
    };
    const star=j=>{
      const r=j%2 ? .076 : .191;
      return badgePoint(r*Math.cos(j*TAU/10),r*Math.sin(j*TAU/10));
    };
    for(let j=0;j<10;j++) facing(s,[badgePoint(0,0),star(j),star(j+1)],[0,1,0],c.leg);
    const cant=.7, cosC=Math.cos(cant), sinC=Math.sin(cant);
    k.part(stencil('207',.157,(u,v)=>{
      const d=2.337+v;
      return [-4.523+u*side,1.95+d*sinC-.051*cosC,side*(.3+d*cosC+.051*sinC)];
    }),c.dark);
    surface(s,[[0,-3.3,-4.5,.12],[1.9,-3.95,-4.85,.09],[2.9,-4.3,-5.03,.07],[3.05,-4.35,-5.05,.065]],
      (x,h,sp) => [x,1.95+sp*sinC+h*cosC,side*(.3+sp*cosC)-side*h*sinC],
      (p,n,i,j) => i===2 || j===10 ? c.nose : c.skin,{chord});
    const name = side < 0 ? 'port' : 'starboard';
    sortiePart(k, s, parts, name, (k, s) => {
      aircraftWheel(k,-.7,side*1.5,.26,.16,false,TYRE,20);
      gearLinkage(k,-.7,side*1.4,.26,[-.6,1.4,side*.45]);
      tube(s,[-.6,1.4,side*.45],[-.7,.26,side*1.4],.07,.05,12,c.leg);
      tube(s,[-.7,.26,side*1.36],[-.7,.26,side*1.51],.048,.048,12,c.dark);
    });
    // two pylons a side, each with a pair of small air-to-surface missiles
    for (const zp of [2.7, 4.3]) {
      slab(s, .1, 1.52 + (zp - .45) * .045 - .2, side * zp, .9, .22, .08, c.dark);
      for (const d of SIDES) { const zm = side * zp + d * .16, ym = 1.52 + (zp - .45) * .045 - .4;
        tube(s, [.95, ym, zm], [-.75, ym, zm], .085, .085, 5, c.store, {capPaint: c.dark}); tube(s, [1.15, ym, zm], [.95, ym, zm], .02, .085, 5, c.ball, {caps: [false, false]}); }
    }
  }
  surface(s,[[0,-3.62,-4.75,.085],[.6,-4.17,-4.81,.04],[.7,-4.33,-4.82,.025]],
    (x,h,sp) => [x,1.45-sp,h],c.skin,{chord});
  sortiePart(k, s, parts, 'nose', (k, s) => {
    aircraftWheel(k,3.5,0,.22,.14,false,TYRE,20);
    gearLinkage(k,3.5,-.1,.22,[3.55,1.3,0]);
    tube(s,[3.5,.22,-.1],[3.55,1.3,0],.045,.06,12,c.leg);
    tube(s,[3.5,.22,-.12],[3.5,.22,.02],.036,.036,8,c.dark);
  });
  tube(s,[4.45,1.34,0],[4.45,1.24,0],.24,.245,24,c.dark);
  ball(s,4.45,1.12,0,.27,(p,n) => n[0]>.59 && n[1]<.03 ? c.ball : c.nose,28,15);
  k.part(new THREE.TorusGeometry(.245,.016,8,28).rotateX(Math.PI/2).translate(4.45,1.23,0),c.leg);
  for (const [x,y] of [[1.6,2.25],[-1.2,2.22]]) surface(s,[[0,x+.16,x-.16,.04],[.2,x+.04,x-.14,.025]],
    (u,h,sp) => [u,y+sp,h],c.dark);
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

// Fine detail on civilian and airfield traffic. Short strips sit directly
// on the skin. A profiled wheel replaces overlapping flat tyre and hub caps.
const rim=tone(0x9b9f9d,.86,.54), marker=tone(0xe69431,.71,.55), tailLight=tone(0x9d271d,.71,.55);
function roadWheel(s,x,side,r=.56) {
  const pts=(depth,scale)=>Array.from({length:12},(_,j)=>{
    const a=j*TAU/12;
    return [x+Math.sin(a)*r*scale,r+Math.cos(a)*r*scale,side*depth];
  });
  loft(s,[pts(.881,1),pts(1.201,1),pts(1.251,.911)],
    TYRE,{caps:[true,false]});
  loft(s,[pts(1.251,.911),pts(1.269,.574),pts(1.296,.464)],
    (p,n,i)=>i?rim:TYRE,{caps:[false,true],capPaint:HUB,flat:true});
}
function paintSide(s,side,z,colour,corners) {
  facing(s,corners.map(([x,y])=>[x,y,side*z]),[0,0,side],colour);
}
function paintEnd(s,x,side,colour,y,z,h,w) {
  facing(s,outline(x,[[z-w/2,y-h/2],[z+w/2,y-h/2],[z+w/2,y+h/2],[z-w/2,y+h/2]]),[side,0,0],colour);
}
function serviceLorry(s,front,axles,body,roof) {
  const back=front-2.165;
  slab(s,.068,.891,0,front*1.86,.234,.989,STEEL);
  for(const x of axles) {
    slab(s,x,.56,0,.218,.197,1.894,STEEL,{skip:'zZ'});
    for(const side of SIDES) roadWheel(s,x,side);
  }
  // A clipped roofline, broad A-pillars and a raked split windscreen.
  const shell=(x,h,w,d)=>outline(x,[[-w,1.04],[w,1.04],[w,h-d],[w-.11,h],[-w+.11,h],[-w,h-d]]);
  loft(s,[shell(back,2.819,1.191,.144),shell(back+.157,2.88,1.23,.139),
    shell(front-.454,2.88,1.23,.139),shell(front-.053,1.927,1.203,.119),
    shell(front,1.833,1.089,.113)],(p,n)=>n[1]>.94?roof:body,{caps:[true,true],flat:true});
  const screen=(y,z)=>[front-.051-(y-1.927)*.421,y,z];
  for (const side of SIDES) {
    facing(s,[screen(2.005,side*.023),screen(2.005,side*1.127),
      screen(2.769,side*1.078),screen(2.769,side*.023)],[1,.462,0],GLASS);
    const sidewall=(z,paint,xy)=>paintSide(s,side,z,paint,xy.map(([a,h])=>[front+a,h]));
    sidewall(1.242,GLASS,[[-.212,1.98],[-1.783,1.98],[-1.783,2.673],[-.517,2.673]]);
    sidewall(1.244,body,[[-1.439,1.979],[-1.387,1.979],[-1.387,2.679],[-1.439,2.679]]);
    sidewall(1.238,STEEL,[[-1.826,1.183],[-1.795,1.183],[-1.795,2.72],[-1.826,2.72]]);
    sidewall(1.238,STEEL,[[-1.713,1.752],[-1.419,1.752],[-1.419,1.828],[-1.713,1.828]]);
    sidewall(1.237,marker,[[-.276,1.438],[-.133,1.438],[-.133,1.556],[-.276,1.556]]);
    slab(s,front-.367,2.216,side*1.28,.136,.369,.111,STEEL);
    slab(s,front-.298,.816,side*1.03,.567,.107,.559,rim,{skip:side<0?'Z':'z'});
    slab(s,front-.525,1.006,side*1.08,.061,.304,.281,STEEL,{skip:'yY'});
    paintEnd(s,front+.012,1,LAMP,1.313,.853*side,.241,.384);
    paintEnd(s,front+.013,1,marker,1.19,.841*side,.074,.372);
  }
  slab(s,front+.076,.958,0,.22,.314,2.457,STEEL);
  paintEnd(s,front+.017,1,STEEL,1.506,0,.593,1.255);
  paintEnd(s,front+.193,1,LAMP,.961,0,.143,.421);
  for(let i=0;i<6;i++)paintEnd(s,front+.024,1,HUB,1.285+i*.089,0,.037,1.183);
}

// A 6x6 cargo lorry, 9 m long. It carries a canvas tilt over its load bed, or, as a launcher's reload vehicle
// (load 'canisters'), two spare missile canisters in cradles with a loading crane folded behind the cab.
function truckModel(k, color, load) {
  const s = skin(), body = tone(color, .9, .6), hot = tone(color, .9, .78), bed = tone(shade(color, .82), .9, .58), canvas = tone(shade(color, 1.12), .55, .55), bow = tone(shade(color, .98), .55, .55);
  under(s, -4.45, 4.6, 2.5);
  if (load === 'tilt') serviceLorry(s,4.5,[3.05,-1.75,-3.15],body,hot);
  else {
    chassis(s, -4.4, 4.3, [3.05, -1.75, -3.15]);
    cab(s, 4.5, 2.15, 2.5, 1.02, 1.85, (p, n) => n[1] > .9 ? hot : body);
  }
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
    // A soft canvas roof held by transverse hoops. Offset the lower hem
    // from the boards and turn in the sides slightly between the hoops.
    const hoop=(x,d)=>outline(x,[[-1.243,2.014],[1.243,2.014],[1.24-d*.3,2.391],
      [1.223-d*.4,2.813],[1.151,2.948-d*.5],[.778,3.156-d], [0,3.218-d],
      [-.778,3.156-d],[-1.151,2.948-d*.5],[-1.223+d*.4,2.813],[-1.24+d*.3,2.391]]);
    loft(s,Array.from({length:11},(_,i)=>hoop(1.975-i*.636,i%2 ? .067 : 0)),
      (p,n,i)=>n[1]>.3||i%2 ? canvas : bow,{caps:[true,true],flat:true});
    for (const side of SIDES) {
      for(let i=0;i<6;i++) {
        const u=1.918-i*1.262;
        paintSide(s,side,1.265,STEEL,[[u-.044,1.531],[u+.044,1.531],[u+.044,2.005],[u-.044,2.005]]);
        paintSide(s,side,1.261,bed,[[u-.019,2.017],[u+.019,2.017],[u+.019,2.793],[u-.019,2.793]]);
        if(i<5) paintSide(s,side,1.26,TYRE,[[u-.039,1.987],[u-.611,1.612],[u-.631,1.641],[u-.044,2.024]]);
      }
      paintSide(s,side,1.26,STEEL,[[-4.421,1.949],[1.963,1.949],[1.963,2.026],[-4.421,2.026]]);
      for(let j=0;j<3;j++) paintSide(s,side,1.27,marker,
        [[-4.297+j*2.94,1.303],[-4.124+j*2.94,1.303],[-4.124+j*2.94,1.379],[-4.297+j*2.94,1.379]]);
      paintEnd(s,-4.469,-1,tailLight,1.288,side*.941,.187,.413);
      for (const z of [.15,.84]) paintEnd(s,-4.466,-1,STEEL,1.755,side*z,.512,.071);
      slab(s,-3.911,.794,side*1.097,.049,.687,.318,TYRE);
    }
    paintEnd(s,-4.474,-1,LAMP,1.257,0,.147,.428);
  }
  s.into(k);
}
// An airfield refueller: a 6x6 with an elliptical tank, a catwalk and manhole lids along its top, and a pump cabinet at the back.
function bowserModel(k) {
  const s = skin(), body = tone(C.olive, .9, .7), tank = tone(0xa7aa9c, .9, .6), walk = tone(0x7d8176, .9, .6), band = tone(0xb5502f, .9, .6);
  under(s, -4.6, 5, 2.5);
  serviceLorry(s,4.95,[3.4,-1.9,-3.3],body,body);
  const ring = (x, k2) => section(x, 2.2, 0, 1.2 * k2, .92 * k2, .92 * k2, 14, 2.4);
  loft(s, [ring(2.55, .55), ring(2.4, .9), ring(2.2, 1), ring(-3.1, 1), ring(-3.3, .9), ring(-3.45, .55)], tank, {caps: [true, true]});
  for(const u of [-2.681,-.641,1.691]) loft(s,[ring(u-.067,1.013),ring(u+.067,1.013)],body);
  slab(s, -.45, 3.15, 0, 5.4, .06, .7, walk);
  for (const x of [1.3, -.4, -2.1]) tube(s, [x, 3.1, 0], [x, 3.3, 0], .3, .3, 8, walk);
  slab(s, -4.05, 1.85, 0, 1.1, 1.5, 2.4, body);                                     // pump and hose-reel cabinet
  facing(s, [[-4.61, 1.3, -1], [-4.61, 1.3, 1], [-4.61, 2.4, 1], [-4.61, 2.4, -1]], [-1, 0, 0], STEEL);
  slab(s, -.4, 1.25, 0, 5.6, .3, 2.3, STEEL);
  for (const side of SIDES) {
    paintSide(s,side,1.226,band,[[-3.109,1.962],[2.172,1.962],[2.172,2.111],[-3.109,2.111]]);
    for (let j=0;j<7;j++) {
      const y=1.566+.109*j;
      paintSide(s,side,1.212,STEEL,[[-4.472,y],[-3.636,y],[-3.636,y+.061],[-4.472,y+.061]]);
    }
    paintEnd(s,-4.617,-1,tailLight,1.217,side*.917,.156,.31);
    paintEnd(s,-4.619,-1,walk,1.896,side*.901,.967,.057);
    for(const u of [-2.901,-.621,1.947]) slab(s,u,3.227,side*.339,.069,.296,.067,walk,{skip:'yY'});
    slab(s,-.471,3.372,side*.339,5.012,.055,.056,walk);
    for(let j=0;j<5;j++) paintEnd(s,-4.623,-1,walk,1.55+j*.161,side*.552,.057,.429);
  }
  paintEnd(s,-4.626,-1,LAMP,1.205,0,.145,.432);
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
  const s=skin(), body=tone(color,.9,.6), roof=tone(shade(color,.91),.9,.62);
  const skirt=tone(shade(color,.59),.9,.6), unit=tone(0xd8dad6,.9,.7);
  const stripe=tone(color===C.white?0x2d627e:0x334459,.86,.59);
  const pane=tone(0x31444e,.52,.45);
  const glassEdge=tone(0x536877,.52,.45);
  under(s,-6,6,2.47);
  // The upper shell rounds over the luggage lockers. Both ends tuck in
  // to meet the window gaskets and the rounded corners of the bumpers.
  const shell=(a,d,h,lean)=>outline(a,[[-d+.093,.392],[d-.093,.392],[d,.512],[d,2.846],
    [d-.049,h-.132],[d-.187,h-.022],[0,h],[-d+.187,h-.022],[-d+.049,h-.132],[-d,2.846],[-d,.512]])
    .map(([x,y,z])=>[x-Math.max(0,y-1.185)*lean,y,z]);
  loft(s,[shell(-5.98,1.071,3.081,-.045),shell(-5.893,1.184,3.17,-.052),
    shell(-5.718,1.212,3.21,0),shell(5.364,1.212,3.21,0),
    shell(5.799,1.212,3.189,.151),shell(5.94,1.146,3.113,.151),shell(6,1.048,3.047,.151)],
    (p,n)=>n[1]>.64?roof:p[1]<.525?skirt:body,{caps:[true,true],flat:true});
  for (const side of SIDES) {
    const paint=(d,c,corners)=>paintSide(s,side,d,c,corners);
    const panel=(x,h,w,t,d,c)=>paint(d,c,[[x-w/2,h-t/2],[x+w/2,h-t/2],[x+w/2,h+t/2],[x-w/2,h+t/2]]);
    paint(1.22,TYRE,[[-5.629,1.661],[5.566,1.661],[5.397,2.812],[-5.627,2.812]]);
    for (let i=0;i<7;i++) {
      const x=-4.837+i*1.425;
      paint(1.23,i%3===2?GLASS:pane,[[x-.661,1.764],[x+.66,1.764],[x+.66,2.645],
        [x+.596,2.716],[x-.589,2.716],[x-.661,2.643]]);
      panel(x,2.489,1.329,.034,1.237,TYRE);
      panel(x,2.524,1.329,.017,1.237,glassEdge);
    }
    // Front entrance, luggage hatch locks and the rear ventilation grille.
    const entry=side>0;
    if(entry) {
      panel(4.942,1.603,1.068,2.281,1.23,TYRE);
      for(const d of SIDES) {
        panel(4.942+d*.242,1.624,.416,2.105,1.242,skirt);
        panel(4.942+d*.242,1.979,.341,1.214,1.248,GLASS);
        panel(4.942+d*.242,.936,.341,.477,1.248,pane);
      }
    } else {
      paint(1.234,pane,[[4.466,1.766],[5.541,1.766],[5.343,2.715],[4.466,2.715]]);
    }
    paint(1.22,stripe,[[-5.691,1.455],[-3.173,1.455],[-3.132,1.619],[-5.691,1.619]]);
    paint(1.22,stripe,[[-3.173,1.455],[-2.56,1.229],[-2.523,1.372],[-3.132,1.619]]);
    paint(1.22,stripe,[[-2.56,1.229],[4.361,1.229],[4.361,1.372],[-2.523,1.372]]);
    panel(-4.457,1.397,2.464,.048,1.221,skirt);
    panel(.928,1.158,6.852,.036,1.221,skirt);
    for(let j=0;j<6;j++) {
      const u=-2.62+1.139*j;
      panel(u,.818,.025,.612,1.223,skirt);
      if(j<5) panel(u+.549,1.023,.199,.055,1.224,STEEL);
      panel(-4.961,.699+j*.096,1.197,.047,1.223,STEEL);
    }
    for(const x of [3.81,-3.504]) {
      const arch=Array.from({length:11},(_,j)=>[x+.611*Math.cos(j*Math.PI/10),.531+.607*Math.sin(j*Math.PI/10)]);
      paint(1.22,TYRE,arch);
      roadWheel(s,x,side,.522);
    }
    for (const x of [-5.612,-2.489,1.81,5.603]) panel(x,.616,.143,.079,1.24,marker);
    slab(s,5.618,2.519,side*1.203,.132,.056,.151,STEEL);
    slab(s,5.611,2.344,side*1.287,.147,.347,.104,STEEL);
    paintEnd(s,6.008,1,STEEL,.881,.795*side,.301,.456);
    paintEnd(s,6.014,1,LAMP,.914,.773*side,.161,.346);
    paintEnd(s,6.02,1,marker,.785,.857*side,.046,.231);
    paintEnd(s,-5.986,-1,tailLight,1.048,.94*side,.749,.139);
    paintEnd(s,-5.997,-1,marker,1.203,.94*side,.148,.145);
    paintEnd(s,-5.997,-1,LAMP,.983,.94*side,.104,.145);
  }
  const screen=(y,z)=>[6.019-.151*(y-1.185),y,z];
  const glass=(z,y,w,h,c,delta=0)=>{
    const corners=[[y,z],[y,z+w],[y+h,z+w],[y+h,z]];
    facing(s,corners.map(([v,a])=>{const [x]=screen(v,a);return [x+delta,v,a];}),[1,.151,0],c);
  };
  glass(-1.041,1.246,2.082,1.593,TYRE);
  glass(-.987,1.327,1.974,1.071,pane,.008);
  glass(-.953,1.388,1.906,.829,GLASS,.013);
  glass(-.02,1.3,.04,1.149,TYRE,.019);
  for(const side of SIDES) {
    const wiper=(u,a)=>{
      const [x,y,z]=screen(u,a+.462*side);
      return [x+.044,y,z];
    };
    tube(s,wiper(1.456,-.389),wiper(1.563,.379),.017,.017,4,TYRE,{caps:[false,false]});
    glass(side*.828-.126,2.629,.254,.092,marker,.012);
  }
  k.part(stencil('AIR SERVICE',.114,(u,h)=>{
    const [x,y,z]=screen(2.654+h,-u);
    return [x+.022,y,z];
  }),marker);
  paintEnd(s,6.01,1,STEEL,.821,0,.279,.913);
  paintEnd(s,6.017,1,LAMP,.843,0,.132,.41);
  const rear=(y,z)=>[-6+.045*(y-1.185),y,z];
  facing(s,[rear(1.919,-.995),rear(1.919,.995),rear(2.721,.995),rear(2.721,-.995)],[-1,0,0],GLASS);
  for(let j=0;j<7;j++) paintEnd(s,-5.99,-1,HUB,.826+.081*j,0,.041,1.437);
  paintEnd(s,-6,-1,LAMP,.693,0,.152,.451);
  for(const d of SIDES) slab(s,d*5.981,.524,0,.139,.141,2.172,skirt);
  slab(s,-1.2,3.316,0,2.6,.243,1.6,unit);
  for(const x of [-1.758,-.625]) {
    disc(s,x,3.446,0,.46,STEEL,14);
    disc(s,x,3.454,0,.15,rim,10);
    for(let j=-3;j<=3;j++) {
      const a=x+j*.111;
      decal(s,3.46,[[a-.014,-.415],[a+.014,-.415],[a+.014,.415],[a-.014,.415]],unit);
    }
  }
  for(const x of [2.6,-4.2]) {
    slab(s,x,3.237,0,.8,.08,.8,skirt);
    slab(s,x,3.281,0,.688,.034,.684,roof);
  }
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
// Waiting passengers on the public wharf, one mesh for the whole party.
const passengers=new Map();
function crowd(g,x,z,n,spread) {
  const key=n+'/'+spread;
  if(!passengers.has(key)) passengers.set(key,ferryCrowd(n,spread,hash));
  const {wide,detail}=passengers.get(key), mesh=kitMesh(wide);
  mesh.position.set(x,0,z);
  mesh.rotation.y=hash(91,Math.round(x),Math.round(z))*TAU;
  g.add(closeDetail(mesh,156,detail));
  return mesh;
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
  crowd,
  // `rows` rails 5 m apart running east-west, `n` mines on each
  mines(g, x, z, rows, n) { return stand(g, shared('mines/' + rows + '/' + n, k => minesModel(k, rows, n)), x, z); },
  mobileCrane(g, x, z, angle, y = 0) { return stand(g, shared('crane/' + angle, k => craneModel(k, angle)), x, z, 0, y); },
  // `load` is 'tilt' (a canvas-covered load bed) or 'canisters' (a launcher's reload vehicle with two spare rounds)
  truck(g, x, z, h, color = C.olive, load = 'tilt') { return stand(g, shared('truck/' + color + '/' + load, k => truckModel(k, color, load)), x, z, h); },
  tel(g, x, z, h) { return stand(g, shared('tel', telModel), x, z, h, PAD_TOP); },
  // The antenna turns with the watch clock (userData.spin, radians a second about its own axis); `phase` sets where in the turn it starts.
  radar(g, x, z, phase = 0) {
    stand(g, shared('radar/site', radarSiteModel), x, z).userData.unrealAsset = 'radarsite';
    const mount = new THREE.Group(), head = kitMesh(shared('radar/head', radarHeadModel));
    head.userData.unrealAsset = 'radarhead';
    mount.position.set(x, PAD_TOP + 3.4, z); mount.rotation.y = phase; head.userData.spin = .6; mount.add(head); g.add(mount);
    return head;
  },
  // Decoys come inflated or collapsed; each kind is built once.
  fighter(g, x, z, h, decoy = false, collapsed = false) {
    const plane = stand(g, shared(decoy ? collapsed ? 'decoy/flat' : 'decoy' : 'fighter', k => decoy ? decoyModel(k, collapsed) : fighterModel(k)), x, z, h);
    if (!decoy) {
      plane.userData.unrealAsset = 'dragon';
      jetLivery(plane.geometry);
      plane.material = aircraftMaterial();
    }
    return plane;
  },
  uav(g, x, z, h) {
    const plane = stand(g, shared('uav', uavModel), x, z, h);
    plane.material = aircraftMaterial();
    return plane;
  },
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

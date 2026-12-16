// The country round Yulin: the south tip of Hainan from Tianya to Haitang Bay, with Sanya, its bays, its airport and
// the naval base's own town, out to some twenty kilometres. It is a place that stands in the world (country-places.js)
// and no requirement: no worksheet asks about anything here, and it holds no evidence. The requirement scenes at
// Yulin (scenes-yulin.js) stand inside it on ground of their own; the place leaves that ground to them, meets their
// coast where it leaves their ground, and laps over the edges they cut, as the world's sheet of country does.
//
// From knowledge of the place, as far as memory of the map serves (nothing is surveyed; positions are good to some
// hundreds of metres): the run of the coast and the kind of each part of it, Sanya Bay's long beach facing south-west
// with the coast road and hotels behind it, the Sanya River's mouth at its eastern end with the city on both banks
// and the fishing fleet in the river, Phoenix Island off the mouth with its towers and cruise berth on a bridge from
// the shore, the Luhuitou peninsula and its hill, Dadonghai's beach facing south, the naval base's bay, the ridge
// between it and Yalong Bay, Yalong Bay's crescent of white beach with the resort hotels behind it, Yezhu island in
// the bay, the bay's eastern arm with the submarine base on its far side, Haitang Bay running north-east with
// Wuzhizhou island off it, the East and West Mao islets off Sanya Bay, Phoenix airport north-west of the city (one
// runway of about 3,400 m, 08/26, terminal and apron on the north side), the ring expressway and the railway with its
// station north of the city, forested hills of three to six hundred metres behind the bays and the city.
// Fill, placed to be plausible: every street, block, building, hotel, pier, boat and lamp; the alignment of every road
// and of the railway; the naval town north of the base and its barracks, hospital, depots, magazines, radar and
// coastal defence positions; the port's sheds and tanks, the power station and the quarries; the shapes and heights of
// the hills, which are laid as forest-covered hills on the place's ground. The higher country inland and the far
// mountains (the Wuzhi massif) are the region's, not this place's: see the report on what the region must supply.
//
// x is east, z is south, in metres from the place's own point (country-places.js layoutOf), the sea is y = 0. Everything
// is written in the metres of REF, the east pier's site, and moved onto the place's point as it is laid.
import {CURVE} from './earth-curve.js';
import * as THREE from 'three';
import {kit, kitMesh, tone, look} from './target-core.js';
import {land, rounded, blob, random, finishGround} from './target-ground.js';
import {draft, paint, hash, P} from './target-works.js';
import {shipModel} from './target-ships.js';
import {rampMesh} from './ramp-aircraft.js';
import {shore, eastBase} from './scenes-yulin.js';
import {buildSubicScene} from './scenes-subic.js';
import {toLocal} from './world-frame.js';
import {sunElevation} from './geo.js';
import {REF, SANYA_BOX, SAM_YULIN, layoutOf} from './country-places.js';

const RAD = Math.PI / 180, FOREST = 0x5f6c4c, LAP = 40, YULIN = new Set(['AMPHIB', 'SORTIE', 'SUBS']);
const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);
const WATER = rgb(0x3d5e63, .05, .42), SAND = rgb(0xd9ccaa, .3, .54), MANGROVE = rgb(0x34452c, .55, .5), PAD = rgb(0x7f8a6a, .3, .52), DIRT = rgb(0xa48a66, .35, .55);
const POOL = rgb(0x45a9c4, .04, .42), PITCH = rgb(0x5f8a45, .3, .5), WHITE = 0xe9eae4;
// A field's tone taken a share `k` of the way to the region's plots (the mean of its country as the pictures draw it
// south of the place's northern edge: about 0x707856, and lighter fields within it).
const REGION_PLOTS = [new THREE.Color(0x7e8458), new THREE.Color(0x8c8a5e), new THREE.Color(0x6a7650)], tinted = new Map();
function paler(t, k) {
  const q = Math.round(k * 8) / 8, key = t.color + '/' + q;
  if (!tinted.has(key)) { const c = new THREE.Color(t.color).lerp(REGION_PLOTS[(t.color >> 3) % 3], q); tinted.set(key, rgb(c.getHex(), t.sar, t.ir)); }
  return tinted.get(key);
}
const GARDEN = rgb(0x3c522f, .4, .5), PATH = rgb(0xb9b09a, .3, .55), QUARRY = rgb(0xc4b292, .45, .58), TURF = rgb(0x56633f, .35, .5), TILE = rgb(0x8c5a4a, .6, .64), SHEET = rgb(0x6f8597, .92, .7);
const ROOFS = [P.roofFlat, P.roofFlat, P.roofGrey, SHEET, TILE, P.roofFlat, rgb(0xd3d0c6, .5, .6), rgb(0xb9b6ad, .5, .62), P.roofFlat];
// A place on the Earth in REF's metres: the points the text above calls knowledge are given this way.
const G = (lat, lon) => { const l = toLocal(REF, {lat, lon}); return [l.x, l.z]; };
const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };
const add = ([x, z], [a, b]) => [x + a, z + b];
// A line moved `off` metres to its right (looking along it, with x east and z south): a bank, a lane, a row of piles.
const beside = (line, off) => line.map(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1; return [x - (bz - az) / l * off, z + (bx - ax) / l * off]; });
const pointOn = (line, t) => { const n = line.length - 1, f = Math.max(0, Math.min(n - 1e-9, t * n)), i = Math.floor(f), k = f - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]; };

// ---- The ground the scenes at Yulin lay, as they lay it (scenes-yulin.js: eastBase and SUBS). The place's own chart
// of the water holds it, so that the water is the same whichever chart the world's sea reads; a test holds the two equal.
const FAR = 3000;
export const BASE_COAST = [[FAR, 1480], [2350, 1430], [2020, 1310], [1850, 1160], [1800, 1000], [1870, 700], [1830, 380], [1640, 100], [1380, -150], [1100, -280], [900, -326], [770, -336],
  [640, -338], [-640, -338], [-760, -332], [-950, -300], [-1200, -200], [-1480, 20], [-1700, 330], [-1800, 700], [-1760, 1000], [-1810, 1165], [-2000, 1330], [-2300, 1440], [-FAR, 1500]];
export const SUBS_COAST = [[2600, -330], [1600, -310], [1000, -256], [780, -248], [670, -262], [670, -400], [-670, -400], [-670, -262], [-800, -232], [-1000, -180], [-1130, -70], [-1160, 60], [-1080, 170],
  [-900, 228], [-700, 244], [-590, 262], [-566, 300], [-566, 600], [-620, 660], [-800, 720], [-1000, 840], [-1100, 1000], [-1150, 1400], [-1200, 2400]];
export const baseGround = () => [[-FAR, -2600], [FAR, -2600], ...shore(BASE_COAST, 9, 2)];
export const subsGround = () => [[-2600, 2400], [-2600, -2400], [2600, -2400], ...shore(SUBS_COAST, 7, 5)];
const BASE_BOX = [-FAR, -2600, FAR, 1500], SUBS_BOX = [-2600, -2400, 2600, 2400];

// ---- A raster of the place in REF's metres, for asking quickly what a point is: land, the scenes' ground, a hill, water.
const CELL = 20, [BX0, BZ0, BX1, BZ1] = SANYA_BOX, NX = Math.ceil((BX1 - BX0) / CELL), NZ = Math.ceil((BZ1 - BZ0) / CELL);
const ON = 1, SCENE = 2, HILL = 4, WET = 8, BUSY = 16, CITY = 32, FRINGE = 64;
function raster() {
  const cells = new Uint8Array(NX * NZ);
  const fill = (poly, bit, set = true) => {
    let lo = Infinity, hi = -Infinity; for (const [, z] of poly) { lo = Math.min(lo, z); hi = Math.max(hi, z); }
    for (let j = Math.max(0, Math.floor((lo - BZ0) / CELL) - 1), top = Math.min(NZ - 1, Math.ceil((hi - BZ0) / CELL) + 1); j <= top; j++) {
      const z = BZ0 + (j + .5) * CELL, xs = [];
      for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const [ax, az] = poly[i], [bx, bz] = poly[k]; if ((az > z) !== (bz > z)) xs.push(ax + (bx - ax) * (z - az) / (bz - az)); }
      xs.sort((a, b) => a - b);
      for (let n = 0; n + 1 < xs.length; n += 2) { const i0 = Math.max(0, Math.ceil((xs[n] - BX0) / CELL - .5)), i1 = Math.min(NX - 1, Math.floor((xs[n + 1] - BX0) / CELL - .5));
        for (let i = i0; i <= i1; i++) { if (set) cells[j * NX + i] |= bit; else cells[j * NX + i] &= ~bit; } }
    }
  };
  const at = (x, z) => { const i = Math.floor((x - BX0) / CELL), j = Math.floor((z - BZ0) / CELL); return i < 0 || j < 0 || i >= NX || j >= NZ ? 0 : cells[j * NX + i]; };
  // a band along a line, `w` wide (roads, rivers)
  const band = (points, w, bit) => { for (let k = 1; k < points.length; k++) { const [ax, az] = points[k - 1], [bx, bz] = points[k], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * w / 2, nz = (bx - ax) / l * w / 2;
    fill([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], bit); } };
  // is every cell of a disc free of these bits and on land?
  const clear = (x, z, r, bits) => { for (let a = -r; a <= r; a += CELL) for (let b = -r; b <= r; b += CELL) { if (a * a + b * b > r * r) continue; const c = at(x + a, z + b); if (!(c & ON) || (c & bits)) return false; } return true; };
  return {fill, at, band, clear};
}

// ---- The coast. One closed outline of the mainland, east of Sanya Bay round to Haitang Bay, with the ground of the
// scenes at Yulin either in it (`full`, as the scenes lay it) or cut out of it (`visible`, leaving their ground to them
// and lapping LAP metres over the edges they cut).
function coastOf(lay) {
  const B = lay.base, S = lay.subsAt;
  const BE = add(B, [FAR, 1480]), BW = add(B, [-FAR, 1500]), SE = add(S, [2600, -330]), SS = add(S, [-1200, 2400]);
  const move = (pts, o) => pts.map(p => add(p, o));
  const join = (...parts) => { const out = []; for (const p of parts) for (const q of p) { const last = out[out.length - 1]; if (!last || Math.hypot(last[0] - q[0], last[1] - q[1]) > .5) out.push(q); } return out; };
  // knowledge (approximate): the shore from the north edge down Haitang Bay to the submarine base
  const haitang = shore([[20000, -14000], [19700, -12500], [19200, -10500], [18700, -8000], [18350, -5500], [18100, -3000], [17800, -1000], [17350, 700], [16900, 1400], SE], 14, 11, 60);
  // the eastern arm of Yalong Bay, south of the submarine base and back up its western shore to the beach
  const arm = shore([SS, G(18.179, 109.6815), G(18.1755, 109.680), G(18.1735, 109.6745), G(18.180, 109.6685), G(18.188, 109.668), G(18.198, 109.6665), G(18.210, 109.6655), G(18.219, 109.666), G(18.2245, 109.6645)], 10, 12);
  // Yalong Bay's beach: a smooth crescent, white sand
  const yalong = shore([G(18.2245, 109.6645), G(18.228, 109.659), G(18.2315, 109.650), G(18.2325, 109.638), G(18.2305, 109.627), G(18.2265, 109.6185)], 3, 13, 40);
  // the bay's western shore, the cape at its mouth, and the south face of the ridge to the base's bay
  const ridge = shore([G(18.2265, 109.6185), G(18.218, 109.616), G(18.208, 109.617), G(18.198, 109.6155), G(18.190, 109.6105), [4300, 2700], [3600, 1900], BE], 11, 14);
  // the headland between the base's bay and Dadonghai (laid from the base's own coast, so it follows the base)
  const head = shore([BW, add(BW, [-450, 800]), add(BW, [-680, 300]), add(BW, [-900, -1100]), G(18.2235, 109.521)], 10, 15);
  const dadonghai = shore([G(18.2235, 109.521), G(18.2245, 109.5135), G(18.2225, 109.506)], 3, 16, 40);
  // the Luhuitou peninsula: its south shore, the tip, and its west shore up to the river's mouth
  const luhuitou = shore([G(18.2225, 109.506), G(18.217, 109.503), G(18.209, 109.497), G(18.203, 109.490), G(18.2005, 109.482), G(18.206, 109.4775), G(18.214, 109.4815), G(18.222, 109.4865),
    G(18.229, 109.4915), G(18.2335, 109.4945), G(18.2345, 109.4955)], 10, 17);
  // Sanya Bay's beach from the river's mouth to Tianya
  const bay = shore([G(18.2375, 109.4945), G(18.2405, 109.4905), G(18.243, 109.487), G(18.250, 109.478), G(18.259, 109.465), G(18.269, 109.450), G(18.278, 109.432), G(18.285, 109.412), G(18.289, 109.392), G(18.292, 109.372), [BX0, G(18.294, 109.355)[1]]], 4, 19, 50);
  const corners = [[BX0, BZ0]];
  const baseCoast = move(shore(BASE_COAST, 9, 2), B), subsCoast = move(shore(SUBS_COAST, 7, 5), S);
  // the cut round a scene's ground: in from where its coast leaves one side, round its three cut sides LAP metres inside
  // them, and out to where its coast leaves the other
  const baseNotch = [BE, add(B, [FAR - LAP, 1480]), add(B, [FAR - LAP, -2600 + LAP]), add(B, [-FAR + LAP, -2600 + LAP]), add(B, [-FAR + LAP, 1500]), BW];
  const subsNotch = [SE, add(S, [2600 - LAP, -330]), add(S, [2600 - LAP, -2400 + LAP]), add(S, [-2600 + LAP, -2400 + LAP]), add(S, [-2600 + LAP, 2400 - LAP]), add(S, [-1200 - .05 * LAP, 2400 - LAP]), SS];
  const outline = (b, s) => join(corners, haitang, s, arm, yalong, ridge, b, head, dadonghai, luhuitou, bay);
  return {full: outline(baseCoast, subsCoast), visible: outline(baseNotch, lay.subs ? subsNotch : subsCoast),
    boxes: [...(lay.main ? [[B[0] + BASE_BOX[0], B[1] + BASE_BOX[1], B[0] + BASE_BOX[2], B[1] + BASE_BOX[3]]] : []), ...(lay.subs ? [[S[0] + SUBS_BOX[0], S[1] + SUBS_BOX[1], S[0] + SUBS_BOX[2], S[1] + SUBS_BOX[3]]] : [])],
    allBoxes: [[B[0] + BASE_BOX[0], B[1] + BASE_BOX[1], B[0] + BASE_BOX[2], B[1] + BASE_BOX[3]], [S[0] + SUBS_BOX[0], S[1] + SUBS_BOX[1], S[0] + SUBS_BOX[2], S[1] + SUBS_BOX[3]]],
    beaches: {yalong, dadonghai, bay, haitang}, BE, BW};
}

// ---- The bulk of a city in one mesh, written straight into typed arrays: walls, roofs and paving by the ten thousand.
// (A works draft merges any part by its matrix, which is the right tool for a base and too slow for a city.) `fast`
// wraps a draft so that its boxes, roofs and plates go here while its claims, frames and every other part stay its own.
function bulk(cap = 1 << 19) {
  let n = 0, pos = new Float32Array(cap * 3), nor = new Float32Array(cap * 3), col = new Float32Array(cap * 3), ton = new Float32Array(cap * 2);
  const linear = new Map(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3();
  const colourOf = hex => { let v = linear.get(hex); if (!v) linear.set(hex, v = new THREE.Color(hex)); return v; };
  const grow = k => { if (n + k <= cap) return; while (n + k > cap) cap *= 2; const r = (a, w) => { const b = new Float32Array(cap * w); b.set(a); return b; }; pos = r(pos, 3); nor = r(nor, 3); col = r(col, 3); ton = r(ton, 2); };
  // one triangle, wound to face `out` (any vector on its outer side)
  const tri = (p, q, r, out, t, shade = 1) => {
    grow(3); e1.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); e2.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); fn.crossVectors(e1, e2);
    if (fn.dot(out) < 0) { [q, r] = [r, q]; fn.negate(); }
    fn.normalize(); const c = colourOf(t.color);
    for (const v of [p, q, r]) { const o = n * 3; pos[o] = v[0]; pos[o + 1] = v[1]; pos[o + 2] = v[2]; nor[o] = fn.x; nor[o + 1] = fn.y; nor[o + 2] = fn.z; col[o] = c.r * shade; col[o + 1] = c.g * shade; col[o + 2] = c.b * shade; ton[n * 2] = t.sar; ton[n * 2 + 1] = t.ir; n++; }
  };
  const out = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const quad = (p, q, r, s, o, t, shade) => { tri(p, q, r, o, t, shade); tri(p, r, s, o, t, shade); };
  // the corners of a rectangle l along yaw and w across it, about (x, z), at height y
  const corners = (x, z, l, w, yaw, y) => { const ux = Math.cos(yaw), uz = -Math.sin(yaw), vx = Math.sin(yaw), vz = Math.cos(yaw);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + ux * a * l / 2 + vx * b * w / 2, y, z + uz * a * l / 2 + vz * b * w / 2]); };
  return {
    get count() { return n; },
    box(x, z, l, w, h, t, y0 = 0, yaw = 0) {
      const lo = corners(x, z, l, w, yaw, y0), hi = corners(x, z, l, w, yaw, y0 + h);
      quad(hi[0], hi[1], hi[2], hi[3], UP, t, 1);
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; out.set((lo[k][0] + lo[j][0]) / 2 - x, 0, (lo[k][2] + lo[j][2]) / 2 - z); quad(lo[k], lo[j], hi[j], hi[k], out, t, .92); }
    },
    // a roof on a block: hipped to a ridge `ridge` of its length (1: a gable)
    roof(x, z, l, w, h, t, y0 = 0, yaw = 0, ridge = .6) {
      const lo = corners(x, z, l, w, yaw, y0), ux = Math.cos(yaw), uz = -Math.sin(yaw), a = [x - ux * l * ridge / 2, y0 + h, z - uz * l * ridge / 2], b = [x + ux * l * ridge / 2, y0 + h, z + uz * l * ridge / 2];
      out.set(lo[0][0] + lo[1][0] - 2 * x, h, lo[0][2] + lo[1][2] - 2 * z); quad(lo[0], lo[1], b, a, out, t, 1);
      out.set(lo[2][0] + lo[3][0] - 2 * x, h, lo[2][2] + lo[3][2] - 2 * z); quad(lo[2], lo[3], a, b, out, t, .9);
      out.set(lo[1][0] + lo[2][0] - 2 * x, h, lo[1][2] + lo[2][2] - 2 * z); tri(lo[1], lo[2], b, out, t, .95);
      out.set(lo[3][0] + lo[0][0] - 2 * x, h, lo[3][2] + lo[0][2] - 2 * z); tri(lo[3], lo[0], a, out, t, .95);
    },
    plate(x, z, l, w, t, y = .05, yaw = 0) { const p = corners(x, z, l, w, yaw, y); quad(p[0], p[1], p[2], p[3], UP, t, 1); },
    mesh(name) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 3), 3));
      g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, n * 3), 3)); g.setAttribute('tone', new THREE.BufferAttribute(ton.slice(0, n * 2), 2)); g.computeBoundingSphere();
      const m = kitMesh(g); m.name = name; return m;
    },
  };
}
function fast(d, B) {
  const yawNow = () => { const [ax, az] = d.where(0, 0), [bx, bz] = d.where(1, 0); return Math.atan2(-(bz - az), bx - ax); };
  const f = Object.create(d);
  f.box = (x, z, l, w, h, t, y0 = 0, yaw = 0) => { const [px, pz] = d.where(x, z); B.box(px, pz, l, w, h, t, y0, yawNow() + yaw); return f; };
  f.plate = (x, z, l, w, t, y = .05, yaw = 0) => { const [px, pz] = d.where(x, z); B.plate(px, pz, l, w, t, y, yawNow() + yaw); return f; };
  f.taper = (x, z, l, w, h, t, y0 = 0, yaw = 0, topL = 1) => { const [px, pz] = d.where(x, z); B.roof(px, pz, l, w, h, t, y0, yawNow() + yaw, topL); return f; };
  f.run = (x0, z0, x1, z1, w, h, t, y0 = 0) => { const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(z0 - z1, x1 - x0); return h ? f.box((x0 + x1) / 2, (z0 + z1) / 2, l, w, h, t, y0, yaw) : f.plate((x0 + x1) / 2, (z0 + z1) / 2, l, w, t, y0, yaw); };
  return f;
}

// ---- Buildings. Each is drawn about its own point in the frame in force; `keep(x, z)` (in the scene's metres, as
// the draft's `where` gives them) says where one may stand.
// A Chinese town's houses: flat-roofed concrete of two to five storeys on lanes, a few pitched roofs of tile or blue sheet.
function houses(d, cx, cz, across, deep, {yaw = 0, block = 46, seed = 1, fill = .82, keep, ragged = 120, floors = [2, 4], lights, lane = 4, streets = true} = {}) {
  d.in(cx, cz, yaw, () => {
    const nx = Math.max(1, Math.round(across / block)), nz = Math.max(1, Math.round(deep / block));
    for (let i = 0; i <= nx; i++) { const x = -across / 2 + i * block, a = d.where(x, -deep / 2), b = d.where(x, deep / 2), m = d.where(x, 0); if ((streets || (i > 0 && i < nx)) && keep(...a) && keep(...b) && keep(...m)) d.run(x, -deep / 2, x, deep / 2, i % 3 ? lane : lane + 3, 0, P.tarmac, .05); }
    for (let j = 0; j <= nz; j++) { const z = -deep / 2 + j * block, a = d.where(-across / 2, z), b = d.where(across / 2, z), m = d.where(0, z); if ((streets || (j > 0 && j < nz)) && keep(...a) && keep(...b) && keep(...m)) d.run(-across / 2, z, across / 2, z, j % 3 ? lane : lane + 3, 0, P.tarmac, .05); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 6; k++) {
      const h = n => hash(seed * 977 + i * 131 + j * 17 + k * 5, n);
      if (h(1) > fill) continue;
      const x = -across / 2 + (i + .2 + .3 * (k % 3)) * block + (h(2) - .5) * 4, z = -deep / 2 + (j + .28 + .44 * (k >> 1 & 1)) * block + (h(3) - .5) * 4, [wx, wz] = d.where(x, z);
      if (k >= 4 && h(12) > .5) continue;
      if (ragged && Math.min(across / 2 - Math.abs(x), deep / 2 - Math.abs(z)) < ragged * (.15 + 1.1 * hash(seed * 7 + Math.floor(i / 2), Math.floor(j / 2)))) continue;
      if (!keep(wx, wz) || d.taken(wx, wz, 2)) continue;
      const l = 9 + 7 * h(5), w = 7 + 5 * h(6), n = floors[0] + Math.floor(h(7) * (floors[1] - floors[0] + 1)), high = n * 3.1 + .4, turn = h(8) > .5 ? 0 : Math.PI / 2;
      const wall = [P.cream, P.render, P.wall, rgb(0xd8d3c6, .7, .55), rgb(0xc9b9a0, .7, .55), rgb(0xb7c2c4, .7, .55)][Math.floor(h(11) * 6)], roof = ROOFS[Math.floor(h(9) * ROOFS.length)];
      d.claim(x, z, l, w, 1.5, turn); d.box(x, z, l, w, high, wall, 0, turn);
      if (roof === TILE || roof === SHEET) d.taper(x, z, l + .8, w + .8, 1 + w * .12, roof, high, turn, Math.max(.1, 1 - w / l), 0);
      else { d.plate(x, z, l - .4, w - .4, roof, high + .03, turn); if (h(13) > .6) d.box(x + (h(14) - .5) * l * .4, z, 2.6, 2.2, 2.4, wall, high, turn); }
      if (lights && h(15) > .4) lights.lamp(wx, wz, 'warm', .75, high * .7);
    }
  });
}
// Residential compounds of slab blocks, six or seven storeys, set in rows facing south; or towers of twenty to thirty-five.
function blocks(d, cx, cz, across, deep, {yaw = 0, seed = 1, keep, tower = .3, floors = [6, 7], high = [18, 34], lights, pitch = [90, 110], streets = true} = {}) {
  d.in(cx, cz, yaw, () => {
    const bx = pitch[0], bz = pitch[1], nx = Math.max(1, Math.floor(across / bx)), nz = Math.max(1, Math.floor(deep / bz));
    if (streets) {
      for (let i = 0; i <= nx; i++) { const x = -across / 2 + i * bx, a = d.where(x, -deep / 2), b = d.where(x, deep / 2); if (keep(...a) && keep(...b)) d.run(x, -deep / 2, x, deep / 2, 9, 0, P.tarmac, .05); }
      for (let j = 0; j <= nz; j++) { const z = -deep / 2 + j * bz, a = d.where(-across / 2, z), b = d.where(across / 2, z); if (keep(...a) && keep(...b)) d.run(-across / 2, z, across / 2, z, 9, 0, P.tarmac, .05); }
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const h = n => hash(seed * 733 + i * 97 + j * 13, n), x0 = -across / 2 + i * bx, z0 = -deep / 2 + j * bz, [wx, wz] = d.where(x0 + bx / 2, z0 + bz / 2);
      if (!keep(wx, wz) || h(1) > .92) continue;
      if (h(2) < tower) {
        // a compound of towers: two or three in a row, each a cross-shaped plan read as a box with its wings
        const n = 2 + Math.floor(h(3) * 2), f = high[0] + Math.floor(h(4) * (high[1] - high[0])), tall = f * 3 + 1.5, wall = [P.cream, rgb(0xe3e1da, .75, .55), rgb(0xc8d0d4, .75, .55), rgb(0xd6c8b0, .75, .55)][Math.floor(h(5) * 4)];
        for (let k = 0; k < n; k++) {
          const tx = x0 + bx * (k + .5) / n, tz = z0 + bz * (.42 + .12 * hash(seed + k, j)), [px, pz] = d.where(tx, tz);
          if (!keep(px, pz) || d.taken(px, pz, 4)) continue;
          // no two towers of a compound quite alike: their heights spread about the compound's, now and then one far
          // taller; a plan that is a cross, a slab or a point; a crown that steps back, carries a frame or a pitched cap
          const r = q => hash(seed * 31 + k * 7 + i * 3, j * 11 + q), landmark = r(1) < .05, ht = Math.min(170, tall * (landmark ? 1.5 + .4 * r(2) : .62 + .55 * r(2))), plan = Math.floor(r(3) * 3), crown = Math.floor(r(4) * 4);
          const [L, W] = plan === 0 ? [30, 16] : plan === 1 ? [42, 13] : [22, 22], skin = r(5) < .2 ? rgb(0x9fb2bd, .85, .5) : wall;
          d.claim(tx, tz, L, Math.max(W, 20), 3); d.box(tx, tz, L, W, ht, skin); if (plan === 0) d.box(tx, tz, 14, 22, ht - 1.2, skin);
          for (const f of [.3, .62, .9]) d.box(tx, tz, L + .3, W + .3, 1.2, P.glass, ht * f - 2);
          if (crown === 0) { d.box(tx, tz, L * .7, W * .7, 6, skin, ht); d.plate(tx, tz, L * .68, W * .68, P.roofFlat, ht + 6.03); }
          else if (crown === 1) { for (const sx of [-1, 1]) d.box(tx + sx * L * .4, tz, .8, W * .9, 9, P.galv, ht); d.box(tx, tz, L * .85, .8, .8, P.galv, ht + 8.4); d.plate(tx, tz, L - .6, W - .6, P.roofFlat, ht + .03); }
          else if (crown === 2) d.taper(tx, tz, L + .6, W + .6, 5, r(6) > .5 ? TILE : SHEET, ht, 0, .7, 0);
          else { d.box(tx, tz, 8, 6, 4, skin, ht); d.plate(tx, tz, L - .6, W - .6, P.roofFlat, ht + .03); }
          if (lights) for (let q = 0; q < 5; q++) lights.lamp(px + (hash(seed + k, q) - .5) * L * .85, pz + (q % 2 ? W / 2 + 1 : -W / 2 - 1), q % 3 ? 'warm' : 'cool', .9, ht * hash(seed + q, k + 3));
        }
        d.plate(x0 + bx / 2, z0 + bz / 2, bx - 16, bz - 16, P.lawn, .04);
      } else {
        // walk-ups in rows, a lane between each row
        const rows = Math.max(1, Math.floor((bz - 14) / 30)), f = floors[0] + Math.floor(h(4) * (floors[1] - floors[0] + 1)), tall = f * 3 + .8, wall = [P.cream, P.render, rgb(0xd9cdb5, .72, .55), rgb(0xcfd4d0, .72, .55)][Math.floor(h(5) * 4)];
        for (let r = 0; r < rows; r++) {
          const tz = z0 + 14 + r * 30, l = bx - 22, [px, pz] = d.where(x0 + bx / 2, tz);
          if (!keep(px, pz) || d.taken(px, pz, 4)) continue;
          d.claim(x0 + bx / 2, tz, l, 12, 3); d.box(x0 + bx / 2, tz, l, 12, tall, wall);
          d.box(x0 + bx / 2, tz + 6.05, l - 2, .1, tall * .55, P.glass, tall * .2);
          if (h(6) > .8) d.taper(x0 + bx / 2, tz, l + .8, 12.8, 2.4, h(7) > .5 ? TILE : SHEET, tall, 0, .9, 0); else d.plate(x0 + bx / 2, tz, l - .5, 11.5, P.roofFlat, tall + .03);
          if (lights) for (let q = 0; q < 3; q++) lights.lamp(px + (q - 1) * l * .35, pz + 6, 'warm', .8, tall * (.3 + .25 * q));
        }
      }
    }
  });
}
// A district: an outline filled on a grid of streets turned by `yaw`, each block of `block` metres being towers, slab
// blocks in rows, lanes of houses, or open ground (a school with its pitch, a park, a market hall), by the shares in
// `mix`. The streets are laid once for the whole district; the blocks keep off ground already claimed.
function zone(d, poly, {yaw = 0, block = 120, seed = 1, keep, mix = [.3, .4, .2, .1], lights, high = [18, 32], floors = [6, 7], street = 10} = {}) {
  const c = Math.cos(yaw), sn = Math.sin(yaw), toLocal = ([x, z]) => [x * c - z * sn, x * sn + z * c], toWorld = (u, v) => [u * c + v * sn, -u * sn + v * c];
  const local = poly.map(toLocal), u0 = Math.min(...local.map(p => p[0])), u1 = Math.max(...local.map(p => p[0])), v0 = Math.min(...local.map(p => p[1])), v1 = Math.max(...local.map(p => p[1]));
  const inside = (u, v) => within(poly, ...toWorld(u, v)), sum = mix.reduce((a, b) => a + b, 0);
  for (let i = 0, u = u0; u < u1; u += block, i++) for (let j = 0, v = v0; v < v1; v += block, j++) {
    const [x, z] = toWorld(u + block / 2, v + block / 2), [sx, sz] = d.where(x, z);
    if (!inside(u + block / 2, v + block / 2) || !keep(sx, sz)) continue;
    // the street along this block's north and west sides
    for (const [a, b, e, f] of [[u, v, u + block, v], [u, v, u, v + block]]) { const p = toWorld(a, b), q = toWorld(e, f), m = toWorld((a + e) / 2, (b + f) / 2), main = (a === u ? i : j) % 4 === 0;
      if (!keep(...d.where(...m))) continue;
      d.run(...p, ...q, main ? street + 6 : street, 0, P.tarmac, .055);
      if (lights) { const sp = d.where(...p), sq = d.where(...q); for (let t = .2; t < 1; t += main ? .3 : .45) { const x = sp[0] + (sq[0] - sp[0]) * t, z = sp[1] + (sq[1] - sp[1]) * t; lights.lamp(x, z, 'street', main ? 1 : .8, 8); if (main) lights.pool(x, z, 26); } } }
    const pick = hash(seed * 1013 + i, j) * sum, g = hash(seed * 7 + j, i * 3), turn = -yaw;
    if (pick < mix[0]) blocks(d, x, z, block - street, block - street, {yaw: turn, seed: seed * 977 + i * 31 + j, keep, tower: 1, lights, high, pitch: [block - street, block - street], streets: false});
    else if (pick < mix[0] + mix[1]) blocks(d, x, z, block - street, block - street, {yaw: turn, seed: seed * 977 + i * 31 + j, keep, tower: 0, lights, floors, pitch: [block - street, block - street], streets: false});
    else if (pick < mix[0] + mix[1] + mix[2]) houses(d, x, z, block - street, block - street, {yaw: turn, seed: seed * 977 + i * 31 + j, keep, block: (block - street) / 2.5, ragged: 0, fill: .9, lights});
    else d.in(x, z, turn, () => {
      if (g < .35) { d.plate(0, 0, block - street - 8, block - street - 8, P.fresh, .05); d.plate(0, 10, 100, 64, PITCH, .06); for (const s of [-1, 1]) d.run(-50, 10 + s * 32, 50, 10 + s * 32, .25, 0, paint(WHITE, P.lawn), .07); d.block(0, -40, 70, 14, 4, {seed: i + j}); d.claim(0, 0, block - street, block - street, 0); }
      else if (g < .7) { d.plate(0, 0, block - street - 6, block - street - 6, P.lawn, .05); d.plate(0, 0, 30, 18, POOL, .06); d.claim(0, 0, 24, 24, 0); }
      else { d.shed(0, 0, block - street - 30, (block - street) * .55, 9, {roof: P.roofBlue, style: 'vault', seed: i * 7 + j}); d.carPark(0, (block - street) * .38, Math.round((block - street) / 6), 1, {seed: i + j, fill: .4}); }
    });
  }
}
// A resort hotel on the beach, facing the sea (+z in its frame): a long bent block of rooms with its lobby behind, or a
// compound of low villas; either with its lawns, pools, paths and palms down to the sand, and umbrellas on the beach.
function resort(d, x, z, yaw, {seed = 1, floors = 8, wings = 3, lights, villas = false, width = 260} = {}) {
  d.in(x, z, yaw, () => {
    const tall = floors * 3.3 + 1, h = n => hash(seed * 311, n), wall = [rgb(0xefe9dc, .7, .55), rgb(0xe3cfa8, .7, .55), rgb(0xf3f1ea, .7, .55), rgb(0xcfa98a, .7, .55), rgb(0xd9c6a8, .7, .55), rgb(0xc9d2cf, .7, .55)][Math.floor(h(1) * 6)];
    const band = rgb(new THREE.Color(wall.color).multiplyScalar(.8).getHex(), .75, .55);
    const roof = [TILE, rgb(0x7a5a46, .6, .62), P.roofFlat, rgb(0x4f6a58, .6, .64)][Math.floor(h(2) * 4)];
    d.plate(0, 10, width, 150, GARDEN, .05); d.claim(0, 0, width, 60, 0);
    if (!villas) {
      for (let k = 0; k < wings; k++) {
        const a = (k - (wings - 1) / 2) * .26, wx = (k - (wings - 1) / 2) * 84, wz = Math.abs(k - (wings - 1) / 2) * 22 - 20;
        // each wing a little different in height and length; balconies in bands along the sea face; the plant on the roof
        const wt = tall * (.8 + .35 * hash(seed, k + 40)), wl = 70 + 30 * hash(seed, k + 50);
        d.in(wx, wz, -a, () => { d.box(0, 0, wl, 17, wt, wall); d.box(0, 8.6, wl - 2, .3, wt * .72, P.glass, wt * .12); for (let b = -3; b <= 3; b++) d.box(b * wl / 7, 9, .5, 2, wt - 2, wall, 1);
          for (let f = 3.3; f < wt - 3; f += 3.3) d.box(0, 9.6, wl - 4, 2.2, .25, band, f);
          if (hash(seed, k + 60) < .5) d.taper(0, 0, wl + 1, 18, 2.8, roof, wt, 0, .92, 0); else { d.plate(0, 0, wl - 1, 16, P.roofFlat, wt + .03); d.box(wl * .2, -2, 10, 6, 3, P.galv, wt); } });
        d.claim(wx, wz, 92, 22, 3);
      }
      if (floors >= 7) for (const sx of [-1, 1]) d.in(sx * width * .3, -40, sx * .5, () => { d.box(0, 0, 60, 15, tall * .7, wall); for (let f = 3.3; f < tall * .7 - 3; f += 3.3) d.box(0, 8, 58, 2, .25, band, f); d.plate(0, 0, 59, 14, P.roofFlat, tall * .7 + .03); });
      d.box(0, -58, 50, 26, 10, wall); d.taper(0, -58, 52, 28, 4, roof, 10, 0, .7, 0); d.plate(0, -92, 80, 30, P.tarmac, .05); d.carPark(0, -94, 12, 1, {seed, fill: .5});
    } else {
      // villas among the gardens, each with its plunge pool
      for (let i = 0; i < 40; i++) { const vx = -width / 2 + 16 + (width - 32) * hash(seed * 7 + i, 3), vz = -60 + 110 * hash(seed * 7 + i, 4); if (d.taken(...d.where(vx, vz), 4)) continue;
        d.box(vx, vz, 13, 10, 3.8, wall); d.taper(vx, vz, 14, 11, 2.6, roof, 3.8, 0, .4, 0); d.plate(vx, vz + 9, 6, 4, POOL, .07); d.claim(vx, vz, 15, 18, 2); }
      d.box(0, -70, 44, 20, 7, wall); d.taper(0, -70, 46, 22, 4, roof, 7, 0, .6, 0);
    }
    // the gardens: a main pool of free shape, a second, the paths, the bar on the sand
    const pw = 40 + 30 * h(3);
    for (let k = 0; k < 4; k++) d.plate(-30 + 40 * h(5) + (k - 1.5) * pw * .3, 40 + 6 * Math.sin(k * 1.7 + seed), pw * .32, 14 + 8 * hash(seed, k), POOL, .07);
    d.plate(40 * h(4) - 50, 56, 22, 12, POOL, .07); d.plate(0, 42, pw + 20, 34, P.kerb, .06);
    // Raised borders and pale paths from the rooms through the pool court.
    // Paired loungers and flowering hedges give the gardens a human scale.
    if (!villas) {
      for (const side of [-1, 1]) {
        const lane = side * (pw * .5 + 22);
        d.path([[lane, 11], [lane, 61], [side * 94, 74], [side * 94, 99]], 2.6, PATH, .08);
        for (let k = 0; k < 8; k++) {
          const x = lane + side * 4, z = 18 + k * 5.6;
          d.box(x, z, 1.6, 5, 1, GARDEN, .09);
          if (hash(seed, k) > .33) d.box(x, z, 1.45, 4.6, .24, rgb(0x954063, .4, .47), 1.08);
          d.plate((k - 3.5) * 4, 42 + side * 14, 1.1, 2.3, P.white, .35);
        }
      }
      d.path([[-94, 74], [0, 67], [94, 74]], 2.2, PATH, .08);
    }
    d.box(width * .3 * (h(6) - .5) * 2, 80, 10, 8, 3.2, P.timber); d.taper(width * .3 * (h(6) - .5) * 2, 80, 12, 10, 1.6, rgb(0xb8a77a, .3, .5), 3.2, 0, .1, .1);
    for (let i = 0; i < 26; i++) { const ux = -width / 2 + 10 + (width - 20) * i / 25 + (h(40 + i) - .5) * 3, uz = 98 + 7 * h(60 + i); d.pole(ux, uz, .06, 2.4, P.white); d.cone(ux, uz, 1.6, .6, hash(seed, i) > .5 ? P.white : rgb(0x2f6d8c, .3, .5), 2.2); }
    if (lights) { for (let k = 0; k < (villas ? 10 : wings * 6); k++) { const [lx, lz] = d.where(-width * .4 + width * .8 * hash(seed, k + 70), villas ? -40 + 80 * hash(seed, k + 90) : -12); lights.lamp(lx, lz, 'warm', .8, villas ? 3 : 3 + (k * 7) % tall); }
      for (const p of [[0, 42], [-width * .3, 70], [width * .3, 70]]) { const [px, pz] = d.where(...p); lights.lamp(px, pz, 'pool', 1.3, 1.2); } }
  });
}
// A curved tower of Phoenix Island's kind: a sail of glass in plan, stepped up to its crown.
function sail(d, x, z, yaw, tall, seed) {
  d.in(x, z, yaw, () => {
    for (let k = 0; k < 7; k++) { const a = (k - 3) * .2, r = 70; d.in(Math.sin(a) * r, r - Math.cos(a) * r, -a, () => { d.box(0, 0, 21, 15, tall * (1 - Math.abs(k - 3) * .06), rgb(0x9fb7c4, .8, .5)); }); }
    d.box(0, -10, 20, 10, tall * .7, rgb(0xe9edef, .75, .55));
    for (let y = 6; y < tall * .8; y += 10) d.box(0, 6, 120, 1, .5, rgb(0xe9edef, .75, .55), y);
  });
}
// An ordinary passenger ferry and a cruise ship, as structures of the port: not any vessel a worksheet names.
function ferry(d, x, z, yaw) { d.in(x, z, yaw, () => { d.box(0, 0, 88, 16, 4.5, rgb(0xe9ebe8, .9, .55), -1.5); d.box(-6, 0, 60, 14, 7, rgb(0xf4f4f1, .9, .55), 3); d.box(-4, 0, 50, 14.2, 1.2, P.glass, 6); d.box(20, 0, 8, 12, 3, P.white, 10); d.box(-20, 0, 6, 4, 4, rgb(0x2e6a9e, .9, .9), 10); }); }
function cruise(d, x, z, yaw) {
  d.in(x, z, yaw, () => {
    const hull = rgb(0x24364d, .95, .55), white = rgb(0xf1f2ee, .95, .55);
    d.box(0, 0, 250, 36, 9, hull, -6); d.taper(134, 0, 18, 36, 9, hull, -6, 0, .1, 1); d.taper(-128, 0, 6, 36, 9, hull, -6, 0, .4, 1);
    for (let k = 0; k < 9; k++) { const l = 238 - k * (k > 5 ? 22 : 8), off = -6 - k * 2; d.box(off, 0, l, 34 - k * (k > 6 ? 4 : .4), 3, white, 3 + k * 3); d.box(off, 0, l + .2, 34.3 - k * (k > 6 ? 4 : .4), .9, P.glass, 4 + k * 3); }
    d.box(-62, 0, 22, 11, 9, white, 30); d.box(-62, 0, 22.2, 11.2, 2, rgb(0x2f6aa8, .95, .9), 37); d.box(40, 0, 30, 30, .4, rgb(0x3f9fc0, .04, .42), 30.2); d.box(98, 0, 14, 32, 4, P.glass, 25);
  });
}
// A hilltop radar or signals site: a compound with a radome or two, a lattice mast and its huts.
function hilltop(d, x, z, seed, {domes = 1, mast = true} = {}) {
  d.in(x, z, seed * .7, () => { d.plate(0, 0, 70, 50, P.gravel, .05); d.fence([[-35, -25], [35, -25], [35, 25], [-35, 25], [-35, -25]], 2.6);
    for (let i = 0; i < domes; i++) { d.cyl(-15 + i * 22, -6, 5, 6, P.cream); d.ball(-15 + i * 22, -6, 6.2, P.white, 8.5); }
    if (mast) { for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) d.pole(18 + a, 10 + b, .15, 34, P.galv); for (let y = 4; y < 34; y += 4) d.box(18, 10, 3.2, 3.2, .1, P.galv, y); d.dish(10, 14, 1.8, 1); }
    d.box(-8, 14, 18, 8, 3.5, P.cream); d.plate(-8, 14, 18.4, 8.4, P.roofFlat, 3.52); d.box(4, 16, 6, 4, 2.6, P.cream); });
}
// A coastal defence position: two or three launch or gun positions in revetments, a command bunker, a road in.
// A coastal defence position: three anti-ship launcher trucks in earth revetments facing the sea (+z), a radar on its
// mast, the command bunker, the track in. Each launcher is an 8x8 carrying a pack of two canisters, laid flat.
function battery(d, x, z, yaw, seed) {
  const earth = rgb(0x6e6a50, .45, .5), truck = rgb(0x56603f, .9, .6);
  d.in(x, z, yaw, () => { d.plate(0, -6, 130, 64, rgb(0x857c5c, .4, .53), .05); d.road([[0, -38], [0, -120]], 5, P.gravel);
    for (let i = 0; i < 3; i++) { const px = -42 + i * 42;
      d.berm(px - 10, 16, px + 10, 16, {base: 7, h: 3, seed: seed + i, paintOf: earth}); d.berm(px - 11, -4, px - 11, 12, {base: 6, h: 2.8, seed: seed + i + 9, paintOf: earth}); d.berm(px + 11, -4, px + 11, 12, {base: 6, h: 2.8, seed: seed + i + 19, paintOf: earth});
      d.in(px, 2, Math.PI / 2, () => { d.box(0, 0, 12, 2.9, 1.4, truck, .9); d.box(4.6, 0, 2.2, 2.8, 1.6, truck, 2.3); d.box(-1.5, 0, 8.4, 2.6, 1.9, truck, 2.3); d.box(-1.5, 0, 8.4, 2.7, .1, P.dark, 3.3);
        for (const k of [-4.5, -1.5, 1.5, 4.5]) for (const sd of [-1.2, 1.2]) d.cyl(k, sd, .55, .5, P.rubber, .3); }); }
    d.pole(48, -22, .3, 14, P.galv); d.box(48, -22, 5, .4, 2.2, P.white, 14); d.in(48, -30, 0, () => d.box(0, 0, 8, 2.5, 2.8, truck, .4));
    d.taper(-20, -28, 22, 14, 3.5, earth, 0, 0, .5, .4); d.box(-20, -20.6, 5, .6, 2.4, P.door); d.claim(0, 0, 134, 80); });
}
// An earth-covered magazine group in its valley, behind its own double fence.
function magazines(d, x, z, yaw, cols, seed) {
  d.in(x, z, yaw, () => {
    for (let i = 0; i < cols; i++) for (const r of [0, 1]) { const u = -((cols - 1) * 48) / 2 + i * 48, v = r ? 50 : -50, face = r ? -1 : 1;
      d.taper(u, v, 30, 22, 6, rgb(0x667050, .45, .5), 0, 0, .5, .4); d.box(u, v + face * 11.4, 10, .8, 4.5, P.concrete); d.box(u, v + face * 11.8, 4.5, .3, 3.2, P.door); d.plate(u, v + face * 19, 14, 14, P.fresh, .05); }
    d.road([[-(cols * 48) / 2 - 20, 0], [(cols * 48) / 2 + 20, 0]], 6);
    const a = -(cols * 48) / 2 - 30, b = (cols * 48) / 2 + 30;
    for (const inset of [0, 6]) d.fence([[a - inset, -90 - inset], [b + inset, -90 - inset], [b + inset, 90 + inset], [a - inset, 90 + inset], [a - inset, -90 - inset]], 2.8);
    d.box(a - 10, 0, 5, 4, 3, P.cream); d.claim(0, 0, b - a + 20, 200);
  });
}

// ---- Lamps: every lamp of the place is one point of one cloud, bright at night and faint by day (the airfield's
// lighting in scenes-blue.js is the same). A radar does not see a lamp; an infrared camera sees a small warm source.
const lampVertex = `attribute vec3 color; attribute float size; varying vec3 vColor; varying float vSize;
uniform vec3 wfCurve; vec4 wfCurved(vec4 w){ vec2 o = w.xz - wfCurve.xy; w.y -= wfCurve.z * dot(o, o); return w; }
void main(){ vec4 mv = viewMatrix * wfCurved(modelMatrix * vec4(position, 1.)); gl_Position = projectionMatrix * mv; float px = size * projectionMatrix[1][1] * 520. / max(1., -mv.z);
  vColor = color; vSize = px; gl_PointSize = clamp(px, 1.6, 22.); }`;
const lampFragment = `uniform float uNight; uniform float wfSensor; varying vec3 vColor; varying float vSize;
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = 1. - smoothstep(.3, 1., d);
  float far = clamp(vSize / 1.6, .35, 1.);
  if (wfSensor > .5 && wfSensor < 1.5) discard;
  vec3 c = wfSensor > 1.5 ? vec3(.8) : vColor; float k = wfSensor > 1.5 ? .22 : uNight;
  if (k < .01) discard;
  gl_FragColor = vec4(c, a * k * far); }`;
const poolVertex = 'uniform vec3 wfCurve; vec4 wfCurved(vec4 w){ vec2 o = w.xz - wfCurve.xy; w.y -= wfCurve.z * dot(o, o); return w; } attribute vec2 spread; varying vec2 vSpread; void main(){ vSpread = spread; gl_Position = projectionMatrix * viewMatrix * wfCurved(modelMatrix * vec4(position, 1.)); }';
const poolFragment = `uniform float uNight; uniform float wfSensor; varying vec2 vSpread;
void main(){ if (wfSensor > .5 || uNight < .01) discard; float d = length(vSpread); float a = (1. - smoothstep(.1, 1., d)); gl_FragColor = vec4(vec3(1., .82, .55) * a * .3 * uNight, 1.); }`;
const LAMP = {warm: [1, .78, .45], white: [1, .96, .88], street: [1, .66, .3], cool: [.8, .9, 1], red: [1, .16, .12], green: [.2, 1, .45], pool: [.4, .85, 1], flood: [1, .93, .8], blue: [.3, .5, 1]};
function lightsOf() {
  const lamps = [], pools = [];
  const lamp = (x, z, kind, size = .9, y = 6) => lamps.push(x, y, z, ...LAMP[kind], size);
  // lamps along a line, `pitch` apart, on posts beside it
  const row = (points, pitch, kind = 'street', size = .8, y = 9) => { for (let k = 1; k < points.length; k++) { const [ax, az] = points[k - 1], [bx, bz] = points[k], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / pitch)); for (let i = 0; i < n; i++) lamp(ax + (bx - ax) * i / n, az + (bz - az) * i / n, kind, size, y); } };
  return {lamps, pools, lamp, row, pool: (x, z, r) => pools.push([x, z, r])};
}
function lightMesh(lights, night = {value: 0}) {
  const n = lights.lamps.length / 7, at = new Float32Array(n * 3), color = new Float32Array(n * 3), size = new Float32Array(n);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { at[i * 3 + k] = lights.lamps[i * 7 + k]; color[i * 3 + k] = lights.lamps[i * 7 + 3 + k]; } size[i] = lights.lamps[i * 7 + 6]; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  g.computeBoundingSphere();
  const uniforms = {uNight: night, wfSensor: look.sensor};
  const points = new THREE.Points(g, new THREE.ShaderMaterial({uniforms: {...uniforms, wfCurve: {value: CURVE}}, vertexShader: lampVertex, fragmentShader: lampFragment, transparent: true, depthWrite: false}));
  points.name = 'country lights'; points.renderOrder = 6;
  const pa = [], ps = [];
  for (const [x, z, r] of lights.pools) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI, b = (i + 1) / 12 * 2 * Math.PI; pa.push(x, .2, z, x + r * Math.cos(a), .2, z + r * Math.sin(a), x + r * Math.cos(b), .2, z + r * Math.sin(b)); ps.push(0, 0, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); pg.setAttribute('spread', new THREE.Float32BufferAttribute(ps, 2)); pg.computeBoundingSphere();
  const pool = new THREE.Mesh(pg, new THREE.ShaderMaterial({uniforms: {...uniforms, wfCurve: {value: CURVE}}, vertexShader: poolVertex, fragmentShader: poolFragment, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide}));
  pool.name = 'country pools'; pool.renderOrder = 5;
  // (light is not a thing: a pass that draws the scene with one material in place of every other draws none of it)
  for (const mesh of [points, pool]) {
    mesh.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== mesh.material) geometry.setDrawRange(0, 0); };
    mesh.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
  }
  const group = new THREE.Group(); group.add(points, pool); group.name = 'lighting'; group.position.y = 3.02;
  return group;
}

// Copies of vessels' shared models as one mesh (as rampMesh does for aircraft): `list` is [{geometry, x, z, heading}].
function fleetMesh(list) {
  const position = [], normal = [], color = [], tones = [], m = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const a of list) {
    const g = a.geometry, p = g.attributes.position, n = g.attributes.normal;
    m.makeRotationY((90 - a.heading) * RAD).setPosition(a.x, 0, a.z); n3.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); position.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); normal.push(v.x, v.y, v.z); }
    color.push(...g.attributes.color.array); tones.push(...g.attributes.tone.array);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); g.setAttribute('tone', new THREE.Float32BufferAttribute(tones, 2)); g.computeBoundingSphere();
  const mesh = kitMesh(g); mesh.name = 'boats'; return mesh;
}
// Trees as one mesh: crowns of broadleaf trees (a lumpy ball, flat beneath) and coconut palms (a leaning trunk and a
// head of drooping fronds). `list` is [{x, z, y, r, palm}] in the scene's metres. Each is a few dozen triangles: there
// are thousands of them, and from any height but the lowest the forest is the ground's own texture.
const LEAVES = [0x33492f, 0x3d5535, 0x2b3f2a, 0x46592f, 0x2f4a33, 0x4a5a34], FRONDS = [0x4a6234, 0x3c5a2e, 0x55703a];
// Large trees close to a parked camera get a second ring of branches. Share
// the two templates and vary the profile once per branch, across face seams.
const crowns = [0, 1].map(level => {
  const p = new THREE.IcosahedronGeometry(1, level).attributes.position;
  return Array.from({length: p.count}, (_, i) => {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    return {x, y, z, branch: Math.round(x * 100 + y * 10000 + z * 1000000)};
  });
});
function groveMesh(list) {
  const c = new THREE.Color();
  const count = list.reduce((n, t) => n + (t.palm ? 18 + 48 : crowns[t.near ? 1 : 0].length), 0), position = new Float32Array(count * 3), normal = new Float32Array(count * 3), color = new Float32Array(count * 3), tones = new Float32Array(count * 2).fill(.42);
  let o = 0;
  const push = (x, y, z, nx, ny, nz, col, k) => { position[o * 3] = x; position[o * 3 + 1] = y; position[o * 3 + 2] = z; normal[o * 3] = nx; normal[o * 3 + 1] = ny; normal[o * 3 + 2] = nz; color[o * 3] = col.r * k; color[o * 3 + 1] = col.g * k; color[o * 3 + 2] = col.b * k; o++; };
  list.forEach((t, i) => {
    const turn = hash(i, 31) * 6.28, cs = Math.cos(turn), sn = Math.sin(turn);
    if (!t.palm) {
      const r = t.r, tall = r * (1.1 + .5 * hash(i, 32)), wide = .8 + .4 * hash(i, 33); c.setHex(LEAVES[i % LEAVES.length]);
      for (const {x, y, z, branch} of crowns[t.near ? 1 : 0]) {
        const bud = hash(i, branch), length = .79 + .4 * bud, h = .65 + y * (y < 0 ? .37 : .82) * length;
        const nx = x * cs - z * sn, nz = x * sn + z * cs;
        push(t.x + (x * cs - z * wide * sn) * r * length, t.y + h * tall, t.z + (x * sn + z * wide * cs) * r * length,
          nx, y + .18, nz, c, (.44 + .58 * h) * (.66 + .66 * bud));
      }
      return;
    }
    // A palm with a leaning trunk. Its eight fronds reach different heights.
    const h = 7 + 6 * hash(i, 34), lean = .12 * hash(i, 35), hx = t.x + cs * h * lean, hz = t.z + sn * h * lean, hy = t.y + h; c.setHex(0x6b5a45);
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28, b = (k + 1) / 3 * 6.28, ax = Math.cos(a) * .22, az = Math.sin(a) * .22, bx = Math.cos(b) * .22, bz = Math.sin(b) * .22;
      for (const [px, py, pz] of [[t.x + ax, t.y, t.z + az], [hx + bx, hy, hz + bz], [t.x + bx, t.y, t.z + bz], [t.x + ax, t.y, t.z + az], [hx + ax, hy, hz + az], [hx + bx, hy, hz + bz]]) push(px, py, pz, Math.cos(a), .2, Math.sin(a), c, 1); }
    c.setHex(FRONDS[i % 3]);
    for (let k = 0; k < 8; k++) {
      const a = turn + k / 8 * 6.28 + .29 * hash(i, k), ox = Math.cos(a), oz = Math.sin(a);
      const fan = .55 + .48 * hash(i, 50 + k), sx = -oz * fan, sz = ox * fan, L = 3.5 + 2.4 * hash(i, 40 + k);
      const lift = .3 + 1.4 * hash(i, 60 + k), drop = 2.2 * hash(i, 70 + k);
      const mid = [hx + ox * L * .5, hy + lift, hz + oz * L * .5], tip = [hx + ox * L, hy - drop, hz + oz * L];
      const a1 = [mid[0] + sx, mid[1], mid[2] + sz], a2 = [mid[0] - sx, mid[1], mid[2] - sz];
      for (const [px, py, pz] of [[hx, hy, hz], a1, a2]) push(px, py, pz, -ox * .4, .92, -oz * .4, c, .66 + .25 * hash(i, k));
      for (const [px, py, pz] of [a2, a1, tip]) push(px, py, pz, ox * .72, .7, oz * .72, c, .88 + .4 * hash(i, k));
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setAttribute('tone', new THREE.BufferAttribute(tones, 2)); g.computeBoundingSphere();
  const mesh = kitMesh(g, {roughness: .9, side: THREE.DoubleSide}); mesh.name = 'trees'; return mesh;
}
// A car, for the traffic on the expressway and the coast road.
let CAR = null;
function carGeometry() { if (!CAR) { const k = kit(), body = tone(0xd8d8d2, .85, .62); k.box(0, 0, 4.6, 1.8, .8, body, .3); k.box(-.3, 0, 2.4, 1.6, .6, tone(0x2d3f4b, .5, .5), 1.1); CAR = k.geometry(); } return CAR; }

// ------------------------------------------------------------------------------------------------- the place
// The place is built in two parts so that it never holds up a picture for long. Its ground (the coast, the hills, the
// beaches, the city's paved ground, the roads and the river) is laid when the scene is built, in a fraction of a
// second; that is what a picture from far off resolves. Everything that stands on it (the city's blocks, the towns,
// the hotels, the port, the airport, the naval town, the fields, the trees, the boats, the hilltop sites) is added a
// slice at a time, one slice each time the scene is drawn, largest first: the city in the first frames after Hainan
// comes into view, the trees last. A slice is a fixed amount of work, not a span of time, so the same frames always
// show the same things. What is added is built once for the exercise and shared by every sensor view that draws the
// place (the console's, the exploitation desk's, the pictures'), so a second view gets all of it at once.
// `countryBuild.sync` builds everything at once (tests and tools that want the finished place in one picture).
export const countryBuild = {sync: false};
const plans = new Map();
// What the place is, for one layout of the scenes at Yulin: the raster, the coast, the ground to lay, the roads, and
// the work that adds the rest, with what it has added so far.
function planOf(lay) {
  if (plans.has(lay.key)) return plans.get(lay.key);
  const [ox, oz] = lay.origin, here = ([x, z]) => [x - ox, z - oz], back = (x, z) => [x + ox, z + oz];
  const R = raster(), coast = coastOf(lay), rnd = random('country/SANYA'), specs = [], group = null;
  // (the ground is noted here and laid by each scene that draws the place: see buildCountryScene)
  const land = (g, points, options) => { specs.push([points, options]); };
  land(group, coast.visible.map(here), {h: 3.02, color: FOREST, kind: 'scrub', edge: 'beach', mainland: true});
  R.fill(coast.visible, ON);
  for (const [a, b, c, e] of coast.allBoxes) { R.fill([[a - 30, b - 30], [c + 30, b - 30], [c + 30, e + 30], [a - 30, e + 30]], SCENE); R.fill([[a - 700, b - 700], [c + 700, b - 700], [c + 700, e + 700], [a - 700, e + 700]], FRINGE); }
  // ---- the beaches: a band of sand above the swash, wide and white at Yalong Bay, narrower and greyer at Sanya Bay
  const sands = (beach, from, to, color, mid) => {
    const k = R.at(...beside([beach[mid], beach[mid + 1]], 120)[0]) & ON ? 1 : -1, near = beside(beach, k * from), far = beside(beach, k * to);
    land(group, [...near, ...far.reverse()].map(here), {h: 3.05, color, kind: 'sand', edge: 'none'});
  };
  for (const [beach, w, color] of [[coast.beaches.yalong, 80, 0xe8e1cd], [coast.beaches.dadonghai, 60, 0xe0d6bc], [coast.beaches.bay.filter(([x]) => x < -7500), 70, 0xd6caae], [coast.beaches.haitang.slice(6, -3), 55, 0xddd3b8]])
    sands(beach, 12, w, color, Math.floor(beach.length / 2));
  // ---- the islands: Phoenix Island (made ground, a terrace of towers), the two Mao islets, Yezhu in Yalong Bay, Wuzhizhou
  const phoenixN = G(18.2385, 109.4875), phoenixS = G(18.228, 109.4835), along = [phoenixS[0] - phoenixN[0], phoenixS[1] - phoenixN[1]], len = Math.hypot(...along), ux = along[0] / len, uz = along[1] / len;
  const phoenix = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, w = 165 * Math.sqrt(Math.sin(Math.PI * Math.min(1, .08 + t * .84))) * (t > .8 ? 1 - (t - .8) * 1.4 : 1); phoenix.push([phoenixN[0] + along[0] * t - uz * w, phoenixN[1] + along[1] * t + ux * w]); }
  for (let i = 16; i >= 0; i--) { const t = i / 16, w = 165 * Math.sqrt(Math.sin(Math.PI * Math.min(1, .08 + t * .84))) * (t > .8 ? 1 - (t - .8) * 1.4 : 1); phoenix.push([phoenixN[0] + along[0] * t + uz * w, phoenixN[1] + along[1] * t - ux * w]); }
  land(group, phoenix.map(here), {h: 3.2, color: 0xb9b3a2, kind: 'concrete', edge: 'riprap'}); R.fill(phoenix, ON | CITY);
  const islands = [[G(18.2435, 109.4095), 560, 330, 95, .3, 21], [G(18.236, 109.3715), 1050, 520, 135, -.2, 22], [G(18.2075, 109.6365), 360, 220, 60, .5, 23], [G(18.312, 109.762), 760, 520, 120, .7, 24]];
  const hr = random('country/SANYA/isles');
  for (const [[x, z], rx, rz, h, turn, seed] of islands) {
    const pts = rounded(blob(0, 0, rx, rz, hr, 16, .3), 4).map(([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]);
    land(group, pts.map(here), {h: 3, color: 0x5d6a48, kind: 'scrub', edge: 'beach', relief: h, spacing: 22}); R.fill(pts, ON | HILL);
  }
  // ---- the hills: forest on every one; each is laid only where it stands wholly on the place's own ground
  const hills = [];
  const hill = (x, z, rx, rz, relief, turn = 0) => {
    const pts = rounded(blob(0, 0, rx, rz, rnd, 22, .28), 3).map(([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]);
    if (!pts.every(([px, pz]) => (R.at(px, pz) & ON) && !(R.at(px, pz) & (SCENE | HILL)))) return;
    land(group, pts.map(here), {h: 3.02, color: 0x56653f, kind: 'scrub', edge: 'none', relief, spacing: 55}); R.fill(pts, HILL); hills.push({pts, x, z, rx, rz, relief});
  };
  // (knowledge: Luhuitou's hill, the ridges either side of the base's bay, Yalong Bay's backing hills and those north of
  // the submarine base, the hills between the city and the expressway and beyond it. Their shapes and heights are fill.)
  hill(-7950, 1150, 620, 820, 250, .3); hill(add(lay.base, [-550, -2300])[0], add(lay.base, [-550, -2300])[1], 420, 1050, 210);
  hill(...add(lay.base, [300, -5300]), 2000, 1000, 330); hill(4050, -800, 820, 2150, 360, .1); hill(4750, 2250, 430, 600, 170, .5);
  hill(8800, -4700, 2900, 1650, 450, .05); hill(13700, -3500, 2100, 1500, 420); hill(16100, -8300, 1300, 2500, 380, .15); hill(11800, 5000, 330, 300, 110);
  hill(-4350, -3400, 620, 1350, 280, .15); hill(-5600, -7700, 1700, 1000, 320); hill(-1400, -7400, 1650, 1250, 470); hill(5400, -7600, 1700, 1150, 430, -.2);
  // (none along the northern edge: the ground there runs on into the region's, and its heights are the region's skyline)
  hill(-8600, -11600, 1500, 700, 260, .3); hill(4200, -11200, 1300, 600, 300, -.4); hill(12400, -11000, 1100, 800, 280, .2);

  // ---- the roads. The expressway round the north of the city (two carriageways), the railway, the coast roads, the
  // city's avenues, the roads over to Yalong Bay and on to the submarine base and Haitang Bay. Alignments are fill.
  const d = draft(), lights = lightsOf();
  // (a draft's `where` gives the scene's metres; the lamps are laid in REF's: this takes the one and lays the other)
  const lamps = {lamp: (x, z, ...r) => lights.lamp(x + ox, z + oz, ...r), pool: (x, z, r) => lights.pool(x + ox, z + oz, r), row: (pts, ...r) => lights.row(pts.map(([x, z]) => [x + ox, z + oz]), ...r)};
  const inRef = (dr, fn) => dr.in(-ox, -oz, 0, fn);
  const keepOf = (bits, r = 0) => (x, z) => { const [a, b] = back(x, z); return r ? R.clear(a, b, r, bits) : ((R.at(a, b) & ON) && !(R.at(a, b) & bits)); };
  const expressway = [[BX0, -12000], [-18500, -11300], [-15000, -11000], [-11500, -10500], [-8000, -10000], [-4000, -10150], [0, -9750], [3500, -9850], [7500, -9600], [12000, -9500], [15000, -10000], [17500, -12000], [18600, BZ0]];
  const railway = [[BX0, -10900], [-16000, -10300], [-11000, -9500], [-7400, -9050], [-3000, -8950], [1000, -8850], [4500, -8900], [7300, -8450], [12000, -8700], [16500, -9300], [17900, -12400], [18300, BZ0]];
  const inland = (line, off) => line.map(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = -(bx - ax) / l, k = R.at(x + nx * 200, z + nz * 200) & ON ? 1 : -1; return [x + k * nx * off, z + k * nz * off]; });
  const coastRoad = inland(coast.beaches.bay.filter((_, i) => i % 3 === 0), 150).filter(([x]) => x < -7500).reverse();
  const roads = [
    [expressway, 26, 0], [railway, 12, 1],
    [[...coastRoad, [-7400, -2350]], 24, 0],                                                                                // Sanya Bay Road along the beach
    [[[-7350, -2400], [-7500, -4200], [-7700, -6200], [-7500, -9050]], 22, 0],                                               // Jiefang Road through Hexi to the station
    [[[-8200, -3500], [-10200, -5600], [-12600, -7600], [-14300, -9200], [-15100, -9900]], 22, 0],                          // Yingbin Road to the airport
    [[[-6450, -1700], [-6100, -3000], [-5950, -4500], [-6300, -6400], [-7500, -9050]], 18, 0],                               // Hedong's avenue north
    [[[-6200, -1500], [-5600, -900], [-4600, -700], add(coast.BW, [-300, -2050]), add(coast.BW, [0, -2055])], 16, 0],       // the road to Dadonghai and on into the base
    [[[-4600, -700], [-4300, -2000], [-3300, -2950], [-1000, -3000], [2600, -2950], [5000, -3150], [6300, -2300], [9000, -2400], [10800, -1400], [11300, 1556]], 14, 0],   // over to Yalong Bay and Longpo
    [[[11300, 1556], [11300, 2496]], 8, 0], [[[16452, 1556], [16900, 1150], [17350, 0], [17200, -3000], [17100, -6000], [17400, -10000], [18000, -13000]], 12, 0],          // Longpo to Haitang
    [[[-1000, -3000], [-800, -6000], [1500, -6800], [3000, -9800]], 12, 0], [[[6300, -2300], [6600, -6000], [7300, -8450]], 12, 0],                                       // north to the expressway
    [[[-6050, -3600], [-3000, -3700]], 12, 0], [[[-7700, -6200], [-11000, -7000], [-14000, -8400]], 10, 0], [[[-5950, -4500], [-1000, -4800]], 10, 0],
    [[[-6337, 700], [-7200, 1400], [-8200, 1900]], 8, 0],                                                                     // Luhuitou's road
  ].map(([pts, w, rail]) => [pts.map(p => p), w, rail]);
  // the base's own roads leave its ground here: carry them on (scenes-yulin.js: the coast road along the back of the wharf)
  const baseRoadW = add(lay.base, [-FAR, -555]), baseRoadE = add(lay.base, [FAR, -555]);
  roads.push([[baseRoadW, add(baseRoadW, [-260, -40]), add(coast.BW, [-300, -2050])], 9, 0], [[baseRoadE, add(baseRoadE, [120, 0])], 9, 0]);
  for (const [pts, w] of roads) R.band(pts, w + 16, BUSY);
  // ---- the river's upper reaches and the city's canals: still water between banks, mangrove on the eastern branch
  // The Sanya River (knowledge: its mouth at the east end of Sanya Bay, the estuary running north-north-east through the
  // city, its two branches above the fork): laid as still water on the land, too narrow for the world's sea to draw.
  const estuary = shore([G(18.2355, 109.4950), G(18.2395, 109.4975), G(18.244, 109.4998), G(18.2495, 109.5015), G(18.2555, 109.5022)], 6, 31, 40);
  const upriver = [shore([G(18.2555, 109.5018), G(18.262, 109.501), G(18.270, 109.4985), G(18.279, 109.496)], 12, 32, 40), shore([G(18.2555, 109.5025), G(18.261, 109.509), G(18.266, 109.516), G(18.272, 109.523)], 12, 33, 40)];
  R.band(estuary, 260, WET); for (const r of upriver) R.band(r, 120, WET);
  // the airport: its frame, along the runway (08/26, about 076 degrees true)
  const field = G(18.3029, 109.4122), turn = (90 - 76) * RAD, onField = (x, z) => { const dx = x - field[0], dz = z - field[1], u = dx * Math.cos(turn) - dz * Math.sin(turn), v = dx * Math.sin(turn) + dz * Math.cos(turn); return Math.abs(u) < 2050 && v > -520 && v < 200; };
  R.fill(Array.from({length: 4}, (_, i) => { const [u, v] = [[-2050, -520], [2050, -520], [2050, 200], [-2050, 200]][i]; return [field[0] + u * Math.cos(turn) + v * Math.sin(turn), field[1] - u * Math.sin(turn) + v * Math.cos(turn)]; }), BUSY);

  inRef(d, () => {
    for (const [pts, w, rail] of roads) {
      if (rail) { d.road(pts, w, P.gravel, .05); for (const s of [-1.8, 1.8]) d.road(pts.map(([x, z], i) => { const [a, b] = pts[Math.max(0, i - 1)], [c, e] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c - a, e - b) || 1; return [x - (e - b) / l * s, z + (c - a) / l * s]; }), .8, P.steel, .14); continue; }
      d.road(pts, w, P.tarmac, .06);
      if (w >= 20) { d.road(pts, 2.5, P.lawn, .09); lights.row(pts, 38, 'street', .8, 10); } else if (w >= 12) lights.row(pts, 45, 'street', .6, 8);
    }
    d.road(estuary, 250, MANGROVE, .07); d.road(estuary, 215, WATER, .11); d.plate(...add(estuary[0], [-60, 25]), 260, 140, WATER, .11, -.9);
    for (const r of upriver) { d.road(r, 150, MANGROVE, .07); d.road(r, 95, WATER, .11); }
  });

  // ---- the city. Hexi between Sanya Bay and the river, Hedong between the river and the hills, Dadonghai behind its
  // beach, the towers along Sanya Bay Road, the new town toward the airport, Phoenix town by the airport, Jiyang to the
  // north-east, the naval town north of the base, and villages through the valleys. Every building is fill.
  const city = draft(), town = draft(), resorts = draft();
  const urban = keepOf(HILL | SCENE | BUSY | WET), open = keepOf(HILL | SCENE | WET);
  // (knowledge: where the city is built up, roughly; the outlines are drawn from memory of the map)
  const bayFront = coast.beaches.bay.filter(([x]) => x < -7700 && x > -16500), front = inland(bayFront, 170), back3 = inland(bayFront, 760), back4 = inland(bayFront, 1900);
  const districts = [
    // Hexi, between Sanya Bay and the river: the densest of the city, towers on the bay front and along the river
    [[[-7330, -2080], [-7050, -2350], [-6860, -2700], [-6760, -3500], [-6720, -4700], [-6900, -6100], [-7600, -6700], [-8500, -6000], [-9000, -4700], [-8700, -3600], [-8000, -2700], [-7600, -2300]], .55, 115, [.45, .35, .12, .08], 1],
    // Hedong, east of the river up to the hills; Luhuitou's neck
    [[[-6950, -1450], [-6500, -1150], [-5700, -1150], [-5050, -1500], [-5000, -2400], [-5200, -3600], [-5600, -4700], [-6200, -5200], [-6550, -4400], [-6560, -3200], [-6680, -2300]], .2, 110, [.35, .4, .15, .1], 2],
    // Dadonghai behind its beach
    [[[-6150, -330], [-5300, -470], [-4560, -480], [-4250, -950], [-4700, -1300], [-5500, -1180], [-6250, -950]], 0, 100, [.45, .3, .15, .1], 3],
    // the bay front west of the mouth: towers in a band behind the coast road
    [[...front, ...[...back3].reverse()], .74, 120, [.55, .3, .05, .1], 4],
    // the new town behind the bay front, toward the airport
    [[...back3, ...[...back4].reverse()], .74, 130, [.15, .45, .25, .15], 5],
    // the old north of the city along the river
    [[[-7500, -6700], [-6600, -6300], [-6000, -7400], [-6500, -8600], [-7600, -8900], [-8300, -8000]], .1, 110, [.05, .3, .55, .1], 6],
  ];
  // the city's own ground: worn, paved and built over, under the districts
  for (const [poly] of districts) land(group, poly.map(here), {h: 3.04, color: 0x8b887d, kind: 'concrete', edge: 'none'});
  for (const [poly] of districts) R.fill(poly, CITY);
  const townBulk = bulk(), fastTown = fast(town, townBulk);
  const navy = draft(), B = lay.base;
  // (the ground the air-defence battery at Yulin stands on is kept clear: country-places.js SAM_YULIN, scenes-sites.js)
  R.fill(Array.from({length: 16}, (_, i) => [SAM_YULIN[0] + 320 * Math.cos(i / 8 * Math.PI), SAM_YULIN[1] + 320 * Math.sin(i / 8 * Math.PI)]), BUSY);
  const depots = [[...add(B, [3400, -3700]), .2, 6], [5200, -1900, .3, 5]];
  for (const [x, z] of depots) R.fill([[x - 220, z - 140], [x + 220, z - 140], [x + 220, z + 140], [x - 220, z + 140]], BUSY);
  const plan = {lay, ox, oz, specs, d, lights, expressway, coastRoad: roads[2][0], outputs: [], done: false, heightAt: null};
  // what a stage adds: a works draft or a mesh, built once and shared by every scene that draws the place
  const emit = o => { o.traverse(m => { if (m.geometry) m.geometry.userData.shared = true; }); plan.outputs.push(o); };
  plan.work = (function* () {
    // the city, district by district
    // (each district shows as soon as it is laid: the paved ground under it is never long bare)
    for (const [poly, yaw, block, mix, seed] of districts) { const B = bulk(1 << 18); inRef(city, () => zone(fast(city, B), poly, {yaw, block, seed, keep: urban, mix, lights: lamps})); const m = B.mesh('city'); m.position.y = 3.02; emit(m); yield; }
    emit(city.build(null, 3.02));
    yield;
  inRef(town, () => {
    // Phoenix town by the airport, villages along the valleys, Jiyang, the villages east of the bays
    houses(fastTown, -13300, -9800, 1800, 1000, {yaw: .25, seed: 51, keep: urban, fill: .7, lights: lamps}); houses(fastTown, -11200, -8300, 1300, 900, {yaw: .74, seed: 52, keep: urban, fill: .6, lights: lamps});
    blocks(fastTown, 2300, -5500, 1500, 1200, {yaw: .1, seed: 53, keep: urban, tower: .2, lights: lamps}); houses(fastTown, 2600, -4100, 1400, 900, {yaw: .05, seed: 54, keep: urban, lights: lamps});
    for (const [x, z, a, b, s] of [[-3900, -5600, 700, 500, 61], [-9000, -9200, 600, 500, 62], [800, -8100, 700, 500, 63], [9600, -7400, 600, 500, 64], [13300, -7600, 700, 450, 65], [15800, -1500, 700, 500, 66],
      [-17700, -9100, 600, 450, 67], [-19500, -10000, 900, 600, 68], [-12300, -12000, 600, 500, 69], [10400, -1700, 450, 380, 70], [3700, -11500, 700, 450, 71]])
      houses(fastTown, x, z, a, b, {yaw: hash(s, 1) * .8 - .4, seed: s, keep: urban, fill: .66, ragged: 160, lights: lamps});
  });
  // the families' housing: walk-ups in rows west of the barracks, a few towers, the older lanes east of the hospital
  inRef(town, () => { blocks(fastTown, ...add(B, [-2200, -3650]), 900, 800, {seed: 82, keep: urban, tower: .15, lights: lamps}); houses(fastTown, ...add(B, [700, -3000]), 600, 320, {seed: 83, keep: urban, fill: .85, ragged: 60, lights: lamps}); });
    { const m = townBulk.mesh('towns'); m.position.y = 3.02; emit(m); emit(town.build(null, 3.02)); }
    yield;
  // ---- the beach hotels: Yalong Bay's strip, Dadonghai, Sanya Bay, Haitang Bay, Phoenix Island
  const gardenPalms = [];
  inRef(resorts, () => {
    const strip = (beach, from, to, gap, back, seed) => {
      for (let i = 0, run = 0; i < beach.length - 1; i++) {
        const [ax, az] = beach[i], [bx, bz] = beach[i + 1], l = Math.hypot(bx - ax, bz - az); run += l;
        if (run < gap || i < from * beach.length || i > to * beach.length) continue;
        run = 0;
        // Local +z faces out across the beach. The frame's positive yaw
        // rotates +z toward east, so measure this angle from south.
        const nx = (bz - az) / l, nz = -(bx - ax) / l, x = ax - nx * back, z = az - nz * back, yaw = Math.atan2(nx, nz);
        if (!R.clear(x, z, 60, HILL | SCENE | BUSY | WET)) continue;
        for (let q = 0; q < 40; q++) { const a = hash(seed + i, q + 200) * 2 * Math.PI, rr = 40 + 100 * hash(seed + i, q + 300); gardenPalms.push([x + Math.cos(a) * rr * 1.2, z + Math.sin(a) * rr * .6]); }
        resort(resorts, x, z, yaw, {seed: seed + i, floors: (seed >= 200 && seed < 400 ? 8 : 5) + Math.floor(hash(seed, i) * (seed >= 200 && seed < 400 ? 18 : 9)), wings: 2 + Math.floor(hash(seed, i + 9) * 3), villas: hash(seed, i + 5) < .3, width: 220 + 80 * hash(seed, i + 7), lights: lamps}); R.fill([[x - 150, z - 110], [x + 150, z - 110], [x + 150, z + 110], [x - 150, z + 110]], BUSY);
      }
    };
    strip(coast.beaches.yalong, .02, .98, 250, 185, 100); strip(coast.beaches.dadonghai, 0, 1, 240, 160, 200); strip(coast.beaches.bay, .02, .72, 330, 200, 300); strip(coast.beaches.haitang, .1, .75, 340, 190, 400);
    // Phoenix Island: five curved towers at the southern end, the cruise terminal and its berth on the western side, the bridge
    const [nx, nz] = phoenixN, at = t => [nx + along[0] * t, nz + along[1] * t], yaw = Math.atan2(-along[1], along[0]);
    for (let k = 0; k < 5; k++) { const [x, z] = at(.62 + k * .075); sail(resorts, x + uz * 40, z - ux * 40, yaw + Math.PI / 2, 140 + 40 * hash(k, 5), k); }
    // the hotels and apartments down the middle of the island, the yacht marina on its eastern side
    for (let k = 0; k < 6; k++) { const [x, z] = at(.12 + k * .075); resorts.in(x - uz * 30, z + ux * 30, yaw, () => { resorts.box(0, 0, 60, 22, 30 + 12 * hash(k, 9), rgb(0xe9e4d8, .75, .55)); resorts.box(0, 11.2, 58, .3, 26, P.glass, 3); resorts.plate(0, 0, 59, 21, P.roofFlat, 30 + 12 * hash(k, 9) + .05); resorts.plate(0, -26, 70, 24, P.lawn, .25); }); }
    { const [x, z] = at(.5); resorts.in(x - uz * 210, z + ux * 210, yaw, () => { for (let k = 0; k < 6; k++) { resorts.box(-110 + k * 44, 0, 3, 60, 1.2, P.concrete, -.5); for (let b = 0; b < 8; b++) resorts.box(-110 + k * 44 + (b % 2 ? 6 : -6), -24 + b * 7, 11, 3.6, 1.6, P.white, -.4); } resorts.box(10, 34, 250, 4, 2, P.concrete, -.5); }); }
    resorts.in(...at(.3), yaw, () => { resorts.shed(0, 60, 220, 50, 14, {roof: P.roofGrey, style: 'vault', seed: 7}); resorts.plate(0, 0, 400, 60, P.concrete, .2); resorts.carPark(0, -60, 20, 2, {seed: 5, fill: .5}); resorts.plate(160, -40, 120, 80, P.lawn, .2); });
    const shoreSide = [-uz, ux];
    cruise(resorts, ...add(at(.42), [shoreSide[0] * 200, shoreSide[1] * 200]), yaw);
    const bridge = [phoenixN, G(18.2405, 109.4905)];
    resorts.run(...bridge[0], ...bridge[1], 26, 1.5, P.concrete, 5); for (let k = 1; k < 8; k++) { const t = k / 8; resorts.cyl(bridge[0][0] + (bridge[1][0] - bridge[0][0]) * t, bridge[0][1] + (bridge[1][1] - bridge[0][1]) * t, 2, 5, P.concrete, -2); }
    lights.row(bridge, 25, 'white', .8, 12);
  });
    emit(resorts.build(null, 3.02));
    yield;
  // ---- the port at the river's mouth: the ferry and container berths on the Luhuitou side, the fishing harbour up the
  // river with its fleet rafted at the quays, the tank farm and the power station north of it
  const port = draft(), fleet = [];
  inRef(port, () => {
    // the port's quay on the Hedong bank just inside the mouth, its cranes, sheds and boxes; two ferries at the quay
    const reach = estuary.slice(0, Math.ceil(estuary.length * .45)), quay = beside(reach, 118), [q0, q1] = [quay[0], quay[quay.length - 1]];
    port.road(quay, 40, P.concrete, .1); lights.row(quay, 40, 'flood', 1.6, 18); for (const p of [q0, q1]) lights.pool(...p, 90);
    const qa = Math.atan2(-(q1[1] - q0[1]), q1[0] - q0[0]);
    port.in(...pointOn(quay, .5), qa, () => { port.containers(0, -80, 8, 4, 2, {seed: 3}); port.shed(-170, -70, 90, 36, 11, {roof: P.roofBlue, doors: 4, seed: 9}); port.shed(170, -75, 70, 30, 10, {roof: P.roofGrey, doors: 3, seed: 10});
      port.portalCrane(-60, -16, {}); port.portalCrane(60, -16, {}); });
    for (const t of [.25, .7]) { const [x, z] = beside([pointOn(reach, t - .05), pointOn(reach, t + .05)], 70)[0]; ferry(port, x, z, qa); }
    port.tankFarm(-5300, -4400, 3, 2, 12, 14); port.road([[-5500, -4250], [-5950, -4500]], 8);
    // a gas-fired power station: turbine halls, stacks, the switchyard
    port.shed(-4900, -5200, 110, 40, 22, {roof: P.roofGrey, seed: 21}); for (let i = 0; i < 2; i++) port.cyl(-4840 + i * 24, -5240, 3, 60, P.hot); port.plate(-4900, -5060, 140, 80, P.gravel, .05);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) port.pole(-4950 + i * 20, -5040 + j * 22, .3, 14, P.galv);
    // the fishing harbour: quays along both banks of the river above the port, the market sheds and ice plants behind
    // them, and the fleet rafted out from the quays four and five deep
    const upper = estuary.slice(Math.floor(estuary.length * .45));
    for (const s of [-1, 1]) {
      const bank = beside(upper, s * 112);
      port.road(bank, 24, P.concrete, .1); lights.row(bank, 24, 'white', .8, 8);
      for (let k = 0; k < 7; k++) { const t = (k + .5) / 7, [x, z] = pointOn(beside(upper, s * 150), t); port.shed(x, z, 42, 22, 7, {roof: k % 3 ? P.roofBlue : P.roofGrey, seed: 30 + k + s * 9, yaw: Math.atan2(-(upper.at(-1)[1] - upper[0][1]), upper.at(-1)[0] - upper[0][0])}); }
      for (let r = 0; r < 5; r++) {
        const row = beside(upper, s * (98 - r * 7.5)), n = Math.floor(row.length * 3);
        for (let k = 0; k < n; k++) {
          if (hash(k * 7 + r, s + 3) < .22) continue;
          const t = (k + .5) / n, [x, z] = pointOn(row, t), [x2, z2] = pointOn(row, Math.min(1, t + .01)), h = 90 - Math.atan2(-(z2 - z), x2 - x) / RAD + (hash(k, r) - .5) * 10 + 90;
          port.in(x, z, (90 - h) * RAD, () => { const L = 6.5 + 3 * hash(k, r + 9), hull = [rgb(0x2f5d8a, .9, .55), rgb(0xd9dcd8, .9, .55), rgb(0x6a2620, .9, .55), rgb(0x3f6b4f, .9, .55), rgb(0x8f5f2c, .9, .55)][(k + r) % 5];
            port.box(0, 0, 2 * L, 4.2, 1.5, hull, -.3); port.taper(L + 1.2, 0, 2.4, 4.2, 1.5, hull, -.3, 0, .1, 1); port.box(-L * .35, 0, L * .55, 3.2, 2.2, P.white, 1.1); port.pole(L * .3, 0, .1, 5, P.white, 1.1); });
        }
      }
    }
  });
    emit(port.build(null, 3.02));
    yield;
  // ---- the airport: runway 08/26 with its taxiway and links, the apron and terminal on the north side, the tower,
  // the cargo sheds and the fuel farm; airliners at the gates
  const airport = draft(), planes = [];
  airport.in(field[0] - ox, field[1] - oz, turn, () => {
    airport.plate(0, -260, 4200, 1050, TURF, .03);
    airport.plate(0, 0, 3400, 45, P.tarmac, .06); airport.runway(-1700, 1700, 0, 45, {surface: P.tarmac, numbers: ['08', '26'], seed: 5});
    for (const e of [-1, 1]) airport.plate(e * 1775, 0, 150, 45, P.tarmac, .06);
    airport.plate(0, -180, 3300, 23, P.concrete, .06); airport.line(-1650, -180, 1650, -180, .3, paint(0xd8a820, P.concrete), .08);
    for (const u of [-1650, -900, -300, 300, 900, 1650]) { airport.plate(u, -90, 23, 160, P.concrete, .06); airport.line(u, -170, u, -10, .3, paint(0xd8a820, P.concrete), .08); }
    airport.plate(-200, -330, 1200, 240, P.concrete, .065); airport.plate(800, -320, 500, 200, P.concrete, .065);
    for (let i = 0; i < 12; i++) { const u = -700 + i * 85; airport.line(u, -300, u, -440, .3, paint(0xd8a820, P.concrete), .08); if (hash(i, 77) < .7) planes.push([u, -385, i % 4]); }
    // the terminal: two long halls with curved roofs, piers with their bridges, the forecourt, car parks and the road loop
    airport.shed(-420, -520, 600, 90, 18, {roof: rgb(0xc3c8c9, .9, .7), style: 'vault', seed: 3}); airport.shed(200, -515, 380, 80, 16, {roof: rgb(0xc3c8c9, .9, .7), style: 'vault', seed: 4});
    for (let i = 0; i < 12; i++) airport.box(-700 + i * 85, -470, 4, 40, 4, P.galv, 3);
    airport.plate(-200, -600, 1300, 40, P.tarmac, .06); airport.carPark(-450, -650, 60, 3, {seed: 8, fill: .7}); airport.carPark(250, -650, 40, 3, {seed: 9, fill: .6});
    airport.tower(560, -420, 62); airport.shed(900, -470, 180, 60, 12, {roof: P.roofBlue, doors: 6, seed: 11, apron: 10}); airport.tankFarm(1400, -470, 3, 2, 9, 10);
    airport.shed(-1300, -420, 120, 50, 9, {roof: P.roofRed, doors: 4, seed: 12, apron: 8});
    for (let u = -1700; u <= 1700; u += 60) for (const s of [-1, 1]) { const [x, z] = airport.where(u, s * 24); lights.lamp(x + ox, z + oz, 'white', .9, .5); }
    for (const u of [-1650, 1650]) for (let s = -20; s <= 20; s += 4) { const [x, z] = airport.where(u, s); lights.lamp(x + ox, z + oz, u < 0 ? 'green' : 'red', .9, .5); }
    for (let u = -700; u <= 300; u += 120) { const [x, z] = airport.where(u, -440); lights.pool(x + ox, z + oz, 80); lights.lamp(x + ox, z + oz, 'flood', 2.2, 24); }
  });
  // ---- the naval town north of the base: barracks round a parade ground, family housing, a hospital, the depots,
  // the helicopter pad, the gates on the roads in; the magazines and fuel set apart in valleys with their own piers
  inRef(navy, () => {
    navy.in(...add(B, [-900, -3450]), 0, () => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) navy.block(-260 + i * 110, -120 + j * 40, 90, 14, 4, {hip: true, roof: P.roofRed, seed: i * 4 + j});
      navy.plate(160, 0, 180, 110, P.fresh, .05); navy.plate(160, 0, 110, 60, PITCH, .06); navy.pole(160, -62, .18, 16, P.white);
      for (const s of [-1, 1]) { navy.line(110, s * 35, 210, s * 35, 8, P.track, .07); navy.arc(110 + (s > 0 ? 100 : 0), 0, 35, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, 8, P.track, .07, 12); }
      navy.court(320, -40); navy.court(320, 0); navy.court(320, 40);
      navy.shed(-260, 120, 120, 40, 9, {roof: P.roofGrey, doors: 6, seed: 3, apron: 10}); navy.block(0, 140, 120, 18, 5, {seed: 4});
      navy.helipad(420, 140, 14); navy.plate(420, 140, 50, 50, P.concrete, .04);
      navy.fence([[-340, -170], [480, -170], [480, 200], [-340, 200], [-340, -170]], 2.8);
    });
    // the hospital: a T of wards round a court, red cross on the roof
    navy.in(...add(B, [1250, -3500]), 0, () => { navy.block(0, 0, 120, 18, 6, {seed: 7}); navy.block(0, 50, 18, 80, 5, {seed: 8}); navy.plate(-40, 0, 24, 6, rgb(0xb5382c, .3, .55), 20.5); navy.plate(-40, 0, 6, 18, rgb(0xb5382c, .3, .55), 20.5); navy.carPark(60, -40, 20, 2, {seed: 9, fill: .6}); });
    blocks(navy, ...add(B, [1900, -4300]), 700, 500, {seed: 81, keep: urban, tower: .1, lights: lamps});

    navy.in(...add(B, [2400, -3150]), 0, () => { for (let i = 0; i < 4; i++) navy.shed(-150 + i * 100, 0, 80, 40, 10, {roof: P.roofBlue, doors: 4, seed: 40 + i, apron: 10}); navy.containers(250, 40, 6, 3, 2, {seed: 6}); navy.fence([[-210, -40], [330, -40], [330, 80], [-210, 80], [-210, -40]], 2.6); });
    // the gates on the roads in
    for (const [x, z, yaw] of [[...add(B, [-FAR - 300, -600]), Math.PI / 2], [...add(B, [-500, -3000]), 0]]) navy.in(x, z, yaw, () => { navy.plate(0, 0, 22, 60, P.tarmac, .05); navy.plate(0, 0, 20, 12, P.roofBlue, 5.4); navy.box(0, 0, 2.6, 4, 2.8, P.cream); for (const k of [-1, 1]) navy.box(k * 5, -6, 7, .18, .18, P.red, 1); });
  });
  // the magazines in the valley north-east of the base, the fuel depot over the ridge with its pier on Yalong Bay's western shore
  // (the ground the air-defence battery at Yulin stands on is kept clear: country-places.js SAM_YULIN, scenes-sites.js)
  R.fill(Array.from({length: 16}, (_, i) => [SAM_YULIN[0] + 320 * Math.cos(i / 8 * Math.PI), SAM_YULIN[1] + 320 * Math.sin(i / 8 * Math.PI)]), BUSY);
  const depots = [[...add(B, [3400, -3700]), .2, 6], [5200, -1900, .3, 5]];
  for (const [x, z] of depots) R.fill([[x - 220, z - 140], [x + 220, z - 140], [x + 220, z + 140], [x - 220, z + 140]], BUSY);
  inRef(navy, () => {
    for (const [x, z, yaw, cols] of depots) if (open(...here([x, z]))) magazines(navy, x, z, yaw, cols, 7);
    navy.tankFarm(5150, 300, 2, 3, 13, 14); navy.road([[5150, 500], [5600, 900]], 7); navy.run(5600, 900, 5950, 1000, 8, 0, P.concrete, 3.1); for (let k = 0; k < 6; k++) navy.cyl(5650 + k * 55, 915 + k * 16, .8, 5, P.concrete, -2);
    navy.run(5600, 900, 5950, 1000, .7, .7, P.pipe, 4);
  });
  if (!lay.subs) inRef(navy, () => navy.in(...lay.subsAt, 0, () => {
    navy.plate(0, -285, 1400, 270, P.concrete, .1); navy.quay(-700, -150, 700, -150, {drop: 3}); for (const x of [-450, -250, -50, 150]) { navy.box(x, -60, 18, 180, 3.6, P.concrete, -1); navy.quay(x - 9, -150, x - 9, 30, {drop: 3}); }
    for (const [x, z, l, w, h] of [[-560, -330, 130, 60, 16], [-230, -262, 110, 44, 11], [48, -366, 100, 44, 11], [330, -300, 120, 70, 22]]) navy.shed(x, z, l, w, h, {roof: P.roofBlue, doors: 4, seed: x});
    navy.fence([[-756, -402], [-756, -558], [756, -558], [756, -402]], 2.8);
  }));
    emit(airport.build(null, 3.02)); emit(navy.build(null, 3.02));
    emit(rampMesh(planes.map(([u, v, k]) => { const x = field[0] + u * Math.cos(turn) + v * Math.sin(turn), z = field[1] - u * Math.sin(turn) + v * Math.cos(turn); return {kind: ['airlinerBlue', 'airlinerYellow', 'airlinerRed', 'commuter'][k], x: x - ox, z: z - oz, heading: 76 - 90}; }), 3.1));
    yield;
  // ---- the farmed valleys: paddies, vegetable plots, orchards of mango and betel palm, fallow, worked in plots on the
  // valley floors between the villages; shrimp ponds on the low coast north of Haitang Bay and west of the airport. Fill.
  const farm = draft(), farmBulk = bulk(1 << 17), fastFarm = fast(farm, farmBulk), FIELDS = [rgb(0x55693c, .35, .5), rgb(0x667a40, .3, .5), rgb(0x5a6a50, .12, .45), rgb(0x7d7656, .4, .55), rgb(0x7a6c55, .45, .56), rgb(0x5f7043, .32, .5), rgb(0x46583a, .6, .5), rgb(0x52653a, .5, .5)];
  const fieldOk = (x, z) => { const c = R.at(x, z); if (!(c & ON) || (c & (SCENE | HILL | WET | BUSY | CITY | FRINGE))) return false; const [sx, sz] = here([x, z]); return !town.taken(sx, sz, 12) && !navy.taken(sx, sz, 12) && !onField(x, z); };
  // (in bands of ten columns of plots, one band a slice)
  for (let band = BX0; band < BX1; band += 7000) {
    inRef(farm, () => {
    for (let bx = band; bx < Math.min(BX1, band + 7000); bx += 700) for (let bz = BZ0; bz < BZ1; bz += 700) {
      const g = hash(Math.round(bx / 2100) + 400, Math.round(bz / 2100) + 900), use = hash(Math.round(bx / 1400) + 77, Math.round(bz / 1400) + 33), crop = hash(Math.round(bx / 700) + 11, Math.round(bz / 700) + 5);
      // Toward the place's northern and western edges, where the region's country takes over, the fields thicken and
      // pale to its tone (region.js: south Hainan worked about a third, its plots lighter than this place's forest), a
      // cell at a time, so that the place ends raggedly and not along a ruled line.
      const edge = Math.max(0, 1 - Math.min(bz - BZ0, bx - BX0 + 2500) / 4500);
      if ((use < .52 && hash(Math.round(bx / 700) + 3, Math.round(bz / 700) + 71) > edge * 1.4) || !fieldOk(bx + 350, bz + 350)) continue;   // woodland and scrub: the ground's own texture
      const turn = (g - .5) * 1.2, c = Math.cos(turn), sn = Math.sin(turn), pw = 60 + 50 * hash(g * 1e4, 1), pd = 35 + 30 * hash(g * 1e4, 2), orchard = use > .82;
      farm.in(bx + 350, bz + 350, turn, () => {
        for (let u = -380; u < 380; u += pw) for (let v = -380; v < 380; v += pd) {
          const [x, z] = [bx + 350 + u * c + v * sn, bz + 350 - u * sn + v * c], k = hash(Math.round(x), Math.round(z));
          if (!fieldOk(x, z) || k < .06) continue;
          const base = orchard ? FIELDS[6 + (k < .5 ? 0 : 1)] : FIELDS[(Math.floor(crop * 6) + (k < .55 ? 0 : k < .8 ? 1 : 3)) % 6];
          const tone = edge > 0 ? paler(base, edge * (.4 + .5 * hash(Math.round(u), Math.round(v)))) : base;
          // (a plot is worked in two strips of different growth)
          fastFarm.plate(u + pw / 2, v + pd * .3, pw - 3, pd * .6 - 1.5, tone, .035); fastFarm.plate(u + pw / 2, v + pd * .78, pw - 3, pd * .44 - 1.5, paler(tone, .18 + .2 * hash(Math.round(v), Math.round(u))), .035);
        }
      });
    }
    });
    yield;
  }
  inRef(farm, () => {
    // shrimp ponds: rectangles of still water behind their dikes, the pump houses, the feed track along each row
    for (const [x0, z0, x1, z1, turn] of [[14600, -9200, 16800, -6200, .1], [15200, -4600, 17000, -2600, -.05], [-21500, -10200, -18800, -8600, .2]]) {
      farm.in((x0 + x1) / 2, (z0 + z1) / 2, turn, () => { for (let u = -(x1 - x0) / 2; u < (x1 - x0) / 2; u += 95) for (let v = -(z1 - z0) / 2; v < (z1 - z0) / 2; v += 65) {
        const [x, z] = [(x0 + x1) / 2 + u * Math.cos(turn) + v * Math.sin(turn), (z0 + z1) / 2 - u * Math.sin(turn) + v * Math.cos(turn)];
        if (!fieldOk(x, z) || hash(Math.round(u), Math.round(v)) < .1) continue;
        fastFarm.plate(u + 47, v + 32, 92, 62, rgb(0x9a9078, .35, .55), .036); fastFarm.plate(u + 47, v + 32, 84, 54, rgb(0x5b7a72, .05, .42), .045); if (hash(Math.round(v), Math.round(u)) < .25) fastFarm.box(u + 4, v + 4, 4, 3, 2.4, P.cream); } });
    }
  });
    { const m = farmBulk.mesh('farmland'); m.position.y = 3.02; emit(m); emit(farm.build(null, 3.02)); }
    yield;
  // ---- hilltop radars and signals sites, coastal defence positions on the headlands, quarries in the hills: placed now,
  // stood on their hills when the hills have been built
  // (on the summits of the tallest hills the place has laid, a radar or a signals site on each of five of them)
  const tops = plan.tops = hills.slice().sort((a, b) => b.relief * Math.min(b.rx, b.rz) - a.relief * Math.min(a.rx, a.rz)).slice(0, 5).map((hl, i) => [hl.x, hl.z, [1, 2, 0, 1, 2][i], i !== 1]);
  const batteries = [[...add(coast.BW, [-470, 600]), .4, 1], [4800, 2700, -.6, 2], [11650, 5000, .9, 3]];
  const quarries = [[-2900, -8200, 260, 180], [3900, -7000, 300, 200], [-8200, -11900, 260, 160]];
  // ---- trees: palms along the beaches and in the hotel gardens, shade trees along the city's streets, the forest's
  // edge round the hills, orchards and woods through the valleys
  const trees = [], free = (x, z, r = 6) => { const [sx, sz] = here([x, z]); return !d.taken(sx, sz, r) && !city.taken(sx, sz, r) && !town.taken(sx, sz, r) && !resorts.taken(sx, sz, r) && !port.taken(sx, sz, r) && !navy.taken(sx, sz, r) && !onField(x, z); };
  const flat = (x, z) => { const c = R.at(x, z); return (c & ON) && !(c & (SCENE | HILL | WET)); };
  const plantAt = (x, z, r, palm = false, byRoad = false) => { if (flat(x, z) && !(R.at(x, z) & BUSY && !palm && !byRoad && hash(Math.round(x), Math.round(z)) < .7) && free(x, z, byRoad ? 1.5 : r * .8)) trees.push({x: x - ox, z: z - oz, y: 3.02, r, palm}); };
  const tr = random('country/SANYA/trees');
  // woods and orchards through the valleys and round the villages, thinning toward the city
  for (let i = 0; i < 3000; i++) { if (i % 1000 === 999) yield; const x = BX0 + tr() * (BX1 - BX0), z = BZ0 + tr() * (BZ1 - BZ0); if (!flat(x, z) || R.at(x, z) & CITY) continue;
    const clump = 2 + Math.floor(tr() * 5); for (let k = 0; k < clump; k++) plantAt(x + (tr() - .5) * 40, z + (tr() - .5) * 40, 3 + tr() * 3.5); }
  // shade trees along the avenues
  for (const [pts, w, rail] of roads) if (!rail && w >= 14) for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / 22);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const f = (i + .5) / n, off = s * (w / 2 + 4); plantAt(ax + (bx - ax) * f - (bz - az) / l * off, az + (bz - az) * f + (bx - ax) / l * off, 2.6 + hash(i, k) * 1.5, false, true); } }
  // coconut palms in a belt behind the beaches, and through the hotel gardens
  for (const [x, z] of gardenPalms) { const [sx, sz] = here([x, z]); if ((R.at(x, z) & ON) && !resorts.taken(sx, sz, 3)) trees.push({x: sx, z: sz, y: 3.05, r: 3, palm: true}); }
  for (const beach of [coast.beaches.yalong, coast.beaches.dadonghai, coast.beaches.bay, coast.beaches.haitang]) for (let k = 1; k < beach.length; k++) {
    const [ax, az] = beach[k - 1], [bx, bz] = beach[k], l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = -(bx - ax) / l, side = R.at(ax + nx * 60, az + nz * 60) & ON ? 1 : -1;
    for (let i = 0; i < 4; i++) { const f = tr(), off = 32 + tr() * 70; plantAt(ax + (bx - ax) * f + side * nx * off, az + (bz - az) * f + side * nz * off, 3, true); }
  }
    emit(groveMesh(trees));
    yield;
  // ---- boats on the water: fishing boats working the bays, at anchor off the harbour, the tugs at the port
  const fishing = [];
  for (let i = 0; i < 14; i++) { const x = -15500 + 11000 * hash(i, 1), z = -6200 + 4300 * hash(i, 2) + (x + 15500) * .45; if (R.at(x, z) & ON) continue; fishing.push({geometry: shipModel('fishing', {tint: i, size: i % 3}).geometry, x, z, heading: 360 * hash(i, 3)}); }
  for (let i = 0; i < 7; i++) { const x = 7000 + 4500 * hash(i, 11), z = 800 + 3200 * hash(i, 12); if (R.at(x, z) & ON) continue; fishing.push({geometry: shipModel('fishing', {tint: i + 3, size: i % 3}).geometry, x, z, heading: 360 * hash(i, 13)}); }
  for (let i = 0; i < 6; i++) { const x = -7600 + 400 * hash(i, 21), z = -1300 + 900 * hash(i, 22); if (R.at(x, z) & ON) continue; fishing.push({geometry: shipModel('fishing', {tint: i + 6, size: i % 3}).geometry, x, z, heading: 360 * hash(i, 23)}); }

    emit(fleetMesh([...fleet, ...fishing].map(b => ({...b, x: b.x - ox, z: b.z - oz}))));
    // on the hills, now that they stand (the first scene to draw the place has given the height of its ground)
    const ground = {heightAt: plan.heightAt};
  const high = draft();
  for (const [x, z, domes, mast] of tops) { const [sx, sz] = here([x, z]), y = ground.heightAt(sx, sz); if (y > 20) high.in(sx, sz, 0, () => { hilltop(high, 0, 0, domes + 3, {domes, mast}); }, y - 3.02); }
  for (const [x, z, yaw, seed] of batteries) { const [sx, sz] = here([x, z]); if (R.at(x, z) & ON && !(R.at(x, z) & SCENE)) high.in(sx, sz, 0, () => battery(high, 0, 0, yaw, seed), Math.max(0, ground.heightAt(sx, sz) - 3.02)); }
  for (const [x, z, a, b] of quarries) { const [sx, sz] = here([x, z]), y = ground.heightAt(sx, sz); if (y > 10) high.in(sx, sz, .3, () => { for (let k = 0; k < 4; k++) high.taper(0, -k * 14, a - k * 30, b - k * 26, 6, QUARRY, -k * 6 + 1, 0, .9, .9); }, y - 3.02 - 18); }
    emit(high.build(null, 3.02));
  })();
  plans.set(lay.key, plan);
  if (plans.size > 2) plans.delete(plans.keys().next().value);
  return plan;
}
// One slice of the place's work (or all of it), shared by every scene that draws it.
function advance(plan, all = false) {
  while (!plan.done) { if (plan.work.next().done) plan.done = true; if (!all) break; }
}

// `place` is its entry in country-places.js countryPlaces(); `world` the exercise (which of the scenes at Yulin stand,
// and the sun's hour for the lamps).
export function buildCountryScene(place, world = null) {
  if (place.country === 'SUBIC') return buildSubicScene(place);
  const group = new THREE.Group();
  group.name = place.key;
  const lay = layoutOf(world), plan = planOf(lay), {ox, oz, lights} = plan, here = ([x, z]) => [x - ox, z - oz];
  // With no requirement at the base in the exercise the place lays the base itself (below). It is finished first, on its
  // own: finishing ground takes every record noted so far, so it must come before the place notes any of its own.
  if (!lay.main) {
    const base = new THREE.Group(); base.name = 'Yulin Naval Base'; base.position.set(lay.base[0] - ox, 0, lay.base[1] - oz); group.add(base);
    eastBase(base, random('country/SANYA/base'), 0, {trees: 120}); finishGround(base, 2400);
  }
  // (no sea of its own, and so no chart: the world's sea reads the place's coast from its mainland (world-ground.js) and
  // the scenes at Yulin keep their own charts of their own water, as they would without the place)
  // The mainland, with the ground of the scenes at Yulin cut out of it. Within their ground the place's chart of the
  // water is not the one the sea reads: a scene's own point is always nearer a picture of its ground than the place's
  // is, so the sea there reads the scene's chart first and the place's beyond it.
  for (const [points, options] of plan.specs) land(group, points, options);
  finishGround(group, 0);
  plan.heightAt ??= group.userData.ground.heightAt;
  group.add(plan.d.build(null, 3.02));
  // the lamps: one cloud, laid again as the work adds to it; the night it is lit by is the scene's own
  const night = {value: 0}, lit = {night, group: null};
  let lampCount = -1, shown = 0;
  const relight = () => {
    if (lights.lamps.length === lampCount) return;
    if (lit.group) { group.remove(lit.group); lit.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
    lit.group = lightMesh(lights, night); lit.group.position.x = -ox; lit.group.position.z = -oz; group.add(lit.group); lampCount = lights.lamps.length;
  };
  const attach = () => { for (; shown < plan.outputs.length; shown++) group.add(plan.outputs[shown].clone()); relight(); };
  // ---- the cars on the expressway and the coast road
  const expressway = plan.expressway, roads = [, , [plan.coastRoad]];
  const lanes = [expressway, roads[2][0]].map(pts => pts.map(here)), cars = new THREE.InstancedMesh(carGeometry(), kitMesh(carGeometry()).material, 160), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  cars.name = 'traffic'; cars.frustumCulled = false; cars.castShadow = false; group.add(cars);
  const runs = lanes.map(pts => { const run = [0]; for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return {pts, run, length: run.at(-1)}; });
  const drive = t => {
    for (let i = 0; i < 160; i++) {
      const r = runs[i % 5 === 0 ? 1 : 0], dir = i % 2 ? 1 : -1, speed = 22 + 8 * hash(i, 5), s0 = hash(i, 7) * r.length, s = (((s0 + dir * speed * t) % r.length) + r.length) % r.length;
      let k = 1; while (k < r.run.length - 1 && r.run[k] < s) k++;
      const f = (s - r.run[k - 1]) / Math.max(1e-6, r.run[k] - r.run[k - 1]), [ax, az] = r.pts[k - 1], [bx, bz] = r.pts[k], l = Math.hypot(bx - ax, bz - az), side = dir * (r === runs[0] ? 6 : 3.5);
      at.set(ax + (bx - ax) * f - (bz - az) / l * side, 3.1, az + (bz - az) * f + (bx - ax) / l * side);
      q.setFromAxisAngle(up, Math.atan2(-(bz - az), bx - ax) + (dir < 0 ? Math.PI : 0)); cars.setMatrixAt(i, m4.compose(at, q, one));
    }
    cars.instanceMatrix.needsUpdate = true;
  };
  drive(0);
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  const before = group.userData.animate;
  group.userData.animate = t => {
    before?.(t);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (3 - sun) / 9));
    lit.night.value = k * k * (3 - 2 * k);
    drive(t);
  };
  if (countryBuild.sync) advance(plan, true);
  attach();
  group.userData.animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    // (one slice of the work each time the scene is drawn, until it is done)
    animate(t) { if (!plan.done) advance(plan); if (shown < plan.outputs.length) attach(); group.userData.animate?.(t); },
    get pending() { return !plan.done || shown < plan.outputs.length; },
    finish() { advance(plan, true); attach(); },
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared && o.geometry !== CAR && o.geometry.type !== 'BoxGeometry') o.geometry.dispose(); if (o.material?.isShaderMaterial) o.material.dispose(); }); }};
}
export const _test = {planOf, layoutOf};
// (the kit the other places are built with: scenes-sites.js)
export {bulk, fast, houses, lightsOf, lightMesh, fleetMesh, groveMesh};

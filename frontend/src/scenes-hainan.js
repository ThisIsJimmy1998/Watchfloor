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
import {districtGlow, lightMesh, lightsOf} from './coastal-lighting.js';
import {airportLinks, phoenixAirport} from './sanya-airport.js';
import * as THREE from 'three';
import {cruise} from './sanya-liner.js';
import {iceStore, marketFittings} from './sanya-market.js';
import {passengerLanding, freightQuay} from './sanya-landings.js';
import {islandBridge, islandGardens, passengerHall, seafrontHotel} from './sanya-harbour.js';
import {landingBerths, landingRoad, reserveLandings, yalongLandings} from './yalong-landings.js';
import {beachFinish} from './beach-finish.js';
import {tagBeaches,beachPlan,beachStones,drySand} from './sanya-strand.js';
import {plantValley} from './sanya-fields.js';
import {harbourLife} from './harbour-life.js';
import {portFronts} from './harbour-fronts.js';
import {cityRoutes, islandRoutes, passengerTrips, landingTrips, freightTrips} from './sanya-life.js';
import {avenueLights, vergeLights} from './avenue-lights.js';
import {residentialCars} from './airfield-vehicles.js';
import {avenueTrees,flowerBeds} from './avenue-trees.js';
import {localObservation} from './observed.js';
import {townLife} from './town-life.js';
import {avenue, riverWalk, roadRibbons, ISLAND_RISE, islandHalfWidth} from './sanya-quays.js';
import {riverCourse, riverSheet} from './sanya-river.js';
import {coastalBatches} from './coastal-batches.js';
import {cityFinish} from './city-finish.js';
import {fleetFinish} from './hull-finish.js';
import {afloatHull, hullReflections} from './hull-reflection.js';
import {seaTiles} from './target-water.js';
import {wakeClock} from './water-foam.js';
import {weatheredWorks} from './surface-finish.js';
import {kit, kitMesh, tone} from './target-core.js';
import {land, rounded, blob, random, finishGround} from './target-ground.js';
import {draft, paint, hash, P} from './target-works.js';
import {shipModel} from './target-ships.js';
import {rampMesh, rampContacts} from './ramp-aircraft.js';
import {shore, eastBase} from './scenes-yulin.js';
import {STANDS} from './yulin-plan.js';
import {eastLand, westLand} from './yulin-coast.js';
import {buildOlongapoScene} from './scenes-olongapo.js';
import {buildSubicScene} from './scenes-subic.js';
import {toLocal} from './world-frame.js';
import {sunElevation} from './geo.js';
import {REF, SANYA_BOX, SAM_YULIN, layoutOf} from './country-places.js';

const RAD = Math.PI / 180, FOREST = 0x5f6c4c, LAP = 40, YULIN = new Set(['AMPHIB', 'SORTIE', 'SUBS']);
const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);
const SAND = rgb(0xd9ccaa, .3, .54), PAD = rgb(0x7f8a6a, .3, .52), DIRT = rgb(0xa48a66, .35, .55);
const POOL = rgb(0x45a9c4, .04, .42), PITCH = rgb(0x5f8a45, .3, .5), WHITE = 0xe9eae4;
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

// ---- The ground the scenes at Yulin lay: the mapped coast of each base in the metres of its own harbour (yulin-coast.js), inside the
// boxes below. This place's drawn coast meets those boxes with the outline the bases once had: all of it is only seen without the survey.
const FAR = 3000;
export const BASE_COAST = [[FAR, 1480], [2350, 1430], [2020, 1310], [1850, 1160], [1800, 1000], [1870, 700], [1830, 380], [1640, 100], [1380, -150], [1100, -280], [900, -326], [770, -336],
  [640, -338], [-640, -338], [-760, -332], [-950, -300], [-1200, -200], [-1480, 20], [-1700, 330], [-1800, 700], [-1760, 1000], [-1810, 1165], [-2000, 1330], [-2300, 1440], [-FAR, 1500]];
export const SUBS_COAST = [[2600, -330], [1600, -310], [1000, -256], [780, -248], [670, -262], [638, -326], [597, -399], [440, -400], [160, -400], [-160, -400], [-440, -400], [-597, -399], [-638, -326], [-670, -262], [-800, -232], [-1000, -180], [-1130, -70], [-1160, 60], [-1080, 170],
  [-900, 228], [-700, 244], [-590, 262], [-566, 300], [-566, 600], [-620, 660], [-800, 720], [-1000, 840], [-1100, 1000], [-1150, 1400], [-1200, 2400]];
export const baseGround = () => eastLand[0];
export const subsGround = () => westLand[0];
const BASE_BOX = [-FAR, -2600, FAR, 1500], SUBS_BOX = [-2600, -2600, 2600, 2400];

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
  // Check a disc of cells, normally on land, or in open water for the boats.
  const clear = (x, z, r, bits, required = ON) => {
    for (let a = -r; a <= r; a += CELL) for (let b = -r; b <= r; b += CELL) {
      if (a * a + b * b > r * r) continue;
      const c = at(x + a, z + b);
      if ((c & required) !== required || (c & bits)) return false;
    }
    return true;
  };
  return {fill, at, band, clear, cells};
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
  const bay = shore([G(18.237, 109.4931), G(18.2405, 109.4905), G(18.243, 109.487), G(18.250, 109.478), G(18.259, 109.465), G(18.269, 109.450), G(18.278, 109.432), G(18.285, 109.412), G(18.289, 109.392), G(18.292, 109.372), [BX0, G(18.294, 109.355)[1]]], 4, 19, 50);
  const corners = [[BX0, BZ0]];
  const baseCoast = move(shore(BASE_COAST, 9, 2), B), subsCoast = move(shore(SUBS_COAST, 7, 5), S);
  // the cut round a scene's ground: in from where its coast leaves one side, round its three cut sides LAP metres inside
  // them, and out to where its coast leaves the other
  const baseNotch = [BE, add(B, [FAR - LAP, 1480]), add(B, [FAR - LAP, -2600 + LAP]), add(B, [-FAR + LAP, -2600 + LAP]), add(B, [-FAR + LAP, 1500]), BW];
  const subsNotch = [SE, add(S, [2600 - LAP, -330]), add(S, [2600 - LAP, -2600 + LAP]), add(S, [-2600 + LAP, -2600 + LAP]), add(S, [-2600 + LAP, 2400 - LAP]), add(S, [-1200 - .05 * LAP, 2400 - LAP]), SS];
  const river = riverCourse(shore, G);
  const outline = (b, s) => join(corners, haitang, s, arm, yalong, ridge, b, head, dadonghai, luhuitou, river.outline, bay);
  return {full: outline(baseCoast, subsCoast), visible: outline(baseNotch, lay.subs ? subsNotch : subsCoast),
    boxes: [...(lay.main ? [[B[0] + BASE_BOX[0], B[1] + BASE_BOX[1], B[0] + BASE_BOX[2], B[1] + BASE_BOX[3]]] : []), ...(lay.subs ? [[S[0] + SUBS_BOX[0], S[1] + SUBS_BOX[1], S[0] + SUBS_BOX[2], S[1] + SUBS_BOX[3]]] : [])],
    allBoxes: [[B[0] + BASE_BOX[0], B[1] + BASE_BOX[1], B[0] + BASE_BOX[2], B[1] + BASE_BOX[3]], [S[0] + SUBS_BOX[0], S[1] + SUBS_BOX[1], S[0] + SUBS_BOX[2], S[1] + SUBS_BOX[3]]],
    beaches: {yalong, dadonghai, bay, haitang}, river, BE, BW};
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
// Corner buildings are where a diagonal road is most likely to graze a
// wing even when the centre is clear. Walk the perimeter in short steps,
// in the lot's local frame, including cross streets under long slab blocks.
function frontageFree(d, keep, x, z, l, w) {
  const nx = Math.ceil(l / 16), nz = Math.ceil(w / 16);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    if (i && j && i < nx && j < nz) continue;
    if (!keep(...d.where(x + l * (i / nx - .5), z + w * (j / nz - .5)))) return false;
  }
  return true;
}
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
          const [span, W] = plan === 0 ? [30, 16] : plan === 1 ? [42, 13] : [22, 22];
          const L = Math.min(span, bx / n - 4.6), skin = r(5) < .2 ? rgb(0x9fb2bd, .85, .5) : wall;
          if (!frontageFree(d, keep, tx, tz, L + 1, Math.max(W, 22))) continue;
          d.claim(tx, tz, L, Math.max(W, 20), 3); d.box(tx, tz, L, W, ht, skin); if (plan === 0) d.box(tx, tz, 14, 22, ht - 1.2, skin);
          for (const f of [.3, .62, .9]) d.box(tx, tz, L + .3, W + .3, 1.2, P.glass, ht * f - 2);
          if (crown === 0) { d.box(tx, tz, L * .7, W * .7, 6, skin, ht); d.plate(tx, tz, L * .68, W * .68, P.roofFlat, ht + 6.03); }
          else if (crown === 1) { for (const sx of [-1, 1]) d.box(tx + sx * L * .4, tz, .8, W * .9, 9, P.galv, ht); d.box(tx, tz, L * .85, .8, .8, P.galv, ht + 8.4); d.plate(tx, tz, L - .6, W - .6, P.roofFlat, ht + .03); }
          else if (crown === 2) d.taper(tx, tz, L + .6, W + .6, 5, r(6) > .5 ? TILE : SHEET, ht, 0, .7, 0);
          else { d.box(tx, tz, 8, 6, 4, skin, ht); d.plate(tx, tz, L - .6, W - .6, P.roofFlat, ht + .03); }
          if (lights) for (let q = 0; q < 5; q++) lights.lamp(px + (hash(seed + k, q) - .5) * L * .85, pz + (q % 2 ? W / 2 + 1 : -W / 2 - 1), q % 3 ? 'warm' : 'cool', .9, ht * hash(seed + q, k + 3));
        }
        const yard = h(11) < .54 ? TURF : P.lawn;
        d.plate(x0 + bx / 2, z0 + bz / 2, bx - 16, bz - 16, yard, .04);
        d.plate(x0 + bx / 2, z0 + bz * .76, bx - 4, 3.7, PATH, .065);
        d.plate(x0 + bx / 2, z0 + bz * .183, bx - 3, 4.35, P.old, .066);
        for (const edge of [-1, 1])
          d.plate(x0 + bx / 2 + edge * (bx / 2 - 6), z0 + bz / 2, 2.7, bz - 9, PATH, .071);
        if (h(9) < .36) {
          d.plate(x0 + bx * .29, z0 + bz * .88, bx * .31, 8.51, P.track, .083);
          d.plate(x0 + bx * .29, z0 + bz * .88, bx * .29, 7.85, P.court, .138);
        }
      } else {
        // walk-ups in rows, a lane between each row
        const rows = Math.max(1, Math.floor((bz - 14) / 30)), f = floors[0] + Math.floor(h(4) * (floors[1] - floors[0] + 1)), tall = f * 3 + .8, wall = [P.cream, P.render, rgb(0xd9cdb5, .72, .55), rgb(0xcfd4d0, .72, .55)][Math.floor(h(5) * 4)];
        for (let r = 0; r < rows; r++) {
          const tz = z0 + 14 + r * 30, l = bx - 22, [px, pz] = d.where(x0 + bx / 2, tz);
          if (!keep(px, pz) || d.taken(px, pz, 4)) continue;
          if (!frontageFree(d, keep, x0 + bx / 2, tz, l + 1, 13)) continue;
          d.claim(x0 + bx / 2, tz, l, 12, 3); d.box(x0 + bx / 2, tz, l, 12, tall, wall);
          const centre = x0 + bx / 2;
          d.plate(centre, tz + 10.5, l + 6, 3.85, P.old, .071);
          d.plate(centre, tz + 7.4, l, .77, PATH, .075);
          if (h(6) > .8) d.taper(centre, tz, l + .8, 12.8, 2.4, h(7) > .5 ? TILE : SHEET, tall, 0, .9, 0);
          else {
            d.plate(centre, tz, l - .5, 11.5, h(8) < .53 ? P.roofFlat : P.galv, tall + .03);
            const rise = .91 + 1.71 * h(r + 19);
            const q = centre + ((i + j) % 2 ? 1 : -1) * l * .27;
            d.box(q, tz - 1.6, 6.4, 5.3, rise, wall, tall);
            d.plate(q, tz - 1.6, 5.9, 4.8, P.steel, tall + rise + .03);
            for (const side of [-1, 1]) d.plate(centre + side * l * .27, tz + 2.7, l * .32, 1.95, SHEET, tall + .07);
          }
          if (lights) for (let q = 0; q < 3; q++) lights.lamp(px + (q - 1) * l * .35, pz + 6, 'warm', .8, tall * (.3 + .25 * q));
        }
      }
    }
  });
}
// Low-rise streets in a built-up district. Fit an integer number of
// terraces to the interior of each block and leave both frontages clear.
// This keeps roof overhangs off the road even when the grid turns.
function terraces(d, x, z, side, yaw, seed, keep, lights) {
  const along = Math.max(3, Math.round(side / 16.5));
  const deep = Math.max(2, Math.floor(side / 21));
  const pitch = side / along, setback = side / deep;
  d.in(x, z, yaw, () => {
    for (let j = 0; j < deep; j++) {
      const v = (j + .5) * setback - side / 2;
      const style = hash(seed, 33 + j);
      d.plate(0, v + setback * .386, side, 3.86, P.tarmac, .057);
      for (let i = 0; i < along; i++) {
        const h = k => hash(seed * 29 + i * 113 + j * 7, k);
        if (h(1) < .125) continue;
        const u = (i + .5) * pitch - side / 2;
        const cz = v - 1.5 + (h(2) - .5) * 1.22;
        const [sx, sz] = d.where(u, cz);
        if (!keep(sx, sz) || d.taken(sx, sz, 4)) continue;
        const l = pitch * (.66 + .19 * h(3)), w = setback * (.48 + .14 * h(5));
        const height = 6.5 + 3.17 * Math.floor(4 * (.51 * h(4) + .49 * style));
        const wall = [P.wall, P.cream, P.render, P.wall, rgb(0xcec5af, .7, .55)][Math.floor(5 * h(6))];
        const cap = h(8) < .29 ? (h(9) < .6 ? TILE : SHEET) : ROOFS[Math.floor(h(7) * ROOFS.length)];
        if (!frontageFree(d, keep, u, cz, l + .75, w + 1)) continue;
        d.claim(u, cz, l, w, .9);
        d.box(u, cz, l, w, height, wall);
        if (cap === TILE || cap === SHEET) {
          d.taper(u, cz, l + .68, w + .67, 1 + .1 * w, cap, height, 0, .8);
        } else {
          d.plate(u, cz, l - .6, w - .6, cap, height + .04);
          if (h(12) < .48) d.box(u - .22 * l, cz - .22 * w, 3, 3, 2.32, wall, height);
          if (h(13) < .29) d.plate(u + .13 * l, cz + .156 * w, .46 * l, 2.4, P.glass, height + .13);
        }
        if (h(17) > .75)
          d.box(u, cz + .5 * w + .91, l * .86, 1.97, .27, h(18) < .4 ? P.roofBlue : P.cream, 3.1);
        if (lights && h(16) > .62) lights.lamp(sx, sz, 'warm', .8, height * .52);
      }
    }
  });
}

// A district: an outline filled on a grid of streets turned by `yaw`, each block of `block` metres being towers, slab
// blocks in rows, lanes of houses, or open ground (a school with its pitch, a park, a market hall), by the shares in
// `mix`. The streets are laid once for the whole district; the blocks keep off ground already claimed.
function zone(d, poly, {streetTrees, yaw = 0, block = 120, seed = 1, keep, mix = [.3, .4, .2, .1], lights, high = [18, 32], floors = [6, 7], street = 10} = {}) {
  const c = Math.cos(yaw), sn = Math.sin(yaw), toLocal = ([x, z]) => [x * c - z * sn, x * sn + z * c], toWorld = (u, v) => [u * c + v * sn, -u * sn + v * c];
  const local = poly.map(toLocal), u0 = Math.min(...local.map(p => p[0])), u1 = Math.max(...local.map(p => p[0])), v0 = Math.min(...local.map(p => p[1])), v1 = Math.max(...local.map(p => p[1]));
  const inside = (u, v) => within(poly, ...toWorld(u, v)), sum = mix.reduce((a, b) => a + b, 0);
  for (let i = 0, u = u0; u < u1; u += block, i++) for (let j = 0, v = v0; v < v1; v += block, j++) {
    const [x, z] = toWorld(u + block / 2, v + block / 2), [sx, sz] = d.where(x, z);
    if (!inside(u + block / 2, v + block / 2) || !keep(sx, sz)) continue;
    if (seed > 6) {
      // Where the gardens run into the countryside, break the grid up
      // a few lots before the last street and keep a wider green verge.
      const edge = !inside(u + block * .5, v - 25) || !inside(u + block * 1.25, v + block * .5) ||
        !inside(u - 25, v + block * .5) || !inside(u + block * .5, v + block * 1.25);
      if (edge && hash(i + seed * 107, j) < .34) continue;
    }
    // Put paving only under occupied lots. A district-wide concrete cap
    // would bridge the river and slice into the wooded valley margins.
    d.plate(x, z, block + .08, block + .08,
      hash(i + seed, j) > .66 ? PAD : rgb(0x918d82, .33, .55), .022, yaw);
    // the street along this block's north and west sides
    for (const [a, b, e, f] of [[u, v, u + block, v], [u, v, u, v + block]]) { const p = toWorld(a, b), q = toWorld(e, f), m = toWorld((a + e) / 2, (b + f) / 2), main = (e === u ? i : j) % 4 === 0;
      if (!keep(...d.where(...m))) continue;
      const wide = main ? street + 6 : street;
      d.run(...p, ...q, wide, 0, P.tarmac, .055);
      if (main) {
        const dx = (q[0] - p[0]) / block, dz = (q[1] - p[1]) / block;
        const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
        const heading = Math.atan2(-dz, dx);
        d.plate(mx, mz, block - 23, .33, paint(0xd4b25e), .086, heading);
        for (const side of [-1, 1]) {
          const lane = side * (wide / 2 - .73), bar = side * (.5 * block - 11.8);
          d.plate(mx - dz * lane, mz + dx * lane, block - 16, .29, P.fresh, .083, heading);
          d.plate(mx + dx * bar - dz * lane * .54, mz + dz * bar + dx * lane * .54, .58, wide * .39, P.fresh, .089, heading);
        }
      }
      if (lights) { const sp = d.where(...p), sq = d.where(...q); for (let t = .2; t < 1; t += main ? .3 : .45) { const x = sp[0] + (sq[0] - sp[0]) * t, z = sp[1] + (sq[1] - sp[1]) * t; lights.lamp(x, z, 'street', main ? 1 : .8, 8); if (main) lights.pool(x, z, 33, {kind: 'street', gain: .103}); } } }
    // 'toWorld' is the same rotation as d.in. Use it on both the houses
    // and the streets so a turning district keeps its courtyards clear.
    const pick = hash(seed * 1013 + i, j) * sum, g = hash(seed * 7 + j, i * 3), turn = yaw;
    // Leave the ends of each avenue clear. For the parks, place the larger
    // shade trees just inside the paths. Keep the central water unobscured.
    const park = pick >= mix[0] + mix[1] + mix[2] && g >= .35 && g < .7;
    if (park || g < .34) {
      const count = park ? 10 : 3;
      for (let k = 0; k < count; k++) {
        const side = k % 2 ? -1 : 1;
        const along = (.16 + .68 * (k + .5) / count) * block;
        const across = park ? block * .5 + side * (block * .5 - 19) : street * .5 + 4.56;
        const pt = toWorld(u + along, v + across), [gx, gz] = d.where(...pt);
        if (keep(gx, gz)) streetTrees.push({x: gx, y: 2.47, z: gz, r: park ? 4.3 : 2.88});
      }
    }
    if (pick < mix[0]) blocks(d, x, z, block - street, block - street, {yaw: turn, seed: seed * 977 + i * 31 + j, keep, tower: 1, lights, high, pitch: [block - street, block - street], streets: false});
    else if (pick < mix[0] + mix[1]) blocks(d, x, z, block - street, block - street, {yaw: turn, seed: seed * 977 + i * 31 + j, keep, tower: 0, lights, floors, pitch: [block - street, block - street], streets: false});
    else if (pick < mix[0] + mix[1] + mix[2]) terraces(d, x, z, block - street, turn, seed * 977 + i * 31 + j, keep, lights);
    else d.in(x, z, turn, () => {
      if (!frontageFree(d, keep, 0, 0, block - street - 5, block - street - 5)) return;
      if (g < .35) { d.plate(0, 0, block - street - 8, block - street - 8, P.fresh, .05); d.plate(0, 10, 100, 64, PITCH, .06); for (const s of [-1, 1]) d.run(-50, 10 + s * 32, 50, 10 + s * 32, .25, 0, paint(WHITE, P.lawn), .07); d.block(0, -40, 70, 14, 4, {seed: i + j}); d.claim(0, 0, block - street, block - street, 0); }
      else if (park) {
        const size = block - street - 6;
        d.plate(0, 0, size, size, g < .51 ? P.lawn : TURF, .05);
        d.plate(0, 0, 36, 24, P.kerb, .08);
        d.plate(0, 0, 30, 18, POOL, .096);
        for (const side of [-1, 1]) {
          d.run(side * 18, 0, side * size / 2, 0, 2.6, 0, PATH, .081);
          d.run(0, side * 12, 0, side * size / 2, 2.6, 0, PATH, .082);
          d.plate(0, side * (size / 2 - 4), size - 8, 2.6, PATH, .071);
          d.plate(side * (size / 2 - 4), 0, 2.6, size - 8, PATH, .071);
        }
        d.claim(0, 0, 24, 24, 0);
      }
      else { d.shed(0, 0, block - street - 30, (block - street) * .55, 9, {roof: P.roofBlue, style: 'vault', seed: i * 7 + j}); d.carPark(0, (block - street) * .38, Math.round((block - street) / 6), 1, {seed: i + j, fill: .4}); }
    });
  }
}
// One continuous swimming pool perimeter keeps the tile edge visible in
// oblique imagery. The shallow ledge and deeper water use scaled copies.
const swimmingPool = (() => {
  const p = new THREE.Shape();
  p.moveTo(-.5, -.04);
  p.bezierCurveTo(-.5, -.63, -.29, -.54, -.143, -.29);
  p.bezierCurveTo(.04, .032, .41, -.91, .49, -.18);
  p.bezierCurveTo(.58, .48, .304, .61, .061, .341);
  p.bezierCurveTo(-.129, .14, -.383, .732, -.489, .199);
  p.closePath();
  return new THREE.ShapeGeometry(p, 7).rotateX(-Math.PI / 2).toNonIndexed();
})();
const paving = rgb(0xcbbba4, .28, .57), shallowTile = rgb(0x9cd2c8, .12, .43);
const sunshade = new THREE.ConeGeometry(1, 1, 8, 1, true).toNonIndexed();

// A resort hotel on the beach, facing the sea (+z in its frame): a long bent block of rooms with its lobby behind, or a
// compound of low villas; either with its lawns, pools, paths and palms down to the sand, and umbrellas on the beach.
function resort(d, x, z, yaw, {seed = 1, floors = 8, wings = 3, lights, villas = false, width = 260} = {}) {
  d.in(x, z, yaw, () => {
    const tall = floors * 3.3 + 1, h = n => hash(seed * 311, n), wall = [rgb(0xefe9dc, .7, .55), rgb(0xe3cfa8, .7, .55), rgb(0xf3f1ea, .7, .55), rgb(0xcfa98a, .7, .55), rgb(0xd9c6a8, .7, .55), rgb(0xc9d2cf, .7, .55)][Math.floor(h(1) * 6)];
    const band = rgb(new THREE.Color(wall.color).multiplyScalar(.8).getHex(), .75, .55);
    const roof = [TILE, rgb(0x7a5a46, .6, .62), P.roofFlat, rgb(0x4f6a58, .6, .64)][Math.floor(h(2) * 4)];
    d.plate(0, 10, width, 150, GARDEN, .05);
    if (!villas) {
      for (let k = 0; k < wings; k++) {
        const a = (k - (wings - 1) / 2) * .26, wx = (k - (wings - 1) / 2) * 84, wz = Math.abs(k - (wings - 1) / 2) * 22 - 20;
        // each wing a little different in height and length; balconies in bands along the sea face; the plant on the roof
        const wt = tall * (.8 + .35 * hash(seed, k + 40)), wl = 70 + 30 * hash(seed, k + 50);
        d.in(wx, wz, -a, () => { d.box(0, 0, wl, 17, wt, wall); d.box(0, 8.6, wl - 2, .3, wt * .72, P.glass, wt * .12); for (let b = -3; b <= 3; b++) d.box(b * wl / 7, 9, .5, 2, wt - 2, wall, 1);
          for (let f = 3.3; f < wt - 3; f += 3.3) {
            d.box(0, 9.6, wl - 4, 2.2, .25, band, f);
            d.box(0, 10.57, wl - 4.4, .23, .98, wall, f + .25);
            d.box(0, -8.54, wl - 2, .23, 1.53, P.glass, f + 1.11);
          }
          if (hash(seed, k + 60) < .5) d.taper(0, 0, wl + 1, 18, 2.8, roof, wt, 0, .92, 0); else { d.plate(0, 0, wl - 1, 16, P.roofFlat, wt + .03); d.box(wl * .2, -2, 10, 6, 3, P.galv, wt); } });
        d.claim(wx, wz, 92, 22, 3);
      }
      if (floors >= 7) for (const sx of [-1, 1]) d.in(sx * width * .3, -40, sx * .5, () => { d.box(0, 0, 60, 15, tall * .7, wall); for (let f = 3.3; f < tall * .7 - 3; f += 3.3) d.box(0, 8, 58, 2, .25, band, f); d.plate(0, 0, 59, 14, P.roofFlat, tall * .7 + .03); });
      d.box(0, -58, 50, 26, 10, wall); d.taper(0, -58, 52, 28, 4, roof, 10, 0, .7, 0); d.plate(0, -92, 80, 30, P.tarmac, .05); d.carPark(0, -94, 12, 1, {seed, fill: .5});
    } else {
      // A garden lane along each row. Leave an open axis from reception
      // to the pool court, then make shorter terraces on the beach side.
      const count = Math.max(2, Math.floor((width - 20) / 46)), pitch = (width - 20) / (count * 2);
      d.plate(0, -18, 3.27, 85, PATH, .09);
      for (let row = 0; row < 3; row++) {
        const z0 = [-39, -7, 27][row], length = width - 31;
        d.plate(0, z0 - 11, length, 2.57, PATH, .097);
        for (const side of [-1, 1]) for (let col = 0; col < count; col++) {
          const key = seed * 113 + (row * count + col) * 2 + side;
          const vx = side * (2.7 + (col + .5) * pitch), vz = z0 + hash(key, 7) * 2.1 - 1;
          if ((row === 2 && Math.abs(vx) < 79) || d.taken(...d.where(vx, vz), 5)) continue;
          d.plate(vx, vz + 2, 16, 21, PATH, .072);
          d.plate(vx, vz - 8, 1.57, 7, P.fresh, .084);
          d.box(vx, vz, 13, 10, 3.8, wall);
          d.box(vx, vz + 5, 9.8, .17, 2.18, P.glass, .51);
          d.taper(vx, vz, 14, 11, 2.6, roof, 3.8, 0, .4, .02);
          d.plate(vx - 1.1, vz + 9, 6.9, 4.8, POOL, .126);
          d.box(vx + 8.5, vz + 3.6, 1.08, 18, 1.21, GARDEN);
          d.plate(vx + 5.3, vz + 8.4, 1.53, 2.17, P.white, .32);
          d.claim(vx, vz, 17, 21, 1);
        }
      }
      for (const side of [-1, 1]) d.path([[side * 58, 16], [side * 58, 66], [side * 97, 66], [side * 97, 97]], 2.14, PATH, .103);
      d.plate(0, 66, 121, 2.6, PATH, .111);
      d.box(0, -70, 44, 20, 7, wall); d.taper(0, -70, 46, 22, 4, roof, 7, 0, .6, 0); d.claim(0, -70, 48, 24, 0);
    }
    d.claim(0, 0, width, 60, 0);
    // the gardens: a main pool of free shape, a second, the paths, the bar on the sand
    const pw = 40 + 30 * h(3);
    const drift = h(5) * 8 - 4;
    d.plate(0, 42, pw + 22, 36, paving, .078);
    d.put(swimmingPool, P.kerb, drift, .13, 42, pw + 3.8, 1, 22.6);
    d.put(swimmingPool, shallowTile, drift, .185, 42, pw + 1.5, 1, 20.8);
    d.put(swimmingPool, POOL, drift, .24, 42, pw, 1, 19.2);
    for (const side of [-1, 1]) {
      const dx = side * (pw * .5 + 6.8);
      for (let index = 0; index < 3; index++) {
        const z = index * 10.8 + 31;
        d.box(dx, z, .14, .14, 2.4, P.timber);
        d.put(sunshade, (seed + index) % 3 === 0 ? SHEET : P.white, dx, 2.49, z,
          1.86, .73, 1.86, hash(index, seed));
        for (const s of [-1, 1]) d.plate(dx, z + s * 2, 2.29, .84, P.white, .31, .16 * s);
      }
    }
    d.claim(0, 42, pw + 24, 34, 0);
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
    const glass = [0x778f9e, 0x90aebc, 0xa5bcc6], white = rgb(0xe9edef, .75, .55);
    for (let k = 0; k < 7; k++) {
      const a = (k - 3) * .2, r = 70, h = tall * (1 - Math.abs(k - 3) * .06);
      d.in(Math.sin(a) * r, r - Math.cos(a) * r, -a, () => {
        d.box(0, 0, 21, 15, h, rgb(glass[(k + seed) % glass.length], .8, .5));
        // Follow the curve with the balcony edges and the white uprights.
        // The two end sections stay stepped down below the centre crown.
        for (let y = 5.6; y < h; y += 4.3) d.box(0, 7.8, 15.6, 1.9, .37, white, y);
        for (const x of [-6.4, 0, 6.4]) d.box(x, 7.52, .39, 1.04, h - 3, white, 3);
        d.box(0, -7.66, 16, .52, h - 5, P.glass, 3.4);
        for (let y = 4.9; y < h - 1; y += 4.3)
          d.box(0, -7.97, 15.9, 1.45, .31, white, y);
        if (k === 0 || k === 6) {
          const side = k === 0 ? -1 : 1;
          d.box(10.62 * side, 0, .58, 13, h - 5, P.glass, 3.1);
          for (let y = 5.6; y < h; y += 4.3)
            d.box(10.75 * side, 0, 1.21, 14.2, .38, white, y);
        }
        d.box(0, 0, 21.4, 15.8, 1, white, h - 1);
        d.plate(0, 0, 18.5, 13.6, P.roofFlat, h + .07);
        d.box(0, -3, 6, 4, 1.3, P.galv, h);
      });
    }
    d.box(0, -10, 20, 10, tall * .7, white);
    d.box(0, -15, 16.2, .71, tall * .7 - 4, P.glass, 1);
    for (const x of [-7, -2, 2, 7]) d.box(x, -15.4, .39, .88, tall * .7 - 1.7, white, 1.66);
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

// Leave the deep-water craft where they are, but ease the few right in
// the breakers out past the surf. Avoid the neighbouring scenes' water.
function fishingFleet(R, ox, oz) {
  const boats = landingBerths.map(({at:[x,z],kind,heading}) => ({
    ...shipModel(kind), x:x-ox, z:z-oz, heading
  }));
  function moor(x, z, i, bay) {
    if (R.at(x, z) & ON) return;
    for (let r = 0; r <= 800; r += 40) for (let j = 0; j < (r ? 12 : 1); j++) {
      const u = x + r * Math.cos(j * Math.PI / 6), v = z + r * Math.sin(j * Math.PI / 6);
      if (!R.clear(u, v, 80, ON | SCENE, 0)) continue;
      if (boats.some(b => Math.hypot(b.x + ox - u, b.z + oz - v) < 70)) continue;
      const model = shipModel('fishing', {tint: i + 3 * bay, size: i % 3});
      boats.push({...model, x: u - ox, z: v - oz, heading: 360 * hash(i, bay * 10 + 3)});
      return;
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = -15500 + 11000 * hash(i, 1);
    moor(x, -6200 + 4300 * hash(i, 2) + (x + 15500) * .45, i, 0);
  }
  for (let i = 0; i < 7; i++) moor(7000 + 4500 * hash(i, 11), 800 + 3200 * hash(i, 12), i, 1);
  for (let i = 0; i < 6; i++) moor(-7600 + 400 * hash(i, 21), -1300 + 900 * hash(i, 22), i, 2);
  return boats;
}

// The hulls are batched into one static mesh. Project their poses once
// into a single sheet per view, then discard the temporary transforms.
// The water still ripples with this view's clock and wind.
function bayReflections(group, boats) {
  const poses = new THREE.Group();
  for (const {geometry, L, B, x, z, heading} of boats) {
    const o = new THREE.Object3D();
    o.position.set(x, 0, z);
    o.rotation.y = (90 - heading) * RAD;
    poses.add(o);
    afloatHull(o, geometry, L, B);
  }
  hullReflections(group, seaTiles().grain, wakeClock, group.userData.ground.wind, poses)?.();
}

// Copies of vessels' shared models as one mesh (as rampMesh does for aircraft): `list` is [{geometry, x, z, heading}].
function fleetMesh(list) {
  // Allocate exactly once. A long ferry can exceed the argument limit
  // even by itself if its vertex attributes are spread into Array.push.
  const points = list.reduce((n, b) => n + b.geometry.attributes.position.count, 0);
  const cabins = list.some(b => b.geometry.attributes.cabinLight) ? new Uint8Array(points) : null;
  const indexed = list.some(b => b.geometry.index);
  const count = indexed ? list.reduce((n, b) => n + (b.geometry.index ?? b.geometry.attributes.position).count, 0) : 0;
  const index = indexed ? (points < 65536 ? new Uint16Array(count) : new Uint32Array(count)) : null;
  const position = new Float32Array(points * 3), normal = new Int16Array(points * 3);
  const color = new Uint16Array(points * 3), tone = new Float32Array(points * 2);
  const snorm = x => Math.round(Math.min(32767, Math.max(-32767, x)));
  let vertex = 0, corner = 0;
  for (const {geometry, x, z, heading} of list) {
    const {position:p, normal:n, color:c, tone:t} = geometry.attributes;
    // Vessels stand at sea level and only turn about the vertical.
    const a = (90 - heading) * RAD, cs = Math.cos(a), sn = Math.sin(a);
    const scale = n.normalized ? 1 : 32767;
    const offset = vertex * 3;
    for (let i = 0; i < p.array.length; i += 3) {
      const j = offset + i;
      position[j] = x + cs * p.array[i] + sn * p.array[i + 2];
      position[j + 1] = p.array[i + 1];
      position[j + 2] = z - sn * p.array[i] + cs * p.array[i + 2];
      normal[j] = snorm(scale * (cs * n.array[i] + sn * n.array[i + 2]));
      normal[j + 1] = snorm(scale * n.array[i + 1]);
      normal[j + 2] = snorm(scale * (cs * n.array[i + 2] - sn * n.array[i]));
    }
    if (c.normalized) color.set(c.array, offset);
    else for (let i = 0; i < c.array.length; i++)
      color[offset + i] = Math.round(Math.min(1, Math.max(0, c.array[i])) * 65535);
    tone.set(t.array, vertex * 2);
    const windows = geometry.attributes.cabinLight;
    if (windows) cabins.set(windows.array, vertex);
    if (indexed) {
      const src = geometry.index?.array;
      if (src) for (let i = 0; i < src.length; i++) index[corner++] = src[i] + vertex;
      else for (let i = 0; i < p.count; i++) index[corner++] = i + vertex;
    }
    vertex += p.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
  g.setAttribute('tone', new THREE.BufferAttribute(tone, 2));
  if (indexed) g.setIndex(new THREE.BufferAttribute(index, 1));
  g.computeBoundingSphere();
  const mesh = kitMesh(g);
  if (cabins) {
    g.setAttribute('cabinLight', new THREE.BufferAttribute(cabins, 1, true));
    mesh.material = fleetFinish();
  }
  mesh.name = 'boats';
  return mesh;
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

// A plan is retained when the camera leaves. Keep the small lists for
// instancing in their own scope. A closure over the city generator would
// also retain the uncompressed triangle drafts after the last slice.
function onAttach(build, ...data) {
  return group => build(group, ...data);
}
// Keep Sanya's avenues and districts readable after individual roofs
// shrink below a pixel. Use the same 20 m layout as the scene, filtered
// over the ground footprint of each sample. No objects or evidence are
// added to the picture. Local mesh coordinates keep it fixed as we turn.
function districtReturns(material, plan) {
  const texture = new THREE.DataTexture(plan.returns, NX, NZ, THREE.RedFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    before(shader);
    shader.uniforms.wfDistrict = {value:texture};
    shader.uniforms.wfTownBox = {value:new THREE.Vector4(BX0-plan.ox, BZ0-plan.oz, NX*CELL, NZ*CELL)};
    shader.vertexShader = 'varying vec2 wfSanyaXZ;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfSanyaXZ = position.xz;');
    shader.fragmentShader = 'varying vec2 wfSanyaXZ; uniform sampler2D wfDistrict; uniform vec4 wfTownBox;\n' +
      shader.fragmentShader.replace('/*wf-site-finish*/', `
        if (wfSensor > .5 && wfSensor < 1.5) {
          float landUse = texture2D(wfDistrict, (wfSanyaXZ - wfTownBox.xy) / wfTownBox.zw).r;
          radar *= mix(1., clamp(1. + 2.1 * (landUse - .5), .18, 2.), smoothstep(5., 24., wfPixel));
        }
        /*wf-site-finish*/`);
  };
  material.customProgramCacheKey = () => key + '-sanya';
  beachFinish(material, true);
  return texture;
}

// Match the gates in eastBase and SUBS in their own frames. The main
// wharf shifts with SORTIE and Longpo may only have a background quay.
function portLinks(lay) {
  const west = add(lay.base, [-FAR, -555]), east = add(lay.base, [FAR, -555]);
  const longpo = add(lay.subsAt, [-2600, -440]);
  const haitang = add(lay.subsAt, [2600, -440]);
  const gate = add(SAM_YULIN, [0, 600]);
  const roads = [
    [[[-6200, -1500], [-5600, -900], [-4600, -700], add(west, [-300, -45]), west], 16, 0, 'beach'],
    [[east, add(east, [170, 0]), [3570, 40], [3950, -170], gate, [4920, -300],
      [5380, -825], [5500, -1820], [5000, -3150]], 9, 0],
    [[[4920, -300], [4980, 265], [5050, 460], [5150, 500]], 7, 0],
    [[[10800, -1400], longpo], 14, 0],
    [[haitang, [16900, 1150], [17350, 0], [17200, -3000], [17600, -6000],
      [17900, -10000], [17500, -12000]], 12, 0],
  ];
  if (lay.subs) roads.push([[longpo, add(lay.subsAt, [-2670, 10]), add(lay.subsAt, [-2600, 500])], 7, 0]);
  else roads.push([[longpo, haitang], 8, 0]);
  return roads;
}

// What the place is, for one layout of the scenes at Yulin: the raster, the coast, the ground to lay, the roads, and
// the work that adds the rest, with what it has added so far.
function planOf(lay) {
  if (plans.has(lay.key)) return plans.get(lay.key);
  const [ox, oz] = lay.origin, here = ([x, z]) => [x - ox, z - oz], back = (x, z) => [x + ox, z + oz];
  const R = raster(), coast = coastOf(lay), rnd = random('country/SANYA'), specs = [], group = null;
  // (the ground is noted here and laid by each scene that draws the place: see buildCountryScene)
  const land = (g, points, options) => { specs.push([points, options]); };
  land(group, coast.visible.map(here), {h: 3.02, color: FOREST, kind: 'scrub', edge: 'beach',
    mainland: true});
  R.fill(coast.visible, ON);
  for (const [a, b, c, e] of coast.allBoxes) { R.fill([[a - 30, b - 30], [c + 30, b - 30], [c + 30, e + 30], [a - 30, e + 30]], SCENE); R.fill([[a - 700, b - 700], [c + 700, b - 700], [c + 700, e + 700], [a - 700, e + 700]], FRINGE); }
  // ---- the beaches: a band of sand above the swash, wide and white at Yalong Bay, narrower and greyer at Sanya Bay
  const strands=[];
  const sands = (beach, from, to, color, mid) => {
    const k = R.at(...beside([beach[mid], beach[mid + 1]], 120)[0]) & ON ? 1 : -1, near = beside(beach, k * from), far = beside(beach, k * to);
    const inland=near.map(([x,z],i)=>[(x-beach[i][0])/from,(z-beach[i][1])/from]);
    strands.push({path:beach.map(here),inland,width:to});
    land(group, [...near, ...far.reverse()].map(here), {h: 3.05, color, kind: 'sand', edge: 'none'});
  };
  for (const [beach, w, color] of [[coast.beaches.yalong, 80, 0xe8e1cd], [coast.beaches.dadonghai, 60, 0xe0d6bc], [coast.beaches.bay.filter(([x]) => x < -7500), 70, 0xd6caae], [coast.beaches.haitang.slice(6, -3), 55, 0xddd3b8]])
    sands(beach, 14.75, w, color, Math.floor(beach.length / 2));
  // ---- the islands: Phoenix Island (made ground, a terrace of towers), the two Mao islets, Yezhu in Yalong Bay, Wuzhizhou
  const phoenixN = G(18.2385, 109.4875), phoenixS = G(18.228, 109.4835), along = [phoenixS[0] - phoenixN[0], phoenixS[1] - phoenixN[1]], len = Math.hypot(...along), ux = along[0] / len, uz = along[1] / len;
  const phoenix = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, w = islandHalfWidth(t); phoenix.push([phoenixN[0] + along[0] * t - uz * w, phoenixN[1] + along[1] * t + ux * w]); }
  for (let i = 16; i >= 0; i--) { const t = i / 16, w = islandHalfWidth(t); phoenix.push([phoenixN[0] + along[0] * t + uz * w, phoenixN[1] + along[1] * t - ux * w]); }
  land(group, phoenix.map(here), {h: 3.2, color: 0xb9b3a2, kind: 'concrete', edge: 'riprap'}); R.fill(phoenix, ON | CITY);
  const islands = [[G(18.2435, 109.4095), 560, 330, 95, .3, 21], [G(18.236, 109.3715), 1050, 520, 135, -.2, 22], [G(18.2075, 109.6365), 360, 220, 60, .5, 23], [G(18.312, 109.762), 760, 520, 120, .7, 24]];
  const hr = random('country/SANYA/isles');
  for (const [[x, z], rx, rz, h, turn, seed] of islands) {
    const pts = rounded(blob(0, 0, rx, rz, hr, 16, .3), 4).map(([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]);
    land(group, pts.map(here), {h: 3, color: 0x5d6a48, kind: 'scrub', edge: 'beach', relief: h, spacing: 22, finish:beachFinish}); R.fill(pts, ON | HILL);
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
  hill(...add(lay.base, [300, -5300]), 2000, 1000, 330); hill(3650, -1560, 290, 890, 185, .1); hill(4750, 2250, 430, 600, 170, .5);
  hill(8800, -4700, 2900, 1650, 368, .05); hill(13700, -3500, 2100, 1500, 420); hill(16100, -8300, 1300, 2500, 380, .15); hill(11800, 5000, 330, 300, 110);
  hill(-4350, -3400, 620, 1350, 280, .15); hill(-5600, -7700, 1650, 1000, 320); hill(-1400, -7400, 1650, 1250, 470); hill(5400, -7600, 1700, 1150, 430, -.2);
  // (none along the northern edge: the ground there runs on into the region's, and its heights are the region's skyline)
  hill(-8600, -11600, 1500, 700, 260, .3); hill(4200, -11200, 1300, 600, 300, -.4); hill(12400, -11000, 1100, 800, 280, .2);

  // ---- the roads. The expressway round the north of the city (two carriageways), the railway, the coast roads, the
  // city's avenues, the roads over to Yalong Bay and on to the submarine base and Haitang Bay. Alignments are fill.
  const lights = lightsOf();
  // (a draft's `where` gives the scene's metres; the lamps are laid in REF's: this takes the one and lays the other)
  const lamps = {
    lamp: (x, z, ...r) => lights.lamp(x + ox, z + oz, ...r),
    bulb: (x, z, ...r) => lights.bulb(x + ox, z + oz, ...r),
    pool: (x, z, ...r) => lights.pool(x + ox, z + oz, ...r),
    row: (pts, ...r) => lights.row(pts.map(([x, z]) => [x + ox, z + oz]), ...r),
  };
  const d = draft({lights:lamps});
  const inRef = (dr, fn) => dr.in(-ox, -oz, 0, fn);
  const keepOf = (bits, r = 0) => (x, z) => { const [a, b] = back(x, z); return r ? R.clear(a, b, r, bits) : ((R.at(a, b) & ON) && !(R.at(a, b) & bits)); };
  const expressway = [[BX0, -12000], [-18500, -11300], [-15000, -11000], [-11500, -10500], [-8000, -10000], [-4000, -10150], [0, -9750], [3500, -9850], [7500, -9600], [12000, -9500], [15000, -10000], [17500, -12000], [18600, BZ0]];
  const field = G(18.3029, 109.4122), turn = (90 - 76) * RAD;
  const {access, rail, onField, at} = airportLinks(field,turn);
  const railway = [[BX0, -10900], [-16000, -10300], ...rail, [-11000, -9500], [-7400, -9050], [-3000, -8950], [1000, -8850], [4500, -8900], [7300, -8450], [12000, -8700], [16500, -9300], [17900, -12400], [18300, BZ0]];
  const inland = (line, off) => line.map(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = -(bx - ax) / l, k = R.at(x + nx * 200, z + nz * 200) & ON ? 1 : -1; return [x + k * nx * off, z + k * nz * off]; });
  const coastRoad = inland(coast.beaches.bay.filter((_, i) => i % 3 === 0), 150).filter(([x]) => x < -7500).reverse();
  const roads = [
    [expressway, 26, 0, 'express'], [railway, 12, 1],
    [[...coastRoad, [-7400, -2350]], 24, 0, 'bay'],                                                                                // Sanya Bay Road along the beach
    [[[-7350, -2400], [-7500, -4200], [-7700, -6200], [-7500, -9050]], 22, 0, 'station'],                                               // Jiefang Road through Hexi to the station
    [[[-8200, -3500], [-10200, -5600], [-12600, -7600], ...access], 22, 0, 'airport'],                          // Yingbin Road to the airport
    [[[-6450, -1700], [-6100, -3000], [-5950, -4500], [-6300, -6400], [-7500, -9050]], 18, 0, 'east'],                               // Hedong's avenue north
    ...portLinks(lay),
    [landingRoad, 10, 0],
    [[[-4600, -700], [-4300, -2000], [-3300, -2950], [-1000, -3000], [2600, -2950], [5000, -3150], [6300, -2300], [9000, -2400], [10800, -1400]], 14, 0],   // over to Yalong Bay and Longpo
    [[[-1000, -3000], [-800, -6000], [1500, -6800], [3000, -9800]], 12, 0], [[[6300, -2300], [6600, -6000], [7300, -8450]], 12, 0],                                       // north to the expressway
    [[[-6050, -3600], [-3000, -3700]], 12, 0], [[[-7700, -6200], [-11000, -7000], [-14000, -8400]], 10, 0, 'market'], [[[-5950, -4500], [-1000, -4800]], 10, 0],
    [[[-6337, 700], [-7200, 1400], [-8200, 1900]], 8, 0],                                                                     // Luhuitou's road
    [[[-7396, -2780], [-6140, -2230]], 18, 0, 'civic'],        // civic bridge and the approaches to the market
    [[[-6600, -1590], [-6760, -1220], [-6960, -800], [-7300, -405], [-7570, 20], [-7540, 281]], 14, 0, 'waterfront'],
    [[[-6960, -800], [-6300, -585], [-5700, -575]], 12, 0, 'headland'],
    [[[-7300, -405], [-6860, -173], [-6555, 127], [-6730, 975]], 9, 0, 'terraces'],
    [[[-21400, -8520], [-20240, -8530], [-18100, -8280], [-16850, -7940], [-15640, -8050]], 11, 0, 'western'],
    [[[-18100, -8280], [-18400, -8820], [-18330, -9870], [-18500, -11300]], 13, 0, 'orchards'],
    [[[-13900, -7450], [-11600, -7655], [-9800, -7730], [-7650, -7130]], 14, 0, 'gardens'],
    [[[-7720, -5370], [-6120, -5260]], 12, 0, 'fork'],        // western crossing above the fork
  ];
  for (const [pts, w] of roads) R.band(pts, w + 16, BUSY);
  // The estuary and its two forks cut through the mainland. Keep a
  // waterfront strip clear of the ordinary city lots on both banks.
  const {river} = coast, estuary = river.main.centre;
  // Closed discs also protect the outside of bends, where two adjacent
  // rectangular bands leave a slender wedge between them.
  for (const arm of [river.main, river.east, river.west]) {
    const r = arm === river.main ? 202 : 151;
    for (const [x, z] of arm.centre)
      R.fill(Array.from({length: 16}, (_, i) => [x + r * Math.cos(i * Math.PI / 8), z + r * Math.sin(i * Math.PI / 8)]), WET);
  }
  // Only the paved surfaces of Phoenix Airport are low returns. Leave
  // its grass at the local terrain tone until the buildings resolve.
  R.band([at(-1850,0),at(1850,0)], 45, BUSY);
  R.band([at(-1650,-180),at(1650,-180)], 23, BUSY);

  const grades={}, litRoads=[];
  inRef(d, () => {
    yalongLandings(d);
    for (const [pts, w, rail, name] of roads) {
      let grade;
      if (!rail && w < 20 && pts.some(([x, z]) => x < -4000 && z < -1450))
        grade=avenue(d, pts, w, river, lamps);
      else roadRibbons(d, pts, w, rail);
      const lane=(grade ?? pts).map(([x,z,h=.093])=>[x-ox,z-oz,h]);
      if (name) grades[name]={width:w,points:lane.map(([x,z,h])=>[x,z,3.02+h])};
      if (!rail && (name || w>=12)) litRoads.push([lane,w]);
    }
  });

  // ---- the city. Hexi between Sanya Bay and the river, Hedong between the river and the hills, Dadonghai behind its
  // beach, the towers along Sanya Bay Road, the new town toward the airport, Phoenix town by the airport, Jiyang to the
  // north-east, the naval town north of the base, and villages through the valleys. Every building is fill.
  const city = draft(), town = draft(), resorts = draft({lights:lamps});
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
    // Lower terraces and small apartment buildings behind the fishing
    // harbour and around the headland, with gardens left on the ridges.
    [[[-6850, -1320], [-6170, -1140], [-6310, -486], [-6660, -231], [-7320, -530], [-7120, -975]], -.32, 119, [.16, .42, .24, .18], 7],
    [[[-7450, -478], [-7030, -260], [-6540, 115], [-6800, 832], [-7160, 564], [-7550, 236], [-7850, -33]], -.59, 115, [.13, .45, .3, .12], 8],
    // Behind the western shore and around the edge of the airport.
    [[[-21480, -8650], [-20250, -8860], [-19150, -8580], [-17450, -8500], [-16190, -8190], [-16460, -7600], [-17810, -7950], [-19380, -8180], [-21500, -8420]], -.16, 126, [.1, .36, .37, .17], 9],
    // Neighbourhoods along the northern avenues and the river forks.
    [[[-11350, -7130], [-10850, -8130], [-9660, -7930], [-8410, -7660], [-7640, -6810], [-8640, -6370], [-9420, -6710]], -.24, 127, [.14, .44, .29, .13], 10],
    [[[-6500, -4490], [-6800, -5810], [-6210, -6160], [-5590, -5610], [-5400, -4960], [-5910, -4550]], .51, 116, [.19, .41, .26, .14], 11],
    [[[-5340, -5090], [-5000, -5720], [-4260, -5890], [-3690, -5500], [-3670, -5050], [-4460, -5290]], .39, 118, [.12, .45, .29, .14], 12],
  ];
  for (const [poly] of districts) R.fill(poly, CITY);
  // Snapshot before later construction starts reusing BUSY for the
  // footprints of small objects, yards and individual trees.
  const returns = R.cells.map(c => c & WET ? 12 : c & BUSY ? 24 : c & CITY ? 225 : 128);
  R.fill([at(-2190,-875),at(2190,-875),at(2190,355),at(-2190,355)], BUSY);
  reserveLandings(R, BUSY);
  const townBulk = bulk(), fastTown = fast(town, townBulk);
  const navy = draft(), B = lay.base;
  // (the ground the air-defence battery at Yulin stands on is kept clear: country-places.js SAM_YULIN, scenes-sites.js)
  R.fill(Array.from({length: 16}, (_, i) => [SAM_YULIN[0] + 320 * Math.cos(i / 8 * Math.PI), SAM_YULIN[1] + 320 * Math.sin(i / 8 * Math.PI)]), BUSY);
  const depots = [[...add(B, [3400, -3700]), .2, 6], [5200, -1900, .3, 5]];
  for (const [x, z] of depots) R.fill([[x - 220, z - 140], [x + 220, z - 140], [x + 220, z + 140], [x - 220, z + 140]], BUSY);
  const highways = coastalBatches(d.flush(null, 3.02, weatheredWorks()));
  highways.traverse(o => { if (o.geometry) o.geometry.userData.shared = true; });
  // The causeway arrives with the hotels on a later pass. Reserve
  // the junction now, before the row of trees and street furniture.
  const islandLanding = [-7600, -2325];
  d.claim(...here(islandLanding), 39, 39, 3);
  const posts=[];
  const paved=keepOf(HILL | SCENE | WET,CELL);
  const clear=(x,z)=>paved(x,z) && !d.taken(x,z,.23);
  for (const [lane,width] of litRoads)
    vergeLights(posts,lamps,lane,width,clear,{base:3.02,floor:.093});
  for (const [x,z] of posts) d.claim(x,z,.54,.54,.54);
  const plan = {lay, ox, oz, specs, returns, river, highways, lights, strands, roads: cityRoutes(grades), trips: [],
    outputs: [onAttach(avenueLights, posts)], done: false, heightAt: null};
  // what a stage adds: a works draft or a mesh, built once and shared by every scene that draws the place
  const emit = o => { coastalBatches(o); o.traverse(m => { if (m.geometry) m.geometry.userData.shared = true; }); plan.outputs.push(o); };
  plan.work = (function* () {
    const streetTrees = [];
    // the city, district by district
    // (each district shows as soon as it is laid: the paved ground under it is never long bare)
    for (const [poly, yaw, block, mix, seed] of districts) {
      const B = bulk(1 << 17);
      const low = seed > 6 ? {high: [9, 17], floors: [3, 6]} : {};
      inRef(city, () => zone(fast(city, B), poly, {
        streetTrees, yaw, block, seed, keep: urban, mix, lights: lamps, ...low,
      }));
      const m = B.mesh('city');
      m.material = cityFinish(); m.position.y = 3.02;
      emit(m);
      yield;
    }
    emit(city.flush(null, 3.02, weatheredWorks()));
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
    { const m = townBulk.mesh('towns'); m.material = cityFinish(); m.position.y = 3.02; emit(m); emit(town.flush(null, 3.02, weatheredWorks())); }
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
    for (let k = 0; k < 5; k++) {
      const [x, z] = at(.604 + k * .074);
      sail(resorts, x + uz * 34, z - ux * 34, yaw + Math.PI / 2, 140 + 40 * hash(k, 5), k);
    }
    for (let k = 0; k < 6; k++) {
      const [x, z] = at(.12 + k * .075);
      resorts.in(x + uz * 79, z - ux * 79, yaw, () => seafrontHotel(resorts, k), .18);
    }
    const garden=islandGardens(resorts,at,len,yaw,gardenPalms,lights);
    plan.islandWalks=garden.walks;
    emit(garden.water);
    plan.outputs.push(onAttach(flowerBeds, garden.beds),
      onAttach(residentialCars, garden.parked, 3.02 + ISLAND_RISE - .071, 2400));
    const shoreSide = [-uz, ux];
    resorts.in(...add(at(.3), [shoreSide[0] * 60, shoreSide[1] * 60]), yaw, () => passengerHall(resorts), .23);
    cruise(resorts, ...add(at(.42), [shoreSide[0] * 200, shoreSide[1] * 200]), yaw);
    const bridge = [phoenixN, islandLanding];
    const grade = islandBridge(resorts, ...bridge, lamps);
    const access=[here(phoenixN),len,yaw,here(bridge[1]),grade];
    plan.trips.push(...passengerTrips(...access));
    plan.islandRoads=islandRoutes(...access);
  });
    emit(resorts.flush(null, 3.02, weatheredWorks()));
    yield;
  // ---- the port at the river's mouth: the ferry and container berths on the Luhuitou side, the fishing harbour up the
  // river with its fleet rafted at the quays, the tank farm and the power station north of it
  const port = draft({lights:lamps});
  const market = {boats:[], roads:[], walks:[]};
  portFronts(port,lamps);
  inRef(port, () => {
    riverWalk(port, river.main, gardenPalms, market);
    // the port's quay on the Hedong bank just inside the mouth, its cranes, sheds and boxes; two ferries at the quay
    const reach = estuary.slice(0, Math.ceil(estuary.length * .45)), quay = beside(reach, 118), [q0, q1] = [quay[0], quay[quay.length - 1]];
    const qa = Math.atan2(-(q1[1] - q0[1]), q1[0] - q0[0]);
    port.in(...pointOn(quay, .5), qa, () => freightQuay(port, lamps));
    plan.trips.push(...freightTrips(here(pointOn(quay,.5)),qa));
    for (const [i,t] of [.25, .7].entries()) {
      const [x,z] = beside([pointOn(reach, t - .05), pointOn(reach, t + .05)], 70)[0];
      passengerLanding(port, x, z, qa);
      plan.trips.push(...landingTrips(here([x,z]),qa,i));
    }
    port.tankFarm(-5260, -4270, 3, 2, 12, 14); port.road([[-5450, -4260], [-5950, -4500]], 8);
    // a gas-fired power station: turbine halls, stacks, the switchyard
    port.shed(-4570, -4880, 110, 40, 22, {roof: P.roofGrey, seed: 21}); for (let i = 0; i < 2; i++) port.cyl(-4510 + i * 24, -4920, 3, 60, P.hot); port.plate(-4570, -4740, 140, 80, P.gravel, .05);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) port.pole(-4620 + i * 20, -4720 + j * 22, .3, 14, P.galv);
    for (const x of [-4510, -4486]) port.bulb(x, -4920, 'red', 1.3, 60.16);
    port.lamps(-4644, -4849, -4478, -4849, 5);
    port.lamps(-4644, -4786, -4478, -4786, 4);
    port.lamps(-5285, -4291, -5149, -4291, 4);
    // The ice plants sit across the service road from the rafted boats.
    for (const s of [-1, 1]) {
      const bank = beside(estuary.slice(29, 59), s * 169);
      for (let k = 0; k < 8; k++) {
        const t = (k + .5) / 8, [x, z] = pointOn(bank, t);
        const [a, b] = pointOn(bank, t + .027);
        const yaw = Math.atan2(z - b, a - x);
        port.in(x, z, yaw, () => iceStore(port,s,k));
      }
    }
  });
    emit(port.flush(null, 3.02, weatheredWorks()));
    plan.outputs.push(onAttach(marketFittings, market.boats));
    plan.market=market;
    yield;
  // ---- the airport: runway 08/26 with its taxiway and links, the apron and terminal on the north side, the tower,
  // the cargo sheds and the fuel farm; airliners at the gates
  const airport = draft({lights:lamps}), planes = [];
  airport.in(...here(field),turn,() => phoenixAirport(airport,lights,lamps,at,planes));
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
    navy.fence([[-756, -446], [-756, -558], [756, -558], [756, -446]], 2.8);
    for (const x of [-756, 756]) navy.fence([[x, -434], [x, -402]], 2.8);
    navy.road([[0, -440], [0, -406]], 7);
  }));
    const stands=planes.map(([u,v,k]) => {
      const [x,z] = here(at(u,v));
      return {kind:['airlinerBlue','airlinerYellow','airlinerRed','commuter'][k],x,z,heading:76-90};
    });
    rampContacts(airport,stands,.08);
    emit(airport.flush(null, 3.02, weatheredWorks())); emit(navy.flush(null, 3.02));
    emit(rampMesh(stands,3.1));
    yield;
  // ---- the farmed valleys: paddies, vegetable plots, orchards of mango and betel palm, fallow, worked in plots on the
  // valley floors between the villages; shrimp ponds on the low coast north of Haitang Bay and west of the airport. Fill.
  const farmhouse = bulk(1 << 16);
  for (const beach of Object.values(coast.beaches)) R.band(beach, 630, FRINGE);
  const allowed = (x, z) => {
    const c = R.at(x, z);
    if (!(c & ON) || c & (SCENE | HILL | WET | BUSY | CITY | FRINGE) || onField(x, z)) return false;
    return !town.taken(x - ox, z - oz, 12) && !navy.taken(x - ox, z - oz, 12);
  };
  for (let band = BX0; band < BX1; band += 7000) {
    plantValley({bounds: SANYA_BOX, origin: lay.origin, band, allowed, farmhouse, emit});
    yield;
  }
  if (farmhouse.count) {
    const m = farmhouse.mesh('farm buildings');
    m.position.y = 3.02; m.material = weatheredWorks(); emit(m);
  }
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
  const plantAt = (x, z, r, palm = false, byRoad = false) => { if (flat(x, z) && !(R.at(x, z) & BUSY && !palm && !byRoad && hash(Math.round(x), Math.round(z)) < .7) && free(x, z, byRoad ? 1.5 : r * .8)) trees.push({x: x - ox, z: z - oz, y: 3.02, r, palm, near: byRoad && hash(x,z) < .08}); };
  const tr = random('country/SANYA/trees');
  // woods and orchards through the valleys and round the villages, thinning toward the city
  for (let i = 0; i < 3000; i++) { if (i % 1000 === 999) yield; const x = BX0 + tr() * (BX1 - BX0), z = BZ0 + tr() * (BZ1 - BZ0); if (!flat(x, z) || R.at(x, z) & CITY) continue;
    const clump = 2 + Math.floor(tr() * 5); for (let k = 0; k < clump; k++) plantAt(x + (tr() - .5) * 40, z + (tr() - .5) * 40, 3 + tr() * 3.5); }
  // shade trees along the avenues
  for (const [pts, w, rail] of roads) if (!rail && w >= 14) for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / 22);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const f = (i + .5) / n, off = s * (w / 2 + 4); plantAt(ax + (bx - ax) * f - (bz - az) / l * off, az + (bz - az) * f + (bx - ax) / l * off, 2.6 + hash(i, k) * 1.5, false, true); } }
  // coconut palms in a belt behind the beaches, and through the hotel gardens
  for (const [x, z] of gardenPalms) { const [sx, sz] = here([x, z]); if ((R.at(x, z) & ON) && !resorts.taken(sx, sz, 3) && !d.taken(sx,sz,2)) trees.push({x: sx, z: sz, y: 3.05, r: 3, palm: true}); }
  for (const beach of [coast.beaches.yalong, coast.beaches.dadonghai, coast.beaches.bay, coast.beaches.haitang]) for (let k = 1; k < beach.length; k++) {
    const [ax, az] = beach[k - 1], [bx, bz] = beach[k], l = Math.hypot(bx - ax, bz - az) || 1, nx = (bz - az) / l, nz = -(bx - ax) / l, side = R.at(ax + nx * 60, az + nz * 60) & ON ? 1 : -1;
    for (let i = 0; i < 4; i++) { const f = tr(), off = 32 + tr() * 70; plantAt(ax + (bx - ax) * f + side * nx * off, az + (bz - az) * f + side * nz * off, 3, true); }
  }
    // A planted avenue can cross another road. Leave a gap in that
    // row at every intersection as well as at the ends of the bridges.
    const beach=beachPlan(strands,plan.heightAt,(x,z,r)=>free(x+ox,z+oz,r));
    plan.outputs.push(onAttach(beachStones, beach.rock));
    const groves=trees.concat(streetTrees.filter(t=>!d.taken(t.x,t.z,1.9)),beach.palms);
    // Cloning an instanced grove would drop its culling callback and
    // alias the original scene's atlas lifetime.
    plan.outputs.push(onAttach(avenueTrees, groves));
    yield;
    const fishing = fishingFleet(R, ox, oz);
    emit(fleetMesh(fishing));
    plan.outputs.push(onAttach(bayReflections, fishing));
    // on the hills, now that they stand (this view supplies the height of its ground)
    const ground = {heightAt: plan.heightAt};
  const high = draft();
  for (const [x, z, domes, mast] of tops) { const [sx, sz] = here([x, z]), y = ground.heightAt(sx, sz); if (y > 20) high.in(sx, sz, 0, () => { hilltop(high, 0, 0, domes + 3, {domes, mast}); }, y - 3.02); }
  for (const [x, z, yaw, seed] of batteries) { const [sx, sz] = here([x, z]); if (R.at(x, z) & ON && !(R.at(x, z) & SCENE)) high.in(sx, sz, 0, () => battery(high, 0, 0, yaw, seed), Math.max(0, ground.heightAt(sx, sz) - 3.02)); }
  for (const [x, z, a, b] of quarries) { const [sx, sz] = here([x, z]), y = ground.heightAt(sx, sz); if (y > 10) high.in(sx, sz, .3, () => { for (let k = 0; k < 4; k++) high.taper(0, -k * 14, a - k * 30, b - k * 26, 6, QUARRY, -k * 6 + 1, 0, .9, .9); }, y - 3.02 - 18); }
    emit(high.flush(null, 3.02));
  })();
  plans.set(lay.key, plan);
  if (plans.size > 2) plans.delete(plans.keys().next().value);
  return plan;
}
// One slice of the place's work (or all of it), shared by every scene that draws it.
function advance(plan, heightAt, all = false) {
  if (plan.done) return;
  // The height query holds the source scene's land meshes. Borrow it for
  // this slice only, since a different view may finish the same layout.
  plan.heightAt = heightAt;
  try {
    do {
      if (plan.work.next().done) {
        plan.done = true;
        plan.work = null;
      }
    } while (all && !plan.done);
  } finally {
    plan.heightAt = null;
  }
}

// `place` is its entry in country-places.js countryPlaces(); `world` the exercise (which of the scenes at Yulin stand,
// and the sun's hour for the lamps).
export function buildCountryScene(place, world = null) {
  if (place.country === 'SUBIC') return buildSubicScene(place, world, {lightsOf, lightMesh});
  if (place.country === 'OLONGAPO') return buildOlongapoScene(place, world, {bulk, lightsOf, lightMesh});
  const group = new THREE.Group();
  group.name = place.key;
  const lay = layoutOf(world), plan = planOf(lay), {ox, oz, lights} = plan, here = ([x, z]) => [x - ox, z - oz];
  // With no requirement at the base in the exercise the place lays the base itself (below). It is finished first, on its
  // own: finishing ground takes every record noted so far, so it must come before the place notes any of its own.
  let base;
  if (!lay.main) {
    base = new THREE.Group(); base.name = 'Yulin Naval Base';
    eastBase(base, random('yulin/east'), STANDS.SORTIE.point); finishGround(base, 4200);
    base.position.set(lay.harbour[0] - ox, 0, lay.harbour[1] - oz); group.add(base);
  }
  // (no sea of its own, and so no chart: the world's sea reads the place's coast from its mainland (world-ground.js) and
  // the scenes at Yulin keep their own charts of their own water, as they would without the place)
  // The mainland, with the ground of the scenes at Yulin cut out of it. Within their ground the place's chart of the
  // water is not the one the sea reads: a scene's own point is always nearer a picture of its ground than the place's
  // is, so the sea there reads the scene's chart first and the place's beyond it.
  for (const [points, options] of plan.specs)
    land(group,points,options.kind==='sand' ? {...options,surface:drySand(points)} : options);
  finishGround(group, 0);
  // The next bay lies just beyond the eastern edge. Let the regional
  // coastline resume there instead of extending the scene's sea to 100 km.
  group.userData.ground.coastReach = 6500;
  // Where the survey is drawn the real city, roads, shore and hills stand in place of all of this (world-ground.js leaveCountry).
  group.userData.ground.whole = true;
  const mainland = group.userData.ground.lands.find(l=>l.mainland).mesh;
  tagBeaches(mainland.geometry, plan.strands);
  const districtMap = districtReturns(mainland.material, plan);
  const {heightAt} = group.userData.ground;
  const estuary = riverSheet(plan.river, here);
  group.add(estuary, plan.highways.clone());
  // the lamps: one cloud, laid again as the work adds to it; the night it is lit by is the scene's own
  const night = {value: 0}, lit = {night, group: null};
  let lampCount = -1, shown = 0, spill = null;
  const attach = () => {
    for (; shown < plan.outputs.length; shown++) {
      const item=plan.outputs[shown];
      if (typeof item === 'function') item(group);
      else group.add(item.clone());
    }
    if (lights.lamps.length !== lampCount) {
      if (lit.group) {
        group.remove(lit.group);
        lit.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      }
      lit.group = lightMesh({...lights, pools: []}, night);
      lit.group.position.x = -ox;
      lit.group.position.z = -oz;
      group.add(lit.group);
      lampCount = lights.lamps.length;
    }
    if (!plan.done || spill) return;
    // The lights are recorded in province coordinates. Install their map
    // once all the streets and facades are present, in this copy's frame.
    const lamps = lights.lamps.map((v,i) => i%7 === 0 ? v-ox : i%7 === 2 ? v-oz : v);
    const pools = lights.pools.map(([x,z,...rest]) => [x-ox, z-oz, ...rest]);
    const include = o => ['wf-city-fronts', 'wf-weathered-works'].includes(o.material.customProgramCacheKey());
    spill = districtGlow(group, {lamps,pools}, night, 3.02, {include,scale:.61});
    // This scene can be drawn over many frames during construction.
    for (const land of group.userData.ground.lands) land.mesh.material.needsUpdate = true;
    spill.prepare();
  };
  // Cars, passengers and ferry staff run only in the patch of
  // road visible in this picture. Wait for the island's own pass
  // before putting any traffic on the bridge or the terminal loop.
  const traffic=townLife(group,{roads:plan.roads,highDetail:12,capacity:64});
  let island=null, market=null;
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  const before = group.userData.animate, life = harbourLife(group, plan.trips);
  group.userData.animate = (t, observed) => {
    if (group.userData.yielding) return;
    before?.(t, observed);
    if (base) base.userData.animate(t,localObservation(observed,base.position.x,base.position.z,4050));
    life.update(t, observed);
    traffic.update(t,observed);
    if (plan.islandRoads && !island)
      island=townLife(group,{roads:plan.islandRoads,walks:plan.islandWalks,highDetail:8,capacity:24});
    island?.update(t,observed);
    if(plan.market && !market) {
      const root=new THREE.Group();
      root.name='riverside market';
      group.add(root);
      market=townLife(root,{roads:plan.market.roads,walks:plan.market.walks,highDetail:6,capacity:44});
    }
    market?.update(t,observed);
    estuary.userData.t = t;
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (3 - sun) / 9));
    lit.night.value = k * k * (3 - 2 * k);
    spill?.prepare();
  };
  if (countryBuild.sync) advance(plan, heightAt, true);
  attach();
  group.userData.animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    // (one slice of the work each time the scene is drawn, until it is done)
    animate(t, observed) { if (group.userData.yielding) return; if (!plan.done) advance(plan, heightAt); if (shown < plan.outputs.length || (plan.done && !spill)) attach(); group.userData.animate?.(t, observed); },
    get pending() { return !spill && !group.userData.yielding; },
    finish() { advance(plan, heightAt, true); attach(); },
    dispose() {
      districtMap.dispose();
      base?.userData.disposeTraffic();
      life.dispose();
      traffic.dispose();
      island?.dispose();
      market?.dispose();
      spill?.dispose();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared && o.geometry.type !== 'BoxGeometry') o.geometry.dispose();
        if (o.material?.isShaderMaterial && !o.material.userData.releaseWithGeometry) o.material.dispose();
      });
    }};
}
export const _test = {planOf, layoutOf, portLinks, within};
// (the kit the other places are built with: scenes-sites.js)
export {bulk, fast, houses, lightsOf, lightMesh, fleetMesh, groveMesh};

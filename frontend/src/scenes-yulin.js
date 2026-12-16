// Yulin Naval Base, Hainan: the east pier, the basin and harbour mouth, and the submarine piers.
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
// The base lies on a forested coast inside a bay closed by two rubble breakwaters. Its east pier is a broad wharf built out from the
// shore, the hulls lying along its southern face with the staging hardstand behind them; the stores, workshops and barracks stand
// inland of it. The first two scenes are the same ground at two scales, so both are laid out by one function.
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {random, rounded, sea, land, rect, dress, raised, shelf, blob, shallows, grid} from './target-ground.js';
import {draft, inset, paint, hash, P} from './target-works.js';
import {company} from './scenes-sea.js';

const WHITE = 0xe9eae4, YELLOW = 0xd8a820, FOREST = 0x6b7559;
const slab = {sar: .22, ir: .56}, white = paint(WHITE, slab), yellow = paint(YELLOW, slab);
const rgb = (color, sar = .85, ir = .58) => ({color, sar, ir});
// A natural shore through a few control points: a smooth curve, then the small bays and points every real coast has.
// The wander is a fixed function of the distance along the shore, so the coast is the same coast in every variant and at every scale.
export function shore(points, rough = 10, seed = 1, step = 50) {
  const out = []; let s = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], e = points[Math.min(points.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n, at = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
      const slope = k => .5 * ((c[k] - a[k]) + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t + 3 * (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t), dx = slope(0), dz = slope(1), l = Math.hypot(dx, dz) || 1;
      const off = (i === 0 && j === 0 ? 0 : rough) * (Math.sin(s / 97 + seed) + .5 * Math.sin(s / 41 + seed * 2.3) + .3 * Math.sin(s / 17 + seed * 5.1));
      out.push([at(0) - dz / l * off, at(1) + dx / l * off]);
      s += Math.hypot(c[0] - b[0], c[1] - b[1]) / n;
    }
  }
  out.push(points[points.length - 1]);
  return out;
}
const within = (poly, x, z) => { let inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; } return inside; };
const shift = (points, dz) => points.map(([x, z]) => [x, z + dz]);
// A strip of ground `w` wide along a centreline, with a rounded end: a breakwater, a causeway.
function strip(line, w, head = true) {
  const left = [], right = [];
  line.forEach(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
    left.push([x + nx * w / 2, z + nz * w / 2]); right.unshift([x - nx * w / 2, z - nz * w / 2]); });
  if (!head) return [...left, ...right];
  const [x, z] = line[line.length - 1], [px, pz] = line[line.length - 2], a = Math.atan2(z - pz, x - px), cap = [];
  for (let i = 1; i < 8; i++) { const t = a + Math.PI / 2 - i / 8 * Math.PI; cap.push([x + Math.cos(t) * w * .62, z + Math.sin(t) * w * .62]); }
  return [...left, ...cap, ...right];
}

// ---------------------------------------------------------------------- the east pier and the base behind it
const QUAY = -196, BERTHS = [-405, -135, 135, 405], DECK = 4.2, YARD = 3.15, FAR = 3000;
// Laid out with the quay face at z = QUAY; `oz` moves the whole base north for the wider harbour scene.
// `alongside` says which berths have a hull at them (a brow is only rigged to a ship; a number is where the
// after brow stands, in metres from amidships, for a hull too short for the usual one); `extra` draws on the water in scene coordinates.
export function eastBase(g, rnd, oz, {alongside = [], trees = 150, far = false, extra} = {}) {
  const coast = shore([[FAR, 1480], [2350, 1430], [2020, 1310], [1850, 1160], [1800, 1000], [1870, 700], [1830, 380], [1640, 100], [1380, -150], [1100, -280], [900, -326], [770, -336],
    [640, -338], [-640, -338], [-760, -332], [-950, -300], [-1200, -200], [-1480, 20], [-1700, 330], [-1800, 700], [-1760, 1000], [-1810, 1165], [-2000, 1330], [-2300, 1440], [-FAR, 1500]], 9, 2);
  const ground = shift([[-FAR, -2600], [FAR, -2600], ...coast], oz), yard = rect(-790, -900 + oz, 905, -342 + oz);
  land(g, ground, {color: FOREST, kind: 'scrub', edge: 'beach', mainland: true});
  { const hr = random('yulin/hills'); for (const [x, z, rx, rz, relief] of [[-1750, -1750, 950, 620, 80], [0, -1950, 1100, 560, 110], [1750, -1800, 950, 640, 90]]) land(g, rounded(blob(x, z + oz, rx, rz, hr, 14, .22)), {h: 3.02, color: FOREST, kind: 'scrub', relief}); }
  shelf(g, -1500, -330 + oz, -700, -190 + oz); shelf(g, 800, -330 + oz, 1500, -180 + oz);
  // Patchy blue-green water on the open flanks of the bay, grey water at the quay.
  for (const [x, z, rx, rz] of [[-1550, 460, 330, 375], [-1310, 95, 330, 200], [1560, 240, 295, 210], [1680, 740, 265, 365]]) {
    shallows(g, x, z + oz, rx, rz, 0x368787, .5, {depth: 7, reef: true});
  }
  land(g, yard, {h: YARD, color: 0x8f8f86, sar: .22, kind: 'concrete', edge: 'none'});
  land(g, rect(-640, -520 + oz, 640, QUAY + oz), {h: DECK, color: C.concrete, sar: .22, kind: 'concrete', edge: 'wall'});
  land(g, rect(706, -350 + oz, 744, 270 + oz), {h: 3.6, color: 0x8d8e8a, sar: .22, kind: 'concrete', edge: 'wall'});
  // two rubble breakwaters close the bay and leave a mouth of 580 m between their heads
  const arms = [[[-1870, 1150], [-1500, 1165], [-1000, 1150], [-290, 1092]], [[1900, 1140], [1500, 1120], [1000, 1100], [290, 1052]]];
  for (const arm of arms) land(g, shift(strip(arm, 36), oz), {h: 4.6, color: 0x6e6b63, sar: .55, kind: 'rock', edge: 'riprap'});
  const d = draft();
  // ---- the wharf: its quay face, crane track, berth marks, lighting, and the marshalling lanes of the hardstand
  d.in(0, oz, 0, () => {
    d.claim(0, -358, 1290, 330, 0);
    d.quay(-640, QUAY, 640, QUAY, {drop: DECK}); d.quay(-640, -338, -640, QUAY, {drop: DECK, fenders: false}); d.quay(640, QUAY, 640, -338, {drop: DECK, fenders: false});
    for (let x = -630; x < 640; x += 10) d.plate(x, -358, .16, 324, P.joint, .04); for (let z = -510; z < QUAY; z += 10) d.plate(0, z, 1280, .16, P.joint, .04);
    d.rails(-628, QUAY - 9, 628, QUAY - 9); d.line(-636, QUAY - 44, 636, QUAY - 44, .3, white, .06, 6, 6);
    [-270, 0, 270].forEach((x, i) => { d.portalCrane(x, QUAY - 9, {slew: i === 1 ? Math.PI : 0, paintOf: i === 1 ? P.crane : P.crane}); d.stain('grime', x, QUAY - 9, 60, 13); });
    for (const x of [-540, -270, 0, 270, 540]) { d.line(x, QUAY - 3.2, x, QUAY - 20, .6, yellow, .06); d.line(x - 5, QUAY - 20, x + 5, QUAY - 20, .6, yellow, .06); }
    BERTHS.forEach((x, i) => { d.figures(String(i + 1), x, QUAY - 27, 8, white, .06); d.plate(x + 100, QUAY - 20, 3, 2, P.galv, .06); d.box(x + 100, QUAY - 20, 2.2, 1.2, 1.5, P.galv); d.box(x - 100, QUAY - 20, 2.2, 1.2, 1.5, P.galv);
      if (alongside[i]) { d.brow(x + 30, QUAY - 1.5, 10.3, 2.3, -Math.PI / 2); d.brow(x + (alongside[i] === true ? -64 : alongside[i]), QUAY - 1.5, 10.3, 2.3, -Math.PI / 2); } });
    for (let x = -525; x <= 525; x += 150) d.mast(x, QUAY - 36, 28); for (let x = -600; x <= 600; x += 240) d.mast(x, -513, 28);
    // marshalling lanes, numbered at their heads: paint, present whatever is drawn up on them
    for (const [x0, x1, lanes, pitch, z0] of [[-562, -246, 5, 14, -477], [-210, 190, 5, 14, -477], [214, 380, 4, 16, -478]]) for (let i = 0; i < lanes; i++) {
      d.line(x0, z0 + i * pitch, x1, z0 + i * pitch, .25, white, .06); if (i < lanes - 1) { d.figures(String(i + 1), x0 + 6, z0 + (i + .5) * pitch, 4, white, .06, Math.PI / 2); d.stain('rubber', (x0 + x1) / 2, z0 + (i + .5) * pitch, x1 - x0 - 20, 5, 0, false, .03); } }
    d.line(-562, -410, 380, -410, .4, yellow, .06, 3, 3); d.line(-562, -340, 600, -340, .25, yellow, .06);
    for (const x of [-200, 300]) { d.line(x - 6, -518, x - 6, -350, .25, white, .06, 4, 4); d.line(x + 6, -518, x + 6, -350, .25, white, .06, 4, 4); d.stain('rubber', x, -430, 9, 170, 0, false, .03); }
    for (let i = 0; i < 44; i++) d.stain(["grime", "oil", "scuff", "grime"][i % 4], -620 + 1240 * hash(i, 11), -505 + 290 * hash(i, 12), 5 + 14 * hash(i, 13), 4 + 9 * hash(i, 14), hash(i, 15) * 3, true);
    d.containers(491, -293, 12, 3, 2, {seed: 7}); d.stain('grime', 491, -293, 170, 22);
    d.block(20, -507, 56, 11, 2, {seed: 3}); d.shed(452, -506, 26, 12, 5, {style: 'flat', seed: 4}); d.shed(-604, -503, 30, 16, 6.5, {roof: P.roofGrey, doors: 2, seed: 5});
    for (const [a, b] of [[-640, -210], [-190, 290], [310, 640]]) d.fence([[a, -519.5], [b, -519.5]], 2.6);
    for (const x of [-200, 300]) { d.box(x - 13, -516, 4, 4, 3, P.cream); d.plate(x - 13, -516, 4.6, 4.6, P.roofFlat, 3.02); }
  }, DECK);
  // ---- afloat at the quay: steel camels that hold a big hull off, and pneumatic fenders
  d.in(0, oz, 0, () => { for (const x of BERTHS) { for (const o of [-58, 58]) d.camel(x + o, QUAY + 4.5, 15, 6.2); for (const o of [-104, 0, 104]) d.fender(x + o, QUAY + 2.3); } });
  // ---- the fuel pier east of the wharf: pipe trunk down its spine, hose gantries, bollards, lights
  d.in(0, oz, 0, () => {
    d.claim(725, -40, 44, 630, 0);
    d.quay(706, -336, 706, 268, {drop: 3.6}); d.quay(744, 268, 744, -336, {drop: 3.6}); d.quay(706, 270, 744, 270, {drop: 3.6, fenders: false});
    d.box(719, -36, .7, 590, .7, P.pipe, .3); d.box(721, -36, .5, 590, .5, rgb(0x7f878c, .9, .55), .3); d.line(731, -330, 731, 262, .2, yellow, .06, 3, 3);
    for (let z = -260; z < 260; z += 130) { d.box(725, z, 30, 1, 1, P.steel, 6); for (const x of [711, 739]) d.box(x, z, 1, 1, 6, P.steel); d.box(719.6, z + 4, 4, 3, 2.2, P.galv); }
    d.lamps(713, -320, 713, 250, 12); d.shed(733, -322, 10, 14, 4, {style: 'flat', seed: 8}); d.box(725, 258, 6, 6, 1, P.kerb); d.pole(725, 258, .2, 9, P.white, 1); d.cyl(725, 258, .6, 1, P.green, 10);
  }, 3.6);
  // ---- the breakwaters: a concrete crest road with a wave wall to seaward, and a light on each head (red to port entering)
  d.in(0, oz, 0, () => arms.forEach((arm, side) => {
    d.path(arm, 8, P.kerb, .05); d.wall(arm.map(([x, z]) => [x, z + 6]), 1.4, 1, P.concrete);
    const [hx, hz] = arm[arm.length - 1]; d.light(hx, hz, side ? P.green : P.red);
  }), 4.6);
  // ---- inland: the coast road, the stores sheds behind the wharf, then workshops, transport, headquarters and barracks
  d.in(0, oz, 0, () => {
    d.road([[-FAR, -555], [FAR, -555]], 9); d.road([[-780, -720], [900, -720]], 7); d.road([[-780, -886], [900, -886]], 6);
    for (const [x, a, b] of [[-200, -520, -886], [300, -520, -886], [-700, -555, -886], [600, -555, -886], [725, -350, -555], [870, -555, -886]]) d.road([[x, a], [x, b]], x === 725 ? 6 : 7);
    d.shed(-430, -640, 150, 50, 13, {roof: P.roofBlue, doors: 5, seed: 11, apron: 16}); d.shed(-230, -640, 150, 50, 13, {roof: P.roofBlue, doors: 5, seed: 12, apron: 16});
    d.shed(-20, -650, 180, 60, 14, {roof: P.roofGrey, style: 'vault', doors: 6, seed: 13, apron: 16}); d.shed(240, -640, 150, 50, 13, {roof: P.roofBlue, doors: 5, seed: 14, apron: 16});
    d.shed(470, -640, 110, 70, 13, {roof: P.roofGreen, doors: 4, seed: 15, apron: 14});
    for (const [x, z, c, b] of [[-520, -598, 0x5b6148, true], [-340, -596, 0x7c8a90, false], [-110, -600, 0x7c8a90, true], [205, -597, 0x5b6148, false], [520, -594, 0x7c8a90, true]]) d.lorry(x, z, .1, c, b);
    d.containers(660, -610, 3, 4, 2, {seed: 21, yaw: Math.PI / 2});
    // power house and the fuel farm that feeds the pier
    d.shed(690, -660, 44, 24, 10, {roof: P.roofGrey, doors: 2, seed: 16}); for (let i = 0; i < 3; i++) d.cyl(676 + i * 12, -644, .9, 7, P.hot, 10);
    d.tankFarm(808, -450, 2, 2, 11, 13); d.box(748, -420, 50, .6, .6, P.pipe, .4); d.box(724, -385, .6, 70, .6, P.pipe, .4);
    d.tankFarm(800, -640, 3, 1, 7, 9, {yaw: Math.PI / 2});
    // barracks in ranks round the parade ground and its running track
    for (const x of [-642, -546]) for (const z of [-758, -790, -822, -854]) { d.block(x, z, 80, 13, 5, {hip: true, roof: P.roofRed, seed: Math.round(x - z)}); d.plate(x, z + 14, 78, 9, P.lawn, .04); }
    d.plate(-384, -802, 150, 96, P.fresh, .04); d.plate(-384, -802, 74, 44, P.lawn, .06);
    for (const s of [-1, 1]) { d.line(-421, -802 + s * 27, -347, -802 + s * 27, 8, P.track, .07); d.arc(-384 + s * 37, -802, 27, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, 8, P.track, .07, 12); }
    d.court(-282, -762); d.court(-282, -786); d.pole(-384, -748, .18, 16, P.white); d.plate(-384, -748, 8, 6, P.kerb, .08);
    // headquarters: a main block and two wings round a forecourt
    d.block(-70, -800, 110, 18, 5, {seed: 31}); for (const s of [-1, 1]) d.block(-70 + s * 47, -766, 46, 16, 4, {seed: 33 + s, yaw: Math.PI / 2});
    d.carPark(-70, -752, 22, 1, {seed: 6, fill: .55}); d.plate(-70, -772, 70, 26, P.lawn, .04); d.carPark(150, -745, 18, 2, {seed: 7, fill: .5});
    d.shed(130, -800, 92, 36, 10, {roof: P.roofBlue, doors: 5, seed: 35, apron: 12}); d.shed(130, -852, 92, 30, 9, {roof: P.roofGrey, doors: 5, seed: 36, apron: 10}); d.shed(232, -826, 30, 60, 8, {roof: P.roofBlue, seed: 37});
    // motor transport: garages round a yard; the lorries are out on tasks, a few stand at the doors
    d.shed(450, -765, 130, 26, 7.5, {roof: P.roofGrey, doors: 12, seed: 38, apron: 12}); d.shed(450, -850, 130, 26, 7.5, {roof: P.roofGrey, doors: 12, seed: 39, apron: 12, yaw: Math.PI}); d.plate(450, -808, 140, 54, P.concrete, .04);
    d.stain('oil', 450, -808, 120, 40, 0, true); for (const [x, z, a] of [[402, -792, .2], [470, -818, 1.4], [512, -800, -.3]]) d.lorry(x, z, a, 0x5b6148, false);
    d.block(735, -790, 90, 16, 4, {seed: 41, yaw: Math.PI / 2}); d.shed(800, -800, 40, 60, 8, {roof: P.roofRed, style: 'hip', seed: 42}); d.carPark(660, -800, 14, 2, {seed: 8, yaw: Math.PI / 2, fill: .4});
    d.fence([[-788, -340], [-788, -898], [903, -898], [903, -340]], 2.8); for (const [x, z] of [[-776, -566], [892, -566], [-190, -528], [310, -528]]) { d.box(x, z, 5, 5, 3.2, P.cream); d.plate(x, z, 5.6, 5.6, P.roofRed, 3.22); }
    d.lamps(-760, -561, 880, -561, 34);
  }, YARD);
  if (extra) d.in(0, 0, 0, () => extra(d));
  d.build(g);
  const open = (x, z) => within(ground, x - 16, z) && within(ground, x + 16, z) && within(ground, x, z + 22) && !within(yard, x, z) && !d.taken(x, z, 8);
  dress(g, rnd, -1500, -1300 + oz, 1500, -180 + oz, {trees, huts: 0, keep: open});
  if (far) for (const [x0, z0, x1, z1, n] of [[-2100, -1600, -1500, 1300, 46], [1500, -1600, 2100, 1300, 46], [-2100, -1900, 2100, -1300, 50]]) dress(g, rnd, x0, z0 + oz, x1, z1 + oz, {trees: n, huts: 0, keep: open});
  return d;
}

export const yulin = {
  // ------------------------------------------------------------------ Yulin, east pier
  AMPHIB(g, v, ccd, rnd) {
    sea(g, 2400, 0x245164);
    const fleet = {true: ['lhd', 'lhd', 'lhd', 'lhd'], benign: ['roro', 'roro', 'hospital', 'roro'], different: ['minelayer', 'auxiliary', 'minelayer', 'auxiliary']}[v];
    // the minelayer and the ammunition ship end about 60 m abaft amidships: their after brow stands further forward
    eastBase(g, rnd, 0, {alongside: fleet.map(kind => ({minelayer: -45, auxiliary: -45}[kind] ?? true)), trees: 120});
    for (const x of [-560, 560]) things.mobileCrane(g, x, -226, 90, DECK);
    const xs = BERTHS, berth = [];
    fleet.forEach((kind, i) => { const s = ship(kind, xs[i], QUAY + 9 + ({lhd: 18, roro: 13.5, hospital: 12.5, minelayer: 7.5, auxiliary: 8.5}[kind]), 90); g.add(s); berth.push(s); });
    const top = raised(g, DECK);
    if (v === 'true') { grid(108, 27, -520, -470, 9.5, 14, (x, z) => things.vehicle(top, x, z, 0)); grid(24, 12, 230, -470, 12, 16, (x, z) => things.truck(top, x, z, Math.PI / 2)); }
    if (v === 'benign') { grid(12, 6, -360, -440, 22, 20, (x, z) => things.bus(top, x, z, .12));
      for (const [x, z] of [[-60, -300], [120, -330], [-250, -290], [330, -300]]) things.crowd(top, x, z, 70, 34); }
    if (v === 'different') { things.mines(top, -300, -440, 6, 34); things.mines(top, 130, -440, 6, 34);
      things.mobileCrane(top, -400, -240, 80); things.mobileCrane(top, 140, -240, 100); things.mines(top, -390, -262, 1, 8); }
    if (ccd) { for (const s of berth) things.net(g, s.userData.x, s.userData.z, 262, 60); things.net(g, -200, -420, 520, 150); things.smoke(g, 60, -60, 300, 14); things.smoke(g, -420, -160, 220, 9); }
    return [...xs.map(x => [x, -178, 120]), [-100, -420, 260]];
  },
  // ------------------------------------------------------------------ Yulin, basin and harbour mouth
  // Asked in two parts (tracks.js), the scene is two. `part` 'moving' is what has put to sea, a column in open
  // water steaming its own track, and nothing of Yulin. `part` 'fixed' is the harbour without it: the pier, the
  // moorings and the mouth; in the variant where the large ships sail they lie alongside until `leaves`, the time
  // they do. With no part the scene is whole, as it was first found.
  SORTIE(g, v, ccd, rnd, {steam = null, part = null, leaves = null} = {}) {
    if (part === 'moving') {
      sea(g, 3600, 0x10344f, {wind: {from: 40, speed: 8}, swell: {from: 55, height: 1.6, length: 140}});
      if (v === 'true') return company(g, steam, 180, [540, 180, -180, -540].map((z, i) => ['lhd', i % 2 ? 6 : -6, z, {speed: 15}]), [[0, 0, 700]]);
      if (v === 'different') return company(g, steam, 180, Array.from({length: 8}, (_, i) => ['fac', i % 2 ? 11 : -11, 612 - i * 175, {speed: 30}]), [[0, 0, 700]]);
      return [];
    }
    sea(g, 4200, 0x245164);
    const oz = -1000, pier = QUAY + oz + 27, xs = BERTHS, moorings = [[-520, -520, 70], [-170, -360, 95], [230, -480, 80], [560, -300, 110]];
    // The storm moorings are fixtures: a buoy lies off each ship's bow when she is there and on its own when she is not.
    const buoys = d => { for (const [x, z, h] of moorings) { const a = h * Math.PI / 180, bx = x + Math.sin(a) * 136, bz = z - Math.cos(a) * 136;
      d.cyl(bx, bz, 3, 1.9, P.orange, -.5); d.cyl(bx, bz, 3.1, .3, P.dark, .6); d.box(bx, bz, 1.2, 1.2, .9, P.dark, 1.4); }
      for (const [x, z, c] of [[-190, 420, P.red], [190, 400, P.green], [-170, -60, P.red], [170, -80, P.green], [-190, 900, P.red], [190, 880, P.green]]) { d.cyl(x, z, 1.3, 1.6, c, -.3); d.pole(x, z, .25, 3.4, c, 1.3); } };
    eastBase(g, rnd, oz, {alongside: xs.map(() => v === 'different' && !ccd), trees: 120, far: true, extra: buoys});
    const atPier = () => xs.map(x => g.add(ship('lhd', x, pier, 90)));
    const ev = [];
    // what an image of the harbour must show to answer for the harbour, whatever is there: the pier and the moorings
    const HARBOUR = [[0, -1168, 500], [0, -420, 650]];
    if (ccd) {                                           // netted hull shapes at the pier, smoke across the basin
      for (const x of xs) { box(g, x, pier, 230, 34, 12, M(0x8a8f8a, .06, .5)); things.net(g, x, pier, 262, 60); }
      things.smoke(g, 0, -600, 520, 16); things.smoke(g, 0, 80, 420, 12);
      return part ? HARBOUR : [...xs.map(x => [x, -1168, 130]), [0, 300, 500]];
    }
    if (part) {
      if (v === 'true' && leaves != null) {
        // alongside until they sail; then the pier is empty and the column is the other scene
        const hulls = xs.map(x => { const s = ship('lhd', x, pier, 90); g.add(s); return s; });
        g.userData.animate = t => { for (const s of hulls) s.visible = t < leaves; };
      }
      if (v === 'benign') moorings.forEach(([x, z, h]) => g.add(ship('lhd', x, z, h, {awning: 14.4})));
      if (v === 'different') atPier();
      return HARBOUR;
    }
    if (v === 'true') { [420, 780, 1140, 1500].forEach((z, i) => g.add(ship('lhd', 30 + i * 14, z, 180, {speed: 15}))); ev.push([40, 900, 700], [0, -1168, 500]); }
    if (v === 'benign') { moorings.forEach(([x, z, h]) => g.add(ship('lhd', x, z, h, {awning: 14.4})));
      ev.push([0, -420, 650], [0, -1168, 500]); }
    if (v === 'different') { atPier(); for (let i = 0; i < 8; i++) g.add(ship('fac', -30 + (i % 2) * 22, -150 + i * 175, 180, {speed: 30})); ev.push([0, 480, 700], [0, -1168, 500]); }
    return ev;
  },
  // ------------------------------------------------------------------ Yulin, submarine piers
  SUBS(g, v, ccd, rnd) {
    sea(g, 2000, 0x205168);
    const coast = shore([[2600, -330], [1600, -310], [1000, -256], [780, -248], [670, -262], [670, -400], [-670, -400], [-670, -262], [-800, -232], [-1000, -180], [-1130, -70], [-1160, 60], [-1080, 170],
      [-900, 228], [-700, 244], [-590, 262], [-566, 300], [-566, 600], [-620, 660], [-800, 720], [-1000, 840], [-1100, 1000], [-1150, 1400], [-1200, 2400]], 7, 5);
    const ground = [[-2600, 2400], [-2600, -2400], [2600, -2400], ...coast], camps = [rect(-760, -562, 760, -398), rect(-866, 270, -655, 622)];
    land(g, ground, {color: 0x68735a, kind: 'scrub', edge: 'beach', mainland: true});
    shelf(g, 760, -250, 1400, -140); shallows(g, -120, -40, 760, 150, 0x2f7f8d, .5); shallows(g, -470, 420, 260, 130, 0x2f7f8d, .5); shallows(g, -860, 30, 260, 150, 0x2f7f8d, .45);
    shallows(g, 1180, -85, 550, 250, 0x368787, .5, {depth: 5.3, reef: true});
    shallows(g, -850, 870, 300, 340, 0x368787, .5, {depth: 6.4, reef: true});
    for (const camp of camps) land(g, camp, {h: 3.2, color: 0x8f8f86, sar: .22, kind: 'concrete', edge: 'none'});
    // The wharf, with the two dry docks cut into it from the quay face.
    const docks = [-330, -130], HEAD = -345, FACE = -150, mouth = x => [[x + 20, FACE], [x + 20, HEAD], [x - 20, HEAD], [x - 20, FACE]];
    land(g, [[-700, -420], [700, -420], [700, FACE], ...mouth(docks[1]), ...mouth(docks[0]), [-700, FACE]], {h: 4, color: C.concrete, sar: .22, kind: 'concrete', edge: 'wall'});
    const piers = [-450, -250, -50, 150], south = [330, 400, 470], ev = [], dry = v === 'benign', home = v === 'different' ? [0, 1, 2, 3] : [0, 2], deck = {h: 3.6, color: 0x8d8e8a, sar: .3, kind: 'concrete', edge: 'wall'};
    for (const x of piers) land(g, rect(x - 9, FACE - 2, x + 9, 30), deck);
    land(g, rect(430, FACE - 2, 440, 112), deck); land(g, rect(-660, 262, -540, 612), deck);
    for (const z of south) land(g, rect(-542, z - 7, -390, z + 7), {...deck, h: 3.4}); land(g, rect(-542, 558, -250, 574), {...deck, h: 3.4});
    const d = draft(), solid = [[-700, docks[0] - 20], [docks[0] + 20, docks[1] - 20], [docks[1] + 20, 700]];
    // ---- on the wharf
    d.in(0, 0, 0, () => {
      d.claim(0, -285, 1410, 275, 0);
      for (const [a, b] of solid) { d.quay(a, FACE, b, FACE, {drop: 4}); d.line(a + 2, -192, b - 2, -192, .25, white, .06, 4, 4); for (let z = -340; z < FACE; z += 10) d.plate((a + b) / 2, z, b - a, .16, P.joint, .04); }
      d.quay(-700, -262, -700, FACE, {drop: 4, fenders: false}); d.quay(700, FACE, 700, -262, {drop: 4, fenders: false});
      for (let z = -410; z < HEAD; z += 10) d.plate(0, z, 1400, .16, P.joint, .04);
      for (let x = -690; x < 700; x += 10) { const cut = docks.some(c => Math.abs(x - c) < 21); d.plate(x, cut ? -382.5 : -285, .16, cut ? 75 : 270, P.joint, .04); }
      for (let i = 0; i < 46; i++) { const x = -690 + 1380 * hash(i, 21), z = -412 + 255 * hash(i, 22); if (!docks.some(c => Math.abs(x - c) < 40)) d.stain(["grime", "oil", "scuff", "grime"][i % 4], x, z, 5 + 13 * hash(i, 23), 4 + 8 * hash(i, 24), hash(i, 25) * 3, true); }
      docks.forEach((x, i) => {
        // coping, safety line and bollards round the dock; the crane track down each side; the pump house at its head
        for (const s of [-1, 1]) { d.plate(x + s * 20.7, -247.5, 1.4, 195, P.kerb, .07); d.line(x + s * 23, HEAD - 3, x + s * 23, FACE - 3, .3, yellow, .07); d.bollards(x + s * 22, HEAD + 5, x + s * 22, FACE - 6, 9);
          d.rails(x + s * 31, HEAD - 8, x + s * 31, FACE - 8); d.stain('grime', x + s * 31, -250, 13, 190);
          d.portalCrane(x + s * 31, s * (i ? 1 : -1) > 0 ? -300 : -205, {yaw: Math.PI / 2, slew: dry ? -s * Math.PI / 2 : s > 0 ? 0 : Math.PI}); }
        d.plate(x, HEAD - .7, 42.8, 1.4, P.kerb, .07); d.shed(x, -372, 24, 13, 5, {style: 'flat', seed: 60 + i}); d.figures(String(i + 1), x + 34, -164, 7, white, .06);
        for (const z of [-338, -250, -165]) for (const s of [-1, 1]) d.mast(x + s * 41, z, 26, Math.PI / 2);
      });
      // the big sheds: a fitting-out hall with its doors to the quay, the main workshops, stores, offices
      d.hall(330, -300, 120, 70, 22, {open: .35}); d.plate(330, -215, 60, 100, P.fresh, .045); d.rails(330, -262, 330, -156, 8);
      d.shed(-560, -330, 130, 60, 16, {roof: P.roofBlue, style: 'vault', doors: 4, seed: 51, apron: 18});
      d.shed(-230, -262, 110, 44, 11, {roof: P.roofGrey, doors: 4, seed: 52, yaw: Math.PI / 2, apron: 0}); d.shed(48, -366, 100, 44, 11, {roof: P.roofBlue, doors: 4, seed: 53, apron: 14});
      d.shed(-28, -262, 64, 34, 9, {roof: P.roofGreen, doors: 2, seed: 54, yaw: -Math.PI / 2, apron: 10}); d.containers(126, -262, 5, 4, 2, {seed: 11}); d.plate(126, -262, 80, 30, P.fresh, .045);
      d.block(566, -392, 96, 15, 3, {seed: 55}); d.carPark(566, -366, 24, 1, {seed: 14, fill: .5}); d.shed(600, -262, 40, 26, 7, {roof: P.roofGrey, doors: 2, seed: 56});
      d.fence([[628, -205], [672, -205], [672, -236]], 2.4); for (let i = 0; i < 3; i++) { d.box(640 + i * 12, -196, 6, 4, 3.2, P.steel); d.box(640 + i * 12, -196, 2.4, 5, .8, P.dark, 3.2); }
      for (const x of [-650, -520, -400, -30, 60, 240, 420, 560, 660]) d.mast(x, -176, 26);
      for (const [a, b] of [[-700, -458], [-442, -8], [8, 442], [458, 700]]) d.fence([[a, -419.5], [b, -419.5]], 2.8);
      for (const x of [-450, 0, 450]) { d.box(x + 14, -414, 5, 5, 3.2, P.cream); d.plate(x + 14, -414, 5.6, 5.6, P.roofRed, 3.22); d.line(x - 7, -419, x - 7, -350, .25, white, .06, 4, 4); d.line(x + 7, -419, x + 7, -350, .25, white, .06, 4, 4); }
      for (const x of piers) { d.box(x - 14, -160, 3.4, 3.4, 2.8, P.cream); d.plate(x - 14, -160, 4, 4, P.roofFlat, 2.82); d.line(x - 9, -156, x + 9, -156, .5, paint(0xb8402f, slab), .08); }
    }, 4);
    // ---- in the docks and along the quay, at the water: altars down the dock sides, and each dock's caisson, shut across its mouth or floated clear
    d.in(0, 0, 0, () => docks.forEach((x, i) => {
      for (const s of [-1, 1]) d.box(x + s * 18.4, -247.5, 3.2, 195, 2.6, P.old, -.4); d.box(x, HEAD + 1.6, 40, 3.2, 2.6, P.old, -.4);
      const gate = (gx, gz) => { d.box(gx, gz, 41.6, 7, 5.9, rgb(0x4a5056, .9, .5), -1.3); d.plate(gx, gz, 41.6, 3, P.galv, 4.62); for (const s of [-1, 1]) d.box(gx, gz + s * 1.6, 41.6, .08, 1, P.galv, 4.6); };
      if (!dry) return gate(x + 45, FACE + 4.2);
      gate(x, FACE - 3.5);
      d.box(x, -251, 40, 188, .9, rgb(0x7f8082, .3, .5), -.4); d.plate(x - 15, -251, .8, 186, P.dark, .52);
      for (let z = -326; z < -170; z += 5.5) { d.box(x, z, 1.8, 1.3, 1.4, P.timber, .5); for (const s of [-1, 1]) if (Math.round(z) % 2) d.box(x + s * 4.4, z, 1.4, 1.2, 1.4, P.timber, .5); }
      for (let k = 0; k < 9; k++) d.stain('damp', x + (hash(k, 31 + i) - .5) * 26, -330 + 150 * hash(k, 33 + i), 5 + 9 * hash(k, 35), 8 + 20 * hash(k, 37), 0, true, .56);
    }));
    // ---- the ballistic-missile submarine piers: fendered faces, services down the spine, a brow to a boat that is in
    d.in(0, 0, 0, () => piers.forEach((x, i) => {
      d.quay(x - 9, FACE + 2, x - 9, 28, {drop: 3.6, spacing: 22}); d.quay(x + 9, 28, x + 9, FACE + 2, {drop: 3.6, spacing: 22}); d.quay(x - 9, 30, x + 9, 30, {drop: 3.6, fenders: false, coping: false});
      d.plate(x - 2.5, -60, 1.6, 168, P.dark, .06); d.lamps(x - 5.5, -140, x - 5.5, 20, 6, 8); for (const z of [-118, -62, -6]) { d.box(x + 4.5, z, 1.6, 2.6, 1.7, P.galv); d.box(x + 2.8, z + 9, 1.2, 4, .5, P.cable); }
      d.box(x, 25, 2, 2, .8, P.kerb); d.pole(x, 25, .16, 6, P.white, .8); d.cyl(x, 25, .5, .8, P.red, 6.8);
      if (home.includes(i)) d.brow(x + 8.2, -102, 6.5, -.6, 0);
    }), 3.6);
    d.in(0, 0, 0, () => { for (const x of piers) for (const z of [-104, -22]) d.camel(x + 9.9, z, 11, 1.2, Math.PI / 2); });
    // ---- the boat jetty east of them: floating fingers on guide piles
    d.in(0, 0, 0, () => { d.bollards(431.5, -140, 431.5, 105, 9); d.lamps(438.5, -130, 438.5, 100, 5, 7); d.line(435, -148, 435, 108, .2, yellow, .06, 3, 3); }, 3.6);
    d.in(0, 0, 0, () => { for (let i = 0; i < 5; i++) { const z = -96 + i * 44; for (const s of [-1, 1]) { d.box(435 + s * 16.5, z, 23, 6, 1.5, P.old, -.5); d.plate(435 + s * 16.5, z, 22, 5, P.timber, 1.02); d.pole(435 + s * 27, z + 3.6, .45, 5, P.dark, -1); } } });
    // ---- the attack-submarine base on the point to the south-west: quay apron, crane, workshops, three piers and the tender's berth
    d.in(0, 0, 0, () => {
      d.claim(-600, 437, 124, 354, 0);
      d.quay(-540, 612, -540, 262, {drop: 3.6}); d.rails(-552, 606, -552, 270); d.portalCrane(-552, 436, {yaw: Math.PI / 2, slew: Math.PI});
      for (let z = 272; z < 612; z += 10) d.plate(-600, z, 120, .16, P.joint, .04); for (let x = -650; x < -540; x += 10) d.plate(x, 437, .16, 350, P.joint, .04);
      d.shed(-618, 318, 70, 34, 10, {roof: P.roofBlue, doors: 3, seed: 71, yaw: -Math.PI / 2, apron: 10}); d.shed(-618, 420, 90, 34, 11, {roof: P.roofGrey, doors: 4, seed: 72, yaw: -Math.PI / 2, apron: 10});
      d.shed(-622, 520, 60, 26, 8, {roof: P.roofBlue, doors: 2, seed: 73, yaw: -Math.PI / 2, apron: 8}); d.containers(-610, 586, 3, 3, 2, {seed: 5});
      for (const z of [290, 365, 435, 505, 592]) d.mast(-566, z, 26, Math.PI / 2);
      for (let i = 0; i < 26; i++) d.stain(['grime', 'oil', 'scuff'][i % 3], -655 + 110 * hash(i, 41), 270 + 335 * hash(i, 42), 5 + 12 * hash(i, 43), 5 + 10 * hash(i, 44), 0, true);
    }, 3.6);
    d.in(0, 0, 0, () => {
      for (const z of south) { d.quay(-538, z + 7, -392, z + 7, {drop: 3.4, spacing: 20}); d.quay(-392, z - 7, -538, z - 7, {drop: 3.4, spacing: 20}); d.plate(-465, z, 140, 1.4, P.dark, .06); d.lamps(-530, z - 3, -400, z - 3, 6, 8);
        d.box(-393, z, 1.6, 1.6, .8, P.kerb); d.pole(-393, z, .16, 5, P.white, .8); if (v !== 'different') d.brow(-462, z + 6.2, 8.3, -.1, -Math.PI / 2); }
      d.quay(-250, 558, -538, 558, {drop: 3.4, spacing: 24}); d.quay(-538, 574, -250, 574, {drop: 3.4, spacing: 24, fenders: false}); d.lamps(-530, 570, -260, 570, 10, 8); d.plate(-396, 566, 280, 1.4, P.dark, .06);
      for (const x of [-500, -420, -340]) d.box(x, 568, 2.4, 1.6, 1.6, P.galv); if (v !== 'different') { d.brow(-310, 558.6, 4, 3.6, Math.PI / 2); d.brow(-372, 558.6, 4, 3.6, Math.PI / 2); }
    }, 3.4);
    d.in(0, 0, 0, () => { for (const z of south) for (const x of [-500, -440]) d.camel(x, z + 9, 11, 1.6); for (const x of [-380, -300]) d.fender(x, 556.4, 0); });
    // ---- the camps: quarters, headquarters and stores north of the wharf; quarters and stores behind the point
    d.in(0, 0, 0, () => {
      d.road([[-2600, -440], [2600, -440]], 8); for (const x of [-450, 0, 450]) d.road([[x, -420], [x, -556]], 7); d.road([[-750, -556], [750, -556]], 6);
      for (const x of [-660, -600, -540]) { d.block(x, -500, 90, 13, 5, {hip: true, roof: P.roofRed, seed: Math.round(x), yaw: Math.PI / 2}); d.plate(x + 14, -500, 9, 86, P.lawn, .04); }
      d.block(-240, -508, 130, 18, 4, {seed: 61}); d.carPark(-240, -476, 26, 1, {seed: 15, fill: .5}); d.court(-380, -480); d.court(-380, -520); d.plate(-380, -500, 40, 70, P.fresh, .04);
      d.shed(110, -500, 96, 36, 10, {roof: P.roofBlue, doors: 5, seed: 62, apron: 12}); d.shed(230, -500, 96, 36, 10, {roof: P.roofGrey, doors: 5, seed: 63, apron: 12}); d.shed(360, -506, 56, 30, 8, {roof: P.roofRed, style: 'hip', seed: 64});
      d.shed(-90, -504, 60, 30, 9, {roof: P.roofGreen, doors: 2, seed: 65}); d.tankFarm(590, -500, 3, 1, 7, 9); d.shed(690, -490, 40, 24, 9, {roof: P.roofGrey, seed: 66}); for (let i = 0; i < 2; i++) d.cyl(680 + i * 12, -478, .8, 6, P.hot, 9);
      d.fence([[-756, -402], [-756, -558], [756, -558], [756, -402]], 2.8); d.lamps(-740, -446, 740, -446, 30);
      d.road([[-655, 440], [-1300, 440], [-2600, 500]], 7); d.road([[-664, 280], [-664, 612]], 6);
      d.block(-760, 330, 80, 13, 4, {hip: true, roof: P.roofRed, seed: 81}); d.block(-760, 362, 80, 13, 4, {hip: true, roof: P.roofRed, seed: 82}); d.block(-760, 394, 80, 13, 4, {hip: true, roof: P.roofRed, seed: 83});
      d.shed(-780, 500, 90, 40, 10, {roof: P.roofBlue, doors: 4, seed: 84, apron: 12}); d.shed(-780, 580, 90, 30, 8, {roof: P.roofGrey, doors: 4, seed: 85, apron: 10}); d.carPark(-700, 300, 2, 1, {seed: 16, yaw: 0, fill: .5}); d.carPark(-830, 300, 14, 1, {seed: 17, fill: .5});
      d.fence([[-658, 272], [-864, 272], [-864, 620], [-658, 620]], 2.8);
    }, 3.2);
    d.build(g);
    const open = (x, z) => within(ground, x - 16, z) && within(ground, x + 16, z) && within(ground, x, z + 22) && within(ground, x, z - 22) && !camps.some(c => within(c, x, z)) && !d.taken(x, z, 8);
    dress(g, rnd, -1300, -1250, 1300, -230, {trees: 130, huts: 0, keep: open}); dress(g, rnd, -1300, -200, -560, 950, {trees: 64, huts: 0, keep: open});
    // ---- the boats
    piers.forEach((x, i) => {
      if (home.includes(i)) g.add(ship('ssbn', x + 17, -62, 0));
      else if (ccd) things.cover(g, x + 17, -62, 138, 14, Math.PI / 2);
      ev.push([x + 17, -62, 80]);
    });
    for (const x of docks) {
      if (dry) {                                        // a hull in dock stands on the keel blocks, clear of the dock floor
        const s = ship('ssbn', x, -250, 0, {dock: true}); s.position.y = .5 + 1.4 - Math.min(0, new THREE.Box3().setFromObject(s).min.y); g.add(s);
        things.staging(g, x, -250, 150, 20).position.y = .5;
      }
      ev.push([x, -250, 110]);
    }
    if (v !== 'different') for (const z of south) g.add(ship('ssn', -470, z + 16, 90));
    g.add(ship('tender', v === 'different' ? -150 : -330, v === 'different' ? 640 : 545, v === 'different' ? 118 : 90, v === 'different' ? {speed: 3} : {}));
    if (v === 'different') { g.add(ship('tug', -30, 590, 140, {speed: 3})); }
    if (ccd) things.smoke(g, -430, 420, 190, 8);
    ev.push([-470, 400, 170]);
    return ev;
  },
};

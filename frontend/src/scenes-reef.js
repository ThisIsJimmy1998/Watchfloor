// Fiery Cross Reef: the radar pads under construction on the north spit, and the airfield apron.
// x is east, z is south, in metres from the target's centre. Each scene returns its evidence anchors [x, z, radius].
// The reef is a reclaimed island: bright coral-sand fill inside an armoured seawall, a runway of about 3,000 m with a
// parallel taxiway down its long southern arm, and the base built on the broad north-eastern end.
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';
import {sea, land, rect, dress, raised, shelf, blob, shallows, grid} from './target-ground.js';
import {draft, inset, paint, hash, P} from './target-works.js';

const WHITE = 0xe9eae4, YELLOW = 0xd8a820;
const tone8 = (color, sar = .85, ir = .58) => ({color, sar, ir}), inside = (x, z, x0, z0, x1, z1) => x > x0 && x < x1 && z > z0 && z < z1;
const GROUND = 2.6, PAVED = 2.9;                          // the fill's surface above the water, and the top of its pavements
const concrete = {h: PAVED, color: C.concrete, sar: .16, kind: 'concrete', edge: 'none'}, asphalt = {h: PAVED, color: C.tarmac, sar: .1, ir: .64, kind: 'tarmac', edge: 'none'};
// A taxiway joining two parallel pavements, flared where it meets each.
const link = (x, z0, z1, half = 11.5, flare = 16) => [[x - half - flare, z0], [x + half + flare, z0], [x + half, z0 + flare], [x + half, z1 - flare], [x + half + flare, z1], [x - half - flare, z1], [x - half, z1 - flare], [x - half, z0 + flare]];
// The seawall's concrete crest and the patrol road inside it, round an island's outline.
function seawall(d, outline, road = true) {
  const crest = inset(outline, 9), loop = p => [...p, p[0]];
  d.wall(loop(crest), .9, 1.2, P.kerb);
  if (road) d.road(loop(inset(outline, 21)), 5.5, P.gravel, .04);
}

export const fieryCross = {
  // ------------------------------------------------------------------ Fiery Cross Reef, north spit
  RADARS(g, v, ccd, rnd) {
    sea(g, 1400, 0x17485e);
    shallows(g, -500, 160, 2100, 760, 0x2d8d92, .5); shallows(g, -40, 40, 720, 460, 0x4fb3ad, .55);
    // The spit runs north from the seawall of the base; the runway arm goes away to the west along the bottom of the picture.
    const island = [[-345, -190], [-290, -245], [270, -250], [340, -185], [352, 60], [400, 112], [840, 112], [900, 172], [900, 520], [850, 575], [-2400, 575], [-2400, 350],
      [-900, 350], [-840, 290], [-840, 172], [-780, 112], [-410, 112], [-352, 60]];
    land(g, island, {h: GROUND, kind: 'fill', edge: 'riprap'});
    // Weathered fill grown over with scrub, and inside it the ground cleared and graded this season: paler than anything round it.
    land(g, [[-325, -180], [-280, -226], [258, -231], [320, -176], [332, 50], [250, 96], [-250, 96], [-332, 50]], {h: GROUND + .08, color: 0xcdc59e, sar: .32, kind: 'scrub', edge: 'none'});
    land(g, [[-262, -52], [-250, -168], [-196, -208], [-60, -214], [30, -196], [190, -206], [236, -160], [252, -70], [226, -22], [120, -8], [64, 30], [-26, 34], [-70, -16], [-200, -20]],
      {h: 2.8, color: 0xd6cba9, kind: 'fill', edge: 'none'});
    const RW = 480, TW = 400;
    land(g, rect(-2380, RW - 30, 880, RW + 30), {...concrete, color: 0x8b8d8a}); land(g, rect(-2380, TW - 11.5, 880, TW + 11.5), concrete);
    for (const x of [-520, 610]) land(g, link(x, TW + 11.5, RW - 30), concrete);
    const pads = [[-150, -120], [130, -110]], top = raised(g, 2.8), slab = {sar: .16, ir: .56}, yellow = paint(YELLOW, slab), d = draft();
    // ---- the base behind the spit: the runway and taxiway, the seawall and its road, stores, workshops and quarters
    d.in(0, 0, 0, () => {
      d.runway(-2380, 880, RW, 60, {ends: [false, false], surface: slab});
      d.line(-2380, TW, 880, TW, .3, yellow); for (const s of [-1, 1]) d.line(-2380, TW + s * 10.6, 880, TW + s * 10.6, .2, yellow);
      for (const x of [-520, 610]) { d.line(x, TW, x, RW, .3, yellow); for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(x - 11, RW - 52 + o, x + 11, RW - 52 + o, .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0); }
      d.stain('rubber', -700, RW, 3000, 9, 0, false, .03); d.stain('rubber', -700, RW + 2.5, 3000, 2, 0, false, .03); d.stain('rubber', -700, RW - 3, 3000, 1.6, 0, false, .03); d.stain('grime', -700, TW, 3000, 6, 0, false, .03);
    }, PAVED - GROUND);
    seawall(d, island);
    d.road([[-830, 150], [890, 150]], 8); d.road([[-600, 150], [-600, 388]], 6); d.road([[-40, 150], [-40, 388]], 6); d.road([[470, 150], [470, 388]], 6); d.road([[-830, 290], [890, 290]], 7);
    d.shed(-470, 196, 70, 28, 9, {roof: P.roofBlue, doors: 3, seed: 81, apron: 9}); d.shed(-380, 196, 70, 28, 9, {roof: P.roofBlue, doors: 3, seed: 82, apron: 9}); d.shed(-280, 200, 56, 24, 7.5, {roof: P.roofGrey, doors: 4, seed: 83, apron: 9});
    d.containers(-190, 186, 4, 3, 2, {seed: 9}); d.plate(-190, 200, 70, 50, P.concrete, .04); for (let i = 0; i < 4; i++) d.lorry(-215 + i * 5, 212, Math.PI / 2, [0x5b6148, 0x7c8a90][i % 2], i % 2 === 1);
    d.block(-120, 236, 60, 13, 4, {hip: true, roof: P.roofRed, seed: 85}); d.block(60, 190, 64, 13, 4, {hip: true, roof: P.roofRed, seed: 86}); d.block(60, 220, 64, 13, 4, {hip: true, roof: P.roofRed, seed: 87});
    d.block(160, 250, 70, 16, 3, {seed: 88}); d.carPark(160, 232, 16, 1, {seed: 12, fill: .5}); d.plate(280, 206, 40, 42, P.concrete, .05); d.court(280, 196); d.court(280, 217);
    d.shed(380, 200, 50, 30, 8, {roof: P.roofGreen, doors: 2, seed: 89, apron: 9}); d.shed(560, 205, 80, 32, 10, {roof: P.roofBlue, doors: 4, seed: 90, apron: 10}); d.shed(-560, 250, 40, 20, 6, {roof: P.roofRed, style: 'hip', seed: 91});
    d.hangars(190, 340, 4, 26, 34, 9, {open: [2]}); d.plate(190, 372, 120, 34, P.concrete, .05); d.shed(-300, 340, 60, 30, 9, {roof: P.roofGrey, doors: 3, seed: 92, apron: 12}); d.shed(-420, 336, 36, 18, 6, {style: 'flat', seed: 93});
    d.block(-700, 210, 56, 13, 3, {seed: 94}); d.block(-700, 240, 56, 13, 3, {seed: 95}); d.shed(680, 330, 60, 26, 8, {roof: P.roofBlue, doors: 3, seed: 96});
    for (const x of [-800, -400, 0, 400]) d.lamps(x + 20, 143, x + 380, 143, 8);
    // ---- the construction site, drawn on the cleared ground
    d.in(0, 0, 0, () => {
      // the haul road in from the base and the turning it has worn to each pad's open side
      d.road([[-40, 150], [-40, 96]], 7, P.gravel, -.15); d.claim(-40, 60, 12, 70);
      const routes = [[[-40, 96], [-36, 30], [-30, -30], [-70, -62], [-150, -78], [-150, -92]], [[-30, -30], [40, -52], [130, -62], [130, -80]], [[-70, -62], [-110, -30], [-215, -34], [-240, -90]], [[40, -52], [200, -30], [232, -100], [215, -170]],
        [[-30, -30], [-10, -110], [-20, -190]], [[-240, -90], [-232, -160], [-190, -196], [-60, -202], [-20, -190], [60, -186], [180, -196], [215, -170]]];
      routes.forEach((r, i) => { d.tracks(r, 2.3, 'rut', i * 7); if (i < 2) d.tracks(r.map(([x, z]) => [x + 3.4, z + 1.2]), 2.3, 'rut', i * 7 + 3); });
      for (const r of [[[-36, 60], [-34, 0]], [[-30, -30], [-70, -62], [-150, -80]], [[-30, -30], [40, -52], [130, -66]]]) for (let i = 1; i < r.length; i++) d.run(...r[i - 1], ...r[i], 8, 0, P.graded, .03);
      // spoil from the grading, heaped clear of the pads, and stockpiled coral aggregate
      d.heap(-236, -52, 10, 4.2, P.spoil, 1); d.heap(-222, -66, 7, 3, P.spoil, 2); d.heap(228, -182, 9, 3.8, P.spoil, 3); d.heap(-28, -204, 8, 3.4, P.spoil, 4);
      d.heap(52, -148, 6.5, 3, P.coral, 5); d.heap(64, -140, 5, 2.4, P.coral, 6); d.heap(30, -160, 5.5, 2.6, P.gravel, 7);
      // materials laid down beside each pad, and the plant that is doing the work
      pads.forEach(([x, z], i) => { d.materials(x + 54, z + 46, 'blocks', {n: 6, seed: 3 + i}); d.materials(x + 66, z + 46, 'pallets', {n: 6, seed: 5 + i}); d.stain('damp', x + 60, z + 46, 34, 20, 0, true); });
      d.materials(-12, -150, 'rebar', {n: 5, seed: 8, yaw: .3}); d.materials(206, -128, 'timber', {n: 6, seed: 9, yaw: 1.2}); d.materials(-232, -128, 'pipes', {n: 2, seed: 10, yaw: 1.5});
      d.excavator(-216, -78, 2.2); d.dozer(214, -168, .5); d.roller(-52, -58, -.6); d.excavator(40, -168, -.8, 5);
      // the contractor's compound by the gate: cabins, stores, a few cars, the site fence
      d.plate(96, 2, 64, 30, P.graded, .03); d.cabin(78, -6, 0, P.white); d.cabin(78, -1.6, 0, P.white); d.cabin(92, -6, 0, tone8(0x4f7f9a)); d.cabin(106, -4, Math.PI / 2, P.white, 6);
      d.containers(116, 8, 2, 1, 1, {seed: 3, length: 6.1}); d.materials(84, 9, 'bags', {n: 6, seed: 4}); for (let i = 0; i < 4; i++) if (i !== 2) d.car(70 + i * 3, 12, Math.PI / 2, i + 2);
      d.fence([[-262, 96], [-48, 96]], 2, P.galv); d.fence([[-32, 96], [250, 96]], 2, P.galv); d.box(-48, 96, .6, .6, 2.6, P.orange); d.box(-32, 96, .6, .6, 2.6, P.orange);
      if (v === 'true' && !ccd) {
        // the cable runs: open trenches from each shelter's set out through the pad's open side to the site's generator hut
        d.trench([[pads[0][0] + 26, pads[0][1] + 18], [pads[0][0] + 26, pads[0][1] + 44], [-22, -40]]); d.trench([[pads[1][0] + 26, pads[1][1] + 18], [pads[1][0] + 26, pads[1][1] + 44], [2, -40]]);
        d.box(-10, -40, 9, 5, 3.2, tone8(0x8f958a, .9, .8)); d.plate(-10, -40, 8.6, 4.6, P.roofGrey, 3.22); d.cyl(-7, -41.5, .25, 1.4, P.hot, 3.2); d.lie(-10, -35.6, .8, 3, P.tank, 1, 0);
        d.materials(-40, -66, 'drums', {n: 3, seed: 2}); d.stain('damp', -10, -40, 20, 14, 0, true);
      }
    }, 2.8 - GROUND);
    d.build(g, GROUND);
    dress(g, rnd, -830, 120, 890, 380, {trees: 34, huts: 0, y: GROUND, keep: (x, z) => !d.taken(x, z, 7)});
    dress(g, rnd, -320, -225, 330, 90, {trees: 16, huts: 0, y: GROUND + .08, keep: (x, z) => !d.taken(x, z, 4) && !inside(x, z, -270, -220, 262, 40)});
    for (const [x, z] of pads) things.pad(top, x, z, 62, v !== 'benign');
    if (ccd) { for (const [x, z] of pads) { things.tarp(top, x, z, 50, 44); things.tarp(top, x + 60, z + 46, 30, 16); } return pads.map(([x, z]) => [x, z, 55]); }
    if (v === 'true') pads.forEach(([x, z], i) => things.radar(top, x, z, i * 1.3));
    if (v === 'benign') { things.dome(top, pads[0][0], pads[0][1]); things.plant(top, pads[1][0], pads[1][1]); }
    if (v === 'different') { for (const [x, z] of pads) { things.tel(top, x - 14, z - 6, .5); things.tel(top, x + 14, z + 8, .5); } things.truck(top, 0, -86, .2); things.mobileCrane(top, 14, -70, 30); }
    return pads.map(([x, z]) => [x, z, 55]);
  },
  // ------------------------------------------------------------------ Fiery Cross Reef, apron
  FIGHTERS(g, v, ccd, rnd) {
    sea(g, 1700, 0x17485e);
    shallows(g, -900, 40, 2400, 660, 0x3a9c9c, .5); shallows(g, -400, 0, 1500, 540, 0x4fb3ad, .4);
    // The runway arm runs away to the west; the base stands on the broad end, with the apron at its centre.
    const island = [[-2640, 40], [-2600, 0], [-800, 0], [-745, -55], [-745, -345], [-690, -400], [565, -400], [645, -320], [645, 190], [585, 250], [-2600, 250], [-2640, 210]];
    land(g, island, {h: GROUND, kind: 'fill', edge: 'riprap'});
    const RW = 165, TW = 75, WEST = -2530, EAST = 470;       // runway and taxiway centrelines, and the runway's two ends
    land(g, rect(WEST, RW - 30, EAST, RW + 30), {...concrete, color: 0x8b8d8a});
    for (const [x0, x1] of [[WEST - 70, WEST], [EAST, EAST + 75]]) land(g, rect(x0, RW - 30, x1, RW + 30), asphalt);
    land(g, rect(WEST, TW - 11.5, EAST + 11.5, TW + 11.5), concrete);
    const links = [WEST + 30, -1400, -300, EAST - 30];
    for (const x of links) land(g, link(x, TW + 11.5, RW - 30), concrete);
    land(g, [[-300, -170], [300, -170], [300, 40], [276, 40], [262, 63.5], [238, 63.5], [224, 40], [-224, 40], [-238, 63.5], [-262, 63.5], [-276, 40], [-300, 40]], concrete);
    const slab = {sar: .16, ir: .56}, d = draft(), yellow = paint(YELLOW, slab), white = paint(WHITE, slab), cols = [-250, -150, -50, 50, 150, 250], rows = [-80, 0];
    d.in(0, 0, 0, () => {
      // ---- the runway and its taxiways
      d.runway(WEST, EAST, RW, 60, {numbers: ['09', '27'], seed: 4, surface: slab});
      for (const [end, dir] of [[WEST, -1], [EAST, 1]]) for (let i = 0; i < 3; i++) for (const s of [-1, 1])     // yellow chevrons: not for aircraft
        d.run(end + dir * (8 + i * 22), RW, end + dir * (30 + i * 22), RW + s * 27, 1, 0, paint(YELLOW, P.tarmac), .06);
      d.line(WEST, TW, EAST - 30, TW, .3, yellow);
      for (const s of [-1, 1]) d.line(WEST, TW + s * 10.6, EAST + 8, TW + s * 10.6, .2, yellow, .06);
      for (const x of links) {
        const east = x > 0 ? -1 : 1;                           // which way an aircraft turns onto the taxiway: toward the apron
        d.line(x, TW + 30, x, RW - 30, .3, yellow);
        d.arc(x + east * 30, TW + 30, 30, east > 0 ? Math.PI : 0, east > 0 ? Math.PI * 1.5 : -Math.PI / 2, .3, yellow);
        d.arc(x + 30, RW - 30, 30, Math.PI, Math.PI / 2, .3, yellow); d.arc(x - 30, RW - 30, 30, 0, Math.PI / 2, .3, yellow);
        for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(x - 11, RW - 52 + o, x + 11, RW - 52 + o, .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0);
        d.stain('rubber', x, (TW + RW) / 2, 1.2, 70, 0, false, .03);
      }
      d.stain('rubber', -900, TW, 3200, 1.6, 0, false, .03); d.stain('grime', -900, TW, 3200, 7, 0, false, .03);
      // ---- the apron: slab joints, taxilanes, twelve painted stands, and the stains aircraft leave where they stand
      for (let x = -292.5; x < 300; x += 7.5) d.plate(x, -65, .14, 210, P.joint, .04);
      for (let z = -162.5; z < 40; z += 7.5) d.plate(0, z, 600, .14, P.joint, .04);
      for (let i = 0; i < 30; i++) d.stain(hash(i, 1) > .4 ? 'grime' : 'scuff', -296.25 + 7.5 * Math.floor(hash(i, 2) * 80) + 3.75, -166.25 + 7.5 * Math.floor(hash(i, 3) * 28) + 3.75, 7.4, 7.4);
      for (const z of [-128, -40, 22]) { d.line(-270, z, 270, z, .3, yellow); d.stain('rubber', 0, z, 540, 1.4, 0, false, .03); }
      for (const s of [-1, 1]) {
        d.line(s * 250, 22, s * 250, TW - 25, .3, yellow);
        d.arc(s * 250 - 25, TW - 25, 25, 0, Math.PI / 2, .3, yellow); d.arc(s * 250 + 25, TW - 25, 25, Math.PI, Math.PI / 2, .3, yellow);
      }
      for (const z of [-170, 40]) d.line(-300, z + (z < 0 ? 1.2 : -1.2), 300, z + (z < 0 ? 1.2 : -1.2), .25, white, .06, z < 0 ? 0 : 3, 3);
      cols.forEach((x, c) => {
        d.line(x, 22, x, -128, .3, yellow);
        rows.forEach((z, r) => {
          d.line(x - 3.5, z - 6.5, x + 3.5, z - 6.5, .4, yellow, .07);
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) { d.line(x + sx * 14, z + sz * 16, x + sx * 14, z + sz * 11, .25, white, .06); d.line(x + sx * 14, z + sz * 16, x + sx * 9, z + sz * 16, .25, white, .06); }
          d.figures(String(r * 6 + c + 1), x + 9.5, z - 13, 3, white, .07);
          const k = r * 6 + c;
          d.stain('oil', x - 1.6, z + 6.5, 3 + 2 * hash(k, 1), 2 + 2 * hash(k, 2), hash(k, 3), true); d.stain('oil', x + 1.7, z + 5.6 + hash(k, 4), 2.4, 2 + hash(k, 5), 0, true);
          d.stain('grime', x, z + 2, 9, 17, 0, true); d.stain('rubber', x, z + 13, .9, 24, 0, false, .03);
        });
      });
      for (const x of [...Array(6)].flatMap((_, i) => [-279 + i * 26, 149 + i * 26])) { d.line(x, -128, x, -170, .25, yellow); d.stain('rubber', x, -150, 1, 40, 0, false, .03); }
      for (const x of [-68, 34]) for (const o of [-12, 12]) d.line(x + o, -128, x + o, -170, .25, yellow);
    }, PAVED - GROUND);
    // asphalt shoulders down both sides of the runway and taxiway, laid on the fill
    for (const s of [-1, 1]) { d.plate((WEST + EAST) / 2, RW + s * 33.75, EAST - WEST + 145, 7.5, P.tarmac, .05); d.plate((WEST + EAST) / 2, TW + s * 13.2, EAST - WEST, 3.4, P.patch, .05); }
    // ---- the hangar line, north of the apron: two rows of fighter shelters and two maintenance hangars
    d.hangars(-214, -187, 6, 26, 34, 9, {open: [1, 4]}); d.hangars(214, -187, 6, 26, 34, 9, {open: [3]});
    d.hall(-68, -195, 62, 50, 17, {open: .55}); d.hall(34, -195, 62, 50, 17);
    d.block(102, -192, 34, 13, 2, {yaw: Math.PI / 2, seed: 8});
    for (const [x, z] of [[-306, -150], [-124, -176], [-17, -176], [86, -176], [128, -176], [306, -150], [-306, 20], [306, 20]]) d.mast(x, z, 26, Math.PI / 2);
    // ---- east of the apron: the tower, the fire station facing the taxiway, and the engine run-up bay behind its blast fence
    d.tower(372, -118, 31);
    d.shed(388, -52, 34, 16, 6.5, {roof: P.roofRed, doors: 4, seed: 21, apron: 14}); d.plate(388, -22, 34, 34, P.concrete, .05);
    d.road([[340, 12], [388, 12], [388, 52]], 7, P.concrete);
    d.plate(-372, -6, 120, 64, P.concrete, .05); d.plate(-306, -6, 14, 30, P.concrete, .05);
    for (let x = -424.5; x < -312; x += 7.5) d.plate(x, -6, .14, 64, P.joint, .07); for (let z = -30.5; z < 26; z += 7.5) d.plate(-372, z, 120, .14, P.joint, .07);
    d.blastFence(-432, 28, -432, -40); d.blastFence(-432, -40, -352, -40); d.stain('grime', -400, -6, 50, 26, 0, true, .08); d.stain('rubber', -412, -6, 22, 9, 0, true, .08);
    d.line(-420, -6, -306, -6, .3, yellow, .09); d.figures('E', -340, 14, 4, white, .09);
    d.plate(-520, -10, 46, 46, P.concrete, .05); d.helipad(-520, -10, 13); d.road([[-432, 10], [-497, 10]], 6, P.concrete);
    // ---- beside the runway: the glide-path hut and its aerial, approach-slope lights, the wind sleeve in its ring, the end fence
    d.box(92, 232, 4, 3, 2.6, P.white); d.pole(98, 232, .2, 13, P.orange); d.box(98, 232, .5, 2.6, .4, P.orange, 9); d.box(98, 232, .5, 2.6, .4, P.orange, 12);
    for (let i = 0; i < 4; i++) d.box(96 + 0, 210 + i * 3, 1, 1.4, .8, P.orange);
    d.hoop(-180, 112, 7.5, paint(WHITE, P.coral), .06); d.pole(-180, 112, .12, 6, P.white); d.box(-178, 112, 3, .5, .5, P.orange, 5.6);
    d.blastFence(598, 196, 598, 134, 4.5);
    for (let i = 0; i < 5; i++) for (let j = -2; j <= 2; j++) d.box(552 + i * 14, RW + j * 2.6 * (i === 2 ? 3 : 1), .5, .5, .6 + i * .12, P.orange);
    // ---- the base: one road behind the hangars, a second through the camp, buildings between and beyond
    d.road([[-735, -226], [630, -226]], 8); d.road([[-735, -300], [360, -300]], 7); d.road([[-320, -226], [-320, -384]], 6); d.road([[70, -226], [70, -384]], 6); d.road([[360, -226], [360, -384]], 7);
    d.road([[-640, -226], [-640, 0]], 6); d.road([[330, -226], [330, 12]], 6); d.road([[590, -226], [590, 110], [470, 110]], 6);
    seawall(d, island);
    // power station: the sets run day and night, so its stacks are the hottest thing on the island
    d.shed(-540, -262, 44, 22, 9, {roof: P.roofGrey, doors: 2, seed: 31});
    for (let i = 0; i < 4; i++) { d.cyl(-555 + i * 10, -247.5, .7, 5, P.hot, 9); d.box(-555 + i * 10, -246, 2.4, 2, 2.2, P.hot, 0); }
    d.fence([[-510, -278], [-486, -278], [-486, -248], [-510, -248]], 2.4); for (let i = 0; i < 3; i++) { d.box(-498, -270 + i * 8, 5, 3.4, 3, P.steel); d.box(-498, -270 + i * 8, 2, 4.4, .8, P.dark, 3); }
    d.lie(-580, -275, 1.6, 9, P.tank, 2.2, Math.PI / 2); d.lie(-574, -275, 1.6, 9, P.tank, 2.2, Math.PI / 2); d.wall([[-585, -282], [-569, -282], [-569, -268], [-585, -268], [-585, -282]], 1, .4);
    // motor transport and stores
    d.shed(-400, -262, 86, 26, 7.5, {roof: P.roofBlue, doors: 7, seed: 33, apron: 10}); d.plate(-400, -239, 96, 12, P.concrete, .04);
    for (let i = 0; i < 6; i++) if (hash(i, 77) > .3) d.lorry(-470 + i * 4.4, -290, Math.PI / 2, [0x5b6148, 0x7c8a90, 0x5b6148][i % 3], i % 2 === 0);
    d.shed(-255, -262, 64, 30, 9, {roof: P.roofBlue, doors: 3, seed: 35, apron: 9}); d.shed(-178, -262, 64, 30, 9, {roof: P.roofGrey, doors: 3, seed: 36, apron: 9});
    d.containers(-232, -288, 5, 2, 2, {seed: 4});
    // headquarters with its forecourt, and the accommodation blocks ranged behind
    d.block(-20, -262, 84, 17, 4, {seed: 41}); d.carPark(-20, -241, 22, 1, {seed: 5, fill: .5}); d.pole(-20, -236, .15, 14, P.white); d.plate(-20, -236, 5, 5, P.kerb, .06);
    d.block(190, -252, 70, 13, 4, {hip: true, roof: P.roofRed, seed: 43}); d.block(190, -280, 70, 13, 4, {hip: true, roof: P.roofRed, seed: 44});
    d.shed(285, -262, 44, 26, 7, {roof: P.roofGreen, style: 'hip', seed: 45, wall: P.cream}); d.carPark(128, -264, 8, 2, {seed: 9, yaw: Math.PI / 2, fill: .45});
    for (const [x, s] of [[-250, 51], [-170, 52], [-90, 53]]) d.block(x, -342, 62, 13, 5, {hip: s % 2 === 1, roof: P.roofRed, seed: s});
    d.plate(0, -342, 76, 52, P.concrete, .05); d.court(-18, -352); d.court(18, -352, 0); d.court(-18, -330); d.pole(34, -326, .15, 12, P.white);
    d.block(120, -326, 58, 14, 3, {seed: 57}); d.block(120, -356, 58, 14, 3, {seed: 58}); d.shed(210, -340, 40, 24, 7, {roof: P.roofBlue, doors: 2, seed: 59, apron: 8});
    d.shed(292, -340, 50, 22, 6.5, {roof: P.roofGrey, seed: 61, doors: 2}); d.tank(304, -366, 6.5, 7, P.tank); d.tank(286, -366, 6.5, 7, P.tank); d.box(295, -354, 30, .5, .5, P.pipe, .4);
    // the fuel farm stands apart at the east end, bunded, with the stand where bowsers load
    d.tankFarm(455, -318, 3, 2, 9, 11); d.plate(448, -262, 60, 22, P.concrete, .05); d.box(448, -262, 26, 9, .4, P.roofGrey, 5.4);
    for (const sx of [-10, 10]) for (const sz of [-3.5, 3.5]) d.pole(448 + sx, -262 + sz, .2, 5.4, P.steel); d.box(448, -262, 20, .8, 1.6, P.pipe, .3); d.road([[360, -262], [418, -262]], 7); d.road([[478, -262], [590, -226]], 7);
    d.stain('oil', 448, -262, 30, 12, 0, true); d.claim(448, -262, 64, 26);
    // communications at the north-west corner: a dish and a radome on plinths, and two lattice masts
    d.shed(-640, -330, 30, 16, 5, {style: 'flat', seed: 71}); d.cyl(-690, -340, 5, 4, P.cream); d.ball(-690, -340, 6, P.white, 8.5); d.cyl(-600, -362, 2, 3, P.cream);
    d.dish(-600, -362, 4.5, .8);
    d.aerial(-690, -290, 34); d.aerial(-560, -362, 28); d.fence([[-722, -384], [-540, -384], [-540, -310], [-722, -310], [-722, -384]], 2.4);
    for (const [x, z] of [[-735, -226], [-320, -226], [70, -226], [360, -226]]) d.lamps(x + 12, z - 6, x + 260, z - 6, 6);
    d.build(g, GROUND);
    dress(g, rnd, -730, -392, 630, -214, {trees: 46, huts: 0, y: GROUND, keep: (x, z) => !d.taken(x, z, 7)});
    const spots = [], top = raised(g, PAVED);
    grid(8, 4, -150, -80, 100, 80, (x, z, i) => spots.push([x, z, i]));
    for (const [x, z, i] of spots) {
      if (v === 'true') { things.fighter(top, x, z, Math.PI / 2 + .04 * (i % 3 - 1)); things.bowser(top, x + 22, z + 12, .3); things.trolley(top, x - 14, z + 9); things.trolley(top, x - 14, z - 9); }
      if (v === 'benign') things.fighter(top, x, z, Math.PI / 2 + .3 * (rnd() - .5), true, i === 2 || i === 5);
      if (v === 'different') things.uav(top, x, z, Math.PI / 2);
    }
    if (v === 'different') for (const x of [-210, 0, 210]) things.van(top, x, -128, 0);
    return [[0, -40, 230]];
  },
};

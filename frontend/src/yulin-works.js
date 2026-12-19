// The port's fixed scenery, drawn into its two site meshes. These
// invented industrial yards and courtyards are the same in every variant.
import {P, paint, hash} from './target-works.js';
import {delivery, liftTruck, pedestrian, planted, quayRamp, serviceStrip, sportsField, stockpile, truckBays, trussStack, vaultDetails, yardRoads} from './harbour-detail.js';
const white = paint(0xe9eae4), yellow = paint(0xd8a820);
const patch = [paint(0x85827a), paint(0x97978e), paint(0x808384), paint(0x999b94)];
const soil = paint(0x697552, P.lawn);

// Fixed wharf scenery in the workshop apron. The road grid connects the
// three entrances, leaves the dock tracks clear and ends at the pier heads.
export function workshopQuay(d,details={}) {
  const turn = Math.PI / 2;
  yardRoads(d, [
    [-670, -403, 450, -403, 10.6], [-670, -403, -670, -184], [-450, -414.6, -450, -159, 10.8],
    [-670, -271, -450, -271], [-670, -184, -385, -184, 8.6],
    [-386, -403, -386, -184, 7.5], [-386, -356, -63, -356, 8],
    [-273, -356, -273, -188, 7], [-188, -356, -188, -188, 7],
    [-273, -188, -188, -188, 7], [-250, -188, -250, -159, 7],
    [-63, -403, -63, -186], [-19, -403, -19, -318], [0, -415.5, 0, -403, 9],
    [-63, -318, 211, -318], [15, -318, 15, -186, 7.5],
    [-63, -186, 288, -186], [-50, -186, -50, -159, 7], [150, -186, 150, -159, 7],
    [211, -403, 211, -186], [211, -351, 671, -351, 10],
    [450, -414.6, 450, -179, 10.8], [450, -228, 671, -228],
    [671, -351, 671, -228], [378, -186, 606, -186],
    [435, -186, 435, -159, 7],
  ]);
  serviceStrip(d, 48, -366, 100, 44, 11, 53);
  serviceStrip(d, 514, -302, 64, 34, 8.6, 81);
  serviceStrip(d, 600, -262, 40, 26, 7, 56);
  vaultDetails(d, -560, -330, 130, 60, 16, 51, null, 4, details.fallback);
  vaultDetails(d, 330, -300, 120, 70, 22, 0, {open: .35});
  for (const x of [-636, -470, -208, -101, 135, 313]) pedestrian(d, x, -403, 10.6);
  for (const x of [-557, -628]) pedestrian(d, x, -271, 9);
  for (const z of [-382, -309, -201]) pedestrian(d, 450, z, 10.8, turn);
  // West shed and mould storage, with clear lanes between the loading lots.
  d.carPark(-571, -379, 32, 1, {fill: .76, seed: 184});
  d.plate(-564, -291, 140, 22, P.old, .062);
  for (let i = 0; i < 4; i++) {
    const x = -560 + (i - 1.5) * 32.5;
    d.plate(x, -290, 16, 15, P.fresh, .076);
    d.line(x - 7.9, -298, x - 7.9, -280, .32, yellow, .1);
    if (i !== 1) delivery(d, x - 2, -291, -turn, 221 + i);
  }
  stockpile(d, -619, -245, 'form', 9, 6, 37);
  stockpile(d, -618, -212, 'plate', 5, 5, 43);
  trussStack(d, -567, -224, 6, 61);
  stockpile(d, -515, -245, 'tarp', 9, 5, 5);
  stockpile(d, -512, -217, 'timber', 5, 5, 29);
  truckBays(d, -474, -325, 12, 55);
  d.cabin(-473, -379, 0, P.white, 14);
  d.materials(-474, -365, 'blocks', {n: 8, seed: 3});
  d.materials(-648, -347, 'blocks', {n: 12, seed: 5});
  d.materials(-649, -319, 'timber', {n: 7, seed: 6});
  d.materials(-648, -290, 'pallets', {n: 8, seed: 7});
  // A pair of parallel storage lanes between the west entrance and the dock.
  d.containers(-418, -307, 4, 6, 2, {detailed: true, yaw: turn, seed: 153});
  d.containers(-418, -238, 3, 6, 3, {detailed: true, yaw: turn, seed: 64});
  for (const x of [-431, -405]) {
    d.plate(x, -274, .36, 142, white, .075);
    d.stain('rubber', x - 1, -274, 1.23, 142, 0, false, .09);
  }
  d.carPark(-415, -370, 8, 1, {seed: 136});
  for (const x of [-330, -130]) {
    for (const s of [-1, 1]) {
      d.materials(x + 24 * s, -370, 'pallets', {n: 8, seed: 27 + s});
      d.cabin(x + 37 * s, -378, turn, s > 0 ? P.cream : P.roofBlue);
    }
    d.plate(x, -388, 81, .24, yellow, .076);
    for (const side of [-1, 1]) {
      const centre = x + side * 31;
      d.plate(centre, -247, 12.8, 191, P.old, .05);
      for (const dx of [-6.8, 6.8]) d.plate(centre + dx, -246, .22, 183, white, .088);
    }
  }
  d.carPark(-229, -377, 19, 1, {seed: 482, fill: .65});
  d.plate(-230, -332, 48, 14.6, P.old, .061);
  d.materials(-242, -332, 'rebar', {n: 9, seed: 4});
  d.materials(-217, -332, 'timber', {n: 6, seed: 31});
  delivery(d, -261, -303, Math.PI, 9);
  delivery(d, -261, -250, Math.PI, 4, false);
  d.materials(-261, -227, 'pallets', {n: 4, seed: 4});
  for (const z of [-298, -249]) stockpile(d, -199, z, 'form', 5, 1, 592 + z, turn);

  // General freight. The existing row of containers shares this stack yard.
  d.containers(118, -290, 7, 5, 3, {detailed: true, seed: 128});
  d.containers(131, -230, 8, 4, 2, {detailed: true, seed: 169});
  d.containers(179, -262, 2, 4, 2, {detailed: true, seed: 92});
  for (const z of [-303, -277, -248, -218]) d.line(70, z, 196, z, .28, yellow, .102, 6, 2);
  for (const x of [67, 197]) {
    d.plate(x, -260, .34, 94, white, .09);
    d.stain('rubber', x, -260, 1.3, 98, 0, false, .091);
  }
  truckBays(d, 42, -269, 10, 264, .04);
  d.cabin(44, -302, 0, P.cream, 12);
  d.cabin(46, -226, 0, P.roofBlue, 17);
  delivery(d, 171, -299, .1, 7, false);
  delivery(d, 158, -245, 0, 6);
  d.plate(140, -205, 113, .26, yellow, .08);
  for (const x of [-1, 42, 85]) d.materials(x + 2, -336, 'pallets', {n: 4, seed: x + 14});
  delivery(d, 26, -335, -turn, 3, true);
  delivery(d, 68, -335, -turn, 12, false);
  stockpile(d, 158, -381, 'plate', 7, 5, 843);
  stockpile(d, 165, -344, 'form', 10, 5, 464);

  // Fitting-out hall: its traverser has a pale, unobstructed apron all
  // the way to the quay. Stacks of new and oxidised steel stand alongside.
  for (const side of [-1, 1]) {
    d.plate(330 + side * 26, -215, .48, 95, yellow, .092);
    for (let k = 0; k < 26; k++) {
      d.plate(330 + side * 23, -257 + k * 3.48, 5.4, .39, yellow, .096, side * .55);
      d.plate(330 + side * 5.7, -257 + k * 3.48, 2.17, .46, P.joint, .084);
    }
  }
  d.containers(281, -377, 7, 6, 2, {detailed: true, seed: 256});
  truckBays(d, 377, -377, 11, 433, turn);
  stockpile(d, 237, -297, 'plate', 6, 5, 317, turn);
  trussStack(d, 246, -237, 6, 168);
  stockpile(d, 278, -228, 'timber', 4, 4, 447, turn);
  stockpile(d, 415, -302, 'tarp', 11, 6, 319, turn);
  trussStack(d, 410, -239, 7, 366);
  stockpile(d, 381, -231, 'plate', 5, 4, 141, turn);
  delivery(d, 265, -254, 0, 23);
  delivery(d, 429, -221, turn, 28, false);
  d.cabin(235, -204, 0, P.galv, 12);

  // East workshop and dispatch office.
  const dispatch=[514,-302,64,34,8.6,{doors:3,roof:P.roofGrey,seed:81,apron:12}];
  if (details.shop) details.shop('basin_81',...dispatch);
  else d.shed(...dispatch);
  d.containers(518, -251, 6, 4, 2, {detailed: true, seed: 96});
  truckBays(d, 605, -312, 14, 197, turn);
  stockpile(d, 581, -205, 'form', 10, 4, 818);
  d.containers(498, -205, 4, 3, 2, {detailed: true, seed: 317, length: 12.2});
  stockpile(d, 647, -270, 'timber', 5, 3, 265, turn);
  d.carPark(653, -387, 2, 2, {yaw: turn, seed: 562, fill: .86});
  d.materials(656, -311, 'blocks', {n: 9, seed: 300});
  delivery(d, 515, -276, -turn, 4);
  delivery(d, 598, -241, -turn, 9, false);
  delivery(d, 409, -368, .12, 21);
  d.fence([[220, -393], [435, -393]], 1.7, P.render);
  for (const [x, z, direction, load] of [[-567, -250, .05, true], [-585, -224, turn, false],
    [-622, -293, -.91, false], [-416, -265, 2.36, true], [-220, -321, .2, false],
    [88, -264, .12, true], [136, -276, -2.76, false], [92, -352, 2.16, true],
    [238, -259, turn, true], [375, -268, -1.1, false], [394, -194, .05, true],
    [530, -264, Math.PI, false], [537, -206, .1, true]])
    liftTruck(d, x, z, direction, load);
  // Clipped beds and walkways in front of the gate offices.
  planted(d, 545, -411, 115, 5, 84, 0, true);
  planted(d, 655, -411, 57, 5, 74);
  planted(d, 474, -375, 23, 7, 96, turn);
  planted(d, 637, -371, 14, 5, 82, turn);
  d.path([[562, -382], [562, -374], [501, -374], [501, -354]], 2.14, P.fresh, .103);
  d.path([[648, -380], [669, -380], [669, -359]], 2.1, P.fresh, .103);
  d.lamps(60, -196, 190, -196, 5, 8);
  d.lamps(467, -363, 513, -363, 3, 8);
}

// Workshops and leafy courts inland. Keep the paved strips narrow
// among the apartment blocks and wider on the approach to a workshop.
export function northQuarter(d) {
  const turn = Math.PI / 2;
  for (const [a, b] of [[-748, -467], [-431, -12], [15, 435], [466, 742]]) {
    planted(d, (a + b) * .5, -427, b - a, 6, b, 0, true);
    d.plate((a + b) * .5, -450, b - a, 2.8, P.fresh, .078);
  }
  for (const x of [-450, 0, 450]) {
    d.plate(x, -440, 9.4, 8, P.tarmac, .094);
    quayRamp(d, x, -420, x ? 10.8 : 9, .8, 10.5);
    for (const z of [-460, -535]) pedestrian(d, x, z, 7, turn);
  }
  for (const x of [-660, -600, -540]) {
    planted(d, x + 14, -500, 85, 9, 600 + x, turn);
    planted(d, x - 15, -500, 84, 5, 601 + x, turn, true);
    d.plate(x + 23, -500, 3.8, 92, P.fresh, .069);
    for (const z of [-538, -502, -463]) d.plate(x + 11, z, 24, 2.14, P.kerb, .117);
  }
  d.plate(-379, -499, 44, 77, P.track, .033);
  d.plate(-380, -500, 31, 13, P.lawn, .083);
  d.plate(-378, -500, 36, 2.8, P.fresh, .11);
  d.plate(-240, -530, 138, 11, P.lawn, .048);
  d.plate(-240, -536, 146, 1.6, P.kerb, .072);
  d.path([[-305, -496], [-305, -465], [-177, -465], [-177, -496]], 3.3, P.fresh, .063);
  d.plate(-235, -489, 108, 2.9, P.kerb, .069);
  for (const x of [-339, -413]) planted(d, x, -499, 93, 9.8, x + 510, turn);
  for (const x of [-26, 26]) planted(d, x, -511, 70, 9, x + 90, turn);
  for (const x of [-704, -477, 414, 477, 730])
    planted(d, x, -495, 85, 9.34, x + 811, turn);
  planted(d, -242, -533, 120, 4, 155, 0, true);
  planted(d, -240, -459, 149, 6.3, 86);
  d.carPark(-722, -497, 27, 1, {seed: 173, fill: .67, yaw: turn});
  d.carPark(-497, -499, 25, 1, {seed: 184, fill: .69, yaw: turn});
  d.carPark(-150, -499, 27, 1, {seed: 187, fill: .84, yaw: turn});
  d.carPark(355, -471, 27, 1, {seed: 256, fill: .74});
  d.carPark(506, -514, 21, 1, {seed: 169, fill: .64, yaw: turn});
  yardRoads(d, [
    [-741, -547, -741, -444, 6], [-741, -547, -460, -547, 6],
    [-433, -541, -433, -443, 6], [-433, -541, -320, -541, 6],
    [-320, -541, -320, -443, 6], [-320, -466, -167, -466, 6],
    [-167, -545, -167, -444, 7], [-167, -545, -37, -545, 7],
    [-167, -461, -8, -461, 7], [11, -461, 396, -461, 8],
    [45, -542, 45, -444, 7.5], [45, -542, 396, -542, 7.5],
    [396, -542, 396, -444, 7.5], [296, -542, 296, -461, 7],
    [492, -539, 492, -441, 6], [492, -463, 714, -463, 6],
    [714, -531, 714, -444, 6],
  ]);
  d.containers(-84, -533, 5, 4, 2, {detailed: true, seed: 83});
  d.materials(-63, -476, 'pallets', {n: 6, seed: 94});
  delivery(d, -89, -476, -turn, 159);
  for (const x of [110, 230]) {
    serviceStrip(d, x, -500, 96, 36, 10, 47);
    d.plate(x, -529, 96, 11, P.old, .065);
    d.containers(x + 18, -529, 4, 3, 2, {detailed: true, seed: x + 1});
    d.materials(x - 25, -529, 'pallets', {seed: x + 8, n: 6});
    for (let i = 0; i < 3; i++)
      delivery(d, x + (i - 1) * 19.2, -475, -turn, x + i, i !== 1);
  }
  truckBays(d, 352, -531, 13, 382, turn);
  d.materials(322, -508, 'blocks', {n: 12, seed: 63});
  d.materials(653, -490, 'timber', {n: 7, seed: 431});
  planted(d, 580, -539, 116, 9, 324);
  planted(d, 582, -479, 92, 6, 455, 0, true);
  d.containers(682, -525, 4, 4, 1, {detailed: true, seed: 248});
  d.cabin(55, -489, turn, P.galv);
  d.cabin(-42, -484, turn, P.cream);
}

// General port surfacing. The marshalling apron is used by several
// scenes. Only pavement and painted guidance belong inside its lanes.
export function loadingDeck(d) {
  const turn = Math.PI / 2;
  yardRoads(d, [
    [-590, -486, 614, -486, 9.6], [-590, -486, -590, -249, 11.8],
    [-200, -514, -200, -486, 11.8], [300, -514, 300, -486, 11.8],
    [-590, -385, 614, -385, 12], [-590, -249, 614, -249, 11],
    [-229, -486, -229, -249, 9.5], [202, -486, 202, -249, 9],
    [404, -486, 404, -249, 11], [614, -486, 614, -249, 11],
  ]);
  for (const [x0, x1, lanes, pitch, z] of [[-562, -246, 4, 14, -477],
    [-210, 190, 4, 14, -477], [214, 380, 3, 16, -478]]) {
    const x = (x0 + x1) * .5, length = x1 - x0;
    d.plate(x, z + lanes * pitch * .5, length + 4, lanes * pitch + 3, P.old, .023);
    for (let i = 0; i < lanes; i++) {
      const mid = z + pitch * (i + .5);
      d.plate(x0 + 13, mid, .46, pitch - 1, yellow, .075);
      d.plate(x1 - 7, mid, .5, pitch - 1, white, .075);
      for (let dx = 30; dx < length - 15; dx += 20) {
        for (const s of [-1, 1]) d.plate(x0 + dx, mid + s * (pitch / 2 - 1.3), .33, 2.6, white, .07);
        if (hash(i + x1, dx) < .31) {
          const span = 4.1 + hash(i, dx) * 7.8;
          d.plate(x0 + dx - 4, mid, span, pitch - .67, patch[(dx + i) % 4], .028);
          d.plate(x0 + dx - 4 + span / 2, mid, .19, pitch - .67, P.joint, .035);
        }
      }
      for (const s of [-1, 1]) {
        d.plate(x, mid + s * 1.5, length - 24, .58, P.joint, .033);
        d.line(x1 - 12, mid, x1 - 16, mid + s * 2, .61, white, .078);
      }
      d.plate(x1 - 17, mid, 11, .7, white, .075);
    }
    for (const dx of [x0 - 3, x1 + 3])
      d.plate(dx, z + lanes * pitch / 2, .42, lanes * pitch + 2, yellow, .079);
    // A diagonal striped island keeps turning room on the apron.
    d.plate(x, -400, length + 1, 10, P.old, .028);
    for (let dx = x0 + 5; dx < x1 - 2; dx += 6.9)
      d.plate(dx, -400, 10.95, .84, yellow, .084, -.92);
    for (const side of [-1, 1]) d.plate(x, -400 + side * 4.51, length, .36, yellow, .078);
  }
  // Slab repairs, drain covers and reversing arcs in the open forecourt.
  for (const [a, b] of [[-564, -249], [-209, 183], [222, 385]]) {
    const length = b - a, x = (a + b) / 2;
    d.plate(x, -310, length, 96, P.old, .024);
    for (const z of [-362, -262]) {
      d.plate(x, z, length, .42, P.joint, .068);
      d.plate(x, z + .5, length, .22, white, .064);
      for (let v = a + 3; v < b; v += 15.5) d.plate(v, z, 1.7, .91, P.dark, .069);
    }
    for (let u = a + 20; u < b - 22; u += 39) {
      d.line(u, -357, u, -267, .32, white, .084, 6, 3);
      d.plate(u, -362, .42, 8, yellow, .08);
      d.plate(u, -262, .42, 8, yellow, .08);
      const k = Math.floor(u);
      const z = -336 + hash(k, 1) * 50, l = 10 + 8 * hash(k, 2), w = 14 + 8 * hash(k, 4);
      d.plate(u + 10, z, l, w, patch[Math.floor(hash(k, 3) * 4)], .032);
      d.plate(u + 10, z + w / 2, l, .23, P.joint, .055);
      d.stain('rubber', u + 17, -309, 6.84, 88, 0, false, .045);
      d.stain('grime', u + 15, -307, 14.5, 37, .04, true);
      if (hash(k, 4) > .45) for (const r of [14, 16.54])
        d.arc(u, -342, r, -1.56, .25, .83, P.joint, .07, 18);
    }
  }
  // Freight and service yards along the two outer edges of the wharf.
  d.containers(-617, -436, 5, 7, 3, {detailed: true, seed: 342, yaw: turn});
  d.containers(-617, -356, 5, 6, 2, {detailed: true, seed: 365, yaw: turn});
  truckBays(d, -617, -284, 12, 92);
  for (const x of [-425, -285, 45, 270, 559]) pedestrian(d, x, -486, 9.6);
  for (const x of [-368, -157, 88, 364]) pedestrian(d, x, -249, 11);
  for (const z of [-457, -408, -367, -315]) d.containers(z < -400 ? 508 : 492, z, z < -400 ? 13 : 11,
    z < -450 ? 7 : 5, z < -400 ? 3 : 2, {detailed: true, seed: 702 + z});
  d.plate(508, -433, 184, .34, yellow, .075);
  for (const x of [419, 599]) d.plate(x, -433, .36, 78, white, .073);
  for (const z of [-471, -443, -421, -396, -354, -330, -279]) {
    d.line(418, z, 598, z, .3, yellow, .075, 6, 2);
    d.stain('rubber', 508, z + 2.2, 170, 3.2, .01, false, .08);
  }
  truckBays(d, 586, -335, 16, 138);
  d.cabin(586, -282, 0, P.cream, 12);
  for (const [x, z, yaw] of [[498, -445, .08], [438, -425, 0], [543, -420, Math.PI], [460, -304, .05], [551, -280, -.06]])
    delivery(d, x, z, yaw, x, x % 2 === 0);
  for (const [x, z, yaw] of [[-609, -397, turn], [445, -440, .41], [540, -431, 2.3],
    [532, -375, -.42], [420, -327, 0], [515, -303, .25]])
    liftTruck(d, x, z, yaw, x % 2 === 1);
  stockpile(d, 452, -268, 'form', 11, 3, 250);
  stockpile(d, 535, -267, 'timber', 5, 3, 339);
  d.carPark(539, -504, 30, 1, {seed: 84});
  d.carPark(-57, -505, 21, 1, {seed: 95});
  for (const x of [-514, -306, 158, 417]) {
    d.cabin(x, -505, 0, x < 0 ? P.cream : P.galv, 14);
    d.materials(x + (x === 417 ? -18 : 16), -505, 'blocks', {n: 7, seed: x});
  }
}

// Back lots at the eastern port. Short distributor roads serve the
// north and south sides of the sheds, so traffic can reach each door.
export function backPort(d,details={}) {
  const turn = Math.PI / 2;
  yardRoads(d, [
    [-781, -555, 890, -555, 10], [-776, -720, 890, -720, 8], [-776, -886, 890, -886, 7],
    [-700, -886, -700, -555, 8], [600, -886, 600, -555, 9], [870, -886, 870, -555],
    [-200, -886, -200, -720], [300, -886, 300, -720], [44, -886, 44, -720, 8],
    [-482, -886, -482, -720, 7], [352, -886, 352, -720, 7],
    [542, -886, 542, -720, 7], [352, -807, 542, -807, 7],
    [-482, -864, -200, -864, 6], [44, -766, 300, -766, 6],
    [-700, -581, 870, -581, 8], [-700, -706, 870, -706, 8],
    [-200, -581, -200, -536, 11.8], [300, -581, 300, -536, 11.8],
    [-539, -706, -539, -555], [-335, -720, -335, -581], [-133, -720, -133, -581],
    [102, -720, 102, -555], [350, -720, 350, -581], [746, -720, 746, -555],
    [-764, -555, -764, -356, 7.6], [-651, -555, -651, -356, 7.6],
    [-764, -356, -651, -356, 7.6], [-764, -450, -651, -450, 7.6],
    [657, -555, 657, -356, 8], [735, -555, 735, -355, 8], [886, -555, 886, -356, 8],
    [657, -518, 886, -518], [657, -356, 886, -356],
  ]);
  for (const x of [-200, 300]) {
    quayRamp(d, x, -520, 11.8, 1.05, 10.2);
    pedestrian(d, x, -541, 11.8, turn);
  }
  quayRamp(d, 735, -350, 8, .45, 5.8);
  for (const x of [-674, -376, -224, 62, 276, 385, 574, 838]) pedestrian(d, x, -555, 10);
  for (const x of [-675, -466, -269, -52, 251, 478, 669]) pedestrian(d, x, -720, 8);

  // Material storage west of the gate and general freight on the coast.
  for (const z of [-505, -482, -420, -384])
    d.containers(-709, z, 6, z === -384 ? 6 : 5, 2, {detailed: true, seed: 960 + z});
  d.shed(-723, -534, 53, 14, 5.4, {roof: P.roofGrey, doors: 3, apron: 7, seed: 142});
  d.cabin(-674, -534, 0, P.roofBlue, 19);
  for (const z of [-518, -467, -432, -370]) {
    d.plate(-708, z, 85, .25, white, .076);
    delivery(d, -727 + Math.sin(z) * 17, z + 2.7, z % 3 ? 0 : Math.PI, 593 + z);
  }
  d.plate(-708, -402, 85, .28, yellow, .085);
  d.lamps(-772, -512, -772, -376, 5, 11);
  d.shed(693, -484, 49, 34, 8, {roof: P.roofGreen, seed: 143, doors: 3, apron: 12});
  stockpile(d, 693, -435, 'plate', 4, 4, 305);
  stockpile(d, 693, -409, 'tarp', 9, 5, 314);
  d.cabin(690, -381, 0, P.cream, 17);
  for (const x of [676, 694]) delivery(d, x, -458, -turn, x);
  d.shed(814, -388, 78, 26, 7, {roof: P.roofGrey, seed: 168, doors: 4, apron: 11});
  d.materials(759, -388, 'pallets', {seed: 174, n: 12});
  planted(d, 864, -439, 123, 8, 79, turn);
  planted(d, 819, -502, 99, 7, 81, 0, true);
  planted(d, 759, -468, 78, 8, 193, turn, true);
  // Paved strips, trees and short-stay parking along the coast road.
  for (const [a, b] of [[-629, -237], [-168, 270], [334, 627]]) {
    const length = b - a;
    d.plate((a + b) / 2, -531, length, 3.7, P.kerb, .067);
    for (let u = a; u + 86 < b; u += 99) {
      if (hash(148, u) < .48) d.carPark(u + 41, -540, 30, 1, {fill: .58, seed: 653 + u});
      else planted(d, u + 41, -540, 82, 11.5, 899 + u, 0, true);
    }
  }
  // Five original workshops retain their building footprints.
  for (const args of [[-430, -640, 150, 50, 13, 11], [-230, -640, 150, 50, 13, 12],
    [240, -640, 150, 50, 13, 14], [470, -640, 110, 70, 13, 15],
    [-613, -665, 102, 48, 10, 174], [130, -800, 92, 36, 10, 35],
    [130, -852, 92, 30, 9, 36], [232, -826, 30, 60, 8, 37]])
    serviceStrip(d, ...args);
  vaultDetails(d, -20, -650, 180, 60, 14, 13, null, 6, details.fallback);
  for (const [x, z, n, width] of [[-430, -615, 5, 150], [-230, -615, 5, 150],
    [-20, -620, 6, 180], [240, -615, 5, 150], [470, -605, 4, 110]]) {
    for (let i = 0; i < n; i++) {
      const dx = x + width * ((i + .5) / n - .5), k = Math.round(dx + 773);
      d.plate(dx, z + 8, 11, 14, i % 2 === 1 ? P.old : P.fresh, .11);
      for (const s of [-1, 1]) d.plate(dx + s * 5.72, z + 9, .32, 16, yellow, .129);
      if (hash(k) > .52 && !(x === 470 && i === 3))
        delivery(d, dx, z + 8.3, -turn + .042 * (hash(k, 94) - .5), k, i % 3 !== 0);
      else d.stain('oil', dx, z + 7, 7.3, 14.2, .04, true, .14);
    }
    d.plate(x, -690, width, 19, P.old, .035);
    d.containers(x - width * .18, -689, n, 4, 2, {detailed: true, seed: 702 + x});
    d.materials(x + width * .22, -689, 'pallets', {n: 11, seed: x + 591});
    d.cabin(x + width * .4, -689, 0, P.cream);
    d.fence([[x - width / 2, -699], [x + width * .3, -699]], 1.5);
  }
  d.shed(-613, -665, 102, 48, 10, {roof: P.roofGrey, doors: 4, apron: 16, seed: 174});
  d.carPark(-743, -644, 33, 2, {yaw: turn, seed: 351, fill: .52});
  planted(d, -773, -641, 126, 9, 312, turn);
  planted(d, -718, -641, 112, 8, 351, turn, true);
  planted(d, -518, -645, 80, 8, 352, turn);
  stockpile(d, -649, -609, 'form', 12, 5, 285);
  stockpile(d, -577, -609, 'timber', 5, 6, 319);
  stockpile(d, 134, -651, 'plate', 7, 7, 212, turn);
  stockpile(d, 135, -606, 'tarp', 6, 3, 197);
  truckBays(d, 377, -633, 17, 235);
  d.cabin(386, -683, 0, P.galv, 17);
  d.shed(563, -639, 84, 35, 10, {yaw: -turn, roof: P.roofBlue, seed: 267, doors: 3, apron: 12});
  d.containers(639, -662, 4, 5, 2, {detailed: true, seed: 336, yaw: turn});
  stockpile(d, 701, -609, 'tarp', 9, 6, 294);
  d.carPark(799, -597, 26, 1, {seed: 407});
  for (const x of [767, 836]) planted(d, x, -648, 70, 8, x, turn);
  for (const [x, z, angle] of [[-721, -402, .28], [-597, -624, 2.38], [-259, -599, .09],
    [36, -681, 2.83], [149, -598, -.31], [438, -596, .06], [691, -420, 2.38]])
    liftTruck(d, x, z, angle, x % 2 === 0);
  campus(d);
}

// A tree-lined residential area around the original athletics field, with
// parking, steps and footpaths connecting the office courts to the road.
function campus(d) {
  const turn = Math.PI / 2;
  for (const [a, b] of [[-780, -711], [-690, -494], [-470, -244], [-179, 27], [617, 764]]) {
    const x = (a + b) / 2, l = b - a;
    d.plate(x, -802, l, 149, P.lawn, .027);
    d.plate(x, -874, l, 3, P.fresh, .075);
    d.plate(x, -733, l, 3, P.fresh, .078);
    for (const edge of [a, b]) d.plate(edge, -803, 2.8, 145, P.fresh, .082);
  }
  planted(d, -773, -799, 125, 9, 409, turn);
  d.carPark(-741, -793, 36, 2, {seed: 251, fill: .71, yaw: turn});
  d.cabin(-738, -856, 0, P.cream);
  for (const x of [-642, -546]) {
    d.plate(x, -802, 3, 145, P.kerb, .08);
    for (const z of [-758, -790, -822, -854]) {
      d.plate(x, z + 10, 86, 3.2, P.kerb, .086);
      for (const s of [-1, 1]) {
        d.plate(x + s * 23, z + 11, 2.1, 9, P.fresh, .092);
        planted(d, x + s * 16, z + 15, 22, 5.4, x + z + s);
      }
    }
  }
  planted(d, -596, -798, 130, 7.5, 420, turn, true);
  planted(d, -501, -800, 130, 7.5, 421, turn);
  planted(d, -465, -796, 105, 7.5, 422, turn);
  for (const x of [-423, -339]) planted(d, x, -741, 73, 5, 423 + x, 0, true);
  sportsField(d, -384, -802, 74, 27, 8);
  // Sand pits and low bleachers along the outside of the oval.
  for (const x of [-414, -356]) {
    d.plate(x, -840, 41, 6.1, soil, .06);
    for (let i = 0; i < 3; i++) {
      d.box(x, -838 - i * 1.26, 32, 1.26, .5 + .58 * i, P.render);
      d.box(x, -838 - i * 1.26, 31, .64, .2, P.roofBlue, .5 + .58 * i);
      for (const dx of [-10, 0, 10])
        d.box(x + dx, -838 - i * 1.26, 1.58, 1.26, .26, P.fresh, .5 + .58 * i);
    }
  }
  for (const dx of [-32, 32]) {
    d.plate(-384 + dx, -763, 48, 3, P.old, .075);
    d.plate(-384 + dx + 17, -763, 10, 4.33, P.kerb, .086);
    d.plate(-384 + dx + 17, -763, 9.4, 3.73, P.coral, .092);
  }
  d.plate(-283, -798, 3.4, 120, P.kerb, .045);
  for (const z of [-819, -841]) d.court(-282, z);
  planted(d, -252, -800, 120, 9, 427, turn);
  d.carPark(-224, -802, 37, 1, {seed: 173, fill: .54, yaw: turn});
  for (const x of [-155, 14]) {
    planted(d, x, -801, 125, 12, x + 412, turn);
    d.plate(x - 12, -803, 4.3, 128, P.kerb, .081);
  }
  planted(d, -70, -773, 56, 11, 455, 0, true);
  planted(d, -70, -821, 134, 7, 456);
  d.plate(-70, -804, 4, 137, P.kerb, .045);
  d.shed(-80, -849, 89, 24, 9, {style: 'hip', roof: P.roofRed, seed: 432});
  d.carPark(69, -816, 33, 1, {seed: 240, fill: .45, yaw: turn});
  d.containers(228, -785, 4, 3, 2, {detailed: true, seed: 252});
  d.materials(219, -744, 'timber', {n: 9, seed: 392});
  for (const x of [271, 324, 567]) planted(d, x, -806, 130, 9.8, x, turn);
  for (const x of [376, 530]) d.plate(x, -807, 7, 135, P.concrete, .055);
  for (const z of [-788, -828]) {
    for (let i = 0; i < 24; i++)
      d.plate(392 + i * 5, z, .28, 12, white, .077);
    d.plate(449.5, z, 115, .3, yellow, .077);
  }
  d.containers(440, -873, 9, 3, 1, {seed: 389});
  planted(d, 653, -756, 53, 10, 520);
  planted(d, 695, -800, 130, 8.8, 521, turn, true);
  d.plate(693, -800, 143, 3.3, P.kerb, .09);
  d.shed(655, -850, 47, 28, 8, {roof: P.roofRed, style: 'hip', seed: 523});
  d.plate(809, -745, 77, 9, P.fresh, .065);
  planted(d, 852, -805, 111, 7, 524, turn);
  planted(d, 808, -854, 67, 8, 525, 0, true);
}

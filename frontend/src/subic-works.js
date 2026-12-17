// Subsidiary shops, dispatch lanes and stock yards around the older sheds.
// The long roofs at the back of each lot are broken into bays of different
// lengths, with painted and unpainted sections like the roof strips in the photos.
import {tone} from './target-core.js';
import {hash, paint, P} from './target-works.js';
import {delivery, liftTruck, officeHut, pedestrian, quayRamp, stockpile, truckBays, vaultDetails, yardRoads} from './harbour-detail.js';

const turn = Math.PI / 2;
const faded = [0xbdbfc1, 0xa2adb1, 0x8b8c99, 0xa09aa4, 0xaba3a9, 0xc9c7c0].map(c => tone(c, .91, .69));
const dirt = [0x9b8972, 0x9d917e, 0xb1a494, 0xa9a59a].map(c => tone(c, .28, .55));
const chalk = paint(0xf3eedc), buff = paint(0xe5b350);
const select = (list, a, b) => list[Math.floor(hash(a, b) * list.length)];

function annex(d, x, z, len, depth, seed, yaw = 0) {
  d.in(x, z, yaw, () => {
    const h = 4.4 + 3.2 * hash(seed, 28);
    const roof = select(faded, seed, 12), front = depth * .5;
    d.box(0, 0, len, depth, h, P.wall);
    d.box(0, 0, len + 1.1, depth + 1.1, .32, P.roofDark, h);
    d.plate(0, 0, len + .83, depth + .75, roof, h + .34);
    d.plate(0, 0, len, .37, P.galv, h + .38);
    const n = Math.ceil(len / 9.3);
    for (let i = 0; i < n; i++) {
      const q = len * ((i + .5) / n - .5);
      const width = hash(seed, i) < .37 ? .67 : 1.72;
      d.plate(q, -.65, width, depth - 4.3, hash(seed, i + 22) < .54 ? P.galv : P.steel, h + .36);
      if (i % 2 === 0) d.box(q, front, 4.2, .17, h * .75, P.door);
    }
    for (const s of [-1, 1]) {
      d.plate(s * (len / 2 - 1), 0, .26, depth + .8, P.galv, h + .41);
      d.stain('grime', s * len / 2, 0, 3.6, depth + 1, 0, false, .132);
    }
    d.plate(0, front + 2.61, len, 5.18, P.fresh, .075);
    d.claim(0, 0, len, depth, 2);
  });
}

function grove(d, trees, x, z, len, seed, yaw = 0, height = 3.8) {
  d.in(x, z, yaw, () => {
    d.plate(0, 0, len + 1, 8.2, P.earth, .054);
    d.plate(0, 0, len, 7.27, P.lawn, .062);
    for (let i = 3.2, j = 0; i < len; i += 5.4, j++) {
      if (hash(seed, 47 + j) < .25) continue;
      const h = 3.41 + 5.4 * hash(seed, j), v = 3.74 * (hash(seed, j + 31) - .5);
      const [a,b]=d.where(i-len/2,v);
      trees?.push({x:a,z:b,r:h*.56,y:height+.04,
        near:true,palm:hash(seed,j+337)<.114});
    }
  });
}

export function dispatchRoutes(d) {
  const links = [
    [-1336, -214, -1336, 227, 8], [-1336, -214, -1163, -214, 8],
    [-1163, -235, -278, -235, 8], [-1336, -92, -278, -92, 9],
    [-1423, 69, 330, 69, 11], [-1336, 227, -166, 227, 9],
    [-278, -235, -278, 69, 9], [-166, 69, -166, 362, 10],
    [330, 69, 330, 761, 11], [53, 761, 330, 761, 9],
    [53, 598, 53, 761, 9], [53, 406, 330, 406, 8], [53, 406, 53, 598, 9],
    [53, 518, 330, 518, 8], [53, 631, 330, 631, 8],
    [-278, -44, 330, -44, 8], [330, -44, 330, 69, 11],
    [-166, -44, -166, 69, 8], [-30, -44, -30, 69, 8],
    [-122, -307, 174, -307, 9], [174, -307, 174, -553, 9],
    [-634, -270, -634, -235, 9], [-550, 227, -550, 285, 8],
  ];
  for (let i = 0; i < 5; i++) {
    const x = -1163 + 177 * i;
    links.push([x, -235, x, 227, 8]);
  }
  yardRoads(d, links);
  // The spur bends into the southern work lots before the first stack.
  d.road([[-166, 361], [-145, 397], [-109, 406], [53, 406]], 9, P.tarmac, .109);
  d.road([[-278, -222], [-196, -272], [-122, -307]], 9, P.tarmac, .109);
  for (let i = 0; i < 6; i++) {
    const x = -1250 + 177 * i;
    pedestrian(d, x - 30, 69, 11);
    pedestrian(d, x + 21, -92, 9);
  }
  for (const z of [97, 400, 527, 749]) pedestrian(d, 330, z, 11, turn);
  pedestrian(d, -223, 69, 11);
}

// Ground-level concrete pads sit below the marks and beneath the older
// buildings. Replace one bay at a time, leaving strips of older paving.
export function workLot(d, i, row, x, z, length, h, trees) {
  const seed = row * 104 + i + 291;
  d.plate(x, z, 158, 66, select(dirt, seed, 3), .022);
  d.plate(x, z + 26.8, length + 8, 74, P.old, .028);
  d.plate(x, z + 42, length - 3, 29, P.concrete, .031);
  for (let a = -3; a <= 3; a++) {
    const q = x + a * length / 7;
    d.plate(q, z + 60, length / 7 - .14, 7.47, select(dirt, seed, a), .064);
    d.plate(q, z + 64, length / 7, .27, buff, .078);
    d.plate(q, z - 29.38, length / 7 - .13, 4.58, P.concrete, .056);
    d.box(q, z - 27.18, .47, .53, h - .34, P.galv);
    d.box(q, z - 27.19, .78, .64, .76, P.roofDark);
  }
  for (const side of [-1, 1]) {
    d.stain('grime', x + side * length / 2, z, 4.53, 56, 0, false, .136);
    d.plate(x + side * (length / 2 + .92), z, 1.71, 55, P.fresh, .067);
    d.box(x, z + side * 27, length + 1, .53, .54, P.steel, h - .32);
  }
  if (length < 115 && row !== 0) {
    annex(d, x - 67, z + 5, 53, 12, seed, turn);
    if (hash(seed, 1) > .2) grove(d, trees, x + 72, z + 3, 66, seed, turn);
  }
  const v = z - 48;
  if (row === 0) return;
  d.plate(x, v, 147, 27, select(dirt, seed, 1), .034);
  const span = 38 + 32 * hash(seed, 2);
  if (hash(seed, 5) > .23) annex(d, x + 33, v - 1, span, 15, seed + 56);
  else grove(d, trees, x + 29, v - 1, 65, seed + 56);
  if ((i + row) % 3 === 0) {
    d.cabin(x - 48, v, 0, P.galv, 18);
    d.materials(x - 22, v, 'blocks', {n: 4, seed});
  } else {
    annex(d, x - 47, v - 1, 42, 13, seed + 61);
  }
}

export function arrivals(d, trees) {
  // Service buildings, traffic islands and timber storage along the two
  // outside rows of dispatch, behind the wider main fabrication sheds.
  for (const [x, len, seed] of [[-1115, 77, 213], [-997, 128, 411], [-860, 91, 412],
    [-746, 108, 533], [-537, 115, 644], [-398, 124, 645]]) {
    annex(d, x, -257, len, 16, seed);
  }
  for (const [x, len, seed] of [[-1280, 95, 315], [-1140, 132, 511], [-1000, 112, 716],
    [-815, 160, 818], [-663, 118, 872], [-447, 156, 919]]) {
    annex(d, x, 258, len, 19, seed, Math.PI);
    if (x !== -447) grove(d, trees, x, 277, len, seed + 2);
  }
  grove(d, trees, -1365, -56, 186, 11, turn);
  grove(d, trees, -1387, 148, 122, 13, turn);
  d.plate(-1395, 62, 39, .51, chalk, .174);
  for (const s of [-1, 1]) officeHut(d, -1392, 69 + s * 12, 7, 3.4, P.cream);
  d.shed(-230, 296, 77, 22, 8, {seed: 75, doors: 3, roof: faded[3], apron: 11});
  grove(d, trees, -238, 266, 74, 31);
  d.cabin(-212, 253, 0, P.galv, 19);
  d.plate(-226, -13, 81, 40, P.old, .04);
  d.containers(-226, -12, 4, 5, 1, {seed: 56});
  truckBays(d, -222, 37, 9, 16, -turn);
  d.plate(-101, 7, 116, 79, P.old, .041);
  annex(d, -100, -16, 93, 15, 48);
  stockpile(d, -103, 19, 'timber', 6, 4, 571);
  d.plate(157, -4, 67, 7, P.fresh, .11);
  grove(d, trees, 187, -25, 117, 630);
  grove(d, trees, 187, 40, 117, 631);
  d.containers(277, -3, 3, 6, 2, {seed: 71});
  officeHut(d, 309, 29, 6, 3.9, P.white);
  // North pier, with an irregular paved laydown and a lane down the middle.
  d.plate(90, -263, 59, 46, select(dirt, 54, 2), .028);
  d.containers(6, -257, 6, 5, 2, {seed: 66});
  stockpile(d, 91, -261, 'plate', 5, 4, 90);
  annex(d, -126, -253, 103, 18, 635);
  grove(d, trees, -48, -384, 82, 229);
  delivery(d, -30, -329, -turn, 855);
  d.cabin(85, -343, 0, P.cream, 21);
  d.plate(142, -449, 30, 202, P.concrete, .036);
  d.shed(145, -413, 81, 20, 7, {yaw: turn, roof: P.white, doors: 4, seed: 356, apron: 8});
  d.containers(144, -510, 5, 4, 2, {seed: 649, yaw: turn});
  d.containers(202, -355, 4, 3, 1, {seed: 651, yaw: turn});
  liftTruck(d, 192, -394, turn, true);
  for (const x of [139, 201]) d.plate(x, -558, 33, .28, buff, .083);
}

export function freightApron(d, trees) {
  for (let i = 0; i < 5; i++) {
    const z = i * 63 + 114;
    d.plate(82, z + 29, 486, 12.73, P.old, .056);
    d.plate(-109, z, 17, 22, P.concrete, .078);
    d.figures(String(i + 1), -110, z, 8, chalk, .12);
    d.line(-158, z + 29, 321, z + 29, .31, chalk, .127, 4, 8);
    for (let j = -97; j <= 293; j += 94) {
      d.plate(j, z, .38, 24, buff, .132);
      for (const s of [-1, 1]) d.plate(j + s * 4.55, z + 7, 1.67, .35, chalk, .145);
    }
    if (i % 2 === 1) delivery(d, 219 - i * 57, z + 31, Math.PI, 317 + i);
    if (i % 2 === 0) liftTruck(d, 304, z + 11, turn, true);
  }
  d.plate(373, 182, 44, 391, P.old, .042);
  for (let j = 0; j < 4; j++) {
    const z = -23 + j * 102;
    d.line(347, z, 347, z + 86, .34, buff, .063, 4, 6);
    d.plate(398, z, 19, .51, chalk, .105);
    d.plate(372, z, 35, .29, chalk, .12);
    d.stain('rubber', 368, z + 50, 1.14, 90, 0, false, .112);
    if (j > 0) d.containers(373, z, 3, 4, 2, {seed: 151 + j, yaw: turn});
  }
  for (let i = 0; i < 3; i++) {
    const z = 466 + 113 * i;
    vaultDetails(d, 205, z, 182, 77, 23, 52 + i, {roofOnly: true});
    d.plate(207, z + 48, 183, 15, P.old, .04);
    d.plate(206, z - 40, 184, 4.3, P.fresh, .055);
    for (let j = -5; j <= 5; j++) {
      const x = 205 + j * 16.5;
      d.plate(x, z - 40, .19, 4.2, P.joint, .08);
      d.box(x, z - 38.57, .56, .75, 23, P.steel);
      d.box(x, z - 38.74, .88, .82, 1.26, P.roofDark);
    }
    d.cabin(84, z, turn, faded[i], 28);
    delivery(d, 156, z + 44.7, i % 2 ? Math.PI : 0, 147 + i);
  }
  // Residual wedge between the old, oblique bank and the new grid.
  // Two parallel shops run up the inside of the treeline.
  grove(d, trees, -73, 601, 376, 182, -1.06);
  d.plate(-29, 483, 142, 107, P.old, .026);
  annex(d, -71, 455, 108, 27, 442);
  annex(d, -51, 514, 86, 24, 445);
  d.plate(28, 504, 32, 135, P.concrete, .051);
  d.containers(-21, 567, 6, 6, 2, {seed: 147});
  d.shed(9, 634, 53, 28, 9, {seed: 65, roof: faded[4], doors: 3, apron: 8, yaw: turn});
  d.road([[-91, 485], [31, 485], [31, 518], [53, 518]], 7, P.tarmac, .106);
  d.cabin(9, 684, 0, P.cream, 14);
  d.plate(394, 592, 102, 318, select(dirt, 76, 19), .04);
  d.line(412, 438, 412, 752, .44, buff, .089, 5, 5);
  for (const z of [430, 538, 650, 756]) {
    d.line(349, z, 403, z, .38, chalk, .075);
    d.plate(405, z, 2.79, .91, P.dark, .097);
  }
  officeHut(d, 377, 789, 6, 3.45, P.white);
  delivery(d, 413, 769, .175, 625);
  annex(d, 245, 795, 129, 29, 773);
  grove(d, trees, 246, 821, 145, 316);
  d.containers(121, 790, 6, 5, 1, {seed: 821});
  d.containers(436, 612, 7, 5, 2, {seed: 629, yaw: turn});
  d.containers(439, 481, 5, 5, 2, {seed: 734, yaw: turn});
  d.containers(441, 715, 6, 4, 2, {seed: 741, yaw: turn});
}

export function roadRamps(d, trees) {
  // Tie the inland approaches (3.0 m elevation) to the raised apron.
  d.in(-1429, 69, turn, () => quayRamp(d, 0, 0, 12, .8, 16));
  quayRamp(d, -634, -274, 9, .8, 13);
  d.in(-550, 289, Math.PI, () => quayRamp(d, 0, 0, 9, .8, 13));
  // A small cluster of businesses by the bend in the approach road.
  d.plate(-1534, -30, 157, 174, P.gravel, .019);
  d.plate(-1534, -32, 143, 159, P.old, .025);
  d.road([[-1534, 91], [-1534, -91]], 8, P.tarmac, .076);
  for (const [x, yaw] of [[-1573, turn], [-1491, -turn]]) {
    annex(d, x, -58, 88, 31, 2216 + x, yaw);
    annex(d, x, 19, 43, 23, 2217 + x, yaw);
    d.plate(x, -7, 36.71, 4.5, P.fresh, .051);
  }
  grove(d, trees, -1465, -21, 130, 77, turn, 3);
  grove(d, trees, -1535, -127, 142, 199, 0, 3);
  d.plate(-1540, 219, 141, 129, P.earth, .021);
  d.plate(-1537, 206, 116, 101, P.old, .03);
  d.road([[-1505, 79], [-1505, 159], [-1505, 243]], 7, P.tarmac, .11);
  annex(d, -1554, 191, 61, 22, 378);
  d.containers(-1555, 232, 5, 5, 2, {seed: 77});
  for (const i of [-1, 1]) grove(d, trees, -1537 + i * 64, 222, 95, 86 + i, turn, 3);
  for (const x of [-1228, -1037, -818]) {
    d.plate(x, -355, 124, 80, P.gravel, .017);
    const warehouse = x === -1037;
    if (warehouse) {
      annex(d, x + 18, -367, 54, 17, x + 2754);
      annex(d, x + 12, -337, 53, 13, x + 2794);
    } else annex(d, x + 18, -367, x === -818 ? 74 : 59, 26, x + 2754);
    d.stain('grime', x + 25, -344, 56, 37, -.14, true, .111);
    d.cabin(x - 39, -373, 0, faded[3], 19);
    const join = -528 + 101 * (x - 29 + 1510) / 747;
    d.road([[x - 29, -335], [x - 29, join]], 6, P.tarmac, .065);
    grove(d, trees, x - 55, -354, 76, 1731 + x, turn, 3);
    if (!warehouse) for (let i = -2; i <= 2; i++) {
      d.plate(x + 17 + i * 12, -341, .25, 12, chalk, .088);
      if (hash(x, i) < .6) d.box(x + 22 + i * 12, -338, 3.4, 7.1, 2.57, faded[i + 2]);
    }
  }
}

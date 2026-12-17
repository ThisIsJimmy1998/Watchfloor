// A small passenger quay at the western tip of the peninsula. The two
// piers sit on piles. The reclaimed apron behind them is solid fill.
import {P, hash} from './target-works.js';
import {ferry, launch} from './harbour-craft.js';
import {parking} from './airfield-courts.js';
import {housing} from './airfield-district.js';
import {van} from './airfield-vehicles.js';

function pier(d, x, z, length, w, lamp) {
  d.box(x, z, length, w, 1.08, P.concrete, -.93);
  const n = Math.floor(length / 18);
  for (let i = 0; i < n; i++) {
    const u = x + (i - .5 * (n - 1)) * 18;
    d.box(u, z, 1.35, w, .6, P.old, -1.5);
    d.plate(u, z, .11, w, P.joint, .163);
    for (const s of [-1, 1]) {
      const edge = z + s * w * .5;
      d.pole(u, edge - s * 1.2, .62, 3.5, P.render, -4.35);
      d.box(u, edge, 1.3, .94, 2.1, P.rubber, -2.3);
      d.pole(u, edge - s * 1.2, .24, .75, P.dark, .16);
      d.pole(u, edge - s * 1.2, .33, .11, P.black, .87);
      if (i % 4 === 1 && s === -Math.sign(z)) lamp(u + 2, edge - s * 1.2, 0, s);
    }
  }
  for (const s of [-1,1]) {
    d.box(x, z + s * (w/2 - .4), length, .46, .26, P.fresh, .15);
    d.plate(x, z + s * (w/2 - 2.3), length, .23, P.plant, .164);
  }
}

function boats(d) {
  ferry(d, -3710, 49, 78, Math.PI);
  ferry(d, -3680, -86, 61, 0);
  d.brow(-3695, 36, 6.7, .72, -Math.PI / 2);
  d.brow(-3694, -73.8, 7.5, .72, Math.PI / 2);
  d.mooring(-3748, 38.4, .7, -3738.24, 45.46, 1.48, .19);
  d.mooring(-3676, 38.4, .7, -3676.22, 43.12, 1.43, .13);
  d.mooring(-3719, -76, .7, -3706.41, -81.40, 1.43, .17);
  d.mooring(-3650, -76, .7, -3657.92, -83.23, 1.48, .14);
  // Low floating landing on the inside of the passenger pier.
  d.box(-3708, 14.4, 106, 3.2, .7, P.timber, -3.18);
  d.brow(-3659, 18.9, 5.1, -2.6, Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const x = -3748 + 26 * i;
    launch(d, x, 9.5, Math.PI, 14 + 6 * hash(702, i), 4.4, 923 + i);
    d.pole(x - 9, 14.3, .21, 4.8, P.old, -5);
    d.mooring(x - 9, 14.3, -1.6, x - 3, 11.1, -1.63);
  }
  // A scattering of small craft, in the lee of the town and further
  // round the bay where the narrow channel opens to the river.
  for (const [x, z, n, yaw] of [[-3500,-460,5,.63],[-3025,-1560,7,-.42],
    [-3040,-2030,8,-.34],[-4790,580,4,.46],[-3660,840,3,-.28]]) {
    for (let i = 0; i < n; i++) {
      const seed = n * 41 + i, length = 9.4 + hash(seed, x) * 9;
      const a = x + (i % 3 - 1) * 69 + hash(seed, z) * 24;
      const b = z + Math.floor(i / 3) * 87 + hash(seed, 17) * 31;
      launch(d, a, b, yaw + hash(seed, 34) * .67, length, .278 * length, seed);
    }
  }
}

function terminal(d, lots, lamp) {
  // Clerestory and broad eaves over the passenger doors.
  d.shed(-3358, 57, 103, 38, 10, {roof: P.roofBlue, style: 'vault', seed: 12});
  d.box(-3358, 37.72, 98, .62, 6.8, P.glass, .17);
  d.box(-3358, 37.96, 101, .84, 1.52, P.glass, 7.6);
  d.box(-3358, 33.9, 106, 8.2, .38, P.fresh, 4.32);
  d.box(-3358, 29.8, 106, .23, .67, P.roofBlue, 4.1);
  d.box(-3358, 33.55, 110, 8.7, .32, P.concrete);
  for (let i = -8; i <= 8; i++) {
    const x = -3358 + i * 6;
    d.box(x, 37.2, .37, .72, 9.6, P.white);
    if (i % 2 === 0) d.box(x, 30.25, .53, .53, 4.3, P.white);
    else d.box(x, 36.91, 2.92, .18, 3.46, P.door);
    if (i % 3 === 2) d.box(x, 32.5, 3.5, .55, .6, P.timber, .27);
  }
  d.shed(-3470, 46, 54, 24, 6, {roof: P.roofGrey, seed: 21, plant: false});
  d.box(-3467, 33.8, 47, .52, 3.6, P.glass, 1);
  for (let i = 0; i < 10; i++) d.box(-3489 + i * 5, 33.4, .22, .47, 5.9, P.cream);
  d.box(-3426, 51, 34, 10, 4.1, P.glass);
  d.box(-3426, 51, 35, 11, .26, P.white, 4.1);
  d.plate(-3579, 27, 265, 4.7, P.fresh, .17);
  for (let i = 0; i < 27; i++) for (const side of [-1, 1])
    d.box(-3710 + 10 * i, 27 + side * 2.4, .22, .22, 4.24, P.white, .12);
  d.taper(-3580, 27, 265, 6.7, .85, P.roofBlue, 4.3, 0, 1, 0);
  for (let i = 0; i < 12; i++) d.box(-3701 + i * 21, 27, .3, 5.2, .34, P.steel, 4);
  for (const side of [-1, 1]) {
    const x = -3358 + side * 51.5;
    d.box(x, 57, .32, 33, 5.5, P.glass, .8);
    d.box(x, 57, .44, 33, 2.7, P.glass, 7.03);
    d.box(x + side * 1.7, 57, 4.2, 35, .32, P.fresh, 6.42);
    for (let j = 0; j < 7; j++) d.box(x + side * .29, 42 + j * 5, .38, .36, 10, P.cream);
    d.box(x, 57, .47, 6.3, 3.22, P.door);
    d.box(x + side * 2.1, 57, 5.1, 7.7, .21, P.roofBlue, 3.54);
    for (const s of [-1, 1]) d.box(x + side * 4, 57 + s * 3.52, .31, .39, 3.5, P.white);
    const end = -3470 + side * 27;
    d.box(end, 46, .39, 19, 3.4, P.glass, 1.32);
    d.box(end + side * .1, 46, .47, 19, .49, P.roofBlue, 4.72);
    for (const v of [38,42,46,50,54]) d.box(end + side * .27, v, .18, .22, 5.51, P.white);
  }
  d.box(-3441, 31, 16.2, 6.3, .31, P.fresh, 4.3);
  d.box(-3435, 31.4, .34, .34, 4.51, P.white);
  d.box(-3435, 34.3, 17.1, 2.1, .33, P.old);
  // A double row of parked cars and the drop-off lane.
  parking(d, lots, -3379, -11, 2, 502, .68);
  parking(d, lots, -3336, -11, 2, 506, .59);
  d.road([[-3250,5],[-3410,5],[-3430,16],[-3430,23],[-3300,23],[-3250,5]], 8, P.tarmac, .092);
  for (let i = 0; i < 7; i++) {
    d.plate(-3402.5 + i, 23, .52, 8, P.fresh, .117);
    const u = -3390 + i * 13;
    d.plate(u, 14.64, 11.4, 5.8, P.patch, .104);
    if (i % 3 !== 2) van(d, u, 14.64, 0, i !== 3, .11);
    d.plate(u + 6.1, 14.64, .16, 5, P.white, .112);
  }
  for (const x of [-3406,-3357,-3308]) lamp(x, 10.2, 0, 1);
}

function freight(d, lamp) {
  d.shed(-3325, -76, 74, 41, 8, {roof: P.roofGrey, doors: 2, seed: 13, yaw: Math.PI});
  d.containers(-3420, -96, 4, 4, 2, {seed: 8, detailed: true});
  d.containers(-3472, -30, 3, 4, 2, {seed: 194, detailed: true});
  d.containers(-3414, -20, 2, 6, 1, {seed: 113});
  d.road([[-3512,-70],[-3460,-70],[-3422,-42],[-3290,-42],[-3267,-18],[-3267,4]], 8.4, P.tarmac, .098);
  for (let i = 0; i < 10; i++) {
    const x = -3454 + i * 7;
    if (hash(i, 39) > .41) van(d, x + .52, -112, -1.42, i % 4 !== 0, .07);
    d.plate(x - 3, -112, .18, 13, P.fresh, .077);
    if (i % 2 === 1) d.lorry(-3377, -48 - 7.7 * i, 0, i === 3 ? 0x9a5944 : 0x456987, i < 8);
  }
  for (const x of [-3436,-3378,-3310,-3265]) lamp(x, -32, 0, 1);
  for (const x of [-3500,-3435,-3377,-3316]) lamp(x, -122, 0, -1);
  van(d, -3514, -48, Math.PI, false, .09);
  d.lorry(-3625, -69, 0, 0xbec4ca, true);
  d.lorry(-3591, -70, Math.PI, 0xb99b67, true);
}

// Waterfront walk, benches, shade and kiosks. The largest palms share the
// field's close canopy mesh, so the promenade needs no extra draw call.
function promenade(d, top, lamp) {
  const trees = [], plant = (x, z, height) => {
    d.box(x, z, 3.4, 3.4, .31, P.fresh);
    d.box(x, z, 3, 3, .37, P.earth);
    trees.push({x, y: top + .29, z, r: height, palm: true});
  };
  d.road([[-3470,135],[-3250,161],[-2950,165],[-2850,220],[-2740,295]], 5, P.fresh, .081);
  d.road([[-3470,135],[-3470,95],[-3265,95],[-3258,13]], 6, P.old, .078);
  d.road([[-3310,94],[-3310,155]], 4.1, P.fresh, .084);
  for (let i = 0; i < 12; i++) {
    const x = -3459 + i * 17;
    plant(x, 88, 3 + 4 * hash(621, i));
    if (i === 9 || i === 8) continue;
    d.box(x, 113, 15.5, 18, .24, P.lawn);
    d.box(x, 104.2, 15.7, .36, .41, P.kerb);
    if (i % 3) {
      plant(x + 3, 109, 1.9 + 5.6 * hash(471, i));
      plant(x - 4, 116, 4.3 * hash(i, 201));
      d.box(x - 4, 102, 3.41, .62, .48, P.timber);
      d.box(x - 4, 102.3, 3.41, .14, .5, P.timber, .47);
    } else {
      d.box(x, 110, 8.2, 7.3, 3.5, P.cream);
      d.box(x, 106.25, 5.6, .27, 1.36, P.glass, 1.4);
      d.box(x, 105.9, 6.8, .67, .15, P.timber, 1.34);
      d.taper(x, 109, 10.6, 10.2, 1.7, [P.roofGreen, P.roofBlue, P.roofRed][i / 3], 3.5, 0, .74, 0);
      lamp(x + 7, 101, 0, 1);
    }
  }
  for (let i = 0; i < 25; i++) {
    const x = -3470 + i * 21;
    const z = x < -3250 ? 143 + (x + 3470) * .118 : 169 + (x + 3250) * .014;
    if (i % 4) plant(x, z, 2 + hash(i, 34) * 5.8);
    else lamp(x, z, 0, 1);
  }
  for (let i = 0; i < 9; i++) {
    const x = -3525 - 6.1 * i;
    plant(x, -54 + 7.67 * i, 1.6 + 5.4 * hash(i, 195));
    if (i < 5) plant(-3514 + i * 9, 110 + hash(i, 290) * 11, 2.2 + hash(212, i) * 4.1);
  }
  for (let i = 0; i < 8; i++) plant(-3436 + i * 23, -141 - hash(9,i) * 8, 3 + hash(i,53) * 4.2);
  return trees;
}

export function waterfront(d, top) {
  const lots = housing(d), lights = lots.courtLamps ??= [];
  const lamp = (x, z, dx, dz) => lights.push([x, z, dx, dz, true, lights.length + 2352, true]);
  d.box(-3375, 2, 245, 256, 4.54, P.old, -4.5);
  d.box(-3480, 1, 145, 165, 4.56, P.concrete, -4.5);
  d.box(-3521, 0, 58, 159, 4.58, P.old, -4.5);
  for (let i = 0; i < 10; i++) {
    d.plate(-3380, -115 + i * 24, 218, .15, P.joint, .071);
    d.plate(-3480 + i * 21, -6, .18, 228, P.joint, .072);
  }
  pier(d, -3640, 28, 277, 23, lamp);
  pier(d, -3620, -70, 230, 15, lamp);
  terminal(d, lots, lamp);
  freight(d, lamp);
  boats(d);
  seawall(d);
  d.claim(-3380, 0, 270, 290);
  return promenade(d, top, lamp);
}

// Concrete revetment and a line of wave-washed stone. Leave gaps for
// both decks, and keep all the small blocks low enough to sit below them.
function seawall(d) {
  const points = [[-3350,-224],[-3500,-120],[-3640,72],[-3480,188],[-3220,225]];
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1], [u, v] = points[i];
    const length = Math.hypot(u - x, v - z), yaw = Math.atan2(z - v, u - x);
    d.in(x, z, yaw, () => {
      d.box(length / 2, -4.9, length + 6, 20, 4.74, P.rockDark, -4.73);
      d.box(length / 2, -7.4, length + 2, 14, .27, P.old, -.244);
      d.box(length / 2, -5.2, length, 6.8, .33, P.fresh, -.298);
      const count = Math.floor(length / 3);
      for (let j = 0; j < count; j++) {
        const a = (j + .5) * length / count, h = k => hash(i * 130 + j, k);
        const [px, pz] = d.where(a, 0);
        const under = px < -3480 && (Math.abs(pz - 28) < 19 || Math.abs(pz + 70) < 19);
        if (!under) {
          const colour = h(3) > .33 ? P.rock : P.rockLight;
          d.box(a, 6 + h(2), 2.5 + 1.9 * h(1), 3.8, .95 + h(5), colour, -3.58, h(3));
          d.taper(a, 4.7, 3.5, 4.3, 1.1 + h(9), P.rockDark, -2.3, -h(4), .78, .58);
          d.box(a, -.45, length / count - .07, .51, .47, P.kerb);
        }
        if (j % 3 === 1) d.plate(a, -6.7, .14, 12, P.joint, .043);
      }
    });
  }
  d.run(-3498, 154, -3526, 131, 6.2, 0, P.fresh, .068);
  d.run(-3526, 131, -3526, 75, 6.2, 0, P.fresh, .083);
  d.run(-3470, 135, -3526, 131, 6.2, 0, P.fresh, .087);
  d.plate(-3619, -70, 201, 8.6, P.old, .168);
  d.line(-3702, -70, -3518, -70, .18, P.fresh, .181, 4.7, 6.1);
  d.figures('1', -3718, 27, 4.4, P.fresh, .181, Math.PI / 2);
  d.figures('2', -3725, -70, 4.4, P.fresh, .181, Math.PI / 2);
}

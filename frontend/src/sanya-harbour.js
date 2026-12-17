// Passenger landing stages, the small-boat marina and public shore gardens.
// Local +x runs down the island. The passenger terminal faces +z, the marina
// faces the city on the other side. Water is 3.02 m below the working frame.
import {unitBox} from './target-core.js';
import {hash, paint, P} from './target-works.js';
import {deck, roadRibbons, ISLAND_RISE} from './sanya-quays.js';
import {promenade,balconyDetails} from './sanya-promenade.js';
import {litStreet} from './coastal-lighting.js';
import {berthYacht, excursionHall, fingerBerth, pontoon} from './sanya-marina.js';

const line = paint(0xe5dfc8);
const sides = [-1, 1];

function yachtMarina(d) {
  // Approach from the permanent quay to the floating stages.
  d.box(0, -159, 226, 21, 4, P.old, -3.72);
  for (let i = -5; i <= 5; i++) {
    d.box(i * 21, -169.6, 2.3, 1.21, 2.6, P.rockDark, -2.62);
    d.box(i * 21, -166, 1.2, 1.2, .75, P.dark, .23);
  }
  excursionHall(d);
  for (const s of sides) {
    const a = -Math.atan2(2.501, 17.4), run = Math.hypot(2.501, 17.4);
    const middle = (3.306 + .805) / 2 - 3.02;
    d.put(unitBox, P.steel, s * 78, middle - .21 / Math.cos(a), -177.2, 3.7, .42, run, 0, 0, a);
    for (const side of sides) {
      const x = s * 78 + side * 1.77;
      d.put(unitBox, P.kerb, x, middle + .09, -177.2, .26, .24, run, 0, 0, a);
      d.put(unitBox, P.galv, x, middle + .96, -177.2, .13, .13, run, 0, 0, a);
      d.put(unitBox, P.steel, x, middle + .55, -177.2, .08, .08, run, 0, 0, a);
      for (let j = -3; j <= 3; j++)
        d.box(x, -177.2 + 2.87 * j, .14, .12, .89, P.galv, middle + .14 + 2.501 * j / 6);
    }
  }
  d.in(0, -187, 0, () => {
    d.box(0, 0, 263, 4.9, 1.13, P.old, -.34);
    d.plate(0, 0, 261.5, 4.5, P.timber, .805);
    pontoon(d);
    for (let i = -3; i <= 3; i++) {
      const x = 39 * i;
      d.box(x, -35, 2.62, 66, 1.15, P.kerb, -.37);
      d.plate(x, -35, 2.26, 65.7, P.timber, .799);
      fingerBerth(d,x);
      for (const z of [-1.45, -66.8]) {
        d.box(x + .95, z, .25, .26, 1.4, P.steel, .8);
        d.box(x + .95, z, .32, .34, .21, P.cream, 2.19);
        d.bulb(x + .95, z, 'warm', .95, 2.41);
      }
      for (let j = 0; j < 8; j++) {
        const z = -8 - 7.45 * j;
        d.plate(x, z - 3, 2.3, .073, P.old, .81);
        for (const s of sides) {
          d.box(x + s * 1.12, z - 3, .37, .42, .53, P.white, .78);
          const seed = i * 7 + j * 61 + 13 * s;
          if (hash(seed, 4) > .68) continue;
          berthYacht(d,x,z,s,seed);
        }
      }
    }
  }, -3.02);
}

// Air-conditioned coaches in signed bays on the mainland side of the
// concourse. The curbside doors open towards the passenger path.
function coach(d, i) {
  const colour = [P.roofBlue, P.green, P.roofRed, P.steel][i % 4];
  const window = paint(0x254054, P.glass);
  d.box(-.05, 0, 10.81, 2.53, 1.28, P.white, .36);
  d.box(0, 0, 10.87, 2.55, .28, colour, .96);
  d.taper(-.01, 0, 10.89, 2.56, 1.5, window, 1.61, 0, .968, .98, -.012);
  d.taper(-.11, 0, 10.69, 2.57, .16, P.white, 3.09, 0, .97, .86);
  d.box(-.82, 0, 3.67, 1.75, .21, P.fresh, 3.21);
  d.plate(-1.37, 0, 1.68, 1.2, P.joint, 3.44);
  for (let pane = -3; pane <= 3; pane++) {
    d.box(pane * 1.32 - .32, 0, .075, 2.58, 1.48, P.black, 1.61);
  }
  for (const x of [4.42, -.57]) {
    d.box(x, 1.283, 1.03, .07, 2.54, P.dark, .4);
    d.box(x, 1.305, .89, .06, 2.36, window, .47);
    d.box(x, 1.342, .06, .04, 2.43, P.black, .44);
  }
  for (const end of sides) {
    const x = end * 5.37;
    d.box(x, 0, .23, 2.42, .26, P.kerb, .36);
    d.box(x, 0, .25, 1.29, .28, P.dark, .7);
    for (const side of sides) {
      d.box(x, .94 * side, .29, .46, .22, end > 0 ? P.white : P.red, .75);
      const axle = end > 0 ? 3.08 : -3.38;
      d.lie(axle, 1.12 * side, .52, .42, P.rubber, .52, Math.PI / 2);
      d.lie(axle, 1.32 * side, .258, .038, P.galv, .52, Math.PI / 2);
    }
  }
}

function passengerBerth(d) {
  d.box(0, 156, 318, 37, 4.2, P.concrete, -3.9);
  d.plate(0, 151, 304, 10.4, P.tarmac, .33);
  d.line(-151, 151, 151, 151, .27, line, .36, 6, 8);
  d.line(-158, 170.5, 158, 170.5, .67, paint(0xdba142), .35);
  for (let i = -12; i <= 12; i++) {
    const x = i * 12.6;
    d.box(x, 174.9, 2.6, 1.38, 3.52, P.rubber, -3.44);
    d.box(x, 172, 1.1, 1.25, .72, P.dark, .31);
    if (i % 2) d.box(x, 164.5, 1.3, .9, 4.15, P.galv, .3);
  }
  d.box(0, 164.5, 275, 6.1, .43, P.roofGrey, 4.37);
  for (let x = -126; x <= 126; x += 21) {
    d.box(x, 161.67, 1.93, .37, .19, P.white, 4.19);
    d.bulb(x, 161.39, 'cool', 1.04, 4.26);
  }
  for (const x of [-78, 67]) {
    d.box(x, 165, 17, 9, 6.32, P.cream, .3);
    d.box(x, 165, 17.34, 9.35, 2.31, P.glass, 6.41);
    d.box(x, 165, 18.1, 10.4, .47, P.white, 8.71);
    // Keep the rubber connection just against the sliding-door trim on
    // the vessel (182.65 m), clear of the projecting balcony above.
    d.box(x, 175.55, 4.71, 13.5, 2.67, P.glass, 6.21);
    d.box(x, 175.55, 4.95, 13.7, .24, P.white, 8.86);
    d.box(x, 175.55, 4.95, 13.7, .53, P.steel, 5.82);
    for (let j = -3; j <= 3; j++)
      d.box(x, 175.55 + j * 2.116, 4.81, .14, 2.61, P.cream, 6.28);
    for (let j = 0; j < 4; j++)
      d.box(x, 182.38 + j * .123, 4.82, .14, 2.62, j%2 ? P.dark : P.steel, 6.236);
    d.bulb(x, 182.91, 'warm', .94, 8.26);
    d.box(x, 160.43, 13.88, .27, 3.24, P.glass, .31);
    d.box(x, 160.14, 15.31, 1.37, .29, P.white, 3.49);
    for (let j = -4; j <= 4; j++)
      d.box(x + j * 1.73, 160.26, .14, .19, 3.32, P.cream, .31);
  }
  d.plate(-12, 143, 177, 4.9, P.old, .32);
  for (let i = 0; i < 11; i++) {
    const x = -92 + 16 * i;
    d.plate(x + 7.86, 143, .16, 4.39, line, .344);
    d.plate(x, 140.57, 15.9, .17, line, .343);
    d.line(x - 7.9, 145.29, x + 7.8, 145.29, .19, line, .35, 1.89, 1.29);
    d.figures(i + 1, x, 139.62, 1.16, line, .346);
    if ([0, 1, 3, 4, 8, 10].includes(i)) d.in(x, 143, Math.PI, () => coach(d, i), .321);
  }
  // Keep crossing paint out of the coach bays.
  for (const x of [-128, 108]) for (let i = -4; i <= 4; i++)
    d.plate(x, 151 + i * 1.13, 3.92, .53, line, .369);
  for (const side of sides)
    d.line(-146, 151 + side * 4.81, 146, 151 + side * 4.81, .19, line, .351);
  for (let i = -4; i <= 4; i++) {
    const x = i * 26.4;
    if (Math.abs(x + 78) < 11 || Math.abs(x - 67) < 11) continue;
    d.box(x, 165.3, 4.45, 1.01, .47, P.fresh, .3);
    d.box(x, 165.77, 4.51, .21, .64, P.timber, .73);
    d.box(x, 164.47, .14, .17, .41, P.steel, 4.12);
    d.box(x, 164.47, 2.35, .27, .84, P.roofBlue, 3.34);
    d.box(x, 164.47, 1.53, .29, .12, P.white, 3.71);
  }
}

// Raised landing and continuous paved approach. Stop behind the first line
// of trees on the promenade and meet the road parallel to the beach.
export function islandBridge(d, start, end, lights) {
  const [x, z] = start, dx = end[0] - x, dz = end[1] - z;
  const angle = Math.atan2(-dz, dx), reach = Math.hypot(dx, dz);
  let grade;
  d.in(x, z, angle, () => {
    d.claim(reach / 2, 0, reach + 28, 22, 3);
    d.in(230, 0, 0, () => { grade = deck(d, 146, 18.6, 5.50, 93, false, ISLAND_RISE+.093, lights); });
    d.spot(-21, 0, 18.13, P.old, .254);
    d.spot(-21, 0, 17.04, P.tarmac, .287);
    d.cyl(-21, 0, 6.12, .27, P.fresh, .19);
    d.spot(-21, 0, 5.81, P.lawn, .467);
    d.arc(-21, 0, 6.51, 0, 2 * Math.PI, .16, line, .309, 36);
    for (let j = 0; j < 15; j++) {
      const a = j * Math.PI * 2 / 15;
      d.arc(-21, 0, 11.18, a, a + .24, .16, line, .309, 3);
      d.box(-21 + 4.86 * Math.cos(a), 4.86 * Math.sin(a), 1.08, 2.15,
        .59 + .19 * hash(j, 17), P.lawn, .44, -a);
    }
    d.cyl(-21, 0, 1.14, .69, P.kerb, .44);
    d.pole(-21, 0, .18, 9.5, P.steel, 1.02);
    d.cyl(-21, 0, .64, .32, P.cream, 10.48);
    d.bulb(-21, 0, 'warm', 1.51, 10.86);
    roadRibbons(d, [[469, 0], [reach, 0]], 18.6);
    d.spot(reach, 0, 9, P.tarmac, .131);
    for (const x of [13, reach - 19]) {
      for (let j = -7; j <= 7; j++) {
        const h = x === 13 ? .288 + 22 / 93 * (5.575 - .288) : .093;
        const a = x === 13 ? Math.atan((5.575 - .288) / 93) : 0;
        d.put(unitBox, line, x, h + .023, j * 1.12, 3.14, .042, .53, 0, a);
      }
    }
  });
  return grade.map(([u, h]) => [u + 230, h]);
}

export function seafrontHotel(d, seed) {
  const floors = 9 + Math.floor(4 * hash(seed, 9)), tall = floors * 3.23 + 1.25;
  const wall = paint(0xe9e5d9, P.cream), glass = paint(seed % 2 ? 0x556d78 : 0x667988, P.glass);
  d.box(0, 0, 60, 22, tall, wall);
  d.box(0, 0, 61.3, 23.2, 2.93, glass, .37);
  for (let floor = 1; floor < floors; floor++) {
    const y = floor * 3.23;
    d.box(0, 0, 58.6, 22.51, 2.54, glass, y);
    d.box(0, 0, 60.7, 24.7, .31, P.cream, y + .1);
  }
  for (const side of sides) {
    for (let i = -5; i <= 5; i++) d.box(i * 5.23, side * 11.6, .47, 1.39, tall - 2.7, wall, 3.34);
    d.box(29.96 * side, .76, 2.4, 6.6, tall + 1.3, P.cream);
    d.box(30.84 * side, .76, 1.04, 5.6, tall - 2.34, glass, 1);
  }
  balconyDetails(d,floors,tall,seed);
  d.box(0, 13.1, 22, 7.6, .34, wall, 3.68);
  for (const x of [-7, 7]) d.bulb(x, 16.96, 'warm', 1.05, 3.63);
  for (const x of [-9, 9]) d.box(x, 16, .7, .7, 3.74, P.kerb);
  d.plate(0, 0, 59, 21, P.roofFlat, tall + .06);
  d.box(0, 3, 19, 8, 3.9, wall, tall);
  d.plate(0, 3, 18.52, 7.4, P.roofDark, tall + 3.94);
  for (const side of sides) {
    d.plate(19 * side, -4, 14, 8, glass, tall + .46);
    for (let i = -3; i <= 3; i++) d.plate(19 * side + i * 2, -4, .28, 8.24, P.galv, tall + .55);
  }
}

export function passengerHall(d) {
  const glass = paint(0x5a7181, P.glass);
  // Long clerestory above the two lobbies, passenger frontage to the
  // north and covered access from the glass concourse to the west.
  d.box(0, 0, 220, 47.5, 11.1, glass);
  d.box(0, 0, 221, 48.51, 1.32, P.fresh);
  d.box(0, 0, 222, 48.81, .56, P.cream, 5.61);
  d.box(0, 0, 223.4, 50.5, .7, P.fresh, 10.88);
  d.vault(0, 0, 223.4, 50.5, 6.6, P.roofGrey, 11.54);
  for (const side of sides) {
    for (let i = -12; i <= 12; i++) {
      d.box(9.1 * i, side * 24, 1.17, 1.23, 10.94, P.white);
      d.box(9.1 * i, side * 30.8, .77, .77, 4.25, P.steel);
    }
    d.box(0, side * 28.6, 221, 10.1, .46, P.cream, 4.11);
    d.plate(0, side * 28.6, 219, 9.18, P.roofGrey, 4.64);
    for (let i = -11; i <= 11; i += 2) {
      const x = 9.1 * i;
      d.box(x, side * 33.39, 3.35, .51, .17, P.white, 3.97);
      d.bulb(x, side * 33.7, i % 3 ? 'warm' : 'white', 1.11, 4.02);
    }
    for (let i = 0; i < 7; i++) {
      const u = side * (13.8 + 14.6 * i);
      d.box(u, 0, 8.24, 11.8, .99, P.galv, 17.81);
      d.plate(u, 0, 7.73, 10.88, glass, 18.83);
      d.plate(u, 0, .46, 11, P.fresh, 18.93);
    }
  }
}

const pool = paint(0x428f98, P.court), sand = paint(0xd4c8af, P.old);
const beachChairs = [P.white, P.roofBlue, P.white, P.cream];

function patio(d, seed, r, garden = false) {
  d.spot(0, 0, r + 5.6, garden ? P.lawn : sand, .085);
  d.spot(0, 0, r + .84, P.cream, .103);
  d.spot(0, 0, r, garden ? P.court : pool, .116);
  if (!garden) d.spot(0, 0, r * .81, paint(0x44838a, P.court), .144);
  for (let i = 0; i < 10; i++) {
    if (i % 5 === 0) continue;
    const ang = i * Math.PI / 5;
    d.in((r + 3) * Math.sin(ang), (r + 3) * Math.cos(ang), ang, () => {
      const rim = garden ? P.timber : beachChairs[(i + seed) % 4];
      for (const x of [-.86, .86]) {
        d.box(x, 0, .89, 2.07, .42, rim, .12);
        if (!garden) d.put(unitBox, rim, x, .76, .89, .88, .2, .98, 0, 0, -.65);
      }
      if (!garden && i % 2) {
        d.box(0, .11, .12, .12, 2.45, P.cream);
        d.taper(0, .11, 3.26, 2.97, .74, rim, 2.45, 0, .21, .15);
      }
    });
  }
}

function resortLawns(d, length, palm) {
  const turf = [P.lawn, paint(0x6f824f, P.lawn), paint(0x637956, P.lawn)];
  for (let i = 0; i < 5; i++) {
    const x = length * (.604 + i * .074), home = x + 49;
    d.plate(x, 19.5, 71, 11, P.fresh, .067);
    d.plate(x, 23, 87, 2.92, P.kerb, .073);
    d.plate(home, i === 4 ? -30 : -35, 39, i === 4 ? 85 : 95, turf[i % 3], .063);
    d.plate(home, 11, 4, 31, sand, .071);
    d.in(home, -37, 0, () => patio(d, i, i % 2 ? 11.21 : 13.19, i === 3));
    for (let k = 0; k < 6; k++) {
      const u = home + (hash(i + 70, k) - .5) * 32;
      palm(u, 5.31 * k - 14);
      palm(u, (i === 4 ? -2.2 : -4) * k - 60);
    }
    if (i === 4) continue;
    // Curved water-facing edge. Short overlapping sweeps of turf leave
    // the inland side clear for the road and main hotel entrances.
    const outer = i < 2 ? 129 : i === 2 ? 117 : 101;
    const width = i < 2 ? 23 : 13;
    d.plate(x, -outer + 6, 91, width, turf[(i + 1) % 3], .078);
    d.plate(x, -outer + 7, 92.1, 3.14, sand, .101);
    for (let k = -3; k <= 3; k++) palm(x + 12.4 * k, -outer + (k % 2 ? 1.63 : 11.37));
  }
  const tip = length * .958;
  d.spot(tip, 16, 17.74, P.old, .077);
  d.spot(tip, 16, 16.34, P.tarmac, .11);
  d.spot(tip, 16, 9.58, P.fresh, .16);
  d.spot(tip, 16, 8.74, P.lawn, .19);
  for (const s of sides) for (const v of sides) palm(tip + s * 3.6, 16 + v * 3.6);
  for (let i = 0; i < 4; i++) {
    const x = [262, 331, 468, 535][i];
    d.plate(x, 120, 52, 18, turf[i % 3], .089);
    d.plate(x, 120, 52.1, 2.2, sand, .108);
    for (const s of sides) for (const v of sides) palm(x + 13 * s, 120 + 5.62 * v);
  }
  for (const [i, x, z, r] of [[0, 101, 23, 33], [1, 162, 52, 45], [2, 133, 79, 24]]) {
    d.spot(x, z, r, turf[i], .062 + .01 * i);
    for (let j = 0; j < 15; j++) {
      const angle = j * 2.4;
      const ring = .48 + .48 * hash(j + i * 71, 15);
      palm(x + r * ring * Math.cos(angle), z + r * ring * Math.sin(angle));
    }
  }
  d.in(162, 52, 0, () => patio(d, 1, 14.4, true));
  d.plate(162, 17, 4.4, 43, P.kerb, .107);
}

export function islandGardens(d, at, length, yaw, palms, lights) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const local = (u, v) => {
    const [x, z] = at(u / length);
    return [x + s * v, z + c * v];
  };
  d.in(...at(.49), yaw, () => yachtMarina(d));
  d.in(...at(.42), yaw, () => passengerBerth(d));
  const lane = [[30, 8.45], [.14 * length, -13], [.47 * length, -13],
    [.566 * length, 33], [.777 * length, 33], [.925 * length, 33], [.959 * length, 16]];
  let garden;
  d.in(...at(0), yaw, () => {
    resortLawns(d, length, (x, z) => palms.push(local(x, z)));
    roadRibbons(d, lane, 12);
    const hall = length * .30;
    d.plate(hall, 56, 244, 98, P.concrete, .054);
    roadRibbons(d, [[hall - 154, -13], [hall - 150, 11], [hall - 134, 19],
      [hall + 134, 19], [hall + 142, 9], [hall + 143, -13]], 10);
    roadRibbons(d, [[hall - 134, 19], [hall - 134, 103], [hall + 134, 103], [hall + 134, 19]], 9);
    for (const u of [.33, .49]) roadRibbons(d, [[u * length, 103], [u * length, 150]], 9);
    for (let i = -2; i <= 2; i++) {
      if (!i) continue;
      for (let j = -2; j <= 2; j++) {
        const x = hall + i * 45 + j * 7;
        d.plate(x, 19, .93, 9.65, P.fresh, .135);
      }
    }
    roadRibbons(d, [[hall + 134, 103], [length * .523, 103], [length * .545, 27]], 8);
    roadRibbons(d, [[.53 * length, 12], [.544 * length, -127], [.53 * length, -165]], 8);
    for (let k = 0; k < 9; k++) {
      const x = length * (.573 + k * .034);
      d.plate(x, 68, 40, 52, k % 4 ? P.lawn : P.kerb, .071);
      d.plate(x, 90, 40.7, 3.5, P.concrete, .107);
      d.plate(x, 48, 40.7, 2.4, P.kerb, .107);
      if (k % 3 === 1) {
        d.plate(x, 67, 25.5, 15.6, P.fresh, .11);
        d.plate(x, 67, 23.9, 14.1, P.court, .131);
      } else {
        for (const side of sides) d.box(x, 68 + 12.4 * side, 13, 1.4, .63, P.cream, .09);
      }
      for (const z of [44, 87]) for (const side of sides)
        palms.push(local(x + 8.8 * side, z));
    }
    for (let i = 0; i < 26; i++) {
      const x = (.066 + i * .017) * length;
      palms.push(local(x, i % 2 ? -30 : -34));
    }
    for (let i = 0; i < 10; i++) {
      const x = (.21 + i * .035) * length;
      d.plate(x, -119, 31, 24, P.lawn, .077);
      d.plate(x, -132, 42, 3.1, P.fresh, .091);
      for (const side of sides) palms.push(local(x + side * 8, -113));
    }
    garden=promenade(d,length,(x,z)=>palms.push(local(x,z)),yaw);
    for (const v of [19,103]) litStreet(lights,[local(hall-134,v),local(hall+134,v)],{
      bulbs:false,width:13,gain:.25,spacing:32,kind:'warm'});
  }, ISLAND_RISE);
  litStreet(lights,lane.map(([x,z])=>local(x,z)),{
    bulbs:false,width:17,gain:.24,spacing:36,kind:'warm'});
  return garden;
}

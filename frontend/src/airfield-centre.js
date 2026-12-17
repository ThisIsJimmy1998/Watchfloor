// The civic strip between the market and the airport. These landmarks
// fit whole parcels reserved before the smaller side streets are laid.
import {P, hash} from './target-works.js';
import {tone} from './target-core.js';
import {housing} from './airfield-district.js';
import {parking} from './airfield-courts.js';
import {lettering} from './airfield-detail.js';
import {van} from './airfield-vehicles.js';

const turf = tone(0x687f48, P.lawn.sar, P.lawn.ir);

function track(d, radius, width, surface, y) {
  for (const s of [-1, 1]) {
    d.run(-46, s * radius, 46, s * radius, width, 0, surface, y);
    const angle = s < 0 ? Math.PI : 0;
    // Overlap the chords slightly on the outside of each curved lane.
    const count = 42, step = Math.PI / count;
    for (let j = 0; j < count; j++) {
      const a = angle - Math.PI / 2 + j * step, b = a + step;
      const x = t => s * 46 + Math.cos(t) * radius, z = t => Math.sin(t) * radius;
      const lap = step * width / radius * .32;
      d.run(x(a - lap), z(a - lap), x(b + lap), z(b + lap), width, 0, surface, y);
    }
  }
}

// Take a short connection from a gate to the nearest street in front
// of it. Use the same plot checks as a driveway, including at an angle.
function entrance(d, lots, u, v, dx, dz, span, paint = P.tarmac) {
  const from = d.where(u, v), [x, z] = from, [a, b] = d.where(u + dx, v + dz);
  const turns = [];
  for (const [[x0,z0],[x1,z1], , , kind] of lots.ways) {
    if (kind < 0 || Math.abs(x0 - x) + Math.abs(z0 - z) > 370) continue;
    const rx = x1 - x0, rz = z1 - z0;
    const t = Math.min(1, Math.max(0, ((x - x0) * rx + (z - z0) * rz) / (rx * rx + rz * rz)));
    const end = [x0 + rx * t, z0 + rz * t];
    const ex = end[0] - x, ez = end[1] - z;
    const along = ex * (a - x) + ez * (b - z);
    const side = ez * (a - x) - ex * (b - z);
    if (along > 1 && along < 106 && Math.abs(side) < along * .94)
      turns.push({end, along, side, cost: along + Math.abs(side) * 1.8});
  }
  turns.sort((a, b) => a.cost - b.cost);
  for (const {end, along, side} of turns) {
    if (!lots.plots.street(from, end, span)) continue;
    d.road([[u,v], [u + dx * along - dz * side, v + dz * along + dx * side]], span, paint, .078);
    break;
  }
}

function stadium(d, lots) {
  d.plate(0, 0, 169, 245, P.lawn, .023);
  d.in(0, -4, Math.PI / 2, () => {
    track(d, 42, 15, P.gravel, .051);
    track(d, 41, 9.5, P.track, .065);
    for (let i = 0; i <= 6; i++) track(d, 36.5 + i * 1.5, .13, P.fresh, .077);
    // Alternating swaths in the turf and complete goal frames.
    for (let i = -5; i <= 5; i++) d.plate(i * 9.45, 0, 9.44, 65, i % 2 ? P.lawn : turf, .061);
    for (const s of [-1, 1]) {
      d.plate(0, 31 * s, 100.2, .21, P.white, .078);
      d.plate(50 * s, 0, .21, 62.2, P.white, .078);
      d.plate(34 * s, 0, .21, 38, P.white, .078);
      for (const sign of [-1, 1]) {
        d.plate(42 * s, sign * 18.94, 16, .21, P.white, .078);
        d.box(50 * s, sign * 3.6, .16, .16, 2.55, P.white);
        d.box(51 * s, sign * 3.6, 2.14, .1, .1, P.white, 2.36);
        d.box(52 * s, sign * 3.6, .09, .1, 2.4, P.white);
      }
      d.box(50 * s, 0, .18, 7.4, .17, P.white, 2.45);
      d.plate(-32, s * 41, .28, 9.4, P.white, .08);
    }
    d.plate(0, 0, .21, 62, P.white, .078);
    d.arc(0, 0, 8.7, 0, Math.PI * 2, .21, P.white, .078, 35);
    d.spot(0, 0, .26, P.white, .081);
    // Long covered bleachers on one side, shorter open stands opposite.
    for (const side of [1, -1]) {
      const bays = side > 0 ? 8 : 5, length = bays * 14;
      d.box(0, side * 61, length, 11, 4.1, P.render);
      for (let i = 0; i < 9; i++) {
        const z = side * (52 + i * 1.54);
        d.box(0, z, length + 1, 1.56, 2.4 + i * .73, P.concrete);
        for (let j = 0; j < bays; j++) {
          const x = 14 * (j - (bays - 1) * .5);
          d.box(x, z + .31 * side, 12, .9, .48, j % 3 ? P.roofBlue : P.cream, 2.4 + i * .73);
        }
      }
      if (side < 0) continue;
      d.box(0, 59, length + 4, 21, .61, P.white, 13.74);
      for (let i = 0; i <= bays; i++) {
        const x = i * 14 - length / 2;
        d.box(x, 65, .83, .82, 13.86, P.cream);
        d.box(x, 59, .6, 21, .91, P.steel, 13.02);
        d.box(x, 59, .18, 21, .09, P.galv, 14.35);
      }
      d.box(0, 59.5, 21, 9, 3.41, P.wall, 14.32);
      d.box(0, 54.9, 20.3, .27, 1.82, P.glass, 15.1);
      d.box(0, 59.5, 22.4, 10.5, .28, P.roofGrey, 17.73);
    }
    for (const s of [1, -1]) for (const sign of [1, -1]) {
      const x = s * 69, z = sign * 49;
      d.pole(x, z, .57, 23, P.galv);
      d.box(x, z, 6.4, .5, 2.9, P.steel, 22.4);
      for (let j = 0; j < 5; j++) for (const y of [22.56,23.95])
        d.box(x + 1.2 * (j - 2), z - sign * .37, .98, .36, 1.08, P.white, y);
    }
  });
  parking(d, lots, -30, 103, 2, 350, .39);
  parking(d, lots, 30, 103, 2, 351, .51);
  d.road([[-75,-112],[-73,103],[75,103],[75,-112]], 5.2, P.tarmac, .095);
  for (const x of [-74, 74]) entrance(d, lots, x, -109, 0, -1, 5.2);
  for (const x of [-57, 53]) d.shed(x, -91, 23, 19, 4.7,
    {roof: P.roofGreen, plant: false, style: 'hip', seed: x + 172});
}

function cathedral(d, lots) {
  d.plate(0, 0, 124, 148, P.lawn, .031);
  d.plate(1, 36, 98, 52, P.fresh, .051);
  d.plate(0, 55, 19, 39, P.old, .061);
  entrance(d, lots, 0, 71, 0, 1, 8, P.fresh);
  entrance(d, lots, -46, 36, -1, 0, 5.1, P.fresh);
  // Paving courses, low planted walls and seats leave the centre open.
  for (let i = -9; i <= 9; i++) d.plate(i * 5, 36, .09, 51.4, P.joint, .058);
  for (let i = 0; i < 9; i++) d.plate(0, 13 + i * 5.8, 97.6, .08, P.joint, .059);
  for (const side of [-1, 1]) {
    d.box(24 * side, 52, 18, 5.4, .53, P.fresh);
    d.box(24 * side, 52, 16.83, 4.2, .66, P.lawn);
    for (const x of [18,24,30]) {
      d.box(x * side, 48, 3.9, .65, .61, P.timber);
      d.box(x * side, 48.4, 3.9, .15, .57, P.timber, .55);
    }
  }
  for (const s of [1, -1]) {
    d.shed(14 * s, -21, 66, 10, 7.1, {yaw: Math.PI / 2, wall: P.cream, roof: P.roofBlue, plant: false, seed: s + 187});
    for (let j = 0; j < 7; j++) {
      const z = -50 + j * 8.7;
      d.box(19.5 * s, z, 1.14, 1.33, 8.4, P.white);
      d.box(19.1 * s, z + 3.96, .29, 2.42, 4.6, P.glass, 1.41);
    }
    const x = 17 * s;
    d.box(x, 10, 9.1, 9.1, 23.6, P.cream);
    for (const h of [8.4, 13.5, 22.7]) d.box(x, 10, 10.3, 10.3, .61, P.white, h);
    for (let j = 0; j < 4; j++) {
      d.in(x, 10, j * Math.PI / 2, () => {
        for (const u of [-1.1, 1.1]) {
          d.box(u, 4.6, 1.21, .21, 4.3, P.void, 16);
          for (let i = 0; i < 5; i++) d.box(u, 4.8, 1.22, .23, .14, P.timber, 16.3 + .84 * i);
        }
        d.box(0, 4.61, 3.1, .27, 2.13, P.glass, 10.13);
      });
    }
    d.cone(x, 10, 6.25, 10, P.roofBlue, 23.6);
    d.pole(x, 10, .11, 2.9, P.white, 33.23);
    d.box(x, 10, 1.5, .21, .23, P.white, 35.1);
  }
  d.shed(0, -22, 71, 22, 13.8, {yaw: Math.PI / 2, wall: P.cream, roof: P.roofBlue, plant: false, seed: 94});
  for (let i = -1; i <= 1; i++) {
    d.box(6.7 * i, 13.72, 4.3, .46, 6.42, P.timber, .3);
    d.box(6.7 * i, 13.72, 3.2, .53, 2.7, P.glass, 9.11);
  }
  for (let i = 0; i < 5; i++) {
    d.box(0, 18 - i * .64, 43 - i * .41, 2.3, .13 + i * .16, P.concrete);
    d.box(i * 9.68 - 19.36, 16, .52, .52, 7, P.white);
  }
  d.box(0, 15, 43.4, 5, .37, P.fresh, 7);
  d.shed(42, -31, 52, 15, 6.4, {yaw: Math.PI / 2, wall: P.cream, roof: P.roofGrey, style:'hip', seed: 21});
}

function arcade(d, lots) {
  const shops = ['BREAD', 'BANK', 'BOOKS', 'TEA', '', 'PLANTS', 'EAT', 'RADIO', 'BIKES'];
  d.plate(0, 0, 191, 226, P.old, .023);
  d.shed(0, -30, 152, 94, 12, {roof: P.roofGrey, style: 'flat', seed: 16});
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) * 15.6;
    d.box(u, 17.7, 12.4, 1.45, 8.2, P.glass, .32);
    if (i !== 4) {
      const trim = [P.roofBlue, P.roofRed, P.roofGreen, P.orange, P.roofDark][i % 5];
      d.box(u, 18.4, 11.3, .35, 2.4, trim, 8.4);
      // The canopies cast a broad shadow over the smaller shop windows.
      d.box(u, 18.47, 12.42, .24, .18, P.galv, 6.74);
      for (const side of [-1, 1]) {
        d.box(u + side * 3.1, 18.48, .12, .19, 8.05, P.steel, .32);
        d.box(u + side * 1.31, 18.5, .12, .16, 3.15, P.white, .32);
      }
      d.box(u, 18.49, 2.74, .2, .14, P.white, 3.43);
      // The same strokes as the airport signage, with no extra texture.
      d.box(u - 4, 18.62, 1.55, .19, 1.52, P.white, 8.83);
      d.box(u - 4, 18.75, 1.15, .16, .87, trim, 9.12);
      lettering(d, shops[i], u + 1, 9.04, 18.65, 1.14, P.white);
    }
    d.box(u - 5.8, 23.1, .64, .63, 5, P.white);
    d.box(u + 5.8, 23.1, .64, .63, 5, P.white);
    if (i === 4) continue;
    const z = -56 + hash(i, 334) * 41;
    d.box(u, z, 6.7, 4, 1.7, P.fresh, 12.28);
    d.box(u, z, 6.1, 3.6, .16, P.dark, 13.98);
    d.pole(u, z, 1.4, .16, P.steel, 14.13);
  }
  d.box(0, 21, 151, 7.9, .56, P.fresh, 4.82);
  d.box(0, 23, 154, 11, .32, P.kerb);
  d.box(0, 20, 26, 17, 9, P.glass);
  d.taper(0, 20, 29, 20, 4.1, P.roofBlue, 9, 0, .62, .42);
  for (let j = -4; j <= 4; j++) {
    d.box(j * 3.16, 28.76, .21, .52, 9, P.white);
    if (j !== 4) d.box(j * 3.16 + 1.58, 28.59, 2.98, .26, .28, P.roofDark, 5.51);
  }
  d.box(0, 28.82, 7.2, .31, 3.63, P.door);
  d.box(0, 28.91, .22, .51, 3.7, P.steel);
  d.box(0, 29.52, 11.3, 2.66, .32, P.fresh, 4.1);
  d.road([[-83,-104],[-83,35],[83,35],[83,-104]], 8, P.tarmac, .071);
  d.road([[-83,-96],[83,-96]], 7, P.tarmac, .067);
  for (let k = 0; k < 10; k++) {
    if (hash(k, 28) < .29) continue;
    van(d, (k - 4.5) * 10, -86, Math.PI / 2, true, .05);
  }
  d.plate(0, 71, 172, 79, P.tarmac, .036);
  entrance(d, lots, 0, 101, 0, 1, 7.3);
  entrance(d, lots, 83, 35, 1, 0, 7.1);
  entrance(d, lots, -83, 35, -1, 0, 7.1);
  for (const s of [1, -1]) for (const col of [25, 64])
    parking(d, lots, col * s, 72, 5, 17 + col + s, .46 + col * .004);
  for (let i = -8; i <= 8; i++) d.plate(0, 35 + .9 * i, 7, .47, P.fresh, .098);
}

function market(d, lots) {
  d.plate(0, 0, 115, 80, P.gravel, .032);
  for (const s of [-1, 1]) entrance(d, lots, s * 51, 30, s, 0, 6, P.gravel);
  d.shed(0, -12, 90, 37, 7, {roof: P.roofGrey, style: 'pitch', seed: 18});
  const cloth = [P.track,P.roofBlue,P.white,P.orange,P.roofGreen,P.plant];
  for (let i = 0; i < 19; i++) {
    const x = i * 4.75 - 43;
    d.box(x, 6.5, 4.22, .24, 3.4, P.void);
    for (let k = 0; k < 2; k++) {
      const z = 9 + k * 13;
      d.box(x, z, 4.62, 5.4, .24, cloth[Math.floor(hash(i, 165 + k) * cloth.length)], 3.52);
      if (k === 1) d.box(x, z + 2.3, 4.58, .34, 3.6, P.wall);
      d.box(x - 2, z - 2.25, .15, .19, 3.52, P.galv);
      d.box(x, z, 2.8, 1.1, .98, P.timber);
      d.box(x, z, 2.24, 1.25, .32, i % 3 ? P.plant : P.roofGreen, .98);
    }
  }
  // Parallel loading bays leave the middle of the yard open to through traffic.
  van(d, -21, 36, -.04, true, .036);
  van(d, 18, 36.2, Math.PI + .027, true, .036);
  for (const x of [-40, -33, -13, -5, 7, 29, 37, 43]) {
    const h = k => hash(x + 48, 471 + k);
    const z = 36.2 + h(0);
    const [u, v] = d.where(x, z), [a, b] = d.where(x + 1, z);
    const turn = Math.atan2(v - b, a - u) + (h(1) < .48 ? Math.PI : 0) + .16 * (h(2) - .5);
    (lots.courtCars ??= []).push([u, v, turn, h(3), h(4), h(5)]);
  }
}

export function civicCentre(d, top, palms) {
  const lots = housing(d);
  for (const [x, z, yaw, build, rows, half, count] of [
    [-1460, 918, .35, cathedral, 47, 53, 8],
    [-2380, -15, .12, stadium, 83, 91, 11],
    [-600, -884, .1, arcade, 94, 105, 13],
    [-1650, 500, .1, market, 57, 31, 5],
  ]) d.in(x, z, yaw, () => {
    build(d, lots);
    for (const side of [1, -1]) for (let i = 0; i < count; i++) {
      const v = half - i * 2 * half / (count - 1);
      if (build === cathedral && side === 1 && v < 0) continue;
      const [a, b] = d.where(rows * side, v);
      if (i % 3 === 1) {
        (lots.courtLamps ??= []).push([a, b, side * Math.cos(yaw), -side * Math.sin(yaw), true, i + x * side, true]);
      } else if (build !== market) {
        palms.push({x: a, y: top, z: b, r: 1.9 + hash(i * side, x) * 4.3, palm: true});
      }
    }
  });
}

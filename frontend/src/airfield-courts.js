// Shared public courtyards along the main roads. The front edge of a
// site faces the through street, the rear can open onto the trees.
import {P, hash, paint} from './target-works.js';

function hall(d, x, z, width, depth, roof, seed) {
  d.shed(x, z, width, depth, 4.1, {wall: P.cream, roof, style: 'hip', seed, plant: false});
  const front = z - .5 * depth;
  // An open-sided, shaded walk in front of each room.
  d.box(x, front - 1.4, width, 2.9, .24, P.fresh);
  d.box(x, front - 1.42, width + .6, 3.1, .2, roof, 3.24);
  const bays = Math.round(width / 5);
  for (let i = 0; i < bays; i++) {
    const u = x + width * ((i + .5) / bays - .5);
    d.box(u - 1.94, front - 2.59, .23, .23, 3.1, P.white, .2);
    const door = (i + seed) % 3 === 1;
    d.box(u, front - .05, door ? 1.5 : 3.8, .15, door ? 2.31 : 1.46, door ? P.door : P.glass, door ? .24 : 1.1);
  }
}

// The compound already owns these spaces in the street index. Use the
// same car instances as the houses, parked in their painted bays.
export function parking(d, lots, x, z, rows, seed, fill) {
  d.carPark(x, z, 14, rows, {seed, fill: 0});
  for (let r = 0; r < rows; r++) for (let col = 0; col < 14; col++) {
    const h = k => hash(seed * 311 + r * 31 + col, k);
    if (h(0) > fill) continue;
    const cx = x + (col - 6.5) * 2.6, cz = z + (r - .5 * (rows - 1)) * 11.7 + .34 * (h(1) - .5);
    const [u, v] = d.where(cx, cz), [a, b] = d.where(cx, cz + 1);
    const turn = Math.atan2(v - b, a - u) + (h(2) < .4 ? Math.PI : 0) + .061 * (h(3) - .5);
    (lots.courtCars ??= []).push([u, v, turn, h(4), h(5), h(6)]);
  }
}

function school(d, seed, lots) {
  const roof = seed % 2 ? P.roofGreen : P.roofRed;
  hall(d, 0, 29, 96, 11.5, roof, seed);
  hall(d, -22, 1, 52, 12, roof, seed + 1);
  hall(d, 23, -15, 43, 10, roof, seed + 3);
  d.plate(-9, 14, 82, 10, P.gravel, .042);
  d.court(26, 7);
  parking(d, lots, -27, -15, 1, seed, .58);
  d.plate(0, -24, 98, 8, P.tarmac, .047);
  d.plate(-6, -14, 3.5, 19, P.fresh, .054);
  // A pair of school minibuses parked just inside the gate.
  for (const x of [21, 32]) {
    d.box(x, -25, 8.4, 2.6, 2.7, P.plant, .27);
    d.box(x, -25, 8.42, 2.68, 1.06, P.glass, 1.62);
    d.box(x, -25, 8.47, 2.69, .24, P.white, 2.8);
    for (const side of [-1, 1]) d.box(x + side * 2.9, -25, 1.04, 2.76, .93, P.rubber, .08);
  }
}

function market(d, seed, lots) {
  const cloth = [P.roofBlue, P.track, P.plant, P.roofGreen, P.white, P.orange];
  d.plate(0, 0, 106, 64, P.old, .035);
  const roof = seed % 2 ? P.roofGrey : P.roofBlue;
  d.shed(0, 18, 84, 21, 6.2, {wall: P.render, roof, plant: false, seed});
  d.plate(0, 6.5, 84, 5, P.kerb, .08);
  for (let j = 0; j < 14; j++) {
    const color = cloth[Math.floor(hash(seed, j) * cloth.length)], u = -39 + j * 6;
    d.box(u, 7.41, 5.4, .2, 3.6, j % 5 ? P.void : P.door, .08);
    d.box(u, 5.72, 5.92, 3.36, .18, color, 3.77);
    d.box(u - 2.9, 4.2, .18, .18, 3.8, P.galv);
    if (j % 5) d.box(u, 5.4, 3.33, 1.1, .95, P.timber);
  }
  for (const side of [-1, 1]) {
    parking(d, lots, side * 25, -18.5, 2, seed + side, .64);
    d.lorry(side * 47, 13, Math.PI * .5, 0x8d926d, true);
    d.lorry(side * 47, 23, -Math.PI * .5, 0x9e7164);
  }
}

function club(d, seed, lots) {
  hall(d, -23, 24, 46, 12, P.roofRed, seed);
  d.plate(23, 21, 43, 27, P.fresh, .051);
  d.plate(23, 21, 30, 16, paint(0x388d99, P.court), .069);
  for (let i = -2; i <= 2; i++) d.plate(23, 21 + i * 3, 28, .15, P.white, .077);
  for (const z of [-19, 3]) d.court(-29, z);
  d.court(21, -6);
  parking(d, lots, 24, -24, 1, seed, .68);
  d.plate(-1, -8, 8, 52, P.gravel, .061);
}

const buildings = {market, school, club};

// Choose a straight stretch of frontage. Respect the footprints of
// intersecting streets and the old quarters, including their garden walls.
export function publicCourts(d, lots, keep, list) {
  const vacant = (x, z) => keep(x, z) && !lots.wards.some(inside => inside(x, z));
  const links = [];
  for (const [[x, z], [a, b], width, , kind] of lots.ways) {
    if (kind !== 2 || Math.hypot(a - x, b - z) < 48) continue;
    const yaw = Math.atan2(z - b, a - x);
    for (const side of [-1, 1]) {
      const u = yaw + (side < 0 ? Math.PI : 0), c = Math.cos(u), s = Math.sin(u);
      const reach = width / 2 + 54;
      links.push({x: .5 * (x + a) + s * reach, z: .5 * (z + b) + c * reach, c, s, u, reach});
    }
  }
  for (const [x, z, kind, seed] of list) {
    const distance = p => Math.hypot(x - p.x, z - p.z);
    const order = links.filter(p => distance(p) < 465).sort((a, b) => distance(a) - distance(b));
    for (const p of order) {
      const {c, s, u, reach} = p;
      let clear = true;
      for (const i of [-60, 0, 60]) for (const j of [-40, 0, 40])
        if (!vacant(p.x + i * c + j * s, p.z - i * s + j * c)) clear = false;
      if (!clear || !lots.plots.house(d, p.x, p.z, 118, 78, u)) continue;
      d.in(p.x, p.z, u, () => {
        lots.ways.push([d.where(0, -39), d.where(0, 39), 118, hash(seed, 13), -6]);
        d.plate(0, -.5 * (reach + 16), 8.9, reach - 16, P.tarmac, .046);
        buildings[kind](d, seed, lots);
        for (const side of [-1, 1]) {
          const [a, b] = d.where(side * 6.6, -32);
          (lots.courtLamps ??= []).push([a, b, -s, -c, true, seed * 11 + side, true]);
          for (let i = 0; i < 6; i++) {
            const v = i * 11.7 - 24.8 + (hash(i + seed, side) - .5) * 4;
            if (hash(i - seed, side) < .83) lots.trees.push([...d.where(55.5 * side, v), 4.6 + 2.3 * hash(i, seed)]);
          }
        }
        // Leave the front walk free, planting on either side of the entrance.
        for (let i = -5; i <= 5; i++) if (i && hash(seed, i + 7) > .14)
          lots.trees.push([...d.where(10.5 * i, -35.6), 3.8 + 2.8 * hash(seed, i + 78)]);
      });
      lots.wards.push((a, b) => Math.abs((a - p.x) * c - (b - p.z) * s) < 61 &&
        Math.abs((a - p.x) * s + (b - p.z) * c) < 43);
      break;
    }
  }
}

// A narrow walking route follows the river into town. Curve the path and
// its shade with the surveyed bank. Keep it below the six road bridges.
import {hash, P, paint} from './target-works.js';

const clay = paint(0x9f8e79, P.old);
const paved = paint(0x9c9e95, P.concrete);
const roof = [P.roofBlue, P.roofRed, P.galv, P.cream, P.roofGreen];

function walk(d, trees, lights, occupied, course, bank, seed) {
  const at = (i, step) => {
    const [x, z] = bank[i], [a, b] = course[i];
    const scale = step / Math.hypot(x - a, z - b);
    return [x + (x - a) * scale, z + (z - b) * scale];
  };
  const town = i => bank[i][1] > -3570;
  const bend = i => at(i, 10.6 + 1.85 * Math.sin(i * .63));
  for (let i = 2; i + 2 < bank.length; i++) {
    const [x, z] = bend(i), [u, v] = bend(i + 1);
    const length = Math.hypot(x - u, z - v);
    if (length < 13 || x > 239 && z > -1320) continue;
    const angle = Math.atan2(z - v, u - x);
    const h = k => hash(seed + i, k);
    if (town(i)) {
      d.plate((x + u) / 2, (z + v) / 2, length + 1.54, 7.8, h(2) > .37 ? paved : clay, .053, angle);
      d.plate((x + u) / 2, (z + v) / 2, length + 1.66, 5.12, P.old, .066, angle);
    } else if (h(4) > .83) continue;
    // Contiguous groups of trees, with open gaps across the bends.
    const [tx, tz] = at(i, 18 + 8.24 * h(6));
    if (d.taken(tx, tz, 8) || occupied.taken(tx, tz, 7)) continue;
    const count = 1 + Math.floor(3 * h(7));
    for (let j = 0; j < count; j++) {
      const along = 9.5 * j, extra = 3 * h(j + 10);
      const a = tx + (u - x) * along / length + extra, b = tz + (v - z) * along / length;
      trees.push({x: a, z: b, y: 2.49, r: 3.53 + h(15 + j) * 4.74, palm: h(20 + j) < .36});
    }
    if (!town(i)) continue;
    if (h(25) < .38) {
      const [a, b] = at(i, 5);
      d.box(a, b, .29, .29, 5.83, P.galv);
      d.box(a, b, .94, .51, .32, P.white, 5.82, angle);
      lights.lamp(a, b, 'street', .71, 6);
    }
    if (h(26) < .81 || length < 36) continue;
    // Small roofed rest stops, some with painted benches.
    const [a, b] = at(i, 17.4);
    const px = a + (u - x) * .7, pz = b + (v - z) * .7;
    if (d.taken(px, pz, 9) || occupied.taken(px, pz, 8)) continue;
    d.in(px, pz, angle, () => {
      d.plate(0, 0, 9.7, 11.03, P.concrete, .059);
      const cap = roof[Math.floor(h(27) * roof.length)];
      for (const s of [-1, 1]) {
        for (const side of [-1, 1])
          d.box(3.2 * side, s * 2.7, .29, .29, 3.12, P.white);
        d.box(0, s * 2.56, 5.65, .72, .54, P.timber);
      }
      d.taper(0, 0, 8.12, 6.97, 1.98, cap, 3.07, 0, .53);
    });
  }
}

export function riverWalks(d, trees, lights, occupied, bay) {
  let seed = 651;
  for (const reach of [bay.river, bay.basin]) for (const bank of [reach.left, reach.right]) {
    walk(d, trees, lights, occupied, reach.centre, bank, seed);
    seed += 517;
  }
}

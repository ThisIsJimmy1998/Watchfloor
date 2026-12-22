// The zones of an atoll, across its rim and over its lagoon floor. A chart (target-water.js fieldsOn) asks this
// for the depth at a signed distance from the crest of the rim: positive into the lagoon, negative to seaward.
//
//   fore-reef   steep: from the crest to beyond sight of the bottom in a couple of hundred metres
//   reef flat   pavement and rubble awash, tens of metres to more than two kilometres wide, deepening a little inward
//   sand apron  crushed coral carried over the flat and dropped behind it, one to five metres down
//   slope       the front of that sand, down to the lagoon floor
//   network     patch reefs on the floor: knots a couple of hundred metres apart, joined into cells in places
//
// `zones` is {outer, flat, apron, slope, front, crest, back}: metres, or functions of (x, z) giving metres.
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => { const t = unit((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const OFF = 90;                                     // the chart's deepest water (target-water.js DEEP)
const of = (v, x, z) => typeof v === 'function' ? v(x, z) : v;

// What the zones make of one point: its depth, how much of its bed is coral reef rather than open sea, and how far
// into the lagoon it lies (0 on the flat and outside, 1 past the apron). `floor` is the lagoon floor there.
export function reefZone(zones, x, z, signed, floor, out = {}) {
  const outer = of(zones.outer, x, z), flat = of(zones.flat, x, z), crest = zones.crest ?? .35, back = zones.back ?? .95;
  if (signed < -outer) {
    const e = (-signed - outer) / of(zones.slope, x, z), fall = smooth(0, 1, e);
    out.depth = crest * (OFF / crest) ** fall; out.reef = 1 - smooth(.55, 1.05, e); out.inner = 0;
    return out;
  }
  out.reef = 1;
  if (signed <= flat) {
    out.depth = crest + (back - crest) * unit((signed + outer) / (flat + outer)) ** 1.4; out.inner = 0;
    return out;
  }
  const apron = of(zones.apron, x, z), front = of(zones.front, x, z), run = signed - flat;
  const sand = 1.25 + 3.1 * unit(run / apron) ** 1.25, lip = smooth(0, 1, (run - apron) / front);
  out.depth = Math.max(back, sand + (Math.max(floor, sand) - sand) * lip);
  out.inner = unit(run / Math.max(620, apron + front));
  return out;
}

const lot = (i, j, k) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 974634777); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Smooth noise from the same lots, 0 to 1, a lot to each `size` metres.
export function drift(x, z, size, k) {
  const u = x / size, v = z / size, i = Math.floor(u), j = Math.floor(v), a = smooth(0, 1, u - i), b = smooth(0, 1, v - j);
  return (1 - b) * ((1 - a) * lot(i, j, k) + a * lot(i + 1, j, k)) + b * ((1 - a) * lot(i, j + 1, k) + a * lot(i + 1, j + 1, k));
}
// The patch reefs of a lagoon: metres of water over them at (x, z), or infinity over open floor. Knots of coral stand
// about `pitch` metres apart, each its own size; where the coral is oldest, walls between the knots join them up.
export function patchReef(x, z, {pitch = 470, thin = .3} = {}) {
  const bent = 90 * (drift(x, z, 260, 5) - .5), px = x + bent, pz = z + 90 * (drift(x, z, 260, 6) - .5);
  const u = px / pitch, v = pz / pitch, ci = Math.floor(u), cj = Math.floor(v), old = drift(x, z, 2300, 7);
  let first = 1e9, second = 1e9, over = Infinity;
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
    const d = Math.hypot((i + .15 + .7 * lot(i, j, 1) - u) * pitch, (j + .15 + .7 * lot(i, j, 2) - v) * pitch);
    if (d < first) { second = first; first = d; } else if (d < second) second = d;
    if (lot(i, j, 3) < thin + .3 * (1 - old)) continue;
    const r = 28 + 78 * lot(i, j, 4) ** 1.6, top = .9 + 3.2 * lot(i, j, 8);
    if (d < r * 1.7) over = Math.min(over, top + 14 * smooth(.55, 1.7, d / r));
  }
  // (a wall stands where two knots are equally far; it is broken along its length)
  const wall = second - first, height = smooth(.5, .74, old) * smooth(.34, .6, drift(x, z, 330, 9));
  if (height > .02 && wall < 95) over = Math.min(over, 2.4 + 13 * (1 - height * (1 - smooth(18, 95, wall))));
  return over;
}

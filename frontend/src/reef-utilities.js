// The two existing RADARS feeders, in the cleared site's frame.
import {tone, unitBox} from './target-core.js';
import {draft, P} from './target-works.js';

const box = unitBox.toNonIndexed();
const wall = tone(0x8f958a, .9, .8), intake = tone(0x323935, .9, .92), door = tone(0x587173, .9, .6);
const steel = tone(0x606c6d, .95, .58), oxide = tone(0xa45e3f, .9, .55);

// One local mesh with the same origin, footprint and hot parts as Art/Generator.
function generator() {
  const d = draft();
  d.box(0, 0, 9.5, 5.6, .21, P.concrete);
  d.box(0, 0, 9, 5, 2.86, wall, .2);
  d.taper(0, 0, 9, 5, .32, wall, 3.05);
  for (const s of [-1, 1]) {
    d.put(box, P.roofGrey, 0, 3.204, s * 1.365, 9.48, .126, 2.73, 0, 0, s * .124);
    for (let i = -4; i <= 4; i++)
      d.put(box, P.galv, i * 1.02, 3.287, s * 1.365, .056, .066, 2.73, 0, 0, s * .124);
    d.box(0, s * 2.74, 9.5, .13, .156, steel, 2.938);
    for (const x of [-4.27, 4.27]) d.pole(x, s * 2.62, .065, 2.83, P.pipe, .2);

    d.box(-2.86, s * 2.95, 2.59, .93, .246, P.concrete);
    d.box(-2.86, s * 2.536, 2.29, .102, 2.5, intake, .21);
    d.box(-2.86, s * 2.8, 2.64, .71, .088, P.galv, 2.746);
    for (const side of [-1, 1]) {
      d.box(-2.86 + side * .54, s * 2.612, 1.042, .073, 2.34, door, .26);
      d.box(-2.86 + side * .13, s * 2.67, .05, .06, 2.17, P.galv, .37);
    }
    for (const x of [-.28, 2.54]) {
      d.box(x, s * 2.532, 2.08, .111, 1.63, intake, 1.005);
      for (let j = 0; j < 5; j++)
        d.put(box, wall, x, 1.19 + j * .31, s * 2.648, 1.94, .105, .178, 0, 0, s * .35);
      d.box(x, s * 2.65, .061, .196, 1.648, steel, 1);
      d.box(x, s * 2.64, 2.21, .29, .084, P.galv, 2.63);
    }
    d.box(-1.38, s * 2.595, .28, .17, .47, oxide, 1.335);
    d.box(s * 4.65, 0, .32, 1.06, 1.12, steel, .45);
    d.box(s * 4.83, 0, .06, .95, 1.01, door, .505);
    d.box(s * 4.73, 0, .57, 1.24, .095, P.galv, 1.572);
    for (const z of [-.22, 0, .22]) d.box(s * 4.67, z, .11, .11, .33, P.pipe, .18);
  }
  d.box(0, 0, 9.58, .32, .083, P.galv, 3.4025);
  d.cyl(3, -1.5, .324, .39, steel, 3.17);
  d.cyl(3, -1.5, .25, 1.04, P.hot, 3.48);
  d.cyl(3, -1.5, .325, .086, P.hot, 4.514);

  d.box(0, 4.4, 3.73, 2.08, .132, P.concrete);
  for (const x of [-.98, .98]) {
    d.box(x, 4.4, .32, 1.44, .32, steel, .13);
    d.lie(x, 4.4, .818, .126, steel, 1);
  }
  d.lie(0, 4.4, .8, 3, P.tank, 1);
  d.pole(0, 4.4, .22, .24, P.galv, 1.75);
  d.run(1.45, 4.4, 2.04, 4.4, .15, .15, P.pipe, .715);
  d.run(1.966, 4.35, 1.966, 2.48, .15, .15, P.pipe, .715);
  d.pole(1.966, 3.33, .1, .35, oxide, .78);
  const mesh = d.kit.mesh();
  mesh.geometry.userData.shared = false;
  mesh.name = 'generator hut';
  mesh.userData.unrealAsset = 'reef_generator';
  mesh.position.set(-10, 0, -40);
  return mesh;
}

// Jointed duct lids above grade on the pads and across wheel tracks.
function covered(d, [x, z], [u, v], grade = 0) {
  const length = Math.hypot(u - x, v - z), count = Math.ceil(length / 1.75);
  d.in(x, z, Math.atan2(z - v, u - x), () => {
    d.box(length / 2, 0, length, 1.36, .11, P.dark);
    for (let i = 0; i < count; i++)
      d.box((i + .5) * length / count, 0, length / count - .045, 1.44, .055, i % 4 ? P.concrete : P.old, .105);
  }, grade);
}

function openRun(d, a, b) {
  d.trench([a, b]);
  d.run(...a, ...b, .45, 0, P.cable, .087);
}

function feeder(d, [x, z], west) {
  const u = x + 26, v = z + 44;
  // East wall of the pad's equipment shelter. Follow the battered edge
  // of the 62 m pad down to the original trench, clear of the day tank.
  d.box(u - .19, z + 15.4, .76, .92, 1.04, steel, .5);
  d.box(u - .19, z + 15.4, .86, 1.02, .09, P.galv, 1.54);
  covered(d, [u, z + 15.4], [u, z + 31], .5);
  d.put(box, P.old, u, .32, z + 31.75, 1.44, .18, 1.72, 0, 0, Math.atan2(.5, 1.5));
  d.box(u, z + 33, 1.6, 1.22, .19, P.concrete);
  // Keep the inside of the east elbow free of spoil from either leg.
  openRun(d, [u, z + 33], [u, west ? v : v - 3]);
  if (!west) covered(d, [u, v - 3], [u, v]);
  d.box(u, v, 2.04, 2.04, .17, P.old);
  d.box(u, v, 1.4, 1.4, .05, steel, .17);

  // Retain the bends at the old trench ends. Interrupt spoil banks
  // wherever the diagonal crosses the west ruts or the east haul road.
  const end = west ? -22 : 2;
  const at = a => [a, v + (a - u) / (end - u) * (-40 - v)];
  const entry = at(west ? -33 : 138), exit = at(west ? end : 117);
  if (!west) covered(d, [u, v], at(u - 3));
  openRun(d, west ? [u, v] : at(u - 3), entry);
  covered(d, entry, exit);
  if (!west) openRun(d, exit, [end, -40]);
  const cabinet = -10 + (west ? -4.67 : 4.67);
  covered(d, [end, -40], [cabinet, -40]);
  d.box(end, -40, 1.85, 1.85, .18, P.old);
  d.box(cabinet, -40, 1.25, 1.52, .24, P.concrete);
}

export function radarUtilities(g, pads, level) {
  const d = draft();
  feeder(d, pads[0], true);
  feeder(d, pads[1], false);
  d.materials(-40, -66, 'drums', {n: 3, seed: 2});
  d.stain('damp', -10, -40, 20, 14, 0, true);
  const group = d.build(g, level);
  group.name = 'cable runs';
  group.add(generator());
}

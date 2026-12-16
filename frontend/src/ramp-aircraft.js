// The other aircraft that stand on Blue's ramps: bombers, tankers and transports at Andersen, the Philippine Air
// Force's fighters at Basa, patrol aircraft and airliners at Puerto Princesa. They are scenery. They do not fly, no
// requirement asks about them and no rule reads them; they are there because a base with three uncrewed aircraft
// on it and nothing else is not a base.
//
// Each is built once from a short description (true length, span and height from the public record, proportions
// by eye) and every copy on a ramp shares it; all the copies of a base are merged into one mesh. Nose along +x,
// starboard +z, wheels on y = 0.
import * as THREE from 'three';
import {kit, kitMesh, tone} from './target-core.js';

const TAU = Math.PI * 2;
const GREY = tone(0x858b90, .95, .56), DARK = tone(0x5b6064, .95, .58), PALE = tone(0x9ea4a8, .95, .55), WHITE = tone(0xe6e7e3, .95, .5), TYRE = tone(0x1c1d1f, .5, .5),
  LEG = tone(0xb9bec0, .9, .5), GLASS = tone(0x1c2730, .5, .42), PIPE = tone(0x2a2928, .9, .6), PROP = tone(0x2b2d30, .6, .5), RADOME = tone(0x4b5157, .7, .56);
const flat = positions => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.computeVertexNormals(); return g; };
const quad = (out, a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d);

// A body lofted through stations [x, y, half height, half width] with `n` sides, closed at both ends.
function body(k, stations, paint, n = 10) {
  const ring = ([x, y, ry, rz]) => Array.from({length: n}, (_, i) => { const a = i / n * TAU; return [x, y + ry * Math.cos(a), rz * Math.sin(a)]; });
  const rings = stations.map(ring), out = [];
  for (let s = 0; s < rings.length - 1; s++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad(out, rings[s][i], rings[s][j], rings[s + 1][j], rings[s + 1][i]); }
  for (const [r, c, turn] of [[rings[0], stations[0], false], [rings.at(-1), stations.at(-1), true]]) for (let i = 0; i < n; i++) { const j = (i + 1) % n, mid = [c[0], c[1], 0]; out.push(...mid, ...(turn ? r[i] : r[j]), ...(turn ? r[j] : r[i])); }
  k.part(flat(out), paint);
}
// A thin surface through stations [distance out, leading x, trailing x, thickness]: a wing or a tailplane (`place`
// puts a point (x, distance out, height within the thickness) where it belongs: flat, or stood up as a fin).
function surface(k, stations, place, paint) {
  const at = ([out, lead, trail, thick]) => [place(lead, out, 0), place((lead + trail) / 2, out, thick / 2), place(trail, out, 0), place((lead + trail) / 2, out, -thick / 2)];
  const rows = stations.map(at), out = [];
  for (let s = 0; s < rows.length - 1; s++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(out, rows[s][i], rows[s + 1][i], rows[s + 1][j], rows[s][j]); }
  quad(out, ...rows.at(-1)); quad(out, ...rows[0].slice().reverse());
  const g = flat(out);
  k.part(g, paint);
  // (a surface is as likely to be seen from the side its triangles face away from: lay it both ways round)
  const turned = out.slice(); for (let i = 0; i < turned.length; i += 9) for (let c = 0; c < 3; c++) { const t = turned[i + 3 + c]; turned[i + 3 + c] = turned[i + 6 + c]; turned[i + 6 + c] = t; }
  k.part(flat(turned), paint);
}
const tube = (k, x0, x1, y, z, r, paint, taper = 1) => body(k, [[x0, y, r * .7, r * .7], [x0 - (x0 - x1) * .12, y, r, r], [x1 + (x0 - x1) * .2, y, r * taper, r * taper], [x1, y, r * taper * .7, r * taper * .7]], paint, 8);
const wheels = (k, x, z, r, legTop) => { k.box(x, z, r * 2, r * .8, r * 2, TYRE, 0); k.box(x, z, .18, .18, Math.max(.1, legTop - r), LEG, r); };

// Wings of both sides: root at `z0` from the centreline and height `y`, leading edge at `x` there, `sweep` degrees,
// chords `root` and `tip`, half-span `half`, rising `rise` metres to the tip.
function wings(k, {x, y, z0, half, root, tip, sweep, rise = 0, thick = .12}, paint) {
  const back = Math.tan(sweep * Math.PI / 180) * (half - z0);
  for (const side of [-1, 1]) surface(k, [[0, x, x - root, root * thick], [half - z0, x - back, x - back - tip, tip * thick * .7]], (px, out, h) => [px, y + h + rise * out / (half - z0), side * (z0 + out)], paint);
}
const fin = (k, {x, y, height, root, tip, sweep, z = 0, lean = 0}, paint) => {
  const back = Math.tan(sweep * Math.PI / 180) * height;
  surface(k, [[0, x, x - root, root * .1], [height, x - back, x - back - tip, tip * .08]], (px, out, h) => [px, y + out * Math.cos(lean), z + h + out * Math.sin(lean)], paint);
};
function propeller(k, x, y, z, r) { for (let b = 0; b < 4; b++) { const a = b * Math.PI / 2 + .4; k.part(new THREE.BoxGeometry(.08, r, .28), PROP, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(0, r / 2, 0))); } }

// ---- the types. Each: length, span, how high the fuselage's middle stands, its half height and half width.
const TYPES = {
  // Boeing B-52H: 48.5 m long, 56.4 m span, the fin 12.4 m up; shoulder wing, eight engines in four pods.
  bomber(k) {
    const c = DARK, y = 3.6;
    body(k, [[24.2, y - .3, .2, .2], [22.5, y - .1, 1.3, 1.2], [19, y + .1, 2.0, 1.55], [8, y + .1, 2.05, 1.6], [-10, y + .1, 2.0, 1.55], [-20, y + .5, 1.2, 1.0], [-24.2, y + .9, .5, .4]], c, 10);
    k.box(21.2, 0, 1.6, 2.2, .5, GLASS, y + 1.5);
    wings(k, {x: 8.5, y: y + 1.9, z0: 1.4, half: 28.2, root: 9.8, tip: 3.3, sweep: 36, rise: -1.4, thick: .11}, c);
    for (const side of [-1, 1]) {
      for (const [f, dx] of [[.36, -5.4], [.63, -12.5]]) { const z = side * 28.2 * f, yy = y + 1.9 - 1.4 * f - 1.45; for (const o of [-.62, .62]) tube(k, 8.5 + dx + 2.6, 8.5 + dx - 1.4, yy, z + o, .58, PALE, .85); k.box(8.5 + dx - .6, z, 3.4, .25, 1.0, c, yy + .4); }
      tube(k, 8.5 - 15.6, 8.5 - 20.5, y + .3, side * 23.6, .55, c, .5); wheels(k, 8.5 - 17.4, side * 23.6, .45, y);
      for (const x of [11.5, -8]) wheels(k, x, side * 1.25, .62, y - 1.2);
    }
    fin(k, {x: -15.5, y: y + 1.6, height: 7.2, root: 7.4, tip: 3.0, sweep: 35}, c);
    wings(k, {x: -17.6, y: y + .9, z0: .8, half: 8.5, root: 6.2, tip: 2.6, sweep: 35, thick: .08}, c);
  },
  // Boeing KC-135R: 41.5 m long, 39.9 m span, 12.7 m high; low swept wing, four engines, the boom under the tail.
  tanker(k) {
    const c = GREY, y = 3.3;
    body(k, [[20.7, y - .4, .2, .2], [19.2, y - .1, 1.2, 1.2], [16.5, y, 1.85, 1.83], [-9, y, 1.85, 1.83], [-17, y + .6, 1.0, .9], [-20.7, y + 1.2, .3, .3]], c, 10);
    k.box(18.6, 0, 1.3, 2.0, .45, GLASS, y + 1.05);
    wings(k, {x: 6.8, y: y - 1.1, z0: 1.6, half: 19.95, root: 8.6, tip: 2.8, sweep: 35, rise: 1.9, thick: .11}, c);
    for (const side of [-1, 1]) {
      for (const [f, dx] of [[.36, -3.6], [.64, -8.2]]) { const z = side * 19.95 * f, yy = y - 1.1 + 1.9 * f - 1.25; tube(k, 6.8 + dx + 3.2, 6.8 + dx - 1.2, yy, z, 1.05, PALE, .8); k.box(6.8 + dx - .2, z, 3, .22, .9, c, yy + .5); }
      wheels(k, -1.2, side * 3.3, .6, y - 1.2);
    }
    wheels(k, 15.5, 0, .45, y - 1.4);
    fin(k, {x: -12.6, y: y + 1.5, height: 7.7, root: 7.2, tip: 2.8, sweep: 35}, c);
    wings(k, {x: -14.6, y: y + .9, z0: .8, half: 6.2, root: 5.2, tip: 2.2, sweep: 35, thick: .08}, c);
    tube(k, -13.5, -21.5, y - 1.5, 0, .28, DARK, .6);
  },
  // Boeing C-17A: 53 m long, 51.8 m span, 16.8 m to the top of its T-tail; high wing, four engines.
  airlifter(k) {
    const c = tone(0x70767b, .95, .57), y = 3.6;
    body(k, [[26.5, y - .8, .3, .3], [24.5, y - .3, 2.0, 1.9], [21, y + .1, 3.2, 3.2], [-6, y + .1, 3.3, 3.25], [-17, y + 1.3, 2.2, 2.2], [-26.5, y + 2.7, .6, .6]], c, 10);
    k.box(23.4, 0, 1.6, 3.4, .6, GLASS, y + 1.9);
    k.box(-1, 0, 13, 7.6, 2.2, c, y - 2.9);
    wings(k, {x: 7.4, y: y + 3.1, z0: 2.6, half: 25.9, root: 11.4, tip: 3.6, sweep: 25, rise: -1.6, thick: .12}, c);
    for (const side of [-1, 1]) {
      for (const [f, dx] of [[.3, -3.2], [.56, -6.4]]) { const z = side * 25.9 * f, yy = y + 3.1 - 1.6 * f - 2.0; tube(k, 7.4 + dx + 4.4, 7.4 + dx - 1.6, yy, z, 1.25, PALE, .8); k.box(7.4 + dx, z, 3.6, .28, 1.2, c, yy + .9); }
      for (const x of [-.5, -3]) wheels(k, x, side * 3.9, .65, y - 2.6);
    }
    wheels(k, 20.5, 0, .55, y - 2.6);
    fin(k, {x: -15.5, y: y + 3.3, height: 9.0, root: 9.4, tip: 6.0, sweep: 40}, c);
    wings(k, {x: -20.4, y: y + 12.2, z0: .2, half: 9.9, root: 5.6, tip: 2.6, sweep: 27, thick: .09}, c);
  },
  // Lockheed C-130J: 29.8 m long, 40.4 m span, 11.8 m high; straight high wing, four turboprops.
  hercules(k) {
    const c = tone(0x767c7f, .95, .56), y = 2.6;
    body(k, [[14.9, y - .6, .3, .3], [13.4, y - .2, 1.5, 1.4], [11, y, 2.1, 2.05], [-3.5, y, 2.15, 2.1], [-10, y + 1.1, 1.3, 1.2], [-14.9, y + 2.0, .4, .4]], c, 10);
    k.box(12.6, 0, 1.2, 2.6, .5, GLASS, y + 1.15);
    wings(k, {x: 5.2, y: y + 2.0, z0: 1.6, half: 20.2, root: 4.9, tip: 2.6, sweep: 2, thick: .15}, c);
    for (const side of [-1, 1]) {
      for (const f of [.25, .5]) { const z = side * 20.2 * f; tube(k, 7.4, 2.6, y + 1.6, z, .62, c, .7); propeller(k, 7.55, y + 1.6, z, 2.05); }
      k.box(-.6, side * 2.35, 6, 1, 1.5, c, y - 2.2); wheels(k, -.6, side * 2.2, .62, y - 1.4);
    }
    wheels(k, 10.8, 0, .45, y - 1.6);
    fin(k, {x: -8.8, y: y + 1.7, height: 7.3, root: 6.6, tip: 2.8, sweep: 26}, c);
    wings(k, {x: -10.6, y: y + 2.2, z0: .5, half: 8.05, root: 4.3, tip: 2.0, sweep: 8, thick: .1}, c);
  },
  // A twin-finned air-superiority fighter of the F-22's size: 18.9 m long, 13.6 m span, 5.1 m high.
  fighter(k) {
    const c = tone(0x7b8085, .9, .58), y = 1.9;
    body(k, [[9.45, y, .05, .05], [7.5, y + .05, .55, .6], [5, y + .15, .85, 1.0], [1, y + .1, .85, 1.9], [-5, y + .05, .7, 2.0], [-8.6, y, .5, 1.7]], c, 10);
    body(k, [[6.3, y + .75, .05, .3], [5.2, y + 1.0, .32, .42], [3.6, y + .95, .3, .44], [2.4, y + .75, .05, .3]], GLASS, 8);
    wings(k, {x: 2.8, y, z0: 1.8, half: 6.8, root: 7.6, tip: 1.6, sweep: 42, thick: .05}, c);
    wings(k, {x: -5.6, y, z0: 1.7, half: 4.4, root: 3.6, tip: 1.2, sweep: 42, thick: .05}, c);
    for (const side of [-1, 1]) { fin(k, {x: -4.2, y: y + .5, height: 3.1, root: 4.2, tip: 1.6, sweep: 30, z: side * 1.7, lean: side * .45}, c); tube(k, -8.2, -9.45, y, side * .8, .55, PIPE, .9); wheels(k, -1.4, side * 1.6, .38, y - .6); }
    wheels(k, 5.2, 0, .3, y - .6);
  },
  // KAI FA-50PH, the Philippine Air Force's light fighter: 13.1 m long, 9.45 m span, 4.8 m high; one engine, one fin.
  lightFighter(k) {
    const c = tone(0x8a9095, .9, .57), y = 1.75;
    body(k, [[6.55, y - .1, .05, .05], [5, y, .5, .45], [3, y + .15, .8, .62], [-1, y + .1, .82, .85], [-4.6, y + .05, .6, .62], [-6.2, y, .45, .45]], c, 10);
    body(k, [[4.6, y + .6, .05, .25], [3.4, y + .95, .34, .38], [1.6, y + .9, .3, .38], [.6, y + .65, .05, .25]], GLASS, 8);
    wings(k, {x: 1.4, y: y + .1, z0: .8, half: 4.72, root: 3.9, tip: 1.3, sweep: 32, thick: .05}, c);
    wings(k, {x: -4.2, y: y + .1, z0: .6, half: 2.2, root: 1.9, tip: .8, sweep: 34, thick: .05}, c);
    fin(k, {x: -3.2, y: y + .7, height: 2.5, root: 2.9, tip: 1.0, sweep: 40}, c);
    tube(k, -5.9, -6.55, y, 0, .42, PIPE, .9);
    for (const side of [-1, 1]) { wheels(k, -.9, side * 1.3, .3, y - .6); tube(k, .6, -1.2, y + .1, side * 4.72, .08, WHITE, .8); }
    wheels(k, 3.8, 0, .24, y - .6);
  },
  // Sikorsky MH-60S: 19.8 m with its rotors turning, the rotor 16.4 m across, 5.2 m high.
  helicopter(k) {
    const c = tone(0x767c80, .9, .57), y = 1.9;
    body(k, [[7.4, y - .3, .2, .3], [6.2, y, .95, .95], [3.5, y + .15, 1.2, 1.18], [-1.2, y + .1, 1.15, 1.15], [-3.4, y + .5, .55, .5], [-9.6, y + .95, .22, .2]], c, 10);
    k.box(6.1, 0, 1.2, 1.9, .55, GLASS, y + .4);
    fin(k, {x: -8.6, y: y + .9, height: 2.6, root: 1.5, tip: .9, sweep: 38}, c);
    k.box(-9.4, 0, 2.6, .12, .9, c, y + .5);
    k.cyl(1.4, 0, .5, .9, c, y + 1.25); k.cyl(1.4, 0, .3, .5, DARK, y + 2.15);
    for (let b = 0; b < 4; b++) k.box(1.4 + 4.1 * Math.cos(b * Math.PI / 2 + .5), 4.1 * Math.sin(b * Math.PI / 2 + .5), 8.2, .5, .08, PROP, y + 2.5, -(b * Math.PI / 2 + .5));
    for (let b = 0; b < 4; b++) k.part(new THREE.BoxGeometry(.3, 1.65, .05), PROP, new THREE.Matrix4().makeTranslation(-9.9, y + 3.2, .3).multiply(new THREE.Matrix4().makeRotationZ(b * Math.PI / 2 + .3)).multiply(new THREE.Matrix4().makeTranslation(0, .82, 0)));
    for (const side of [-1, 1]) wheels(k, 3.6, side * 1.35, .33, y - .9);
    wheels(k, -6.6, 0, .22, y);
  },
  // An Airbus A320: 37.6 m long, 35.8 m span, 11.8 m high; white, the fin in its airline's colour.
  airliner(k, tail = 0x1f4f8f) {
    const c = WHITE, y = 3.4;
    body(k, [[18.8, y - .5, .2, .2], [17.3, y - .1, 1.3, 1.3], [14.8, y, 1.98, 1.98], [-8, y, 1.98, 1.98], [-15.5, y + .7, 1.0, .9], [-18.8, y + 1.3, .25, .25]], c, 10);
    k.box(17, 0, 1.0, 2.2, .4, GLASS, y + 1.15);
    for (const side of [-1, 1]) k.box(2, side * 1.99, 26, .04, .28, GLASS, y + .45);
    wings(k, {x: 4.6, y: y - 1.2, z0: 1.8, half: 17.05, root: 7.0, tip: 1.6, sweep: 26, rise: 1.6, thick: .11}, tone(0xc9cdd0, .95, .52));
    for (const side of [-1, 1]) {
      const z = side * 5.75, yy = y - 2.1; tube(k, 5.6, 1.4, yy, z, 1.12, tone(0xd8dadb, .95, .52), .7); k.box(3.2, z, 2.6, .25, .6, c, yy + 1.0);
      k.box(4.6 - Math.tan(26 * Math.PI / 180) * 15.25 - 1.3, side * 17.2, 1.5, .12, 1.7, tone(tail, .9, .5), y + .3);
      wheels(k, -1.6, side * 3.8, .58, y - 1.5);
    }
    wheels(k, 13.2, 0, .4, y - 1.6);
    fin(k, {x: -11.2, y: y + 1.6, height: 6.3, root: 6.3, tip: 2.2, sweep: 38}, tone(tail, .9, .5));
    wings(k, {x: -13.6, y: y + .8, z0: .7, half: 6.2, root: 4.2, tip: 1.6, sweep: 30, thick: .08}, tone(0xc9cdd0, .95, .52));
  },
  // An ATR 72 or a C-295 (`paint` says which): a high straight wing, two turboprops, 27 m long and as much across.
  turboprop(k, paint = WHITE, tee = true) {
    const c = paint, y = 2.35;
    body(k, [[13.6, y - .4, .2, .2], [12.2, y - .1, 1.0, 1.0], [10, y, 1.42, 1.38], [-5.5, y, 1.42, 1.38], [-11, y + .9, .7, .6], [-13.6, y + 1.5, .2, .2]], c, 10);
    k.box(12, 0, .9, 1.7, .4, GLASS, y + .75);
    wings(k, {x: 2.6, y: y + 1.4, z0: 1.0, half: 13.5, root: 3.0, tip: 1.6, sweep: 3, thick: .14}, c);
    for (const side of [-1, 1]) { const z = side * 4.05; tube(k, 5.2, .4, y + 1.2, z, .55, c, .7); propeller(k, 5.35, y + 1.2, z, 1.95); k.box(-.4, side * 1.5, 3.2, .8, 1.0, c, y - 1.5); wheels(k, -.4, side * 2.05, .45, y - 1.1); }
    wheels(k, 10.4, 0, .34, y - 1.2);
    fin(k, {x: -8.6, y: y + 1.2, height: 5.0, root: 5.2, tip: 2.4, sweep: 30}, c);
    wings(k, {x: tee ? -12.2 : -11, y: y + (tee ? 6.1 : 1.4), z0: .3, half: 3.7, root: 2.3, tip: 1.3, sweep: 8, thick: .1}, c);
  },
};
const VARIANTS = {
  bomber: k => TYPES.bomber(k), tanker: k => TYPES.tanker(k), airlifter: k => TYPES.airlifter(k), hercules: k => TYPES.hercules(k), fighter: k => TYPES.fighter(k),
  lightFighter: k => TYPES.lightFighter(k), helicopter: k => TYPES.helicopter(k),
  airlinerBlue: k => TYPES.airliner(k, 0x1f4f8f), airlinerYellow: k => TYPES.airliner(k, 0xe0b422), airlinerRed: k => TYPES.airliner(k, 0xb32d2a),
  commuter: k => TYPES.turboprop(k, WHITE, true), patrol: k => TYPES.turboprop(k, tone(0x7d8387, .95, .56), false),
};
export const RAMP_TYPES = Object.keys(VARIANTS);
// The true size of each, metres: [length, span], for laying out the bays they stand in.
export const RAMP_SIZE = {bomber: [48.5, 56.4], tanker: [41.5, 39.9], airlifter: [53, 51.8], hercules: [29.8, 40.4], fighter: [18.9, 13.6], lightFighter: [13.1, 9.45], helicopter: [19.8, 16.4],
  airlinerBlue: [37.6, 35.8], airlinerYellow: [37.6, 35.8], airlinerRed: [37.6, 35.8], commuter: [27.2, 27], patrol: [27.2, 27]};
const built = new Map();
export function rampModel(kind) {
  if (!built.has(kind)) { const k = kit(); VARIANTS[kind](k); built.set(kind, k.geometry()); }
  return built.get(kind);
}
// Every aircraft of a ramp as one mesh. `list` is [{kind, x, z, heading}] in the scene's metres, heading in
// degrees true; `y` the height of the pavement.
export function rampMesh(list, y) {
  const position = [], normal = [], color = [], tones = [], m = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const a of list) {
    const g = rampModel(a.kind), p = g.attributes.position, n = g.attributes.normal;
    m.makeRotationY((90 - a.heading) * Math.PI / 180).setPosition(a.x, y, a.z); n3.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); position.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(n3); normal.push(v.x, v.y, v.z); }
    color.push(...g.attributes.color.array); tones.push(...g.attributes.tone.array);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3)); g.setAttribute('tone', new THREE.Float32BufferAttribute(tones, 2));
  g.computeBoundingSphere();
  const mesh = kitMesh(g);
  mesh.name = 'ramp aircraft'; mesh.castShadow = true;
  return mesh;
}

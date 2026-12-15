// Every vessel in the target scenes, in metres. Each hull points along +x with its bow at +L/2 and its
// waterline at y = 0. Lengths and beams are the recognition key's: an analyst measures them.
import * as THREE from 'three';
import {M, C, add, box, cyl, disc, ring, flat, crane, unitBox, unitCyl, unitDisc, unitRing, unitSphere} from './target-core.js';
import {wake} from './target-ground.js';

const hulls = new Map();
function hullGeometry(L, B, h, bow, stern) {
  const key = [L, B, h, bow, stern].join();
  if (!hulls.has(key)) {
    const s = new THREE.Shape(), half = B / 2, aft = -L / 2, fore = L / 2;
    s.moveTo(aft, -half * (1 - stern * 2.5));
    s.lineTo(aft + L * stern, -half);
    s.lineTo(fore - L * bow, -half);
    s.quadraticCurveTo(fore - L * bow * .35, -half * .72, fore, 0);
    s.quadraticCurveTo(fore - L * bow * .35, half * .72, fore - L * bow, half);
    s.lineTo(aft + L * stern, half);
    s.lineTo(aft, half * (1 - stern * 2.5));
    s.closePath();
    const geometry = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false, curveSegments: 8}).rotateX(-Math.PI / 2);
    geometry.userData.shared = true;
    hulls.set(key, geometry);
  }
  return hulls.get(key);
}
function hull(g, L, B, h, color, {bow = .2, stern = .05, deck = C.deck, sar = .85, ir = .55} = {}) {
  const body = new THREE.Mesh(hullGeometry(L, B, h, bow, stern), M(color, sar, ir));
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  const top = new THREE.Mesh(hullGeometry(L - 3, B - 1.6, .25, bow, stern), M(deck, sar, ir));
  top.position.y = h; top.receiveShadow = true;
  g.add(top);
  return h + .25;
}
function helipad(g, x, z, r, y) { ring(g, x, z, r, M(C.white, .5, .5), y + .05); box(g, x, z, r * .9, .5, .05, M(C.white, .5, .5), y); }
function helo(g, x, z, y) {
  box(g, x, z, 11, 2.6, 2.6, M(0x525a52, .8, .7), y); box(g, x - 7, z, 6, .8, 1, M(0x525a52, .8, .7), y + 1);
  const rotor = box(g, x + 1, z, 15, .5, .15, M(C.dark, .5, .5), y + 3); rotor.rotation.y = .6;
}


// Every hull points along +x: bow at +L/2. Lengths and beams are the recognition key's.
const SHIPS = {
  lhd(g) {
    const d = hull(g, 237, 36, 14, C.grey, {bow: .16, stern: .01, deck: 0x646b72});
    box(g, 18, 12.5, 62, 9, 16, M(C.light, .9, .6), d); box(g, 22, 12.5, 8, 6, 12, M(C.grey, .9, .6), d + 16);
    cyl(g, 4, 12.5, 2.2, 6, M(C.dark, .9, .95), d + 16);
    for (let i = 0; i < 6; i++) ring(g, -92 + i * 34, -7, 8, M(C.white, .5, .5), d + .06);
    box(g, 0, -7, 200, .7, .05, M(C.white, .5, .5), d); box(g, -117, 0, 4, 24, 9, M(C.dark, .7, .4), 3);
    box(g, 60, -1, 14, 14, .1, M(C.dark, .6, .5), d); box(g, -70, 14, 14, 9, .1, M(C.dark, .6, .5), d);
    return {L: 237, B: 36};
  },
  roro(g) {
    const d = hull(g, 185, 27, 9, C.white, {bow: .2, stern: .02, deck: C.light});
    box(g, -6, 0, 150, 25, 15, M(C.white, .9, .55), d); box(g, 58, 0, 18, 22, 6, M(C.white, .9, .55), d + 15);
    box(g, -60, 0, 9, 7, 9, M(C.navy, .9, .95), d + 15);
    const ramp = box(g, -99, 6, 16, 9, .8, M(C.light, .8, .5), 4); ramp.rotation.z = -.22;
    for (let i = 0; i < 6; i++) box(g, -40 + i * 18, i % 2 ? 11.4 : -11.4, 8, 2.4, 2.4, M(C.orange, .7, .5), d + 15);
    return {L: 185, B: 27};
  },
  hospital(g) {
    const d = hull(g, 178, 25, 9, C.white, {deck: C.white});
    box(g, 0, 0, 118, 21, 12, M(C.white, .9, .55), d); box(g, 30, 0, 26, 18, 5, M(C.white, .9, .55), d + 12);
    cyl(g, -20, 0, 3.2, 9, M(C.light, .9, .95), d + 12);
    for (const x of [-45, 5, 62]) { box(g, x, 0, 14, 4.2, .12, M(C.red, .6, .5), d + (x === 62 ? 0 : 12)); box(g, x, 0, 4.2, 14, .12, M(C.red, .6, .5), d + (x === 62 ? 0 : 12)); }
    box(g, 0, 12.6, 150, .4, 2.2, M(C.green, .8, .5), 4); box(g, 0, -12.6, 150, .4, 2.2, M(C.green, .8, .5), 4);
    return {L: 178, B: 25};
  },
  minelayer(g) {
    const d = hull(g, 115, 15, 7, C.grey);
    box(g, 22, 0, 30, 12, 9, M(C.light, .9, .6), d); cyl(g, 6, 0, 1.6, 7, M(C.dark, .9, .95), d + 4); box(g, 44, 0, 5, 4, 2.5, M(C.grey, .9, .5), d);
    crane(g, -8, 0, d, 9, 14, 180);
    for (const z of [-4, 4]) { box(g, -34, z, 44, 1, .3, M(C.dark, .8, .5), d); for (let i = 0; i < 12; i++) cyl(g, -54 + i * 3.6, z, 1, 1.4, M(C.black, .9, .5), d + .3); }
    return {L: 115, B: 15};
  },
  auxiliary(g) {
    const d = hull(g, 125, 17, 8, C.grey);
    box(g, -42, 0, 22, 15, 12, M(C.light, .9, .6), d); cyl(g, -50, 0, 1.8, 6, M(C.dark, .9, .95), d + 12);
    for (const x of [-12, 22]) { crane(g, x, 0, d, 14, 16, 0, C.light); box(g, x + 14, 0, 16, 11, 1.2, M(C.hatch, .8, .5), d); }
    return {L: 125, B: 17};
  },
  destroyer(g, {L = 157, B = 17, big = false, helicopter = false} = {}) {
    const d = hull(g, L, B, 8, 0x7f878f, {bow: .26, stern: .03, deck: 0x626a72}), s = L / 157;
    box(g, 60 * s, 0, 6, 5, 3, M(C.light, .9, .6), d); box(g, 66 * s, 0, 9, .7, .7, M(C.dark, .9, .5), d + 1.5);
    box(g, 44 * s, 0, big ? 22 : 14, B * .55, .5, M(C.dark, .95, .5), d);
    box(g, 22 * s, 0, 26 * s, B * .82, 11, M(0x8f979e, .95, .6), d); box(g, 16 * s, 0, 8, 7, 14, M(C.grey, .95, .6), d + 11);
    box(g, -10 * s, 0, 12 * s, B * .5, 8, M(C.grey, .95, .95), d);
    box(g, -27 * s, 0, big ? 24 : 12, B * .55, .5, M(C.dark, .95, .5), d);
    box(g, -46 * s, 0, 20 * s, B * .8, 7.5, M(0x8f979e, .95, .6), d);
    helipad(g, -66 * s, 0, B * .33, d);
    if (helicopter) helo(g, -66 * s, 0, d);
    return {L, B};
  },
  frigate: (g, o) => SHIPS.destroyer(g, {L: 134, B: 16, ...o}),
  cruiser: (g, o) => SHIPS.destroyer(g, {L: 180, B: 20, big: true, ...o}),
  cable(g) {
    const d = hull(g, 140, 21, 9, C.white, {deck: C.navy});
    box(g, 38, 0, 24, 19, 13, M(C.white, .9, .6), d); helipad(g, 58, 0, 7, d + .3);
    for (const x of [-2, -24, -46]) cyl(g, x, 0, 7.5, 3, M(C.light, .9, .5), d);
    const sheave = cyl(g, -70, 0, 6, 2.4, M(C.yellow, .95, .5), d); sheave.rotation.x = Math.PI / 2; sheave.position.y = d + 4;
    box(g, -64, 0, 8, 5, 6, M(C.yellow, .9, .5), d); cyl(g, 20, 0, 2, 6, M(C.navy, .9, .95), d + 13);
    return {L: 140, B: 21};
  },
  tug(g) {
    const d = hull(g, 38, 11, 4, C.black, {bow: .3, deck: C.rust});
    box(g, 4, 0, 13, 8, 6, M(C.white, .9, .6), d); cyl(g, -1, 0, 1.2, 4, M(C.orange, .9, .95), d + 6);
    return {L: 38, B: 11};
  },
  tender(g) {
    const d = hull(g, 150, 20, 9, C.grey);
    box(g, 48, 0, 26, 17, 12, M(C.light, .9, .6), d); box(g, -52, 0, 22, 16, 8, M(C.light, .9, .6), d); cyl(g, -52, 0, 2, 6, M(C.dark, .9, .95), d + 8);
    crane(g, 14, 0, d, 16, 26, 200); crane(g, -18, 0, d, 16, 26, 20);
    return {L: 150, B: 20};
  },
  submarine(g, {L = 76, B = 8, boomer = false} = {}) {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(B / 2, L - B, 6, 14).rotateZ(Math.PI / 2), M(0x1b1e22, .7, .35, {roughness: .5}));
    body.scale.y = .62; body.position.y = .2; body.castShadow = true; g.add(body);
    box(g, L * .14, 0, L * .1, B * .34, 5.5, M(0x24282d, .75, .35), 1.6);
    box(g, -L * .02, 0, L * .7, B * .16, .2, M(0x3a3f45, .7, .35), 3.9);
    if (boomer) {
      box(g, -L * .1, 0, L * .3, B * .78, 1.9, M(0x202326, .75, .35), 1.8);
      for (let i = 0; i < 6; i++) for (const z of [-1.9, 1.9]) disc(g, -L * .1 - L * .12 + i * L * .048, z, 1.25, M(0x4a4f55, .7, .4), 3.75);
    }
    return {L, B};
  },
  ssbn: g => SHIPS.submarine(g, {L: 135, B: 12.5, boomer: true}),
  ssn: g => SHIPS.submarine(g, {L: 110, B: 11}),
  trawler(g, {cargo = false, tint = 0} = {}) {
    const d = hull(g, 50, 9, 3.6, [C.blue, 0x2c5576, 0x35628c][tint % 3], {bow: .26, deck: 0x7b8a8f});
    box(g, -8, 0, 12, 7, 6, M(C.white, .9, .6), d); cyl(g, -10, 0, .8, 3, M(C.dark, .9, .95), d + 6);
    box(g, 6, 0, .8, .8, 9, M(C.light, .9, .5), d); box(g, -19, 0, 3, 7, 5, M(C.light, .9, .5), d);
    if (cargo) box(g, 14, 0, 14, 6.4, 2.6, M(C.tarp, .8, .5), d);
    return {L: 50, B: 9};
  },
  fishing(g, {tint = 0, size = 0} = {}) {
    const L = [24, 30, 38][size % 3], B = [6, 7, 8][size % 3];
    const d = hull(g, L, B, 2.6, [C.wood, C.green, 0x9a3b32, 0x2e6a83, 0x8a7a55][tint % 5], {bow: .3, deck: 0x8d7b5e, sar: .4});
    box(g, -L * .22, 0, L * .22, B * .7, 3.6, M([C.white, 0xd8d2b8, 0x9fc0c9][tint % 3], .5, .55), d);
    // nets and floats heaped on the working deck
    box(g, L * .16, 0, L * .3, B * .66, 1, M(0x3d5a4a, .3, .5), d);
    for (let i = 0; i < 5; i++) add(g, unitSphere, M(i % 2 ? C.orange : C.yellow, .2, .5), L * .06 + i * L * .05, d + 1.3, (i % 3 - 1) * B * .2, .9, .9, .9);
    return {L, B};
  },
  missileboat(g) {
    for (const z of [-4.4, 4.4]) { const h = new THREE.Mesh(hullGeometry(43, 3.4, 2.6, .3, .02), M(C.camo, .9, .55)); h.position.z = z; h.castShadow = true; g.add(h); }
    box(g, 0, 0, 34, 11.6, 1.6, M(C.camo, .9, .55), 2.2); box(g, 6, 0, 10, 7, 3.4, M(0x6d8296, .9, .6), 3.8); box(g, 3, 0, 1, 1, 6, M(C.dark, .9, .5), 7.2);
    for (const z of [-3, 3]) { const c = box(g, -11, z, 9, 2.6, 2.4, M(0x4d6072, .95, .5), 3.9); c.rotation.z = .2; }
    return {L: 43, B: 12};
  },
  fac(g) {
    const d = hull(g, 43, 8, 3, 0x78828c, {bow: .34});
    box(g, 2, 0, 12, 6, 3.6, M(C.light, .9, .6), d); box(g, 14, 0, 3, 2.4, 1.8, M(C.grey, .9, .5), d); box(g, -12, 0, 8, 5.4, 1.8, M(C.dark, .9, .5), d);
    return {L: 43, B: 8};
  },
  bulk(g, {L = 210} = {}) {
    const B = 32, d = hull(g, L, B, 12, C.black, {bow: .12, stern: .03, deck: C.rust}), n = Math.round((L - 60) / 27);
    box(g, -L / 2 + 17, 0, 18, 27, 20, M(C.white, .9, .6), d); cyl(g, -L / 2 + 14, 0, 2.6, 7, M(C.navy, .9, .95), d + 20);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + 44 + i * 27;
      box(g, x, 0, 19, 24, 1.6, M(C.hatch, .85, .5), d);
      if (i < n - 1 && i % 2 === 0) crane(g, x + 13.5, 0, d, 14, 20, i % 4 ? 40 : -140);
    }
    return {L, B};
  },
  tanker(g) {
    const d = hull(g, 180, 30, 11, C.black, {bow: .12, stern: .03, deck: 0x7d3329});
    box(g, -70, 0, 18, 26, 18, M(C.white, .9, .6), d); cyl(g, -76, 0, 2.6, 6, M(C.dark, .9, .95), d + 18);
    box(g, 12, 0, 120, 2.4, 1.6, M(C.light, .9, .5), d); for (const z of [-5, 5]) box(g, 12, z, 120, .8, 1, M(C.light, .9, .5), d);
    box(g, 14, 0, 6, 26, 2.2, M(C.light, .9, .5), d); for (let i = 0; i < 5; i++) box(g, -34 + i * 24, 0, 1, 24, .8, M(C.light, .9, .5), d);
    return {L: 180, B: 30};
  },
  replenishment(g) {
    const d = hull(g, 178, 25, 10, C.grey);
    box(g, 62, 0, 20, 20, 12, M(C.light, .9, .6), d); box(g, -52, 0, 26, 21, 10, M(C.light, .9, .6), d); cyl(g, -52, 0, 2.4, 6, M(C.dark, .9, .95), d + 10);
    for (const x of [30, 8, -14]) { box(g, x, 0, 3, 23, 1.2, M(C.grey, .9, .5), d + 12); for (const z of [-11, 11]) box(g, x, z, 1.4, 1.4, 14, M(C.grey, .9, .5), d); }
    helipad(g, -78, 0, 8, d);
    return {L: 178, B: 25};
  },
  dredger(g) {
    const d = hull(g, 120, 22, 6, 0x2a2d31, {bow: .02, stern: .02, deck: 0x8c3b2e});
    box(g, -10, 0, 30, 18, 9, M(C.white, .9, .6), d); box(g, 16, 0, 16, 16, 5, M(0xb9bcb8, .9, .75), d);
    // the ladder boom reaches over the bow to the cutter head
    const boom = box(g, 82, 0, 56, 6, 3, M(C.yellow, .95, .5), d - 1); boom.rotation.z = -.14;
    box(g, 48, 0, 8, 20, 14, M(C.yellow, .9, .5), d); box(g, 48, 0, 30, 1.6, 1.6, M(C.yellow, .9, .5), d + 14);
    for (const z of [-6, 6]) box(g, -52, z, 3, 3, 30, M(C.dark, .95, .5), d - 4);
    box(g, -52, 0, 10, 18, 4, M(C.grey, .9, .5), d);
    return {L: 120, B: 22};
  },
  cranebarge(g) {
    const d = hull(g, 80, 28, 4, 0x3a3f45, {bow: .02, stern: .02, deck: 0x7c8187});
    box(g, -22, 0, 14, 12, 8, M(C.yellow, .9, .6), d); const jib = box(g, 12, 0, 62, 3, 3, M(C.yellow, .95, .5), d + 8); jib.rotation.z = -.42; jib.position.y = d + 22;
    box(g, 26, 8, 12, 8, 4, M(C.white, .9, .6), d);
    return {L: 80, B: 28};
  },
  survey(g) {
    const d = hull(g, 70, 14, 5, C.white, {deck: 0x4c7f6e});
    box(g, 10, 0, 22, 11, 8, M(C.white, .9, .6), d); cyl(g, 4, 0, 1.4, 5, M(C.orange, .9, .95), d + 8);
    for (const z of [-5, 5]) { const leg = box(g, -30, z, 1.2, 1.2, 10, M(C.yellow, .9, .5), d); leg.rotation.z = -.3; } box(g, -33, 0, 1.2, 11, 1.2, M(C.yellow, .9, .5), d + 9);
    return {L: 70, B: 14};
  },
  heavylift(g, {cargo = false} = {}) {
    const d = hull(g, 170, 40, 8, 0x2e3338, {bow: .1, stern: .01, deck: 0x61676d});
    box(g, 66, 0, 16, 30, 16, M(C.white, .9, .6), d); for (const z of [-17, 17]) box(g, -74, z, 8, 5, 12, M(C.orange, .9, .6), d);
    if (cargo) box(g, -10, 0, 60, 30, 6, M(C.yellow, .9, .5), d);
    return {L: 170, B: 40};
  },
  barge(g) {
    const d = hull(g, 60, 20, 3, 0x33383d, {bow: .02, stern: .02, deck: 0x6f757b});
    box(g, 0, 0, 30, 12, 3, M(C.rust, .85, .5), d);
    return {L: 60, B: 20};
  },
  workboat(g, {spheres = false} = {}) {
    const d = hull(g, 30, 8, 2.6, 0x30465c, {bow: .3, deck: 0x808a90});
    box(g, 5, 0, 8, 6, 4, M(C.white, .9, .6), d);
    if (spheres) for (let i = 0; i < 6; i++) add(g, unitSphere, M(C.black, .9, .4), -6 - (i >> 1) * 2.8, d + 1.3, i % 2 ? 1.6 : -1.6, 1.1, 1.1, 1.1);
    return {L: 30, B: 8};
  },
};

// A vessel at (x, z) on heading `h` degrees clockwise from north. `speed` in knots draws its wake.
export function ship(kind, x, z, h, options = {}) {
  const g = new THREE.Group();
  const size = SHIPS[kind](g, options);
  if (options.speed) wake(g, size, options.speed);
  if (options.awning) box(g, -size.L * .2, 0, size.L * .3, size.B * .8, .3, M(C.canvas, .3, .5), options.awning);
  g.position.set(x, 0, z);
  g.rotation.y = (90 - h) * Math.PI / 180;
  g.userData = {kind, ...size, x, z, heading: h};
  return g;
}

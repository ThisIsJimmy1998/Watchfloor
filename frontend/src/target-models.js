// Ships, vehicles, aircraft and structures for the target scenes, in metres. Every model is built
// for recognition from above and from an oblique orbit: length, beam, deck layout and height are
// what an imagery analyst measures and compares. Each material carries three tones: its colour in
// electro-optical imagery, its brightness in infrared, and its radar return.
import * as THREE from 'three';

const materials = new Map();
// colour, radar return (0 to 1), infrared brightness (0 to 1)
export function M(color, sar = .6, ir = .5, extra = {}) {
  const key = [color, sar, ir, JSON.stringify(extra)].join();
  if (!materials.has(key)) {
    const {hide, ...rest} = extra;
    const m = new THREE.MeshStandardMaterial({color, roughness: .82, metalness: 0, ...rest});
    m.userData.tone = {EO: color, SAR: sar, IR: ir, hide: hide || {}, opacity: rest.opacity ?? 1};
    materials.set(key, m);
  }
  return materials.get(key);
}
// Repaint every model for a sensor. Nets and smoke hide nothing from radar; paint and markings
// mean nothing to it; an inflatable returns almost no energy.
export function setMode(mode) {
  for (const m of materials.values()) {
    const tone = m.userData.tone;
    if (mode === 'EO') m.color.setHex(tone.EO);
    else m.color.setScalar(mode === 'SAR' ? tone.SAR ** 1.6 : .08 + .8 * tone.IR);
    m.visible = !tone.hide[mode];
  }
}
export function disposeMaterials() { for (const m of materials.values()) m.dispose(); materials.clear(); }

const C = {
  grey: 0x858d95, deck: 0x6a7178, light: 0xa9b0b6, dark: 0x3b4046, white: 0xe9ecea, black: 0x17191c, red: 0xb23a30, rust: 0x8a4b3a,
  hatch: 0xa39c92, yellow: 0xd9a927, blue: 0x2f5d8a, green: 0x3f6b4f, orange: 0xd96a1f, wood: 0x7a5a3a, camo: 0x5d7387, navy: 0x27425e,
  concrete: 0x9a9b97, tarmac: 0x55595c, sand: 0xd8c9a3, olive: 0x5b6148, tarp: 0x6f7558, canvas: 0xcfcab8,
};
const unitBox = new THREE.BoxGeometry(1, 1, 1), unitCyl = new THREE.CylinderGeometry(1, 1, 1, 20), unitDisc = new THREE.CircleGeometry(1, 28);
const unitRing = new THREE.RingGeometry(.78, 1, 28), unitSphere = new THREE.SphereGeometry(1, 20, 14);

function add(group, geometry, material, x, y, z, sx, sy, sz, shadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
// A box on the deck: x forward, z to starboard, length, width, height, base height.
export const box = (g, x, z, l, w, h, mat, y0 = 0) => add(g, unitBox, mat, x, y0 + h / 2, z, l, h, w);
export const cyl = (g, x, z, r, h, mat, y0 = 0) => add(g, unitCyl, mat, x, y0 + h / 2, z, r, h, r);
function flat(g, geometry, x, z, sx, sz, mat, y) {
  const m = add(g, geometry, mat, x, y, z, sx, sz, 1, false);
  m.rotation.x = -Math.PI / 2;
  return m;
}
export const disc = (g, x, z, r, mat, y) => flat(g, unitDisc, x, z, r, r, mat, y);
export const ring = (g, x, z, r, mat, y) => flat(g, unitRing, x, z, r, r, mat, y);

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
// A crane or kingpost: a post with a jib swung to `angle` degrees.
function crane(g, x, z, y, height, jib, angle, color = C.yellow) {
  cyl(g, x, z, .9, height, M(color, .9, .5), y);
  const arm = box(g, 0, 0, jib, 1.2, 1.2, M(color, .9, .5), 0);
  const a = angle * Math.PI / 180;
  arm.position.set(x + Math.cos(a) * jib / 2, y + height, z + Math.sin(a) * jib / 2);
  arm.rotation.y = -a;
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

let puffTexture;
function puff() {
  if (!puffTexture) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const ctx = c.getContext('2d'), g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, '#fff'); g.addColorStop(.45, '#aaa'); g.addColorStop(1, '#000');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    puffTexture = new THREE.CanvasTexture(c);
  }
  return puffTexture;
}
let wakeTexture;
function wake(g, {L, B}, speed) {
  if (!wakeTexture) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const ctx = c.getContext('2d'), image = ctx.createImageData(256, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) {
      const u = x / 255, v = Math.abs(y / 31.5 - 1), spread = .12 + .88 * u;
      const core = Math.max(0, 1 - v / (spread * .45)) * (1 - u) ** 1.4;
      const arm = Math.exp(-(((v - spread) / .05) ** 2)) * (1 - u) ** .7 * .8;
      const n = .75 + .25 * Math.sin(x * 1.7 + y * 2.3) * Math.sin(x * .31);
      const a = Math.min(1, (core + arm) * n);
      image.data.set([235, 243, 244, 255 * a], 4 * (y * 256 + x));
    }
    ctx.putImageData(image, 0, 0);
    wakeTexture = new THREE.CanvasTexture(c);
    wakeTexture.colorSpace = THREE.SRGBColorSpace;
  }
  const length = Math.max(4, speed) * L * .22, width = B * (2.4 + speed * .2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(length, width).rotateX(-Math.PI / 2),
    M(0xffffff, .38, .42, {map: wakeTexture, transparent: true, depthWrite: false, roughness: 1}));
  m.scale.x = -1;
  m.position.set(-L / 2 - length / 2 + L * .12, .35, 0);
  m.renderOrder = 2; m.userData.wake = true;
  g.add(m);
}

// ---------------------------------------------------------------- things ashore
export const things = {
  vehicle(g, x, z, h) { const v = box(g, x, z, 7, 2.8, 2.6, M(C.olive, .9, .6)); v.rotation.y = h; return v; },
  bus(g, x, z, h) { const v = box(g, x, z, 12, 2.6, 3, M([C.white, C.yellow, 0x9fc0c9][Math.abs(Math.round(x + z)) % 3], .9, .6)); v.rotation.y = h; return v; },
  crowd(g, x, z, n, spread) {
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = spread * Math.sqrt((i + .5) / n);
      box(g, x + Math.cos(a) * r, z + Math.sin(a) * r, .6, .6, 1.7, M([0xc9c2b2, 0x8a6f5e, 0x4f6f8a, 0xb24a3a][i % 4], .1, .8)); }
  },
  mines(g, x, z, rows, n) {
    for (let r = 0; r < rows; r++) {
      box(g, x, z + r * 5, n * 2.6, 1.6, .5, M(C.dark, .8, .5));
      for (let i = 0; i < n; i++) { const m = cyl(g, x - n * 1.3 + 1.3 + i * 2.6, z + r * 5, .55, 2, M(C.black, .9, .45), .5); m.rotation.x = Math.PI / 2; m.position.y = 1.1; }
    }
  },
  mobileCrane(g, x, z, angle, y = 0) { box(g, x, z, 12, 3.2, 3, M(C.yellow, .9, .6), y); crane(g, x, z, y + 3, 6, 26, angle); },
  building(g, x, z, l, w, h, color = 0xb5b2a8, rot = 0) { const b = box(g, x, z, l, w, h, M(color, .7, .55)); b.rotation.y = rot; return b; },
  pad(g, x, z, size, revetted) {
    box(g, x, z, size, size, .5, M(0xb9b6ab, .35, .55));
    if (revetted) { const s = size / 2 + 4, berm = M(0x8c7f63, .5, .5);
      box(g, x, z - s, size + 16, 8, 4, berm); box(g, x - s, z, 8, size + 8, 4, berm); box(g, x + s, z, 8, size + 8, 4, berm); }
  },
  radar(g, x, z, phase = 0) {
    box(g, x, z, 12, 6, 4, M(C.olive, .95, .65), .5);
    const array = box(g, x, z, 10, .9, 5, M(0xcfd3d0, 1, .6), 4.5); array.rotation.y = phase; array.rotation.x = .2;
    array.userData.spin = .6;
    box(g, x + 22, z + 14, 7, 4, 3, M(0x8f958a, .9, .8), .5);
    const trench = box(g, x + 11, z + 7, 26, 1.2, .2, M(0x5a4d3a, .2, .45), .5); trench.rotation.y = -.57;
  },
  dome(g, x, z) { box(g, x, z, 8, 8, 9, M(0xbdbab0, .7, .55), .5); add(g, unitSphere, M(C.white, .35, .5), x, 12.5, z, 3.4, 3.4, 3.4); },
  plant(g, x, z) {
    box(g, x, z - 10, 34, 12, 6, M(0xa9b5b8, .8, .6), .5);
    for (let i = 0; i < 4; i++) cyl(g, x - 15 + i * 10, z + 10, 4, 7, M(C.white, .9, .5), .5);
    box(g, x, z + 1, 30, .8, .8, M(C.light, .8, .5), .5);
  },
  tel(g, x, z, h) {
    const v = new THREE.Group(); box(v, 0, 0, 12, 3, 2.2, M(C.olive, .95, .6)); box(v, 4.4, 0, 3, 3, 1.4, M(C.olive, .95, .6), 2.2);
    const pack = box(v, -2.4, 0, 8, 2.8, 2.2, M(0x4c5240, 1, .55), 2.4); pack.rotation.z = -.5; pack.position.y = 5;
    v.position.set(x, .5, z); v.rotation.y = h; g.add(v);
  },
  truck(g, x, z, h, color = C.olive) { const v = new THREE.Group(); box(v, 0, 0, 9, 2.6, 2.4, M(color, .9, .6)); box(v, 3.6, 0, 2.4, 2.6, 1, M(color, .9, .6), 2.4);
    v.position.set(x, .5, z); v.rotation.y = h; g.add(v); },
  tarp(g, x, z, l, w) { box(g, x, z, l, w, 3, M(C.tarp, .15, .5, {hide: {SAR: true}}), .5); },
  fighter(g, x, z, h, decoy = false, collapsed = false) {
    const v = new THREE.Group(), mat = decoy ? M(0x8d949b, .04, .5) : M(0x7d858d, .95, .62), y = decoy ? .15 : 2.2, t = decoy ? .5 : 1.6;
    const body = box(v, 0, 0, 21.5, 2.4, t, mat, y); if (collapsed) { body.scale.x = 15; body.rotation.y = .4; }
    for (const s of [-1, 1]) {
      const wing = box(v, -2.5, s * 4.4, 8.5, 7.4, decoy ? .3 : .45, mat, y + .3); wing.rotation.y = s * .62; if (collapsed) wing.scale.z = 4.2;
      const tail = box(v, -9.4, s * 2.6, 3.4, 3.2, .35, mat, y + .3); tail.rotation.y = s * .5;
      if (!decoy) { const fin = box(v, -8.6, s * 1.7, 3.6, .35, 3.6, mat, y + 1); fin.rotation.x = s * .18; }
    }
    if (!decoy) for (const [wx, wz] of [[6.5, 0], [-2.5, 2.2], [-2.5, -2.2]]) box(v, wx, wz, .7, .5, 2.2, M(C.black, .6, .5), 0);
    v.position.set(x, .3, z); v.rotation.y = h; g.add(v);
  },
  uav(g, x, z, h) {
    const v = new THREE.Group(), mat = M(0xb7bcc0, .8, .55);
    box(v, 0, 0, 11, 1.3, 1.3, mat, 1.5); box(v, -.5, 0, 1.7, 20, .25, mat, 2.2);
    for (const s of [-1, 1]) { const tail = box(v, -5, s * 1.4, 1.4, 3, .2, mat, 2.2); tail.rotation.x = s * .6; }
    box(v, 3, 0, .4, .4, 1.5, M(C.black, .5, .5), 0);
    v.position.set(x, .3, z); v.rotation.y = h; g.add(v);
  },
  van(g, x, z, h) {
    const v = new THREE.Group(); box(v, 0, 0, 8, 2.6, 3, M(0x9aa08f, .9, .7)); box(v, 5.2, 0, 2.4, 2.6, 2.2, M(0x9aa08f, .9, .7));
    const dish = add(v, unitSphere, M(C.white, .9, .5), -1, 4.6, 0, 1.8, .5, 1.8); dish.rotation.z = .5;
    v.position.set(x, .3, z); v.rotation.y = h; g.add(v);
  },
  bowser(g, x, z, h) { const v = new THREE.Group(); cyl(v, 0, 0, 1.3, 7, M(0xa7aa9c, .9, .6)).rotation.z = Math.PI / 2; v.children[0].position.y = 1.9;
    box(v, 4.6, 0, 2.2, 2.5, 2.2, M(C.olive, .9, .7)); v.position.set(x, .3, z); v.rotation.y = h; g.add(v); },
  trolley(g, x, z) { box(g, x, z, 3, 1.4, .9, M(C.yellow, .8, .5), .3); },
  pontoon(g, x, z, rot) { const p = box(g, x, z, 12, 4, 1.4, M(C.orange, .75, .5), 0); p.rotation.y = rot; },
  pen(g, x, z) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(14, .7, 6, 28).rotateX(Math.PI / 2), M(C.black, .45, .5)); t.position.set(x, .5, z); g.add(t);
    disc(g, x, z, 13.4, M(0x1f4a52, .05, .3, {transparent: true, opacity: .55}), .25);
  },
  pipeline(g, points) {
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 12));
      for (let k = 0; k < n; k++) { const f = (k + .5) / n; const p = box(g, ax + (bx - ax) * f, az + (bz - az) * f, 10, 1.6, 1.2, M(k % 2 ? C.orange : C.black, .7, .5), 0);
        p.rotation.y = -Math.atan2(bz - az, bx - ax); }
    }
  },
  patch(g, x, z, rx, rz, color, opacity, y = .12, sar = .05) { const d = disc(g, x, z, 1, M(color, sar, .3, {transparent: true, opacity, depthWrite: false}), y); d.scale.set(rx, rz, 1); return d; },
  net(g, x, z, l, w, rot = 0) {
    // camouflage netting on poles: it hides what is beneath from a camera, and nothing from radar
    const n = box(g, x, z, l, w, .6, M(0x55614a, 0, .5, {hide: {SAR: true}}), 36); n.rotation.y = rot;
    for (let i = 0; i < 7; i++) { const b = box(g, x + (i - 3) * l * .13, z + ((i * 37) % 9 - 4) * w * .07, l * .12, w * .3, .4, M([0x3f4a37, 0x6f6a4c, 0x4d5a45][i % 3], 0, .5, {hide: {SAR: true}}), 36.5); b.rotation.y = rot + i; }
  },
  smoke(g, x, z, r, n = 9) {
    // a smoke screen drifting downwind: soft-edged layers, opaque to a camera and nothing to radar
    for (let i = 0; i < n * 3; i++) {
      const a = i * 2.39, d = r * .85 * Math.sqrt(i / (n * 3)), size = r * (.26 + .16 * ((i * 7) % 5) / 4);
      const m = disc(g, x + Math.cos(a) * d + i * r * .012, z + Math.sin(a) * d * .7, size,
        M(0xd9dcd9, 0, .45, {transparent: true, opacity: .5, depthWrite: false, roughness: 1, alphaMap: puff(), hide: {SAR: true}}), 22 + (i % 6) * 9);
      m.renderOrder = 5;
    }
  },
  cover(g, x, z, l, w, rot = 0) { const c = box(g, x, z, l, w, 5, M(0x9da39a, .1, .5, {hide: {SAR: true}}), 0); c.rotation.y = rot; },
  staging(g, x, z, l, w) { for (const dx of [-w / 2, w / 2]) box(g, x + dx, z, 1.2, l, 12, M(0xb9a15a, .8, .5), 0); for (let i = 0; i < 6; i++) box(g, x, z - l / 2 + i * l / 5, w, 1, 1, M(0xb9a15a, .8, .5), 12); },
  platform(g, x, z) {
    for (const [dx, dz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) cyl(g, x + dx, z + dz, 1.6, 16, M(C.yellow, .95, .5), -4);
    box(g, x, z, 44, 44, 2.4, M(0x8a9198, .95, .55), 12); box(g, x - 8, z - 6, 16, 12, 6, M(C.white, .9, .6), 14.4);
    box(g, x + 12, z + 10, 1.6, 1.6, 26, M(C.light, .95, .5), 14.4); const a = box(g, x + 12, z + 10, 8, .8, 3, M(C.white, 1, .6), 40); a.userData.spin = .5;
  },
};
export {C, unitBox, add};

// The kit every target model is built from, in metres: three-tone materials and unit shapes. Every model is built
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

export const C = {
  grey: 0x858d95, deck: 0x6a7178, light: 0xa9b0b6, dark: 0x3b4046, white: 0xe9ecea, black: 0x17191c, red: 0xb23a30, rust: 0x8a4b3a,
  hatch: 0xa39c92, yellow: 0xd9a927, blue: 0x2f5d8a, green: 0x3f6b4f, orange: 0xd96a1f, wood: 0x7a5a3a, camo: 0x5d7387, navy: 0x27425e,
  concrete: 0x9a9b97, tarmac: 0x55595c, sand: 0xd8c9a3, olive: 0x5b6148, tarp: 0x6f7558, canvas: 0xcfcab8,
};
export const unitBox = new THREE.BoxGeometry(1, 1, 1);
export const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 20);
export const unitDisc = new THREE.CircleGeometry(1, 28);
export const unitRing = new THREE.RingGeometry(.78, 1, 28);
export const unitSphere = new THREE.SphereGeometry(1, 20, 14);

export function add(group, geometry, material, x, y, z, sx, sy, sz, shadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
// A box on the deck: x forward, z to starboard, length, width, height, base height.
export const box = (g, x, z, l, w, h, mat, y0 = 0) => add(g, unitBox, mat, x, y0 + h / 2, z, l, h, w);
export const cyl = (g, x, z, r, h, mat, y0 = 0) => add(g, unitCyl, mat, x, y0 + h / 2, z, r, h, r);
export function flat(g, geometry, x, z, sx, sz, mat, y) {
  const m = add(g, geometry, mat, x, y, z, sx, sz, 1, false);
  m.rotation.x = -Math.PI / 2;
  return m;
}
export const disc = (g, x, z, r, mat, y) => flat(g, unitDisc, x, z, r, r, mat, y);
export const ring = (g, x, z, r, mat, y) => flat(g, unitRing, x, z, r, r, mat, y);
export function crane(g, x, z, y, height, jib, angle, color = C.yellow) {
  cyl(g, x, z, .9, height, M(color, .9, .5), y);
  const arm = box(g, 0, 0, jib, 1.2, 1.2, M(color, .9, .5), 0);
  const a = angle * Math.PI / 180;
  arm.position.set(x + Math.cos(a) * jib / 2, y + height, z + Math.sin(a) * jib / 2);
  arm.rotation.y = -a;
}

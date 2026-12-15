// Aircraft, vehicles, radars and launchers, and the nets, covers and smoke that hide them, in metres.
// Each stands on the ground at y = 0 of the group it is added to. Sizes follow the recognition keys in target-data.js.
import * as THREE from 'three';
import {M, C, add, box, cyl, disc, ring, flat, crane, unitBox, unitCyl, unitDisc, unitRing, unitSphere} from './target-core.js';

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

export const vehicles = {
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
  truck(g, x, z, h, color = C.olive) { const v = new THREE.Group(); box(v, 0, 0, 9, 2.6, 2.4, M(color, .9, .6)); box(v, 3.6, 0, 2.4, 2.6, 1, M(color, .9, .6), 2.4);
    v.position.set(x, .5, z); v.rotation.y = h; g.add(v); },
  tel(g, x, z, h) {
    const v = new THREE.Group(); box(v, 0, 0, 12, 3, 2.2, M(C.olive, .95, .6)); box(v, 4.4, 0, 3, 3, 1.4, M(C.olive, .95, .6), 2.2);
    const pack = box(v, -2.4, 0, 8, 2.8, 2.2, M(0x4c5240, 1, .55), 2.4); pack.rotation.z = -.5; pack.position.y = 5;
    v.position.set(x, .5, z); v.rotation.y = h; g.add(v);
  },
  radar(g, x, z, phase = 0) {
    box(g, x, z, 12, 6, 4, M(C.olive, .95, .65), .5);
    const array = box(g, x, z, 10, .9, 5, M(0xcfd3d0, 1, .6), 4.5); array.rotation.y = phase; array.rotation.x = .2;
    array.userData.spin = .6;
    box(g, x + 22, z + 14, 7, 4, 3, M(0x8f958a, .9, .8), .5);
    const trench = box(g, x + 11, z + 7, 26, 1.2, .2, M(0x5a4d3a, .2, .45), .5); trench.rotation.y = -.57;
  },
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
  tarp(g, x, z, l, w) { box(g, x, z, l, w, 3, M(C.tarp, .15, .5, {hide: {SAR: true}}), .5); },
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
};

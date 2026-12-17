// Rubber-tyred gantries and small maintenance craft for the cargo yard.
// The gantries straddle the marked container rows and keep the traffic
// lane clear. The individual pieces share the existing static works mesh.
import * as THREE from 'three';
import {cabinTrim,gantryCab} from './subic-handling.js';
import {unitBox} from './target-core.js';
import {hash, P, paint} from './target-works.js';
import {launchHull} from './harbour-craft.js';

const side = [-1, 1];
const tyre = new THREE.CylinderGeometry(1, 1, 1, 8).rotateX(Math.PI * .5);
const rust = paint(0xbb6548, P.craneRed), sun = paint(0xd48839, P.craneRed);
const ocean = paint(0x416775, P.roofBlue);
const worn = paint(0x76797a, P.galv);

function transfer(d, x, z, finish, load, lights) {
  d.in(x, z, 0, () => {
    for (const s of side) {
      const v = 15.78 * s;
      d.box(0, v, 17.4, 1.72, .83, finish, 1.18);
      for (const a of side) {
        for (const dx of [-.94, .94]) {
          d.put(tyre, P.rubber, 6.32 * a + dx, .83, v, .86, .86, 1.21);
          d.put(tyre, P.steel, 6.32 * a + dx, .83, v, .42, .42, 1.41);
        }
        d.box(6.32 * a, v, 3.46, 1.05, 1.12, P.steel, .84);
        d.put(unitBox, finish, a * 5.91, 8.38, v, 1.33, 14.21, 1.29, 0, a * .079);
        d.put(unitBox, finish, a * 3.1, 8.07, v, .53, 10.61, .53, 0, a * .41);
        d.box(5.3 * a, v, 2.42, 1.61, 3.94, finish, 13.44);
        d.box(a * 4.86, v, 1.71, 1.85, .81, P.cream, 15.84);
      }
      d.box(0, v, 14.15, 1.51, 1.08, finish, 14.7);
      d.box(s * 5.33, 0, 1.54, 37.31, 1.63, finish, 15.3);
      d.box(s * 5.33, 0, .48, 36.8, .18, P.steel, 16.94);
      d.box(0, v, 8.6, 1.58, 2.9, worn, 2.09);
      d.box(0, v, 8.24, 1.69, 1.75, P.joint, 2.51);
      d.box(0, v * 1.074, 9.11, .84, .26, P.kerb, 2.05);
    }
    // Open walkway, power cabinet and a glazed cab under the trolley.
    d.box(7.16, 0, 2.17, 35.17, .29, P.galv, 16.37);
    for (let j = -4; j <= 4; j++) d.box(8.09, j * 4.3, .14, .14, 1.14, P.white, 16.54);
    d.box(8.09, 0, .11, 34.82, .12, P.white, 17.68);
    d.box(5.44, load, 3.9, 4.88, .51, finish, 14.31);
    d.box(6.25, load, 2.4, 3.42, 2.22, P.steel, 12.09);
    gantryCab(d,load,lights);
    d.box(6.25, load, 2.53, 3.53, .36, P.cream, 11.98);
    d.box(0, load, 12.13, 5.19, .91, P.steel, 17.16);
    d.box(0, load, 6.14, 3.84, 1.89, P.white, 18.01);
    d.plate(0, load, 5.67, 2.73, worn, 19.98);
    for (const s of side) for (const t of side)
      d.box(s * 4.41, load + t * 1.21, .11, .11, 5.41, P.dark, 11.81);
    d.box(0, load, 12.28, 2.57, .68, P.orange, 11.39);
  });
}

function workboat(d, x, z, yaw, length, finish, seed) {
  const beam = length * .284;
  d.in(x, z, yaw, () => {
    d.put(launchHull, finish, 0, -.82, 0, length, 2.55, beam);
    d.put(launchHull, P.rubber, 0, .27, 0, length * 1.02, .81, beam * 1.03);
    d.plate(-length * .07, 0, length * .67, beam * .89, P.old, 1.82);
    d.box(length * .087, 0, length * .32, beam * .77, 2.78, P.white, 1.74);
    d.box(length * .11, 0, length * .37, beam * .81, 1.43, P.cream, 3.73);
    cabinTrim(d,length,beam,finish,seed);
    d.box(length * .11, 0, length * .4, beam * .89, .31, P.cream, 5.13);
    d.box(.87, 0, .22, .22, 3.8, P.white, 5.41);
    d.box(.87, 0, .24, 2.5, .18, P.white, 7.27);
    d.box(-length * .10, beam * .28, 1.5, 1.22, 4.44, P.roofGrey, 1.77);
    d.box(-length * .10, beam * .28, 1.52, 1.24, .44, P.dark, 6.19);
    for (const s of side) {
      for (const u of [-.21, -.09, .047, .18]) {
        d.box(u * length, beam * s * .5, .48, .57, 1.71, P.rubber, .21);
        d.box(u * length, beam * s * .45, .11, .11, 1, P.galv, 1.78);
      }
      d.box(-.02 * length, beam * s * .45, length * .46, .12, .11, P.white, 2.74);
      d.box(length * s * .33, 0, .86, 1.94, .68, P.steel, 1.77);
    }
    if (hash(seed, 6) > .44)
      d.box(-length * .21, 0, 3.67, 2.88, 1.26, hash(seed, 9) > .46 ? P.orange : P.roofBlue, 1.83);
  }, -3.8);
  // A short spring line at either end and rubber fenders against the
  // masonry. Their inner ends follow the oblique face of the south quay.
  const inner = z < -60;
  for (const s of side) {
    const px = x + s * length * .33 * Math.cos(yaw);
    const pz = z - s * length * .33 * Math.sin(yaw);
    const qz = inner ? -83.81 : pz + s * 8.22;
    const qx = inner ? px + s * 8.22 : (z > 415 ? 500 - (qz - 415) * 12 / 365 : 420) - 1.18;
    const angle = Math.atan2(pz - qz, qx - px), length2 = Math.hypot(qx - px, qz - pz);
    d.put(unitBox, P.timber, (px + qx) * .5, -.53, (pz + qz) * .5,
      Math.hypot(length2, 1.86), .13, .13, angle, Math.atan2(1.86, length2));
    d.box(qx, qz, .93, .93, .69, P.dark, .11);
    d.box(inner ? qx : qx + 1.82, inner ? qz - 1.86 : qz, 1.11, 1.49, 2.7, P.rubber, -3.37);
  }
}

export function cargoTransfer(d, lights) {
  for (const [x, z, paint, load] of [
    [-41,114,rust,-3], [153,240,sun,4.8], [217,366,rust,-.97],
    [243,177,sun,3.7], [39,303,rust,4.1],
  ]) {
    transfer(d, x, z, paint, load, lights);
    lights?.lamp(x + 5.3, z + load, 'cool', .83, 14.2);
  }
  for (const [i, [x,z,yaw,l]] of [
    [-116,-95,.042,28], [-78,-94,3.136,21], [33,-94,0,26],
    [89,-95,.024,31], [435,69,-Math.PI / 2,37],
    [432,114,Math.PI / 2,24], [504,627,Math.PI / 2 - .044,22],
  ].entries()) workboat(d, x, z, yaw, l, i % 3 === 0 ? rust : ocean, 72 + i);

  // Narrow light standards in the clear strips beside the crane tracks.
  for (const x of [-134, 317]) for (let j = 0; j < 5; j++) {
    const z = 118 + j * 62;
    d.box(x, z, 1.65, 1.65, 1.34, P.concrete);
    d.taper(x, z, .83, .83, 21.32, P.galv, 1.27, 0, .58, .58);
    d.box(x, z, 4.24, 2.26, .66, P.steel, 22.38);
    const u = x > 0 ? x - 1.97 : x + 1.97;
    d.box(u, z, .51, 2.16, .98, P.cream, 22.31);
    lights?.lamp(u, z, 'flood', 1.33, 22.72);
    lights?.pool(x, z, 17 + 9 * hash(x, j));
    lights?.pool(x > 0 ? x - 21 : x + 19, z - 9, 39 + 25 * hash(j, x));
  }
  for (const z of [-132, 28, 204]) for (let i = 0; i < 6; i++) {
    const x = -1242 + 177 * i;
    if (hash(i, z) < .27) continue;
    for (let j = -1; j <= 1; j++) {
      if (hash(x + j, z) < .29) continue;
      lights?.pool(x + j * 39, z, 9 + 14 * hash(i, z + j));
      lights?.lamp(x + j * 39, z - 6, j > 0 ? 'warm' : 'street', 1.2, 8.3);
    }
  }
  for (const z of [-139,24,204]) lights?.row([[-1306,z],[-337,z]], 44,'warm',.91,6);
  for (const z of [428,533,650,742]) lights?.row([[104,z],[324,z]], 56,'white',1,11);
}

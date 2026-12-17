// Small coastal settlements and their local air service. Coordinates are in the current
// draft's metre frame. The same geometry and pigments serve the live and collected views.
import {runwayLights} from './airfield-lighting.js';
import * as THREE from 'three';
import {hash, P, paint} from './target-works.js';
import {tone} from './target-core.js';
import {weatheredWorks} from './surface-finish.js';
import {van, baggageTrain} from './airfield-vehicles.js';

const chalk = tone(0xe1dac2, .65, .57), coral = tone(0xb4a492, .41, .55);
const rust = tone(0x87473b, .86, .66), brown = tone(0x6e5141, .38, .6);
const roof = [P.roofRed, P.roofBlue, P.roofGrey, P.roofGreen, rust, P.roofDark, P.roofFlat, P.steel];
const stucco = [P.wall, P.render, P.cream, chalk, coral, P.brick, tone(0xb2c0b2,.7,.55),
  tone(0xcdbea7,.7,.54), tone(0xc2cec7,.7,.56), tone(0xbbaf93,.69,.54)];
const yards = [P.lawn, tone(0x858859,.4,.52), tone(0x66744d,.38,.51), P.earth, P.gravel];
const masonry = tone(0x928c7d, .52, .57);
const turn = Math.PI * 2, lamp = (d, lights, x, z, y, s = 1) => lights.lamp(...d.where(x, z), 'warm', s, y);

// The tall windward face has a low porch, shutters and a stone base. Allow open
// parcels and skew the ridges so the buildings do not read as a repeated texture.
export function village(d, lights, centre, nx, nz, yaw, seed, on, trees, ground) {
  const width = 60, depth = 48;
  d.in(...centre, yaw, () => {
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      const x = (i - nx / 2) * width, z = (j - nz / 2) * depth;
      const viable = (u, v) => on(...d.where(u, v), 92);
      if (!viable(x, z)) continue;
      const open = (u, v) => !d.taken(...d.where(u, v), 3);
      if (i < nx && viable(x + width, z) && open(x + width / 2, z)) {
        const span = j % 3 ? 3.3 : 5.9;
        d.run(x - 2, z, x + width + 2, z, span + .86, 0, P.old, .036);
        d.run(x - 2, z, x + width + 2, z, span, 0, j % 3 ? P.tarmac : P.patch, .046);
        if (span > 5) {
          for (let lane = 0; lane < 6; lane++) d.plate(x + 5 + lane * 10, z, 3.6, .13, P.cream, .071);
        }
      }
      if (j < nz && viable(x, z + depth) && open(x, z + depth / 2)) {
        const span = i % 4 ? 3 : 5.4;
        d.run(x, z - 2, x, z + depth + 2, span + .67, 0, P.old, .038);
        d.run(x, z - 2, x, z + depth + 2, span, 0, P.tarmac, .049);
        if (span > 5) for (let lane = 0; lane < 5; lane++) d.plate(x, z + 5 + lane * 9.4, .13, 3.4, P.cream, .073);
      }
      if (i === nx || j === nz) continue;
      const parcel = seed * 8191 + i * 149 + j * 13;
      for (let k = 0; k < 4; k++) {
        const u = x + 9 + k * 14 + hash(parcel, k + 88) * 3, v = z + 22 + hash(parcel, k + 49) * 3;
        if (!viable(u, v) || !open(u, v) || hash(parcel, k + 32) < .25) continue;
        const [a, b] = d.where(u, v);
        trees.push({x: a, z: b, y: ground, r: 1.8 + 2 * hash(parcel, k), palm: k === 1, near: true});
      }
      for (let k = 0; k < 6; k++) {
        const rand = offset => hash(parcel + k, offset);
        const edge = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
        if (rand(0) < (edge ? .57 : .22)) continue;
        const u = x + 12 + k % 3 * 18 + (rand(1) - .5) * 2;
        const v = z + (k < 3 ? 12 : 36) + (rand(2) - .5) * 2.3;
        const at = d.where(u, v);
        if (!viable(u, v) || d.taken(...at, 7.5)) continue;
        const h = rand(3) > .78 ? 6.4 : 3.25 + rand(4) * .7, l = 9 + rand(5) * 5, w = 7 + rand(6) * 3.7;
        const color = roof[Math.floor(rand(7) * roof.length)], wall = stucco[Math.floor(rand(8) * stucco.length)];
        d.in(u, v, (k < 3 ? Math.PI : 0) + (rand(9) - .5) * .23, () => {
          d.claim(0, 0, l + 1, w + 2, .8);
          d.plate(0, 0, l + 3.1, w + 6.1, yards[Math.floor(rand(12) * yards.length)], .019);
          // Aprons reach the nearest road. Leave the back of each lot
          // in shade, with an occasional low stone wall or lean-to.
          d.plate(0, 0, l + .94, w + 1.46, P.gravel, .026);
          d.plate(-.32 * l, 7.1, rand(19) > .6 ? 3.1 : 1.55, 8.8, rand(21) > .42 ? P.earth : P.concrete, .039);
          d.box(-.32 * l, .5 * w + .44, 1.85, 1.22, .21, P.kerb);
          if (rand(35) > .64) {
            d.box(.36 * l, .5 * w + 3.74, .4 * l, .28, .91, masonry);
            d.box(.49 * l, .5 * w + 2, .31, 3.69, .92, masonry);
          }
          d.box(0, 0, l, w, h, wall);
          const ridge = rand(10) > .42 ? .66 : 1;
          d.taper(0, 0, l + 1.1, w + 1, 1.9, color, h, 0, ridge);
          d.box(0, 0, l * ridge + .83, .25, .19, rand(11) < .72 ? color : P.galv, h + 1.76);
          d.box(-l * .32, w * .5, 1.15, .2, 2.28, brown);
          d.box(l * .13, w * .5, l * .47, .17, 1.17, P.glass, 1.13);
          d.box(.18 * l, -w * .5, .44 * l, .17, 1.1, P.glass, 1.35);
          d.box(.5 * l, 0, .18, .43 * w, 1.18, P.glass, 1.15);
          d.box(-.5 * l, 0, .18, .43 * w, 1.18, P.glass, 1.15);
          if (h > 5) d.box(0, w * .5, l * .73, .15, 1.14, P.glass, 4.32);
          if (rand(13) < .64) {
            const canopy = rand(20) > .45 ? color : P.steel;
            d.box(-.6, w * .5 + .91, l * .79, 2.05, .19, canopy, 2.66);
            for (const side of [-1, 1]) d.box(-.6 + side * .36 * l, w * .5 + 1.73, .15, .15, 2.69, P.cream);
            d.box(-.6, w * .5 + .92, l * .77, 1.88, .18, P.fresh);
          }
          if (rand(14) < .38) d.box(0, -w * .5 - 2, l + 1.2, .42, 1.14, coral);
          else if (rand(22) > .48) {
            d.box(-.26 * l, -w * .5 - 1.39, .43 * l, 3.16, 2.51, wall);
            d.box(-.26 * l, -w * .5 - 1.45, .47 * l, 3.52, .18, P.galv, 2.52);
          }
          if (rand(39) < .31 && rand(35) <= .64 && !edge && w < 9.55) {
            const car = finishes[Math.floor(rand(45) * finishes.length)];
            d.plate(.23 * l, 7.94, 5.1, 2.95, P.gravel, .041);
            d.box(.23 * l, 7.94, 3.82, 1.63, .41, P.dark, .064);
            d.box(.23 * l, 7.94, 4.31, 1.75, .57, car, .46);
            d.box(.23 * l + .12, 7.94, 2.46, 1.62, .44, P.glass, 1.03);
            d.box(.23 * l + .12, 7.94, 2.17, 1.63, .12, car, 1.45);
          }
          if (rand(15) > .55) lamp(d, lights, 0, w * .5 + .2, 1.7, .63);
        });
      }
    }
  });
}

export function plaza(d, lights, centre, yaw) {
  d.in(...centre, yaw, () => {
    d.claim(0, -18, 96, 107);
    d.plate(0, -17, 92, 104, P.tarmac, .062);
    d.box(0, -17, 81, 91, .18, P.kerb);
    d.plate(0, -17, 80, 90, coral, .19);
    for (const side of [-1, 1]) {
      d.box(side * 22, 3, 27, 35, .35, P.concrete);
      d.plate(side * 22, 3, 26.4, 34.4, P.lawn, .36);
      for (const z of [-11, -3, 6, 15]) {
        d.box(side * 6, z, .52, 2.2, .44, P.timber, .2);
        d.box(side * 6.23, z, .1, 2.2, .4, P.timber, .62);
        d.pole(side * 36.4, z, .09, 4.4, P.dark);
        d.ball(side * 36.4, z, .29, P.white, 4.6); lamp(d, lights, side * 36.4, z, 4.8);
      }
    }
    d.shed(0, -42, 35, 16, 8, {yaw: Math.PI / 2, wall: chalk, roof: rust, plant: false, seed: 3});
    d.box(0, -24, 17, 1.4, 9.4, chalk);
    d.taper(0, -24, 17.5, 2, 3.1, chalk, 9.4, 0, .33, .84);
    for (let i = -2; i <= 2; i++) {
      d.box(i * 3.8, -23.1, .7, .62, 9.2, P.cream);
      d.box(i * 3.8, -23.1, 1, .94, .5, P.white, 8.8);
    }
    for (const x of [-5.7, -1.9, 1.9, 5.7]) d.box(x, -23.22, 2.1, .16, 4.4, brown);
    d.box(0, -23.55, 18, 2.2, .4, P.white, 9.26);
    // Stepped belfry with open arches and a tiled cap.
    d.box(-13, -30, 7, 7, 12.4, chalk);
    for (const y of [4, 8.5, 12, 17]) d.box(-13, -30, 7.6, 7.6, .42, coral, y);
    for (const x of [-15.48, -10.52]) for (const z of [-32.48, -27.52]) d.box(x, z, 1.3, 1.3, 4.8, chalk, 12.3);
    d.cyl(-13, -30, 1.05, 1.6, P.dark, 14.6);
    d.cyl(-13, -30, .15, 1, P.dark, 16.1);
    d.taper(-13, -30, 7.6, 7.6, 3.8, rust, 17.4, 0, .08, .08);
    for (let i = 0; i < 4; i++) d.box(0, -17.8 - i, 15, 1.2, .16 * (i + 1), P.fresh, .19);
    d.spot(0, 4, 4.2, P.joint, .22);
    d.cyl(0, 4, 3.2, .43, P.fresh); d.cyl(0, 4, 2.85, .08, P.glass, .43);
    d.cyl(0, 4, .74, 1.9, coral); d.ball(0, 4, .65, P.steel, 2.22);
    motorCourt(d, 24, -42, 6, .23, 137);
  }, .01);
}

// Moulded bands, a glazed lantern room and a narrow gallery with an open rail.
const tower = new THREE.CylinderGeometry(.77, 1, 1, 36).translate(0, .5, 0);
export function beacon(d, lights, x, z, height) {
  d.in(x, z, .26, () => {
    const r = height * .17;
    d.claim(0, 0, 23, 23);
    d.cyl(0, 0, r + 4.6, .23, P.concrete);
    d.cyl(0, 0, r + 2.2, .58, P.kerb);
    d.cyl(0, 0, r + .56, 1.07, coral);
    d.put(tower, P.white, 0, .8, 0, r, height - .8, r);
    const top = .77 * r + 1.18;
    d.cyl(0, 0, r * .88, .43, P.cream, height * .65);
    d.cyl(0, 0, top - .33, .48, chalk, height - 1.1);
    d.cyl(0, 0, top, .68, rust, height - .68);
    d.cyl(0, 0, r * .62, .61, P.white, height);
    d.cyl(0, 0, r * .58, 2.5, P.glass, height + .61);
    d.cyl(0, 0, r * .72, .39, P.red, height + 3.11);
    d.cone(0, 0, r * .72, 1.72, P.red, height + 3.5);
    d.pole(0, 0, .09, 1.48, P.galv, height + 5);
    d.ball(0, 0, .16, P.red, height + 6.45);
    for (let i = 0; i < 24; i++) {
      const a = turn * i / 24, b = a + turn / 24;
      const u = top * Math.cos(a), v = top * Math.sin(a);
      d.pole(u, v, .055, 1.22, P.dark, height - .08);
      for (const h of [.58, 1.11]) d.run(u, v, top * Math.cos(b), top * Math.sin(b), .074, .072, P.dark, height + h);
      if (i % 2 === 0) d.pole(.58 * r * Math.cos(a), .58 * r * Math.sin(a), .08, 2.65, P.white, height + .54);
    }
    for (let i = 1; i < 4; i++) d.in(0, 0, i * 1.62, () => {
      d.box(0, r * (1 - i * .051), .81, .28, 1.35, P.glass, i * height / 4);
    });
    d.box(0, r, 1.58, .58, 2.8, brown, .58);
    d.box(0, r + .25, 2.21, 1.1, .19, P.red, 3.3);
    lights.bulb(...d.where(0, r + .56), 'warm', .74, 3.08);
    // Put the rotating light on the faces of the glass. A single source
    // inside the opaque lantern would be hidden at every viewing angle.
    for (let i = 0; i < 8; i++) {
      const a = (i + .5) * turn / 8;
      (lights.outward ??= new Set()).add(lights.lamps.length / 7);
      lights.pulses.push([lights.lamps.length / 7, i / 8, 2]);
      lights.lamp(...d.where(.605 * r * Math.cos(a), .605 * r * Math.sin(a)), 'white', 2, height + 1.86);
    }
  });
}

export function wharf(d, lights) {
  d.road([[-38, -32], [-135, -120], [-209, -268], [-310, -275]], 7);
  d.road([[-209, -268], [-261, -470], [-151, -682], [-186, -846]], 4.5);
  d.in(-282, -273, -.09, () => {
    d.claim(0, 0, 142, 121);
    d.box(0, 0, 127, 104, .19, P.old);
    d.shed(-21, 28, 50, 16, 6, {doors: 3, wall: P.cream, roof: P.roofGreen, plant: false});
    d.shed(8, -34, 73, 15, 6.3, {doors: 4, wall: P.wall, roof: P.roofBlue});
    motorCourt(d, 26, 27, 10, .22, 21);
    for (const [x, z] of [[-15, 14], [20, -20], [32, -20]]) van(d, x, z, .055, true, .205);
    for (let i = 0; i < 5; i++) {
      const x = -42 + 7 * i;
      d.box(x, -41, 5.82, 2.4, 2.45, [P.roofRed, P.green, P.roofBlue, P.steel, rust][i], .2);
      for (let k = -5; k <= 5; k++) d.box(x + k * .5, -39.79, .1, .1, 2.25, P.dark, .32);
    }
    for (let i = -3; i <= 3; i++) d.plate(i * 16, 0, .17, 100, P.joint, .21);
    d.box(-234, 0, 350, 15, 1.06, P.rock, -.98);
    d.plate(-234, 0, 350, 13.6, P.old, .1);
    d.line(-405, 0, -55, 0, .18, P.cream, .125, 4, 5);
    d.box(-409, 0, 35, 123, 1.07, P.concrete, -.94);
    d.plate(-409, 0, 32, 121, P.old, .14);
    for (let i = 0; i < 21; i++) {
      const x = -78 - 16 * i;
      d.plate(x, 0, .14, 13.7, P.joint, .12);
      for (const s of [-1, 1]) {
        d.box(x - 5, s * 7, 15.65, .45, .24, P.fresh, .09);
        d.cyl(x, s * 5.6, .9, 5, P.rock, -5.2);
      }
      if (i % 3 === 0) { d.pole(x, 6.6, .106, 6.5, P.steel); lamp(d, lights, x, 6.6, 6.65); }
    }
    for (let i = -5; i <= 5; i++) {
      const z = i * 11.35;
      d.box(-409, z, 32, .11, .04, P.joint, .14);
      for (const x of [-423, -395]) {
        d.cyl(x, z, 1.25, 5, P.rock, -5.35);
        d.cyl(x, z, .39, .61, P.dark, .14);
        d.cyl(x, z, .49, .15, P.plant, .67);
      }
      d.box(-426, z, 1.5, 2.15, 3.62, P.rubber, -3.5);
    }
  });
}

// A narrow strip needs its own markings: broad touchdown bars overhang this pavement.
// All the aprons, curbs and parking bays have a distinct level above the grass.
export function localAirport(d, lights, field, small) {
  const length = small ? 965 : 1250, width = small ? 24 : 30, end = length / 2;
  const terminal = small ? 25 : 105, apron = small ? 88 : 168;
  const asphalt = paint(0x515354, P.tarmac), white = paint(0xd8d6cd, P.tarmac), yellow = paint(0xe7b930, P.concrete);
  d.in(...field, (small ? 40 : 18) * Math.PI / 180, () => {
    runwayLights(lights, d.where(-end,0), d.where(end,0),width,
      {edges:false, y:.73, reach:small?120:180});
    d.claim(0, 0, length + 117, width + 62);
    d.claim(terminal, -105, apron + 62, 178);
    for (const s of [-1, 1]) {
      d.plate(0, s * (width / 2 + 1.5), length, 3.1, P.gravel, .036);
      d.line(-end, s * (width / 2 - 1), end, s * (width / 2 - 1), .44, white, .105);
      d.line(s * (end - 4), 1.4 - width / 2, s * (end - 4), width / 2 - 1.4, 1.6, white, .105);
      for (let i = 0; i < 8; i++) d.plate(s * (end - 25), (i - 3.5) * (width - 6) / 8 + Math.sign(i - 3.5), 30, 1.32, white, .11);
      const number = small ? (s === 1 ? '23' : '05') : (s === 1 ? '25' : '07');
      d.figures(number, s * (end - 56), 0, 10, white, .11, s * Math.PI / 2);
      for (const t of [-1, 1]) {
        d.plate(s * (end - 217), t * width * .29, 31, 3.5, white, .11);
        for (let i = 0; i < 3; i++) d.plate(s * (end - 141), t * (4 + i * 2.4), 17, 1.18, white, .11);
      }
      for (let x = -end + 3; x < end; x += 45) {
        const z = s * (width * .5 + 2.2);
        d.box(x, z, .9, .78, .17, P.concrete);
        d.cyl(x, z, .146, .32, P.plant, .17); d.cyl(x, z, .135, .17, P.white, .49);
        lights.lamp(...d.where(x, z), 'white', .8, .7);
      }
    }
    d.plate(0, 0, length, width, asphalt, .064);
    // Patched asphalt, longitudinal joints and faded wheel marks
    for (let i = 0; i < 5; i++) {
      const z = (i - 2) * width / 5;
      d.plate(0, z, length, width * .2 - .071, paint([0x535555, 0x525455, 0x4a4e50, 0x505556, 0x55595a][i], P.tarmac), .072);
    }
    for (let i = 0; i < 37; i++) {
      const z = (hash(i, 19) - .5) * (width - 5), x = (hash(i, 17) - .5) * (length - 84);
      d.plate(x, z, 3 + 24 * hash(7, i), .3 + 2.6 * hash(i, 3), asphalt, .078);
    }
    for (let i = 0; i < 170; i++) {
      const x = (i % 2 ? 1 : -1) * (end - 96 - 279 * hash(3, i));
      d.stain('rubber', x, (i % 3 ? 1 : -1) * (1.1 + 3.6 * hash(i, 62)), 20 + 120 * hash(i, 473), .52 + hash(26, i), 0, false, .091);
    }
    d.line(-end + 73, 0, end - 73, 0, .56, white, .114, 18, 17);
    d.in(terminal, 0, 0, () => {
      d.plate(0, -76, apron, 55, P.concrete, .07);
      for (let i = 0; i < apron / 8; i++) for (let j = 0; j < 7; j++) {
        const color = Math.floor(hash(i, j * 49) * 17);
        d.plate(-apron * .5 + 4 + i * 8, -52 - j * 7.9, 7.89, 7.8, paint(0x898a88 + 0x010101 * color), .081);
      }
      for (const s of [-1, 1]) {
        const p = s * (apron / 2 - 13);
        d.plate(p, -34, 18, 42, P.old, .093);
        d.line(p, -14, p, -66, .32, yellow, .11);
        d.line(p - 8, -32, p + 8, -32, .42, yellow, .11, 2, 1);
        d.plate(s * apron / 4, -80, 24, 23, paint(0x999b93), .099);
        d.line(s * apron / 4, -66, s * apron / 4, -88, .29, yellow, .11);
        d.line(s * apron / 4 - 3, -88, s * apron / 4 + 3, -88, .29, yellow, .11);
      }
      d.line(-apron / 2 + 13, -66, apron / 2 - 13, -66, .3, yellow, .12);
      d.line(-apron / 2 + 1, -96, apron / 2 - 1, -96, .38, P.white, .12);
      const span = small ? 37 : 60;
      d.shed(0, -118, span, 19, 6, {style: 'flat', wall: P.cream, roof: P.roofFlat, plant: false, seed: 23});
      d.taper(0, -118, span + 1.8, 21, 2.31, small ? P.roofRed : P.roofGreen, 6.22, 0, .72, 0);
      for (const z of [-108.45, -127.55]) {
        d.box(0, z, span - 1, .2, 3.57, P.glass, .95);
        d.box(0, z, span + .8, 5.6, .33, P.fresh, 4.7);
        for (let i = -span / 2 + 1; i < span / 2; i += 3.62) {
          d.box(i, z, .24, .38, 4.6, P.white);
          d.pole(i, z + Math.sign(z + 118) * 2.42, .13, 4.71, P.galv);
        }
      }
      d.tower(span * .5 + 9, -117, small ? 10 : 14);
      if (!small) d.shed(-59, -118, 35, 24, 8.6, {doors: 2, wall: P.wall, roof: P.roofDark, plant: false, seed: 5});
      motorCourt(d, 6, -154, small ? 9 : 18, .05, 36);
      d.plate(0, -117, span + 16, 32, P.old, .06);
      for (const z of [-131, -105]) {
        d.plate(0, z, span + 1, 5, P.kerb, .098);
        for (let i = -span / 2; i < span / 2; i += 2.7) d.plate(i, z, .061, 5, P.joint, .11);
        d.box(0, z, span + 1, .29, .18, P.fresh, .13);
      }
      for (const sign of [-1, 1]) {
        const door = sign * span * .27;
        d.box(door, -108, 4.52, 1.9, 3.73, P.galv);
        d.box(door, -107, 4.14, .28, 3.28, P.glass);
        d.box(door, -106.8, .095, .1, 3.41, P.white);
        d.box(door, -107.24, 4.81, 2.5, .28, P.roofDark, 3.63);
        d.box(door, -108, 3.51, .4, .45, P.roofBlue, 4.11);
      }
      for (let i = -span * .5 + 1.5; i < span / 2; i += 1.64) {
        d.box(i, -108.21, .089, .36, 3.64, P.dark, .94);
        d.put(slat, P.steel, i * .82, 7.39, -112.73, .042, .075, 10.57, 0, 0, .216);
      }
      for (let i = -1; i <= 1; i++) d.box(0, -108.31, span - 1, .2, .084, P.white, 2.66 + i * .96);
      d.box(0, -118, span * .74, .43, .26, P.roofDark, 8.38);
      for (let i = -3; i <= 3; i++) {
        d.plate(i * 1.15, -136, .54, 5.4, white, .127);
        if (i) d.cyl(i * 2, -103, .12, .97, P.plant, .1);
      }
      d.road([[-apron / 2 - 26, -136], [apron / 2 - 5, -136], [apron / 2 - 5, -157], [25, -157]], 6.1);
      d.lamps(-span / 2, -102, span / 2, -102, 5, 8);
      for (let i = -2; i <= 2; i++) lamp(d, lights, i * span / 4, -102, 8.2, 1.8);
      van(d, -apron * .31, -99, .025, true);
      van(d, apron * .37, -99, Math.PI - .17, false);
      baggageTrain(d, .16 * apron, -94.3, .028, P.plant);
      for (let i = 0; i < 10; i++) {
        const x = (i - 5) * .082 * apron;
        d.stain('grime', x, -97, 6 + hash(5, i) * 6, 3 + 2 * hash(6, i), 0, true, .108);
      }
      // A canvas windsock on the grass, its narrow end sagging downwind.
      d.cyl(-69, 39, 1.62, .23, P.kerb); d.pole(-69, 39, .08, 7.3, P.steel);
      for (let i = 0; i < 6; i++) {
        const segment = new THREE.CylinderGeometry(.48 - (i + 1) * .048, .48 - i * .048, .71, 18, 1, true);
        const a = -.13 - i * .048;
        d.put(segment, i % 2 ? P.white : P.orange, -69 + .67 * i + .33, 7.3 - .09 * i - .016 * i * i, 39, 1, 1, 1, 0, a - Math.PI / 2);
        segment.dispose();
      }
    });
  });
}

const slat = new THREE.BoxGeometry().toNonIndexed();
const rim = new THREE.CircleGeometry(1, 12).toNonIndexed();
const tyre = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).toNonIndexed();
const finishes = [P.white, P.steel, P.roofBlue, P.white, P.dark, P.red, P.roofGreen, P.galv];

function motorCourt(d, x, z, columns, y, seed) {
  const l = columns * 2.86;
  d.in(x, z, 0, () => {
    d.claim(0, 0, l + 2, 18);
    d.plate(0, 0, l + 1.5, 18, P.tarmac, .01);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= columns; i++) {
        const left = i * 2.86 - l / 2;
        d.plate(left, 5.92 * side, .115, 5.58, P.kerb, .03);
        if (i === columns) break;
        const n = i + (side + 1) * columns * 3, u = left + 1.43;
        d.box(u, 8.24 * side, 1.64, .24, .18, P.kerb, .02);
        if (hash(seed, n) > .67) continue;
        const color = finishes[Math.floor(hash(seed + 4, n) * finishes.length)];
        const wagon = hash(seed + 5, n) > .66;
        d.in(u, (5.63 + hash(seed + 9, n) * .38) * side, Math.PI / 2 * side + .12 * (hash(seed + 7, n) - .5), () => {
          d.box(0, 0, 3.93, 1.51, .35, P.dark, .235);
          d.taper(0, 0, 4.29, 1.81, .59, color, .45, 0, .98, .976);
          d.taper(-.26, 0, wagon ? 3.2 : 2.96, 1.7, wagon ? .79 : .57, P.glass, 1.04, 0, wagon ? .77 : .61, .84, -.056);
          d.box(wagon ? -.44 : -.42, 0, wagon ? 2.51 : 1.86, 1.48, .09, color, wagon ? 1.81 : 1.59);
          for (const s of [-1, 1]) {
            d.box(2.12, .61 * s, .09, .38, .15, P.white, .76);
            d.box(-2.12, .62 * s, .09, .34, .2, P.red, .68);
            for (const u of [-1.36, 1.36]) {
              d.put(tyre, P.rubber, u, .35, s * .849, .32, .209, .32, 0, 0, Math.PI / 2);
              d.put(rim, P.rubber, u, .35, s * .96, .32, .32, 1, s === 1 ? 0 : Math.PI);
              d.put(rim, P.galv, u, .35, s * .965, .18, .18, 1, s === 1 ? 0 : Math.PI);
            }
          }
        });
      }
    }
  }, y);
}

// Small-scale joinery, corrugated sheets and whitewash over courses of
// stone. Follow each wall's own tangent, including a house at an angle
// to its street. Leave the other two picture modes to the site pigments.
const joinery = /* glsl */ `
  if (wfSensor < .5 && wfSitePos.y > .4) {
    vec2 side = wfSiteNormal.xz;
    float norm = max(.001, length(side));
    vec2 line = vec2(side.y, -side.x) / norm;
    float along = dot(wfSitePos.xz, line);
    float depth = dot(wfSitePos.xz, side) / norm;
    float size = max(.002, fwidth(along));
    float y = wfSitePos.y;
    float value = vTone.x;
    if (norm > .998 && abs(value - .5) < .006 && vTone.y < .44) {
      // Casement windows with light-coloured muntins, an upper sash
      // and a varied mix of open shutters and shaded panes.
      vec2 pane = vec2(along / 1.07, y);
      float frame = abs(fract(pane.x) - .5);
      float casing = 1. - smoothstep(.039, .041 + size * .54, frame);
      float bar = 1. - smoothstep(.036, .036 + size, abs(mod(y, 3.18) - 2.03));
      vec3 paneTone = textureLod(wfMasonry, (floor(vec2(pane.x, depth)) + .5) / 256., 0.).rgb;
      vec3 glass = diffuseColor.rgb * (.46 + .88 * paneTone.r);
      glass += vec3(.063,.098,.114) * paneTone.b;
      glass = mix(glass, vec3(.25,.22,.167), .76 * smoothstep(.77,.9,paneTone.g));
      float closeUp = 1. - smoothstep(.17,.51,size);
      diffuseColor.rgb = mix(glass, vec3(.49,.48,.414), max(bar, casing) * closeUp);
    } else if (norm > .99 && y < 6.43 && value > .635 && value < .72) {
      float course = y * 3.56;
      vec2 block = vec2(along * 1.59 + floor(course) * .5, course);
      vec2 edge = abs(fract(block) - .5);
      float mortar = smoothstep(.429,.482,max(edge.x,edge.y));
      float stone = textureLod(wfMasonry, (floor(block) + .5) / 256., 0.).g;
      float lower = 1. - smoothstep(.69,.77,y);
      float print = (1. - smoothstep(.045,.29,size)) * (.2 + lower * .77);
      diffuseColor.rgb *= 1. - lower * .28 + print * (.42 * (stone - .56) - .28 * mortar);
    } else if (wfSiteNormal.y > .42 && wfSiteNormal.y < .998 && y > 2.8) {
      float ridges = (1. - smoothstep(.04,.19,size)) * cos(26.3 * along);
      float joint = 1. - smoothstep(.016,.046 + size * .65, abs(fract(along * .86) - .5));
      float panel = textureLod(wfMasonry, (vec2(floor(along * .86),floor(depth * .08)) + .5) / 256., 0.).r;
      diffuseColor.rgb *= .96 + .23 * panel + .14 * ridges - .28 * joint * (1. - smoothstep(.12,.49,size));
    }
  }
`;

let facade;
export function villageFinish() {
  if (facade) return facade;
  const shared = weatheredWorks();
  facade = shared.clone();
  facade.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>',
      joinery + '\n#include <metalnessmap_fragment>');
  };
  facade.customProgramCacheKey = () => 'wf-village-walls';
  return facade;
}

// The central town square. The parish, the school and a public market
// open onto shaded paths. All buildings and markings here are fictional.
import * as THREE from 'three';
import {unitBox, tone, kit, paintMaterial} from './target-core.js';
import {P, hash} from './target-works.js';
import {lettering} from './airfield-detail.js';
import {parking} from './airfield-courts.js';
import {housing} from './airfield-district.js';

const angle = Math.PI / 2;
const tile = tone(0xa3553e), ochre = tone(0xc69765), blue = tone(0x376994);
const wood = tone(0x5e4031), aqua = tone(0x467974), paving = tone(0xb39e83);
const ring = new THREE.RingGeometry(.82, 1, 64).toNonIndexed();
const clock = new THREE.CircleGeometry(1, 64).toNonIndexed();
const bezel = new THREE.CylinderGeometry(1, 1, 1, 64, 1, true).rotateX(angle).toNonIndexed();
const stroke = new THREE.PlaneGeometry(1, 1).toNonIndexed();

function archShape(border) {
  const s = new THREE.Shape();
  s.moveTo(.5, 0);
  s.lineTo(.5, 1);
  s.absarc(0, 1, .5, 0, Math.PI);
  s.lineTo(-.5, 0);
  if (border) {
    s.lineTo(-.42, 0);
    s.absarc(0, 1, .42, Math.PI, 0, true);
    s.lineTo(.42, 0);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {depth: 1, curveSegments: 6, bevelEnabled: false});
}
const door = archShape(false), surround = archShape(true);

function arch(d, x, z, width, height, y, style = P.glass) {
  d.put(door, style, x, y, z, width * .91, height * .64, .11);
  d.put(surround, P.white, x, y, z, width, height / 1.5, .32);
  d.box(x, z + .16, .086, .1, height * .89, wood, y + .06);
  d.box(x, z + .14, .87 * width, .13, .104, wood, y + height * .63);
  if (style === wood) {
    for (const s of [-1, 1]) {
      const u = x + width * s * .217;
      for (let n = 0; n < 3; n++) {
        d.box(u, z + .14, width * .33, .084, height * .164, P.timber, y + height * (.032 + n * .201));
        d.box(u, z + .18, width * .28, .061, height * .128, wood, y + height * (.05 + n * .201));
      }
      d.ball(x + s * .16, z + .28, .097, P.plant, y + 1.36);
    }
  }
  d.box(x, z + .14, width * 1.08, .41, .17, P.cream, y - .1);
}

const towerSpot = [-15, -4.3], dial = 15.2;
const hand = kit().box(0, 0, 1, 1, 1, P.dark, -.5).geometry();

// All faces mark the local civil minute (UTC+8). Derive the two hand
// angles from scene time so jumps and rewinds always give the same view.
function clockHands(group, [x, z], height, yaw) {
  const mesh = new THREE.InstancedMesh(hand, paintMaterial(), 8);
  mesh.name = 'town clock hands';
  mesh.position.set(x, height + dial, z);
  mesh.rotation.y = yaw;
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4.8);
  group.add(mesh);
  const frame = new THREE.Matrix4(), offset = new THREE.Matrix4(), size = new THREE.Vector3();
  let previous;
  function tick(utcSeconds) {
    const minute = (Math.floor(utcSeconds / 60) + 8 * 60) % 720;
    if (minute === previous) return;
    previous = minute;
    for (let j = 0; j < 2; j++) {
      const period = j ? 60 : 720;
      const theta = -2 * Math.PI * (minute % period) / period;
      const length = j ? 1.36 : 1.092;
      size.set(j ? .116 : .182, length, .07);
      for (let i = 0; i < 4; i++) {
        frame.makeRotationY(i * angle)
          .multiply(offset.makeTranslation(0, 0, 4.24 + .09 * j))
          .multiply(offset.makeRotationZ(theta))
          .multiply(offset.makeTranslation(0, length * .42, 0)).scale(size);
        mesh.setMatrixAt(i * 2 + j, frame);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  tick(0);
  return tick;
}

function belfry(d) {
  d.box(0, 0, 8.1, 8.1, 18.6, ochre);
  for (const h of [.14, 1.9, 11.8, 18.2, 18.65]) d.box(0, 0, 8.86, 8.86, .46, P.cream, h);
  d.box(0, 0, 6.96, 6.96, 6.4, P.cream, 19);
  d.box(0, 0, 7.59, 7.59, .54, P.white, 25);
  d.taper(0, 0, 7.92, 7.92, 4.7, tile, 25.52, 0, .33, .33);
  d.pole(0, 0, .1, 3.2, wood, 30.22);
  d.box(0, 0, 2.12, .19, .19, wood, 32.23);
  for (let i = 0; i < 4; i++) d.in(0, 0, i * angle, () => {
    d.box(3.68, 3.68, .96, .96, 18.47, P.cream);
    arch(d, 0, 4.04, 3.9, 7.1, 3, P.roofDark);
    arch(d, 0, 3.47, 3.71, 5.28, 19.35, P.void);
    for (let j = 0; j < 7; j++) d.box(0, 3.69, 2.98, .16, .12, P.timber, 19.51 + j * .43);
    d.put(bezel, wood, 0, dial, 4.095, 2.18, 2.18, .13);
    d.put(clock, P.white, 0, dial, 4.13, 1.98, 1.98, 1);
    d.put(ring, wood, 0, dial, 4.16, 2.18, 2.18, 1);
    for (let n = 0; n < 12; n++) {
      const t = n * Math.PI / 6;
      d.put(unitBox, P.dark, 1.42 * Math.cos(t), dial + 1.42 * Math.sin(t), 4.18, .23, .12, .1, 0, t);
    }
    for (let n = 0; n < 60; n++) if (n % 5 !== 0) {
      const t = n * Math.PI / 30;
      d.put(stroke, P.dark, 1.59 * Math.cos(t), dial + 1.59 * Math.sin(t), 4.15, .11, .035, 1, 0, t);
    }
    d.ball(0, 4.32, .142, P.dark, dial);
  });
}

function parish(d) {
  d.box(0, -21, 38, 48, .74, P.kerb);
  d.box(0, -22, 21.2, 44, 10.62, P.cream, .74);
  d.taper(0, -22, 21.2, 44, 5.31, P.cream, 11.34, 0, .001, 1);
  d.box(0, -22, .46, 46.2, .38, tile, 16.53);
  d.box(0, 0, .21, .23, 3.31, P.white, 16.4);
  d.box(0, 0, 2.18, .23, .21, P.white, 18.26);
  for (const s of [-1, 1]) {
    d.put(unitBox, tile, 5.7 * s, 13.89, -22, 12.81, .35, 46, 0, -s * .464);
    d.box(s * 9.43, .09, 1.14, .9, 11, ochre, .74);
    d.box(s * 4.04, .065, .8, .63, 10.73, ochre, .74);
    d.in(s * 10.6, -22, s * angle, () => {
      for (let i = -3; i <= 3; i++) {
        arch(d, i * 5.82, -.018, 3.17, 6.78, 3.09);
        d.box(i * 5.82 + 2.71, .21, .61, .86, 10.39, P.white, .72);
      }
    });
  }
  for (const i of [-1, 0, 1]) arch(d, 6.72 * i, -.021, i ? 3.46 : 5.33, i ? 4.61 : 6.9, .76, wood);
  d.box(0, .23, 21.37, .73, .63, P.white, 10.96);
  d.box(0, .19, 20.9, .64, .35, P.white, 7.43);
  for (let k = -2; k <= 2; k++) d.box(k * 2.78, .18, 1.61, .49, 1.96, P.glass, 8.41);
  d.put(clock, P.glass, 0, 13.59, .08, 1.46, 1.46, 1);
  d.put(ring, ochre, 0, 13.59, .15, 1.67, 1.67, 1);
  for (let i = 0; i < 4; i++) {
    d.put(unitBox, P.cream, 0, 13.59, .17, 2.81, .13, .1, 0, i * Math.PI / 4);
    d.box(0, 5.36 - i * .74, 23.4 - i * .42, 1.57, .22 + i * .168, P.fresh);
  }
  d.in(...towerSpot, 0, () => belfry(d));
  d.shed(13.7, -33, 21, 9.3, 6.1, {yaw: angle, wall: P.cream, roof: tile, style:'hip', plant:false, seed: 367});
}

// Cap the broad tree-lined paths at a fountain, with pairs of benches
// in the shade and two shaded pavilions at opposite ends of the park.
function bench(d, x, z, yaw) {
  d.in(x, z, yaw, () => {
    for (const s of [-1, 1]) d.box(s * 1.28, 0, .21, .61, .47, P.kerb);
    for (const t of [-.26, 0, .26]) d.box(0, t, 3.4, .19, .1, wood, .44);
    for (const y of [.57, .84]) d.box(0, -.3, 3.4, .1, .22, P.timber, y);
  });
}

function park(d, tree, lamp) {
  d.plate(0, 20, 105, 91, P.lawn, .042);
  for (const s of [-1, 1]) {
    d.plate(0, 20 + 46 * s, 108, 4.8, paving, .055);
    d.plate(s * 52, 20, 5, 96, paving, .056);
    d.run(-46, 20 - 43 * s, 46, 20 + 43 * s, 3.7, 0, P.fresh, .067 + s * .002);
    for (let i = 0; i < 8; i++) {
      const z = -19 + i * 11.25;
      if (i !== 3 && i !== 4) {
        tree(48 * s, z, i % 3 === 0 ? 8 : 3.6 + hash(s, i) * 3, i % 3 !== 0);
        if (i % 3 === 1) lamp(50 * s, z, s);
      }
    }
    for (const k of [1, -1]) {
      for (let i = 0; i < 3; i++) {
        tree((13 + 9 * i) * s, 20 + k * 39, 2.7 + hash(s, i) * 4, true);
        tree((26 + i * 6) * s, 20 + k * 7, 4.1 + hash(i, s) * 3.1);
        if (i < 2) bench(d, (24 + i * 6) * s, 20 + k * 4.14, k > 0 ? Math.PI : 0);
      }
      for (const r of [21, 31]) {
        tree(7 * s, 20 + k * r, 5 + hash(r, k) * 2, true);
        bench(d, 5.2 * s, 20 + k * r, -s * angle);
      }
      lamp(8 * s, 20 + 16 * k, s);
      d.box(24 * s, 20 + 21 * k, 12.1, 7.3, .49, P.cream, .02, k * s * -.75);
      d.box(24 * s, 20 + 21 * k, 11.2, 6.6, .48, P.lawn, .17, k * s * -.75);
      tree(24 * s, 20 + 21 * k, 6.3);
    }
  }
  d.plate(0, 20, 116, 5.7, P.fresh, .071);
  d.plate(0, 23, 7.4, 128, P.fresh, .072);
  d.spot(0, 20, 14.8, paving, .086);
  d.hoop(0, 20, 14.25, P.fresh, .098);
  d.cyl(0, 20, 7.3, .38, P.cream);
  d.cyl(0, 20, 6.8, .47, P.white);
  d.spot(0, 20, 6.3, aqua, .481);
  d.cyl(0, 20, 1.8, 1.02, P.cream, .47);
  d.cyl(0, 20, 3.22, .32, P.fresh, 1.43);
  d.cyl(0, 20, 1.01, 1.31, P.cream, 1.74);
  d.cyl(0, 20, 2.12, .31, P.fresh, 3.01);
  d.ball(0, 20, .98, blue, 4.1);
  for (const side of [1, -1]) {
    d.spot(side * 37, 20, 6.66, P.concrete, .084);
    d.cyl(side * 37, 20, 5.26, .35, P.cream);
    d.cone(side * 37, 20, 6.12, 3.17, side > 0 ? tile : P.roofGreen, 3.51);
    for (let i = 0; i < 8; i++) {
      const t = (i + .5) * Math.PI / 4;
      d.pole(side * 37 + 4.52 * Math.cos(t), 20 + 4.52 * Math.sin(t), .16, 3.29, P.white, .33);
    }
  }
}

// A painted key at each end of the court, with a short cantilever from
// the post to the board. Both courts use the same raised playing surface.
function schoolCourt(d, z, yaw) {
  d.in(0, z, yaw, () => {
    d.plate(0, 0, 32, 19, P.court, .083);
    d.line(0, -7.5, 0, 7.5, .1, P.white, .104);
    d.hoop(0, 0, 1.8, P.white, .109);
    for (const side of [-1, 1]) {
      d.line(-14, side * 7.5, 14, side * 7.5, .1, P.white, .106);
      d.line(side * 14, -7.5, side * 14, 7.5, .1, P.white, .105);
      d.plate(side * 11.1, 0, 5.72, 4.8, aqua, .093);
      for (const u of [-2.4, 2.4]) d.line(8.2 * side, u, 14 * side, u, .1, P.white, .107);
      d.line(8.2 * side, -2.4, 8.2 * side, 2.4, .1, P.white, .103);
      d.hoop(8.2 * side, 0, 1.78, P.white, .11);
      const middle = side > 0 ? Math.PI : 0, sweep = 1.359;
      d.arc(12.42 * side, 0, 6.75, middle - sweep, middle + sweep, .1, P.white, .112, 28);
      for (const u of [-6.6, 6.6]) d.line(side * 11, u, side * 14, u, .1, P.white, .108);
      d.arc(12.42 * side, 0, 1.24, middle - angle, middle + angle, .093, P.white, .102, 13);
      d.box(15 * side, 0, .26, .26, 3.52, P.steel);
      d.box(14 * side, 0, 2, .2, .2, P.galv, 3.29);
      d.box(13 * side, 0, .14, 1.82, 1.07, P.white, 2.99);
      d.box(12.91 * side, 0, .084, .69, .51, P.orange, 3.18);
      d.box(12.85 * side, 0, .041, .55, .38, P.white, 3.25);
      d.hoop(12.66 * side, 0, .264, P.orange, 3.18);
      d.box(12.89 * side, 0, .23, .15, .1, P.orange, 3.1);
      for (let i = 0; i < 9; i++) {
        const a = i * 2 * Math.PI / 9;
        d.put(unitBox, P.white, 12.66 * side + .207 * Math.cos(a), 2.98, -.207 * Math.sin(a),
          .015, .42, .015, a, -.25);
      }
    }
  });
}

function entrance(d, x, z, yaw) {
  d.in(x, z, yaw, () => {
    d.box(0, .08, 5.24, 1.6, .19, blue, 3.16);
    d.box(0, .047, 4.6, .19, 2.86, P.steel, .12);
    d.box(0, .224, 4.66, .39, .16, P.kerb);
    for (let i = -1; i <= 1; i++) {
      const u = 1.49 * i;
      d.box(u, .138, 1.407, .11, 2.15, P.glass, .18);
      d.box(u, .138, 1.407, .11, .44, P.glass, 2.435);
      if (i) d.box(u, .195, 1.39, .084, .91, aqua, .178);
    }
    d.box(0, .202, .052, .09, 2.16, P.galv, .18);
    for (const s of [-1, 1]) {
      d.box(.11 * s, .247, .04, .114, .44, P.white, .94);
      d.box(2.39 * s, .343, .19, .21, 3.19, P.white);
    }
  });
}

function school(d, tree, lamp, lots) {
  d.plate(0, 0, 67, 161, P.lawn, .036);
  d.plate(0, -34, 51, 68, P.gravel, .054);
  for (const x of [-23, 23]) {
    const side = Math.sign(x), yaw = -side * angle;
    d.block(x, -35, 57, 12, 2, {yaw, seed: 429 + x});
    entrance(d, x - side * 8.4, -35, yaw);
    d.plate(x * .64, -31, 4, 83, P.fresh, .073);
  }
  d.block(0, -71, 54, 13, 3, {seed: 389});
  entrance(d, 0, -62.1, 0);
  // Open the passage by the classroom doors and step the bleachers
  // back from the lines, leaving a narrow footway on each side.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
      const x = s * (11.1 + .55 * i), z = -53.5 + 10 * j;
      d.box(x, z, .55, 8.3, .34 * i + .47, P.kerb);
      d.box(x, z, .59, 8.34, .12, i % 2 ? P.cream : blue, .34 * i + .46);
    }
    bench(d, 11.63 * s, -30.8, -s * angle);
  }
  d.box(0, -64.2, 18, 1.15, 3.24, blue, 7);
  lettering(d, 'SCHOOL', 0, 7.75, -63.57, 1.73, P.white);
  d.plate(0, -10.5, 6.2, 32, P.fresh, .08);
  d.plate(0, -59, 25.32, 5.83, P.fresh, .078);
  schoolCourt(d, -41, angle);
  schoolCourt(d, 26, 0);
  d.vault(0, 26, 36.8, 23.6, 4.6, P.roofGreen, 7.1);
  for (const side of [1, -1]) {
    for (let j = -3; j <= 3; j++) {
      d.box(j * 5.9, 26 + 10.87 * side, .36, .41, 7.21, P.steel);
      if (j >= -1) tree(28 * side, j * 10 + 15, j % 2 ? 4.3 : 7.2);
    }
    d.plate(0, 26 + side * 13.8, 52, 3.2, P.fresh, .056);
    lamp(side * 23.78, 43, side);
  }
  d.plate(28, 61, 23, 6.4, P.tarmac, .047);
  parking(d, lots, 0, 61, 2, 427, .39);
}

// Short town buses waiting beside the market. The rack, ventilated side
// panels and rear entrance give a different silhouette from the cars.
const tyre = new THREE.CylinderGeometry(1, 1, 1, 12).rotateX(angle).toNonIndexed();
function minibus(d, x, z, hue) {
  d.in(x, z, .078 * (hash(x, z) - .5), () => {
    d.box(0, 0, 6.72, 1.78, .31, P.rubber, .4);
    d.box(-.46, 0, 5.9, 2.14, .93, hue, .62);
    d.box(2.84, 0, 1.09, 2.02, .76, P.galv, .65);
    d.box(2.39, 0, 1.1, 2.05, 1.03, P.glass, 1.49);
    d.box(-.47, 0, 6.16, 2.28, .18, P.fresh, 2.53);
    d.box(2.33, 0, 1.59, 2.46, .12, hue, 2.53);
    d.box(-.74, 0, 4.29, 1.76, .088, P.galv, 2.73);
    for (let n = -3; n <= 3; n++) d.box(-.74 + n * .68, 0, .057, 1.84, .062, P.steel, 2.82);
    d.box(2.28, 0, .56, 1.52, .43, P.cream, 2.68);
    d.box(2.57, 0, .06, 1.37, .32, P.dark, 2.74);
    d.in(2.61, 0, angle, () => lettering(d, 'TOWN', 0, 2.786, 0, .212, P.plant));
    d.box(-3.65, 0, .64, 1.64, .12, P.steel, .39);
    d.box(3.44, 0, .24, 2.18, .16, P.white, .54);
    d.box(3.42, 0, .18, .93, .52, P.dark, .76);
    for (let n = 0; n < 5; n++) d.box(3.52, 0, .062, .96, .037, P.galv, .813 + n * .102);
    d.box(2.89, 0, .11, .061, 1.04, P.galv, 1.53);
    for (const s of [-1, 1]) {
      for (const u of [-2.06, 2.38]) {
        d.put(tyre, P.rubber, u, .46, s, .46, .46, .3);
        d.put(tyre, P.galv, u, .46, 1.16 * s, .276, .276, .07);
        d.put(tyre, P.steel, u, .46, 1.19 * s, .202, .202, .08);
        d.put(tyre, P.dark, u, .46, 1.21 * s, .111, .111, .098);
      }
      d.box(-.73, s * .94, 4.96, .16, 1.22, P.void, 1.39);
      d.box(-.73, s * .998, 4.93, .067, .42, P.glass, 2.02);
      d.box(2.77, s * 1.17, .056, .43, .049, P.galv, 2.14);
      d.box(2.73, s * 1.39, .13, .21, .34, P.steel, 1.98);
      d.box(-.1, s * 1.12, 2.7, .19, .1, P.steel, .58);
      d.box(-.87, s * .93, 4.23, .076, .097, hue, 2.84);
      d.box(-.62, s * 1.103, 2.8, .051, .41, P.cream, .78);
      d.in(-.62, s * 1.143, s < 0 ? Math.PI : 0, () => lettering(d, 'LOCAL', 0, .855, 0, .247, P.dark));
      for (let i = 0; i < 7; i++) d.box(-3.32 + i * .85, 1.025 * s, .079, .091, 1.15, P.cream, 1.47);
      for (const u of [1.92, 2.87]) d.box(u, s * 1.04, .091, .1, 1.08, hue, 1.47);
      for (const y of [1.38, 1.73, 1.87]) d.box(-.74, s * 1.08, 5.06, .058, .077, P.steel, y);
      d.box(-.385, s * 1.072, 5.98, .055, .18, P.white, 1.12);
      d.box(3.4, s * .78, .23, .36, .21, P.white, .96);
      d.box(-3.43, s * .85, .09, .22, .29, P.red, .87);
      d.box(-3.33, s * .81, .24, .5, 1.08, hue, 1.46);
    }
  }, .075);
}

function market(d, lots, lamp, tree) {
  d.plate(0, 0, 66, 159, P.gravel, .036);
  d.shed(0, -42, 50, 64, 8.8, {roof: P.roofGrey, wall: P.cream, plant: false, seed: 527});
  for (const s of [-1, 1]) {
    d.box(s * 19, -8.9, 9.4, 3, 5.4, P.glass);
    d.box(s * 7, -9.8, 11.6, .54, 5.47, P.void);
    d.box(s * 7, -9.61, 10.6, .64, 1.07, P.door, 4.42);
    for (let n = -2; n <= 2; n++) {
      const u = s * 7 + n * 2.15;
      d.box(u, -9.43, 2.03, .18, 3.81, P.glass, .23);
      d.box(u - 1.04, -9.26, .1, .23, 4.4, P.galv);
      d.box(u, -9.3, 2.09, .22, .19, P.steel, 2.61);
      d.box(u, -9.21, 2.06, .18, .18, P.kerb);
      if (Math.abs(n) === 1) d.box(u, -9.22, 1.54, .18, .97, s < 0 ? tile : blue, 1.04);
    }
    for (let j = 0; j < 6; j++) d.box(s * 7, -9.27, 10.48, .12, .046, P.steel, 4.51 + .162 * j);
    lamp(s * 28, -11, s);
    tree(s * 29, -71, 4.2, true);
  }
  d.box(0, -7.4, 51.2, 6.2, .31, P.roofGreen, 5.72);
  for (let i = -4; i <= 4; i++) d.box(i * 6, -5.3, .43, .43, 5.8, P.white);
  d.box(0, -8.8, 18, 1.7, 3.67, tile, 6.24);
  lettering(d, 'MARKET', 0, 7.16, -7.89, 1.86, P.white);
  const cloth = [tile, P.plant, P.roofGreen, P.white, P.roofBlue, P.cream, P.orange];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
    const h = k => hash(613 * i + j, k);
    if (h(4) < .11 || (j === 0 && i === 5)) continue;
    const u = (i - 4.5) * 4.84, v = 3 + j * 8;
    const tint = cloth[Math.floor(h(3) * cloth.length)];
    d.taper(u, v, 4.8, 4.86, .89, tint, 3.3, 0, .61, .02);
    for (const s of [1, -1]) {
      d.box(u, v + 2.4 * s, 4.7, .12, .37, tint, 2.98);
      for (const r of [1, -1]) d.box(u + s * 2.16, v + r * 2.12, .093, .1, 3.4, P.steel);
    }
    d.box(u, v - .6, 3.41, 1.16, .95, P.timber);
    d.box(u, v - .6, 3.42, 1.19, .17, P.cream, .89);
    for (let n = -1; n <= 1; n++)
      d.taper(u + n, v - .56, .96, .78, .34, cloth[Math.floor(h(n + 8) * cloth.length)], 1.06, 0, .71, .74);
  }
  parking(d, lots, 0, 34, 1, 848, .61);
  d.plate(0, 43, 79, 7, P.tarmac, .062);
  d.plate(0, 64, 79, 7, P.tarmac, .064);
  d.plate(0, 55, 61, 13, P.concrete, .065);
  for (const s of [-1, 1]) {
    d.plate(24 * s, 54, 7, 28, P.tarmac, .069);
    lamp(30 * s, 53, s);
    lamp(25 * s, 26, s);
    for (const k of [-1, 1]) tree(s * 27, 50 + k * 16, 4.5, true);
  }
  d.box(0, 54, 39, 5, .16, P.kerb);
  d.taper(0, 54, 40.1, 5.63, .9, blue, 3.3, 0, .95, .02);
  for (let i = -4; i <= 4; i++) {
    d.pole(4.74 * i, 54, .11, 3.4, P.steel);
    if (i < 4) bench(d, (i + .5) * 4.74, 54.6, 0);
  }
  for (const [x, hue] of [[-14,tile],[-2,blue],[9,P.roofGreen],[18,P.plant]]) minibus(d, x, 59, hue);
}

// The square is aligned to the town grid. Connect each adjoining street
// at its clipped end and leave narrow pedestrian routes through the centre.
export function townSquare(d, high, trees) {
  const lots = housing(d), x = -2550, z = 1500, yaw = .5;
  const c = Math.cos(yaw), s = Math.sin(yaw), ways = lots.ways.slice();
  const local = ([a, b]) => [(a - x) * c - (b - z) * s, (a - x) * s + (b - z) * c];
  const path = (a, b, width) => {
    if (lots.plots.street(a, b, width)) lots.ways.push([a, b, width, hash(a[0], b[1]), 1]);
  };
  let centre;
  d.in(x, z, yaw, () => {
    const tree = (u, v, r, palm = false) => {
      const [tx, tz] = d.where(u, v);
      trees.push({x: tx, y: high, z: tz, r, palm});
    };
    const lamp = (u, v, side) => {
      const [a, b] = d.where(u, v), [cx, cz] = d.where(u + side, v);
      (lots.courtLamps ??= []).push([a, b, cx - a, cz - b, true, a + 2 * b, true]);
    };
    d.plate(0, 0, 293, 194, P.gravel, .017);
    for (const side of [1, -1]) {
      path(d.where(-141, side * 89), d.where(141, side * 89), 7.2);
      path(d.where(139 * side, -89), d.where(139 * side, 89), 7.1);
      path(d.where(60 * side, -89), d.where(60 * side, 89), 5.6);
      for (const i of [-2, -1, 0, 1, 2]) {
        lamp(66 * side, 33 * i, side);
        lamp(52 * i, 83 * side, side);
        tree(22 + i * 51, 79 * side, 5 + hash(i, side) * 2, true);
      }
    }
    for (const [from, to, width, , kind] of ways) {
      if (kind < 0) continue;
      for (const end of [from, to]) {
        const [a, b] = local(end);
        if (Math.abs(b) < 91 && Math.abs(Math.abs(a) - 149) < 3)
          path(end, d.where(Math.sign(a) * 139, b), width);
        if (Math.abs(a) < 141 && Math.abs(Math.abs(b) - 98) < 3)
          path(end, d.where(a, Math.sign(b) * 89), width);
      }
    }
    d.claim(0, 0, 288, 184, 1);
    d.plate(0, -52, 107, 61, P.concrete, .037);
    d.in(0, -31.6, 0, () => {
      parish(d);
      centre = d.where(...towerSpot);
    });
    d.in(-99, 0, 0, () => school(d, tree, lamp, lots));
    d.in(99, 0, 0, () => market(d, lots, lamp, tree));
    for (const side of [-1, 1]) {
      d.in(side * 36, -56, angle, () => parking(d, lots, 0, 0, 2, 622 + side, .38));
      d.plate(39 * side, -31, 36, 5.23, P.tarmac, .064);
      d.plate(36 * side, -37, 6.4, 12, P.tarmac, .062);
      for (let i = 0; i < 3; i++) tree(50 * side, -43 - i * 13, 4.4 + hash(side, i) * 2.6, true);
      lamp(53 * side, -36, side);
      lamp(12 * side, -23, side);
    }
    park(d, tree, lamp);
  });
  return group => clockHands(group, centre, high, yaw);
}

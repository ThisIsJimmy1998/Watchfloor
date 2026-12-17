// Early manufacturing streets on the low ground behind the western wharf.
// The masonry halls predate the loading shed rows. The lighter workshops
// and yards follow the bends of the hill road.
import * as THREE from 'three';
import {van} from './airfield-vehicles.js';
import {tone} from './target-core.js';
import {P, paint, hash} from './target-works.js';

const side = [-1, 1], quarter = Math.PI / 2;
const eaves = new THREE.PlaneGeometry(1, 1).rotateX(-quarter);
const facade = new THREE.PlaneGeometry(1, 1);
const roofTints = [0xacabba, 0xb1acb7, 0xa5a7b3, 0x9e9fae, 0xb9bbc0, 0xbdbac6,
  0xced0c8, 0x9aa9b5, 0xbebfbc, 0xafaeb4].map(c => tone(c, .91, .67));
const stock = [P.galv, P.roofGrey, P.cream, P.roofBlue, P.roofRed];
const office = [P.roofFlat, P.galv, P.cream, P.roofBlue];
const roofGlass = tone(0x686e74, .83, .59), stripe = paint(0xe1c989);
const soil = [P.gravel, P.old, P.earth, paint(0x948679, P.gravel)];
const pick = (list, seed, n) => list[Math.floor(hash(seed, n) * list.length)];

// Multi-bay roofs. The runs of replacement sheeting, translucent lights
// and raised ridges are on the actual pitched surfaces.
export function millRoof(d, x, z, l, w, height, bays, seed) {
  const span = w / bays, rise = Math.min(4.65, span * .132), half = span / 2 + .38;
  const pitch = Math.atan2(rise, half), slope = Math.hypot(half, rise);
  const panels = Math.floor(l / 6.47);
  const cap = pick(roofTints, seed, 42);
  for (let i = 0; i < bays; i++) {
    const at = z + span * (i + .5) - w * .5, key = seed + i * 311;
    const skin = hash(key, 22) < .58 ? cap : pick(roofTints, key, 31);
    d.taper(x, at, l + 1.29, 2 * half, rise, skin, height, 0, 1, 0);
    d.plate(x, at, l + 1, 1, P.galv, height + rise + .1);
    for (const s of side) {
      for (let j = 0; j < panels; j++) {
        const px = x + ((j + .5) / panels - .5) * l, along = l / panels;
        const part = (u, length, width, material, lift) => d.put(eaves, material,
          px, height + rise * (1 - u) + lift, at + s * half * u, length, 1, width * slope, 0, 0, s * pitch);
        const patch = hash(key + s, j);
        if (patch > .47) part(.5, along - .18, .95, pick(roofTints, key, j), .069);
        if ((j + i) % 3 !== 2) {
          part(.48, 1.29, .81, P.galv, .115);
          part(.48, .92, hash(j, key + s) < .71 ? .69 : .36, roofGlass, .17);
        }
      }
    }
  }
}

function mill(d, x, z, l, w, h, bays, seed, yaw) {
  const doors = Math.floor(l / 19), wall = seed % 2 ? P.render : P.wall;
  d.in(x, z, yaw, () => {
    d.claim(0, 0, l + 3, w + 2, 1);
    d.plate(0, 5, l + 13, w + 23, pick(soil, seed, 13), .023);
    d.plate(0, w * .5 + 9, l + 4, 18.7, P.old, .041);
    d.box(0, 0, l, w, h, wall);
    millRoof(d, 0, 0, l, w, h, bays, seed);
    for (const s of side) {
      const at = s * (w * .5 + .13);
      d.box(0, at, l, .43, 1.51, P.kerb);
      d.box(0, at, l + .1, .53, .44, P.steel, h - .18);
      for (let i = 0; i < doors * 3; i++) {
        const u = ((i + .5) / (doors * 3) - .5) * l;
        d.put(facade, P.glass, u, h - 2.51, at, l / (doors * 3) - .67, 1.86, 1, s < 0 ? Math.PI : 0);
        d.box(u - 2.7, at, .22, .41, h - .28, P.galv);
      }
    }
    for (let i = 0; i < doors; i++) {
      const u = ((i + .5) / doors - .5) * l;
      d.box(u, w * .5 + .23, 9.7, .74, 6.24, hash(seed, i) < .17 ? P.void : P.door);
      d.box(u, w * .5 + 2.73, 11.13, 5.6, .36, stock[seed % 4], 6.22);
      for (const s of side) d.plate(u + s * 4, w * .5 + 9.6, .31, 14.7, stripe, .085);
      if (hash(i + 5, seed) < .24) van(d, u, w * .5 + 8.85, quarter, true, .052);
    }
  });
}

const halls = [
  [-1578, -246, 144, 54, 13, 2, .08], [-1580, -337, 122, 48, 12, 2, .08],
  [-2028, -417, 155, 71, 16, 3, .09], [-2144, -475, 47, 27, 10, 1, .09],
  [-1956, 74, 105, 53, 11, 2, -.07], [-1783, 21, 92, 26, 10, 1, -.07],
  [-1512, 483, 136, 48, 12, 2, -.19], [-1719, 409, 140, 38, 11, 2, -.19],
  [-1375, 544, 78, 28, 12, 1, -.19], [-967, 461, 109, 26, 12, 1, .18],
  [-679, -550, 62, 24, 11, 1, -.17], [-468, -593, 73, 31, 10, 1, .1],
];

export function mills(d) {
  for (const [i, [x, z, l, w, h, bays, yaw]] of halls.entries())
    mill(d, x, z, l, w, h, bays, 513 + i, yaw);
}

function tree(trees, x, z, size, seed) {
  trees.push({x,z,r:size,y:2.87,palm:hash(seed,28)<.126,near:hash(seed,82)<.41});
}

function house(d, x, z, angle, l, w, key, larger) {
  const h = k => hash(key, k);
  const cap = h(23) > .34 ? pick(roofTints, key, 18) : pick(stock, key, 2);
  const finish = pick(office, key, 4);
  d.in(x, z, angle, () => {
    const top = larger ? 5.8 + 3.8 * h(2) : (h(3) < .75 ? 3.33 : 6.65);
    d.claim(0, 0, l + .76, w + .88, 1.1);
    d.plate(0, 3.5, l + 2.9, w + 10, pick(soil, key, 31), .03);
    d.box(0, 0, l, w, top, h(6) > .36 ? P.wall : P.render);
    d.taper(0, 0, l + 1.22, w + 1.07, 1.2 + 1.21 * h(8), cap, top, 0, .58 + .42 * h(9));
    const width = larger ? 4.36 : 2.11;
    d.plate(0, w * .5 + width * .46, l * .9, width, finish, top - .48);
    if (larger) {
      const face = w * .5 + .066;
      d.box(0, face, l - 1.55, .22, 1.34, P.glass, top - 2.14);
      for (const s of side) {
        d.box(s * l * .26, face, l * .31, .29, 3.56, P.door);
        d.plate(s * l * .37, face + 4.83, .24, 8.41, stripe, .08);
      }
    } else {
      const front = w * .5 + .057;
      d.put(facade, P.glass, -l * .19, 1.7, front, l * .42, 1.27, 1);
      d.put(facade, P.door, l * .24, 1.25, front, 1.37, 2.53, 1);
      if (top > 4) d.box(0, front, l - 1.37, .18, 1.65, P.glass, 4.55);
    }
    if (h(19) > .69) d.box(0, w * .5 + width - .21, l * .93, .31, .53, cap, top - .99);
  });
}

// Follow the winding coast road, with gaps at private drives, crossings
// and in the deeper folds of the hills. The northern workshops have
// wider corrugated roofs and more space for handling timber and freight.
export function outerVillages(d, streets, ground, trees) {
  const clear = (x, z, r) => {
    if (d.taken(x, z, r) || ground.heightAt(x, z) !== 3) return false;
    for (const a of side) for (const b of side)
      if (ground.heightAt(x + a * r, z + b * r) !== 3) return false;
    return true;
  };
  let ordinal = 22073;
  for (const {path, width} of streets) for (let i = 1; i < path.length; i++) {
    const [ox, oz] = path[i - 1], [endX, endZ] = path[i];
    const length = Math.hypot(endX - ox, endZ - oz);
    const ux = (endX - ox) / length, uz = (endZ - oz) / length;
    for (const s of side) {
      const along = (a, b) => [ox + ux * a - s * uz * b, oz + uz * a + s * ux * b];
      const yaw = Math.atan2(-uz, ux) + (s > 0 ? Math.PI : 0);
      for (let a = 13; a < length - 12;) {
        const key = ordinal++, h = p => hash(key, p);
        const t = a;
        a += 15 + 13 * h(16);
        const [u, v] = along(t, 0);
        const central = Math.abs(v) < 677;
        const rural = u < -2074 || v > 1590 || v < -1485;
        if (u > -1620 && u < -625 && Math.abs(v) < 397) continue;
        if (u > -1630 && u < -1420 && Math.abs(v) < 274) continue;
        const density = central ? .54 : rural ? .24 : .58;
        const edge = width * .5 + 1;
        if (h(0) < density) {
          const shop = central && h(5) > .28;
          const l = shop ? 19 + 18 * h(7) : 8.63 + h(7) * 10.42;
          const w = shop ? 10 + 6.34 * h(6) : 7.55 + 4.84 * h(6);
          const r = Math.hypot(l, w) * .5 + 1.8;
          const [x, z] = along(t, edge + 3.2 + r + 2.3 * h(2));
          if (clear(x, z, r)) {
            house(d, x, z, yaw + .09 * (h(13) - .5), l, w, key, shop);
            d.plate(...along(t, edge + 4), 4.68, 11.4, P.old, .039, yaw);
            a = Math.max(a, t + l * .5 + 6.44);
            if (shop && h(12) > .72) {
              const [tx, tz] = along(t, edge + 5.8);
              van(d, tx, tz, yaw, true, .042);
            }
            continue;
          }
        }
        if (h(1) < .46) continue;
        const count = 1 + Math.floor(2.9 * h(2));
        for (let j = 0; j < count; j++) {
          const [x, z] = along(t + j * 6.2, edge + 8.7 + h(12 + j) * 7.72);
          if (!clear(x, z, 4.71)) continue;
          tree(trees, x, z, 3.4 + 3.69 * h(35 + j), key + 653 * j);
          d.claim(x, z, 5, 5, 0);
        }
      }
    }
  }
}

// The trees thicken in the hollows between the road and the workshop
// yards. Plant on either shoulder with occasional breaks for driveways.
export function millBelts(d, ground, trees) {
  const belts = [
    [[-2185,-268], [-2132,-91], [-2137,193]],
    [[-1671,-449], [-1583,-434], [-1473,-423], [-1280,-419]],
    [[-1212,-417], [-1050,-402], [-881,-410], [-764,-389]],
    [[-720,-316], [-928,-291], [-1166,-294], [-1368,-294]],
    [[-1693,251], [-1587,266], [-1438,311], [-1172,317], [-784,318]],
    [[-2006,365], [-1894,439], [-1732,542], [-1634,556]],
    [[-1512,647], [-1337,615], [-1055,559]],
    [[-963,561], [-771,486], [-571,431]],
    [[-585,-382], [-549,-448], [-577,-579], [-531,-657]],
    [[-455,-712], [-346,-777], [-306,-834]],
  ];
  const available = (x, z) => ground.heightAt(x, z) === 3 && !d.taken(x, z, 3.55);
  for (const [k, path] of belts.entries()) {
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1], [u, v] = path[j], length = Math.hypot(x - u, z - v);
      const ux = (u - x) / length, uz = (v - z) / length;
      const yaw = Math.atan2(-uz, ux);
      for (let i = 0; i < length / 6.4; i++) {
        const key = 319 * k + 73 * j + i, t = (i + hash(key, 7)) * 6.4;
        const spread = 15 * (hash(key, 2) + .44 * Math.sin(i / 3.34) - .5);
        const a = x + ux * t - uz * spread, b = z + uz * t + ux * spread;
        if (!available(a, b) || hash(key, 3) < .156) continue;
        d.plate(a, b, 8.72, 6.08, hash(key, 5) < .5 ? P.lawn : P.earth, .041, yaw);
        tree(trees, a, b, 3.21 + 4.11 * hash(key, 8), key);
        if (hash(key, 10) > .73) {
          const px = a - uz * 8, pz = b + ux * 8;
          if (available(px, pz)) tree(trees, px, pz, 2.2 + 2.7 * hash(key, 11), key + 886);
        }
      }
    }
  }
}

// Smallholdings in the gaps between settlements. Long fields run through
// several city lots. One property may have a few covered rows, bare earth,
// nursery stock and a packing hut, all accessible from the same headland.
import * as THREE from 'three';
import {draft, hash, P} from './target-works.js';
import {tone, paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';

const soil = tone(0x695b49, .26, .56), clay = tone(0x946f54, .28, .5);
const margin = tone(0x848064, .28, .54), stone = tone(0x877c6a, .4, .64);
const banking = tone(0x526437, .45, .53), ditch = tone(0x414b41, .16, .44);
const crops = [0x484f45, 0x617045, 0x394c37, 0x536246, 0x999052,
  0x808258, 0x76845e, 0x597454, 0x5e7551, 0x838e6b, 0x655b46];
const covers = [0xe6e3d6, 0xc1bda5, 0x78847e, 0x8c9a94, 0x6c7b82, 0xa9b5bc, 0x71757f];
const frame = tone(0x706f65, .68, .45);
const cloth = tone(0xffffff, .36, .48), light = tone(0xe5ded0, .68, .47);
const edge = tone(0x969d8d, .37, .43), cut = tone(0x545850, .25, .41);
const kinds = new Map();
const signs = [-1,1];
const select = (list, n) => list[Math.floor(n * list.length)];

// The covering is a half-cylinder deformed over a row of hoops. The
// narrower end doors and the darker open roll under either eave are visible
// at a grazing angle. These shapes are instanced with varying film colours.
function greenhouse(d) {
  d.box(0, 0, 1, 6.84, 1.38, edge);
  d.vault(0, 0, 1, 7.02, 1.61, cloth, 1.36);
  for (const s of signs) {
    d.box(0, s * 3.427, 1, .025, .51, cut, .64);
    d.box(0, s * 3.447, 1.002, .14, .18, light, 1.13);
    d.box(s * .502, 0, .005, 2.77, 2.23, cut);
    for (const side of signs) d.box(s * .506, side * .665, .004, 1.23, 2.1, edge);
    d.box(s * .505, 0, .006, 3.07, .11, frame, 2.23);
  }
  for (let i = 0; i <= 9; i++) d.vault(i / 9 - .5, 0, .003, 7.08, 1.66, edge, 1.355);
  d.box(0, 0, 1, .15, .17, light, 2.89);
}
function crop(d) {
  for (let i = 0; i < 6; i++) {
    const z = (i - 2.5) * 1.21;
    const h = .36 + .14 * hash(42, i);
    d.taper(0, z, 1, 1.13, .25, soil, 0, 0, 1, .74);
    d.taper(0, z, .99, .98, h, cloth, .22, 0, .987, .66);
  }
}
function shed(d) {
  d.box(0, 0, .91, 5.67, 3.18, light);
  d.taper(0, 0, 1, 6.24, 1.02, cloth, 3.18, 0, .93, .01);
  d.box(0, 0, 1.02, .18, .16, light, 4.031);
  for (const side of signs) {
    d.box(0, 2.97 * side, 1, .22, .19, frame, 3.05);
    d.box(0, 2.84 * side, .41, .032, 2.87, cut);
    for (const s of signs) d.box(.341 * s, 2.84 * side, .19, .03, 1.02, P.glass, 1.41);
    for (const s of signs) d.box(side * .46, s * 1.33, .02, 1.45, .9, P.glass, 1.66);
  }
  d.box(0, 3.76, .68, 2.03, .15, edge, 2.91);
  for (const s of signs) d.box(s * .31, 4.6, .019, .12, 2.91, frame);
}

function geometry(type) {
  if (!kinds.has(type)) {
    const d = draft();
    type(d);
    kinds.set(type, d.kit.geometry());
  }
  return kinds.get(type);
}

export function gardens(ctx, plant) {
  const {d, blocks: b, group, elevation, north} = ctx;
  const cropsByType = new Map();
  const plantRow = (type, x, z, colour, length, height = 1) => {
    const [u,v] = d.where(x,z), [a,c] = d.where(x+1,z);
    if (!cropsByType.has(type)) cropsByType.set(type, []);
    cropsByType.get(type).push([u,v,Math.atan2(v-c,a-u),colour,length,height]);
  };
  // Test the strip against existing streets and structures in the same
  // frame. Splitting a parcel at a road leaves narrow plots along its verge.
  const clear = (x, z, length, width) => {
    const n = Math.ceil(length / width);
    for (let i = 0; i < n; i++) {
      const [a, c] = d.where(x + length * ((i + .5) / n - .5), z);
      if (d.taken(a, c, width * .69)) return false;
    }
    return true;
  };
  const rows = (x, z, count, depth, rotation, seed, glass) => {
    const h = k => hash(seed, k);
    const pitch = 8.79;
    // Reserve parcels only after planting every strip. Neighbouring
    // strips within a group share paths, ditches and servicing.
    const lots = [];
    d.in(x, z, rotation, () => {
      for (let j = 0; j < count; j++) {
        const r = k => hash(seed + 431 * j, k);
        const v = pitch * (j - (count - 1) * .5);
        const rim = Math.min(j, count - j - 1);
        if (r(75) < (rim < 2 ? .31 : .057)) continue;
        const split = r(13) < .38 || !clear(0, v, depth - 1, pitch);
        const n = split ? (depth > 120 ? 3 : 2) : 1;
        for (let k = 0; k < n; k++) {
          const edge = rim < 3 ? 11 : 5;
          const gap = edge * r(60+k), toe = edge * r(67+k);
          const a = (k + .5 - n / 2) * depth / n + .5 * (gap - toe);
          const l = depth / n - 1.5 - gap - toe;
          if (!clear(a, v, l, pitch)) continue;
          lots.push([a, v, l]);
          const length = l - 6.5;
          const sheet = h(Math.floor(j / 4) + 91) * .65 + .35 * r(48 + k);
          const stock = r(91 + 3 * k);
          b.plate(a, v, l + .9, pitch, stock > .76 ? clay : soil, .015);
          b.plate(a - l * .5 + 1.24, v, 3.25, pitch + .17, margin, .037);
          if (sheet < glass && length > 23) {
            const span = Math.min(60, length * (.6 + .4 * r(51 + k)));
            const u = a - .5 * (length - span);
            plantRow(greenhouse, u, v, select(covers, .7 * h(Math.floor(j / 3) + 17) + .3 * stock), span, .82 + .23 * r(64));
            if (length - span > 10) plantRow(crop, u + length / 2, v, select(crops, r(56 + k)), length - span - 1);
          } else if (stock > .83) {
            const n = Math.floor(length / 5.81);
            b.plate(a, v, length, 7.49, banking, .026);
            for (let i = 0; i < n; i++) plant(ctx, a + ((i + .5) / n - .5) * length,
              v + .84 * (r(i + 400) - .5), 1.76 + 1.59 * r(i + 500), false);
          } else if (stock < .075 && length > 24) {
            b.plate(a, v, length, 7.67, stone, .024);
            plantRow(shed, a - length * .5 + 8, v - .6, select(covers, r(15 + k)), 9.1 + 2.8 * stock);
            if (length > 30) plantRow(crop, a + 7.5, v, select(crops, r(6)), length - 16);
          } else {
            const color = select(crops, r(97 + k));
            plantRow(crop, a, v, color, length, .38 + (north ? .87 : 1.7) * r(85 + k));
          }
          // Clumps of scrub enclose part of the plot. Their footprints
          // vary, leaving breaks to reach each bed from the track.
          if (r(39 + k) < .24) {
            const count = 2 + Math.floor(2.74 * r(43 + k));
            for (let i = 0; i < count; i++) plant(ctx, a + l * .5 - .52 - r(123 + i),
              v - 3 + i * 2.4 + r(37 + i), 1.14 + r(94+i) * 1.83, false);
          }
          if (j % 4 === 0) {
            b.plate(a, v + 3.84, l, 1.19, ditch, .045);
            b.plate(a, v + 3.93, l - .3, .64, cut, .052);
          }
        }
      }
      for (const [u,v,l] of lots) d.claim(u, v, l, pitch, .15);
    });
  };
  if (north) {
    rows(673, -811, 59, 156, 1.301, 847, .37);
    rows(718, -644, 55, 153, 1.301, 592, .31);
    rows(1209, -781, 42, 174, 1.33, 203, .58);
    rows(1264, -585, 48, 201, 1.33, 192, .35);
    rows(181, -765, 45, 146, 1.235, 741, .37);
    rows(241, -934, 37, 121, 1.235, 981, .27);
    rows(-371, 871, 37, 166, 1.31, 393, .48);
    rows(-316, 686, 39, 171, 1.31, 399, .34);
    rows(415, 694, 33, 171, 1.14, 270, .16);
    rows(936, 808, 41, 123, 1.24, 641, .48);
    rows(828, 961, 38, 152, 1.24, 659, .49);
    rows(1374, 624, 32, 157, 1.29, 701, .23);
    rows(-1190, 684, 21, 185, 1.2, 473, .2);
  } else {
    rows(484, -706, 41, 167, .132, 559, .19);
    rows(487, -895, 31, 144, .132, 683, .26);
    rows(-583, -906, 36, 214, -.31, 73, .12);
    rows(-790, -745, 42, 194, -.29, 722, .28);
    rows(-435, -532, 17, 141, -.27, 93, .26);
    rows(1223, -725, 37, 177, 1.18, 914, .38);
    rows(-1190, 850, 30, 166, 1.21, 381, .16);
    rows(269, 774, 23, 185, .37, 397, .42);
    rows(-790, 1331, 33, 201, -.81, 921, .14);
  }
  const turn = new THREE.Matrix4(), span = new THREE.Vector3(), paint = new THREE.Color();
  for (const [type, list] of cropsByType) {
    const mesh = new THREE.InstancedMesh(geometry(type), paintMaterial(), list.length);
    mesh.name = type === greenhouse ? 'covered beds' : type === shed ? 'packing sheds' : 'raised rows';
    mesh.position.y = elevation;
    mesh.receiveShadow = true;
    mesh.castShadow = type !== crop;
    list.forEach(([x,z,yaw,colour,len,h], i) => {
      turn.makeRotationY(yaw).scale(span.set(len, h, 1));
      mesh.setMatrixAt(i, turn.setPosition(x, .031, z));
      mesh.setColorAt(i, paint.setHex(colour));
    });
    addBlocks(group, mesh, 207, 58);
  }
}

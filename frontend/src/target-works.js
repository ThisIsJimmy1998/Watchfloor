// Buildings and site works ashore, in metres: sheds, pads and revetments, radomes, plant and dock staging.
import * as THREE from 'three';
import {M, C, add, box, cyl, disc, ring, flat, crane, unitBox, unitCyl, unitDisc, unitRing, unitSphere} from './target-core.js';

export const works = {
  building(g, x, z, l, w, h, color = 0xb5b2a8, rot = 0) { const b = box(g, x, z, l, w, h, M(color, .7, .55)); b.rotation.y = rot; return b; },
  pad(g, x, z, size, revetted) {
    box(g, x, z, size, size, .5, M(0xb9b6ab, .35, .55));
    if (revetted) { const s = size / 2 + 4, berm = M(0x8c7f63, .5, .5);
      box(g, x, z - s, size + 16, 8, 4, berm); box(g, x - s, z, 8, size + 8, 4, berm); box(g, x + s, z, 8, size + 8, 4, berm); }
  },
  dome(g, x, z) { box(g, x, z, 8, 8, 9, M(0xbdbab0, .7, .55), .5); add(g, unitSphere, M(C.white, .35, .5), x, 12.5, z, 3.4, 3.4, 3.4); },
  plant(g, x, z) {
    box(g, x, z - 10, 34, 12, 6, M(0xa9b5b8, .8, .6), .5);
    for (let i = 0; i < 4; i++) cyl(g, x - 15 + i * 10, z + 10, 4, 7, M(C.white, .9, .5), .5);
    box(g, x, z + 1, 30, .8, .8, M(C.light, .8, .5), .5);
  },
  staging(g, x, z, l, w) { for (const dx of [-w / 2, w / 2]) box(g, x + dx, z, 1.2, l, 12, M(0xb9a15a, .8, .5), 0); for (let i = 0; i < 6; i++) box(g, x, z - l / 2 + i * l / 5, w, 1, 1, M(0xb9a15a, .8, .5), 12); },
};

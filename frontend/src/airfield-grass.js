// Rough grass on the open ground round both ends of a runway, where an
// aircraft stands, turns and lands. The turf shader (airfield-turf.js) colours
// the field. These tufts give it height, so that a low look across the infield
// meets seed heads and clumps and not a smooth painted sheet. One instanced
// batch per field: four triangles a tuft, dropped beyond a few hundred metres
// unless the lens brings them near.
import * as THREE from 'three';
import {FIELDS, padOf, toSite} from './blue-bases.js';
import {hash} from './target-works.js';
import {random} from './target-water.js';
import {plantMesh} from './airfield-foliage.js';
import {addBlocks} from './airfield-blocks.js';
import {TILE, builder} from './plant-models.js';

// Close to the turf's own colours: the tufts should read by their edges and
// their seed heads, not as another plant.
const colours = {
  BASA: [[.104, .144, .05], [.118, .146, .056], [.158, .156, .076], [.094, .132, .047]],
  ANDERSEN: [[.115, .14, .05], [.132, .145, .057], [.16, .15, .07], [.102, .13, .048]],
  BAUTISTA: [[.185, .16, .084], [.17, .152, .076], [.215, .182, .1], [.14, .14, .06]],
};

export function tuft() {
  const b = builder(.46);
  for (let i = 0; i < 2; i++) {
    const a = i * 1.9, x = Math.cos(a), z = Math.sin(a);
    b.card([0, .47, 0], [.5 * x, 0, .5 * z], [-.12 * z, .5, .12 * x], [-z, 0, x], 0, TILE.GRASS, [1, 1, 1], p => 1.05 + .75 * Math.max(0, p[1]), () => [0, 1, 0], i > 0);
  }
  return b.geometry();
}

const near = (v, at, half) => Math.abs(v - at) < half;
// Is this point of the field's own frame open grass? Keep half a tuft's width
// off every edge a wheel can reach.
export function openGrass(F, u, v) {
  for (const r of F.runways) if (u > r.a - 75 && u < r.b + 75 && near(v, r.v, r.width / 2 + 9.5)) return false;
  if (near(v, F.taxiway, 13.5)) return false;
  for (const l of F.links) if (near(u, l, 14)) return false;
  for (const dir of [1, -1]) {
    const {box, lane, link} = padOf(F, dir);
    if (u > box[0] - 17 && u < box[2] + 17 && v > box[1] - 3 && v < box[3] + 3) return false;
    if (near(v, lane, 14.5) && u > Math.min(link, box[0]) - 20 && u < Math.max(link, box[2]) + 20) return false;
  }
  for (const {apron: p, links = [], throats = []} of [F, F.civil].filter(Boolean)) {
    if (!p) continue;
    if (u > p.a - 14 && u < p.b + 14 && v > Math.min(p.near, p.far) - 14 && v < Math.max(p.near, p.far) + 14) return false;
    for (const l of [...links, ...throats, ...(p === F.apron ? F.throats || [] : [])]) if (near(u, l, 16)) return false;
  }
  return true;
}

export function grassPlaces(F, taken = () => false, count = 9000) {
  const rnd = random('rough grass/' + F.id), out = [], half = F.runways[0].width / 2;
  for (const dir of [1, -1]) {
    const {link} = padOf(F, dir);
    for (let i = 0; i < count / 2; i++) {
      // Thicken towards the holding pad, and gather into clumps.
      const u = link + dir * (-190 + 720 * rnd() ** 1.25), v = F.runways[0].v + F.side * (rnd() < .8 ? half + 9 + 190 * rnd() : -half - 9 - 120 * rnd());
      const n = 1 + Math.floor(3 * rnd());
      for (let j = 0; j < n; j++) {
        const a = u + 3.4 * (rnd() - .5) * j, b = v + 3.4 * (rnd() - .5) * j;
        if (!openGrass(F, a, b)) continue;
        const [x, z] = toSite(F, [a, b]);
        if (taken(x, z)) continue;
        const rank = .5 + .5 * Math.sin(a * .071 + 2 * Math.sin(b * .083));
        out.push([x, z, .11 + .15 * rnd() * rank + (rnd() < .035 ? .16 : 0), rank]);
      }
    }
  }
  return out;
}

export function roughGrass(group, F, leaves, taken) {
  const places = grassPlaces(F, taken);
  if (!places.length) return null;
  const mesh = plantMesh(tuft(), leaves, places.length), m = new THREE.Matrix4(), size = new THREE.Vector3(), c = new THREE.Color();
  places.forEach(([x, z, h, rank], i) => {
    const wide = .55 + 1.1 * hash(i, 3), k = .86 + .28 * hash(i, 5);
    m.makeRotationY(6.28 * hash(i, 1)).scale(size.set(wide, h, wide));
    mesh.setMatrixAt(i, m.setPosition(x, F.elevation - .02, z));
    const [r, g, b] = colours[F.id][Math.floor((.65 * hash(i, 7) + .35 * rank) * 3.99)];
    mesh.setColorAt(i, c.setRGB(r * k, g * k, b * k));
  });
  mesh.name = 'rough grass';
  mesh.receiveShadow = true;
  addBlocks(group, mesh, 86, 2, 190);
  return mesh;
}
export {FIELDS};

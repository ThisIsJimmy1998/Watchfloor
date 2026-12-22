// Plant any piece of ground from its land cover.
//
//   import {scatter, rows, plant, coverMix} from './flora.js';
//
//   // 1. choose places: pure data, no WebGL, the same for the same seed
//   const wood = scatter('forest', polygon, 220, 'tile/1204/149', {heightAt, keep});
//   const farm = rows('mango', polygon, 9, 24, 'orchard/7', {heightAt});
//   // 2. stand them up: one instanced stand, two levels, one or two draw calls
//   plant(group, 'forest', wood);
//
//   kind       a key of PLANTS below: single species, or 'forest' and 'scrub'
//   area       a closed ring [[x, z], ...] in metres, or a box {x0, z0, x1, z1}
//   density    plants a hectare. Closed forest needs 200 to 260, a village 20
//              to 40, scrub 60 to 120. The painted canopy (canopy-shade.js)
//              covers the ground between them, so plant forest thinly at first
//   seed       any string or number
//   options    heightAt(x, z) ground height (0), keep(x, z) false to leave a
//              place bare, most the cap on the count (4000)
//
// A place is [x, y, z, size], the form woodland() takes: a place can go to
// either. `size` is the scale of the model, near the crown's radius in metres.
// For trees that are only ever seen from far above, woodland() alone is
// cheaper. Rings are cleared by group disposal as for any InstancedMesh; call
// mesh.dispose() on each to release the shared leaf sheet.
//
// coverMix(code) turns an ESA WorldCover class into [[kind, density], ...].
import * as THREE from 'three';
import {hash} from './target-works.js';
import {random} from './target-water.js';
import {paintMaterial} from './target-core.js';
import {fieldLeaves} from './field-leaves.js';
import {plantMesh, plantLevels} from './airfield-foliage.js';
import {broadleaf, coconut, casuarina, banana, bamboo, shrub, impostor, thicket} from './plant-models.js';

const far = impostor, one = [1, 1, 1];
// near and far models, smallest and largest size in metres, tint, depth of the root below ground.
export const PLANTS = {
  mango:     {near: () => broadleaf('dome', 1, 1), far, size: [3.2, 5.6], tint: [.9, .95, .95]},
  raintree:  {near: () => broadleaf('umbrella', 1, 2), far, size: [5.5, 9.5], tint: one},
  talisay:   {near: () => broadleaf('tiered', 1, 3), far, size: [3.4, 6.4], tint: one},
  coconut:   {near: () => coconut(1, 4), far: () => coconut(-1, 4), size: [9, 17], tint: one},
  casuarina: {near: () => casuarina(1, 1), far: () => casuarina(0, 1), size: [5, 9.5], tint: one},
  banana:    {near: () => banana(1, 1), far: () => banana(0, 1), size: [2.6, 4], tint: one},
  bamboo:    {near: () => bamboo(1, 1), far: () => bamboo(0, 1), size: [4.5, 8], tint: one},
  shrub:     {near: () => shrub(1, 1), far: () => shrub(0, 1), size: [.8, 2.2], tint: one},
  forest:    {near: () => broadleaf('dome', 0, 5), far: thicket, size: [3.3, 6.8], tint: [.76, .92, .74], sink: .12},
  mangrove:  {near: () => broadleaf('dome', 0, 7), far: thicket, size: [2.2, 4.4], tint: [.74, .92, .9], sink: .3},
  scrub:     {near: () => shrub(1, 3), far: () => shrub(0, 3), size: [1.1, 3], tint: [1.08, 1, .92]},
};
export const coverMix = code => ({
  10: [['forest', 220]], 20: [['scrub', 90], ['bamboo', 3]], 30: [['scrub', 7], ['raintree', .8]],
  40: [['mango', 1.2], ['coconut', 1.6], ['banana', 2]], 50: [['mango', 7], ['coconut', 7], ['talisay', 4], ['banana', 5]],
  95: [['mangrove', 420]],
}[code] || []);

const ringOf = area => Array.isArray(area) ? area : [[area.x0, area.z0], [area.x1, area.z0], [area.x1, area.z1], [area.x0, area.z1]];
function within(ring, x, z) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i], [c, d] = ring[j];
    if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) odd = !odd;
  }
  return odd;
}
function extent(ring) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return [x0, z0, x1, z1];
}
const sizeOf = (kind, t) => { const [a, b] = PLANTS[kind].size; return a + (b - a) * t ** 1.4; };
const root = (kind, size) => (PLANTS[kind].sink || 0) * size;

// One jittered place in each cell of a grid, so trees neither pile up nor line up.
export function scatter(kind, area, density, seed, {heightAt = () => 0, keep = () => true, most = 4000} = {}) {
  const ring = ringOf(area), [x0, z0, x1, z1] = extent(ring), rnd = random('scatter/' + kind + '/' + seed), out = [];
  if (!(density > 0) || !(x1 > x0) || !(z1 > z0)) return out;
  let step = Math.sqrt(1e4 / density);
  // Thin the whole area evenly when the cap would otherwise cut a corner off it.
  const cells = (x1 - x0) * (z1 - z0) / step ** 2;
  if (cells > 4 * most) step *= Math.sqrt(cells / (4 * most));
  for (let z = z0 + step / 2; z < z1 + step / 2; z += step) for (let x = x0 + step / 2; x < x1 + step / 2; x += step) {
    const a = x + step * .86 * (rnd() - .5), b = z + step * .86 * (rnd() - .5), t = rnd();
    if (!within(ring, a, b) || !keep(a, b)) continue;
    const size = sizeOf(kind, t);
    out.push([a, heightAt(a, b) - root(kind, size), b, size]);
  }
  if (out.length <= most) return out;
  return out.filter((_, i) => Math.floor((i + 1) * most / out.length) > Math.floor(i * most / out.length));
}

// A plantation: rows `spacing` metres apart at `bearing` degrees, with a few trees lost.
export function rows(kind, area, spacing, bearing, seed, {heightAt = () => 0, keep = () => true, most = 4000} = {}) {
  const ring = ringOf(area), [x0, z0, x1, z1] = extent(ring), rnd = random('rows/' + kind + '/' + seed), out = [];
  const a = bearing * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const reach = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 2 / spacing);
  for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach && out.length < most; j++) {
    const u = spacing * (i + .5 * (j & 1)) + .5 * (rnd() - .5), v = spacing * .87 * j + .5 * (rnd() - .5), lost = rnd() < .05, t = .35 + .4 * rnd();
    const x = mx + u * s + v * c, z = mz - u * c + v * s;
    if (lost || !within(ring, x, z) || !keep(x, z)) continue;
    const size = sizeOf(kind, t);
    out.push([x, heightAt(x, z) - root(kind, size), z, size]);
  }
  return out;
}

export function plant(group, kind, places, {shadows = true, limit = 4300} = {}) {
  if (!places.length) return null;
  const spec = PLANTS[kind], leaves = fieldLeaves(paintMaterial({roughness: .9, side: THREE.DoubleSide}));
  const near = plantMesh(spec.near(), leaves, places.length), away = plantMesh(spec.far(), leaves, places.length);
  const m = new THREE.Matrix4(), v = new THREE.Vector3(), c = new THREE.Color();
  places.forEach(([x, y, z, size], i) => {
    const light = .82 + .36 * hash(x, z), warm = .16 * (hash(z, x) - .5);
    m.makeRotationY(6.283 * hash(x, 7)).scale(v.set(size * (.88 + .24 * hash(x, 3)), size * (.88 + .26 * hash(z, 5)), size)).setPosition(x, y, z);
    c.setRGB(spec.tint[0] * light * (1 + warm), spec.tint[1] * light, spec.tint[2] * light * (1 - warm));
    for (const mesh of [near, away]) { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); mesh.castShadow = shadows; mesh.name = kind; }
  });
  return plantLevels(group, [{near, far: away}], {limit});
}

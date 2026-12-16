// The Batanes, the islands a crew sees on the Bashi Channel's southern side: Batan with Basco's small town, its airstrip
// and Mount Iraya; Itbayat, a limestone plateau ringed by cliffs, with Mayan's town and its strip; and Mavulis, the
// northernmost rock, with its light and the outpost on it. Places that stand in the world (country-places.js
// islandPlaces) and no requirement. Their coasts are the region's (region.js landRings, Natural Earth 1:10m, smoothed
// here); the region gives these islands no height of their own, so their heights are laid here: Iraya's cone and
// Batan's southern hills, Itbayat's plateau above its cliffs, Mavulis's rock.
//
// From knowledge: Basco on Batan's west coast below Mount Iraya (1,009 m), its airport's single runway (07/25, about
// 1,250 m) on the plain north-east of the town, the Naidi Hills lighthouse above the harbour, the stone church on the
// plaza; Mahatao and Ivana down the coast road; Itbayat's cliffs of raised coral and its plateau of pasture and fields,
// Mayan in its middle, the small airport near the south-west coast; Mavulis a steep rock with a light and a detachment.
// Fill: every building, street and road, the hills' shapes and the plateau's height, the strips' exact places.
import * as THREE from 'three';
import {land, rounded, random, finishGround} from './target-ground.js';
import {draft, hash, P} from './target-works.js';
import {tone} from './target-core.js';
import {landRings} from './region.js';
import {toLocal, toGeo} from './world-frame.js';
import {sunElevation} from './geo.js';
import {kitMesh} from './target-core.js';
import {houses, lightsOf, lightMesh, groveMesh, bulk, fast} from './scenes-hainan.js';

const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);
// A volcano's cone or a hill as one mesh, its foot following the island's coast so that no slope stands over the sea:
// each spoke runs out from the summit to the shore (or to `radius`, whichever is nearer) and the profile is scaled to it.
// Gullies run down the flanks, the forest is darker high up and the grass paler on the lower slopes.
function cone(coast, x, z, radius, height, seed, base, clear = []) {
  const spokes = 72, rings = 26, rnd = (a, b) => hash(seed * 53 + a, b), out = [], col = [];
  const reach = Array.from({length: spokes}, (_, s) => { const a = s / spokes * 2 * Math.PI; let r = 60; while (r < radius && within(coast, x + Math.cos(a) * r, z + Math.sin(a) * r) && clear.every(([cx, cz, cr]) => Math.hypot(x + Math.cos(a) * r - cx, z + Math.sin(a) * r - cz) > cr)) r += 40; return Math.max(200, r - 30); });
  const gully = Array.from({length: spokes}, (_, s) => .88 + .24 * Math.sin(s * 1.9 + seed) * Math.sin(s * .7 + 2 * seed) + .1 * rnd(s, 1));
  const at = (ring, s) => { const k = ring / rings, si = (s + spokes) % spokes, a = si / spokes * 2 * Math.PI, rr = reach[si] * k, shape = k < .08 ? 1 - .9 * k * k / .08 : Math.pow((1 - k) / .92, 1.5) * .928;
    return [x + rr * Math.cos(a), base + height * shape * (ring === rings ? 0 : 1 + (gully[si] - 1) * Math.min(1, k / .2) * (1 - .25 * k)), z + rr * Math.sin(a)]; };
  const c = new THREE.Color();
  for (let ring = 0; ring < rings; ring++) for (let s = 0; s < spokes; s++) {
    const a = at(ring, s), b = at(ring + 1, s), d = at(ring + 1, s + 1), e = at(ring, s + 1), tris = ring === 0 ? [[a, b, d]] : [[a, b, d], [a, d, e]];
    for (const t of tris) { out.push(...t[0], ...t[2], ...t[1]); const f = ((t[0][1] + t[1][1] + t[2][1]) / 3 - base) / height, g = .85 + .3 * rnd(ring * 3 + 1, s);
      c.setRGB((.03 + .025 * (1 - f)) * g, (.05 + .03 * (1 - f)) * g, (.028 + .012 * (1 - f)) * g); for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  geo.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(out.length / 3 * 2).fill(.5), 2));
  const m = kitMesh(geo); m.name = 'relief'; return m;
}
const PASTURE = 0x67784a, LIMESTONE = 0x9b9581;
// The island's outline from the region's coast, in the place's metres, smoothed: the 1:10m ring has a vertex every
// kilometre or so, which from a low aircraft would be a polygon.
function outline(place, box) {
  const ring = landRings().find(r => r.box[0] >= box[0] - .01 && r.box[2] <= box[2] + .01 && r.box[1] >= box[1] - .01 && r.box[3] <= box[3] + .01);
  if (!ring) return null;
  const pts = ring.points.slice(0, ring.points.at(-1)[0] === ring.points[0][0] && ring.points.at(-1)[1] === ring.points[0][1] ? -1 : undefined).map(([lon, lat]) => { const p = toLocal(place, {lat, lon}); return [p.x, p.z]; });
  return rounded(pts, Math.max(3, Math.round(240 / pts.length)));
}
const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };
// a point a share `k` of the way in from the outline toward the middle (for placing on an island of no fixed shape)
const inward = (poly, k) => { const c = poly.reduce((s, [x, z]) => [s[0] + x / poly.length, s[1] + z / poly.length], [0, 0]); return poly.map(([x, z]) => [c[0] + (x - c[0]) * (1 - k), c[1] + (z - c[1]) * (1 - k)]); };
const at = (place, lat, lon) => { const p = toLocal(place, {lat, lon}); return [p.x, p.z]; };

function batan(place, group, d, F, lights, trees, rnd) {
  const coast = outline(place, [121.9, 20.34, 122.05, 20.5]);
  if (!coast) return;
  // (Batan's low ground is the world's own sheet of country, which draws its beaches: what stands on it is laid here)
  const on = (x, z, m = 120) => within(coast, x, z) && within(coast, x + m, z) && within(coast, x - m, z) && within(coast, x, z + m) && within(coast, x, z - m);
  // Mount Iraya, a cone at the north end; the hills of the south (Matarem); laid as far relief that stands on the island
  const iraya = at(place, 20.468, 121.993), south = at(place, 20.40, 121.965);
  const basco_ = at(place, 20.448, 121.969), clear = [[basco_[0], basco_[1], 1100], [...at(place, 20.4515, 121.980), 900]];
  for (const [p, r, h, sd] of [[iraya, 3800, 1009, 41], [south, 3200, 460, 42], [[south[0] + 1200, south[1] + 3800], 2300, 330, 43]]) group.add(cone(coast, p[0], p[1], r, h, sd, 3.02, clear));
  // Basco: the plaza and church, the streets of stone and concrete houses, the harbour's pier and the lighthouse on the hill
  const basco = at(place, 20.448, 121.969);
  // (the town's streets are laid only where the whole of a street is on the island)
  houses(fast(d, F), basco[0] + 380, basco[1] + 60, 900, 700, {yaw: .3, seed: 7, block: 52, fill: .8, keep: (x, z) => on(x, z, 160) && Math.hypot(x - iraya[0], z - iraya[1]) > 2600, ragged: 160, floors: [1, 2], lights});
  d.in(basco[0], basco[1], .3, () => { d.plate(0, 0, 70, 50, P.kerb, .06); d.shed(0, -45, 40, 16, 8, {wall: rgb(0xb7ad97, .7, .55), roof: rgb(0x5f4f3d, .6, .6), plant: false, seed: 3}); d.box(-24, -45, 6, 6, 18, rgb(0xb7ad97, .7, .55)); d.claim(0, -20, 90, 100); });
  const pier = at(place, 20.4505, 121.9625);
  d.run(pier[0], pier[1], pier[0] - 160, pier[1] - 40, 14, 2.4, P.concrete, .4);
  const naidi = at(place, 20.4555, 121.9655);
  d.in(naidi[0], naidi[1], 0, () => { d.plate(0, 0, 50, 50, P.lawn, .05); d.cyl(0, 0, 3.5, 20, P.white); d.cyl(0, 0, 2, 3, P.glass, 20); d.cone(0, 0, 2.6, 2, P.red, 23); d.claim(0, 0, 50, 50); });
  lights.lamp(naidi[0], naidi[1], 'white', 2.2, 22);
  // the airport: runway 07/25 north-east of the town, its apron and terminal on the side toward the town
  const field = at(place, 20.4515, 121.980);
  d.in(field[0], field[1], (90 - 72) * Math.PI / 180, () => {
    d.plate(0, 0, 1400, 120, rgb(0x6b7c4c, .3, .5), .04); d.plate(0, 0, 1250, 30, P.tarmac, .06); d.runway(-625, 625, 0, 30, {surface: P.tarmac, numbers: ['07', '25'], seed: 9});
    d.plate(100, -70, 160, 60, P.concrete, .065); d.plate(100, -36, 20, 40, P.concrete, .065); d.shed(100, -115, 60, 18, 6, {style: 'flat', seed: 2}); d.tower(160, -112, 12); d.claim(0, 0, 1420, 130);
    for (let u = -620; u <= 620; u += 60) for (const s of [-1, 1]) { const [x, z] = d.where(u, s * 17); lights.lamp(x, z, 'white', .8, .5); }
  });
  // the coast road south to Mahatao and Ivana, their villages
  const mahatao = at(place, 20.416, 121.950), ivana = at(place, 20.372, 121.918);
  d.road([basco, at(place, 20.43, 121.957), mahatao, at(place, 20.39, 121.93), ivana], 7); d.road([basco, at(place, 20.455, 121.976), field], 6);
  for (const [p, s] of [[mahatao, 11], [ivana, 12]]) if (on(...p, 60)) houses(fast(d, F), p[0], p[1], 500, 350, {seed: s, block: 46, fill: .7, keep: (x, z) => on(x, z, 30), ragged: 120, floors: [1, 2], lights});
  // pasture and small fields between stone walls on the lower slopes, groves in the gullies
  for (let k = 0; k < 900; k++) { const x = -6000 + 12000 * rnd(), z = -8000 + 16000 * rnd(); if (!on(x, z, 80) || Math.hypot(x - iraya[0], z - iraya[1]) < 2400 || d.taken(x, z, 20)) continue;
    if (rnd() < .45) F.plate(x, z, 60 + 60 * rnd(), 40 + 40 * rnd(), [rgb(0x667a46, .3, .5), rgb(0x76784e, .35, .55), rgb(0x56693f, .3, .5)][k % 3], .045, rnd() * 3);
    else for (let q = 0; q < 6; q++) trees.push({x: x + (rnd() - .5) * 60, z: z + (rnd() - .5) * 60, y: 3.02, r: 3 + 2 * rnd(), palm: rnd() < .2}); }
}

function itbayat(place, group, d, F, lights, trees, rnd) {
  const coast = outline(place, [121.78, 20.68, 121.89, 20.85]);
  if (!coast) return;
  // a plateau of raised coral: cliffs straight up from the water all round, pasture and fields on top
  const top = 42;
  land(group, coast, {h: top, color: LIMESTONE, kind: 'rock', edge: 'wall'});
  land(group, inward(coast, .06), {h: top + .05, color: 0x5f6c48, kind: 'scrub', edge: 'none'});
  const on = (x, z, m = 100) => within(coast, x, z) && within(coast, x + m, z) && within(coast, x - m, z) && within(coast, x, z + m) && within(coast, x, z - m);
  const mayan = at(place, 20.781, 121.841);
  houses(fast(d, F), mayan[0], mayan[1], 700, 600, {seed: 21, block: 48, fill: .72, keep: (x, z) => on(x, z, 200), ragged: 130, floors: [1, 2], lights});
  d.in(mayan[0], mayan[1], 0, () => { d.plate(0, 0, 50, 40, P.kerb, .06); d.shed(0, -36, 34, 14, 7, {wall: rgb(0xb7ad97, .7, .55), roof: rgb(0x8c5a4a, .6, .62), plant: false, seed: 5}); d.claim(0, -20, 60, 80); });
  const strip = at(place, 20.7215, 121.8095);
  if (on(...strip, 300)) d.in(strip[0], strip[1], (90 - 50) * Math.PI / 180, () => { d.plate(0, 0, 1000, 26, P.tarmac, .06); d.runway(-480, 480, 0, 24, {surface: P.tarmac, numbers: ['05', '23'], seed: 4}); d.shed(0, -40, 30, 12, 5, {style: 'flat', seed: 6}); d.claim(0, 0, 1020, 60); });
  d.road([mayan, strip], 6); d.road([mayan, at(place, 20.81, 121.85)], 5);
  for (let k = 0; k < 1400; k++) { const x = -6000 + 12000 * rnd(), z = -9000 + 18000 * rnd(); if (!on(x, z, 150) || d.taken(x, z, 20)) continue;
    if (rnd() < .6) F.plate(x, z, 70 + 70 * rnd(), 40 + 40 * rnd(), [rgb(0x6d7d4a, .3, .5), rgb(0x7f7f52, .35, .55), rgb(0x5d7044, .3, .5)][k % 3], .16, rnd() * 3);
    else for (let q = 0; q < 5; q++) trees.push({x: x + (rnd() - .5) * 50, z: z + (rnd() - .5) * 50, y: top + .05, r: 2.5 + 2 * rnd(), palm: false}); }
  return top;
}

function mavulis(place, group, d, lights) {
  const coast = outline(place, [121.94, 21.10, 121.96, 21.13]);
  if (!coast) return;
  const top = 36;
  land(group, coast, {h: top, color: 0x7d7a68, kind: 'rock', edge: 'wall'});
  land(group, inward(coast, .08), {h: top + .05, color: 0x66704c, kind: 'scrub', edge: 'none'});
  // the light and the detachment's huts on the summit
  d.in(0, 0, 0, () => { d.cyl(0, 0, 2.5, 14, P.white); d.cone(0, 0, 2, 2, P.red, 14); for (let i = 0; i < 3; i++) d.shed(30 + i * 14, 20, 10, 6, 3, {roof: P.roofBlue, plant: false, seed: i}); d.pole(-20, 10, .15, 18, P.galv); d.claim(0, 0, 80, 60); });
  lights.lamp(0, 0, 'white', 2.4, 16);
  return top;
}

// `place` is its entry in country-places.js islandPlaces(); `world` the exercise (the sun's hour for the lamps).
export function buildIslandScene(place, world = null) {
  const group = new THREE.Group(), d = draft(), F = bulk(1 << 15), lights = lightsOf(), trees = [], rnd = random('island/' + place.island);
  group.name = place.key;
  const y = place.island === 'BATAN' ? (batan(place, group, d, F, lights, trees, rnd), 3.02) : place.island === 'ITBAYAT' ? itbayat(place, group, d, F, lights, trees, rnd) : mavulis(place, group, d, lights);
  finishGround(group, 0);
  d.build(group, y || 3.06);
  const fields = F.mesh('fields'); fields.position.y = y || 3.06; group.add(fields);
  if (trees.length) group.add(groveMesh(trees));
  const night = {value: 0}, lit = lightMesh(lights, night); lit.position.y = y || 3.06; group.add(lit);
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  const animate = t => { group.userData.animate?.(t); const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (3 - sun) / 9)); night.value = k * k * (3 - 2 * k); };
  animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [], animate,
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial) o.material.dispose(); }); }};
}

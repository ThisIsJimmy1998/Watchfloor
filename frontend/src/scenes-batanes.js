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
// Drawn only where the survey cannot be (no files, or a page from a folder), save Mavulis.
// Fill: every building, street and road, the hills' shapes and the plateau's height, the strips' exact places.
import {siteDetail} from './site-detail.js';
import parish from './batanes-works-parish.js';
import keeper from './batanes-works-keeper.js';
import {islandStation} from './island-station.js';
import {localStreets} from './local-streets.js';
import {sequenceLights} from './airfield-lighting.js';
import * as THREE from 'three';
import {streetGlow} from './street-light.js';
import {land, rounded, random, finishGround} from './target-ground.js';
import {draft, hash} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {fieldLeaves} from './scenes-blue.js';
import {woodland, detailedTreeMesh} from './airfield-foliage.js';
import {village, villageFinish, beacon, wharf, localAirport, plaza} from './island-town.js';
import {serviceFleet} from './airfield-vehicles.js';
import {weatheredWorks} from './surface-finish.js';
import {landRings} from './region.js';
import {toLocal} from './world-frame.js';
import {sunElevation} from './geo.js';
import {headlands, islandRelief, coastalCliffs, coverRim, batanHeight, plateauHeight, cragHeight} from './island-relief.js';
import {lightsOf, lightMesh, groveMesh, bulk, fast} from './scenes-hainan.js';

// The island's outline from the region's coast, in the place's metres, smoothed: the 1:10m ring has a vertex every
// kilometre or so, which from a low aircraft would be a polygon.
function outline(place, box) {
  const ring = landRings().find(r => r.box[0] >= box[0] - .01 && r.box[2] <= box[2] + .01 && r.box[1] >= box[1] - .01 && r.box[3] <= box[3] + .01);
  if (!ring) return null;
  const pts = ring.points.slice(0, ring.points.at(-1)[0] === ring.points[0][0] && ring.points.at(-1)[1] === ring.points[0][1] ? -1 : undefined).map(([lon, lat]) => { const p = toLocal(place, {lat, lon}); return [p.x, p.z]; });
  const small = place.island === 'MAVULIS';
  return headlands(rounded(pts, Math.max(3, Math.round((small ? 240 : 690) / pts.length))), small ? 31 : 145);
}
const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };

const at = (place, lat, lon) => { const p = toLocal(place, {lat, lon}); return [p.x, p.z]; };

// Match the beacon's rotated doorway and the radius of its tapered shaft.
function keeperSteps(group,x,y,z,height) {
  const r = height*.17, yaw = .26;
  siteDetail(group,'Keeper entrance',keeper,[[x+r*Math.sin(yaw),y,z+r*Math.cos(yaw),yaw]]);
}

function batan(place, group, d, F, lights, trees, rnd, routes) {
  const coast = outline(place, [121.9, 20.34, 122.05, 20.5]);
  if (!coast) return;
  land(group, coast, {h: 2.14, color: 0x596c43, kind: 'scrub', edge: 'beach'});
  const on = (x, z, m = 120) => within(coast, x, z) && within(coast, x + m, z) && within(coast, x - m, z) && within(coast, x, z + m) && within(coast, x, z - m);
  const basco = at(place, 20.448, 121.969), field = at(place, 20.4515, 121.980);
  const mahatao = at(place, 20.416, 121.950), ivana = [-4800, 8490];
  const road = [basco, [-340, 1100], [-1260, 2450], mahatao, [-3110, 4980], [-4310, 6520], [-4680, 7390], ivana];
  const clear = [[325, 35, 935], [...field, 760], [...mahatao, 460], [...ivana, 420], [-185, -845, 174]];
  group.add(islandRelief(coast, {step: 35, base: 3.015, height: batanHeight, clear, roads: [road]}));
  // Lay the civic buildings, roads and strip first. The houses defer to their footprints.
  const town = fast(d, F);
  localAirport(d, lights, field, false);
  plaza(d, lights, basco, .3);
  siteDetail(group,'Island parish masonry',parish,[[basco[0],3.02,basco[1],.3]]);
  avenue(d, basco, .3, trees, 3.02);
  wharf(d, lights);
  beacon(d, lights, -185, -845, 20);
  keeperSteps(group,-185,3.02,-845,20);
  d.road(road, 6.3);
  const approach = [basco, [485, -290], [525, -410], [865, -482], [1100, -517]];
  d.road(approach, 6);
  routes.road(road, {height:3.07, width:6.3, seed:613, period:51});
  routes.road(approach, {height:3.07, width:6, seed:614, period:27, speed:6, spacing:74});
  village(town, lights, [265, 112], 17, 17, .3, 7, on, trees, 3.02);
  for (const [p, s] of [[mahatao, 11], [ivana, 12]]) village(town, lights, p, 8, 7, -.28, s, on, trees, 3.02);
  plantTowns(d, trees, rnd, clear, on, 3.02);
  return 3.02;
}

function avenue(d, centre, yaw, trees, ground) {
  d.in(...centre, yaw, () => {
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
      const [x, z] = d.where(side * (i % 2 ? 30 : 16), -10 + i * 8);
      trees.push({x, z, y: ground + .32, r: 3.8, near: true, palm: i % 2 === 0});
    }
  });
}

// Shelter belts and fruit trees grouped on the level ground around each town.
function plantTowns(d, trees, rnd, clear, on, ground) {
  for (const [x, z, r] of clear) for (let i = 0; i < r * .17; i++) {
    const a = 6.283 * rnd(), radius = (r - 38) * Math.sqrt(rnd());
    const cx = x + radius * Math.cos(a), cz = z + radius * Math.sin(a);
    if (!on(cx, cz, 106) || d.taken(cx, cz, 20)) continue;
    for (let j = 0; j < 6; j++) {
      const u = cx + (rnd() - .5) * 35, v = cz + (rnd() - .5) * 35;
      if (!d.taken(u, v, 5)) trees.push({x: u, z: v, y: ground, r: 2.2 + 3.1 * rnd(), palm: rnd() < .21});
    }
  }
}

// The low view through the village has open trunks, crooked branches
// and leaf sprays. Keep a small solid core for each broadleaf so that
// it still has a silhouette when the details drop below a pixel.
function townCanopy(group, trees, leaves) {
  const cores = [], districts = new Map();
  for (const t of trees) {
    if (!t.palm) cores.push({...t, y: t.y + t.r * .37, r: t.r * .55, near: t.r > 4.45});
    // Separate the three towns on Batan. Keep only the trees in the
    // visible settlement in the expensive near pass.
    const cluster = Math.floor((t.z + 1600) / 3600);
    const key = cluster * 2 + Number(!!t.palm);
    if (!districts.has(key)) districts.set(key, []);
    districts.get(key).push(t);
  }
  if (cores.length) {
    const base = groveMesh(cores);
    base.material = leaves;
    group.add(base);
  }
  const transform = new THREE.Matrix4(), size = new THREE.Vector3(), tint = new THREE.Color();
  for (const list of districts.values()) {
    const palm = list[0].palm;
    const tree = detailedTreeMesh(palm, leaves, list.length);
    tree.name = palm ? 'village palms' : 'village trees';
    tree.receiveShadow = tree.castShadow = true;
    list.forEach(({x, y, z, r}, i) => {
      const radius = palm ? 7.7 + r * .83 : r;
      transform.makeRotationY(6.283 * hash(x, z));
      size.set(.83 + .27 * hash(i, z), .77 + .44 * hash(x, i), .9 + .18 * hash(i, 4913));
      transform.scale(size.multiplyScalar(radius));
      tree.setMatrixAt(i, transform.setPosition(x, y, z));
      const light = .76 + .43 * hash(i, 21), hue = .33 * (hash(z, 108) - .5);
      tree.setColorAt(i, tint.setRGB(light + hue, light, light - .38 * hue));
    });
    tree.computeBoundingSphere();
    const {center, radius} = tree.boundingSphere;
    const lod = new THREE.LOD();
    lod.position.copy(center);
    tree.position.copy(center).negate();
    lod.addLevel(tree, 0);
    // Seeking back to this position must restore the same canopy,
    // whether the previous view approached from the town or from sea.
    lod.addLevel(new THREE.Group(), radius + (palm ? 6100 : 3860));
    group.add(lod);
  }
}

// Plant in the valleys and the darker parts of the hills, away from
// graded strips and streets. Barycentric positions sit on the triangles
// the camera actually sees, even on Iraya's steep flank.
function windbreaks(group, key, rnd, leaves, plantings) {
  const geometry = group.getObjectByName('relief')?.geometry;
  if (!geometry) return;
  const {position: p, normal, color} = geometry.attributes;
  const indices = geometry.index.array, pockets = new Map();
  const small = key === 'MAVULIS', base = {MAVULIS: 36, BATAN: 3, ITBAYAT: 42}[key];
  const target = small ? 1400 : key === 'ITBAYAT' ? 11300 : 17300;
  let total = 0;
  // Sample faces without replacement. A regular stride across this mesh
  // can put a visible row of shrubs down an otherwise irregular hillside.
  const count = indices.length / 3;
  const pool = Uint32Array.from({length: count}, (_, i) => i);
  for (let n = count; n && total < target; n--) {
    const slot = Math.floor(rnd() * n);
    const at = 3 * pool[slot];
    pool[slot] = pool[n - 1];
    const a = indices[at], b = indices[at + 1], c = indices[at + 2];
    const x = p.getX(a), z = p.getZ(a);
    if (Math.min(p.getY(a), p.getY(b), p.getY(c)) <= base + .52 || normal.getY(a) < .68) continue;
    const green = color.getX(a);
    if (green > .102 || (green > .073 && rnd() < .8)) continue;
    const k = small ? 0 : Math.floor((z + 2000) / 4500);
    if (!pockets.has(k)) pockets.set(k, []);
    const high = Math.max(0, 1 - (p.getY(a) - base) / 1300);
    const r = (small ? 1.27 : 4.51) * (.7 + .85 * rnd()) * high;
    const thicket = small ? 1 : 4 + Math.floor(rnd() * 8);
    for (let j = 0; j < thicket; j++) {
      let u = rnd(), v = rnd();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const w = 1 - u - v, size = r * (.7 + .61 * rnd());
      const y = w * p.getY(a) + u * p.getY(b) + v * p.getY(c);
      pockets.get(k).push([w * x + u * p.getX(b) + v * p.getX(c), y + size * .19,
        w * z + u * p.getZ(b) + v * p.getZ(c), size]);
      total++;
    }
  }
  if (small && pockets.has(0)) {
    // Low growth follows the cuts outside the wall and the flattened
    // ledge. Keep the service path and the access to the light clear.
    const brush = pockets.get(0);
    brush.push(...plantings);
    for (let i = 0; i < 48; i++) {
      const a = rnd()*6.283, r = 48 + rnd()*23;
      const x = 20 + r*Math.cos(a), z = 10 + r*Math.sin(a);
      if (z > -10 && z < 37 && x > -7 && x < 70) continue;
      for (let j = 0; j < 7; j++) {
        const radius = .43 + .89*rnd();
        brush.push([x+9*(rnd()-.5),36+.17*radius,z+4.3*(rnd()-.5),radius]);
      }
    }
  }
  woodland(group, pockets.values(), leaves);
}

function itbayat(place, group, d, F, lights, trees, rnd, routes) {
  const coast = outline(place, [121.78, 20.68, 121.89, 20.85]);
  if (!coast) return;
  // a plateau of raised coral: cliffs straight up from the water all round, pasture and fields on top
  const top = 42;
  land(group, coast, {h: top - .9, color: 0x657443, kind: 'scrub', edge: 'wall'});
  const on = (x, z, m = 100) => within(coast, x, z) && within(coast, x + m, z) && within(coast, x - m, z) && within(coast, x, z + m) && within(coast, x, z - m);
  group.add(coastalCliffs(coast, top - .9));
  const mayan = at(place, 20.781, 121.841);
  plaza(d, lights, mayan, 0);
  siteDetail(group,'Island parish masonry',parish,[[mayan[0],top,mayan[1],0]]);
  avenue(d, mayan, 0, trees, top);
  const strip = at(place, 20.7215, 121.8095);
  localAirport(d, lights, strip, true);
  const road = [[strip[0] - 131, strip[1] - 69], [-2350, 3880], [-1350, 3000], [-1125, 2090], [-120, 1360], mayan, at(place, 20.81, 121.85)];
  const clear = [[...mayan, 725], [...strip, 635]];
  group.add(islandRelief(coast, {step: 43, base: top - .008, height: plateauHeight, clear, roads: [road]}));
  d.road(road, 6);
  routes.road(road,{height:top+.05,width:6,seed:913,period:79,speed:6.75});
  village(fast(d, F), lights, mayan, 12, 12, 0, 21, on, trees, top);
  plantTowns(d, trees, rnd, clear, on, top);
  return top;
}

function mavulis(place, group, d, lights, routes, plantings) {
  const coast = outline(place, [121.94, 21.10, 121.96, 21.13]);
  if (!coast) return;
  const top = 36;
  land(group, coast, {h: top - .88, color: 0x5c7041, kind: 'scrub', edge: 'wall'});
  group.add(coastalCliffs(coast, top - .88, .36));
  group.add(islandRelief(coast, {step: 6, base: top - .012, height: cragHeight, clear: [[20, 10, 80]], scale: .17}));
  beacon(d, lights, 0, 0, 14);
  keeperSteps(group,0,top,0,14);
  islandStation(d, lights, routes, plantings);
  return top;
}

// `place` is its entry in country-places.js islandPlaces(); `world` the exercise (the sun's hour for the lamps).
export function buildIslandScene(place, world = null) {
  const group = new THREE.Group(), d = draft(), F = bulk(1 << 15), lights = lightsOf(), trees = [], rnd = random('island/' + place.island);
  group.name = place.key;
  const routes = localStreets(), plantings = [];
  const y = place.island === 'BATAN' ? batan(place, group, d, F, lights, trees, rnd, routes) : place.island === 'ITBAYAT' ? itbayat(place, group, d, F, lights, trees, rnd, routes) : mavulis(place, group, d, lights, routes, plantings);
  finishGround(group, 0);
  // Keep the regional plain (and its ponds) out of this island's relief.
  // Only blend the coasts locally, leaving neighbouring islands alone.
  const ground = group.userData.ground;
  ground.island = true;
  // Batan and Itbayat are surveyed to ten metres: where the survey is drawn it draws them, their real relief, coast, town
  // and strip (world-ground.js). Mavulis is not, and keeps what stands on it here.
  ground.yields = place.island !== 'MAVULIS';
  ground.coastReach = 800;
  if (ground.lands[0]?.edge === 'wall') coverRim(ground.lands[0].mesh);
  const works = d.build(group, y || 3.06);
  works.children[0].material = weatheredWorks();
  serviceFleet(group, d, y || 3.06);
  if (F.count) {
    const fields = F.mesh('village');
    fields.material = villageFinish(); fields.position.y = y || 3.06;
    group.add(fields);
  }
  const leaves = fieldLeaves(paintMaterial({roughness: .9, side: THREE.DoubleSide}));
  townCanopy(group, trees, leaves);
  windbreaks(group, place.island, rnd, leaves, plantings);
  const night = {value: 0}, lit = lightMesh(lights, night);
  const spill = streetGlow(group,lights,night,y || 3.06,{scale:1.23}); lit.position.y = y || 3.06; group.add(lit);
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  const tick=lights.pulses?.length ? sequenceLights(lit.getObjectByName('country lights'),lights) : null;
  const activity = routes.build(group);
  function animate(t, observed) {
    tick?.(t);
    group.userData.animate?.(t);
    activity.update(t, observed);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000);
    const k = Math.max(0, Math.min(1, (3 - sun) / 9));
    night.value = k * k * (3 - 2 * k);
    spill.prepare();
  }
  animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [], animate,
    dispose() { activity.dispose(); spill.dispose(); group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial) o.material.dispose(); }); }};
}

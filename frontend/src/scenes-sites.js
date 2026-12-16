// The air-defence batteries and the laser dazzling sites of the Threat panel, standing in the world (country-places.js
// threatPlaces) with a few kilometres of the country that is really there in kind. They are no requirement: no
// worksheet asks about them and they hold no evidence. What each is doing is the watch's (game.js siteState, read
// through the place's `stateAt`): a battery's launchers stand erected as many as its readiness says and lie in the
// travelling position otherwise, its engagement radar turns to the aircraft it tracks and scans its sector when there is
// none, its acquisition radar turns all the time; a laser site's domes turn to the satellite it tracks and park with none,
// and its beam is on only while it dazzles a pass. site-viewer.js shows the same sites, closer, in its own viewer.
//
// From knowledge: what an HQ-9B battery is made of and the sizes of its vehicles (an 8x8 launcher about 11 m long
// raising four canisters at the rear; a phased-array engagement radar on its own truck; a rotating acquisition radar on
// a 6x6), an S-400 battery's radar on its tall mast; the kind of country at each place (Wenchang: coconut groves and
// fish ponds on a low coast, the launch site's two pads and the tall assembly building; Zhanjiang: paddy and ponds round
// a harbour with the navy's piers; Xuwen: the red soil and pineapple fields of the Leizhou peninsula; Shantou: the town's
// edge, ponds and fields). Fill: the layout of every site, every building and road, the distances to the landmarks, and
// where each site stands (the panel's places are notional; country-places.js says where each was moved to be on land).
//
// x is east, z is south, in metres from the site's point; the region's ground is y = 3.02 (the world's sheet).
import * as THREE from 'three';
import {kit, kitMesh, tone, look} from './target-core.js';
import {random} from './target-ground.js';
import {draft, hash, P} from './target-works.js';
import {shipModel} from './target-ships.js';
import {regionAt, landAt as regionLand, landRings, lakeRings} from './region.js';
import {toGeo} from './world-frame.js';
import {sunElevation} from './geo.js';
import {houses, lightsOf, lightMesh, fleetMesh, groveMesh, bulk, fast} from './scenes-hainan.js';

// The region's landAt, cut down to the band of latitude about one place: the same rings and the same east-going ray,
// but only the edges that cross the band (the mainland's ring is tens of thousands of points, nearly all far away).
// The same answer as region.js's at every point within the band; outside it, region.js's own.
const bands = new Map();
function bandOf(lat0, half = .06) {
  const key = lat0.toFixed(3);
  if (!bands.has(key)) {
    const lo = lat0 - half, hi = lat0 + half, cut = rings => rings.filter(r => r.box[1] <= hi && r.box[3] >= lo).map(({points, box}) => {
      const e = []; for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if (Math.max(ay, by) >= lo && Math.min(ay, by) <= hi) e.push(ax, ay, bx, by); }
      return {e, box}; });
    bands.set(key, {lo, hi, land: cut(landRings()), lakes: cut(lakeRings())});
  }
  return bands.get(key);
}
const inBand = (rings, lat, lon) => {
  for (const {e, box} of rings) {
    if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3]) continue;
    let odd = false; for (let i = 0; i < e.length; i += 4) { const ax = e[i], ay = e[i + 1], bx = e[i + 2], by = e[i + 3]; if ((ay > lat) !== (by > lat) && lon < ax + (bx - ax) * (lat - ay) / (by - ay)) odd = !odd; }
    if (odd) return true;
  }
  return false;
};
let band = null;
const landAt = (lat, lon) => band && lat >= band.lo && lat <= band.hi ? inBand(band.land, lat, lon) && !inBand(band.lakes, lat, lon) : regionLand(lat, lon);

const RAD = Math.PI / 180, Y = 3.02;
const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);
const OLIVE = rgb(0x697658, .92, .6), OLIVE2 = rgb(0x4c5946, .92, .6), CANISTER = rgb(0x6d7a52, .95, .6), ARRAY = rgb(0x3d463a, .95, .62), EARTH = rgb(0x7a6e52, .45, .52);
const GRAVEL = rgb(0x8d826e, .35, .55), TURF = rgb(0x5f6b48, .3, .5), WATER = rgb(0x4f6a66, .05, .42), DIKE = rgb(0x9a9078, .35, .55), REDSOIL = rgb(0x9a5a3a, .4, .58), PINEAPPLE = rgb(0x5a6e48, .4, .5);
const PADDY = [rgb(0x728947, .3, .5), rgb(0x9c9d53, .3, .5), rgb(0x547153, .15, .46), rgb(0x7f7a52, .4, .55)];
const pure = parts => { const k = kit(); parts(k); return k.geometry(); };

// ---- Moving parts, each its own small mesh, built once and shared.
let SHAPES = null;
function shapes() {
  if (SHAPES) return SHAPES;
  // a launcher's canister pack: four tubes side by side and two high, 7 m long, hinged at its rear end (the origin), lying toward +x
  const pack = pure(k => { for (const y of [.45, 1.35]) for (const z of [-.45, .45]) k.part(new THREE.CylinderGeometry(.42, .42, 7, 10).rotateZ(Math.PI / 2), CANISTER, new THREE.Matrix4().makeTranslation(3.5, y, z)); k.box(3.5, 0, 7, 2, .2, OLIVE2, -.1); k.box(.3, 0, .6, 2.1, 1.9, OLIVE2); });
  // the engagement radar's head: a flat array leaning back on its turntable, facing +x
  const head = pure(k => { k.cyl(0, 0, 1.2, .5, OLIVE2); k.part(new THREE.BoxGeometry(.5, 4.2, 6), ARRAY, new THREE.Matrix4().makeRotationZ(.35).setPosition(.4, 2.6, 0)); k.box(-1.2, 0, 1.6, 2.2, 1.4, OLIVE, .5); });
  // the acquisition radar: a tall narrow planar antenna on its turntable
  const search = pure(k => { k.cyl(0, 0, .6, .4, OLIVE2); k.box(0, 0, .5, 7.5, 2.2, ARRAY, .6); k.box(-.6, 0, .9, 1, 1, OLIVE, .4); });
  // the laser's slit dome (the slit toward +x) and its tracker's dome
  const dome = pure(k => { k.part(new THREE.SphereGeometry(5.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), rgb(0xebeae2, .95, .55)); k.box(3.2, 0, 4.6, 1.6, 4.4, rgb(0x10171c, .9, .5), 1.4); });
  const tracker = pure(k => { k.part(new THREE.SphereGeometry(2.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), rgb(0xd6dad6, .95, .55)); k.box(1.7, 0, 2, .8, 2, rgb(0x10171c, .9, .5), .8); });
  return SHAPES = {pack, head, search, dome, tracker};
}

// ---- An HQ-9B battery (or an S-400, with its engagement radar on a tall mast) about the frame in force, facing +z.
// Returns the moving parts, placed: four canister packs, the engagement head and the acquisition antenna.
function sam(d, group, {s400 = false, seed = 1} = {}) {
  const S = shapes(), parts = {packs: [], head: null, search: null};
  const at = (mesh, x, y, z, yaw = 0) => { mesh.position.set(x, Y + y, z); mesh.rotation.y = yaw; group.add(mesh); return mesh; };
  // (the site is mown grass inside its fence, hardstanding only where the vehicles stand and drive)
  d.plate(0, 0, 380, 320, TURF, .035); d.plate(0, 0, 110, 90, GRAVEL, .04); d.road([[0, 160], [0, 600]], 6, P.gravel);
  d.fence([[-190, -160], [190, -160], [190, 160], [10, 160]], 2.6); d.fence([[-10, 160], [-190, 160], [-190, -160]], 2.6); d.box(-14, 166, 3, 3, 2.8, P.cream);
  // the wheel tracks: a loop round the radar and a spoke out to each launcher
  const loop = Array.from({length: 25}, (_, i) => [Math.cos(i / 24 * 2 * Math.PI) * 40, Math.sin(i / 24 * 2 * Math.PI) * 30]);
  d.road(loop, 4, rgb(0x8a8270, .35, .55), .05);
  // the launchers round the radar, each in its earth revetment open toward the hub, its pack hinged over the rear axle
  const spots = [[-110, 80], [110, 80], [-130, -70], [130, -70]];
  spots.forEach(([x, z], i) => {
    const toHub = Math.atan2(z, -x), yaw = toHub + Math.PI;                    // its cab away from the hub, its pack's hinge toward it
    d.road([[x * .3, z * .3], [x, z]], 4, rgb(0x8a8270, .35, .55), .05);
    d.in(x, z, yaw, () => {
      d.plate(0, 0, 22, 12, P.concrete, .05);
      d.berm(-16, -9, 16, -9, {base: 6, h: 3.2, seed: seed + i, paintOf: EARTH}); d.berm(-16, 9, 16, 9, {base: 6, h: 3.2, seed: seed + i + 5, paintOf: EARTH}); d.berm(-18, -9, -18, 9, {base: 6, h: 3.2, seed: seed + i + 9, paintOf: EARTH});
      // the 8x8: chassis, cab forward, the flat bed the pack lies on, eight wheels
      d.box(0, 0, 11, 2.9, .9, OLIVE, .8); d.box(4.4, 0, 2.2, 2.8, 2, OLIVE, 1.2); d.box(4.9, 0, .5, 2.4, .8, P.glass, 2.2);
      for (const u of [-4, -2.3, 1.3, 3]) for (const v of [-1.3, 1.3]) d.lie(u, v, .58, .5, P.rubber, .58, Math.PI / 2);
      const [px, pz] = d.where(-4.6, 0);
      const pk = at(new THREE.Mesh(S.pack, kitMesh(S.pack).material), px, 2.2, pz, yaw); pk.name = 'canister pack'; parts.packs.push(pk);
    });
  });
  // the engagement radar's truck at the hub, its head on the bed; the acquisition radar's 6x6 forward of it
  d.box(0, 0, 10, 2.8, 1.8, OLIVE, .6); for (const u of [-3.5, -1.8, 1.8, 3.5]) for (const v of [-1.3, 1.3]) d.lie(u, v, .55, .45, P.rubber, .55, Math.PI / 2);
  if (s400) { for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) d.pole(14 + a, 0 + b, .25, 24, P.galv); for (let y = 3; y < 24; y += 3) d.box(14, 0, 4.2, 4.2, .15, P.galv, y); d.box(14, 0, 5, 5, .4, OLIVE2, 24); }
  parts.head = at(new THREE.Mesh(S.head, kitMesh(S.head).material), s400 ? 14 : -1, s400 ? 24.4 : 2.4, 0, 0);
  d.box(0, 70, 8, 2.6, 1.6, OLIVE, .6); for (const u of [-2.8, 0, 2.8]) for (const v of [-1.2, 1.2]) d.lie(u, 70 + v, .5, .4, P.rubber, .5, Math.PI / 2);
  d.pole(1, 70, .3, 6, P.galv);
  parts.search = at(new THREE.Mesh(S.search, kitMesh(S.search).material), 1, 8, 70, 0);
  // the command post, the generators, the crew's tents and lorries, the cables
  for (const [x, z] of [[60, -120], [75, -120]]) { d.box(x, z, 8, 2.5, 2.8, OLIVE, .8); d.box(x + 4.5, z, 1.8, 2.4, 1.8, OLIVE, .8); }
  for (const x of [-60, -48]) { d.box(x, -125, 5, 2.4, 2, OLIVE2, .4); }
  for (let i = 0; i < 4; i++) { d.box(-140 + i * 14, -130, 10, 6, 2.4, rgb(0x6f7558, .7, .55)); d.taper(-140 + i * 14, -130, 10.4, 6.4, 1.2, rgb(0x6f7558, .7, .55), 2.4, 0, .9, 0); }
  for (const [x, z] of spots) d.line(0, 0, x * .9, z * .9, .15, P.cable, .07);
  d.claim(0, 0, 400, 340);
  return parts;
}

// ---- A laser dazzling site: the operations building with the beam director's slit dome on its roof, the tracker's dome
// on its pier, the cooling plant and its tanks, the power containers, the fence. Returns the domes and the beam.
function laser(d, group) {
  const S = shapes();
  d.plate(0, 0, 220, 170, TURF, .035); d.plate(0, 0, 80, 56, GRAVEL, .04); d.plate(37, -30, 16, 16, GRAVEL, .04); d.road([[0, 85], [0, 600]], 7);
  d.fence([[-110, -85], [110, -85], [110, 85], [8, 85]], 2.6); d.fence([[-8, 85], [-110, 85], [-110, -85]], 2.6); d.box(-14, 90, 3, 3, 2.8, P.cream);
  // the operations building: precast walls on a plinth, a flat roof, the dome's drum on it
  d.box(0, 0, 44, 24, 9, rgb(0xb8b3a1, .7, .55)); d.plate(0, 0, 43.4, 23.4, P.roofFlat, 9.03); d.box(-8, 0, 12, 12, 3, rgb(0xb8b3a1, .7, .55), 9);
  for (let x = -18; x <= 18; x += 6) d.box(x, 12.1, 3, .2, 1.4, P.glass, 4);
  // the tracker's pier, the cooling plant (chillers in a row, two tanks), power containers, the cable tray
  d.cyl(34, -30, 2.6, 6, rgb(0xb8b3a1, .7, .55));
  for (let i = 0; i < 4; i++) { d.box(-50 + i * 7, -34, 5, 3, 2.4, P.galv); for (let f = 0; f < 2; f++) d.cyl(-51.2 + i * 7 + f * 2.4, -34, .9, .3, P.dark, 2.4); }
  for (const x of [-60, -50]) d.cyl(x, 26, 3.2, 8, P.tank);
  for (const x of [40, 54]) { d.box(x, 30, 12, 2.5, 2.6, P.white); d.box(x - 4, 31.3, 1.2, .1, 1.5, P.dark, .6); }
  d.run(22, 0, 34, -26, .5, .5, P.galv, 1.2); d.run(-22, -10, -40, -30, .5, .5, P.galv, 1.2);
  d.carPark(-70, 60, 10, 1, {seed: 3, fill: .5});
  d.claim(0, 0, 230, 180);
  const dome = new THREE.Mesh(S.dome, kitMesh(S.dome).material); dome.position.set(-8, Y + 12, 0); group.add(dome);
  const tracker = new THREE.Mesh(S.tracker, kitMesh(S.tracker).material); tracker.position.set(34, Y + 6, -30); group.add(tracker);
  // the beam: a thin shaft of green light four kilometres up its line, seen only by an optical camera and only while it fires
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 4000, 6, 1, true).translate(0, 2000, 0), new THREE.MeshBasicMaterial({color: 0x46ff7a, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending}));
  beam.position.copy(dome.position); beam.visible = false; beam.name = 'beam'; beam.frustumCulled = false; group.add(beam);
  beam.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== beam.material || look.sensor.value !== 0) geometry.setDrawRange(0, 0); };
  beam.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
  return {dome, tracker, beam};
}

// ---- The country about a site, in kind, read from the region (region.js) a point at a time: fields where it is worked,
// fish ponds on the low coast, a village or two on the roads, groves and woods; and the landmark of each place.
function country(place, d, F, trees, lights, rnd) {
  // (the region paints the fields and the ponds of the country round about: region.js. What it does not draw is added:
  // the woods and groves, the villages on the roads, the roads themselves where they are on land)
  const FF = fast(d, F), at = (x, z) => { const g = toGeo(place, x, z); return {g, r: regionAt(g.lat, g.lon)}; };
  const free = (x, z, m = 30) => !d.taken(x, z, m) && landAt(...(g => [g.lat, g.lon])(toGeo(place, x, z)));
  const palms = /Wenchang|Zhanjiang/.test(place.name);
  for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) {
    const cx = i * 300 + 150, cz = j * 300 + 150, {r} = at(cx, cz), h = k => hash(i * 31 + 7 + k, j * 17 + 3);
    if (!r.land || Math.hypot(cx, cz) < 260 || !free(cx, cz, 40) || h(2) < r.worked * .8 + r.ponds * .5) continue;
    for (let k = 0; k < 18; k++) trees.push({x: cx + (rnd() - .5) * 280, z: cz + (rnd() - .5) * 280, y: Y, r: 3 + rnd() * 3, palm: palms && rnd() < .7});
  }
  // roads, cut where they would cross water, and the villages along them
  const onLand = (x, z) => landAt(...(g => [g.lat, g.lon])(toGeo(place, x, z)));
  const road = (pts, w) => { for (let k = 1; k < pts.length; k++) { const [ax, az] = pts[k - 1], [bx, bz] = pts[k], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 100);
    let run = []; for (let q = 0; q <= n; q++) { const p = [ax + (bx - ax) * q / n, az + (bz - az) * q / n]; if (onLand(...p)) run.push(p); else { if (run.length > 1) { d.road(run, w); lights.row(run, 60, 'street', .7, 8); } run = []; } }
    if (run.length > 1) { d.road(run, w); lights.row(run, 60, 'street', .7, 8); } } };
  road([[0, 600], [700, 1400], [900, 3000]], 7); road([[-3000, 1500], [3000, 1300]], 8);
  for (const [x, z, s] of [[-1300, 1650, 1], [1500, 1150, 2], [400, 2500, 3]]) if (at(x, z).r.land && onLand(x, z)) houses(FF, x, z, 420, 300, {seed: s * 13 + 5, keep: (a, b) => free(a, b, 4), fill: .7, ragged: 110, lights});
}

// Wenchang: the launch site's two pads with their service towers and the tall assembly building, toward the coast.
function launchSite(d, toward, reach) {
  const [ux, uz] = toward, side = [-uz, ux], far = Math.max(900, reach - 350);
  for (const [k, off] of [[0, far * .7], [1, far]]) {
    const cx = ux * off + side[0] * (k ? 500 : -350), cz = uz * off + side[1] * (k ? 500 : -350);
    d.in(cx, cz, Math.atan2(-uz, ux), () => { d.plate(0, 0, 160, 120, P.concrete, .05); d.box(-30, 0, 30, 24, 8, P.concrete, -6);
      for (const [a, b] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) d.pole(14 + a, b, .5, 92, rgb(0xb8bcbb, .98, .58)); for (let y = 6; y < 92; y += 6) d.box(14, 0, 13, 13, .4, rgb(0xb8bcbb, .98, .58), y);
      d.box(14, 0, 6, 6, 12, P.white, 92); d.pole(0, -40, .6, 120, P.galv); d.pole(0, 40, .6, 120, P.galv); d.claim(0, 0, 170, 130); });
  }
  // the vehicle assembly building and its rail line out to the pads
  const ax = ux * far * .35 + side[0] * 600, az = uz * far * .35 + side[1] * 600;
  d.in(ax, az, Math.atan2(-uz, ux), () => { d.box(0, 0, 90, 60, 96, P.white); d.box(0, 30.2, 30, .3, 80, P.door); d.plate(0, 0, 89, 59, P.roofGrey, 96.05); d.claim(0, 0, 100, 70); });
  d.road([[ax, az], [ux * far * .7 + side[0] * -350, uz * far * .7 + side[1] * -350]], 10, P.concrete); d.road([[ax, az], [ux * far + side[0] * 500, uz * far + side[1] * 500]], 10, P.concrete);
}
// Zhanjiang: the navy's piers across the water, with warships alongside, and the harbour's cranes beyond.
function navalPiers(d, place, toward, fleet) {
  // the shore in that direction: the last point on land
  let s = 400; while (s < 4000 && landAt(...(g => [g.lat, g.lon])(toGeo(place, toward[0] * s, toward[1] * s)))) s += 50;
  const [ux, uz] = toward, side = [-uz, ux], yaw = Math.atan2(-uz, ux);
  for (let k = -1; k <= 1; k++) {
    const bx = ux * s + side[0] * k * 260, bz = uz * s + side[1] * k * 260;
    d.in(bx, bz, yaw, () => { d.box(170, 0, 340, 18, 2.6, P.concrete, .4); d.plate(0, 0, 60, 120, P.concrete, .1); d.box(-60, 0, 40, 30, 10, P.roofBlue); for (let x = 20; x < 330; x += 40) d.pole(x, 8, .2, 14, P.galv); });
    for (const sd of [-1, 1]) if (hash(k + 3, sd + 7) < .8) fleet.push({geometry: shipModel(hash(k, sd) < .5 ? 'destroyer' : 'frigate', {}).geometry, x: bx + ux * (160 + 30 * sd) + side[0] * sd * 24, z: bz + uz * (160 + 30 * sd) + side[1] * sd * 24, heading: (90 - yaw / RAD + 360) % 360});
  }
}
// The way to the nearest water from the site, or null with none within a few kilometres.
function seaward(place) {
  let best = null;
  for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * Math.PI, ux = Math.sin(a), uz = -Math.cos(a);
    for (let s = 400; s <= 4000; s += 200) { const g = toGeo(place, ux * s, uz * s); if (!landAt(g.lat, g.lon)) { if (!best || s < best.s) best = {s, dir: [ux, uz]}; break; } } }
  return best;
}

// `place` is its entry in country-places.js threatPlaces(); `world` the exercise (the sun's hour for the lamps).
export function buildSiteScene(place, world = null) {
  const group = new THREE.Group(), d = draft(), F = bulk(1 << 16), lights = lightsOf(), trees = [], fleet = [], rnd = random('site/' + place.site.id);
  group.name = place.key; band = bandOf(place.lat);
  const kind = place.threat, parts = kind === 'sam' ? sam(d, group, {s400: /S-400/.test(place.name), seed: 3}) : laser(d, group);
  // the site's own lamps: the gate and the fence, the floods on the pads
  for (const [x, z] of [[-14, kind === 'sam' ? 166 : 90], [0, 0]]) lights.lamp(x, z, 'flood', 1.6, 8);
  const sea = seaward(place);
  if (/Wenchang/.test(place.name) && sea) launchSite(d, sea.dir, sea.s);
  if (/Zhanjiang/.test(place.name) && kind === 'laser' && sea) navalPiers(d, place, sea.dir, fleet);
  // (the battery at Yulin stands on Sanya's ground, which is dressed already: scenes-hainan.js)
  if (!/Yulin/.test(place.name)) country(place, d, F, trees, lights, rnd);
  d.build(group, Y);
  const fields = F.mesh('fields'); fields.position.y = Y; group.add(fields);
  group.add(groveMesh(trees.filter(t => !d.taken(t.x, t.z, 6) && landAt(...(g => [g.lat, g.lon])(toGeo(place, t.x, t.z))))));
  if (fleet.length) group.add(fleetMesh(fleet));
  const night = {value: 0}, lit = lightMesh(lights, night); group.add(lit);
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  // What the watch says, at a time: the launchers up, the radar's and the domes' bearing, the beam.
  const standing = t => kind === 'sam' ? {erected: 2, tracking: null} : {tracking: null, firing: null};
  const stateAt = t => (place.stateAt ? place.stateAt(t) : null) || standing(t);
  const ORDER = [1, 2, 0, 3];
  function animate(t) {
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (3 - sun) / 9)); night.value = k * k * (3 - 2 * k);
    const now = stateAt(t);
    if (kind === 'sam') {
      // (a pack takes forty seconds to come up or go down: it is drawn part way between what the watch said forty seconds
      // ago and what it says now, so the picture is still a function of the time alone)
      const was = stateAt(Math.max(0, t - 40)), f = now.erected === was.erected ? 1 : Math.min(1, ((t % 40) + 40) % 40 / 40);
      ORDER.forEach((index, rank) => { const up = rank < now.erected ? 1 : 0, before = rank < was.erected ? 1 : 0, u = before + (up - before) * f; parts.packs[index].rotation.z = u * Math.PI / 2; });
      const scan = Math.PI / 2 + .9 * Math.sin(t * .21);
      parts.head.rotation.y = now.tracking ? (90 - now.tracking.bearing) * RAD : scan;
      parts.search.rotation.y = t * .63;
    } else {
      const tr = now.tracking, bearingTo = tr ? (90 - tr.bearing) * RAD : Math.PI / 2;
      parts.dome.rotation.y = bearingTo; parts.tracker.rotation.y = bearingTo;
      parts.beam.visible = !!now.firing;
      if (tr) { const e = tr.elevation * RAD, a = tr.bearing * RAD; parts.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))); }
    }
  }
  animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate,
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared && !Object.values(SHAPES || {}).includes(o.geometry)) o.geometry.dispose(); if (o.material?.isShaderMaterial || o.name === 'beam') o.material.dispose(); }); }};
}

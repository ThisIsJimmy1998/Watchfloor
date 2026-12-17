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
import {tone, look} from './target-core.js';
import {radarTrucks, mobileLauncher, opticalTurret} from './site-machinery.js';
import {serviceHall,solarBank} from './scenic-props.js';
import {checkpoint, opticsWorks, camp, siteRoads} from './site-fittings.js';
import {localStreets} from './local-streets.js';
import {random, finishGround} from './target-ground.js';
import {draft, hash, P} from './target-works.js';
import {shipModel} from './target-ships.js';
import {regionAt, landAt as regionLand, landRings, lakeRings} from './region.js';
import {toGeo} from './world-frame.js';
import {sunElevation} from './geo.js';
import {streetGlow} from './street-light.js';
import {weatheredWorks} from './surface-finish.js';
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

const RAD = Math.PI / 180, Y = 3.08;
const rgb = (color, sar = .85, ir = .58) => tone(color, sar, ir);
const OLIVE2 = rgb(0x4c5946, .92, .6), EARTH = rgb(0x7a6e52, .45, .52);
const GRAVEL = rgb(0x8d826e, .35, .55), TURF = rgb(0x5f6b48, .3, .5);

// ---- An HQ-9B battery (or an S-400, with its engagement radar on a tall mast) about the frame in force, facing +z.
function sam(d, group, {s400 = false, seed = 1} = {}) {
  const parts = {...radarTrucks(group,Y+.05,s400),launchers:[]};
  // (the site is mown grass inside its fence, hardstanding only where the vehicles stand and drive)
  d.plate(0, 0, 380, 320, TURF, .035); d.plate(0, 0, 110, 90, GRAVEL, .04); d.road([[0, 160], [0, 300]], 6, P.gravel);
  d.fence([[-190, -160], [190, -160], [190, 160], [10, 160]], 2.6); d.fence([[-10, 160], [-190, 160], [-190, -160]], 2.6); checkpoint(d,160);
  // the wheel tracks: a loop round the radar and a spoke out to each launcher
  const loop = Array.from({length: 25}, (_, i) => [Math.cos(i / 24 * 2 * Math.PI) * 40, Math.sin(i / 24 * 2 * Math.PI) * 30]);
  d.road(loop, 4, rgb(0x8a8270, .35, .55), .05);
  // the launchers round the radar, each in its earth revetment open toward the hub, its pack hinged over the rear axle
  const spots = [[-110, 80], [110, 80], [-130, -70], [130, -70]];
  spots.forEach(([x, z], i) => {
    const toHub = Math.atan2(z, -x), yaw = toHub + Math.PI;                    // its cab away from the hub, its pack's hinge toward it
    d.road([[x * .3, z * .3], [x, z]], 5, rgb(0x8a8270, .35, .55), .05);
    parts.launchers.push(mobileLauncher(group,x,Y+.05,z,yaw,i,seed));
    d.in(x, z, yaw, () => {
      d.plate(0, 0, 22, 12, P.concrete, .05);
      d.berm(-16, -9, 16, -9, {base: 6, h: 3.2, seed: seed + i, paintOf: EARTH}); d.berm(-16, 9, 16, 9, {base: 6, h: 3.2, seed: seed + i + 5, paintOf: EARTH}); d.berm(18, -9, 18, 9, {base: 6, h: 3.2, seed: seed + i + 9, paintOf: EARTH});
      for (const s of [-1,1]) {
        d.line(-10,4.7*s,10,4.7*s,.09,P.graded,.064,2,.8);
        d.line(-10,1.23*s,5,1.23*s,.43,P.old,.055);
      }
    });
  });
  // The tall mast variant carries its array above the other vehicles.
  if (s400) { for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) d.pole(14 + a, 0 + b, .25, 24, P.galv); for (let y = 3; y < 24; y += 3) d.box(14, 0, 4.2, 4.2, .15, P.galv, y); d.box(14, 0, 5, 5, .4, OLIVE2, 24); }
  camp(d,seed);
  serviceHall(d,-20,-134,{length:24,width:13,floors:1,seed});
  for (const [x, z] of spots) d.line(0, 0, x * .9, z * .9, .15, P.cable, .07);
  d.claim(0, 0, 400, 340);
  return parts;
}

// ---- A laser dazzling site: the operations building with the beam director's slit dome on its roof, the tracker's dome
// on its pier, the cooling plant and its tanks, the power containers, the fence. Returns the domes and the beam.
function laser(d, group) {

  d.plate(0, 0, 220, 170, TURF, .035); d.plate(0, 0, 80, 56, GRAVEL, .04); d.plate(37, -30, 16, 16, GRAVEL, .04); d.road([[0, 85], [0, 300]], 7);
  d.fence([[-110, -85], [110, -85], [110, 85], [8, 85]], 2.6); d.fence([[-8, 85], [-110, 85], [-110, -85]], 2.6); checkpoint(d,85);
  opticsWorks(d);
  siteRoads(d);
  serviceHall(d,55,-21,{length:24,width:14,seed:131,floors:1});
  for(const x of [-51,-36]) solarBank(d,x,5,{length:12,width:7,seed:x+97});
  d.run(22, 0, 34, -26, .5, .5, P.galv, 1.2); d.run(-22, -10, -40, -30, .5, .5, P.galv, 1.2);
  d.carPark(-70, 60, 10, 1, {seed: 3, fill: .5});
  d.claim(0, 0, 230, 180);
  const dome = opticalTurret(group,-8,Y+12,0,5.6);
  const tracker = opticalTurret(group,34,Y+6,-30,2.68);
  // the beam: a thin shaft of green light four kilometres up its line, seen only by an optical camera and only while it fires
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 4000, 6, 1, true).translate(0, 2000, 0), new THREE.MeshBasicMaterial({color: 0x46ff7a, transparent: true, opacity: .35, depthWrite: false, blending: THREE.AdditiveBlending}));
  beam.position.set(-8,Y+12+.3*5.6,0); beam.visible = false; beam.name = 'beam'; beam.frustumCulled = false; group.add(beam);
  beam.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== beam.material || look.sensor.value !== 0) geometry.setDrawRange(0, 0); };
  beam.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
  return {dome, tracker, beam};
}

// A village meets the feeder at one corner of its street grid. Signed
// block counts put the buildings on the outside of the bends. Both
// coastal laser sites sit on narrow strips with water to the south.
export function villageCircuit(place) {
  const villages = /Wenchang/.test(place.name)
    ? [[-770, 870, 6, 4], [-1750, 1540, -9, 6], [-1400, 420, -9, -6]]
    : place.threat === 'laser' && /Zhanjiang/.test(place.name)
      ? [[280, 420, 6, -4], [-90, 850, -6, 5], [-270, 410, -3, -4]]
      : [[1100, 990, 9, -6], [400, 2250, 9, 6], [-1100, 1500, -9, 6]];
  const junction = [0, 300];
  const works = /Wenchang/.test(place.name)
    ? [[-1400, 144], [-1190, -310], [-340, -890], [315, -910]] : null;
  return {villages, works, path: [junction, ...villages.map(([x, z]) => [x, z]), junction]};
}

// ---- The country about a site, in kind, read from the region (region.js) a point at a time: fields where it is worked,
// fish ponds on the low coast, a village or two on the roads, groves and woods; and the landmark of each place.
function country(place, d, F, trees, lights, rnd, routes) {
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
  // Lay out each full grid before claiming its entrance, so the
  // occupancy check cannot suppress either of the two joining streets.
  const {villages, works, path} = villageCircuit(place);
  villages.forEach(([x, z, cols, rows], i) => {
    const w = cols * 46, h = rows * 46;
    houses(FF, x + w/2, z + h/2, Math.abs(w), Math.abs(h),
      {seed: 18 + i*13, keep: (a, b) => free(a, b, 4), fill: .7, ragged: 40, lights});
    d.claim(x + w/2, z + h/2, Math.abs(w), Math.abs(h), 3);
  });
  if (works) {
    d.road(works, 7);
    launchSite(d);
  }
  d.road(path, 7, P.tarmac, .057);
  lights.row(path, 60, 'street', .7, 8);
  routes.road(path, {height: Y+.057, width: 7, seed: 1238, period: 34, speed: 9.7});
}

// Wenchang: the launch site's two pads with their service towers and the tall assembly building, toward the coast.
function launchSite(d) {
  // North of the gate the coast bends east, leaving room for both pads.
  const pads = [[630, -1900], [900, -1050]];
  for (const [cx, cz] of pads) {
    d.in(cx, cz, 0, () => { d.plate(0, 0, 160, 120, P.concrete, .05); d.box(-30, 0, 30, 24, 8, P.concrete, -6);
      for (const [a, b] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) d.pole(14 + a, b, .5, 92, rgb(0xb8bcbb, .98, .58)); for (let y = 6; y < 92; y += 6) d.box(14, 0, 13, 13, .4, rgb(0xb8bcbb, .98, .58), y);
      d.box(14, 0, 6, 6, 12, P.white, 92); d.pole(0, -40, .6, 120, P.galv); d.pole(0, 40, .6, 120, P.galv); d.claim(0, 0, 170, 130); });
  }
  // the vehicle assembly building and its rail line out to the pads
  d.plate(315, -950, 140, 110, P.concrete, .044);
  d.box(315, -950, 90, 60, 96, P.white);
  d.box(315, -919.8, 30, .3, 80, P.door);
  d.plate(315, -950, 89, 59, P.roofGrey, 96.05);
  d.claim(315, -950, 140, 110);
  for (const pad of pads) d.road([[375, -950], pad], 10, P.concrete);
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

// Keep the gate and work areas lit on both types of installation.
// The perimeter receives smaller, warmer patches with dark gaps.
function yardLighting(d, lights, battery) {
  const north=battery?155:80, east=battery?185:105;
  function post(x,z,h,turn,col,size) {
    d.in(x,z,turn,()=>{
      d.box(0,0,.67,.67,.48,P.concrete,.04);
      d.pole(0,0,.109,h,P.galv,.5);
      d.run(0,0,1.41,0,.155,.17,P.galv,h+.25);
      d.box(1.35,0,.66,.41,.16,P.dark,h+.19);
      d.box(1.37,0,.58,.37,.09,P.white,h+.1);
      lights.lamp(...d.where(1.42,0),col,size,h+.05);
    });
  }
  const gate=battery?163:87;
  post(-8,gate,7.4,0,'flood',1.72);
  post(8,gate,7.4,Math.PI,'warm',1.36);
  for (const s of [-1,1]) {
    for (const end of [-1,1]) {
      post(s*east,end*north,6.7,Math.atan2(end,-s),'street',1.08);
      post(s*(east-4),end*north*.36,5.6,s<0?0:Math.PI,'warm',.94);
    }
    post(s*east*.47,-north,7.2,-Math.PI/2,'cool',1.31);
  }
  const pads=battery ? [[-58,-113],[63,-109],[-34,12],[19,63],[-106,92],[106,92],
    [-126,-82],[126,-82],[-130,-121]] : [[-73,53],[-31,19],[-29,-42],[37,24],[17,-33]];
  for (const [x,z] of pads) post(x,z,8.25,Math.atan2(z,-x),x>0?'cool':'flood',1.45);
  for(let z=gate+47;z<295;z+=62) post(-5,z,6.3,0,'street',.91);
}

// `place` is its entry in country-places.js threatPlaces(); `world` the exercise (the sun's hour for the lamps).
export function buildSiteScene(place, world = null) {
  const group = new THREE.Group(), lights = lightsOf(), d = draft({lights}), F = bulk(1 << 16), trees = [], fleet = [], rnd = random('site/' + place.site.id);
  group.name = place.key; band = bandOf(place.lat);
  // Grade the local plots and keep regional tree and building instances
  // out of the secure yard. Match the regional plain in both renderers.
  finishGround(group,0);
  const ground=group.userData.ground;
  ground.levelRadius=3820;
  ground.cityBox=place.threat==='sam' ? [-228,-195,228,190] : [-145,-112,145,112];
  const routes=localStreets();
  const kind = place.threat, parts = kind === 'sam' ? sam(d, group, {s400: /S-400/.test(place.name), seed: Math.floor(rnd()*197)}) : laser(d, group);
  // the site's own lamps: the gate and the fence, the floods on the pads
  yardLighting(d,lights,kind==='sam');
  if (/Zhanjiang/.test(place.name) && kind === 'laser') {
    const sea = seaward(place);
    if (sea) navalPiers(d, place, sea.dir, fleet);
  }
  // (the battery at Yulin stands on Sanya's ground, which is dressed already: scenes-hainan.js)
  if (/Yulin/.test(place.name)) {
    d.road([[0, 300], [0, 600]], 6, P.gravel);
    lights.row([[0, 300], [0, 600]], 62, 'street', .7, 8);
  } else country(place, d, F, trees, lights, rnd, routes);
  const seeded=Math.round(place.lat*251);
  for(const side of [-1,1]) {
    const x=side*(kind==='sam' ? 182 : 102), z=kind==='sam' ? 151 : 77;
    routes.walk([[x,-z],[x,z],[side*11,z]],{seed:seeded+side,uniform:true,height:Y+.035,count:4});
  }
  if(kind==='sam'){
    routes.walk([[-136,-123],[-67,-114],[-39,-112],[50,-114],[80,-114]],
      {seed:seeded+3,uniform:true,height:Y+.035,count:7});
    routes.walk([[-32,6],[-10,5],[12,5],[21,8],[25,25]],
      {seed:seeded+4,uniform:true,height:Y+.04,count:4});
  } else {
    routes.road([[-75,52],[0,52],[59,52],[54,34]],{seed:seeded+9,width:6,height:Y+.058,speed:4.7,period:76,kind:'van',spacing:0});
    routes.walk([[-35,15],[24,15],[32,13],[32,-18]],
      {seed:seeded+5,uniform:true,height:Y+.04,count:5});
    routes.walk([[-54,-29],[-22,-28],[-22,-21]],
      {seed:seeded+7,uniform:true,height:Y+.035,count:3});
  }
  const activity=routes.build(group);
  d.build(group, Y, weatheredWorks());
  const fields = F.mesh('fields'); fields.position.y = Y; group.add(fields);
  group.add(groveMesh(trees.filter(t => !d.taken(t.x, t.z, 6) && landAt(...(g => [g.lat, g.lon])(toGeo(place, t.x, t.z))))));
  if (fleet.length) group.add(fleetMesh(fleet));
  const night = {value: 0}, lit = lightMesh(lights, night);
  lit.position.y=Y;
  group.add(lit);
  const spill = streetGlow(group,lights,night,Y,{scale:1.17,
    extra:kind==='sam' ? [[0,0,64,56,0,.23,.37]] : [[6,3,66,58,0,.4,.21]]});
  const epoch = world?.epoch ? Date.parse(world.epoch) : null;
  // What the watch says, at a time: the launchers up, the radar's and the domes' bearing, the beam.
  const standing = t => kind === 'sam' ? {erected: 2, tracking: null} : {tracking: null, firing: null};
  const stateAt = t => (place.stateAt ? place.stateAt(t) : null) || standing(t);
  const ORDER = [1, 2, 0, 3];
  function animate(t,observed) {
    group.userData.animate(t);
    activity.update(t,observed);
    const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (3 - sun) / 9)); night.value = k * k * (3 - 2 * k);
    spill.prepare();
    const now = stateAt(t);
    if (kind === 'sam') {
      ORDER.forEach((index,rank)=>{
        parts.launchers[index](t,rank<now.erected,now.raisedAt?.[rank]);
      });
      const scan = Math.PI / 2 + .9 * Math.sin(t * .21);
      parts.head.rotation.y = now.tracking ? Math.PI - now.tracking.bearing * RAD : scan;
      parts.search.rotation.y = t * .63;
    } else {
      const tr = now.tracking;
      for (const {mount,scope} of [parts.dome,parts.tracker]){
        mount.rotation.y = tr ? Math.PI - tr.bearing*RAD : Math.PI;
        scope.rotation.x = tr ? -tr.elevation*RAD : -.28;
      }
      parts.beam.visible = !!now.firing;
      if (tr) { const e = tr.elevation * RAD, a = tr.bearing * RAD; parts.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e))); }
    }
  }
  animate(0);
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate,
    dispose() { activity.dispose(); spill.dispose(); group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial || o.name === 'beam') o.material.dispose(); }); }};
}

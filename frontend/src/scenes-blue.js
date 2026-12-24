// Blue's three airfields as places in the world: Andersen Air Force Base on Guam, Basa Air Base on Luzon and
// Antonio Bautista Air Base at Puerto Princesa on Palawan. They are not requirements: no worksheet asks about
// them and no evidence is charted on them. They stand in the world where the map puts them so that a Blue
// aircraft can be seen on its parking place, taxi, take off and come home.
//
// Each is laid out from the numbers of blue-bases.js (the runways, taxiways, apron and stands that the drawn
// flight path uses) in the field's own frame, u along the runway and v to its right, turned to the runway's true
// bearing. What is real: the number of runways, their designators, headings and lengths, which side the aprons and
// the base are on, and the kind of country each field stands in (a limestone plateau above sea cliffs; a plain of
// rice fields beside a town and a lahar river; a town between a bay and the open sea). Everything else is fill,
// placed to be plausible: no building, taxiway or stand is surveyed.
//
// x is east, z is south, in metres from the base's point; the sea is y = 0.
import {apronMast, lightMeshes, runwayLights} from './airfield-lighting.js';
import * as THREE from 'three';
import {C, kitMesh, paintMaterial} from './target-core.js';
import {sea, land, rect, dress, rounded, random, finishGround} from './target-ground.js';
import {inside as within} from './land-outlines.js';
import {draft, paint, hash, P} from './target-works.js';
import {sunElevation} from './geo.js';
import {FIELDS, toSite, toField, padOf} from './blue-bases.js';
import {rampMesh, rampContacts} from './ramp-aircraft.js';
import {apronShades} from './airfield-canopy.js';
import {fieldLeaves, leaves} from './field-leaves.js';
import {reserveCircuits, fieldRoutes, fieldWalks, activityRange} from './airfield-life.js';
import {townLife} from './town-life.js';
import {batchFieldFixtures, navigationAids} from './field-navigation.js';
import {fieldWeather} from './airfield-weather.js';
import {chainLink} from './airfield-wire.js';
import {airside, controlTower, waterTower, runwayEntries, pavementWord, perimeter, rampDetail, windsock, weatherWorks, yardOf} from './airfield-detail.js';
import {fieldStripes} from './runway-paint.js';
import {onAirfield} from './airfield-geometry.js';
import {andersenApron} from './andersen-apron.js';
import {bautistaApron} from './bautista-apron.js';
import {basaShelters} from './basa-shelter.js';
import {maintenanceHalls} from './maintenance-hall.js';
import {canopy, woodland} from './airfield-foliage.js';
import {roughGrass} from './airfield-grass.js';
import {housing, neighbourhoods, terraces, parking} from './airfield-district.js';
import {streets, driveway} from './airfield-streets.js';
import {office, officeLights, connectOffices} from './airfield-offices.js';
import {serviceRoad, serviceGardens, servicePlots} from './airfield-service.js';
import {serviceFleet} from './airfield-vehicles.js';
import {hall, standFleet, terminalDetail} from './airfield-terminal.js';
import {bluffOf, bluffWoods, railings} from './airfield-terrain.js';
import {northCoast, islandVillages, plateauGroves} from './airfield-island.js';
import {waterfront} from './airfield-quay.js';
import {civicCentre} from './airfield-centre.js';
import {reserveValley, valleyFinish} from './airfield-valley.js';
import {peninsula, bayStreets, innerDistrict, outlyingQuarters, estuaryFinish} from './airfield-peninsula.js';
import {guamHangars, guamMasts, apronRoads, apronEquipment, northTaxiway, northEntries, rotorLinks, westernTaxiway, westernMarkings, workshopTurn, inspectionTracks, northGuidance, dispersalMarkings, northServiceRoad} from './andersen-flightline.js';
import {beachGroves, runUpBay, patrolRamp, hangarAccess, terminalApron, civilService, flyingClub, civilLamps} from './bautista-flightline.js';
import {floor as plainHeight, ricePlain, basaFence} from './airfield-plain.js';
import {woodedBanks} from './airfield-river.js';
import {fieldLawn, basaInfield, basaApron, basaRamp, transportRamp, welcomeApron, fighterBays, basaFighterLine, apronAccess, basaGroves, gardenTrees} from './basa-flightline.js';
import {BASA_BED, riverFinish} from './country-river.js';

const WHITE = 0xe9eae4, YELLOW = 0xd8a820, RAD = Math.PI / 180;
const slab = {sar: .16, ir: .56}, white = paint(WHITE, slab), yellow = paint(YELLOW, slab);
const rgb = (color, sar = .85, ir = .58) => ({color, sar, ir});
const box = (a, v0, b, v1) => [[Math.min(a, b), Math.min(v0, v1)], [Math.max(a, b), Math.min(v0, v1)], [Math.max(a, b), Math.max(v0, v1)], [Math.min(a, b), Math.max(v0, v1)]];
// A taxiway joining two parallel pavements between v0 and v1, flared where it meets each.
const link = (u, v0, v1, half = 11.5, flare = 16) => { const a = Math.min(v0, v1), b = Math.max(v0, v1); return [[u - half - flare, a], [u + half + flare, a], [u + half, a + flare], [u + half, b - flare], [u + half + flare, b], [u - half - flare, b], [u - half, b - flare], [u - half, a + flare]]; };

// ---- Airfield lighting: every lamp of a field is one point of one cloud, bright at night and faint by day.
// A radar does not see a lamp; an infrared camera sees a small warm source.
const LAMP = {white: [1, .96, .86], blue: [.25, .45, 1], green: [.2, 1, .45], red: [1, .16, .12], amber: [1, .7, .25], flood: [1, .9, .72]};

function lighting(F) {
  const lamps = [], pools = [], pulses = [], edges = new Set();
  const lamp = (u, v, kind, size = .9, y = .5) => lamps.push(u, y, v, ...LAMP[kind], size);
  const row = (u0, v0, u1, v1, pitch, kind, size, y) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / pitch)); for (let i = 0; i <= n; i++) lamp(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n, kind, size, y); };
  for (const [i, rw] of F.runways.entries()) {
    const half = rw.width / 2 + 2;
    // Fit the light bars to the available clearing. At Puerto Princesa
    // the first streets begin almost immediately outside both fences, and
    // at Basa a public road crosses 200 m past each end of the runway.
    const reach = F.id === 'BAUTISTA' ? [350, 442] : F.id === 'BASA' ? 205 : [540, i ? 540 : 448];
    runwayLights({lamps,pulses,lamp,edges}, [rw.a, rw.v], [rw.b, rw.v], rw.width, {reach, bars: 9, phase: .273 * i});
    for (const [end, out] of [[rw.a, -1], [rw.b, 1]]) {
      for (let i = 0; i < 4; i++) lamp(end - out * 330, rw.v - half - 16 - i * 9, i < 2 ? 'red' : 'white', 1.6, .8);
    }
  }
  // End each row at the flare instead of drawing across the mouth of a
  // perpendicular lane. Match the half-width and flare in pavements().
  function edgeLights(a,b,v,openings,flare,pitch) {
    const clearance=12.5+flare;
    for (const u of openings) {
      if (u-clearance>a) row(a,v,u-clearance,v,pitch,'blue',.7);
      a=Math.max(a,u+clearance);
    }
    if (a<b) row(a,v,b,v,pitch,'blue',.7);
  }
  const start=F.links[0]-12, finish=F.links.at(-1)+12;
  edgeLights(start,finish,F.taxiway-F.side*12.5,F.links,16,30);
  edgeLights(start,finish,F.taxiway+F.side*12.5,F.throats,14,30);
  // Start one pitch out from the through lane. Opposing links would
  // otherwise place two blue fixtures on the same centreline paint.
  function connectorEdges(links, end, pitch) {
    const span = end - F.taxiway, n = Math.max(1, Math.round(Math.abs(span) / pitch));
    for (const u of links) for (const s of [-1, 1]) {
      const x = u + s * 12.5;
      if (x < F.links[0] || x > F.links.at(-1)) lamp(x, F.taxiway, 'blue', .7);
      for (let i = 1; i <= n; i++) lamp(x, F.taxiway + span * i / n, 'blue', .7);
    }
  }
  connectorEdges(F.links, F.runways[0].v + F.side * (F.runways[0].width / 2 + 4), 30);
  connectorEdges(F.throats, F.apron.near, 24);
  edgeLights(F.apron.a,F.apron.b,F.apron.near,F.throats,14,40);
  return {lamps, pulses, pools, edges, posts: [], spills: [], lamp, row, night: {value: 0}};
}

// ---- The pavements of a field as ground, and their paint. `d` is the works draft, drawn in the field's frame.
function pavements(g, F, {runwayColor = 0x8b8d8a, runwayKind = 'concrete'} = {}) {
  const top = F.surface;
  function lay(points, options, lane) {
    const mesh=land(g,points.map(p=>toSite(F,p)),options);
    // The native concrete material centres its wear at local v=82.
    // Keep adjacent aprons on a continuous grid. Holding bays and the
    // resurfaced Basa apron still have their own curved tyre patterns.
    if (lane!==undefined) mesh.userData.paving={kind:4,origin:toSite(F,[0,lane-82]),
      yaw:(90-F.bearing)*RAD,airfield:true,apron:true};
    return mesh;
  }
  const concrete = {h: top, color: C.concrete, sar: .16, kind: 'concrete', edge: 'none'}, asphalt = {h: top, color: C.tarmac, sar: .1, ir: .64, kind: 'tarmac', edge: 'none'};
  // Coordinates for the existing Unreal paving materials. The concrete
  // runway's wear map spans 3000 units with the centreline at 30. Only
  // the material frame changes, never the real thresholds or wheel paths.
  function strip(points,options,start,centre,run=0) {
    const tar=options.kind==='tarmac';
    const kind=tar ? 7 : run ? 5 : 6;
    const origin=toSite(F,[start,centre-(run ? 30 : 11.5)]);
    lay(points,options).userData.paving={kind,origin,yaw:(90-F.bearing)*RAD,
      lengthScale:kind===5 ? run/3000 : 1, airfield:true};
  }
  // The feeder lanes run across the field. Rotate the native slab and
  // tyre marks with the lane, keeping the original flares at both ends.
  // Offset the material by 11.5 even on the narrower flying club link.
  function cross(u,v0,v1,options=concrete,flare=16,half=11.5) {
    const mesh=lay(link(u,v0,v1,half,flare),options);
    const origin=toSite(F,[u+11.5,Math.min(v0,v1)]);
    mesh.userData.paving={kind:options.kind==='tarmac' ? 7 : 6,
      origin,yaw:-F.bearing*RAD,airfield:true,connector:true};
    return mesh;
  }
  for (const rw of F.runways) {
    const slab=(a,b)=>box(a,rw.v-rw.width/2,b,rw.v+rw.width/2);
    strip(slab(rw.a,rw.b), {...(runwayKind === 'tarmac' ? asphalt : concrete), color: runwayColor},rw.a,rw.v,rw.b-rw.a);
    for (const [a,b] of [[rw.a-150,rw.a],[rw.b,rw.b+150]]) strip(slab(a,b),asphalt,a,rw.v,b-a);
  }
  const rw = F.runways[0], edge = rw.v + F.side * rw.width / 2;
  const taxi = F.id === 'BASA' ? asphalt : concrete;
  const ramp = F.id === 'BASA' ? {...concrete, color: 0x737577, finish:basaApron(F)} : concrete;
  strip(box(F.links[0] - 11.5, F.taxiway - 11.5, F.links.at(-1) + 11.5, F.taxiway + 11.5), taxi,F.links[0]-11.5,F.taxiway);
  for (const u of F.links) cross(u,edge,F.taxiway-F.side*11.5,taxi);
  // Coastal aprons include the hangar doorways in their own outlines.
  if (F.id === 'BASA') lay(basaRamp(F.apron), ramp);
  for (const u of F.throats) cross(u,F.taxiway+F.side*11.5,F.apron.near,taxi,14);
  // the holding pad inboard of each end link, and a turning pad on the far side of each end of the runway
  for (const dir of [1, -1]) {
    const pad = padOf(F, dir), [a, v0, b, v1] = pad.box, end = dir > 0 ? rw.a : rw.b;
    lay(box(a, v0, b, v1), F.id === 'BASA' ? {...concrete, color: 0xbdbbb0} : concrete).userData.holdingPad = dir;
    lay([[end, rw.v - F.side * rw.width / 2], [end + dir * 90, rw.v - F.side * rw.width / 2], [end + dir * 66, rw.v - F.side * (rw.width / 2 + 26)], [end + dir * 14, rw.v - F.side * (rw.width / 2 + 26)]], runwayKind === 'tarmac' ? asphalt : concrete);
  }
  return {lay, strip, cross, concrete, asphalt, ramp, top};
}
// Drain from the pavement to the grass over the full eight metres.
// The previous flat shoulder exposed a 25 cm wall along both edges.
const shoulder=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function paintField(d, F, g) {
  const {stripe, mesh} = fieldStripes(d);
  F.runways.forEach((rw, i) => {
    d.runway(rw.a, rw.b, rw.v, rw.width, {numbers: [rw.low, rw.high], seed: 7 + i, surface: slab, stripe});
    for (const [end, dir] of [[rw.a, -1], [rw.b, 1]]) for (let k = 0; k < 4; k++) for (const s of [-1, 1]) d.run(end + dir * (10 + k * 34), rw.v, end + dir * (40 + k * 34), rw.v + s * (rw.width / 2 - 3), 1, 0, paint(YELLOW, P.tarmac), .06);
    for (const s of [-1, 1]) d.put(shoulder,P.tarmac,(rw.a+rw.b)/2,-.15,rw.v+s*(rw.width/2+4),
      rw.b-rw.a+300,1,Math.hypot(8,.28),0,0,s*Math.atan2(.28,8));
  });
  const rw = F.runways[0], s = F.side, tw = F.taxiway;
  stripe(F.links[0], tw, F.links.at(-1), tw, .3, yellow);
  for (const e of [-1, 1]) stripe(F.links[0] - 10, tw + e * 10.6, F.links.at(-1) + 10, tw + e * 10.6, .2, yellow);
  d.stain('rubber', (F.links[0] + F.links.at(-1)) / 2, tw, F.links.at(-1) - F.links[0], 1.6, 0, false, .03); d.stain('grime', (F.links[0] + F.links.at(-1)) / 2, tw, F.links.at(-1) - F.links[0], 7, 0, false, .03);
  runwayEntries(d, F);
  for (const u of F.links) {
    d.stain('rubber', u, (tw + rw.v) / 2, 1.2, Math.abs(tw - rw.v) - rw.width / 2, 0, false, .03);
  }
  // the holding pads: the lane to the end link, and for each place the slanting line through it, a stop bar and its number
  for (const dir of [1, -1]) {
    const pad = padOf(F, dir);
    stripe(pad.link, pad.lane, pad.bays.at(-1).u - dir * Math.abs(pad.bayV - pad.lane), pad.lane, .3, yellow, .009);
    for (const bay of pad.bays) {
      const out = Math.abs(tw - bay.v), on = Math.abs(bay.v - pad.lane);
      stripe(bay.u + dir * out, tw, bay.u - dir * on, pad.lane, .3, yellow, .01, 0, 0, .43);
      stripe(bay.u - dir * 6.4 - s * 2.8, bay.v - s * 6.4 + dir * 2.8, bay.u - dir * 6.4 + s * 2.8, bay.v - s * 6.4 - dir * 2.8, .4, yellow, .014);
      d.figures(String(bay.index + 1), bay.u + dir * 13, bay.v - s * 6, 3.2, white, .012, s > 0 ? Math.PI : 0);
      d.stain('oil', bay.u + dir * 3, bay.v + s * 3, 3, 2.2, 0, true); d.stain('grime', bay.u, bay.v, 14, 12, 0, true);
    }
    pavementWord(d, 'HOLD', pad.link + dir * 26, pad.lane - s * 8, s < 0 ? Math.PI : 0, 2.55, white, .012);
  }
  const markings = mesh();
  markings.position.y = F.elevation;
  g.add(markings);
  for (const u of F.throats) d.line(u, tw, u, F.lane, .3, yellow);
  d.line(F.apron.a + 30, F.lane, F.apron.b - 30, F.lane, .3, yellow); d.line(F.apron.a + 30, F.back, F.apron.b - 30, F.back, .3, yellow);
  d.stain('rubber', (F.apron.a + F.apron.b) / 2, F.lane, F.apron.b - F.apron.a - 60, 1.4, 0, false, .03);
  d.line(F.apron.a, F.apron.near + s * 1.2, F.apron.b, F.apron.near + s * 1.2, .25, white, .06, 3, 3);
  F.stands.forEach(([u, v], i) => {
    d.line(u, F.lane, u, F.back, .3, yellow, .009);
    d.line(u - 4, v - s * 6, u + 4, v - s * 6, .4, yellow, .012);
    for (const e of [-1, 1]) d.line(u + e * F.spacing * .46, F.lane + s * 12, u + e * F.spacing * .46, F.back - s * 12, .2, white, .011, 2, 2);
    d.figures(String(i + 1), u + 6, v - s * 14, 3.4, white, .012, s > 0 ? Math.PI : 0);
    d.stain('oil', u - 1.2, v + s * 2, 3 + 2 * hash(i, 1), 2.4, hash(i, 3), true); d.stain('grime', u, v, 12, 16, 0, true);
  });
  for (let i = 0; i < 22; i++) { const u = F.apron.a + (F.apron.b - F.apron.a) * hash(i, 61), v = F.apron.near + (F.apron.far - F.apron.near) * hash(i, 62); d.stain(hash(i, 63) > .5 ? 'grime' : 'scuff', u, v, 5 + 8 * hash(i, 64), 4 + 6 * hash(i, 65), hash(i, 66) * 3, true, .013); }
}
// A patch of houses on a grid of streets, in the site's own metres, turned by `yaw`: a town, a village, a housing
// area. `keep(x, z)` says where one may stand.
function town(d, cx, cz, across, deep, {yaw = 0, block = 64, seed = 1, fill = .78, keep = () => true, tall = .08, ragged = 0, density = 0, plots = null, roofs = [P.roofRed, P.roofGrey, P.roofBlue, P.roofGreen, P.roofFlat, P.roofGrey]} = {}) {
  d.in(cx, cz, yaw, () => {
    const nx = Math.round(across / block), nz = Math.round(deep / block), lots = housing(d);
    streets(d, lots, -across / 2, -deep / 2, nx, nz, block, keep, seed, density, plots);
    const packed = density && terraces(d, lots, -across / 2, -deep / 2, nx, nz, block, keep, seed, density);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 4; k++) {
      if (packed && packed.has(j * nx + i)) continue;
      const h = (n) => hash(seed * 977 + i * 131 + j * 17 + k * 5, n);
      if (h(1) > fill) continue;
      const big = h(4) < tall, l = big ? Math.min(.66 * block, 22 + 10 * h(5)) : 9 + 9 * h(5);
      const w = big ? 13 : 7 + 4 * h(6), high = big ? 7 + 6 * h(7) : 3.2 + 2 * h(7);
      const yaw = h(8) > .5 ? 0 : Math.PI / 2;
      const sx = k % 2 ? 1 : -1, sz = k >> 1 ? 1 : -1;
      // Leave room for the roof and its overhang on the smaller lots.
      const dx = sx * Math.max(.27 * block + (h(2) - .5) * 5, 5.7 + .5 * (yaw ? w : l));
      const dz = sz * Math.max(.27 * block + (h(3) - .5) * 5, 5.7 + .5 * (yaw ? l : w));
      const x = (i + (k % 2)) * block - across / 2 - dx;
      const z = (j + (k >> 1)) * block - deep / 2 - dz;
      const [wx, wz] = d.where(x, z);
      // (a town does not end along a ruled line: toward its edges the plots thin out, a block at a time)
      if (ragged && Math.min(across / 2 - Math.abs(x), deep / 2 - Math.abs(z)) < ragged * (.15 + 1.1 * hash(seed * 7 + Math.floor(i / 2), Math.floor(j / 2)))) continue;
      if (!keep(wx, wz) || d.taken(wx, wz, 3)) continue;
      const corner = d.where(x - sx * (yaw ? w : l) * .43, z - sz * (yaw ? l : w) * .43);
      if (d.taken(...corner) || (plots && !plots.house(x,z,l,w,yaw))) continue;
      const roof = roofs[Math.floor(h(9) * roofs.length)], kind = big ? 2 : Number(h(10) > .35);
      const [ux, uz] = d.where(x + Math.cos(yaw), z - Math.sin(yaw));
      const door = driveway(d, lots, x, z, l, w, yaw, dx, dz, h, keep);
      if (!door) continue;
      d.claim(x, z, l, w, 2, yaw);
      lots.homes[kind].push([wx, wz, l, w, high, Math.atan2(wz - uz, ux - wx), roof.color, door]);
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const h = n => hash(seed * 503 + i * 215 + j * 31, n);
      const cluster = hash(seed + Math.floor(i / 3), Math.floor(j / 3));
      const n = Math.floor(1 + 5 * cluster + h(7) * 2);
      for (let k = 0; k < n; k++) {
        const x = -across / 2 + (i + .5 + (h(k + 11) - .5) * (k % 2 ? .72 : .25)) * block;
        const z = -deep / 2 + (j + .5 + (h(k + 29) - .5) * (k % 2 ? .25 : .72)) * block;
        const pt = d.where(x, z);
        if (keep(...pt)) lots.trees.push([...pt, 3.6 + 4.9 * h(48 + k) + 1.5 * cluster]);
      }
    }
  });
}
// Low, uneven tree lines seen beyond the field from a parked aircraft. Work
// in runway metres, including where the regional plain supplies the floor.
// Leave the approach clear and break the rows up into groves and grassy gaps.
function fieldEdge(g, d, F, bands, keep = () => true, detail = []) {
  connectOffices(d);
  const rnd = random('field edge/' + F.id), trees = [], palms = [];
  const y = F.id === 'BASA' ? plainHeight : F.elevation;
  for (const [a, b, v, width, count] of bands) {
    for (let i = 0; i < count; i++) {
      const u = a + (b - a) * rnd(), side = v + width * rnd();
      const tall = 4 + 3 * rnd() + 1.5 * Math.sin(u / 76);
      for (let j = 0; j < 6; j++) {
        const [x, z] = toSite(F, [u + (rnd() - .5) * 68, side + (rnd() - .5) * 35]);
        if (!keep(x, z) || d.taken(x, z, 5)) continue;
        const palm = rnd() < .13, r = tall * (.7 + .66 * rnd());
        const close = Math.abs(v) < 550 && (palm || r > 3.7);
        if (close) detail.push({x, z, y, r, palm});
        if (palm) {
          if (!close) palms.push({x, z, y, r});
          continue;
        }
        // Plant an understory among the larger trees, and keep a smaller
        // crown visible after the individual branches fall out of view.
        trees.push([x, y, z, r * (close ? .69 : 1.04)]);
        if (hash(x, z) > .23) {
          const a = hash(x, 33) * 6.28, off = r * (.37 + .64 * hash(z, 29));
          const u = x + off * Math.cos(a), w = z + off * Math.sin(a);
          if (keep(u, w) && !d.taken(u, w, 1.7)) trees.push([u, y, w, r * (.19 + .25 * hash(x, 48))]);
        }
      }
    }
  }
  // Screen the service yards with broken groups of coconut and rain trees.
  // These sit between the garage forecourt and road rather than on the strip.
  for (const dir of [1, -1]) {
    const {u, v, guam} = yardOf(F, dir);
    for (const n of [-118, -72, -46, 12, 64, 111]) {
      const island = n === 64 || (n === 12 && !guam);
      const dx = island ? n + (n === 64 ? -2.2 : 1.6) + rnd() * 1.38 : n + rnd() * 6;
      const dz = island ? 22.3 : -26;
      for (let j = 0; j < 4; j++) {
        const [x, z] = toSite(F, [u + F.side * (dx + j * 2.3), v + F.side * (dz + rnd() * (island ? 2.35 : 3))]);
        const r = j === 0 ? 8 + rnd() * 5 : 2 + rnd() * 2.5;
        const palm = j === 0 || j === 2;
        detail.push({x, z, y: F.elevation - (palm ? 0 : .24 * r), r, palm});
        if (!palm) trees.push([x, F.elevation, z, .53 * r]);
      }
    }
  }
  serviceGardens(d, housing(d), F.elevation, trees, detail, palms);
  const foliage = fieldLeaves(paintMaterial({roughness: .9, side: THREE.DoubleSide}));
  woodland(g, [trees], foliage, true, true, 8600, mesh => { mesh.name = 'trees'; });
  canopy(g, F, detail, foliage, palms);
  roughGrass(g, F, foliage, (x, z) => d.taken(x, z, .8));
}

export {fieldLeaves};
function crowns(group, items) {
  const trees = items.map(t => [t.x, t.y - .16 * t.sy, t.z, (t.sx + .99 * t.sy) * .58]);
  // Use the same projected-size rule as the larger woodlands. A close
  // photograph of one hillside keeps the same trees after a wide view.
  woodland(group, [trees], leaves, true, false, 7100, mesh => { mesh.userData.planHeight = 9900; });
}
// The uncrewed aircraft detachment's ground station: shelters, a satellite terminal and its aerials.
function groundStation(d, u, v, yaw = 0, serviceGate = false) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 46, 30, P.fresh, .04); for (const x of [-12, 0]) { d.box(x, -4, 9, 2.6, 2.7, rgb(0xb9b5a8, .9, .6), .2); d.plate(x, -4, 8.6, 2.3, P.roofGrey, 2.92); }
    d.dish(13, -6, 3.2, .8); d.dish(15, 6, 2.2, 2.2); d.aerial(-18, 8, 18); d.box(2, 7, 6, 2.4, 2.4, P.galv, .1); const rear = serviceGate ? [[-7,-15],[23,-15]] : [[-23,-15],[23,-15]];
    d.fence([...rear,[23,15],[-23,15],[-23,-15],...(serviceGate ? [[-13,-15]] : [])],2.4);
    d.claim(0, 0, 50, 34);
  });
}

// A line of points with its corners cut, twice over; its two ends stay where they are.
function eased(points, times = 2) {
  let p = points;
  for (let k = 0; k < times; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, e] = p[i + 1]; q.push([a * .75 + c * .25, b * .75 + e * .25], [a * .25 + c * .75, b * .25 + e * .75]); } q.push(p.at(-1)); p = q; }
  return p;
}
// The built-up middle of a base: a grid of streets and the lesser buildings that stand along them, wherever nothing
// named already stands. In the frame in force.
function quarter(d, u, v, across, deep, seed, {block = 96, fill = .55, tall = .45} = {}) {
  town(d, u, v, across, deep, {seed, block, fill, tall, plots: servicePlots(d,housing(d)), keep: () => true, roofs: [P.roofGrey, P.roofFlat, P.roofRed, P.roofBlue, P.roofGrey, P.roofFlat]});
}
// ---- What an air base has, each drawn about its own point of the frame in force and turned by `yaw`.
const GRASSED = rgb(0x66714e, .45, .5), SAND = rgb(0xcbbf9d, .3, .54), CLAY = rgb(0xa6694a, .25, .58);
// An earth-covered magazine: a grassed mound, its concrete front and steel door on the `face` side, the loading
// apron before the door and a blast bank across the way from it.
function igloo(d, u, v, face = 1) {
  d.taper(u, v, 34, 26, 6.5, GRASSED, 0, 0, .5, .45); d.box(u, v + face * 13.4, 12, .8, 5, P.concrete); d.box(u, v + face * 13.9, 5, .3, 3.6, P.door);
  d.plate(u, v + face * 24, 16, 20, P.fresh, .05); d.berm(u - 17, v + face * 46, u + 17, v + face * 46, {base: 9, h: 3.6, seed: Math.round(u + v), paintOf: GRASSED}); d.claim(u, v + face * 12, 42, 70);
}
// A munitions storage area: rows of magazines facing each other across a road, inside its own double fence, with a
// guarded gate and lightning masts.
function magazines(d, u0, v0, cols, rows, {du = 66, dv = 124, lights = null, through = null} = {}) {
  for (let j = 0; j < rows; j++) {
    const v = v0 + j * dv;
    for (let i = 0; i < cols; i++) igloo(d, u0 + i * du, v, j % 2 ? -1 : 1);
    const lane = v + (j % 2 ? -31 : 31);
    d.road([[u0 - 50, lane], [u0 + (cols - 1) * du + 50, lane]], 6);
  }
  const a = u0 - 62, b = u0 + (cols - 1) * du + 62, c = v0 - 40, e = v0 + (rows - 1) * dv + (rows % 2 ? 66 : 40);
  // Return along the opposite row of loading pads. Only open the
  // far fence when the common access road continues to the next group.
  const entry = through ?? v0 + 31;
  for (const x of [a + 12, b - 12])
    d.road([[x, v0 + 31], [x, v0 + (rows - 1) * dv - 31]], 6);
  for (const inset of [0, 7]) {
    const left = a - inset, right = b + inset;
    const top = [[left, entry-5], [left, c-inset], [right, c-inset]];
    const bottom = [[right, e+inset], [left, e+inset], [left, entry+5]];
    if (through == null) d.fence([...top, ...bottom], 2.8);
    else {
      d.fence([...top, [right, entry-5]], 2.8);
      d.fence([[right, entry+5], ...bottom], 2.8);
    }
  }
  for (const [x, z] of [[a + 4, c + 4], [b - 4, c + 4], [a + 4, e - 4], [b - 4, e - 4], [(a + b) / 2, c + 4], [(a + b) / 2, e - 4]]) { d.pole(x, z, .2, 24, P.galv); lights?.lamp(x, z, 'red', .8, 24.5); }
  d.box(a - 12, entry + 10, 5, 4, 3, P.cream); d.plate(a - 12, entry + 10, 5.6, 4.6, P.roofFlat, 3.02);
  return [a, c, b, e];
}
// An engine test cell: the house the aircraft or the engine stands in, the exhaust tube behind it and the deflector
// the jet meets, on a pad of its own well away from everything else.
function testCell(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(6, 0, 110, 46, P.concrete, .05); d.shed(14, 0, 40, 22, 10, {roof: P.roofGrey, style: 'vault', plant: false}); d.box(36, 0, 4, 18, 8, P.door);
    d.lie(-20, 0, 3.4, 30, P.galv, 3.8); d.box(-38, 0, 3, 14, 9, P.concrete); d.taper(-41, 0, 5, 14, 9, P.concrete, 0, 0, .2, 1); d.box(22, 16, 10, 6, 3.4, P.cream); d.plate(22, 16, 10.4, 6.4, P.roofFlat, 3.42);
    d.stain('rubber', -44, 0, 16, 10, 0, true); d.claim(0, 0, 116, 50); });
}
// A fire station: the appliance bays opening onto the taxiway side, the watch room, a drill tower, and the crash
// tenders standing out on its apron.
function fireStation(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.shed(0, 0, 46, 20, 7, {roof: P.roofRed, doors: 5, seed: 7, apron: 16}); d.box(-27, -2, 8, 12, 8, P.cream); d.plate(-27, -2, 8.4, 12.4, P.roofFlat, 8.02); d.box(27, -4, 4, 4, 15, P.brick); d.plate(27, -4, 4.6, 4.6, P.roofFlat, 15.02);
    for (const x of [-14, 4]) d.lorry(x, 22, Math.PI / 2, 0xb5382c, true); d.lorry(18, 24, Math.PI / 2 + .2, 0xb9d13a, true); });
}
// A gate through the fence: the road widened, a roof over the lanes, the guard house, barriers, and concrete blocks
// set so that a vehicle must weave to pass them. The road runs along the frame's z.
function gate(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 22, 70, P.tarmac, .05); d.plate(0, 2, 20, 12, P.roofBlue, 5.4); for (const [x, z] of [[-9, -3], [9, -3], [-9, 7], [9, 7], [0, -3], [0, 7]]) d.pole(x, z, .22, 5.4, P.galv);
    d.box(0, 2, 2.6, 4, 2.8, P.cream); d.plate(0, 2, 3, 4.4, P.roofFlat, 2.82); for (const x of [-5, 5]) d.box(x, -6, 7, .18, .18, P.red, 1);
    for (const [x, z] of [[-4, -24], [3, -32], [-4, 26], [3, 34]]) d.box(x, z, 5, 1, .9, P.concrete); d.block(-22, 6, 16, 9, 1, {seed: 3}); parking(d, 24, 16, 8, 1, {seed: 6, fill: .5});
    pavementWord(d, 'STOP', -5, -12, Math.PI, 1.68, white, .08); d.claim(0, 0, 26, 74); });
}
// A hardened aircraft shelter: a concrete arch, its doors toward +z.
function shelter(d, u, v, yaw = 0, across = 24, deep = 32) { d.in(u, v, yaw, () => { d.vault(0, 0, deep, across, 8.5, P.concrete, 0, Math.PI / 2); d.box(0, deep / 2, across * .8, .5, 6.2, P.door); d.plate(0, deep / 2 + 9, across, 18, P.concrete, .05); d.box(0, -deep / 2 - 3, 6, 6, 3, P.concrete); d.claim(0, 0, across + 2, deep + 4); }); }
// Sports grounds: a football pitch, a running track round one, a baseball diamond, a swimming pool.
function pitch(d, u, v, yaw = 0, track = false) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 104, 66, P.lawn, .05); for (const [a, b, c, e] of [[-50, -31, 50, -31], [-50, 31, 50, 31], [-50, -31, -50, 31], [50, -31, 50, 31], [0, -31, 0, 31]]) d.line(a, b, c, e, .25, white, .07);
    d.hoop(0, 0, 9, white, .07); for (const x of [-50, 50]) { d.box(x, 0, .2, 7.3, 2.4, P.white); }
    if (track) { for (const z of [-40, 40]) d.run(-50, z, 50, z, 8, 0, P.track, .05); for (const sx of [-1, 1]) d.arc(sx * 50, 0, 40, -Math.PI / 2 * sx, Math.PI - Math.PI / 2 * sx, 8, P.track, .05, 14); d.box(0, 52, 60, 6, 3, P.cream); d.plate(0, 52, 60.4, 6.4, P.roofGrey, 3.02); }
    d.claim(0, 0, track ? 190 : 110, track ? 100 : 72); });
}
function diamond(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.plate(34, 34, 100, 100, P.lawn, .05); d.plate(14, 14, 30, 30, CLAY, .06); d.plate(15, 15, 18, 18, P.lawn, .07); for (const [a, b, c, e] of [[0, 0, 96, 0], [0, 0, 0, 96]]) d.line(a, b, c, e, .2, white, .08);
  d.fence([[-8, 14], [-8, -8], [14, -8]], 6); d.box(34, -10, 20, 4, 2.6, P.cream); d.claim(34, 34, 104, 104); }); }
function pool(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.plate(0, 0, 40, 26, P.fresh, .05); d.plate(0, 0, 25, 13, rgb(0x3f9fc0, .04, .42), .07); d.box(0, -17, 18, 6, 3, P.cream); d.plate(0, -17, 18.4, 6.4, P.roofBlue, 3.02); d.claim(0, 0, 42, 36); }); }
// A chapel: a steep roof, a porch and a small tower.
function chapel(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.shed(0, 0, 32, 14, 7, {wall: P.white, roof: P.roofRed, plant: false, seed: 2}); d.box(-19, 0, 5, 5, 14, P.white); d.cone(-19, 0, 3.6, 7, P.roofRed, 14); d.plate(22, 0, 10, 12, P.fresh, .04); parking(d, 0, 22, 12, 1, {seed: 12, fill: .3}); }); }
// A vehicle park: a fenced yard of lorries and cars in rows.
function motorPool(d, u, v, across, deep, yaw = 0, seed = 1) {
  d.in(u, v, yaw, () => { d.plate(0, 0, across, deep, P.gravel, .04); d.fence([[-across / 2, -deep / 2], [across / 2, -deep / 2], [across / 2, deep / 2], [-across / 2, deep / 2], [-across / 2, -deep / 2]], 2.4);
    for (let r = 0; r < Math.floor(deep / 16); r++) for (let c = 0; c < Math.floor(across / 4.4) - 1; c++) { const k = hash(seed * 31 + r, c); if (k > .72) continue; const x = -across / 2 + 5 + c * 4.4, z = -deep / 2 + 9 + r * 16;
      if (k < .4) d.lorry(x, z, Math.PI / 2, [0x5f6a52, 0x7c8a90, 0x55604a, 0x8a8f86][Math.floor(k * 10)], k < .12); else d.car(x, z, Math.PI / 2, Math.floor(k * 20)); }
    d.shed(across / 2 - 16, -deep / 2 - 12, 30, 14, 6, {roof: P.roofGrey, doors: 3, seed: seed + 2, apron: 8}); d.claim(0, 0, across + 2, deep + 2); });
}
// A storage tank farm inside its bund, the pump house, and the pipeline from it to hydrant pits on a ramp: `to` is
// the line of the pipe as points, the last on the apron.
function fuelFarm(d, u, v, cols, rows, r, h, to, yaw = 0) {
  d.tankFarm(u, v, cols, rows, r, h, {yaw});
  // Break the raised run at each roadside. Paired elbows disappear
  // into concrete covers at the verge and leave a clear carriageway.
  for (let i = 1; i < to.length; i++) {
    const p = to[i - 1], q = to[i];
    if (!p || !q) {
      const [x,z] = p || q;
      d.box(x,z,1.8,1.8,.22,P.concrete);
      d.cyl(x,z,.39,.81,P.pipe,.22);
      d.cyl(x,z,.46,.08,P.steel,.39);
      continue;
    }
    d.run(...p,...q,.5,.5,P.pipe,.5);
    const [a,b] = p, [c,e] = q, n = Math.max(1, Math.round(Math.hypot(c-a,e-b)/14));
    for (let k = 0; k < n; k++) d.box(a+(c-a)*k/n,b+(e-b)*k/n,.9,.9,.5,P.concrete);
    if (i===to.length-1) d.box(c,e,.9,.9,.5,P.concrete);
  }
  const [hu, hv] = to.at(-1); for (let i = -1; i <= 1; i++) { d.plate(hu + i * 34, hv, 2.2, 2.2, P.dark, .07); d.plate(hu + i * 34, hv, 3.4, 3.4, paint(YELLOW, P.concrete), .06); }
}
// A patch of a low-rise garrison: barrack blocks in rows with paths between.
function barracks(d, u, v, cols, rows, {du = 84, dv = 34, floors = 3, yaw = 0, seed = 1, roof = P.roofRed} = {}) {
  d.in(u, v, yaw, () => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) office(d, (i - (cols - 1) / 2) * du, (j - (rows - 1) / 2) * dv, du - 18, 13, floors, {hip: true, roof, seed: seed + i * 7 + j}); });
}
// A shared surface across the entire range keeps saddles continuous and
// avoids coplanar skirts wherever the foothills of two peaks overlap.
function relief(g, peaks, seed, base = 0) {
  const positions = [], colors = [], indices = [];
  // Palawan already carries a dense near watershed. Keep the distant
  // crests inside the same per-field geometry budget as the runway.
  const step = peaks.length > 10 ? 150 : 210;
  const smooth = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;
  const ease = t => t * t * (3 - 2 * t);
  function noise(x, z, scale) {
    const i = Math.floor(x / scale), j = Math.floor(z / scale);
    const u = ease(x / scale - i), v = ease(z / scale - j);
    return mix(mix(hash(i,j), hash(i+1,j), u), mix(hash(i,j+1), hash(i+1,j+1), u), v) - .5;
  }
  // A crest tends to follow the chain towards its closest neighbour.
  // Offset its axis so paired shoulders do not form a straight wall.
  const mountains = peaks.map(([x,z,r,h], index) => {
    let angle = hash(seed,index) * Math.PI, closest = r * 1.42;
    for (const [a,b] of peaks) {
      const d = Math.hypot(x-a,z-b);
      if (d && d < closest) {
        angle = Math.atan2(b-z,a-x) + .85 * (hash(index,seed) - .5);
        closest = d;
      }
    }
    return {x,z,r,h, c:Math.cos(angle), s:Math.sin(angle), width:.65+.23*hash(index,seed+1)};
  });
  const west = Math.floor(Math.min(...mountains.map(m=>m.x-m.r)) / step);
  const east = Math.ceil(Math.max(...mountains.map(m=>m.x+m.r)) / step);
  const north = Math.floor(Math.min(...mountains.map(m=>m.z-m.r)) / step);
  const south = Math.ceil(Math.max(...mountains.map(m=>m.z+m.r)) / step);
  const stride = east-west+1, grid = new Int32Array(stride*(south-north+1)).fill(-1);
  for (let j=north; j<=south; j++) {
    const row = mountains.filter(m=>Math.abs(m.z-j*step) <= m.r);
    for (let i=west; i<=east; i++) {
      let x=i*step, z=j*step;
      if (!row.some(m=>(x-m.x)**2+(z-m.z)**2 <= m.r*m.r)) continue;
      // Keep the exact named summit even when it falls between grid points.
      for (const m of row) if (Math.round(m.x/step)===i && Math.round(m.z/step)===j) {
        x=m.x; z=m.z;
        break;
      }
      // Bend the drainage network in world space, then cut narrow stream
      // hollows and smaller tributaries into the longer spurs.
      const u=x+seed*2900, v=z-seed*1300;
      const bend=1750*noise(u,v,3600)+460*noise(v,u,1250);
      const turn=1650*noise(v,-u,3100)+420*noise(-u,v,1030);
      const a=u+bend, b=v+turn;
      const fold=noise(.8*a+.6*b,.8*b-.6*a,2160);
      const branch=noise(a,b,890);
      const hollow=1-smooth(Math.abs(fold+.18*branch),0,.145);
      const spur=.32*fold+.14*branch-.091*hollow+.054*noise(b,-a,430);
      let rise=0;
      for (const m of row) {
        const dx=x-m.x, dz=z-m.z, distance=Math.sqrt(dx*dx+dz*dz)/m.r;
        if (distance>=1) continue;
        const weight=smooth(distance,0,.34);
        const along=(dx*m.c+dz*m.s+.46*weight*bend)/m.r;
        const across=(dz*m.c-dx*m.s+.64*weight*turn)/(m.r*m.width);
        const t=Math.min(1,Math.sqrt(.56*along*along+across*across));
        const edge=1-smooth(distance,.66,.96);
        const shoulder=(1-t)**1.23;
        const profile=.78*shoulder+.22*(1-distance)**1.4;
        const detail=smooth(distance,0,.24)*(1-.74*distance)*spur;
        const y=m.h*edge*Math.max(0,Math.min(1-.29*distance,profile+detail));
        // Round the join only where both mountain flanks have risen.
        const blend=Math.min(120,rise,y);
        rise=Math.max(rise,y)+(blend ? .25*blend*(1-Math.min(1,Math.abs(rise-y)/blend))**2 : 0);
      }
      const canopy=noise(u,v,570)+.48*noise(b,a,1290);
      const rock=smooth(rise+320*fold+160*canopy,850,1560);
      const light=1+.18*canopy+.24*fold-.16*hollow;
      const grass=1-smooth(rise,25,235);
      colors.push((.041+.074*rock+.027*grass)*light, (.086+.047*rock+.022*grass)*light, (.039+.058*rock)*light);
      grid[(j-north)*stride+i-west]=positions.length/3;
      positions.push(x,base+rise,z);
    }
  }
  // Run the diagonal along the contour to soften the grid on slopes.
  // Half cells at the perimeter close each spur down to the datum.
  for (let j=1; j<=south-north; j++) {
    for (let i=1; i<stride; i++) {
      const n=j*stride+i, nw=grid[n-stride-1], ne=grid[n-stride], sw=grid[n-1], se=grid[n];
      if (nw>=0 && se>=0 && (ne<0 || sw<0 ||
          Math.abs(positions[nw*3+1]-positions[se*3+1]) < Math.abs(positions[ne*3+1]-positions[sw*3+1]))) {
        if (sw>=0) indices.push(nw,sw,se);
        if (ne>=0) indices.push(nw,se,ne);
      } else if (ne>=0 && sw>=0) {
        if (nw>=0) indices.push(nw,sw,ne);
        if (se>=0) indices.push(ne,sw,se);
      }
    }
  }
  // These distant ridges start thirty metres below the local plain.
  // Lose only triangles buried at least ten metres below sea level,
  // retaining even the skirts that meet the visible coastline. Compact
  // the vertices too so neither camera uploads unused valley floors.
  const remap = new Int32Array(positions.length / 3).fill(-1);
  let kept = 0, vertices = 0;
  for (let i = 0; i < indices.length; i += 3) {
    if (positions[3*indices[i]+1] < -10 && positions[3*indices[i+1]+1] < -10 &&
        positions[3*indices[i+2]+1] < -10) continue;
    for (let j = 0; j < 3; j++) {
      const index = indices[i+j];
      remap[index] = 0;
      indices[kept++] = index;
    }
  }
  indices.length = kept;
  for (let i = 0; i < remap.length; i++) if (remap[i] === 0) {
    remap[i] = vertices++;
    for (let j = 0; j < 3; j++) {
      positions[3*remap[i]+j] = positions[3*i+j];
      colors[3*remap[i]+j] = colors[3*i+j];
    }
  }
  positions.length = colors.length = 3 * vertices;
  for (let i = 0; i < indices.length; i++) indices[i] = remap[indices[i]];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('tone', new THREE.BufferAttribute(new Float32Array(positions.length / 3 * 2).fill(.5), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = kitMesh(geo);
  mesh.name = 'far relief';
  mesh.userData.blockMetres = 2900;
  mesh.castShadow = mesh.receiveShadow = false;
  // The terrain is already sampled at intervals of 210 metres or less.
  // It never meets the apron and does not need its millimetre tolerance.
  geo.userData.curved = true;
  // The ridges are a backdrop for the low camera. Fade them into the
  // regional terrain before the first foothills can pass under the camera.
  // Otherwise the distant faces cover the landscape for an entire valley.
  const reach = Math.min(...peaks.map(([x, z, r]) => Math.hypot(x, z) - r));
  const lod = new THREE.LOD(), eye = new THREE.Vector3(), centre = new THREE.Vector3();
  lod.name = 'airfield skyline';
  lod.addLevel(mesh, 0);
  lod.addLevel(new THREE.Group(), reach);
  lod.update = function (camera) {
    THREE.LOD.prototype.update.call(this, camera);
    if (!mesh.visible) return;
    const distance = eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(centre.setFromMatrixPosition(this.matrixWorld));
    const t = THREE.MathUtils.smoothstep(distance, reach * .53, reach);
    if (mesh.scale.y === 1 - t) return;
    mesh.scale.y = 1 - t;
    mesh.position.y = base * t;
    mesh.updateMatrixWorld(true);
  };
  g.add(lod);
}
// What a builder gathers besides its works: the other aircraft on its ramps, in the field's frame (`way` is the
// nose's direction from the runway's own: 0 along it, 90 toward +v), the aerials that turn, and local wind markers.
const extras = (F, group) => {
  const planes = [], socks = [];
  return {planes, socks, nav:navigationAids(group, F.elevation),
    contacts(d) { rampContacts(d,planes,F.surface-F.elevation); },
    sock(d, u, v) { windsock(d, u, v); socks.push(toSite(F, [u, v])); },
    plane(kind, u, v, way) { const [x, z] = toSite(F, [u, v]); planes.push({kind, x, z, heading: F.bearing + way}); },
    row(kind, u0, v, n, pitch, way) { for (let i = 0; i < n; i++) this.plane(kind, u0 + i * pitch, v, way); },
  };
};

// ------------------------------------------------------------------------------------------------- Andersen
// Knowledge: two parallel runways, 06L/24R and 06R/24L; the main ramp and the base south of them, a second ramp
// north; the munitions area in the forest to the west; the field on a limestone plateau that ends in cliffs above
// a narrow coastal terrace, Tarague's beach below them to the north, Pati Point to the east, Ritidian Point at the
// island's north-west tip, the wartime Northwest Field beyond the forest, and the village of Yigo to the south. A
// bomber base: heavy bombers, tankers and transports stand on its ramp, a helicopter squadron on the north ramp.
// Fill: every building, street, stand and distance; the coast is drawn from memory of the map, not from a survey.
// The distinctive double row of pale parking bays at Andersen. Each stretch between
// crossways has a single outline so the seams, weathering and shadows run across it.
function centralRamp(pave, d, north, lights) {
  const half = 22;
  for (let j = 1; j < north.cross.length; j++) {
    const a = north.cross[j - 1] + 11.5, b = north.cross[j] - 11.5;
    const edge = sign => {
      const at = (u, v) => [u, sign * v];
      const row = [at(a, half + 25), at(a + 25, half)];
      for (let i = 0; i < 16; i++) {
        const u = a + 100 + 86 * i;
        const small = hash(u, sign) < .24, w = small ? 14 : 32, depth = small ? 78 : 96;
        if (hash(u, sign + 6) < .1) continue;
        row.push(at(u - w - 7, half), at(u - w, half + 7), at(u - w, depth - 6),
          at(u - w + 6, depth), at(u + w - 6, depth), at(u + w, depth - 6),
          at(u + w, half + 7), at(u + w + 7, half));
        const stop = sign * (depth - 16);
        d.line(u, 0, u, stop, .32, yellow);
        d.line(u - 5, stop, u + 5, stop, .42, yellow);
        d.stain('grime', u, stop * .75, 1.6 * w, 44, 0, true);
        d.stain('oil', u + 3, stop * .8, 4, 5, hash(i, j), true);
        lights.lamp(u + w - 3, sign * (depth + 1), 'blue', .64);
      }
      return row.concat([at(b - 25, half), at(b, half + 25)]);
    };
    pave.lay([...edge(-1), ...edge(1).reverse()], {...pave.concrete, color: 0xb8b5ab}, 0);
    d.line(a - 11.5, 0, b + 11.5, 0, .38, yellow);
    d.stain('rubber', (a + b) / 2, 0, b - a, 2, 0, false, .03);
  }
}

function andersen(g, F, rnd) {
  const site = p => toSite(F, p), top = F.elevation, X = extras(F, g);
  sea(g, 16000, 0x163f5c);
  const coast = northCoast(g);
  // The limestone escarpment above the beach drops back into a wooded
  // saddle landward. The valley floor connects on to the next district.
  const rim = [[-11000, 5800], [-10200, 4000], [-9400, 2670], [-8950, 600], [-8600, -2300],
    [-8150, -5000], [-7750, -6300], [-7250, -6700], [-6500, -6250], [-5400, -5300],
    [-4250, -4350], [-3150, -3500], [-2050, -2950], [-750, -2710], [560, -2660],
    [1410, -2710], [2080, -2150], [2680, -1270], [3350, -750], [3450, -150], [3250, 900],
    [2980, 2300], [2500, 3700], [1950, 5120], [-1250, 5990], [-3360, 7110], [-5230, 7480],
    [-7400, 8090], [-9460, 7680], [-10980, 6720], [-11000, 5800]];
  const plateau = eased(rim).slice(0, -1);
  const bluff = bluffOf(plateau, top, coast);
  land(g, bluff.outline, {h: top, color: 0x566447, kind: 'scrub', edge: 'none', surface: bluff});
  // Mount Santa Rosa, the one hill on the plateau, south of the field
  const hill = rounded([[1150, 3900], [1700, 3500], [2150, 4000], [2000, 4700], [1350, 4800]], 4);
  land(g, hill, {h: top + 62, color: 0x526043, kind: 'scrub', edge: 'beach', relief: 22});
  const pave = pavements(g, F, {runwayColor: 0xaaa8a1}), d = draft({patina: true}), turn = (90 - F.bearing) * RAD, lights = lighting(F), N = F.north, s = F.side, back = F.apron.far, r1 = F.runways[1];
  // the far runway's side: cross taxiways between the two runways, its parallel taxiway, the north ramp and the dispersals west of it
  for (const u of N.cross) pave.cross(u,r1.v+30.5,F.runways[0].v-30.5);
  pave.strip(northTaxiway(N),pave.concrete,N.cross[0]-11.5,N.taxiway);
  const western = westernTaxiway(F);
  pave.lay(western.outline, {...pave.concrete,color:0xaba8a0});
  for (const u of northEntries(N)) pave.cross(u,N.taxiway+11.5,r1.v-30.5);
  for (const u of rotorLinks) pave.cross(u,N.apron.near,N.taxiway-11.5,pave.concrete,12);
  // the fighters' ramp at the eastern end of the main apron, and the engine run-up pad at the western
  pave.cross(1560,F.taxiway+11.5,640,pave.concrete,14);
  const fenceLine = [[-2350, -1820], [2150, -1820], [2250, 1250], [1720, 3300], [-2050, 3300], [-2400, 1200]];
  const hangar = maintenanceHalls(g, F, d, turn);
  onAirfield(d, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F, g);
      centralRamp(pave, d, N, lights);
      d.line(N.cross[0], N.taxiway, N.cross.at(-1), N.taxiway, .3, yellow);
      for (const u of N.cross) d.line(u, r1.v, u, F.runways[0].v, .3, yellow);
      northGuidance(d, F, lights);
      westernMarkings(d,F,western,lights);
      apronEquipment(d,F);
      for (const u of northEntries(N)) for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(u - 11, r1.v - 72.5 - o, u + 11, r1.v - 72.5 - o, .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0);
      dispersalMarkings(d, N, lights);
      // the north ramp: helicopter spots
      for (let i = 0; i < 6; i++) d.helipad(N.apron.a + 90 + i * 160, (N.apron.near + N.apron.far) / 2, 14, slab);
      // the long main apron east of the detachment's stands: nose-in bays for the heavy aircraft, each numbered
      for (let u = -640, i = 0; u <= F.apron.b - 110; u += 150, i++) { d.line(u, F.lane, u, F.back - 60, .3, yellow); d.line(u - 9, F.back - 60, u + 9, F.back - 60, .4, yellow, .07); d.stain('oil', u, F.back - 110, 5, 4, 0, true); d.stain('grime', u, F.back - 120, 30, 44, 0, true);
        d.figures(String(11 + i), u + 14, F.lane + 26, 4, white, .07, Math.PI);
        for (const e of [-1, 1]) d.line(u + e * 68, F.lane + 16, u + e * 68, F.back - 24, .2, white, .06, 2, 2); }
      // the fighters' ramp: a lane and eight places under sunshades
      d.line(1310, 668, 1630, 668, .3, yellow); d.line(1560, F.taxiway, 1560, 668, .3, yellow);
      for (let i = 0; i < 8; i++) { const u = 1335 + i * 40; d.line(u, 668, u, 745, .3, yellow); d.figures(String(31 + i), u + 6, 690, 2.6, white, .07, Math.PI); }
    }, .3);
    // ---- on the ramps. The heavy bays: a bomber task force's four, three tankers, two transports; fighters under the shades;
    // the helicopter squadron on the north ramp; a transport on a dispersal.
    X.row('bomber', -640, back - 86, 4, 150, 90); X.row('tanker', -40, back - 82, 3, 150, 90); X.row('airlifter', 560, back - 88, 2, 150, 90); X.plane('hercules', 860, back - 78, 90);
    const sunshade = apronShades(g, F.surface);
    X.row('fighter', 1335, 752, 6, 40, 90);
    for (let i = 0; i < 8; i++) sunshade(d, 1335 + i * 40, 752, 18, 24);
    for (const i of [0, 1, 2, 4]) X.plane('helicopter', N.apron.a + 90 + i * 160, (N.apron.near + N.apron.far) / 2, i % 2 ? -100 : -80);
    X.plane('tanker', 780, -690, 200); X.plane('hercules', -1180, -700, 30);
    // Light the two occupied turnouts. Keep the masts beyond the circle
    // and to one side of the service drive into the eastern pad.
    for (const [u,v] of [[780,-690],[-1180,-700]]) {
      apronMast(d, lights, u+14, v-48, 16, v, 51);
      d.claim(u+14,v-48,3,3);
    }
    // ---- the detachment's hangars behind its stands, and the heavy hangars and docks along the back of the apron
    for (const u of [-1170, -930]) hangar(u, back + 54, 100, 74, 24, {yaw: Math.PI, open: u < -1000 ? .5 : 0});
    groundStation(d, -1395, back + 44, 0, true);
    for (const [u, l] of [[-520, 96], [-330, 96], [200, 130], [420, 96], [900, 110]]) hangar(u, back + 52, l, 70, 22, {yaw: Math.PI});
    d.shed(-730, back + 38, 70, 40, 12, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI}); d.shed(640, back + 36, 90, 38, 11, {roof: P.roofBlue, doors: 4, seed: 4, yaw: Math.PI});
    d.shed(1120, back + 34, 80, 34, 10, {roof: P.roofGrey, doors: 3, seed: 5, yaw: Math.PI});
    // the fighters' two alert shelters and their squadron building
    for (const u of [1380, 1440]) shelter(d, u, 860, Math.PI); d.shed(1560, 870, 70, 26, 8, {roof: P.roofBlue, doors: 2, seed: 31, yaw: Math.PI});
    // the tower, base operations and the passenger terminal with its car park
    controlTower(d, -40, back + 60, 44); d.shed(60, back + 44, 60, 22, 8, {style: 'flat', seed: 6}); parking(d, 60, back + 82, 20, 1, {seed: 3, fill: .6});
    d.shed(1010, back + 92, 90, 34, 9, {style: 'flat', roof: P.roofFlat, seed: 32}); parking(d, 1010, back + 138, 30, 2, {seed: 13, fill: .6});
    guamHangars(d, pave, F);
    apronRoads(d, F);
    for (const u of guamMasts.long) apronMast(d, lights, u, back + 6, 24, back - 34);
    for (const u of guamMasts.east) apronMast(d, lights, u, 806, 22, 740, 70);
    lights.lamp(-40, back + 60, 'white', 3.4, 45); lights.lamp(-40, back + 60, 'red', 1, 47);
    // the fire station by the taxiway; the engine test cell on its own pad at the western end, its exhaust toward the forest
    fireStation(d, 1420, 1010, Math.PI); testCell(d, -1800, 700, 0); d.road([[-1740, 700], [-1500, 700]], 8, P.concrete);
    // the fuel farm east of the base, its second farm, and the pipeline to the hydrants on the main apron
    fuelFarm(d, 1900, 1150, 2, 3, 14, 14, [[1860, 1100], [1700, 1100], [1700, 1097], null, [1700, 1083], [1700, 900], [1497, 900], null, [1483, 900], [1240, 900]]); d.tankFarm(1900, 1560, 3, 1, 9, 11); d.run(1900, 1230, 1900, 1540, .5, .5, P.pipe, .5);
    // ---- the base south of the flight line: the road behind the hangars, the streets, the squadrons' buildings, dormitories,
    // the exchange and commissary, chapel, school, gymnasium, sports grounds, the family housing and the golf course
    serviceRoad(d, housing(d), [-1850, 1090], [2100, 1090], 9);
    for (const v of [1420, 1800, 2360]) serviceRoad(d, housing(d), [-1850,v], [1650,v], 7);
    serviceRoad(d, housing(d), [-1850,3230], [1650,3230], 6);
    for (const u of [-1850, -1700, -1100, -500, 100, 700, 1300, 1650])
      serviceRoad(d, housing(d), [u,1090], [u,3230], u % 600 ? 6 : 7);
    d.road([[2100, 1090], [2180, 300], [2160, -900], [1950, -1750]], 7); d.road([[-1850, 1090], [-2280, 400], [-2280, -1000], [-2000, -1750]], 7); d.road([[-2000, -1750], [1950, -1750]], 6);
    office(d, -1400, 1180, 120, 20, 4, {seed: 11, walkTo:23.4});
    parking(d, -1400, 1218, 30, 1, {seed: 5, fill: .6});
    office(d, -800, 1190, 90, 18, 3, {seed: 12});
    d.shed(-250, 1200, 110, 44, 12, {roof: P.roofBlue, doors: 5, seed: 13, apron: 12});
    d.shed(380, 1200, 120, 50, 13, {roof: P.roofGrey, doors: 5, seed: 14, apron: 12}); d.shed(1000, 1210, 100, 44, 12, {roof: P.roofBlue, doors: 4, seed: 15, apron: 12}); d.containers(1000, 1300, 6, 4, 2, {seed: 5});
    motorPool(d, -1400, 1330, 150, 54, 0, 3); motorPool(d, 380, 1330, 130, 50, 0, 4);
    for (const u of [-1400, -800, -200, 400, 1000]) barracks(d, u, 1620, 1, 3, {du: 114, dv: 54, floors: 3 + (Math.abs(u) % 3 === 0 ? 1 : 0), seed: Math.round(u / 10)});
    d.claim(-800, 1960, 150, 96); d.plate(-800, 1960, 150, 96, P.lawn, .05); d.pole(-800, 1960, .2, 18, P.white); d.court(-560, 1900); d.court(-560, 1930); d.shed(-200, 1940, 70, 40, 10, {roof: P.roofGreen, style: 'vault', seed: 16}); parking(d, -200, 1990, 24, 2, {seed: 7, fill: .5});
    pool(d, -330, 2080); chapel(d, 150, 1900, 0); pitch(d, -1400, 2070, 0, true); diamond(d, -1050, 2190, 0); diamond(d, 820, 2150, Math.PI / 2);
    d.shed(500, 1930, 110, 70, 9, {roof: P.roofGrey, style: 'flat', seed: 17}); parking(d, 500, 2030, 40, 2, {seed: 8, fill: .7}); d.shed(500, 2200, 90, 56, 9, {roof: P.roofFlat, style: 'flat', seed: 18}); parking(d, 500, 2280, 34, 2, {seed: 9, fill: .6});
    waterTower(g, d, top, 1150, 1950); waterTower(g, d, top, -1820, 2500, 26);
    office(d, 1050, 2130, 80, 16, 2, {seed: 19}); office(d, 1050, 2200, 80, 16, 2, {seed: 20}); pitch(d, 1220, 2230, Math.PI / 2); d.court(950, 2290);
    d.shed(-1500, 1960, 60, 30, 8, {roof: P.roofGrey, seed: 33}); d.box(-1560, 1960, 8, 8, 12, P.cream); for (const v of [1940, 1980]) d.cyl(-1440, v, 5, 7, P.tank);
    // the main gate on the road south to Yigo, and the back gate toward the north-west
    d.road([[-2330,300],[-2280,300]], 7);
    gate(d, -500, 3264, 0); gate(d, -2330, 300, Math.PI / 2);
    // ---- north of the far runway: the north ramp's hangars, the helicopter squadron, and the munitions area in three
    // groups, earth-covered magazines in rows behind banks, set apart in the forest
    for (const u of [-520, -300]) hangar(u, N.apron.far - 50, 80, 60, 18); d.shed(-60, N.apron.far - 34, 70, 30, 9, {roof: P.roofBlue, doors: 3, seed: 21}); d.shed(180, N.apron.far - 30, 50, 24, 7, {style: 'flat', seed: 22});
    for (const u of guamMasts.north)
      apronMast(d, lights, u, N.apron.far - 6, 24, N.apron.far + 34);
    magazines(d, -1960, -1250, 7, 4, {lights, through:-1080}); magazines(d, -1300, -1250, 6, 4, {lights, through:-1080}); magazines(d, 380, -1250, 6, 2, {lights});
    d.road([[-2280, -1000], [-2170, -1080], [800, -1080]], 7);
    d.road([[240,-1080], [240,-1219], [330,-1219]], 6); northServiceRoad(d);
    // navigation aids: a localiser beyond each end of each runway, glide paths beside the touchdown zones, windsocks,
    // the surveillance radar, the beacon, and the satellite station on the cliff side
    for (const rw of F.runways) { X.nav.localiser(d, rw.a - 330, rw.v); X.nav.localiser(d, rw.b + 330, rw.v); X.nav.glide(d, rw.a + 330, rw.v - Math.sign(rw.v) * 130); X.nav.glide(d, rw.b - 330, rw.v - Math.sign(rw.v) * 130); }
    workshopTurn(d);
    inspectionTracks(d,F);
    X.sock(d, -1200, 185); X.sock(d, 1200, 185); X.nav.radar(d, 300, -185, 20); X.nav.beacon(d, 1100, -980); d.aerial(1250, -1150, 30);
    for (const [u, v, r] of [[1500, -1320, 9], [1580, -1250, 6], [1420, -1260, 6]]) { d.cyl(u, v, r * .6, 3, P.cream); d.ball(u, v, r, P.white, 3 + r * .7); d.claim(u, v, r * 2 + 6, r * 2 + 6); }
    d.shed(1500, -1420, 40, 16, 5, {style: 'flat', seed: 23});
    const spans = perimeter(d, fenceLine, [[-500,3300,12], [-2385,300,8], [-518,-1820,6]]);
    g.add(chainLink(spans, top, turn));
    airside(d, F, lights);
    reserveCircuits(F, housing(d).plots);
    quarter(d, -100, 1745, 3300, 1150, 44);
    // family housing: two neighbourhoods on streets of their own, south of the base's centre
    town(d, -1250, 2800, 1100, 700, {seed: 41, block: 74, fill: .9, tall: 0, keep: () => true, roofs: [P.roofGrey, P.roofRed, P.roofFlat, P.roofGrey]});
    town(d, 950, 2800, 1100, 700, {seed: 42, block: 74, fill: .9, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey, P.roofGreen, P.roofGrey]});
    town(d, -150, 2800, 700, 700, {seed: 43, block: 74, fill: .85, tall: .05, keep: () => true, roofs: [P.roofGrey, P.roofFlat]});
  });
  // ---- beyond the fence: the road to Yigo and the village, the road down to Tarague beach, the old runways of Northwest
  // Field in the forest, the tracking station by it, and the lighthouse road to Ritidian
  const e = d.district(), inner = fenceLine.map(site), inBase = (x, z) => within(inner, x, z), onTop = (x, z) => within(plateau, x, z);
  const low = draft();
  islandVillages(town, e, low, (x, z) => onTop(x, z) && !inBase(x, z),
    (x, z) => within(coast, x, z) && !within(bluff.outline, x, z), site([-500, 3300]), bluff);
  // Northwest Field: two wartime runways and their taxi loops, the concrete weathered and the forest at their edges
  e.in(-5600, -1900, (90 - 62) * RAD, () => {
    e.claim(0, -37, 2600, 1580);
    for (const v of [-420, 420]) { e.plate(0, v, 2500, 46, P.old, .05); e.stain('grime', 0, v, 2400, 30, 0, false, .06); for (let i = 0; i < 9; i++) e.plate(-1100 + i * 270 + 40 * hash(i, v), v + (hash(i, 3) - .5) * 26, 60 + 50 * hash(i, 5), 9, GRASSED, .07); }
    e.plate(0, 0, 2500, 20, P.old, .05); for (const u of [-1230, -400, 400, 1230]) e.plate(u, 0, 20, 860, P.old, .05);
    for (let i = 0; i < 10; i++) { const u = -1100 + i * 240; e.spot(u, 640, 38, P.old, .05); e.plate(u, 540, 14, 200, P.old, .05); }
    // the missile-defence battery's pads and the tracking station's domes
    e.plate(300, -760, 240, 150, P.gravel, .05); for (let i = 0; i < 5; i++) e.lorry(210 + i * 44, -770, .3, 0x6a7153, true); e.fence([[170, -850], [430, -850], [430, -670], [170, -670], [170, -850]], 2.8);
    for (const [u, v, r] of [[-900, -820, 12], [-820, -900, 8], [-980, -900, 8]]) { e.cyl(u, v, r * .6, 4, P.cream); e.ball(u, v, r, P.white, 4 + r * .7); } e.shed(-900, -960, 60, 18, 5, {style: 'flat', seed: 51});
  });
  e.road([[-3400, 300], [-4800, -900], [-5600, -1900]], 7); e.road([site([-2330, 300]), site([-2450, 300]), [-3400, 300]], 7);
  // the road down the cliff to Tarague, and the beach's pavilions; the road on to Ritidian and its lighthouse
  const [tarague, beach] = bluff.road(0), [ritidian, cape] = bluff.road(1);
  e.road([site([-640, -1080]), [-1500, -2550], tarague], 6);
  e.road([[-5600, -1900], [-6600, -4300], ritidian], 6);
  railings(e, bluff, top);
  low.road([beach, [-2900, -3700]], 6, P.gravel);
  low.road([cape, [-7500, -7250]], 6, P.gravel);
  low.road([[-2900, -3700], [-2300, -3420], [-1300, -2950]], 5, P.gravel); for (let i = 0; i < 6; i++) { low.box(-2700 + i * 190, -3640 + i * 96, 14, 8, 3, P.cream); low.plate(-2700 + i * 190, -3640 + i * 96, 15, 9, P.roofGreen, 3.02); }
  low.carPark(-2500, -3470, 16, 1, {seed: 3, fill: .3, yaw: -.45}); low.cyl(-7500, -7250, 3, 22, P.white); low.cone(-7500, -7250, 3.4, 4, P.red, 22); low.box(-7470, -7220, 14, 8, 3.2, P.cream);
  weatherWorks(low.build(g, 3));
  fieldEdge(g, d, F, [[-1680, 1300, -1000, -330, 94], [-1840, 1540, 1170, 120, 50],
    [-2240, -2160, -211, 430, 42], [2080, 2150, -245, 433, 52], [2250, 2490, -30, 822, 83]],
    (x, z) => onTop(x, z) && !e.taken(x, z, 8));
  plateauGroves(e, (x, z, radius) => onTop(x, z) && !inBase(x, z) && !within(hill, x, z)
    && !low.taken(x, z, radius) && !d.taken(x, z, radius)
    && Math.abs(bluff.heightAt(x, z) - top) < .01);
  const grove = bluffWoods(bluff, (x, z, radius) => !within(hill, x, z) && !inBase(x, z)
    && within(coast, x + 23, z) && within(coast, x - 23, z)
    && within(coast, x, z + 23) && within(coast, x, z - 23)
    && !e.taken(x, z, radius) && !low.taken(x, z, radius));
  woodland(g, [grove], leaves, false, false, 7400);
  const {roads, walks} = neighbourhoods(g, [d, e, low], F, leaves, lights);
  X.contacts(d);
  hangar.build();
  andersenApron(g, F);
  weatherWorks(d.build(g, top));
  const field = (x, z) => { const [u, v] = toField(F, [x, z]); return u > -2100 && u < 2100 && v > -800 && v < 660; };
  dress(g, rnd, -4200, -3400, 3400, 4800, {trees: 420, huts: 0, crowns, y: top, keep: (x, z) => onTop(x, z) && !field(x, z) && !d.taken(x, z, 9) && !e.taken(x, z, 9) && !inBase(x, z)});
  // the base's own trees, thick between its streets
  dress(g, rnd, -2600, -1200, 2600, 3700, {trees: 900, huts: 0, crowns, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return inBase(x, z) && v > 960 && !d.taken(x, z, 6); }});
  dress(g, rnd, -9800, -7600, 4000, 5500, {trees: 260, huts: 0, crowns, y: 3, keep: (x, z) => !onTop(x, z) && within(coast, x, z)});
  return {d, lights, turn, y: top + .3, tower: [-40, F.apron.far + 60, 45], roads, walks, extras: X};
}

// ------------------------------------------------------------------------------------------------- Basa
// Knowledge: one runway, 03/21; the air force's base, aprons and hangars on its south-eastern side; the Philippine Air
// Force's fighter wing lives here (FA-50s), and a large new apron, fuel storage and a warehouse have been built on
// it for visiting transports; the town of Floridablanca to the south-west; rice fields on every side; a broad
// river bed of lahar sand beside the western neighbourhoods; Mount Pinatubo and the Zambales range to the west and Mount Arayat
// alone on the plain to the north-east. Fill: every building, street, stand, canal and distance.
function basa(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p), X = extras(F, g);
  // The Pampanga plain is the world's own sheet of country, fields and all: this place lays ground of its own only
  // for the airfield and the base inside the fence, the river bed and the town's yards. Nothing of it is a square.
  const fenceLine = basaFence;
  land(g, fenceLine.map(site), {h: top, color: 0x5f6c48, kind: 'grass', edge: 'none', finish: basaInfield(F)}).name = 'Basa infield';
  // the lahar river from the Zambales mountains: a broad bed of grey sand and gravel bars, braided channels down it
  const bed = BASA_BED;
  const bars = land(g, bed, {h: top - .1, color: 0xb3ad9b, kind: 'sand', edge: 'none'});
  bars.name = 'braided river';
  bars.userData.underBridge = true;
  const pave = pavements(g, F, {runwayColor: 0x75787a}), d = draft({patina: true}), turn = (90 - F.bearing) * RAD, lights = lighting(F), s = F.side, back = F.apron.far;
  // the new apron for visiting transports south of the main one, and the alert apron north of it
  pave.lay(basaRamp(transportRamp), pave.concrete, -250);
  for (const u of [760,1140]) pave.cross(u,F.taxiway-11.5,-225,pave.concrete,14);
  pave.lay(box(F.apron.b, -367, 580, F.apron.far), pave.ramp).name = 'Basa helicopter stand';
  pave.lay(box(-1010, -225, -650, -330), pave.ramp);
  pave.cross(-830,F.taxiway-11.5,-225,pave.concrete,14);
  const hangar = maintenanceHalls(g, F, d, turn);
  onAirfield(d, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F, g);
      d.line(720, -250, 1180, -250, .3, yellow); for (const u of [760, 1140]) d.line(u, F.taxiway, u, -250, .3, yellow);
      for (let i = 0; i < 3; i++) { const u = 800 + i * 150; d.line(u, -250, u, -350, .3, yellow); d.line(u - 9, -350, u + 9, -350, .4, yellow, .07); d.figures(String(21 + i), u + 12, -268, 3.4, white, .07); d.stain('grime', u, -320, 40, 44, 0, true); d.stain('oil', u, -330, 5, 4, 0, true); }
      d.line(-990, -250, -670, -250, .3, yellow); d.line(-830, F.taxiway, -830, -250, .3, yellow);
      for (let i = 0; i < 4; i++) { const u = -960 + i * 86; d.line(u, -250, u, -292, .3, yellow); d.figures(String(31 + i), u + 6, -262, 2.6, white, .07); }
      // the fighters' places on the main apron east of the detachment's stands
      for (let i = 0; i < 8; i++) { const u = 40 + i * 58; d.line(u, F.lane, u, -330, .3, yellow); d.figures(String(5 + i), u + 6, F.lane - 14, 2.8, white, .07); d.stain('grime', u, -322, 12, 14, 0, true); }
    }, .3);
    // ---- on the aprons: the fighter wing's light fighters under their shades and on alert, a transport and visitors
    basaFighterLine(d, X, apronShades(g, F.surface));
    X.plane('hercules', 800, -328, 90); X.plane('airlifter', 950, -322, 90); X.plane('hercules', -480, -330, 90);
    basaShelters(g, F, d); X.plane('lightFighter', -960, -258, 90); X.plane('lightFighter', -788, -258, 90);
    // ---- the flight line: the detachment's hangar and ground station, the wing's maintenance hangars, squadron buildings
    d.hangars(-420, back - 24, 4, 26, 34, 9, {open: [1]}); hangar(-250, back - 42, 86, 60, 18, {open: .4}); hangar(-110, back - 40, 70, 56, 16);
    groundStation(d, 20, back - 30, 0, true);
    apronAccess(d, back);
    fighterBays(d, back, lights);
    welcomeApron(d, lights, back);
    hangar(900, -470, 110, 64, 20, {open: .3}); d.shed(1090, -462, 90, 44, 11, {roof: P.roofBlue, doors: 4, seed: 24, apron: 12}); d.containers(1150, -520, 5, 3, 2, {seed: 9});
    for (const u of [-520, 150, 330]) office(d, u, back - 76, 60, 13, 2, {seed: Math.round(u)});
    // the tower, base operations and the fire station between the two aprons
    controlTower(d, 600, -330, 30, Math.PI);
    d.block(607, -419, 46, 17, 2, {roof: P.roofGrey, seed: 4});
    fireStation(d, 600, -264, 0);
    lights.lamp(600, -330, 'white', 3.2, 31); lights.lamp(600, -330, 'red', 1, 33);
    // Gaps between the flight-line buildings keep masts out of the door tracks.
    for (const u of [-500, -333, -187, -51, 103, 221, 375, 477]) apronMast(d, lights, u, back - 5, 24, back + 34);
    for (const u of [760, 950, 1140]) apronMast(d, lights, u, -426, 24, -350);
    for (const u of [-960, -760]) apronMast(d, lights, u, -336, 20, -280, 56);
    // the engine test cell at the northern end, its exhaust toward the fields; the fuel farm and its pipeline to the apron
    testCell(d, -1330, -520);
    d.road([[-1272, -520], [-1254, -520], [-1010, -300]], 8, P.concrete);
    d.road([[-1505, -430], [-1420, -430], [-1294, -470], [-1254, -520], [-1000, -520]], 6, P.tarmac, .093);
    fuelFarm(d, -800, -560, 2, 2, 8, 10, [[-760, -530], [-640, -530], [-640, -527], null, [-640, -513], [-640, -410], [-500, -410]]);
    // the munitions area in the southern corner, behind its banks and its own fence
    magazines(d, 1250, -640, 4, 2, {lights}); d.road([[1100, -520], [1120, -565], [1150, -609], [1200, -609]], 6);
    // ---- the base behind the flight line: headquarters and parade ground, barracks, family housing, chapel, school,
    // hospital, exchange, gymnasium, sports grounds, the motor pool, power house and water tower
    serviceRoad(d, housing(d), [-1000,-520], [1100,-520], 8);
    serviceRoad(d, housing(d), [-1000,-660], [1100,-660], 6);
    serviceRoad(d, housing(d), [-1000,-800], [1530,-800], 6);
    d.road([[-1000, -930], [1530, -930]], 5, P.gravel);
    serviceRoad(d, housing(d), [1530,-930], [1530,-700], 6);
    serviceRoad(d, housing(d), [1530,-700], [1600,-700], 7, {green:false});
    for (const u of [-1000, -700, -400, -100, 200, 500, 800, 1100])
      serviceRoad(d, housing(d), [u,-930], [u,-520], u % 300 ? 5 : 6);
    office(d, -250, -575, 90, 16, 3, {seed: 7, walkTo:17.4});
    parking(d, -250, -545, 22, 1, {seed: 4, fill: .5});
    d.claim(-250, -615, 110, 40);
    d.plate(-250, -615, 110, 40, P.lawn, .05);
    d.pole(-250, -615, .18, 16, P.white);
    barracks(d, 50, -590, 1, 3, {du: 96, dv: 32, seed: 8}); barracks(d, 350, -590, 1, 3, {du: 96, dv: 32, seed: 9});
    chapel(d, -550, -600, 0); d.shed(650, -590, 70, 40, 9, {roof: P.roofGreen, style: 'vault', seed: 11}); d.court(650, -630); d.court(690, -630);
    office(d, 950, -590, 80, 16, 2, {seed: 12}); d.plate(950, -560, 12, 12, P.white, .06); d.figures('H', 950, -560, 8, paint(0xb5382c, P.concrete), .08);
    d.shed(-850, -730, 70, 46, 8, {roof: P.roofFlat, style: 'flat', seed: 13}); parking(d, -850, -690, 24, 1, {seed: 5, fill: .6});
    motorPool(d, -550, -730, 120, 52, 0, 2); d.shed(-940, -860, 44, 22, 8, {roof: P.roofGrey, seed: 14}); d.box(-900, -860, 6, 6, 14, P.brick); for (const u of [-985, -1005]) d.cyl(u, -880, 5, 6, P.tank);
    for (const u of [-250, 50]) { office(d, u, -730, 96, 14, 2, {seed: 15 + u}); office(d, u, -765, 96, 14, 2, {seed: 16 + u}); } pitch(d, 382, -739, 0, true); d.court(246, -700); d.court(246, -725);
    town(d, 870, -730, 300, 130, {seed: 21, block: 60, fill: .95, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey]});
    town(d, 500, -870, 1500, 100, {seed: 22, block: 52, fill: .9, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey, P.roofGreen]});
    waterTower(g, d, top, 1150, -700, 22); d.aerial(-1060, -600, 30);
    reserveCircuits(F, housing(d).plots);
    // Keep the family quarters together by the southern entrance. The
    // central part of the campus is a succession of open, shaded lawns.
    quarter(d, -550, -865, 260, 130, 45, {block: 65, fill: .72, tall: .1});
    // the main gate on the road to Floridablanca, and the southern gate
    gate(d, -400, -960, 0); gate(d, 1620, -700, Math.PI / 2);
    // ---- west of the runway: old dispersals grown over, the surveillance radar, the beacon, glide paths, windsocks
    for (const [u, v] of [[-800, 170], [-300, 190], [400, 180], [900, 165]]) { d.plate(u, v, 46, 40, P.old, .05); d.plate(u, 90 + (v - 90) / 2, 12, v - 90, P.old, .05); d.stain('grime', u, v, 40, 30, 0, true); }
    X.nav.glide(d, -960, 125); X.nav.glide(d, 960, 125); X.sock(d, -1150, 95); X.sock(d, 1150, 95); X.nav.radar(d, 100, 205); X.nav.beacon(d, -500, 215);
    X.nav.localiser(d, -1480, 0); X.nav.localiser(d, 1480, 0);
    const spans = perimeter(d, fenceLine, [[-400,-960,12], [1629,-700,13], [-1520,177,9], [1515,177,9]]);
    g.add(chainLink(spans, top, turn));
    airside(d, F, lights);
    basaGroves(d, housing(d), fenceLine);
  });
  // ---- the country: the highway west of the base, Floridablanca, the barangays along the roads, irrigation canals, farm tracks
  const inner = fenceLine.map(site), outer = inner.map(([a, b]) => [a * 1.03, b * 1.03]);
  const {d: plain, free, banks, trees, addClock} = ricePlain(town, site, (x, z) => within(outer, x, z), top);
  for (const u of gardenTrees) {
    const [x, z] = site([u, back - 18]);
    trees.push({x, z, y: top, r: 2.15, palm: false});
  }
  fieldEdge(g, d, F, [[-2370, 2530, 320, 140, 202], [-2500, 2700, 760, 500, 250],
    [-2400, 2300, 1470, 560, 210], [-2000, 2000, -1160, -580, 130]],
    (x, z) => free(x, z) && !plain.taken(x, z, 4.7), trees);
  woodedBanks(g, plain, plainHeight, leaves, banks);
  banks.finish(g, plainHeight);
  const {roads, walks} = neighbourhoods(g, [d, plain], F, leaves, lights);
  weatherWorks(plain.build(g, plainHeight));
  X.contacts(d);
  hangar.build();
  weatherWorks(d.build(g, top));
  dress(g, rnd, -3450, -3450, 3450, 3450, {trees: 420, huts: 0, crowns, y: plainHeight,
    keep: (x, z) => free(x, z) && plain.taken(x, z, 30) && !plain.taken(x, z, 4)});
  // the base's own trees: along its streets and round its buildings, none on the airfield
  dress(g, rnd, -2300, -2300, 2300, 2300, {trees: 520, huts: 0, crowns, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return within(inner, x, z) && v < -445 && !d.taken(x, z, 5) && (u < 1100 || v < -900); }});
  // Mount Arayat alone on the plain to the north-east; Pinatubo and the Zambales range along the west; Natib to the south
  relief(g, [[26900, -23800, 6200, 1026], [-15000, -16700, 9500, 1486], [-21000, -15500, 9000, 1580], [-20000, -25000, 9000, 1350], [-24500, -8000, 9000, 1150], [-26000, 1500, 9500, 950], [-23000, 10000, 9000, 760],
    [-9700, 31000, 10500, 1253], [-30000, -18000, 11000, 1400], [-31000, -4000, 11000, 1100],
    [24700, -16400, 8400, 390], [27300, -9800, 6900, 260], [23700, -4700, 6200, 225], [28500, 2200, 8100, 290]], 7, top - 30);
  return {d, lights, turn, y: top + .3, tower: [600, -330, 31], roads, walks, extras: X, tick: addClock(g)};
}

// ------------------------------------------------------------------------------------------------- Antonio Bautista
// The city and fence contain thousands of blocks resting on the ground.
// Omit the buried bottom pair at construction, before the kit records
// paint and tower ranges. Raised boxes still need all six faces.
function cityDraft() {
  const d = draft({patina: true}), box = d.box;
  const unit = new THREE.BoxGeometry();
  unit.setIndex([...unit.index.array].filter(i => unit.attributes.normal.getY(i) >= 0));
  const shell = unit.toNonIndexed();
  d.box = (x, z, l, w, h, paint, y = 0, yaw = 0) => d.level + y === 0
    ? d.put(shell, paint, x, y + h / 2, z, l, h, w, yaw)
    : box(x, z, l, w, h, paint, y, yaw);
  return d;
}

// Knowledge: Puerto Princesa's one runway, 09/27, shared by the city's airport, whose terminal and apron are on the
// north side along the city's main avenue, and the air base on the south side; the city on every landward side, its
// port on the bay to the south-west, the Sulu Sea at the runway's eastern end; Palawan's mountains behind the city.
// Fill: every building, street, stand and distance, and which airliners stand at the terminal.
function bautista(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p), X = extras(F, g);
  sea(g, 11100, 0x15405c);
  const ground = peninsula(g, top);
  const fenceLine = [[-1880, -110], [-800, -110], [-800, -500], [-60, -500], [-60, -110], [90,-110], [90,-278], [560,-278], [560,-110], [1560, -110], [1560, 640], [1300, 820], [-760, 820], [-760, 270], [-1880, 270]];
  const pave = pavements(g, F, {runwayKind: 'tarmac', runwayColor: 0x5b5f62}), d = cityDraft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), back = F.apron.far, V = F.civil;
  // the airport's side: its apron and the two links to the runway; a small apron for light aircraft east of it
  const garden = [];
  pave.lay(terminalApron(V.apron),pave.concrete,V.apron.near-30);
  for (const u of V.links) pave.cross(u,V.apron.near,F.runways[0].v-F.runways[0].width/2);
  // the air force's second apron, for its patrol aircraft and helicopters
  pave.cross(800,F.taxiway+11.5,200,pave.concrete,14);
  const hangar = maintenanceHalls(g, F, d, turn);
  onAirfield(d, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F, g);
      for (const u of V.links) d.line(u, F.runways[0].v, u, V.apron.near - 30, .3, yellow);
      d.line(V.apron.a + 30, V.apron.near - 30, V.apron.b - 30, V.apron.near - 30, .3, yellow);
      for (let i = 0; i < 5; i++) { const u = V.apron.a + 100 + i * 100; d.line(u, V.apron.near - 30, u, V.apron.far + 46, .3, yellow); d.line(u - 6, V.apron.far + 46, u + 6, V.apron.far + 46, .4, yellow, .07); d.figures(String(i + 1), u + 10, V.apron.near - 46, 3.2, white, .07);
        d.stain('grime', u, V.apron.far + 78, 28, 36, 0, true); d.stain('oil', u, V.apron.far + 72, 4, 3, 0, true); for (const e of [-1, 1]) d.line(u + e * 46, V.apron.near - 40, u + e * 46, V.apron.far + 30, .2, paint(0xb5382c, P.concrete), .06); }
      patrolRamp(d, F.taxiway, yellow, white, slab);
    }, .3);
    // ---- at the terminal: three airliners and a commuter turboprop, nose in, with the steps, tugs and baggage trains about them
    const stands = [['airlinerBlue', 0], ['airlinerYellow', 1], ['commuter', 2], ['airlinerRed', 4]];
    for (const [kind, i] of stands) { const u = V.apron.a + 100 + i * 100, v = V.apron.far + (kind === 'commuter' ? 62 : 66);
      X.plane(kind, u, v, -90);
      standFleet(d, u, v, i);
    }
    // ---- on the air force's aprons: a patrol aircraft and a transport, two light fighters forward-deployed, helicopters
    X.plane('patrol', 670, 286, 90); X.plane('hercules', 780, 280, 90); X.plane('helicopter', 886, 300, 60); X.plane('helicopter', 930, 300, 80);
    const sunshade = apronShades(g, F.surface);
    for (const u of [-240, -190]) {
      X.plane('lightFighter', u, 300, 90);
      sunshade(d, u, 298, 13, 17);
    }
    X.plane('patrol', 430, 300, 90);
    // ---- the air base on the south side: hangars behind the aprons, the detachment's ground station, squadron buildings
    hangar(-180, back + 44, 80, 58, 17, {yaw: Math.PI, open: .3}); d.hangars(120, back + 24, 3, 28, 36, 10, {yaw: Math.PI, open: [0], recess: 12}); d.shed(330, back + 28, 70, 34, 10, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI});
    groundStation(d, 470, back + 30, Math.PI); hangar(800, 396, 90, 56, 16, {yaw: Math.PI}); d.shed(940, 384, 50, 28, 9, {roof: P.roofBlue, doors: 2, seed: 25, yaw: Math.PI});
    hangarAccess(d, pave, F.apron, yellow, F.lane);
    for (const u of [-270, -120, 30, 180, 280, 480]) apronMast(d, lights, u, back + 6, 24, back - 34);
    for (const u of [680, 900]) apronMast(d, lights, u, 346, 22, 280, 70);
    // fuel with its pipeline to the apron; the test pad with its blast fence; the magazines at the eastern end behind banks
    fuelFarm(d, -560, 440, 2, 2, 7, 9, [[-520, 410], [-400, 410], [-400, 330], [-280, 330]]);
    runUpBay(d, pave, F.taxiway, yellow);
    magazines(d, 1230, 420, 3, 2, {du: 62, dv: 118, lights});
    // the base behind: the wing's headquarters and parade ground, barracks, chapel, courts, motor pool, quarters
    d.road([[1080,500], [1120,451], [1180,451]], 6);
    serviceRoad(d, housing(d), [-700,500], [1080,500], 7);
    serviceRoad(d, housing(d), [-700,640], [1080,640], 6);
    serviceRoad(d, housing(d), [-700,770], [1080,770], 5);
    for (const u of [-700, -600, -300, 60, 420, 740, 1080])
      serviceRoad(d, housing(d), [u,770], [u,500], 6);
    office(d, -60, 545, 80, 15, 3, {seed: 5, walkTo:31});
    d.claim(-60, 585, 90, 40);
    d.plate(-60, 585, 90, 40, P.lawn, .05);
    d.box(-60, 585.65, 4.64, 4.36, .116, P.concrete);
    d.cyl(-60, 585, 1.63, .18, P.kerb);
    d.cyl(-60, 585, 1.12, .39, P.concrete);
    d.cyl(-60, 585, .39, .75, P.steel);
    d.pole(-60, 585, .18, 16, P.white);
    office(d, 200, 548, 80, 13, 2, {hip: true, roof: P.roofRed, seed: 6});
    d.shed(540, 545, 50, 24, 7, {roof: P.roofBlue, doors: 2, seed: 7});
    barracks(d, 240, 700, 2, 2, {du: 90, dv: 34, floors: 2, seed: 31}); chapel(d, -180, 700, 0); d.court(-420, 560); d.court(-420, 590); motorPool(d, -480, 700, 110, 50, 0, 5); pitch(d, 620, 700, 0);
    town(d, 880, 690, 240, 150, {seed: 26, block: 56, fill: .95, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey]}); waterTower(g, d, top, 1010, 560, 20);
    reserveCircuits(F, housing(d).plots);
    quarter(d, 150, 640, 1700, 300, 46, {block: 66, fill: .45, tall: .3});
    serviceRoad(d, housing(d), [420,770], [420,800], 7, {green:false});
    serviceRoad(d, housing(d), [-700,600], [-740,600], 7, {green:false});
    gate(d, 420, 820, 0); gate(d, -760, 600, Math.PI / 2);
    // ---- the airport on the north side: terminal with its pier along the apron, forecourt, car park, tower, fire
    // station, freight shed, the fuel depot and the light-aircraft hangars
    hall(d, F, lights, garden);
    serviceRoad(d, housing(d), [-780,-470], [-780,-544], 7, {green:false});
    serviceRoad(d, housing(d), [-780,-470], [-80,-470], 8, {green:false});
    const turnoff = V.apron.far - 112;
    for (const u of [-700,-180]) d.spot(u,turnoff,3.5,P.tarmac,.047);
    serviceRoad(d, housing(d), [-700,-470], [-700,turnoff], 7, {green:false});
    // Leave the inward sidewalk clear for the terminal's long awning.
    serviceRoad(d, housing(d), [-700,turnoff], [-180,turnoff], 7, {lampSide:-1, green:false});
    serviceRoad(d, housing(d), [-180,turnoff], [-180,-470], 7, {green:false});
    controlTower(d, -700, V.apron.far - 60, 32); lights.lamp(-700, V.apron.far - 60, 'white', 3.2, 33); lights.lamp(-700, V.apron.far - 60, 'red', 1, 35);
    civilService(d,lights);
    for (let u = V.apron.a + 60; u < V.apron.b; u += 160)
      apronMast(d, lights, u, V.apron.far - 6, 24, V.apron.far + 34);
    flyingClub(d,pave,yellow,white);
    civilLamps(lights,V);
    const terminalRoad = [[-80, -470], [594, -430], [1040, -449], [1524, -490]];
    d.road(terminalRoad, 5.5, P.gravel);
    // Extend cross streets from the two blocks behind the hangars to the
    // actual verge of the sloping terminal road and the workshop drive.
    const connect = (leg, x, z) => {
      const [a,b] = terminalRoad[leg], [c,e] = terminalRoad[leg+1];
      d.road([[x,z], [x,b+(e-b)*(x-a)/(c-a)]], 5.5, P.tarmac, .095);
    };
    connect(0, 102, -409);
    connect(0, 352, -409);
    connect(2, 1398.5, -378);
    d.road([[1040,-325],[1133.5,-325]], 5.5, P.tarmac, .095);
    d.road([[594,-430],[567,-240],[552,-211]],5.5,P.gravel);
    town(d, 212, -350, 420, 118, {seed: 161, block: 50, fill: .7, tall: .04});
    town(d, 1330, -320, 393, 116, {seed: 163, block: 53, fill: .76, tall: .04});
    // navigation aids
    X.nav.localiser(d, -1830, 0); X.nav.localiser(d, 1430, 0); X.nav.glide(d, -1180, -100); X.nav.glide(d, 780, -100); X.sock(d, -1300, -80); X.sock(d, 900, -80); X.nav.radar(d, 1300, -60, 18); X.nav.beacon(d, 1480, 200);
    const spans = perimeter(d, fenceLine, [[420,820,12], [-760,600,12], [-780,-500,7], [-60,-469,6], [560,-228,8]]);
    g.add(chainLink(spans, top, turn));
    airside(d, F, lights);
  });
  // ---- the city, pressing against the fence on every side: the avenue along the airport's side and round the runway's
  // western end to the port, streets everywhere, the cathedral above the port, the market, the stadium, a mall on the highway
  const inner = fenceLine.map(site), outer = inner.map(([a, b]) => [a + 18 * Math.sign(a), b + 18 * Math.sign(b)]);
  const base = (x, z) => within(outer, x, z), onLand = (x, z) => within(ground, x, z) && within(ground, x + 60, z) && within(ground, x - 60, z) && within(ground, x, z + 60) && within(ground, x, z - 60);
  const free = (x, z) => !base(x, z) && onLand(x, z);
  bayStreets(d, site);
  const quaysidePalms = waterfront(d, top);
  quaysidePalms.push(...garden);
  beachGroves(site, ground, top, housing(d).trees, quaysidePalms);
  terminalDetail(g, F, turn);
  // The masonry blocks by the market and the larger commercial roofs
  // occupy whole parcels. Leave their forecourts clear of residential rows.
  const plazas = [[-1460,918,71,87,.35],[-2380,-15,94,137,.12],
    [-600,-884,101,128,.1],[-1650,500,65,46,.1],[-3380,0,152,161,0]];
  const neighbourhood = innerDistrict(d, (x, z) => free(x, z) && !plazas.some(([u, v, a, b, angle]) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    return Math.abs((x - u) * c - (z - v) * s) < a && Math.abs((x - u) * s + (z - v) * c) < b;
  }));
  for (const [x, z, span, depth, yaw, seed, fill, block, tall, density] of [
    [-2650, 100, 1540, 1540, .14, 2, .93, 49, .2, .76],
    [-1800, 829, 1430, 808, .21, 3, .89, 47, .16, .71],
    [-1890, -1540, 1520, 2030, -.11, 4, .84, 54, .08, .54],
    [-210, -1580, 1680, 1815, .08, 5, .72, 56, .06, .47],
    [790, -1720, 1220, 1520, .23, 6, .75, 51, .09, .5],
    [260, 1250, 1530, 791, -.27, 7, .65, 47, .08, .4],
    [-1300, 60, 900, 380, .02, 8, .92, 50, .12, .77],
    [1260, 1050, 720, 660, .37, 9, .72, 49, .08, .38],
    [-780, 1130, 820, 558, -.16, 10, .84, 48, .09, .55],
    [-1140, -871, 670, 582, -.36, 11, .89, 48, .1, .56],
    [-1500, -390, 720, 440, -.18, 12, .89, 45, .08, .63],
  ]) town(d, x, z, span, depth, {yaw, seed, fill, block, tall, density, ragged: 142, keep: neighbourhood});
  // Cathedral and civic buildings between the terminal and the waterfront.
  town(d, -1330, 533, 960, 411, {yaw: -.06, seed: 112, fill: .89, keep: neighbourhood, ragged: 50, block: 42, tall: .05, density: .66});
  town(d, 1028, -815, 1100, 560, {yaw: .07, seed: 113, fill: .82, keep: neighbourhood, ragged: 80, block: 45, tall: .04, density: .55});
  outlyingQuarters(d, town, neighbourhood);
  civicCentre(d, top, quaysidePalms);
  fieldEdge(g, d, F, [[-1740, -875, -194, -212, 88], [20, 1590, -273, -157, 160],
    [-1600, -830, 335, 175, 52]], free, quaysidePalms);
  const valley = reserveValley(d);
  const {roads, walks} = neighbourhoods(g, [d], F, leaves, lights);
  X.contacts(d);
  hangar.build();
  bautistaApron(g, F);
  weatherWorks(d.build(g, top));
  dress(g, rnd, -3450, -3450, 1900, 3450, {trees: 520, huts: 0, crowns, y: top, keep: (x, z) => free(x, z) && !d.taken(x, z, 5) && hash(Math.round(x / 7), Math.round(z / 7)) < .5});
  dress(g, rnd, -1000, -200, 1700, 1000, {trees: 260, huts: 0, crowns, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return within(inner, x, z) && v > 450 && !d.taken(x, z, 5); }});
  // Palawan's spine behind the city: Mount Beaufort, Thumb Peak and the ridges running on to the south-west and the north
  relief(g, [[-9000, -9500, 6500, 1130], [-15000, -4500, 7500, 1296], [-13000, 4000, 7500, 900], [-19000, 9500, 9000, 1050], [-6500, -17000, 8000, 820], [-21000, -12000, 10000, 1100], [-25000, 1000, 10000, 950], [-2000, -26000, 9000, 900]], 11, -27);      // (their feet stand in the sea, whatever the field's height)
  return {d, lights, turn, y: top + .3, tower: [-700, V.apron.far - 60, 33], roads, walks, extras: X, valley};
}

const LAYOUT = {ANDERSEN: andersen, BASA: basa, BAUTISTA: bautista};
export const BASE_KEYS = Object.keys(LAYOUT);
// What a field on the coast keeps of itself where the survey draws the country (geo-terrain.js yieldPlain), in its own frame:
// the runways, the taxiways, the aprons and the first row of buildings behind them. The base, the town and the coast beyond
// are the real ones there. Without the survey the whole scene stands, and this lawn is not drawn.
const CLAIM = {
  // the plateau ends at a cliff a few hundred metres past the eastern end, south of it and north-east of it; the two
  // munitions groups in the north-west are whole
  ANDERSEN: [[-2115, -1310], [-880, -1310], [-880, -960], [1650, -960], [2000, -700], [2140, -450], [2140, 640], [1760, 1062], [-1800, 1062], [-2115, 800]],
  // the shore is 1,300 m along; past v = 340 there the ground is the beach road's. The two service yards north of the
  // runway's ends, with the hall and galleries seen from the holding pads, are part of the field
  BAUTISTA: [[-1700, -90], [-1800, -90], [-1800, -245], [-1525, -245], [-1525, -110], [-800, -110], [-800, -500], [-60, -500], [-60, -110], [90, -110], [90, -278], [560, -278], [560, -110], [1035, -110], [1035, -245], [1304, -245], [1304, -110], [1262, -90], [1262, 340], [970, 340], [970, 482], [-700, 482], [-700, 270], [-1700, 270]],
};
// Build one base as it stands: `place` is its entry in blue-bases.js basePlaces(). With the exercise (`world`) the
// field's lights come on with the dusk at that place. Returns what the sensor view asks of anything it stands up.
export function buildBaseScene(place, world = null) {
  const F = FIELDS[place.base], group = new THREE.Group();
  group.name = place.key;
  const made = LAYOUT[place.base](group, F, random('blue/' + place.base));
  const outline = CLAIM[F.id]?.map(p => toSite(F, p));
  if (outline) land(group, outline, {h: F.elevation, color: F.id === 'BAUTISTA' ? 0x537352 : 0x566447, kind: 'grass', edge: 'none', finish: fieldLawn(F)}).name = 'surveyed lawn';
  // Include the mangrove inlets on the far shore in Palawan’s water chart.
  finishGround(group, F.id === 'BAUTISTA' ? 10500 : place.extent_m);
  if (outline) {
    const ground = group.userData.ground, lawn = ground.lands.find(l => l.mesh.name === 'surveyed lawn');
    lawn.mesh.visible = false;
    ground.claim = {outline, level: F.elevation, lawn};
  }
  // Keep the survey out of the actual runway surfaces. At low tile
  // resolution their full width can fall between two height samples.
  group.userData.ground.runways = F.runways.map(({a, b, v, width}) => ({
    start: toSite(F, [a, v]), end: toSite(F, [b, v]), width
  }));
  // Curving a long coastline for wheel-height views can split it into
  // hundreds of thousands of faces. Keep only the visible blocks for FPV.
  for (const land of group.userData.ground.lands) {
    if (land.mainland || land.surface) land.mesh.userData.blockMetres = 430;
  }
  if (made.valley) {
    valleyFinish(group, made.valley, leaves);
    estuaryFinish(group, made.d, leaves);
  }
  // Basa shares the plain beyond its fence with the regional renderer.
  if (F.id === 'BASA') Object.assign(group.userData.ground, {levelRadius: 5100, plainLevel: plainHeight});
  if (F.id === 'ANDERSEN') group.userData.ground.coastReach = 6800;
  const bed = group.getObjectByName('braided river');
  if (bed) riverFinish(bed.material);
  // The world takes over the sea in free look. The hidden site preview
  // plane should never be cut into thousands of apron-sized polygons.
  for (const mesh of group.children) if (mesh.userData.sea) mesh.geometry.userData.curved = true;
  rampDetail(group, F, made.turn);
  serviceFleet(group, made.d, F.elevation);
  const X = made.extras;
  batchFieldFixtures(group);
  if (X.planes.length) group.add(rampMesh(X.planes, F.surface));
  officeLights(made.d, F, made.lights);
  const lit = lightMeshes(group, made.lights, F, made.turn, made.y), epoch = world ? Date.parse(world.epoch) : null, beaconAt = made.lights.lamps.length / 7;
  group.add(lit.group);
  const climate = fieldWeather(group, place, world, X.socks, F.elevation);
  fieldWalks(F, made.walks, yardOf, made.d.officePaths);
  const roads = fieldRoutes(F, made.roads);
  const activityExtent = Math.max(place.extent_m, activityRange(roads, made.walks));
  const activity = townLife(group, {roads, walks: made.walks, capacity: 160});
  // The analytic routes now hold just the sampled road and axle data.
  // Drop the original terrain sampler and the draft centre lines.
  made.roads = null;
  let inView = false;
  // the beacon on the tower: a flash of white, then of green, every few seconds (the last two lamps laid on the tower are its)
  const colour = lit.group.children[0].geometry.attributes.color, size = lit.group.children[0].geometry.attributes.size, towerLamp = (() => { const p = lit.group.children[0].geometry.attributes.position; for (let i = 0; i < beaconAt; i++) if (Math.abs(p.getY(i) - made.tower[2]) < .01) return i; return -1; })();
  return {group, extent: place.extent_m, activityExtent, evidence: [], claims: made.d.claims,
    prepareTraffic: activity.prepareTraffic,
    animate(t, observed, weather) {
      group.userData.animate?.(t, observed);
      climate(t, observed, weather);
      made.tick?.((epoch ?? 0) / 1000 + t);
      const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (4 - sun) / 8));
      lit.night.value = k * k * (3 - 2 * k);
      lit.tick(t);
      lit.prepare();
      X.nav.animate(t);
      if (observed || inView) {
        activity.update(t, observed);
        inView = !!observed;
      }
      if (towerLamp >= 0) { const phase = (t % 6) / 6, flash = phase < .12 ? 1 : phase > .5 && phase < .62 ? 2 : 0; colour.setXYZ(towerLamp, ...(flash === 2 ? LAMP.green : LAMP.white)); size.setX(towerLamp, flash ? 4.2 : .4); colour.needsUpdate = size.needsUpdate = true; }
    },
    dispose() {
      activity.dispose();
      lit.dispose();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
        if (o.material?.isShaderMaterial && o.name === 'airfield lights') o.material.dispose();
      });
    }};
}

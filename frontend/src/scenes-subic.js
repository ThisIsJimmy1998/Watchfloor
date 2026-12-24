// Subic in the west-coast views. The reference shows a light industrial
// peninsula, two arms of wharf and long, parallel roofs against wooded hills.
// All yard dimensions, structures, roads and shoreline detail here are invented.
import * as THREE from 'three';
import {van} from './airfield-vehicles.js';
import {carPark,parkedVehicles} from './subic-parked.js';
import {weatheredWorks} from './surface-finish.js';
import {land, rounded, blob, random, dress, sea, shallows, finishGround} from './target-ground.js';
import {draft, hash, P, paint} from './target-works.js';
import {apronServices, loadingAisle} from './subic-apron.js';
import {cargoTransfer} from './subic-cargo.js';
import {bayCover, bayLighting} from './subic-cover.js';
import {shore} from './scenes-yulin.js';
import {coastalBatches} from './coastal-batches.js';
import {coastalGroves} from './coastal-groves.js';
import {avenueTrees} from './avenue-trees.js';
import {westWalks} from './subic-people.js';
import {bayColumns, bayLife, westRoutes} from './subic-life.js';
import {outerLinks, westStreets} from './subic-routes.js';
import {millRoof, mills, outerVillages, millBelts} from './subic-mills.js';
import {arrivals, dispatchRoutes, freightApron, roadRamps, workLot} from './subic-works.js';

import {siteDetail} from './site-detail.js';
import fabrication from './subic-works-fabrication.js';
import stores from './subic-works-stores.js';

const deck = 3.8;

// Preserve the original bay centres and apron markings under each Blender hall.
export function wharfShops(group, d) {
  function hall(name, asset, x, z, length, width, doors, apron) {
    d.claim(x, z, length, width);
    siteDetail(group, name, asset, [[x, deck, z]]);
    const at = z + (width + apron) / 2;
    for (let i = 0; i < doors; i++) {
      const u = x + length * ((i + .5) / doors - .5);
      d.plate(u, at, 10, apron, P.fresh, .04);
      for (const side of [-1, 1]) d.plate(u + side * 4, at, .2, apron, P.white, .07);
    }
  }
  hall('North wharf stores', stores, -65, -357, 99, 32, 3, 12);
  hall('Quay fabrication hall', fabrication, 40, -8, 105, 39, 4, 11);
}
const wharf = [
  [-1430, -170], [-1250, -275], [-310, -275], [-80, -400],
  [95, -400], [120, -600], [235, -600], [235, -350], [90, -210],
  [-210, -210], [-210, -85], [370, -85], [420, -35], [420, 415],
  [500, 415], [488, 780], [375, 850], [30, 850], [-120, 570],
  [-225, 390], [-540, 290], [-1370, 290], [-1430, 210],
];

function yard(d, trees) {
  // The pale roofs form ranks of varying lengths with dark strips of access
  // road between them. A few bays have been reroofed in blue.
  const roofs = [P.roofGrey, P.white, P.roofFlat, P.white, P.roofBlue, P.white, P.galv];
  for (let i = 0; i < 6; i++) {
    const x = -1250 + i * 177;
    for (let row = 0; row < 3; row++) {
      const z = -179 + row * 166, seed = i * 3 + row;
      const size = 95 + 51 * hash(i, row), height = 11 + 12 * hash(row, i);
      workLot(d, i, row, x, z, size, height, trees);
      const bays = [0, 0, 3, 2, 0, 0, 2, 0, 0, 0, 2, 3, 0, 0, 2, 3, 0, 0][seed];
      const style = bays ? 'flat' : seed === 9 ? 'vault' : 'pitch';
      d.shed(x, z, size, 54, height,
        {seed, style, roof: roofs[seed % roofs.length], doors: 5, apron: 20, plant: false});
      loadingAisle(d,x,z,size,seed);
      if (bays) {
        d.box(x, z, size + .1, 54.5, .77, P.galv, height);
        millRoof(d, x, z, size, 54, height + .77, bays, seed + 76);
        for (const s of [-1, 1]) {
          d.box(x, z + s * 27.13, size - 1.8, .61, 1.9, P.glass, height - 2.46);
          for (let j = 0; j < 11; j++) d.box(x + (j - 5) * size / 11,
            z + s * 27.31, .78, .42, 2.61, P.wall, height - 2.48);
        }
      }
      for (const end of [-1, 1]) van(d, x + end * size * .32, z + 38, Math.PI / 2, true, .043);
      d.stain('grime', x, z + 39, size, 22, 0, true);
      // Bright loading lines and isolated replacement concrete slabs.
      // Pallets stay under the eaves of the truck-free bays.
      for (let j = -2; j <= 2; j++) {
        const dx = x + j * size / 5;
        d.plate(dx, z + 52, size / 5 - .25, 8.6, hash(seed, j) > .7 ? P.fresh : P.old, .051);
        d.line(dx, z + 54, dx, z + 66, .27, paint(0xf8e3a3), .07, 2.4, 1.5);
      }
      if (hash(i, row) > .42) d.materials(x, z + 31, 'pallets', {n: 3, seed});
    }
  }
  dispatchRoutes(d);
  arrivals(d, trees);
  freightApron(d, trees);
  d.block(-240, 152, 84, 19, 3, {seed: 11});
  carPark(d,-240,182,28,2,13,.7,0,2);
  // The container stacks, quay fittings and rail cranes share the yard mesh.
  const stripe = paint(0xe8e4db);
  for (let row = 0; row < 5; row++) {
    const z = 114 + row * 63;
    d.line(-100, z - 15, 292, z - 15, .38, stripe, .06, 5, 3);
    d.plate(91, z, 389, 26.6, row % 3 ? P.old : P.fresh, .044);
    for (const s of [-1, 1]) d.line(-103, z + s * 12, 285, z + s * 12, .36, stripe, .08);
    for (let j = 0; j < 5; j++) d.plate(-94 + 94 * j, z, .21, 26, P.joint, .059);
    d.stain('rubber', 90, z + 19.8, 376, 2.6, 0, false, .31);
    for (let i = 0; i < 4; i++) {
      d.containers(-48 + 94 * i, z, 6, 7, 3, {seed: i * 5 + row, detailed: true});
      if (hash(row, i) > .48) van(d, -32 + 94 * i, z + 22, 0, true, .021);
    }
  }
  for (let i = 0; i < 3; i++) {
    const z = 466 + 113 * i;
    d.shed(205, z, 182, 77, 23, {roof: roofs[3 - i], style: 'vault', seed: 52 + i, doors: 6, apron: 12});
    d.containers(390, z, 7, 7, 2, {seed: 76 + i, yaw: Math.PI / 2, detailed: true});
  }
  for (const i of [5, 6, 8, 10, 12, 14, 16]) d.quay(...wharf[i + 1], ...wharf[i], {drop: deck, spacing: 35});
  d.rails(404, -25, 404, 395);
  for (const z of [22, 145, 292]) d.portalCrane(404, z, {yaw: Math.PI / 2, slew: -1.6 + hash(z) * .6, paintOf: P.craneRed, jib: 51});
  d.rails(-185, -69, 353, -69);
  for (const x of [-96, 264]) d.portalCrane(x, -69, {slew: 1.1, paintOf: P.orange});
  d.containers(200, -463, 8, 4, 2, {yaw: Math.PI / 2, seed: 23});
  carPark(d,184,15,31,2,40,.45);
}

export function buildSubicScene(place, world = null, {lightsOf, lightMesh} = {}) {
  const group = new THREE.Group(), rnd = random('subic/coast');
  group.name = place.key;
  sea(group, place.extent_m, 0x173854, {wind: {from: 35, speed: 4}, swell: {from: 175, height: .5, length: 86}});
  const edge = shore([[105,-2100], [83,-1920], [168,-1760], [128,-1683], [44,-1597],
    [35,-1480], [85,-1360], [-3,-1143], [-100,-1021], [-168,-803], [-135,-676],
    [-97,-628], [-156,-567], [-315,-510], [-385,-473], [-490,-140], [-450,220],
    [-334,326], [-392,506], [-371,619], [-290,739], [-183,847], [-221,919],
    [-276,988], [-265,1061], [-180,1140], [-72,1164], [18,1294], [9,1378],
    [-103,1437], [-181,1530], [-331,1604], [-395,1714], [-444,1931], [-510,2100]],
    7.3, 225, 29);
  const coast = [[-2250,-2100], ...edge, [-2250,2100]];
  const chartPoints = [...edge, [-663,2540], [-841,2790], [-1330,3110], [-1570,3710],
    [-1710,4880], [-5320,5350], [-5230,-4980], [565,-4610], [246,-3920], [323,-3214],
    [57,-2535]];
  land(group, coast, {color: 0x607853, kind: 'scrub', edge: 'beach', mainland: true, chartPoints});
  land(group, wharf, {h: deck, color: 0xad9f90, kind: 'concrete', edge: 'wall'});
  for (const [x, z, rx, rz, rise] of [[-1350, -1300, 675, 575, 196], [-600, -1380, 440, 505, 116],
    [-1430, 1200, 625, 540, 205], [-830, 960, 380, 410, 88]]) {
    land(group, rounded(blob(x, z, rx, rz, rnd, 12, .17)), {h: 3.1, relief: rise, kind: 'scrub', color: 0x556744, spacing: 44});
  }
  for (const [x, z] of [[310, -1520], [265, -1180], [370, 1290], [122, 1600]]) {
    shallows(group, x, z, 191, 297, 0x357c77, .35, {depth: 7.6 + rnd() * 4, reef: .54});
  }
  const lights = lightsOf?.(), works=draft({lights});
  const trees=[];
  yard(works, trees);
  wharfShops(group, works);
  cargoTransfer(works, lights);
  apronServices(works, lights);
  coastalBatches(works.build(group, deck, weatheredWorks()));
  const road = draft();
  outerLinks(road);
  roadRamps(road, trees);
  mills(road);
  coastalGroves(group, road, edge, 731, (x, z) =>
    z < -550 || z > 553, {spacing: 22});
  dress(group, rnd, -2200, -2050, 60, 2050, {trees: 2260, huts: 0,
    crowns: (_,list) => {
      for (const {x,y,z,sx,sy} of list) trees.push({x,y:y-sy*3/7-.27,z,r:sx+.37});
    },
    keep: (x, z) => Math.abs(z) > 675 && !road.taken(x, z, 41)});
  finishGround(group, place.extent_m);
  const ground = group.userData.ground;
  outerVillages(road, westStreets, ground, trees);
  millBelts(road, ground, trees);
  avenueTrees(group,trees);
  parkedVehicles(group,works,deck);
  parkedVehicles(group,road,3);
  coastalBatches(road.build(group, 3, weatheredWorks()));
  ground.coastReach = 2200;
  for (const l of ground.lands) bayCover(l.mesh.material, l.kind === 'concrete' ? 'dock' : 'west');
  const routes=westRoutes();
  if (lights && lightMesh) {
    bayColumns(group,lights,routes,ground,3.82);
    bayLighting(group, place, world, lights, lightMesh, 3.82);
  }
  const life=bayLife(group,routes,westWalks());
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate: group.userData.animate,
    dispose() {
      life.dispose();
      group.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
        if (o.material?.isShaderMaterial) o.material.dispose();
      });
    }};
}

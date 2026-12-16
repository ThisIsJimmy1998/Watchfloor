// Subic in the west-coast views. The reference shows a light industrial
// peninsula, two arms of wharf and long, parallel roofs against wooded hills.
// All yard dimensions, structures, roads and shoreline detail here are invented.
import * as THREE from 'three';
import {land, rounded, blob, random, dress, sea, shallows, finishGround} from './target-ground.js';
import {draft, hash, P, paint} from './target-works.js';

const deck = 3.8;
const wharf = [
  [-1430, -170], [-1250, -275], [-310, -275], [-80, -400],
  [95, -400], [120, -600], [235, -600], [235, -350], [90, -210],
  [-210, -210], [-210, -85], [370, -85], [420, -35], [420, 415],
  [500, 415], [488, 780], [375, 850], [30, 850], [-120, 570],
  [-225, 390], [-540, 290], [-1370, 290], [-1430, 210],
];

function yard(d) {
  // The pale roofs form ranks of varying lengths with dark strips of access
  // road between them. A few bays have been reroofed in blue.
  const roofs = [P.roofGrey, P.white, P.roofFlat, P.white, P.roofBlue, P.white];
  for (let i = 0; i < 6; i++) {
    const x = -1250 + i * 177;
    for (let row = 0; row < 3; row++) {
      const z = -179 + row * 166, seed = i * 3 + row;
      const size = 95 + 51 * hash(i, row), height = 11 + 12 * hash(row, i);
      d.shed(x, z, size, 54, height, {seed, roof: roofs[seed % roofs.length], doors: 5, apron: 20});
      for (const end of [-1, 1]) d.lorry(x + end * size * .32, z + 38, Math.PI / 2, 0xb1afa1, true);
      d.stain('grime', x, z + 39, size, 22, 0, true);
    }
    d.road([[x + 87, -235], [x + 87, 222]], 8);
  }
  for (const z of [-92, 69, 227]) d.road([[-1380, z], [-320, z]], 9);
  d.road([[-1380, 69], [-1410, 75]], 9);
  d.road([[-320, -217], [-320, 227], [-99, 310], [52, 672]], 12);
  d.road([[-320, 69], [330, 69], [330, 760]], 11);
  d.block(-240, 152, 84, 19, 3, {seed: 11});
  d.carPark(-240, 182, 28, 2, {seed: 13, fill: .7});
  // The container stacks, quay fittings and rail cranes share the yard mesh.
  const stripe = paint(0xe8e4db);
  for (let row = 0; row < 5; row++) {
    const z = 114 + row * 63;
    d.line(-100, z - 15, 292, z - 15, .38, stripe, .06, 5, 3);
    for (let i = 0; i < 4; i++) {
      d.containers(-48 + 94 * i, z, 6, 7, 3, {seed: i * 5 + row});
      if (hash(row, i) > .48) d.lorry(-32 + 94 * i, z + 22, 0, 0x708894, true);
    }
  }
  for (let i = 0; i < 3; i++) {
    const z = 466 + 113 * i;
    d.shed(205, z, 182, 77, 23, {roof: roofs[3 - i], style: 'vault', seed: 52 + i, doors: 6, apron: 12});
    d.containers(390, z, 7, 7, 2, {seed: 76 + i, yaw: Math.PI / 2});
  }
  for (const i of [5, 6, 8, 10, 12, 14, 16]) d.quay(...wharf[i + 1], ...wharf[i], {drop: deck, spacing: 35});
  d.rails(404, -25, 404, 395);
  for (const z of [22, 145, 292]) d.portalCrane(404, z, {yaw: Math.PI / 2, slew: -1.6 + hash(z) * .6, paintOf: P.craneRed, jib: 51});
  d.rails(-185, -69, 353, -69);
  for (const x of [-96, 264]) d.portalCrane(x, -69, {slew: 1.1, paintOf: P.orange});
  d.road([[-340, -188], [-116, -307], [174, -307], [174, -544]], 8);
  d.shed(-65, -357, 99, 32, 11, {roof: P.white, seed: 14, doors: 3, apron: 12});
  d.containers(200, -463, 8, 4, 2, {yaw: Math.PI / 2, seed: 23});
  d.shed(40, -8, 105, 39, 10, {roof: P.roofGrey, doors: 4, seed: 22, apron: 11});
  d.carPark(184, 15, 31, 2, {fill: .45, seed: 40});
}

export function buildSubicScene(place) {
  const group = new THREE.Group(), rnd = random('subic/coast'), works = draft();
  group.name = place.key;
  sea(group, place.extent_m, 0x173854, {wind: {from: 35, speed: 4}, swell: {from: 175, height: .5, length: 86}});
  const coast = [[-2250, -2100], [105, -2100], [142, -1800], [46, -1570],
    [84, -1345], [-90, -1030], [-160, -770], [-105, -640], [-385, -473],
    [-490, -140], [-450, 220], [-335, 330], [-395, 510], [-204, 840],
    [-266, 1030], [-180, 1140], [-40, 1190], [32, 1340], [-180, 1530],
    [-330, 1600], [-425, 1800], [-510, 2100], [-2250, 2100]];
  land(group, coast, {color: 0x617352, kind: 'scrub', edge: 'beach', mainland: true});
  land(group, wharf, {h: deck, color: 0xa79f92, kind: 'concrete', edge: 'wall'});
  for (const [x, z, rx, rz, rise] of [[-1350, -1300, 675, 575, 196], [-600, -1380, 440, 505, 116],
    [-1430, 1200, 625, 540, 205], [-830, 960, 380, 410, 88]]) {
    land(group, rounded(blob(x, z, rx, rz, rnd, 12, .17)), {h: 3.1, relief: rise, kind: 'scrub', color: 0x556744, spacing: 44});
  }
  for (const [x, z] of [[310, -1520], [265, -1180], [370, 1290], [122, 1600]]) {
    shallows(group, x, z, 230, 355, 0x338f90, .5, {depth: 5 + rnd() * 4, reef: true});
  }
  yard(works);
  works.build(group, deck);
  const road = draft();
  road.road([[-2250, 280], [-1830, 224], [-1610, 122], [-1400, 74]], 11);
  road.road([[-1620, 119], [-1780, -334], [-1510, -528], [-763, -427], [-634, -254]], 8);
  road.road([[-1830, 224], [-1140, 423], [-675, 360], [-550, 272]], 8);
  road.build(group, 3);
  dress(group, rnd, -2200, -2050, 60, 2050, {trees: 235, huts: 0,
    keep: (x, z) => Math.abs(z) > 500 && !road.taken(x, z, 18)});
  finishGround(group, place.extent_m);
  group.userData.ground.coastReach = 2200;
  return {group, extent: place.extent_m, evidence: [], hulls: [],
    animate: t => group.userData.animate(t),
    dispose() {
      group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
    }};
}

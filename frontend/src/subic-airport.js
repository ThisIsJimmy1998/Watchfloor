// A civilian terminal beside the turning basin. Rendered scenery only.
// Keep the lanes, apron, terminal and the freight wharf in the coastal
// frame so an oblique view sees the same shoreline as a survey view.
import {carPark} from './subic-parked.js';
import {van,baggageTrain} from './airfield-vehicles.js';
import {tone} from './target-core.js';
import {hash, P, paint} from './target-works.js';
import {roadRibbons} from './sanya-quays.js';
import {passengerHall} from './sanya-harbour.js';
import {runway} from './subic-coast.js';
import {rampMesh, rampContacts} from './ramp-aircraft.js';
import {runwayLights} from './airfield-lighting.js';
import {apronBank} from './coastal-lighting.js';

const white = paint(0xe2e3da, P.tarmac);
const yellow = paint(0xe5be61, P.concrete);
const green = [0x717749, 0x767849, 0x777b52, 0x76834e, 0x707849].map(c => tone(c, .38, .5));
const asphalt = paint(0x5f6060, P.tarmac);
const hardstand = paint(0xb1ab99);
const stripe = paint(0xb8baba);
const sides = [-1, 1];

function parallel(d, lights) {
  // Short lengths avoid the curvature of a long chord cutting across
  // the road or the grass beneath it in a low free camera.
  for (let i = 0; i < 15; i++) {
    const u = (i - 7) * 194;
    for (let j = -1; j <= 1; j++) {
      const v = j * 91 + 14;
      d.plate(u, v, 194, 91, green[Math.floor(5 * hash(i + 43, j + 9))], .02);
      for (let k = 0; k < 4; k++) {
        const offset = j * 7 + k;
        d.plate(u + 19 * (hash(i, offset) - .5), v + 20 * (k - 1.5), 135 + 36 * hash(i + 9, k), 12,
          green[Math.floor(5 * hash(i, offset + 13))], .032);
      }
    }
    d.plate(u, 0, 194.02, 63, P.old, .044);
    d.plate(u, 0, 194.02, 54, asphalt, .057);
    d.plate(u, 0, 194.02, 45, P.tarmac, .073);
    for (const side of sides) d.plate(u, side * 21, 194, .97, white, .109);
  }
  // Faded patches on the back taxiway, painted exits and service markings.
  for (let i = 0; i < 13; i++) {
    const u = (i - 6) * 202;
    d.plate(u, 142, 202, 35, P.gravel, .085);
    d.plate(u, 142, 202, 22, hash(i, 1) > .6 ? P.concrete : P.old, .092);
    d.plate(u, 142, 202, .41, yellow, .118);
    for (const side of sides) d.plate(u, 142 + side * 10.2, 202, .38, yellow, .112);
  }
  for (const [u, out] of [[-1294, 0], [-805, 0], [-420, 91], [283, -91], [896, 0], [1294, 0]]) {
    const x = u + out;
    d.run(u, 20, x, 142, 21, 0, P.old, .096);
    d.run(u, 24, x, 142, .4, 0, yellow, .12);
    if (out) continue;
    for (const s of sides) {
      d.plate(u + s * 12, 35, 15, 15, P.old, .097, .76);
      d.plate(u + s * 12, 127, 15, 15, P.old, .097, .76);
      d.plate(u + s * 3, 91, 5.7, 1, yellow, .116);
    }
  }
  d.runway(-1350, 1350, 0, 45, {surface: P.tarmac, numbers: ['07', '25'], seed: 247, y: .114});
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const at = s * (1362 + 19 * i);
      for (const k of sides) d.run(at, 0, at + s * 8, k * 20, 1.14, 0, yellow, .12);
    }
    for (let x = -1340; x <= 1340; x += 48) lights.lamp(...d.where(x, 24 * s), 'white', .91, .39);
    for (let v = -20; v <= 20; v += 4) lights.lamp(...d.where(1353 * s, v), s < 0 ? 'green' : 'red', .9, .54);
  }
  runwayLights(lights, d.where(-1350,0), d.where(1350,0), 45,
    {edges:false, ends:false, reach:[230,325], phase:.13});
  for (const side of sides) {
    for (let u=-1275; u<1295; u+=52) {
      if ([-805,-329,192,896].every(j => Math.abs(j-u)>21))
        lights.bulb(...d.where(u,142+side*11.7),'blue',.95,.46);
    }
    for (const [x,bend] of [[-1294,0],[-805,0],[-420,91],[283,-91],[896,0],[1294,0]]) {
      for (let v=41; v<130; v+=39)
        lights.bulb(...d.where(x+bend*(v-20)/122+side*(bend ? 13.94 : 11.67),v),'blue',.83,.46);
    }
  }
  roadRibbons(d, [[-1450, -97], [-566, -98], [360, -104], [1246, -112],
    [1488, -81], [1530, -20], [1540, 108], [1667, 220]], 7.3);
}

// The painted centreline sits on two different apron levels.
const commuterMark=.096, propMark=.108;
function arrivals(d, lights, trees) {
  const bays = [];
  for (let i = 0; i < 7; i++) {
    const x = -1050 + i * 177;
    d.plate(x, 252, 177.01, 197, i % 5 ? P.concrete : hardstand, .077);
    for (let j = -3; j <= 3; j++) {
      d.plate(x + j * 24.5, 252, .25, 195, P.joint, .086);
      d.plate(x, 252 + j * 27.2, 176.98, .22, P.joint, .089);
    }
    d.plate(x, 174, 176.95, .36, yellow, .123);
    d.plate(x, 337, 176.98, 9.3, P.old, .11);
    d.line(x - 88, 337, x + 88, 337, .27, white, .135, 4.2, 7.5);
  }
  for (let i = 0; i < 10; i++) {
    const x = -905 + i * 65, y = 279;
    // Meet the stop bar edge to edge. The old bar ran through the
    // commuter's nose tyres, just behind their contact points.
    d.line(x,174.18,x,289-.375,.51,yellow,commuterMark);
    d.plate(x, 289, 10.4, .75, yellow, commuterMark);
    d.plate(x, 255, .39, 119, white, .093, .055);
    for (const v of [233, 279, 309]) d.plate(x + 28, v, 6.1, 1.09, stripe, .101);
    if (i === 2 || i === 4 || i === 5) {
      const [ax, az] = d.where(x, y);
      bays.push({x: ax, z: az, kind: 'commuter', heading: 160});
      van(d, x + 18, 292, -.2, true, .083);
      baggageTrain(d, x-21, 304, .817, P.roofBlue, .086);
      for (let k = 0; k < 3; k++) d.box(x + 23.4, 266 + 3.6 * k, 1.3, 2.2, 1.4, P.roofGrey);
    }
    if (i % 2 === 0 || i === 9) apronBank(d,lights,x,345,18,278,81);
  }
  d.plate(-591, 398, 740, 108, P.old, .081);
  d.in(-604, 395, 0, () => passengerHall(d), .136);
  for (const side of sides) {
    const x = -604 + side * 159;
    d.box(x, 395, 95, 32, 7.2, P.cream);
    d.box(x, 395, 95.34, 32.42, 2.6, P.glass, 4.5);
    d.taper(x, 395, 98, 35, 4.05, P.roofBlue, 7.22, 0, .89, .07);
    d.plate(x, 418, 95, 14, P.kerb, .112);
    for (let i = 0; i < 4; i++) {
      d.box(x + i * 22 - 36, 417, 18, 13, .55, P.white, 4.02);
      d.box(x + i * 22 - 36, 422, .57, .57, 4.14, P.concrete);
      d.bulb(x + i * 22 - 36, 423.68, 'warm', 1.18, 4.03);
    }
  }
  d.tower(-930, 389, 28);
  roadRibbons(d, [[-914, 504], [-898, 462], [-843, 438], [-380, 438],
    [-308, 461], [-279, 501], [-305, 545], [-841, 545], [-894, 531], [-914, 504]], 11);
  for (let i = 0; i < 4; i++) {
    const x = -788 + 122 * i;
    d.plate(x, 492, 84, 60, P.gravel, .074);
    carPark(d,x,492,20,2,i+28,.45,.06);
    d.plate(x, 520, 91, 11, P.lawn, .095);
    for (let j = 0; j < 5; j++) {
      const [tx, tz] = d.where(x - 33 + j * 17, 519);
      trees.push({x: tx, z: tz, y: 3, r: 3.9, palm: i % 2 === 0});
    }
    d.run(x + 40, 443, x + 40, 543, 6, 0, P.tarmac, .097);
    d.lamps(x-33, 454, x+32, 454, 3, 7.7);
    d.lamps(x-34, 536, x+35, 536, 2, 8.2);
  }
  d.plate(533, 232, 573, 158, hardstand, .094);
  for (let i = 0; i < 9; i++) {
    const x = 293 + i * 21;
    d.run(x, 170, x, 216, .46, 0, yellow, propMark);
    d.plate(x, 216, 4.3, .47, yellow, .128);
    if (hash(i, 7) > .63) continue;
    const [ax, az] = d.where(x, 214);
    bays.push({x: ax, z: az, kind: 'lightProp', heading: 160, offsetY:propMark-commuterMark});
  }
  for (let k = 0; k < 5; k++) {
    const x = 329 + 117 * k;
    d.shed(x, 291, 86, 39, 9 + hash(k, 8) * 3,
      {seed: k + 17, roof: [P.roofGrey, P.white, P.roofBlue, P.roofGrey, P.white][k], style: k % 2 ? 'vault' : 'hip'});
    d.box(x, 271.2, 57, 1.2, 8.3, P.roofDark);
    d.box(x, 270.58, 53, .74, 6.7, P.door);
    for (const side of sides) {
      d.box(x+22*side, 269.88, 2.34, .63, .61, P.cream, 7.34);
      d.bulb(x+22*side, 269.47, 'cool', 1.16, 7.58);
    }
    apronBank(d,lights,x+48,266,13,232,48);
  }
  // Roads to the back of the hangars and the public car parks. Keep
  // the little forecourts outside the marked apron.
  roadRibbons(d, [[264, 490], [262, 403], [289, 346], [822, 346],
    [885, 375], [932, 481]], 8.11);
  roadRibbons(d, [[-279, 501], [-201, 463], [-174, 364], [-143, 335]], 7.3);
  for (let i = 0; i < 5; i++) {
    const x = 329 + 117 * i;
    d.plate(x, 324, 93, 31, i % 3 ? P.concrete : P.gravel, .058);
    d.plate(x - 28, 341, 7, 11, P.old, .077);
    d.lamps(x-28, 353, x+26, 353, 2, 7);
    if (i % 2 === 0) van(d, x + 34, 319, 0, false, .067);
    if (i !== 2) d.shed(x - 18, 318, 25, 11, 5.4,
      {seed: 729 + i, roof: P.white, doors: 1, apron: 6});
    for (let j = 0; j < 4; j++) {
      const [tx, tz] = d.where(x - 21 + j * 14, 357 + 2.12 * hash(i, j));
      if (hash(j, i) < .83) trees.push({x: tx, z: tz, y: 2.73, r: 3.17 + 2 * hash(i, j), palm: i > 2});
      d.plate(x + 6 + j * 4.3, 325, .28, 12, yellow, .084);
    }
  }
  return bays;
}

function freightApron(d, lights) {
  // Projecting container quay. Its western edge meets the fenders and its
  // landward service lane meets the road on the back of the airfield.
  d.box(-3, -14, 568, 752, 4.2, P.old, -4.2);
  d.quay(-287, -390, -287, 362, {drop: 3.18, spacing: 48});
  d.rails(-262, -363, -262, 339, 12.5, .083);
  for (const z of [-264, -55, 144]) d.portalCrane(-262, z, {
    yaw: -Math.PI / 2, slew: .82 + .68 * hash(z, 29), paintOf: P.craneRed, jib: 49,
  });
  d.plate(0, -388, 564, 2.1, P.kerb, .093);
  for (const x of [-237, 64, 252]) roadRibbons(d, [[x, -352], [x, 339]], 12);
  for (const z of [-352, 259, 339]) roadRibbons(d, [[-237, z], [252, z]], 12);
  for (let i = 0; i < 6; i++) {
    const x = -194 + i * 44;
    d.plate(x, -48, 22, 564, i % 2 ? hardstand : P.concrete, .065);
    for (const s of sides) d.line(x + s * 10.44, -330, x + s * 10.44, 234, .41, yellow, .094);
    for (let j = 0; j < 6; j++) {
      const z = -287 + j * 96, key = i * 109 + j * 17 + 261;
      const run = 4 + Math.floor(3 * hash(key, 2));
      d.line(x - 10, z - 46, x + 10, z - 46, .48, yellow, .094);
      if (hash(key, 17) > .097)
        d.containers(x, z, run, 4, j % 4 ? 2 : 3, {yaw: Math.PI / 2, seed: key});
      d.line(x + 21, z - 46, x + 21, z + 47, .26, white, .082, 5.1, 9.4);
      if (hash(key, 18) > .57) van(d, x + 27, z + 24, Math.PI / 2, true, .168);
    }
  }
  for (let i = 0; i < 4; i++) {
    const z = -259 + 142 * i, length = i === 1 ? 90 : 113;
    d.plate(159, z, 147, 129, P.concrete, .047);
    d.shed(172, z, length, 54, 12 + 5 * hash(i, 9),
      {seed: 171 + i, roof: i % 3 ? P.white : P.roofBlue, yaw: -Math.PI / 2, apron: 42, doors: 6});
    for (let j = -2; j <= 2; j++) {
      d.plate(127, z + j * 17, 35, .25, yellow, .093);
      if (j % 2) van(d, 132, z + j * 17 + 3, 0, true, .227);
    }
    lights.pool(...d.where(112, z), 42);
    for (const shift of [-39, 15]) d.bulb(144.68, z + shift, 'white', 1.1, 8.79);
    for (const x of [-215, -83, 52]) {
      const q = z+57;
      d.box(x,q,.49,.43,19,P.steel);
      d.box(x,q,1.33,3.8,.87,P.galv,18.77);
      d.bulb(x,q,'flood',1.51,19.73);
      lights.pool(...d.where(x-24, q),63,{kind:'flood',gain:.14});
    }
    lights.lamp(...d.where(118, z), 'flood', 1.72, 17);
    lights.lamp(...d.where(-248, z), 'flood', 1.72, 17);
  }
  // The centre street continues through the warehouse row.
  for (const [i,x] of [-181,-99,-17,105,158,211].entries())
    d.shed(x, 298, i < 3 ? 56 : 42, 24, 7 + 4 * hash(i, 7),
    {roof: i % 2 ? P.white : P.roofGrey, seed: i + 613, doors: 2, apron: 11});
  roadRibbons(d, [[252, 339], [252, 385], [231, 427], [217, 484]], 12);
}

export function bayAirport(group, d, lights, trees, distant = false) {
  let planes;
  d.in(runway.x, runway.z, runway.yaw, () => {
    parallel(d, lights);
    if (distant) return;
    planes = arrivals(d, lights, trees);
    d.in(-835, -616, .143, () => freightApron(d, lights), .16);
    roadRibbons(d, [[-532, -98], [-550, -134], [-551,-168], [-565,-205]], 9);
  });
  if (!distant) {
    rampContacts(d,planes,commuterMark);
    group.add(rampMesh(planes,3.02+commuterMark));
  }
}

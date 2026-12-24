// The two outlying airports are surrounded by very different districts.
// Curves here are visual approximations in the same frame as the airfield.
// Roads, drainage and houses share it so that a street ends at a street
// and the low roofs follow the turns of the settlement.
import * as THREE from 'three';
import {tone} from './target-core.js';
import {P, hash, paint} from './target-works.js';
import {van, residentialCars} from './airfield-vehicles.js';
import {suburbDetail} from './suburb-detail.js';
import {gardens} from './market-gardens.js';
import {cityWriter, cityMaterial} from './city-build.js';

const old = tone(0x727270, .11, .54), dust = tone(0x8d846f, .28, .55);
const wet = tone(0x254644, .12, .44), bank = tone(0x475934, .42, .49);
const reed = tone(0x5c6745, .35, .49), mortar = tone(0x8d8b81, .21, .54);
const paintRoad = paint(0xdedbc8, P.tarmac), fadedLine = paint(0xc6b283, P.tarmac);
const chalk = paint(0xded8c4, P.concrete), sides = [-1, 1];
const tau = 2 * Math.PI;

// Each span has its own local frame, even on the curved approaches. End
// overlaps are limited by turn angle on small bends and by the strip width.
function bend(d, points, width, draw, smooth = true, spacing = 71) {
  const mark = smooth ? new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z))) : null;
  const samples = mark ? mark.getSpacedPoints(Math.ceil(mark.getLength() / spacing)).map(p => [p.x, p.z]) : points;
  for (let i = 1; i < samples.length; i++) {
    const [ax, az] = samples[i - 1], [bx, bz] = samples[i];
    const length = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(az - bz, bx - ax);
    const next = samples[i + 1], prev = samples[i - 2];
    const turn = (x, z) => Math.abs(Math.sin(yaw - Math.atan2(z, x)));
    const turnIn = prev ? turn(ax - prev[0], prev[1] - az) : 0;
    const turnOut = next ? turn(next[0] - bx, bz - next[1]) : 0;
    const extra = Math.max(turnIn, turnOut) * width * .47 + .09;
    d.in((ax + bx) / 2, (az + bz) / 2, yaw, () => draw(length, length + extra * 2, i));
  }
  return samples;
}

function tree(ctx, x, z, size, clear = true) {
  const {trees, d, place, elevation} = ctx;
  const [a, b] = d.where(x, z), [x0, z0, x1, z1] = place.box;
  if (a - size < x0 || b - size < z0 || a + size > x1 || b + size > z1 || clear && d.taken(a, b, size * .68)) return;
  const palm = !ctx.north && hash(a, b) < .146 && size > 3.8;
  (palm ? ctx.palms : trees).push([a, elevation, b, size]);
}

// Delivery vans in the distant yards are only a few pixels across. Keep
// the roof, glass and cab shapes here. Full-size vans serve the terminal.
function delivery({blocks: b, d}, x, z, yaw, colour = P.cream) {
  d.in(x, z, yaw, () => {
    b.plate(0, 0, 6, 2.71, P.patch, .16);
    b.box(0, 0, 5.1, 1.89, .46, P.dark, .23);
    b.box(-.67, 0, 4.1, 2.13, 1.98, colour, .67);
    b.box(1.92, 0, 1.42, 2.07, .74, P.galv, .66);
    b.box(1.79, 0, 1.15, 2.01, .7, P.glass, 1.37);
    b.box(1.71, 0, 1.16, 2.02, .12, colour, 2.06);
    for (const s of sides) b.box(2.62, .73 * s, .13, .44, .21, P.white, .81);
  });
}

function streetCar({d, cars}, x, z, heading, colour) {
  const [u, v] = d.where(x, z), [a, b] = d.where(x + 1, z);
  cars.push([u, v, Math.atan2(v - b, a - u) + heading, colour, hash(u, v), hash(v, u)]);
}

function avenue(ctx, points, width = 11, divided = false) {
  const {blocks: b, d, lights, rnd} = ctx;
  const line = bend(d, points, width + 3, (length, strip, i) => {
    d.claim(0, 0, strip, width, 3);
    b.plate(0, 0, strip, width + 3.2, mortar, .072);
    b.plate(0, 0, strip, width, divided ? P.tarmac : old, divided ? .128 : .102);
    if (divided) {
      b.box(0, 0, strip, 2.9, .32, P.kerb);
      b.box(0, 0, strip, 2.2, .33, bank);
      for (const s of sides) {
        b.plate(0, (width * .5 - .9) * s, strip, .21, paintRoad, .145);
        b.plate(0, 1.79 * s, strip, .17, fadedLine, .145);
        d.line(-length / 2, s * width * .29, length / 2, s * width * .29, .17, paintRoad, .145, 6, 8);
      }
    } else if (width > 7.6) {
      d.line(-length / 2, 0, length / 2, 0, .18, fadedLine, .148, 4.4, 6.4);
    }
    const z = divided ? 0 : width * .5 + .8, h = divided ? 11.6 : 7.5;
    if (divided || i % 2) {
      b.box(0, z, .17, .17, h, P.steel);
      b.box(0, z, .22, divided ? 3.73 : 1.4, .28, P.galv, h - .23);
      lights.lamp(...d.where(0, z - (divided ? 1.75 : 0)), 'street', divided ? 1.16 : .79, h);
      if (divided) {
        lights.lamp(...d.where(0, 1.75), 'street', 1.16, h);
        lights.pool(...d.where(0, 0), 23);
      }
    }
    for (const s of sides) for (let j = 0; j < 5; j++) {
      if (rnd() < .25) continue;
      tree(ctx, (j * .192 - .387) * length, s * (width / 2 + 5 + rnd() * 3), 3 + 3.5 * rnd(), false);
    }
  });
  const path=line.map(([x,z])=>d.where(x,z));
  const height=ctx.elevation+(divided ? .128 : .102);
  const seed=Math.round(hash(...path[0])*1e6);
  ctx.routes.road(path,{height,width,seed,lane:divided ? 4.2 : undefined,
    speed:divided ? 16 : 9.4,period:divided ? 10 : 21,kerb:width/2-.25});
  if(divided) ctx.routes.road(path,{height,width,seed:seed+1,lane:width/2-2.45,
    speed:12.3,period:13,spacing:0});
}

function canal(ctx, points, width, urban = true) {
  const {d, blocks: b, rnd} = ctx;
  bend(d, points, width + 12, (length, strip, i) => {
    d.claim(0, 0, strip, width + 12);
    b.plate(0, 0, strip, width + 12, bank, .019);
    b.plate(0, 0, strip, width, wet, .045);
    for (const s of sides) {
      if (urban) {
        b.box(0, (width * .5 + .21) * s, strip, .61, .57, mortar);
        b.plate(0, (width * .5 + 2.4) * s, strip, 3, P.gravel, .04);
      } else {
        b.plate(0, (width * .5 - 1) * s, strip, 2.29, reed, .047);
      }
      for (let j = 0; j < 8; j++) {
        const x = length * (rnd() - .5);
        const z = (width / 2 + (urban ? 5 : 2) + 4 * rnd()) * s;
        tree(ctx, x, z, 3.2 + rnd() * 5.7, false);
        if (rnd() < .5) b.plate(x, s * (rnd() * .39 + .03) * width, 2 + rnd() * 14, .11 + rnd() * .36, tone(0x415952, .13, .42), .053, .28 * (rnd() - .5));
      }
    }
    if (i % 4 === 0) {
      b.plate(0, 0, 9.4, width + 22, old, .069);
      for (const s of sides) b.box(4.77 * s, 0, .38, width + 5, .97, P.kerb);
    }
  }, true, 52);
}

function railway(ctx, points) {
  const {d, blocks: b, lights} = ctx;
  bend(d, points, 16, (length, strip, k) => {
    d.claim(0, 0, strip, 18, 5);
    b.plate(0, 0, strip, 18, P.spoil, .021);
    b.box(0, 0, strip, 12, 1.15, P.rockDark);
    b.plate(0, 0, strip, 11, P.rock, 1.18);
    for (const s of sides) {
      const z = s * 2.6;
      for (const sign of sides) b.box(0, z + sign * .79, strip, .14, .19, P.steel, 1.25);
      b.box(0, 5.37 * s, .29, .29, 8.81, P.steel, 1.16);
      b.box(0, 4.21 * s, .15, 3.64, .22, P.galv, 8.63);
      b.box(0, z, strip, .06, .074, P.cable, 8.73);
      if (k % 3 === 0) lights.lamp(...d.where(0, 5.5 * s), 'warm', .68, 5.8);
      for (let j = -length / 2; j < length / 2; j += 1.3) b.plate(j, z, .23, 2.62, P.dark, 1.25);
    }
    // A commuter train on the straight. Each carriage has a separate roof
    // and a dark flexible vestibule. Short spans follow the rail curvature.
    if (k >= 17 && k < 27) {
      const z = 2.61;
      b.box(0, z, length, 2.6, 3.88, P.dark, 1.44);
      b.box(0, z, length - .65, 3.16, 3.47, P.cream, 2.27);
      b.taper(0, z, length - .47, 3.27, .5, P.roofGrey, 5.75);
      for (const s of sides) {
        b.box(0, z + s * 1.596, length - .68, .05, .32, P.roofBlue, 3.49);
        for (let i = -4; i <= 4; i++) b.box(i * length * .103, z + s * 1.594, length * .087, .07, 1.11, P.glass, 3.86);
      }
      for (const sign of sides) b.box(length * .26 * sign, z, 3.4, 1.83, .57, P.roofFlat, 6.11);
    }
  }, true, 24);
}

// A sports ground keeps a pocket of grass among the apartments. Paired
// half-circles retain a smooth inner track and outer kerb in the low view.
function athletics(ctx, x, z, yaw) {
  const {d, blocks: b, lights} = ctx;
  d.in(x, z, yaw, () => {
    d.claim(0, 0, 223, 153, 6);
    b.plate(0, 0, 219, 149, P.old, .029);
    b.plate(0, 0, 207, 141, bank, .047);
    b.plate(0, 0, 94, 104, P.track, .067);
    for (const s of sides) d.spot(s * 47, 0, 52, P.track, .069);
    b.plate(0, 0, 94, 82, P.lawn, .076);
    for (const s of sides) d.spot(s * 47, 0, 41, P.lawn, .08);
    for (let j = 0; j < 9; j++) {
      const r = 41.6 + j * 1.2;
      for (const s of sides) {
        b.plate(0, r * s, 94, .14, chalk, .105);
        d.arc(47 * s, 0, r, s > 0 ? -tau / 4 : tau / 4, s > 0 ? tau / 4 : .75 * tau, .14, chalk, .106, 42);
      }
    }
    for (const s of sides) {
      b.plate(0, s * 32, 101, .18, chalk, .102);
      b.plate(s * 50, 0, .18, 64, chalk, .104);
      b.plate(s * 33, 0, .18, 42, chalk, .105);
      for (const t of sides) {
        b.plate(s * 41.5, t * 21, 17, .18, chalk, .108);
        b.box(s * 50, t * 3.65, .18, .18, 2.43, P.white);
        b.box(s * 80, t * 47, .39, .39, 19, P.steel);
        b.box(s * 80, t * 47, 4.8, .7, 1.95, P.galv, 18.51);
        lights.lamp(...d.where(s * 80, t * 47), 'flood', 1.3, 19.3);
      }
      b.box(s * 50, 0, .18, 7.46, .16, P.white, 2.43);
      for (let j = 0; j < 7; j++) b.box(0, s * (55 + j * 1.2), 126, 1.2, .7 + j * .6, j % 2 ? P.roofBlue : mortar);
      for (let j = -5; j <= 5; j++) b.box(j * 12, s * 64, .38, .38, 8.5, P.steel);
      b.box(0, s * 60, 129, 10, .48, P.fresh, 8.25);
    }
    b.plate(0, 0, .17, 64, chalk, .108);
    d.arc(0, 0, 9.15, 0, tau, .19, chalk, .11, 40);
  });
}

function parking(ctx, u, v, yaw) {
  const {blocks: b, d, lights, rnd} = ctx;
  d.in(u, v, yaw, () => {
    d.claim(0, -125, 270, 76, 2);
    b.plate(0, -126, 272, 76, P.kerb, .058);
    b.plate(0, -129, 264, 65, old, .082);
    b.plate(0, -103, 294, 13, P.tarmac, .109);
    for (const s of sides) {
      b.plate(s * 128, -137, 9, 63, P.tarmac, .106);
      b.plate(0, -103 + 5 * s, 240, .15, paintRoad, .128);
      d.line(-121, -103 + 1.6 * s, 121, -103 + 1.6 * s, .17, paintRoad, .13, 3, 4);
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 26 + s * 4;
        const z = -136 - s * 17;
        b.box(x, z, 2.1, 5.9, .24, P.kerb);
        b.box(x, z, 1.9, 5.7, .29, bank);
        tree(ctx, x, z, 3.7 + rnd() * 2.4, false);
        b.box(x + 1.1, z, .21, .21, 8, P.galv, .25);
        lights.lamp(...d.where(x + 1.1, z), 'warm', .89, 8.22);
        lights.pool(...d.where(x, z), 18);
      }
      for (const v of [-119, -136, -153]) {
        for (let i = 0; i < 37; i++) {
          const x = s * (4.6 + 3.07 * i);
          if (Math.abs(v + 136) > 10 && Math.abs(((x + 143 + Math.sign(v + 136) * 4) % 26) - 26) < 2.3) continue;
          b.plate(x, v, .118, 5.6, paintRoad, .121);
          if (rnd() < .51) continue;
          const tx = x + s * 1.53;
          if (Math.abs(v + 136) > 10 && Math.abs(((tx + 169 + Math.sign(v + 136) * 4 + 13) % 26) - 13) < 2.55) continue;
          streetCar(ctx, tx, v + rnd() * .4, Math.PI / 2 + .04 * (rnd() - .5), rnd());
        }
      }
      van(d, s * (12 + rnd() * 56), -100.6, 0, true, .114);
    }
  });
}

function perimeter(ctx) {
  const {d, blocks: b, north} = ctx;
  const line = north
    ? [[-1460, -458], [-1450, -237], [-1561, -112], [-1561, 174], [1119, 176], [1485, 155], [1560, 52], [1510, -320], [843, -474], [40, -464]]
    : [[-1364, 590], [-1416, 367], [-1495, 145], [-1470, -151], [-607, -184], [1447, -174], [1485, 136], [1386, 432], [1288, 521], [731, 505]];
  bend(d, line, 8, (length, strip, i) => {
    d.claim(0, 0, strip, 9, 3);
    b.plate(0, 0, strip, 8.1, dust, .042);
    b.plate(0, 0, strip, 5.37, old, .061);
    const s = north ? -1 : 1;
    b.box(0, -5 * s, strip, .18, 1.66, P.render);
    b.box(0, -5 * s, strip, .31, .15, P.cream, 1.63);
    for (let j = -length / 2; j < length / 2; j += 9.4) {
      b.box(j, -5 * s, .31, .38, 1.83, mortar);
      if ((i + Math.round(j / 9)) % 4) tree(ctx, j + 2, -11 * s, 2.3 + 3.5 * hash(i, j), false);
    }
  }, true, 35);
}

function gardenRoads(ctx) {
  // The north field is framed by the oval, a railway, a divided road
  // and a dark canal between the runway and the southern warehouses.
  parking(ctx, -1202, -320, .015);
  athletics(ctx, -1104, -813, .82);
  railway(ctx, [[-2390, -1115], [-1690, -1100], [-890, -1160], [430, -1310], [1560, -1500]]);
  canal(ctx, [[-2490, 535], [-2170, 475], [-1750, 489], [-1525, 390], [-1093, 310], [-79, 332], [315, 363], [512, 315], [1251, 351], [2027, 222], [2900, 166]], 44);
  canal(ctx, [[-1930, -1329], [-1893, -871], [-1818, -285], [-1810, 239], [-1750, 489]], 21);
  canal(ctx, [[1899, -1532], [1681, -1076], [1710, -685], [1770, -480], [1822, 159], [1775, 271]], 29);
  avenue(ctx, [[-2165, -982], [-1580, -983], [-1230, -1032], [-482, -1063], [130, -1082], [1601, -1239]], 27, true);
  avenue(ctx, [[-2120, 1239], [-1212, 1185], [-808, 1119], [-115, 1137], [498, 1221], [1610, 1150], [2567, 1090]], 21, true);
  avenue(ctx, [[-1627, -990], [-1590, -574], [-1700, -149], [-1680, 559], [-1500, 860], [-1372, 1206]], 15);
  avenue(ctx, [[-1592, -537], [-1373, -523], [-1134, -525], [-925, -536]], 11);
  avenue(ctx, [[-1329, -529], [-1333, -429]], 10);
  avenue(ctx, [[-1073, -522], [-1074, -433]], 9);
  avenue(ctx, [[-1490, -1001], [-1466, -714], [-1422, -527]], 11);
  avenue(ctx, [[-1600, -652], [-1305, -630], [-1096, -639], [-921, -688], [-838, -834], [-849, -1041]], 10);
  avenue(ctx, [[-92, -1060], [81, -758], [488, -532], [1010, -498], [1508, -431], [1723, -536]], 11);
  avenue(ctx, [[-1712, 616], [-1166, 507], [-720, 538], [51, 464], [491, 551], [1440, 421], [2432, 338]], 13);
  avenue(ctx, [[-1114, 519], [-1041, 860], [-945, 1122]], 12);
  avenue(ctx, [[39, 464], [119, 758], [292, 1192]], 9);
  avenue(ctx, [[1067, 462], [1217, 814], [1526, 1161]], 14);
}

function tropicalRoads(ctx) {
  parking(ctx, -391, 323, Math.PI);
  canal(ctx, [[-1917, -1471], [-1135, -1687], [-597, -1586], [143, -1756], [740, -1793], [1221, -1582], [1612, -1400], [1909, -1483]], 51, false);
  avenue(ctx, [[-2254, -1016], [-1460, -1219], [-916, -1314], [-321, -1194], [210, -1079], [812, -1096], [1246, -1060], [2110, -916]], 26, true);
  avenue(ctx, [[-2621, 505], [-1140, 657], [-495, 585], [15, 596], [505, 538], [1538, 707], [2264, 863]], 14);
  avenue(ctx, [[-1842, -1111], [-1792, -526], [-1723, -203], [-1772, 235], [-1649, 597], [-1614, 1498]], 13);
  avenue(ctx, [[-1720, -355], [-860, -320], [-421, -433], [251, -636], [580, -568], [854, -496], [1686, -525]], 10);
  avenue(ctx, [[-1204, -1286], [-912, -778], [-808, -332]], 10);
  avenue(ctx, [[211, -1079], [246, -723], [351, -370]], 9);
  avenue(ctx, [[1258, -1057], [1186, -784], [981, -501]], 8);
  avenue(ctx, [[1584, -975], [1670, -654], [1653, 141], [1790, 1110], [2032, 1813]], 14);
  avenue(ctx, [[-269, 432], [-224, 591], [-85, 911], [23, 1526]], 10);
  avenue(ctx, [[-522, 429], [-553, 587]], 11);
  avenue(ctx, [[-642, 597], [-693, 949], [-1016, 1840]], 9);
  avenue(ctx, [[-1731, 983], [-684, 936], [-164, 903], [355, 965], [1137, 919], [1757, 880]], 9);
  avenue(ctx, [[758, 577], [850, 935], [816, 1992]], 11);
}

export function surroundings(ctx) {
  const {north} = ctx;
  perimeter(ctx);
  if (north) gardenRoads(ctx);
  else tropicalRoads(ctx);
  return streets(ctx);
}

// Courtyard apartments, larger low industrial buildings and irregular
// clusters of houses. Group them geographically so only the pieces within
// the current lens are submitted to Unreal. The compressed city format also
// retains the local wall and roof coordinates for glazing and roof seams.
const houseWalls = [0xbeb7a4, 0xa49b8f, 0xbcbab6, 0xdddace, 0xb39f92, 0xc3b9ac, 0xa6a096];
const gardenTiles = [0x87918f, 0x676c68, 0x757270, 0x74645c, 0x9c9791, 0x786058, 0x978c7a, 0x657987, 0x8f6a58];
const tropicalTiles = [0xd2ccc2, 0xb8bbb7, 0x898b86, 0xb6aea2, 0x6d92a9, 0x4178a3, 0xa37c6a, 0x94756a];
const sheet = [0xadbac4, 0x5f8299, 0x376f97, 0x9ba3a4, 0x789588, 0xc0c3bc, 0xbebfb8];
const patios = [tone(0x757471, .17, .55), tone(0x605f54, .24, .52), tone(0x61635c, .18, .55)];
const lane = tone(0x9f9a8e, .18, .51);
const pick = (values, h) => values[Math.floor(h * values.length) % values.length];

function streets(ctx) {
  const {group, place, elevation, d, blocks: b, north, lights, night} = ctx;
  const [x0, z0, x1, z1] = place.box;
  const neighbourhoods = new Map(), fixtures = suburbDetail(), cars = ctx.cars;
  const car = (x, z, seed, transverse = false) => {
    const [px, pz] = d.where(x, z), [tx, tz] = d.where(x + 1, z);
    const heading = Math.atan2(pz - tz, tx - px) + (transverse ? Math.PI / 2 : 0);
    cars.push([px, pz, heading + (hash(seed, 114) - .5) * .15,
      hash(seed, 111), hash(seed, 112), hash(seed, 113)]);
  };
  const snapshot = cityMaterial(night);
  const walls = (x, z, l, w, h, wall, roof, seed) => {
    const [px, pz] = d.where(x, z), [tx, tz] = d.where(x + 1, z);
    const key = Math.floor((px + 550) / 1700) * 100 + Math.floor((pz + 550) / 1700);
    if (!neighbourhoods.has(key)) neighbourhoods.set(key, cityWriter());
    neighbourhoods.get(key).box(px, pz, l, w, h, wall, roof, 0, tx - px, pz - tz, seed % 977);
    fixtures.house(px, pz, l, w, h, tx - px, pz - tz, seed % 977);
  };
  // rows follow the village grid. Skip the entire yard when its frontage
  // would land on a trunk road, water, or the clear strip beside a runway.
  const yard = (x, z, seed, style, yaw, intensity) => {
    const h = k => hash(seed, k);
    const big = style === 'industry', estate = style === 'estate';
    const [px, pz] = d.where(x, z);
    const margin = big ? 28 : estate ? 24 : 17;
    if (px < x0 + 38 || px > x1 - 38 || pz < z0 + 38 || pz > z1 - 38 || d.taken(px, pz, margin)) return;
    d.in(x, z, yaw, () => {
      const wall = pick(houseWalls, h(1));
      if (big) {
        const w = 20 + 16 * h(2), l = 28 + h(3) * 15;
        b.plate(0, 0, 51.7, 49.5, pick(patios, h(4)), .026);
        walls(-1.4, -2.2, l, w, 6.2 + 7.2 * h(5), wall, pick(sheet, h(7)), seed);
        if (h(6) > .24) walls(-11, 19.5, 21, 6.5, 5.3, wall, 0xb9bcb0, seed + 4);
        b.plate(0, 24.8, 54, 5.7, old, .05);
        if (h(12) > .36) car(-9, 23, seed);
        if (h(13) > .6) car(-16, 23, seed + 1);
        if (h(9) > .79) delivery(ctx, 9, 20, 0, h(4) > .8 ? P.roofBlue : P.cream);
        if (h(10) > .67) lights.lamp(...d.where(15.5, 17.1), 'cool', .83, 6.1);
        if (h(11) > .4) tree(ctx, 20, 19.5, 3.5, false);
        return;
      }
      if (estate) {
        b.plate(0, 0, 48, 47.7, pick(patios, h(11)), .031);
        b.plate(0, 22, 51.7, 5.2, old, .048);
        const tall = (5 + Math.round(4 * intensity) + Math.floor(6 * h(14))) * 3.2;
        const length = 28 + h(1) * 10;
        const roof = pick(gardenTiles, h(2));
        walls(0, -4, length, 13.4, tall, wall, roof, seed);
        if (h(6) > .52) walls(0, 5.5, .85 * length, 5.5, 7.9, wall, 0x8e8984, seed + 6);
        b.plate(0, 13.89, 33, 7.8, reed, .043);
        for (let i = 0; i < 6; i++) if (h(80 + i) < .48) car(6.2 * i - 15.5, 18.5, seed + i);
        for (let i = -1; i <= 1; i++) tree(ctx, i * 11, 14, 3.5 + 2.2 * h(i + 8), false);
        return;
      }
      const tile = pick(north ? gardenTiles : tropicalTiles, h(2));
      const cottage = style === 'village', cottageWidth = cottage ? 16.4 : 21.4;
      b.plate(0, 0, 33.6, 33.6, pick(patios, h(8)), .023);
      b.plate(0, 15.6, 36, 3.43, lane, .04);
      const depth = 8 + 4.8 * h(3);
      walls(-2.1, -7.7, cottageWidth * (.88 + .29 * h(4)), depth,
        (cottage ? 3.4 : 6.2) + Math.floor(3 * h(6)) * 3.4, wall, tile, seed);
      if (!cottage || h(5) > .48) walls(3, 6.1, cottageWidth * .86, 10.4,
        3.7 + Math.floor(3 * h(7)) * 3.3, wall, h(9) > .8 ? 0x5b86a7 : tile, seed + 3);
      if (h(19) > .79) car(-8.7, 12.78, seed);
      if (h(12) > .44) tree(ctx, -12, 5, 3.3 + h(11) * 2.1, false);
      if (h(13) > .54) tree(ctx, 13, -5, 3.7 + h(14) * 2.1, false);
    });
  };
  // Signed distance to the interior of a neighbourhood. Rectangular estates
  // are interrupted by ragged orchard and allotment pockets in the south.
  const urbanity = (x, z, a, b) => {
    const rim = Math.min(x1 - Math.abs(a), z1 - Math.abs(b));
    if (north) {
      const d = Math.max(Math.abs(x) - 1510, Math.abs(z + 105) - 413);
      return THREE.MathUtils.clamp((d + 120) / 480 + .53 * (1 - THREE.MathUtils.smoothstep(rim, 0, 735)), .26, .92);
    }
    const ribbon = Math.abs(z + 1160 - 103 * Math.sin(x / 410));
    const centre = Math.hypot(x + 640, z - 870);
    const south = Math.hypot(x - 1130, z - 1104);
    const east = Math.hypot(x - 1830, z + 500);
    const villages = Math.min(centre * .53, south * .74, east * .88, ribbon);
    return .074 + .86 * (1 - THREE.MathUtils.smoothstep(villages, 137, 600));
  };
  const density = north ? .88 : .75, step = 216;
  d.claim(0, 0, 3100, 369);
  if (north) {
    d.claim(-1187, -367, 590, 294);
    d.claim(-455, -526, 923, 353);
    d.claim(0, -273, 2400, 224);
    d.claim(446, -382, 721, 139);
  } else {
    d.claim(0, 306, 2780, 283);
    d.claim(-1112, 483, 332, 153);
    d.claim(-400, 427, 552, 176);
  }
  gardens(ctx, tree);
  for (let i = -18; i <= 18; i++) for (let j = -18; j <= 18; j++) {
    const x = i * step, z = j * step, [a, c] = d.where(x, z);
    if (Math.abs(a) > x1 + 180 || Math.abs(c) > z1 + 180) continue;
    const rim = Math.min(x1 - Math.abs(a), z1 - Math.abs(c));
    const p = urbanity(x, z, a, c) * (.19 + .81 * THREE.MathUtils.smoothstep(rim, -69, 630));
    const seed = 32040 + i + 127 * j, r = k => hash(seed, k);
    if (r(5) > Math.min(.98, p + .09)) continue;
    const industrial = north ? z > 400 && z < 1110 && x > 0 && r(11) < .41 : x < -1200;
    const style = industrial && r(2) < .77 || r(4) < .13 ? 'industry' :
      north && (z > 335 || x < -1200) && r(1) < .49 ? 'estate' : p < .72 || r(9) < .55 ? 'village' : 'houses';
    const number = style === 'industry' || style === 'estate' ? 4 : 6;
    const stride = step / number;
    const yaw = (r(8) - .5) * .11 + (north ? 0 : .16 * Math.sin(i * .76));
    for (let k = 0; k < number; k++) for (let n = 0; n < number; n++) {
      const ix = 11 * k + n;
      if (hash(seed, ix + 160) > density * (.39 + .73 * p)) continue;
      const dx = (k - (number - 1) / 2) * stride;
      const dz = (n - (number - 1) / 2) * stride;
      yard(x + dx, z + dz, Math.floor(r(ix + 809) * 90000), style, yaw, p);
    }
  }
  for (const writer of neighbourhoods.values()) {
    const geometry = writer.geometry();
    if (!geometry) continue;
    const mesh = new THREE.Mesh(geometry, snapshot);
    mesh.name = 'outer district';
    mesh.position.y = elevation;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  fixtures.finish(group, elevation);
  residentialCars(group, cars, elevation, 2920);
  return snapshot;
}

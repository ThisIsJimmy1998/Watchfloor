// Public waterfront between the old quarter and the airport causeway.
// Slips, passenger landings, workshops and warehouses have no game state.
import * as THREE from 'three';
import {P, paint, hash} from './target-works.js';
import {van} from './airfield-vehicles.js';
import {roadRibbons} from './sanya-quays.js';
import {depotDoor,gables,easternFreight,insulatedVan} from './subic-dispatch.js';
import {pleasureBoat,landing,boardwalk} from './subic-marina.js';
import {ferry} from './harbour-craft.js';

const warm = paint(0xe1c06e, P.concrete);
const gravel = paint(0xa69d8c, P.gravel);
const green = paint(0x466561, P.roofGreen);
const tile = paint(0xa36550, P.roofRed);
const tin = [P.roofGrey, P.roofBlue, P.white, P.roofGrey, P.white, P.galv, green, tile];
const cargo = [P.roofRed, green, P.white, P.roofBlue, P.roofGrey, P.roofDark, tile];
const sides = [-1, 1], turn = Math.PI / 2;

function quay(d, a, b, width, lights) {
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  d.in(...a, Math.atan2(-dz, dx), () => {
    const half = length / 2;
    d.box(half, 1 - width / 2, length + 1, width, 4, P.old, -3.82);
    d.plate(half, -width / 2, length, width - 2.1, P.concrete, .197);
    d.plate(half, -.85, length, 2.5, P.kerb, .226);
    d.plate(half, -3.6, length, .51, warm, .223);
    d.plate(half, -width + 7, length, 9.95, P.tarmac, .242);
    d.line(3, -width + 7, length - 3, -width + 7, .33, P.cream, .265, 6, 8);
    for (let x = 9; x < length; x += 17) {
      d.box(x, 1.39, 3.6, 1.02, 2.72, P.rubber, -2.82);
      d.box(x, -1.1, 1.26, 1.42, .83, P.dark, .183);
      d.plate(x, -11, .38, 14.6, P.joint, .241);
    }
    for (let x = 9; x < length; x += 74) {
      d.box(x, -width + 13.3, .43, .43, 12.5, P.galv);
      d.box(x, -width + 13.3, 2.67, .88, .56, P.white, 12.5);
      lights.lamp(...d.where(x, -width + 13.3), 'flood', 1.2, 12.91);
      lights.pool(...d.where(x, -width + 13.3), 24);
    }
    d.claim(half, -width / 2, length, width, 1);
  });
}

// Transit sheds range from weathered light metal roofs with four sawtooth
// bays to newly painted workshops with taller doors and narrow skylights.
function warehouse(d, lights, x, z, length, width, angle, seed, medium = false) {
  const height = (medium ? 6.5 : 9.5) + 5.5 * hash(seed, 3);
  const cap = tin[Math.floor(hash(seed, 2) * tin.length)];
  const n = width > 63 ? 3 : width > 42 ? 2 : 1, bay = width / n;
  const wall = seed % 3 ? P.cream : P.render;
  d.in(x, z, angle, () => {
    d.claim(0, 0, length + 5, width + 2, 1);
    d.plate(0, 6, length + 11, width + 21, seed % 2 ? P.old : gravel, .066);
    d.box(0, 0, length, width, height, wall);
    for (let i = 0; i < n; i++) {
      const at = bay * (i + .5) - width / 2, rise = Math.min(4.79, bay * .156);
      d.taper(0, at, length + 2.4, bay + 1.06, rise, cap, height, 0, .97);
      d.plate(0, at, length - 3, 1.27, P.white, height + rise + .07);
      if (hash(seed, 5 + i) < .5) continue;
      d.box(0, at, length * .72, 2.9, 1.24, P.glass, height + rise - .63);
      d.plate(0, at, length * .74, 3.3, P.galv, height + rise + .67);
    }
    const count = Math.max(2, Math.floor(length / 19));
    for (let i = 0; i < count; i++) {
      const u = length * ((i + .5) / count - .5);
      d.box(u, width / 2, 9.7, .56, 4.87, hash(seed, i + 13) > .8 ? P.void : P.door);
      d.plate(u, width / 2 + 3.4, 12.41, 7.14, cap, 5.68);
      depotDoor(d,lights,u,width/2,seed*82+i,cap);
      d.plate(u - 4, width / 2 + 7.1, .23, 13, warm, .089);
      if (hash(seed, 31 + i) < .15)
        van(d, u, width / 2 + 7.2, -turn, true, .071);
    }
    gables(d,length,width,height,cap,n);
    d.box(0, width / 2, length - 2.4, .28, 1.23, P.glass, height - 2.1);
  });
}

function marina(d,lights) {
  // Light floating walkways and rows of launches in individual slips.
  d.box(-14, -912, 298, 5, 1.1, P.kerb, -3.33);
  d.plate(-14, -912, 297, 4.42, P.timber, -2.15);
  boardwalk(d,lights);
  // Sloping gangways to the lower floating pontoons, with utility
  // cabinets and tall mooring guides at their outer ends.
  d.in(-161, -912, 0, () => d.brow(0, 0, 15.6, -2.39), .21);
  d.in(-55, -932, 0, () => d.brow(0, 0, 20, -2.39, -turn), .21);
  for (let i = 0; i < 6; i++) {
    const x = -111 + i * 49;
    landing(d,lights,x);
    d.box(x, -845, 3.4, 135, .94, P.kerb, -3.29);
    d.plate(x, -845, 2.92, 133, P.timber, -2.29);
    for (const offset of [-909, -782]) {
      d.box(x + 1.51, offset, .38, .38, 4.46, P.dark, -3.41);
      d.box(x + 1.51, offset, .4, .4, .43, P.white, .94);
      d.box(x - 1, offset, .66, .78, 1.1, P.cream, -2.35);
    }
    for (let j = 0; j < 13; j++) {
      const z = -905 + j * 9.67;
      for (const side of sides) {
        const key = i * 211 + 2 * j + side * 51;
        if (hash(key, 7) < .4) continue;
        const length = 9.47 + hash(key, 4) * 8.9, beam = 3.1 + hash(key, 3) * 1.61;
        const turn = (side < 0 ? Math.PI : 0) + (hash(key, 9) - .5) * .093;
        d.in(x + side * (length / 2 + 2.8), z, turn, () => {
          pleasureBoat(d,length,beam,key);
        }, -3.02);
      }
    }
  }
}

function loadingPiers(d,lights) {
  for (const [x, z, length] of [[476, -1021, 203], [615, -1021, 169]]) {
    d.in(x, z, -.374, () => {
      d.box(0, length * .5 - 11, 33, length, 4.14, P.concrete, -3.73);
      d.plate(0, length * .5 - 11, 11, length - 1, P.old, .454);
      for (let n = 0; n < length - 12; n += 13) {
        for (const side of sides) d.box(side * 16.72, n, 1.33, 2.1, 2.9, P.rubber, -2.96);
        d.box(-10.5, n, .62, .62, 4.33, P.galv, .39);
        d.box(-8.77,n,.36,1.84,.22,P.fresh,4.26);
        d.bulb(-8.77,n,'white',1.06,4.235);
        lights.pool(...d.where(-6,n),17,{kind:'white',gain:.41});
      }
      d.box(-10.5, length * .5 - 12, 6.15, length - 5, .37, P.roofGrey, 4.5);
      d.line(0, 2, 0, length - 21, .38, warm, .49, 3.8, 5.2);
      ferry(d, 28, length * .52, length * .4, turn);
      // Covered seats, an access ramp and a boarding shelter.
      const outer = length * .76;
      d.in(15.67, length * .45, 0, () => d.brow(0, 0, 6.9, .56), .45);
      d.box(3.92, outer, 14.94, 8.03, 3.27, P.cream, .43);
      d.box(3.92, outer, 15.2, 7.58, 1.56, P.glass, 1.67);
      d.taper(3.92, outer, 16.08, 10.5, 1.63, green, 3.71, 0, .87);
      for (let n = 12; n < length - 22; n += 12.8) {
        d.box(-9.13, n, .78, 5.4, .58, P.galv, .44);
        d.box(-9.47, n, .21, 5.4, .91, P.roofGrey, .51);
        d.plate(10, n, 11.85, .49, warm, .463);
      }
      for (let i = 0; i < 2; i++) van(d, 9, 18 + i * 21, turn, !!i, .414);
    });
  }
}

function boxYard(d, x, z, yaw, seed) {
  d.in(x, z, yaw, () => {
    d.plate(0, 0, 119, 163, P.old, .112);
    d.claim(0, 0, 119, 165, 1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 11; j++) {
      const u = -43 + i * 28, v = -66 + j * 13;
      const key = seed + i * 61 + j;
      const height = Math.floor(4 * hash(key, 3));
      if (height) {
        const cap = cargo[Math.floor(hash(key, 4) * cargo.length)];
        d.box(u, v, 11.78, 12.34, 2.54 * height, cap);
        for (let k = -2; k < 3; k++) d.plate(u + k * 2.37, v, 2.01, 12,
          cargo[Math.floor(hash(key, k + 21) * cargo.length)], 2.54 * height + .09);
      }
      d.plate(u - 9, v, .32, 13, warm, .148);
    }
  });
}

// The service streets connect through an older, mottled apron. Follow
// the canal bends and the back of each quay, leaving green banks between
// the busier yards. A line of kerb and narrow gaps keep the drains legible.
function paving(d, points, colour, y = .046) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const surface = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2);
  d.put(surface, colour, 0, y, 0, 1, 1, 1);
  surface.dispose();
}

function districtPaving(d,lights) {
  const old = paint(0x938b80), pale = paint(0xada798), worn = paint(0x8e8b80);
  paving(d, [[410,-1260],[428,-1612],[681,-1655],[1260,-1648],[1291,-1305],[1090,-1245],
    [873,-1210],[615,-1213],[413,-1189]], old);
  paving(d, [[389,-1192],[629,-1213],[1289,-1267],[1247,-771],[1127,-765],[1084,-699],
    [969,-716],[965,-780],[812,-859],[702,-907],[694,-1039],[386,-1042]], pale);
  paving(d, [[979,-724],[1217,-765],[1247,-751],[1265,-535],[1294,-328],[1281,-78],
    [1146,-135],[903,-170],[896,-364],[975,-360]], worn);
  paving(d, [[1152,-118],[1320,-62],[1372,122],[1292,390],[1238,476],[956,472],
    [971,228],[1153,217]], pale);
  paving(d, [[948,491],[1146,474],[1054,732],[848,898],[664,860],
    [733,656],[869,584],[929,553]], old);
  paving(d, [[1308,-1014],[1503,-1002],[1530,-717],[1265,-697]], worn);
  paving(d, [[-387,-684],[-348,-845],[-273,-957],[-92,-969],[12,-966],[16,-1053],[149,-1056],
    [128,-1092],[-94,-1159],[-338,-1084],[-481,-811]], worn);
  // A sequence of short links between the loading apron and the back
  // streets. The higher surface meets the road already on each quay.
  for (const path of [
    [[1168,-759],[1103,-703],[1088,-653]],
    [[1260,-774],[1416,-713],[1506,-735]],
    [[1263,-449],[1288,-354],[1310,-74]],
    [[1260,423],[1158,454],[1052,532],[978,589],[807,659],[697,735]],
    [[-403,-937],[-252,-950],[-70,-976],[86,-1045],[118,-1187]],
    [[-238,-951],[-231,-740],[-183,-716]],
  ]) roadRibbons(d, path, 7.43);
  // Customs offices, the ticket porch and a few small repair buildings.
  for (const [x, z, l, w, a, seed] of [
    [459,-1315,68,31,0,22], [862,-1592,92,28,.04,23],
    [1043,-1305,168,26,.04,24], [732,-1023,38,17,-turn,25],
    [1176,-900,52,29,.16,26], [-263,-797,78,35,-turn,27],
    [-282,-895,47,24,0,28], [-78,-1038,134,49,.04,29],
    [1343,135,92,32,turn,30], [1093,572,84,31,.68,31],
    [738,866,44,28,.61,32],
  ]) warehouse(d, lights, x, z, l, w, a, seed, true);
  d.plate(822, -986, 112, 39.1, P.concrete, .09);
  for (let i = 0; i < 5; i++) {
    const x = 775 + 22 * i;
    d.line(x - 3, -1002, x - 8, -966, .41, warm, .127);
    insulatedVan(d,x,-989,i%3 ? P.white : P.roofBlue);
  }
  for (let i = 0; i < 5; i++) {
    const x = 957 + 55 * i;
    d.plate(x, -1203, 46, 26, P.old, .077);
    for (let j = -3; j <= 3; j++) {
      d.plate(x + j * 6, -1203, .32, 24, P.white, .108);
      if (hash(i, j) > .65 && j < 3) van(d, x + j * 6 + 3, -1206, turn, true, .084);
    }
  }
  // Resurfaced slabs and scuffing from circulating lorries.
  for (const [x, z, dx, dz] of [[505,-1550,778,393],[975,-862,300,509],[1120,-116,145,451]]) {
    for (let i = 0; i < 41; i++) {
      const u = x + hash(i, 31) * dx, v = z + hash(i, 32) * dz;
      d.plate(u, v, 14 + 44 * hash(i, 22), 3.1 + 6.5 * hash(i, 27),
        i % 4 === 0 ? old : P.concrete, .056);
    }
  }
}

// On an inside corner the quay aprons separate. Fit a return slab to
// the two widths and carry the service road round the turn at deck level.
function quayCorner(d, [a, b, w], [c, e, v]) {
  if (b[0] !== c[0] || b[1] !== c[1]) return;
  const direction = ([x, z], [u, t]) => {
    const length = Math.hypot(u - x, t - z);
    return [(u - x) / length, (t - z) / length];
  };
  const [ax, az] = direction(a, b), [bx, bz] = direction(c, e);
  const cross = ax * bz - az * bx;
  if (cross < .2) return;
  function join(inset) {
    const p = [b[0] + az * (w - inset), b[1] - ax * (w - inset)];
    const q = [b[0] + bz * (v - inset), b[1] - bx * (v - inset)];
    const distance = ((q[0] - p[0]) * bz - (q[1] - p[1]) * bx) / cross;
    return [p, [p[0] + distance * ax, p[1] + distance * az], q];
  }
  paving(d, [b, ...join(0)], P.old, .176);
  const [start, corner, end] = join(7);
  d.run(...start, ...corner, 9.95, 0, P.tarmac, .242);
  d.run(...corner, ...end, 9.95, 0, P.tarmac, .242);
  d.spot(...corner, 4.97, P.tarmac, .242);
  d.line(...start, ...corner, .33, P.cream, .265, 5, 7);
  d.line(...corner, ...end, .33, P.cream, .265, 5, 7);
}

export function harbourWorks(d, lights, trees) {
  // Concrete aprons wrap the marina, the ferry piers and the taller
  // warehouse fronts. The gaps between them remain natural shore.
  const quayLines = [
    [[48,-440],[48,-702],39], [[48,-702],[-161,-702],24],
    [[-161,-702],[-161,-932],32], [[-161,-932],[28,-932],33],
    [[28,-932],[28,-1030],28], [[28,-1030],[230,-1035],28],
    [[380,-1025],[676,-1030],34], [[676,-1030],[676,-885],37],
    [[676,-885],[954,-758],29], [[954,-758],[954,-381],38],
    [[954,-381],[871,-381],31], [[871,-381],[871,-147],40],
    [[871,-147],[1130,-116],37], [[1130,-116],[1130,205],39],
    [[1130,205],[942,205],36], [[942,205],[908,532],38],
    [[908,532],[712,639],38],
  ];
  for (const [i, line] of quayLines.entries()) {
    quay(d, ...line, lights);
    if (i) quayCorner(d, quayLines[i - 1], line);
  }
  marina(d,lights);
  loadingPiers(d,lights);

  // The long sawtooth roofs of the cooler stores are separated by
  // courtyards. Office buildings and dispatch offices face the road.
  for (const [x, z, l, w, a, seed] of [
    [538,-1101,183,47,.01,1], [838,-1103,163,69,.04,2],
    [1075,-1104,192,68,.03,3], [1103,-985,161,61,.03,4],
    [1021,-1408,125,67,.04,5], [1187,-1409,145,51,.04,6],
    [1075,-1548,221,58,.04,7], [748,-1502,147,65,-turn,8],
    [550,-1543,123,44,-turn,9], [462,-1457,65,41,-turn,10],
    [1029,-561,187,41,-turn,11], [1187,-563,240,61,turn,12],
    [966,-263,132,39,-turn,13], [1207,67,168,41,-turn,14],
    [1062,338,152,63,-turn,15], [1180,339,157,58,turn,16],
    [892,663,116,57,.48,17], [799,783,91,35,.43,18],
  ]) warehouse(d, lights, x, z, l, w, a, seed);
  boxYard(d, 880, -1454, 0, 108);
  boxYard(d, 1404, -842, .09, 261);
  boxYard(d, 1188, -273, 0, 97);
  districtPaving(d,lights);
  easternFreight(d,lights,trees);
  const routes = [];
  const get = (path, width) => {
    roadRibbons(d, path, width);
    routes.push({width, seed:351+routes.length, speed:6.9,
      points:path.map(([x,z])=>[x,z,3.113])});
  };
  get([[398,-1052],[395,-1138],[432,-1140],[495,-1173],[954,-1173],[1186,-1190],[1255,-1178]], 8);
  get([[1264,-707],[1294,-844],[1239,-1019],[1196,-1205]], 9);
  get([[992,250],[1157,249],[1224,252],[1248,267],[1290,320]], 9);
  get([[510,-1210],[513,-1345],[748,-1341],[1210,-1347],[1288,-1352]], 10);
  get([[610,-1198],[666,-1430],[659,-1614],[1260,-1620],[1290,-1561]], 9);
  for (let i = 0; i < 21; i++) {
    const [x, z] = i < 12 ? [846 + i * 33, -1161] : [1136 + hash(7, i) * 12, -564 + (i - 12) * 39];
    if (i < 12 && x > 1190) continue;
    trees.push({x, z, y: 2.54, r: 3.2 + 1.83 * hash(8, i), palm: i % 4 === 0});
  }
  return routes;
}

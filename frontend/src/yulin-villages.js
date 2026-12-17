
// Low-rise streets beyond the two ports. The existing ground and the
// roads out of the works set the height and the ends of each street.
// Draw their entire neighbourhood into the port mesh, trees included.
import * as THREE from 'three';
import {P, hash} from './target-works.js';
import {tone} from './target-core.js';
import {litStreet} from './coastal-lighting.js';

const plaster = [P.wall, P.cream, P.render, tone(0xb8b298, .58, .52), tone(0xb39f85, .56, .54)];
const tiles = [P.roofGrey, P.roofDark, P.roofRed, P.roofBlue, P.roofGreen, P.roofFlat];
const soil = [0x858269, 0x818163, 0x7e7859, 0x856d53, 0x7d865d].map(c => tone(c, .28, .56));
const choose = (list, seed, i) => list[Math.floor(hash(seed, i) * list.length)];
const glass = tone(0x455c63, .4, .49), eaves = tone(0x686961, .6, .59);
const render = new THREE.PlaneGeometry(1, 1).toNonIndexed();
const crown = new THREE.IcosahedronGeometry(1, 0);
const trunk = new THREE.CylinderGeometry(.16, .27, 1, 5, 1, true).toNonIndexed();
const leaves = [0x4d5c35, 0x617146, 0x727c53, 0x3f533a, 0x4f6338].map(c => tone(c, .3, .45));

function garden(d, x, z, seed) {
  const h = 3.74 + 2.87 * hash(seed, 1), a = hash(seed, 5) * 6.28;
  if (d.streetTree) return d.streetTree(x,z,h*.64,hash(seed,7)<.09,true);
  d.put(trunk, P.timber, x, h / 2, z, 1, h, 1);
  for (let i = 0; i < 3; i++) {
    const theta = a + i * 2.13, r = 1.77 + hash(seed, i + 2) * 1.45;
    d.put(crown, choose(leaves, seed, 9 + i), x + Math.sin(theta) * 1.54,
      h + .87 * Math.sin(theta), z + Math.cos(theta) * 1.57, r, r * 1.25, r * 1.1, a, theta);
  }
}

// Window recesses, rendered sills, side elevations and narrow balconies.
// The divided front panels catch sun. Louvres at the rear and the trim
// around the eaves stay dark when individual rooms light up at dusk.
const frames = [P.cream, P.galv, eaves, P.kerb];
const panes = [P.glass, glass, tone(0x384d5c,.44,.42), tone(0x405667,.43,.46)];
const shutter = tone(0x717d77, .76, .58);
function houseFaces(d, seed, l, w, floors, shop) {
  const trim = choose(frames,seed,111), pane = choose(panes,seed,112);
  const deep = hash(seed,126) < .39;
  const face = (x,y,z,a,b,colour,yaw=0) => d.put(render,colour,x,y,z,a,b,1,yaw);
  const door = shop ? P.glass : P.roofDark;
  const end = w / 2, half = l / 2, span = l * .64;
  for (const s of [-1,1]) {
    const yaw = s > 0 ? 0 : Math.PI, wall = s*(end+.068);
    for (let i = 0; i < floors; i++) {
      const y = 3.16*i, front = s > 0, counter = front && shop && !i;
      for (let k = -1; k <= 1; k++) {
        const opening = front && !k && (!i || deep);
        const x = k * l * .304, h = opening ? 2.49 : counter ? 1.86 : 1.43;
        const b = opening ? 1.32 : counter ? 1.61 : 1.89;
        const a = opening ? 1.97 : l * (counter ? .248 : .204);
        const colour = opening && !i ? door : pane;
        face(x,y+b,wall,a,h,colour,yaw);
        face(x,y+b,wall+s*.036,.093,h,trim,yaw);
        if (front && !opening) face(x,y+b-h/2,wall+.053,a+.29,.12,trim);
      }
      // Lower the stairwell windows towards the rear. A slim
      // vertical trim line accents the long rainwater downspout.
      const side = s*(half+.062);
      for (const k of [-1,1]) {
        const shaft = k < 0 && deep, z = k * w * .248, h = shaft ? 1.86 : 1.36;
        const b = y + (shaft ? 1.29 : 1.87), a = shaft ? .96 : 2.04;
        face(side,b,z,a,h,shaft ? P.glass : pane, s*Math.PI/2);
        face(side+s*.041,b+.27,z,a,.11,trim,s*Math.PI/2);
        if (k > 0) face(side+s*.047,b,z,.092,h,trim,s*Math.PI/2);
      }
      if (!front || !i) continue;
      const z = end+1.21;
      d.box(0,end+.56,span,1.29,.23,P.kerb,y-.12);
      face(0,y+.45,z,span,.71,deep ? shutter : P.render);
      face(0,y+.9,z,span,.104,trim);
      for (const side of [-1,1]) {
        face(side*span/2,y+.45,end+.621,1.18,.71,P.render,side*Math.PI/2);
        face(side*(span/2-.065),y+.48,z+.035,.11,.89,trim);
      }
    }
    const height = floors*3.16;
    face(s*(half+.045),height/2,-end+.43,.18,height,trim,s*Math.PI/2);
    face(s*(half+.031),.35,0,w,.51,eaves,s*Math.PI/2);
    face(0,.35,wall-s*.043,l,.51,eaves,yaw);
  }
  if (shop) {
    const apron = end+2.53, fabric = choose(tiles,seed,21);
    d.box(0,end+1.24,l*.841,2.57,.27,fabric,2.755);
    // A close view can pick out canvas tabs and the white inside
    // of the valance. Two rails define the sliding shop doors.
    for (let i=-4; i<=4; i++) {
      const stripe = i%2 ? fabric : P.cream;
      face(i*.093*l,2.74,apron+.043,l*.093,.33,stripe);
      if (stripe!==fabric) d.plate(i*.093*l,end+1.26,l*.093,2.49,P.cream,3.064);
    }
    for (const s of [-1,1]) face(s*1.04,1.33,end+.115,.12,2.57,trim);
    if (hash(seed,53) > .23) d.bulb(0,apron,'warm',.88,2.54);
  } else if (hash(seed,93)<.58) {
    d.box(0,end+.47,3.41,1.08,.13,trim,2.67);
    if (hash(seed,83)>.42) d.bulb(0,end+.86,'warm',.65,2.51);
  }
}

// Hipped and flat roofs, projecting eaves, balconies, water tanks,
// boundary walls and shop awnings, with the garden towards the rear.
function house(d, seed, streetWidth, shop, clear = true) {
  const wall = choose(plaster, seed, 11), roof = choose(tiles, seed, 12);
  const floors = 1 + Math.floor(hash(seed, 4) * (shop ? 4 : 3));
  const h = floors * 3.16, l = 10.4 + hash(seed, 3) * 6.6, w = 8.42 + hash(seed, 5) * 5.72;
  const flat = hash(seed, 6) < .39;
  d.plate(0, -1.5, 21.7, 26.4, choose(soil, seed, 14), .061);
  const drive = streetWidth - w * .5;
  d.plate(0, w * .5 + drive / 2, l - .1, drive, P.old, .1);
  d.plate(0, w * .5 + drive / 2, 3.36, drive, P.kerb, .135);
  d.box(0, 0, l, w, h, wall);
  d.box(0, 0, l + 1.1, w + 1.35, .4, flat ? P.roofFlat : eaves, h - .12);
  if (flat) {
    d.plate(0, 0, l - .5, w - .6, P.old, h + .31);
    d.box(l * .21, -w * .2, 2.73, 3.55, 2.1, P.cream, h + .28);
    d.plate(l * .21, -w * .2, 3.15, 3.86, roof, h + 2.41);
    d.put(render, P.door, l*.21, h+1.32, -w*.2+1.82, 1.14, 2.06, 1);
    if (hash(seed, 20) > .48) {
      const x = -l * .27, z = w * .22;
      d.box(x, z, 2.31, 2.38, .23, P.render, h+.28);
      d.pole(x, z, 1.03, 1.62, P.galv, h+.51);
      d.pole(x, z, .49, .13, P.steel, h+2.13);
    }
  } else {
    d.taper(0, 0, l + 1.07, w + 1.3, w * .21, roof, h + .27, 0, .53, 0);
    d.box(0, 0, l * .57, .28, .25, eaves, h + w * .21 + .16);
  }
  houseFaces(d, seed, l, w, floors, shop);
  if (shop) {
    if (hash(seed, 55) > .32) d.car(-l * .15, streetWidth - 2, .1, seed);
  } else {
    if (clear && hash(seed, 51) > .52) d.box(10.7, -3, .27, 21, 1.47, P.render);
    if (hash(seed, 52) > .47) {
      d.box(-4,-10,5.78,4.36,2.79,P.render);
      d.taper(-4,-10,6.3,4.82,1.02,roof,2.78,0,.9,0);
      d.put(render, P.door, -4, 1.28, -12.24, 3.52, 2.48, 1, Math.PI);
    }
    garden(d, 5.5, -9.17, seed);
  }
}

// All road claims exist before we place houses. This keeps side streets,
// road bends and the connection to the port open, even on a tight turn.
function lanes(d, lights, routes) {
  for (const [path, width] of routes) {
    d.path(path, width + 2.1, P.gravel, .078);
    d.road(path, width, P.tarmac, .143);
    if (lights && !d.streetTree) litStreet(lights,path.map(p => d.where(...p)), {
      level:3, width, kind:'warm', spacing:width>6?55:73, gain:width>6?.088:.063,
    });
  }
  for (const [path, width, density, seed] of routes) {
    if (!density) continue;
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1], dx = path[j][0] - x, dz = path[j][1] - z;
      const yaw = Math.atan2(-dz, dx), count = Math.floor(Math.hypot(dx, dz) / 25);
      for (let i = 0; i < count; i++) for (const s of [-1, 1]) {
        const k = seed + i * 13 + j * 127 + s;
        if (hash(k, 0) > density) continue;
        const u = (i + .5) / count;
        d.in(x + dx * u, z + dz * u, yaw + (s > 0 ? Math.PI : 0), () => {
          const reach = 14.67 + hash(k, 16) * 2.8;
          if (d.taken(...d.where(0, -reach), 8.6)) return;
          const clear = !d.taken(...d.where(10.7,7.5-reach),.75) &&
            !d.taken(...d.where(10.7,-13.5-reach),.75);
          d.claim(0, -reach, 22, 25, .1);
          d.in(0, -reach, .12 * (hash(k, 90) - .5), () => house(d, k, reach - width / 2, hash(k, 19) > .64,clear));
        });
      }
    }
  }
}

// Kitchen gardens, orchards and additions behind the shops break up
// long strips of roof. Leave unpaved runs between pairs of plots.
const crops = [0x738054, 0x829249, 0x687544, 0x596239, 0x837342, 0x75634b].map(c => tone(c, .27, .53));
function plots(d, blocks) {
  for (const [x, z, yaw, cols, rows, seed] of blocks) {
    d.in(x, z, yaw, () => {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const k = seed + i * 31 + j, px = (i + .5 - cols / 2) * 29, pz = (j + .5 - rows / 2) * 31;
        if (hash(k, 0) < .11 || d.taken(...d.where(px, pz), 18)) continue;
        d.in(px, pz, 0, () => {
          const style = hash(k, 3);
          d.claim(0, 0, 18, 21, 0);
          if (style < .19) {
            house(d, k, 12, false);
            return;
          }
          d.plate(0, 0, 28.6, 30.6, choose(soil, k, 11), .065);
          if (style < .32) {
            for (let u = -1; u <= 1; u++) for (const v of [-1, 1]) garden(d, u * 8, v * 7, k + u + v * 3);
          } else {
            d.plate(0, 0, 26.7, 27, choose(crops, k, 7), .094);
            const plants = choose(crops, k, 324);
            for (let u = 0; u < 11; u++) d.plate(-11.6 + u * 2.31, 0, 1.23, 26, plants, .121);
            d.plate(0, 12, 26.6, .82, P.earth, .139);
          }
        });
      }
    });
  }
}

export const coastRoads = [
    [[[-913, -555], [-852, -706], [-916, -872], [-1121, -978], [-1442, -1024]], 7.4, .83, 302],
    [[[-1309, -555], [-1268, -740], [-1080, -810], [-893, -813]], 7.2, .74, 428],
    [[[-1178, -555], [-1140, -399], [-1190, -251]], 6, .68, 563],
    [[[-1010, -555], [-1033, -443], [-1140, -399]], 5.3, .81, 679],
    [[[-916, -872], [-812, -968], [-535, -1031], [-274, -1037], [0, -971], [437, -952], [671, -1005], [958, -968]], 8, .41, 780],
    [[[1001, -555], [1081, -777], [958, -968], [1238, -1112]], 7.5, .83, 890],
    [[[1307, -555], [1211, -729], [1081, -777], [965, -770]], 5, .7, 921],
    [[[1166, -555], [1179, -402], [1396, -245], [1652, -142]], 7.4, .7, 1077],
    [[[1439, -555], [1396, -245]], 5.2, .68, 1189],
    [[[-1442, -1024], [-1658, -951], [-1760, -743], [-1875, -555]], 6.3, .15, 1235],
    [[[1238, -1112], [1451, -1068], [1530, -867], [1508, -722], [1644, -555]], 6.1, .16, 1239],
    [[[1652, -142], [1744, -197], [1812, -349], [1782, -555]], 5.4, .25, 1242],
    [[[-1190, -251], [-1286, -230], [-1364, -378], [-1382, -555]], 5.2, .22, 1248],
    [[[-1093, -555], [-1116, -657], [-1140, -788]], 4.1, .51, 1236],
    [[[965, -770], [950, -656], [1001, -555]], 5.2, .49, 1240],
  ];

export function coastTown(d, lights) {
  lanes(d, lights, coastRoads);
  plots(d, [[-1111, -693, .19, 11, 8, 2114], [-1046, -910, -.3, 6, 5, 2243],
    [-673, -947, .18, 7, 4, 2471], [-328, -965, .02, 9, 3, 2534],
    [1221, -782, -.35, 7, 7, 2657], [1231, -485, .07, 9, 5, 2784],
    [569, -944, .045, 6, 2, 2914], [-1032, -445, -.08, 8, 4, 3032]]);
}

export const harbourRoads = [
    [[[-911, -440], [-883, -306], [-1200, -178], [-1308, 61], [-1260, 238], [-1083, 440]], 7.5, .47, 1328],
    [[[-919, 440], [-1115, 246], [-1260, 238]], 6, .71, 1401],
    [[[-1163, 440], [-1190, 622], [-1353, 747], [-1378, 1000]], 7, .59, 1532],
    [[[-942, 440], [-994, 595], [-1190, 622]], 5, .65, 1656],
    [[[-1308, 61], [-1481, -243], [-1267, -440]], 5.8, .39, 1701],
    [[[-911, -440], [-800, -606], [-529, -712], [-312, -621], [-58, -646], [218, -748], [529, -743], [854, -612], [913, -440]], 7, .62, 1821],
    [[[-1300, -440], [-1189, -699], [-941, -841], [-529, -712]], 6, .33, 1922],
    [[[529, -743], [594, -949], [877, -883], [1083, -710], [1107, -440]], 6, .51, 2121],
    [[[1499, -440], [1378, -579], [1211, -627], [1107, -440]], 5, .61, 2231],
    [[[-1378, 1000], [-1390, 1335], [-1579, 1629], [-1523, 1888], [-1611, 2200], [-1810, 2030], [-1780, 1670], [-1579, 1629]], 6, .056, 2268],
    [[[-1030, -440], [-1072, -632], [-1189, -699]], 5, .42, 2358],
    [[[-941, -841], [-1091, -993], [-1301, -1095], [-1390, -908], [-1189, -699]], 5.1, .31, 2402],
  ];

export function harbourTown(d, lights) {
  lanes(d, lights, harbourRoads);
  plots(d, [[-1126, -593, .24, 10, 7, 3101], [-891, -711, -.26, 8, 7, 3225],
    [-1428, -271, .45, 7, 9, 3239], [-1388, -22, -.19, 5, 6, 3362],
    [-1165, 331, .22, 6, 5, 3478], [-1040, 522, .05, 11, 4, 3599],
    [419, -678, -.08, 10, 5, 3784], [724, -640, -.33, 10, 5, 3817],
    [994, -558, -.43, 9, 6, 3917], [1133, -469, .1, 5, 8, 4053]]);
}

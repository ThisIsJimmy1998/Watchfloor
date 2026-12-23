// Fixed environmental details on the reclaimed island, in island metres.
// The same draft goes under both views. No use of the exercise RNG here.
import * as THREE from 'three';
import {serviceBends} from './reef-spit.js';
import {tone, unitBox} from './target-core.js';
import {hash, paint, P} from './target-works.js';
import {delivery, liftTruck, pedestrian, planted, quayRamp, serviceStrip, sportsField, stockpile,
  truckBays, vaultDetails, yardRoads} from './harbour-detail.js';

const turn = Math.PI / 2, sides = [-1, 1];
const white = paint(0xf1efdd), ochre = paint(0xeab34c);
const field = [0x82845c, 0x787951, 0x70785c, 0x878167, 0x8e865f].map((c,i) => tone(c, .27, .31 + .012*i));
const salt = [0x465c43, 0x516747, 0x576946, 0x335545, 0x71794b].map(c => tone(c, .34, .48));
const bark = tone(0x7d6c51, .28, .56), fresh = paint(0xb1ada0);
const stem = new THREE.CylinderGeometry(.12, .21, 1, 5, 1, true).toNonIndexed();
const canopy = new THREE.IcosahedronGeometry(1, 0);
const select = (list, k, i) => list[Math.floor(hash(k, i) * list.length)];

// Windbreaks: an almost continuous dark band of close, salt-tolerant
// trees, with a shaded verge visible under it from an oblique angle.
function windbreak(d, x, z, length, seed, yaw = 0, height = 5) {
  d.in(x, z, yaw, () => {
    d.claim(0, 0, length, 4, 0);
    d.plate(0, 0, length, 5.1, P.lawn, .073);
    const n = Math.round(length / 5.6);
    for (let i = 0; i < n; i++) {
      const k = seed + i, u = length * ((i + .5) / n - .5);
      const v = hash(k, 1) - .5, a = 6.28 * hash(k, 2), h = (.76 + .41 * hash(k, 3)) * height;
      if (d.streetTree) {
        d.streetTree(u,v,h*.68,false,true);
        continue;
      }
      d.put(stem, bark, u, h * .47, v, 1, h * .94, 1);
      for (const s of sides) {
        const r = 1.79 + hash(k, s + 7);
        d.put(canopy, select(salt, k, s + 13), u + s * 1.18, h * .79 + s * .33, v + s * .71,
          r * 1.19, r * 1.32, r * .92, a + s, .26 * s, -.22 * s);
      }
    }
    d.stain('grime', 0, 0, length, 4.4, 0, false, .088);
  });
}

const drySpots = Array.from({length: 6}, (_, seed) => {
  const edge = new THREE.Shape();
  for (let i = 0; i < 23; i++) {
    const a = Math.PI * i / 11.5, r = .18 + hash(seed, i + 26) * .31;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (i) edge.lineTo(x, z); else edge.moveTo(x, z);
  }
  return new THREE.ShapeGeometry(edge).rotateX(-turn).toNonIndexed();
});
function lawn(d, x, z, length, width, seed, surface = P.lawn) {
  d.in(x, z, 0, () => {
    // Draw just the kerbs. A second slab 7 mm below the turf showed
    // through in broad triangles in the high, oblique sensor views.
    for(const side of sides) {
      d.plate(side*(length/2+.4025),0,.805,width+1.61,fresh,.028);
      d.plate(0,side*(width/2+.4025),length,.805,fresh,.028);
    }
    d.plate(0, 0, length, width, surface, .028);
    for (let i = 0; i < length * width / 580; i++) {
      const k = i + seed, w = Math.min(width * .48, 1.8 + 8.4 * hash(k, 1));
      const l = Math.min(length * .55, 11.2 + 24.2 * hash(k, 4));
      const px = (hash(k, 2) - .5) * (length - l), pz = (hash(k, 3) - .5) * (width - w);
      d.put(select(drySpots, k, 6), select(field, k, 13), px, .035 + hash(k, 7) * .01, pz,
        l, 1, w, hash(k, 5) * .25);
    }
  });
}

// Tails of old resurfacing and concrete repairs in the graded margins.
// No geometry projects up through the paved strips.
export function verges(d,links) {
  const gaps = links.slice(1).map((x,i)=>[links[i]+33,x-33]);
  for (const [a, b] of gaps) {
    const grass=select(field,a,b);
    lawn(d, (a + b) / 2, 108.4, b - a, 37.3, b, grass);
    // The infield follows the flare on each link. Sweep its trimmed
    // corners back from the blacktop and leave a shoulder by the neck.
    for (const s of [-1,1]) {
      const end=s===1?b:a, z=108.4;
      const nose=new THREE.Shape();
      nose.moveTo(0,18.65);
      nose.lineTo(s*5.2,18.65);
      nose.quadraticCurveTo(s*7.5,18.65,s*9.5,16.65);
      nose.lineTo(s*16.1,10.05);
      nose.quadraticCurveTo(s*18.4,7.75,s*18.4,4.15);
      nose.lineTo(s*18.4,-8.75);
      nose.quadraticCurveTo(s*18.4,-12.15,s*14.8,-16.1);
      nose.quadraticCurveTo(s*12.25,-18.65,s*9.95,-18.65);
      nose.lineTo(0,-18.65);
      const f=new THREE.ShapeGeometry(nose,4).rotateX(-Math.PI/2);
      d.put(f,grass,end,.028,z,1,1,1);
    }
    d.plate((a + b) / 2, 94, b - a - 4, .26, P.earth, .046);
    for (let x = a + 17; x < b - 7; x += 31.2) {
      const l = 2.2 + hash(x, 6) * 7;
      d.plate(x, 108, l, 36, select(field, x, 13), .033);
      d.plate(x, 94, 1.25, .68, P.dark, .062);
      d.plate(x, 94, 1.05, .26, P.steel, .07);
    }
  }
  for (const [x0, x1] of [[-1647, -1449], [-1408, -1304], [-1272, -778], [-748, -215],
    [-176, 1008], [1040, 1300], [1331, 1400]]) {
    const mid = (x0 + x1) / 2, length = x1 - x0;
    lawn(d, mid, 215, length, 18.2, x0, field[0]);
    d.plate(mid, 204.1, length, .93, P.old, .065);
    d.plate(mid, 204.1, length, .37, P.roofDark, .078);
    for (let i = x0 + 10; i < x1 - 5; i += 12.4) {
      d.plate(i, 204.1, 1.5, 1.62, P.concrete, .092);
      for (let j = -1; j <= 1; j++) d.plate(i + j * .36, 204.1, .15, 1.32, P.roofDark, .11);
    }
  }
  for (const [a, b] of [[-1646, -810], [-786, -666], [431, 849], [1352, 1469]])
    lawn(d, (a + b) / 2, 42, b - a, 29.4, a, select(field, a, 3));
}

export function streetGrid(d) {
  const links = [
    [-724, -226, 1500, -226, 8], [-724, -300, 360, -300, 7], [820, -140, 1500, -140, 7],
    [-320, -379, -320, -226, 6], [70, -379, 70, -226, 6], [360, -379, 360, -226, 7],
    [-640, -226, -640, 0, 6], [330, -226, 330, 12, 6], [590, -226, 590, -40, 6],
    [529,-379,529,-297,7], [529,-297,726,-297,7], [360,-379,529,-379,6],
    // Both drives stop at the edges of the 60 m bowser slab centred at x = 448.
    [360,-262,414.5,-262,7], [481.3,-261,590,-226,7,{x:478,height:.05}],
    [726, -297, 726, -226, 6], [775,-379,775,-226,6], [820, -226, 820, -140, 6], [1215, -226, 1215, -140, 6],
    [1500, -226, 1500, -140, 7], [-137, -300, -137, -226, 6], [233, -300, 233, -226, 6],
    [-320, -371, 249, -371, 6], [249, -371, 249, -300, 6], [1215, -365, 1215, -226, 7], [1215, -365, 1397, -365, 6],
    [1397, -365, 1397, -226, 6], [1335, -226, 1335, -39, 6], [1490, -140, 1490, 30, 6],
    [1335, -38, 1490, -38, 6], [330, -156, 590, -156, 6],
    [424, -226, 424, 12, 6], [330, 12, 590, 12, 6], [590, -40, 590, 12, 6],
    [-640, -51, -320, -51, 6], [-320, -226, -320, -51, 6],
    [-498, -226, -498, -51, 6], [-640, -109, -320, -109, 6],
    [-640, 0, -562, 0, 6],
  ];
  for (const [a, z, b, t, w] of links) d.claim((a + b) / 2, (z + t) / 2, Math.hypot(b - a, t - z), w, 2, Math.atan2(z-t,b-a));
  yardRoads(d, links);
  for (const x of [-527, -294, -29, 110, 341, 489, 767, 851, 1175, 1253, 1435])
    pedestrian(d, x, -226, 8);
  for (const x of [-207, -89, 38, 112, 204, 333]) pedestrian(d, x, -300, 7);
  for (const x of [862, 1151, 1291, 1408]) pedestrian(d, x, -140, 7);
  // Loading area at the small harbour, separate from the paved decks.
  for (const x of [872, 958, 1044]) {
    d.plate(x, -183, 78, 69, P.old, .03);
    serviceStrip(d, x, -184, 72, 34, 9, x);
    d.plate(x, -155, 76, .19, white, .123);
    for (const dx of [-24, 0, 24]) {
      const k = x + dx;
      if (hash(k, 12) < .47) delivery(d, k, -160, -turn, k);
      else d.stain('rubber', k, -159, 4.7, 11.1, .015, false, .115);
    }
    d.materials(x - 21, -212, 'pallets', {seed: x, n: 7});
    d.cabin(x + 23, -212, 0, P.cream);
  }
  liftTruck(d, 1149, -174, 2.67, true);
  d.plate(1148, -210, 80, .28, ochre, .09);
  d.containers(1137, -209, 6, 2, 2, {detailed: true, seed: 111});
  truckBays(d, 1247, -183, 12, 321);
  d.shed(1297, -185, 44, 38, 7, {seed: 446, roof: P.roofGrey, doors: 2, apron: 9});
  delivery(d, 1285, -158, -turn, 187);
  d.plate(1280, -183, 82, 56, P.old, .031);
  windbreak(d, 1231, -182, 66, 461, turn);
  d.plate(809, -76, 2.81, 132, P.fresh, .067);
  d.shed(847, -87, 34, 39, 8, {seed: 502, roof: P.roofGrey, doors: 2, apron: 12});
  d.carPark(850, -124, 11, 1, {seed: 94});
  lawn(d, 843, -13, 58, 58, 512);
  windbreak(d, 822, -50, 146, 466, turn);
  d.containers(846, -27, 3, 3, 1, {detailed: true, seed: 177});
}

// Pale perimeter paths, trees beside the courts and the clipped gardens
// seen behind the long buildings in the aerial references.
function paths(d, x, z, length, width, corners = true) {
  d.in(x, z, 0, () => {
    for (const s of sides) {
      d.plate(0, s * width / 2, length, 2.9, P.kerb, .087);
      d.plate(s * length / 2, 0, 2.9, width + 2.9, P.kerb, .087);
    }
    if (corners) {
      for (const s of sides) d.line(-length / 2, -s * width / 2, length / 2, s * width / 2, 1.81, P.gravel, .089);
      d.spot(0, 0, width * .123, P.gravel, .102);
      d.spot(0, 0, width * .091, P.fresh, .119);
      d.spot(0, 0, width * .048, P.lawn, .131);
      d.box(0, 0, 2.18, 2.18, .55, P.render);
    }
  });
}

function shopCourt(d, x, z, length, width, seed) {
  lawn(d, x, z, length, width, seed);
  const margin = 10, l = length - margin * 2, w = width - margin * 2;
  d.in(x, z, 0, () => {
    d.plate(0, 0, l + 12, w + 12, P.old, .05);
    for (const s of sides) {
      d.block(s * (l - 11) * .5, 0, w, 11, 2, {yaw: -s * turn, seed: seed + s, roof: P.roofFlat});
      d.plate(s * (l / 2 - 14.5), 0, 3.5, w, P.kerb, .066);
      d.line(0, s * (w * .5 - 3), s * (l * .5 - 8), s * (w * .5 - 3), 2.3, P.fresh, .08);
    }
    d.block(0, -w / 2 + 6, l - 23, 11, 3, {seed, roof: P.roofGrey});
    d.plate(0, 6, 5.1, w - 5, P.kerb, .074);
    for (const side of sides) {
      d.plate(side * 10, 5, 12, w - 25, P.lawn, .079);
      d.box(side * 10, 5, 5.79, 9.37, .39, P.kerb);
      for (let j = -2; j <= 2; j++)
        d.put(canopy, select(salt, j + seed, side), side * 10, 1.03, 5 + j * 1.55, 2.41, 1.23, 1.35, j * .11);
    }
    d.plate(0, w / 2 + 1.5, 5, 13.6, P.kerb, .09);
    d.box(0, -w / 2 + 15, 14.5, 6.5, .52, P.roofRed, 3.37);
    for (const s of sides) d.box(6.7 * s, -w / 2 + 17, .28, .28, 3.37, P.cream);
  });
}

function kitchenGarden(d, x, z, length, width, seed) {
  d.in(x, z, 0, () => {
    d.plate(0, 0, length, width, P.earth, .058);
    for (let i = 0; i < (width - 3) / 2.46; i++) {
      const dz = -width / 2 + 1.6 + i * 2.46;
      d.plate(0, dz, length - 1.6, 2.15, P.spoil, .088);
      for (const s of sides) d.taper(s * length / 4, dz, length * .5 - 2.1, 1.71,
        .33 + .36 * hash(seed, i + s), select(field, seed + s, i), .074, 0, .96, .73);
    }
    d.plate(0, 0, 1.63, width, P.graded, .093);
    d.claim(0, 0, length, width, 0);
  });
}

export function centralCourts(d) {
  // West work lots, fitted into the long open strip between the seawall
  // and the existing hard surfaces. Leave the paved stands and pads clear.
  lawn(d, -682, -133, 62, 171, 421, field[1]);
  windbreak(d, -705, -133, 160, 642, turn);
  d.shed(-678, -174, 30, 56, 6.5, {seed: 747, style: 'flat', roof: P.roofGrey, doors: 2, apron: 12});
  d.carPark(-679, -119, 11, 1, {seed: 685});
  d.plate(-668, -110, 57, 8, P.old, .064);
  kitchenGarden(d, -678, -80, 35, 36, 399);
  windbreak(d, -654, -85, 42, 400, turn);
  shopCourt(d, -570, -167, 101, 88, 41);
  d.carPark(-569, -118, 24, 1, {seed: 848, fill: .57});
  windbreak(d, -629, -168, 98, 877, turn);
  windbreak(d, -510, -167, 93, 432, turn);
  planted(d, -568, -216, 98, 5, 744, 0, true);
  // The dark red courts are paired, sharing a perimeter path and seats.
  lawn(d, -566, -80, 124, 46, 638);
  d.plate(-558, -80, 116, 38, P.track, .043);
  for (const x of [-594, -558, -522]) d.court(x, -80);
  for (const s of sides) d.box(-558, -80 + s * 15.8, 96, .83, .69, P.fresh);
  windbreak(d, -624, -80, 43, 838, turn, 4.5);
  // Mown clearances between the service drive, helipad and run-up bay.
  for (const [x,z,width,length,id] of [[-599,-25,62,35,1],[-466,-8,52,61,2]]) {
    const a=width/2, b=length/2, turf=new THREE.Shape();
    turf.moveTo(-a+9,-b);
    turf.lineTo(a-8,-b);
    turf.quadraticCurveTo(a,-b,a,-b+8);
    turf.lineTo(a,b-5);
    turf.quadraticCurveTo(a,b,a-5,b);
    turf.lineTo(-a+13,b);
    turf.quadraticCurveTo(-a,b,-a,b-13);
    turf.lineTo(-a,-b+9);
    turf.quadraticCurveTo(-a,-b,-a+9,-b);
    d.put(new THREE.ShapeGeometry(turf,5).rotateX(-turn),field[id],x,.028,z,1,1,1);
    for (let i=0;i<28;i++) {
      const k=i+id*56;
      const u=(width-15)*(hash(k,12)-.5), v=(length-11)*(hash(k,13)-.5);
      d.put(select(drySpots,k,77),select(field,k,52),x+u,.038+i*.0009,z+v,
        6+10*hash(k,17),1,3+6*hash(k,18),.23*hash(k,19));
    }
  }
  d.plate(-436,-11,2.8,77,P.old,.063);
  for (let i=0;i<13;i++) d.plate(-436,-47+i*6,2.8,.094,P.joint,.079);
  lawn(d, -418, -167, 138, 98, 239, field[2]);
  paths(d, -418, -167, 130, 92);
  for (const x of [-478, -358]) {
    windbreak(d, x, -167, 58, x + 914, turn);
    d.plate(x, -167, 11, 2.6, fresh, .061);
  }
  for (const z of [-207, -126])
    for (const x of [-442, -395]) planted(d, x, z, 39, 7, x - z, 0, true);
  d.plate(-418, -80, 151, 43, P.old, .04);
  d.shed(-443, -84, 84, 25, 6.5, {roof: P.roofGrey, doors: 3, apron: 9, seed: 275});
  d.carPark(-368, -86, 17, 2, {seed: 359, fill: .73});
  delivery(d, -441, -65, -turn, 276, true);
  d.cabin(-363, -66, 0, P.galv);
  d.carPark(-676, -258, 14, 1, {seed: 527, fill: .72, yaw: turn});
  d.materials(-609, -273, 'pallets', {n: 7, seed: 327});
  for (const x of [-400, -250, -173]) {
    d.plate(x, -244, 72, .34, white, .075);
    delivery(d, x - 6, -240, -turn, x + 421);
  }

  // Garden allotments and a service path on the quiet edge of the block.
  lawn(d, -430, -342, 187, 63, 399);
  paths(d, -430, -342, 177, 57, false);
  for (const x of [-484, -430, -376]) {
    kitchenGarden(d, x, -337, 49, 35, 1200 + x);
    planted(d, x, -361, 44, 6.85, 1221 + x, 0, true);
    d.plate(x, -310, 2.65, 13.46, fresh, .089);
  }
  windbreak(d, -430, -378, 191, 919, 0, 4.6);

  // Tree-lined pedestrian court and the dining blocks.
  for (const [a,b] of [[-304,-59],[178,218],[242,272],[316,340]])
    windbreak(d, (a + b) / 2, -361, b - a, 704 + b, 0, 4.75);
  for (const [a,b] of [[-304,-59],[91,218],[242,340]])
    d.plate((a + b) / 2, -313, b - a, 3.61, fresh, .073);
  d.plate(-172, -340, 268, 54, field[1], .028);
  for (const x of [-250, -170, -90]) {
    d.plate(x, -328, 62, 2.3, P.kerb, .074);
    d.plate(x, -321, 2.3, 26, P.kerb, .078);
    for (const s of sides) planted(d, x + 18 * s, -321, 21, 6.5, 407 + x + s);
  }
  for (const x of [-298, -211, -131, -48]) d.plate(x, -338, 3.2, 52, P.gravel, .066);
  // Track ends at the edge of the hardstand. Keep the court faces clear.
  d.plate(-42.5, -352, 9, 19, P.track, .034);
  d.plate(41.5, -352, 7, 19, P.track, .034);
  planted(d, 53, -341, 44, 6, 417, turn, true);
  windbreak(d, 84, -341, 52, 587, turn);
  d.plate(120, -341, 59, 4.5, P.kerb, .067);
  d.carPark(167, -338, 14, 1, {seed: 674, yaw: turn, fill: .59});
  d.materials(245, -346, 'blocks', {seed: 693, n: 6});
  for (const x of [211, 290]) delivery(d, x, -320, -turn, x);
  planted(d, 329, -338, 51, 9.43, 659, turn);
  windbreak(d, 249, -263, 49, 672, turn, 4);
  windbreak(d, 106, -263, 52, 673, turn, 4);
  d.plate(190, -265, 62, 2.14, P.fresh, .068);
  planted(d, -30, -287, 138, 9, 49, 0, true);
  d.carPark(-101, -259, 12, 2, {seed: 74, yaw: turn});
  windbreak(d, -306, -262, 48, 153, turn);
}

// Paved walks reach the equipment pads from the existing service shed.
// Keep the gate drive on the gap in the windbreak and the compound fence.
function courtAccess(d) {
  d.path([[652,-174],[652,-143],[752,-143],[752,-78]],4.2,P.gravel,.085);
  d.path([[689,-226],[689,-143]],5.9,P.old,.078);
  d.path([[653,-165],[689,-165]],3,P.concrete,.094);
  d.path([[738,-166],[738,-143]],2.7,P.concrete,.083);
  d.path([[690,-143],[690,-65],[676,-65]],3.2,P.concrete,.092);
  d.plate(689,-206,8,3.1,P.kerb,.096);
  for (const side of sides) {
    d.box(689+side*4.1,-208,.6,.64,2.91,P.kerb);
    d.plate(689+side*2.7,-214,.16,15,white,.101);
  }
  for (const [x,z,r] of [[690,-118,9.2],[752,-78,9.2],[738,-166,6.5],[676,-62,5.6]]) {
    d.spot(x,z,r,P.kerb,.112);
    d.spot(x,z,r-.63,P.concrete,.128);
    for (const s of sides) d.box(x+s*(r-2),z,1.14,1.86,1.11,P.steel,.13);
  }
  for (const [x,z] of [[640,-100],[772,-186]]) d.plate(x,z,9.6,9.6,P.concrete,.08);
  d.plate(645.6,-164,14.9,8,P.old,.058);
  for(let j=0;j<5;j++) {
    d.plate(639+j*3.3,-164,.16,6.4,white,.11);
    if(j<4 && j!==1) d.car(640.65+j*3.3,-164,turn,j);
  }
  // Maintain a clear service road through the stores and a short paved
  // turnaround outside the gate on the west end of the loading canopy.
  for(const s of sides) {
    d.plate(448,-262+s*8,60,.35,ochre,.123);
    for(let k=0;k<6;k++) d.plate(430+k*7,-262+s*6,.45,2.08,white,.131,.37);
  }
  for(const [x,z,length,seed] of [[452,-358,108,258],[417,-242,94,417],[393,-333,38,716]])
    windbreak(d,x,z,length,seed,x===393?turn:0,4.83);
  // Leave a walkable gap alongside the pump house's cooling fans.
  for(const [x,z] of [[391,-279],[477,-279],[508,-308]]) {
    d.claim(x,z,10,5.8);
    d.plate(x,z,10,5.8,P.concrete,.09);
    d.box(x,z,4.7,2.1,2.35,P.wall);
    d.box(x,z,4.78,2.18,.33,P.old,.08);
    d.box(x,z,5,2.55,.19,P.roofGrey,2.31);
    d.box(x,z,4.96,2.43,.1,P.roofDark,2.22);
    for (const s of sides) {
      d.box(x-1.2,z+s*1.1,1.19,.12,2.07,P.dark,.1);
      d.box(x-1.2,z+s*1.18,1.05,.07,2,P.roofBlue,.12);
      d.box(x+.84,z+s*1.1,2.1,.12,.77,P.dark,1.16);
      for(let k=0;k<4;k++) d.box(x+.84,z+s*1.18,2,.1,.062,P.steel,1.23+k*.19);
      d.box(x+s*2.37,z,.11,1.31,.47,P.steel,1.52);
    }
    for(let k=-3;k<=3;k++) d.box(x+k*.68,z,.055,2.54,.046,P.galv,2.49);
  }
}

// The browser, shadow caster and native camera share the silhouette of
// Art/Tank/PumpHouse.blend. The two reef sites replace this range in Unreal.
function pumpHouse(d) {
  d.box(0,0,9.9,8.4,.19,P.old);
  d.box(0,0,9,7,3.12,P.cream,.18);
  d.box(0,0,9.08,7.08,.48,P.render,.17);
  d.taper(0,0,7,9,.56,P.cream,3.29,Math.PI/2,0,1);
  d.lie(-4.52,0,.4,.36,P.steel,1.82);
  for (const s of [-1,1]) {
    const t=s*3.56;
    d.put(unitBox,P.roofGrey,0,3.58,s*1.99,9.76,.16,4.08,0,0,s*.155);
    d.box(0,s*3.98,9.78,.13,.18,P.roofDark,3.14);
    d.box(-2.35,t,2.58,.13,2.78,P.dark,.18);
    for (const i of [-1,1]) {
      d.box(-2.35+i*.61,t+s*.08,1.16,.08,2.59,P.roofBlue,.22);
      d.box(-2.35+i*.61,t+s*.14,.86,.07,.42,P.glass,2.04);
    }
    d.box(-2.35,t+s*.21,2.96,.69,.12,P.steel,2.98);
    d.box(1.61,t,3.54,.19,1.04,P.dark,1.91);
    for (let i=0; i<4; ++i) d.box(1.61,t+s*.13,3.44,.12,.09,P.galv,2+i*.24);
    d.box(s*4.53,0,.14,3.24,.54,P.dark,2.57);
    d.box(s*4.53,0,.11,3.27,.09,P.galv,2.8);
  }
  d.box(0,0,9.8,.32,.18,P.steel,3.82);
  d.box(1.04,5.53,4.4,2.65,.22,P.concrete);
  d.box(1.04,5.53,3.94,1.94,1.32,P.roofGrey,.21);
  for (const u of [.14,1.94]) {
    d.cyl(u,5.53,.72,.13,P.dark,1.53);
    d.cyl(u,5.53,.18,.1,P.galv,1.66);
  }
}

export function reefManifold(d, {cols, rows, r, h, pitch, l}, onPump) {
  const pump=l/2+8;
  d.claim(pump,1.6,10,11.6,.5);
  // Match the nozzle on the scaled Blender tank. End each branch at
  // its own header, then collect the rows inside the containment wall.
  const y = .7*h/11, firstX = -(cols-1)*pitch/2;
  const trunk = l/2-1.8, header = j => (j+1-rows/2)*pitch-1;
  function supports(x0,z0,x1,z1) {
    const n = Math.ceil(Math.hypot(x1-x0,z1-z0)/6);
    for (let i=0; i<n; i++) {
      const f=(i+.5)/n, x=x0+f*(x1-x0), z=z0+f*(z1-z0);
      d.box(x,z,.64,.64,y-.18,P.concrete);
      d.box(x,z,.49,.49,.12,P.steel,y-.18);
    }
  }
  for (let j=0; j<rows; j++) {
    const tz=(j-(rows-1)/2)*pitch, end=header(j);
    for (let i=0; i<cols; i++) {
      const tx=firstX+i*pitch;
      const from=tz+r-.1;
      d.lie(tx,(from+end)/2,.18,end-from,P.pipe,y,Math.PI/2);
      d.lie(tx,end-.52,.27,.14,P.steel,y,Math.PI/2);
    }
    d.lie((firstX+trunk)/2,end,.22,trunk-firstX+.36,P.pipe,y);
    supports(firstX,end,trunk,end);
  }
  const lo=Math.min(header(0),0), hi=Math.max(header(rows-1),0);
  d.lie(trunk,(lo+hi)/2,.23,hi-lo+.44,P.pipe,y,Math.PI/2);
  supports(trunk,lo,trunk,hi);
  // A sleeved riser and bridge clear the 1.3 m wall. The receiving
  // collar on the west facade of both pump houses is at 1.82 m.
  d.cyl(trunk,0,.225,2.02-y,P.pipe,y);
  d.cyl(trunk,0,.31,.11,P.steel,1.22);
  const wall=pump-4.5;
  d.lie((trunk+wall)/2,0,.22,wall-trunk+.36,P.pipe,1.82);
  for (const u of [trunk+.6,wall-.75]) {
    d.lie(u,0,.29,.13,P.steel,1.82);
    d.box(u,0,.3,.47,1.57,P.galv);
    d.box(u,0,.64,.76,.26,P.concrete);
  }
  const start=d.kit.triangles;
  d.in(pump,0,0,()=>pumpHouse(d));
  onPump(start,d.kit.triangles,pump,0);
}

// Cut each court out of the concrete instead of drawing one thin surface
// over another. Even centimetres of separation can disappear at long range.
export function courtPad(d, x, z, width, depth, rows) {
  d.claim(x, z, width, depth);
  const left = x - width / 2, right = x + width / 2;
  function pave(a, b, near, far) {
    if (b > a && far > near)
      d.plate((a+b)/2, (near+far)/2, b-a, far-near, P.concrete, .05);
  }
  let edge = z - depth / 2;
  for (const [v, ...centres] of rows) {
    pave(left, right, edge, v-9.5);
    let u = left;
    for (const centre of centres) {
      pave(u, centre-16, v-9.5, v+9.5);
      d.court(centre, v, 0, true);
      u = centre + 16;
    }
    pave(u, right, v-9.5, v+9.5);
    edge = v + 9.5;
  }
  pave(left, right, edge, z+depth/2);
}

export function eastCourts(d) {
  // Office courts and recreation hall across the central green.
  lawn(d, 374, -191, 73, 53, 328);
  d.block(373, -198, 52, 15, 3, {roof: P.roofFlat, seed: 451});
  d.carPark(375, -173, 17, 1, {seed: 782, fill: .76});
  planted(d, 376, -213, 54, 5, 223, 0, true);
  d.plate(371, -116, 71, 50, P.concrete, .037);
  d.plate(397, -118, 3.6, 76, P.kerb, .075);
  d.carPark(351, -114, 11, 1, {seed: 276, yaw: turn});
  windbreak(d, 411, -111, 63, 946, turn);
  d.plate(383, -75, 61, 2.6, P.kerb, .066);
  d.cabin(350, -32, turn, P.galv);
  d.plate(370, -68, 21, 8, P.old, .057);
  d.carPark(359, -56, 5, 1, {seed: 48, yaw: turn});
  windbreak(d, 344, -56, 44, 432, turn, 4);
  for (const x of [462, 531]) {
    d.block(x, -192, 51, 14, 3, {hip: true, roof: x === 462 ? P.roofRed : P.roofGrey, seed: x});
    planted(d, x, -211, 56, 8, 441 + x);
  }
  windbreak(d, 572, -191, 50, 713, turn);
  lawn(d, 506, -69, 144, 145, 332);
  paths(d, 506, -69, 129, 126);
  for (const x of [451, 561]) {
    windbreak(d, x, -69, 77, 573 + x, turn, 5.47);
    for (const z of [-108, -28]) d.plate(x, z, 12, 2.5, fresh, .068);
  }
  for (const z of [-124, -14]) {
    for (const x of [483, 529]) planted(d, x, z, 28, 6, 944 + x + z, 0, true);
    d.plate(506, z, 2.7, 21, fresh, .068);
  }
  for (const [x, z] of [[-68, -195], [34, -195], [1210, -95]])
    vaultDetails(d, x, z, 62, 50, 17, x + 147, {open: x === -68 ? .55 : 0});
  // Mown margins and a mottled grass interior, cut short around equipment.
  lawn(d, 702, -122, 182, 174, 874, field[1]);
  paths(d, 702, -122, 164, 158, false);
  courtAccess(d);
  duneStrip(d,645,-215,63,8.4,292);
  duneStrip(d,745,-215,88,8.4,235);
  duneStrip(d,701,-28,176,8.4,479);
  windbreak(d, 601, -121, 143, 384, turn, 3.86);
  windbreak(d, 800, -129, 153, 385, turn, 3.84);
  d.plate(702, -12, 179, 4.2, P.graded, .063);
  for (const x of [670, 736]) {
    duneStrip(d, x, -6, 60, 6, x + 221);
    duneStrip(d, x, 11, 62, 15, x + 447);
  }
  // Small materials yard on the mainland side of the stores.
  d.shed(591, -337, 80, 39, 8, {seed: 123, roof: P.roofGrey, doors: 3, apron: 11});
  d.plate(595, -337, 111, 77, P.old, .032);
  d.containers(653, -351, 3, 6, 2, {seed: 186, detailed: true});
  d.containers(629, -279, 4, 5, 2, {seed: 214, detailed: true});
  d.shed(553, -277, 33, 21, 6.5, {seed: 222, roof: P.roofBlue, doors: 1});

  // Return around the solar field to the haul road, clear of the blast fence.
  serviceBends(d, [[1490, 30], [1510, 30], [1540, 0], [1540, -82], [1560, -150]], 6, .115);
  windbreak(d, 514, -329, 72, 225, turn);
  d.cabin(671, -281, turn, P.cream);
  stockpile(d, 631, -251, 'form', 11, 4, 15);
  delivery(d, 566, -309, -turn, 188);
  delivery(d, 625, -266, 0, 66);
  liftTruck(d, 654, -264, 2.8, false);
  for (const x of [1215, 1397]) pedestrian(d, x, -252, 7, turn);
  for (const x of [1272, 1350]) {
    lawn(d, x, -289, 69, 92, x);
    d.plate(x, -289, 1.95, 98, P.fresh, .068);
    for (const z of [-278, -307, -246]) {
      for (const side of sides) planted(d, x + 16.5 * side, z, 25, 6, x + side + z);
      d.plate(x, z + 5.1, 63, 1.95, P.kerb, .073);
    }
  }
  windbreak(d, 1309, -290, 90, 433, turn);
  planted(d, 1385, -290, 96, 6, 433, turn, true);
  planted(d, 1230, -290, 96, 6, 431, turn, true);
  d.carPark(1437, -243, 13, 1, {seed: 882});
  d.plate(1438, -302, 40, 3.3, P.kerb, .07);
  shopCourt(d, 1411, -182, 116, 65, 64);
  windbreak(d, 1346, -184, 63, 462, turn);
  d.plate(1412, -147, 3, 15, P.kerb, .068);
}

// The running track and the roofed solar rows on its south side.
const cell = [0x283953, 0x304860, 0x334259, 0x374861].map(c => tone(c, .83, .65));
const sheet = new THREE.PlaneGeometry(1, 1).rotateX(-turn).toNonIndexed();
function solar(d, x, z, rows, columns, seed) {
  const length = columns * 5.29, angle = .18;
  d.in(x, z, 0, () => {
    d.plate(0, 0, length + 5.6, rows * 6.4 + 3, P.gravel, .058);
    for (let i = 0; i < rows; i++) {
      const dz = (i - (rows - 1) / 2) * 6.4;
      d.plate(0, dz + .61, length, 2.56, P.old, .075);
      d.box(0, dz, length, .43, .18, P.dark, .81);
      for (let u = 1; u < columns; u += 3) {
        const dx = (u + .5 - columns / 2) * 5.29;
        d.box(dx, dz, .17, .22, .91, P.steel);
        d.put(sheet, P.steel, dx, 1.02, dz, .29, 1, 3.85, 0, 0, angle);
      }
      d.put(sheet, P.galv, 0, 1.17, dz, length, 1, 3.78, 0, 0, angle);
      for (let j = 0; j < columns; j++) {
        const dx = (j + .5 - columns / 2) * 5.29, pane = select(cell, seed + i, j);
        for (const s of sides) {
          const h = 1.22 - .92 * Math.sin(angle) * s;
          d.put(sheet, pane, dx, h, dz + .92 * s, 5.13, 1, 1.81, 0, 0, angle);
        }
        d.put(sheet, P.steel, dx, 1.24, dz, .07, 1, 3.66, 0, 0, angle);
      }
    }
  });
}

export function playingField(d) {
  d.plate(1408, -78, 124, 70, P.lawn, .04);
  sportsField(d, 1408, -78, 60, 24, 7);
  solar(d, 1408, 1.6, 9, 22, 536);
  d.claim(1408, 2, 124, 62, 2); d.claim(1408, -78, 130, 76, 2);
  paths(d, 1408, -78, 127, 74, false);
  windbreak(d, 1480, -78, 74, 461, turn);
  planted(d, 1408, -128, 120, 6, 294, 0, true);
  for (const x of [1378, 1438]) for (let i = 0; i < 3; i++)
    d.box(x, -118 - i, 29, .99, .43 * (i + 1), i ? P.roofRed : P.kerb);
  d.plate(1360, -126, 2.34, 22, fresh, .076);
  d.plate(1460, -126, 2.34, 22, fresh, .076);
  d.cabin(1478, 2, turn, P.cream);
  d.plate(1479, 0, 4, 58, fresh, .079);
}

export function outerYards(d) {
  // The two rows stand apart on the real island (reef-plan.js), so each has its own lanes.
  const lanes = [[-1326, 292, -195, 292, 8], [-1326, 459, -195, 459, 9],
    [-195, 292, -195, 564, 7], [-1326, 292, -1326, 459, 6]], back = [[-1112, 554, -280, 554, 6]];
  for (let i = 0; i < 6; i++) {
    const x = -1287 + i * 175;
    lanes.push([x, 292, x, 459, 7]);
    if (i) back.push([x, 474, x, 554, 7]);
  }
  yardRoads(d, lanes); yardRoads(d, back);
  for (const x of [-1287, -762, -195])
    d.plate(x, 236, 6.5, 21, P.old, .047);
  for (const x of [-1210, -1035, -860, -685, -510, -335]) {
    const seed = x + 1300;
    serviceStrip(d, x, 337, 110, 35, 8, seed);
    d.plate(x, 362, 110, 11, P.old, .03);
    d.plate(x, 313, 114, 3.95, fresh, .053);
    pedestrian(d, x + 48, 459, 9);
    pedestrian(d, x - 44, 292, 8);
    for (const s of sides) {
      d.line(x + s * 58, 309, x + s * 58, 372, .21, ochre, .08, 4, 2);
      d.plate(x + s * 31, 363, .26, 15, white, .073);
    }
    windbreak(d, x - 67.4, 369, 122, seed, turn);
    if (x !== -1210) {
      serviceStrip(d, x, 509, 92, 38, 7, seed + 111);
      d.plate(x, 507, 112, 79, P.old, .027);
      d.plate(x, 479, 98, .32, white, .079);
      d.plate(x, 540, 114, .32, ochre, .079);
      if (x === -1035 || x === -510) d.carPark(x, 476, 25, 1, {seed, fill: .69});
      else d.containers(x, 476, 6, 4, 2, {detailed: true, seed});
      delivery(d, x - 29, 535, -turn, seed + 16, false);
      windbreak(d, x - 64, 510, 71, seed + 39, turn);
    }
  }
  // Storage rows and the two loading aisles, with clear space for turning.
  for (const x of [-1035, -685, -335]) {
    const k = x + 1282;
    d.plate(x, 384, 119, 14, P.concrete, .055);
    d.containers(x, 384, 8, 4, 2, {seed: k, detailed: true});
    d.plate(x, 440, 116, 11, P.old, .042);
    d.plate(x, 446, 106, .32, white, .061);
    truckBays(d, x + 25, 440, 11, k + 8, -turn);
    d.cabin(x - 37, 440, 0, P.cream);
    liftTruck(d, x - 16, 397, .07, x === -685);
    liftTruck(d, x + 23, 428, 3.3, x === -335);
    delivery(d, x + 38, 362, -turn, k + 2);
    delivery(d, x - 13, 362, -turn, k + 4);
    d.carPark(x, 304, 26, 1, {seed: k, fill: .41});
  }
  // Low garden blocks, paths and shaded parking beside the loading courts.
  for (const x of [-1210, -860, -510]) {
    d.carPark(x - 28, 435, 15, 1, {seed: 1432 + x, fill: .61});
    planted(d, x, 304, 111, 7.8, x + 1800, 0, true);
    lawn(d, x, 443, 131, 18, x + 2121);
    windbreak(d, x, 448, 111, x + 2602);
    d.plate(x, 374, 118, 3.5, P.fresh, .067);
    d.plate(x + 56, 389, 2.44, 34, P.fresh, .064);
    d.materials(x + 27, 366, 'timber', {seed: 2761 + x, n: 8});
    delivery(d, x - 15, 363, -turn, x + 3718);
    d.cabin(x + 32, 436, 0, P.galv);
  }
  // The narrower end tapers towards the old seawall.
  windbreak(d, -1378, 356, 141, 842, turn, 4.8);
  kitchenGarden(d, -1354, 357, 29, 116, 549);
  d.cabin(-1349, 436, 0, P.cream, 14);
  d.plate(-1198, 499, 148, 51, P.concrete, .055);
  d.shed(-1225, 504, 71, 21, 6.5, {yaw: Math.PI, seed: 631, roof: P.roofBlue, doors: 3, apron: 11});
  d.containers(-1157, 509, 4, 5, 2, {seed: 639, detailed: true});
  d.carPark(-1160, 479, 14, 1, {seed: 87});
  d.plate(-1224, 526, 124, 2.6, P.kerb, .086);
  // Along the southern wall, vary the block size with the depth of the fill.
  windbreak(d, -1044, 573, 132, 960);
  windbreak(d, -856, 602, 185, 964);
  kitchenGarden(d, -852, 578, 143, 25, 650);
  lawn(d, -646, 595, 192, 56, 959);
  d.shed(-694, 594, 69, 27, 7.8, {seed: 707, roof: P.roofGreen, style: 'hip'});
  d.court(-615, 596);
  d.court(-578, 596);
  paths(d, -645, 594, 184, 52, false);
  windbreak(d, -647, 628, 208, 967);
  solar(d, -437, 590, 7, 28, 719);
  stockpile(d, -288, 582, 'plate', 11, 6, 622);
  stockpile(d, -317, 615, 'timber', 8, 4, 629);
  d.shed(-246, 618, 47, 22, 5.5, {seed: 621, roof: P.roofGrey, doors: 2, yaw: Math.PI});
  windbreak(d, -402, 637, 287, 972);
}

// Thin tree belts, paths, drainage and irregular pieces of salt scrub
// around the tapering outer arm. Follow its two separate shorelines.
function duneStrip(d, x, z, span, width, seed, yaw = 0) {
  d.in(x, z, yaw, () => {
    const n = Math.ceil(span / 7.5);
    for (let i = 0; i < n; i++) {
      const k = i + seed, px = span * ((i + .5) / n - .5), pz = width * .34 * (hash(k, 40) - .5);
      const a = hash(k, 2) * .74 - .37, size = .48 + hash(k, 11) * .52;
      d.put(select(drySpots, k, 14), select(field, k, 15), px, .088 + hash(k, 12) * .014, pz,
        12.9 * size, 1, width * size, a);
      if (hash(k, 13) > .42) {
        for (let j = 0; j < 3; j++)
          d.put(canopy, select(salt, k, j), px + j * 1.7 - 2, size * .5, pz + Math.sin(j) * 1.03,
            2.71 * size, (.81 + hash(k, j + 4)) * size, 1.76 * size, a);
      }
    }
  });
}

export function coastStrip(d) {
  // Landward end of the quay, with a sheltered street of small houses
  // and an unpaved area beside the sea.
  windbreak(d, -131, 416, 283, 19, turn, 4.55);
  lawn(d, -159, 407, 46, 257, 72, field[2]);
  for (const z of [317, 386, 455]) {
    d.block(-157, z, 47, 14, 2, {hip: z === 386, roof: z === 386 ? P.roofRed : P.roofGrey, seed: z, yaw: -turn});
    d.plate(-184, z, 24, 3.24, fresh, .088);
    planted(d, -156, z + 34, 39, 5.7, z + 1);
    d.plate(-171, z, 2.2, 47, P.fresh, .069);
  }
  d.carPark(-159, 515, 11, 1, {seed: 86, fill: .51});
  windbreak(d, -260, 374, 115, 65, turn);
  d.shed(-235, 330, 37, 44, 6, {seed: 256, roof: P.roofFlat, style: 'flat'});
  d.shed(-235, 407, 37, 44, 6, {seed: 257, roof: P.roofGrey, doors: 2, apron: 7});
  d.carPark(-235, 366, 12, 1, {seed: 344, fill: .83});
  d.plate(-208, 367, 7.38, 129, P.old, .051);
  stockpile(d, -228, 516, 'form', 6, 13, 347);
  d.containers(-235, 478, 4, 4, 1, {seed: 351, detailed: true});
  // Mixed paved and green strips between the workshops.
  for (const x of [-1125, -950, -775, -600, -425]) {
    d.plate(x, 373, 14, 148, fresh, .036);
    for (const z of [321, 419]) {
      d.plate(x, z, 5.46, 37, P.old, .059);
      d.cabin(x, z, turn, z === 419 ? P.galv : P.cream, 13);
    }
    planted(d, x, 367, 39, 7, x + 1158, turn, true);
    d.carPark(x + 1, 504, 24, 1, {seed: x + 1578, yaw: turn, fill: .42});
  }
  for (const [a, b] of [[-1399, -1303], [-1272, -777], [-747, -209], [-181, -142]]) {
    const length = b - a, x = (a + b) / 2;
    lawn(d, x, 261, length, 39, a + 1931, field[4]);
    d.plate(x, 276, length, 3.17, P.gravel, .063);
    d.line(a, 278, b, 278, .78, P.joint, .08);
    duneStrip(d, x, 255, length, 25, 1500 + a);
  }
  // Follow the change in heading of the narrowest part of the causeway.
  for (const [x, z, length, yaw] of [[-66, 655, 156, 0], [164, 655, 291, -.005],
    [476, 655, 291, -.005], [775, 643, 285, .081], [1086, 622, 190, .081]]) {
    d.in(x, z, yaw, () => {
      d.plate(0, -6.12, length, .25, white, .095);
      d.plate(0, 0, length, 7.6, field[2], .037);
      duneStrip(d, 0, .1, length, 7.1, x + 74);
      for (let i = 14; i < length; i += 41) {
        d.box(i - length / 2, -5.4, .19, .19, 1.18, P.fresh);
        d.box(i - length / 2, -5.4, .21, .21, .32, P.plant, .69);
      }
    });
  }
  d.plate(1064, 651, 148, 3.3, fresh, .082);
  windbreak(d, 1064, 637, 134, 566, 0, 3.8);
  d.cabin(1049, 659, 0, P.white, 13);
  d.cabin(1080, 659, 0, P.roofDark, 14);
  planted(d, 1065, 666, 49, 6, 316);
  d.plate(1233, 646, 4.5, 59, P.gravel, .088);
  serviceStrip(d, 1253, 656, 36, 18, 6, 187);
  d.carPark(1258, 637, 8, 1, {seed: 459, fill: .6});
  planted(d, 1339, 650, 57, 9, 611, turn);
  d.block(1297, 656, 42, 13, 2, {yaw: turn, seed: 613, hip: true, roof: P.roofGrey});
  d.plate(1278, 684, 109, 2.38, fresh, .117);
  duneStrip(d, 1274, 702, 76, 12, 204);
  duneStrip(d, 900, 660, 149, 11, 218, -.056);
  duneStrip(d, -289, 653, 132, 13, 119);
}

export function headland(d) {
  d.plate(1540, 345, 210, 159, P.lawn, .04);
  d.plate(1575, 350, 111, 122, P.old, .06);
  d.shed(1575, 314, 87, 32, 7, {seed: 189, roof: P.white, doors: 3});
  d.in(0, 0, 0, () => d.carPark(1575, 378, 24, 2, {seed: 195, fill: .38}), .049);
  serviceStrip(d, 1575, 314, 87, 32, 7, 189);
  for (const x of [1546, 1575, 1604]) {
    d.plate(x, 338, 12, 15.5, P.fresh, .085);
    d.line(x + 6, 333, x + 6, 350, .25, ochre, .103);
    if (x !== 1575) delivery(d, x, 338, -turn, x, !!(x % 3));
  }
  d.road([[1410, 354], [1672, 354]], 8, P.tarmac, .119);
  d.road([[1642, 354], [1642, 420]], 7, P.tarmac, .119);
  d.road([[1526, 354], [1526, 448]], 7, P.tarmac, .119);
  d.plate(1575, 398, 93, 2.6, P.kerb, .12);
  d.line(1546, 363, 1607, 363, .22, ochre, .137, 4, 2);
  d.shed(1478, 302, 63, 23, 6, {roof: P.roofGrey, doors: 3, apron: 11, seed: 560});
  d.containers(1478, 336, 4, 4, 2, {detailed: true, seed: 548});
  liftTruck(d, 1481, 325, 3.05, false);
  windbreak(d, 1517, 311, 56, 311, turn, 4);
  windbreak(d, 1656, 303, 76, 447, turn, 4);
  windbreak(d, 1656, 378, 32, 459, turn, 4);
  planted(d, 1466, 271, 64, 5, 528);
  kitchenGarden(d, 1487, 386, 52, 41, 572);
  planted(d, 1576, 419, 84, 6, 573, 0, true);
  d.cabin(1617, 379, turn, P.cream, 13);
  windbreak(d, 1576, 276, 115, 808, 0, 4.74);
  lawn(d, 1568, 477, 136, 31, 121, field[0]);
  d.plate(1568, 478, 129, 2.85, P.kerb, .072);
  for (let x = 1522; x <= 1625; x += 31) {
    const roof = x === 1553 ? P.roofRed : P.roofGreen;
    d.taper(x, 467, 12.84, 8.5, 2.8, roof, 3.3, 0, .45, .05);
    for (const a of sides) for (const b of sides)
      d.box(x + a * 5.45, 467 + b * 3.55, .33, .33, 3.36, P.cream);
    d.plate(x, 467, 12, 8, P.fresh, .071);
  }
  duneStrip(d, 1567, 496, 116, 16, 110);
  duneStrip(d, 1686, 322, 132, 15, 226, turn);
  duneStrip(d, 1392, 340, 149, 21, 204, turn);
  duneStrip(d, 1482, 461, 93, 23, 120, -.79);
  duneStrip(d, 1666, 444, 91, 24, 368, .87);
}

// The road behind the loading shed is 40 cm below the wharf. The ramps
// meet the transport lane within the crane rails. Keep the tracks, crane,
// hulls and bollards clear of cargo and equipment.
export function berthAccess(d,rise) {
  for (const x of [820,1126]) {
    d.in(x,-238,Math.PI,()=>quayRamp(d,0,0,8.4,rise,8));
    d.claim(x,-234,10,10,1);
  }
  windbreak(d,765,-293,95,2741,turn,3.75);
  lawn(d,787,-304,12,126,3162,field[2]);
  for (const z of [-349,-296,-260]) {
    d.plate(787,z,13,7,P.concrete,.072);
    for (const k of sides) d.plate(787,z+k*2.94,13,.21,ochre,.091);
  }
  d.in(0,0,0,()=>{
    // Pale wear stripes and a yellow rail boundary down each side.
    for (const s of sides) {
      d.line(842,-251+s*5.25,1160,-251+s*5.25,.13,P.steel,.092);
      d.line(842,-251+s*6.1,1160,-251+s*6.1,.31,ochre,.107);
      for (const x of [842,1160]) {
        d.box(x,-251+s*5.25,1.2,1.34,.33,P.steel);
        d.box(x,-251+s*5.25,.44,1.11,.63,P.plant,.33);
      }
      for (const [a,b] of [[825,933],[961,1118],[1136,1175]]) {
        d.stain('rubber',(a+b)/2,-251+s*1.13,b-a,.55,0,false,.073);
        d.line(a,-251+s*3.11,b,-251+s*3.11,.24,white,.095,2.6,3.2);
      }
    }
    for (const x of [820,1126]) {
      d.line(x,-238,x,-248,.28,ochre,.104,1.7,1.75);
      d.plate(x,-242.2,7.8,.34,white,.12);
      for (const s of sides) d.plate(x+s*4,-241.6,.23,7.2,white,.119);
    }
    // The break in the loading lane is the working envelope of the crane.
    for(const x of [932,964]) {
      d.plate(x,-251,5.4,8,P.old,.068);
      for(let k=-2;k<=2;k++) d.plate(x+k,-251,.33,7.63,ochre,.079,.34);
    }
    for(const x of [875,1034,1086]) {
      d.plate(x,-241.9,27,5.1,P.joint,.066);
      for(const s of sides) d.plate(x,-241.9+s*2.32,27,.23,white,.096);
      for(const k of [-13.5,0,13.5]) d.plate(x+k,-241.9,.22,4.64,white,.096);
    }
    delivery(d,868,-241.9,0,771);
    delivery(d,1041,-241.9,Math.PI,787);
    liftTruck(d,1081,-241.9,0,false);
    stockpile(d,808,-278,'timber',2,3,352,turn);
    stockpile(d,807,-351,'form',4,3,553,turn);
    stockpile(d,1191,-274,'tarp',3,3,470);
    d.plate(818,-315,5.6,94,P.old,.037);
    d.line(818,-268,818,-362,.24,white,.081,3,4);
    for (const x of [803,1185]) {
      d.plate(x,-365,7,11,P.concrete,.061);
      d.box(x,-365,3,4,2.21,P.cream);
      d.box(x,-365,3.33,4.3,.21,P.roofGrey,2.21);
    }
  },rise);
}

// Broken stone at the foot of each harbour arm. The visible edge is a
// 1:1.5 slope. Bury the heel of each block in it and stagger the faces so
// the same two rows never form a ruler-straight line under a low camera.
const limestone = new THREE.IcosahedronGeometry(1,0);
limestone.computeVertexNormals();
function armour(d,x,z,length,yaw,seed) {
  const high=[P.gravel,P.rockLight,P.concrete,P.old], low=[P.rock,P.rockDark,P.rockLight];
  d.in(x,z,yaw,()=>{
    for(let i=0;i<length/1.61;i++) {
      for(let row=0;row<3;row++) {
        const k=seed+41*i+row;
        if(hash(k,13)<.22) continue;
        const u=(i+.1+hash(k,4)*.74)*1.61;
        const v=.36+row*1.46+.6*(hash(k,9)-.5);
        const h=1.05+hash(k,35)*.64;
        const stone=select(row===0?low:high,k,12);
        const width=1.62+hash(k,15)*.91, depth=1.39+hash(k,23)*.62;
        const y=v/1.5-2.6;
        if (hash(k,81)<.21)
          d.taper(u,v,width,depth,h,stone,y-h*.75,hash(k,24)*3.14,.61,.47,.083,-.08);
        else
          d.put(limestone,stone,u,y-h*.09,v,width*.61,h*.56,depth*.65,
            hash(k,24)*3.14,hash(k,77)-.5,.35-hash(k,31));
      }
    }
  });
}

export function moleHeads(d) {
  for (const side of sides) {
    const edge=1001+side*76, light=edge+side*8;
    const start=side<0?794:edge;
    armour(d,start,-400,131,0,start);
    armour(d,edge,side<0?-400:-372,28,side*turn,light);
    armour(d,side<0?edge:edge+101,-372,101,Math.PI,light+81);
    for(let i=0;i<10;i++) {
      const x=edge+side*(14+i*11.5);
      d.box(x,-391,11.32,1.39,.18,i%3?P.kerb:P.old,.9);
      d.box(x,-390.25,1.32,.33,.37,P.rockDark,.06);
      d.plate(x,-389.51,1.26,1.13,P.joint,.062);
      for (let j=-1;j<2;j++) d.plate(x+j*.32,-389.5,.16,.89,P.dark,.083);
    }
    // A short turnout links the existing crest patrol road to the lamp.
    d.plate(light+side*3,-384,14.2,12.7,P.old,.076);
    d.plate(light+side*3,-384,13.5,11.9,P.concrete,.092);
    d.hoop(light,-386,3.23,white,.128);
    for(const k of sides) {
      d.box(light+side*8,-385+k*1.21,.84,1.2,1.49,P.steel,.09);
      d.box(light+side*8,-385+k*1.21,.96,1.35,.18,P.kerb,1.57);
    }
    for(let i=0;i<6;i++) {
      const x=edge+side*(15+i*16);
      d.plate(x,-379,7.4,.17,white,.108);
      d.box(x,-376.32,5,.56,.42,P.old,-.04);
      d.plate(x,-376.32,4.8,.45,white,.404);
    }
  }
}

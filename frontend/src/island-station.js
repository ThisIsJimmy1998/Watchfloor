// A small working settlement on the navigational light's rock. All the stone,
// fittings and the solar array belong to the existing shore batch. The path
// through it stays open for the walking figures.
import {unitBox, tone} from './target-core.js';
import {hash, P} from './target-works.js';

const slate = tone(0x23394c, .65, .61);
const sky = tone(0x334963, .65, .61);
const stone = [P.rock, P.rockLight, P.rockDark, P.joint, P.sandbag];

function cottages(d, lights) {
  for (let i = 0; i < 3; i++) {
    const x = 21 + i * 15;
    d.run(x, 9.6, x, 14, 1.48, .08, P.old);
    d.in(x, 20, 0, () => {
      d.box(0, -.65, 11.6, 9.42, .21, P.concrete);
      d.shed(0, 0, 11, 7, 3.2, {roof: i === 1 ? P.roofGrey : P.roofBlue, plant: false, seed: i});
      d.box(0, -4.2, 11.4, 2.6, .14, P.roofGrey, 2.72);
      d.box(0, -5.51, 11.45, .1, .25, P.white, 2.61);
      d.box(0, -5.78, 2.32, .87, .15, P.kerb);
      d.box(0, -3.54, 1.16, .11, 2.34, P.roofDark, .21);
      d.box(-.4, -3.62, .09, .09, .19, P.cream, 1.21);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 2; j++) {
          d.box(side * (1.27 + 3.94 * j), -5.26, .14, .14, 2.67, P.cream, .18);
          const u = side * (1.97 + j * 2.13);
          for (const face of [-1, 1]) {
            d.box(u, face * 3.55, 1.45, .13, 1.29, P.white, 1.08);
            d.box(u, face * 3.63, 1.31, .063, 1.14, P.glass, 1.16);
            d.box(u, face * 3.68, .064, .045, 1.21, P.steel, 1.15);
            d.box(u, face * 3.68, 1.56, .32, .08, P.kerb, 1.08);
          }
        }
        d.pole(side * 5.46, 3.65, .08, 3.34, P.galv);
        d.box(side * 5.58, 1, .48, 1.07, .72, P.steel, .66);
        for (let j = 0; j < 6; j++) d.box(side * 5.83, 1, .04, .84, .041, P.dark, .78 + j * .09);
      }
      d.box(0, -5.28, .84, .22, .12, P.tank, 2.54);
    });
    lights.bulb(x, 14.57, 'warm', .76, 2.49);
    lights.pool(x, 13.4, 4.5, {kind:'warm', gain:.2});
  }
}

// The cell backing, module seams, rails and rear struts all share a pitch.
// Leave air between the modules so the light can break through to the slab.
function solarRack(d, x) {
  d.in(x, .65, 0, () => {
    d.box(0, 0, 10.2, 3.6, .17, P.concrete);
    const slope = .239, sin = Math.sin(slope), cos = Math.cos(slope);
    const sheet = (u, v, w, h, depth, paint, offset) =>
      d.put(unitBox, paint, u, 1.47 - v * sin + offset * cos, v * cos + offset * sin, w, h, depth, 0, 0, slope);
    for (const sign of [-1, 1]) {
      const v = sign * .84;
      sheet(0, v, 9.62, .1, .085, P.steel, -.12);
      const h = 1.47 - v * sin - .14;
      for (let i = -1; i < 2; i++) d.box(i * 4.1, v * cos, .105, .105, h, P.galv);
    }
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * 1.2;
      sheet(u, 0, 1.17, .095, 2.41, P.galv, -.02);
      sheet(u, 0, 1.11, .046, 2.34, (i + x) % 5 ? slate : sky, .04);
      sheet(u, 0, .014, .016, 2.32, P.steel, .069);
      for (let j = -1; j <= 1; j++) sheet(u, j * .59, 1.12, .016, .017, P.steel, .069);
    }
  });
}

function waterStore(d) {
  d.cyl(41, 1, 3, .35, P.concrete);
  d.cyl(41, 1, 2.65, 3.5, P.tank, .27);
  for (const y of [.36, 1.08, 2.93, 3.69]) d.cyl(41, 1, 2.72, .09, P.steel, y);
  d.cyl(41, 1, .66, .19, P.steel, 3.77);
  d.cyl(41, 1, .61, .08, P.roofDark, 3.96);
  for (const x of [40.68, 41.32]) d.box(x, 3.83, .055, .066, 4.4, P.dark);
  for (let i = 1; i < 14; i++) d.box(41, 3.83, .64, .05, .049, P.galv, i * .31);
  d.pole(43.91, 1, .106, 3.32, P.steel);
  d.lie(43.75, 1, .107, .46, P.steel, 3.28);
  d.lie(45, 1, .1, 2.22, P.steel, .41);
  d.box(46.65, 1, 1.24, 1.76, 1.2, P.joint);
  d.box(46.65, 1, 1.36, 1.9, .16, P.roofGreen, 1.2);
}

// Wind-scoured grass, small dry-stone boundaries and patches of older
// hardstanding follow the edge of the graded area. The edges of the yard
// should never read as a perfect rectangle against the pasture.
function verge(d, brush) {
  const grit = [P.gravel,tone(0xa09981,.32,.55),tone(0x97907e,.34,.57)];
  d.plate(33, 12.5, 58.4, 33.7, grit[1], .035);
  d.plate(4, 11.2, 2.8, 10.7, grit[0], .04);
  d.run(-19.95,10,-.34,3.2,1.02,.048,grit[2]);
  for (const [x,z,yaw,length] of [[4,29,0,58],[62,29,Math.PI/2,33],[62,-4,Math.PI,58],[4,-4,-Math.PI/2,33]]) {
    d.in(x,z,yaw,() => {
      for (let i=0; i<length; i++) {
        const n = hash(i,length), u = hash(i+83,length);
        const [a,b] = d.where(i,0);
        if (Math.hypot(a,b)<8.7) continue;
        const plain = Math.cos(.5*i)+.47*Math.sin(.245*i);
        const depth = 1.2+.67*plain+u;
        d.plate(i,.06,1.5+n,depth,grit[i%3],.041+.008*n,.23*(u-.5));
        if (n > .33) d.taper(i,1.05+u, .64+n, .41+u, .22+.33*u, stone[i%5], -.04,
          .62*u-.35, .44+n*.29, .58, .09, .07);
        if (plain < -.62) continue;
        for (let j=0; j<4; j++) {
          const r = hash(i*4+j,176), k = hash(j,i);
          const [px,pz] = d.where(i+.87*r,depth*(.55+.51*k));
          brush.push([px,36.06,pz,.25+.37*k]);
        }
      }
    });
  }
  for (let i = 0; i < 87; i++) {
    const x = 5+56*hash(17,i), z = -3.74+32*hash(19,i);
    if (Math.abs(z-8)<2.5) continue;
    d.plate(x,z,.14+2.4*hash(21,i),.19+.7*hash(23,i),grit[i%3],.042+.008*hash(7,i),.4*hash(12,i));
  }
  for (const x of [9,30,44,59]) {
    d.box(x,20,2,13,.17,P.kerb);
    d.box(x,20,1.8,12.8,.12,P.turned,.085);
    for (let i=0;i<18;i++) {
      const n=hash(x,i);
      brush.push([x+.63*(n-.5),36.31,14.3+i*.67,.58+.35*hash(i,x)]);
    }
  }
}

export function islandStation(d, lights, routes, brush) {
  verge(d, brush);
  const path = [[5, 5], [11, 8], [55, 8]];
  d.road(path, 3.5);
  routes.walk(path, {height:36.05, seed:730, count:3, uniform:true});
  cottages(d, lights);
  for (const x of [16, 28]) solarRack(d, x);
  waterStore(d);
  d.pole(-20, 10, .15, 18, P.galv);
  d.cyl(-20, 10, .81, .42, P.old);
  d.box(-20, 10, 1.4, .16, .15, P.white, 16.55);
  for (const x of [-20.59,-19.41]) d.pole(x, 10, .055, 1.42, P.dark, 16.61);
  d.wall([[5,29], [62,29], [62,-4], [8,-4]], .75, .38, P.rock);
  for (const [x,z,yaw,length] of [[5,29,0,57], [62,29,Math.PI/2,33], [62,-4,Math.PI,54]]) {
    d.in(x,z,yaw,() => {
      for (let i = 0; i < length; i++) {
        const n = hash(i, length);
        d.box(i + .5, 0, .97, .45 + n * .09, .73 + n * .135, stone[Math.floor(n * stone.length)]);
        if (i % 4 === 0) d.box(i + .5, 0, .62, .65, 1.11, P.render);
      }
    });
  }
  for (const x of [11, 34, 57]) {
    d.pole(x, 5.84, .063, 3.85, P.dark);
    d.box(x, 6.15, .22, .76, .12, P.steel, 3.71);
    lights.bulb(x, 6.41, 'street', .68, 3.61);
    lights.pool(x, 7.65, 5.84, {aspect:.76, gain:.15});
  }
}

// The agricultural plain around the inland field. Only the raised apron
// stands on airfield ground. Houses, bridge approaches and lanes sit on
// the levelled regional surface, below the airfield by a few decimetres.
import {unitBox} from './target-core.js';
import {curved} from './target-ground.js';
import {housing} from './airfield-district.js';
import {draft, P, hash} from './target-works.js';
import {avenue, ward, roadside, smallholding} from './airfield-villages.js';
import {irrigation, watercourses} from './airfield-irrigation.js';
import {townSquare} from './airfield-plaza.js';
import {riverBridge} from './airfield-river.js';
import {floodClearance} from './country-river.js';

export const floor = 3.02;

// A short paved grade and two kerbs take each approach up from the
// regional plain onto the raised level of the field perimeter.
function grade(d, start, end, high) {
  const [x, z] = start, [a, b] = end, run = Math.hypot(a - x, b - z);
  const pitch = Math.atan2(high - .057, run), length = run / Math.cos(pitch);
  const centre = .5 * (high + .167);
  housing(d).plots.street(start, end, 9.8);
  d.in(.5 * (x + a), .5 * (z + b), Math.atan2(z - b, a - x), () => {
    d.claim(0, 0, run, 9.8, 1);
    d.put(unitBox, P.tarmac, 0, centre - .25, 0, length + .25, .5, 9.8, 0, pitch);
    for (const s of [-1, 1]) {
      d.put(unitBox, P.kerb, 0, centre - .16, 4.49 * s, length, .51, .86, 0, pitch);
      d.put(unitBox, P.fresh, 0, centre, 3.42 * s, length, .026, .14, 0, pitch);
    }
  });
  return start;
}

function highways(d, site, high) {
  const {north, south} = riverBridge(d);
  avenue(d, 9.5, [[-3620,-2720],[-3310,-3030],[-2790,-3410],[-2450,-3480],[-2195,-3300],[-2095,-3131],north], 110);
  // The old road rejoins the regional highway at the north and south
  // margins. Keep those outer stretches straight through the blend.
  avenue(d, 9.5, [[-2231,-4090],[-2246,-3820],[-2259,-3570],[-2195,-3300]], 120);
  avenue(d, 9.5, [[-3020,1410],[-3070,1660],[-2890,2320],[-2690,2810],[-2648,3260],[-2686,3890]], 121);
  avenue(d, 9.5, [south,[-1650,-2160],[-1620,-1770],[-1700,-1240],[-1880,-250]], 111);
  avenue(d, 8.8, [[-1880,-250],[-2060,140],[-2230,550],[-2500,900],[-3130,1510],[-3690,1920]], 112);
  const west = grade(d, site([-400,-975]), site([-400,-958]), high);
  const east = grade(d, site([1643,-700]), site([1620,-700]), high);
  avenue(d, 7.4, [[-1880,-250],[-1680,-335],[-1440,-290],[-1180,-174],west], 113);
  avenue(d, 7.4, [east,site([1780,-700]),[630,-2040],[1220,-2150],[1650,-1890],[2100,-1200]], 114);
  avenue(d, 8.4, [[-2500,900],[-1990,1340],[-1420,1860],[-900,2100],[-548,2134],[20,1950],[900,1500]], 115);
  avenue(d, 8.4, [[900,1500],[1280,920],[1500,300],[2100,-1200],[2160,-1740],[1890,-2610],[1500,-3450]], 116);
  avenue(d, 7.7, [[900,1500],[1310,1660],[1970,1880],[2300,2000],[2760,1950],[3450,1700]], 117);
  avenue(d, 7.2, [[-900,2100],[-460,2680],[50,3080],[600,3450]], 118);
  avenue(d, 6.8, [[2100,-1200],[2760,-740],[3450,-300]], 119);
  // Smaller loops follow the villages. Each one meets a through road
  // before the town's individual blocks and gardens are subdivided.
  avenue(d, 6.1, [[-900,2100],[-941,2300],[-1180,2555],[-1460,2680],[-2060,2530],[-2560,2250],[-2890,2320]], 122);
  avenue(d, 6.4, [[-1880,-250],[-2080,-455],[-2260,-765],[-2480,-948],[-2840,-950],[-3120,-830],[-3440,-704],[-3760,-577]], 123);
  avenue(d, 6.1, [[-2480,-948],[-2670,-1530],[-2060,-1700],[-1620,-1770]], 124);
  avenue(d, 6.6, [[1890,-2610],[1490,-2910],[1040,-2990],[750,-2860],[660,-2460],[630,-2040]], 125);
  avenue(d, 6.6, [[1890,-2610],[2330,-2540],[2720,-2480],[3030,-2260],[3260,-1990],[3610,-1430],[3450,-300]], 126);
  avenue(d, 6.2, [[2300,2000],[2600,1710],[2870,1480],[3260,820],[3470,300],[3450,-300]], 127);
  avenue(d, 6.8, [[1970,1880],[1840,2200],[1710,2610],[1960,3050],[2370,3310]], 128);
  avenue(d, 6.4, [[2870,1480],[2600,1160],[2120,1010],[1500,300]], 129);
}

// An unsealed lane set back from the field. Project the entrances onto
// the nearest point along each bend, keeping both the end of the driveway
// and the outbuildings clear of the irrigation banks.
function farmyards(d, track, site, free) {
  const lots = housing(d);
  const nearest = ([a, b]) => {
    let cost = Infinity, end;
    for (let i = 1; i < track.length; i++) {
      const [x, z] = track[i - 1], dx = track[i][0] - x, dz = track[i][1] - z;
      const t = Math.max(0, Math.min(1, ((a - x) * dx + (b - z) * dz) / (dx * dx + dz * dz)));
      const u = x + dx * t, v = z + dz * t;
      const gap = Math.hypot(u - a, v - b);
      if (gap < cost) { end = [u, v]; cost = gap; }
    }
    return end;
  };
  const [x, z] = site([1, 0]);
  const yaw = Math.atan2(-z, x);
  for (const [u, v] of [[-1780,480],[-1210,508],[-589,513],[440,516],[1340,548],[1740,565],[1890,560],[2270,524]]) {
    const home = site([u, v]), from = site([u + 6, v + 6]), end = nearest(from);
    if (d.taken(...home, 23) || !free(...home) || !free(...end)) continue;
    const [a, b] = from, [c, e] = end;
    if (!free((a + c) * .5, (b + e) * .5)) continue;
    const size = 22 + 16 * hash(u);
    const near = Math.hypot(a - c, b - e);
    if (!lots.plots.house(d, ...home, size, 13, yaw)) continue;
    d.shed(...home, size, 13, 6, {yaw, roof: hash(v) > .4 ? P.roofGrey : P.roofRed, seed: u, plant: false});
    d.plate(...site([u, v + 11]), size + 7, 11, P.old, .053, yaw);
    d.claim((a + c) * .5, (b + e) * .5, near, 4.3, 1, Math.atan2(b - e, c - a));
    lots.ways.push([from, end, 4.1, hash(v, u), -1]);
    for (let j = -3; j <= 3; j++) {
      const p = site([u + 7 * j, v - 14 - 4 * hash(j, u)]);
      if (free(...p)) lots.trees.push([...p, 4.2 + 3.4 * hash(u, j)]);
    }
  }
}

export function ricePlain(town, site, base, top) {
  const d = draft(), lots = housing(d);
  lots.elevation = floor;
  highways(d, site, top - floor);
  const banks = watercourses();
  const track = curved([[-2140, 521], [-860, 559], [524, 554], [1600, 618], [2450, 571]].map(site), 69);
  for (let i = 1; i < track.length; i++) {
    const [x, z] = track[i - 1], [a, b] = track[i], run = Math.hypot(a - x, b - z);
    const dx = .4 * (a - x) / run, dz = .4 * (b - z) / run;
    d.claim(.5 * (x + a), .5 * (z + b), run, 5, 2, Math.atan2(z - b, a - x));
    lots.plots.street(track[i - 1], track[i], 5);
    lots.ways.push([[x - dx, z - dz], [a + dx, b + dz], 4.18, hash(i, 801), 0]);
  }
  irrigation(d, banks, track);
  const free = (x, z) => x * x + z * z < 4710 ** 2 && !base(x, z) && floodClearance(x, z) > 62 && banks.clear(x, z);
  lots.clear = banks.clear;
  farmyards(d, track, site, free);
  // The last bends turn into gravel drives serving orchards and
  // drying yards. The western drive follows the edge of the levee.
  for (const [x, z, yaw, seed] of [
    [-3620,-2720,-2.43,26], [-3690,1920,-2.61,31], [1500,-3450,1.94,18],
    [3450,1700,.32,13], [600,3450,-.59,23], [-3760,-577,3.51,36], [2370,3310,-.59,39],
  ]) smallholding(d, x, z, yaw, seed);
  const homes = (x, z) => free(x, z) && (Math.abs((x + 2550) * .878 - (z - 1500) * .479) > 149
    || Math.abs((x + 2550) * .479 + (z - 1500) * .878) > 98);
  ward(town, d, homes, -2750, 1650, 24, 31, .5, 2, .84, .47);
  const trees = [];
  const addClock = townSquare(d, floor, trees);
  for (const [x, z, nx, nz, yaw, sd] of [
    [-1050,2550,12,9,-.7,3], [2450,-1050,11,8,.3,4], [1850,2250,9,7,1.1,6],
    [-2450,-850,8,12,.2,7], [2900,1500,7,9,-.2,8], [700,-2850,11,7,.4,9],
    [-300,3000,9,7,.1,10], [3000,-2300,8,8,0,11], [-2630,-3430,12,7,.25,12],
  ]) ward(town, d, free, x, z, nx, nz, yaw, sd, .71, .2);
  roadside(d, free);
  return {d, free, banks, trees, addClock};
}

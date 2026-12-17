// Roads through the valleys. The same centrelines provide the gentle
// cut into the hills, the clear space between houses, and the painted
// tarmac. Street furniture sits beside the roads rather than on them.
import {hash, P, paint} from './target-works.js';
import {roadRibbons, deck} from './sanya-quays.js';
import {runway} from './subic-coast.js';

const market = [-325,-1250], civic = [-256,-2335], shore = [-1295,-1335];
const school = [460,-3470], turn = [1340,-1960], estate = [1300,-70];
const plaza = runway.at(-279,501), round = runway.at(1400,475);
const road = (width, ...path) => ({width, path});
export const roads = [
  road(16, shore, [-921,-1220], market, [-325,-1865], civic, [-10,-2860], school,
    [1450,-3550], [2470,-3580], [3510,-3555], [4540,-3590]),
  road(17, market, [91,-1198], [615,-1210], [1280,-1290], turn, [1320,-2660],
    [1520,-3070], [1710,-3310], [2210,-3570]),
  road(16, [1280,-1290], [1245,-764], estate, [1290,320], [1024,870],
    [680,1170], [533,1510], [352,1972], [334,2154], round, runway.at(630,500), plaza),
  road(11, [-5970,-6040], [-5655,-5762], [-5362,-5508], [-5160,-5020],
    [-4970,-4865], [-4610,-4670], [-4140,-4610], [-3760,-4450], [-3460,-4490],
    [-3020,-4535], [-2650,-4420], [-2200,-4190], [-1950,-3910], [-1960,-3430],
    [-1750,-3110], [-1660,-2860], [-1655,-2490], [-1510,-2200], [-1330,-2050],
    [-820,-1820], [-420,-1865], [-325,-1865]),
  road(10, [-1950,-3910], [-1300,-3890], [-923,-3810], [-784,-3495],
    [-914,-3050], [-927,-2870], [-1150,-2450], [-1330,-2050]),
  road(11, [-927,-2870], [-10,-2860], [683,-2870], [1320,-2660]),
  road(11, [-820,-1820], [-635,-2160], civic, [320,-2270], [941,-2050], turn),
  road(12, [-1090,-3770], [-780,-4060], [-322,-4450], [-40,-4840],
    [-85,-5460], [65,-6040]),
  road(10, [-780,-4060], [170,-3890], school, [786,-2980], [683,-2870], [721,-2158],
    [615,-1210], [657,-1152], [655,-1058]),
  road(10, [-325,-1865], [105,-1880], [623,-1795], [1300,-1670]),
  road(12, [-1330,-2050], [-1540,-1920], [-1670,-1835], shore),
  road(9, shore, [-1020,-1150], [-881,-1063], [-740,-946], [-585,-752],
    [-394,-662], [-186,-563], [-63,-558]),
  road(9, market, [-357,-1137], [-411,-917], [-541,-727]),
  road(9, [-1020,-1150], [-799,-1341], [-681,-1400], [-358,-1305]),
  road(9, [1245,-764], [979,-934], [839,-964], [706,-983], [706,-1054], [657,-1152]),
  road(9, estate, [1155,-77], [1156,-153], [1099,-186], [1088,-307], [1080,-653], [1164,-736], [1245,-764]),
  road(10, [1290,320], [1584,661], [1548,950], [1288,1286], [942,1612], [352,1972]),
  road(8, [1024,870], [945,1137], [825,1468], [792,1690], [620,1790], [437,1761]),
  road(12, runway.at(453,504), [-410,3005], [-768,3212], [-1014,3450],
    [-1170,3685], [-1430,3817], [-1789,3899], [-2090,3819], [-2280,3705],
    [-2634,3732], [-2990,3975], [-3434,4279], [-3655,4560]),
  road(10, runway.at(-841,545), [-1811,3270], [-1746,3481], [-1558,3646], [-1430,3817]),
  road(9, [-2280,3705], [-2071,3529], [-1746,3481], [-1360,3440], [-1014,3450]),
  road(9, [-768,3212], [-152,3150], [110,3255], [126,3477], [-120,3692], [-550,3750], [-1170,3685]),
  road(9, [-1789,3899], [-1679,4084], [-1441,4199], [-1193,4086], [-1170,3685]),
];

// Identify water crossings in an individual link. Extend the deck for
// oblique crossings and keep the approaches on the same road spline.
function crossing(x, z, ux, uz, length, bank) {
  const points = bank.centre;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1], [c, e] = points[i], dx = c - a, dz = e - b;
    const cross = ux * dz - uz * dx;
    if (!cross) continue;
    const t = ((a - x) * dz - (b - z) * dx) / cross;
    if (t <= 0 || t >= length) continue;
    const u = ((a - x) * uz - (b - z) * ux) / cross;
    if (u < 0 || u >= 1) continue;
    const [qx, qz] = bank.left[i - 1];
    const half = (Math.hypot(qx - a, qz - b) + 23) * Math.hypot(dx, dz) / Math.abs(cross);
    return {t, half, ramp: Math.min(t - half, length - t - half, 72)};
  }
  return null;
}

export function roadLinks(bay) {
  const routes = [];
  for (const {path, width} of roads) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1], [ex, ez] = path[i], dx = ex - x, dz = ez - z;
      const length = Math.hypot(dx, dz), ux = dx / length, uz = dz / length;
      const over = crossing(x, z, ux, uz, length, bay.river) || crossing(x, z, ux, uz, length, bay.basin);
      const at = t => [x + ux * t, z + uz * t];
      routes.push({x, z, ex, ez, ux, uz, at, length, width, over, joint: i > 1});
    }
  }
  return routes;
}

// Grade a narrow passage through the wooded spurs. The main surface
// uses a 60 m lattice. Preserve the valley around the larger bends.
export function roadGrade(links, x, z) {
  let distance = 100000;
  for (const r of links) {
    if (x < Math.min(r.x, r.ex) - 280 || x > Math.max(r.x, r.ex) + 280 ||
        z < Math.min(r.z, r.ez) - 280 || z > Math.max(r.z, r.ez) + 280) continue;
    const dx = x - r.x, dz = z - r.z;
    const along = Math.max(0, Math.min(r.length, dx * r.ux + dz * r.uz));
    distance = Math.min(distance, (dx - along * r.ux) ** 2 + (dz - along * r.uz) ** 2);
  }
  return (Math.sqrt(distance) - 98) / 180;
}

const warm = paint(0xd1bb8b, P.tarmac);

export function streetPlan(d, links, lights) {
  const routes = [], floor = 3.02;
  let points;
  for (const {x, z, ex, ez, ux, uz, at, length, width, over, joint} of links) {
    if (!points || !joint) {
      points = [[x,z,floor+.093]];
      routes.push({points, width, seed: routes.length + 301,
        speed: width > 13 ? 12.2 : width >= 10 ? 10.51 : 9});
    }
    const angle = Math.atan2(-uz, ux);
    const paint = (a, b) => { if (b - a > .4) roadRibbons(d, [at(a), at(b)], width); };
    if (over) {
      const {t, half, ramp} = over;
      paint(0, t - half - ramp);
      d.in(...at(t), angle, () => {
        // Keep both the ramp and the flat deck aligned to the traffic.
        const grade = deck(d, half, width, 4.7, ramp, false, .093, lights?.pool ? lights : undefined);
        for (const [u,h] of grade) points.push([...at(t+u), floor+h]);
      });
      paint(t + half + ramp, length);
    } else paint(0, length);
    points.push([ex, ez, floor+.093]);
    if (joint) d.spot(x, z, width * .52, P.tarmac, .098);
    d.claim((x + ex) / 2, (z + ez) / 2, length, width + 2, 4, angle);
    // Paint the crossings and stop bars at the busier junctions.
    if (width >= 11 && length > 67 && !over) d.in(x, z, angle, () => {
      if (hash(x, z) > .46) {
        for (let j = 0; j < 6; j++) d.plate(9 + j * 1.5, 0, .71, width - 3, P.white, .142);
        d.plate(22, -width * .26, .81, width * .42, warm, .148);
      }
    });
  }
  return routes;
}

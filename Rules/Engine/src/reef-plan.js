// Where things stand on Fiery Cross Reef. The island's shape is the real one's: its shore, traced from the mapped
// coast in assets/geo/areas/fiery-cross.json to within some seven metres, and the metres along and across the real
// runway (3,006 m on 044.9 degrees) that everything else is placed by. Nothing here draws.
//
// Three frames meet in this file:
//   chart    [a, c]: metres along the runway from its middle toward the north-east, and to the right of that (toward the
//            lagoon and the base). The survey is read in these.
//   island   [u, v]: the frame the base was laid out in, and every sortie flies in. Its u runs down the same runway the
//            other way, toward the south-west: u = -100 - a, v = 165 - c. The base then lies on the runway's south-east
//            side, as the real one does.
//   yards    the frame the outer yards, the shore arm and the headland were laid out in. The real island is built up on
//            other ground than those were drawn for, so each district is set down, whole, where the real one has room.
export const onIsland = ([a, c]) => [-100 - a, 165 - c];
export const REAL_BEARING = 44.86;                  // the runway's true bearing toward the north-east
// The survey lies this far from the picture. The apron the FIGHTERS requirement looks at is built 230 m from the
// runway's centreline and level with its middle; the real one's hangars stand 306 m from it and 254 m further south-west.
// So that the aircraft stay where the rule looks, the island and its reef are drawn together this many metres [east,
// south] of where they are.
export const REGISTERED = [-37, 141];

// The waterline, going round from the runway's south-western end up the seaward side. Where the built harbour
// (BASIN, below) and the works at the radar station need the ground, the line runs up to 60 m outside the mapped one;
// the mapped small-craft harbour at the south-west corner is filled, because the built one stands 380 m from it.
export const NORTH_SHORE = [[-1850, -13], [-1497, -175], [-779, -177], [-591, -134], [-346, -124], [-311, -109], [-95, -121], [-46, -156], [17, -162], [167, -125], [265, -121], [1701, -118], [1719, -138], [1778, -118], [1829, -87], [1864, 12], [1859, 115], [1822, 185]];
export const SPIT_SHORE = [[1822, 185], [1814, 474], [1822, 540], [1810, 578], [1745, 634], [1690, 650], [1611, 642], [1530, 632], [1480, 612], [1462, 560], [1420, 440]];
const BASIN_SHORE = [[1420, 440], [1316, 252], [652, 252], [652, 790], [690, 872], [753, 888], [802, 881], [898, 900], [1059, 897], [1140, 891], [1194, 869], [1518, 893], [1582, 916], [1788, 912], [1860, 951]];
export const ARM_SHORE = [[1860, 951], [1922, 955], [1887, 973], [1845, 1059], [1821, 1086], [1761, 1104], [1374, 938], [699, 930], [576, 965], [199, 928], [-853, 742]];
const NOTCH = [[-853, 742], [-905, 578], [-1025, 565], [-1025, 537], [-922, 537], [-922, 427], [-1280, 427], [-1280, 537], [-1177, 537], [-1177, 565], [-1366, 566]];
export const WEST_SHORE = [[-1366, 566], [-1600, 522], [-1650, 452], [-1707, 402], [-1828, 345], [-1891, 298], [-1908, 248], [-1906, 98], [-1932, 60], [-1940, 7], [-1850, -13]];
const runs = [NORTH_SHORE, SPIT_SHORE, BASIN_SHORE, ARM_SHORE, NOTCH, WEST_SHORE];
export const COAST = runs.flatMap(r => r.slice(0, -1)).map(onIsland);
// Sand has gathered in front of the wall where the mapped beaches are: the shore each lies along, how
// wide it is, and how the sea takes it (1 the open swell, .3 the ripples of the basin).
export const STRANDS = [[[...NORTH_SHORE.slice(-7), ...SPIT_SHORE.slice(1, 5)], 30], [[[690, 872], [753, 888], [802, 881], [898, 900], [1059, 897], [1140, 891], [1194, 869], [1518, 893]], 20, .3], [[[-717, -165], [-591, -134], [-346, -124], [-311, -109]], 34]];
// The outline of one, in island metres: the shore itself a little inland, and the water's edge swelling out from it.
export function strandOf([line, width]) {
  const n = line.length, off = by => line.map(([a, c], i) => {
    const [p, q] = line[Math.max(0, i - 1)], [s, t] = line[Math.min(n - 1, i + 1)], l = Math.hypot(s - p, t - q), w = by(i / (n - 1));
    return [a + (t - q) / l * w, c - (s - p) / l * w];
  });
  return [...off(() => -12), ...off(t => 3 + width * Math.sqrt(Math.max(0, Math.sin(Math.PI * t)))).reverse()].map(onIsland);
}
// The two stone jetties off the north-eastern shore, as [a0, c0, a1, c1].
export const JETTIES = [[1850, -5, 1931, 11], [1796, 571, 1914, 583]];
// The three quays of the harbour basin, as [a0, c0, a1, c1]: concrete from the water's edge inward.
export const QUAYS = [[640, 240, 654, 790], [640, 240, 1322, 254]];

// The radar station's ground at the island's north-east corner: the middle of the RADARS works and the turn of their
// frame (its x runs across the island toward the lagoon, its z back toward the runway).
export const STATION = {at: onIsland([1580, 365]), yaw: Math.PI / 2};
// The middle of the two pads, in metres east and south of the point the RADARS rule names (scenes-reef.js RADARS_AT works
// it out; a test holds the two together). sensor-aim.js centres the picture of the requirement there.
export const STATION_FROM_RADARS = [824, 461];
export const fromStation = ([x, z]) => [STATION.at[0] + z, STATION.at[1] - x];

// ---- The districts of the yards' frame. `from` is a point of it, `to` where that point stands (chart metres), `turn`
// the angle its x axis is turned from the runway's, toward the lagoon.
const DISTRICTS = {
  yards: {from: [0, 0], to: [753, 291], turn: 0},                    // courts and halls behind the base, on the south-east shore
  stores: {from: [0, 0], to: [1755, -362], turn: 0},                 // the second row, between the taxiway and the basin
  depot: {from: [-1198, 500], to: [-1400, -128], turn: 0},           // one shed, on the seaward side of the runway
  gardens: {from: [-678, 605], to: [150, 836], turn: 9.8},           // along the south-eastern sea wall
  arm: {from: [0, 655], to: [760, 911], turn: 0},                    // the narrow arm that closes the basin
  bend: {from: [775, 643], to: [1530, 950], turn: 20},               // where it widens
  point: {from: [1274, 655], to: [1800, 1002], turn: 0},             // and its rounded end
  tip: {from: [1556, 378], to: [-1757, 196], turn: 90},              // the south-western end of the island
};
for (const d of Object.values(DISTRICTS)) {
  const yaw = Math.PI - d.turn * Math.PI / 180, c = Math.cos(yaw), s = Math.sin(yaw), [u, v] = onIsland(d.to), [x, z] = d.from;
  Object.assign(d, {yaw, c, s, u: u - x * c - z * s, v: v + x * s - z * c});
}
export function districtAt(x, z) {
  if (x > 1380) return DISTRICTS.tip;
  if (x > 920) return DISTRICTS.point;
  if (z > 600 && x > -140) return x < 632 ? DISTRICTS.arm : DISTRICTS.bend;
  if (z < 283) return null;                                          // the old shore's verge: the base stands there now
  if (z < 466 || x > -265 && z < 600) return DISTRICTS.yards;
  if (z < 566) return x < -1110 ? DISTRICTS.depot : DISTRICTS.stores;
  return DISTRICTS.gardens;
}
// A line of points of the yards' frame in island metres, all by the district its middle lies in.
export function outward(points) {
  const q = districtAt(points.reduce((n, p) => n + p[0], 0) / points.length, points.reduce((n, p) => n + p[1], 0) / points.length);
  return points.map(([x, z, ...rest]) => [q.u + x * q.c + z * q.s, q.v - x * q.s + z * q.c, ...rest]);
}
// A draft (target-works.js) that sets down whatever is asked of it in the yards' frame in the district it belongs to. A
// building goes whole: the call that starts it decides, and everything it draws of itself follows.
export function districts(d) {
  let inside = false;
  const middle = {line: 1, run: 1, wire: 1, quay: 1, blastFence: 1, berm: 1, mooring: 0}, along = new Set(['road', 'path', 'wall', 'fence', 'tracks', 'trench']);
  const direct = new Set(['where', 'taken', 'build', 'flush', 'truckTrim']);
  return new Proxy(d, {get(target, name) {
    const method = target[name];
    if (typeof method !== 'function' || direct.has(name)) return method;
    return (...args) => {
      if (inside) return method(...args);
      let x, z;
      if (along.has(name)) { x = args[0].reduce((n, p) => n + p[0], 0) / args[0].length; z = args[0].reduce((n, p) => n + p[1], 0) / args[0].length; }
      else if (name === 'put') [, , x, , z] = args;
      else if (name === 'stain' || name === 'figures') [, x, z] = args;
      else if (name in middle) { x = (args[0] + args[2]) / 2; z = (args[1] + args[3]) / 2; }
      else [x, z] = args;
      const q = districtAt(x, z);
      if (!q) return d;
      inside = true;
      try { d.in(q.u, q.v, q.yaw, () => method(...args)); } finally { inside = false; }
      return d;
    };
  }});
}

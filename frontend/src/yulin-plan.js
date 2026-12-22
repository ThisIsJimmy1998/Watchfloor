// Where each block of the two hand-built Yulin yards stands on the real harbour (settlement.js does the moving).
//
// The surveyed harbour (yulin-coast.js) gives the quay, the piers and the breakwaters; the yards of scenes-yulin.js give what
// stands on them. The east base's quay is the 1,240 m one between the roots of the five finger piers, its four large berths
// are the west faces of fingers 1 to 4, its fuel pier is finger 5, and its stores and barracks fill the flat valley behind
// the harbour's north-east corner, where the real base has them. The submarine base's four big piers are piers 1 to 4
// of the six, its dry docks open through the straight seawall north of them, and its attack boats lie off the near end of the same wall: all of it
// within the picture the submarine requirement is asked in.
//
// Real: the quay, the piers, the breakwaters, their lengths and bearings, the coast and the hills. Reconstructed: which yard
// block stands on which flat ground (chosen by the survey's heights for the least cutting), and what stands on it.
import {settlement} from './settlement.js';
import {EAST, WEST, eastPiers, westPiers} from './yulin-coast.js';
import {toLocal} from './world-frame.js';

const RAD = Math.PI / 180, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], far = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// The middle line of a pier from its two root corners and its two head corners: where it starts, which way it runs, how long and wide.
export function axisOf(roots, heads) {
  const root = mid(...roots), head = mid(...heads), long = far(root, head);
  return {root, head, long, wide: Math.min(far(...roots), far(...heads)), way: [(head[0] - root[0]) / long, (head[1] - root[1]) / long]};
}
const four = p => { const [a, b, c, d] = [p[0], p[1], p[2], p[3]]; return axisOf([c, d], [a, b]); };
export const FINGERS = eastPiers.slice(0, 5).map((p, i) => i === 3 ? axisOf([p[6], p[7]], [p[0], p[1]]) : four(p));
export const SHORT = eastPiers.slice(5).map(p => axisOf([p[1], p[2]], [p[0], p[3]]));
export const BOATS = westPiers.map(p => axisOf([p[2], p[3]], [p[0], p[1]]));
export const along = (pier, m, right = 0) => [pier.root[0] + pier.way[0] * m - pier.way[1] * right, pier.root[1] + pier.way[1] * m + pier.way[0] * right];
// The broad pier south of the harbour's east shore, where the base's largest ship lies (the coast's own outline there).
export const CARRIER = [[173, 1167], [220, 1276], [756, 1036], [712, 920]];
export const CARRIER_AXIS = axisOf([CARRIER[2], CARRIER[3]], [CARRIER[0], CARRIER[1]]);
// The turn that lays the yard's +z (seaward from a quay) along a direction, and the one that lays its +x along it.
const zAlong = ([x, z]) => Math.atan2(x, z), xAlong = ([x, z]) => Math.atan2(-z, x);

// ---- the east base, laid out with its quay face at z = -196
export const QUAY = -196, BERTHS = [-405, -135, 135, 405];
export const BERTH_AT = 400;                              // metres from a finger's root to a large ship's middle
const quayA = FINGERS[0].root, quayB = FINGERS[4].root, quayYaw = xAlong([quayB[0] - quayA[0], quayB[1] - quayA[1]]), quayMid = mid(quayA, quayB);
export const quayLength = far(quayA, quayB);
const slid = dz => { const s = Math.sin(quayYaw), c = Math.cos(quayYaw); return [quayMid[0] + dz * s, quayMid[1] + dz * c]; };
// (a berth lies on the finger's west face: the yard's +z looks away from it, its +x to seaward, so the ships lie bow out)
const berth = (x, i) => { const f = FINGERS[i], out = [-f.way[1], f.way[0]]; return {name: 'berth' + (i + 1), box: [0, 0, 0, 0], holds: [x - 135, QUAY - 3, x + 135, QUAY + 60], from: [x, QUAY], to: along(f, BERTH_AT, f.wide / 2), yaw: zAlong(out)}; };
const valley = {to: [2215, -1770], yaw: 40 * RAD}, shift = (at, yaw, dz) => [at[0] + dz * Math.sin(yaw), at[1] + dz * Math.cos(yaw)];
const EAST_BLOCKS = [
  ...BERTHS.map(berth),
  // the quay strip, and the marshalling lanes brought up behind it (the store of containers that stood between them is at the stores)
  {name: 'quay', box: [-645, -262, 645, -100], holds: [-645, -262, 645, QUAY + 3], from: [0, QUAY], to: quayMid, yaw: quayYaw},
  {name: 'lanes', box: [-645, -521, 645, -400], from: [0, -400], to: slid(-262 - QUAY), yaw: quayYaw},
  {name: 'store', box: [-645, -400, 645, -262], from: [57, -500], to: valley.to, yaw: valley.yaw},
  {name: 'fuel', box: [700, -351, 750, 290], from: [725, 270], to: FINGERS[4].head, yaw: zAlong(FINGERS[4].way)},
  {name: 'service', box: [862, -345, 1290, 130], from: [1045, -135], to: along(SHORT[1], 6), yaw: zAlong(SHORT[1].way)},
  {name: 'service road', box: [1140, -404, 1190, -345], from: [1045, -135], to: along(SHORT[1], 6), yaw: zAlong(SHORT[1].way)},
  {name: 'slips', box: [-1430, -255, -1150, 80], from: [-1290, 41], to: [690, 280], yaw: zAlong([-.832, -.554])},
  {name: 'floats', box: [1440, 680, 1700, 730], from: [1470, 704], to: [-150, 2360], yaw: 0},
  {name: 'yard', box: [-800, -905, 910, -335], from: [57, -620], to: valley.to, yaw: valley.yaw},
];
// The rectangles of ground they hold level, for the surveyed land round them: [block, rectangle, height, verge].
export const eastLevels = [
  ['quay', [-622, -262, 622, QUAY], 4.2, 60, 46], ['lanes', [-622, -520, 622, -400], 4.2, 90], ['yard', [-790, -900, 905, -342], 3.15, 90],
  ['service', [865, -345, 1280, -135], 3.35, 60, 60], ['slips', [-1425, -158, -1155, 41], 3.35, 50, 40],
];

// ---- the submarine base, laid out with its quay face at z = -150
export const FACE = -150, PIERS = [-450, -250, -50, 150];
// (`wall(t)`: metres north-east along the straight seawall from its corner by pier 1)
const wall = t => [-589 + .811 * t, -1609 - .584 * t], wallYaw = xAlong([-.811, .584]), HOLD = FACE + 12;
const WEST_BLOCKS = [
  ...PIERS.map((x, i) => ({name: 'pier' + (i + 1), box: [x - 32, -149, x + 32, 60], from: [x, 30], to: BOATS[i].head, yaw: zAlong(BOATS[i].way)})),
  {name: 'jetty', box: [385, -154, 485, 130], from: [435, FACE], to: [-638, -1484], yaw: zAlong([-.72, -.69])},
  {name: 'camp west', box: [-762, -565, 8, -421], from: [-380, -490], to: [420, -1800], yaw: 30 * RAD},
  {name: 'camp east', box: [8, -565, 762, -421], from: [380, -490], to: [745, -1525], yaw: 60 * RAD},
  {name: 'docks', box: [-430, -421, -50, -90], holds: [-430, -421, -50, HOLD], from: [-50, FACE], to: wall(334), yaw: wallYaw},
  {name: 'sheds', box: [-706, -421, -430, -90], holds: [-706, -421, -430, HOLD], from: [-430, FACE], to: wall(718), yaw: wallYaw},
  {name: 'basin', box: [-50, -421, 215, -90], holds: [-50, -421, 215, HOLD], from: [82.5, -285], to: [1140, -1690], yaw: 45 * RAD},
  {name: 'landing', box: [700, -440, 850, -225], from: [770, -315], to: [460, -2060], yaw: 75 * RAD},
  {name: 'pontoon', box: [745, -224, 800, -170], from: [773, -196], to: [-690, -1560], yaw: 0},
  {name: 'halls', box: [215, -421, 706, -150], from: [458, -285], to: [880, -1325], yaw: 60 * RAD},
  {name: 'point', box: [-664, 255, -230, 625], from: [-540, 262], to: wall(-30), yaw: zAlong([.811, -.584])},
  {name: 'quarters', box: [-870, 255, -664, 625], from: [-760, 446], to: [300, -2320], yaw: 35 * RAD},
];
export const westLevels = [
  ['docks', [-430, -420, -50, FACE], 4, 60, 40], ['sheds', [-700, -420, -430, FACE], 4, 60, 40], ['basin', [-50, -420, 215, FACE], 4, 60], ['camp west', [-760, -562, 8, -421], 3.2, 60], ['camp east', [8, -562, 760, -421], 3.2, 60],
  ['halls', [215, -420, 700, -150], 4, 60], ['point', [-660, 262, -540, 612], 3.4, 60], ['quarters', [-866, 270, -655, 622], 3.2, 60], ['landing', [701, -401, 838, -230], 3.2, 40],
];

// ---- where the scenes stand. The rules' points for the harbour mouth, the submarine piers and the east pier are fixed; the real
// harbour lies where it lies. A scene is built about the point its requirement is asked at, except where the real berths are farther
// from that point than its frame reaches: then the scene, and the picture's aim with it, stand on the berths (sensor-view.js).
//   point   the scene's own origin in the harbour's metres
export const STANDS = {
  SORTIE: {base: EAST, point: [0, 0]},
  AMPHIB: {base: EAST, point: [40, -1260]},
  SUBS: {base: WEST, point: [-440, -1318]},
};
export function registered(pir) {
  const s = STANDS[pir?.key];
  return s ? {at: s.base, east: s.point[0], south: s.point[1]} : null;
}
// The blocks in the metres of a scene whose origin is at `point` of the harbour.
const about = (blocks, [x, z]) => settlement(blocks.map(b => ({...b, to: [b.to[0] - x, b.to[1] - z]})));
export const eastSite = point => about(EAST_BLOCKS, point), westSite = point => about(WEST_BLOCKS, point);
export const from = ([x, z]) => points => points.map(([a, b]) => [a - x, b - z]);
export const harbourPoint = (base, lat, lon) => { const p = toLocal(base, {lat, lon}); return [p.x, p.z]; };

// A fictional waterfront for the east side of the bay. The long wooded
// headlands, narrow river towns, cargo stages and the civilian airport are
// scenery. Their layout is shared by the land, the water and the streets.
import {channel, land, sea, shallows} from './target-ground.js';
import {shore} from './scenes-yulin.js';

const yaw = 20 * Math.PI / 180;
const c = Math.cos(yaw), s = Math.sin(yaw);
export const runway = {
  x: -1290, z: 2335, yaw,
  at: (u, v) => [-1290 + c * u + s * v, 2335 - s * u + c * v],
  local: (x, z) => [c * (x + 1290) - s * (z - 2335), s * (x + 1290) + c * (z - 2335)],
};

function inlet(line, low, high, seed) {
  const centre = shore(line, 2, seed, 50), left = [], right = [], cap = [];
  let nx, nz;
  for (let i = 0; i < centre.length; i++) {
    const [x, z] = centre[i], [a, b] = centre[Math.max(0, i - 1)];
    const [e, f] = centre[Math.min(centre.length - 1, i + 1)];
    const length = Math.hypot(e - a, f - b);
    const width = low + (high - low) * Math.max(0, 1 - i / 9) ** 2;
    nx = (b - f) / length;
    nz = (e - a) / length;
    left.push([x - nx * width, z - nz * width]);
    right.push([x + nx * width, z + nz * width]);
  }
  const [x, z] = centre.at(-1);
  for (let i = 1; i < 10; i++) {
    const u = low * Math.cos(i * Math.PI / 10), v = low * Math.sin(i * Math.PI / 10);
    cap.push([x + u * nx + v * nz, z + u * nz - v * nx]);
  }
  const banks = [...left, ...cap.slice().reverse(), ...right.slice().reverse()];
  return {centre, left, right, cap, banks};
}

// Each cut side of the mainland meets the map on a broad low shoulder.
// The remaining boundaries follow the tide, including the commercial
// slip between the passenger quay and the riverside workshops.
export function bayShore() {
  const river = inlet([[-1610, -1440], [-1485, -1630], [-1250, -1760], [-1110, -2000],
    [-810, -2340], [-624, -2740], [-620, -3110], [-320, -3630], [-280, -3900],
    [-10, -4150], [115, -4510], [96, -4880], [213, -5250], [280, -5670]], 43, 82, 463);
  const basin = inlet([[305, -1030], [306, -1260], [185, -1490], [-230, -1480],
    [-520, -1510], [-890, -1647], [-1065, -1660]], 41, 75, 91);
  const north = shore([[-6340, -6040], [-6110, -5750], [-5890, -5730], [-5590, -5530],
    [-5360, -5200], [-5430, -4900], [-5280, -4600], [-4990, -4500], [-4670, -4220],
    [-4220, -4150], [-3770, -3950], [-3540, -4070], [-3420, -4290], [-3260, -4370],
    [-2760, -4290], [-2230, -4030], [-2050, -3800], [-2120, -3420], [-1960, -3100],
    [-1840, -2940], [-1880, -2630], [-2020, -2250], [-1960, -1950], [-1805, -1700],
    river.left[0]], 12, 83, 54);
  const boulevard = shore([river.right[0], [-1300, -1200], [-1040, -1090], [-810, -914],
    [-660, -710], [-390, -595], [-195, -466], [-30, -440]], 4.5, 863, 45);
  const docks = [[48, -440], [48, -702], [-161, -702], [-161, -932],
    [28, -932], [28, -1030], ...basin.banks, [676, -1030], [676, -885],
    [954, -758], [954, -381], [871, -381], [871, -147], [1130, -116], [1130, 205],
    [942, 205], [908, 532], [712, 639], [578, 834], [592, 956], [426, 1138]];
  // The port extends partway across the bay on the outer end of the
  // strip. Use the same frame as the terminal buildings and painted lanes.
  const peninsula = [[1520, -147], [1380, -245], [1070, -222], [890, -161], [565, -191],
    [251, -219], [55, -179], [-137, -206], [-366, -218], [-503, -263],
    [-620, -1036], [-1170, -958], [-1049, -209], [-1510, -209], [-1598, -118],
    [-1598, 149], [-1280, 304], [-1190, 492], [-957, 598]].map(p => runway.at(...p));
  const cape = shore([peninsula.at(-1), [-2165, 3430], [-2670, 3515], [-3020, 3405],
    [-3135, 3545], [-3085, 3755], [-3570, 4015], [-3790, 4210], [-3920, 4720],
    [-4210, 5030], [-3960, 5410]], 17, 281, 51);
  const open = [...north.slice(0, -1), ...river.banks, ...boulevard.slice(1),
    ...docks, [365, 1498], [255, 1535], ...peninsula, ...cape.slice(1)];
  const points = [...open, [4540, 5410], [4540, -6040]];
  const chartPoints = [...open, [-3640, 5700], [-2950, 6110], [-2100, 6660],
    [-1270, 7200], [-1070, 7700], [6840, 7930], [6720, -8570], [-8170, -8380],
    [-7930, -7100], [-7070, -6690], [-6630, -6340]];
  return {points, chartPoints, river, basin, north, cape, boulevard};
}

export function waterAndShore(group, extent, bay) {
  sea(group, extent, 0x173954, {wind: {from: 35, speed: 4}, swell: {from: 175, height: .51, length: 86}});
  const mainland = land(group, bay.points, {color: 0x586d4b, h: 3, kind: 'scrub',
    edge: 'beach', mainland: true, chartPoints: bay.chartPoints});
  for (const [x, z, rx, rz, depth] of [[-5580,-4750,183,370,7], [-3840,-3890,461,240,8],
    [-4460,-3290,310,221,5], [-2280,-2660,232,411,6], [-1970,-1590,185,226,7],
    [-3020,2740,346,308,7], [-3770,4110,368,163,6], [-4480,4710,143,348,8.3]]) {
    shallows(group, x, z, rx, rz, 0x438882, .44, {depth, reef: .43});
  }
  channel(group, [[250, -850], [269, -286], [88, 242], [-465, 688], [-1490, 920]], 300, 16);
  return mainland;
}

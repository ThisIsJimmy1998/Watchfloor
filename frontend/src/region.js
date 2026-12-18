// The region as a place: what is where in the theatre, outside the hand-built scenes. One rule that every picture and
// every scene reads: the coast, the land's height, what grows and what is built, the cities, the roads and airfields.
//
// From data (scripts/build_region.py, see ATTRIBUTION.md): the coast, lakes and rivers of Natural Earth at 1:10m, its
// populated places with their numbers, and the land's height at about nine kilometres from open terrain tiles (SRTM,
// GMTED2010, ETOPO1). From knowledge, and saying so, the tables in this file: the summits the coarse heights flatten,
// the shape and character of each metropolitan area, its high-rise cores, the civil airports and their runways, the
// main expressways and bridges, and what the low country is (rice plain, forest, ponds). They are a crew's-eye
// likeness of real places, not a survey: nothing here is fit to navigate by.
//
// Everything is a pure function of place. Nothing reads a clock, nothing is random, nothing is fetched.
import {REGION_BOX, REGION_HEIGHT, LAND_BYTES, LAKE_BYTES, RIVER_BYTES, HEIGHT_BYTES, PLACES} from './region-data.js';

const RAD = Math.PI / 180, KM = 111.195;
const [W, S, E, N, Q] = REGION_BOX, [COLS, ROWS, STEP, TOP] = REGION_HEIGHT;
const bytesOf = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// kilometres between two places near one another (flat: good to a part in a thousand over a few hundred kilometres)
const apart = (la, lo, lb, mb) => Math.hypot((la - lb) * KM, (lo - mb) * KM * Math.cos((la + lb) / 2 * RAD));
export const inRegion = (lat, lon) => lon >= W && lon <= E && lat >= S && lat <= N;

// ------------------------------------------------------------------------------------------- coast, lakes, rivers
function unpack(text, ranked = false) {
  const raw = bytesOf(text), view = new DataView(raw.buffer), n = view.getUint32(0, true), out = [];
  let head = 4, at = 4 + n * (ranked ? 3 : 2);
  for (let i = 0; i < n; i++) {
    const rank = ranked ? view.getUint8(head++) : 0, count = view.getUint16(head, true); head += 2;
    const points = new Array(count); let a = 180, b = 90, c = -180, d = -90;
    for (let k = 0; k < count; k++, at += 4) {
      const lon = W + view.getUint16(at, true) / Q, lat = S + view.getUint16(at + 2, true) / Q;
      points[k] = [lon, lat]; a = Math.min(a, lon); b = Math.min(b, lat); c = Math.max(c, lon); d = Math.max(d, lat);
    }
    out.push({points, box: [a, b, c, d], rank});
  }
  return out;
}
let land = null, lakes = null, streams = null;
// The land of the theatre as closed rings of [lon, lat], largest first, each with its box [west, south, east, north];
// the lakes likewise (water inside the land); the rivers as lines with Natural Earth's rank (lower is greater).
// The coarse four-point symbol for Scarborough in the source lies in open
// lagoon water in our higher-detail shoal. Keep the actual cays in scenes-sea.
const lagoonMarker = ({box: [west, south, east, north], points}) =>
  points.length === 4 && west > 117.747 && east < 117.759 && south > 15.145 && north < 15.158;
export const landRings = () => land ??= unpack(LAND_BYTES).filter(r => !lagoonMarker(r));
export const lakeRings = () => lakes ??= unpack(LAKE_BYTES);
export const rivers = () => streams ??= unpack(RIVER_BYTES, true);
const inside = (rings, lat, lon) => {
  for (const {points, box} of rings) {
    if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3]) continue;
    let odd = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) { const [ax, ay] = points[i], [bx, by] = points[j]; if ((ay > lat) !== (by > lat) && lon < ax + (bx - ax) * (lat - ay) / (by - ay)) odd = !odd; }
    if (odd) return true;
  }
  return false;
};
// Is this place land (and not a lake) on the region's coast?
export const landAt = (lat, lon) => inside(landRings(), lat, lon) && !inside(lakeRings(), lat, lon);

// ---------------------------------------------------------------------------------------------------- the heights
// Summits the nine-kilometre heights flatten, from knowledge: [name, lat, lon, metres, kilometres across its foot].
export const PEAKS = [
  ['Yushan', 23.47, 120.957, 3952, 9], ['Xueshan', 24.383, 121.232, 3886, 9], ['Nanhu', 24.362, 121.44, 3742, 8], ['Hehuanshan', 24.142, 121.272, 3416, 8],
  ['Xiuguluan', 23.497, 121.057, 3825, 8], ['Guanshan', 23.228, 120.908, 3668, 8], ['Beidawushan', 22.627, 120.762, 3092, 8], ['Qilai', 24.103, 121.325, 3605, 6],
  ['Pulag', 16.598, 120.899, 2926, 9], ['Data', 16.87, 120.86, 2310, 8], ['Tabayoc', 16.705, 120.89, 2842, 6], ['Sicapoo', 18.02, 120.94, 2354, 8],
  ['Pinatubo', 15.142, 120.35, 1486, 7], ['Arayat', 15.2, 120.742, 1026, 3.2], ['Natib', 14.71, 120.4, 1253, 6], ['Mariveles', 14.52, 120.47, 1388, 5.5],
  ['Banahaw', 14.068, 121.493, 2170, 7], ['Makiling', 14.135, 121.195, 1090, 3.5], ['Mayon', 13.257, 123.685, 2463, 6], ['Isarog', 13.659, 123.373, 1966, 6],
  ['Mingan', 15.47, 121.4, 1901, 9], ['Halcon', 13.262, 121.005, 2586, 8], ['Baco', 12.82, 121.17, 2488, 8], ['Mantalingajan', 8.81, 117.67, 2085, 7],
  ['Cleopatra', 10.12, 119.0, 1608, 6], ['Victoria (Palawan)', 9.37, 118.33, 1726, 6], ['Kanlaon', 10.412, 123.132, 2465, 7], ['Apo', 6.989, 125.27, 2954, 9],
  ['Kinabalu', 6.075, 116.558, 4095, 10], ['Wuzhi', 18.905, 109.685, 1840, 7], ['Yingge', 19.05, 109.55, 1811, 7], ['Jianfeng', 18.72, 108.87, 1412, 6],
  ['Fansipan', 22.303, 103.775, 3147, 9], ['Ngoc Linh', 15.07, 107.98, 2598, 9], ['Bach Ma', 16.2, 107.86, 1450, 6], ['Chu Yang Sin', 12.4, 108.43, 2442, 8],
  ['Tai Mo Shan', 22.411, 114.124, 957, 4], ['Lantau', 22.25, 113.92, 934, 3.5], ['Victoria (Hong Kong)', 22.275, 114.145, 552, 2], ['Wutong', 22.58, 114.21, 944, 4],
  ['Lianhua', 22.96, 115.22, 1337, 7], ['Daiyun', 25.67, 118.2, 1856, 8], ['Lamlam', 13.338, 144.663, 406, 4], ['Guam north plateau', 13.58, 144.9, 180, 11],
];
let heights = null, lifts = null;
function grid(lat, lon) {
  heights ??= bytesOf(HEIGHT_BYTES);
  const fx = Math.max(0, Math.min(COLS - 1.001, (lon - W) / STEP)), fy = Math.max(0, Math.min(ROWS - 1.001, (lat - S) / STEP)), i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
  const at = (a, b) => (heights[b * COLS + a] / 255) ** 2 * TOP;
  return (at(i, j) * (1 - tx) + at(i + 1, j) * tx) * (1 - ty) + (at(i, j + 1) * (1 - tx) + at(i + 1, j + 1) * tx) * ty;
}
// Metres above the sea of the land at a place: the broad shape of every range from the data, with the named summits
// raised to their true heights. Smooth at the scale of a kilometre: the ridges and valleys finer than that are the
// pictures' own (and are drawn only above 120 m, so that low ground is as flat in a picture as it is here).
export function heightAt(lat, lon) {
  if (!inRegion(lat, lon)) return 0;
  lifts ??= PEAKS.map(([, la, lo, top]) => Math.max(0, top - grid(la, lo)));
  let best = 0;
  const h = grid(lat, lon);
  for (let i = 0; i < PEAKS.length; i++) {
    const p = PEAKS[i];
    if (Math.abs(lat - p[1]) > .3 || Math.abs(lon - p[2]) > .32) continue;
    const d = apart(lat, lon, p[1], p[2]) / p[4];
    // (the greatest of them, not their sum: neighbouring summits share a range)
    if (d < 2.5) best = Math.max(best, lifts[i] * Math.exp(-1.6 * d * d));
  }
  return h + best;
}

// ----------------------------------------------------------------------------------------------------- the cities
// The metropolitan areas a crew sees, from knowledge of the places: [name, lat, lon, half-length km, half-breadth km,
// bearing of its length (degrees from north), kind]. A footprint is an ellipse with a ragged edge, cut by its own
// coast and rivers in the pictures. `kind` says who draws it close to: 'scene' is a hand-built scene's own.
export const CITIES = [
  // The run of towns across Guam is much narrower than the forested
  // highlands. Break the line at the low saddles and the west bays.
  ['Hagåtña', 13.467, 144.751, 2.92, 1.48, 79], ['Tamuning', 13.491, 144.787, 3.25, 1.79, 60],
  ['Mangilao', 13.452, 144.797, 2.27, 1.28, 51], ['Barrigada', 13.466, 144.799, 2.8, 1.46, 75],
  ['Ordot', 13.443, 144.768, 2.48, 1.2, 73], ['Santa Rita', 13.397, 144.682, 1.82, .79, 65],
  ['Dededo', 13.51, 144.828, 2.32, 1.67, 61],
  // The new northern land tiles contain the whole Hangzhou plain.
  ['Hangzhou', 30.261, 120.172, 16.2, 10.9, 57], ['Xiaoshan', 30.18, 120.265, 8.65, 4.51, 80],
  ['Linping', 30.419, 120.301, 6.27, 4.22, 53], ['Xiasha', 30.307, 120.347, 5.9, 3.8, 86],
  // Approximate valley towns and coastal districts behind the Yulin scene.
  ['Yazhou', 18.38, 109.17, 3.4, 1.7, 64], ['Ledong', 18.75, 109.17, 2.4, 1.2, 24],
  ['Baoting', 18.64, 109.7, 2.1, 1.2, 8], ['Wuzhishan', 18.77, 109.52, 2.7, 1.25, 153],
  ['Wanning', 18.81, 110.37, 4.4, 2.5, 34], ['Yucai', 18.46, 109.5, 1.28, .7, 5],
  ['Lingshui', 18.521, 110.037, 2.67, 1.93, 21], ['Yingzhou', 18.41, 109.881, 2.44, .94, 42],
  ['Metro Manila', 14.58, 121.02, 25, 13, 5], ['Angeles and Clark', 15.15, 120.59, 7, 5, 30], ['San Fernando', 15.03, 120.69, 4, 3, 0], ['Olongapo and Subic', 14.83, 120.28, 4, 2.5, 60],
  ['Baguio', 16.41, 120.6, 4, 3, 0], ['Laoag', 18.2, 120.59, 3.5, 2.5, 0], ['Cebu', 10.31, 123.89, 12, 4, 30], ['Batangas', 13.76, 121.06, 4, 3, 0], ['Dagupan', 16.04, 120.34, 4, 3, 90],
  ['Puerto Princesa', 9.745, 118.74, 4, 2, 40, 'scene'], ['Davao', 7.07, 125.61, 8, 5, 30], ['Iloilo', 10.7, 122.56, 5, 3.5, 60], ['Bacolod', 10.67, 122.95, 5, 3.5, 0],
  ['Kowloon', 22.325, 114.185, 7, 6, 20], ['Hong Kong Island', 22.28, 114.175, 7.5, 1.3, 88], ['Sha Tin', 22.385, 114.195, 3.5, 1.4, 35], ['Tsuen Wan', 22.365, 114.105, 3.5, 1.5, 60], ['Tuen Mun', 22.395, 113.975, 3, 1.5, 0],
  ['Shenzhen', 22.56, 114.03, 30, 9, 80], ['Guangzhou', 23.12, 113.3, 26, 21, 0], ['Dongguan', 23.0, 113.76, 19, 15, 0], ['Foshan', 23.03, 113.1, 14, 12, 0], ['Zhongshan', 22.52, 113.38, 9, 7, 0],
  ['Jiangmen', 22.58, 113.08, 7, 6, 0], ['Zhuhai', 22.27, 113.56, 9, 5, 20], ['Macau', 22.165, 113.555, 5, 2.8, 10], ['Huizhou', 23.1, 114.41, 8, 6, 0],
  ['Zhanjiang', 21.2, 110.4, 9, 6, 20], ['Haikou', 20.02, 110.33, 11, 5, 90], ['Sanya', 18.255, 109.505, 7, 3, 80, 'scene'], ['Beihai', 21.48, 109.11, 6, 4, 90], ['Maoming', 21.66, 110.92, 6, 5, 0],
  ['Shantou', 23.37, 116.69, 10, 6, 70], ['Chaozhou and Jieyang', 23.6, 116.5, 12, 8, 120], ['Xiamen', 24.49, 118.11, 9, 7, 0], ['Quanzhou', 24.9, 118.6, 9, 7, 0], ['Zhangzhou', 24.51, 117.66, 6, 5, 0],
  ['Kaohsiung', 22.64, 120.32, 13, 6, 340], ['Tainan', 23.0, 120.21, 8, 6, 0], ['Chiayi', 23.48, 120.45, 4, 3.5, 0], ['Taichung', 24.15, 120.67, 10, 8, 0], ['Hsinchu', 24.8, 120.97, 6, 5, 0],
  ['Taipei', 25.04, 121.52, 14, 9, 60], ['Taoyuan', 24.99, 121.3, 8, 6, 60], ['Keelung', 25.13, 121.74, 3, 2, 0], ['Hualien', 23.98, 121.6, 4, 2.5, 20],
  ['Da Nang', 16.06, 108.21, 8, 5, 350], ['Hue', 16.46, 107.59, 5, 4, 0], ['Nha Trang', 12.25, 109.19, 6, 2.5, 5], ['Quy Nhon', 13.78, 109.22, 4, 2.5, 0], ['Ho Chi Minh City', 10.78, 106.69, 16, 13, 0],
  ['Hanoi', 21.03, 105.84, 14, 12, 0], ['Hai Phong', 20.86, 106.68, 8, 6, 90], ['Kota Kinabalu', 5.97, 116.08, 8, 3, 40], ['Bandar Seri Begawan', 4.9, 114.94, 6, 4, 0],
];
// Their high-rise cores: [lat, lon, kilometres across]. Towers in kind where the real ones cluster; no building is a
// model of a real one.
export const CORES = [
  [30.256, 120.181, 2.35], [30.271, 120.149, 1.48], [30.246, 120.217, 2.09],
  [30.192, 120.254, 1.15], [30.304, 120.35, 1.39], [30.413, 120.293, 1.03],
  [14.555, 121.022, 2.6], [14.549, 121.05, 1.9], [14.586, 121.06, 1.9], [14.596, 120.978, 1.8], [14.535, 120.985, 1.4], [14.652, 121.035, 1.4], [10.318, 123.905, 1.5],
  [22.281, 114.158, 2.2], [22.279, 114.183, 1.9], [22.288, 114.21, 1.6], [22.299, 114.172, 1.7], [22.318, 114.168, 1.6], [22.312, 114.222, 1.6], [22.37, 114.115, 1.2], [22.382, 114.19, 1.1],
  [22.54, 114.058, 3], [22.543, 114.115, 2.2], [22.52, 113.94, 2.8], [22.55, 113.89, 1.8], [22.61, 114.03, 1.6], [23.12, 113.325, 3.2], [23.13, 113.265, 2], [23.02, 113.75, 1.8], [23.02, 113.12, 1.8],
  [22.19, 113.543, 1.4], [22.145, 113.56, 1.2], [22.25, 113.575, 1.6], [21.2, 110.4, 1.4], [20.03, 110.32, 1.8], [20.02, 110.35, 1.2], [23.36, 116.71, 1.5], [24.46, 118.08, 1.8], [24.48, 118.15, 1.4],
  [22.615, 120.3, 1.8], [22.66, 120.3, 1.2], [22.995, 120.21, 1.1], [24.16, 120.645, 1.9], [25.035, 121.565, 2], [25.047, 121.517, 1.6], [25.01, 121.46, 1.4], [16.07, 108.223, 1.4], [12.245, 109.195, 1.2],
  [10.775, 106.703, 2], [21.02, 105.85, 1.8], [5.98, 116.075, 1.1],
];
// Civil and joint-use airfields: [name, lat, lon, runway's true heading (degrees), length (m), runways side by side].
export const AIRFIELDS = [
  ['Ninoy Aquino', 14.509, 121.019, 61, 3700, 1], ['Clark', 15.186, 120.56, 20, 3200, 2], ['Subic Bay', 14.794, 120.271, 70, 2700, 1], ['Laoag', 18.178, 120.532, 10, 2400, 1], ['Mactan-Cebu', 10.31, 123.98, 40, 3300, 1],
  ['Chek Lap Kok', 22.308, 113.918, 73, 3800, 3], ['Shenzhen Bao\'an', 22.64, 113.81, 150, 3600, 2], ['Guangzhou Baiyun', 23.392, 113.3, 20, 3800, 3], ['Macau', 22.149, 113.592, 160, 3300, 1], ['Zhuhai Jinwan', 22.007, 113.376, 50, 4000, 1],
  ['Zhanjiang Wuchuan', 21.48, 110.59, 60, 3200, 1], ['Haikou Meilan', 19.935, 110.459, 90, 3600, 2], ['Shantou Jieyang Chaoshan', 23.552, 116.503, 40, 2800, 1], ['Xiamen Gaoqi', 24.544, 118.128, 50, 3400, 1],
  ['Kaohsiung', 22.577, 120.35, 90, 3150, 1], ['Tainan', 22.95, 120.206, 180, 3050, 2], ['Taichung', 24.265, 120.621, 180, 3650, 1], ['Taoyuan', 25.08, 121.232, 50, 3660, 2], ['Taipei Songshan', 25.069, 121.552, 100, 2600, 1],
  ['Da Nang', 16.044, 108.199, 170, 3500, 2], ['Phu Bai', 16.402, 107.703, 90, 2700, 1], ['Cam Ranh', 11.998, 109.219, 20, 3050, 2], ['Kota Kinabalu', 5.937, 116.051, 20, 3780, 1], ['Brunei', 4.944, 114.928, 30, 3650, 1],
];
// The main expressways and trunk roads, and the great bridges, as lines of [lat, lon] through the places they join.
export const ROADS = [
  [[13.390723,144.679669],[13.418,144.699],[13.439,144.713],[13.464,144.748],[13.477,144.775],[13.493,144.791],[13.509,144.827],[13.534,144.857]],
  [[13.464,144.748],[13.471,144.743],[13.484,144.748],[13.48668,144.75868]],
  [[13.454,144.8],[13.473,144.809],[13.509,144.827]], [[13.464,144.748],[13.459,144.781],[13.454,144.8]],
  [[13.454,144.8],[13.441,144.776],[13.413,144.75],[13.367,144.762],[13.329,144.745],[13.289,144.696]],
  [[30.159,120.051],[30.224,120.118],[30.292,120.167],[30.336,120.216],[30.39,120.277],[30.429,120.336],[30.501,120.566]],
  [[30.322,120.058],[30.282,120.145],[30.252,120.185],[30.196,120.239],[30.122,120.289]],
  [[30.304,120.174],[30.294,120.213],[30.302,120.264],[30.302,120.362],[30.326,120.388]],
  // Use shared nodes at the Manila and Pampanga junctions. The approach to
  // the river at Basa must stay on the axis of the detailed local road.
  [[14.6,121.0],[14.66,121.0],[14.73,120.965],[14.86,120.82],[15.03,120.69],[15.135,120.617],[15.16,120.604],[15.187,120.599],[15.49,120.59],[15.98,120.57],[16.23,120.49],[16.42,120.356],[16.61,120.333]],
  [[15.187,120.599],[15.173,120.561],[15.142,120.526],[15.04,120.47],[14.87,120.46],[14.854,120.452],[14.844,120.435],[14.83,120.3]],
  [[14.5, 121.03], [14.33, 121.07], [14.2, 121.15], [13.95, 121.16], [13.78, 121.06]], [[14.6, 121.0], [14.55, 121.02], [14.5, 121.03]],
  [[23.1, 113.35], [22.95, 113.68], [22.75, 113.8], [22.6, 113.88], [22.56, 113.95], [22.53, 114.11]], [[23.12, 113.3], [22.85, 113.385], [22.52, 113.4], [22.28, 113.55]], [[23.37,116.69],[23.427,116.602],[23.434,116.54],[23.39,116.45],[23.06,115.65],[22.98,114.9],[22.81,114.42],[22.68,114.3],[22.53,114.11]],
  [[22.28,113.55],[22.18,112.95],[22.02,111.98],[21.76,110.92],[21.515,110.504],[21.42,110.345],[21.31,110.34],[21.13,110.177],[21.01,110.119],[20.86,110.105],[20.656,110.168],[20.35,110.2],[20.27,110.15]], [[22.53, 114.11], [22.45, 114.16], [22.34, 114.17]],
  [[22.277,113.913],[22.289,113.974],[22.327,114.035],[22.345,114.06]], [[22.239,113.585],[22.28,113.55]],
  [[22.56,113.95],[22.522,113.939]], [[22.445,113.972],[22.436,114.094],[22.45,114.16]],
  [[22.85,113.385],[22.853,113.458],[22.82,113.526],[22.79,113.585]], [[22.774,113.657],[22.75,113.8]],
  [[22.445,113.972],[22.345,114.06]], [[22.352,114.082],[22.34,114.17]],
  [[22.52,113.4],[22.641,113.54],[22.648,113.628]], [[22.57,113.84],[22.56,113.95]],
  [[24.49,118.11],[24.487,118.107]], [[24.49,118.03],[24.62,118.013],[24.685,118.123],[24.62,118.26]],
  [[10.327,123.906],[10.275,123.875],[10.257,123.85]], [[10.315,123.988],[10.308,123.96],[10.283,123.936],[10.259,123.946]],
  [[18.3,109.55],[18.35,109.518],[18.411,109.496],[18.46,109.5],[18.522,109.552],[18.56,109.61],[18.64,109.7],[18.605,109.792],[18.54,110.03]],
  [[18.64,109.7],[18.704,109.662],[18.72,109.592],[18.77,109.52],[18.8,109.482],[18.79,109.37],[18.75,109.17],[18.61,109.13],[18.52,109.165],[18.46,109.146],[18.38,109.17]],
  [[20.02, 110.33], [19.6, 110.5], [19.25, 110.46], [18.8, 110.39], [18.54,110.03],[18.435,109.77],[18.3,109.55], [18.291,109.501], [18.3,109.45]], [[20.02, 110.33], [19.75, 109.9], [19.52, 109.58], [19.1, 108.65], [18.5, 108.95], [18.38,109.17], [18.34,109.32], [18.3,109.45]],
  [[25.12, 121.72], [25.05, 121.6], [25.05, 121.52], [25.0, 121.3], [24.8, 120.98], [24.16, 120.68], [23.48, 120.44], [23.0, 120.22], [22.64, 120.33]], [[25.05, 121.6], [24.95, 121.55], [24.68,121.77],[24.19,121.57],[24.0,121.56]],
  [[16.46, 107.59], [16.2,107.94], [16.06, 108.21], [15.57, 108.47], [15.12, 108.8], [13.78, 109.22], [12.47,109.103],[12.25,109.19], [11.57, 108.99]], [[24.49, 118.11], [24.62,118.26], [24.9, 118.6], [25.45, 119.0]], [[24.49,118.03],[24.516,117.871],[24.456,117.712],[23.8,117],[23.39,116.45]],
];
export const BRIDGES = [
  [[22.277,113.913],[22.283,113.78],[22.24,113.66],[22.239,113.585]], [[22.522,113.939],[22.445,113.972]], [[22.79,113.585],[22.774,113.657]], [[22.345, 114.06], [22.352, 114.082]],
  [[24.487,118.107],[24.49,118.03]], [[10.275,123.875],[10.283,123.936]], [[22.648,113.628],[22.57,113.84]],
];

// The low country by place, from knowledge: [lat, lon, reach km, share of it worked, share of its coast in ponds,
// share of its sheltered coast in mangrove]. The first that holds wins; they fade into the default at their edges.
const COUNTRY = [
  [30.32, 120.24, 65, .84, .25, .05], [30.52, 120.8, 56, .72, .47, .07],
  [22.32, 114.15, 26, .06, .05, .1], [22.2, 113.55, 9, .1, .1, .2], [24.48, 118.1, 9, .15, .1, .1],
  [15.3, 120.72, 62, .95, .75, .25], [16.95, 121.75, 75, .85, 0, 0], [17.6, 120.45, 60, .7, .1, 0], [14.05, 121.2, 55, .72, .15, .05], [13.5, 123.4, 80, .6, .1, .1],
  [10.6, 122.9, 120, .78, .3, .1], [10.4, 123.9, 60, .5, .1, .1], [7.5, 125.3, 260, .5, .05, .1], [9.9, 118.6, 230, .2, .02, .5], [12.9, 121.1, 90, .4, .05, .15], [13.5, 144.8, 60, .1, 0, .05],
  [23.5, 120.3, 150, .92, .7, .1], [24.9, 121.3, 70, .7, .1, 0], [23.6, 121.4, 130, .3, .02, 0], [22.8, 113.4, 120, .8, .7, .1], [21.2, 110.3, 130, .82, .55, .35], [19.85, 110.4, 75, .7, .5, .45],
  [18.9, 109.6, 110, .32, .2, .1], [21.6, 108.6, 130, .6, .4, .4], [20.7, 106.3, 170, .96, .5, .3], [23.5, 116.7, 90, .78, .55, .1], [24.7, 118.3, 130, .55, .4, .1], [16.3, 107.9, 160, .62, .35, .05],
  [13.2, 109.1, 190, .5, .25, .05], [10.2, 105.8, 260, .97, .6, .5], [5.2, 115.5, 320, .22, .05, .45], [21.0, 112.2, 100, .7, .45, .15],
];
function countryOf(lat, lon) {
  let worked = .5, ponds = .1, mangrove = .1, left = 1;
  for (const [la, lo, km, w, p, g] of COUNTRY) {
    if (Math.abs(lat - la) * KM > 1.6 * km) continue;
    const k = left * (1 - smooth(.75 * km, 1.5 * km, apart(lat, lon, la, lo)));
    if (k <= 0) continue;
    worked += (w - worked) * k; ponds += (p - ponds) * k; mangrove += (g - mangrove) * k; left *= 1 - k;
    if (left < .02) break;
  }
  return {worked, ponds, mangrove};
}

// Every built-up place with its footprint: the table's, then Natural Earth's places the table does not cover, each a
// circle sized by its people. [lat, lon, half-length, half-breadth, cos and sin of its bearing, weight, kind]
let built = null, cells = null;
const CELL = .5;
function settlements() {
  if (built) return built;
  built = CITIES.map(([name, lat, lon, a, b, bearing, kind]) => ({name, lat, lon, a, b, c: Math.cos(bearing * RAD), s: Math.sin(bearing * RAD), weight: 1, kind: kind || 'city'}));
  for (const [name, lat, lon, people] of PLACES) {
    if (built.some(c => apart(lat, lon, c.lat, c.lon) < Math.max(12, 1.1 * c.a))) continue;
    const r = Math.min(16, 2.1 * (people / 1e5) ** .6);
    built.push({name, lat, lon, a: r, b: r, c: 1, s: 0, weight: Math.min(1, .55 + .2 * Math.log10(people / 4e4)), kind: 'town'});
  }
  cells = new Map();
  built.forEach((c, i) => {
    const reach = 1.5 * c.a / KM, wide = reach / Math.cos(c.lat * RAD);
    for (let y = Math.floor((c.lat - reach) / CELL); y <= Math.floor((c.lat + reach) / CELL); y++) for (let x = Math.floor((c.lon - wide) / CELL); x <= Math.floor((c.lon + wide) / CELL); x++) {
      const key = y * 1000 + x; if (!cells.has(key)) cells.set(key, []); cells.get(key).push(i);
    }
  });
  return built;
}
export const places = () => settlements().map(c => ({name: c.name, lat: c.lat, lon: c.lon, a: c.a, b: c.b, kind: c.kind}));
const NOWHERE = Object.freeze({urban: 0, core: 0, name: null, kind: null});
// How built-up a place is (0 open country, 1 the solid city), which settlement it belongs to, and how far into a
// high-rise core it is (0 none, 1 its middle).
export function urbanAt(lat, lon) {
  const all = settlements(), near = cells.get(Math.floor(lat / CELL) * 1000 + Math.floor(lon / CELL));
  let urban = 0, name = null, kind = null;
  if (!near) return NOWHERE;
  for (const i of near) {
    const c = all[i], n = (lat - c.lat) * KM, e = (lon - c.lon) * KM * Math.cos(c.lat * RAD);
    const along = (n * c.c + e * c.s) / c.a, across = (e * c.c - n * c.s) / c.b, d = Math.hypot(along, across);
    const u = c.weight * (1 - smooth(.55, 1.25, d));
    if (u > urban) { urban = u; name = c.name; kind = c.kind; }
  }
  let core = 0;
  if (urban > .3) for (const [la, lo, km] of CORES) { if (Math.abs(lat - la) > .05) continue; core = Math.max(core, 1 - smooth(.25, 1, apart(lat, lon, la, lo) / (km / 2))); }
  return {urban, core, name, kind};
}

// THE REGIONAL RULE. What stands at a place of the theatre, for anything that draws it or builds beside it:
//   land      is it land on the region's coast (lakes are water)
//   height    metres above the sea (heightAt)
//   urban     0..1 how built-up; `city` the settlement's name, `cityKind` 'city', 'town' or 'scene'; core 0..1 high-rise
//   worked    0..1 share of the open ground that is fields (the rest forest and scrub): by place, less with height
//   forest    0..1 = 1 - worked off the built-up ground
//   ponds     0..1 share of low coastal ground in aquaculture ponds;  mangrove  0..1 share of sheltered shore in mangrove
//   kind      the one word for it: 'sea', 'city', 'town', 'paddy', 'fields', 'forest', 'upland' (above 900 m)
export function regionAt(lat, lon) {
  const land = landAt(lat, lon), height = land ? heightAt(lat, lon) : 0, u = urbanAt(lat, lon), c = countryOf(lat, lon);
  const worked = c.worked * (1 - smooth(140, 620, height)), low = 1 - smooth(8, 40, height);
  const kind = !land ? 'sea' : u.urban > .6 ? 'city' : u.urban > .3 ? 'town' : height > 900 ? 'upland' : worked > .8 ? 'paddy' : worked > .45 ? 'fields' : 'forest';
  return {land, height, urban: land ? u.urban : 0, core: land ? u.core : 0, city: u.name, cityKind: u.kind, worked, forest: 1 - worked, ponds: c.ponds * low, mangrove: c.mangrove * low, kind};
}
// The same without the coast (which a picture reads from its own chart): [height, urban, core, worked, ponds, mangrove].
export function regionFields(lat, lon) {
  const height = heightAt(lat, lon), u = urbanAt(lat, lon), c = countryOf(lat, lon);
  return [height, u.urban, u.core, c.worked * (1 - smooth(140, 620, height)), c.ponds, c.mangrove];
}
// The share of the low ground round a place that is worked fields (kept for what read it before the region had a rule).
export const countryAt = (lat, lon) => countryOf(lat, lon).worked;
// (and all three shares of it: worked, ponds, mangrove)
export const countryShares = countryOf;
export const _test = {grid, countryOf, COUNTRY, TOP};

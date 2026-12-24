// CPU evidence calculation from sensor-view.js (4242bba). Texture allocation is omitted.
// All cloud thresholds, tile seeds, winds, five-point probes and detector rules are retained.
import {cloudFraction} from './weather-field.js';
import {frameFor, toLocal, METRES_PER_DEGREE} from './world-frame.js';
import {truthAt} from './tracks.js';
import {isRadar} from './sensors.js';
const CLOUD_ALT = 1700, TILE = 512;                     // (the deck's height is sensor-atmosphere.js's ALT: the same number)
// the cloud tile at three sizes, each turned: [metres across, cos and sin of its turn, share]
const CLOUD_LAYERS = [[5200, .956, .292, .4], [8300, .616, .788, .33], [37000, .423, -.906, .27]];
const COVER_STEP = 16000, COVER_NODES = 12, COVER_SECONDS = 120;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));
let cloudTile;
function clouds() {
  if (cloudTile) return cloudTile;
  let s = 20261215;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const field = new Float32Array(TILE * TILE);
  for (let o = 0; o < 6; o++) {
    const n = 4 << o, grid = Float32Array.from({length: n * n}, rnd), amp = .55 ** o;
    // Both axes share the same wrapped grid. Reuse the interpolation
    // weights along each row and column when opening the first sensor.
    const cell = new Uint16Array(TILE), weight = new Float64Array(TILE);
    for (let x = 0; x < TILE; x++) {
      const u = x / TILE * n;
      cell[x] = Math.floor(u);
      const f = u - cell[x];
      weight[x] = f * f * (3 - 2 * f);
    }
    for (let y = 0; y < TILE; y++) {
      const row = cell[y] * n, next = (cell[y] + 1) % n * n, b = weight[y];
      for (let x = 0; x < TILE; x++) {
        const i = cell[x], j = (i + 1) % n, a = weight[x];
        field[y * TILE + x] += amp * ((1 - b) * ((1 - a) * grid[row + i] + a * grid[row + j]) + b * ((1 - a) * grid[next + i] + a * grid[next + j]));
      }
    }
  }
  let lo = Infinity, hi = -Infinity;
  for (const v of field) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < field.length; i++) { field[i] = (field[i] - lo) / (hi - lo); }
  // the sizes are unrelated at any one place: pair each value with others from far across the tile
  const sorted = new Float32Array(field.length), W = CLOUD_LAYERS.map(l => l[3]);
  for (let i = 0; i < field.length; i++) sorted[i] = W[0] * field[i] + W[1] * field[(i * 7919 + 104729) % field.length] + W[2] * field[(i * 15485863 + 49979687) % field.length];
  sorted.sort();
  const read = (u, v) => {
    const x = ((u % 1) + 1) % 1 * TILE, y = ((v % 1) + 1) % 1 * TILE, i = Math.floor(x) % TILE, j = Math.floor(y) % TILE, a = x - Math.floor(x), b = y - Math.floor(y);
    const at = (p, q) => field[(q % TILE) * TILE + (p % TILE)];
    return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
  };
  const threshold = cover => cover < .012 ? 2 : sorted[Math.min(sorted.length - 1, Math.floor((1 - unit(cover)) * sorted.length))] ?? 2;
  // cloud at a point of the frame: x east, z south in metres, with the drift of the moment
  const sample = (x, z, d) => CLOUD_LAYERS.reduce((sum, [size, c, sn, share], i) => sum + share * read((c * x + sn * z) / size + d[i][0], (-sn * x + c * z) / size + d[i][1]), 0);
  return cloudTile = {sample, threshold};
}
function pose(look) {
  if (isRadar(look.mode)) return {azimuth: 0, elevation: 90, plan: true, lean: 0, bearing: 0,
    track: !look.orbital && Number.isFinite(look.radarTrack) ? look.radarTrack : 0};
  if (look.orbital) return {azimuth: 0, elevation: 90, plan: true, lean: 1 / Math.tan(Math.max(20, look.elevation) * RAD), bearing: look.azimuth};
  return {azimuth: look.azimuth, elevation: Math.max(4, look.elevation), plan: false, lean: 0, bearing: look.azimuth};
}
function windowOf(crop) {
  const whole = crop.part || crop, w = Math.min(4, 3 * whole.width / whole.height), h = Math.min(3, 4 * whole.height / whole.width), z = crop.zoom;
  const x = 2 * z - w * (.5 + (crop.x || 0)), y = 1.5 * z - h * (.5 + (crop.y || 0));
  if (!crop.part) return {full: [4 * z, 3 * z], x, y, w, h};
  const {u0, v0, u1, v1} = crop.part;
  return {full: [4 * z, 3 * z], x: x + u0 * w, y: y + v0 * h, w: (u1 - u0) * w, h: (v1 - v0) * h};
}
export function groundScale(extent, crop) {
  return extent * windowOf(crop).w / (4 * crop.zoom) / crop.width;
}
// The crop a view asks for in a picture of this size.
const cropOf = (view, size) => ({zoom: view.zoom, x: view.cropX || 0, y: view.cropY || 0, width: size.width, height: size.height, part: view.part || null});
export function fieldOf(extent, crop) { return groundScale(extent, crop) * crop.width; }
function coverField(world, frame, centre, t, fixed) {
  if (fixed != null) return {key: 'fixed/' + fixed, values: new Float32Array(COVER_NODES * COVER_NODES).fill(fixed), n: COVER_NODES, box: [-1e7, -1e7, 2e7, 2e7], at: () => fixed};
  const hours = Math.floor(t / COVER_SECONDS) * COVER_SECONDS / 3600, n = COVER_NODES, half = (n - 1) / 2;
  const i0 = Math.round(centre.x / COVER_STEP - half), j0 = Math.round(centre.z / COVER_STEP - half), values = new Float32Array(n * n);
  // a frame is small beside the weather: degrees from metres is enough
  const east = 1 / (METRES_PER_DEGREE * Math.cos(frame.lat * RAD)), north = 1 / METRES_PER_DEGREE;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++)
    values[j * n + i] = cloudFraction(world.weather, frame.lat - (j0 + j) * COVER_STEP * north, frame.lon + (i0 + i) * COVER_STEP * east, hours);
  const x0 = i0 * COVER_STEP, z0 = j0 * COVER_STEP;
  const at = (x, z) => {
    const u = Math.max(0, Math.min(n - 1.0001, (x - x0) / COVER_STEP)), v = Math.max(0, Math.min(n - 1.0001, (z - z0) / COVER_STEP)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * n + i;
    return (1 - b) * ((1 - a) * values[o] + a * values[o + 1]) + b * ((1 - a) * values[o + n] + a * values[o + n + 1]);
  };
  return {key: [frame.id, i0, j0, hours].join('/'), values, n, box: [x0 - COVER_STEP / 2, z0 - COVER_STEP / 2, n * COVER_STEP, n * COVER_STEP], at};
}

// Drift of the cloud with the wind at cloud level, as offsets into the tile at each of its sizes.
function driftOf(world, frame, t) {
  const f = world.weather.flow, cos = Math.cos(frame.lat * RAD), wrap = v => ((v % 1) + 1) % 1;
  const x = -f.u * METRES_PER_DEGREE * cos / 3600 * t, z = f.v * METRES_PER_DEGREE / 3600 * t;        // metres the pattern has moved
  return CLOUD_LAYERS.map(([size, c, sn]) => [wrap((c * x + sn * z) / size), wrap((-sn * x + c * z) / size)]);
}
// How large the dazzled part of a detector is in a picture, in its pixels. The laser blinds a part of the
// frame the sensor collects, and that is a patch of ground: looking closer on the console, or magnifying a
// part of the exposure on the desk, shows the same patch larger. `view.detector` is the width in metres of the
// frame being collected when the picture is the console's (which may be showing more or less than that frame);
// a recorded picture is the frame itself. (Exposures recorded magnified, before the sensor collected the whole
// site, had a bloom that grew with the square root of the magnification: they keep it.)
function dazzleRadius(view, extent, crop) {
  const whole = crop.part || crop, shape = Math.hypot(1, whole.height / whole.width), reach = .16 + .5 * view.dazzle, metres = groundScale(extent, crop);
  if (view.detector) return reach * view.detector * shape / metres;
  return reach * fieldOf(extent, {zoom: crop.zoom, width: whole.width, height: whole.height}) * shape * Math.min(2.2, Math.sqrt(Math.max(1, crop.zoom))) / metres;
}
// The share of a requirement's evidence that a view actually shows: in frame, clear of cloud, outside the
// dazzled part of the detector. `evidence` is the scene's anchors [{x, z, r}] in metres about the
// requirement's target; four points round each are tried with its centre. It is frozen with the image.
// A frame that shows none of it is a picture of something else, or of the sea. Nothing here needs a
// renderer: it is the arithmetic of where the frame lies, and the same cloud the picture draws.

// PerspectiveCamera ground-plane projection expressed in the right, up, and
// forward axes of the original lens. Plan images have no lean at ground level.
export function groundProjector(view, crop, aim) {
  const p = pose(view), a = p.azimuth * RAD, e = p.elevation * RAD;
  const track = (p.track || 0) * RAD, c = Math.cos(track), s = Math.sin(track);
  const d = view.extent * 30, scale = groundScale(view.extent, crop);
  return (x, z) => {
    x -= aim.x; z -= aim.z;
    const along = x * Math.sin(a) - z * Math.cos(a);
    const factor = (p.plan ? 1 : d / (d - along * Math.cos(e))) / scale;
    const right = p.plan ? x * c + z * s : -x * Math.cos(a) - z * Math.sin(a);
    const up = p.plan ? x * s - z * c : -along * Math.sin(e);
    return {x: .5 + right * factor / crop.width, y: .5 - up * factor / crop.height};
  };
}
export function evidenceShown(world, view, t, size, pir, evidence, frame = frameFor(world, view.at)) {
  // (the evidence of a subject under way is where the subject truly is at that moment, not where it is thought to be)
  const aim = toLocal(frame, view.at), site = toLocal(frame, truthAt(world, pir, t)), radar = isRadar(view.mode), w = size.width, h = size.height;
  const crop = cropOf(view, size), screen = groundProjector(view, crop, aim);
  const a = view.azimuth * RAD, slope = CLOUD_ALT / Math.tan(Math.max(4, view.elevation) * RAD);
  const laser = view.flare ? toLocal(frame, view.flare) : aim, centre = screen(laser.x, laser.z), blind = view.dazzle > 0 ? dazzleRadius(view, view.extent, crop) * .62 : 0;
  const tile = clouds(), d = driftOf(world, frame, t), sky = radar ? null : coverField(world, frame, aim, t, view.cover);
  let seen = 0, total = 0;
  for (const anchor of evidence) for (const [ox, oz] of [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]]) {
    const x = site.x + anchor.x + ox * anchor.r, z = site.z + anchor.z + oz * anchor.r, p = screen(x, z);
    total++;
    if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) continue;
    if (blind && Math.hypot((p.x - centre.x) * w, (p.y - centre.y) * h) < blind) continue;
    if (sky) {
      // the line of sight crosses the cloud deck toward the collector
      const cx = x + Math.sin(a) * slope, cz = z - Math.cos(a) * slope;
      if (tile.sample(cx, cz, d) > tile.threshold(sky.at(cx, cz)) + .01) continue;
    }
    seen++;
  }
  return total ? seen / total : 0;
}

// Parameters for the native sensor material, expressed in the same east/south
// axes used above. The texture coordinates include wind advection and the
// displacement towards the observer at the deck altitude. The thresholds at
// the optical axis are exact. The gradient approximates the regional cover
// variation over the rest of the picture. Scoring always uses the full field.
let previousDeck;
export function deckUniforms(world,view,t) {
  if (isRadar(view.mode)) return null;
  const frame=frameFor(world,view.at), aim=toLocal(frame,view.at);
  const a=view.azimuth*RAD, slope=CLOUD_ALT/Math.tan(Math.max(4,view.elevation)*RAD);
  const x=aim.x+Math.sin(a)*slope, z=aim.z-Math.cos(a)*slope;
  const half=(COVER_NODES-1)*.5;
  const key=[frame.id,Math.round(aim.x/COVER_STEP-half),Math.round(aim.z/COVER_STEP-half),
    Math.floor(t/COVER_SECONDS),view.cover].join('/');
  if (world!==previousDeck?.world || key!==previousDeck.key)
    previousDeck={world,key,sky:coverField(world,frame,aim,t,view.cover)};
  const sky=previousDeck.sky, tile=clouds();
  const edge=(cx,cz)=>tile.threshold(sky.at(cx,cz));
  const threshold=edge(x,z), h=600;
  const gradient=(u,v)=>Math.max(-.00002,Math.min(.00002,(u-v)/(2*h)));
  const dx=threshold>1?0:gradient(edge(x+h,z),edge(x-h,z));
  const dz=threshold>1?0:gradient(edge(x,z+h),edge(x,z-h));
  const f=world.weather.flow, k=t*METRES_PER_DEGREE/3600;
  return {x:x-f.u*k*Math.cos(frame.lat*RAD),z:z+f.v*k,threshold,dx,dz};
}

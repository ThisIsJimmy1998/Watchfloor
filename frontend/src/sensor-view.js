// The sensor's picture: one continuous world seen from where the collector really is, under the sun and
// cloud of that moment, at the sharpness its sensor delivers from that range.
//
// The world is the sea and the country of the map (world-ground.js) with every requirement's target scene
// standing in it at its own latitude and longitude. The picture is of whatever point the sensor is aimed at:
// open sea, a coast, or a target. A camera looks along its line of sight; an imaging radar maps the ground in
// range and cross-range, so its picture is a plan view lit from the radar's direction. Dazzle, jamming and
// cloud are in the picture, not in a dice roll.
//
// A view is described by
//   at            {lat, lon} the point of the ground at the centre of the sensor's field
//   mode, orbital, azimuth, elevation, slantKm, gsd      the look at that point (sensor-aim.js, the rules)
//   extent, zoom  the camera: a 4:3 frame `extent` metres wide, magnified `zoom` times
//   scenes        [{pir, ccd}] the requirements of the exercise and which face each shows this sensor now
//                 (a requirement whose subject is under way stands where it truly is at the time of the picture,
//                 and the merchant ships and fishing boats of the exercise are where they are: tracks.js)
//   frameId       optional: the frame an exposure was drawn in, to draw it again in the same one
//   dazzle, jam, dark, flare ({lat, lon} where a dazzling laser sits in the picture)
//   cover         optional: one share of sky covered for the whole picture, in place of the theatre's weather (tests, tools)
//   part          optional: draw only a region of that picture, {u0, v0, u1, v1, width, height} (see windowOf)
//   detector      optional: metres across the frame the sensor is collecting, when the picture shows more or less than it (dazzleRadius)
import {drawnBase} from './field-anchors.js';
import {unrealCamera} from './unreal-camera.js';
import {createCities, cityBuild} from './city-build.js';
import {planObservation, gazeObservation, localObservation} from './observed.js';
import {regionalWood} from './regional-wood.js';
import {sceneryBlocks} from './sensor-blocks.js';
import {setCurve, followCurve} from './earth-curve.js';
import * as THREE from 'three';
import {buildTargetScene, placeOf} from './target-scenes.js';
import {setMode, setLook, ship} from './target-models.js';
import {km} from './geo.js';
import {isRadar} from './sensors.js';
import {setCanopyWind} from './tree-wind.js';
import {setNightLight, nightLight} from './night-light.js';
import {cloudFraction} from './weather-field.js';
import {frameFor, frameById, toLocal, METRES_PER_DEGREE} from './world-frame.js';
import {standsAt, groundFrame} from './registration.js';
import {truthAt, trafficNear, movingPart, afloat} from './tracks.js';
import {hullReflections} from './hull-reflection.js';
import {setWakeClock, seaTiles} from './target-water.js';
import {wakeClock} from './water-foam.js';
import {createWorldGround, mainlandOf} from './world-ground.js';
import {conditions, tideAt} from './weather-visuals.js';
import {createAtmosphere} from './sensor-atmosphere.js';
import {createHorizon, gazeOf, touching, solid, drop, groundRange, reachFrom, EARTH} from './sensor-horizon.js';
import {buildBaseScene} from './scenes-blue.js';
import {createFilm} from './sensor-film.js';
import {setDetail} from './surface-material.js';
import {lightOn, airToward, setSky, releaseSky, HAZE_TAKEN} from './sky-model.js';
import {addShade, addStandShade, resetShade} from './aircraft-shade.js';
import {trafficAircraft} from './traffic-aircraft.js';
import {redAircraft} from './red-aircraft.js';
import {blueAircraft, crewMesh} from './blue-aircraft.js';

const CLOUD_ALT = 1700, TILE = 512;                     // (the deck's height is sensor-atmosphere.js's ALT: the same number)
// the cloud tile at three sizes, each turned: [metres across, cos and sin of its turn, share]
const CLOUD_LAYERS = [[5200, .956, .292, .4], [8300, .616, .788, .33], [37000, .423, -.906, .27]];
const NEIGHBOUR_KM = 70;                 // scenes this near the aim stand in the picture
const GAZE_KM = 110;                     // and, in a free look, scenes this near the aircraft
const KEEP = 5;                          // built scenes kept when they are out of the neighbourhood
const SHADOWS_TO = 3600, SHADOWS_FADE = 2400;   // metres of ground across which cast shadows are still worth a shadow map
const COVER_STEP = 16000, COVER_NODES = 12, COVER_SECONDS = 120;
const TRAFFIC_KEPT = 48;                 // vessels' models kept when they have sailed out of the picture
const RETURNS = 384;                     // radar returns drawn as points in one picture, at most
const RAD = Math.PI / 180;
const TAKEN = new THREE.Vector3(...HAZE_TAKEN), NO_LIGHT = new THREE.Vector3();
const unit = v => Math.max(0, Math.min(1, v));

// Fit the directional shadow map around the strip between eye and aim
// while taxiing. The ground can be hundreds of metres above sea level.
// Use horizontal range for this fit and ease back to the wide camera
// when the pilot looks up or the aircraft starts to climb.
function gazeShadow(free, eye, aim, width, shown = []) {
  const ramp = free.agl != null && free.agl < 35;
  if (!ramp) {
    // A narrow airborne look can place a raised field entirely outside
    // a sea-level shadow map. Sample the receiver, even if the eye is offshore.
    let height = 0;
    for (const {ground, x, z} of shown) {
      height = Math.max(height, ground?.heightAt?.(aim.x - x, aim.z - z) ?? 0);
    }
    return {x:aim.x, z:aim.z, height, radius:width*.75, whole:true};
  }
  const span = Math.hypot(eye.x - aim.x,eye.z - aim.z);
  const ease = v => { const k = unit(v); return k*k*(3-2*k); };
  const local = ease((320-span)/170) * ease((35-free.agl)/18);
  const near = ease((17-free.agl)/12);
  const forward = .5 - .14*near;
  const centre = forward * (1-ease((span-300)/180));
  // Include the portions of the apron under the lens and at the aim.
  // At a level look the horizon anchor can be kilometres away, in
  // which case shadows stay with nearby aircraft.
  const margin = Math.max(14,span*.36*unit(free.fov/85));
  const radius = Math.min(350,Math.max(86,(1-centre)*span+margin));
  return {x:eye.x+centre*(aim.x-eye.x), z:eye.z+centre*(aim.z-eye.z),
    height:free.alt-free.agl, radius, local, whole:true};
}

// The middle of a shadow map laid about a place, moved to the nearest whole texel of a grid that is fixed to the ground.
const UP = new THREE.Vector3(0, 1, 0), across = new THREE.Vector3(), along = new THREE.Vector3();
function shadowFoot(spot, y, dir, texel, out) {
  across.crossVectors(UP, dir).normalize(); along.crossVectors(dir, across);
  out.set(spot.x, y, spot.z);
  const u = out.dot(across), v = out.dot(along);
  return out.addScaledVector(across, Math.round(u / texel) * texel - u).addScaledVector(along, Math.round(v / texel) * texel - v);
}

// Cloud structure: one tile of fine cumulus, five kilometres across. Over a site that was all a picture ever
// saw of it; a swath tens of kilometres wide would show it repeating. So the tile is laid at three sizes, each
// turned from the last and none a multiple of another: cumulus, clumps of cumulus, and banks with clear lanes
// between. No two patches of sky are then the same patch. The threshold that leaves a given share of the sky
// covered is read off the distribution of the three together.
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
  const data = new Uint8Array(TILE * TILE);
  for (let i = 0; i < field.length; i++) { field[i] = (field[i] - lo) / (hi - lo); data[i] = Math.round(field[i] * 255); }
  // the sizes are unrelated at any one place: pair each value with others from far across the tile
  const sorted = new Float32Array(field.length), W = CLOUD_LAYERS.map(l => l[3]);
  for (let i = 0; i < field.length; i++) sorted[i] = W[0] * field[i] + W[1] * field[(i * 7919 + 104729) % field.length] + W[2] * field[(i * 15485863 + 49979687) % field.length];
  sorted.sort();
  const texture = new THREE.DataTexture(data, TILE, TILE, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  const read = (u, v) => {
    const x = ((u % 1) + 1) % 1 * TILE, y = ((v % 1) + 1) % 1 * TILE, i = Math.floor(x) % TILE, j = Math.floor(y) % TILE, a = x - Math.floor(x), b = y - Math.floor(y);
    const at = (p, q) => field[(q % TILE) * TILE + (p % TILE)];
    return (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1));
  };
  const threshold = cover => cover < .012 ? 2 : sorted[Math.min(sorted.length - 1, Math.floor((1 - unit(cover)) * sorted.length))] ?? 2;
  // the same threshold for the shader, by cover
  const steps = 256, lut = new Uint16Array(steps);
  for (let i = 0; i < steps; i++) lut[i] = THREE.DataUtils.toHalfFloat(threshold(i / (steps - 1)));
  const quantile = new THREE.DataTexture(lut, steps, 1, THREE.RedFormat, THREE.HalfFloatType);
  quantile.magFilter = quantile.minFilter = THREE.LinearFilter; quantile.wrapS = quantile.wrapT = THREE.ClampToEdgeWrapping; quantile.needsUpdate = true;
  // cloud at a point of the frame: x east, z south in metres, with the drift of the moment
  const sample = (x, z, d) => CLOUD_LAYERS.reduce((sum, [size, c, sn, share], i) => sum + share * read((c * x + sn * z) / size + d[i][0], (-sn * x + c * z) / size + d[i][1]), 0);
  // (the atmosphere draws the same tile laid out on the world: it reads single values, and fades about the mean)
  const mean = field.reduce((sum, v) => sum + v, 0) / field.length;
  return cloudTile = {texture, quantile, sample, threshold, read, mean};
}

// How a look is presented. A satellite image is delivered rectified: the ground is a north-up
// plan and anything with height leans away from the sensor (relief displacement), so the camera
// stands overhead and the lean is a shear along the line of sight. A radar image is a plan view
// with no lean. Airborne radar is track-up. Orbital radar and older
// exposures without a track stay north-up. Video is oblique from orbit.
function pose(look) {
  if (isRadar(look.mode)) return {azimuth: 0, elevation: 90, plan: true, lean: 0, bearing: 0,
    track: !look.orbital && Number.isFinite(look.radarTrack) ? look.radarTrack : 0};
  if (look.orbital) return {azimuth: 0, elevation: 90, plan: true, lean: 1 / Math.tan(Math.max(20, look.elevation) * RAD), bearing: look.azimuth};
  return {azimuth: look.azimuth, elevation: Math.max(4, look.elevation), plan: false, lean: 0, bearing: look.azimuth};
}
const RANGE = 30, shear = new THREE.Matrix4(), inverse = new THREE.Matrix4(), HERE = {x: 0, z: 0};
// Stand the camera for a look at the point `at` of the ground (metres in the picture's frame).
function place(camera, extent, look, at = HERE) {
  const p = pose(look), a = p.azimuth * RAD, e = p.elevation * RAD, d = extent * RANGE;
  camera.fov = 2 * Math.atan(extent / 2 / (4 / 3) / d) / RAD;
  camera.aspect = 4 / 3; camera.near = d - extent * 6; camera.far = d + extent * 9;
  camera.position.set(at.x + Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, at.z - Math.cos(a) * Math.cos(e) * d);
  // Rotate the projection itself so that cueing, panning, replay crops
  // and ground measurements all use the same axes as the live picture.
  const track = (p.track || 0) * RAD;
  if (p.plan) camera.up.set(Math.sin(track), 0, -Math.cos(track));
  else camera.up.set(0, 1, 0);
  camera.lookAt(at.x, 0, at.z);
  camera.userData.pose = p; camera.userData.at = at;
  camera.updateMatrixWorld();
  project(camera);
}
// Recompute the projection, then lean heights away from the sensor without moving the ground.
function project(camera) {
  camera.updateProjectionMatrix();
  const p = camera.userData.pose;
  if (!p?.lean) return;
  const b = p.bearing * RAD;
  shear.set(1, -p.lean * Math.sin(b), 0, 0, 0, 1, 0, 0, 0, p.lean * Math.cos(b), 1, 0, 0, 0, 0, 1);
  inverse.copy(camera.matrixWorld).invert();
  camera.projectionMatrix.multiply(inverse).multiply(shear).multiply(camera.matrixWorld);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
// The window of the camera's 4:3 frame that a picture shows. A crop is {zoom, x, y, width, height}: the frame
// magnified `zoom` times and trimmed to the picture's shape (x and y, in picture widths and heights, slide it:
// only exposures recorded before the sensor could be steered use them). A crop may also name a `part` of such
// a picture, {u0, v0, u1, v1} as fractions from its top-left with the `width` and `height` of the whole: that
// is how the exploitation desk draws a region of an exposure again without changing what the exposure is.
function windowOf(crop) {
  const whole = crop.part || crop, w = Math.min(4, 3 * whole.width / whole.height), h = Math.min(3, 4 * whole.height / whole.width), z = crop.zoom;
  const x = 2 * z - w * (.5 + (crop.x || 0)), y = 1.5 * z - h * (.5 + (crop.y || 0));
  if (!crop.part) return {full: [4 * z, 3 * z], x, y, w, h};
  const {u0, v0, u1, v1} = crop.part;
  return {full: [4 * z, 3 * z], x: x + u0 * w, y: y + v0 * h, w: (u1 - u0) * w, h: (v1 - v0) * h};
}
function setCrop(camera, crop) {
  if (!crop) camera.clearViewOffset();
  else { const win = windowOf(crop); camera.setViewOffset(win.full[0], win.full[1], win.x, win.y, win.w, win.h); }
  project(camera);
}
// Ground metres per screen pixel across the picture for this crop.
export function groundScale(extent, crop) {
  return extent * windowOf(crop).w / (4 * crop.zoom) / crop.width;
}
// The crop a view asks for in a picture of this size.
const cropOf = (view, size) => ({zoom: view.zoom, x: view.cropX || 0, y: view.cropY || 0, width: size.width, height: size.height, part: view.part || null});
// How many pixels a picture of this size is rendered with. Render no finer than the sensor resolves: detail
// past the ground sample distance is not there. A camera's picture is sampled a little finer than its nominal
// figure, as a real focal plane is. And no coarser either: wherever the screen's pixels are larger than the
// sensor's samples the picture is rendered pixel for pixel, so nothing is softer than the sensor makes it.
// `k` is how many screen pixels one rendered sample spans; `draft` (0 to 1) thins a picture on the move.
export function sampling(view, size, draft = 1) {
  const metres = groundScale(view.extent, cropOf(view, size));
  const k = Math.max(1, view.gsd / metres / (isRadar(view.mode) ? 1 : 1.15)) / (unit(draft) || 1);
  return {k, metres, width: Math.max(48, Math.round(size.width / k)), height: Math.max(36, Math.round(size.height / k))};
}

// FIELD is a non-recordable view for aircraft without an optical sensor.
// The placeholder lens controls zoom stops only. Applying its IFOV to a
// live preview as well as the GPU draft scale shrank a 24L view to 288 px.
export function freeSampling(view,width,height,draft=1) {
  const free=view.free, quality=unit(draft)||1;
  const field=view.fieldOnly && !view.orbital && view.mode==='EO';
  const lens=field ? 1 : Math.max(1,(free.ifov || 0)/(free.fov*RAD/width));
  const longest=Math.max(width,height);
  const full=field ? Math.min(1,1920/longest,Math.sqrt(2050000/(width*height))) : 1/lens;
  const scale=field ? Math.min(full,Math.max(960/longest,quality)) : full*quality;
  return {lens,full,rw:Math.max(64,Math.round(width*scale)),rh:Math.max(48,Math.round(height*scale))};
}
// The magnification that shows `field` metres of ground across a picture of this shape, and back.
export function zoomFor(extent, field, size) { return extent * Math.min(4, 3 * size.width / size.height) / (4 * field); }
export function fieldOf(extent, crop) { return groundScale(extent, crop) * crop.width; }

// The ground point under a screen position of a saved image, for the measuring tool, in metres east and
// south of the requirement's target. (u, v) are fractions of the image from its top-left corner. `meta` is
// the exposure's record: its look, the frame it was taken in and, since the sensor can be steered, the point
// it was aimed at (`aim`, metres from the target; older records were always aimed at the target).
export function groundPoint(meta, u, v) {
  const camera = new THREE.PerspectiveCamera();
  place(camera, meta.extent, meta, meta.aim || HERE);
  setCrop(camera, meta.crop);
  const near = new THREE.Vector3(u * 2 - 1, 1 - v * 2, -1).unproject(camera), far = new THREE.Vector3(u * 2 - 1, 1 - v * 2, 1).unproject(camera);
  const k = near.y / (near.y - far.y);
  return {x: near.x + (far.x - near.x) * k, z: near.z + (far.z - near.z) * k};
}

// And back: where a ground point of that record (metres east and south of the requirement's target) falls in
// the image, as fractions from its top-left corner. For drawing a mark on an exposure, or a cue on the console.
export function screenPoint(meta, x, z) {
  const camera = new THREE.PerspectiveCamera();
  place(camera, meta.extent, meta, meta.aim || HERE);
  setCrop(camera, meta.crop);
  const p = new THREE.Vector3(x, 0, z).project(camera);
  return {u: (p.x + 1) / 2, v: (1 - p.y) / 2};
}

// The same for many points of one picture: a function from ground metres to image fractions.
export function projectorOf(meta) {
  const camera = new THREE.PerspectiveCamera(), p = new THREE.Vector3();
  place(camera, meta.extent, meta, meta.aim || HERE);
  setCrop(camera, meta.crop);
  return (x, z) => { p.set(x, 0, z).project(camera); return {u: (p.x + 1) / 2, v: (1 - p.y) / 2, ahead: p.z < 1}; };
}

let noiseTile;
function noise() {
  if (noiseTile) return noiseTile;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d'), img = ctx.createImageData(256, 256);
  let s = 77;
  for (let i = 0; i < img.data.length; i += 4) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const v = s >>> 24; img.data.set([v, v, v, 255], i); }
  ctx.putImageData(img, 0, 0);
  return noiseTile = c;
}

// The share of the sky covered at each node of a fixed lattice of the frame, from the theatre's weather. The
// lattice does not move with the aim, so the cloud over a place is the same cloud however the sensor came to it.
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
const probe = new THREE.PerspectiveCamera(), probed = new THREE.Vector3();
export function evidenceShown(world, view, t, size, pir, evidence, frame = frameFor(world, view.at)) {
  // (the evidence of a subject under way is where the subject truly is at that moment, not where it is thought to be)
  const aim = toLocal(frame, view.at), site = toLocal(frame, truthAt(world, pir, t)), radar = isRadar(view.mode), w = size.width, h = size.height;
  place(probe, view.extent, view, aim);
  const crop = cropOf(view, size);
  setCrop(probe, crop);
  const screen = (x, z) => { probed.set(x, 0, z).project(probe); return {x: (probed.x + 1) / 2, y: (1 - probed.y) / 2}; };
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

// Two requirements can be about one place (target-scenes.js PLACES): the two ends of Fiery Cross, two corners of
// Scarborough Shoal. Each scene can lay the whole place, and in the world the place must be laid once. So one
// requirement of the place is its host for the whole exercise and its scene is built whole; the others are
// built `shared`, with only what is their own, and stand on the host's ground, in its water, under its chart.
// The host is fixed by the exercise alone (the requirement whose key sorts first), so the same scene draws the
// place however the sensor came to it, and neither rewinding nor camouflage over one of them changes which.
export function placeHost(world, pir) {
  const place = placeOf(pir.key);
  if (!place) return pir;
  return world.pirs.filter(p => placeOf(p.key) === place).sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : a.id < b.id ? -1 : 1)[0] || pir;
}
// The scenes that stand in the world for a view, each with the face it shows this sensor and whether it is
// built on another's ground: those near the aim, and with any of them every other scene of its place, so that
// a place is never half there.
export function standing(world, view, t = null) {
  const where = pir => t == null ? pir : truthAt(world, pir, t);
  // (a free look from an aircraft also has what stands round the aircraft itself: it can turn to it)
  // (a requirement in two parts stands as two scenes: its site, and after it what has left the site, where that
  // truly is; a moving part with nothing in it, or still in harbour, has no scene of its own)
  const all = (view.scenes || []).flatMap(x => { const m = movingPart(world, x.pir); return m ? [x, {pir: m, ccd: false}] : [x]; }).filter(x => afloat(world, x.pir, t)), near = all.filter(x => km(where(x.pir), view.at) <= NEIGHBOUR_KM || view.free && km(where(x.pir), view.free) <= GAZE_KM), places = new Set(near.map(x => placeOf(x.pir.key)).filter(Boolean));
  const out = all.filter(x => near.includes(x) || places.has(placeOf(x.pir.key))).map(x => ({pir: x.pir, ccd: !!x.ccd, shared: placeHost(world, x.pir).id !== x.pir.id}));
  // a guest never stands without its host, even when the caller did not list it
  for (const x of [...out]) { const host = placeHost(world, x.pir); if (x.shared && !out.some(y => y.pir.id === host.id)) out.push({pir: host, ccd: false, shared: false}); }
  return out;
}

// One live renderer per watch. Returning from the map should not rebuild
// the airfield, its materials and a WebGL context on every single click.
export function cameraCache(create = createSensorView, idle = 45000) {
  let cached, owner, timer;
  function clear() {
    clearTimeout(timer);
    cached?.dispose();
    cached = owner = null;
  }
  function get(world) {
    clearTimeout(timer);
    // Checkpoint replies include a new JSON copy of the same exercise.
    // Its ID also governs save compatibility and globe replacement.
    const exercise = world.id || world;
    if (cached && (owner !== exercise || cached.context().isContextLost())) clear();
    owner = exercise;
    return cached ??= create(world);
  }
  function park() {
    clearTimeout(timer);
    cached?.suspend();
    timer = setTimeout(clear,idle);
  }
  // The camera is parked before loading a save. WebKit can count even
  // explicitly lost contexts against its limit on a rapid series of loads.
  // Keep the parked renderer's expiry and world identity check intact.
  function reset() {
    if (cached?.context().isContextLost()) clear();
    else cached?.reset();
  }
  return {get, park, reset, clear};
}

// Transparent water overlays change colour, never surface range. A
// solid override material would turn the entire wake into a grey plate
// in thermal imagery and an angular patch of different water in EO.
const WATER_OVERLAY=1;
function waterOverlay(object) {
  if (object.userData.wake || object.name==='hull reflections') object.layers.set(WATER_OVERLAY);
}

function createSurfaceFleet(world, scene) {
  let stamp = 0;
  // ---- the patrols, merchant ships and fishing boats of the exercise that are near enough to be in the picture: each
  // where it is at this moment, on its course, with the wake of its speed. A model is made when its vessel
  // first comes near and kept a while after it has gone.
  const fleet = new Map(), surfaceShips = new THREE.Group();
  scene.add(surfaceShips);
  let reflectFleet = null, reflection = null, fleetChanged = false;
  function clearReflection() {
    if (!reflection) return;
    surfaceShips.remove(reflection);
    reflection.geometry.dispose();  // also releases the profile atlas
    reflection = reflectFleet = null;
    fleetChanged = true;  // Rebuild the atlas on return from a suspended sensor.
  }
  function scrap(entry) {
    surfaceShips.remove(entry.group);
    fleetChanged = true;
    entry.group.traverse(o => { if (o.name === 'wake') { o.geometry.dispose(); o.material.dispose(); } });
  }
  function sail(view, t, frame) {
    // how far from the aim the picture can reach: a plan view its own frame, a shallow look well beyond it
    const plan = isRadar(view.mode) || view.orbital, reach = Math.min(170, view.extent / 1000 * (plan ? .66 : 2.2) + 5);
    for (const entry of fleet.values()) entry.group.visible = false;
    const ships = trafficNear(world,t,view.at,reach);
    if (view.redShips) ships.push(...view.redShips);
    setWakeClock(t);
    for (const v of ships) {
      // The patrols turn smoothly. Quantise their wake alone so a small
      // course change does not allocate a new mesh every frame.
      const speed = v.side==='red' ? Math.round(v.kn / 2)*2 : v.kn;
      const key = v.kind + '/' + speed.toFixed(1);
      let entry = fleet.get(v.id);
      if (!entry || entry.key !== key) {
        if (entry) scrap(entry);
        const group = ship(v.kind, 0, 0, 0, {speed: speed > .5 ? speed : 0, L: v.L, tint: v.tint, size: v.size});
        group.userData.traffic = v.id;
        group.traverse(waterOverlay);
        surfaceShips.add(group);
        fleetChanged = true;
        fleet.set(v.id, entry = {key, group});
      }
      const at = toLocal(frame, v);
      entry.group.position.set(at.x, 0, at.z); entry.group.rotation.y = (90 - v.course) * RAD; entry.group.visible = true; entry.used = ++stamp;
    }
    if (fleet.size > TRAFFIC_KEPT) for (const [id, entry] of [...fleet].filter(([, e]) => !e.group.visible).sort((a, b) => a[1].used - b[1].used).slice(0, fleet.size - TRAFFIC_KEPT)) { scrap(entry); fleet.delete(id); }
    if (fleetChanged && view.mode==='EO' && ships.length) {
      clearReflection();
      reflectFleet = hullReflections(surfaceShips,seaTiles().grain,wakeClock);
      if (reflectFleet) {
        reflection=surfaceShips.children.at(-1);
        waterOverlay(reflection);
      }
      fleetChanged=false;
    }
    if (reflection) {
      reflection.visible=view.mode==='EO' && ships.length>0;
      if (reflection.visible) reflectFleet();
    }
  }
  // ---- radar returns. A hull is a strong reflector: in a field so wide that it is smaller than the radar's
  // sample it is still a bright return, a point whose size says something of the ship's and nothing of its
  // shape. As the field is narrowed and the hull comes to cover several samples the point gives way to the
  // hull itself, and its length can be measured. (An optical picture has no such thing: a hull smaller than a
  // pixel is not seen, only its wake.)
  const returnsAt = new Float32Array(RETURNS * 3), returnsSize = new Float32Array(RETURNS * 2);
  const blips = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec2 strength; varying float glow; void main(){ glow = strength.y; gl_PointSize = strength.x; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float glow; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1.), glow * (1. - smoothstep(.55, 1., d))); }'}));
  blips.geometry.setAttribute('position', new THREE.BufferAttribute(returnsAt, 3)); blips.geometry.setAttribute('strength', new THREE.BufferAttribute(returnsSize, 2));
  blips.frustumCulled = false; blips.renderOrder = 30; blips.visible = false; scene.add(blips);
  const hullAt = new THREE.Vector3();
  function returns(view, shown, sample) {
    let n = 0;
    if (isRadar(view.mode)) {
      const mark = o => {
        const across = o.userData.L / sample;                           // the hull's length in the radar's samples as drawn
        if (n >= RETURNS || across >= 12 || !o.visible) return;          // (a hull that has sailed from its berth is not there to return anything)
        o.getWorldPosition(hullAt);
        returnsAt.set([hullAt.x, 4, hullAt.z], n * 3);
        // a fishing boat a point of three or four samples, a tanker of nearly seven; fading out as the hull itself takes over
        returnsSize.set([Math.max(across * .55, 3.2 + Math.min(3.6, o.userData.L / 55)), 1 - unit((across - 6) / 6)], n * 2); n++;
      };
      for (const s of shown) for (const o of s.entry.hulls) mark(o);
      for (const entry of fleet.values()) if (entry.group.visible) { entry.group.updateMatrixWorld(); mark(entry.group); }
    }
    blips.visible = n > 0;
    if (!n) return;
    blips.geometry.setDrawRange(0, n); blips.geometry.attributes.position.needsUpdate = true; blips.geometry.attributes.strength.needsUpdate = true;
  }
  function reset() {
    clearReflection();
    for (const entry of fleet.values()) scrap(entry);
    fleet.clear();
    blips.visible = false;
    blips.geometry.setDrawRange(0, 0);
  }
  function dispose() {
    reset();
    blips.geometry.dispose(); blips.material.dispose();
  }
  return {sail, returns, clearReflection, reset, dispose, surfaceShips, count: () => [...fleet.values()].filter(e => e.group.visible).length};
}

// A routine visitor and a response can taxi together in identical aircraft.
// Reuse slots up to the peak simultaneous count, even after a rewind.
function aircraftSlot(a, counts) {
  const red = a.side === 'red';
  if (!red && !a.callsign) return a.id;
  const pool = (red ? 'opfor' : a.base) + '/' + a.type;
  const index = counts.get(pool) || 0;
  counts.set(pool, index + 1);
  return pool + '/' + index;
}

// Queue shaders together while the actual colour target and lighting are
// bound. Otherwise the first wide pan waits for each newly visible program
// in turn. Only visit active roots, leaving other cached sites untouched.
export function prepareBasePrograms(renderer, scene, camera, shown) {
  if (!shown.some(({entry}) => entry.pir.base && !entry.programsPrepared)) return;
  const sites = [], programs = new Set(), distances = [];
  const idle = typeof globalThis.requestIdleCallback === 'function';
  const parallel = idle && renderer.extensions?.has('KHR_parallel_shader_compile');
  for (const {entry} of shown) {
    if (!entry.pir.base || entry.programsPrepared) continue;
    entry.scn?.prepareTraffic?.();
    if (idle && entry.scn) sites.push(entry.scn.group);
  }
  const queue = () => {
    for (const root of scene.children) {
      if (!root.visible || root.isLight) continue;
      const materials = renderer.compile(root, camera, scene);
      if (parallel) {
        for (const mat of materials) {
          const p = renderer.properties.get(mat).currentProgram;
          if (p?.isReady && p.getUniforms) programs.add(p);
        }
      }
    }
  };
  // A wider footprint retires the local shadow map. Queue that lighting
  // variant before the first zoom-out so a bank across the field doesn't
  // link dozens of newly visible materials one after another. Always leave
  // Three's material state on the variant needed by the current picture.
  const casters = scene.children.filter(o => o.isLight && o.castShadow);
  if (casters.length) {
    try {
      for (const light of casters) light.castShadow = false;
      queue();
    } finally {
      for (const light of casters) light.castShadow = true;
    }
  }
  queue();
  for (const {entry} of shown) if (entry.pir.base) entry.programsPrepared = true;
  if (!sites.length) return;
  for (const site of sites) site.traverse(o => o.prepareRamp?.(distances));
  if (!distances.length && !programs.size) return;
  // compile() starts the links. Three normally looks up the uniform and
  // attribute locations on first draw, which can serialize an entire turn.
  // Let input and live frames take priority and abandon speculative work
  // if the base is retired or the browser has no spare time.
  const start = performance.now();
  const gl = renderer.getContext();
  function step(deadline) {
    const from = performance.now();
    if (from - start > 3000 || gl.isContextLost() ||
        !sites.some(site => site.parent === scene && site.visible)) return;
    const spare = () => deadline.timeRemaining() >= 4 && performance.now() - from < 2;
    // Each call advances one phase of a cached reduction. The render
    // pass can finish a partially prepared level if the lens moves now.
    while (distances.length && spare()) {
      if (distances[0]()) distances.shift();
    }
    // Give the first frame a chance to finish before any GL queries.
    if (!distances.length && from - start >= 100) {
      for (const p of programs) {
        if (!spare()) break;
        if (p.program && !p.isReady()) continue;
        programs.delete(p);
        if (p.program) p.getUniforms();
      }
    }
    if (programs.size || distances.length) id = requestIdleCallback(step);
  }
  let id = requestIdleCallback(step);
  return () => cancelIdleCallback(id);
}

// `build` makes a scene for a requirement (buildTargetScene; tests and tools may give their own).
export function createSensorView(world, {build = buildTargetScene} = {}) {
  // Geometry is multisampled in the scene targets. The back buffer only
  // receives the final full-screen picture.
  const renderer = new THREE.WebGLRenderer({antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
  try {
    return initializeSensorView(world, build, renderer);
  } catch (error) {
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    throw error;
  }
}

function initializeSensorView(world, build, renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  let cancelPreparation;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const lensBounds = new THREE.Frustum(), clipMatrix = new THREE.Matrix4();
  // The renderer's default pixel ratio is one. Reassigning either canvas
  // dimension, even to itself, discards its drawing buffer.
  function fitCanvas(w,h) {
    if (renderer.domElement.width !== w || renderer.domElement.height !== h) renderer.setSize(w,h,false);
  }
  camera.layers.enable(WATER_OVERLAY);
  const fleet = createSurfaceFleet(world, scene);
  const sun = new THREE.DirectionalLight(0xfff2dc, 3), sky = new THREE.HemisphereLight(0xcfe4ff, 0x39525c, 1);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .6;
  scene.add(sun, sun.target, sky);
  const native = unrealCamera(scene, camera, sun, sky);
  const tile = clouds();
  // cloud, its shadow, rain and haze: one sheet over the picture (sensor-atmosphere.js), drawn from the same tile and cover visible() samples
  const atmosphere = createAtmosphere(tile, CLOUD_LAYERS);
  scene.add(atmosphere.mesh);
  // an aircraft's free look: the Earth to the horizon, the sky and the cloud from the side (sensor-horizon.js)
  // Post-processing draws only a screen quad. Report the actual scene
  // pass so the diagnostics include instances visible through this lens.
  const drawn = {calls: 0, triangles: 0};
  function drawScene() { renderer.render(scene, camera); }
  function renderWorld() {
    if (native) native.render(drawScene); else drawScene();
    drawn.calls = renderer.info.render.calls;
    drawn.triangles = renderer.info.render.triangles;
  }
  const film = createFilm(renderer);
  const ground = createWorldGround(native);
  // Down-looking sensors never need the free-look sky and terrain passes.
  let horizon;
  // the region's cities as buildings, near the camera of a free look (city-build.js)
  const cities = createCities(); cities.group.visible = false; scene.add(cities.group);
  const wood = regionalWood(world.bases?.BASA && drawnBase('BASA')); wood.group.visible = wood.settlements.visible = false; scene.add(wood.group,wood.settlements);
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  // drawn after everything that stands on them, so that what is hidden under a hull or a quay is never shaded
  ground.land.renderOrder = 1; ground.sea.renderOrder = 1.5;
  scene.add(ground.sea, ground.land, ground.towns);
  const built = new Map();
  let out = null, mid = null, frame = null, land = null, stamp = 0, spareShadow = null;

  // ---- the scenes standing in the world
  const keyOf = (pir, ccd) => pir.id + (pir.distant ? '/distant' : '') + (ccd ? '/ccd' : '');
  function stand(pir, ccd) {
    const key = keyOf(pir, ccd);
    let entry = built.get(key);
    if (!entry) {
      // a requirement that shares its place with the place's host is built without the place
      // (one of Blue's own bases is a place and no requirement: scenes-blue.js builds it)
      const scn = pir.base ? buildBaseScene(pir, world) : build(pir, ccd, {shared: placeHost(world, pir).id !== pir.id, world});
      // the world has one sea: the scene keeps its chart and gives up its own sheet of water
      scn.group.traverse(o => {
        if (o.userData.sea) o.visible = false;
        if (o.userData.fallbackFaces) native?.prepare(o,['FIGHTERS','RADARS','REEF_FIERY'].includes(pir.key));
        waterOverlay(o);
      });
      if (['BARRIER','FIGHTERS','RADARS','REEF_FIERY','SUBS','AMPHIB','SORTIE'].includes(pir.key))
        native?.prepareGroves(scn.group);
      native?.prepareGround(scn.group);
      scn.group.visible = false; scene.add(scn.group);
      const hulls = [];
      scn.group.traverse(o => { if (o.userData.kind && o.userData.L) hulls.push(o); });
      built.set(key, entry = {key, pir, ccd, scn, hulls, used: 0, place: placeOf(pir.key) || pir.id});
    }
    entry.used = ++stamp;
    return entry;
  }
  // Scenes out of the neighbourhood are let go, longest unused first, a whole place at a time: a guest's scene
  // is nothing without its host's ground, and a host is not kept waiting for a guest that would be built again.
  function retire() {
    if (built.size <= KEEP) return;
    const idle = new Map();
    for (const entry of built.values()) { const g = idle.get(entry.place) || {used: 0, entries: [], standing: false}; g.used = Math.max(g.used, entry.used); g.entries.push(entry); g.standing ||= entry.scn.group.visible; idle.set(entry.place, g); }
    for (const group of [...idle.values()].filter(g => !g.standing).sort((a, b) => a.used - b.used)) {
      if (built.size <= KEEP) break;
      for (const entry of group.entries) { scene.remove(entry.scn.group); entry.scn.dispose(); built.delete(entry.key); }
    }
  }
  // Build ahead of need: a scene takes a moment to lay out, better spent before the sensor arrives than as it does.
  function prepare(list) { for (const {pir, ccd} of list) stand(pir, !!ccd); }

  // Put the world together for a view: its frame, the scenes near the aim, and where the aim is in that frame.
  function compose(view, t) {
    frame = view.frameId && frameById(world, view.frameId) || frameFor(world, view.at, frame, view.free);
    // (what is on the ground is placed in `land`, which is the same frame but where a picture is registered: registration.js)
    land = groundFrame(world, frame, view);
    const aim = toLocal(frame, view.at), shown = [];
    for (const entry of built.values()) entry.scn.group.visible = false;
    for (const {pir, ccd} of standing(world, view, t)) {
      // a subject under way stands where it truly is now; its scene turns its own hulls to their course
      const entry = stand(pir, ccd), at = toLocal(land, standsAt(pir, truthAt(world, pir, t)));
      // (in a free look the Earth's fall is each point's own, in the projection of every vertex: earth-curve.js)
      const g = entry.scn.group, y = 0;
      // (and what the scene lays in faces kilometres across is cut, once, fine enough to follow that fall)
      if (view.free && !entry.curved) {
        // A long slab can sag through its paint when viewed at wheel height.
        // Keep the chord error on a field below four millimetres.
        g.updateMatrixWorld(true);
        followCurve(g, pir.base || pir.airport ? 420 : undefined);
        entry.curved = true;
      }
      if (g.position.x !== at.x || g.position.y !== y || g.position.z !== at.z) { g.position.set(at.x, y, at.z); g.updateMatrixWorld(true); }
      if (!view.free) entry.blocks?.(null);
      g.visible = true;
      shown.push({key: pir.id, x: at.x, z: at.z, ground: entry.scn.group.userData.ground, entry, distance: Math.hypot(at.x - aim.x, at.z - aim.z)});
    }
    shown.sort((a, b) => a.distance - b.distance);
    retire();
    fleet.sail(view, t, land);
    park(view, t, aim);
    return {aim, shown};
  }
  // Scene animation uses watch time even after a long absence. Only the
  // bit of ground in the player's sensor receives a civilian work area.
  function animateScenes(shown,t,observation,view) {
    for (const {x,z,entry} of shown) {
      const local = localObservation(observation,x,z,entry.scn.activityExtent || entry.scn.extent || entry.pir.extent_m);
      // The sensor may be above the weather, or kilometres from the
      // field in the frame. Sample conditions on the pavement itself.
      const site=entry.pir;
      const weather=site.base || site.subi || entry.scn.animate.length>2 ?
        conditions(world,site,t,view.cover,view.cover!=null) : null;
      entry.scn.animate(t,local,weather);
    }
  }
  // ---- Blue's own aircraft near their bases (`view.blue`, from blue-flight.js through blue-sight.js): each where it
  // is drawn at this moment, on its parking place with the equipment its state calls for, on the taxiway, on the
  // runway or in the air, at true size. A model is made when its aircraft first comes into a picture.
  const flock = new Map();
  function cameraSubjects(shown) {
    const subjects = shown.slice();
    function include(key,group) {
      subjects.push({entry:{key,pir:{key},scn:{group}}});
    }
    if (fleet.count()) include('shipping',fleet.surfaceShips);
    for (const {holder} of flock.values()) {
      if (holder.visible) include('air/'+(holder.userData.red || holder.userData.blue),holder);
    }
    return subjects;
  }
  function park(view, t, aim) {
    resetShade();
    for (const entry of flock.values()) entry.holder.visible = false;
    const counts = new Map();
    let tangent;
    for (const a of [...(view.blue || []), ...(view.traffic || []), ...(view.redAir || [])]) {
      if (a.id === view.own) continue;
      const red = a.side === 'red';
      const key = aircraftSlot(a, counts);
      let entry = flock.get(key);
      if (!entry) {
        const made = red ? redAircraft(a.type) : a.callsign ? trafficAircraft(a.type) : blueAircraft(a.type), holder = new THREE.Group();
        holder.add(made.group); made.group.rotation.order = 'ZYX'; scene.add(holder);
        flock.set(key, entry = {holder, ...made, visitor: !!a.callsign, crew: null, state: null});
      }
      entry.holder.userData[red?'red':'blue'] = a.id;
      const at = toLocal(land, a);
      if (!red && view.free && view.mode === 'EO') addShade(a, at);
      const pos = entry.holder.position;
      pos.set(at.x, a.alt * 1000, at.z);
      if (view.free && (red || a.agl > 0)) {
        // At altitude a horizon look can anchor 150 km ahead. Project
        // neighbours into the camera's tangent frame too. Undo the centre
        // drop here because the shared shader applies it to every vertex.
        tangent ??= touching(aim);
        pos.copy(tangent.point(solid(at, a.alt * 1000)));
        pos.y += drop(Math.hypot(pos.x - aim.x, pos.z - aim.z));
      }
      entry.holder.rotation.y = (90 - a.heading) * RAD;
      entry.group.rotation.set((a.bank || 0) * RAD, 0, (a.pitch || 0) * RAD);
      entry.update(a, t, world);
      // the ground equipment that goes with its state: about it when it is parked, turning round or in repair, gone when it moves
      if (!red && entry.state !== (a.state || null)) { if (entry.crew) entry.holder.remove(entry.crew); entry.crew = a.state ? crewMesh(a.type, a.state) : null; if (entry.crew) entry.holder.add(entry.crew); entry.state = a.state || null; }
      entry.holder.visible = true; entry.holder.updateMatrixWorld(true);
    }
    if (view.free && view.mode === 'EO') addStandShade(flock.values(), toLocal(frame, view.free));
  }
  // Where the picture falls on the ground: the middle and the reach of the camera's view, for everything that
  // has to cover it (the sea, the country, the cloud, the shadow map).
  const corner = new THREE.Vector3(), reach = new THREE.Vector3();
  function footprint(aim, fallback) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity, n = 0;
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
      corner.set(u, v, -1).unproject(camera); reach.set(u, v, 1).unproject(camera);
      const k = corner.y / (corner.y - reach.y);
      if (!(k > 0 && k < 1.5)) continue;                                  // a look above the horizon: no ground there
      const x = corner.x + (reach.x - corner.x) * k, z = corner.z + (reach.z - corner.z) * k;
      x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); n++;
    }
    if (n < 5) return {x: aim.x, z: aim.z, radius: fallback, whole: false};
    return {x: (x0 + x1) / 2, z: (z0 + z1) / 2, radius: Math.hypot(x1 - x0, z1 - z0) / 2, whole: true};
  }
  // The sun and the sky light on the ground follow the weather where the sensor is aimed (weather-visuals.js):
  // less sun under more cloud and in rain, a warm low sun at dawn and dusk.
  let lit = null;
  // The air of a plan picture, for its last pass (sensor-film.js): one line of sight serves a row of the picture, so it
  // is worked out for the bottom, the middle and the top of what is drawn, and for the middle down to the cloud.
  const airKept = {key: '', light: [0, 1, 2].map(() => new THREE.Vector3()), through: [0, 1, 2].map(() => new THREE.Vector3()), cloud: {mul: new THREE.Vector3(1, 1, 1), add: new THREE.Vector3()}};
  function planAir(view, wx, aim) {
    if (view.mode !== 'EO') return null;
    const el = Math.max(4, view.elevation) * RAD, az = view.azimuth * RAD, metres = (view.slantKm ?? (view.orbital ? 600 : 12 / Math.sin(el))) * 1000;
    const rows = [-1, 0, 1].map(v => {
      if (view.orbital) return 0;
      corner.set(0, v, -1).unproject(camera); reach.set(0, v, 1).unproject(camera);
      const k = corner.y / (corner.y - reach.y);
      return k > 0 && k < 1.5 ? -((corner.x + (reach.x - corner.x) * k - aim.x) * Math.sin(az) - (corner.z + (reach.z - corner.z) * k - aim.z) * Math.cos(az)) : 0;
    });
    const {sun: s} = wx, key = [el.toFixed(3), az.toFixed(2), Math.round(metres / 100), s.x.toFixed(3), s.y.toFixed(3), lit.haze.toExponential(2), lit.exposure.toFixed(3), ...rows.map(v => Math.round(v / 50))].join('/');
    if (key === airKept.key) return airKept;
    airKept.key = key;
    const one = (row, short) => {
      const up = metres * Math.sin(el), out = Math.max(1, metres * Math.cos(el) + row), e = Math.atan2(up, out);
      return airToward(s, {x: Math.sin(az) * Math.cos(e), y: Math.sin(e), z: -Math.cos(az) * Math.cos(e)}, e, Math.hypot(up, out), lit.haze, short);
    };
    rows.forEach((row, i) => { const {L, T} = one(row, 0); airKept.light[i].set(...L).multiplyScalar(lit.exposure); airKept.through[i].set(...T); });
    // A collected picture is delivered with its haze taken down: the ground station subtracts what the darkest water in
    // the frame shows, which takes out most of the light of the path and most of all the blue. What it loses in contrast stays lost.
    const taken = airKept.light[1].clone().multiply(TAKEN);
    for (const v of airKept.light) v.sub(taken).max(NO_LIGHT);
    // (the cloud is drawn into the same sheet as the ground, a mile nearer: it is given back the air it is not behind)
    const {L, T} = one(rows[1], CLOUD_ALT), g = airKept.through[1], add = airKept.light[1];
    airKept.cloud.mul.set(T[0] / g.x, T[1] / g.y, T[2] / g.z);
    airKept.cloud.add.set(L[0] * lit.exposure - taken.x - add.x, L[1] * lit.exposure - taken.y - add.y, L[2] * lit.exposure - taken.z - add.z).divide(g);
    return airKept;
  }
  function light(view, t, wx) {
    setNightLight(view.mode,wx.sun.y,t,wx);
    setCanopyWind(wx.wind, t, view.free && !reduced?.matches && !isRadar(view.mode));
    const radar = isRadar(view.mode);
    // an optical picture has the daylight curve of sky-model.js; infrared and radar keep the curve they were made with
    renderer.toneMapping = view.mode === 'EO' ? THREE.CustomToneMapping : THREE.ACESFilmicToneMapping;
    let dir, intensity, ambient, shadows = true;
    lit = null;
    if (radar) {
      // the radar is the illumination: shadows fall away from it, longer at a low grazing angle
      const a = view.azimuth * RAD, e = Math.max(9, Math.min(60, view.elevation)) * RAD;
      dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
      intensity = 3.4; ambient = .06;
    } else if (view.mode === 'IR') {
      dir = new THREE.Vector3(.2, 1, .1).normalize(); intensity = .7; ambient = 2.1; shadows = false;
    } else {
      const {sun: s} = wx, low = view.free?.agl != null ? 1 - unit(view.free.agl / 330) : 0;
      dir = new THREE.Vector3(s.x, Math.max(.05, s.y), s.z).normalize();
      // Everything from the one model of the air (sky-model.js): the sun by what the air leaves of it, the sky by all it
      // scatters down, the ground by what it sends back. The camera's exposure is in the lights, so that a material need not know it.
      const across = view.free && Math.hypot(s.x, s.z) > 1e-4 ? (Math.sin(view.free.yaw * RAD) * s.x - Math.cos(view.free.yaw * RAD) * s.z) / Math.hypot(s.x, s.z) : -1;
      const facing = view.free ? (.5 + .5 * across) ** 2 * unit((view.free.pitch + 25) / 20) : 0;
      lit = lightOn(wx, low, facing, view.free ? unit((view.free.alt - 1200) / 2400) : .5);
      const e = lit.exposure, day = Math.max(...lit.sun);
      shadows = day > 1e-3;
      intensity = day * e;
      if (day > 0) sun.color.setRGB(...lit.sun.map(v => v / day));
      // (a discharge near by lights the ground for its instant)
      const flash = wx.lit ? .22 * wx.flash * Math.exp(-((wx.strikeKm / 8) ** 2)) : 0;
      ambient = Math.max(...lit.sky) * e + flash;
      sky.color.setRGB(...lit.sky.map(v => (v * e + flash) / ambient));
      sky.groundColor.setRGB(...lit.bounce.map(v => (v * e + .1 * flash) / ambient));
      setSky(renderer, {sun: s, haze: lit.haze, overcast: 0, grey: lit.overcast, exposure: e,
        sunLight: {x: lit.sun[0] * e, y: lit.sun[1] * e, z: lit.sun[2] * e}, skyLight: {x: lit.sky[0] * e, y: lit.sky[1] * e, z: lit.sky[2] * e},
        groundLight: {x: lit.bounce[0] * e, y: lit.bounce[1] * e, z: lit.bounce[2] * e}});
    }
    if (view.mode !== 'EO') sun.color.setHex(0xffffff);
    sun.intensity = intensity; sun.castShadow = shadows;
    // where the light comes from, whether or not a shadow map is fitted to it afterwards
    const aim = camera.userData.at || HERE;
    sun.position.set(aim.x, 0, aim.z).addScaledVector(dir, 1e5); sun.target.position.set(aim.x, 0, aim.z); sun.target.updateMatrixWorld();
    sky.intensity = ambient;
    if (view.mode !== 'EO') { sky.color.setHex(0xffffff); sky.groundColor.setHex(0x888888); }
    return dir;
  }
  // Fit the shadow map to the ground the picture shows, so a shadow is as sharp as the picture: a whole site
  // in 2048 texels is 0.7 m a texel at best, coarser than a wing, and a depth bias scaled to the whole site
  // swallows the shadow of anything lower than a few metres. Across a wide swath nothing that casts a shadow
  // is as large as a pixel, and the map is not drawn at all.
  const foot = new THREE.Vector3();
  function fitShadow(spot, dir, preview = false, steady = true) {
    if (!sun.castShadow) return;
    const local = spot.local || 0;
    // (in steps of a tenth, so that a slow zoom or a turning aircraft does not lay the map's grid afresh in every frame)
    const wanted = spot.radius + (1 - local) * 60 / Math.max(.2, dir.y), radius = local || !steady ? wanted : 1.1 ** Math.ceil(Math.log(wanted) / Math.log(1.1));
    if (!spot.whole || wanted > SHADOWS_TO) { sun.castShadow = false; return; }
    // Retain each shadow texture across quality changes. The mask still
    // has the same world-space footprint, including on a raised apron.
    const resolution = preview ? 1024 : 2048;
    if (sun.shadow.mapSize.x !== resolution) {
      const old = sun.shadow.map;
      sun.shadow.map = spareShadow;
      spareShadow = old;
      sun.shadow.mapSize.setScalar(resolution);
    }
    const d = radius * 4 + 2000, cam = sun.shadow.camera, texel = 2 * radius / sun.shadow.mapSize.x;
    const y = spot.height ?? 0;
    // The map moves over the ground by whole texels, so the edge of a shadow does not crawl as the picture moves.
    if (steady) shadowFoot(spot, y, dir, texel, foot); else foot.set(spot.x, y, spot.z);     // (a radar's shadows are left exactly as they were)
    sun.position.copy(foot).addScaledVector(dir, d); sun.target.position.copy(foot); sun.target.updateMatrixWorld();
    Object.assign(cam, {left: -radius, right: radius, top: radius, bottom: -radius, near: d - radius * 1.5 - 200, far: d + radius * 1.5 + 200}); cam.updateProjectionMatrix();
    sun.shadow.radius = 1 + 1.55*local;
    sun.shadow.bias = -Math.max(.05 - .025*local, texel * (1.5 - .4*local)) / (cam.far - cam.near);
    sun.shadow.normalBias = Math.min(.6, texel * (2 - .45*local));
    sun.shadow.intensity = 1 - unit((wanted - SHADOWS_FADE) / (SHADOWS_TO - SHADOWS_FADE));     // they fade in as the field narrows; they do not pop
  }
  // The atmosphere over the picture. A radar sees none of it. The cover lattice and the drift are the ones
  // visible() samples, handed over as they are.
  function weather(view, t, spot, aim, wx, crop) {
    const radar = isRadar(view.mode), d = driftOf(world, frame, t), field = coverField(world, frame, spot, t, view.cover);
    atmosphere.mesh.visible = !radar;
    // (the ground under one sample of the picture, for the atmosphere to know how fine a cloud it is asked to draw)
    const pixel = crop ? Math.max(groundScale(view.extent, crop), view.gsd / 1.15) : null;
    if (!radar) atmosphere.update({world, frame, t, view, aim, spot, site: field, drift: d, weather: wx, flashes: wx.lit, pixel, light: lit, air: planAir(view, wx, aim)});
    return {field, d};
  }
  // Stand the camera and everything that follows the camera. Returns what the grade and the hidden rating need.
  function aimAt(view, t, crop) {
    wood.group.visible = wood.settlements.visible = false;
    cities.group.visible = false;             // (a plan picture is of its own site: the cities stand up only for a free look)
    const {aim, shown} = compose(view, t);
    setMode(view.mode === 'ISAR' ? 'SAR' : view.mode);
    // the water works out its own glint: tell it where the collector really is, which the plan camera does not show
    setLook(view.azimuth, view.orbital ? Math.max(20, view.elevation) : Math.max(4, view.elevation),
      (view.slantKm ?? (view.orbital ? 600 : 12 / Math.sin(Math.max(4, view.elevation) * RAD))) * 1000, aim);
    place(camera, view.extent, view, aim);
    setCrop(camera, crop);
    const spot = footprint(aim, view.extent);
    animateScenes(shown,t,planObservation(spot,Math.max(groundScale(view.extent,crop),view.gsd || 0)),view);
    // the far ground of a shallow look can lie beyond the planes a frame of this size was given
    if (!camera.userData.pose.plan) { camera.far = Math.max(camera.far, view.extent * RANGE + spot.radius * 2.2); setCrop(camera, crop); }
    // the conditions where the sensor is aimed: the cover the look carries, or the one share of sky a picture is drawn with
    const wx = conditions(world, view.at, t, view.cover ?? view.cloudField, view.cover != null);
    wx.lit = view.mode === 'EO' && !reduced?.matches;       // lightning is optical, and left out for those who ask for less motion
    wx.flash *= atmosphere.calm(t);                         // and for a watch run fast, where it would only strobe
    const diagonal = camera.userData.pose.plan ? groundScale(view.extent, crop) * Math.hypot(crop.width, crop.height) : 0;
    ground.survey(renderer, {frame: land, camera, height: crop.height, scenes: shown, aim, weather: wx,
      // (the camera of such a picture stands thirty frame-widths off: the land is looked for as far as its ground and round it)
      reach: spot.radius * 1.3 + 20000 + Math.hypot(camera.position.x - aim.x, camera.position.z - aim.z),
      sight: camera.userData.pose.plan ? 0 : .55 * Math.tan(Math.max(4, view.elevation) * RAD)});
    ground.update({frame: land, aim, footprint: {x: spot.x, z: spot.z, size: spot.radius * 2.6 + 2000, diagonal}, radar: isRadar(view.mode), scenes: shown, t, weather: wx, tide: tideAt(view.at, wx.seed, t)});
    const dir = light(view, t, wx);
    fitShadow(spot, dir, false, view.mode === 'EO');
    return {aim, shown, spot, dir, wx, air: view.mode === 'EO' ? airKept : null, sky: weather(view, t, spot, aim, wx, crop)};
  }

  // Render the picture of a view at watch time t. `size` is {width, height} in pixels; `draft` (0 to 1) renders
  // fewer pixels for a picture that is on the move. Returns a canvas the size asked for.
  function draw(view, t, size, {draft = 1, destination = null, still = null, settled = draft === 1, detail = 1} = {}) {
    camera.userData.settled = settled || !!still;
    setDetail(still ? 1 : detail);
    if (view.free) {
      film.release();
      return gaze(view, t, size, draft, destination, settled, detail);
    }
    horizon?.release();
    ground.sea.visible = ground.land.visible = true;
    const width = Math.max(64, Math.round(size.width)), height = Math.max(64, Math.round(size.height)), crop = cropOf(view, {width, height});
    const placed = aimAt(view, t, crop);
    const radar = isRadar(view.mode);
    scene.background = new THREE.Color(radar ? 0x000000 : view.mode === 'IR' ? 0x1d1d1d : 0x7f9bb0);
    renderer.toneMappingExposure = radar ? 1.5 : view.mode === 'IR' ? .8 : 1;   // infrared keeps headroom: warm ground must not crowd out what is hot
    const {k, metres, width: rw, height: rh} = sampling(view, {width, height}, draft);
    fleet.returns(view, placed.shown, metres * k);
    fitCanvas(rw,rh);
    const fullWidth = metres * width / (view.part ? view.part.u1 - view.part.u0 : 1);
    if (destination || still) native?.update(view, t, cameraSubjects(placed.shown), land.id, rw, rh, still);
    else native?.hide();
    film.expose(renderWorld, camera, rw, rh, radar, view.mode === 'IR', {
      part: view.part, samples: fullWidth / view.gsd * (radar ? 1 : 1.15), time: t, air: placed.air, detail: still ? 1 : detail,
    });
    const canvas = destination || (out ??= document.createElement('canvas'));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const ctx = canvas.getContext('2d', {alpha: false});
    ctx.save();
    ctx.filter = view.mode === 'IR' ? 'grayscale(1) contrast(1.2)' : 'none';
    enlarge(ctx, renderer.domElement, rw, rh, width, height, k * (unit(draft) || 1));
    ctx.filter = 'none';
    grade(ctx, width, height, view, t, placed, crop);
    ctx.restore();
    if (view.orbital && destination && !still && draft===1) native?.finishOrbital(ctx,view,t,reduced?.matches,ground.surveyVersion());
    setCrop(camera, null);
    return canvas;
  }
  // ---- A free look: an aircraft's turret with its line of sight lifted off the target. `view.free` is the
  // camera ({lat, lon, alt in metres, yaw and pitch in degrees, fov the lens's field across the picture in
  // degrees, ifov the angle one of its samples spans in radians}); `view.at` the point of the sea the picture is
  // laid out about (sensor-horizon.js anchorOf). The scenes, the ships and, close in, the sea and the country of
  // the ground picture are drawn as they are by a camera standing where the aircraft is, each lowered by the
  // Earth's curve; the Earth beyond them, the sky and the cloud are sensor-horizon.js's.
  const sight3 = new THREE.Vector3();
  // The sea's surface as nothing but a depth (it follows the Earth's curve as everything in a free look does): where the world's own sea is not drawn,
  // what lies under the water (a reef's bed, a hull's bottom) is still under it.
  const waterline = (() => {
    const rings = 28, spokes = 48, at = [], index = [];
    for (let i = 0; i <= rings; i++) for (let j = 0; j < spokes; j++) { const r = 6e5 * (i / rings) ** 2, a = j / spokes * 2 * Math.PI; at.push(r * Math.cos(a), -1.5, r * Math.sin(a)); }
    for (let i = 0; i < rings; i++) for (let j = 0; j < spokes; j++) { const a = i * spokes + j, b = i * spokes + (j + 1) % spokes; index.push(a, b, a + spokes, b, b + spokes, a + spokes); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({colorWrite: false, side: THREE.DoubleSide}));
    // Keep this depth-only material in the range pass too. Giving
    // the sea the white object material would identify it as a hull.
    mesh.material.allowOverride = false;
    mesh.frustumCulled = false; mesh.renderOrder = -10; mesh.visible = false; scene.add(mesh);
    return mesh;
  })();
  function gaze(view, t, size, draft, destination, settled, detail) {
    horizon ??= createHorizon(renderer, tile, CLOUD_LAYERS, atmosphere, ground.coast);
    const width = Math.max(64, Math.round(size.width)), height = Math.max(64, Math.round(size.height)), free = view.free, thermal = view.mode === 'IR';
    // no more samples than the lens resolves, fewer for a picture on the move
    const {lens,full,rw,rh}=freeSampling(view,width,height,draft);
    const {aim, shown} = compose({...view, extent: 75000}, t);
    const g = gazeOf(frame, free, width / height), flat = touching(aim), eye = flat.point(g.eye), range = eye.distanceTo(sight3.set(aim.x, 0, aim.z));
    camera.clearViewOffset();
    camera.fov = 2 * Math.atan(g.tanY) / RAD; camera.aspect = width / height; // (from an apron the world is metres away and the horizon five kilometres; from cruise, kilometres and four hundred)
    // (a sight that knows its height above the ground it stands on says so: on Andersen's plateau a camera two metres
    // above the apron is 167 m above the sea, and the ground at its feet must not be cut away)
    // (the nearest thing the camera must not cut away is the ground it stands over: a quarter of its height above that,
    // which a sight on an airfield gives as `agl` because the field may stand well above the sea; never under 0.6 m,
    // for the pavement under a parked aircraft's turret, and never so far that an aircraft alongside is cut)
    camera.near = Math.max(.6, Math.min(600, (free.agl ?? free.alt) * .25));
    // At a shallow 24L look, a 60 cm near plane rounds adjacent panes
    // and frames to the same depth. Stop short of the pavement at the
    // lower edge of the picture and retain the flyby guard below.
    if (view.fieldOnly && free.agl<10) {
      const down=Math.max(.01,Math.sin(Math.atan(g.tanY)-free.pitch*RAD));
      camera.near=Math.max(camera.near,Math.min(6,free.agl*.4/down));
    }
    // On a close encounter another aircraft is nearer than the ground.
    // Tighten only while necessary, to preserve distant depth precision.
    for (const {holder} of flock.values()) if (holder.visible) {
      // The CPU bound still has its flat-world height. Use the curved
      // position for clipping or the near plane can swallow a whole flyby.
      const {x, y, z} = holder.position;
      const metres = sight3.set(x, y - drop(Math.hypot(x - aim.x, z - aim.z)), z).distanceTo(eye);
      camera.near=Math.min(camera.near,Math.max(.6,(metres-35)*.33));
    }
    camera.far = Math.min(9e5, 3e4 + 4 * Math.sqrt(2 * EARTH * Math.max(1, free.alt)));
    camera.position.copy(eye); camera.up.copy(flat.way(g.top)); camera.lookAt(eye.clone().add(flat.way(g.fwd)));
    camera.userData.pose = {plan: false, lean: 0}; camera.userData.at = aim;
    camera.updateMatrixWorld(); camera.updateProjectionMatrix();
    setMode(view.mode);
    setLook(view.azimuth, Math.max(4, view.elevation), range, aim);
    const wx = conditions(world, free, t, view.cover ?? view.cloudField, view.cover != null);
    wx.lit = view.mode === 'EO' && !reduced?.matches;
    wx.flash *= atmosphere.calm(t);
    // The world's own sea and country are drawn where a pixel is fine enough to want them: round the point looked
    // at, out to where they give way to the Earth sensor-horizon.js draws. They shrink to nothing as the field widens
    // and as the look flattens toward the horizon, where the picture's ground runs farther than they are good for.
    const pixel = range * free.fov * RAD / width, met = groundRange(free.alt, free.pitch) <= reachFrom(free.alt) || free.alt < 1500;
    // (how far the picture's ground runs from the point looked at: half its width, and half its depth along a slanting look)
    const run = Math.max(pixel * width / 2, pixel * height / 2 / Math.max(.05, Math.sin(Math.max(0, -free.pitch) * RAD)));
    const observation = gazeObservation(free,toLocal(frame,free),aim,pixel,run,width,height);
    if (observation && destination) observation.preview = true;
    animateScenes(shown,t,observation,view);
    const share = met ? (1 - unit((pixel - 18) / 12)) * (1 - unit((run - 30000) / 14000)) : 0, to = Math.min(46000, run * 1.35 + 400) * share, own = to > 400;
    // Adaptive raster size can change several times during a turn. Land
    // selection follows the optical resolution, independent of GPU load.
    const surveyed = ground.survey(renderer, {frame, camera, height: Math.round(height * full), scenes: shown, aim, eye: free, weather: wx});
    ground.sea.visible = own; ground.land.visible = own || surveyed;
    if (own) ground.update({frame, aim, free: true, footprint: {x: aim.x, z: aim.z, size: to * 2.2 + 600}, scenes: shown, t, weather: wx, tide: tideAt(view.at, wx.seed, t)});
    const dir = light(view, t, wx);
    // A plateau can be above the whole shadow camera. Fit in the
    // pavement's plane and include the visiting flight, even at the horizon.
    const localEye = toLocal(frame, free);
    fitShadow(gazeShadow(free, localEye, aim, pixel * width, shown), dir, draft < 1);
    // the picture's own cloud mask and its lattices, brought up to date for the ground between the aircraft and what it looks at
    const under = toLocal(frame, free), away = Math.hypot(aim.x - under.x, aim.z - under.z), lead = away > 1 ? Math.min(1, 40000 / away) : 0;
    const centre = {x: under.x + (aim.x - under.x) * lead, z: under.z + (aim.z - under.z) * lead, radius: 100000, whole: true};
    let near = null;
    if (!isRadar(view.mode)) near = atmosphere.update({world, frame, t, view: {...view, elevation: 90, orbital: true}, aim, spot: centre, site: coverField(world, frame, centre, t, view.cover), drift: driftOf(world, frame, t), weather: wx, flashes: wx.lit, pixel: null, light: lit});
    atmosphere.mesh.visible = false;
    // The hand-built places standing in this view claim their ground: any scene that lays a piece of the mainland (a
    // base, a town and its country) lays all the land of its rectangle, and the region draws none of its own there.
    const claims = [];
    for (const e of shown) { const land = mainlandOf(e.ground); if (land && claims.length < 4) claims.push([e.x + land.box[0], e.z + land.box[1], e.x + land.box[2], e.z + land.box[3]]); }
    // Wide looks still show the local geometry, even when the world
    // meshes have shrunk away. Keep its shoreline and relief in the
    // horizon pass. Anchor on the closest claim so that a far-off aim
    // cannot pull the chart away from the island at the near edge.
    if (!own && claims.length) {
      const [x0, z0, x1, z1] = claims[0];
      ground.chart({frame, aim: {x: (x0 + x1) * .5, z: (z0 + z1) * .5}, scenes: shown});
    }
    const chart = own || claims.length ? ground.field() : null;
    // A small scenic district may own the buildings, while keeping the
    // regional land underneath its farms and outer streets.
    const cityClaims = claims.slice();
    for (const {x, z, ground: g} of shown) if (g?.cityBox) {
      const [x0, z0, x1, z1] = g.cityBox;
      cityClaims.push([x + x0, z + z0, x + x1, z + z1]);
    }
    wood.update({frame, chart: own ? chart : null, claims: cityClaims, aim, pixel, camera,
      eye: {x: under.x, z: under.z, alt: free.alt}, anglePerPixel: 2*g.tanX/width, settled, sync: cityBuild.sync});
    const level = shown.find(e => e.ground?.levelRadius);
    const metro = shown.filter(e=>e.ground?.metroOuter || e.ground?.continuousCity);
    const prepared = horizon.prepare({world, frame, view, t, size: {width, height}, near, wx, light: lit, anchor: aim, centre,
      ground: own ? {from: .55 * to, to, tidal: shown.some(e => e.ground?.chart?.chart?.userData.wf?.estuary)} : null,
      chart, claims, level, metro, surveyed});
    wood.night.value = view.mode === 'EO' ? horizon.uniforms.hLights.value : 0;
    // (the cities stand up near the camera: not for radar's free look, which has none, and lit as the painted lamps are)
    { const yaw = free.yaw * RAD;
      cities.update({frame, camera, anglePerPixel: 2*g.tanX/width, eye: {x: under.x, z: under.z, alt: free.alt}, aim, fwd: {x: Math.sin(yaw), z: -Math.cos(yaw)}, half: free.fov * RAD * Math.max(1, width / height) / 2, night: view.mode === 'EO' ? horizon.uniforms.hLights.value : 0, claims: cityClaims, chart}); }
    // (the surveyed country has its own towns and villages where they really are)
    if (surveyed) cities.group.visible = wood.settlements.visible = wood.group.visible = false;
    fleet.returns(view, [], 1);
    renderer.toneMappingExposure = thermal ? .8 : 1;
    fitCanvas(rw,rh);
    horizon.drawAir(rw, rh, draft === 1, width * full, height * full, detail);
    // the world, into a frame of its own; then what in it is a thing and not the ground
    const back = scene.background; scene.background = null;
    renderer.setClearColor(0x000000, 0);
    waterline.position.set(aim.x, 0, aim.z); waterline.visible = true;
    setCurve(aim.x, aim.z, 1 / (2 * EARTH));
    const casts = sun.castShadow, landPaint = ground.land.material;
    const seaPaint = ground.sea.material, seaOrder = ground.sea.renderOrder;
    try {
      lensBounds.setFromProjectionMatrix(clipMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      for (const {entry} of shown) {
        if (destination) entry.blocks ??= sceneryBlocks(entry.scn.group);
        entry.blocks?.(destination ? lensBounds : null);
      }
      native?.update(view, t, cameraSubjects(shown), frame.id, rw, rh, null, !settled);
      renderer.setRenderTarget(horizon.scene(rw, rh));
      if (destination) {
        const cancel = prepareBasePrograms(renderer, scene, camera, shown);
        if (cancel) {
          cancelPreparation?.();
          cancelPreparation = cancel;
        }
      }
      renderWorld();
      native?.hide();
      sun.castShadow = false;
      // Draw the same local sea mesh into depth before the ships, in
      // addition to the distant curved waterline. Otherwise a submerged
      // hull writes the distance and cloud shadow of a nearby object
      // onto pixels which the colour pass correctly shows as water.
      ground.sea.material = waterline.material;
      ground.sea.renderOrder = -9;
      // Both passes test buildings and trees against the same ground. The
      // mask's alpha carries the visible fraction of regional terrain.
      ground.land.material = ground.landMask;
      scene.overrideMaterial = horizon.white;
      camera.layers.disable(WATER_OVERLAY);
      renderer.setRenderTarget(horizon.things(rw, rh)); renderer.render(scene, camera);
    } finally {
      camera.layers.enable(WATER_OVERLAY);
      scene.overrideMaterial = null;
      ground.land.material = landPaint;
      ground.sea.material = seaPaint;
      ground.sea.renderOrder = seaOrder;
      ground.sea.visible = ground.land.visible = waterline.visible = false;
      setCurve();
      sun.castShadow = casts; scene.background = back;
    }
    horizon.drawGlass(rw, rh, prepared.bright, camera, detail);
    const canvas = destination || (out ??= document.createElement('canvas'));
    // The CSS-sized FIELD display can present this frame one-to-one.
    // Keep the requested backing size for all capture and sensor canvases.
    const direct = view.fieldOnly && !view.orbital && view.mode === 'EO' &&
      destination?.dataset?.fieldDisplay === '1' && !view.dazzle && !view.jam;
    const w = direct ? rw : width, h = direct ? rh : height;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d', {alpha: false});
    ctx.save();
    ctx.filter = thermal ? 'grayscale(1) contrast(1.2)' : 'none';
    // Moving-preview resolution is a GPU cost control. Only actual lens
    // sampling should resolve into detector-sized squares.
    if (direct) ctx.drawImage(renderer.domElement, 0, 0, rw, rh, 0, 0, rw, rh);
    else enlarge(ctx, renderer.domElement, rw, rh, width, height, lens);
    ctx.filter = 'none';
    grade(ctx, w, h, view, t, {aim}, null);
    ctx.restore();
    return canvas;
  }
  // Enlarging past the sensor's sampling must not invent a smooth picture that was never collected. Up to about
  // half as large again a soft resampling is what any viewer does; beyond that each sample is shown as what it
  // is, a small square of one value, with only its edges softened so the squares do not shimmer as the frame moves.
  function enlarge(ctx, source, rw, rh, width, height, k) {
    if (k <= 1.6) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(source, 0, 0, rw, rh, 0, 0, width, height); return; }
    const whole = Math.max(2, Math.min(8, Math.floor(k)));
    mid ??= document.createElement('canvas');
    if (mid.width !== rw * whole || mid.height !== rh * whole) { mid.width = rw * whole; mid.height = rh * whole; }
    const m = mid.getContext('2d', {alpha: false});
    m.imageSmoothingEnabled = false; m.drawImage(source, 0, 0, rw, rh, 0, 0, mid.width, mid.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(mid, 0, 0, mid.width, mid.height, 0, 0, width, height);
  }

  function grade(ctx, w, h, view, t, placed, crop) {
    // Collected pictures already have the grain of the whole exposure.
    const grain = view.free && view.mode === 'IR';                 // (an optical one is given its noise by the shader that prints it)
    const pattern = grain || view.jam > 0 ? ctx.createPattern(noise(), 'repeat') : null;
    if (grain) {
      const jitter = Math.floor(t * 9) * 37 % 256;
      ctx.save();
      ctx.translate(-jitter, -(jitter * 7 % 256));
      ctx.fillStyle = pattern;
      ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .14;
      ctx.fillRect(0, 0, w + 512, h + 512);
      ctx.restore();
    }
    if (view.dazzle > 0) {
      // a laser in the optics: the detector saturates round the beam and blooms along its columns
      const centre = flare(view, placed), r = dazzleRadius(view, view.extent, crop);
      const flicker = .92 + .08 * Math.sin(t * 13);
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(centre.x * w, centre.y * h, 0, centre.x * w, centre.y * h, r * flicker);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.34 + .2 * view.dazzle, '#fffffff2'); g.addColorStop(.62, '#d9ffe0aa'); g.addColorStop(.82, '#7dffa033'); g.addColorStop(1, '#3cff7a00');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = .85 * view.dazzle;
      const streak = ctx.createLinearGradient(centre.x * w - r * .12, 0, centre.x * w + r * .12, 0);
      streak.addColorStop(0, '#ffffff00'); streak.addColorStop(.5, '#ffffff'); streak.addColorStop(1, '#ffffff00');
      ctx.fillStyle = streak; ctx.fillRect(centre.x * w - r * .12, 0, r * .24, h);
      ctx.restore();
    }
    if (view.jam > 0) {
      // noise jamming: the receiver fills with energy that focuses into bright bands across the scene
      ctx.save();
      let s = 911 + Math.floor(t * 6);
      const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      ctx.fillStyle = pattern; ctx.globalCompositeOperation = 'screen';
      // The bands lie across the frame the sensor collects. A part of an exposure drawn again has those that
      // cross it, at its scale, and so has the console when it is looking closer than that frame.
      const share = view.detector ? view.detector / (groundScale(view.extent, crop) * crop.width) : 1;
      const top = crop.part ? crop.part.v0 : share > 1 ? .5 - .5 / share : 0, tall = crop.part ? crop.part.v1 - crop.part.v0 : share > 1 ? 1 / share : 1;
      for (let i = 0; i < 26 * view.jam; i++) {
        const y = (rnd() - top) / tall * h, band = h * (.012 + .09 * rnd() * view.jam) / tall;
        ctx.globalAlpha = .45 + .55 * rnd(); ctx.fillRect(0, y, w, band);
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = .1 + .3 * rnd(); ctx.fillRect(0, y, w, band); ctx.fillStyle = pattern;
      }
      ctx.globalAlpha = .5 * view.jam; ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (view.dark) { ctx.fillStyle = 'rgba(2,5,12,.93)'; ctx.fillRect(0, 0, w, h); }
  }

  // Where a point of the frame falls in the picture, as fractions from its top-left, under the camera as placed.
  const spotAt = new THREE.Vector3();
  function screen(x, z) { spotAt.set(x, 0, z).project(camera); return {x: (spotAt.x + 1) / 2, y: (1 - spotAt.y) / 2}; }
  // The laser is where the requirement it guards is: steer off the target and the bloom moves off-centre with it.
  function flare(view, placed) { const p = view.flare ? toLocal(frame, view.flare) : placed.aim; return screen(p.x, p.z); }

  // The share of a requirement's evidence that this view shows (evidenceShown, above), for the scene as built.
  function visible(view, t, size, pir) {
    const ccd = !!(view.scenes || []).find(x => x.pir.id === pir.id)?.ccd;
    // (in the frame the picture itself is drawn in, so that the cloud counted is the cloud shown)
    return !afloat(world, pir, t) || km(truthAt(world, pir, t), view.at) > NEIGHBOUR_KM ? 0
      : evidenceShown(world, view, t, size, pir, stand(pir, ccd).scn.evidence, view.frameId && frameById(world, view.frameId) || frameFor(world, view.at, frame));
  }

  // A loaded watch can reuse the same aircraft and PIR IDs with different
  // histories. Remove the whole cast, including any animated site models.
  function clearModels() {
    cancelPreparation?.(); cancelPreparation = null;
    for (const {scn} of built.values()) { scene.remove(scn.group); scn.dispose(); }
    built.clear();
    for (const entry of flock.values()) { scene.remove(entry.holder); entry.dispose?.(); }
    flock.clear();
  }
  function reset() {
    native?.clear();
    clearModels();
    fleet.reset();
    frame = null;
    drawn.calls = drawn.triangles = stamp = 0;
  }
  function dispose() {
    native?.dispose();
    sun.shadow.dispose(); spareShadow?.dispose();
    cities.dispose();
    wood.dispose();
    clearModels();
    fleet.dispose();
    film.dispose(); horizon?.dispose(); waterline.geometry.dispose(); waterline.material.dispose();
    atmosphere.dispose();
    ground.dispose();
    releaseSky(renderer);
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  }
  // Keep compiled shaders and the recently visited scenery available for
  // a quick return to a feed. Drop the large offscreen targets immediately.
  function suspend() {
    cancelPreparation?.(); cancelPreparation = null;
    native?.park();
    frame = null;
    horizon?.release();
    film.release();
    out = mid = null;
    fleet.clearReflection();
    renderer.renderLists.dispose();
  }
  return {frame: draw, visible, prepare, dispose, reset, suspend, surveyPending: ground.surveyPending, nativePending: native?.pending, nativeSample: native?.current, context: () => renderer.getContext(), frameId: () => frame?.id || null,
    stats: () => ({redAir: [...flock.values()].filter(e=>e.holder.visible && e.holder.userData.red).length, traffic: [...flock.values()].filter(e => e.holder.visible && e.visitor).length, ...drawn, ...(native ? {nativeSample:native.current(),nativeSettled:native.settled()} : {}), scenes: [...built.keys()], land: ground.landStats(), frame: frame?.id, vessels: fleet.count()})};
}
export const _test = {shadowFoot, aircraftSlot, createSurfaceFleet, pose, gazeShadow, clouds, coverField, place, setCrop, windowOf, NEIGHBOUR_KM};

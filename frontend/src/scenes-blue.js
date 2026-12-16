// Blue's three airfields as places in the world: Andersen Air Force Base on Guam, Basa Air Base on Luzon and
// Antonio Bautista Air Base at Puerto Princesa on Palawan. They are not requirements: no worksheet asks about
// them and no evidence is charted on them. They stand in the world where the map puts them so that a Blue
// aircraft can be seen on its parking place, taxi, take off and come home.
//
// Each is laid out from the numbers of blue-bases.js (the runways, taxiways, apron and stands that the drawn
// flight path uses) in the field's own frame, u along the runway and v to its right, turned to the runway's true
// bearing. What is real: the number of runways, their designators, headings and lengths, which side the aprons and
// the base are on, and the kind of country each field stands in (a limestone plateau above sea cliffs; a plain of
// rice fields beside a town and a lahar river; a town between a bay and the open sea). Everything else is fill,
// placed to be plausible: no building, taxiway or stand is surveyed.
//
// x is east, z is south, in metres from the base's point; the sea is y = 0.
import * as THREE from 'three';
import {C, look} from './target-core.js';
import {sea, land, rect, dress, shallows, rounded, random, finishGround} from './target-ground.js';
import {draft, paint, hash, P} from './target-works.js';
import {sunElevation} from './geo.js';
import {FIELDS, toSite, toField} from './blue-bases.js';

const WHITE = 0xe9eae4, YELLOW = 0xd8a820, RAD = Math.PI / 180;
const slab = {sar: .16, ir: .56}, white = paint(WHITE, slab), yellow = paint(YELLOW, slab);
const rgb = (color, sar = .85, ir = .58) => ({color, sar, ir});
const within = (poly, x, z) => { let hit = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j];
  if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };
const box = (a, v0, b, v1) => [[Math.min(a, b), Math.min(v0, v1)], [Math.max(a, b), Math.min(v0, v1)], [Math.max(a, b), Math.max(v0, v1)], [Math.min(a, b), Math.max(v0, v1)]];
// A taxiway joining two parallel pavements between v0 and v1, flared where it meets each.
const link = (u, v0, v1, half = 11.5, flare = 16) => { const a = Math.min(v0, v1), b = Math.max(v0, v1); return [[u - half - flare, a], [u + half + flare, a], [u + half, a + flare], [u + half, b - flare], [u + half + flare, b], [u - half - flare, b], [u - half, b - flare], [u - half, a + flare]]; };

// ---- Airfield lighting: every lamp of a field is one point of one cloud, bright at night and faint by day.
// A radar does not see a lamp; an infrared camera sees a small warm source.
const lampVertex = `attribute vec3 color; attribute float size; uniform float uNight; varying vec3 vColor; varying float vSize;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; float px = size * projectionMatrix[1][1] * 520. / max(1., -mv.z);
  vColor = color; vSize = px; gl_PointSize = clamp(px, 2.2, 26.); }`;
const lampFragment = `uniform float uNight; uniform float wfSensor; varying vec3 vColor; varying float vSize;
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = 1. - smoothstep(.35, 1., d);
  // a lamp smaller than a pixel is as much dimmer as it is smaller
  float far = clamp(vSize / 2.2, .5, 1.);
  if (wfSensor > .5 && wfSensor < 1.5) discard;
  vec3 c = wfSensor > 1.5 ? vec3(.85) : vColor; float k = wfSensor > 1.5 ? .3 : mix(.1, 1., uNight);
  gl_FragColor = vec4(c, a * k * far); }`;
const poolVertex = 'attribute vec2 spread; varying vec2 vSpread; void main(){ vSpread = spread; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const poolFragment = `uniform float uNight; uniform float wfSensor; varying vec2 vSpread;
void main(){ if (wfSensor > .5) discard; float d = length(vSpread); float a = (1. - smoothstep(.1, 1., d)); gl_FragColor = vec4(vec3(1., .86, .62) * a * .34 * uNight, 1.); }`;
const LAMP = {white: [1, .96, .86], blue: [.25, .45, 1], green: [.2, 1, .45], red: [1, .16, .12], amber: [1, .7, .25], flood: [1, .9, .72]};

function lighting(F) {
  const lamps = [], pools = [];
  const lamp = (u, v, kind, size = .9, y = .5) => lamps.push(u, y, v, ...LAMP[kind], size);
  const row = (u0, v0, u1, v1, pitch, kind, size, y) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / pitch)); for (let i = 0; i <= n; i++) lamp(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n, kind, size, y); };
  for (const rw of F.runways) {
    const half = rw.width / 2 + 2;
    for (const s of [-1, 1]) row(rw.a, rw.v + s * half, rw.b, rw.v + s * half, 60, 'white', 1.2);
    for (const [end, out] of [[rw.a, -1], [rw.b, 1]]) {
      row(end, rw.v - half, end, rw.v + half, 4.5, 'green', 1.1); row(end + out * 4, rw.v - half, end + out * 4, rw.v + half, 6, 'red', 1);
      // the approach: bars of white every sixty metres for half a kilometre, and the slope indicator beside the touchdown
      for (let i = 1; i <= 9; i++) row(end + out * i * 60, rw.v - 7 - (i === 5 ? 12 : 0), end + out * i * 60, rw.v + 7 + (i === 5 ? 12 : 0), 3.5, 'white', 1.3);
      for (let i = 0; i < 4; i++) lamp(end - out * 330, rw.v - half - 16 - i * 9, i < 2 ? 'red' : 'white', 1.6, .8);
    }
  }
  const edges = (a, v0, b, v1, pitch = 30) => { row(a, v0, b, v0, pitch, 'blue', .7); row(a, v1, b, v1, pitch, 'blue', .7); };
  edges(F.links[0] - 12, F.taxiway - 12.5, F.links.at(-1) + 12, F.taxiway + 12.5);
  for (const u of F.links) for (const s of [-1, 1]) row(u + s * 12.5, F.taxiway, u + s * 12.5, F.runways[0].v + F.side * (F.runways[0].width / 2 + 4), 30, 'blue', .7);
  for (const u of F.throats) for (const s of [-1, 1]) row(u + s * 12.5, F.taxiway, u + s * 12.5, F.apron.near, 24, 'blue', .7);
  row(F.apron.a, F.apron.near, F.apron.b, F.apron.near, 40, 'blue', .7);
  // floodlight masts along the back of the apron, each with its pool of light
  for (let u = F.apron.a + 60; u < F.apron.b; u += 150) { const v = F.apron.far + F.side * 6; lamp(u, v, 'flood', 2.6, 24); lamp(u, v, 'red', .9, 25.5); pools.push([u, F.apron.far - F.side * 34, 78]); }
  return {lamps, pools, lamp, row};
}
function lightMeshes(lights, F, turn, y) {
  const n = lights.lamps.length / 7, at = new Float32Array(n * 3), color = new Float32Array(n * 3), size = new Float32Array(n);
  for (let i = 0; i < n; i++) { at.set(lights.lamps.slice(i * 7, i * 7 + 3), i * 3); color.set(lights.lamps.slice(i * 7 + 3, i * 7 + 6), i * 3); size[i] = lights.lamps[i * 7 + 6]; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const night = {value: 0}, uniforms = {uNight: night, wfSensor: look.sensor};
  const points = new THREE.Points(g, new THREE.ShaderMaterial({uniforms, vertexShader: lampVertex, fragmentShader: lampFragment, transparent: true, depthWrite: false}));
  points.name = 'airfield lights'; points.frustumCulled = false; points.renderOrder = 6;
  const pa = [], ps = [];
  for (const [u, v, r] of lights.pools) for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI, b = (i + 1) / 20 * 2 * Math.PI; pa.push(u, .16, v, u + r * Math.cos(a), .16, v + r * Math.sin(a), u + r * Math.cos(b), .16, v + r * Math.sin(b)); ps.push(0, 0, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); pg.setAttribute('spread', new THREE.Float32BufferAttribute(ps, 2));
  const pool = new THREE.Mesh(pg, new THREE.ShaderMaterial({uniforms, vertexShader: poolVertex, fragmentShader: poolFragment, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    // (light is added to the colour of what it falls on and leaves that surface's own coverage as it was)
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide}));
  pool.name = 'flood pools'; pool.frustumCulled = false; pool.renderOrder = 5;
  // Light is not a thing. A renderer that draws the scene again with one material in place of every other, to find
  // what in the picture is an object standing on the ground (the free look does), must not find the lamps and the
  // pools of light among them: drawn with any material but their own they draw nothing.
  for (const mesh of [points, pool]) {
    mesh.onBeforeRender = (renderer, scene, camera, geometry, material) => { if (material !== mesh.material) geometry.setDrawRange(0, 0); };
    mesh.onAfterRender = (renderer, scene, camera, geometry) => { geometry.setDrawRange(0, Infinity); };
  }
  const group = new THREE.Group();
  group.add(points, pool); group.rotation.y = turn; group.position.y = y; group.name = 'lighting';
  return {group, night, beacon: null};
}

// ---- The pavements of a field as ground, and their paint. `d` is the works draft, drawn in the field's frame.
function pavements(g, F, {runwayColor = 0x8b8d8a, runwayKind = 'concrete'} = {}) {
  const lay = (points, options) => land(g, points.map(p => toSite(F, p)), options), top = F.elevation + .3;
  const concrete = {h: top, color: C.concrete, sar: .16, kind: 'concrete', edge: 'none'}, asphalt = {h: top, color: C.tarmac, sar: .1, ir: .64, kind: 'tarmac', edge: 'none'};
  for (const rw of F.runways) {
    lay(box(rw.a, rw.v - rw.width / 2, rw.b, rw.v + rw.width / 2), {...(runwayKind === 'tarmac' ? asphalt : concrete), color: runwayColor});
    for (const [a, b] of [[rw.a - 150, rw.a], [rw.b, rw.b + 150]]) lay(box(a, rw.v - rw.width / 2, b, rw.v + rw.width / 2), asphalt);
  }
  const rw = F.runways[0], edge = rw.v + F.side * rw.width / 2;
  lay(box(F.links[0] - 11.5, F.taxiway - 11.5, F.links.at(-1) + 11.5, F.taxiway + 11.5), concrete);
  for (const u of F.links) lay(link(u, edge, F.taxiway - F.side * 11.5), concrete);
  lay(box(F.apron.a, F.apron.near, F.apron.b, F.apron.far), concrete);
  for (const u of F.throats) lay(link(u, F.taxiway + F.side * 11.5, F.apron.near, 11.5, 14), concrete);
  return {lay, concrete, asphalt, top};
}
function paintField(d, F) {
  F.runways.forEach((rw, i) => {
    d.runway(rw.a, rw.b, rw.v, rw.width, {numbers: [rw.low, rw.high], seed: 7 + i, surface: slab});
    for (const [end, dir] of [[rw.a, -1], [rw.b, 1]]) for (let k = 0; k < 4; k++) for (const s of [-1, 1]) d.run(end + dir * (10 + k * 34), rw.v, end + dir * (40 + k * 34), rw.v + s * (rw.width / 2 - 3), 1, 0, paint(YELLOW, P.tarmac), .06);
    for (const s of [-1, 1]) d.plate((rw.a + rw.b) / 2, rw.v + s * (rw.width / 2 + 4), rw.b - rw.a + 300, 8, P.tarmac, -.25);
  });
  const rw = F.runways[0], s = F.side, tw = F.taxiway;
  d.line(F.links[0], tw, F.links.at(-1), tw, .3, yellow);
  for (const e of [-1, 1]) d.line(F.links[0] - 10, tw + e * 10.6, F.links.at(-1) + 10, tw + e * 10.6, .2, yellow);
  d.stain('rubber', (F.links[0] + F.links.at(-1)) / 2, tw, F.links.at(-1) - F.links[0], 1.6, 0, false, .03); d.stain('grime', (F.links[0] + F.links.at(-1)) / 2, tw, F.links.at(-1) - F.links[0], 7, 0, false, .03);
  for (const u of F.links) {
    d.line(u, tw, u, rw.v + s * 2, .3, yellow);
    // the holding position: two solid lines and two broken, across the link short of the runway
    for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(u - 11, rw.v + s * (rw.width / 2 + 42 + o), u + 11, rw.v + s * (rw.width / 2 + 42 + o), .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0);
    d.stain('rubber', u, (tw + rw.v) / 2, 1.2, Math.abs(tw - rw.v) - rw.width / 2, 0, false, .03);
  }
  for (const u of F.throats) d.line(u, tw, u, F.lane, .3, yellow);
  d.line(F.apron.a + 30, F.lane, F.apron.b - 30, F.lane, .3, yellow); d.line(F.apron.a + 30, F.back, F.apron.b - 30, F.back, .3, yellow);
  d.stain('rubber', (F.apron.a + F.apron.b) / 2, F.lane, F.apron.b - F.apron.a - 60, 1.4, 0, false, .03);
  d.line(F.apron.a, F.apron.near + s * 1.2, F.apron.b, F.apron.near + s * 1.2, .25, white, .06, 3, 3);
  F.stands.forEach(([u, v], i) => {
    d.line(u, F.lane, u, F.back, .3, yellow);
    d.line(u - 4, v - s * 6, u + 4, v - s * 6, .4, yellow, .07);
    for (const e of [-1, 1]) d.line(u + e * F.spacing * .46, F.lane + s * 12, u + e * F.spacing * .46, F.back - s * 12, .2, white, .06, 2, 2);
    d.figures(String(i + 1), u + 6, v - s * 14, 3.4, white, .07, s > 0 ? Math.PI : 0);
    d.stain('oil', u - 1.2, v + s * 2, 3 + 2 * hash(i, 1), 2.4, hash(i, 3), true); d.stain('grime', u, v, 12, 16, 0, true);
  });
  for (let i = 0; i < 22; i++) { const u = F.apron.a + (F.apron.b - F.apron.a) * hash(i, 61), v = F.apron.near + (F.apron.far - F.apron.near) * hash(i, 62); d.stain(hash(i, 63) > .5 ? 'grime' : 'scuff', u, v, 5 + 8 * hash(i, 64), 4 + 6 * hash(i, 65), hash(i, 66) * 3, true); }
}
// A patch of houses on a grid of streets, in the site's own metres, turned by `yaw`: a town, a village, a housing
// area. `keep(x, z)` says where one may stand.
function town(d, cx, cz, across, deep, {yaw = 0, block = 64, seed = 1, fill = .78, keep = () => true, tall = .08, roofs = [P.roofRed, P.roofGrey, P.roofBlue, P.roofGreen, P.roofFlat, P.roofGrey]} = {}) {
  d.in(cx, cz, yaw, () => {
    const nx = Math.round(across / block), nz = Math.round(deep / block);
    for (let i = 0; i <= nx; i++) { const x = -across / 2 + i * block, [a, b] = [d.where(x, -deep / 2), d.where(x, deep / 2)]; if (keep(...a) && keep(...b)) d.run(x, -deep / 2, x, deep / 2, i % 4 ? 5 : 7.5, 0, P.tarmac, .05); }
    for (let j = 0; j <= nz; j++) { const z = -deep / 2 + j * block, [a, b] = [d.where(-across / 2, z), d.where(across / 2, z)]; if (keep(...a) && keep(...b)) d.run(-across / 2, z, across / 2, z, j % 3 ? 5 : 7.5, 0, P.tarmac, .05); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 4; k++) {
      const h = (n) => hash(seed * 977 + i * 131 + j * 17 + k * 5, n);
      if (h(1) > fill) continue;
      const x = -across / 2 + (i + .27 + .46 * (k % 2)) * block + (h(2) - .5) * 5, z = -deep / 2 + (j + .27 + .46 * (k >> 1)) * block + (h(3) - .5) * 5, [wx, wz] = d.where(x, z);
      if (!keep(wx, wz) || d.taken(wx, wz, 3)) continue;
      const big = h(4) < tall, l = big ? 22 + 10 * h(5) : 9 + 9 * h(5), w = big ? 13 : 7 + 4 * h(6), high = big ? 7 + 6 * h(7) : 3.2 + 2 * h(7), yaw = h(8) > .5 ? 0 : Math.PI / 2;
      // (a house is a block and its roof and nothing more: there are thousands of them)
      const wall = h(11) > .5 ? P.cream : P.render, roof = roofs[Math.floor(h(9) * roofs.length)];
      d.claim(x, z, l, w, 2, yaw); d.box(x, z, l, w, high, wall, 0, yaw);
      if (big) d.plate(x, z, l - .6, w - .6, P.roofFlat, high + .03, yaw); else d.taper(x, z, l + .8, w + .8, 1.2 + w * .12, roof, high, yaw, h(10) > .35 ? Math.max(.1, 1 - w / l) : 1, 0);
    }
  });
}
// Rice fields: a patchwork of small flat plots between low bunds, each at its own stage (flooded, green, ripening, stubble).
function paddies(d, x0, z0, x1, z1, {seed = 1, keep = () => true, y = .04} = {}) {
  const stages = [rgb(0x5f6e44, .3, .5), rgb(0x667548, .3, .5), rgb(0x586842, .32, .5), rgb(0x6c744a, .3, .52), rgb(0x777852, .3, .54), rgb(0x4b5e4e, .14, .45), rgb(0x736c50, .34, .56), rgb(0x627245, .3, .5), rgb(0x5c6b45, .3, .5)];
  for (let z = z0, j = 0; z < z1; j++) {
    const deep = 46 + 34 * hash(seed, j);
    for (let x = x0, i = 0; x < x1; i++) {
      const wide = 60 + 70 * hash(seed + j * 37, i), cx = x + wide / 2, cz = z + deep / 2;
      if (keep(cx, cz) && keep(x, z) && keep(x + wide, z + deep) && !d.taken(cx, cz, 6)) d.plate(cx, cz, wide - 2.4, deep - 2.4, stages[Math.floor(hash(seed + i * 13, j * 7 + 3) * stages.length)], y);
      x += wide;
    }
    z += deep;
  }
}
// Whether a patch of cover is kept at (x, z): everywhere within `full` metres of the middle of a square ground,
// nowhere beyond `none`, and between the two in irregular patches some hundreds of metres across that grow fewer.
function patchy(x, z, full, none, seed = 1) {
  const m = Math.max(Math.abs(x), Math.abs(z));
  if (m <= full) return true;
  if (m >= none) return false;
  const size = 380, i = Math.floor(x / size), j = Math.floor(z / size), fx = x / size - i, fz = z / size - j, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const at = (a, b) => hash(seed * 101 + a, b * 7 + 11), n = (at(i, j) * (1 - sx) + at(i + 1, j) * sx) * (1 - sz) + (at(i, j + 1) * (1 - sx) + at(i + 1, j + 1) * sx) * sz;
  return n > .08 + .84 * (m - full) / (none - full);
}
// The perimeter of a field: a patrol road with a fence outside it, round an outline given in the field's frame.
function perimeter(d, outline) { const loop = [...outline, outline[0]]; d.road(loop, 5, P.gravel, .04); d.fence(loop.map(([u, v], i) => [u, v]), 2.6); }
// The uncrewed aircraft detachment's ground station: shelters, a satellite terminal and its aerials.
function groundStation(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 46, 30, P.fresh, .04); for (const x of [-12, 0]) { d.box(x, -4, 9, 2.6, 2.7, rgb(0xb9b5a8, .9, .6), .2); d.plate(x, -4, 8.6, 2.3, P.roofGrey, 2.92); }
    d.dish(13, -6, 3.2, .8); d.dish(15, 6, 2.2, 2.2); d.aerial(-18, 8, 18); d.box(2, 7, 6, 2.4, 2.4, P.galv, .1); d.fence([[-23, -15], [23, -15], [23, 15], [-23, 15], [-23, -15]], 2.4); d.claim(0, 0, 50, 34); });
}

// ------------------------------------------------------------------------------------------------- Andersen
function andersen(g, F, rnd) {
  const site = p => toSite(F, p), top = F.elevation;
  sea(g, 9000, 0x163f5c);
  // Guam's north end: the base's ground is a rectangle of the island, cut where the island runs on to the south and
  // west; the sea lies north and east of it, over a fringing reef.
  const ground = [[-4500, 4500], [-4500, -3100], [-3300, -3350], [-1800, -3250], [-300, -3420], [1300, -3300], [2500, -3050], [3300, -2300], [3620, -1200], [3500, 200], [3700, 1500], [3450, 2900], [3600, 4500]];
  land(g, ground, {h: 3, color: 0x6a7557, kind: 'scrub', edge: 'beach', mainland: true});
  shallows(g, 0, -3600, 3600, 520, 0x4fb3ad, .5, {depth: 1.6, reef: true}); shallows(g, 3750, 300, 520, 3200, 0x4fb3ad, .5, {depth: 1.6, reef: true}); shallows(g, 3000, -2900, 900, 800, 0x4fb3ad, .5, {depth: 1.8, reef: true});
  // the plateau: limestone cliffs above a narrow coastal terrace, and forest on top
  const plateau = rounded([[-3950, 3950], [-3950, -2350], [-2300, -2600], [-600, -2640], [900, -2560], [2050, -2250], [2700, -1500], [2900, -300], [2820, 1100], [2900, 2500], [2850, 3950]], 5);
  land(g, plateau, {h: top, color: 0x5d6b4c, kind: 'scrub', edge: 'wall'});
  // the airfield itself is kept mown
  land(g, box(-1980, -720, 1960, 640).map(site), {h: top + .03, color: 0x5f6c48, kind: 'grass', edge: 'none'});
  const pave = pavements(g, F), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), N = F.north, s = F.side;
  // the far runway's side: cross taxiways between the two runways, its parallel taxiway and the north ramp
  for (const u of N.cross) pave.lay(link(u, F.runways[1].v + 30.5, F.runways[0].v - 30.5), pave.concrete);
  pave.lay(box(N.cross[0] - 11.5, N.taxiway - 11.5, N.cross.at(-1) + 11.5, N.taxiway + 11.5), pave.concrete);
  for (const u of [N.cross[0], -700, 0, 700, N.cross.at(-1)]) pave.lay(link(u, N.taxiway + 11.5, F.runways[1].v - 30.5), pave.concrete);
  pave.lay(box(N.apron.a, N.apron.near, N.apron.b, N.apron.far), pave.concrete);
  for (const u of [-560, 160]) pave.lay(link(u, N.apron.near, N.taxiway - 11.5, 11.5, 12), pave.concrete);
  const fenceLine = [[-2250, -1750], [1950, -1750], [2050, 1250], [1500, 2450], [-1900, 2450], [-2300, 1200]];
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F);
      d.line(N.cross[0], N.taxiway, N.cross.at(-1), N.taxiway, .3, yellow);
      for (const u of N.cross) d.line(u, F.runways[1].v, u, F.runways[0].v, .3, yellow);
      for (const u of [-700, 700]) d.line(u, N.taxiway, u, F.runways[1].v, .3, yellow);
      // the north ramp: helicopter spots
      for (let i = 0; i < 6; i++) d.helipad(N.apron.a + 90 + i * 160, (N.apron.near + N.apron.far) / 2, 14, slab);
      // the long main apron east of the detachment's stands: nose-in bays for the heavy aircraft
      for (let u = -640; u <= F.apron.b - 110; u += 150) { d.line(u, F.lane, u, F.back - 60, .3, yellow); d.line(u - 9, F.back - 60, u + 9, F.back - 60, .4, yellow, .07); d.stain('oil', u, F.back - 110, 5, 4, 0, true); d.stain('grime', u, F.back - 120, 30, 44, 0, true);
        for (const e of [-1, 1]) d.line(u + e * 68, F.lane + 16, u + e * 68, F.back - 24, .2, white, .06, 2, 2); }
    }, .3);
    // ---- the detachment's hangars behind its stands, and the heavy hangars and docks along the back of the apron
    const back = F.apron.far;
    for (const u of [-1170, -930]) d.hall(u, back + 54, 100, 74, 24, {yaw: Math.PI, open: u < -1000 ? .5 : 0});
    groundStation(d, -1395, back + 44);
    for (const [u, l] of [[-520, 96], [-330, 96], [200, 130], [420, 96], [900, 110]]) d.hall(u, back + 52, l, 70, 22, {yaw: Math.PI, roof: P.roofGrey});
    d.shed(-730, back + 38, 70, 40, 12, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI, apron: 10}); d.shed(640, back + 36, 90, 38, 11, {roof: P.roofBlue, doors: 4, seed: 4, yaw: Math.PI, apron: 10});
    d.shed(1120, back + 34, 80, 34, 10, {roof: P.roofGrey, doors: 3, seed: 5, yaw: Math.PI, apron: 10});
    d.tower(-40, back + 60, 44); d.shed(60, back + 44, 60, 22, 8, {style: 'flat', seed: 6}); d.carPark(60, back + 82, 20, 1, {seed: 3, fill: .6});
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back + 6, 24, Math.PI / 2);
    lights.lamp(-40, back + 60, 'white', 3.4, 45); lights.lamp(-40, back + 60, 'red', 1, 47);
    // fire station by the taxiway, the fuel farm and its pump house east of the apron
    d.shed(1420, 700, 44, 20, 7, {roof: P.roofRed, doors: 5, seed: 7, yaw: Math.PI / 2, apron: 14});
    d.tankFarm(1640, 1050, 2, 3, 14, 14); d.tankFarm(1480, 1380, 3, 1, 9, 11); d.box(1560, 1210, .6, 150, .6, P.pipe, .4);
    // ---- the base south of the flight line: one road behind the hangars, the streets of the base, quarters beyond
    d.road([[-1850, 1090], [1900, 1090]], 9); d.road([[-1850, 1420], [1500, 1420]], 7); d.road([[-1850, 1800], [1500, 1800]], 7); d.road([[-1750, 2360], [1450, 2360]], 6);
    for (const u of [-1700, -1100, -500, 100, 700, 1300]) d.road([[u, 1090], [u, 2360]], u % 600 ? 6 : 7);
    d.road([[1900, 1090], [1980, 300], [1960, -900], [1750, -1680]], 7); d.road([[-1850, 1090], [-2180, 400], [-2180, -1000], [-1900, -1680]], 7); d.road([[-1900, -1680], [1750, -1680]], 6);
    d.block(-1400, 1180, 120, 20, 4, {seed: 11}); d.carPark(-1400, 1218, 30, 1, {seed: 5, fill: .6}); d.block(-800, 1190, 90, 18, 3, {seed: 12}); d.shed(-250, 1200, 110, 44, 12, {roof: P.roofBlue, doors: 5, seed: 13, apron: 12});
    d.shed(380, 1200, 120, 50, 13, {roof: P.roofGrey, doors: 5, seed: 14, apron: 12}); d.shed(1000, 1210, 100, 44, 12, {roof: P.roofBlue, doors: 4, seed: 15, apron: 12}); d.containers(1000, 1300, 6, 4, 2, {seed: 5});
    for (const u of [-1400, -800, -200, 400, 1000]) for (const v of [1540, 1620, 1700]) if (hash(u, v) > .2) d.block(u + 40 * (hash(v, u) - .5), v, 96, 15, 3 + Math.floor(hash(u + 1, v) * 3), {hip: hash(u, v + 2) > .5, roof: P.roofRed, seed: Math.round(u + v)});
    d.plate(-1100 + 300, 1960, 150, 96, P.lawn, .05); d.court(-500 - 300, 1900); d.court(-500 - 300, 1930); d.shed(-200, 1940, 70, 40, 10, {roof: P.roofGreen, style: 'vault', seed: 16}); d.carPark(-200, 1990, 24, 2, {seed: 7, fill: .5});
    d.shed(500, 1930, 90, 60, 9, {roof: P.roofGrey, style: 'flat', seed: 17}); d.carPark(500, 2020, 30, 2, {seed: 8, fill: .7}); d.cyl(1150, 1950, 9, 3, P.concrete); d.cyl(1150, 1950, 11, 9, P.tank, 22); for (let i = 0; i < 6; i++) d.pole(1150 + 8 * Math.cos(i), 1950 + 8 * Math.sin(i), .5, 22, P.steel);
    d.claim(1150, 1950, 26, 26);
    // ---- north of the far runway: the north ramp's hangars, and the munitions area, earth-covered magazines in rows
    for (const u of [-520, -300]) d.hall(u, N.apron.far - 50, 80, 60, 18, {roof: P.roofGrey}); d.shed(-60, N.apron.far - 34, 70, 30, 9, {roof: P.roofBlue, doors: 3, seed: 21, apron: 10}); d.shed(180, N.apron.far - 30, 50, 24, 7, {style: 'flat', seed: 22});
    for (let u = N.apron.a + 60; u < N.apron.b; u += 190) { d.mast(u, N.apron.far - 6, 24, Math.PI / 2); lights.lamp(u, N.apron.far - 6, 'flood', 2.6, 24); lights.pools.push([u, N.apron.far + 34, 78]); }
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) {
      const u = -1900 + i * 190 + (j % 2) * 60, v = -1230 - j * 150;
      d.taper(u, v, 34, 26, 6.5, P.earth, 0, 0, .5, .45); d.box(u, v + 13.4, 12, .8, 5, P.concrete); d.box(u, v + 13.9, 5, .3, 3.6, P.door); d.plate(u, v + 24, 16, 20, P.fresh, .05); d.claim(u, v + 6, 40, 46);
    }
    for (const j of [0, 1, 2]) d.road([[-2000, -1195 - j * 150], [-640, -1195 - j * 150]], 6); d.road([[-640, -1195], [-640, -1500]], 6); d.road([[-640, -1195], [-560, -880]], 6);
    d.fence([[-2040, -1140], [-600, -1140], [-600, -1640], [-2040, -1640], [-2040, -1140]], 2.8);
    // navigation aids and the satellite station on the cliff side
    d.cyl(1100, -980, 6, 5, P.cream); d.cone(1100, -980, 7.5, 3, P.white, 5); d.claim(1100, -980, 20, 20); d.aerial(1250, -1150, 30);
    for (const [u, v, r] of [[1500, -1320, 9], [1580, -1250, 6], [1420, -1260, 6]]) { d.cyl(u, v, r * .6, 3, P.cream); d.ball(u, v, r, P.white, 3 + r * .7); d.claim(u, v, r * 2 + 6, r * 2 + 6); }
    d.shed(1500, -1420, 40, 16, 5, {style: 'flat', seed: 23});
    perimeter(d, fenceLine);
  });
  d.build(g, top);
  const inner = fenceLine.map(site), field = (x, z) => { const [u, v] = toField(F, [x, z]); return u > -1950 && u < 1900 && v > -900 && v < 1000; };
  const edge = plateau, onTop = (x, z) => within(edge, x, z);
  dress(g, rnd, -3700, -2500, 2800, 3800, {trees: 400, huts: 0, y: top, keep: (x, z) => onTop(x, z) && !field(x, z) && !d.taken(x, z, 9) && !(within(inner, x, z) && hash(Math.round(x), Math.round(z)) < .55)});
  dress(g, rnd, -4400, -3300, 3600, 4400, {trees: 150, huts: 0, y: 3, keep: (x, z) => !onTop(x, z)});
  // housing off base to the south-west, on the plateau
  const e = draft(); town(e, -3100, 2500, 900, 1500, {seed: 5, block: 70, fill: .7, keep: (x, z) => onTop(x, z), roofs: [P.roofGrey, P.roofRed, P.roofFlat]}); e.build(g, top);
  return {d, lights, turn, y: top + .3, tower: [-40, F.apron.far + 60, 45]};
}

// ------------------------------------------------------------------------------------------------- Basa
function basa(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p);
  // the Pampanga plain: every side of this ground is country that runs on
  // (the same rough country as the sheet that carries it on, so that the cut does not show; the fields lie on it)
  land(g, rect(-3500, -3500, 3500, 3500), {h: top, color: 0x5a6745, kind: 'scrub', edge: 'none', mainland: true});
  // the lahar river from the Zambales mountains: a broad bed of grey sand across the north-west corner, drawn
  // down to a thread toward the edges of this ground, beyond which nothing carries it on
  const bed = [[-3380, -1750], [-2600, -1900], [-1700, -2500], [-800, -2750], [-100, -3150], [140, -3390], [100, -3400], [-300, -3260], [-1000, -3150], [-1900, -2950], [-2800, -2350], [-3390, -1800]];
  land(g, bed, {h: top + .04, color: 0xb9b3a2, kind: 'sand', edge: 'none'});
  const fenceLine = [[-1560, 240], [1560, 240], [1560, -330], [900, -700], [-900, -700], [-1560, -330]];
  // the airfield's own ground inside the fence is mown
  land(g, fenceLine.map(site), {h: top + .03, color: 0x5f6c48, kind: 'grass', edge: 'none'});
  const pave = pavements(g, F), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), s = F.side, back = F.apron.far;
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => paintField(d, F), .3);
    // ---- the flight line on the western side: the air force's shelters and hangars, and the new apron's hangar
    d.hangars(-420, back - 24, 4, 26, 34, 9, {open: [1]}); d.hall(-250, back - 42, 86, 60, 18, {open: .4}); d.hall(-110, back - 40, 70, 56, 16);
    groundStation(d, 20, back - 30);
    d.hangars(250, back - 24, 6, 26, 34, 9, {open: [2, 5]}); d.shed(440, back - 26, 60, 30, 9, {roof: P.roofGrey, doors: 3, seed: 3, apron: 9});
    d.tower(600, -300, 30, {yaw: Math.PI}); d.shed(690, -250, 40, 18, 6.5, {roof: P.roofRed, doors: 4, seed: 4, apron: 12});
    lights.lamp(600, -300, 'white', 3.2, 31); lights.lamp(600, -300, 'red', 1, 33);
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back - 6, 24, Math.PI / 2);
    // fuel, stores and the base behind
    d.tankFarm(-720, -480, 2, 2, 8, 10); d.shed(-560, -560, 80, 34, 10, {roof: P.roofBlue, doors: 4, seed: 5, apron: 10}); d.shed(-420, -575, 70, 30, 9, {roof: P.roofGrey, doors: 3, seed: 6, apron: 10});
    d.road([[-900, -520], [840, -520]], 7); d.road([[-900, -640], [840, -640]], 6); for (const u of [-800, -300, 200, 700]) d.road([[u, -640], [u, -430]], 6);
    d.road([[700, -430], [700, -330], [640, -260]], 6);
    d.block(-150, -580, 90, 16, 3, {seed: 7}); d.carPark(-150, -548, 22, 1, {seed: 4, fill: .5}); d.block(60, -600, 70, 13, 3, {hip: true, roof: P.roofRed, seed: 8}); d.block(160, -600, 70, 13, 3, {hip: true, roof: P.roofRed, seed: 9});
    d.block(330, -590, 60, 13, 2, {hip: true, roof: P.roofRed, seed: 10}); d.shed(500, -585, 60, 30, 8, {roof: P.roofGreen, style: 'hip', seed: 11}); d.plate(640, -580, 40, 46, P.concrete, .05); d.court(640, -592); d.court(640, -568);
    d.containers(-640, -590, 3, 3, 2, {seed: 6}); d.aerial(780, -600, 30); d.cyl(840, -420, 5, 4, P.cream); d.ball(840, -420, 5.5, P.white, 7.5); d.claim(840, -420, 14, 14);
    // old dispersals east of the runway, grown over, and the glide-path hut
    for (const [u, v] of [[-800, 170], [-300, 190], [400, 180], [900, 165]]) { d.plate(u, v, 46, 40, P.old, .05); d.plate(u, 90 + (v - 90) / 2, 12, v - 90, P.old, .05); d.stain('grime', u, v, 40, 30, 0, true); }
    d.box(-900, 70, 4, 3, 2.6, P.white); d.pole(-894, 70, .2, 12, P.orange);
    perimeter(d, fenceLine);
  });
  // ---- the country: the highway west of the base, Floridablanca beyond it, villages, and rice fields everywhere else
  const inner = fenceLine.map(site), base = (x, z) => within(inner.map(([a, b]) => [a * 1.04, b * 1.04]), x, z), river = (x, z) => within(bed, x, z);
  const west = [[-3500, 1700], [-2400, 800], [-1700, -300], [-1500, -1500], [-1750, -2500]];
  d.road(west, 9); d.road([[-1650, -350], site([-800, -640])], 7); d.road([[-2400, 800], [-900, 2100], [600, 3500]], 7); d.road([[1500, -3500], [2100, -1200], [3500, -300]], 6);
  const free = (x, z) => !base(x, z) && !river(x, z) && Math.abs(x) < 3440 && Math.abs(z) < 3440;
  town(d, -2700, 1650, 1300, 1700, {yaw: .5, seed: 2, fill: .82, keep: free, block: 58});
  town(d, -1050, 2550, 700, 600, {yaw: -.7, seed: 3, fill: .7, keep: free, block: 60}); town(d, 2450, -1050, 600, 500, {yaw: .3, seed: 4, fill: .7, keep: free, block: 60}); town(d, 1800, 2300, 500, 500, {yaw: 1.1, seed: 6, fill: .65, keep: free, block: 60});
  town(d, -2450, -850, 500, 700, {yaw: .2, seed: 7, fill: .7, keep: free, block: 60});
  // (the fields thin out in patches toward the edges of this ground: a straight edge of rice would show from the air)
  paddies(d, -3480, -3480, 3480, 3480, {seed: 3, keep: (x, z) => free(x, z) && patchy(x, z, 2300, 3440, 3)});
  d.build(g, top);
  dress(g, rnd, -3450, -3450, 3450, 3450, {trees: 330, huts: 0, y: top, keep: (x, z) => !base(x, z) && !river(x, z) && (d.taken(x, z, 26) || hash(Math.round(x / 9), Math.round(z / 9)) < .16) && !d.taken(x, z, 4)});
  return {d, lights, turn, y: top + .3, tower: [600, -300, 31]};
}

// ------------------------------------------------------------------------------------------------- Antonio Bautista
function bautista(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p);
  sea(g, 7000, 0x15405c);
  // Puerto Princesa: the town lies between its bay, to the south-west, and the Sulu Sea, to the east; the runway
  // crosses from one side to the other. The ground runs on to the north, the west and, down the peninsula, the south.
  const ground = [[-3500, -3500], [1350, -3500], [1500, -2600], [1820, -1500], [1760, -500], [1900, 400], [1700, 1400], [1850, 2500], [1600, 3500], [-650, 3500], [-900, 2750], [-1500, 2050], [-1750, 1500], [-2500, 1250], [-3500, 950]];
  land(g, ground, {h: top, color: 0x6f7c56, kind: 'scrub', edge: 'beach', mainland: true});
  shallows(g, 2300, 0, 620, 3400, 0x3a9c9c, .5, {depth: 3, reef: true}); shallows(g, -2300, 2500, 1500, 1200, 0x2f8f96, .5, {depth: 6});
  const pave = pavements(g, F, {runwayKind: 'tarmac', runwayColor: 0x5b5f62}), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), back = F.apron.far, V = F.civil;
  // the airport's side: its apron and the two links to the runway
  pave.lay(box(V.apron.a, V.apron.near, V.apron.b, V.apron.far), pave.concrete);
  for (const u of V.links) pave.lay(link(u, V.apron.near, F.runways[0].v - F.runways[0].width / 2), pave.concrete);
  const fenceLine = [[-1700, -110], [-800, -110], [-800, -470], [-60, -470], [-60, -110], [1180, -110], [1180, 270], [640, 560], [-420, 560], [-420, 270], [-1700, 270]];
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F);
      for (const u of V.links) d.line(u, F.runways[0].v, u, V.apron.near - 30, .3, yellow);
      d.line(V.apron.a + 30, V.apron.near - 30, V.apron.b - 30, V.apron.near - 30, .3, yellow);
      for (let i = 0; i < 4; i++) { const u = V.apron.a + 110 + i * 130; d.line(u, V.apron.near - 30, u, V.apron.far + 40, .3, yellow); d.line(u - 6, V.apron.far + 40, u + 6, V.apron.far + 40, .4, yellow, .07); d.stain('grime', u, V.apron.far + 75, 28, 36, 0, true); d.stain('oil', u, V.apron.far + 70, 4, 3, 0, true); }
    }, .3);
    // ---- the air base on the south side: hangars behind the apron, the detachment's shelter, the tower
    d.hall(-180, back + 44, 80, 58, 17, {yaw: Math.PI, open: .3}); d.hangars(120, back + 24, 3, 28, 36, 10, {yaw: Math.PI, open: [0]}); d.shed(330, back + 28, 70, 34, 10, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI, apron: 10});
    groundStation(d, 470, back + 30, Math.PI);
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back + 6, 24, Math.PI / 2);
    d.tankFarm(-520, 430, 2, 2, 7, 9); d.road([[-420, 500], [620, 500]], 7); for (const u of [-300, 60, 420]) d.road([[u, 500], [u, back + 100 > 500 ? 500 : back + 100]], 6);
    d.block(-60, 520, 70, 14, 3, {seed: 5}); d.block(200, 525, 80, 13, 2, {hip: true, roof: P.roofRed, seed: 6}); d.shed(420, 520, 50, 24, 7, {roof: P.roofBlue, doors: 2, seed: 7});
    // ---- the airport on the north side: terminal, car park, tower, fire station, freight shed
    d.shed(-440, V.apron.far - 50, 170, 46, 13, {roof: P.roofGrey, style: 'vault', seed: 8}); d.shed(-440, V.apron.far - 86, 120, 20, 7, {style: 'flat', seed: 9}); d.carPark(-440, V.apron.far - 122, 44, 2, {seed: 9, fill: .7});
    d.tower(-700, V.apron.far - 60, 32); lights.lamp(-700, V.apron.far - 60, 'white', 3.2, 33); lights.lamp(-700, V.apron.far - 60, 'red', 1, 35);
    d.shed(-190, V.apron.far - 40, 50, 26, 8, {roof: P.roofBlue, doors: 2, seed: 10, apron: 10}); d.shed(-120, -200, 36, 16, 6.5, {roof: P.roofRed, doors: 4, seed: 11, yaw: Math.PI / 2, apron: 12});
    for (let u = V.apron.a + 60; u < V.apron.b; u += 160) { d.mast(u, V.apron.far - 6, 24, Math.PI / 2); lights.lamp(u, V.apron.far - 6, 'flood', 2.6, 24); lights.pools.push([u, V.apron.far + 34, 78]); }
    d.road([[-800, -430], [-60, -430]], 8);
    d.box(700, -80, 4, 3, 2.6, P.white); d.pole(706, -80, .2, 12, P.orange);
    perimeter(d, fenceLine);
  });
  // ---- the town: the main road along the runway's north side and round its western end to the port, streets everywhere
  const inner = fenceLine.map(site), base = (x, z) => within(inner.map(([a, b]) => [a + 30 * Math.sign(a), b + 30 * Math.sign(b)]), x, z), onLand = (x, z) => within(ground, x, z) && within(ground, x + 60, z) && within(ground, x - 60, z) && within(ground, x, z + 60) && within(ground, x, z - 60);
  const free = (x, z) => !base(x, z) && onLand(x, z);
  d.road([[-3500, -700], [-1900, -560], site([-800, -470]), site([-60, -500]), [1500, -620]], 9); d.road([[-1900, -560], [-1950, 600], [-1650, 1450]], 9); d.road([[-1950, 600], [-500, 780], [700, 900], [1500, 1900]], 7); d.road([[-500, 780], [-700, 2400]], 7);
  d.road([[-1000, -3500], [-900, -600]], 7); d.road([[900, -3500], [1100, -650]], 6);
  town(d, -2650, 250, 1500, 1500, {yaw: .12, seed: 2, fill: .86, keep: free, block: 56, tall: .16}); town(d, -1250, 1150, 1100, 900, {yaw: .35, seed: 3, fill: .82, keep: free, block: 56, tall: .14});
  town(d, -2300, -1500, 2000, 1500, {yaw: -.08, seed: 4, fill: .7, keep: free, block: 62}); town(d, 200, -1600, 2200, 1700, {yaw: .1, seed: 5, fill: .55, keep: free, block: 66});
  town(d, 500, 1900, 1900, 1800, {yaw: -.2, seed: 6, fill: .5, keep: free, block: 66}); town(d, -350, 3000, 700, 800, {yaw: .3, seed: 7, fill: .5, keep: free, block: 64});
  // the port on the bay: a pier and its sheds
  d.plate(-1900, 1620, 60, 300, P.concrete, .8, .35); d.shed(-1720, 1460, 80, 30, 9, {roof: P.roofBlue, doors: 3, seed: 12, yaw: .35}); d.shed(-1600, 1560, 60, 26, 8, {roof: P.roofGrey, doors: 2, seed: 13, yaw: .35}); d.containers(-1500, 1650, 4, 4, 2, {seed: 8, yaw: .35});
  d.build(g, top);
  dress(g, rnd, -3450, -3450, 1900, 3450, {trees: 400, huts: 0, y: top, keep: (x, z) => free(x, z) && !d.taken(x, z, 5) && hash(Math.round(x / 7), Math.round(z / 7)) < .5});
  return {d, lights, turn, y: top + .3, tower: [-700, V.apron.far - 60, 33]};
}

const LAYOUT = {ANDERSEN: andersen, BASA: basa, BAUTISTA: bautista};
export const BASE_KEYS = Object.keys(LAYOUT);
// Build one base as it stands: `place` is its entry in blue-bases.js basePlaces(). With the exercise (`world`) the
// field's lights come on with the dusk at that place. Returns what the sensor view asks of anything it stands up.
export function buildBaseScene(place, world = null) {
  const F = FIELDS[place.base], group = new THREE.Group();
  group.name = place.key;
  const made = LAYOUT[place.base](group, F, random('blue/' + place.base));
  finishGround(group, place.extent_m);
  const lit = lightMeshes(made.lights, F, made.turn, made.y), epoch = world ? Date.parse(world.epoch) : null, beaconAt = made.lights.lamps.length / 7;
  group.add(lit.group);
  // the beacon on the tower: a flash of white, then of green, every few seconds (the last two lamps laid on the tower are its)
  const colour = lit.group.children[0].geometry.attributes.color, size = lit.group.children[0].geometry.attributes.size, towerLamp = (() => { const p = lit.group.children[0].geometry.attributes.position; for (let i = 0; i < beaconAt; i++) if (Math.abs(p.getY(i) - made.tower[2]) < .01) return i; return -1; })();
  return {group, extent: place.extent_m, evidence: [], claims: made.d.claims,
    animate(t) {
      group.userData.animate?.(t);
      const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (4 - sun) / 8));
      lit.night.value = k * k * (3 - 2 * k);
      if (towerLamp >= 0) { const phase = (t % 6) / 6, flash = phase < .12 ? 1 : phase > .5 && phase < .62 ? 2 : 0; colour.setXYZ(towerLamp, ...(flash === 2 ? LAMP.green : LAMP.white)); size.setX(towerLamp, flash ? 4.2 : .4); colour.needsUpdate = size.needsUpdate = true; }
    },
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial && (o.name === 'airfield lights' || o.name === 'flood pools')) o.material.dispose(); }); }};
}

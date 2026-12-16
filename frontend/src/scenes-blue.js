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
import {CURVE} from './earth-curve.js';
import * as THREE from 'three';
import {C, look, kit, kitMesh, tone} from './target-core.js';
import {sea, land, rect, dress, shallows, rounded, random, finishGround} from './target-ground.js';
import {draft, paint, hash, P} from './target-works.js';
import {sunElevation} from './geo.js';
import {FIELDS, toSite, toField, padOf} from './blue-bases.js';
import {rampMesh} from './ramp-aircraft.js';
import {groveMesh} from './scenes-hainan.js';
import {seaTiles} from './target-water.js';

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
uniform vec3 wfCurve; vec4 wfCurved(vec4 w){ vec2 o = w.xz - wfCurve.xy; w.y -= wfCurve.z * dot(o, o); return w; }
void main(){ vec4 mv = viewMatrix * wfCurved(modelMatrix * vec4(position, 1.)); gl_Position = projectionMatrix * mv; float px = size * projectionMatrix[1][1] * 520. / max(1., -mv.z);
  // By day only the lens is visible. The soft halo blooms as the light fades.
  vColor = color; vSize = px; gl_PointSize = mix(clamp(px * .12, 1., 3.), clamp(px, 2.2, 20.), uNight); }`;
const lampFragment = `uniform float uNight; uniform float wfSensor; varying vec3 vColor; varying float vSize;
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = 1. - smoothstep(.35, 1., d);
  // a lamp smaller than a pixel is as much dimmer as it is smaller
  float far = clamp(vSize / 2.2, .5 * uNight, 1.);
  if (wfSensor > .5 && wfSensor < 1.5) discard;
  vec3 c = wfSensor > 1.5 ? vec3(.85) : vColor; float k = wfSensor > 1.5 ? .3 : mix(.035, 1., uNight);
  gl_FragColor = vec4(c, a * k * far); }`;
const poolVertex = 'uniform vec3 wfCurve; vec4 wfCurved(vec4 w){ vec2 o = w.xz - wfCurve.xy; w.y -= wfCurve.z * dot(o, o); return w; } attribute vec2 spread; varying vec2 vSpread; void main(){ vSpread = spread; gl_Position = projectionMatrix * viewMatrix * wfCurved(modelMatrix * vec4(position, 1.)); }';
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
  const points = new THREE.Points(g, new THREE.ShaderMaterial({uniforms: {...uniforms, wfCurve: {value: CURVE}}, vertexShader: lampVertex, fragmentShader: lampFragment, transparent: true, depthWrite: false}));
  points.name = 'airfield lights'; points.frustumCulled = false; points.renderOrder = 6;
  const pa = [], ps = [];
  for (const [u, v, r] of lights.pools) for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * Math.PI, b = (i + 1) / 20 * 2 * Math.PI; pa.push(u, .16, v, u + r * Math.cos(a), .16, v + r * Math.sin(a), u + r * Math.cos(b), .16, v + r * Math.sin(b)); ps.push(0, 0, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)); }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); pg.setAttribute('spread', new THREE.Float32BufferAttribute(ps, 2));
  const pool = new THREE.Mesh(pg, new THREE.ShaderMaterial({uniforms: {...uniforms, wfCurve: {value: CURVE}}, vertexShader: poolVertex, fragmentShader: poolFragment, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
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
  // the holding pad inboard of each end link, and a turning pad on the far side of each end of the runway
  for (const dir of [1, -1]) {
    const pad = padOf(F, dir), [a, v0, b, v1] = pad.box, end = dir > 0 ? rw.a : rw.b;
    lay(box(a, v0, b, v1), concrete);
    lay([[end, rw.v - F.side * rw.width / 2], [end + dir * 90, rw.v - F.side * rw.width / 2], [end + dir * 66, rw.v - F.side * (rw.width / 2 + 26)], [end + dir * 14, rw.v - F.side * (rw.width / 2 + 26)]], runwayKind === 'tarmac' ? asphalt : concrete);
  }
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
  // the holding pads: the lane to the end link, and for each place the slanting line through it, a stop bar and its number
  for (const dir of [1, -1]) {
    const pad = padOf(F, dir);
    d.line(pad.link, pad.lane, pad.bays.at(-1).u - dir * Math.abs(pad.bayV - pad.lane), pad.lane, .3, yellow);
    for (const bay of pad.bays) {
      const out = Math.abs(tw - bay.v), on = Math.abs(bay.v - pad.lane);
      d.line(bay.u + dir * out, tw, bay.u - dir * on, pad.lane, .3, yellow);
      d.line(bay.u - dir * 6.4 - s * 2.8, bay.v - s * 6.4 + dir * 2.8, bay.u - dir * 6.4 + s * 2.8, bay.v - s * 6.4 - dir * 2.8, .4, yellow, .07);
      d.figures(String(bay.index + 1), bay.u + dir * 13, bay.v - s * 6, 3.2, white, .07, s > 0 ? Math.PI : 0);
      d.stain('oil', bay.u + dir * 3, bay.v + s * 3, 3, 2.2, 0, true); d.stain('grime', bay.u, bay.v, 14, 12, 0, true);
    }
    d.figures('HOLD', pad.link + dir * 26, pad.lane - s * 8, 3, white, .07, s > 0 ? Math.PI : 0);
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
function town(d, cx, cz, across, deep, {yaw = 0, block = 64, seed = 1, fill = .78, keep = () => true, tall = .08, ragged = 0, roofs = [P.roofRed, P.roofGrey, P.roofBlue, P.roofGreen, P.roofFlat, P.roofGrey]} = {}) {
  d.in(cx, cz, yaw, () => {
    const nx = Math.round(across / block), nz = Math.round(deep / block);
    for (let i = 0; i <= nx; i++) { const x = -across / 2 + i * block, [a, b] = [d.where(x, -deep / 2), d.where(x, deep / 2)]; if (keep(...a) && keep(...b)) d.run(x, -deep / 2, x, deep / 2, i % 4 ? 5 : 7.5, 0, P.tarmac, .05); }
    for (let j = 0; j <= nz; j++) { const z = -deep / 2 + j * block, [a, b] = [d.where(-across / 2, z), d.where(across / 2, z)]; if (keep(...a) && keep(...b)) d.run(-across / 2, z, across / 2, z, j % 3 ? 5 : 7.5, 0, P.tarmac, .05); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (let k = 0; k < 4; k++) {
      const h = (n) => hash(seed * 977 + i * 131 + j * 17 + k * 5, n);
      if (h(1) > fill) continue;
      const x = -across / 2 + (i + .27 + .46 * (k % 2)) * block + (h(2) - .5) * 5, z = -deep / 2 + (j + .27 + .46 * (k >> 1)) * block + (h(3) - .5) * 5, [wx, wz] = d.where(x, z);
      // (a town does not end along a ruled line: toward its edges the plots thin out, a block at a time)
      if (ragged && Math.min(across / 2 - Math.abs(x), deep / 2 - Math.abs(z)) < ragged * (.15 + 1.1 * hash(seed * 7 + Math.floor(i / 2), Math.floor(j / 2)))) continue;
      if (!keep(wx, wz) || d.taken(wx, wz, 3)) continue;
      const big = h(4) < tall, l = big ? 22 + 10 * h(5) : 9 + 9 * h(5), w = big ? 13 : 7 + 4 * h(6), high = big ? 7 + 6 * h(7) : 3.2 + 2 * h(7), yaw = h(8) > .5 ? 0 : Math.PI / 2;
      // (a house is a block and its roof and nothing more: there are thousands of them)
      const wall = h(11) > .5 ? P.cream : P.render, roof = roofs[Math.floor(h(9) * roofs.length)];
      d.claim(x, z, l, w, 2, yaw); d.box(x, z, l, w, high, wall, 0, yaw);
      if (big) d.plate(x, z, l - .6, w - .6, P.roofFlat, high + .03, yaw); else d.taper(x, z, l + .8, w + .8, 1.2 + w * .12, roof, high, yaw, h(10) > .35 ? Math.max(.1, 1 - w / l) : 1, 0);
    }
  });
}
// The perimeter of a field: a patrol road with a fence outside it, round an outline given in the field's frame.
function perimeter(d, outline) { const loop = [...outline, outline[0]]; d.road(loop, 5, P.gravel, .04); d.fence(loop.map(([u, v], i) => [u, v]), 2.6); }

// Low, uneven tree lines seen beyond the field from a parked aircraft. Work
// in runway metres, including where the regional plain supplies the floor.
// Leave the approach clear and break the rows up into groves and grassy gaps.
function fieldEdge(g, d, F, bands, keep = () => true) {
  const rnd = random('field edge/' + F.id), trees = [], bark = rgb(0x615540, .3, .46);
  const y = F.id === 'BASA' ? 3.02 : F.elevation;
  for (const [a, b, v, width, count] of bands) {
    for (let i = 0; i < count; i++) {
      const u = a + (b - a) * rnd(), side = v + width * rnd();
      const tall = 4 + 3 * rnd() + 1.5 * Math.sin(u / 76);
      for (let j = 0; j < 6; j++) {
        const [x, z] = toSite(F, [u + (rnd() - .5) * 68, side + (rnd() - .5) * 35]);
        if (!keep(x, z) || d.taken(x, z, 5)) continue;
        const palm = rnd() < .13, r = tall * (.7 + .66 * rnd());
        trees.push({x, z, y, r, palm, near: Math.abs(v) < 500 && r > 5});
        if (!palm) {
          d.box(x, z, .48, .48, r * .88, bark, y - F.elevation);
          trees.push({x: x + 2, z: z - 1.5, y: y - .55, r: r * .36});
        }
      }
    }
  }
  if (trees.length) {
    const mesh = groveMesh(trees);
    mesh.material = fieldLeaves(mesh.material);
    g.add(mesh);
  }
}

// Break the close canopy into sunlit boughs and fine sprays. The projections
// cross at different angles so the grain follows both sides and tops of trees.
// Mip filtering closes up the silhouettes when a tree is only a few pixels.
let leaves;
function fieldLeaves(shared) {
  if (leaves) return leaves;
  leaves = shared.clone();
  leaves.customProgramCacheKey = () => 'wf-field-leaves';
  leaves.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.uniforms.wfLeafMap = {value: seaTiles().grain};
    shader.vertexShader = 'varying vec3 wfBranch;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfBranch = position;');
    shader.fragmentShader = 'varying vec3 wfBranch;\nuniform sampler2D wfLeafMap;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec2 canopy = wfBranch.xz + wfBranch.y * vec2(.63, -.92);
      float clump = texture2D(wfLeafMap, canopy / 391.).r;
      float leaf = texture2D(wfLeafMap, (wfBranch.zy + wfBranch.x * vec2(.47, .74)) / 109.).g;
      float fleck = texture2D(wfLeafMap, canopy / 38.).b;
      float spray = .36 * clump + .42 * leaf + .22 * fleck;
      float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      if (spray < .48 - .48 * facing) discard;
      diffuseColor.rgb *= mix(vec3(.25, .31, .36), vec3(2.05, 1.87, 1.47), smoothstep(.31, .72, spray));
    `);
  };
  return leaves;
}
// The uncrewed aircraft detachment's ground station: shelters, a satellite terminal and its aerials.
function groundStation(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 46, 30, P.fresh, .04); for (const x of [-12, 0]) { d.box(x, -4, 9, 2.6, 2.7, rgb(0xb9b5a8, .9, .6), .2); d.plate(x, -4, 8.6, 2.3, P.roofGrey, 2.92); }
    d.dish(13, -6, 3.2, .8); d.dish(15, 6, 2.2, 2.2); d.aerial(-18, 8, 18); d.box(2, 7, 6, 2.4, 2.4, P.galv, .1); d.fence([[-23, -15], [23, -15], [23, 15], [-23, 15], [-23, -15]], 2.4); d.claim(0, 0, 50, 34); });
}

// A line of points with its corners cut, twice over; its two ends stay where they are.
function eased(points, times = 2) {
  let p = points;
  for (let k = 0; k < times; k++) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, e] = p[i + 1]; q.push([a * .75 + c * .25, b * .75 + e * .25], [a * .25 + c * .75, b * .25 + e * .75]); } q.push(p.at(-1)); p = q; }
  return p;
}
// The built-up middle of a base: a grid of streets and the lesser buildings that stand along them, wherever nothing
// named already stands. In the frame in force.
function quarter(d, u, v, across, deep, seed, {block = 96, fill = .55, tall = .45} = {}) {
  town(d, u, v, across, deep, {seed, block, fill, tall, keep: () => true, roofs: [P.roofGrey, P.roofFlat, P.roofRed, P.roofBlue, P.roofGrey, P.roofFlat]});
}
// ---- What an air base has, each drawn about its own point of the frame in force and turned by `yaw`.
const GRASSED = rgb(0x66714e, .45, .5), WATER = rgb(0x4d6b69, .05, .42), SAND = rgb(0xcbbf9d, .3, .54), CLAY = rgb(0xa6694a, .25, .58);
// An earth-covered magazine: a grassed mound, its concrete front and steel door on the `face` side, the loading
// apron before the door and a blast bank across the way from it.
function igloo(d, u, v, face = 1) {
  d.taper(u, v, 34, 26, 6.5, GRASSED, 0, 0, .5, .45); d.box(u, v + face * 13.4, 12, .8, 5, P.concrete); d.box(u, v + face * 13.9, 5, .3, 3.6, P.door);
  d.plate(u, v + face * 24, 16, 20, P.fresh, .05); d.berm(u - 17, v + face * 46, u + 17, v + face * 46, {base: 9, h: 3.6, seed: Math.round(u + v), paintOf: GRASSED}); d.claim(u, v + face * 12, 42, 70);
}
// A munitions storage area: rows of magazines facing each other across a road, inside its own double fence, with a
// guarded gate and lightning masts.
function magazines(d, u0, v0, cols, rows, {du = 66, dv = 124, lights = null} = {}) {
  for (let j = 0; j < rows; j++) {
    const v = v0 + j * dv;
    for (let i = 0; i < cols; i++) igloo(d, u0 + i * du, v, j % 2 ? -1 : 1);
    if (j % 2 === 0) d.road([[u0 - 50, v + 31], [u0 + (cols - 1) * du + 50, v + 31]], 6);
  }
  const a = u0 - 62, b = u0 + (cols - 1) * du + 62, c = v0 - 40, e = v0 + (rows - 1) * dv + (rows % 2 ? 66 : 40);
  d.road([[a + 12, c + 10], [a + 12, e - 10]], 6); d.road([[b - 12, c + 10], [b - 12, e - 10]], 6);
  for (const inset of [0, 7]) d.fence([[a - inset, c - inset], [b + inset, c - inset], [b + inset, e + inset], [a - inset, e + inset], [a - inset, c - inset]], 2.8);
  for (const [x, z] of [[a + 4, c + 4], [b - 4, c + 4], [a + 4, e - 4], [b - 4, e - 4], [(a + b) / 2, c + 4], [(a + b) / 2, e - 4]]) { d.pole(x, z, .2, 24, P.galv); lights?.lamp(x, z, 'red', .8, 24.5); }
  d.box(a - 12, (c + e) / 2, 5, 4, 3, P.cream); d.plate(a - 12, (c + e) / 2, 5.6, 4.6, P.roofFlat, 3.02);
  return [a, c, b, e];
}
// An engine test cell: the house the aircraft or the engine stands in, the exhaust tube behind it and the deflector
// the jet meets, on a pad of its own well away from everything else.
function testCell(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(6, 0, 110, 46, P.concrete, .05); d.shed(14, 0, 40, 22, 10, {roof: P.roofGrey, style: 'vault', plant: false}); d.box(36, 0, 4, 18, 8, P.door);
    d.lie(-20, 0, 3.4, 30, P.galv, 3.8); d.box(-38, 0, 3, 14, 9, P.concrete); d.taper(-41, 0, 5, 14, 9, P.concrete, 0, 0, .2, 1); d.box(22, 16, 10, 6, 3.4, P.cream); d.plate(22, 16, 10.4, 6.4, P.roofFlat, 3.42);
    d.stain('rubber', -44, 0, 16, 10, 0, true); d.claim(0, 0, 116, 50); });
}
// A fire station: the appliance bays opening onto the taxiway side, the watch room, a drill tower, and the crash
// tenders standing out on its apron.
function fireStation(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.shed(0, 0, 46, 20, 7, {roof: P.roofRed, doors: 5, seed: 7, apron: 16}); d.box(-27, -2, 8, 12, 8, P.cream); d.plate(-27, -2, 8.4, 12.4, P.roofFlat, 8.02); d.box(27, -4, 4, 4, 15, P.brick); d.plate(27, -4, 4.6, 4.6, P.roofFlat, 15.02);
    for (const x of [-14, 4]) d.lorry(x, 22, Math.PI / 2, 0xb5382c, true); d.lorry(18, 24, Math.PI / 2 + .2, 0xb9d13a, true); });
}
// A gate through the fence: the road widened, a roof over the lanes, the guard house, barriers, and concrete blocks
// set so that a vehicle must weave to pass them. The road runs along the frame's z.
function gate(d, u, v, yaw = 0) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 22, 70, P.tarmac, .05); d.plate(0, 2, 20, 12, P.roofBlue, 5.4); for (const [x, z] of [[-9, -3], [9, -3], [-9, 7], [9, 7], [0, -3], [0, 7]]) d.pole(x, z, .22, 5.4, P.galv);
    d.box(0, 2, 2.6, 4, 2.8, P.cream); d.plate(0, 2, 3, 4.4, P.roofFlat, 2.82); for (const x of [-5, 5]) d.box(x, -6, 7, .18, .18, P.red, 1);
    for (const [x, z] of [[-4, -24], [3, -32], [-4, 26], [3, 34]]) d.box(x, z, 5, 1, .9, P.concrete); d.block(-22, 6, 16, 9, 1, {seed: 3}); d.carPark(24, 16, 8, 1, {seed: 6, fill: .5});
    d.figures('STOP', -5, -12, 2, white, .08, Math.PI / 2); d.claim(0, 0, 26, 74); });
}
// Navigation aids. The localiser: a row of aerials across the runway's line beyond its far end, and its hut.
function localiser(d, u, v) { d.plate(u, v, 8, 44, P.gravel, .04); for (let i = -7; i <= 7; i++) { d.pole(u, v + i * 2.8, .09, 2.6, P.orange); d.box(u, v + i * 2.8, .8, .08, .5, P.white, 2); } d.box(u, v + 36, 4, 3, 2.6, P.white); d.plate(u, v + 36, 4.4, 3.4, P.roofFlat, 2.62); d.claim(u, v, 10, 48); }
function glideSlope(d, u, v) { d.plate(u, v, 10, 8, P.gravel, .04); d.pole(u, v, .22, 13, P.orange); for (const y of [5, 8.5, 12]) d.box(u, v, 2.4, .5, .9, P.white, y); d.box(u + 6, v, 4, 3, 2.6, P.white); d.plate(u + 6, v, 4.4, 3.4, P.roofFlat, 2.62); d.claim(u, v, 16, 10); }
function windsock(d, u, v, yaw = .6) { d.hoop(u, v, 7, white, .06); d.pole(u, v, .12, 7, P.white); d.lie(u + 1.7 * Math.cos(yaw), v - 1.7 * Math.sin(yaw), .42, 3.2, P.orange, 6.7, yaw); }
// The airfield's surveillance radar: a tower and (turning, in the scene's own time) its aerial. Returns where the aerial goes.
function radarTower(d, u, v, h = 18) { d.plate(u, v, 16, 16, P.gravel, .04); d.box(u, v, 5, 5, 3, P.cream); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) d.pole(u + a, v + b, .18, h, P.galv); for (let y = 4; y < h; y += 3.5) d.box(u, v, 4.2, 4.2, .12, P.galv, y); d.cyl(u, v, 1.1, 1.2, P.galv, h); d.claim(u, v, 18, 18); return [u, v, h + 1.2]; }
// A TACAN or VOR beacon: a round counterpoise with a cone on it.
function beacon(d, u, v) { d.cyl(u, v, 7, 3.5, P.cream); d.cone(u, v, 8.5, 2.2, P.white, 3.5); d.cyl(u, v, .7, 2.4, P.white, 5.7); d.claim(u, v, 20, 20); }
// A roof on posts over a parking place: sun and rain off the aircraft and the people working on it.
function sunshade(d, u, v, across, deep, yaw = 0) { d.in(u, v, yaw, () => { for (const x of [-1, 1]) for (const z of [-1, 0, 1]) d.pole(x * across / 2, z * deep / 2, .22, 6.6, P.galv); d.vault(0, 0, deep + 1.2, across + 1.6, 1.5, P.roofGrey, 6.6, Math.PI / 2); }); }
// A hardened aircraft shelter: a concrete arch, its doors toward +z.
function shelter(d, u, v, yaw = 0, across = 24, deep = 32) { d.in(u, v, yaw, () => { d.vault(0, 0, deep, across, 8.5, P.concrete, 0, Math.PI / 2); d.box(0, deep / 2, across * .8, .5, 6.2, P.door); d.plate(0, deep / 2 + 9, across, 18, P.concrete, .05); d.box(0, -deep / 2 - 3, 6, 6, 3, P.concrete); d.claim(0, 0, across + 2, deep + 4); }); }
// Sports grounds: a football pitch, a running track round one, a baseball diamond, a swimming pool.
function pitch(d, u, v, yaw = 0, track = false) {
  d.in(u, v, yaw, () => { d.plate(0, 0, 104, 66, P.lawn, .05); for (const [a, b, c, e] of [[-50, -31, 50, -31], [-50, 31, 50, 31], [-50, -31, -50, 31], [50, -31, 50, 31], [0, -31, 0, 31]]) d.line(a, b, c, e, .25, white, .07);
    d.hoop(0, 0, 9, white, .07); for (const x of [-50, 50]) { d.box(x, 0, .2, 7.3, 2.4, P.white); }
    if (track) { for (const z of [-40, 40]) d.run(-50, z, 50, z, 8, 0, P.track, .05); for (const sx of [-1, 1]) d.arc(sx * 50, 0, 40, -Math.PI / 2 * sx, Math.PI / 2 * sx, 8, P.track, .05, 14); d.box(0, 52, 60, 6, 3, P.cream); d.plate(0, 52, 60.4, 6.4, P.roofGrey, 3.02); }
    d.claim(0, 0, track ? 190 : 110, track ? 100 : 72); });
}
function diamond(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.plate(34, 34, 100, 100, P.lawn, .05); d.plate(14, 14, 30, 30, CLAY, .06); d.plate(15, 15, 18, 18, P.lawn, .07); for (const [a, b, c, e] of [[0, 0, 96, 0], [0, 0, 0, 96]]) d.line(a, b, c, e, .2, white, .08);
  d.fence([[-8, 14], [-8, -8], [14, -8]], 6); d.box(34, -10, 20, 4, 2.6, P.cream); d.claim(34, 34, 104, 104); }); }
function pool(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.plate(0, 0, 40, 26, P.fresh, .05); d.plate(0, 0, 25, 13, rgb(0x3f9fc0, .04, .42), .07); d.box(0, -17, 18, 6, 3, P.cream); d.plate(0, -17, 18.4, 6.4, P.roofBlue, 3.02); d.claim(0, 0, 42, 36); }); }
// A chapel: a steep roof, a porch and a small tower.
function chapel(d, u, v, yaw = 0) { d.in(u, v, yaw, () => { d.shed(0, 0, 32, 14, 7, {wall: P.white, roof: P.roofRed, plant: false, seed: 2}); d.box(-19, 0, 5, 5, 14, P.white); d.cone(-19, 0, 3.6, 7, P.roofRed, 14); d.plate(22, 0, 10, 12, P.fresh, .04); d.carPark(0, 22, 12, 1, {seed: 12, fill: .3}); }); }
// A water tower: a tank on legs.
function waterTower(d, u, v, h = 24) { d.cyl(u, v, 9, 3, P.concrete); d.cyl(u, v, 10, 8, P.tank, h); d.cone(u, v, 10, 2, P.tank, h + 8); for (let i = 0; i < 6; i++) d.pole(u + 8 * Math.cos(i * 1.047), v + 8 * Math.sin(i * 1.047), .5, h, P.steel); d.pole(u, v, 1.2, h, P.steel); d.claim(u, v, 26, 26); }
// A vehicle park: a fenced yard of lorries and cars in rows.
function motorPool(d, u, v, across, deep, yaw = 0, seed = 1) {
  d.in(u, v, yaw, () => { d.plate(0, 0, across, deep, P.gravel, .04); d.fence([[-across / 2, -deep / 2], [across / 2, -deep / 2], [across / 2, deep / 2], [-across / 2, deep / 2], [-across / 2, -deep / 2]], 2.4);
    for (let r = 0; r < Math.floor(deep / 16); r++) for (let c = 0; c < Math.floor(across / 4.4) - 1; c++) { const k = hash(seed * 31 + r, c); if (k > .72) continue; const x = -across / 2 + 5 + c * 4.4, z = -deep / 2 + 9 + r * 16;
      if (k < .4) d.lorry(x, z, Math.PI / 2, [0x5f6a52, 0x7c8a90, 0x55604a, 0x8a8f86][Math.floor(k * 10)], k < .12); else d.car(x, z, Math.PI / 2, Math.floor(k * 20)); }
    d.shed(across / 2 - 16, -deep / 2 - 12, 30, 14, 6, {roof: P.roofGrey, doors: 3, seed: seed + 2, apron: 8}); d.claim(0, 0, across + 2, deep + 2); });
}
// A storage tank farm inside its bund, the pump house, and the pipeline from it to hydrant pits on a ramp: `to` is
// the line of the pipe as points, the last on the apron.
function fuelFarm(d, u, v, cols, rows, r, h, to, yaw = 0) {
  d.tankFarm(u, v, cols, rows, r, h, {yaw});
  for (let i = 1; i < to.length; i++) { d.run(...to[i - 1], ...to[i], .5, .5, P.pipe, .5); const [a, b] = to[i - 1], [c, e] = to[i], n = Math.round(Math.hypot(c - a, e - b) / 14); for (let k = 0; k <= n; k++) d.box(a + (c - a) * k / n, b + (e - b) * k / n, .9, .9, .5, P.concrete); }
  const [hu, hv] = to.at(-1); for (let i = -1; i <= 1; i++) { d.plate(hu + i * 34, hv, 2.2, 2.2, P.dark, .07); d.plate(hu + i * 34, hv, 3.4, 3.4, paint(YELLOW, P.concrete), .06); }
}
// A patch of a low-rise garrison: barrack blocks in rows with paths between.
function barracks(d, u, v, cols, rows, {du = 84, dv = 34, floors = 3, yaw = 0, seed = 1, roof = P.roofRed} = {}) {
  d.in(u, v, yaw, () => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) d.block((i - (cols - 1) / 2) * du, (j - (rows - 1) / 2) * dv, du - 18, 13, floors, {hip: true, roof, seed: seed + i * 7 + j}); });
}
// An irrigation canal: a ribbon of still water between two banks, with a farm track along one of them.
function canal(d, points, w = 8) { d.road(points, w + 5, GRASSED, .05); d.road(points, w, WATER, .09); d.road(points.map(([x, z]) => [x + w, z + w * .4]), 3, P.gravel, .05); }
// A distant mountain as a thing of its own: a cone with ridges and gullies, forest to its top. In the scene's metres.
function mountain(x, z, radius, height, seed, base = 0) {
  const rings = 10, spokes = 28, out = [], col = [], rnd = (a, b) => hash(seed * 53 + a, b), ridge = Array.from({length: spokes}, (_, i) => .7 + .4 * rnd(i, 1) + .12 * Math.sin(i * 1.7 + seed));
  // (a rounded summit, long shoulders, spurs and gullies running down them; nothing comes to a point)
  const at = (r, s) => { const rho = r / rings, a = s / spokes * 2 * Math.PI, spur = ridge[s % spokes] * rho + (1 - rho), rr = radius * rho * (.84 + .32 * rnd(s, 7));
    const shape = .62 * (1 - rho * rho) ** 2.2 + .38 * (1 - rho) ** 1.1;
    return [x + rr * Math.cos(a), base + height * Math.max(0, shape * spur * (.93 + .14 * rnd(r, s))) * (r === rings ? 0 : 1), z + rr * Math.sin(a)]; };
  for (let r = 0; r < rings; r++) for (let s = 0; s < spokes; s++) {
    const a = at(r, s), b = at(r + 1, s), c = at(r + 1, s + 1), e = at(r, s + 1), tris = r === 0 ? [[a, b, c]] : [[a, b, c], [a, c, e]];
    for (const t of tris) { out.push(...t[0], ...t[2], ...t[1]); const y = (t[0][1] + t[1][1] + t[2][1]) / 3 - base, f = y / height, g = .8 + .4 * rnd(r * 3 + 1, s);
      for (let i = 0; i < 3; i++) col.push((.055 + .035 * f) * g, (.085 + .025 * f) * g, (.045 + .03 * f) * g); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  geo.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(out.length / 3 * 2).fill(.5), 2));
  return geo;
}
// The far relief of a place as one mesh: [[x, z, radius, height], ...] in the scene's metres.
function relief(g, peaks, seed, base = 0) {
  const parts = peaks.map((p, i) => mountain(p[0], p[1], p[2], p[3], seed + i * 3, base)), n = parts.reduce((s, p) => s + p.attributes.position.count, 0), geo = new THREE.BufferGeometry();
  for (const name of ['position', 'color', 'normal', 'tone']) { const size = name === 'tone' ? 2 : 3, all = new Float32Array(n * size); let o = 0; for (const p of parts) { all.set(p.attributes[name].array, o); o += p.attributes[name].array.length; } geo.setAttribute(name, new THREE.BufferAttribute(all, size)); }
  for (const p of parts) p.dispose();
  geo.computeBoundingSphere();
  const mesh = kitMesh(geo); mesh.name = 'far relief'; mesh.castShadow = mesh.receiveShadow = false; mesh.frustumCulled = false; g.add(mesh);
  return mesh;
}
// What a builder gathers besides its works: the other aircraft on its ramps, in the field's frame (`way` is the
// nose's direction from the runway's own: 0 along it, 90 toward +v), the aerials that turn, and the vehicles on its roads.
const extras = F => {
  const planes = [], spins = [], drives = [];
  return {planes, spins, drives,
    plane(kind, u, v, way) { const [x, z] = toSite(F, [u, v]); planes.push({kind, x, z, heading: F.bearing + way}); },
    row(kind, u0, v, n, pitch, way) { for (let i = 0; i < n; i++) this.plane(kind, u0 + i * pitch, v, way); },
    spin([u, v, y]) { spins.push([...toSite(F, [u, v]), y]); },
    drive(loop, speed, lead, colour) { drives.push({loop: loop.map(p => toSite(F, p)), speed, lead, colour}); }};
};

// ------------------------------------------------------------------------------------------------- Andersen
// Knowledge: two parallel runways, 06L/24R and 06R/24L; the main ramp and the base south of them, a second ramp
// north; the munitions area in the forest to the west; the field on a limestone plateau that ends in cliffs above
// a narrow coastal terrace, Tarague's beach below them to the north, Pati Point to the east, Ritidian Point at the
// island's north-west tip, the wartime Northwest Field beyond the forest, and the village of Yigo to the south. A
// bomber base: heavy bombers, tankers and transports stand on its ramp, a helicopter squadron on the north ramp.
// Fill: every building, street, stand and distance; the coast is drawn from memory of the map, not from a survey.
// The distinctive double row of pale parking bays at Andersen. Each stretch between
// crossways has a single outline so the seams, weathering and shadows run across it.
function centralRamp(pave, d, north, lights) {
  const half = 22;
  for (let j = 1; j < north.cross.length; j++) {
    const a = north.cross[j - 1] + 11.5, b = north.cross[j] - 11.5;
    const edge = sign => {
      const at = (u, v) => [u, sign * v];
      const row = [at(a, half + 25), at(a + 25, half)];
      for (let i = 0; i < 16; i++) {
        const u = a + 100 + 86 * i;
        const small = hash(u, sign) < .24, w = small ? 14 : 32, depth = small ? 78 : 96;
        if (hash(u, sign + 6) < .1) continue;
        row.push(at(u - w - 7, half), at(u - w, half + 7), at(u - w, depth - 6),
          at(u - w + 6, depth), at(u + w - 6, depth), at(u + w, depth - 6),
          at(u + w, half + 7), at(u + w + 7, half));
        const stop = sign * (depth - 16);
        d.line(u, 0, u, stop, .32, yellow);
        d.line(u - 5, stop, u + 5, stop, .42, yellow);
        d.stain('grime', u, stop * .75, 1.6 * w, 44, 0, true);
        d.stain('oil', u + 3, stop * .8, 4, 5, hash(i, j), true);
        lights.lamp(u + w - 3, sign * (depth + 1), 'blue', .64);
      }
      return row.concat([at(b - 25, half), at(b, half + 25)]);
    };
    pave.lay([...edge(-1), ...edge(1).reverse()], {...pave.concrete, color: 0xb8b5ab});
    d.line(a - 11.5, 0, b + 11.5, 0, .38, yellow);
    d.stain('rubber', (a + b) / 2, 0, b - a, 2, 0, false, .03);
  }
}

function andersen(g, F, rnd) {
  const site = p => toSite(F, p), top = F.elevation, X = extras(F);
  sea(g, 16000, 0x163f5c);
  // Guam north of Yigo: the island's whole north end, cut where it runs on to the south
  const coast = [[-9900, 5600], [-9950, 3000], [-9500, 600], [-9150, -2300], [-8700, -5200], [-8250, -6900], [-7800, -7700], [-7000, -7350], [-5900, -6300], [-4700, -5200], [-3500, -4250], [-2300, -3650], [-900, -3150], [600, -2650],
    [1900, -2150], [3050, -1650], [3900, -1150], [4050, -350], [3800, 900], [3500, 2300], [3050, 3700], [2500, 5600]];
  land(g, eased(coast), {h: 3, color: 0x6a7557, kind: 'scrub', edge: 'beach', mainland: true});
  for (const [x, z, rx, rz] of [[-7700, -8050, 900, 380], [-5200, -5950, 1500, 330], [-2600, -4050, 1500, 330], [200, -3050, 1500, 320], [2900, -2000, 1300, 330], [4350, -300, 330, 1300], [3950, 2300, 330, 1500], [-9750, -1500, 330, 2600], [-10250, 3200, 330, 2400]])
    shallows(g, x, z, rx, rz, 0x4fb3ad, .5, {depth: 1.6, reef: true});
  // the plateau: limestone cliffs above the terrace, all the way round, and forest on top
  const rim = [[-9350, 5600], [-9400, 3000], [-8950, 600], [-8600, -2300], [-8150, -5000], [-7750, -6300], [-7250, -6700], [-6500, -6250], [-5400, -5300], [-4250, -4350], [-3150, -3500], [-2050, -2950], [-750, -2500], [650, -2050],
    [1850, -1600], [2850, -1150], [3350, -750], [3450, -150], [3250, 900], [2950, 2300], [2500, 3700], [1950, 5600]];
  const plateau = eased(rim);
  land(g, plateau, {h: top, color: 0x566447, kind: 'scrub', edge: 'wall'});
  // Mount Santa Rosa, the one hill on the plateau, south of the field
  land(g, rounded([[1150, 3900], [1700, 3500], [2150, 4000], [2000, 4700], [1350, 4800]], 4), {h: top + 62, color: 0x526043, kind: 'scrub', edge: 'beach', relief: 22});
  // the airfield itself is kept mown; the base behind it stands in clearings of the forest
  land(g, box(-2060, -720, 2060, 640).map(site), {h: top + .03, color: 0x5f6c48, kind: 'grass', edge: 'none'});
  const pave = pavements(g, F, {runwayColor: 0xaaa8a1}), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), N = F.north, s = F.side, back = F.apron.far, r1 = F.runways[1];
  // the far runway's side: cross taxiways between the two runways, its parallel taxiway, the north ramp and the dispersals west of it
  for (const u of N.cross) pave.lay(link(u, r1.v + 30.5, F.runways[0].v - 30.5), pave.concrete);
  pave.lay(box(N.cross[0] - 11.5, N.taxiway - 11.5, N.cross.at(-1) + 11.5, N.taxiway + 11.5), pave.concrete);
  for (const u of [N.cross[0], -700, 0, 700, N.cross.at(-1)]) pave.lay(link(u, N.taxiway + 11.5, r1.v - 30.5), pave.concrete);
  pave.lay(box(N.apron.a, N.apron.near, N.apron.b, N.apron.far), pave.concrete);
  for (const u of [-560, 160]) pave.lay(link(u, N.apron.near, N.taxiway - 11.5, 11.5, 12), pave.concrete);
  const hardstands = [[-1380, -690], [-1180, -700], [-980, -690], [560, -700], [780, -690], [1000, -700], [1220, -690]];
  for (const [u, v] of hardstands) { pave.lay(Array.from({length: 14}, (_, i) => [u + 46 * Math.cos(i / 14 * 2 * Math.PI), v + 46 * Math.sin(i / 14 * 2 * Math.PI)]), pave.concrete); pave.lay(box(u - 9, N.taxiway - 11, u + 9, v + 30), pave.concrete); }
  // the fighters' ramp at the eastern end of the main apron, and the engine run-up pad at the western
  pave.lay(box(1300, 640, 1640, 800), pave.concrete); pave.lay(link(1560, F.taxiway + 11.5, 640, 11.5, 14), pave.concrete);
  const fenceLine = [[-2350, -1820], [2150, -1820], [2250, 1250], [1800, 3300], [-2050, 3300], [-2400, 1200]];
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F);
      centralRamp(pave, d, N, lights);
      d.line(N.cross[0], N.taxiway, N.cross.at(-1), N.taxiway, .3, yellow);
      for (const u of N.cross) d.line(u, r1.v, u, F.runways[0].v, .3, yellow);
      for (const u of [-700, 700]) d.line(u, N.taxiway, u, r1.v, .3, yellow);
      for (const u of [N.cross[0], -700, 0, 700, N.cross.at(-1)]) for (const [o, dash] of [[0, 0], [.9, 0], [1.8, 1], [2.7, 1]]) d.line(u - 11, r1.v - 72.5 - o, u + 11, r1.v - 72.5 - o, .3, yellow, .07, dash ? .9 : 0, dash ? .9 : 0);
      for (const [u, v] of hardstands) { d.line(u, N.taxiway, u, v, .3, yellow); d.hoop(u, v, 30, yellow, .07); d.stain('grime', u, v, 60, 60, 0, true); d.stain('oil', u + 6, v - 4, 5, 4, 0, true); }
      // the north ramp: helicopter spots
      for (let i = 0; i < 6; i++) d.helipad(N.apron.a + 90 + i * 160, (N.apron.near + N.apron.far) / 2, 14, slab);
      // the long main apron east of the detachment's stands: nose-in bays for the heavy aircraft, each numbered
      for (let u = -640, i = 0; u <= F.apron.b - 110; u += 150, i++) { d.line(u, F.lane, u, F.back - 60, .3, yellow); d.line(u - 9, F.back - 60, u + 9, F.back - 60, .4, yellow, .07); d.stain('oil', u, F.back - 110, 5, 4, 0, true); d.stain('grime', u, F.back - 120, 30, 44, 0, true);
        d.figures(String(11 + i), u + 14, F.lane + 26, 4, white, .07, Math.PI);
        for (const e of [-1, 1]) d.line(u + e * 68, F.lane + 16, u + e * 68, F.back - 24, .2, white, .06, 2, 2); }
      // the fighters' ramp: a lane and eight places under sunshades
      d.line(1310, 668, 1630, 668, .3, yellow); d.line(1560, F.taxiway, 1560, 668, .3, yellow);
      for (let i = 0; i < 8; i++) { const u = 1335 + i * 40; d.line(u, 668, u, 745, .3, yellow); d.figures(String(31 + i), u + 6, 690, 2.6, white, .07, Math.PI); }
    }, .3);
    // ---- on the ramps. The heavy bays: a bomber task force's four, three tankers, two transports; fighters under the shades;
    // the helicopter squadron on the north ramp; a transport on a dispersal.
    X.row('bomber', -640, back - 86, 4, 150, 90); X.row('tanker', -40, back - 82, 3, 150, 90); X.row('airlifter', 560, back - 88, 2, 150, 90); X.plane('hercules', 860, back - 78, 90);
    X.row('fighter', 1335, 752, 6, 40, 90); for (let i = 0; i < 8; i++) sunshade(d, 1335 + i * 40, 752, 18, 24);
    for (const i of [0, 1, 2, 4]) X.plane('helicopter', N.apron.a + 90 + i * 160, (N.apron.near + N.apron.far) / 2, i % 2 ? -100 : -80);
    X.plane('tanker', 780, -690, 200); X.plane('hercules', -1180, -700, 30);
    // ---- the detachment's hangars behind its stands, and the heavy hangars and docks along the back of the apron
    for (const u of [-1170, -930]) d.hall(u, back + 54, 100, 74, 24, {yaw: Math.PI, open: u < -1000 ? .5 : 0});
    groundStation(d, -1395, back + 44);
    for (const [u, l] of [[-520, 96], [-330, 96], [200, 130], [420, 96], [900, 110]]) d.hall(u, back + 52, l, 70, 22, {yaw: Math.PI, roof: P.roofGrey});
    d.shed(-730, back + 38, 70, 40, 12, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI, apron: 10}); d.shed(640, back + 36, 90, 38, 11, {roof: P.roofBlue, doors: 4, seed: 4, yaw: Math.PI, apron: 10});
    d.shed(1120, back + 34, 80, 34, 10, {roof: P.roofGrey, doors: 3, seed: 5, yaw: Math.PI, apron: 10});
    // the fighters' two alert shelters and their squadron building
    for (const u of [1380, 1440]) shelter(d, u, 860, Math.PI); d.shed(1560, 870, 70, 26, 8, {roof: P.roofBlue, doors: 2, seed: 31, yaw: Math.PI, apron: 10});
    // the tower, base operations and the passenger terminal with its car park
    d.tower(-40, back + 60, 44); d.shed(60, back + 44, 60, 22, 8, {style: 'flat', seed: 6}); d.carPark(60, back + 82, 20, 1, {seed: 3, fill: .6});
    d.shed(1010, back + 92, 90, 34, 9, {style: 'flat', roof: P.roofFlat, seed: 32}); d.carPark(1010, back + 138, 30, 2, {seed: 13, fill: .6});
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back + 6, 24, Math.PI / 2);
    for (const u of [1340, 1500, 1620]) { d.mast(u, 806, 22, Math.PI / 2); lights.lamp(u, 806, 'flood', 2.4, 22); lights.pools.push([u, 740, 70]); }
    lights.lamp(-40, back + 60, 'white', 3.4, 45); lights.lamp(-40, back + 60, 'red', 1, 47);
    // the fire station by the taxiway; the engine test cell on its own pad at the western end, its exhaust toward the forest
    fireStation(d, 1420, 1010, Math.PI); testCell(d, -1800, 700, 0); d.road([[-1740, 700], [-1500, 700]], 8, P.concrete);
    // the fuel farm east of the base, its second farm, and the pipeline to the hydrants on the main apron
    fuelFarm(d, 1900, 1150, 2, 3, 14, 14, [[1860, 1100], [1700, 1100], [1700, 900], [1240, 900]]); d.tankFarm(1900, 1560, 3, 1, 9, 11); d.run(1900, 1230, 1900, 1540, .5, .5, P.pipe, .5);
    // ---- the base south of the flight line: the road behind the hangars, the streets, the squadrons' buildings, dormitories,
    // the exchange and commissary, chapel, school, gymnasium, sports grounds, the family housing and the golf course
    d.road([[-1850, 1090], [2100, 1090]], 9); d.road([[-1850, 1420], [1650, 1420]], 7); d.road([[-1850, 1800], [1650, 1800]], 7); d.road([[-1850, 2360], [1650, 2360]], 7); d.road([[-1950, 3230], [1700, 3230]], 6);
    for (const u of [-1700, -1100, -500, 100, 700, 1300]) d.road([[u, 1090], [u, 3230]], u % 600 ? 6 : 7);
    d.road([[2100, 1090], [2180, 300], [2160, -900], [1950, -1750]], 7); d.road([[-1850, 1090], [-2280, 400], [-2280, -1000], [-2000, -1750]], 7); d.road([[-2000, -1750], [1950, -1750]], 6);
    d.block(-1400, 1180, 120, 20, 4, {seed: 11}); d.carPark(-1400, 1218, 30, 1, {seed: 5, fill: .6}); d.block(-800, 1190, 90, 18, 3, {seed: 12}); d.shed(-250, 1200, 110, 44, 12, {roof: P.roofBlue, doors: 5, seed: 13, apron: 12});
    d.shed(380, 1200, 120, 50, 13, {roof: P.roofGrey, doors: 5, seed: 14, apron: 12}); d.shed(1000, 1210, 100, 44, 12, {roof: P.roofBlue, doors: 4, seed: 15, apron: 12}); d.containers(1000, 1300, 6, 4, 2, {seed: 5});
    motorPool(d, -1400, 1330, 150, 54, 0, 3); motorPool(d, 380, 1330, 130, 50, 0, 4);
    for (const u of [-1400, -800, -200, 400, 1000]) barracks(d, u, 1620, 1, 3, {du: 114, dv: 54, floors: 3 + (Math.abs(u) % 3 === 0 ? 1 : 0), seed: Math.round(u / 10)});
    d.plate(-800, 1960, 150, 96, P.lawn, .05); d.pole(-800, 1960, .2, 18, P.white); d.court(-560, 1900); d.court(-560, 1930); d.shed(-200, 1940, 70, 40, 10, {roof: P.roofGreen, style: 'vault', seed: 16}); d.carPark(-200, 1990, 24, 2, {seed: 7, fill: .5});
    pool(d, -330, 2080); chapel(d, 150, 1900, 0); pitch(d, -1400, 2070, 0, true); diamond(d, -1050, 2190, 0); diamond(d, 820, 2150, Math.PI / 2);
    d.shed(500, 1930, 110, 70, 9, {roof: P.roofGrey, style: 'flat', seed: 17}); d.carPark(500, 2030, 40, 2, {seed: 8, fill: .7}); d.shed(500, 2200, 90, 56, 9, {roof: P.roofFlat, style: 'flat', seed: 18}); d.carPark(500, 2280, 34, 2, {seed: 9, fill: .6});
    waterTower(d, 1150, 1950); waterTower(d, -1820, 2500, 26);
    d.block(1050, 2130, 80, 16, 2, {seed: 19}); d.block(1050, 2200, 80, 16, 2, {seed: 20}); pitch(d, 1220, 2230, Math.PI / 2); d.court(950, 2290);
    d.shed(-1500, 1960, 60, 30, 8, {roof: P.roofGrey, seed: 33}); d.box(-1560, 1960, 8, 8, 12, P.cream); for (const v of [1940, 1980]) d.cyl(-1440, v, 5, 7, P.tank);
    // the main gate on the road south to Yigo, and the back gate toward the north-west
    gate(d, -500, 3264, 0); gate(d, -2330, 300, Math.PI / 2);
    // ---- north of the far runway: the north ramp's hangars, the helicopter squadron, and the munitions area in three
    // groups, earth-covered magazines in rows behind banks, set apart in the forest
    for (const u of [-520, -300]) d.hall(u, N.apron.far - 50, 80, 60, 18, {roof: P.roofGrey}); d.shed(-60, N.apron.far - 34, 70, 30, 9, {roof: P.roofBlue, doors: 3, seed: 21, apron: 10}); d.shed(180, N.apron.far - 30, 50, 24, 7, {style: 'flat', seed: 22});
    for (let u = N.apron.a + 60; u < N.apron.b; u += 190) { d.mast(u, N.apron.far - 6, 24, Math.PI / 2); lights.lamp(u, N.apron.far - 6, 'flood', 2.6, 24); lights.pools.push([u, N.apron.far + 34, 78]); }
    magazines(d, -1960, -1250, 7, 4, {lights}); magazines(d, -1300, -1250, 6, 4, {lights}); magazines(d, 380, -1250, 6, 2, {lights});
    d.road([[-2030, -1080], [800, -1080]], 7); d.road([[-640, -1080], [-560, -880]], 6); d.road([[800, -1080], [820, -900]], 6);
    // navigation aids: a localiser beyond each end of each runway, glide paths beside the touchdown zones, windsocks,
    // the surveillance radar, the beacon, and the satellite station on the cliff side
    for (const rw of F.runways) { localiser(d, rw.a - 330, rw.v); localiser(d, rw.b + 330, rw.v); glideSlope(d, rw.a + 330, rw.v - Math.sign(rw.v) * 130); glideSlope(d, rw.b - 330, rw.v - Math.sign(rw.v) * 130); }
    windsock(d, -1200, 185); windsock(d, 1200, 185); X.spin(radarTower(d, 300, -185, 20)); beacon(d, 1100, -980); d.aerial(1250, -1150, 30);
    for (const [u, v, r] of [[1500, -1320, 9], [1580, -1250, 6], [1420, -1260, 6]]) { d.cyl(u, v, r * .6, 3, P.cream); d.ball(u, v, r, P.white, 3 + r * .7); d.claim(u, v, r * 2 + 6, r * 2 + 6); }
    d.shed(1500, -1420, 40, 16, 5, {style: 'flat', seed: 23});
    perimeter(d, fenceLine);
    quarter(d, -100, 1745, 3300, 1150, 44);
    // family housing: two neighbourhoods on streets of their own, south of the base's centre
    town(d, -1250, 2800, 1100, 700, {seed: 41, block: 74, fill: .9, tall: 0, keep: () => true, roofs: [P.roofGrey, P.roofRed, P.roofFlat, P.roofGrey]});
    town(d, 950, 2800, 1100, 700, {seed: 42, block: 74, fill: .9, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey, P.roofGreen, P.roofGrey]});
    town(d, -150, 2800, 700, 700, {seed: 43, block: 74, fill: .85, tall: .05, keep: () => true, roofs: [P.roofGrey, P.roofFlat]});
  });
  X.drive([[-2330, -1800], [2130, -1800], [2230, 1250], [1790, 3285], [-2040, 3285], [-2380, 1200]], 11, 0, 0xe7e8e3); X.drive([[-2330, -1800], [2130, -1800], [2230, 1250], [1790, 3285], [-2040, 3285], [-2380, 1200]], 9, 5200, 0x55604a);
  X.drive([[-1850, 1090], [2100, 1090]], 10, 300, 0x3d566e);
  // ---- beyond the fence: the road to Yigo and the village, the road down to Tarague beach, the old runways of Northwest
  // Field in the forest, the tracking station by it, and the lighthouse road to Ritidian
  const e = draft(), inner = fenceLine.map(site), inBase = (x, z) => within(inner, x, z), onTop = (x, z) => within(plateau, x, z);
  const yigo = site([-500, 3300]);
  e.road([yigo, [yigo[0] - 500, yigo[1] + 900], [-1500, 5560]], 9); e.road([[yigo[0] - 500, yigo[1] + 900], [-4200, 3900], [-6400, 2300], [-8000, 800]], 8);
  town(e, -2300, 4700, 1500, 1300, {seed: 5, block: 70, fill: .72, keep: (x, z) => onTop(x, z) && !inBase(x, z), roofs: [P.roofGrey, P.roofRed, P.roofFlat]});
  town(e, -4900, 3700, 1100, 900, {seed: 6, block: 72, fill: .6, yaw: .5, keep: (x, z) => onTop(x, z), roofs: [P.roofGrey, P.roofRed, P.roofFlat]});
  // Northwest Field: two wartime runways and their taxi loops, the concrete weathered and the forest at their edges
  e.in(-5600, -1900, (90 - 62) * RAD, () => {
    for (const v of [-420, 420]) { e.plate(0, v, 2500, 46, P.old, .05); e.stain('grime', 0, v, 2400, 30, 0, false, .06); for (let i = 0; i < 9; i++) e.plate(-1100 + i * 270 + 40 * hash(i, v), v + (hash(i, 3) - .5) * 26, 60 + 50 * hash(i, 5), 9, GRASSED, .07); }
    e.plate(0, 0, 2500, 20, P.old, .05); for (const u of [-1230, -400, 400, 1230]) e.plate(u, 0, 20, 860, P.old, .05);
    for (let i = 0; i < 10; i++) { const u = -1100 + i * 240; e.spot(u, 640, 38, P.old, .05); e.plate(u, 540, 14, 200, P.old, .05); }
    // the missile-defence battery's pads and the tracking station's domes
    e.plate(300, -760, 240, 150, P.gravel, .05); for (let i = 0; i < 5; i++) e.lorry(210 + i * 44, -770, .3, 0x6a7153, true); e.fence([[170, -850], [430, -850], [430, -670], [170, -670], [170, -850]], 2.8);
    for (const [u, v, r] of [[-900, -820, 12], [-820, -900, 8], [-980, -900, 8]]) { e.cyl(u, v, r * .6, 4, P.cream); e.ball(u, v, r, P.white, 4 + r * .7); } e.shed(-900, -960, 60, 18, 5, {style: 'flat', seed: 51});
  });
  e.road([[-3400, 300], [-4800, -900], [-5600, -1900]], 7); e.road([site([-2330, 300]), [-3400, 300]], 7);
  // the road down the cliff to Tarague, and the beach's pavilions; the road on to Ritidian and its lighthouse
  e.road([site([-640, -1080]), [-1500, -2550], [-2250, -3150], [-2900, -3700]], 6); e.road([[-5600, -1900], [-6600, -4300], [-7300, -6500]], 6);
  e.build(g, top);
  const low = draft();
  low.road([[-2900, -3700], [-2300, -3420], [-1300, -2950]], 5, P.gravel); for (let i = 0; i < 6; i++) { low.box(-2700 + i * 190, -3640 + i * 96, 14, 8, 3, P.cream); low.plate(-2700 + i * 190, -3640 + i * 96, 15, 9, P.roofGreen, 3.02); }
  low.carPark(-2500, -3470, 16, 1, {seed: 3, fill: .3, yaw: -.45}); low.cyl(-7500, -7250, 3, 22, P.white); low.cone(-7500, -7250, 3.4, 4, P.red, 22); low.box(-7470, -7220, 14, 8, 3.2, P.cream);
  low.build(g, 3);
  fieldEdge(g, d, F, [[-1680, 1300, -1000, -330, 94], [-1840, 1540, 1170, 120, 50]],
    (x, z) => onTop(x, z) && !e.taken(x, z, 8));
  d.build(g, top);
  const field = (x, z) => { const [u, v] = toField(F, [x, z]); return u > -2100 && u < 2100 && v > -800 && v < 660; };
  dress(g, rnd, -4200, -3400, 3400, 4800, {trees: 420, huts: 0, y: top, keep: (x, z) => onTop(x, z) && !field(x, z) && !d.taken(x, z, 9) && !e.taken(x, z, 9) && !inBase(x, z)});
  // the base's own trees, thick between its streets
  dress(g, rnd, -2600, -1200, 2600, 3700, {trees: 900, huts: 0, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return inBase(x, z) && v > 960 && !d.taken(x, z, 6); }});
  dress(g, rnd, -9800, -7600, 4000, 5500, {trees: 260, huts: 0, y: 3, keep: (x, z) => !onTop(x, z) && within(coast, x, z)});
  return {d, lights, turn, y: top + .3, tower: [-40, F.apron.far + 60, 45], extras: X};
}

// ------------------------------------------------------------------------------------------------- Basa
// Knowledge: one runway, 03/21; the air force's base, aprons and hangars on its western side; the Philippine Air
// Force's fighter wing lives here (FA-50s), and a large new apron, fuel storage and a warehouse have been built on
// it for visiting transports; the town of Floridablanca to the south-west; rice fields on every side; a broad
// river bed of lahar sand to the north-west; Mount Pinatubo and the Zambales range to the west and Mount Arayat
// alone on the plain to the north-east. Fill: every building, street, stand, canal and distance.
function basa(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p), X = extras(F);
  // The Pampanga plain is the world's own sheet of country, fields and all: this place lays ground of its own only
  // for the airfield and the base inside the fence, the river bed and the town's yards. Nothing of it is a square.
  const fenceLine = [[-1700, 260], [1700, 260], [1700, -430], [1560, -960], [-1150, -960], [-1700, -480]];
  land(g, fenceLine.map(site), {h: top, color: 0x5f6c48, kind: 'grass', edge: 'none'});
  // the lahar river from the Zambales mountains: a broad bed of grey sand and gravel bars, braided channels down it
  const bed = [[-3380, -1750], [-2600, -1900], [-1700, -2500], [-800, -2750], [-100, -3150], [140, -3390], [100, -3400], [-300, -3260], [-1000, -3150], [-1900, -2950], [-2800, -2350], [-3390, -1800]];
  land(g, bed, {h: top - .1, color: 0xb3ad9b, kind: 'sand', edge: 'none'});
  const pave = pavements(g, F), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), s = F.side, back = F.apron.far;
  // the new apron for visiting transports north of the main one, and the alert apron south of it
  pave.lay(box(700, -225, 1200, -420), pave.concrete); for (const u of [760, 1140]) pave.lay(link(u, F.taxiway - 11.5, -225, 11.5, 14), pave.concrete);
  pave.lay(box(-1010, -225, -650, -330), pave.concrete); pave.lay(link(-830, F.taxiway - 11.5, -225, 11.5, 14), pave.concrete);
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F);
      d.line(720, -250, 1180, -250, .3, yellow); for (const u of [760, 1140]) d.line(u, F.taxiway, u, -250, .3, yellow);
      for (let i = 0; i < 3; i++) { const u = 800 + i * 150; d.line(u, -250, u, -350, .3, yellow); d.line(u - 9, -350, u + 9, -350, .4, yellow, .07); d.figures(String(21 + i), u + 12, -268, 3.4, white, .07); d.stain('grime', u, -320, 40, 44, 0, true); d.stain('oil', u, -330, 5, 4, 0, true); }
      d.line(-990, -250, -670, -250, .3, yellow); d.line(-830, F.taxiway, -830, -250, .3, yellow);
      for (let i = 0; i < 4; i++) { const u = -960 + i * 86; d.line(u, -250, u, -292, .3, yellow); d.figures(String(31 + i), u + 6, -262, 2.6, white, .07); }
      // the fighters' places on the main apron east of the detachment's stands
      for (let i = 0; i < 8; i++) { const u = 40 + i * 58; d.line(u, F.lane, u, -330, .3, yellow); d.figures(String(5 + i), u + 6, F.lane - 14, 2.8, white, .07); d.stain('grime', u, -322, 12, 14, 0, true); }
    }, .3);
    // ---- on the aprons: the fighter wing's light fighters under their shades and on alert, a transport and visitors
    X.row('lightFighter', 40, -322, 8, 58, 90); for (let i = 0; i < 8; i++) sunshade(d, 40 + i * 58, -324, 13, 17);
    X.plane('hercules', 800, -328, 90); X.plane('airlifter', 950, -322, 90); X.plane('hercules', -480, -330, 90);
    for (let i = 0; i < 4; i++) shelter(d, -960 + i * 86, -312, 0, 22, 28); X.plane('lightFighter', -960, -258, 90); X.plane('lightFighter', -788, -258, 90);
    // ---- the flight line: the detachment's hangar and ground station, the wing's maintenance hangars, squadron buildings
    d.hangars(-420, back - 24, 4, 26, 34, 9, {open: [1]}); d.hall(-250, back - 42, 86, 60, 18, {open: .4}); d.hall(-110, back - 40, 70, 56, 16);
    groundStation(d, 20, back - 30);
    d.hangars(250, back - 24, 6, 26, 34, 9, {open: [2, 5]}); d.shed(440, back - 26, 60, 30, 9, {roof: P.roofGrey, doors: 3, seed: 3, apron: 9});
    d.hall(900, -470, 110, 64, 20, {open: .3}); d.shed(1090, -462, 90, 44, 11, {roof: P.roofBlue, doors: 4, seed: 24, apron: 12}); d.containers(1150, -520, 5, 3, 2, {seed: 9});
    for (const u of [-520, 150, 330]) d.block(u, back - 76, 60, 13, 2, {seed: Math.round(u)});
    // the tower, base operations and the fire station between the two aprons
    d.tower(600, -330, 30, {yaw: Math.PI}); d.shed(600, -420, 46, 20, 7, {style: 'flat', seed: 4}); fireStation(d, 600, -264, 0);
    lights.lamp(600, -330, 'white', 3.2, 31); lights.lamp(600, -330, 'red', 1, 33);
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back - 6, 24, Math.PI / 2);
    for (const u of [760, 950, 1140]) { d.mast(u, -426, 24, Math.PI / 2); lights.lamp(u, -426, 'flood', 2.6, 24); lights.pools.push([u, -350, 78]); }
    for (const u of [-960, -760]) { d.mast(u, -336, 20, Math.PI / 2); lights.lamp(u, -336, 'flood', 2.2, 20); lights.pools.push([u, -280, 56]); }
    // the engine test cell at the southern end, its exhaust toward the fields; the fuel farm and its pipeline to the apron
    testCell(d, -1330, -520, Math.PI); d.road([[-1260, -520], [-1010, -300]], 8, P.concrete);
    fuelFarm(d, -800, -560, 2, 2, 8, 10, [[-760, -530], [-640, -530], [-640, -410], [-500, -410]]);
    // the munitions area in the northern corner, behind its banks and its own fence
    magazines(d, 1250, -640, 4, 2, {lights}); d.road([[1130, -470], [1175, -600]], 6);
    // ---- the base behind the flight line: headquarters and parade ground, barracks, family housing, chapel, school,
    // hospital, exchange, gymnasium, sports grounds, the motor pool, power house and water tower
    d.road([[-1100, -520], [1100, -520]], 8); d.road([[-1100, -660], [1100, -660]], 6); d.road([[-1100, -800], [1500, -800]], 6); d.road([[-1120, -930], [1540, -930]], 5, P.gravel);
    for (const u of [-1000, -700, -400, -100, 200, 500, 800, 1100]) d.road([[u, -930], [u, -470]], u % 300 ? 5 : 6);
    d.block(-250, -575, 90, 16, 3, {seed: 7}); d.carPark(-250, -545, 22, 1, {seed: 4, fill: .5}); d.plate(-250, -615, 110, 40, P.lawn, .05); d.pole(-250, -615, .18, 16, P.white);
    barracks(d, 50, -590, 1, 3, {du: 96, dv: 32, seed: 8}); barracks(d, 350, -590, 1, 3, {du: 96, dv: 32, seed: 9});
    chapel(d, -550, -600, 0); d.shed(650, -590, 70, 40, 9, {roof: P.roofGreen, style: 'vault', seed: 11}); d.court(650, -630); d.court(690, -630);
    d.block(950, -590, 80, 16, 2, {seed: 12}); d.plate(950, -560, 12, 12, P.white, .06); d.figures('H', 950, -560, 8, paint(0xb5382c, P.concrete), .08);
    d.shed(-850, -730, 70, 46, 8, {roof: P.roofFlat, style: 'flat', seed: 13}); d.carPark(-850, -690, 24, 1, {seed: 5, fill: .6});
    motorPool(d, -550, -730, 120, 52, 0, 2); d.shed(-940, -860, 44, 22, 8, {roof: P.roofGrey, seed: 14}); d.box(-900, -860, 6, 6, 14, P.brick); for (const u of [-985, -1005]) d.cyl(u, -880, 5, 6, P.tank);
    for (const u of [-250, 50]) { d.block(u, -730, 96, 14, 2, {seed: 15 + u}); d.block(u, -765, 96, 14, 2, {seed: 16 + u}); } pitch(d, 430, -745, 0, true); d.court(280, -700); d.court(280, -725);
    town(d, 870, -730, 300, 130, {seed: 21, block: 60, fill: .95, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey]});
    town(d, 500, -870, 1500, 100, {seed: 22, block: 52, fill: .9, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey, P.roofGreen]});
    waterTower(d, 1150, -700, 22); d.aerial(-1060, -600, 30);
    quarter(d, 0, -690, 2100, 400, 45, {block: 70, fill: .45, tall: .3});
    // the main gate on the road to Floridablanca, and the northern gate
    gate(d, -400, -960, 0); gate(d, 1620, -700, Math.PI / 2);
    // ---- east of the runway: old dispersals grown over, the surveillance radar, the beacon, glide paths, windsocks
    for (const [u, v] of [[-800, 170], [-300, 190], [400, 180], [900, 165]]) { d.plate(u, v, 46, 40, P.old, .05); d.plate(u, 90 + (v - 90) / 2, 12, v - 90, P.old, .05); d.stain('grime', u, v, 40, 30, 0, true); }
    glideSlope(d, -960, 125); glideSlope(d, 960, 125); windsock(d, -1150, 95); windsock(d, 1150, 95, 2.4); X.spin(radarTower(d, 100, 205)); beacon(d, -500, 215);
    localiser(d, -1610, 0); localiser(d, 1610, 0);
    perimeter(d, fenceLine);
  });
  X.drive(fenceLine.map(([u, v]) => [u * .985, v * .97]), 9, 0, 0xe7e8e3); X.drive([[-1100, -520], [1100, -520]], 8, 500, 0x55604a); X.drive(fenceLine.map(([u, v]) => [u * .985, v * .97]), 10, 3900, 0x3d566e);
  // ---- the country: the highway west of the base, Floridablanca, the barangays along the roads, irrigation canals, farm tracks
  const inner = fenceLine.map(site), base = (x, z) => within(inner.map(([a, b]) => [a * 1.03, b * 1.03]), x, z), river = (x, z) => within(bed, x, z);
  const free = (x, z) => !base(x, z) && !river(x, z) && Math.abs(x) < 3440 && Math.abs(z) < 3440;
  const highway = [[-3450, 1900], [-2500, 900], [-1900, -200], [-1700, -1500], [-1900, -2600]];
  d.road(highway, 9); d.road([[-1880, -250], site([-400, -1000])], 7); d.road([[-2500, 900], [-900, 2100], [600, 3450]], 7); d.road([[1500, -3450], [2100, -1200], [3450, -300]], 6);
  d.road([[-900, 2100], [900, 1500], [2300, 2000], [3450, 1700]], 6); d.road([[2100, -1200], [1500, 300], [900, 1500]], 5, P.gravel); d.road([site([1700, -700]), [2100, -1200]], 6);
  // braided channels down the river bed, and the road bridge over it
  // Follow cross sections of the two banks. Broad, pale shingle bars separate
  // narrow strands of water which split and rejoin as the valley widens.
  for (let k = 0; k < 4; k++) {
    const path = [];
    for (let i = 0; i <= 80; i++) {
      const j = Math.min(4, Math.floor(i / 16)), f = i / 16 - j;
      const split = .5 + .33 * Math.sin(i * .14 + k * 2) * Math.sin(i * .09) + .08 * Math.sin(i * .58 + k);
      path.push([0, 1].map(axis => {
        const cross = n => bed[n][axis] * (1 - split) + bed[11 - n][axis] * split;
        return (1 - f) * cross(j) + f * cross(j + 1);
      }));
    }
    for (let i = 1; i < path.length; i++) {
      const w = (k === 0 ? 18 : 8) * (1 + .4 * Math.sin(i * .33 + k));
      d.run(...path[i - 1], ...path[i], w * 2.8, 0, rgb(0xc9c1b0, .24), .02);
      d.run(...path[i - 1], ...path[i], w, 0, WATER, .06);
      d.spot(...path[i], w / 2, WATER, .06);
    }
  }
  d.run(-1820, -2420, -1960, -2900, 10, 1.2, P.concrete, .3);
  canal(d, [[3450, -2500], [2300, -700], [1900, 900], [1500, 2200], [900, 3450]]); canal(d, [[2300, -700], [1200, -1500], [300, -2100], [-200, -2700]], 5); canal(d, [[1900, 900], [600, 800], [-600, 1300], [-1700, 1250]], 5);
  canal(d, [[-3450, -300], [-2600, -500], [-2050, -700]], 5);
  town(d, -2750, 1650, 1300, 1700, {yaw: .5, seed: 2, fill: .84, keep: free, ragged: 170, block: 58});
  // the town's church on its plaza, the market and the school
  d.in(-2550, 1500, .5, () => { d.plate(0, 0, 110, 80, P.lawn, .06); d.shed(0, -70, 50, 20, 11, {wall: P.cream, roof: P.roofRed, plant: false, seed: 3}); d.box(-30, -70, 7, 7, 20, P.cream); d.cone(-30, -70, 5, 6, P.roofRed, 20);
    d.shed(90, 10, 60, 36, 6, {roof: P.roofGrey, style: 'flat', seed: 4}); d.block(-100, 20, 60, 12, 2, {seed: 5}); d.court(-100, 50); });
  for (const [x, z, a, b, yaw, sd] of [[-1050, 2550, 700, 500, -.7, 3], [2450, -1050, 600, 400, .3, 4], [1850, 2250, 500, 420, 1.1, 6], [-2450, -850, 420, 700, .2, 7], [2900, 1500, 420, 520, -.2, 8], [700, -2850, 620, 380, .4, 9], [-300, 3000, 520, 380, .1, 10], [3000, -2300, 420, 420, 0, 11]])
    town(d, x, z, a, b, {yaw, seed: sd, fill: .7, keep: free, ragged: 170, block: 58, tall: .03});
  // Farm lanes and scattered pale roofs beyond the eastern fence.
  d.in(0, 0, turn, () => {
    d.road([[-2140, 521], [-860, 559], [524, 554], [1600, 618], [2450, 571]], 5, P.gravel);
    for (const [u, v] of [[-1780, 480], [-1210, 508], [-589, 513], [440, 516], [1340, 548], [1740, 565], [1890, 560], [2270, 524]]) {
      if (d.taken(...d.where(u, v), 23)) continue;
      d.shed(u, v, 22 + 16 * hash(u), 13, 6, {roof: hash(v) > .4 ? P.roofGrey : P.roofRed, seed: u, plant: false});
      d.run(u + 6, v + 6, u + 6, v + 50, 4, 0, P.gravel, .05);
    }
  }, 3.02 - top);
  fieldEdge(g, d, F, [[-2370, 2530, 320, 140, 202], [-2500, 2700, 760, 500, 250],
    [-2400, 2300, 1470, 560, 210], [-2000, 2000, -1160, -580, 130]], free);
  d.build(g, top);
  dress(g, rnd, -3450, -3450, 3450, 3450, {trees: 420, huts: 0, y: top, keep: (x, z) => !base(x, z) && !river(x, z) && (d.taken(x, z, 30) && !d.taken(x, z, 4))});
  // the base's own trees: along its streets and round its buildings, none on the airfield
  dress(g, rnd, -2300, -2300, 2300, 2300, {trees: 520, huts: 0, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return within(inner, x, z) && v < -445 && !d.taken(x, z, 5) && (u < 1100 || v < -900); }});
  // Mount Arayat alone on the plain to the north-east; Pinatubo and the Zambales range along the west; Natib to the south
  relief(g, [[26900, -23800, 6200, 1026], [-15000, -16700, 9500, 1486], [-21000, -15500, 9000, 1580], [-20000, -25000, 9000, 1350], [-24500, -8000, 9000, 1150], [-26000, 1500, 9500, 950], [-23000, 10000, 9000, 760],
    [-9700, 31000, 10500, 1253], [-30000, -18000, 11000, 1400], [-31000, -4000, 11000, 1100],
    [24700, -16400, 8400, 390], [27300, -9800, 6900, 260], [23700, -4700, 6200, 225], [28500, 2200, 8100, 290]], 7, top - 30);
  return {d, lights, turn, y: top + .3, tower: [600, -330, 31], extras: X};
}

// ------------------------------------------------------------------------------------------------- Antonio Bautista
// Knowledge: Puerto Princesa's one runway, 09/27, shared by the city's airport, whose terminal and apron are on the
// north side along the city's main avenue, and the air base on the south side; the city on every landward side, its
// port on the bay to the south-west, the Sulu Sea at the runway's eastern end; Palawan's mountains behind the city.
// Fill: every building, street, stand and distance, and which airliners stand at the terminal.
function bautista(g, F, rnd) {
  const top = F.elevation, site = p => toSite(F, p), X = extras(F);
  sea(g, 7000, 0x15405c);
  // Puerto Princesa: the town lies between its bay, to the south-west, and the Sulu Sea, to the east; the runway
  // crosses from one side to the other. The ground runs on to the north, the west and, down the peninsula, the south.
  const ground = [[-3500, -3500], [1350, -3500], [1500, -2600], [1820, -1500], [1760, -500], [1900, 400], [1700, 1400], [1850, 2500], [1600, 3500], [-650, 3500], [-900, 2750], [-1500, 2050], [-1750, 1500], [-2500, 1250], [-3500, 950]];
  land(g, ground, {h: top, color: 0x6f7c56, kind: 'scrub', edge: 'beach', mainland: true});
  shallows(g, 2300, 0, 620, 3400, 0x3a9c9c, .5, {depth: 3, reef: true}); shallows(g, -2300, 2500, 1500, 1200, 0x2f8f96, .5, {depth: 6});
  const fenceLine = [[-1880, -110], [-800, -110], [-800, -500], [-60, -500], [-60, -110], [1560, -110], [1560, 640], [1300, 820], [-760, 820], [-760, 270], [-1880, 270]];
  land(g, fenceLine.map(site), {h: top + .03, color: 0x64714b, kind: 'grass', edge: 'none'});
  // Longer, drier grass toward the sea and a line of shaded properties
  // behind the smaller apron on the airport side of the field.
  land(g, [[260, -109], [1559, -109], [1559, 182], [1140, 182],
    [1030, 105], [750, 82], [534, 26], [467, -28], [257, -45]].map(site),
    {h: top + .045, color: 0x8c805e, kind: 'grass', edge: 'none'});
  const pave = pavements(g, F, {runwayKind: 'tarmac', runwayColor: 0x5b5f62}), d = draft(), turn = (90 - F.bearing) * RAD, lights = lighting(F), back = F.apron.far, V = F.civil;
  // the airport's side: its apron and the two links to the runway; a small apron for light aircraft east of it
  pave.lay(box(V.apron.a, V.apron.near, V.apron.b, V.apron.far), pave.concrete);
  for (const u of V.links) pave.lay(link(u, V.apron.near, F.runways[0].v - F.runways[0].width / 2), pave.concrete);
  // the air force's second apron, for its patrol aircraft and helicopters
  pave.lay(box(620, 200, 980, 340), pave.concrete); pave.lay(link(800, F.taxiway + 11.5, 200, 11.5, 14), pave.concrete);
  d.in(0, 0, turn, () => {
    d.in(0, 0, 0, () => {
      paintField(d, F);
      for (const u of V.links) d.line(u, F.runways[0].v, u, V.apron.near - 30, .3, yellow);
      d.line(V.apron.a + 30, V.apron.near - 30, V.apron.b - 30, V.apron.near - 30, .3, yellow);
      for (let i = 0; i < 5; i++) { const u = V.apron.a + 100 + i * 100; d.line(u, V.apron.near - 30, u, V.apron.far + 46, .3, yellow); d.line(u - 6, V.apron.far + 46, u + 6, V.apron.far + 46, .4, yellow, .07); d.figures(String(i + 1), u + 10, V.apron.near - 46, 3.2, white, .07);
        d.stain('grime', u, V.apron.far + 78, 28, 36, 0, true); d.stain('oil', u, V.apron.far + 72, 4, 3, 0, true); for (const e of [-1, 1]) d.line(u + e * 46, V.apron.near - 40, u + e * 46, V.apron.far + 30, .2, paint(0xb5382c, P.concrete), .06); }
      d.line(640, 226, 960, 226, .3, yellow); d.line(800, F.taxiway, 800, 226, .3, yellow); for (let i = 0; i < 4; i++) { const u = 670 + i * 86; d.line(u, 226, u, 290, .3, yellow); d.figures(String(11 + i), u + 6, 240, 2.6, white, .07); }
      for (const u of [886, 930]) d.helipad(u, 300, 9, slab);
    }, .3);
    // ---- at the terminal: three airliners and a commuter turboprop, nose in, with the steps, tugs and baggage trains about them
    const stands = [['airlinerBlue', 0], ['airlinerYellow', 1], ['commuter', 2], ['airlinerRed', 4]];
    for (const [kind, i] of stands) { const u = V.apron.a + 100 + i * 100, v = V.apron.far + (kind === 'commuter' ? 62 : 66);
      X.plane(kind, u, v, -90); d.box(u + 9, v + 4, 6, 2.4, 3.4, P.white, 0, .3); d.lorry(u - 12, v + 22, 0, 0xe7e8e3, true); for (let k = 0; k < 4; k++) d.box(u + 14 + k * 3.4, v + 24, 3, 1.6, 1.4, [P.steel, P.roofBlue, P.galv, P.red][k], .3);
      d.lorry(u - 16, v - 6, Math.PI / 2, 0x3d566e); d.box(u, V.apron.far + 20, 3, 28, 3, P.galv, 3.4); for (const z of [V.apron.far + 8, V.apron.far + 30]) d.pole(u, z, .4, 3.4, P.galv); }
    // ---- on the air force's aprons: a patrol aircraft and a transport, two light fighters forward-deployed, helicopters
    X.plane('patrol', 670, 286, 90); X.plane('hercules', 780, 280, 90); X.plane('helicopter', 886, 300, 60); X.plane('helicopter', 930, 300, 80);
    X.plane('lightFighter', -240, 300, 90); X.plane('lightFighter', -190, 300, 90); sunshade(d, -240, 298, 13, 17); sunshade(d, -190, 298, 13, 17); X.plane('patrol', 430, 300, 90);
    // ---- the air base on the south side: hangars behind the aprons, the detachment's ground station, squadron buildings
    d.hall(-180, back + 44, 80, 58, 17, {yaw: Math.PI, open: .3}); d.hangars(120, back + 24, 3, 28, 36, 10, {yaw: Math.PI, open: [0]}); d.shed(330, back + 28, 70, 34, 10, {roof: P.roofGrey, doors: 3, seed: 3, yaw: Math.PI, apron: 10});
    groundStation(d, 470, back + 30, Math.PI); d.hall(800, 396, 90, 56, 16, {yaw: Math.PI}); d.shed(940, 384, 50, 28, 9, {roof: P.roofBlue, doors: 2, seed: 25, yaw: Math.PI, apron: 9});
    for (let u = F.apron.a + 60; u < F.apron.b; u += 150) d.mast(u, back + 6, 24, Math.PI / 2);
    for (const u of [680, 900]) { d.mast(u, 346, 22, Math.PI / 2); lights.lamp(u, 346, 'flood', 2.4, 22); lights.pools.push([u, 280, 70]); }
    // fuel with its pipeline to the apron; the test pad with its blast fence; the magazines at the eastern end behind banks
    fuelFarm(d, -560, 440, 2, 2, 7, 9, [[-520, 410], [-400, 410], [-400, 330], [-280, 330]]);
    d.plate(1120, 250, 60, 60, P.concrete, .05); d.blastFence(1150, 222, 1150, 278, 4); d.road([[1062, F.taxiway], [1100, 240]], 9, P.concrete);
    magazines(d, 1230, 420, 3, 2, {du: 62, dv: 118, lights});
    // the base behind: the wing's headquarters and parade ground, barracks, chapel, courts, motor pool, quarters
    d.road([[-700, 500], [1060, 500]], 7); d.road([[-700, 640], [960, 640]], 6); d.road([[-700, 770], [1080, 770]], 5); for (const u of [-600, -300, 60, 420, 740]) d.road([[u, 770], [u, back + 100 > 500 ? 500 : back + 100]], 6);
    d.block(-60, 545, 80, 15, 3, {seed: 5}); d.plate(-60, 585, 90, 40, P.lawn, .05); d.pole(-60, 585, .18, 16, P.white); d.block(200, 548, 80, 13, 2, {hip: true, roof: P.roofRed, seed: 6}); d.shed(540, 545, 50, 24, 7, {roof: P.roofBlue, doors: 2, seed: 7});
    barracks(d, 240, 700, 2, 2, {du: 90, dv: 34, floors: 2, seed: 31}); chapel(d, -180, 700, 0); d.court(-420, 560); d.court(-420, 590); motorPool(d, -480, 700, 110, 50, 0, 5); pitch(d, 620, 700, 0);
    town(d, 880, 690, 240, 150, {seed: 26, block: 56, fill: .95, tall: 0, keep: () => true, roofs: [P.roofRed, P.roofGrey]}); waterTower(d, 1010, 560, 20);
    quarter(d, 150, 640, 1700, 300, 46, {block: 66, fill: .45, tall: .3});
    gate(d, 420, 820, 0); gate(d, -760, 600, Math.PI / 2);
    // ---- the airport on the north side: terminal with its pier along the apron, forecourt, car park, tower, fire
    // station, freight shed, the fuel depot and the light-aircraft hangars
    d.shed(-440, V.apron.far - 50, 300, 46, 13, {roof: P.roofGrey, style: 'vault', seed: 8}); d.shed(-440, V.apron.far - 86, 220, 20, 7, {style: 'flat', seed: 9}); d.plate(-440, V.apron.far - 104, 260, 12, P.fresh, .05);
    d.road([[-780, -470], [-80, -470]], 8); d.road([[-700, -470], [-700, V.apron.far - 112], [-180, V.apron.far - 112], [-180, -470]], 7); d.carPark(-440, -462, 70, 1, {seed: 9, fill: .75}); d.carPark(-440, -484, 70, 1, {seed: 10, fill: .6});
    d.tower(-700, V.apron.far - 60, 32); lights.lamp(-700, V.apron.far - 60, 'white', 3.2, 33); lights.lamp(-700, V.apron.far - 60, 'red', 1, 35);
    d.shed(-190, V.apron.far - 40, 50, 26, 8, {roof: P.roofBlue, doors: 2, seed: 10, apron: 10}); fireStation(d, -110, -210, Math.PI / 2);
    for (let u = V.apron.a + 60; u < V.apron.b; u += 160) { d.mast(u, V.apron.far - 6, 24, Math.PI / 2); lights.lamp(u, V.apron.far - 6, 'flood', 2.6, 24); lights.pools.push([u, V.apron.far + 34, 78]); }
    d.tankFarm(-760, -200, 1, 2, 6, 8); for (const u of [-150, -110]) { d.shed(u + 300, -160, 30, 26, 7, {roof: P.roofGrey, style: 'vault', doors: 1, seed: 27 + u, yaw: 0, apron: 8}); }
    pave.lay(box(120, -120, 312, -150), pave.concrete);
    pave.lay([[312, -120], [404, -120], [434, -145], [542, -145], [542, -228], [392, -228], [392, -150], [312, -150]],
      {...pave.concrete, color: 0xb8b0a1});
    pave.lay(link(482, -145, -22.5, 10, 13), pave.asphalt);
    d.line(482, -22.5, 482, -167, .26, yellow, .36);
    d.line(412, -167, 517, -167, .26, yellow, .36);
    for (let i = 0; i < 4; i++) {
      const u = 412 + 35 * i;
      d.shed(u, -241, 29, 24, 7, {roof: i === 1 ? P.roofGrey : P.white, doors: 2, plant: false, seed: i + 40});
      d.line(u, -167, u, -210, .26, yellow, .36);
      d.stain('grime', u, -199, 18, 24, 0, true, .34);
    }
    d.road([[-58, -479], [595, -430], [1040, -449], [1660, -395]], 5.5, P.gravel);
    d.road([[594, -430], [567, -240], [544, -202]], 5.5, P.gravel);
    town(d, 212, -350, 420, 118, {seed: 161, block: 50, fill: .7, tall: .04});
    town(d, 1330, -320, 393, 116, {seed: 163, block: 53, fill: .76, tall: .04});
    // navigation aids
    localiser(d, -1830, 0); localiser(d, 1430, 0); glideSlope(d, -1180, -100); glideSlope(d, 780, -100); windsock(d, -1300, -80); windsock(d, 900, -80, 2); X.spin(radarTower(d, 1300, -60, 18)); beacon(d, 1480, 200);
    perimeter(d, fenceLine);
  });
  X.drive(fenceLine.map(([u, v]) => [u * .99, v * .96]), 9, 0, 0xe7e8e3); X.drive([[-700, 500], [1060, 500]], 8, 300, 0x55604a); X.drive([[-780, -470], [-80, -470]], 9, 100, 0xd8c23a);
  // ---- the city, pressing against the fence on every side: the avenue along the airport's side and round the runway's
  // western end to the port, streets everywhere, the cathedral above the port, the market, the stadium, a mall on the highway
  const inner = fenceLine.map(site), base = (x, z) => within(inner.map(([a, b]) => [a + 18 * Math.sign(a), b + 18 * Math.sign(b)]), x, z), onLand = (x, z) => within(ground, x, z) && within(ground, x + 60, z) && within(ground, x - 60, z) && within(ground, x, z + 60) && within(ground, x, z - 60);
  const free = (x, z) => !base(x, z) && onLand(x, z);
  d.road([[-3500, -700], [-1900, -560], site([-800, -530]), site([-60, -530]), [1500, -620]], 10); d.road([[-1900, -560], [-1950, 600], [-1650, 1450]], 9); d.road([[-1950, 600], [-500, 900], [700, 980], [1500, 1900]], 7); d.road([[-500, 900], [-700, 2400]], 7);
  d.road([[-1000, -3500], [-900, -600]], 7); d.road([[900, -3500], [1100, -650]], 6); d.road([[-3500, 300], [-1950, 600]], 7);
  town(d, -2700, 200, 1500, 1500, {yaw: .12, seed: 2, fill: .9, keep: free, ragged: 170, block: 54, tall: .2}); town(d, -1320, 1100, 1100, 900, {yaw: .35, seed: 3, fill: .88, keep: free, ragged: 170, block: 54, tall: .16});
  town(d, -2300, -1500, 2000, 1500, {yaw: -.08, seed: 4, fill: .8, keep: free, ragged: 170, block: 58, tall: .08}); town(d, 250, -1550, 2400, 1800, {yaw: .1, seed: 5, fill: .72, keep: free, ragged: 170, block: 60, tall: .06});
  town(d, 450, 1950, 2000, 2000, {yaw: -.2, seed: 6, fill: .7, keep: free, ragged: 170, block: 60}); town(d, -350, 3000, 700, 800, {yaw: .3, seed: 7, fill: .6, keep: free, ragged: 170, block: 62});
  town(d, -1300, 60, 900, 380, {yaw: .02, seed: 8, fill: .92, keep: free, ragged: 170, block: 50, tall: .12}); town(d, 1250, 1150, 700, 500, {yaw: .5, seed: 9, fill: .8, keep: free, ragged: 170, block: 54});
  // the port on the bay: a pier and its sheds, the ferry berth, the cathedral on the rise above it, the baywalk
  d.plate(-1900, 1620, 60, 300, P.concrete, .8, .35); d.plate(-2040, 1560, 36, 160, P.concrete, .8, .35); d.shed(-1720, 1460, 80, 30, 9, {roof: P.roofBlue, doors: 3, seed: 12, yaw: .35}); d.shed(-1600, 1560, 60, 26, 8, {roof: P.roofGrey, doors: 2, seed: 13, yaw: .35});
  d.containers(-1500, 1650, 4, 4, 2, {seed: 8, yaw: .35}); d.box(-1960, 1700, 90, 16, 9, P.white, .8, .35 + Math.PI / 2); d.box(-1960, 1700, 40, 12, 6, P.white, 9.8, .35 + Math.PI / 2); d.box(-2080, 1590, 46, 9, 5, rgb(0x2e6a83), .8, .35 + Math.PI / 2);
  d.in(-1500, 1280, .35, () => { d.plate(0, 0, 90, 70, P.lawn, .06); d.shed(0, -60, 54, 22, 12, {wall: P.cream, roof: P.roofBlue, plant: false, seed: 14}); for (const x of [-22, 22]) { d.box(x, -44, 7, 7, 24, P.cream); d.cone(x, -44, 5, 8, P.roofBlue, 24); } });
  d.road([[-1650, 1450], [-1300, 1900], [-950, 2600]], 8); d.in(-2500, -300, .12, () => { d.cyl(0, 0, 60, 9, P.cream); d.cyl(0, 0, 44, 1, P.lawn, 9); d.carPark(0, 90, 40, 2, {seed: 15, fill: .4}); });
  d.shed(-600, -900, 160, 90, 12, {roof: P.roofFlat, style: 'flat', seed: 16, yaw: .1}); d.carPark(-600, -800, 56, 2, {seed: 17, fill: .7, yaw: .1}); d.shed(-1650, 500, 90, 60, 7, {roof: P.roofGrey, style: 'flat', seed: 18, yaw: .1});
  town(d, -1330, 533, 960, 411, {yaw: -.06, seed: 112, fill: .89, keep: free, ragged: 50, block: 42, tall: .05});
  town(d, 1028, -815, 1100, 560, {yaw: .07, seed: 113, fill: .82, keep: free, ragged: 80, block: 45, tall: .04});
  fieldEdge(g, d, F, [[-1740, -875, -194, -212, 88], [20, 1590, -273, -157, 160],
    [-1600, -830, 335, 175, 52]], free);
  d.build(g, top);
  dress(g, rnd, -3450, -3450, 1900, 3450, {trees: 520, huts: 0, y: top, keep: (x, z) => free(x, z) && !d.taken(x, z, 5) && hash(Math.round(x / 7), Math.round(z / 7)) < .5});
  dress(g, rnd, -1000, -200, 1700, 1000, {trees: 260, huts: 0, y: top, keep: (x, z) => { const [u, v] = toField(F, [x, z]); return within(inner, x, z) && v > 450 && !d.taken(x, z, 5); }});
  // Palawan's spine behind the city: Mount Beaufort, Thumb Peak and the ridges running on to the south-west and the north
  relief(g, [[-9000, -9500, 6500, 1130], [-15000, -4500, 7500, 1296], [-13000, 4000, 7500, 900], [-19000, 9500, 9000, 1050], [-6500, -17000, 8000, 820], [-21000, -12000, 10000, 1100], [-25000, 1000, 10000, 950], [-2000, -26000, 9000, 900]], 11, top - 30);
  return {d, lights, turn, y: top + .3, tower: [-700, V.apron.far - 60, 33], extras: X};
}

const LAYOUT = {ANDERSEN: andersen, BASA: basa, BAUTISTA: bautista};
export const BASE_KEYS = Object.keys(LAYOUT);
// A small vehicle on a road of the base, and the surveillance radar's aerial: the two things of a base that move.
const TRUCK = new Map();
function truck(colour) { if (!TRUCK.has(colour)) { const k = kit(), body = tone(colour, .9, .6); k.box(0, 0, 5.2, 1.9, .8, body, .4); k.box(.8, 0, 1.9, 1.8, .8, tone(0x2d3f4b, .5, .42), 1.2); k.box(.8, 0, 1.7, 1.6, .06, body, 2); for (const [a, b] of [[-1.6, -.85], [1.6, -.85], [-1.6, .85], [1.6, .85]]) k.box(a, b, .7, .24, .7, tone(0x1d1e20, .3, .55)); TRUCK.set(colour, k.geometry()); } return TRUCK.get(colour); }
let AERIAL = null;
function aerial() { if (!AERIAL) { const k = kit(); k.box(0, 0, 9.5, .5, 3.4, tone(0xd9661f, .95, .55), .4); k.box(0, .8, 9, .2, .3, tone(0xe7e8e3, .95, .5), 1.9); k.box(0, 0, 1, 1, .8, tone(0x8a9096, .95, .58)); AERIAL = k.geometry(); } return AERIAL; }
// Build one base as it stands: `place` is its entry in blue-bases.js basePlaces(). With the exercise (`world`) the
// field's lights come on with the dusk at that place. Returns what the sensor view asks of anything it stands up.
export function buildBaseScene(place, world = null) {
  const F = FIELDS[place.base], group = new THREE.Group();
  group.name = place.key;
  const made = LAYOUT[place.base](group, F, random('blue/' + place.base));
  finishGround(group, place.extent_m);
  const lit = lightMeshes(made.lights, F, made.turn, made.y), epoch = world ? Date.parse(world.epoch) : null, beaconAt = made.lights.lamps.length / 7;
  group.add(lit.group);
  // the other aircraft on the ramps, one mesh; the radar's aerial; the vehicles on the roads
  const X = made.extras;
  if (X.planes.length) group.add(rampMesh(X.planes, F.surface));
  const spinners = X.spins.map(([x, z, y]) => { const m = kitMesh(aerial()); m.position.set(x, F.elevation + y, z); group.add(m); return m; });
  const drivers = X.drives.map(v => {
    const m = kitMesh(truck(v.colour)), run = [0];
    for (let i = 1; i < v.loop.length; i++) run.push(run[i - 1] + Math.hypot(v.loop[i][0] - v.loop[i - 1][0], v.loop[i][1] - v.loop[i - 1][1]));
    group.add(m);
    return {...v, mesh: m, run, length: run.at(-1)};
  });
  const drive = t => { for (const v of drivers) {
    // (out along its road and back again, for ever)
    const span = v.length * 2, s = ((v.lead + t * v.speed) % span + span) % span, back = s > v.length, dist = back ? span - s : s;
    let i = 1; while (i < v.run.length - 1 && v.run[i] < dist) i++;
    const f = (dist - v.run[i - 1]) / Math.max(1e-6, v.run[i] - v.run[i - 1]), [x0, z0] = v.loop[i - 1], [x1, z1] = v.loop[i];
    v.mesh.position.set(x0 + (x1 - x0) * f, F.elevation + .05, z0 + (z1 - z0) * f); v.mesh.rotation.y = Math.atan2(-(z1 - z0), x1 - x0) + (back ? Math.PI : 0);
  } };
  drive(0);
  // the beacon on the tower: a flash of white, then of green, every few seconds (the last two lamps laid on the tower are its)
  const colour = lit.group.children[0].geometry.attributes.color, size = lit.group.children[0].geometry.attributes.size, towerLamp = (() => { const p = lit.group.children[0].geometry.attributes.position; for (let i = 0; i < beaconAt; i++) if (Math.abs(p.getY(i) - made.tower[2]) < .01) return i; return -1; })();
  return {group, extent: place.extent_m, evidence: [], claims: made.d.claims,
    animate(t) {
      group.userData.animate?.(t);
      const sun = epoch == null ? 30 : sunElevation(place.lat, place.lon, epoch + t * 1000), k = Math.max(0, Math.min(1, (4 - sun) / 8));
      lit.night.value = k * k * (3 - 2 * k);
      for (const m of spinners) m.rotation.y = t * .78;
      drive(t);
      if (towerLamp >= 0) { const phase = (t % 6) / 6, flash = phase < .12 ? 1 : phase > .5 && phase < .62 ? 2 : 0; colour.setXYZ(towerLamp, ...(flash === 2 ? LAMP.green : LAMP.white)); size.setX(towerLamp, flash ? 4.2 : .4); colour.needsUpdate = size.needsUpdate = true; }
    },
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material?.isShaderMaterial && (o.name === 'airfield lights' || o.name === 'flood pools')) o.material.dispose(); }); }};
}

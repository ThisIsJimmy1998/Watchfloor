// The cities of the region as buildings. From height a city is its painted fabric (sensor-horizon.js): streets, roofs,
// lamps. Near the camera that is a grey floor, so here the same blocks stand up: the high-rise of the cores, the
// mid-rise fabric round them, the low roofs of the towns. Built a district (2.6 km) at a time, only for districts
// within sight and reach of the camera of a free look, kept while they stay near, and levelled by distance: every
// building inside a few kilometres, only the towers out to thirty, and each district rising from the painted floor
// as it comes into range so that nothing switches on. Nothing here is random at run time: a district is a pure
// function of the frame and its own place.
//
// The blocks are the painted ones. `cityGrid` below is the lattice the shader paints (a district's streets turned by
// its own angle, 80 m blocks in a core and 140 m outside), in arithmetic that is exact in a shader's floats and in
// JavaScript alike, so a building stands on its painted block and a street runs between.
import * as THREE from 'three';
import {look} from './target-core.js';
import {toGeo, toLocal} from './world-frame.js';
import {landAt, CORES} from './region.js';
import {regionField, REGION_HALF} from './region-maps.js';

export const DISTRICT = 2600;
export const cityBuild = {sync: false};        // a tool taking one still asks for the whole city at once
// A lattice's own number in [0, 1): whole-number arithmetic, the same in a shader's floats as here.
export const latticeRand = (i, j) => { const v = (i * i * 3 + j * j * 5 + i * j * 7 + i * 11 + j * 13) % 97; return (v < 0 ? v + 97 : v) / 97; };
export const LATTICE_GLSL = /* glsl */`
float hLat(vec2 ij) { return mod(ij.x * ij.x * 3. + ij.y * ij.y * 5. + ij.x * ij.y * 7. + ij.x * 11. + ij.y * 13., 97.) / 97.; }
float hLatNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hLat(i), hLat(i + vec2(1., 0.)), f.x), mix(hLat(i + vec2(0., 1.)), hLat(i + 1.), f.x), f.y);
}`;
export function latticeNoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  return (latticeRand(i, j) * (1 - a) + latticeRand(i + 1, j) * a) * (1 - b) + (latticeRand(i, j + 1) * (1 - a) + latticeRand(i + 1, j + 1) * a) * b;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How far into a high-rise core a point is, among cores [x, z, radius] in frame metres (as the shader's hCores).
export const coreAt = (cores, x, z) => { let c = 0; for (const [cx, cz, r] of cores) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) c = Math.max(c, 1 - smooth(.35, 1, d)); } return c; };
// A district's lattice: its angle and block size.
export function cityGrid(di, dj, cores) {
  const ang = latticeRand(di, dj) * Math.PI / 2;
  return {ang, ca: Math.cos(ang), sa: Math.sin(ang), size: coreAt(cores, di * DISTRICT, dj * DISTRICT) > .2 ? 80 : 140};
}
// Parks, wooded hills and unbuilt ground in a city (0 built, 1 green): as the shader paints them.
export const leafyAt = (x, z, urban, core) => smooth(.56, .74, .47 + .6 * (latticeNoise(x / 6500 + 40, z / 6500 + 40) - .5) + .32 * (1 - smooth(.5, .95, urban)) - .25 * core);

const WALLS = [0xb9b4aa, 0xc9c2b4, 0xa9a59e, 0xd4cec2, 0xbfb3a2, 0x9c9a96, 0xc7c9c6, 0xb5aa9a];
const TOWERS = [0xa9b6c4, 0xc2c8cc, 0x8fa0b2, 0xd6d6d0, 0xb0bcc4, 0x9aa7ae];
const ROOFS = [0x8d8a86, 0x9d9a94, 0x7d7b78, 0xa8a49c, 0x86807a];
const colours = new Map(), colourOf = hex => { let c = colours.get(hex); if (!c) colours.set(hex, c = new THREE.Color(hex)); return c; };

// One district's buildings as two geometries: `low` (the fabric) and `tall` (towers over 45 m). Null where there are none.
export function buildDistrict(frame, di, dj, cores, claims = []) {
  const field = regionField(frame, REGION_HALF), n = Math.round(Math.sqrt(field.data.length / 4)), cell = 2 * field.half / n;
  const read = (x, z, ch) => {
    const fx = Math.max(0, Math.min(n - 1.001, (x + field.half) / cell - .5)), fz = Math.max(0, Math.min(n - 1.001, (z + field.half) / cell - .5)), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, o = (j * n + i) * 4 + ch;
    return ((field.data[o] * (1 - a) + field.data[o + 4] * a) * (1 - b) + (field.data[o + n * 4] * (1 - a) + field.data[o + n * 4 + 4] * a) * b) / 255;
  };
  const cx = di * DISTRICT, cz = dj * DISTRICT, H = DISTRICT / 2;
  if (Math.max(read(cx, cz, 1), read(cx - H, cz - H, 1), read(cx + H, cz - H, 1), read(cx - H, cz + H, 1), read(cx + H, cz + H, 1)) < .5) return {low: null, tall: null};
  // where the district is land: a lattice of true answers, and a building stands only where all round it is land
  const L = 15, land = new Uint8Array(L * L); let dry = 0;
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const g = toGeo(frame, cx - H + i * DISTRICT / (L - 1), cz - H + j * DISTRICT / (L - 1)); if (landAt(g.lat, g.lon)) { land[j * L + i] = 1; dry++; } }
  if (!dry) return {low: null, tall: null};
  const onLand = (x, z) => { if (dry === L * L) return true; const fi = (x - cx + H) / DISTRICT * (L - 1), fj = (z - cz + H) / DISTRICT * (L - 1), i = Math.max(0, Math.min(L - 2, Math.floor(fi))), j = Math.max(0, Math.min(L - 2, Math.floor(fj)));
    return land[j * L + i] && land[j * L + i + 1] && land[(j + 1) * L + i] && land[(j + 1) * L + i + 1]; };
  const {ca, sa, size} = cityGrid(di, dj, cores);
  const out = {low: writer(), tall: writer()};
  // the lattice cells whose blocks lie in the district
  const R = H * Math.SQRT2, gx0 = ca * cx - sa * cz, gz0 = sa * cx + ca * cz;
  const i0 = Math.floor((gx0 - R) / size), i1 = Math.ceil((gx0 + R) / size), j0 = Math.floor((gz0 - R) / size), j1 = Math.ceil((gz0 + R) / size);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const bx = (i + .5) * size, bz = (j + .5) * size, mx = ca * bx + sa * bz, mz = -sa * bx + ca * bz;
    if (Math.round(mx / DISTRICT) !== di || Math.round(mz / DISTRICT) !== dj) continue;
    const urban = read(mx, mz, 1);
    if (urban < .6) continue;
    const core = coreAt(cores, mx, mz);
    if (leafyAt(mx, mz, urban, core) > .3) continue;
    let seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(di, 83492791) ^ Math.imul(dj, 2971215073)) >>> 0;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const ground = (read(mx, mz, 0)) ** 2 * 4200, kind = rnd();
    // four lots to a block, each its own building; a lot here and there is a yard
    const lot = size / 2, plot = lot - 9;
    for (let q = 0; q < 4; q++) {
      const ox = (q & 1 ? .5 : -.5) * lot, oz = (q & 2 ? .5 : -.5) * lot, gx = bx + ox, gz = bz + oz, x = ca * gx + sa * gz, z = -sa * gx + ca * gz, r = rnd(), r2 = rnd(), r3 = rnd();
      // (clear of the arteries, which run along a district's axes and its edge)
      const dx = Math.abs(x - cx), dz = Math.abs(z - cz), reach = plot / 2 * 1.42;
      if (Math.min(dx, dz) < 15 + reach || H - Math.max(dx, dz) < 15 + reach) continue;
      if (r3 < .12 || !onLand(x, z) || claims.some(c => x > c[0] && z > c[1] && x < c[2] && z < c[3])) continue;
      const tower = core > .05 && r < .18 + .5 * core;
      if (tower) {
        const h = 46 + (60 + 190 * core) * r2 * r2 + 30 * core, w = 22 + 14 * rnd(), l = w * (1 + .5 * rnd());
        out.tall.box(x, z, Math.min(l, plot), Math.min(w, plot), h, TOWERS[Math.floor(rnd() * TOWERS.length)], ROOFS[Math.floor(r3 * ROOFS.length)], ground, ca, sa, seed % 997);
        // (its podium, in the fabric)
        out.low.box(x, z, plot, plot, 9 + 8 * r3, WALLS[Math.floor(kind * WALLS.length)], ROOFS[Math.floor(r2 * ROOFS.length)], ground, ca, sa, seed % 991);
      } else {
        const h = core > .05 ? 14 + 40 * r2 * (.4 + core) : urban > .85 ? 7 + 18 * r2 : 4.5 + 8 * r2;
        const l = plot * (.62 + .38 * rnd()), w = plot * (.5 + .5 * rnd());
        (h > 45 ? out.tall : out.low).box(x, z, l, w, h, WALLS[Math.floor(rnd() * WALLS.length)], ROOFS[Math.floor(r3 * ROOFS.length)], ground, r > .5 ? ca : -sa, r > .5 ? sa : ca, seed % 983);
      }
    }
  }
  return {low: out.low.geometry(), tall: out.tall.geometry()};
}

// Boxes straight into typed arrays: a roof and four walls each, with the colours, the two tones every sensor reads
// (target-core.js) and, on the walls, where on the face a point is, for the windows.
function writer() {
  let cap = 1 << 13, n = 0, pos = new Float32Array(cap * 3), nor = new Float32Array(cap * 3), col = new Float32Array(cap * 3), ton = new Float32Array(cap * 2), fac = new Float32Array(cap * 3);
  const grow = () => { cap *= 2; const r = (a, w) => { const b = new Float32Array(cap * w); b.set(a); return b; }; pos = r(pos, 3); nor = r(nor, 3); col = r(col, 3); ton = r(ton, 2); fac = r(fac, 3); };
  const put = (x, y, z, nx, ny, nz, c, shade, sar, ir, u, v, id) => {
    const o = n * 3; pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; col[o] = c.r * shade; col[o + 1] = c.g * shade; col[o + 2] = c.b * shade;
    ton[n * 2] = sar; ton[n * 2 + 1] = ir; fac[o] = u; fac[o + 1] = v; fac[o + 2] = id; n++;
  };
  return {
    // l along (ca, -sa), w across it, standing on y0
    box(x, z, l, w, h, wall, roof, y0, ca, sa, id) {
      if (n + 30 > cap) grow();
      const ux = ca * l / 2, uz = -sa * l / 2, vx = sa * w / 2, vz = ca * w / 2, c = [[x - ux - vx, z - uz - vz], [x + ux - vx, z + uz - vz], [x + ux + vx, z + uz + vz], [x - ux + vx, z - uz + vz]];
      const top = y0 + h, rc = colourOf(roof), wc = colourOf(wall), base = y0 - 4;
      for (const k of [0, 2, 1, 0, 3, 2]) put(c[k][0], top, c[k][1], 0, 1, 0, rc, 1, .9, .8, 0, -1, id);
      for (let k = 0; k < 4; k++) {
        const a = c[k], b = c[(k + 1) % 4], len = k % 2 ? w : l, nx = (b[1] - a[1]) / len, nz = -(b[0] - a[0]) / len, shade = k % 2 ? .93 : 1;
        put(a[0], base, a[1], nx, 0, nz, wc, shade, .95, .42, 0, -4, id); put(a[0], top, a[1], nx, 0, nz, wc, shade, .95, .42, 0, h, id); put(b[0], top, b[1], nx, 0, nz, wc, shade, .95, .42, len, h, id);
        put(a[0], base, a[1], nx, 0, nz, wc, shade, .95, .42, 0, -4, id); put(b[0], top, b[1], nx, 0, nz, wc, shade, .95, .42, len, h, id); put(b[0], base, b[1], nx, 0, nz, wc, shade, .95, .42, len, -4, id);
      }
    },
    geometry() {
      if (!n) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 3), 3));
      g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, n * 3), 3)); g.setAttribute('tone', new THREE.BufferAttribute(ton.slice(0, n * 2), 2));
      g.setAttribute('face', new THREE.BufferAttribute(fac.slice(0, n * 3), 3)); g.computeBoundingSphere();
      return g;
    },
  };
}

// The paint: the kit's (a colour for the eye, a tone each for radar and heat) with windows on the walls: dark glass by
// day in rows and bays, some of them lit by night. Far off, where a pixel is broader than a window, their mean.
function cityMaterial(lights) {
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .82, metalness: 0});
  m.onBeforeCompile = shader => {
    shader.uniforms.wfSensor = look.sensor; shader.uniforms.wfCityLights = lights;
    shader.vertexShader = 'attribute vec2 tone;\nattribute vec3 face;\nvarying vec2 vTone;\nvarying vec3 vFace;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTone = tone; vFace = face;');
    shader.fragmentShader = 'uniform float wfSensor, wfCityLights;\nvarying vec2 vTone;\nvarying vec3 vFace;\nfloat wfLitPane = 0.;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (vFace.y > -.5) {
        vec2 w = vFace.xy / vec2(3.6, 3.3), f = fract(w);
        float sharp = 1. - smoothstep(.3, .85, max(fwidth(w.x), fwidth(w.y)));
        float pane = step(.22, f.x) * step(.34, f.y) * step(0., vFace.y), on = step(.78, fract(sin(dot(floor(w) + vFace.z, vec2(12.9898, 78.233))) * 43758.5453));
        diffuseColor.rgb *= mix(1., .46, mix(.5, pane, sharp));
      }
      // (by night a building is a dark shape with windows in it, not a pale one)
      diffuseColor.rgb *= 1. - .6 * wfCityLights;
      if (vFace.y > -.5) {
        vec2 w = vFace.xy / vec2(3.6, 3.3), f = fract(w);
        float sharp = 1. - smoothstep(.3, .85, max(fwidth(w.x), fwidth(w.y)));
        float pane = step(.22, f.x) * step(.34, f.y) * step(0., vFace.y), on = step(.78, fract(sin(dot(floor(w) + vFace.z, vec2(12.9898, 78.233))) * 43758.5453));
        wfLitPane = mix(.01 + .03 * fract(vFace.z * .618), pane * on, sharp);
      }
      if (wfSensor > .5) diffuseColor.rgb = vec3(wfSensor < 1.5 ? pow(vTone.x, 1.6) : .08 + .8 * vTone.y);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (wfSensor < .5) totalEmissiveRadiance += wfCityLights * wfLitPane * vec3(1., .8, .5) * .9;');
  };
  m.customProgramCacheKey = () => 'wf-city';
  return m;
}

// The cities of a sensor view's world: `update` brings the districts near a free look's camera into `group`.
export function createCities() {
  const group = new THREE.Group(); group.name = 'cities';
  const lights = {value: 0}, material = cityMaterial(lights), kept = new Map();
  let frameId = null, cores = [];
  const NEAR = 6500, FAR = 30000, KEEP = 90;
  // `eye` {x, z, alt} the camera over the frame, `aim` the ground point looked at, `fwd` the look's direction on the
  // ground (unit, or null), `night` 0..1 how far the lamps are lit, `claims` the standing places' rectangles.
  function update({frame, eye, aim, fwd = null, half = .6, night = 0, claims = [], budget = 7}) {
    lights.value = night;
    if (frame.id !== frameId) { clear(); frameId = frame.id; cores = CORES.map(c => { const p = toLocal(frame, {lat: c[0], lon: c[1]}); return [p.x, p.z, c[2] * 500]; }).filter(c => Math.hypot(c[0], c[1]) < REGION_HALF); }
    const field = regionField(frame, REGION_HALF);
    group.visible = field.urban && eye.alt < 20000;
    if (!group.visible) return;
    const wanted = [], reach = FAR, d0 = Math.round(eye.x / DISTRICT), d1 = Math.round(eye.z / DISTRICT), span = Math.ceil(reach / DISTRICT);
    for (let dj = d1 - span; dj <= d1 + span; dj++) for (let di = d0 - span; di <= d0 + span; di++) {
      const x = di * DISTRICT - eye.x, z = dj * DISTRICT - eye.z, d = Math.hypot(x, z);
      if (d > reach) continue;
      // (in sight: ahead of the camera, or close enough to be under it)
      if (fwd && d > 4000 && (x * fwd.x + z * fwd.z) / d < Math.cos(Math.min(Math.PI, half + .5))) continue;
      wanted.push({key: di + '/' + dj, di, dj, d});
    }
    wanted.sort((a, b) => a.d - b.d);
    const t0 = performance.now(), seen = new Set();
    for (const w of wanted) {
      let e = kept.get(w.key);
      if (!e) {
        if (!cityBuild.sync && performance.now() - t0 > budget) continue;
        const g = buildDistrict(frame, w.di, w.dj, cores, claims);
        e = {low: g.low && new THREE.Mesh(g.low, material), tall: g.tall && new THREE.Mesh(g.tall, material)};
        for (const m of [e.low, e.tall]) if (m) { m.castShadow = m.receiveShadow = true; m.frustumCulled = true; group.add(m); }
        kept.set(w.key, e);
      }
      seen.add(w.key); e.used = t0;
      // rising from the painted floor as it comes into range: the fabric inside a few kilometres, the towers out to thirty
      const low = 1 - smooth(.72 * NEAR, NEAR, w.d), tall = 1 - smooth(.8 * FAR, FAR, w.d);
      if (e.low) { e.low.visible = low > .01; e.low.scale.y = Math.max(.01, low); e.low.castShadow = w.d < 4000; }
      if (e.tall) { e.tall.visible = tall > .01; e.tall.scale.y = Math.max(.01, tall); }
    }
    for (const [key, e] of kept) if (!seen.has(key)) { if (e.low) e.low.visible = false; if (e.tall) e.tall.visible = false; }
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) { if (seen.has(key)) continue; drop(e); kept.delete(key); }
  }
  const drop = e => { for (const m of [e.low, e.tall]) if (m) { group.remove(m); m.geometry.dispose(); } };
  function clear() { for (const e of kept.values()) drop(e); kept.clear(); }
  return {group, update, clear, dispose() { clear(); material.dispose(); }, get districts() { return kept.size; }};
}

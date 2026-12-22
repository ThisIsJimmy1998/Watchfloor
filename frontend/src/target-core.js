// The kit every target model is built from, in metres: three-tone materials and unit shapes. Every model is built
// for recognition from above and from an oblique orbit: length, beam, deck layout and height are
// what an imagery analyst measures and compares. Each material carries three tones: its colour in
// electro-optical imagery, its brightness in infrared, and its radar return.
import * as THREE from 'three';
import {KitMaterial, SURFACE, applySurface, environmentVersion, skinPart} from './surface-material.js';
import {surfaceWet} from './night-light.js';
export {SURFACE};

const materials = new Map();
// colour, radar return (0 to 1), infrared brightness (0 to 1)
export function M(color, sar = .6, ir = .5, extra = {}) {
  const key = [color, sar, ir, JSON.stringify(extra)].join();
  if (!materials.has(key)) {
    const {hide, ...rest} = extra;
    const m = new THREE.MeshStandardMaterial({color, roughness: .82, metalness: 0, ...rest});
    m.userData.tone = {EO: color, SAR: sar, IR: ir, hide: hide || {}, opacity: rest.opacity ?? 1};
    materials.set(key, m);
  }
  return materials.get(key);
}
// Repaint every model for a sensor. Nets and smoke hide nothing from radar; paint and markings
// mean nothing to it; an inflatable returns almost no energy.
export function setMode(mode) {
  for (const m of materials.values()) {
    const tone = m.userData.tone;
    if (mode === 'EO') m.color.setHex(tone.EO);
    else m.color.setScalar(mode === 'SAR' ? tone.SAR ** 1.6 : .08 + .8 * tone.IR);
    m.visible = !tone.hide[mode];
  }
  sensor.value = mode === 'EO' ? 0 : mode === 'SAR' ? 1 : 2;
}
// What a shader has to know of the look that a flat colour does not: which sensor is in use, and where the
// collector really is. A rectified satellite image is drawn by a camera standing overhead, so the camera
// cannot tell the water where its glint lies; the sensor view says so here before every frame.
//   toSensor  unit vector from the aim point toward the collector (x east, y up, z south)
//   slant     its slant range in metres
//   eye       where the collector is in the picture's own frame: the aim point need not be the origin
export const look = {sensor: {value: 0}, toSensor: {value: new THREE.Vector3(0, 1, 0)}, slant: {value: 6e5}, eye: {value: new THREE.Vector3(0, 6e5, 0)}};
export function setLook(azimuth, elevation, slantMetres, at) {
  const a = azimuth * Math.PI / 180, e = elevation * Math.PI / 180;
  look.toSensor.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
  look.slant.value = slantMetres > 0 ? slantMetres : 6e5;
  look.eye.value.copy(look.toSensor.value).multiplyScalar(look.slant.value);
  if (at) { look.eye.value.x += at.x; look.eye.value.z += at.z; }
}
export function disposeMaterials() { for (const m of materials.values()) m.dispose(); materials.clear(); for (const m of paints.values()) m.dispose(); paints.clear(); }

// ---- One model, one mesh. A detailed model made of a mesh per part costs a draw call per part, and a
// hardstand of a hundred vehicles would cost thousands. A kit collects the parts of one model and merges
// them into a single geometry whose vertices carry all three tones, drawn by one shared material:
//
//   const k = kit();
//   k.box(x, z, l, w, h, tone(0x5b6148, .9, .6));            // same placing as box(): x forward, z to starboard
//   k.cyl(x, z, r, h, tone(C.dark, .9, .95), y0);
//   k.part(anyBufferGeometry, tone(C.white), matrix4);        // lofted hulls, wings, extrusions
//   group.add(k.mesh());                                       // or cache k.geometry() and share it between copies
//
// setMode() repaints these with everything else. A part that must vanish from one sensor (a net that
// hides nothing from radar) cannot be merged: give it its own mesh with M(..., {hide: {SAR: true}}).
// `surface` (one of SURFACE) says what the part is made of, for the optical picture only. Leave it out and the
// shader infers it from the colour and the two tones. SURFACE.plain keeps the flat colour.
export const tone = (color, sar = .6, ir = .5, surface = 0) => surface ? {color, sar, ir, surface} : {color, sar, ir};
const paints = new Map(), sensor = look.sensor, tint = new THREE.Color();
export function paintMaterial({roughness = .82, metalness = 0, side = THREE.FrontSide, bare = side === THREE.DoubleSide} = {}) {
  const key = [roughness, metalness, side, bare].join();
  if (!paints.has(key)) {
    // `bare` leaves out the building finish: leaves, cloth and aircraft bring their own.
    const m = new KitMaterial({vertexColors: true, roughness, metalness, side});
    if (bare) m.defines.WF_BARE = 1;
    m.onBeforeCompile = shader => {
      shader.uniforms.wfSensor = sensor;
      shader.vertexShader = 'attribute vec2 tone;\nvarying vec2 vTone;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTone = tone;');
      shader.fragmentShader = 'uniform float wfSensor;\nvarying vec2 vTone;\n' + shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\nif (wfSensor > .5) diffuseColor.rgb = vec3(wfSensor < 1.5 ? pow(vTone.x, 1.6) : .08 + .8 * vTone.y);');
      applySurface(shader, surfaceWet);
    };
    m.customProgramCacheKey = () => 'wf-kit-' + environmentVersion();
    paints.set(key, m);
  }
  return paints.get(key);
}
const placing = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3();
export function kit() {
  // Typed and doubled when full: a district runs to millions of corners, and plain arrays hold each number twice over.
  let room = 0, used = 0;
  let position = new Float32Array(0), normal = position, color = position, tones = position, skin = new Uint8Array(0);
  const vertex = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
  const widen = (old, Kind, wide) => { const next = new Kind(room * wide); next.set(old); return next; };
  const reserve = more => {
    if (used + more <= room) return;
    room = Math.max(used + more, room * 2, 384);
    position = widen(position, Float32Array, 3); normal = widen(normal, Float32Array, 3); color = widen(color, Float32Array, 3);
    tones = widen(tones, Float32Array, 2); skin = widen(skin, Uint8Array, 4);
  };
  const api = {
    // Any geometry with positions and normals, placed by a matrix (identity if omitted).
    part(geometry, paint, matrix) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry, p = g.attributes.position, n = g.attributes.normal;
      if (matrix) normalMatrix.getNormalMatrix(matrix);
      tint.set(paint.color);
      reserve(p.count);
      for (let i = 0, o = 3 * used; i < p.count; i++, o += 3) {
        vertex.fromBufferAttribute(p, i); if (matrix) vertex.applyMatrix4(matrix); position[o] = vertex.x; position[o + 1] = vertex.y; position[o + 2] = vertex.z;
        vertex.fromBufferAttribute(n, i); if (matrix) vertex.applyMatrix3(normalMatrix).normalize(); normal[o] = vertex.x; normal[o + 1] = vertex.y; normal[o + 2] = vertex.z;
        color[o] = tint.r; color[o + 1] = tint.g; color[o + 2] = tint.b;
        tones[2 * (used + i)] = paint.sar; tones[2 * (used + i) + 1] = paint.ir;
      }
      skinPart(skin, 4 * used, g, geometry, matrix, paint.surface);
      used += p.count;
      if (g !== geometry) g.dispose();
      return api;
    },
    // A box standing on height y0: x forward, z to starboard, length, width, height; `yaw` turns it about the vertical.
    box(x, z, l, w, h, paint, y0 = 0, yaw = 0) {
      return api.part(unitBox, paint, placing.compose(at.set(x, y0 + h / 2, z), turn.setFromAxisAngle(up, yaw), size.set(l, h, w)));
    },
    // An upright cylinder of radius r standing on height y0.
    cyl(x, z, r, h, paint, y0 = 0) {
      return api.part(unitCyl, paint, placing.compose(at.set(x, y0 + h / 2, z), turn.identity(), size.set(r, h, r)));
    },
    get triangles() { return used / 3; },
    geometry() {
      const g = new THREE.BufferGeometry(), keep = (array, wide, whole) => new THREE.BufferAttribute(array.slice(0, used * wide), wide, whole);
      g.setAttribute('position', keep(position, 3)); g.setAttribute('normal', keep(normal, 3));
      g.setAttribute('color', keep(color, 3)); g.setAttribute('tone', keep(tones, 2)); g.setAttribute('skin', keep(skin, 4, true));
      g.computeBoundingSphere(); g.userData.shared = true;
      return g;
    },
    mesh(options) { return kitMesh(api.geometry(), options); },
  };
  return api;
}
// A mesh for a kit geometry: use this to place further copies of a cached geometry.
export function kitMesh(geometry, options) {
  const mesh = new THREE.Mesh(geometry, paintMaterial(options));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export const C = {
  grey: 0x858d95, deck: 0x6a7178, light: 0xa9b0b6, dark: 0x3b4046, white: 0xe9ecea, black: 0x17191c, red: 0xb23a30, rust: 0x8a4b3a,
  hatch: 0xa39c92, yellow: 0xd9a927, blue: 0x2f5d8a, green: 0x3f6b4f, orange: 0xd96a1f, wood: 0x7a5a3a, camo: 0x5d7387, navy: 0x27425e,
  concrete: 0x9a9b97, tarmac: 0x55595c, sand: 0xd8c9a3, olive: 0x5b6148, tarp: 0x6f7558, canvas: 0xcfcab8,
};
export const unitBox = new THREE.BoxGeometry(1, 1, 1);
export const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 20);
export const unitDisc = new THREE.CircleGeometry(1, 28);
export const unitRing = new THREE.RingGeometry(.78, 1, 28);
export const unitSphere = new THREE.SphereGeometry(1, 20, 14);

export function add(group, geometry, material, x, y, z, sx, sy, sz, shadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
  mesh.castShadow = shadow; mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}
// A box on the deck: x forward, z to starboard, length, width, height, base height.
export const box = (g, x, z, l, w, h, mat, y0 = 0) => add(g, unitBox, mat, x, y0 + h / 2, z, l, h, w);
export const cyl = (g, x, z, r, h, mat, y0 = 0) => add(g, unitCyl, mat, x, y0 + h / 2, z, r, h, r);
export function flat(g, geometry, x, z, sx, sz, mat, y) {
  const m = add(g, geometry, mat, x, y, z, sx, sz, 1, false);
  m.rotation.x = -Math.PI / 2;
  return m;
}
export const disc = (g, x, z, r, mat, y) => flat(g, unitDisc, x, z, r, r, mat, y);
export const ring = (g, x, z, r, mat, y) => flat(g, unitRing, x, z, r, r, mat, y);
export function crane(g, x, z, y, height, jib, angle, color = C.yellow) {
  cyl(g, x, z, .9, height, M(color, .9, .5), y);
  const arm = box(g, 0, 0, jib, 1.2, 1.2, M(color, .9, .5), 0);
  const a = angle * Math.PI / 180;
  arm.position.set(x + Math.cos(a) * jib / 2, y + height, z + Math.sin(a) * jib / 2);
  arm.rotation.y = -a;
}

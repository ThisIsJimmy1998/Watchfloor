// A low-resolution elevation of each hull reflected in the water. Colour
// and distance to the side are rasterised once per shared vessel geometry.
// Copies in a scene use the same strip in one atlas and one transparent draw.
import * as THREE from 'three';
import {rainNow} from './night-light.js';
import {look} from './target-core.js';

const W = 96, END = 32, H = 26, WIDTH = 2 * (W + END);
const profiles = new WeakMap(), afloat = new WeakMap();

// Docked vessels never register. Keep this association outside userData so
// sharing, measuring and exporting a vessel continues to mean its solid hull.
export function afloatHull(group, geometry, length, beam) {
  afloat.set(group, {geometry, length, beam, top: Math.min(beam * 1.25, length * .16 + 7)});
}

function elevation(strip, {geometry, top}, width, start, span, depth, transverse) {
  const {position, color, deckLight} = geometry.attributes;
  const p = position.array, along = transverse ? 2 : 0, across = 2 - along;
  const sx = width / span, sy = H / top;
  // Pixel centres are in metres along this elevation and above the
  // surface. The port and starboard views, or the bow and stern views,
  // share barycentric coordinates but need independent depth tests.
  const index = geometry.index?.array, count = index?.length ?? position.count;
  for (let corner = 0; corner < count; corner += 3) {
    const i = index ? index[corner] : corner;
    const j = i * 3;
    const ia = (index ? index[corner + 1] : corner + 1) * 3;
    const ib = (index ? index[corner + 2] : corner + 2) * 3;
    const x = width / 2 + sx * p[j + along] - .5, y = sy * p[j + 1] - .5;
    const ax = sx * (p[ia + along] - p[j + along]), ay = sy * (p[ia + 1] - p[j + 1]);
    const bx = sx * (p[ib + along] - p[j + along]), by = sy * (p[ib + 1] - p[j + 1]);
    const d = ax * by - ay * bx;
    if (Math.abs(d) < .13) continue;
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, ax, bx))), x1 = Math.min(width - 1, x + Math.max(0, ax, bx));
    const y0 = Math.max(0, Math.ceil(y + Math.min(0, ay, by))), y1 = Math.min(H - 1, y + Math.max(0, ay, by));
    if (x1 < x0 || y1 < y0) continue;
    const z = p[j + across], az = p[ia + across] - z, bz = p[ib + across] - z;
    const gain = deckLight ? deckLight.getX(i) * 255 : 255;
    const red = Math.round(color.getX(i) * gain), green = Math.round(color.getY(i) * gain);
    const blue = Math.round(color.getZ(i) * gain);
    for (let v = y0; v <= y1; v++) for (let k = x0; k <= x1; k++) {
      const a = ((k - x) * by - (v - y) * bx) / d, b = ((v - y) * ax - (k - x) * ay) / d;
      if (a < 0 || b < 0 || a + b > 1) continue;
      const q = z + az * a + bz * b;
      const u = (v * WIDTH + start + k + (q < 0 ? 0 : width)) * 4;
      const distance = Math.min(255, 1 + Math.round(Math.abs(q) / depth * 508));
      if (distance < strip[u + 3]) continue;
      strip[u] = red;
      strip[u + 1] = green;
      strip[u + 2] = blue;
      strip[u + 3] = distance;
    }
  }
}

function profile(model) {
  const {geometry, length, beam} = model;
  let strip = profiles.get(geometry);
  if (!strip) {
    strip = new Uint8Array(WIDTH * H * 4);
    elevation(strip, model, W, 0, length, beam, false);
    elevation(strip, model, END, W * 2, beam, length, true);
    profiles.set(geometry, strip);
  }
  return strip;
}

const varyings = /* glsl */ `
varying vec4 wfProjection;
varying vec4 wfVessel;
varying vec3 wfPaintAt;
`;
const vertex = /* glsl */ `
  wfPaintAt = (modelMatrix * vec4(position, 1.)).xyz;
  vec2 axis = normalize((modelMatrix * vec4(wfAxis.x, 0., wfAxis.y, 0.)).xz);
  vec2 eye = wfEye.xz - wfPaintAt.xz;
  wfProjection = vec4(wfPoint, dot(eye, axis), dot(eye, vec2(-axis.y, axis.x)));
  wfVessel = wfSize;
`;

const reflection = /* glsl */ `
  uniform vec3 wfEye, wfWind;
  uniform float wfSensor, wfClock, wfRows, wfFalling;
  uniform sampler2D wfHullTexture, wfGrain;
  vec4 wfElevation(vec2 tile, float x, float y) {
    // Stay on the current elevation even where linear filtering would
    // otherwise pick up a neighbour's paint.
    vec2 p = vec2((tile.x + clamp(x * tile.y, .5, tile.y - .5)) / ${WIDTH}.,
                  (wfVessel.w + clamp(y, .5 / ${H}., 1. - .5 / ${H}.)) / wfRows);
    return texture2D(wfHullTexture, p);
  }
  vec4 wfMirror(vec2 tile, vec2 p, vec2 slope, vec2 bounds, vec2 ripple, out float contact) {
    float top = wfVessel.z, beam = wfVessel.y;
    float toward = max(.0, sign(p.y) * slope.y);
    float stretch = max(.09, toward + ripple.y * 1.2);
    float u = p.x / bounds.x + .5;
    vec4 low = wfElevation(tile, u, .0);
    float footprint = low.a * .5 * bounds.y;
    float gap = abs(p.y) - footprint;
    // The thin band of darker water right against the ship receives less
    // skylight. It wraps around the transom even in a nearly vertical view.
    float outside = max(0., abs(p.x) - .5 * bounds.x);
    float rim = length(vec2(outside, max(.0, gap + ripple.y * .56)));
    contact = (1. - smoothstep(.0, .26 * beam, rim)) * smoothstep(.01, .13, low.a);
    // Start at the waterline. The higher paint usually lies further
    // inboard, so repeat once using the depth of the first sample.
    float h = max(.0, gap - .32 * ripple.y) / stretch;
    float along = u - (h * slope.x + .27 * ripple.x) / bounds.x;
    vec4 paint = wfElevation(tile, along, h / top);
    float correction = clamp(footprint - paint.a * .5 * bounds.y, -.35 * beam, .48 * beam);
    h = max(0., h + correction * .86 / stretch);
    along = u - (h * slope.x + ripple.x * (.54 + h * .65 + .27 * outside)) / bounds.x;
    paint = wfElevation(tile, along, h / top);
    float feather = min(.25, (.75 + beam * .15 + .32 * h) / bounds.x);
    float fade = (1. - smoothstep(.24, .91, h / top)) *
      (1. - smoothstep(.5 - feather, .5 + .6 * feather, abs(along - .5)));
    float spread = smoothstep(.03, 1.37, toward);
    paint.a = fade * (.06 + .44 * spread) * smoothstep(.005, .18, paint.a);
    return paint;
  }
`;

const fragment = /* glsl */ `
  if (wfSensor > .5) discard;
  vec2 p = wfProjection.xy, eye = wfProjection.zw;
  vec2 tanEye = eye / max(.1, max(wfEye.y - wfPaintAt.y, length(eye) * .59));
  float len = wfVessel.x, beam = wfVessel.y;
  float pixel = max(length(dFdx(p)), length(dFdy(p)));
  float close = 1. - smoothstep(.18 * beam, .5 * beam, pixel);
  vec2 wave = vec2(dot(wfPaintAt.xz, vec2(-wfWind.y, wfWind.x)), dot(wfPaintAt.xz, wfWind.xy));
  vec4 swell = texture2D(wfGrain, (wave / vec2(5.85, 1.85) + vec2(0., wfClock)) / 256.);
  vec4 grain = texture2D(wfGrain, (wave / vec2(1.91, .58) + vec2(wfClock, 0.)) / 256.);
  vec4 fine = texture2D(wfGrain, (wave / vec2(.69, .215) + vec2(0., wfClock * 3.)) / 256.);
  vec2 ripple = (.72 * (grain.br - .5) + .69 * (fine.ab - .5) + .45 * (swell.rg - .5)) * wfWind.z;
  // Falling rain breaks the mirror before it reaches the waterline.
  // Preserve the darker strip immediately under the side of the hull.
  ripple *= 1.+.62*wfFalling;
  float contact;
  vec2 side = vec2(p.y < .0 ? .0 : ${W}., ${W}.);
  vec4 paint = wfMirror(side, p, tanEye, wfVessel.xy, ripple, contact);
  // Draw a second elevation only near the ends. Combine overlapping
  // reflections at the corner without doubling their brightness.
  float edgeAt = (abs(p.x) - .5 * len) / beam;
  if (edgeAt > -1.4) {
    float capContact;
    vec2 ends = vec2(p.x < .0 ? ${2*W}. : ${2*W+END}., ${END}.);
    vec4 other = wfMirror(ends, p.yx, tanEye.yx, wfVessel.yx, ripple, capContact);
    float inset = smoothstep(-1.4, -.5, edgeAt);
    contact = max(contact, capContact * inset);
    // At a hard corner the last few columns look down a long
    // curving side. Spread those into broken bands of darker water.
    float corner = abs(p.y) / beam + ripple.x * .14;
    other.a *= inset * (1. - smoothstep(.31, .56, corner));
    paint.rgb = mix(paint.rgb, other.rgb, other.a / max(.001, paint.a + other.a));
    paint.a = max(paint.a, other.a);
  }
  float facets = .16 + .84 * smoothstep(.21, .8, .35 * grain.g + .48 * fine.r + .17 * swell.a);
  float reflected = paint.a * facets * (1.-.79*wfFalling);
  vec3 mirror = mix(paint.rgb * vec3(.68,.79,.86), vec3(.018,.062,.082), .36);
  diffuseColor.rgb = mix(mirror, vec3(.005,.017,.023), .9 * contact);
  float sideEdge = 1. - smoothstep(.79, 1.58, abs(p.y) / beam + .15 * ripple.x);
  float edge = sideEdge * (1. - smoothstep(.28, .86, edgeAt + .17 * ripple.y));
  diffuseColor.a = (.61 * contact + reflected * (1. - .81 * contact)) * edge * close;
`;

function material(atlas, grain, clock, count, wind) {
  const radians = (wind?.from ?? 50) * Math.PI / 180;
  const direction = new THREE.Vector3(Math.sin(radians), -Math.cos(radians),
    .42 + .78 * Math.min(1, (wind?.speed ?? 6.5) / 9));
  const m = new THREE.MeshLambertMaterial({transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor});
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, {wfSensor: look.sensor, wfEye: look.eye, wfClock: clock, wfWind: {value: direction},
      wfFalling: rainNow, wfHullTexture: {value: atlas}, wfGrain: {value: grain}, wfRows: {value: count}});
    shader.vertexShader = varyings + `
      uniform vec3 wfEye;
      attribute vec2 wfPoint, wfAxis;
      attribute vec4 wfSize;
    ` + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertex);
    shader.fragmentShader = varyings + reflection +
      shader.fragmentShader.replace('#include <color_fragment>', fragment);
  };
  m.customProgramCacheKey = () => 'wf-waterline';
  return m;
}

// Reflections follow turns, towing groups and departures. Changes are
// uncommon and require uploading only four corners per vessel.
// A batched fleet can supply its original poses in the same local frame.
export function hullReflections(group, grain, clock, wind, poses = group) {
  const copies = [], rows = new Map();
  poses.traverse(o => {
    const model = afloat.get(o);
    if (!model) return;
    if (!rows.has(model.geometry)) rows.set(model.geometry, {model, row: rows.size});
    copies.push({o, model, row: rows.get(model.geometry).row, matrix: new THREE.Matrix4(), visible: null});
  });
  if (!copies.length) return;
  const pixels = new Uint8Array(WIDTH * H * rows.size * 4);
  for (const {model, row} of rows.values()) pixels.set(profile(model), row * WIDTH * H * 4);
  const atlas = new THREE.DataTexture(pixels, WIDTH, H * rows.size, THREE.RGBAFormat);
  atlas.minFilter = atlas.magFilter = THREE.LinearFilter;
  atlas.needsUpdate = true;
  const g = new THREE.BufferGeometry();
  function attr(name, size) {
    const a = new THREE.BufferAttribute(new Float32Array(copies.length * 4 * size), size);
    g.setAttribute(name, a);
    return a;
  }
  const positions = attr('position', 3), axes = attr('wfAxis', 2), normals = attr('normal', 3);
  const points = attr('wfPoint', 2), sizes = attr('wfSize', 4), index = [];
  copies.forEach(({model, row}, i) => {
    const {length, beam, top} = model, n = i * 4;
    index.push(n, n + 2, n + 1, n, n + 3, n + 2);
    for (let j = 0; j < 4; j++) {
      normals.setXYZ(n + j, 0, 1, 0);
      sizes.setXYZW(n + j, length, beam, top, row);
      points.setXY(n + j, (j === 1 || j === 2 ? 1 : -1) * (length / 2 + beam * .87), (j < 2 ? -1 : 1) * beam * 1.6);
    }
  });
  g.setIndex(index);
  const paint = material(atlas, grain, clock, rows.size, wind);
  g.addEventListener('dispose', () => { paint.dispose(); atlas.dispose(); });
  const mesh = new THREE.Mesh(g, paint);
  mesh.name = 'hull reflections';
  mesh.renderOrder = 1;
  group.add(mesh);
  const transform = new THREE.Matrix4();
  return () => {
    let dirty = false;
    for (let i = 0; i < copies.length; i++) {
      const copy = copies[i];
      let visible = true;
      transform.identity();
      for (let node = copy.o; node && node !== poses; node = node.parent) {
        if (!node.visible || !node.parent) { visible = false; break; }
        if (node.matrixAutoUpdate) node.updateMatrix();
        transform.premultiply(node.matrix);
      }
      if (visible === copy.visible && copy.matrix.equals(transform)) continue;
      copy.matrix.copy(transform);
      copy.visible = visible;
      const e = transform.elements, x = e[12], z = e[14];
      for (let k = i * 4; k < i * 4 + 4; k++) {
        const u = visible ? points.getX(k) : 0, v = visible ? points.getY(k) : 0;
        positions.setXYZ(k, x + u * e[0] + v * e[8], .029, z + u * e[2] + v * e[10]);
        axes.setXY(k, e[0], e[2]);
      }
      dirty = true;
    }
    if (dirty) { positions.needsUpdate = axes.needsUpdate = true; g.computeBoundingSphere(); }
  };
}

// Lighting for the three bases. Resolving the emitter and illuminating
// the ground are separate jobs. The lens gets a small core and halo. A
// field-local light map illuminates the actual pavement, paint and siding.
import * as THREE from 'three';
import {lightTime} from './night-light.js';
import {CURVE} from './earth-curve.js';
import {look, paintMaterial} from './target-core.js';
import {toSite} from './blue-bases.js';
import {draft, P} from './target-works.js';
import {addBlocks} from './airfield-blocks.js';
import {edgeFixtures} from './runway-light.js';

// A small sequence travelling inwards on each approach. Keep the
// ordinary edge lights on continuously. Each light has its own phase
// in the same point draw, including the two red lights at either end.
export function runwayLights(lights, [ax, az], [bx, bz], width,
  {y = .5, reach = 540, bars, edges = true, ends = true, phase = 0} = {}) {
  const length = Math.hypot(bx - ax, bz - az);
  if (!(length > 0 && width > 0)) return;
  const dx = (bx - ax) / length, dz = (bz - az) / length, half = width * .5 + 2;
  const pulses = lights.pulses ??= [];
  function lamp(u, v, kind, size, delay = 0, style = 3) {
    pulses.push([lights.lamps.length / 7, delay - Math.floor(delay), style]);
    lights.lamp(ax + u * dx - v * dz, az + u * dz + v * dx, kind, size, y);
  }
  if (edges) {
    const n = Math.max(1, Math.round(length / 60));
    for (const v of [-half, half]) for (let i = 1; i < n; i++) {
      lights.edges?.add(lights.lamps.length/7);
      lamp(i * length / n, v, 'white', 1.2);
    }
  }
  for (const j of [0, 1]) {
    const end = j * length, dir = 2 * j - 1;
    const start = phase + j * .435;
    if (ends) for (const outer of [0, 1]) {
      const n = Math.max(1, Math.round(half * 2 / (outer ? 6 : 4.5)));
      for (let i = 0; i <= n; i++)
        lamp(end + dir * outer * 4, half * (2 * i / n - 1), outer ? 'red' : 'green', outer ? 1 : 1.1);
    }
    // Both corners punctuate the final approach pulse, without
    // switching off the row of fixed lamps across the threshold.
    for (const v of [-half - 4, half + 4]) lamp(end + dir * 5, v, 'red', 2.3, start + .657, 2);
    const span = Array.isArray(reach) ? reach[j] : reach;
    if (!(span > 0)) continue;
    const count = Math.max(1, Math.min(12, Math.round(bars ?? span / 60)));
    for (let k = 0; k < count; k++) {
      const u = end + dir * span * (1 - k / count);
      const n = k === Math.floor(count / 2) ? 5 : 2;
      for (let i = 1; i <= n; i++) {
        lamp(u, 3.5 * i, 'white', 1.05);
        lamp(u, -3.5 * i, 'white', 1.05);
      }
      lamp(u, 0, 'white', 2.45, start + .595 * k / count, 1);
    }
  }
}

// Can also dress country light points. Preserve any existing callbacks
// for the range pass and the radii of individual streetlight lenses.
// Without a caller's own tick the common watch clock drives the lamps.
const sequences = new WeakMap();
export function sequenceLights(points, lights) {
  if (sequences.has(points)) return sequences.get(points);
  const {geometry, material} = points, sizes = geometry.attributes.size;
  if (!geometry.attributes.radius) {
    const radius = Float32Array.from(sizes.array, size => size > 1.4 ? .42 : .075);
    geometry.setAttribute('radius', new THREE.BufferAttribute(radius, 1));
  }
  const timing = new THREE.BufferAttribute(new Float32Array(2 * sizes.count), 2);
  for (const [index, phase, style] of lights.pulses ?? []) timing.setXY(index, phase, style);
  geometry.setAttribute('wfPulse', timing);
  const viewport = new THREE.Vector4(), pixels = {value: 720};
  const local = {value: 0};
  material.uniforms.wfPixels = pixels;
  material.uniforms.wfLampTime = lightTime;
  material.defines.WF_LAMP_PHASE = 1;
  material.vertexShader = lampVertex;
  material.fragmentShader = lampFragment;
  material.needsUpdate = true;
  const before = points.onBeforeRender;
  points.onBeforeRender = function (renderer, scene, camera, g, m, group) {
    before.call(this, renderer, scene, camera, g, m, group);
    if (m === material) pixels.value = renderer.getCurrentViewport(viewport).w;
  };
  const tick = t => {
    local.value = ((t % 3600) + 3600) % 3600;
    material.uniforms.wfLampTime = local;
  };
  sequences.set(points, tick);
  return tick;
}

export const lampVertex = `
attribute vec3 color;
attribute float size, radius;
varying vec2 vFlash;
#ifdef WF_LAMP_PHASE
  attribute vec2 wfPulse;
  uniform float wfLampTime, wfSensor;
#endif
uniform float uNight, wfPixels;
uniform vec3 wfCurve;
varying vec3 vColor;
varying float vSize;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vec2 off = w.xz - wfCurve.xy;
  w.y -= wfCurve.z * dot(off, off);
  vec4 mv = viewMatrix * w;
  // A luminous lens has a radius. When looking down, its housing can
  // hide the point at its centre. Resolve the front of the glass without
  // drawing through nearby trees or buildings.
  mv.xyz *= 1. - radius / max(length(mv.xyz), 1.);
  gl_Position = projectionMatrix * mv;
  float distanceScale = mix(max(1., -mv.z), 1., projectionMatrix[3][3]);
  float px = size * projectionMatrix[1][1] * (.5 * wfPixels) / distanceScale;
  vColor = color;
  vSize = px;
  // Keep a subpixel lamp just large enough to sample. Even a close
  // floodlight has a small, concentrated luminous area.
  float halo = clamp(2.54 + px * .456, 2.53, 8.3 + .004 * wfPixels);
  vFlash = vec2(1., 0.);
  #ifdef WF_LAMP_PHASE
    if (wfPulse.y > .5) {
      float phase = abs(fract(wfLampTime * .625 - wfPulse.x + .5) - .5);
      float pulse = wfPulse.y < 1.5 ? 1. - smoothstep(.009, .064, phase) :
        wfPulse.y < 2.5 ? 1. - smoothstep(.038, .127, phase) : 0.;
      float idle = wfPulse.y < 1.5 ? .18 : wfPulse.y < 2.5 ? .07 : 1.;
      vFlash = vec2(mix(idle, 1., pulse) * uNight, pulse);
      if (wfSensor > .5) vFlash.x = 0.;
    }
  #endif
  gl_PointSize = mix(clamp(px * .13, 1., 3.), halo + vFlash.y * 3.25, uNight);
}`;

export const lampFragment = `
varying vec2 vFlash;
uniform float uNight, wfSensor;
varying vec3 vColor;
varying float vSize;
void main() {
  if ((wfSensor > .5 && wfSensor < 1.5) || vFlash.x < .001) discard;
  vec2 p = (gl_PointCoord - .5) * 2.;
  float r2 = dot(p,p);
  if (r2 >= 1.) discard;
  float small = 1. - smoothstep(1.2, 6., vSize);
  float core = 1. - smoothstep(.008, .15 + .42 * small, r2);
  float halo = (.214 + .19 * vFlash.y) * exp(-3.8 * r2) * (1. - r2);
  // Separated, coloured edge lights should keep their hue after
  // downsampling. Only the hot centre of the lens tends to white.
  vec3 dye = mix(vColor, vColor * vColor, .84 * uNight);
  vec3 light = mix(dye, vec3(1.), mix(.12,.026,uNight) * core);
  float far = clamp(vSize / 1.8, .42 * uNight, 1.);
  float power = wfSensor > 1.5 ? .19 : mix(.024, 1., uNight);
  gl_FragColor = vec4(wfSensor > 1.5 ? vec3(.85) : light * (1. + 2.15 * vFlash.y * core),
    vFlash.x * power * far * min(1., .91 * core + halo));
}`;

// A bank of four sealed floodlights. The lamps face the hardstand in
// a shallow fan, with each luminous point just ahead of its own lens.
// Mount and glass are part of the existing static airfield draw.
const casing = new THREE.BoxGeometry().toNonIndexed();
const floodGlass = new THREE.PlaneGeometry().toNonIndexed();
const reflector = {...P.glass, color: 0xd8d8cd};
const mastPole = new THREE.CylinderGeometry(.19, .36, 1, 10, 1, true).toNonIndexed();
export function apronMast(d, lights, u, v, height, aim, span = 78) {
  const side = Math.sign(aim - v);
  const aimDistance = Math.abs(aim - v);
  const warm = Math.sin(u * .051 + v * .137) > .35;
  function lamp(x, y, z, kind, size) {
    lights.pulses.push([lights.lamps.length / 7, 0, 3]);
    lights.lamp(u + side * x, v + side * z, kind, size, y - .3);
  }
  d.in(u, v, side > 0 ? 0 : Math.PI, () => {
    d.box(0, 0, 1.64, 1.64, .61, P.concrete);
    d.box(0, 0, 1.13, 1.13, .12, P.steel, .61);
    d.put(mastPole, P.galv, 0, (height + .66) * .5, 0, 1, height - .66, 1);
    d.box(0, -.45, .62, .34, 1.09, P.roofGrey, .88);
    d.box(0, -.64, .57, .05, 1, P.steel, .93);
    d.box(0, 0, 4.88, .4, .23, P.steel, height - .15);
    d.box(0, 0, .23, .23, .98, P.galv, height);
    d.box(0, 0, .22, .22, .21, P.red, height + .98);
    lamp(0, height + 1.23, 0, 'red', .79);
    for (const x of [-1.83, -.61, .61, 1.83]) {
      const yaw = x * .336, pitch = Math.atan2(height, aimDistance + 9 * Math.abs(x));
      d.box(x, .24, .17, .61, .14, P.galv, height - .07);
      d.in(x, .61, yaw, () => {
        const face = (g, paint, width, depth, dist) => d.put(g, paint, 0,
          height - Math.sin(pitch) * dist, Math.cos(pitch) * dist,
          width, width * .76, depth, 0, 0, pitch);
        face(casing, P.dark, .952, .357, 0);
        face(casing, P.steel, .998, .14, .164);
        face(floodGlass, reflector, .882, 1, .24);
      });
      const throwZ = .276 * Math.cos(pitch);
      lamp(x + throwZ * Math.sin(yaw), height - .276 * Math.sin(pitch),
        .61 + throwZ * Math.cos(yaw), warm ? 'flood' : 'white', 1.29);
    }
  });
  lights.pools.push([u, aim, span]);
  for (const s of [-1, 1]) {
    lights.spills.push([u + s * span * .41, aim + side * span * .32, span * 1.09, span * .57,
      side * s * .92, .067, warm ? .68 : .15]);
  }
}

// Two colour temperatures, stored as square roots for precision in the
// shadows. Allocate the same texel budget to each site, but centre it on
// its lit streets, not the runway. At Guam the outlying houses are over
// six kilometres off centre. Only the first dusk allocates the texture.
export function streetGrid(lights) {
  let left = 0, bottom = 0, right = 0, top = 0;
  for (let i = 0; i < lights.lamps.length; i += 7) {
    const x = lights.lamps[i], z = lights.lamps[i + 2];
    left = Math.min(left, x); right = Math.max(right, x);
    bottom = Math.min(bottom, z); top = Math.max(top, z);
  }
  const spanX = right - left + Math.max(560, .05 * (right - left));
  const spanZ = top - bottom + Math.max(560, .05 * (top - bottom));
  const units = Math.max(16, Math.min(64, Math.round(32 * Math.sqrt(spanX / spanZ))));
  const width = units * 32, height = Math.floor(1024 / units) * 32;
  const step = Math.max(5.5, spanX / width, spanZ / height);
  const x0 = (left + right - width * step) / 2, z0 = (bottom + top - height * step) / 2;
  const uv = new THREE.Vector4(1 / width, 1 / height, -x0 / width, -z0 / height).divideScalar(step);
  return {width, height, step, x0, z0, uv};
}
export function lightMap(lights, {width, height, step, x0, z0}) {
  const data = new Uint8Array(width * height * 2);
  function beam(x, y, rx, ry, yaw, power, warm) {
    const u = (x - x0) / step - .5, v = (y - z0) / step - .5;
    const span = Math.ceil(Math.max(rx, ry) / step);
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const lastX = Math.min(width - 1, u + span), lastY = Math.min(height - 1, v + span);
    for (let j = Math.max(0, Math.ceil(v - span)); j <= lastY; j++)
      for (let i = Math.max(0, Math.ceil(u - span)); i <= lastX; i++) {
        const m = step * ((i - u) * c + (j - v) * s) / rx;
        const n = step * ((j - v) * c - (i - u) * s) / ry;
        const d2 = m * m + n * n;
        if (d2 >= 1) continue;
        const a = power * (1 - d2) ** 2 / (1 + 7.5 * d2);
        const off = (j * width + i) * 2;
        data[off] = Math.min(255, Math.sqrt(data[off] ** 2 + 65025 * a * (1 - warm)));
        data[off + 1] = Math.min(255, Math.sqrt(data[off + 1] ** 2 + 65025 * a * warm));
      }
  }
  // Lamps on either end of a mast aim across its neighbours' footprints.
  // The wide overlap leaves soft shade between stands.
  lights.pools?.forEach(([u, v, r], i) => {
    const warm = .22 + .32 * Math.sin(.88 * i + 1) ** 2;
    for (const s of [-1, 1]) beam(u + .22 * r * s, v, 1.5 * r, r, s * .47, .174, warm);
    beam(u, v, 1.83 * r, r * 1.48, 0, .096, .24);
  });
  for (const args of lights.spills || []) beam(...args);
  for (let i = 0; i < lights.lamps.length; i += 7) {
    const u = lights.lamps[i], v = lights.lamps[i + 2], height = lights.lamps[i + 1];
    if (height > 1 || height < -.5) continue;
    const blue = lights.lamps[i + 5] === 1;
    beam(u, v, 13, 12, 0, blue ? .027 : .018, blue ? 0 : .34);
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = texture.needsUpdate = true;
  texture.name = 'apron and street lighting';
  return texture;
}

// Install before placing the complete group in the world. Each mesh
// samples its own site in local metres, even after the world is rebased.
// Static scenery made with a standard material can opt in explicitly.
const finishes = new Set(['wf-airfield-weathering', 'wf-yard-materials', 'wf-local-road', 'wf-homes', 'wf-aircraft']);
// People and cars are created lazily, after the scene's static meshes.
// A WeakMap keeps the live binding out of cloned and serialized scenery.
const movingSpill = new WeakMap();
export function bindSpill(mesh) {
  if (mesh.material?.transparent) return;
  for (let node = mesh.parent; node; node = node.parent) {
    const bind = movingSpill.get(node);
    if (bind) { bind(mesh); return; }
  }
}

export function installSpill(group, lights, F, turn = 0) {
  const grid = streetGrid(lights), map = {value: null}, owned = new Map();
  const basis = new THREE.Matrix4().makeRotationY(-turn);
  basis.setPosition(0, -F.elevation, 0);
  group.updateWorldMatrix(true, true);
  if (F.relative) basis.multiply(group.matrixWorld.clone().invert());
  const ground = new Set(group.userData.ground?.lands?.map(l => l.mesh));
  // The model matrix includes the actor's latest position, its parents,
  // and the current world origin. Undo the last of these to recover the
  // coordinates used when this site's light map was first laid out.
  const anchor = group.matrixWorld.clone(), worldToMap = basis.clone();
  const localToMap = new THREE.Matrix4().multiplyMatrices(basis, anchor);
  function updateOrigin() {
    if (anchor.equals(group.matrixWorld)) return;
    anchor.copy(group.matrixWorld);
    worldToMap.copy(anchor).invert().premultiply(localToMap);
  }
  function attach(o, moving = false) {
    // The roadway intercepts its lamps before their light reaches the water.
    if (!o.isMesh || !o.material?.isMeshStandardMaterial || o.userData.underBridge) return;
    const land = ground.has(o), source = o.material;
    const key = source.customProgramCacheKey();
    if (key.endsWith('-lightmap')) return;
    if (!moving && !land && !finishes.has(key) && !o.userData.apronLighting) return;
    // Many parked objects use the same paint in the same coordinate
    // frame. Share their uniform binding, retaining a private one only
    // when either the transform or original material actually differs.
    const local = moving ? worldToMap : new THREE.Matrix4().multiplyMatrices(basis, o.matrixWorld);
    const id = source.id + '/' + (moving ? 'moving' : local.elements.join(','));
    if (!land && owned.has(id)) {
      o.material = owned.get(id);
      return;
    }
    const material = land ? source : source.clone();
    if (!land) {
      // MeshStandardMaterial.clone restores just the stock defines.
      // Keep the site's glazing and any other surface variants as well.
      material.defines = {...source.defines};
      owned.set(id, material);
    }
    const prior = source.onBeforeCompile;
    if (moving) material.onBeforeRender = updateOrigin;
    material.customProgramCacheKey = () => key + (moving ? '-moving-lightmap' : '-lightmap');
    material.onBeforeCompile = shader => {
      prior.call(source, shader);
      let shared = shader.uniforms.wfDusk ? '' : 'uniform float wfDusk;\n';
      if (!shader.uniforms.wfSensor) {
        shader.uniforms.wfSensor = look.sensor;
        shared += 'uniform float wfSensor;\n';
      }
      shader.uniforms.wfLocal = {value: local};
      shader.uniforms.wfApronMap = map;
      shader.uniforms.wfLampUV = {value: grid.uv};
      shader.uniforms.wfDusk = lights.night;
      // Sample after the walking or windscreen animation, and before
      // the global curvature projection. Shared materials stay pristine.
      const sample = `
          vec4 lampPoint = vec4(${moving ? 'transformed' : 'position'}, 1.);
          #ifdef USE_INSTANCING
            lampPoint = instanceMatrix * lampPoint;
          #endif
          wfLitAt = (wfLocal * ${moving ? 'modelMatrix * ' : ''}lampPoint).xyz;`;
      const prefix = 'uniform mat4 wfLocal; varying vec3 wfLitAt;\n';
      shader.vertexShader = prefix + (moving
        ? shader.vertexShader.replace('#include <project_vertex>', sample + '\n#include <project_vertex>')
        : shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + sample));
      shader.fragmentShader = shared + 'uniform sampler2D wfApronMap; uniform vec4 wfLampUV; varying vec3 wfLitAt;\n' +
        shader.fragmentShader.replace('#include <lights_physical_fragment>', `
          #include <lights_physical_fragment>
          if (wfSensor < .5 && wfDusk > .001) {
            vec2 uv = wfLitAt.xz * wfLampUV.xy + wfLampUV.zw;
            vec2 glow = texture2D(wfApronMap, uv).rg;
            vec2 edge = abs(uv - .5);
            glow *= glow * (1. - smoothstep(.478,.5,max(edge.x, edge.y)));
            vec3 lamp = vec3(.87, .94, 1.) * glow.x + vec3(1., .62, .27) * glow.y;
            float reach = 1. - smoothstep(2., 23., wfLitAt.y);
            vec3 up = (viewMatrix * vec4(0.,1.,0.,0.)).xyz;
            float facing = .31 + .69 * smoothstep(-.56,.96,dot(normal,up));
            totalEmissiveRadiance += lamp * diffuseColor.rgb * wfDusk * reach * facing;
          }`);
    };
    o.material = material;
  }
  group.traverse(o => attach(o));
  const bind = mesh => attach(mesh, true);
  movingSpill.set(group, bind);
  return {
    // A static scene can request its map before the first lighting pass.
    prepare(force = false) {
      if (!map.value && (force || lights.night.value > .001)) map.value = lightMap(lights, grid);
    },
    dispose() {
      if (movingSpill.get(group) === bind) movingSpill.delete(group);
      map.value?.dispose();
      map.value = null;
      for (const material of owned.values()) material.dispose();
    }
  };
}

// Seat every ground lamp in the pavement or on a pedestal. Query the same
// local surfaces as the aircraft so crossings stay flush, even where two
// concrete shapes meet. A single mesh contains all the unlit housings.
const post = new THREE.CylinderGeometry(.78, 1, 1, 6, 1, true).toNonIndexed();
// The foot is flush with the grass and the lens seats in the socket.
// Omit the buried faces. The thin stem has a square section between
// the two cast collars. Keep the six-sided glass and its closed top.
function seated(shape) {
  const normal = shape.attributes.normal;
  const indices = Array.from(shape.index.array).filter(i => normal.getY(i) > -.999);
  return shape.setIndex(indices).toNonIndexed();
}
const foot = seated(new THREE.BoxGeometry());
const stem = new THREE.CylinderGeometry(.78, 1, 1, 4, 1, true).toNonIndexed();
const lens = seated(new THREE.CylinderGeometry(.82, 1, 1, 6));

// The same slightly tapered column and outreach arm serve the main and
// side streets. Hundreds of these can share a single vertex buffer.
const pole = new THREE.CylinderGeometry(.67, 1, 1, 4, 1, true).toNonIndexed();
// The point supplies a distant glint. At street level light the whole
// diffuser under the cowl, including the lip seen from the pavement.
function diffuser(night) {
  const paint=paintMaterial(), lens=paint.clone();
  lens.customProgramCacheKey=()=>'wf-diffuser';
  lens.onBeforeCompile=shader=>{
    paint.onBeforeCompile(shader);
    shader.uniforms.wfDusk=night;
    shader.vertexShader='attribute float wfWarmth, wfBulb; varying vec3 wfStreetLens;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        wfStreetLens = wfBulb*mix(vec3(.57,.79,1.),vec3(1.,.71,.42),wfWarmth);`);
    shader.fragmentShader='uniform float wfDusk; varying vec3 wfStreetLens;\n'+
      shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if (wfSensor < .5) totalEmissiveRadiance += 1.62*wfDusk*wfStreetLens;`);
  };
  return lens;
}

function columns(group, lights, radius) {
  const posts=lights.posts;
  if (!posts.length) return;
  const d = draft(), m = new THREE.Matrix4(), scale = new THREE.Vector3();
  d.put(pole, P.steel, 0, 3.69, 0, .142, 7.38, .142);
  d.put(pole, P.galv, .79, 7.355, 0, .082, 1.58, .082, 0, -Math.PI / 2);
  d.box(1.58, 0, .64, .34, .123, P.dark, 7.33);
  d.put(pole,P.galv,0,.811,0,.188,1.06,.188);
  d.put(pole,P.steel,.411,7.122,0,.049,.94,.049,0,-1.077);
  const start=d.kit.triangles*3;
  d.box(1.58,0,.557,.288,.084,reflector,7.249);
  const lens=diffuser(lights.night), warmth=new THREE.InstancedBufferAttribute(new Uint8Array(posts.length),1);
  const mesh = new THREE.InstancedMesh(d.kit.geometry(), lens, posts.length);
  mesh.geometry.setAttribute('wfWarmth',warmth);
  const lit=new Uint8Array(mesh.geometry.attributes.position.count);
  lit.fill(1,start);
  mesh.geometry.setAttribute('wfBulb',new THREE.BufferAttribute(lit,1));
  mesh.addEventListener('dispose',()=>lens.dispose());
  mesh.geometry.userData.shared = false;
  mesh.name = 'residential lamps';
  mesh.castShadow = mesh.receiveShadow = true;
  posts.forEach(([u, v, a, b, height, arm, point, rise = 0], i) => {
    m.makeRotationY(Math.atan2(b, -a)).scale(scale.set(arm / 1.58, height / 7.38, 1));
    mesh.setMatrixAt(i, m.setPosition(u, rise - .27, v));
    warmth.setX(i,Number(lights.lamps[7*point+3]>lights.lamps[7*point+5]));
    radius[point] = .38;
  });
  addBlocks(group, mesh, 228, 70, 5100);
}

function fixtures(group, site, lights, F, y, radius) {
  const d = draft(), tint = new THREE.Color(), {heightAt} = site.userData.ground;
  const raised=[];
  for (let i = 0; i < lights.lamps.length; i += 7) {
    if (lights.lamps[i + 1] > 1 || lights.lamps[i + 1] < -.5) continue;
    const u = lights.lamps[i], v = lights.lamps[i + 2], [x, z] = toSite(F, [u, v]);
    const top = heightAt(x, z), base = top - y;
    if (top < F.elevation - .25) continue;
    tint.fromArray(lights.lamps, i + 3).multiplyScalar(.76);
    const glass = {...P.glass, color: tint.getHex()};
    if (top > F.surface - .05) {
      d.plate(u, v, .48, .48, P.dark, base + .012, Math.PI / 4);
      d.plate(u, v, .28, .24, glass, base + .018);
      lights.lamps[i + 1] = base + .046;
    } else if (lights.edges?.has(i/7)) {
      raised.push(new THREE.Matrix4().makeTranslation(u,base,v));
      // The point shader resolves the near face of the lens. Keep its
      // centre in the glass in both low and overhead views.
      lights.lamps[i+1]=base+.677;
      radius[i/7]=.103;
    } else {
      d.put(foot, P.joint, u, base + .0485, v, .54, .097, .54);
      d.put(post, P.steel, u, base + .161, v, .127, .136, .127);
      d.put(stem, P.plant, u, base + .383, v, .061, .34, .061);
      d.put(post, P.dark, u, base + .555, v, .113, .077, .113);
      d.put(lens, glass, u, base + .656, v, .102, .152, .102);
      lights.lamps[i + 1] = base + .772;
    }
  }
  const mesh = d.build(group).children[0];
  mesh.name = 'light housings';
  if (raised.length) group.add(edgeFixtures(raised));
}

export function lightMeshes(site, lights, F, turn, y) {
  const group = new THREE.Group();
  const n = lights.lamps.length / 7, at = new Float32Array(n * 3), color = new Float32Array(n * 3), size = new Float32Array(n);
  const hardware = new THREE.Group();
  const radius = new Float32Array(n);
  fixtures(hardware, site, lights, F, y, radius);
  columns(hardware, lights, radius);
  for (let i = 0; i < n; i++) {
    at.set(lights.lamps.slice(i * 7, i * 7 + 3), i * 3);
    color.set(lights.lamps.slice(i * 7 + 3, i * 7 + 6), i * 3);
    size[i] = lights.lamps[i * 7 + 6];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(at, 3));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  g.setAttribute('radius', new THREE.BufferAttribute(radius, 1));
  const night = lights.night;
  const uniforms = {uNight: night, wfSensor: look.sensor, wfCurve: {value: CURVE}};
  const points = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms, vertexShader: lampVertex, fragmentShader: lampFragment, transparent: true, depthWrite: false
  }));
  points.name = 'airfield lights';
  points.frustumCulled = false;
  points.renderOrder = 6;
  // The range pass should only see the physical fixture.
  points.onBeforeRender = (renderer, scene, camera, geometry, material) => {
    if (material !== points.material) geometry.setDrawRange(0, 0);
  };
  points.onAfterRender = () => g.setDrawRange(0, Infinity);
  group.add(points, hardware);
  group.rotation.y = turn;
  group.position.y = y;
  group.name = 'lighting';
  return {group, night, tick: sequenceLights(points, lights), ...installSpill(site, lights, F, turn)};
}

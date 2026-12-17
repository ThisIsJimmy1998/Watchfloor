// The same two batches light a whole town or just a few quay lamps.
// All positions, including the height of the illuminated pavement, are
// local to the group holding the lights.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {look} from './target-core.js';
import {nightLight} from './night-light.js';
import {streetGlow} from './street-light.js';
import {apronMast, lampVertex, lampFragment, sequenceLights} from './airfield-lighting.js';

const LAMP = {
  warm: [1,.78,.45], white: [1,.96,.88], street: [1,.66,.30], cool: [.8,.9,1],
  red: [1,.16,.12], green: [.2,1,.45], pool: [.4,.85,1], flood: [1,.93,.8], blue: [.3,.5,1],
};

export function lightsOf() {
  const lamps = [], pools = [], pulses = [];
  const lamp = (x,z,kind,size=.9,y=6) => lamps.push(x,y,z,...LAMP[kind],size);
  // New visual emitters, including approach lamps, only shine in EO.
  const bulb = (...args) => {
    pulses.push([lamps.length/7,0,3]);
    lamp(...args);
  };
  const line = emit => (points,pitch,kind='street',size=.8,y=9) => {
    for (let k=1; k<points.length; k++) {
      const [x,z] = points[k-1], [u,v] = points[k];
      const n = Math.max(1, Math.round(Math.hypot(u-x,v-z)/pitch));
      for (let i=0; i<n; i++) emit(x+(u-x)*i/n,z+(v-z)*i/n,kind,size,y);
    }
  };
  const pool = (x,z,r,options) => pools.push([x,z,r,options]);
  return {lamps,pools,pulses,lamp,bulb,row:line(lamp),string:line(bulb),pool};
}

// The island airfields share the four-lens standard used on other
// aprons. Keep their aim, housing and separate light lobes together
// when the quay or terminal is rotated or built on a raised deck.
export function apronBank(d, lights, u, v, height, aim, span = 78) {
  const bulbs = [], pools = [], spills = [];
  const station = {lamps:[], pulses:[], pools, spills, lamp:(...args) => bulbs.push(args)};
  apronMast(d, station, u, v, height, aim, span);
  // Evaluate only after the mast has closed its own nested frames.
  for (const [x,z,kind,size,y] of bulbs) d.bulb(x,z,kind,size,y+.3);
  for (const [x,z,r] of pools) lights.pool(...d.where(x,z),r);
  const [a,b] = d.where(0,0), [c,e] = d.where(1,0);
  const turn = Math.atan2(b-e,c-a);
  for (const [x,z,rx,rz,yaw,power,warm] of spills) {
    lights.pool(...d.where(x,z),rx/1.28,{kind:warm > .5 ? 'warm' : 'cool',
      aspect:rz/rx,yaw:turn-yaw,gain:power/1.89});
  }
}

// Light follows the actual pavement. A slightly longer footprint along
// the road gives a continuous ribbon at a distance without washing out
// the verge. Use bulbs=false where the site kit already placed the posts.
export function litStreet(lights, points, {level=0, width=8, spacing=43,
  kind='street', height=8.7, gain=.115, bulbs=true, side=-1}={}) {
  for (let k=1; k<points.length; k++) {
    const [x,z] = points[k-1], [u,v] = points[k];
    const length = Math.hypot(u-x,v-z);
    if (length < 1) continue;
    const n = Math.max(1,Math.round(length/spacing));
    const reach = Math.min(.93*length/n, .7*spacing + .57*width);
    const aspect = Math.min(1.2,(.74*width + .37*height)/reach);
    const dx = (u-x)/length, dz = (v-z)/length;
    const yaw = Math.atan2(-dz,dx), off = (width*.5+.7)*side;
    for (let i=0; i<n; i++) {
      const a = (i+.5)*length/n;
      const px = x + dx*a, pz = z + dz*a;
      if (bulbs) lights.bulb(px - dz*off, pz + dx*off, kind, 1.28, level + height);
      lights.pool(px,pz,reach,{gain,kind,yaw,aspect,y:level+.18});
    }
  }
}

const poolVertex = /* glsl */ `
uniform vec3 wfCurve;
uniform float wfSensor, uNight;
attribute vec2 spread;
attribute vec3 tint;
varying vec2 vSpread;
varying vec3 vTint;
void main() {
  vSpread = spread;
  vTint = tint * uNight;
  if (wfSensor > .5 || uNight < .001) {
    gl_Position = vec4(2.,2.,2.,1.);
    return;
  }
  vec4 w = modelMatrix * vec4(position, 1.);
  vec2 off = w.xz - wfCurve.xy;
  w.y -= wfCurve.z * dot(off, off);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const poolFragment = /* glsl */ `
varying vec2 vSpread;
varying vec3 vTint;
void main() {
  float d = dot(vSpread, vSpread);
  if (d >= 1.) discard;
  float wash = (1. - d) * (1. - d) / (1. + 3.7 * d);
  gl_FragColor = vec4(vTint * wash, 1.);
}`;

// Two indexed triangles per spill. The long axis can run along a road
// or a passage under a canopy. Only light is added to the surface.
function poolGeometry(pools) {
  const n = pools.length, pos = new Float32Array(n*12), spread = new Int8Array(n*8);
  const tint = new Float32Array(n*12);
  const index = n*4 < 65536 ? new Uint16Array(n*6) : new Uint32Array(n*6);
  for (let i=0; i<n; i++) {
    const [x,z,r,{kind='warm',gain=.3,y=.20,aspect=1,yaw=0}={}] = pools[i];
    const c = Math.cos(yaw), s = Math.sin(yaw), rgb = LAMP[kind];
    const j = i*4;
    for (let k=0; k<4; k++) {
      const a = (k&1) ? 1 : -1, b = (k&2) ? 1 : -1;
      const u = a*r, v = b*r*aspect;
      const o = j+k;
      pos[o*3] = x + c*u + s*v;
      pos[o*3+1] = y;
      pos[o*3+2] = z - s*u + c*v;
      spread[o*2] = a;
      spread[o*2+1] = b;
      for (let m=0; m<3; m++) tint[o*3+m] = rgb[m]*gain;
    }
    index.set([j,j+2,j+1, j+1,j+2,j+3], i*6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('spread',new THREE.BufferAttribute(spread,2));
  g.setAttribute('tint',new THREE.BufferAttribute(tint,3));
  g.setIndex(new THREE.BufferAttribute(index,1));
  g.computeBoundingSphere();
  return g;
}

export function lightMesh(lights, night={value:0}) {
  const n = lights.lamps.length/7;
  const at = new Float32Array(n*3), color = new Float32Array(n*3);
  const size = new Float32Array(n), radius = new Float32Array(n);
  for (let i=0; i<n; i++) {
    for (let k=0; k<3; k++) {
      at[i*3+k] = lights.lamps[i*7+k];
      color[i*3+k] = lights.lamps[i*7+3+k];
    }
    size[i] = lights.lamps[i*7+6];
    radius[i] = size[i] > 1.4 ? .41 : .09;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(at,3));
  g.setAttribute('color',new THREE.BufferAttribute(color,3));
  g.setAttribute('size',new THREE.BufferAttribute(size,1));
  g.setAttribute('radius',new THREE.BufferAttribute(radius,1));
  g.computeBoundingSphere();
  const uniforms = {uNight:night,wfSensor:look.sensor,wfCurve:{value:CURVE}};
  const points = new THREE.Points(g,new THREE.ShaderMaterial({
    uniforms:{...uniforms,wfPixels:{value:720}},vertexShader:lampVertex,
    fragmentShader:lampFragment,transparent:true,depthWrite:false,
  }));
  points.name = 'country lights';
  points.renderOrder = 6;
  const pool = new THREE.Mesh(poolGeometry(lights.pools),new THREE.ShaderMaterial({
    uniforms,vertexShader:poolVertex,fragmentShader:poolFragment,transparent:true,depthWrite:false,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,
    blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,side:THREE.DoubleSide,
  }));
  pool.name = 'country pools';
  pool.visible = lights.pools.length > 0;
  pool.renderOrder = 5;
  pool.material.forceSinglePass = true;
  // A range or depth pass must not record the decorative spill geometry.
  const viewport = new THREE.Vector4();
  for (const mesh of [points,pool]) {
    mesh.onBeforeRender = (renderer,scene,camera,geometry,material) => {
      if (material !== mesh.material) geometry.setDrawRange(0,0);
      else if (mesh === points && !lights.pulses?.length)
        material.uniforms.wfPixels.value = renderer.getCurrentViewport(viewport).w;
    };
    mesh.onAfterRender = (renderer,scene,camera,geometry) => geometry.setDrawRange(0,Infinity);
  }
  if (lights.pulses?.length) sequenceLights(points,lights);
  const group = new THREE.Group();
  group.add(points,pool);
  group.name = 'lighting';
  group.position.y = 3.02;
  return group;
}

// Reuse the country's physical light placements as surface irradiance.
// A lamp beyond a dock must not cast an opaque disc above the water.
export function districtGlow(group,lights,night,elevation,{include,absolute=false,scale=.78}={}) {
  const pools = [], extra = [];
  for (const [x,z,r,options] of lights.pools) {
    if (!options) {
      pools.push([x,z,r]);
      continue;
    }
    const {kind='warm', gain=.3, aspect=1, yaw=0} = options;
    const warm = kind==='cool' ? .09 : kind==='flood' || kind==='white' ? .33 : .9;
    extra.push([x,z,1.28*r,1.28*r*aspect,-yaw,gain*1.89,warm]);
  }
  // Beacon lenses shine out to sea. Keep them in the visible point
  // batch without projecting their light directly down onto the quay.
  const lamps = absolute || lights.outward?.size ? lights.lamps.map((v,i) => {
    if (i%7===6 && lights.outward?.has((i-6)/7)) return 0;
    return absolute && i%7===1 ? v-elevation : v;
  }) : lights.lamps;
  // Ground materials are opted in automatically. Some relief overlays
  // reuse exactly that material, including the first projection.
  return streetGlow(group,{lamps,pools},night,elevation,{scale,extra,relative:true,
    include:o => !o.material.userData.ground && (!include || include(o))});
}

// Site meshes are disposed by the owner on traversal. Their private
// light materials leave with the buffers, including at no-host reefs.
export function harbourLights(group, lights, y=0) {
  const lit = lightMesh({...lights,pools:[]},nightLight);
  lit.position.y = y;
  lit.name = 'harbour lighting';
  for (const mesh of lit.children) {
    mesh.name = mesh.isPoints ? 'harbour lamps' : 'harbour glow';
    mesh.material.userData.releaseWithGeometry = true;
    mesh.geometry.addEventListener('dispose', () => mesh.material.dispose());
  }
  group.add(lit);
  group.userData.onGroundReady = () => {
    delete group.userData.onGroundReady;
    const include = o => o.parent?.name === 'works' || o.name === 'trees' ||
      o.name==='boulevard trees' || o.name==='boulevard palms' || o.name==='boulevard lights';
    const spill = districtGlow(group,lights,nightLight,y || 3,{include,absolute:!y});
    // These static installations have no epoch of their own. Their first
    // picture may be at night before the shared sun uniform is set.
    spill.prepare(true);
    lit.children[0].geometry.addEventListener('dispose', () => spill.dispose());
  };
  return lit;
}

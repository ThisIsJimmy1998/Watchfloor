// Skylight lost under an airframe sitting close to the ramp. This is the
// diffuse contact shadow. The moving, directional one comes from the sun.
// Keep these in the same local metre coordinates as the ground material.
import * as THREE from 'three';
import {AIRFRAMES} from './blue-bases.js';

const visitors = {F35: [15.7, 10.7], F16: [15, 10], F22: [18.9, 13.6], KC130: [30, 40], E3: [46.6, 44.4], C17: [53, 51.8]};
const limit = 8;
const centres = Array.from({length: limit}, () => new THREE.Vector4());
const sizes = centres.map(() => new THREE.Vector4());
export const shadeUniforms = {wfAirframe: {value: centres}, wfSilhouette: {value: sizes}, wfOnRamp: {value: 0}};

export function resetShade() { shadeUniforms.wfOnRamp.value = 0; }
export function addShade(a, at) {
  const n = shadeUniforms.wfOnRamp.value;
  if (n >= limit || !Number.isFinite(a.agl) || a.agl >= 12 || a.agl < 0 || !Number.isFinite(a.heading)) return;
  const air = AIRFRAMES[a.type], spec = visitors[a.type] || (air && [air.length, air.span]);
  if (!spec) return;
  const [l, w] = spec, angle = a.heading * Math.PI / 180;
  centres[n].set(at.x, at.z, Math.sin(angle), -Math.cos(angle));
  sizes[n].set(1 / l, 1 / w, 1 / (1 + a.agl * .18), 1 - a.agl / 12);
  shadeUniforms.wfOnRamp.value++;
}

// Aircraft always get the first slots. Reuse at most four remaining ones
// for the nearest powered carts, trucks and cabinets, with no extra shader
// uniforms. These coordinates are in the stand's own frame until placed.
export function addStandShade(entries, eye) {
  const room = Math.min(4, limit - shadeUniforms.wfOnRamp.value);
  if (!room) return;
  const candidates = [];
  for (const {holder, crew} of entries) {
    if (!holder.visible || !crew) continue;
    const turn = holder.rotation.y, c = Math.cos(turn), s = Math.sin(turn);
    for (const vehicle of crew.userData.vehicles) {
      const x = holder.position.x + c * vehicle.x + s * vehicle.z;
      const z = holder.position.z - s * vehicle.x + c * vehicle.z;
      const d = Math.hypot(x - eye.x, z - eye.z);
      if (d < 500) candidates.push({x, z, d, angle: turn + vehicle.yaw, vehicle});
    }
  }
  candidates.sort((a,b) => a.d - b.d);
  for (let i = 0; i < Math.min(candidates.length, room); i++) {
    const {x,z,d,angle,vehicle} = candidates[i], n = shadeUniforms.wfOnRamp.value++;
    centres[n].set(x, z, Math.cos(angle), -Math.sin(angle));
    // A negative strength selects a chassis instead of a wingspan.
    sizes[n].set(1 / vehicle.length, 1 / vehicle.width, 1, -1 + THREE.MathUtils.smoothstep(d, 250, 500));
  }
}

export const shadePars = /* glsl */ `
uniform vec4 wfAirframe[${limit}], wfSilhouette[${limit}];
uniform int wfOnRamp;
float wfRampShade(vec2 at) {
  float shade = 0.;
  for (int i = 0; i < ${limit}; i++) {
    if (i >= wfOnRamp) break;
    vec4 plane = wfAirframe[i], scale = wfSilhouette[i];
    vec2 d = at - plane.xy;
    float distance2 = dot(d,d);
    if (distance2 > 2500.) continue;
    vec2 uv = vec2(dot(d, plane.zw), dot(d, vec2(-plane.w, plane.z))) * scale.xy * scale.z;
    if (scale.w < 0.) {
      if (distance2 > 64.) continue;
      vec2 chassis = uv * vec2(1.91, 1.74);
      chassis *= chassis;
      vec2 tyres = abs(uv) - vec2(.315, .439);
      float depth = .49 * exp(-dot(chassis,chassis)) + .27 * exp(-86. * dot(tyres,tyres));
      shade = max(shade, depth * -scale.w);
      continue;
    }
    vec2 fuselage = uv * vec2(1.84, 6.8);
    vec2 wing = (uv + vec2(abs(uv.y) * .35, 0.)) * vec2(6.7, 2.15);
    float depth = .54 * exp(-dot(fuselage, fuselage)) + .26 * exp(-dot(wing, wing));
    // Wide transports still darken the pavement at 50 m in the flare.
    // Feather the outer 15 m without changing contact below the wings.
    float edge = 1. - smoothstep(1225., 2500., distance2);
    shade = max(shade, depth * scale.z * scale.w * edge);
  }
  return 1. - shade;
}
`;

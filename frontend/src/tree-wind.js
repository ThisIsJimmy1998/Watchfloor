// Trees are instanced in local metres. The same bend has to reach the
// colour, shadow and sensor range passes, including when the camera banks.
// Keep the phase in watch time and the anchor in the tree's home district.
// Moving a district relative to the eye must not restart the gusts.
import {Vector4} from 'three';

export const canopyWind = {value: new Vector4(0,0,0,0)};
export function setCanopyWind(wind,t,active) {
  const v = canopyWind.value;
  const length = active && wind ? Math.hypot(wind.x,wind.z) : 0;
  if (!(length > 1e-6) || !(wind.speed > 0)) return v.set(0,0,0,0);
  // Deflection tapers off as the crown streams with the wind.
  const lean = .058 * (1 - Math.exp(-((wind.speed / 17) ** 1.6)));
  return v.set(wind.x/length,wind.z/length,lean,((t%120)+120)%120);
}

export const branchMotion = /* glsl */ `
#ifdef USE_INSTANCING
  uniform vec4 wfCanopyWind;
  // One number per tree, from its place in its own stand. It stays the same
  // in every pass and when the visible trees are repacked.
  float treeSeed() { return fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453); }
  // The two rows of whole-tree pictures hold four species. Move a tree along
  // its row: mango, rain tree, talisay, and here and there a coconut palm.
  vec2 leafSpecies(vec2 uv) {
    if (uv.y < .25 || uv.y > .75 || uv.x < 0.) return uv;
    float k = treeSeed();
    return uv + vec2(k < .4 ? 0. : k < .67 ? .25 : k < .9 ? .5 : .75, 0.);
  }
  // No two crowns of a stand have the same outline. Push the sides of the
  // crown in and out, and let the stem lean and straighten.
  void growTree(inout vec3 p) {
    float k = 6.2831853 * treeSeed(), a = atan(p.z, p.x + 1e-5), up = clamp(p.y * 1.3 - .4, 0., 1.);
    p.xz *= 1. + up * (.13 * sin(2. * a + k) + .08 * sin(3. * a + 2.7 * k));
    p.y *= 1. + .07 * up * sin(a + 1.9 * k);
    p.xz += .055 * p.y * p.y * vec2(sin(5. * k), cos(3. * k));
  }
  void bendTree(inout vec3 p) {
    growTree(p);
    if (wfCanopyWind.z <= 0. || p.y <= 0.) return;
    vec2 dir = wfCanopyWind.xy;
    // Restore wind direction under field rotation and non-uniform tree
    // scale. The instance bases are orthogonal, so each inverse row is
    // its own axis divided by its squared length.
    mat3 axes = mat3(modelMatrix) * mat3(instanceMatrix);
    vec2 dx = axes[0].xz, dz = axes[2].xz;
    vec2 root = (mat3(modelMatrix) * instanceMatrix[3].xyz).xz;
    float phase = wfCanopyWind.w * .05235987756;
    float wave = 23. * phase - dot(root, dir) * .054;
    float ripple = 73. * phase - dot(root, dir) * .21 + dot(p.xz, vec2(4.8, 6.4));
    float crown = clamp(p.y * .79, 0., 1.);
    float reach = length(axes[1]) * p.y * crown;
    float gust = .74 + .29*sin(wave) + .115*sin(ripple)*crown;
    vec2 bend = dir*gust + vec2(-dir.y,dir.x)*.12*sin(31.*phase+dot(root,vec2(.29,.13)));
    p.xz += wfCanopyWind.z * reach * vec2(dot(dx, bend),dot(dz, bend))
      / max(vec2(.001),vec2(dot(dx,dx),dot(dz,dz)));
  }
#endif
`;

export function windShader(shader) {
  shader.uniforms.wfCanopyWind = canopyWind;
  shader.vertexShader = branchMotion + shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
      bendTree(transformed);
      #ifdef USE_MAP
        vMapUv = leafSpecies(vMapUv);
      #endif
    #endif`);
}

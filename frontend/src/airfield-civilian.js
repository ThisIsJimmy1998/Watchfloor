// Civilian foot traffic. Pose positions before projecting or curving the
// terrain, and normals before lighting. The same gait function also moves
// their shadow and distance silhouettes.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {pedestrianPose} from './pedestrians.js';

const walk = /* glsl */ `
  attribute float wfStep;
  attribute vec2 wfStride;
  ${pedestrianPose}
`;
const fabrics = new WeakMap();
export function pedestrianMaterial(shared = paintMaterial()) {
  if (fabrics.has(shared)) return fabrics.get(shared);
  const material = shared.clone();
  material.customProgramCacheKey = () => shared.customProgramCacheKey() + '-pedestrian';
  material.onBeforeCompile = shader => {
    shared.onBeforeCompile(shader);
    shader.vertexShader = walk + 'attribute float wfShirt;\n' + shader.vertexShader
      .replace('#include <color_vertex>', `
        #include <color_vertex>
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb = color.rgb * mix(vec3(1.), instanceColor, wfShirt);
        #endif`)
      .replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        vec3 walked = position;
        posePedestrian(walked, objectNormal, wfStep, wfStride.x, wfStride.y);`)
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        transformed = walked;`);
  };
  fabrics.set(shared, material);
  return material;
}

let depth;
export function pedestrianDepth() {
  if (depth) return depth;
  depth = new THREE.MeshDepthMaterial();
  depth.customProgramCacheKey = () => 'wf-pedestrian-depth';
  depth.onBeforeCompile = shader => {
    shader.vertexShader = walk + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec3 gaitNormal = normal;
      posePedestrian(transformed, gaitNormal, wfStep, wfStride.x, wfStride.y);`);
  };
  return depth;
}

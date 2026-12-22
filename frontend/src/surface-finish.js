// The finish of static works ashore. Weathering, grime and glass come from the shared kit material
// (surface-material.js); this adds the lit rooms behind the windows after dark, which a vehicle must not have.
// It also publishes the site's local metres (wfSitePos, wfSiteNormal) to the finishes built on it.
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';
import {nightLight} from './night-light.js';

const finish = /* glsl */ `
  if (wfSensor < .5) {
    vec3 face = abs(normalize(wfSiteNormal));
    float upright = 1. - smoothstep(.24, .73, face.y);
    vec2 p = wfSitePos.xz;
    // Project walls along their long axis. Rotate by the wall normal rather
    // than taking x or z, so a finish never collapses on a diagonal building.
    vec2 wall = vec2(dot(p, vec2(wfSiteNormal.z, -wfSiteNormal.x)), -wfSitePos.y);
    vec2 at = mix(p, wall, upright);
    // The pane as it was painted: the shared finish has already darkened it to a room behind glass.
    float value = dot(vColor.rgb, vec3(.2126,.7152,.0722));
    float glass = upright * (1. - smoothstep(.10, .19, value)) * smoothstep(.012, .031, vColor.b - vColor.r);
    #ifndef WF_OWN_GLAZING
    // The glass itself is the mask. Closed shutters, steelwork, painted
    // roof panels and windows on the airfield's own material stay dark.
    if (wfPaneNight > .001 && glass > .01 && face.y < .14 &&
        vTone.x >= .38 && vTone.x <= .59 && vTone.y < .52) {
      float depth = dot(p, wfSiteNormal.xz);
      float bank = floor(depth * .53);
      vec2 bays = (wall + vec2(bank * 9.67, .83)) / vec2(2.78, 3.18);
      vec2 border = abs(fract(bays) - .5);
      vec2 metric = fwidth(bays);
      vec4 room = textureLod(wfMasonry, (floor(bays) + .5) / 256., 0.);
      float size = max(metric.x, metric.y);
      float nearPane = 1. - smoothstep(.17, .73, size);
      float frame = smoothstep(.426, .49, border.x);
      float sill = smoothstep(.39,.48,border.y);
      float pane = 1. - max(frame, sill);
      float shade = smoothstep(.73,.96,room.a) * smoothstep(.4,.9,fract(bays.y));
      float lit = smoothstep(.515,.59,room.r) * (.35 + .65 * room.b);
      float roomLight = mix(.034, (.013 + .213 * lit) * pane * (1. - .79 * shade), nearPane);
      vec3 warmth = mix(vec3(1.,.538,.231), vec3(.68,.816,1.), smoothstep(.61,.87,room.g));
      warmth = mix(vec3(.94,.654,.48), warmth, nearPane);
      totalEmissiveRadiance += warmth * (wfPaneNight * glass * roomLight);
    }
    #endif
  }
`;

let weathered;
export function weatheredWorks() {
  if (weathered) return weathered;
  const base = paintMaterial({roughness: .89});
  const material = base.clone();
  material.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    shader.uniforms.wfMasonry = {value: seaTiles().grain};
    shader.uniforms.wfPaneNight = nightLight;
    const varyings = 'varying vec3 wfSitePos, wfSiteNormal;\n';
    shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwfSitePos = position; wfSiteNormal = normal;');
    shader.fragmentShader = varyings + 'uniform sampler2D wfMasonry; uniform float wfPaneNight;\n' + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', finish + '\n#include <roughnessmap_fragment>');
  };
  material.customProgramCacheKey = () => 'wf-weathered-works';
  return weathered = material;
}

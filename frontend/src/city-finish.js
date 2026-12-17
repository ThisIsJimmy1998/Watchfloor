// Additional detail just for the merged city districts. Lay out window bays
// in metres along the wall and let the rows blur together as they get smaller
// than a pixel. No extra material per room or draw calls per building.
import {weatheredWorks} from './surface-finish.js';

const apartments = /* glsl */ `
  if (wfSensor < .5 && abs(wfSiteNormal.y) < .08 && vTone.x > .64 && vTone.x < .89) {
    vec2 outside = normalize(wfSiteNormal.xz);
    float along = dot(wfSitePos.xz, vec2(outside.y, -outside.x));
    float depth = dot(wfSitePos.xz, outside);
    // Walk-ups have narrow, recessed bars of glazing. Some of the towers
    // use large panels of blue-grey glass running right round the floor.
    vec2 style = texture2D(wfMasonry, vec2(depth * .00951, .3626)).xy;
    float curtain = max(step(.83, vTone.x), smoothstep(.66, .84, style.x));
    float width = mix(3.47, 2.65, curtain);
    vec2 bay = vec2((along + 2.2 * style.y) / width, wfSitePos.y / 3.06);
    vec2 metric = fwidth(bay);
    vec2 local = fract(bay);
    vec2 edge = min(local, 1. - local);
    // Tightly cropped glass sits in a dark recess, with a light projecting
    // sill, paired panes and some half-closed shades.
    vec2 border = mix(vec2(.164, .2), vec2(.045, .064), curtain);
    vec2 fade = clamp(metric * .56, vec2(.004), vec2(.25));
    vec2 outer = smoothstep(border - fade - .042, border + fade - .042, edge);
    vec2 inner = smoothstep(border - fade, border + fade, edge);
    float frame = 1. - smoothstep(.013 - fade.x, .013 + fade.x, abs(local.x - .5));
    float rail = 1. - smoothstep(.026 - fade.y, .026 + fade.y, edge.y);
    float closeUp = 1. - smoothstep(.08, .27, max(metric.x, metric.y));
    float visible = 1. - smoothstep(.28, .79, max(metric.x, metric.y));
    vec3 variation = textureLod(wfMasonry, (floor(bay) + .5) / 256., 0.).rgb;
    float shade = smoothstep(.79, .95, variation.x) * (1. - smoothstep(.42, .7, local.y));
    float sky = pow(clamp(1. - abs(dot(normalize(vViewPosition), normalize(vNormal))), 0., 1.), 2.);
    vec3 glazing = mix(vec3(.034,.054,.064), vec3(.117,.161,.202), variation.g);
    glazing += vec3(.07,.107,.139) * sky;
    glazing *= .7 + .36 * local.y;
    glazing += vec3(.18,.15,.103) * shade;
    vec3 concrete = diffuseColor.rgb;
    vec3 wallColour = mix(concrete, concrete * vec3(.38,.4,.42), outer.x * outer.y);
    vec3 glass = mix(glazing, concrete * .74, frame * .84 * closeUp);
    vec3 facade = mix(wallColour, glass, inner.x * inner.y);
    facade = mix(facade, concrete * 1.13, rail * .72 * closeUp);
    // Screen-space average of sunlit plaster and glass at long range.
    diffuseColor.rgb = mix(concrete * (.81 - .19 * curtain), facade, visible);
    if (wfPaneNight > .001) {
      // Neighbours share the colour of a stairwell or shopfront; lamps
      // in individual rooms vary in strength. Stable facade coordinates
      // keep unoccupied apartments dark during a pan or replay.
      vec2 block = vec2(floor(depth*.63), floor(bay.y));
      vec3 floorLight = textureLod(wfMasonry, (block + .5) / 256., 0.).rgb;
      float busy = .36 + .26 * floorLight.r;
      float lit = smoothstep(busy, busy + .081, variation.b);
      float pane = inner.x * inner.y * (1. - .87 * frame * closeUp);
      float curtainLight = 1. - .78 * shade;
      float glow = (.008 + lit * (.086 + .235*variation.g)) * pane * curtainLight;
      float indoor = mix((.031 + .017 * curtain) * (.73 + .58 * style.x), glow, visible);
      float cool = smoothstep(.55,.88, .59 * floorLight.g + .41 * variation.g);
      vec3 colour = mix(vec3(1.,.485,.182), vec3(.58,.83,1.), cool);
      colour = mix(vec3(1.,.69,.46), colour, visible);
      totalEmissiveRadiance += wfPaneNight * indoor * colour;
    }
  }
`;

let city;
export function cityFinish() {
  if (city) return city;
  const base = weatheredWorks(), m = base.clone();
  m.defines.WF_OWN_GLAZING = 1;
  m.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <metalnessmap_fragment>',
      apartments + '\n#include <metalnessmap_fragment>');
  };
  m.customProgramCacheKey = () => 'wf-city-fronts';
  city = m;
  return m;
}

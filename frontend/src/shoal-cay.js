// Wind-worked sand for a small coral cay. No scene lays one now: the real Scarborough Shoal has none.
import {beachFinish} from './beach-finish.js';

// The waterline already carries the moving foam. Follow the exposed
// shoulder of that same profile with a second, interrupted strand of
// shell hash. Low wind streaks cross it on the dry part of the beach.
const finish = /* glsl */ `
  if (wfSensor < .5 && height > .68) {
    vec2 drift = vec2(.94*wp.x-.34*wp.y,.34*wp.x+.94*wp.y);
    drift.y += 2.7*n3.r + .63*n2.b;
    vec4 ridge = wfGrain(drift/vec2(16.,2.2));
    vec4 fleck = texture2D(wfGrainMap,wp/32.);
    float nearCay = 1.-smoothstep(.26,1.5,wfPixel);
    float windward = smoothstep(.76,1.33,height);
    float highMark = shoreV.x-.205+.17*(n2.g-.5)+.1*(n1.r-.5);
    float stain = (1.-smoothstep(.04,.14,abs(highMark))) * smoothstep(.34,.69,.72*n3.b+.28*n2.r);
    float coarse = smoothstep(.43,.7,.44*ridge.b+.36*n2.a+.2*n3.g);
    float grit = smoothstep(.6,.89,.6*fleck.g+.4*fleck.b);
    vec3 sand = col*(.85+.25*ridge.r+.065*n1.a);
    sand = mix(sand,vec3(.41,.344,.229),coarse*(.18+.42*nearCay*grit));
    sand = mix(sand,vec3(.145,.112,.064),stain*(.51+.46*nearCay*grit));
    col = mix(col,sand,windward);
    lumpy += nearCay*windward*(.14*coarse+.25*stain);
  }
`;

export function cayFinish(material) {
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile = shader => {
    before(shader);
    shader.fragmentShader=shader.fragmentShader.replace('/*wf-site-finish*/',finish+'/*wf-site-finish*/');
  };
  material.customProgramCacheKey=()=>key+'-coral-cay';
  beachFinish(material);
}

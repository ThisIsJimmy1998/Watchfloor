// One field on both sides of a beach seam. The outer breaker carries
// coarse bubbles. Within a metre of the sand these resolve into fine
// holes in a sheet of froth and the thin white walls between them.
// The clock wraps at 256 so the drift offsets all repeat cleanly.
export const wakeClock = {value: 0};

export const foamPars = /* glsl */ `
  uniform float wfShoreClock;
  vec2 wfLace(sampler2D grain, vec2 p) {
    vec2 drift = vec2(.00390625,-.0078125) * wfShoreClock;
    vec4 island = texture2D(grain,p/202. + drift);
    vec4 bubble = texture2D(grain,p.yx/43. - drift*2. + .004*island.ga);
    vec4 fine = texture2D(grain,p/11. + drift*4.);
    float clump = .48*island.b + .28*bubble.r + .24*fine.g;
    float web = abs(.53*bubble.b + .34*fine.r + .13*island.a - .5);
    float froth = smoothstep(.29,.68,clump);
    float walls = (1.-smoothstep(.016,.097,web)) * (.43+.57*fine.a);
    return vec2(froth,walls);
  }
`;

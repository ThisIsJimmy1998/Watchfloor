// The previous WatchCamera image carries linear surface data in pixels
// tagged with alpha byte 1. The opaque scene uses the same texture.
export const seaPars = /* glsl */ `
uniform highp sampler2D wfNativeSea;
uniform mat4 wfNativeView;
uniform bool wfUseNativeSea;
`;

// Insert in the optical branch after chart, rain and shoreline shading.
// The existing sky reflection, sun glitter and wave-face lighting below
// this point all see the same combined normal.
export const seaOptics = /* glsl */ `
    if (wfUseNativeSea && wfPixel < 20. && shore > 2. && depth > .42) {
      // wfWorld precedes earth-curve.js's vertex projection. Apply the
      // same drop here and match the native sheet just below the surface.
      vec2 offsetXZ = wfWorld.xz - wfCurve.xy;
      vec3 seaPoint = wfWorld;
      seaPoint.y -= .2 + wfCurve.z * dot(offsetXZ, offsetXZ);
      vec4 previous = wfNativeView * vec4(seaPoint, 1.);
      if (previous.w > 0. && all(lessThan(abs(previous.xy), vec2(previous.w)))) {
        vec2 ndc = previous.xy / previous.w;
        vec2 uvSea = .5 + .5 * vec2(1., -1.) * ndc;
        ivec2 sizeSea = textureSize(wfNativeSea, 0);
        ivec2 atSea = min(ivec2(uvSea * vec2(sizeSea)), sizeSea - 1);
        // Never interpolate an opaque ship, a wake or empty sky into a slope.
        vec4 field = texelFetch(wfNativeSea, atSea, 0);
        if (abs(field.a * 255. - 1.) < .5) {
          // Fade at the old frame boundary during pans. Pixel footprint
          // measures resolved distance even on a long telephoto lens.
          float edge = smoothstep(0., .036, 1. - max(abs(ndc.x), abs(ndc.y)));
          float resolved = 1. - smoothstep(1., 20., wfPixel);
          float offshore = smoothstep(2., 29., shore) * smoothstep(.42, 3.8, depth);
          float exposure = smoothstep(.03, .88, .82 * expWind + .18 * expSwell);
          float influence = edge * resolved * offshore * exposure * (1. - .72 * downpour);

          // Both models already carry a full wind spectrum and swell.
          // Exchange slope variance so an overlap cannot double wave energy.
          vec2 nativeSlope = field.rg - .5;
          float weight = .73 * influence;
          slope = slope * sqrt(1. - weight * weight) + nativeSlope * weight;

          // Low-density windrows scatter blue-green light under the skin.
          // Stronger crests add broken foam only where water is still visible.
          float churn = field.b * influence * expWind;
          // Spread air below the crest. Break up the surface film with
          // the same local wet streaks and fine grain as the wind sea.
          float fissures = smoothstep(.41,.79,.46*lace+.31*lanes.r+.23*spray);
          float flecks = smoothstep(.34,.83,.56*lace+.44*fine.a);
          float veil = .1+.53*fissures+.39*flecks;
          float bubbles = churn * veil;
          column += vec3(.021,.077,.094) * bubbles;
          float caps = bubbles * (.089+.34*field.b) * (.56+.89*flecks);
          foam += (1. - foam) * caps;
        }
      }
    }
`;

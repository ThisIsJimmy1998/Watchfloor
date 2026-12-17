// Coverage and the most significant part of log distance must divide
// exactly when a multisample pixel contains one, two or three hits.
export const RANGE_STEPS = 63, COVERAGE_MAX = RANGE_STEPS * 4;
export const rangeFragment = /* glsl */ `
        float depth = clamp(log2(max(length(vEyePoint), 1.)) / 20., 0., 1.) * ${RANGE_STEPS}.;
        gl_FragColor = vec4(${COVERAGE_MAX}., 4. * floor(depth), ${COVERAGE_MAX}. * fract(depth), 0.) / 255.;`;

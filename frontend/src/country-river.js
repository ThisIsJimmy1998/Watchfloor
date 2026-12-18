// Both the valley mesh and the country shader use this single oblique
// coordinate system. At a station along the river, give the shift of the
// channel and the half-width of the gravel plain, in metres. Smooth shifts
// in the open country blend into the first and last cross-sections.
// The bed runs from the braided flats south of the airfield up the
// western edge of town to the foothills. The bridge spans a narrower
// reach beside the southwest threshold.
const x0 = -1200, z0 = 3300, dx = -1520, dz = -6500;
export const bridgeStation = 2300;
export const span = Math.hypot(dx, dz);
const ux = dx / span, uz = dz / span;
export const riverAngle = Math.atan2(-uz, ux);
const sections = [
  [0, 0, 92], [321, -78, 183], [680, -152, 246], [1080, -138, 192],
  [1400, -120, 127], [1780, -138, 158], [2070, -26, 104],
  [bridgeStation, 14, 73], [2590, -25, 98], [2920, -117, 138],
  [3240, -116, 111], [3800, 92, 89], [4230, 124, 108],
  [4870, 76, 151], [5360, 2, 216], [5850, -32, 181], [span, 0, 86],
];

export const floodPoint = (t, s) => [x0 + ux * t - uz * s, z0 + uz * t + ux * s];
const bank = side => sections.map(([t, shift, w]) => floodPoint(t, shift + side * w));
export const BASA_BED = [...bank(1), ...bank(-1).reverse()];

export function floodBank(t, side) {
  let i = 1;
  while (i < sections.length - 1 && sections[i][0] < t) i++;
  const [a, u, w] = sections[i - 1], [b, v, r] = sections[i];
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return (u + side * w) * (1 - f) + (v + side * r) * f;
}

// Keep a fringe free of houses beyond the edges. The two short reaches
// outside the local mesh widen towards the regional river's wandering bed.
export function floodClearance(x, z) {
  const t = (x - x0) * ux + (z - z0) * uz;
  const s = (z - z0) * ux - (x - x0) * uz;
  if (t < 0) return Math.abs(s + t * .12) - Math.min(820, 125 - t * .47);
  if (t > span) return Math.abs(s + (t - span) * .49) - Math.min(730, 121 + (t - span) * .58);
  return Math.max(s - floodBank(t, 1), floodBank(t, -1) - s);
}

const gl = value => value.toFixed(7);
const rise = (i, axis) => gl(sections[i][axis] - sections[i - 1][axis]);
// A single interpolation of width and shift for each reach.
function profile() {
  let s = 'vec2(0., ' + gl(sections[0][2]) + ')';
  for (let i = 1; i < sections.length; i++) {
    const low = sections[i - 1][0], delta = sections[i][0] - low;
    s += '\n      + vec2(' + rise(i, 1) + ', ' + rise(i, 2) + ') * clamp((t - ' + gl(low) + ') / ' + gl(delta) + ', 0., 1.)';
  }
  return s;
}

export const riverGLSL = /* glsl */
`
vec4 wfRiver(vec2 p, float pixel, float viewUp, sampler2D grain, out float running) {
  running = 0.;
  vec2 dir = vec2(${gl(ux)}, ${gl(uz)});
  float t = dot(p, dir), s = dot(p, vec2(-dir.y, dir.x));
  bool west = t < 0.;
  float outside = max(-t, t - ${gl(span)});
  float extent = west ? 14700. : 17800.;
  float width;
  if (outside > 0.) {
    s -= (west ? .12 : -.49) * outside;
    if (outside > extent || abs(s) > 1410.) return vec4(0.);
    float grow = smoothstep(0., 880., outside);
    float bend = 420. * sin(outside * .00063) + 117. * sin(outside * .00147) + 46. * sin(outside * .00378);
    vec3 curve = textureLod(grain, vec2(t / 138000., 0.), 0.).rgb;
    s -= grow * (bend + 161. * (curve.x - .5));
    width = mix(west ? ${gl(sections[0][2])} : ${gl(sections.at(-1)[2])}, (west ? 69. : 44.) + 128. * curve.y, grow);
  } else {
    if (abs(s) > 640.) return vec4(0.);
    vec2 bedProfile = ${profile()};
    width = bedProfile.y;
    s -= bedProfile.x;
  }
  if (abs(s) > width + 128.) return vec4(0.);
  float fade = 1. - smoothstep(.71 * extent, extent, outside);
  width *= .42 + .58 * fade;
  float lod = log2(max(pixel, .1));
  vec4 bits = textureLod(grain, p / 704., max(0., lod - 1.46));
  vec2 bend = textureLod(grain, vec2(t / 37000., 0.), 0.).ba;
  s += (bend.x - .5) * min(28., .54 * width);
  vec4 wet = textureLod(grain, vec2(t / 7370., s / 930.), max(0., lod - 1.88));
  float shore = abs(s) - width + min(33., .68 * width) * (wet.r - .5) + 13. * (bits.g - .5);
  float feather = .5 * pixel;
  float border = 1. - smoothstep(9., 41. + feather, shore - 31. * (bits.b - .5));
  vec3 bank = mix(vec3(.011, .025, .015), vec3(.12, .16, .053), .6 * bits.g + .4 * wet.g);
  // Broad meanders bend the water and the old channels together. Fine
  // gravel, vegetated bars and wet edges vary at three different scales.
  vec4 shoal = textureLod(grain, vec2(t / 2140., s / 682.), max(0., lod - 1.4));
  vec4 grit = textureLod(grain, p / 128., max(0., lod + .75));
  float weathering = .5 * wet.b + .36 * bits.g + .27 * shoal.b + .24 * (grit.r - .5);
  vec3 soil = mix(vec3(.158, .114, .075), vec3(.49, .419, .341), weathering);
  soil *= .69 + .31 * smoothstep(0., 11., abs(shore));
  vec3 bed = mix(bank, soil, 1. - smoothstep(-3. - feather, 3. + feather, shore));
  float braid = bend.y * .67 + .19 * sin(t * .017) + .26 * (shoal.x - .5);
  float widthA = width * (.39 + .22 * sin(t * .0027));
  // The lower course spreads into green pools among the gravel bars.
  float pools = smoothstep(150., 580., t) * (1. - smoothstep(940., 1450., t));
  float channel = abs(s - widthA * sin(t * .0041 + braid)) - 7. - 12. * wet.r
    - pools * width * (.12 + .12 * shoal.b);
  // Side branches fill in the broader flats. Leave pale dry channels
  // under the bridge, where the water runs in one deeper course.
  float flood = smoothstep(90., 171., width);
  float split = abs(s - width * .64 * sin(t * .003 - 1.8 + .63 * braid)) - 2. - 10.6 * wet.g;
  float trace = abs(s + width * .52 * sin(t * .0071 + 1.1)) + 1. - 10. * bend.x;
  float gravel = 1. - smoothstep(1., 9. + feather, min(split,trace));
  bed = mix(bed, vec3(.484,.433,.366) * (.74+.54*grit.g), .72 * gravel);
  split += 15. * (1. - flood);
  trace += 12. * (1. - flood);
  float flow = min(channel, min(split, trace)) + 7. * (wet.a - .5) + 3. * (bits.b - .5);
  float former = smoothstep(.23, .74, .63*wet.g+.37*bits.b);
  float bars = smoothstep(.37, .65, .32 * shoal.r + .22 * bend.x + .46 * former);
  bars *= smoothstep(6., 28., flow) * smoothstep(4., 27., -shore) * (1. - .89*gravel);
  vec3 scrub = mix(vec3(.094, .087, .043), bank, smoothstep(.36, .68, bits.b));
  bed = mix(bed, scrub * (.67 + .78 * grit.g), bars * .92);
  vec3 water = mix(vec3(.024, .076, .061), vec3(.103, .167, .149), 1. - viewUp);
  water = mix(water, vec3(.174, .223, .159), .48 * smoothstep(-18., 5., flow));
  bed *= 1. - .29 * (1. - smoothstep(0., 9. + feather, flow));
  running = (1. - smoothstep(-1., 1. + feather, flow)) * (1. - smoothstep(6., 31., pixel));
  bed = mix(bed, water * (.79 + .39 * wet.b), running);
  return vec4(bed, fade * border);
}
`;

export function riverFinish(material) {
  const base = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'wf-gravel-bars';
  material.onBeforeCompile = shader => {
    base(shader);
    shader.vertexShader = 'varying vec2 wfBed;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>\n wfBed = position.xz - vec2(${gl(x0)}, ${gl(z0)});`);
    shader.fragmentShader = 'varying vec2 wfBed;\n' + riverGLSL + shader.fragmentShader.replace('/*wf-site-finish*/', `
      vec3 face = normalize(vViewPosition);
      float running;
      vec4 river = wfRiver(wfBed, wfPixel, abs(dot(face, normalize(vNormal))), wfGrainMap, running);
      col = river.rgb * .91;
      vec2 ripple = texture2D(wfGrainMap, wfBed / vec2(41., 24.)).gb;
      col *= 1. + running * .21 * (ripple.x - .5);
      lumpy = mix(lumpy, .068, running);
      lumpSize = mix(lumpSize, 11., running);
      heat *= .74 + .67 * col.r;
      radar *= .43 + 1.84 * col.r;
    `).replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      if (wfSensor < .5) roughnessFactor = mix(roughnessFactor, .29 + .18 * ripple.y, running);
    `);
  };
}

export function riverOrigin(x, z) {
  return [x + x0, z + z0];
}

// Keep the finish in model space so it follows the prop without a UV atlas.
const varying = 'varying vec3 lacquerPosition;\n';

const helpers = /* glsl */ `
  float lacquerHash(vec2 p) {
    vec3 h = fract(p.xyx * vec3(.1031, .1030, .0973));
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z) - .5;
  }

  float lacquerNoise(vec2 p) {
    vec2 cell = floor(p);
    vec2 t = smoothstep(vec2(0.), vec2(1.), fract(p));
    return mix(mix(lacquerHash(cell), lacquerHash(cell + vec2(1,0)), t.x),
               mix(lacquerHash(cell + vec2(0,1)), lacquerHash(cell + 1.), t.x), t.y);
  }
`;

const finish = joints => /* glsl */ `
  {
    vec3 p = lacquerPosition;
    vec3 dx = dFdx(p), dy = dFdy(p);
    vec3 footprint = max(abs(dx) + abs(dy), vec3(.00001));
    float pixel = max(footprint.x, max(footprint.y, footprint.z));

    // Two oblique projections keep the spray pattern continuous over curves.
    float mist = lacquerNoise((p.xz + p.y * vec2(.83, -.54)) * vec2(4.8, 7.));
    float fleck = lacquerNoise((p.xy + p.z * vec2(.46, .91)) * 53.)
                  * (1. - smoothstep(.006, .026, pixel));
    float grain = lacquerHash(floor((p.xz + p.y * vec2(-.7, .6)) * 390.))
                  * (1. - smoothstep(.0009, .0035, pixel));

    // Project each face on its broadest plane. Take derivatives before
    // choosing axes so a change of plane never inflates the filter width.
    vec3 n = abs(cross(dx, dy));
    bool side = n.x > max(n.y, n.z);
    vec2 uv = side ? p.yz : (n.y > n.z ? p.xz : p.xy);
    vec2 width = side ? footprint.yz : (n.y > n.z ? footprint.xz : footprint.xy);
    vec2 pitch = side ? vec2(.153, .29) : vec2(.32, .19);
    vec2 tile = uv / pitch + vec2(.5, .37);
    vec2 dist = (fract(tile + .5) - .5) * pitch;
    float panel = lacquerHash(floor(tile)) * (1. - smoothstep(.02, .075, pixel));

    vec2 aa = .5 * width;
    vec2 fade = 1. - smoothstep(vec2(.002), vec2(.016), width);
    vec2 cut = fade * (1. - smoothstep(.001 - aa, .002 + aa, abs(dist)));
    vec2 lip = fade * (1. - smoothstep(.0006 - aa, .0016 + aa, abs(dist - .0034)));
    float seam = ${joints} * max(cut.x, cut.y);
    float rim = ${joints} * max(lip.x, lip.y);

    // Rows of pinpoints with a worn crescent on the edge of each impression.
    float along = (fract(tile.y * 8.) - .5) * pitch.y * .125;
    vec2 offset = vec2(dist.x - .009, along);
    float resolve = ${joints} * (1. - smoothstep(.0018, .008, pixel));
    float core = resolve * (1. - smoothstep(.0014 - .5 * pixel, .0025 + .5 * pixel, length(offset)));
    float crescent = resolve * (1. - smoothstep(.002 - .5 * pixel, .003 + .5 * pixel,
                                                length(offset - vec2(.001,.0012)))) * (1. - core);

    float chalk = smoothstep(.04, .46, mist + .46 * fleck) * (.064 + .12 * rim);
    vec3 paint = diffuseColor.rgb;
    float luma = dot(paint, vec3(.2126, .7152, .0722));
    paint = mix(paint, vec3(luma + .085), chalk);
    paint *= 1. + .105 * mist + .082 * fleck + .16 * grain + .075 * panel;
    diffuseColor.rgb = paint * (1. - .26 * seam + .13 * rim - .36 * core + .19 * crescent);
    roughnessFactor = clamp(roughnessFactor + .095 * mist + .09 * fleck + .11 * grain
                            + .075 * panel + chalk + .1 * (seam + core) - .06 * rim, .04, 1.);
  }
`;

// `joints` scales the tiled seams and fastener rows. An airframe that draws
// its own panel lines passes 0 and keeps only the sprayed finish.
export function applyLacquer(material, {joints = 1} = {}) {
  const strength = Number(joints).toFixed(3);
  material.onBeforeCompile = shader => {
    shader.vertexShader = varying + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n  lacquerPosition = position;');
    shader.fragmentShader = varying + helpers + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + finish(strength));
  };
  material.customProgramCacheKey = () => 'lacquer-v1-' + strength;
  material.needsUpdate = true;
  return material;
}

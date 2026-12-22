import {canopyGLSL} from './canopy-shade.js';
import {riverGLSL, riverOrigin} from './country-river.js';

// The low part of the horizon pass. All lots live on the same metre grid
// as the regional terrain. Explicit mip levels keep the furrows and small
// crowns stable at grazing angles and through changes of magnification.
export const fieldsGLSL = /* glsl */`
uniform sampler2D hGroundGrain;
uniform vec2 hWash, hSantaRita;
uniform vec4 hLaneGrid;
${riverGLSL}
${canopyGLSL}

// A two-octave contour in hPatch defines the local road. Compute its slope
// with the same four lattice values as its height, so the width stays in
// metres without having to sample the contour three times.
vec3 fieldContour(vec2 p) {
  vec2 cell = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  float a = hRand(cell), b = hRand(cell + vec2(1., 0.));
  float c = hRand(cell + vec2(0., 1.)), d = hRand(cell + 1.);
  vec2 slope = 6. * f * (1. - f) * vec2(mix(b - a, d - c, u.y), mix(c - a, d - b, u.x));
  return vec3(mix(mix(a, b, u.x), mix(c, d, u.x), u.y) - .5, slope);
}
vec3 fieldRoad(vec2 p) {
  // Warp long continuous routes instead of tracing closed noise contours.
  // Match laneDistance in regional-zones.js for lots and tree clearances.
  vec2 broad = vec2(8800., 12000.), local = vec2(2850., 4800.);
  vec3 a = fieldContour(p / broad);
  vec3 b = fieldContour((p + vec2(1731., -977.)) / local);
  vec2 slope = vec2(.138, 1.) + 1900. * a.yz / broad + 325. * b.yz / local;
  float station = p.y + .138*p.x + 1900.*a.x + 325.*b.x;
  return vec3(mod(station + 2260., 4520.) - 2260., slope) / length(slope);
}
vec3 nearestLane(vec2 local) {
  vec2 m = hLaneGrid.xy + vec2(local.x*hLaneGrid.z*(1.-hLaneGrid.w*local.y),
                               local.y+.5*hLaneGrid.w*local.x*local.x);
  vec3 a = fieldRoad(m + vec2(3100., -700.));
  vec3 b = fieldRoad(m.yx + vec2(-9400., 5200.)).xzy;
  return abs(a.x) < abs(b.x) ? a : b;
}

// Leave the foreground around the airfield to its own roads and bridges.
// The surrounding crops and orchard rows can continue across the boundary.
float plainRange(vec2 m) {
  return length(m - hWash + vec2(${riverOrigin(0, 0).map(x => x.toFixed(1)).join(', ')}));
}
float ruralFill(vec2 m) {
  return smoothstep(3500., 4710., plainRange(m));
}
float throughRoad(vec2 m, float pixel) {
  return max(smoothstep(3760., 4590., plainRange(m)), smoothstep(16., 35., pixel));
}

// A grazing ray covers much more ground along the view than across it.
// Project that footprint onto the road normal, then integrate both edges
// of the strip. A distant crossing stays faint instead of breaking into dots.
float roadRadius(vec3 footprint, vec2 normal) {
  float along = dot(footprint.yz, normal);
  return .25 + .78 * sqrt(footprint.x*footprint.x + along*along);
}
float roadCover(float dist, float halfWidth, float radius) {
  return smoothstep(-radius, radius, halfWidth-dist) - smoothstep(-radius, radius, -halfWidth-dist);
}
vec3 fieldRiver(vec2 m, float pixel, float viewUp, vec3 footprint, vec3 land) {
  if (pixel > 90. || distance(m, hWash) > 26000.) return land;
  float running;
  vec4 bed = wfRiver(m - hWash, pixel, viewUp, hGroundGrain, running);
  if (bed.a > 0. && pixel < 33.) {
    // A pale deck and two guard rails link the ends of a lane across the
    // gravel. Its shadow falls to one side of the water at low sun.
    vec3 lane = nearestLane(m);
    float way = abs(lane.x);
    float shade = abs(lane.x + 6.3 * dot(lane.yz, hSunMap));
    float radius = roadRadius(footprint, lane.yz);
    float shadow = roadCover(shade, 4., radius);
    float deck = roadCover(way, 3.85, radius);
    float rail = roadCover(abs(way - 3.54), .25, radius);
    float detail = ruralFill(m) * (1. - smoothstep(8., 33., pixel));
    vec3 concrete = vec3(.325, .31, .279) * (1. + .8 * rail * (1. - smoothstep(.45, 2.3, pixel)));
    bed.rgb = mix(bed.rgb * (1. - .49 * shadow * detail), concrete, deck * detail);
  }
  return mix(land, bed.rgb, bed.a * (1. - smoothstep(35., 90., pixel)));
}

const mat2 fieldTurn = mat2(.913, .408, -.408, .913);
const vec2 fieldSize = vec2(227., 153.);

vec3 groundFields(vec2 m, float pixel, float n2, float worked, float high, float sun, float viewUp, vec3 footprint, out float crownShade) {
  float detail = 1. - smoothstep(2., 15., pixel);
  float lod = log2(max(.05, pixel * mix(1., inversesqrt(max(.06, viewUp)), .3)));
  // Rotate and warp each scale differently. The same fine grain tile also
  // supplies soil and leaf colour on the airfields and the world ground.
  float fine = textureLod(hNoise, m / 470., max(0., lod)).r;
  vec2 warp = 4. * vec2(hValue(m / 23.), hValue(m.yx / 29.));
  vec4 stands = textureLod(hGroundGrain, m / 3440., max(0., lod - 3.75));
  vec2 sprays = fieldTurn * (m + 3.4 * warp + 8.4 * (stands.rg - .5));
  vec4 brush = textureLod(hGroundGrain, sprays / 1215., max(0., lod - 2.2));
  vec4 tufts = textureLod(hGroundGrain, (mat2(.8, -.6, .6, .8) * m + 3. * brush.rb) / 437., max(0., lod - .77));
  vec4 grit = textureLod(hGroundGrain, m / 142., max(0., lod + .85));
  // Irrigation plots share a canal. Each farm has its own crop rotation,
  // number of strips and direction of ploughing. Bend the watershed first,
  // then the smaller levees and the paths along them.
  vec2 catchment = fieldTurn * m;
  vec2 lanes = catchment + 157. * vec2(hValue(m / 900.), hValue(m.yx / 710.))
    + 22. * vec2(hValue(m / 147.), hValue(m.yx / 119.)) + .54 * warp;
  vec2 district = floor(lanes / fieldSize), inside = fract(lanes / fieldSize);
  float family = hRand(district), rotation = hRand(district + 84.);
  vec2 lots = rotation > .58 ? vec2(5., 2.) : vec2(2., 4.);
  if (family < .38) lots = vec2(2., 1.);
  vec2 terraces = inside * lots;
  terraces.y += (hRand(district + floor(terraces.x)) - .5) * .75;
  vec2 bank = (.5 - abs(inside - .5)) * fieldSize;
  vec2 bed = (.5 - abs(fract(terraces) - .5)) * fieldSize / lots;
  float rim = min(bank.x, bank.y);
  float bund = min(rim, min(bed.x, bed.y));
  float pick = mix(hRand(district * 11. + floor(terraces)), family, .39);
  // Wet soil, flooded plots, shoots, stubble and newly tilled ground.
  float dry = smoothstep(.12, .32, pick);
  vec3 water = mix(vec3(.081, .12, .096), vec3(.17, .205, .202), .54 * (1. - viewUp));
  vec3 crop = mix(water, vec3(.142, .196, .057), dry);
  crop = mix(crop, vec3(.315, .32, .138), smoothstep(.38, .61, pick));
  crop = mix(crop, vec3(.257, .174, .093), smoothstep(.61, .84, pick));
  crop *= .74 + .35 * n2 + .17 * family;
  vec2 furrow = rotation > .58 ? lanes : lanes.yx;
  vec2 row = textureLod(hGroundGrain, furrow / vec2(315., 8730.), max(0., lod - .27)).rg;
  float mulch = dot(vec4(brush.r, tufts.g, grit.r, grit.b) - .5, vec4(.19, .26, .37, .18));
  crop *= 1. + .64 * (fine - .47) + detail * (.42 + .58 * dry) * (mulch + .29 * (row.r - .5));
  crop *= 1. + .047 * dry * sin(furrow.x * 4.3 + 2. * row.g) * (1. - smoothstep(.18, 1., pixel));
  float dike = (1. - smoothstep(.38, 1.28 + .62 * pixel, bund)) * clamp(2.5 / max(.1, pixel), 0., 1.);
  crop = mix(crop, vec3(.09, .108, .036) * (1. + mulch), .72 * dike);
  float channel = 1. - smoothstep(.8, 2.2 + .32 * pixel, rim);
  vec3 path = bank.y < bank.x ? vec3(.248, .214, .147) : vec3(.049, .084, .073);
  crop = mix(crop, path * (.75 + .47 * tufts.w + mulch), .92 * channel * detail);
  // Tall broken tree lines and woods. The high ground stays wooded even
  // where the lowlands directly below it are largely cultivated.
  float thicket = hPatch(m + vec2(-811., 4127.), 325., pixel, 3) + .25 * (1. - worked)
    + .18 * (fine - .47) + .23 * smoothstep(190., 600., high);
  // Southern Guam has continuous woodland with scattered clearings.
  float islandRange = distance(m,hSantaRita);
  thicket += .135 * (1.-smoothstep(14500.,24500.,islandRange))
    + .17 * (1.-smoothstep(1350.,2750.,islandRange));
  float fringe = (.48 * brush.g + .30 * tufts.x + .22 * grit.g) - .5;
  float wild = smoothstep(.565, .615, thicket + .18 * fringe + .07 * (brush.r - .5));
  float shade = smoothstep(.34, .72, n2) * family;
  float hedge = (1. - smoothstep(2., 5. + pixel, rim - 14. * fringe)) * smoothstep(.12, .22, shade);
  float wood = max(wild, hedge * detail);
  // Crown relief is steeper on the side facing the sun. The darker side
  // of a hedge extends into its neighbouring field, especially at dawn.
  vec2 branch = textureLod(hGroundGrain, (sprays + 3.6 * (fieldTurn * hSunMap)) / 1215., max(0., lod - 2.2)).gr;
  float occlusion = smoothstep(.548, .592, thicket + .083 * (branch.x - .5));
  vec2 offset = (fieldTurn * hSunMap) * mix(9., 1.5, sun);
  vec2 margin = (.5 - abs(fract((lanes + offset) / fieldSize) - .5)) * fieldSize;
  float verge = smoothstep(.12, .22, shade) * (1. - smoothstep(4., 9., min(margin.x, margin.y) - 8. * (branch.y - .5)));
  crop *= 1. - detail * .52 * max(occlusion, verge);
  float crown = clamp(.46 + 1.13 * fringe + .61 * (n2 - .5) + .41 * (tufts.z - .5)
    + (.58 - .31 * sun) * (brush.g - branch.x) + .54 * (stands.w - .5), 0., 1.);
  vec3 trees = mix(vec3(.012, .02, .009), vec3(.127, .162, .054), crown);
  trees *= .61 + .87 * fine + .53 * (grit.a - .5);
  // Close enough to tell one crown from the next, the wood is the canopy of
  // canopy-shade.js. It averages to its stands by itself beyond that.
  if (wood > .004 && pixel < 40.) {
    vec2 ahead = footprint.yz, aside = vec2(-ahead.y, ahead.x) * footprint.x / max(1e-4, length(ahead)), lean;
    vec2 toSun = hSunMap * min(2.2, sqrt(max(0., 1. - sun * sun)) / max(.2, sun));
    vec3 stand = forestCanopy(m, aside, ahead, toSun, clamp(.35 + .5 * wild - .3 * dry, 0., 1.), lean);
    trees = mix(stand, trees, smoothstep(14., 40., pixel));
  }
  // In an oblique look across a ridge individual leaves have already
  // merged. Retain the sunlit fronts of groups of trees until those
  // too are smaller than the pixel. Sample on the same 13 m spacing as
  // the stand, looking towards the light for the neighbouring crown.
  float hillside = smoothstep(145.,470.,high) * (1.-smoothstep(11.,33.,pixel));
  if (hillside > 0.) {
    vec2 towardSun = hSunMap * mix(12., 5., sun);
    float neighbour = textureLod(hGroundGrain, (m + towardSun) / 3440., max(0., lod - 3.75)).g;
    float sunward = clamp((stands.g-neighbour) * 1.32,-.47,.47);
    float newGrowth = smoothstep(.31,.81,stands.b + .32*(brush.g-.5));
    vec3 stand = mix(vec3(.76,.88,.92), vec3(1.28,1.12,.99), newGrowth);
    trees *= mix(vec3(1.), stand * (1. + sunward * (.52+.25*sun)), .84 * hillside);
  }
  // The wooded slopes above the fields see these same crowns. Pass
  // their sunlit detail on before adding the lowland farms and roads.
  crownShade = clamp(5.2 * (trees.g - .066), -.36, .49);
  // Scattered orchards. The spacing and offsets follow individual lots.
  if (rotation < .19 && pick > .44 && detail > 0.) {
    vec2 rows = lanes / (7.6 + family * 3.);
    vec4 tree = texelFetch(hGroundGrain, ivec2(floor(rows)) & ivec2(255), 0);
    vec2 off = fract(rows) - .5 + (tree.xy - .5) * .21;
    float radius = .32 + .095 * tree.z;
    float leaves = 1. - smoothstep(radius - .07, radius + .075, length(off) - .22 * fringe);
    vec2 shadowAt = fract(rows + .056 * offset) - .5;
    float shadow = 1. - smoothstep(.29, .53, length(shadowAt));
    vec3 soil = vec3(.105, .11, .047) * (1. - .53 * shadow) * (1. + mulch);
    vec3 grove = mix(soil, trees * (1.22 + dot(off, fieldTurn * hSunMap)), leaves);
    crop = mix(crop, grove, detail * smoothstep(.6, 4., bund) * (1. - smoothstep(1., 4., pixel)));
  }
  crop = mix(crop, trees, wood);
  // The village pass owns every roof, yard and window. Only the roads
  // between settlements belong to the country texture.
  detail = ruralFill(m) * (1. - smoothstep(8., 33., pixel));
  if (detail > 0.) {
    vec3 lane = nearestLane(m);
    float road = abs(lane.x), radius = roadRadius(footprint, lane.yz);
    float shoulder = roadCover(road, 5.8, radius + 1.2);
    float way = roadCover(road, 3.35, radius);
    float stripe = roadCover(abs(road - 2.7), .105, radius);
    vec3 tar = mix(vec3(.184, .174, .153), vec3(.36, .33, .27), .22 + .54 * fine);
    tar *= 1. + .45 * mulch + .47 * stripe * (1. - smoothstep(.1, 1., pixel));
    crop *= 1. - .43 * shoulder * detail;
    crop = mix(crop, tar, way * detail);
  }
  return crop;
}
`;

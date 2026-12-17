import {riverGLSL, riverOrigin} from './country-river.js';

// The low part of the horizon pass. All lots live on the same metre grid
// as the regional terrain. Explicit mip levels keep the furrows and small
// crowns stable at grazing angles and through changes of magnification.
export const fieldsGLSL = /* glsl */`
uniform sampler2D hGroundGrain;
uniform vec2 hWash;
uniform vec3 hRuralEye, hRuralFocus;
${riverGLSL}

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
  mat2 turn = mat2(.8, .6, -.6, .8);
  vec3 a = fieldContour(p / 5200.);
  vec3 b = fieldContour((turn * p + vec2(1731., -977.)) / (5200. * .47));
  vec2 slope = a.yz + (.55 / .47) * (b.yz * turn);
  return vec3((a.x + .55 * b.x) * 5200., slope) / max(.008, length(slope));
}
vec3 nearestLane(vec2 m) {
  vec3 a = fieldRoad(m + vec2(3100., -700.));
  vec3 b = fieldRoad(m.yx + vec2(-9400., 5200.)).xzy;
  return abs(a.x) < abs(b.x) ? a : b;
}

// In the foreground the hand-placed streets, buildings and bridges stand
// in for flat distant roads and roofs. Keep the crops and orchard rows.
float plainRange(vec2 m) {
  return length(m - hWash + vec2(${riverOrigin(0, 0).map(x => x.toFixed(1)).join(', ')}));
}
float ruralFill(vec2 m) {
  return smoothstep(3500., 4710., plainRange(m));
}
float throughRoad(vec2 m, float pixel) {
  return max(smoothstep(3760., 4590., plainRange(m)), smoothstep(16., 35., pixel));
}

vec3 fieldRiver(vec2 m, float pixel, float viewUp, vec3 land) {
  if (pixel > 90. || distance(m, hWash) > 26000.) return land;
  float running;
  vec4 bed = wfRiver(m - hWash, pixel, viewUp, hGroundGrain, running);
  if (bed.a > 0. && pixel < 15.) {
    // A pale deck and two guard rails link the ends of a lane across the
    // gravel. Its shadow falls to one side of the water at low sun.
    vec3 lane = nearestLane(m);
    float way = abs(lane.x);
    float shade = abs(lane.x + 6.3 * dot(lane.yz, hSunMap));
    float shadow = 1. - smoothstep(3., 5. + .55 * pixel, shade);
    float deck = 1. - smoothstep(3.25, 4.4 + .46 * pixel, way);
    float rail = 1. - smoothstep(.14, .5 + .41 * pixel, abs(way - 3.54));
    float detail = ruralFill(m) * (1. - smoothstep(2., 15., pixel));
    vec3 concrete = vec3(.325, .31, .279) * (1. + .8 * rail * (1. - smoothstep(.45, 2.3, pixel)));
    bed.rgb = mix(bed.rgb * (1. - .49 * shadow * detail), concrete, deck * detail);
  }
  return mix(land, bed.rgb, bed.a * (1. - smoothstep(35., 90., pixel)));
}

const mat2 fieldTurn = mat2(.913, .408, -.408, .913);
const vec2 fieldSize = vec2(227., 153.);
float fieldBox(vec2 p, vec2 span, float aa) {
  vec2 edge = abs(p) - span;
  return 1. - smoothstep(-aa, aa, max(edge.x, edge.y));
}

// The paint and the raised village share the two quantised centres and
// magnification of canopyScale. A near roof should have a shadow beneath
// it, not a second bright rectangle at ground height.
float ruralDetail(vec2 p, vec3 focus) {
  vec2 delta = p - focus.xy;
  return focus.z * (1. - smoothstep(565.*565., 1340.*1340., dot(delta, delta)));
}

// Ragged strips of dwellings and fruit trees along the lanes. Choose the
// plots from their centres so a partial plot never makes a translucent roof.
vec3 fieldVillage(vec2 lanes, float pixel, float sun, vec3 trees, float gravel,
                  vec3 road, float population, vec3 field, float detail3D) {
  vec2 size = vec2(20., 23.);
  vec2 q = lanes / size;
  q.x += .43 * mod(floor(q.y), 2.);
  vec4 lot = texelFetch(hGroundGrain, ivec2(floor(q)) & ivec2(255), 0);
  vec2 centre = (fract(q) - .5) * size;
  float reach = abs(road.x - dot(centre, fieldTurn * road.yz));
  vec2 canal = (lanes - centre) / fieldSize;
  vec2 bank = (.5 - abs(fract(canal) - .5)) * fieldSize;
  float farm = smoothstep(.68, .88, hRand(floor(canal))) * (1. - smoothstep(20., 52., length(bank)))
    * step(9., min(bank.x, bank.y));
  float town = population * (1. - smoothstep(28., 146., reach));
  float crowd = max(farm, town);
  if (crowd < .09 || reach < 7.) return field;
  vec2 clear = .5 * size - abs(centre);
  float edge = smoothstep(.3, 4.7, min(clear.x, clear.y) + 2.8 * (gravel - .5));
  float density = smoothstep(.09, .36, crowd) * mix(edge, 1., smoothstep(.31, .72, town));
  float access = 1. - smoothstep(.8, 1.3 + .55 * pixel, .5 * size.y - abs(centre.y));
  vec3 yard = mix(trees, vec3(.23, .184, .115) * (.73 + .55 * gravel), .77 * smoothstep(.12, .53, lot.y));
  if (lot.w < .45 - .32 * crowd) yard = trees;
  yard = mix(yard, vec3(.245, .213, .141), access * smoothstep(.3, .9, town));
  yard = mix(field, yard, density);
  if (lot.w < .45 - .32 * crowd) return yard;

  // The eaves cast shade onto the yard opposite the sun. Some houses have
  // a smaller wing or a lean-to over the porch. Each roof has two pitches.
  vec2 p = centre + 5. * (lot.xy - .5);
  vec2 span = vec2(2.65, 4.1) + 2.9 * lot.zw;
  vec2 dir = fieldTurn * hSunMap;
  if (lot.y < .47) { p = p.yx; dir = dir.yx; }
  float aa = .35 + .36 * pixel;
  float roof = fieldBox(p, span, aa);
  vec2 porch = p - vec2(span.x, -1.);
  vec2 awning = vec2(2.45, 1.7 + 1.7 * lot.y);
  float annex = step(.48, lot.w) * fieldBox(porch, awning, aa);
  vec2 offset = dir * mix(4.2, .9, sun);
  float shadow = fieldBox(p + offset, span + .65, .6 + aa);
  shadow = max(shadow, step(.48, lot.w) * fieldBox(porch + offset, awning, .6 + aa));
  vec3 tin = mix(vec3(.29, .094, .056), vec3(.35, .37, .35), smoothstep(.08, .24, lot.x));
  if (lot.z > .86) tin *= vec3(.34, .57, .76);
  tin *= (.61 + .81 * lot.w) * (1. + .4 * sign(p.x) * dir.x);
  tin *= 1. + .16 * (1. - smoothstep(.08, .4 + aa, abs(p.x)));
  vec3 built = mix(yard * (1. - .69 * shadow), tin * .69, annex);
  built = mix(built, tin, roof);
  float recess = smoothstep(.035, .34, detail3D);
  built = mix(built, yard * (1. - .34 * shadow), recess);
  return mix(yard, built, smoothstep(.12, .21, crowd));
}

vec3 groundFields(vec2 m, float pixel, float n1, float n2, float worked, float high, float sun, float viewUp, inout vec3 emit) {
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
  // Houses congregate around the road. Smaller farms have the occasional
  // stand of trees and sheds beside a channel.
  detail *= ruralFill(m);
  if (detail > 0.) {
    vec3 nearest = nearestLane(m);
    float road = abs(nearest.x);
    float town = smoothstep(.52, .7, n1 + .16 * n2);
    if (road < 165. || length(bank) < 70.) {
      // Roofs beside the lane have the same metric grid as the 3D
      // houses. Leave the field boundary warp to isolated farm sheds.
      vec2 lotsAt = road < 165. ? catchment : lanes;
      float detail3D = road < 165. ? max(ruralDetail(m, hRuralEye), ruralDetail(m, hRuralFocus)) : 0.;
      vec3 homes = fieldVillage(lotsAt, pixel, sun, trees, tufts.w, nearest, town, crop, detail3D);
      crop = mix(crop, homes, detail * (1. - smoothstep(.15, .84, wild) * smoothstep(30., 80., road)));
    }
    if (hLights > 0. && road<92.) {
      vec2 towns = catchment / vec2(20.,23.);
      towns.x += .43 * mod(floor(towns.y),2.);
      vec4 lot = texelFetch(hGroundGrain,ivec2(floor(towns))&ivec2(255),0);
      vec2 off = (fract(towns)-.5)*vec2(20.,23.) + 5.*(lot.xy-.5);
      off.y -= 7.8;
      float porch = (1.-smoothstep(.85,4.7+pixel,length(off))) * step(.61,lot.w);
      float laneLight = .5+.5*cos(m.x*.107+m.y*.124);
      float edge = (1.-smoothstep(.25,7.+pixel,abs(road-3.4))) * pow(laneLight,4.);
      float inhabited=town*(1.-smoothstep(16.,91.,road))*(1.-smoothstep(490.,900.,high));
      emit += hLights*detail*inhabited*vec3(1.,.51,.17)*(.0078*porch+.0032*edge+.000138);
    }
    float shoulder = 1. - smoothstep(4., 8. + pixel, road);
    float way = 1. - smoothstep(2.5, 3.7 + .42 * pixel, road);
    float stripe = 1. - smoothstep(.05, .14 + .57 * pixel, abs(road - 2.7));
    vec3 tar = mix(vec3(.184, .174, .153), vec3(.36, .33, .27), .22 + .54 * fine);
    tar *= 1. + .45 * mulch + .47 * stripe * (1. - smoothstep(.1, 1., pixel));
    crop *= 1. - .43 * shoulder * detail;
    crop = mix(crop, tar, way * detail);
  }
  return crop;
}
`;

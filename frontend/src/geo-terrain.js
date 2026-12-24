// The flight mesh (geo-relief.js) stays fixed as the photographs and land cover
// (geo-tiles.js) sharpen. Stores without a baked mesh use the legacy tile grids.
//
// A vertex is a tile's own node, put on the picture's frame (world-frame.js) by a quadratic of its latitude and
// longitude, raised by the tile's height and lowered by the Earth's fall like everything else (earth-curve.js). The
// skirt round each tile hides the hair of difference between neighbours cut to different depths.
//
// What a pixel shows is the picture's own colour, broken up by what the land-cover map says grows or stands there,
// down to detail no survey holds: crowns, furrows, roofs, gravel. That detail changes brightness about the picture's
// mean and never its colour far off, so the country does not turn into another as the lens closes in.
//
// Hand-built places keep the ground they lay. The terrain is cut away inside each one's own rectangle, meets it at its
// level and takes its colour at the edge; how far a place's level is from the real one is spread over the country round it.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';
import {look} from './target-core.js';
import {rangeFragment} from './sensor-range.js';
import {toLocal, toGeo} from './world-frame.js';
import {landAt} from './region.js';
import {skyUniforms, skyGLSL} from './sky-model.js';
import {canopyUniform, CANOPY_SPAN} from './canopy-shade.js';
import {TILE} from './geo-worker.js';
import {drawRelief, reliefWidth} from './geo-relief.js';
import {PROFILE, stitchEdges} from './geo-seams.js';
import {createTileStore, sideOf, texelOf, heightIn, coverIn, TOP_DEPTH, WEST, SOUTH, M_DEGREE} from './geo-tiles.js';

const EARTH = 6371008.8, PADS = 16, MOST = 128, ROOM = 76, FALL = 24000, APRON = 1100;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------------------------------------ the tiles' shape
// A grid of n x n faces over the unit square with a skirt: [across, down, 1 on the skirt].
export function tileGrid(n) {
  const at = [], index = [], w = n + 1;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) at.push(i / n, j / n, 0);
  // (the diagonal every reader of the heights uses: heightIn)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; index.push(a, c, b, b, c, d); }
  const rim = [];
  for (let i = 0; i < n; i++) rim.push(i); for (let j = 0; j < n; j++) rim.push(j * w + n); for (let i = n; i > 0; i--) rim.push(n * w + i); for (let j = n; j > 0; j--) rim.push(j * w);
  const from = at.length / 3;
  for (const v of rim) at.push(at[3 * v], at[3 * v + 1], 1);
  for (let k = 0; k < rim.length; k++) { const q = (k + 1) % rim.length; index.push(rim[k], rim[q], from + k, rim[q], from + q, from + k); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index);
  return g;
}
// Where a tile's unit square falls in a frame: [x, z] = c0 + c1 u + c2 v + c3 uv + c4 u^2 + c5 v^2, u east, v south.
export function placeTile(frame, west, south, size, out = new Float32Array(12)) {
  const p = (u, v) => toLocal(frame, {lat: south + size * (1 - v), lon: west + size * u});
  const a = p(0, 0), m = p(.5, 0), b = p(1, 0), l = p(0, .5), c = p(0, 1), d = p(1, 1);
  for (const [k, q] of [[0, 'x'], [1, 'z']]) {
    const uu = 2 * (a[q] + b[q]) - 4 * m[q], vv = 2 * (a[q] + c[q]) - 4 * l[q];
    out[k] = a[q]; out[2 + k] = b[q] - a[q] - uu; out[4 + k] = c[q] - a[q] - vv; out[6 + k] = d[q] - b[q] - c[q] + a[q]; out[8 + k] = uu; out[10 + k] = vv;
  }
  return out;
}
export const onTile = (c, u, v) => ({x: c[0] + u * c[2] + v * c[4] + u * v * c[6] + u * u * c[8] + v * v * c[10], z: c[1] + u * c[3] + v * c[5] + u * v * c[7] + u * u * c[9] + v * v * c[11]});

// The height of a place's own ground at the point of its edge nearest to (x, z): `rim` runs round its rectangle from the
// north-west corner, eastward first, in RIM steps.
const RIM = 64;
export function rimAt({box: [x0, z0, x1, z1], rim}, x, z) {
  const f = Math.max(0, Math.min(1, (x - x0) / (x1 - x0))), g = Math.max(0, Math.min(1, (z - z0) / (z1 - z0)));
  const u = (z <= z0 ? f : x >= x1 ? 1 + g : z >= z1 ? 3 - f : 4 - g) * RIM / 4, k = Math.floor(u), a = u - k;
  return rim[k % RIM] * (1 - a) + rim[(k + 1) % RIM] * a;
}
export function rimPoint([x0, z0, x1, z1], k) { const t = k / RIM * 4, e = Math.floor(t), f = t - e; return e === 0 ? [x0 + f * (x1 - x0), z0] : e === 1 ? [x1, z0 + f * (z1 - z0)] : e === 2 ? [x1 - f * (x1 - x0), z1] : [x0, z1 - f * (z1 - z0)]; }

// How a hand-built place bends the ground round it. `pad` is {box, level, shift}: its rectangle, the height of its edge,
// and how much lower it stands than the survey has that ground.
// A place on a surveyed site (`cling`) lifts or lowers only ground that is nearly at its level: a sea cliff or a beach
// beside it keeps its own height, or its foot would hang above the water.
const cling = (to, h) => (1 - smooth(25, 60, Math.abs(to - h))) * smooth(.5, 5, h);
// A works yard (worksOf) is a rectangle turned to its quay: `turn` is its middle and the cosine and sine of its turn, and the
// distance is taken in its own metres.
export function padded(pads, x, z, h) {
  for (const p of pads) {
    const t = p.turn, half = p.half, u = t ? Math.abs((x - t[0]) * t[2] - (z - t[1]) * t[3]) - half[0] : 0, v = t ? Math.abs((x - t[0]) * t[3] + (z - t[1]) * t[2]) - half[1] : 0;
    const d = t ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : Math.hypot(Math.max(p.box[0] - x, 0, x - p.box[2]), Math.max(p.box[1] - z, 0, z - p.box[3]));
    if (d >= FALL) continue;
    const far = 1 - smooth(0, FALL, d);
    h += p.shift * far * far;
    const to = p.rim ? rimAt(p, x, z) : p.level;
    h += (to - h) * (1 - smooth(p.apron * .06, p.apron, d)) * (p.cling ? cling(to, h) : 1);
  }
  return Math.max(h, .5);
}

// ------------------------------------------------------------------------------------------------------ the shaders
const vertexPars = /* glsl */`
precision highp sampler2DArray;
attribute vec4 gA, gB, gC, gD;               // the tile's quadratic, then its slot, its side in metres, its skirt
attribute vec4 gMap;  // UV offset, scale, and section of a fixed flight patch
uniform highp sampler2D gRelief;
uniform sampler2DArray gHeight;
uniform highp sampler2D gProfile;
uniform vec4 gPadBox[${PADS}], gPadBend[${PADS}], gPadTurn[${PADS}]; // a place's rectangle; its level, its shift, the breadth of its verge
uniform vec4 gSight;                         // a point, and the cone about it the ground stays under: its slope and its height there
uniform highp sampler2D gRims;
varying vec3 wfWorld, gTile;
varying vec4 gBase;
varying vec2 gSlope;
varying float gHigh;
float gRim(int i, vec4 b, vec2 p) {
  vec2 f = clamp((p - b.xy) / (b.zw - b.xy), 0., 1.);
  float u = (p.y <= b.y ? f.x : p.x >= b.z ? 1. + f.y : p.y >= b.w ? 3. - f.x : 4. - f.y) * ${RIM / 4}.;
  int k = int(floor(u));
  return mix(texelFetch(gRims, ivec2(k % ${RIM}, i), 0).r, texelFetch(gRims, ivec2((k + 1) % ${RIM}, i), 0).r, fract(u));
}
vec2 gTurned(int i, vec2 p) { vec4 t = gPadTurn[i]; vec2 d = p - t.xy; return vec2(d.x * t.z - d.y * t.w, d.x * t.w + d.y * t.z); }
float gPad(vec2 at, float h) {
  for (int i = 0; i < ${PADS}; i++) {
    if (gPadBend[i].z <= 0.) break;
    vec4 b = gPadBox[i];
    vec2 p = gTurned(i, at);
    float d = length(max(max(b.xy - p, p - b.zw), 0.));
    if (d >= ${FALL}.) continue;
    float far = 1. - smoothstep(0., ${FALL}., d);
    h += gPadBend[i].y * far * far;
    float to = gPadBend[i].w > .5 && gPadBend[i].w < 1.5 ? gRim(i, b, p) : gPadBend[i].x;
    float hold = gPadBend[i].w > 1.5 ? (1. - smoothstep(25., 60., abs(to - h))) * smoothstep(.5, 5., h) : 1.;
    h += (to - h) * (1. - smoothstep(gPadBend[i].z * .06, gPadBend[i].z, d)) * hold;
  }
  return max(h, .5);
}
vec4 gSample(int start, ivec2 ij) {
  int k = start + ij.y*33 + ij.x;
  return floor(texelFetch(gRelief, ivec2(k % ${reliefWidth}, k / ${reliefWidth}), 0) * 255. + .5);
}
float gMetres(vec4 t) { return .25 * dot(t.rg, vec2(1.,256.)); }
vec3 gPlace() {
  vec2 q = position.xy;
  // A loaded parent may stand in for just one missing child. Keep the
  // original height samples, including the common edge and its skirt.
  bool fixedGrid = gD.w < 0.;
  int row = int(gD.w) / 16;
  float code = mod(gD.w, 16.);
  float quarter = mod(code, 8.);
  float count = code >= 8. ? 8. : quarter > .5 ? 16. : 32.;
  vec2 ij = floor(q * count + .5);
  if (fixedGrid) {
    float pieces = gMap.w < .5 ? 1. : gMap.w < 4.5 ? 2. : 4.;
    float part = max(0.,gMap.w - (pieces == 2. ? 1. : 5.));
    q = (position.xy + vec2(mod(part,pieces),floor(part/pieces))) / pieces;
  } else if (quarter > .5) {
    float part = quarter - 1.;
    q = floor(q * 16. + .5) / 32. + .5 * vec2(mod(part, 2.), floor(part / 2.));
  }
  vec2 at = gA.xy + q.x * gA.zw + q.y * gB.xy + q.x * q.y * gB.zw + q.x * q.x * gC.xy + q.y * q.y * gC.zw;
  float h;
  gBase = vec4(0.,0.,0.,-1.);
  gSlope = vec2(0.);
  if (fixedGrid) {
    int start = int(-gD.w - 1.) * 1089;
    ivec2 cell = ivec2(q * 32. + .5);
    vec4 t = gSample(start, cell);
    h = gMetres(t);
    float rgb = dot(t.ba, vec2(1.,256.));
    vec3 srgb = vec3(floor(rgb/2048.),mod(floor(rgb/32.),64.),mod(rgb,32.)) / vec3(31.,63.,31.);
    gBase = vec4(srgb * srgb, step(.125,h));
    ivec2 lo = max(cell-1,ivec2(0)), hi = min(cell+1,ivec2(32));
    gSlope = vec2(gMetres(gSample(start,ivec2(hi.x,cell.y))) - gMetres(gSample(start,ivec2(lo.x,cell.y))),
                  gMetres(gSample(start,ivec2(cell.x,hi.y))) - gMetres(gSample(start,ivec2(cell.x,lo.y))))
            * 32. / (vec2(hi-lo) * vec2(length(gA.zw),length(gB.xy)));
  } else {
    h = texelFetch(gHeight, ivec3(ivec2(q * ${TILE.H - 1}. + .5), int(gD.x + .5)), 0).r;
    if (ij.y == 0. || ij.y == count) {
      h = texelFetch(gProfile, ivec2(int(ij.x) + (ij.y == 0. ? 0 : ${TILE.H}), row), 0).r;
    } else if (ij.x == 0. || ij.x == count) {
      h = texelFetch(gProfile, ivec2(int(ij.y) + (ij.x == 0. ? ${2*TILE.H} : ${3*TILE.H}), row), 0).r;
    }
  }
  gHigh = h;
  h = gPad(at, h);
  if (gSight.z > 0.) h = min(h, gSight.w + gSight.z * distance(at, gSight.xy));
  gTile = vec3(fixedGrid ? gMap.xy + position.xy * gMap.z : q, gD.x);
  wfWorld = vec3(at.x, h, at.y);
  // Interior splits are for texture coordinates only. Never extrude an
  // extra skirt across the middle of a patch as its imagery resolves.
  float skirt = fixedGrid && min(q.x,q.y) > 0. && max(q.x,q.y) < 1. ? 0. : position.z;
  return vec3(at.x, h - skirt * gD.z, at.y);
}
`;
// What both passes read: where there is land. The sea's own surface shows through everywhere else.
const landPars = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray gCover;
uniform sampler2D gDetail;
uniform vec4 gRunway[4], gHalfWidth;
uniform vec4 gHole[${PADS}], gPadTurn[${PADS}];
uniform vec4 gPadBox[${PADS}];
uniform sampler2D gShore; uniform vec4 gShoreBox;   // the sea's own chart of the shore (world-ground.js): metres, land negative
varying vec3 wfWorld, gTile;
varying vec4 gBase;
varying vec2 gSlope;
varying float gHigh;
vec2 gCell(vec2 q, float n) { return (q * (n - 1.) + .5) / n; }
float gOffshore(vec2 p) { vec2 q = (p - gShoreBox.xy) / gShoreBox.zw; return gShoreBox.z <= 0. || max(abs(q.x - .5), abs(q.y - .5)) > .46 ? 1e4 : texture(gShore, q).r; }
// Whether the water here is a river or a creek: nowhere within 800 m is it 230 m from a shore. The sea's surf runs that far
// out from the shore of its chart, whose cells are 375 m, and would fill such water with foam.
bool gNarrow(vec2 p) {
  float widest = gOffshore(p);
  for (int i = 0; i < 8 && widest < 230.; i++) { float a = .7853982 * float(i); widest = max(widest, gOffshore(p + 800. * vec2(cos(a), sin(a)))); }
  return widest < 230.;
}
// (a place has the ground of its own rectangle, and off its open sides the sea: not the dry land beyond them, which it does not lay)
bool gGone(vec2 at) {
  // Cut at fragment precision in both the colour and the range passes.
  // A coarse triangle must never bury approach markings or pavement.
  for (int i = 0; i < 4; i++) {
    float halfWidth = gHalfWidth[i];
    if (halfWidth <= 0.) break;
    vec4 ends = gRunway[i];
    vec2 axis = ends.zw - ends.xy, d = at - ends.xy;
    float along = dot(d, axis) / dot(axis, axis);
    if (along >= 0. && along <= 1. && length(d - axis * along) <= halfWidth) return true;
  }
  for (int i = 0; i < ${PADS}; i++) {
    vec4 b = gHole[i], q = gPadBox[i], t = gPadTurn[i];
    if (b.z <= b.x) continue;
    vec2 d = at - t.xy, p = vec2(d.x * t.z - d.y * t.w, d.x * t.w + d.y * t.z);
    if (p.x <= b.x || p.y <= b.y || p.x >= b.z || p.y >= b.w) continue;
    // (a turned yard's hole is its own, all of it: worksOf)
    if (abs(t.x) + abs(t.y) > 0. || all(greaterThan(p, q.xy - 1.)) && all(lessThan(p, q.zw + 1.)) || gOffshore(at) > -64.) return true;
  }
  return false;
}
`;
const landHead = /* glsl */`
  vec2 wp = wfWorld.xz, gdx = dFdx(wp), gdy = dFdy(wp);
  float px = sqrt(min(dot(gdx, gdx), dot(gdy, gdy))), wide = max(length(gdx), length(gdy));
  // the cover map's cells are ten metres across: bend the way they are read, by less than a cell, and their corners go
  vec4 bendAt = texture(gDetail, wp / 137.);
  float cellM = gCellM;
  bool unpainted = gTile.z < -.5;
  vec3 gUv = vec3(gTile.xy, max(0.,floor(gTile.z + .5)));
  vec2 gWarp = (bendAt.rb - .5) * min(.9, 16. / cellM) / ${TILE.C}. * (1. - smoothstep(4., 16., px));
  vec4 cover = texture(gCover, gUv + vec3(gWarp, 0.));
  if (unpainted) cover = vec4(0.);
  // A low-resolution water texel cannot cut a hole through a ridge.
  if (gBase.a >= 0.) cover.a = gBase.a < .5 ? 1. : min(cover.a, .5);
  if (gGone(wp)) discard;
  // The sea is the water engine's and shows through the land's own gaps. Up a river or a creek too narrow for its chart it
  // draws none, and the water is this surface's.
  if (cover.a > .75) {
    if (gOffshore(wp) > -64. && !gNarrow(wp)) discard;
  }
`;
const surfacePars = /* glsl */`
uniform sampler2DArray gNormal, gColour, gWays;
uniform sampler2D wfCanopyMap;
uniform float wfSensor, gLights, gSnow;
uniform vec4 gEdge[${PADS}];
uniform vec3 gEdgeColour, gSky;
flat varying float gCellM;
vec3 gNorm; float gRough, gGloss;
uniform float wfHasSky;
${skyGLSL}
float gLum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
// the detail tile laid twice, turned and at sizes with no common measure, one or the other by a broad mask: no repeat
vec4 gGrain(vec2 p, float size, float which) {
  vec4 a = texture(gDetail, p / size), b = texture(gDetail, mat2(.7986, .6018, -.6018, .7986) * p / (size * 1.37) + .37);
  return mix(a, b, which);
}
`;
const surfaceBody = /* glsl */`
  vec3 toEye = normalize(cameraPosition - wfWorld);
  vec2 nodeAt = gCell(gTile.xy, ${TILE.N}.);
  vec4 slopeAt = texture(gNormal, vec3(nodeAt, gUv.z));
  vec2 slope = slopeAt.rg * 2. - 1.; slope = sign(slope) * slope * slope * 3.;
  if (gBase.a >= 0.) slope = gSlope;
  float hollow = unpainted ? 0. : slopeAt.b * 2. - 1., steep = length(slope);
  // the picture from orbit is seen through the whole of the air: take the blue of that away. geo-worker.js has drawn its
  // edges up steep, the edges of fields, tracks and river bars
  vec4 seen = texture(gColour, gUv + vec3((texture(gDetail, wp / 31.).rb - .5) * min(1., 7. / cellM) / ${TILE.C}. * (1. - smoothstep(1., 5., px)), 0.));
  vec3 broadly = texture(gColour, gUv, 3.).rgb;
  if (unpainted) { seen = vec4(gBase.rgb,0.); broadly = gBase.rgb; }
  vec3 col = max(seen.rgb + .35 * (seen.rgb - broadly) - vec3(.0015, .0075, .0125), seen.rgb * .3) * vec3(1.5, 1.26, 1.1);
  // (coral rock and river sand are pale, and no paler than that)
  { float pale = gLum(col); col *= mix(vec3(1.), vec3(.9, 1., 1.17), smoothstep(.12, .3, pale)) / (1. + 2.1 * max(0., pale - .17)); }
  float light = gLum(col), green = clamp((col.g - .5 * (col.r + col.b)) / max(light, .01) * 4., -1., 1.);
  // (leaves are olive under a sun and blue only through the air)
  col *= mix(vec3(1.), vec3(1.17, .98, .76), clamp(green * 1.4, 0., 1.));
  float wood = cover.r, crop = cover.g, town = cover.b, water = smoothstep(.2, .42, cover.a);
  float open = clamp(1. - wood - crop - town, 0., 1.), dry = 1. - water, plotted = clamp(crop + .6 * open, 0., 1.);
  // broad unevenness, three sizes of it, where the picture itself is too coarse to hold any
  float which = smoothstep(.42, .58, texture(gDetail, wp / 2900. + .21).g);
  vec4 g3 = gGrain(wp, 1730., which), g2 = gGrain(wp, 331., 1. - which), g1 = gGrain(wp, 88., which), g0 = gGrain(wp, 19., 1. - which);
  float coarse = smoothstep(18., 90., gCellM);
  col *= 1. + coarse * ((g3.g - .5) * .9 + (g2.r - .5) * .9) * (.5 + .5 * wood + .35 * crop);
  // where the picture is darker and greener than the ground about it there are trees, whatever the cover map calls it
  float grove = smoothstep(.2, .48, 1. - gLum(seen.rgb) / max(gLum(broadly), .004)) * smoothstep(-.1, .3, green) * (open + crop + .5 * town) * dry * (1. - coarse);
  // ---- forest: crowns from canopy-shade.js, standing up toward the eye, shaded by their neighbours and dark between
  float treed = smoothstep(.22, .55, wood), stand = 1., tallest = 0.; vec2 lean = vec2(0.);
  float crowns = 1. - smoothstep(7., 22., px);
  vec2 sunward = vec2(0.);
  #if NUM_DIR_LIGHTS > 0
  { vec3 l = (vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz; sunward = clamp(l.xz / max(l.y, .2), -2.2, 2.2); }
  #endif
  if (max(wood, grove) > .04 && crowns > 0.) {
    // (one laying of the tile or another, turned, by a mask cut fine enough that the joint runs between crowns)
    bool other = g1.g + .3 * (g0.r - .5) > .5;
    mat2 turn = other ? mat2(1.016, .762, -.762, 1.016) : mat2(1.); const float span = ${CANOPY_SPAN}.;
    vec2 at = turn * wp / span + (other ? .37 : 0.), ax = turn * gdx / span, ay = turn * gdy / span, up = turn * toEye.xz / max(toEye.y, .3) / span;
    // (seen from the side a crown hides the gap behind it: the reading climbs toward the eye by the height it finds)
    ax *= .75; ay *= .75;
    at += up * 5. * (textureGrad(wfCanopyMap, at, ax * 3. + .012, ay * 3.).r - .55);
    vec4 c = textureGrad(wfCanopyMap, at, ax, ay);
    // (where a crown is no wider than a sample or two, clumps of crowns stand in for it, so a far wood keeps its grain)
    float far = smoothstep(.9, 3., px); c = mix(c, textureGrad(wfCanopyMap, at / 3.3, ax * 1.2, ay * 1.2), .6 * far);
    float next = textureGrad(wfCanopyMap, at + turn * sunward * 2.6 / span, ax, ay).r, open0 = mix(.5, 1., smoothstep(.08, .55, toEye.y));
    lean = transpose(turn) * (c.gb - .5) * 2.; tallest = c.r;
    treed = max(smoothstep(.3, .5, wood + .4 * (c.r - .6) * crowns), .9 * smoothstep(.35, .6, grove + .5 * (c.r - .6) * crowns));
    float lit = clamp(.98 + (c.r - .62) * mix(1.1, 2.1, far), .52, 1.7) * (1. - .34 * open0 * crowns * smoothstep(.06, .38, next - c.r));
    stand = mix(1., lit * 1.04, open0 * crowns);
    vec3 leaf = mix(vec3(.80, .92, .84), vec3(1.2, 1.1, .96), smoothstep(.1, .95, c.a + .4 * (g1.r - .5)));
    col = mix(col, col * stand * mix(vec3(1.), leaf, crowns) * (1. + .5 * (g2.r - .5) + .45 * (g1.r - .5) * smoothstep(.4, 2., px)), treed);
  }
  // ---- worked ground: every plot in the picture is worked along its own edges, and grass stands on the bund between two
  float near = 1. - smoothstep(.5, 2.4, px), field = plotted * (1. - treed) * dry * (1. - town);
  float bund = seen.a * (1. - smoothstep(3., 11., px)) * field * (1. - smoothstep(10., 14., gCellM));
  float furrow = 0.; vec2 across = vec2(1., 0.);
  if (field > .02 && px < 9. && gCellM < 12.) {
    float way = (floor(texelFetch(gNormal, ivec3(ivec2(gTile.xy * ${TILE.N - 1}. + .5), int(gUv.z)), 0).a * 24.) + .5) / 24. * 3.14159265;
    vec2 d = vec2(cos(way), sin(way)); across = vec2(-d.y, d.x); mat2 lay = mat2(across.x, d.x, across.y, d.y);
    vec2 q = lay * wp, qx = lay * gdx, qy = lay * gdy;
    // the passes of a plough or a harvester, and closer the rows themselves
    float passes = textureGrad(gDetail, q / vec2(37., 700.), qx / vec2(37., 700.), qy / vec2(37., 700.)).r - .5, row = textureGrad(gDetail, q / vec2(9.5, 160.) + .3, qx / vec2(9.5, 160.), qy / vec2(9.5, 160.)).r - .5;
    furrow = crop * (.42 * passes * (1. - smoothstep(4., 9., px)) + .5 * row * (1. - smoothstep(.8, 3., px)));
  }
  col *= 1. + furrow + field * (.34 * (g1.r - .5) * (1. - smoothstep(6., 24., px)) + .26 * (g2.r - .5) + .2 * (g0.b - .5) * near);
  col = mix(col, mix(broadly * vec3(.95, .95, .62), col, .25), bund * (.35 + .5 * g1.b));
  // ---- grass, scrub and bare earth: tufts, tracks and stones
  float grit = (g0.b - .5) * near + .8 * (g0.r - .5) * (1. - smoothstep(1., 6., px)) + .5 * (g1.r - .5) * (1. - smoothstep(5., 30., px));
  col *= 1. + open * .5 * grit;
  // ---- steep ground sheds its soil
  float rock = smoothstep(.75, 1.5, steep + .5 * (g2.r - .5) + .3 * (g1.r - .5)) * dry * (1. - .8 * treed) * (1. - smoothstep(-.05, .3, green));
  col = mix(col, mix(vec3(.12, .105, .085), vec3(.27, .245, .205), g1.r) * (.75 + .5 * g0.b), rock * .6);
  // ---- built-up ground: roofs, yards and the shade between them, as fine as the lens can part them
  vec4 ways = unpainted ? vec4(0.) : texture(gWays, gUv);
  float roofs = ways.a, blocks = 1. - smoothstep(2.5, 8., max(px, .3 * wide));
  vec2 lot = mat2(.94, .342, -.342, .94) * (wp + 9. * (g2.rb - .5)) / vec2(13., 10.);
  vec4 plot = texelFetch(gDetail, ivec2(mod(floor(lot), 512.)), 0); vec2 inLot = abs(fract(lot) - .5);
  float roofEdge = 1. - smoothstep(.36, .44 + .06 * px, max(inLot.x, inLot.y));
  vec3 sheet = plot.a < .3 ? vec3(.30, .29, .275) : plot.a < .5 ? vec3(.21, .105, .075) : plot.a < .6 ? vec3(.12, .165, .21) : vec3(.44, .43, .41);
  vec3 yard = mix(vec3(.10, .105, .055), vec3(.21, .185, .14), g1.r);
  vec3 fabric = mix(yard, sheet * (.7 + .6 * plot.b), roofEdge * step(.3, plot.r + .25 * town));
  fabric *= mix(1., clamp(light / .13, .55, 1.6), .7);
  col = mix(col, fabric, town * blocks * dry * .8 * (1. - .7 * near));
  // where the real roofs stand up the ground between them is yards; from farther off they lift the picture's own grey
  col = mix(col, mix(col, yard, .5), town * near * .6);
  col = mix(col, mix(vec3(.235, .22, .20), vec3(.38, .36, .33), g2.r), clamp(roofs * 1.1, 0., .8) * smoothstep(2., 9., px) * dry * .5);
  // ---- roads, and the paving of airfields that no hand-built scene lays
  float toM = gCellM * ${(4 / 127 * 255).toFixed(4)};                     // a distance code's whole range, metres
  float roadOff = (ways.r - .50196) * toM, padOff = (ways.b - .50196) * toM, soft = max(.35, .6 * wide);
  float thin = min(1., 9. / gCellM) * (1. - smoothstep(.5, 2.4, px / max(4., gCellM))) * (1. - smoothstep(16., 40., px));
  float road = ways.r > .02 ? smoothstep(-soft, soft, roadOff) * thin * dry : 0.;
  float asphalt = smoothstep(.45, .7, ways.g);
  // (a road the picture is fine enough to show keeps the tone it has there: pale concrete, dark asphalt or earth)
  vec3 lane = mix(vec3(.34, .29, .22), vec3(.25, .245, .235), asphalt) * mix(1., clamp(light / .15, .65, 1.25), .6) * (.86 + .2 * g1.r + .16 * (g0.b - .5));
  float verge = ways.r > .02 ? smoothstep(-soft - 4., -soft, roadOff) * thin * dry : 0.;
  col = mix(col, col * .6 + vec3(.07, .064, .045), verge * .5 * (1. - town));
  // (the picture's own road may lie a few metres off the map's: its paleness is taken back into the verge)
  col = mix(col, min(col, broadly * vec3(1.35, 1.2, .95)), (ways.r > .02 ? smoothstep(-15., -7., roadOff) * thin : 0.) * .85 * (1. - town));
  col = mix(col, lane, road);
  // (an airfield built by hand has its own paving, laid where its scene stands: the survey's is not drawn beside it)
  float yielding = 0.;
  for (int i = 0; i < ${PADS}; i++) { vec4 b = gEdge[i]; if (b.z <= b.x) continue; yielding = max(yielding, 1. - smoothstep(120., 500., length(max(max(b.xy - wp, wp - b.zw), 0.)))); }
  float pad = ways.b > .02 ? smoothstep(-soft, soft, padOff) * (1. - yielding) : 0.;
  col = mix(col, vec3(.235, .23, .215) * (.78 + .34 * g2.r + .16 * (g1.r - .5)), pad);
  // ---- fresh water keeps the colour the survey saw and takes the sky at a low look; its bank is mud and wet sand
  float bank = smoothstep(.06, .2, cover.a) * (1. - water);
  col = mix(col, mix(col * vec3(.72, .7, .66), vec3(.19, .165, .125) * (.8 + .4 * g1.r), .35 * (1. - wood)), bank * .7);
  // the shore of the sea: sand to the swash, wet at its edge; where the cover map has trees to the water, mangrove
  float wash = smoothstep(.4, .74, cover.a) * (1. - smoothstep(4., 9., gHigh));
  vec3 sand = mix(vec3(.40, .355, .27), vec3(.55, .50, .40), g1.r);
  float sandy = smoothstep(-.05, .3, -green + .15) * (1. - wood);
  col = mix(col, sand, wash * sandy * .7 * (1. - smoothstep(12., 40., px)));
  col *= 1. - .3 * smoothstep(.62, .74, cover.a) * (1. - smoothstep(1., 8., px));
  // hollows hold their shade
  col *= 1. + .42 * clamp(hollow, -.8, .5) * dry;
  // ---- the edge of a hand-built place: its colour comes out to meet the country, raggedly
  float meet = 0.;
  for (int i = 0; i < ${PADS}; i++) { vec4 b = gEdge[i]; if (b.z <= b.x) continue; float d = length(max(max(b.xy - wp, wp - b.zw), 0.)) + 520. * (g3.g - .5) + 260. * (g2.g - .5); meet = max(meet, 1. - smoothstep(20., 620., d)); }
  col = mix(col, gEdgeColour * (.6 + .7 * mix(.45, tallest, crowns * step(.001, tallest))), meet * .75 * dry * (1. - road));
  // how the surface leans: the relief, and close to it the crowns and the soil
  vec2 lumps = treed * crowns * 1.1 * lean + dry * (1. - treed) * (near * .24 * (g0.rb - .5) + (.12 + .5 * smoothstep(.1, .5, steep)) * (1. - smoothstep(8., 40., px)) * (g1.rb - .5) + across * furrow * .5 * near);
  vec2 tilt = slope * .92 + lumps * (1. - road) * (1. - pad);
  gNorm = normalize(vec3(-tilt.x, 1., -tilt.y));
  // standing water: rivers and lakes, and the paddies the picture shows flooded
  float flooded = crop * (1. - treed) * (1. - smoothstep(.055, .09, light)) * (1. - smoothstep(1.08, 1.3, seen.g / max(seen.b, .002)));
  gGloss = water;
  if (wfSensor < .5) {
    // Keep farm boundaries tied to the survey. Exposed soil warms at
    // harvest, while drainage strips and uncropped margins stay cool.
    // The width of the filter grows with the footprint of a pixel.
    float fieldMask=field*(1.-road)*(1.-pad)*(1.-smoothstep(.09,.37,steep));
    float verdure=smoothstep(.06,.73,green+.35*(g2.g-.5));
    vec3 cropTone=mix(vec3(1.075,.996,.88),vec3(.86,1.07,.89),verdure);
    float hedge=bund*(1.-smoothstep(4.,17.,wide));
    col*=mix(vec3(1.),cropTone,fieldMask);
    col*=1.-.43*hedge*(.68+.62*g1.g)*(1.-road)*(1.-pad);
    // Work the existing roof coverage into the ground as contact shade
    // at village scale. This survives when windows are below one pixel.
    float footing=clamp(roofs*3.,0.,1.)*dry*(1.-road)*(1.-pad);
    col*=1.-.33*footing*(1.-smoothstep(4.,15.,px));
    // Partly wooded hills keep the cooler neighbouring leaf shade in
    // hollows and warmer weathered grass on exposed shoulders.
    float hill=clamp(.62*steep+.33*treed,0.,1.)*dry*(1.-road)*(1.-pad);
    float shelter=clamp(.5-.8*hollow+.66*(g3.r-.5)+.5*(g2.g-.5),0.,1.);
    col*=mix(vec3(1.),mix(vec3(1.10,1.05,.94),vec3(.64,.78,.8),shelter),hill);
    diffuseColor.rgb = col;
    float wetness = max(water, .7 * flooded);
    if (wetness > .01) {
      vec2 ripple = (.05 * (g0.rb - .5) * (1. - smoothstep(.6, 4., px)) + .03 * (g1.rb - .5) * (1. - smoothstep(3., 16., px))) * (1. - .6 * flooded);
      vec3 facet = normalize(vec3(-ripple.x, 1., -ripple.y)), bounce = reflect(-toEye, facet); bounce.y = abs(bounce.y);
      float mirror = .02 + .98 * pow(1. - clamp(dot(facet, toEye), .03, 1.), 5.), rough = .012 + .03 * smoothstep(1., 12., px);
      vec3 heaven = wfHasSky > .5 ? wfSkyBlur(normalize(bounce + vec3(0., .04, 0.)), .16) : gSky;
      vec3 halfWay = normalize(wfSunWay + toEye); vec2 need = -halfWay.xz / max(halfWay.y, .05) - ripple;
      vec3 shine = heaven * mirror + wfSunLight * (.02 + .98 * pow(1. - clamp(dot(toEye, halfWay), 0., 1.), 5.)) * min(exp(-dot(need, need) / rough) / (3.1416 * rough) * .06 / max(toEye.y, .08), 4.);
      // A river sees the sky through ripples, interrupted by reflected
      // bank vegetation. A broad solar reflection should retain detail
      // without turning every channel into a white strip.
      float shelterWater=clamp(.9*bank+.42*wood+.22*flooded,0.,1.);
      float chop=clamp(.65*(g2.r-.5)+.56*(g1.g-.5),-.33,.33);
      shine*=max(.12,1.+chop-.78*shelterWater);
      shine/=1.+.75*gLum(shine);
      vec3 bed=mix(vec3(.048,.082,.079),vec3(.128,.113,.078),clamp(g2.g+bank-.14,0.,1.));
      vec3 channel=mix(col*vec3(.55,.78,.73),bed,.53);
      gNorm = mix(gNorm, facet, wetness);
      diffuseColor.rgb = mix(col, channel, water) * (1. - mirror * wetness);
      totalEmissiveRadiance += shine * wetness;
    }
    // lamps along the streets, a village at a time
    if (gLights > 0.) {
      float block = texture(gDetail, wp / 1500. + .4).g, spots = smoothstep(.82, .93, texture(gDetail, wp / 61.).b) * (1. - smoothstep(3., 14., px));
      float lamp = max(town, roofs * 1.4) * mix(.16, 1.4 * spots, 1. - smoothstep(3., 12., px)) + road * asphalt * .3 * step(.5, texture(gDetail, wp / 97.).b);
      totalEmissiveRadiance += gLights * lamp * (.35 + 1.1 * block) * .5 * mix(vec3(1., .62, .27), vec3(1., .9, .72), plot.a);
    }
  } else if (wfSensor < 1.5) {
    // to a radar: towns bright, crowns rough and grey, fields by their crop, smooth ground and water dark
    float back = .3 * wood * (.72 + .62 * mix(.45, tallest, crowns * step(.001, tallest))) + crop * (.14 + .19 * smoothstep(.03, .16, light) + .12 * (g2.g - .5)) + open * (.17 + .09 * g2.g) + town * (.62 + .36 * mix(.5, plot.a, blocks));
    back = mix(back, .95, roofs * .7); back = mix(back, .5, rock * .7);
    back = mix(back, .1, max(road, pad) * .9); back = mix(back, .035, water);
    diffuseColor.rgb = vec3(pow(clamp(back, 0., 1.), 1.6) * (.86 + .28 * g1.r));
  } else {
    // to a thermal camera: water even and cool, crowns near the air's own warmth, earth and roofs warm
    float warm = .5 * wood * (.94 + .1 * mix(.45, tallest, crowns * step(.001, tallest))) + crop * (.55 + .28 * (light - .08) - .06 * green) + open * (.6 + .3 * (light - .1)) + town * (.66 + .1 * (plot.a - .5) * blocks);
    warm = mix(warm, .72, roofs * .5); warm = mix(warm, .69, max(road * asphalt, pad)); warm = mix(warm, .43, water);
    diffuseColor.rgb = vec3(.08 + .8 * clamp(warm + .03 * (g2.g - .5), 0., 1.));
  }
`;

function terrainMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .96, metalness: 0});
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms, skyUniforms, {wfHasSky: {get value() { return skyUniforms.wfSkyMap.value ? 1 : 0; }, set value(v) {}}});
    shader.vertexShader = vertexPars + 'flat varying float gCellM;\n' + shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <begin_vertex>', 'gCellM = gD.y; vec3 transformed = gPlace();');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + landPars + surfacePars)
      .replace('#include <color_fragment>', landHead + surfaceBody)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.96, .7, gGloss * step(wfSensor, .5));')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gNorm, 0.)).xyz);');
  };
  m.customProgramCacheKey = () => 'wf-geo-terrain';
  return m;
}
// The same surface in the pass that says how far off everything stands: the terrain is a thing like any other.
function rangeMaterial(uniforms) {
  const m = new THREE.ShaderMaterial({uniforms: {...uniforms, wfCurve: {value: CURVE}}, toneMapped: false,
    vertexShader: '#include <common>\n' + vertexPars + 'flat varying float gCellM;\nvarying vec3 vEyePoint;\nvoid main() { gCellM = gD.y; vec3 transformed = gPlace();\n#include <project_vertex>\nvEyePoint = mvPosition.xyz; }',
    fragmentShader: '#include <common>\n' + landPars + 'flat varying float gCellM;\nvarying vec3 vEyePoint;\nvoid main() {\n' + landHead + rangeFragment + '\n}'});
  m.allowOverride = false;
  return m;
}

// ------------------------------------------------------------------------------------------------------ the engine
export function createGeoTerrain(store = createTileStore()) {
  const uniforms = {gRelief: {value: null}, gHeight: {value: store.textures.height}, gNormal: {value: store.textures.normal}, gColour: {value: store.textures.colour}, gCover: {value: store.textures.cover}, gWays: {value: store.textures.ways},
    gDetail: {value: store.grit}, wfCanopyMap: canopyUniform(), wfSensor: look.sensor, gLights: {value: 0}, gSnow: {value: 0}, gShore: {value: null}, gShoreBox: {value: new THREE.Vector4()}, gSky: {value: new THREE.Color(.3, .38, .5)}, gSight: {value: new THREE.Vector4()},
    gRunway: {value: Array.from({length: 4}, () => new THREE.Vector4())}, gHalfWidth: {value: new THREE.Vector4(0, 0, 0, 0)},
    gPadBox: {value: Array.from({length: PADS}, () => new THREE.Vector4())}, gPadBend: {value: Array.from({length: PADS}, () => new THREE.Vector4())}, gPadTurn: {value: Array.from({length: PADS}, () => new THREE.Vector4(0, 0, 1, 0))}, gHole: {value: Array.from({length: PADS}, () => new THREE.Vector4(1, 1, -1, -1))},
    gEdge: {value: Array.from({length: PADS}, () => new THREE.Vector4(1, 1, -1, -1))}, gEdgeColour: {value: new THREE.Color(0x68735a)}, gRims: {value: null}};
  const rims = new THREE.DataTexture(new Float32Array(RIM * PADS), RIM, PADS, THREE.RedFormat, THREE.FloatType); rims.needsUpdate = true; uniforms.gRims.value = rims;
  const profiles = new THREE.DataTexture(new Float32Array(PROFILE * MOST), PROFILE, MOST, THREE.RedFormat, THREE.FloatType);
  uniforms.gProfile = {value: profiles};
  const flatness = [], previous = [], codes = [];
  const paint = terrainMaterial(uniforms), range = rangeMaterial(uniforms), group = new THREE.Group();
  group.name = 'surveyed land';
  // Two cuts of the same tile: the fine one, and a quarter as fine for ground flat enough not to need it.
  const cuts = [TILE.H - 1, (TILE.H - 1) / 4].map(n => {
    const g = tileGrid(n), data = new THREE.InstancedInterleavedBuffer(new Float32Array(MOST * 16), 16, 1);
    data.setUsage(THREE.DynamicDrawUsage);
    ['gA', 'gB', 'gC', 'gD'].forEach((name, i) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(data, 4, 4 * i)));
    g.instanceCount = 0;
    const mesh = new THREE.Mesh(g, paint); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'surveyed land'; mesh.renderOrder = 1;
    group.add(mesh);
    return {mesh, data, g};
  });
  // Allocate additional instance batches only for views that need them.
  // The surface cache limit must never drop geometry from the frame.
  const batches = [[], [], []], BATCH = 256, stride = 20;
  let patches = 0;
  function makeBatch(n) {
    const g = tileGrid(n), data = new THREE.InstancedInterleavedBuffer(new Float32Array(BATCH * stride), stride, 1);
    data.setUsage(THREE.DynamicDrawUsage);
    ['gA','gB','gC','gD','gMap'].forEach((name,i) => g.setAttribute(name,new THREE.InterleavedBufferAttribute(data,4,4*i)));
    const mesh = new THREE.Mesh(g, paint);
    mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 1; mesh.name = 'flight terrain';
    group.add(mesh);
    return {g,mesh,data};
  }
  function fixedPicture() {
    uniforms.gRelief.value = store.relief.texture;
    for (const cut of cuts) cut.mesh.visible = false;
    const counts = [0,0,0];
    patches = drawRelief(store.relief, store.nodes, seen, (p, photo, piece, x, y, size) => {
      const k = piece === 0 ? 0 : piece <= 4 ? 1 : 2, i = counts[k]++;
      const batch = batches[k][Math.floor(i/BATCH)] ??= makeBatch(32 >> k);
      const a = batch.data.array, o = (i % BATCH)*stride;
      a.set(placed(p).at, o);
      a[o+12] = photo?.slot ?? -1;
      a[o+13] = photo ? texelOf(photo.z) : p.size * M_DEGREE / 32;
      a[o+14] = Math.max(6,p.size * M_DEGREE * .012);
      a[o+15] = -1-p.id;
      const scale = photo ? p.size / photo.size : 1;
      a[o+16] = photo ? (p.x + x)*scale - photo.x : 0;
      a[o+17] = photo ? photo.y+1 - (p.y+1-y)*scale : 0;
      a[o+18] = scale*size;
      a[o+19] = piece;
    });
    batches.forEach((list,k) => list.forEach(({mesh,g,data},j) => {
      g.instanceCount = Math.min(BATCH,Math.max(0,counts[k]-BATCH*j));
      mesh.visible = g.instanceCount > 0;
      if (mesh.visible) { data.clearUpdateRanges(); data.addUpdateRange(0,stride*g.instanceCount); data.needsUpdate = true; }
    }));
  }
  const laid = [];
  let frame = null, pads = [], ready = false, chosen = [], viewed = null, leaves = 0;
  const planes = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere(), eye = new THREE.Vector3();

  // A pad can bend hills up to 24 km away. Its centre may leave the tile cache
  // while those hills are still in view. Keep the best height, never the tile.
  const anchors = new WeakMap();
  function padShift(p) {
    if (p.cling) return 0;
    const x = (p.box[0] + p.box[2]) / 2, z = (p.box[1] + p.box[3]) / 2;
    if (store.relief) return p.level - surveyed(x,z);
    let a = anchors.get(p);
    if (!a || a.frame !== frame.id || a.x !== x || a.z !== z || a.index !== store.index) {
      a = {frame: frame.id, x, z, index: store.index, depth: -1, height: null, version: -1};
      anchors.set(p, a);
    }
    if (a.version !== store.version) {
      a.version = store.version;
      const g = toGeo(frame, x, z), n = store.under(g.lat, g.lon);
      if (n && n.z >= a.depth) {
        const h = heightIn(n, g.lat, g.lon);
        if (Number.isFinite(h)) { a.depth = n.z; a.height = Math.max(0, h); }
      }
    }
    return a.height == null ? 0 : p.level - a.height;
  }

  function placed(n) {
    if (n.place?.frame !== frame.id) {
      const at = placeTile(frame, n.west, n.south, n.size, n.place?.at), mid = onTile(at, .5, .5), a = onTile(at, 0, 0), d = onTile(at, 1, 1), b = onTile(at, 1, 0), c = onTile(at, 0, 1);
      n.place = {frame: frame.id, at, x: mid.x, z: mid.z, reach: Math.max(Math.hypot(a.x - mid.x, a.z - mid.z), Math.hypot(b.x - mid.x, b.z - mid.z), Math.hypot(c.x - mid.x, c.z - mid.z), Math.hypot(d.x - mid.x, d.z - mid.z)),
        x0: Math.min(a.x, c.x), x1: Math.max(b.x, d.x), z0: Math.min(a.z, b.z), z1: Math.max(c.z, d.z)};
    }
    return n.place;
  }
  const curve = new THREE.Vector3();
  function seen(n) {
    const p = placed(n), high = Math.max(1, n.high), dx = p.x - curve.x, dz = p.z - curve.y, sunk = curve.z * (dx * dx + dz * dz);
    ball.center.set(p.x, high / 2 - sunk, p.z); ball.radius = Math.hypot(p.reach, high / 2 + 60 + curve.z * p.reach * (2 * Math.hypot(dx, dz) + p.reach));
    if (viewed.horizon && Math.hypot(p.x - eye.x, p.z - eye.z) - p.reach > viewed.horizon + Math.sqrt(2 * EARTH * high)) return false;
    return planes.intersectsSphere(ball);
  }
  const from = n => { const p = placed(n), dx = Math.max(p.x0 - eye.x, 0, eye.x - p.x1), dz = Math.max(p.z0 - eye.z, 0, eye.z - p.z1), up = Math.max(0, eye.y - (n.known ? n.high : 0)); return Math.sqrt(dx * dx + dz * dz + up * up); };
  // Whether the region's own coast has land in a square of the world.
  const unmapped = n => n.unmapped ??= (() => { for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (landAt(n.south + (j + .5) / 16 * n.size, n.west + (i + .5) / 16 * n.size)) return true; return false; })();
  const quadrants = [];
  // Keep the detailed quadrants already visible while a neighbouring
  // quadrant streams in. Falling all the way back to a single ancestor
  // used to replace an entire mountain range on every small pan.
  function choose(sharp) {
    chosen = []; let whole = true;
    const wants = []; leaves = 0;
    const draw = (n, part = 0) => {
      if (n.sea < 1) { quadrants[chosen.length] = part; chosen.push(n); }
    };
    const visit = n => {
      if (n.depth < 0 || !seen(n)) return true;
      const far = from(n), here = n.state === 'ready', mark = chosen.length;
      if (n.z < n.depth && texelOf(n.z) > sharp * Math.max(far * viewed.angle, viewed.pixel)) {
        let mask = 0;
        const children = store.childrenOf(n);
        for (let i = 0; i < 4; i++) {
          const k = children[i];
          if (!k.known) { k.high = n.high; k.known = n.known; }
          if (!visit(k)) mask |= 1 << i;
        }
        if (!mask) return true;
        if (here) {
          if (chosen.length === mark && mask === 15) draw(n);
          else for (let i = 0; i < 4; i++) if (mask & (1 << i)) draw(n, i + 1);
          return true;
        }
        chosen.length = mark;
      } else leaves++;
      if (!here) { if (n.z !== TOP_DEPTH) wants.push([n, n.z * 1e7 + far]); return false; }
      draw(n);
      return true;
    };
    const s = sideOf(TOP_DEPTH), span = viewed.reach / M_DEGREE, at = toGeo(frame, eye.x, eye.z), wide = span / Math.max(.3, Math.cos(at.lat * Math.PI / 180));
    for (let y = Math.floor((at.lat - span - SOUTH) / s); y <= Math.floor((at.lat + span - SOUTH) / s); y++) for (let x = Math.floor((at.lon - wide - WEST) / s); x <= Math.floor((at.lon + wide - WEST) / s); x++) {
      const root = store.node(TOP_DEPTH, x, y);
      // Warm the surrounding horizon before it rotates into the lens.
      // A missing root otherwise switches every visible tile to fallback.
      if (root.depth >= 0 && root.state === 'none' &&
          (seen(root) || from(root) < Math.min(viewed.reach, (viewed.horizon || 0) + 235000))) {
        wants.push([root, (seen(root) ? 2e7 : 2.9e7) + from(root)]);
      }
      // With permanent relief the visit only schedules surface detail.
      if (store.relief) { visit(root); continue; }
      // (land the survey has no file for at all: the region's own country must draw this picture)
      if (root.depth < 0 && seen(root) && unmapped(root)) whole = false;
      else if (!visit(root) && unmapped(root)) whole = false;      // (a square of open sea is not waited for)
    }
    return {whole, wants};
  }

  // Bring the land to a picture. `camera` is placed and its matrices are up to date; `size` the picture's height in
  // samples; `places` the hand-built scenes standing in it (padsOf); `curved` whether the world falls with the Earth.
  // Returns whether the survey covers this picture: if not, the caller draws the region's own country as before.
  function update({frame: now, camera, height, places = [], curved = null, pixel = 0, horizon = 0, reach = 6e5, sight = null, lights = 0, edge = null, daylight = 1}) {
    store.open();
    if (store.state !== 'open') return ready = false;
    frame = now; store.tick();
    curve.set(curved ? curved.x : 0, curved ? curved.z : 0, curved ? 1 / (2 * EARTH) : 0);
    eye.copy(camera.position);
    planes.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    viewed = {angle: 2 / (camera.projectionMatrix.elements[5] * height), pixel, horizon, reach};
    let sharp = 1.7, found = choose(sharp);
    // (a picture that wants more tiles than there is room for is drawn a little coarser, all over)
    for (let i = 0; i < 8 && leaves > ROOM; i++) found = choose(sharp *= 1.3);
    // Protect the actual picture, never the speculative visits made
    // while sizing it. Keep a coarse safety net even after zooming in.
    for (const n of chosen) n.used = store.clock;
    found.wants.sort((a, b) => a[1] - b[1]);
    for (const [n] of found.wants) store.want(n);
    ready = !!store.relief || found.whole;
    pads = places;
    uniforms.gDetail.value = store.grit;
    uniforms.gLights.value = lights;
    uniforms.gSky.value.setRGB(.34, .43, .56).multiplyScalar(daylight);
    // A free camera used to carve a travelling cone out of the mountain
    // below it. Keep only the line-of-sight adjustment for a cued subject.
    if (sight && !(curved && store.relief)) uniforms.gSight.value.set(sight.x, sight.z, sight.slope, sight.height); else uniforms.gSight.value.set(0, 0, 0, 0);
    if (edge) uniforms.gEdgeColour.value.copy(edge);
    for (let i = 0; i < PADS; i++) {
      const p = pads[i];
      if (!p) { uniforms.gPadBend.value[i].set(0, 0, 0, 0); uniforms.gHole.value[i].set(1, 1, -1, -1); uniforms.gEdge.value[i].set(1, 1, -1, -1); continue; }
      if (!p.turn) p.shift = padShift(p);
      uniforms.gPadBox.value[i].fromArray(p.turn ? [-p.half[0], -p.half[1], p.half[0], p.half[1]] : p.box); uniforms.gPadTurn.value[i].fromArray(p.turn || [0, 0, 1, 0]); uniforms.gPadBend.value[i].set(p.level, p.shift, p.apron, p.rim ? 1 : p.cling ? 2 : 0);
      if (p.rim && laid[i] !== p) { rims.image.data.set(p.rim, i * RIM); rims.needsUpdate = true; }
      laid[i] = p;
      uniforms.gHole.value[i].fromArray(p.hole || [1, 1, -1, -1]); uniforms.gEdge.value[i].fromArray(p.turn ? [1, 1, -1, -1] : p.hole || p.box);
    }
    let strip = 0;
    uniforms.gHalfWidth.value.set(0, 0, 0, 0);
    for (const p of pads) if (p.runways) for (const r of p.runways) {
      if (strip >= uniforms.gRunway.value.length) break;
      uniforms.gRunway.value[strip].fromArray(r.ends);
      uniforms.gHalfWidth.value.setComponent(strip++, r.width / 2);
    }
    if (store.relief) { fixedPicture(); return ready; }
    const counts = [0, 0];
    let rebuild = previous.length !== chosen.length;
    previous.length = chosen.length;
    for (let i = 0; i < chosen.length; i++) {
      const n = chosen[i];
      const flat = n.rough < Math.max(.25, .7 * from(n) * viewed.angle) ? 1 : 0, cut = cuts[flat], a = cut.data.array, o = 16 * counts[flat]++, p = placed(n), side = n.size * M_DEGREE;
      const code = flat * 8 + quadrants[i];
      if (previous[i] !== n.heights || codes[i] !== code) rebuild = true;
      previous[i] = n.heights; codes[i] = code; flatness[i] = flat;
      a.set(p.at, o); a[o + 12] = n.slot; a[o + 13] = side / TILE.C; a[o + 14] = Math.max(6, side * .012); a[o + 15] = i * 16 + code;
    }
    if (rebuild && chosen.length) {
      stitchEdges(chosen, quadrants, flatness, profiles.image.data);
      profiles.needsUpdate = true;
    }
    cuts.forEach((c, i) => { c.g.instanceCount = counts[i]; c.mesh.visible = counts[i] > 0; c.data.clearUpdateRanges(); c.data.addUpdateRange(0, 16 * counts[i]); c.data.needsUpdate = true; });
    return ready;
  }
  // The survey's height at a place of the frame, metres above the sea; null where nothing is loaded.
  function surveyed(x, z) {
    if (!frame) return null;
    const g = toGeo(frame, x, z);
    if (store.relief) return store.relief.height(g.lat,g.lon);
    const n = store.under(g.lat, g.lon);
    return n ? heightIn(n, g.lat, g.lon) : null;
  }
  function wetAt(x,z) {
    const g = toGeo(frame,x,z);
    return store.relief.water(g.lat,g.lon);
  }
  // The height of the ground as it is drawn there.
  function heightAt(x, z) { const h = surveyed(x, z); return h == null ? 0 : padded(pads, x, z, h); }
  // [share wooded, cropped, built, water (above .75 the sea)] at a place of the frame; null where nothing is loaded.
  function coverAt(x, z, out) { if (!frame) return null; const g = toGeo(frame, x, z), n = store.under(g.lat, g.lon); return n?.cover ? coverIn(n, g.lat, g.lon, out) : null; }
  // How far the ground at a place has been moved from the survey's height there by the places round it.
  const bend = (x, z, h) => padded(pads, x, z, h) - h;
  function setPass(mask) { for (const m of group.children) m.material = mask ? range : paint; }
  function dispose() { for (const m of group.children) m.geometry.dispose(); store.relief?.texture.dispose(); paint.dispose(); range.dispose(); rims.dispose(); profiles.dispose(); store.dispose(); }
  return {group, uniforms, update, bend, geoOf: (x, z) => toGeo(frame, x, z), heightAt, surveyed, coverAt, wetAt, setPass, dispose, store, upload: renderer => store.upload(renderer, ready ? 2 : 6), get ready() { return ready; },
    stats: () => ({surveyed: ready, patches, tiles: chosen.length, leaves, depth: chosen.reduce((d, n) => Math.max(d, n.z), 0), pending: store.pending() + store.building(), held: store.held(), state: store.state})};
}

// Where a scene leaves the country round it to the survey: an airfield on a plain is its own ground inside the fence and
// nothing beyond it. The far hills a scene stood up for itself, and what it dressed the plain with (fields, villages, a
// river laid by hand), give way to the real ones. Done once to a scene, the first time the survey is drawn round it.
const TRIM = 26;                                        // metres kept beyond the fence: its road and its gate
export function yieldPlain(group, ground) {
  if (!group || group.userData.surveyed) return 0;
  group.userData.surveyed = true;
  const skyline = group.getObjectByName('airfield skyline');
  if (skyline) skyline.visible = false;
  const fence = plainFence(ground), at = new THREE.Vector3(), m = new THREE.Matrix4(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  if (!fence) return 0;
  const kept = (x, z) => insideBy(fence, x, z) > -TRIM;
  let dropped = 0;
  // (a place that laid a coast of its own shows the lawn it keeps for this in its stead)
  ground.surveyed = !!ground.claim;
  group.updateMatrixWorld(true);
  const back = new THREE.Matrix4().copy(group.matrixWorld).invert(), here = new THREE.Matrix4();
  group.traverse(o => {
    if (o.isMesh && ground.lands.some(l => l.mesh === o)) {
      const own = ground.lands.find(l => l.mesh === o);
      if (ground.claim && own === ground.claim.lawn) { o.visible = true; return; }
      if (ground.claim && (own.mainland || own.shape?.area > ground.claim.lawn.shape.area)) { o.visible = false; return; }
      const b = ground.lands.find(l => l.mesh === o).shape?.bounds; if (b && !kept((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)) o.visible = false; return; }
    if (!o.isMesh && !o.isPoints) return;
    here.multiplyMatrices(back, o.matrixWorld);
    if (o.isInstancedMesh && o.parent?.isLOD) {
      // (a settlement's instances are laid afresh from the lens's own blocks, airfield-blocks.js, and it asks here which to lay)
      const place = here.clone(), was = o.userData.instanceView, point = new THREE.Vector3();
      o.userData.instanceView = {get revision() { return 'plain' + (was?.revision ?? ''); }, scale(x, z) { point.set(x, 0, z).applyMatrix4(place); return kept(point.x, point.z) ? was ? was.scale(x, z) : 1 : 0; }};
      dropped++;
    } else if (o.isInstancedMesh) {
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); at.setFromMatrixPosition(m).applyMatrix4(here); if (!kept(at.x, at.z)) { o.setMatrixAt(i, none); dropped++; } }
      o.instanceMatrix.needsUpdate = true;
    } else {
      const g = o.geometry, p = g?.attributes?.position;
      if (!p || g.userData.shared) return;
      const I = g.index?.array, step = o.isPoints ? 1 : 3, n = I ? I.length : p.count, out = [];
      let cut = false;
      for (let t = 0; t + step <= n; t += step) {
        at.set(0, 0, 0);
        for (let e = 0; e < step; e++) { const v = I ? I[t + e] : t + e; at.x += p.getX(v) / step; at.y += p.getY(v) / step; at.z += p.getZ(v) / step; }
        at.applyMatrix4(here);
        if (kept(at.x, at.z)) for (let e = 0; e < step; e++) out.push(I ? I[t + e] : t + e); else cut = true;
      }
      if (!cut || g.groups?.length > 1) return;
      dropped += (n - out.length) / step;
      if (out.length) g.setIndex(out); else o.visible = false;
    }
  });
  return dropped;
}
// Its cars and walkers keep to roads it laid for itself, most of them beyond the fence: those are taken off as they are
// placed, every picture. Returns how many.
export function yieldTraffic(group, ground) {
  const fence = plainFence(ground);
  if (!fence) return 0;
  let off = 0;
  for (const layer of group.children) if (layer.name === 'passing traffic' || layer.name === 'foot traffic') layer.traverse(o => {
    if (!o.isInstancedMesh) return;
    const a = o.instanceMatrix.array;
    for (let i = 0; i < o.count; i++) if (a[16 * i] || a[16 * i + 2]) if (insideBy(fence, a[16 * i + 12], a[16 * i + 14]) < -TRIM) { a.fill(0, 16 * i, 16 * i + 12); off++; }
    if (off) o.instanceMatrix.needsUpdate = true;
  });
  return off;
}
// The outline of the ground an airfield keeps: what it claims (`claim`: {outline, level, lawn}, scenes-blue.js), or on a plain
// the ground inside its fence, the broadest piece it lays as grass. Null for any other place.
function plainFence(ground) { if (ground.claim) return ground.claim.outline; if (!ground.levelRadius) return null; let best = null, area = 0; for (const l of ground.lands) if (l.kind === 'grass' && l.shape?.area > area) { area = l.shape.area; best = l.points; } return best; }
// Metres inside a closed outline (negative outside).
export function insideBy(ring, x, z) {
  let odd = false, d = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j], dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if ((az > z) !== (bz > z) && x < ax + dx * (z - az) / dz) odd = !odd;
    d = Math.min(d, Math.hypot(x - ax - f * dx, z - az - f * dz));
  }
  return odd ? d : -d;
}

// The hand-built scenes standing in a picture, as the terrain must leave them. `scenes` are [{x, z, ground}]; a scene with
// no ground of its own (ships at sea) leaves no mark. A scene that is a piece of a coast is cut away to its own
// rectangle; an airfield on a plain has the plain itself drawn up to its paving, held at its level.
// A scene that leaves the whole country to the survey and keeps only its yards (`ground.works`, settlement.js levelled) is cut
// away and held level yard by yard, each a rectangle turned as its quay lies; one that keeps nothing (`ground.whole`) leaves no mark.
export function padsOf(scenes, kept, coastOf = null) {
  const out = [];
  for (const {key, x, z, ground} of scenes) {
    if (out.length >= PADS || !ground?.lands?.length || ground.whole) continue;
    if (ground.works) {
      const id = key + '/works/' + x.toFixed(1) + '/' + z.toFixed(1);
      if (!kept.has(id)) kept.set(id, worksOf(ground.works, x, z, key));
      out.push(...kept.get(id).slice(0, PADS - out.length));
      if (kept.size > 40) kept.delete(kept.keys().next().value);
      continue;
    }
    const id = key + '/' + x.toFixed(1) + '/' + z.toFixed(1);
    let p = kept.get(id);
    if (!p) {
      let b = [Infinity, Infinity, -Infinity, -Infinity], level = 3;
      const main = ground.lands.find(l => l.mainland), fence = plainFence(ground);
      const span = q => { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; };
      if (fence) for (const [u, v] of fence) span([u, v, u, v]); else for (const l of ground.lands) if (l.shape?.bounds) span(l.shape.bounds);
      if (!Number.isFinite(b[0])) continue;
      if (main && !fence) level = main.top; else if (!fence) level = Math.max(1, Math.min(...ground.lands.map(l => l.top)));
      const box = [b[0] + x, b[1] + z, b[2] + x, b[3] + z], plain = !!(ground.claim || ground.levelRadius);
      // (the terrain laps a few metres under a cut edge, and stands off from a shore the scene draws for itself)
      const lap = main && !fence ? -16 : 260, hole = [box[0] - lap, box[1] - lap, box[2] + lap, box[3] + lap], coast = (main || ground.island) && !fence && coastOf?.(ground);
      // A retained island owns the water around its shore too. At Mavulis
      // a coarse survey cell otherwise rises through that water to the south.
      // (where its rectangle ends in the sea the coast is all its own: a real cape beyond it would lie off its shore as a
      // stray island)
      if (coast) coast.cut.forEach((cut, i) => { if (!cut) hole[i] = box[i] + (i < 2 ? -1 : 1) * Math.min(6500, coast.reach); });
      kept.set(id, p = {box, level: plain ? (ground.claim?.level ?? ground.plainLevel ?? 3.02) - .32 : level - .06, shift: null, apron: plain ? 1500 : APRON, hole: plain ? null : hole, plain, cling: !!ground.claim, isle: !main && !plain, key,
        runways: ground.runways?.map(({start, end, width}) => ({
          ends: [x + start[0], z + start[1], x + end[0], z + end[1]], width
        })),
        fence: fence?.map(([u, v]) => [u + x, v + z]) ?? null, rim: null});
      // (a place on hills or a plateau meets the country at the height its own ground has all along its edge)
      if (main && !fence && ground.heightAt) {
        const rim = Float32Array.from({length: RIM}, (_, k) => { const [u, v] = rimPoint(b, k), h = ground.heightAt(Math.max(b[0] + 8, Math.min(b[2] - 8, u)), Math.max(b[1] + 8, Math.min(b[3] - 8, v))); return Number.isFinite(h) && h > .5 ? h - .06 : level - .06; });
        if (Math.max(...rim) - Math.min(...rim) > 1) { p.rim = rim; p.level = rim.reduce((a, h) => a + h, 0) / RIM; }
      }
      if (kept.size > 40) kept.delete(kept.keys().next().value);
    }
    out.push(p);
  }
  return out;
}

const VERGE = 1.5;                                      // metres the terrain laps under a yard's edge
function worksOf(works, x, z, key) {
  return works.map(({x: cx, z: cz, half: [a, b], yaw, level, apron, sea = 0, around = 0}) => {
    // A pier's water cut also excludes survey trees and buildings, all
    // the way to the shore. Keep the original half sizes for levelling.
    const w = a + around, h = b + around;
    const c = Math.cos(yaw), s = Math.sin(yaw), fence = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [x + cx + u * c + v * s, z + cz - u * s + v * c]);
    const us = fence.map(p => p[0]), vs = fence.map(p => p[1]);
    return {key, box: [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)], fence, turn: [x + cx, z + cz, c, s], half: [a, b], level: level - .3, shift: 0, apron, hole: around ? [-w, -h, w, h] : [VERGE - a, VERGE - b, a - VERGE, b - VERGE + sea], plain: false, rim: null};
  });
}

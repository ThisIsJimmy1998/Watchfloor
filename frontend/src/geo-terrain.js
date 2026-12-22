// The land of the theatre drawn from surveyed data: heights, a cloud-free picture from orbit and a land-cover map, cut
// into tiles (geo-tiles.js) and drawn finer the closer the lens can see, in one instanced call for the whole country.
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
import {TILE} from './geo-worker.js';
import {createTileStore, sideOf, texelOf, heightIn, coverIn, TOP_DEPTH, WEST, SOUTH, M_DEGREE} from './geo-tiles.js';

const EARTH = 6371008.8, PADS = 8, MOST = 128, ROOM = 88, FALL = 24000, APRON = 1100;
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

// How a hand-built place bends the ground round it. `pad` is {box, level, shift}: its rectangle, the height of its edge,
// and how much lower it stands than the survey has that ground.
export function padded(pads, x, z, h) {
  for (const p of pads) {
    const d = Math.hypot(Math.max(p.box[0] - x, 0, x - p.box[2]), Math.max(p.box[1] - z, 0, z - p.box[3]));
    if (d >= FALL) continue;
    const far = 1 - smooth(0, FALL, d);
    h += p.shift * far * far;
    h += (p.level - h) * (1 - smooth(p.apron * .06, p.apron, d));
  }
  return Math.max(h, .5);
}

// ------------------------------------------------------------------------------------------------------ the shaders
const vertexPars = /* glsl */`
precision highp sampler2DArray;
attribute vec4 gA, gB, gC, gD;               // the tile's quadratic, then its slot, its side in metres, its skirt
uniform sampler2DArray gHeight;
uniform vec4 gPadBox[${PADS}], gPadBend[${PADS}]; // a place's rectangle; its level, its shift, the breadth of its verge
uniform vec4 gSight;                         // the aim, and how steep a line of sight the ground must stay under
varying vec3 wfWorld, gTile;
varying float gHigh;
float gPad(vec2 p, float h) {
  for (int i = 0; i < ${PADS}; i++) {
    if (gPadBend[i].z <= 0.) break;
    vec4 b = gPadBox[i];
    float d = length(max(max(b.xy - p, p - b.zw), 0.));
    if (d >= ${FALL}.) continue;
    float far = 1. - smoothstep(0., ${FALL}., d);
    h += gPadBend[i].y * far * far;
    h += (gPadBend[i].x - h) * (1. - smoothstep(gPadBend[i].z * .06, gPadBend[i].z, d));
  }
  return max(h, .5);
}
vec3 gPlace() {
  vec2 q = position.xy;
  vec2 at = gA.xy + q.x * gA.zw + q.y * gB.xy + q.x * q.y * gB.zw + q.x * q.x * gC.xy + q.y * q.y * gC.zw;
  float h = texelFetch(gHeight, ivec3(ivec2(q * ${TILE.H - 1}. + .5), int(gD.x + .5)), 0).r;
  gHigh = h;
  h = gPad(at, h);
  if (gSight.z > 0.) h = min(h, 4. + gSight.z * distance(at, gSight.xy));
  gTile = vec3(q, gD.x);
  wfWorld = vec3(at.x, h, at.y);
  return vec3(at.x, h - position.z * gD.z, at.y);
}
`;
// What both passes read: where there is land. The sea's own surface shows through everywhere else.
const landPars = /* glsl */`
precision highp sampler2DArray;
uniform sampler2DArray gCover;
uniform sampler2D gDetail;
uniform vec4 gHole[${PADS}];
varying vec3 wfWorld, gTile;
varying float gHigh;
vec2 gCell(vec2 q, float n) { return (q * (n - 1.) + .5) / n; }
bool gGone(vec2 p) { for (int i = 0; i < ${PADS}; i++) { vec4 b = gHole[i]; if (b.z <= b.x) break; if (p.x > b.x && p.y > b.y && p.x < b.z && p.y < b.w) return true; } return false; }
`;
const landHead = /* glsl */`
  vec2 wp = wfWorld.xz, gdx = dFdx(wp), gdy = dFdy(wp);
  float px = sqrt(min(dot(gdx, gdx), dot(gdy, gdy))), wide = max(length(gdx), length(gdy));
  // the survey's cells are ten metres across: bend the way they are read, by less than a cell, and their corners go
  vec4 bendAt = texture(gDetail, wp / 210.);
  vec2 gq = gTile.xy;
  float cellM = gCellM;
  vec2 gWarp = (bendAt.gb - .5) * min(.9, 14. / cellM) / ${TILE.C}. * (1. - smoothstep(4., 16., px));
  vec3 gUv = vec3(gq + gWarp, floor(gTile.z + .5));
  vec4 cover = texture(gCover, gUv);
  if (cover.a > .75 || gGone(wp)) discard;
`;
const surfacePars = /* glsl */`
uniform sampler2DArray gNormal, gColour, gWays;
uniform float wfSensor, gLights, gSnow;
uniform vec4 gEdge[${PADS}];
uniform vec3 gEdgeColour, gSky;
flat varying float gCellM;
vec3 gNorm; float gRough, gGloss;
float gLum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
// the detail tile laid twice, turned and at sizes with no common measure, one or the other by a broad mask: no repeat
vec4 gGrain(vec2 p, float size, float which) {
  vec4 a = texture(gDetail, p / size), b = texture(gDetail, mat2(.7986, .6018, -.6018, .7986) * p / (size * 1.37) + .37);
  return mix(a, b, which);
}
`;
const surfaceBody = /* glsl */`
  vec4 slopeAt = texture(gNormal, vec3(gCell(gTile.xy, ${TILE.N}.), gUv.z));
  vec2 slope = slopeAt.rg * 2. - 1.; slope = sign(slope) * slope * slope * 3.;
  float hollow = slopeAt.b * 2. - 1., steep = length(slope);
  vec3 col = texture(gColour, gUv).rgb;
  float light = gLum(col), green = clamp((col.g - .5 * (col.r + col.b)) / max(light, .01) * 4., -1., 1.);
  float wood = cover.r, crop = cover.g, town = cover.b, water = smoothstep(.2, .42, cover.a);
  float open = clamp(1. - wood - crop - town, 0., 1.), dry = 1. - water;
  // broad unevenness, three sizes of it, where the picture itself is too coarse to hold any
  float which = smoothstep(.4, .6, texture(gDetail, wp / 2900. + .21).g);
  vec4 g3 = gGrain(wp, 1730., which), g2 = gGrain(wp, 331., 1. - which), g1 = gGrain(wp, 88., which), g0 = gGrain(wp, 19., 1. - which);
  float coarse = smoothstep(18., 90., gCellM);
  col *= 1. + coarse * ((g3.g - .5) * .9 + (g2.g - .5) * .7) * (.5 + .5 * wood + .35 * crop);
  // ---- forest: crowns of eight metres or so, lit on the sun's side, dark between
  float crowns = 1. - smoothstep(2.2, 7., px), stand = g1.r;
  vec2 lean = vec2(g1.a - .5, 0.);
  float canopy = mix(1., .34 + 1.12 * stand + .28 * (g2.g - .5), wood * crowns);
  vec3 leaf = mix(vec3(.93, 1., .82), vec3(1.1, 1.04, .9), g2.b);
  col *= mix(vec3(1.), canopy * leaf, wood);
  // ---- worked ground: the furrows of each field, run one way or the other as the picture's own fields turn
  float near = 1. - smoothstep(.5, 2.4, px);
  float turn = step(.5, texture(gDetail, floor(wp / 260.) * .137 + .5).g);
  vec2 along = turn > .5 ? vec2(wp.x * .22 + wp.y, wp.x - .22 * wp.y) : vec2(wp.x - .31 * wp.y, wp.y + .31 * wp.x);
  float furrow = texture(gDetail, along / vec2(7., 160.)).g + .6 * texture(gDetail, along / vec2(2.3, 61.) + .3).b;
  col *= 1. + crop * (near * .34 * (furrow - .8) + .3 * (g1.g - .5) * (1. - smoothstep(6., 24., px)) + .16 * (g0.b - .5) * near);
  // ---- grass, scrub and bare earth: tufts, tracks and stones
  float grit = (g0.b - .5) * near + .8 * (g0.g - .5) * (1. - smoothstep(1., 6., px)) + .55 * (g1.g - .5) * (1. - smoothstep(5., 30., px));
  col *= 1. + open * .5 * grit;
  // bushes stand about in open ground wherever the picture is green
  float bush = open * smoothstep(-.1, .5, green) * smoothstep(.62, .8, g1.r * .7 + g2.g * .45) * crowns;
  col = mix(col, col * vec3(.5, .6, .48), bush * .8);
  // ---- steep ground sheds its soil
  float rock = smoothstep(.75, 1.5, steep + .5 * (g2.g - .5) + .25 * (g1.g - .5)) * dry * (1. - .55 * wood);
  col = mix(col, mix(vec3(.12, .105, .085), vec3(.27, .245, .205), g1.g) * (.75 + .5 * g0.b), rock * .7);
  // ---- built-up ground: roofs, yards and the shade between them, as fine as the lens can part them
  vec4 ways = texture(gWays, gUv);
  float roofs = ways.a, blocks = 1. - smoothstep(2.5, 8., max(px, .3 * wide));
  vec2 lot = mat2(.94, .342, -.342, .94) * (wp + 9. * (g2.gb - .5)) / vec2(13., 10.);
  vec4 plot = texelFetch(gDetail, ivec2(mod(floor(lot), 512.)), 0); vec2 inLot = abs(fract(lot) - .5);
  float roofEdge = 1. - smoothstep(.36, .44 + .06 * px, max(inLot.x, inLot.y));
  vec3 sheet = plot.g < .4 ? vec3(.30, .29, .275) : plot.g < .52 ? vec3(.21, .105, .075) : plot.g < .6 ? vec3(.12, .165, .21) : vec3(.44, .43, .41);
  vec3 yard = mix(vec3(.10, .115, .06), vec3(.21, .185, .145), g1.b);
  vec3 fabric = mix(yard, sheet * (.7 + .6 * plot.b), roofEdge * step(.3, plot.r + .25 * town));
  fabric *= mix(1., clamp(light / .13, .55, 1.6), .7);
  col = mix(col, fabric, town * blocks * dry * (1. - gBuilt) * .8);
  // (from farther off, the roofs that are mapped lift the picture's own grey where they stand close)
  col = mix(col, mix(vec3(.235, .225, .21), vec3(.36, .345, .32), plot.b), clamp(roofs * 1.1, 0., .8) * smoothstep(2., 9., px) * dry * .55);
  // ---- roads, and the paving of airfields that no hand-built scene lays
  float toM = gCellM * ${(4 / 127 * 255).toFixed(4)};                     // a distance code's whole range, metres
  float roadOff = (ways.r - .50196) * toM, padOff = (ways.b - .50196) * toM, soft = max(.35, .6 * wide);
  float thin = min(1., 9. / gCellM) * (1. - smoothstep(.5, 2.4, px / max(4., gCellM))) * (1. - smoothstep(16., 40., px));
  float road = ways.r > .02 ? smoothstep(-soft, soft, roadOff) * thin * dry : 0.;
  float asphalt = smoothstep(.45, .7, ways.g);
  vec3 lane = mix(vec3(.30, .255, .19), vec3(.165, .162, .155), asphalt) * (.84 + .22 * g1.g + .16 * (g0.b - .5));
  float verge = ways.r > .02 ? smoothstep(-soft - 5., -soft, roadOff) * thin * dry : 0.;
  col = mix(col, col * .55 + vec3(.075, .066, .048), verge * .55 * (1. - town));
  col = mix(col, lane, road);
  float pad = ways.b > .02 ? smoothstep(-soft, soft, padOff) : 0.;
  col = mix(col, vec3(.235, .23, .215) * (.78 + .34 * g2.g + .16 * (g1.g - .5)), pad);
  // ---- fresh water keeps the colour the survey saw and takes the sky at a low look
  float bank = smoothstep(.1, .2, cover.a) * (1. - water);
  col = mix(col, col * vec3(.72, .7, .66), bank * .6);
  // the shore of the sea: sand to the swash, wet at its edge
  float wash = smoothstep(.4, .74, cover.a) * (1. - smoothstep(4., 9., gHigh));
  vec3 sand = mix(vec3(.40, .355, .27), vec3(.55, .50, .40), g1.b);
  float sandy = smoothstep(-.05, .3, -green + .15) * (1. - wood);
  col = mix(col, sand, wash * sandy * .7 * (1. - smoothstep(12., 40., px)));
  col *= 1. - .3 * smoothstep(.62, .74, cover.a) * (1. - smoothstep(1., 8., px));
  // hollows hold their shade
  col *= 1. + .42 * clamp(hollow, -.8, .5) * dry;
  // ---- the edge of a hand-built place: its colour comes out to meet the country, raggedly
  float meet = 0.;
  for (int i = 0; i < ${PADS}; i++) { vec4 b = gEdge[i]; if (b.z <= b.x) break; float d = length(max(max(b.xy - wp, wp - b.zw), 0.)) + 520. * (g3.g - .5) + 260. * (g2.g - .5); meet = max(meet, 1. - smoothstep(20., 620., d)); }
  col = mix(col, gEdgeColour * (.55 + .75 * stand * crowns + .5 * (1. - crowns) * .8), meet * .75 * dry * (1. - road));
  // how the surface leans: the relief, and close to it the crowns and the soil
  vec2 lumps = wood * crowns * .85 * vec2(g1.a - .5, g1.r - .5) + (1. - water) * near * .22 * (g0.gb - .5);
  vec2 tilt = slope * .92 + lumps * (1. - road) * (1. - pad);
  gNorm = normalize(vec3(-tilt.x, 1., -tilt.y));
  gGloss = water;
  if (wfSensor < .5) {
    diffuseColor.rgb = col;
    vec3 toEye = normalize(cameraPosition - wfWorld);
    float skyward = water * (.02 + .6 * pow(1. - clamp(toEye.y, 0., 1.), 5.));
    diffuseColor.rgb *= 1. - skyward;
    totalEmissiveRadiance += gSky * skyward;
    // lamps along the streets, a village at a time
    if (gLights > 0.) {
      float block = texture(gDetail, wp / 1500. + .4).g, spots = smoothstep(.82, .93, texture(gDetail, wp / 61.).b) * (1. - smoothstep(3., 14., px));
      float lamp = max(town, roofs * 1.4) * mix(.16, 1.4 * spots, 1. - smoothstep(3., 12., px)) + road * asphalt * .3 * step(.5, texture(gDetail, wp / 97.).b);
      totalEmissiveRadiance += gLights * lamp * (.35 + 1.1 * block) * .5 * mix(vec3(1., .62, .27), vec3(1., .9, .72), plot.g);
    }
  } else if (wfSensor < 1.5) {
    // to a radar: towns bright, crowns rough and grey, fields by their crop, smooth ground and water dark
    float back = .37 * wood * (.72 + .56 * stand * crowns + .28 * (1. - crowns)) + crop * (.17 + .22 * smoothstep(.03, .16, light) + .12 * (g2.g - .5)) + open * (.2 + .1 * g2.g) + town * (.62 + .36 * mix(.5, plot.g, blocks));
    back = mix(back, .95, roofs * .7); back = mix(back, .5, rock * .7);
    back = mix(back, .1, max(road, pad) * .9); back = mix(back, .035, water);
    diffuseColor.rgb = vec3(pow(clamp(back, 0., 1.), 1.6) * (.86 + .28 * g1.b));
  } else {
    // to a thermal camera: water even and cool, crowns near the air's own warmth, earth and roofs warm
    float warm = .5 * wood * (.94 + .1 * stand * crowns) + crop * (.55 + .28 * (light - .08) - .06 * green) + open * (.6 + .3 * (light - .1)) + town * (.66 + .1 * (plot.g - .5) * blocks);
    warm = mix(warm, .72, roofs * .5); warm = mix(warm, .69, max(road * asphalt, pad)); warm = mix(warm, .43, water);
    diffuseColor.rgb = vec3(.08 + .8 * clamp(warm + .03 * (g2.g - .5), 0., 1.));
  }
`;

function terrainMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .96, metalness: 0});
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = vertexPars + 'flat varying float gCellM;\n' + shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <begin_vertex>', 'gCellM = gD.y; vec3 transformed = gPlace();');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + landPars + surfacePars + 'uniform float gBuilt;\n')
      .replace('#include <color_fragment>', landHead + surfaceBody)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.96, .16, gGloss * step(wfSensor, .5));')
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
  const uniforms = {gHeight: {value: store.textures.height}, gNormal: {value: store.textures.normal}, gColour: {value: store.textures.colour}, gCover: {value: store.textures.cover}, gWays: {value: store.textures.ways},
    gDetail: {value: store.detail}, wfSensor: look.sensor, gLights: {value: 0}, gSnow: {value: 0}, gBuilt: {value: 0}, gSky: {value: new THREE.Color(.3, .38, .5)}, gSight: {value: new THREE.Vector4()},
    gPadBox: {value: Array.from({length: PADS}, () => new THREE.Vector4())}, gPadBend: {value: Array.from({length: PADS}, () => new THREE.Vector4())}, gHole: {value: Array.from({length: PADS}, () => new THREE.Vector4(1, 1, -1, -1))},
    gEdge: {value: Array.from({length: PADS}, () => new THREE.Vector4(1, 1, -1, -1))}, gEdgeColour: {value: new THREE.Color(0x68735a)}};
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
  let frame = null, pads = [], ready = false, chosen = [], viewed = null, leaves = 0;
  const planes = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere(), eye = new THREE.Vector3();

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
  // Choose the tiles for a picture: as deep as the lens can tell apart, no deeper than what has arrived. A tile gives
  // way to its four children only when every one of them that shows is here, so the country never has a hole in it.
  function choose(sharp) {
    chosen = []; let whole = true;
    const wants = []; leaves = 0;
    // (`shown` is false under a tile that is still on its way: its own children are asked for with it, not after it)
    const visit = (n, shown) => {
      if (n.depth < 0 || !seen(n)) return true;
      const far = from(n), here = n.state === 'ready', fine = n.z < n.depth && texelOf(n.z) > sharp * Math.max(far * viewed.angle, viewed.pixel);
      n.used = store.clock;
      if (!here) wants.push([n, n.z * 1e7 + far]);
      if (fine) {
        const kids = store.childrenOf(n);
        if (!here || !shown) { for (const k of kids) { if (!k.known) { k.high = n.high; k.known = n.known; } visit(k, false); } return here; }
        let all = true;
        for (const k of kids) { if (k.state !== 'ready') { if (!k.known) { k.high = n.high; k.known = true; } if (k.depth >= 0 && seen(k)) all = false; } }
        for (const k of kids) visit(k, all);
        if (all) return true;
      }
      if (!fine) leaves++;
      if (here && shown && n.sea < 1) chosen.push(n);
      return here;
    };
    const s = sideOf(TOP_DEPTH), span = viewed.reach / M_DEGREE, at = toGeo(frame, eye.x, eye.z), wide = span / Math.max(.3, Math.cos(at.lat * Math.PI / 180));
    for (let y = Math.floor((at.lat - span - SOUTH) / s); y <= Math.floor((at.lat + span - SOUTH) / s); y++) for (let x = Math.floor((at.lon - wide - WEST) / s); x <= Math.floor((at.lon + wide - WEST) / s); x++) if (!visit(store.node(TOP_DEPTH, x, y), true)) whole = false;
    return {whole, wants};
  }

  // Bring the land to a picture. `camera` is placed and its matrices are up to date; `size` the picture's height in
  // samples; `places` the hand-built scenes standing in it (padsOf); `curved` whether the world falls with the Earth.
  // Returns whether the survey covers this picture: if not, the caller draws the region's own country as before.
  function update({frame: now, camera, height, places = [], curved = null, pixel = 0, horizon = 0, reach = 6e5, sight = 0, aim = null, lights = 0, edge = null, daylight = 1}) {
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
    found.wants.sort((a, b) => b[1] - a[1]);
    for (const [n] of found.wants) store.want(n);
    ready = found.whole;
    pads = places;
    uniforms.gDetail.value = store.detail;
    uniforms.gLights.value = lights;
    uniforms.gSky.value.setRGB(.34, .43, .56).multiplyScalar(daylight);
    uniforms.gSight.value.set(aim?.x ?? 0, aim?.z ?? 0, sight, 0);
    if (edge) uniforms.gEdgeColour.value.copy(edge);
    for (let i = 0; i < PADS; i++) {
      const p = pads[i];
      if (!p) { uniforms.gPadBend.value[i].set(0, 0, 0, 0); uniforms.gHole.value[i].set(1, 1, -1, -1); uniforms.gEdge.value[i].set(1, 1, -1, -1); continue; }
      if (p.shift == null || p.version !== store.version) { p.version = store.version; const h = surveyed((p.box[0] + p.box[2]) / 2, (p.box[1] + p.box[3]) / 2); p.shift = h == null ? 0 : p.level - Math.max(0, h); }
      uniforms.gPadBox.value[i].fromArray(p.box); uniforms.gPadBend.value[i].set(p.level, p.shift, p.apron, 0);
      uniforms.gHole.value[i].fromArray(p.hole || [1, 1, -1, -1]); uniforms.gEdge.value[i].fromArray(p.hole || p.box);
    }
    const counts = [0, 0];
    for (const n of chosen) {
      const flat = n.rough < Math.max(.25, .7 * from(n) * viewed.angle) ? 1 : 0, cut = cuts[flat], a = cut.data.array, o = 16 * counts[flat]++, p = placed(n), side = n.size * M_DEGREE;
      a.set(p.at, o); a[o + 12] = n.slot; a[o + 13] = side / TILE.C; a[o + 14] = Math.max(6, side * .012);
    }
    cuts.forEach((c, i) => { c.g.instanceCount = counts[i]; c.mesh.visible = counts[i] > 0; c.data.clearUpdateRanges(); c.data.addUpdateRange(0, 16 * counts[i]); c.data.needsUpdate = true; });
    return ready;
  }
  // The survey's height at a place of the frame, metres above the sea; null where nothing is loaded.
  function surveyed(x, z) { if (!frame) return null; const g = toGeo(frame, x, z), n = store.under(g.lat, g.lon); return n ? heightIn(n, g.lat, g.lon) : null; }
  // The height of the ground as it is drawn there.
  function heightAt(x, z) { const h = surveyed(x, z); return h == null ? 0 : padded(pads, x, z, h); }
  // [share wooded, cropped, built, water (above .75 the sea)] at a place of the frame; null where nothing is loaded.
  function coverAt(x, z, out) { if (!frame) return null; const g = toGeo(frame, x, z), n = store.under(g.lat, g.lon); return n?.cover ? coverIn(n, g.lat, g.lon, out) : null; }
  // How far the ground at a place has been moved from the survey's height there by the places round it.
  const bend = (x, z, h) => padded(pads, x, z, h) - h;
  function setPass(mask) { for (const c of cuts) c.mesh.material = mask ? range : paint; }
  function dispose() { for (const c of cuts) c.g.dispose(); paint.dispose(); range.dispose(); store.dispose(); }
  return {group, uniforms, update, bend, geoOf: (x, z) => toGeo(frame, x, z), heightAt, surveyed, coverAt, setPass, dispose, store, upload: renderer => store.upload(renderer, ready ? 10 : 48), get ready() { return ready; },
    stats: () => ({tiles: chosen.length, leaves, depth: chosen.reduce((d, n) => Math.max(d, n.z), 0), pending: store.pending(), held: store.held(), state: store.state})};
}

// The hand-built scenes standing in a picture, as the terrain must leave them. `scenes` are [{x, z, ground}]; a scene with
// no ground of its own (ships at sea) leaves no mark. A scene that is a piece of a coast is cut away to its own
// rectangle; an airfield on a plain has the plain itself drawn up to its paving, held at its level.
export function padsOf(scenes, kept) {
  const out = [];
  for (const {key, x, z, ground} of scenes) {
    if (out.length >= PADS || !ground?.lands?.length) continue;
    const id = key + '/' + x.toFixed(1) + '/' + z.toFixed(1);
    let p = kept.get(id);
    if (!p) {
      let b = [Infinity, Infinity, -Infinity, -Infinity], level = 3;
      const main = ground.lands.find(l => l.mainland);
      for (const l of ground.lands) { const q = l.shape?.bounds; if (!q) continue; b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; }
      if (!Number.isFinite(b[0])) continue;
      if (main) level = main.top; else if (!ground.levelRadius) level = Math.max(1, Math.min(...ground.lands.map(l => l.top)));
      const box = [b[0] + x, b[1] + z, b[2] + x, b[3] + z], plain = !!ground.levelRadius;
      // (the terrain laps a few metres under a cut edge, and stands off from a shore the scene draws for itself)
      const lap = main ? -16 : 260;
      kept.set(id, p = {box, level: plain ? 2.96 : level - .06, shift: null, apron: plain ? 2600 : APRON, hole: plain ? null : [box[0] - lap, box[1] - lap, box[2] + lap, box[3] + lap], plain, key});
      if (kept.size > 40) kept.delete(kept.keys().next().value);
    }
    out.push(p);
  }
  return out;
}

// The shared optical finish of everything built: concrete, asphalt, sheet steel, plaster, glass. Every kit
// material (`paintMaterial` in target-core.js) carries it, so a model that only declares a colour, a radar return
// and a warmth is drawn as a weathered surface without a line of its own.
//
//  - What a face is made of comes from `tone(colour, sar, ir, SURFACE.sheet)` where a model says so. Where it does
//    not, the vertex shader infers it from the colour, the two sensor tones and the way the face looks.
//  - A kit writes four bytes per corner, the `skin` attribute: how far along and up its own face the corner is, and
//    how large the face is. The shader can then find eaves, feet of walls, corners and slab joints in metres.
//  - Grain, stains and cracks are read in the model's own metres from one noise tile at three unrelated scales and
//    angles, so nothing repeats in view and nothing slides when the camera moves.
//  - Every line narrower than a pixel is averaged over that pixel, and fades out instead of flickering.
//
// All of it is optical: the infrared and radar pictures (wfSensor > .5) never enter this code.
import * as THREE from 'three';
import {skyUniforms, skyMapGLSL} from './sky-model.js';

export const SURFACE = {
  infer: 0, concrete: 1, asphalt: 2, sheet: 3, steel: 4, glass: 5, plaster: 6, tile: 7, membrane: 8,
  rubber: 9, marking: 10, earth: 11, timber: 12, fabric: 13, galvanised: 14, plain: 15,
};

// ---- The noise tile. Red: broad mottling. Green: fine grain. Blue: a net of thin cracks. Alpha: scattered blots.
const N = 512;
let tile;
export function surfaceTile() {
  if (tile) return tile;
  let seed = 0x2f6e2b1;
  const rnd = () => { seed = Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x6d2b79f5 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  // value noise on a lattice of `cells` that wraps at the edge of the tile
  const octave = (out, cells, gain) => {
    const lattice = Float32Array.from({length: cells * cells}, () => rnd() * 2 - 1), step = cells / N;
    const at = new Uint16Array(N), next = new Uint16Array(N), ease = new Float32Array(N);
    for (let i = 0; i < N; i++) { const f = i * step, a = Math.floor(f), t = f - a; at[i] = a; next[i] = (a + 1) % cells; ease[i] = t * t * (3 - 2 * t); }
    for (let j = 0; j < N; j++) {
      const p = at[j] * cells, q = next[j] * cells, v = ease[j];
      for (let i = 0; i < N; i++) {
        const a = at[i], b = next[i], u = ease[i];
        const top = lattice[p + a] + (lattice[p + b] - lattice[p + a]) * u, low = lattice[q + a] + (lattice[q + b] - lattice[q + a]) * u;
        out[j * N + i] += gain * (top + (low - top) * v);
      }
    }
    return out;
  };
  const field = octaves => { const f = new Float32Array(N * N); for (const [cells, gain] of octaves) octave(f, cells, gain); return f; };
  const broad = field([[4, .5], [8, .5], [16, .42], [32, .32], [64, .24], [128, .18]]);
  const fine = field([[64, .3], [128, .5], [256, .7]]);
  const net = field([[7, 1], [15, .55], [37, .28], [90, .12]]);
  const blots = field([[24, 1], [53, .5], [128, .2]]);
  const data = new Uint8Array(N * N * 4), byte = v => Math.max(0, Math.min(255, Math.round(255 * v)));
  for (let i = 0; i < N * N; i++) {
    const x = i % N, right = i - x + (x + 1) % N, down = (i + N) % (N * N);
    const slope = Math.hypot(net[right] - net[i], net[down] - net[i]) + .004;
    data[4 * i] = byte(.5 + .47 * broad[i]);
    data[4 * i + 1] = byte(.5 + .45 * fine[i]);
    data[4 * i + 2] = byte(1.35 - Math.abs(net[i]) / slope);
    data[4 * i + 3] = byte((blots[i] - .42) * 2.1);
  }
  tile = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
  tile.magFilter = THREE.LinearFilter; tile.minFilter = THREE.LinearMipmapLinearFilter;
  tile.generateMipmaps = true; tile.anisotropy = 8; tile.needsUpdate = true;
  return tile;
}

// ---- What glass, wet paint and polished steel mirror: the sky the sensor view has drawn for this moment (sky-model.js),
// with its sun, haze and cloud. A renderer that has drawn none (the hangar, a model's portrait) gets a gradient scaled by
// its own sky light. `setEnvironment` swaps in another, before the first picture is drawn: GLSL that defines
// `vec3 wfkSky(vec3 way, float blur)` (radiance in scene axes, y up), with its uniforms.
const drawnSky = skyMapGLSL + /* glsl */ `
  vec3 wfkSky(vec3 way, float blur) {
    if (wfSkyDrawn()) {
      vec3 seen = wfSkyBlur(way, blur);
      // walls, trees and wet ground stand round every pane: the lowest few degrees are never open sky
      return mix(wfGroundLight * .3183, seen, smoothstep(-.04 - .3 * blur, .05 + .3 * blur, way.y));
    }
    #if NUM_HEMI_LIGHTS > 0
      vec3 dome = hemisphereLights[0].skyColor * .3183, land = hemisphereLights[0].groundColor * .3183;
      float rise = max(way.y, 0.);
      vec3 above = dome * mix(vec3(1.62,1.52,1.4), vec3(.52,.68,.95), sqrt(rise));
      vec3 below = land * (.62 + .3 * way.y);
      return mix(below, above, smoothstep(-.03 - blur * .6, .03 + blur * .6, way.y));
    #else
      return vec3(0.);
    #endif
  }
`;
const mirrored = Object.fromEntries(['wfSkyMap', 'wfSunWay', 'wfSunLight', 'wfSkyLight', 'wfGroundLight'].map(k => [k, skyUniforms[k]]));
let sky = {glsl: drawnSky, uniforms: mirrored, version: 0};
export function setEnvironment(next) {
  sky = next ? {glsl: next.glsl, uniforms: next.uniforms || {}, version: sky.version + 1} : {glsl: drawnSky, uniforms: mirrored, version: sky.version + 1};
}
export const environmentVersion = () => sky.version;
export const environment = () => sky;

// ---- The skin of a kit part: four bytes a corner.
// Sizes go up by half octaves from 12 cm; a kind and one of four tints fill the bits that are left over.
const SPANS = 31;
const spanCode = metres => Math.max(1, Math.min(SPANS, Math.round(2 * Math.log2(Math.max(metres, 1e-3)) + 6)));
export const spanOf = code => 2 ** ((code - 6) / 2);
const bounds = new WeakMap();
function boxOf(geometry) {
  let b = bounds.get(geometry);
  if (!b) {
    const p = geometry.attributes.position; b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) { const v = p.getComponent(i, k); if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v; }
    bounds.set(geometry, b);
  }
  return b;
}
const near = [0, 0, 0], far = [0, 0, 0];
// Write the skin of one part into `out` from byte `at`. `g` is the part unindexed, `geometry` the shape as its author keeps it.
export function skinPart(out, at, g, geometry, matrix, surface = 0) {
  const p = g.attributes.position, n = g.attributes.normal, b = boxOf(geometry), m = matrix?.elements;
  const size = [0, 1, 2].map(k => (b[k + 3] - b[k]) * (m ? Math.hypot(m[4 * k], m[4 * k + 1], m[4 * k + 2]) : 1));
  // One of four tints by where the part stands: neighbouring roofs and walls were not painted on one day.
  const px = m ? m[12] : (b[0] + b[3]) / 2, pz = m ? m[14] : (b[2] + b[5]) / 2;
  const code = (surface & 15) + 16 * ((Math.imul(Math.round(px * 1.7) | 0, 0x9e3779b1) ^ Math.imul(Math.round(pz * 1.7) | 0, 0x85ebca6b)) >>> 13 & 3);
  // a flat sheet stood on edge keeps its v axis pointing up
  const stood = m && Math.abs(m[9]) > .7 * Math.hypot(m[8], m[9], m[10]) ? Math.sign(m[9]) : 0;
  const part = (v, k) => { const d = b[k + 3] - b[k]; return d > 1e-6 ? Math.round(255 * (v - b[k]) / d) : 0; };
  for (let i = 0; i < p.count; i += 3) {
    let x = 0, y = 0, z = 0;
    for (let j = i; j < i + 3; j++) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); }
    x = Math.abs(x); y = Math.abs(y); z = Math.abs(z);
    const flat = y >= x && y >= z, u = flat ? 0 : x > z ? 2 : 0, v = flat ? 2 : 1;
    const c = spanCode(size[u]) * 8 + (code & 7), d = spanCode(size[v]) * 8 + (code >> 3);
    for (let j = i; j < i + 3; j++) {
      const up = part(p.getComponent(j, v), v);
      out[at++] = part(p.getComponent(j, u), u); out[at++] = flat && stood < 0 ? 255 - up : up; out[at++] = c; out[at++] = d;
    }
  }
}

// Paving, for the kit's slabs and for the made ground of a site (target-ground.js). `q` is metres on the paving with a
// joint at every multiple of `cell`; qx and qy are its screen derivatives. Needs `uniform sampler2D wfkTile`.
export const pavingGLSL = /* glsl */ `
  // How much of a pixel a line covers: the pixel is px wide and d from the middle of a line 2h wide.
  float wfkLine(float d, float h, float px) {
    return clamp((min(d + .5 * px, h) - max(d - .5 * px, -h)) / px, 0., 1.);
  }
  float wfkHash(vec2 p) { p = fract(p * vec2(.1031, .1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  vec4 wfkRead(vec2 p, vec2 px, vec2 py, float metres) { return textureGrad(wfkTile, p / metres, px / metres, py / metres); }
  vec3 wfkPaving(vec3 c, vec2 q, vec2 qx, vec2 qy, vec2 cell, bool tar, bool joints, out float oily) {
    mat2 r1 = mat2(.819,.574,-.574,.819), r2 = mat2(.391,-.921,.921,.391);
    float pixel = max(length(qx), length(qy)) + 1e-4;
    vec2 across = max(abs(qx) + abs(qy), vec2(1e-4));
    vec4 grit = wfkRead(q, qx, qy, 1.9), fine = wfkRead(r2 * q, r2 * qx, r2 * qy, 7.3);
    vec4 mid = wfkRead(r1 * q, r1 * qx, r1 * qy, 41.), far = wfkRead(r2 * q, r2 * qx, r2 * qy, 317.);
    vec4 drag = wfkRead(q / vec2(9., 1.), qx / vec2(9., 1.), qy / vec2(9., 1.), 8.7);
    // Old concrete is a warm grey, pale where the laitance is still on it and dark where water stands.
    c *= tar ? mix(vec3(.93,.96,1.), vec3(1.16,1.1,1.), far.r) : mix(vec3(.93,.95,.96), vec3(1.17,1.1,.985), clamp(.7 * far.g + .5 * mid.r - .1, 0., 1.));
    c *= 1. + (tar ? .62 : .66) * (mid.r - .5) + (tar ? .7 : .78) * (far.r - .5) + .24 * (fine.r - .5) + .12 * (drag.r - .5);
    c *= 1. + (tar ? .8 : .42) * (grit.g - .5) * (1. - smoothstep(.01, .14, pixel)) + .22 * (grit.r - .5);
    float poor = smoothstep(.44, .7, .55 * far.r + .45 * mid.r), seam = 0.;
    if (joints) {
      vec2 lane = q / cell, id = floor(lane), off = abs(fract(lane + .5) - .5) * cell;
      float settled = 1. - smoothstep(.25, 1.1, pixel / min(cell.x, cell.y));
      float pour = wfkHash(id), day = wfkHash(floor(id / vec2(7., 2.)) + 71.);
      // Every bay is its own day's mix; whole runs were poured together; a few bays were broken out and cast again.
      c *= 1. + settled * ((tar ? .1 : .16) * (pour - .5)) + (1. - smoothstep(6., 30., pixel)) * (tar ? .13 : .3) * (day - .5);
      if (!tar) c *= 1. + settled * (pour > .97 ? .2 : pour < .03 ? -.17 : 0.);
      seam = max(wfkLine(off.x, .026, across.x), wfkLine(off.y, .026, across.y));
      float beside = exp(-min(off.x, off.y) * 4.) * settled;
      c *= 1. - .22 * beside * smoothstep(.38, .7, .6 * fine.r + .4 * mid.r);
      // corners break first
      float corner = off.x + off.y + .5 * (fine.r - .5);
      c *= 1. - .3 * step(.7, pour) * (1. - smoothstep(.0, .12 + pixel, abs(corner - .75 * pour))) * settled * (tar ? 0. : 1.);
    }
    // Cracks run through the poorer ground only. On asphalt most have been sealed with a black band.
    float crack = fine.b * smoothstep(.5, .75, mid.r) * poor * (1. - smoothstep(.03, .3, pixel));
    float seal = (tar ? 1. : .5) * mid.b * poor * (1. - smoothstep(.12, 1.6, pixel));
    c *= 1. - .5 * crack;
    // Patches are cut square and filled with a darker mix than the old surface round them.
    vec2 lot = q / vec2(23., 13.) + .37, in1 = abs(fract(lot) - .5) * vec2(23., 13.);
    float luck = wfkHash(floor(lot) + 9.), size = fract(luck * 91.);
    float cut = step(luck, tar ? .16 : .05) * step(in1.x, 1. + 9. * size) * step(in1.y, .7 + 4. * fract(luck * 577.));
    c *= 1. - (tar ? .3 : .24) * cut * (1. - smoothstep(2., 9., pixel));
    // Oil where things stand, tyre dirt in the direction of travel.
    oily = clamp(mid.a * smoothstep(.4, .7, far.r) * .9 + .55 * fine.a * smoothstep(.45, .7, mid.r) + .5 * smoothstep(.58, .85, drag.r) * poor, 0., 1.);
    c *= 1. - (tar ? .2 : .34) * oily;
    c = mix(c, vec3(.017,.017,.016), clamp(.75 * seam * (tar ? .4 : 1.) + .6 * seal, 0., .85));
    return c;
  }
`;
// How much of the finest shading this frame can afford: 1 all of it, .5 without the third size of wear, 0 without the
// second and without the fittings of roofs. Set for each frame from the live picture's pace (preview-pace.js).
const detailNow = {value: 1};
export function setDetail(v) { detailNow.value = v; }
export const surfaceUniforms = {wfkDetail: detailNow, wfkTile: {get value() { return surfaceTile(); }, set value(v) {}}};

// ---- The shader.
const f = String, K = Object.fromEntries(Object.entries(SURFACE).map(([k, v]) => [k, v + '.']));
const varyings = /* glsl */ `
  varying vec3 wfkPos, wfkNormal;
  varying vec4 wfkFace;
  flat varying vec2 wfkKind;
`;
// Colours are linear here. The rules follow the tones the models already use: metal returns radar strongly, sun-warmed
// metal is roofing, smooth paving returns almost none, plaster and boarding lie between.
const vertexHead = /* glsl */ `
  attribute vec4 skin;
  float wfkInfer(vec3 c, vec2 t, float up, vec2 span) {
    float light = dot(c, vec3(.2126,.7152,.0722));
    float high = max(c.r, max(c.g, c.b)), low = min(c.r, min(c.g, c.b)), vivid = (high - low) / max(high, .001);
    if (abs(t.x - .5) < .035 && t.y > .41 && t.y < .465 && c.b > c.r) return ${K.glass};
    if (t.x < .7 && c.g > 1.05 * c.r && c.g > 1.12 * c.b) return ${K.plain};
    if (light < .012 && t.x < .2) return ${K.plain};
    if (t.x < .235) {
      if (light > .62 || (vivid > .5 && light > .05)) return ${K.marking};
      if (light < .135 && vivid < .4) return ${K.asphalt};
      return vivid > .42 ? ${K.earth} : ${K.concrete};
    }
    if (light < .02 && t.x < .34) return ${K.rubber};
    if (t.x < .6) {
      if (t.x > .43 && t.x < .47 && t.y > .6) return ${K.membrane};
      if (abs(t.x - .3) < .03 && vivid < .25 && light > .3) return ${K.concrete};
      return light < .03 ? ${K.steel} : ${K.earth};
    }
    if (t.x < .77) {
      if (t.y > .6 && c.r > 1.5 * c.b) return ${K.tile};
      return light < .07 || vivid > .62 ? ${K.steel} : ${K.plaster};
    }
    if (t.y > .655 && t.y < .8 && (span.x < .01 || max(span.x, span.y) > 2.2)) return ${K.sheet};
    // a broad sloping face of painted metal is a roof
    if (up > .3 && up < .9995 && min(span.x, span.y) > 3.) return ${K.sheet};
    // a freight box: corrugated sides about 2.6 m high
    if (span.x > 5. && span.x < 14. && span.y > 2.1 && span.y < 3.1 && abs(up) < .3 && vivid > .2) return ${K.sheet};
    return vivid < .16 && light > .3 && light < .6 ? ${K.galvanised} : ${K.steel};
  }
`;
const vertexBody = /* glsl */ `
  {
    vec3 at = position, way = normal;
    float grown = 1.;
    #ifdef USE_INSTANCING
      mat3 turn = mat3(instanceMatrix);
      at = turn * at + vec3(instanceMatrix[3].x, 0., instanceMatrix[3].z); way = normalize(turn * way);
      grown = length(instanceMatrix[0].xyz);
    #endif
    wfkPos = at; wfkNormal = way;
    vec4 s = floor(skin * 255. + .5);
    vec2 size = floor(s.zw / 8.), rest = s.zw - 8. * size;
    // no skin on a mesh packed by hand, or on a unit shape an instance stretches: no edges are drawn there
    vec2 span = s.z > 7. && s.w > 7. && abs(grown - 1.) < .25 ? exp2((size - 6.) * .5) : vec2(0.);
    wfkFace = vec4(skin.xy * span, span);
    float code = s.z > 7. && s.w > 7. ? rest.x + 8. * rest.y : 0.;
    float kind = mod(code, 16.);
    #ifdef USE_COLOR
      vec3 pigment = color.rgb;
    #else
      vec3 pigment = vec3(.5);
    #endif
    if (kind < .5) kind = wfkInfer(pigment, tone, way.y, span);
    wfkKind = vec2(kind, floor(code / 16.));
  }
`;
const fragmentHead = /* glsl */ `
  uniform sampler2D wfkTile;
  uniform float wfkWet, wfkDetail;
  float wfkRough = 1., wfkGloss = 0., wfkPane = 0.;
  vec2 wfkRise = vec2(0.);
`;
const fragmentBody = /* glsl */ `
  if (wfSensor < .5 && wfkKind.x < ${f(SURFACE.plain - .5)}) {
    int kind = int(wfkKind.x + .5);
    vec3 paint = diffuseColor.rgb, n = normalize(wfkNormal), an = abs(n);
    vec3 dx = dFdx(wfkPos), dy = dFdy(wfkPos);
    // The projection that faces us most squarely. Its gradients are chosen with it, so the seam between two
    // projections on a rounded shape does not show.
    bool level = an.y > max(an.x, an.z) * .84, east = an.x > an.z;
    vec2 p = level ? wfkPos.xz : east ? wfkPos.zy : wfkPos.xy;
    vec2 px = level ? dx.xz : east ? dx.zy : dx.xy, py = level ? dy.xz : east ? dy.zy : dy.xy;
    float pixel = max(length(px), length(py)) + 1e-4;
    // (a sample at the rim of a face can lie outside it)
    vec2 span = wfkFace.zw, uv = clamp(wfkFace.xy, vec2(0.), span), step1 = max(abs(dFdx(wfkFace.xy)) + abs(dFdy(wfkFace.xy)), vec2(1e-4));
    bool known = span.x > 0.;
    vec2 rim = known ? min(uv, max(span - uv, 0.)) : vec2(9.);
    float edge = min(rim.x, rim.y);
    mat2 r1 = mat2(.819,.574,-.574,.819), r2 = mat2(.391,-.921,.921,.391);
    vec4 fine = textureGrad(wfkTile, p / 4.7, px / 4.7, py / 4.7);
    // (paving brings its own broad readings, and has no use for these unless it is wet: two reads fewer over the largest surfaces of any site)
    bool paved = level && (kind == ${SURFACE.concrete} || kind == ${SURFACE.asphalt});
    vec4 mid = vec4(.5), far = mid;
    if (!paved || wfkWet > .001) {
      mid = textureGrad(wfkTile, r1 * p / 31., r1 * px / 31., r1 * py / 31.);
      far = textureGrad(wfkTile, r2 * p / 263., r2 * px / 263., r2 * py / 263.);
    }
    float mottle = .42 * (fine.r - .5) + .62 * (mid.r - .5) + .5 * (far.r - .5);
    float grain = (fine.g - .5) * (1. - smoothstep(.02, .3, pixel));
    float light = dot(paint, vec3(.2126,.7152,.0722));
    // Nothing outdoors stays as bright or as pure as fresh paint.
    if (kind != ${SURFACE.marking}) {
      paint = mix(vec3(light), paint, .84);
      paint /= 1. + .62 * max(0., light - .42);
      // (roofs were laid in different years with whatever was to hand; walls of one compound are painted together)
      paint *= 1. + (wfkKind.y - 1.5) * (level && kind != ${SURFACE.concrete} && kind != ${SURFACE.asphalt} ? .13 : .045);
    }
    // Along a wall, rain runs down. On a pitched roof it runs across the short way of the sheet.
    bool wide = span.x >= span.y;
    float across = !known ? p.x : level && !wide ? uv.y : uv.x, stepAcross = level && !wide ? step1.y : step1.x;
    float down = !known ? p.y : level ? (wide ? uv.y : uv.x) : uv.y;
    vec2 run = vec2(across + 13.7 * wfkKind.y, down);
    vec4 wash = vec4(.5), runs = wash;
    // nothing runs down a pavement: two reads fewer over the largest surfaces of any site
    if (!level || (kind != ${SURFACE.concrete} && kind != ${SURFACE.asphalt} && kind != ${SURFACE.marking})) {
      vec2 rx = dFdx(run), ry = dFdy(run), w1 = vec2(3.1, 47.), w2 = vec2(17., 210.);
      if (wfkDetail > .25) wash = textureGrad(wfkTile, run / w1 + vec2(0., run.x * .0171), rx / w1, ry / w1);
      if (wfkDetail > .75) runs = textureGrad(wfkTile, run / w2 + .31, rx / w2, ry / w2);
    }
    float streak = .6 * smoothstep(.5, .86, .66 * wash.r + .34 * fine.r) + .5 * smoothstep(.48, .8, runs.r);
    float top = known && !level ? max(span.y - uv.y, 0.) : 9.;
    float tall = known && !level ? smoothstep(1.1, 2.6, span.y) : 0.;
    float foot = known && !level ? uv.y : max(0., wfkPos.y);
    float tiny = known ? 1. - smoothstep(.4, .9, max(span.x, span.y)) : 0.;      // a lamp glass or a bolt head keeps its paint
    vec3 dirt = vec3(.115,.098,.076), rust = vec3(.185,.092,.05);
    float rough = .9, gloss = 0., rusty = 0.;
    vec2 slope = vec2(0.);                                     // of the surface, per metre along uv
    if (kind == ${SURFACE.concrete} || kind == ${SURFACE.asphalt}) {
      bool tar = kind == ${SURFACE.asphalt};
      if (level) {
        // Poured in bays that fit the slab. Asphalt is laid in lanes along it.
        vec2 bay = tar ? vec2(wide ? 1e4 : 3.9, wide ? 3.9 : 1e4) : vec2(6.1, 5.3), cell = bay, q = p;
        bool jointed = known && max(span.x, span.y) > 7.;
        if (jointed) { cell = span / max(vec2(1.), floor(span / bay + .5)); q = uv; }
        #ifdef WF_OWN_PAVING
          jointed = false;
        #endif
        float oily;
        // two slabs of one size must not carry the same stains: the grid starts at the slab, the stains with the site
        vec2 shift = jointed ? cell * floor(vec2(wfkHash(vec2(wfkKind.y, span.x)), wfkHash(vec2(span.y, wfkKind.y))) * 40.) : vec2(0.);
        paint = wfkPaving(paint, q + shift, jointed ? dFdx(uv) : px, jointed ? dFdy(uv) : py, cell, tar, jointed, oily);
        // sand and dust blow in along the edges
        if (known && min(span.x, span.y) > 2.) paint = mix(paint, vec3(.3,.265,.205), .34 * exp(-edge * 1.5) * smoothstep(.3, .75, fine.r));
        rough = .95 - .2 * oily;
      } else {
        paint *= 1. + .26 * mottle + .3 * grain;
        // Shutter boards leave a lift line every 2.4 m. Damp climbs from the foot and rain drags soot from the coping.
        float lift = known && span.y > 3.5 ? wfkLine(abs(fract(uv.y / 2.4 + .5) - .5) * 2.4, .014, step1.y) : 0.;
        paint *= 1. - .34 * lift - .3 * tall * streak * exp(-top / 3.2);
        paint = mix(paint, dirt, .4 * exp(-foot / .55) * smoothstep(.2, .7, fine.r));
        rough = .93;
      }
    } else if (kind == ${SURFACE.sheet} || kind == ${SURFACE.galvanised}) {
      bool roof = level, thin = known && min(span.x, span.y) < .9;
      // Coloured sheet chalks and goes pale where the sun stands on it.
      light = dot(paint, vec3(.2126,.7152,.0722));
      // (a freight box or a painted wall fades as well, only more slowly)
      if (!roof) paint = mix(paint, vec3(light * 1.06 + .012), .3);
      if (roof) paint = mix(paint, vec3(light * 1.12 + .02), .3 + .3 * smoothstep(.3, .7, far.r));
      paint *= 1. + .3 * mottle + .1 * grain;
      if (!thin) {
        // Trapezoid ribs four to the metre, sheets a metre wide lapped every six metres down the slope.
        float rib = across * 4., tri = abs(fract(rib) - .5) * 2., px4 = stepAcross * 4.;
        float close = 1. - smoothstep(.3, .9, px4);
        float wall = smoothstep(.34, .42, tri) * (1. - smoothstep(.58, .66, tri));
        float lean = wall * sign(fract(rib) - .5) * .85 * close;
        slope = level && !wide ? vec2(0., lean) : vec2(lean, 0.);
        paint *= 1. - .16 * close * (1. - smoothstep(.3, .5, tri));
        float sheet = floor(across / 1.02 + .5), lap = abs(across / 1.02 + .5 - sheet - .5);
        float course = floor(down / 6.1), dye = wfkHash(vec2(sheet, course + 7. * wfkKind.y));
        float seen = 1. - smoothstep(.45, 1.7, stepAcross);
        paint *= 1. + seen * (.13 * (dye - .5) + (dye > .94 ? .16 : dye < .05 ? -.13 : 0.));
        paint *= 1. - .5 * wfkLine((.5 - abs(lap - .5) > .25 ? .5 : min(lap, 1. - lap)) * 1.02, .016, stepAcross);
        float end = abs(fract(down / 6.1 + .5) - .5) * 6.1;
        paint *= 1. - .3 * wfkLine(end, .025, level && !wide ? step1.x : step1.y);
        // Rust starts at the laps and at the cut ends, and runs.
        rusty = smoothstep(.55, .84, .5 * mid.r + .32 * far.g + .3 * wash.r) * (.2 + .6 * exp(-min(end, edge) * 1.3));
      } else rusty = .14 * smoothstep(.62, .85, fine.r);
      paint *= 1. - (roof ? .3 : .26 * tall * exp(-top / 4.)) * streak;
      if (!roof) paint = mix(paint, dirt, .38 * tall * exp(-foot / .6) * smoothstep(.15, .7, fine.r));
      else if (known && min(span.x, span.y) > 3.) paint *= 1. - .3 * exp(-edge * 1.9);
      rough = .56 + .3 * mid.r; gloss = kind == ${SURFACE.galvanised} ? .55 : .3;
      if (kind == ${SURFACE.galvanised}) rusty *= .8;
    } else if (kind == ${SURFACE.steel}) {
      float small = known ? 1. - smoothstep(.5, 2.4, min(span.x, span.y)) : .5;
      paint *= 1. + .22 * mottle + .1 * grain;
      if (known && !level && span.x > 4. && span.y > 4.) {
        // Plate courses welded one above another, as on a storage tank.
        float weld = wfkLine(abs(fract(uv.y / 2.35 + .5) - .5) * 2.35, .012, step1.y);
        float butt = wfkLine(abs(fract(uv.x / 6.2 + .37 * floor(uv.y / 2.35) + .5) - .5) * 6.2, .012, step1.x);
        paint *= 1. - .3 * max(weld, butt);
        paint *= 1. - .2 * streak * exp(-top / 5.);
      }
      float chip = smoothstep(.6, .72, .62 * fine.r + .38 * fine.g + .16 * exp(-edge * 14.) - .02);
      rusty = max(chip * .8 * (.4 + .6 * exp(-edge * 5.)), .7 * smoothstep(.6, .85, .5 * wash.r + .5 * mid.r));
      // Paint in use is kept up: only the edges and a few runs have gone.
      rusty *= .1 + .24 * small;
      paint = mix(paint, dirt, .3 * tall * exp(-foot / .5));
      rough = .6 + .25 * fine.r; gloss = .26;
    } else if (kind == ${SURFACE.glass}) {
      // A dark room behind a sheet of sky. Large sheets are divided by mullions and floor slabs.
      vec2 bay = vec2(1.45, 1.65), id = floor((known ? uv : p) / bay);
      float hole = 0., room = wfkHash(id + floor(wfkPos.xz * .11));
      if (known && (span.x > 2.6 || span.y > 2.6) && !level) {
        vec2 count = max(vec2(1.), floor(span / bay + .5)), cell = span / count, q = uv / cell, off = abs(fract(q + .5) - .5) * cell;
        id = floor(q); room = wfkHash(id + floor(wfkPos.xz * .11));
        hole = max(count.x > 1.5 ? wfkLine(off.x, .035, step1.x) : 0., count.y > 1.5 ? wfkLine(off.y, .03, step1.y) : 0.);
      }
      if (known && !level) hole = max(hole, max(wfkLine(rim.x, .045, step1.x), wfkLine(rim.y, .045, step1.y)));
      float blind = level ? 0. : step(.74, room) * smoothstep(.0, .03, fract((known ? uv.y : p.y) / 1.65) - (room - .74) * 3.);
      vec3 inside = paint * (.16 + .3 * room) + vec3(.004,.006,.007);
      inside = mix(inside, vec3(.21,.2,.175), .55 * blind * (1. - smoothstep(.3, 1.6, pixel)));
      paint = mix(inside, vec3(.23,.235,.235), hole);
      wfkPane = 1. - hole;
      paint = mix(paint, dirt, .12 * smoothstep(.4, .8, wash.r));
      rough = mix(.09, .6, hole); gloss = 1. - hole;
      slope = (fine.xy - .5) * .012;
    } else if (kind == ${SURFACE.plaster}) {
      paint *= 1. + .24 * mottle + .13 * grain;
      paint *= 1. - .34 * tall * streak * (.35 + .65 * exp(-top / 2.6));
      if (known && !level && span.x > 9.) {
        float joint = wfkLine(abs(fract(uv.x / 5.9 + .5) - .5) * 5.9, .012, step1.x);
        paint *= 1. - .3 * joint * step(3., span.y);
      }
      // Rendering stains green-black under the coping and brown where rain splashes back off the ground.
      paint = mix(paint, vec3(.085,.083,.066), .34 * tall * exp(-top / .7) * smoothstep(.36, .72, .5 * wash.r + .5 * fine.r));
      paint = mix(paint, dirt * 1.35, .46 * tall * exp(-foot / .5) * smoothstep(.12, .62, fine.r));
      paint = mix(paint, vec3(.33,.31,.28), .5 * smoothstep(.62, .78, mid.r + .3 * (fine.r - .5)) * (1. - smoothstep(.3, 2., pixel)));
      rough = .94;
    } else if (kind == ${SURFACE.tile}) {
      float rib = across * 3.6, row = down * 3., close = 1. - smoothstep(.25, .8, stepAcross * 3.6);
      float one = wfkHash(floor(vec2(rib, row)));
      paint *= 1. + close * (.3 * (one - .5) - .32 * smoothstep(.72, 1., fract(row))) + .42 * mottle;
      slope = (wide || !level ? vec2(1., 0.) : vec2(0., 1.)) * close * .8 * sin(6.283 * rib);
      paint = mix(paint, vec3(.055,.056,.042), .55 * smoothstep(.46, .8, .55 * mid.r + .45 * wash.r));
      rough = .88;
    } else if (kind == ${SURFACE.membrane}) {
      // Felt in metre strips under a scatter of grit. Water stands in the low places and leaves a dark ring.
      float strip = wfkLine(abs(fract(across / 1.05 + .5) - .5) * 1.05, .02, stepAcross);
      paint *= .9 + .4 * mottle + .22 * grain;
      paint *= 1. - .25 * strip;
      float pond = .6 * mid.r + .4 * fine.r;
      paint *= 1. - .36 * smoothstep(.53, .6, pond) + .2 * smoothstep(.6, .7, pond);
      if (known && level) paint *= 1. - .34 * exp(-edge * 1.4);
      rough = .92;
    } else if (kind == ${SURFACE.marking}) {
      // Paint on paving wears through to the stone and yellows. It never vanishes.
      float worn = smoothstep(.52, .78, .3 * fine.r + .52 * fine.g + .24 * mid.r) * (1. - smoothstep(.015, .09, pixel)) + .3 * smoothstep(.5, .75, mid.r);
      paint /= 1. + .5 * max(0., light - .3);
      paint = mix(paint * (1. + .2 * mottle), vec3(.17,.165,.155), .55 * worn);
      rough = .8;
    } else if (kind == ${SURFACE.rubber}) {
      paint = paint * (1. + .4 * mottle) + vec3(.012,.011,.009) * fine.r;
      paint = mix(paint, dirt, .3 * smoothstep(.45, .75, fine.r));
      rough = .85; gloss = .05;
    } else if (kind == ${SURFACE.timber}) {
      float board = across / .21, tone1 = wfkHash(vec2(floor(board), 3.));
      paint *= 1. + .3 * mottle + (1. - smoothstep(.06, .3, stepAcross)) * (.26 * (tone1 - .5)) ;
      paint *= 1. - .6 * wfkLine(abs(fract(board + .5) - .5) * .21, .006, stepAcross);
      rough = .92;
    } else {
      // Earth, stone, sandbags and canvas: grain and damp, no seams.
      paint *= 1. + .5 * mottle + .45 * grain;
      rough = .96;
    }
    // A flat roof carries a coping and the plant of the rooms under it. At the ranges a site is looked at from, a
    // unit is a few pixels of pale steel and its own shadow, so they are drawn here and cost no geometry. The way the
    // shadows fall is the sun's, found in the metres of this roof from how its position changes over the picture.
    float lowest = kind == ${SURFACE.concrete} ? 5.5 : 2.6, narrow = min(span.x, span.y);
    if (wfkDetail > .25 && level && known && n.y > .985 && wfkPos.y > lowest && narrow > 5. && max(span.x, span.y) < 150. && pixel < 2.6
        && kind != ${SURFACE.asphalt} && kind != ${SURFACE.marking} && kind != ${SURFACE.steel} && kind != ${SURFACE.rubber} && kind != ${SURFACE.glass} && kind != ${SURFACE.earth}) {
      vec3 ex = dFdx(-vViewPosition), ey = dFdy(-vViewPosition), way = (viewMatrix * vec4(wfSunWay, 0.)).xyz, up = normalize(cross(ex, ey));
      float rise = max(abs(dot(way, up)), .12), xx = dot(ex, ex), yy = dot(ey, ey), xy = dot(ex, ey), det = max(xx * yy - xy * xy, 1e-12);
      vec3 flatWay = (way - up * dot(way, up)) / rise;                   // metres along the roof for each metre of height
      vec2 g = vec2(dot(flatWay, ex), dot(flatWay, ey)), k = vec2(yy * g.x - xy * g.y, xx * g.y - xy * g.x) / det;
      vec2 thrown = dFdx(uv) * k.x + dFdy(uv) * k.y;
      float seen = 1. - smoothstep(1.1, 2.6, pixel), dark = 0.;
      // the coping, and the strip of roof it shades on the side the sun comes from
      vec2 out2 = max(-(uv + .62 * thrown), uv + .62 * thrown - span);
      dark = smoothstep(-.5 * pixel, .5 * pixel, max(out2.x, out2.y));
      paint = mix(paint, vec3(.36,.35,.325), .55 * wfkLine(edge, .22, pixel) * seen);
      // ventilators and condensers, in the cells the services come up through
      float unit = 0., cut = 0.;
      vec2 bed = vec2(6.7, 5.9), room = vec2(0.);
      for (int i = 0; i < 4; i++) {
        vec2 q = uv + thrown * (float(i) * .42), cell = floor(q / bed), in1 = q - (cell + .5) * bed;
        float draw = wfkHash(cell + 3. * wfkKind.y + floor(span)), size = fract(draw * 71.);
        vec2 half1 = vec2(.5 + .85 * size, .45 + .6 * fract(draw * 193.)), off = abs(in1 - (vec2(fract(draw * 37.), fract(draw * 131.)) - .5) * 2.6) - half1;
        vec2 inside1 = min((cell + .5) * bed, span - (cell + .5) * bed);
        float here = step(.66, draw) * step(2.4, min(inside1.x, inside1.y)) * (1. - smoothstep(-.5 * pixel, .5 * pixel, max(off.x, off.y)));
        if (i == 0) { unit = here; room = off; } else cut = max(cut, here);
      }
      dark = max(dark, cut * (1. - unit)) * seen;
      vec3 steel = vec3(.44,.45,.44) * (.8 + .5 * fine.r) * (1. - .45 * smoothstep(-.3, -.42, max(room.x, room.y)) * (1. - smoothstep(.2, .8, pixel)));
      paint = mix(paint, steel, unit * seen * .92);
      vec3 sky0 = wfSkyLight + 1e-3;
      paint *= mix(vec3(1.), sky0 / (sky0 + wfSunLight * max(wfSunWay.y, 0.)), .93 * dark);
      rusty *= 1. - unit;
    }
    rusty *= 1. - tiny;
    if (rusty > .001) {
      float eaten = clamp(rusty, 0., .85);
      paint = mix(paint, rust * (.65 + .9 * fine.r), eaten);
      rough = mix(rough, .93, eaten); gloss *= 1. - eaten;
    }
    // Less sky reaches the foot of a wall and the underside of an eave.
    float shut = 1. - tall * (.36 * exp(-foot / .4) + .24 * exp(-top / .35));
    if (!level && n.y < -.5) shut *= .82;
    // Rain darkens what soaks it up, and lies as a film on what does not.
    if (wfkWet > .001) {
      float open = smoothstep(-.1, .5, n.y), soak = 1. - gloss;
      float pool = level ? smoothstep(.45, .7, .6 * mid.r + .4 * far.r) : 0.;
      paint *= 1. - .36 * wfkWet * soak * (.35 + .65 * open);
      rough = mix(rough, .12, wfkWet * open * (.25 + .7 * pool));
      gloss = max(gloss, wfkWet * open * (.2 + .7 * pool));
      slope *= 1. - .8 * wfkWet * pool;
    }
    wfkRise = slope.x * vec2(dFdx(uv.x), dFdy(uv.x)) + slope.y * vec2(dFdx(uv.y), dFdy(uv.y));
    // a rough surface in raking light: the grain itself stands up
    float knap = (kind == ${SURFACE.glass} ? 0. : level ? .011 : .006) * (1. - smoothstep(.008, .06, pixel));
    if (knap > 0.) wfkRise += knap * vec2(dFdx(fine.g), dFdy(fine.g));
    wfkRough = rough / .85; wfkGloss = gloss;
    diffuseColor.rgb = max(paint * shut, vec3(.0025));
  }
`;
const normalBody = /* glsl */ `
  if (wfSensor < .5 && dot(wfkRise, wfkRise) > 0.) {
    vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a1 = cross(sy, normal), a2 = cross(normal, sx);
    float det = dot(sx, a1);
    vec3 pull = (wfkRise.x * a1 + wfkRise.y * a2) * sign(det) / max(abs(det), 1e-9);
    // seen edge-on the derivatives run away: hold the tilt, or one pixel in a thousand turns white
    if (!(dot(pull, pull) < 1e8)) pull = vec3(0.);
    normal = normalize(normal - pull * min(1., 1.1 / max(length(pull), 1e-6)));
  }
`;
const mirrorBody = /* glsl */ `
  if (wfSensor < .5 && wfkGloss > .003) {
    vec3 eye = isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition);
    float facing = clamp(dot(eye, normal), 0., 1.);
    float blur = clamp(roughnessFactor, 0., 1.);
    float fresnel = mix(.045, .085, wfkPane) + .915 * pow(1. - facing, 5.);      // a pane has two faces to mirror with
    vec3 way = inverseTransformDirection(reflect(-eye, normal), viewMatrix);
    float held = mix(1., fresnel, wfkPane) * mix(fresnel * 1.6 + .05, 1., wfkPane);
    outgoingLight += wfkGloss * held * (1. - .72 * blur) * wfkSky(way, blur) * mix(mix(vec3(1.), diffuseColor.rgb * 2.2, .4), vec3(1.), wfkPane);
    outgoingLight *= 1. - .5 * fresnel * wfkPane;
  }
`;

// Add the finish to a kit material's shader. Uniforms shared by every material keep one value a frame.
export function applySurface(shader, wet) {
  Object.assign(shader.uniforms, surfaceUniforms);
  shader.uniforms.wfkWet = wet;
  Object.assign(shader.uniforms, sky.uniforms);
  const only = code => '\n#ifndef WF_BARE\n' + code + '\n#endif\n';
  shader.vertexShader = only(varyings + vertexHead) + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + only(vertexBody));
  shader.fragmentShader = only(varyings + fragmentHead + pavingGLSL) + shader.fragmentShader
    .replace('#include <lights_pars_begin>', '#include <lights_pars_begin>' + only(sky.glsl))
    .replace('#include <color_fragment>', '#include <color_fragment>' + only(fragmentBody))
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + only('roughnessFactor = clamp(roughnessFactor * wfkRough, .05, 1.);'))
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + only(normalBody))
    .replace('#include <opaque_fragment>', only(mirrorBody) + '#include <opaque_fragment>');
}

// The kit's material. A copy keeps the defines and the default attribute values, which three.js drops: a finish made
// by cloning this one must stay bare if this one is, and must read no skin where a mesh has none.
export class KitMaterial extends THREE.MeshStandardMaterial {
  constructor(parameters) { super(parameters); this.defaultAttributeValues = {skin: [0, 0, 0, 0]}; }
  copy(source) {
    super.copy(source);
    this.defines = {...source.defines};
    this.defaultAttributeValues = {...source.defaultAttributeValues};
    return this;
  }
}

// Forest seen from above, for any ground shader.
//
// One 512 px tile holds 180 m of closed canopy: each crown has its own size,
// outline, height and leaf tone, emergent trees stand over the rest and dark
// gaps lie between. Two turned readings of it are mixed by a broad noise, so
// no repeat shows. All detail lives in the mip chain: it fades into the mean
// of the stand as crowns shrink below a pixel, at any grazing angle.
//
//   shader.uniforms.wfCanopyMap = canopyUniform();
//   fragment header:  canopyGLSL
//   vec2 lean;        // slope of the crowns, to add to a surface normal
//   vec3 albedo = forestCanopy(metres, dx, dy, towardSun, moist, lean);
//
// `metres`     ground position, x east, z south
// `dx`, `dy`   its change over one pixel (dFdx, dFdy, or a ray's footprint)
// `towardSun`  horizontal part of the unit vector to the sun, divided by its height
// `moist`      0 for dry scrubby woodland, 1 for wet closed forest
// The result is a linear albedo with the crowns' own light and shade in it. Its
// mean stays close to (.047, .062, .024). Use it for EO only.
import * as THREE from 'three';
import {random} from './target-water.js';

export const CANOPY_SPAN = 180;
const N = 512;
let tile;

// Exported for the tests: r light on top (1) to deep gap (0), g and b the slope
// east and south about .5, a the tone of the crown.
export function canopyPixels() {
  const rnd = random('canopy tile'), cells = 23, step = N / cells, crowns = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const big = rnd() < .09, small = !big && rnd() < .3;
    crowns.push({x: (i + .5 + .85 * (rnd() - .5)) * step, y: (j + .5 + .85 * (rnd() - .5)) * step, tone: rnd(),
      r: step * (big ? 1.02 : small ? .42 : .58 + .24 * rnd()), h: big ? 1.35 : small ? .55 + .2 * rnd() : .8 + .3 * rnd(),
      p: 6.28 * rnd(), lost: rnd() < .035});
  }
  const height = new Float32Array(N * N).fill(-.12), tone = new Float32Array(N * N).fill(.5);
  for (const c of crowns) {
    if (c.lost) continue;
    // A crown is a head of leaf masses: one in the middle, the rest round it.
    const masses = 5 + Math.floor(6 * rnd());
    for (let i = 0; i <= masses; i++) {
      const a = i * 2.39996 + c.p, d = i ? c.r * (.36 + .32 * rnd()) : 0, r = c.r * (i ? .34 + .2 * rnd() : .62);
      const mx = c.x + d * Math.cos(a), my = c.y + d * Math.sin(a), base = c.h * (1 - .5 * (d / c.r) ** 2) - r / step * .8, R = Math.ceil(r);
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const x = Math.round(mx) + dx, y = Math.round(my) + dy, e = Math.hypot(x - mx, y - my) / r;
        if (e >= 1) continue;
        const h = base + .85 * r / step * Math.sqrt(1 - e * e) + .07 * (rnd() - .5), o = ((y + N) % N) * N + (x + N) % N;
        if (h > height[o]) { height[o] = h; tone[o] = c.tone; }
      }
    }
  }
  const px = new Uint8Array(N * N * 4), byte = v => Math.max(0, Math.min(255, Math.round(255 * v)));
  const at = (x, y) => height[((y + N) % N) * N + (x + N) % N];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = y * N + x, h = height[o];
    // How far the leaves here lie below their surroundings.
    let round = 0;
    for (const [i, j] of [[7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]]) round += at(x + i, y + j) / 8;
    px[4 * o] = byte(.2 + .5 * Math.max(0, h) + .95 * (h - round));
    px[4 * o + 1] = byte(.5 - .9 * (at(x + 1, y) - at(x - 1, y)));
    px[4 * o + 2] = byte(.5 - .9 * (at(x, y + 1) - at(x, y - 1)));
    px[4 * o + 3] = byte(tone[o]);
  }
  return px;
}

const uniform = {value: null};
export function canopyUniform() {
  if (!tile) {
    tile = new THREE.DataTexture(canopyPixels(), N, N, THREE.RGBAFormat);
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping;
    tile.magFilter = THREE.LinearFilter;
    tile.minFilter = THREE.LinearMipmapLinearFilter;
    tile.anisotropy = 8;
    tile.generateMipmaps = tile.needsUpdate = true;
    uniform.value = tile;
  }
  return uniform;
}

export const canopyGLSL = /* glsl */ `
uniform sampler2D wfCanopyMap;
float canopyNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1., 0.), vec2(127.1, 311.7)),
    dot(i + vec2(0., 1.), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
vec3 forestCanopy(vec2 m, vec2 dx, vec2 dy, vec2 towardSun, float moist, out vec2 lean) {
  const float span = ${CANOPY_SPAN.toFixed(1)};
  const mat2 turn = mat2(.8, .6, -.6, .8) * 1.27;
  float px = max(length(dx), length(dy));
  // Stands of a few hundred metres: old forest, second growth, wet ground.
  float stand = canopyNoise(m / 310.), grove = canopyNoise(m.yx / 97. + 31.), hill = canopyNoise(m / 1170. + 7.);
  float pick = smoothstep(.36, .64, canopyNoise(m / 71. + 11.));
  vec4 a = textureGrad(wfCanopyMap, m / span, dx / span, dy / span);
  vec2 n = turn * m;
  vec4 b = textureGrad(wfCanopyMap, n / span + .37, turn * dx / span, turn * dy / span);
  vec4 c = mix(a, b, pick);
  // The second reading is turned. Turn its slope back.
  lean = mix(a.gb - .5, transpose(turn) * (b.gb - .5) / 1.6, pick) * 2.;
  // A crown is shaded by whatever stands between it and the sun.
  vec2 off = clamp(towardSun, -2.2, 2.2) * 3.1;
  float next = mix(textureGrad(wfCanopyMap, (m + off) / span, dx / span, dy / span).r,
    textureGrad(wfCanopyMap, turn * (m + off) / span + .37, turn * dx / span, turn * dy / span).r, pick);
  float fade = 1. - smoothstep(1.5, 9., px);
  float shadow = 1. - .55 * fade * smoothstep(.06, .38, next - c.r);
  // The mean of the tile's first channel is .61. Pull gaps down and tops up about it.
  float light = clamp(.4 + 1.08 * c.r, .12, 1.7) * shadow;
  light *= 1. + clamp(dot(lean, towardSun) * 1.9, -.5, .62);
  // Leaves: deep green, olive, fresh yellow-green and a few bronze or bare crowns.
  float t = clamp(.12 + .56 * c.a + .5 * (canopyNoise(m / 43. + 3.) - .28), 0., 1.), closed = clamp(.25 + .75 * moist + .5 * (stand - .5), 0., 1.);
  vec3 leaf = mix(vec3(.033, .050, .021), vec3(.055, .073, .026), smoothstep(.1, .72, t));
  leaf = mix(leaf, vec3(.079, .093, .031), smoothstep(.72, .98, t));
  leaf = mix(leaf, vec3(.086, .076, .044), smoothstep(.96, .99, c.a) * .55);
  leaf *= mix(vec3(1.34, 1.2, 1.12), vec3(.84, .92, .96), closed);
  leaf *= .5 + .42 * stand + .28 * grove + .34 * hill;
  return leaf * light * 1.12;
}
`;

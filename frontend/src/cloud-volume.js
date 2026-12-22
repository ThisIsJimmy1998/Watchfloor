// Continuous 3-D texture for the illuminated folds of a cumulus cloud.
// A periodic grid of overlapping domes gives billows and hollow seams
// between them. The remaining channels store the outward normal. This is
// only surface relief. Weather coverage stays on the exercise lattice.
import * as THREE from 'three';

const SIDE = 64, CELLS = 8, SIDE2 = SIDE * SIDE;
let samples;

function bake() {
  const cells = new Float32Array(CELLS ** 3 * 4), values = new Float32Array(SIDE ** 3);
  const data = new Uint8ClampedArray(4 * values.length);
  let seed = 373;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < cells.length; k += 4) {
    for (let j = 0; j < 3; j++) cells[k + j] = .1 + .8 * rnd();
    cells[k + 3] = .7 + .28 * rnd();
  }
  // Distances to the nearest two surfaces. Resolve rounded joins here
  // once so even the low-resolution sky can read a continuous field.
  const step = CELLS / SIDE, mask = CELLS - 1;
  for (let z = 0; z < SIDE; z++) for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const X = (x + .5) * step, Y = (y + .5) * step, Z = (z + .5) * step;
    const a = Math.floor(X), b = Math.floor(Y), c = Math.floor(Z);
    let top = -4, second = top;
    for (let k = c - 1; k <= c + 1; k++) for (let j = b - 1; j <= b + 1; j++) {
      const row = ((k & mask) * CELLS + (j & mask)) * CELLS;
      for (let i = a - 1; i <= a + 1; i++) {
        const offset = 4 * (row + (i & mask));
        const dx = X - i - cells[offset], dy = Y - j - cells[offset + 1], dz = Z - k - cells[offset + 2];
        const h = cells[offset + 3] - dx * dx - dy * dy - dz * dz;
        if (h > top) { second = top; top = h; }
        else if (h > second) second = h;
      }
    }
    const overlap = Math.max(0, .2 - top + second);
    values[(z * SIDE + y) * SIDE + x] = Math.sqrt(Math.max(.001, top + 1.25 * overlap * overlap));
  }
  const at = (x, y, z) => values[(x & (SIDE - 1)) + (y & (SIDE - 1)) * SIDE + (z & (SIDE - 1)) * SIDE2];
  for (let z = 0; z < SIDE; z++) for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const o = 4 * ((z * SIDE + y) * SIDE + x);
    data[o] = at(x, y, z) * 255;
    data[o + 1] = 128 + 440 * (at(x - 1, y, z) - at(x + 1, y, z));
    data[o + 2] = 128 + 440 * (at(x, y - 1, z) - at(x, y + 1, z));
    data[o + 3] = 128 + 440 * (at(x, y, z - 1) - at(x, y, z + 1));
  }
  return new Uint8Array(data.buffer);
}

export function cloudVolume() {
  samples ??= bake();
  const map = new THREE.Data3DTexture(samples, SIDE, SIDE, SIDE);
  map.wrapS = map.wrapT = map.wrapR = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}

// Sampled in metres, with different, non-parallel coordinate bases
// at successive scales. The coordinate is advected with the cloud deck.
export const cloudFolds = /* glsl */ `
uniform highp sampler3D hFolds;
uniform vec2 hFoldsShift;
vec3 foldsPoint(vec2 mapPoint, float y) { return vec3(mapPoint + hFoldsShift, y * 1.18); }
vec4 foldsAt(vec2 mapPoint, float y, float lod) {
  vec3 p = foldsPoint(mapPoint, y);
  vec4 a = textureLod(hFolds, p / 5350., max(0., lod - 6.38));
  const mat3 turn = mat3(.8, .6, 0., -.48, .64, .6, .36, -.48, .8);
  vec4 b = textureLod(hFolds, turn * p / 1850. + (a.gba - .5) * .084, max(0., lod - 4.85));
  vec4 c = textureLod(hFolds, turn * turn * p / 560. + (b.gba - .5) * .065, max(0., lod - 3.12));
  float thickness = dot(vec3(a.r, b.r, c.r) - .746, vec3(1.25, .66, .31));
  vec3 normal = a.gba - .5 + (b.gba - .5) * turn * .47 + (c.gba - .5) * turn * turn * .28;
  return vec4(thickness, normal);
}

// Short, translucent ice fibres high above the lower deck. Only the
// sky has these highlights, with a generous fade at the geometric horizon.
vec3 cirrus(vec3 ray, float b, vec3 sky) {
  float first, last;
  if (!shell(b, 11600., first, last) || last < 0. || hAlt > 10800.) return sky;
  vec3 at = hCam + ray * last;
  vec2 p = mapOf(at) + 1.47 * hFoldsShift;
  p = mat2(.8, .6, -.6, .8) * p;
  // (falling ice drawn out along the wind aloft: fine straight fibres that lean a little together, in patches, and only
  // where the weather field has moisture enough to have cloud near by)
  float sheet = textureLod(hNoise, p / 392000., 1.).r, lean = textureLod(hNoise, p / 210000. + .31, 1.5).r - .5;
  vec2 along = vec2(p.x, p.y + .16 * p.x * lean + 5200. * lean);
  float lod = log2(max(last * hPix * 4. / 60., 1.));
  float strand = textureLod(hNoise, along / vec2(118000., 9100.), 1.).r;
  float hair = textureLod(hNoise, along / vec2(47000., 2300.) + .17, max(0., lod - 3.)).r;
  float fine = textureLod(hNoise, along / vec2(16000., 610.) + .53, max(0., lod - 1.)).r;
  float moist = texture2D(hFar, (mapOf(at) - hFarBox.xy) / hFarBox.zw).r;
  float ice = smoothstep(.42, .78, sheet) * smoothstep(.36, .9, .52 * strand + .3 * hair + .22 * fine) * (.3 + .7 * smoothstep(.02, .3, moist));
  ice *= (1. - smoothstep(85000., 260000., last)) * (1. - smoothstep(7500., 10800., hAlt));
  float mu = dot(at, hSunDir) / (RE + 11600.);
  vec3 light = sunThrough(11600., mu) * hSunL;
  // thin ice throws the sun's light mostly forward: bright near the sun, a pale film away from it
  float toSun = max(dot(ray, hSunDir), 0.);
  return sky + ice * (light * (.035 + .05 * toSun * toSun + .3 * pow(toSun, 24.)) + .25 * (hCloudAmb - sky));
}
`;

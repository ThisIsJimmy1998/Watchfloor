// Weather is composited in the sensor's render target, before GSD enlargement,
// colour grading and recording. The only opaque mask is the one visible() samples.
import * as THREE from 'three';
import {steeringWind} from './weather-visuals.js';

const ALT = 1700, SCALE = 1 / 5200, RAD = Math.PI / 180;

export function cloudPath(tile, wx, lat, look, t, cover) {
  const a = look.azimuth * RAD, slope = ALT / Math.tan(Math.max(4, look.elevation) * RAD);
  const wind = steeringWind(wx, lat);
  const threshold = cover < .012 ? 2 : tile.threshold(cover);
  return {threshold, east: Math.sin(a) * slope, south: -Math.cos(a) * slope,
    u: -wind.x * t * SCALE, v: -wind.z * t * SCALE};
}

export function obscured(tile, path, x, z) {
  return tile.sample((x + path.east) * SCALE + path.u, (z + path.south) * SCALE + path.v) > path.threshold + .01;
}

// A seamless heightfield of overlapping domes for cloud-top relief. Bake slopes for
// lighting and use mip levels to lose fine structure as the ground footprint widens.
let detail;
function billows() {
  if (detail) return detail;
  const n = 256, cells = 8, h = new Float32Array(n * n), rgba = new Uint8ClampedArray(4 * n * n);
  let s = 64327;
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lobes = Array.from({length: cells * cells}, () => [random(), random(), .55 + .45 * random()]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x * cells / n, v = y * cells / n, col = Math.floor(u), row = Math.floor(v);
    let top = 0;
    for (let j = row - 1; j <= row + 1; j++) for (let i = col - 1; i <= col + 1; i++) {
      const [a, b, r] = lobes[((j + cells) % cells) * cells + (i + cells) % cells];
      top = Math.max(top, r - (u - i - a) ** 2 - (v - j - b) ** 2);
    }
    h[y * n + x] = Math.sqrt(top);
  }
  const at = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = 4 * (y * n + x);
    rgba[i] = 255 * at(x, y);
    rgba[i + 1] = 128 + 1500 * (at(x - 1, y) - at(x + 1, y));
    rgba[i + 2] = 128 + 1500 * (at(x, y - 1) - at(x, y + 1));
    rgba[i + 3] = random() * 255;
  }
  detail = new THREE.DataTexture(new Uint8Array(rgba.buffer), n, n);
  detail.wrapS = detail.wrapT = THREE.RepeatWrapping;
  detail.magFilter = THREE.LinearFilter;
  detail.minFilter = THREE.LinearMipmapLinearFilter;
  detail.generateMipmaps = detail.needsUpdate = true;
  return detail;
}

const vertexShader = `
varying vec2 ground;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  ground = w.xz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const fragmentShader = `
varying vec2 ground;
uniform sampler2D tile, lobes;
uniform vec2 drift, offset, shadow, phase, fall, strike;
uniform float threshold, rain, fog, flash, daylight, elevation, extent, seconds;
uniform vec3 sun;
uniform bool thermal, orbital;
const float scale = ${SCALE};
const mat2 turn = mat2(.8,.6,-.6,.8);

// Sample centres in WebGL are half a texel past the integer indices in tile.sample().
float base(vec2 uv) { return texture2D(tile, uv + .5 / vec2(textureSize(tile, 0))).r; }

// The gap between sunward samples gives the cloud bank a soft self-shadow
// at three different scales. The illuminated rim rolls off into cool skylight.
vec3 cloudLight(vec2 uv, float d, float edge, vec3 volume, float curl) {
  float height = smoothstep(-.05,.34,edge);
  float body = clamp(.43 * d + .25 * volume.x + .24 * height + .08 * curl, 0., 1.);
  if (thermal) return vec3(.39 - .24 * body - .06 * rain);
  vec2 toward = sun.xz;
  float slope = 3.6 * (base(uv - toward * .009) - base(uv + toward * .009));
  float lee = max(0., base(uv + toward * .034) - d - sun.y * .05)
            + max(0., base(uv + toward * .085) - d - sun.y * .13) * .63;
  vec3 normal = normalize(vec3(volume.y, .72, volume.z));
  float lit = clamp(.28 + dot(normal,sun) * .6 + .42 * slope - 1.85 * lee, 0., 1.);
  float rim = (1. - smoothstep(.0,.13,edge)) * smoothstep(.0,.4,slope);
  float warmth = 1. - smoothstep(.12,.49,sun.y);
  vec3 direct = mix(vec3(1.,.983,.938), vec3(1.,.57,.29), warmth);
  vec3 sky = mix(vec3(.415,.50,.60),vec3(.42,.37,.44),warmth);
  vec3 color = sky * (.82 + .27*body) + direct * (.52*lit + .09*body + .25*rim);
  color *= 1. - rain * (.22 + .14 * (1. - height));
  return mix(vec3(.10,.135,.21) * (.55 + body), color, daylight);
}

// Rain is a set of wind-sheared shafts below the deck. From orbit only the
// diffuse curtain is resolved. At slant angles it breaks into finer streamers.
float showers(vec2 p) {
  vec2 along = normalize(fall + vec2(.0001));
  vec2 q = vec2(dot(p,vec2(-along.y,along.x)),dot(p,along));
  float bands = texture2D(tile,q / vec2(1700.,4300.) + phase).r;
  if (orbital) return .15 + .32 * bands;
  // Only fall speed supplies vertical motion. The horizontal storm
  // advection is already included in the coordinate passed by the caller.
  q.y -= 7. * length(offset) / (${ALT}. * scale) * seconds;
  float streak = texture2D(lobes,q / vec2(940.,24000.)).a;
  float sheet = texture2D(lobes,q / vec2(3100.,62000.) + phase).a;
  return .12 + .36 * bands + .34 * sheet + .26 * smoothstep(.46,.91,streak);
}

void main() {
  vec2 uv = ground * scale + drift;
  vec2 cloud = uv + offset;
  float d = base(cloud), edge = d - threshold;
  // Use the existing quantile for visibility. Only the transition around
  // its boundary is feathered. The fine texture cannot open a new gap.
  // The far end of a shallow frame has a longer path through the surface layer.
  float distanceFactor = clamp(-dot(ground, offset) / extent, -.6,.8);
  float haze = .025 + .24 * pow(1. - elevation, 1.5);
  float mist = texture2D(tile,ground * .00052 + drift * .58 + phase).r;
  float air = haze + fog * (.20 + .27 * mist) * (1.2 - .65 * elevation);
  if (rain > 0.) air += .41 * rain * showers(ground + drift / scale);
  air = min(.66,air * (1. + .62 * distanceFactor));
  vec3 airColor = mix(vec3(.68,.775,.855),vec3(.92,.70,.55),1. - smoothstep(.02,.38,sun.y));
  airColor = mix(vec3(.066,.10,.16),airColor,daylight) * (1. - .22 * rain);
  if (thermal) { air *= .31; airColor = vec3(.39); }
  float shade = 0.;
  if (!thermal && threshold < 1.) {
    float occlusion = base(uv + shadow);
    shade = .38 * daylight * smoothstep(-.075,.10,occlusion - threshold);
  }
  // Compose ground shadow, then marine haze, then opaque tops, in premultiplied colour.
  vec4 result = vec4(airColor * air, air + shade * (1. - air));
  if (edge > -.07) {
    // Follow the slanted ray through the rising contours of the top. Keep
    // the footprint fixed at the deck datum so the projected gaps agree
    // with the sampling path, including for a sheared orbital crop.
    vec2 stepUV = offset * (.018 * elevation);
    vec2 top = cloud;
    for (int i = 1; i <= 5; ++i) {
      vec2 sampleUV = cloud + float(i) * stepUV;
      float h = base(sampleUV) - threshold + .046 * (base(sampleUV * 6. + phase) - .5);
      float weight = smoothstep(-.08,.08,h - .058 * float(i)) * smoothstep(0.,.16,edge);
      top = mix(top,sampleUV,weight);
    }
    vec2 p = top * 2.7 + phase;
    vec2 warp = vec2(base(p * 1.35),base(p.yx * 1.71)) - .5;
    // Deflect successive lobes with fine turbulence, avoiding flat
    // facets where two neighbouring towers merge.
    p += .095 * warp + .019 * (vec2(base(p * 4.),base(turn*p * 5.)) - .5);
    vec3 a = texture2D(lobes,p).rgb - .5;
    vec3 b = texture2D(lobes,turn * p * 3.16 + warp.yx * .19 + a.gb * .013).rgb - .5;
    vec3 c = texture2D(lobes,p * 10.3 + .05 * b.gb + .13 * warp).rgb - .5;
    float curl = base(turn * p * 6.2 + warp * .11);
    float tuft = .46 * a.r + .33 * b.r + .21 * c.r;
    vec3 volume = vec3(tuft + .5, .74 * a.gb + .68 * (b.gb * turn) + .47 * c.gb);
    float boundary = edge - .01;
    float erosion = clamp(1.55 * tuft + 1.9 * (curl - .5),-.65,.65) * min(.044,abs(boundary));
    float opacity = smoothstep(-.052,.052,boundary + erosion);
    vec3 color = cloudLight(top,base(top),edge,volume,curl);
    // From above a discharge lights the inside of the storm, with a narrow
    // branching channel diffused through the tops and a much broader halo.
    if (flash > 0.) {
      vec2 q = (ground - strike) / extent;
      float bend = base(vec2(q.y * 2.,strike.x * .001)) - .5;
      bend += .23 * (base(vec2(q.y * 11.,strike.y * .002)) - .5);
      float x = q.x + bend * .14 + q.y * (strike.x / extent * 2.);
      float fork = abs(x + .74 * (q.y - .035) + .015 * sin(q.y * 135.));
      float line = min(abs(x),fork + max(0.,.035 - q.y));
      float halo = exp(-dot(q,q) * 11.);
      float arc = exp(-line * 208.) * exp(-q.y*q.y * 41.);
      color += flash * vec3(.58,.72,1.) * (halo * (.34 + .65 * tuft) + 1.45 * arc);
    }
    result = mix(result,vec4(color,1.),opacity);
  }
  gl_FragColor = result;
}`;

export function createAtmosphere(tile) {
  const uniforms = {};
  for (const key of ['drift', 'offset', 'shadow', 'phase', 'fall', 'strike']) uniforms[key] = {value: new THREE.Vector2()};
  for (const key of ['threshold', 'rain', 'fog', 'flash', 'daylight', 'elevation', 'extent', 'seconds', 'thermal', 'orbital']) uniforms[key] = {value: 0};
  uniforms.sun = {value: new THREE.Vector3()};
  uniforms.tile = {value: tile.texture};
  uniforms.lobes = {value: billows()};
  const material = new THREE.ShaderMaterial({vertexShader, fragmentShader, uniforms,
    transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false});
  // Project on the ground, then displace the cloud lookup towards the observer.
  // A physical plane at 1700 m clips out of the camera at low elevation.
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material);
  mesh.renderOrder = 10;
  mesh.frustumCulled = false;
  function update(path, weather, look, t, extent) {
    const {sun, cover, seed, rain, fog, flash, daylight, wind, strike} = weather;
    const u = uniforms;
    mesh.scale.set(extent * 24, 1, extent * 24);
    u.sun.value.copy(sun);
    u.drift.value.set(path.u, path.v);
    u.offset.value.set(path.east, path.south).multiplyScalar(SCALE);
    u.shadow.value.set(sun.x, sun.z).multiplyScalar(ALT * SCALE / Math.max(.05, sun.y));
    u.phase.value.set((seed % 317) / 317, (seed % 241) / 241);
    u.fall.value.set(wind.x + 7 * path.east / ALT, wind.z + 7 * path.south / ALT);
    u.strike.value.set(strike.x, strike.z).multiplyScalar(extent * .72);
    u.threshold.value = path.threshold;
    u.rain.value = rain;
    u.fog.value = fog;
    u.flash.value = look.mode === 'EO' && cover > 0 ? flash : 0;
    u.daylight.value = daylight;
    u.elevation.value = Math.sin(Math.max(4, look.elevation) * RAD);
    u.extent.value = extent;
    u.seconds.value = t;
    u.thermal.value = look.mode === 'IR';
    u.orbital.value = !!look.orbital;
  }
  return {mesh, update, dispose() { mesh.geometry.dispose(); material.dispose(); }};
}

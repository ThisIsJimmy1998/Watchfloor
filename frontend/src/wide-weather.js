// The exercise's weather as the weather of the whole globe. The coloured chart overlay and the
// natural cloud both read the one field made here: toggling the chart or rewinding the watch
// must not change the other.
//
// The field is weather-field.js's density(): one function of latitude, longitude and time. It was
// drawn only over the forecast box because a whole Earth of it is too much to sample in JavaScript,
// so it is evaluated on the graphics card instead: the same lattice hash in integer arithmetic
// (exact in GLSL ES 3.00), the same octaves and the same travelling systems, baked into one
// equirectangular texture for the instant either side of the watch clock and blended between them.
// What the globe shows is therefore the number the rules read, wherever the rules read it.
//
// density() is laid out in degrees and was never asked to meet itself round the back of the Earth:
// it has an edge at the antimeridian and pinches at the poles. worldDensity() is density() over
// everything the exercise touches and is made seamless where nothing does: across 160-180 degrees
// the field carried on from the other side is faded in, and from 48 degrees toward each pole a copy
// laid out on a plane about the pole takes over (degrees of longitude are half their length by 60).
import * as THREE from 'three';
import {density} from './weather-field.js';

const INTERVAL = 600;                    // seconds of the watch between baked instants
const COLS = 2048, ROWS = 1024;          // 0.18 degrees a texel: the old chart's own resolution, over the whole Earth
const SEAM = 160, POLE = [48, 66];       // degrees: where the joins are made, clear of the theatre
const MEAN = .32;                        // about what the deck averages: fading two fields together flattens them round it
const MAX_SYSTEMS = 12;
export const WIDE = {INTERVAL, COLS, ROWS, SEAM, POLE};
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const wrap = lon => lon >= -180 && lon < 180 ? lon : ((lon + 180) % 360 + 360) % 360 - 180;       // (a longitude already in range is left bit for bit)
// Two fields faded together lose contrast; give it back about the mean so the join has the same broken sky.
const join = (a, b, k) => k <= 0 ? a : unit(MEAN + ((1 - k) * a + k * b - MEAN) / Math.sqrt(k * k + (1 - k) * (1 - k)));

// density() with its edge at the antimeridian closed. Identical to density() for |lon| <= 160.
function ringed(wx, lat, lon, hours) {
  const here = density(wx, lat, lon, hours), over = Math.abs(lon) - SEAM;
  if (over <= 0) return here;
  return join(here, density(wx, lat, lon - Math.sign(lon) * 360, hours), .5 * smooth(0, 180 - SEAM, over));
}
// The seamless field. Identical to density() wherever |lat| <= 48 and |lon| <= 160.
export function worldDensity(wx, lat, lon, hours) {
  lon = wrap(lon);
  const far = smooth(POLE[0], POLE[1], Math.abs(lat));
  if (far <= 0) return ringed(wx, lat, lon, hours);
  // a plane about the pole, a degree of arc to a unit, set down well away from every travelling system
  const r = 90 - Math.abs(lat), a = lon * Math.PI / 180;
  const polar = density(wx, r * Math.sin(a), (lat > 0 ? 400 : 520) + r * Math.cos(a), hours);
  return far >= 1 ? polar : join(ringed(wx, lat, lon, hours), polar, far);
}

// ---- the same field in GLSL ES 3.00. Keep this beside the JavaScript it mirrors, line for line.
const f = v => Number.isInteger(v) ? v + '.' : String(v);
export const fieldShader = /* glsl */`
uniform int wxSeed, wxCount;
uniform vec4 wxFlow;                               // degrees an hour east and north, base, gain
uniform vec4 wxSysA[${MAX_SYSTEMS}], wxSysB[${MAX_SYSTEMS}], wxSysC[${MAX_SYSTEMS}], wxSysD[${MAX_SYSTEMS}];
float wxHash(int ix, int iy, int s) {
  uint h = uint(ix) * 374761393u + uint(iy) * 668265263u + uint(s) * 2147483647u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  h = h ^ (h >> 16u);
  return float(h & 0xFFFFFFu) / 16777216.;
}
float wxNoise(float x, float y, int s) {
  float x0 = floor(x), y0 = floor(y), fx = x - x0, fy = y - y0;
  int ix = int(x0), iy = int(y0);
  fx = fx * fx * (3. - 2. * fx); fy = fy * fy * (3. - 2. * fy);
  float a = wxHash(ix, iy, s), b = wxHash(ix + 1, iy, s), c = wxHash(ix, iy + 1, s), d = wxHash(ix + 1, iy + 1, s);
  return (a + (b - a) * fx) * (1. - fy) + (c + (d - c) * fx) * fy;
}
float wxFbm(float x, float y, int s, int octaves) {
  float sum = 0., amp = 1., total = 0., scale = 1.;
  for (int o = 0; o < 4; o++) {
    if (o >= octaves) break;
    sum += amp * wxNoise(x * scale, y * scale, s + 101 * o);
    total += amp; amp *= .5; scale *= 2.;
  }
  return sum / total;
}
float wxUnit(float v) { return clamp(v, 0., 1.); }
float wxDensity(float lat, float lon, float t) {
  int s = wxSeed;
  float u = wxFlow.x, v = wxFlow.y;
  float xa = (lon - u * t) / 3.2, ya = (lat - v * t) / 3.2;
  float xb = (lon - 1.1 * u * t) / 1.3 + 40., yb = (lat - 1.1 * v * t) / 1.3 + 40.;
  float warp = wxNoise(xa * .7 + 9., ya * .7 + 9., s + 7) - .5;
  float deck = .62 * wxFbm(xa + warp, ya - warp, s, 4) + .38 * wxFbm(xb, yb, s + 31, 3);
  float a8 = (lat - 8.) / 6., a22 = (lat - 22.) / 5.;
  float trough = .05 * exp(-a8 * a8) - .05 * exp(-a22 * a22);
  float env = wxFbm((lon - u * t) / 9. + 5., (lat - v * t) / 9. + 5., s + 77, 2);
  float d = wxUnit((deck + trough + .55 * (env - .5) - wxFlow.z) * wxFlow.w) * .84;
  if (wxCount == 0) return d;
  float tex = .55 + .45 * wxFbm((lon - u * t) / .9 + 3., (lat - v * t) / .9, s + 55, 3);
  float cs = cos(radians(lat));
  for (int i = 0; i < ${MAX_SYSTEMS}; i++) {
    if (i >= wxCount) break;
    vec4 A = wxSysA[i], B = wxSysB[i], C = wxSysC[i], D = wxSysD[i];       // kind lat0 lon0 peak | dlat dlon t0 t1 | size width rot bend | spin phase
    float k = 1.;
    if (A.x > .5) { float x = (t - B.z) / (B.w - B.z); k = x <= 0. || x >= 1. ? 0. : min(1., min(x / .3, (1. - x) / .3)); }
    if (k <= 0.) continue;
    float dx = (lon - (A.z + B.y * t)) * 111.2 * cs, dy = (lat - (A.y + B.x * t)) * 111.2, val;
    if (A.x < .5) {
      float r = length(vec2(dx, dy)) + 1e-6, th = atan(dy, dx), R = C.x;
      float q = r / (.42 * R), cdo = exp(-q * q), e = r / 26., eye = 1. - exp(-e * e), o = r / (1.7 * R);
      float arms = .5 + .5 * cos(2. * (th + 2.3 * log(r / 45. + 1.) - D.x * t - D.y));
      val = wxUnit(1.05 * cdo * eye + .9 * exp(-o * o) * pow(arms, 1.3) * (.5 + .5 * tex));
    } else if (A.x < 1.5) {
      float c = cos(C.z), sn = sin(C.z);
      float along = dx * c + dy * sn;
      float across = -dx * sn + dy * c + C.w * along * along / C.x;
      float wid = C.y * (.7 + .6 * wxNoise(along / 180. + 3., C.x, s + 5));
      float p = across / wid, l = along / C.x; l *= l;
      val = exp(-p * p) * exp(-l * l) * (.4 + .6 * tex);
    } else {
      float q = length(vec2(dx, dy)) / C.x;
      val = exp(-q * q) * (.35 + .65 * tex);
    }
    d = max(d, wxUnit(val * k * A.w));
  }
  return d;
}
float wxJoin(float a, float b, float k) {
  return k <= 0. ? a : wxUnit(${f(MEAN)} + ((1. - k) * a + k * b - ${f(MEAN)}) / sqrt(k * k + (1. - k) * (1. - k)));
}
float wxRinged(float lat, float lon, float t) {
  float here = wxDensity(lat, lon, t), over = abs(lon) - ${f(SEAM)};
  if (over <= 0.) return here;
  return wxJoin(here, wxDensity(lat, lon - sign(lon) * 360., t), .5 * smoothstep(0., ${f(180 - SEAM)}, over));
}
// lon in [-180, 180)
float wxWorld(float lat, float lon, float t) {
  float far = smoothstep(${f(POLE[0])}, ${f(POLE[1])}, abs(lat));
  if (far <= 0.) return wxRinged(lat, lon, t);
  float r = 90. - abs(lat), a = radians(lon);
  float polar = wxDensity(r * sin(a), (lat > 0. ? 400. : 520.) + r * cos(a), t);
  return far >= 1. ? polar : wxJoin(wxRinged(lat, lon, t), polar, far);
}`;

const KIND = {typhoon: 0, front: 1, cluster: 2};
// The exercise's weather as the uniforms of fieldShader.
export function fieldUniforms(wx) {
  const vectors = () => Array.from({length: MAX_SYSTEMS}, () => new THREE.Vector4());
  const A = vectors(), B = vectors(), C = vectors(), D = vectors(), systems = (wx?.systems || []).slice(0, MAX_SYSTEMS);
  systems.forEach((m, i) => {
    A[i].set(KIND[m.kind] ?? 2, m.lat0, m.lon0, m.peak);
    B[i].set(m.dlat, m.dlon, m.t0, m.t1);
    C[i].set(m.kind === 'front' ? m.len_km : m.r_km, m.wid_km || 0, m.rot || 0, m.bend || 0);
    D[i].set(m.spin || 0, m.phase || 0, 0, 0);
  });
  return {wxSeed: {value: (wx?.noise_seed ?? 0) | 0}, wxCount: {value: systems.length},
    wxFlow: {value: new THREE.Vector4(wx?.flow?.u ?? 0, wx?.flow?.v ?? 0, wx?.base ?? .37, wx?.gain ?? 2.3)},
    wxSysA: {value: A}, wxSysB: {value: B}, wxSysC: {value: C}, wxSysD: {value: D}};
}

const bakeVertex = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const bakeFragment = `
precision highp float; precision highp int;
varying vec2 vUv;
uniform float wxHours;
${fieldShader}
void main() {
  vec2 ll = (vUv - .5) * vec2(360., 180.);
  gl_FragColor = vec4(vec3(wxWorld(ll.y, ll.x, wxHours)), 1.);
}`;

// Two adjacent instants of the field, one texture each. A forward or reverse step of the clock
// reuses one of them; a seek bakes both. `update(t, renderer)` returns true when it baked.
export function createWideWeather(wx) {
  const flow = wx?.flow, cyclone = wx?.systems?.find(system => system.kind === 'typhoon');
  const target = () => {
    const rt = new THREE.WebGLRenderTarget(COLS, ROWS, {depthBuffer: false, stencilBuffer: false, format: THREE.RGBAFormat, type: THREE.UnsignedByteType,
      magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping});
    rt.texture.colorSpace = THREE.NoColorSpace;
    return {rt, slot: null};
  };
  const pair = [target(), target()];
  const material = new THREE.ShaderMaterial({vertexShader: bakeVertex, fragmentShader: bakeFragment, uniforms: {...fieldUniforms(wx), wxHours: {value: 0}}, depthTest: false, depthWrite: false});
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false; scene.add(quad);
  const uniforms = {
    wxFieldA: {value: pair[0].rt.texture}, wxFieldB: {value: pair[1].rt.texture}, wxBlend: {value: 0}, wxFlashes: {value: 1},
    wxVortex: {value: new THREE.Vector4(0, 0, 0, 0)},
    // Angular drift per second, sea roughness and a phase for local detail.
    wxWind: {value: new THREE.Vector4((flow?.u ?? 0) / 3600, (flow?.v ?? 0) / 3600,
      Math.min(1, (flow?.knots ?? 0) / 30), ((wx?.noise_seed ?? 0) >>> 0) % 65521 / 65521)},
  };
  let baked = 0;
  function bake(entry, slot, renderer) {
    const keep = renderer.getRenderTarget(), tone = renderer.toneMapping, auto = renderer.autoClear;
    material.uniforms.wxHours.value = slot * INTERVAL / 3600;
    renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = true;
    renderer.setRenderTarget(entry.rt); renderer.render(scene, camera); renderer.setRenderTarget(keep);
    renderer.toneMapping = tone; renderer.autoClear = auto;
    entry.slot = slot; baked++;
  }
  // The slots either side of a time, and how far between them the time lies.
  const slotsAt = t => { const slot = Math.floor(t / INTERVAL); return {slot, fraction: t / INTERVAL - slot}; };
  function update(t, renderer, flashes = 1) {
    if (!wx || !renderer) return false;
    const {slot, fraction} = slotsAt(t), before = baked;
    let a = pair.find(e => e.slot === slot), b = pair.find(e => e.slot === slot + 1);
    if (!a) { a = pair.find(e => e !== b); bake(a, slot, renderer); }
    if (!b) { b = pair.find(e => e !== a); bake(b, slot + 1, renderer); }
    uniforms.wxFieldA.value = a.rt.texture; uniforms.wxFieldB.value = b.rt.texture;
    uniforms.wxBlend.value = fraction;
    uniforms.wxFlashes.value = flashes;
    if (cyclone) {
      const hours = t / 3600;
      uniforms.wxVortex.value.set(cyclone.lon0 + cyclone.dlon * hours, cyclone.lat0 + cyclone.dlat * hours,
        cyclone.r_km / 111.2, cyclone.spin * hours);
    }
    return baked !== before;
  }
  // What the card baked against what JavaScript computes, at texels spread over the globe and over the
  // forecast area: the largest difference, in density. (An 8-bit texel holds a value to 1/510.)
  function check(renderer, points = 240) {
    const entry = pair.find(e => e.slot != null);
    if (!entry || !renderer) return null;
    const hours = entry.slot * INTERVAL / 3600, px = new Uint8Array(4), box = wx.box || {lat: [-60, 60], lon: [-150, 150]};
    let worst = 0, worstBox = 0, s = 9781;
    const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < points; i++) {
      const inBox = i % 2 === 0;
      const lat0 = inBox ? box.lat[0] + rnd() * (box.lat[1] - box.lat[0]) : -90 + 180 * rnd(), lon0 = inBox ? box.lon[0] + rnd() * (box.lon[1] - box.lon[0]) : -180 + 360 * rnd();
      const x = Math.min(COLS - 1, Math.floor((lon0 + 180) / 360 * COLS)), y = Math.min(ROWS - 1, Math.floor((lat0 + 90) / 180 * ROWS));
      renderer.readRenderTargetPixels(entry.rt, x, y, 1, 1, px);
      const lat = (y + .5) / ROWS * 180 - 90, lon = (x + .5) / COLS * 360 - 180, error = Math.abs(px[0] / 255 - worldDensity(wx, lat, lon, hours));
      worst = Math.max(worst, error); if (inBox) worstBox = Math.max(worstBox, Math.abs(px[0] / 255 - density(wx, lat, lon, hours)));
    }
    return {points, hours, worst, worstInForecastArea: worstBox, bakes: baked};
  }
  function dispose() { for (const e of pair) e.rt.dispose(); material.dispose(); quad.geometry.dispose(); }
  return {uniforms, update, check, dispose, slotsAt, slots: () => pair.map(e => e.slot), material};
}

// ---- the natural cloud on the globe, from that field. Both the upper surface and its projected
// shadow use this same sample. reliefMap already contains a seamless ridged heightfield and its slopes.
// The detail is laid out in degrees with whole numbers of tiles round the Earth, so it has no seam at the
// antimeridian; toward the poles, where degrees of longitude close up, a copy laid out on a plane about
// the pole takes over, as the field itself does.
export const wideWeatherShader = /* glsl */`
uniform vec4 wxWind;
uniform sampler2D wxFieldA, wxFieldB;
uniform vec4 wxVortex;
uniform float wxBlend, wxFlashes;

vec2 weatherDegrees(vec2 uv) {
  return (vec2(fract(uv.x),uv.y) - .5) * vec2(360.,180.);
}
// The field at a map coordinate: 0 clear, .12 cloud begins, .62 rain, .86 severe convection.
float stormAt(vec2 uv) {
  return mix(texture2D(wxFieldA, uv).r, texture2D(wxFieldB, uv).r, wxBlend);
}
// Billow height (z) and its east and north slopes, from coordinates in degrees.
vec3 wxBillows(vec2 p, vec2 spun, float fine) {
  mat2 turn = mat2(.8,.6,-.6,.8);
  vec4 bank = texture2D(reliefMap, ${(115 / 360).toFixed(8)}*spun) - .5;
  vec4 cell = texture2D(reliefMap, turn*spun + .13*bank.ba) - .5;
  vec4 crown = texture2D(reliefMap, 4.3*p + .11*cell.ba) - .5;
  float billow = .60*bank.b + .55*cell.a + .32*crown.a + .055;
  vec2 slope = .72*bank.rg + .84*cell.rg*turn + .61*crown.rg;
  if (fine > 0.) {
    vec4 tuft = texture2D(reliefMap, 17.*turn*p + .16*crown.ba) - .5;
    vec4 mist = texture2D(reliefMap, 74.*p + .15*tuft.ba) - .5;
    billow += fine*(.20*tuft.a + .12*mist.a);
    slope += fine*(.38*tuft.rg*turn + .20*mist.rg);
  }
  return vec3(slope, billow);
}
// Return opacity, cloud-top height and storm intensity. 'fine' (0 to 1) adds the two smallest sizes of billow.
vec3 bankAt(vec2 uv, out vec2 slope, float fine) {
  vec2 ll = weatherDegrees(uv);
  float storm = stormAt(uv);
  float cover = smoothstep(.12, .80, storm);
  slope = vec2(0.);
  if (cover <= 0.) return vec3(0., 0., storm);

  // Broad banks divide into turrets and fine wind-sheared filaments.
  // The noise drifts, but never moves the underlying weather systems twice.
  vec2 drift = wxWind.xy * time, phase = wxWind.w * vec2(11.,17.);
  vec2 p = ll - drift + phase;
  vec2 spun = p;
  // Carry detail around the moving eye with the field's logarithmic arms.
  // Only the fine structure winds up. The seed still sets the footprint.
  if (wxVortex.z > 0.) {
    vec2 d = ll - wxVortex.xy;
    float r = length(d);
    if (r < 1.75*wxVortex.z) {
      float turnAngle = (1.16*log((r+.405)/(1.5*wxVortex.z+.405)) - .16*wxVortex.w)
                      * (1.-smoothstep(.52,1.75,r/wxVortex.z));
      float sn = sin(turnAngle), cs = cos(turnAngle);
      spun += mat2(cs, sn, -sn, cs)*d - d;
    }
  }
  float polar = smoothstep(50., 68., abs(ll.y));
  vec3 detail = vec3(0.);
  if (polar < 1.) detail = wxBillows(p, spun, fine);
  if (polar > 0.) {
    // a plane about the pole: a degree of arc to a unit, east and north turned back into the map's
    float a = radians(ll.x), r = 90. - abs(ll.y), sn = sin(a), cs = cos(a), up = ll.y > 0. ? -1. : 1.;
    vec2 q = r*vec2(cs, sn) + (ll.y > 0. ? 31. : 77.) - drift + phase;
    vec3 flat_ = wxBillows(q, q, fine);
    detail = mix(detail, vec3(dot(flat_.xy, vec2(-sn, cs)), up*dot(flat_.xy, vec2(cs, sn)), flat_.z), polar);
  }
  float billow = detail.z;
  slope = detail.xy;
  float alpha = smoothstep(.12, .88, cover + 6.4*cover*(1.-cover)*billow);
  float height = clamp(.21*cover + .45*storm + 1.14*billow, 0., 1.);
  return vec3(alpha, height, storm);
}

// Diffuse intracloud light, localized to strong cells. The pulse falls to
// zero before its slot changes, so neither replay nor seeking needs a timer.
float stormLight(vec2 uv, float storm, vec2 slope) {
  if (wxFlashes <= 0. || storm <= .72) return 0.;
  vec2 p = weatherDegrees(uv) * 2.3 + wxWind.w;
  vec2 cell = floor(p);
  float seed = fract(dot(cell, vec2(.2317,.7371)) + wxWind.w);
  float phase = fract(seed * (seed + 19.31) + time/(13. + 21.*seed));
  vec2 delta = fract(p) - .5 + .22*slope;
  float pulse = smoothstep(0.,.004,phase) * (1.-smoothstep(.004,.027,phase));
  return wxFlashes * pulse * smoothstep(.72,.92,storm) * exp(-23.*dot(delta,delta));
}
`;

// ---- the chart overlay: the same field in the forecaster's colours, over the whole Earth.
// Grey-white is cloud, green to yellow rain, red to magenta severe convection.
export const chartVertex = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const chartFragment = /* glsl */`
varying vec2 vUv;
uniform sampler2D wxFieldA, wxFieldB;
uniform float wxBlend, opacity, cloudInk, rainInk;
void main() {
  float d = mix(texture2D(wxFieldA, vUv).r, texture2D(wxFieldB, vUv).r, wxBlend);
  // the chart's own colours (they were painted in a canvas, in display values)
  vec3 ink = vec3(236., 241., 243.) / 255.;
  float a = clamp((d - .12) / .5, 0., 1.) * .8 * cloudInk;
  // band edges a texel of the screen wide, however near the camera comes
  float w = max(fwidth(d), .004);
  float rain = smoothstep(.62 - w, .62 + w, d), severe = smoothstep(.86 - w, .86 + w, d);
  float k = clamp((d - .62) / .2, 0., 1.), k2 = clamp((d - .86) / .1, 0., 1.);
  ink = mix(ink, vec3(120. + 115. * k, 205. + 20. * k, 110. - 50. * k) / 255., rain); a = mix(a, rainInk * 215. / 255., rain);
  ink = mix(ink, vec3(235., 70. - 30. * k2, 60. + 130. * k2) / 255., severe); a = mix(a, min(1., rainInk + .2) * 235. / 255., severe);
  if (a <= .003) discard;
  // display values to light, then through the renderer's own tone curve as the painted chart went
  gl_FragColor = vec4(pow(ink, vec3(2.2)), a * opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const _test = {ringed, join, wrap, KIND, MAX_SYSTEMS};

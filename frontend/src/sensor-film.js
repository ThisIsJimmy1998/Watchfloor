// Finish the overhead picture at its sampled resolution, before the
// viewfinder enlarges it. The archive and the live image use the same pass.
import * as THREE from 'three';

// Contact shading for nearby surfaces. Opposite taps cancel on an
// uninterrupted slope. Discard large gaps so the sky cannot cast a halo.
export const contacts = /* glsl */ `
uniform sampler2D wfDepth;
uniform vec3 wfLens;  // reciprocal near and far, pixels per radian
float wfDip(vec2 uv, float centre) {
  float neighbour = mix(wfLens.x, wfLens.y, texture2D(wfDepth, uv).x);
  float px = (neighbour - centre) / max(neighbour, 1e-7) * wfLens.z;
  return clamp(px * .38, -1., 1.) * (1. - smoothstep(9., 46., abs(px)));
}
float wfPair(vec2 uv, vec2 shift, float centre) {
  return max(0., wfDip(uv + shift, centre) + wfDip(uv - shift, centre) - .035);
}
float wfContact(vec2 uv) {
  float depth = texture2D(wfDepth, uv).r;
  if (depth > .999999) return 1.;
  float centre = mix(wfLens.x, wfLens.y, depth);
  // A single 24-bit depth step can project to several pixels through
  // a narrow lens near the runway. At that range a smooth tank wall
  // looks like a staircase. Fade only the unresolved contact shadows.
  float stepPx = (wfLens.x - wfLens.y) * wfLens.z / (16777215. * centre);
  if (stepPx >= .65) return 1.;
  vec2 unitPx = 1. / vec2(textureSize(wfDepth, 0));
  float tight = wfPair(uv, vec2(unitPx.x * 2., 0.), centre)
              + wfPair(uv, vec2(0., unitPx.y * 2.), centre);
  float wide = wfPair(uv, unitPx * vec2(4., 3.), centre)
             + wfPair(uv, unitPx * vec2(-3., 4.), centre);
  float shade = max(.51, 1. - .12 * tight - .083 * wide);
  return mix(shade, 1., smoothstep(.06, .65, stepPx));
}`;
export function contactUniforms(target) {
  target.depthTexture = new THREE.DepthTexture(target.width, target.height);
  return {wfDepth: {value: target.depthTexture}, wfLens: {value: new THREE.Vector3()}};
}
export function focusContacts(u, camera, height) {
  u.wfLens.value.set(1 / camera.near, 1 / camera.far, Math.abs(camera.projectionMatrix.elements[5]) * height * .5);
}

const vertexShader = /* glsl */ `
varying vec2 tex;
void main() {
  tex = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;
const fragmentShader = /* glsl */ `
${contacts}
uniform sampler2D picture;
uniform vec2 stepPx, samplesAcross, framePhase;
uniform vec4 frameRect;
uniform int mode;
varying vec2 tex;
float luminanceOf(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
float grain(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec2 dx = vec2(stepPx.x, 0.), dy = vec2(0., stepPx.y);
  vec4 sampleC = texture2D(picture, tex);
  vec3 core = sampleC.rgb;
  vec3 pairX = texture2D(picture, tex - dx).rgb + texture2D(picture, tex + dx).rgb;
  vec3 pairY = texture2D(picture, tex - dy).rgb + texture2D(picture, tex + dy).rgb;
  vec3 surround = .25 * (pairX + pairY);
  // Coordinates on the whole photograph. A desk pan may redraw just
  // one corner at high resolution; its grain and falloff stay put.
  vec2 film = frameRect.xy + tex * frameRect.zw;
  vec2 sampleAt = film * samplesAcross + framePhase;
  vec2 p = floor(sampleAt);

  // A monochrome print has a dark toe, mottled midtones and a few
  // hard white glints. Keep the grain fixed to the sample grid at rest.
  if (mode == 1) {
    float l = max(0., luminanceOf(core));
    float paper = luminanceOf(surround);
    float body = l * .85 + paper * .15;
    float ink = pow(max(0., body - .003), .63);
    float level = .94 * ink / (.72 + ink);
    float edge = max(l - paper, 0.) / (.08 + l);
    float a = grain(p), b = grain(p.yx + vec2(73., 11.)), c = grain(floor(p * vec2(.49, .74)) + 31.);
    float mottle = (.32 + .92 * a + .56 * b) * (.69 + .62 * c);
    float glint = smoothstep(.72, 1., a * b) * smoothstep(.22, .76, level);
    float gray = .009 + .016 * b + (level + edge * .43) * mottle + glint * .65;
    gl_FragColor = vec4(vec3(gray), 1.);
    return;
  }

  // A compact lens spread in linear light. Chroma falls off slightly
  // faster than fine luminance detail. Keep daylight colour out of IR.
  vec3 radiance = mix(core, surround, mode == 2 ? .21 : .14);
  if (mode == 0) {
    vec3 chroma = mix(radiance, surround, .28);
    float l = luminanceOf(radiance);
    radiance = vec3(l) + .91 * (chroma - luminanceOf(chroma));
    // The plan colour sheet carries contact strength in its spare
    // alpha channel. Tiny gaps between interleaved branches are already
    // shaded by the leaves, so avoid inking each crossing as a crease.
    float strength = smoothstep(.28, .985, sampleC.a);
    radiance = max(vec3(0.), radiance * vec3(.974, 1., 1.017)) * mix(1., wfContact(tex), strength);
  }
  gl_FragColor = vec4(radiance, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float dust = grain(p) + grain(p.yx + vec2(15., 97.)) - 1.;
  if (mode == 0) {
    vec2 centred = film - .5;
    // Print contrast with a soft black point. Deep water and shaded
    // roofs retain colour while the brightest concrete rolls off.
    vec3 print = gl_FragColor.rgb;
    float light = luminanceOf(print);
    vec3 curve = print * 1.172 - vec3(.099,.102,.098);
    curve = mix(print * .62 + vec3(.017,.021,.027), curve, smoothstep(.11,.28,light));
    curve -= .047 * smoothstep(.69, 1., light);
    curve *= vec3(1.007,.991,.988) * (1. - .083 * dot(centred, centred));
    float grainWeight = .017 + .021 * (1. - abs(2. * light - 1.));
    gl_FragColor.rgb = clamp(curve + dust * grainWeight, 0., 1.);
  } else {
    gl_FragColor.rgb = clamp(gl_FragColor.rgb + dust * .093, 0., 1.);
  }
}`;

// At high pixel densities the lens already supersamples the display.
// Above full HD another four copies of the depth, colour and coverage
// buffers would cost more than 175 MiB, before the atmospheric passes.
export function sceneSamples(renderer, w, h) {
  return w * h > 2_300_000 ? 0 : Math.min(4, renderer.capabilities.maxSamples);
}

// The y axis is inverted between the desk (top left) and the render target.
// Use the same sample addresses for overlapping crops and every redraw.
export function setFilmFrame(uniforms, width, height, {part, samples, time = 0} = {}) {
  const {u0 = 0, v0 = 0, u1 = 1, v1 = 1} = part ?? {};
  const w = Math.max(1e-6, u1 - u0), h = Math.max(1e-6, v1 - v0);
  uniforms.frameRect.value.set(u0, 1 - v1, w, h);
  const across = samples > 0 && Number.isFinite(samples) ? samples : width / w;
  const aspect = part?.height && part?.width ? part.height / part.width : height * w / (width * h);
  uniforms.samplesAcross.value.set(across, across * aspect);
  const tick = Math.floor(time * 9);
  uniforms.framePhase.value.set((tick * 37) % 256, (tick * 19) % 256);
}

export function createFilm(renderer) {
  const sheet = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
  });
  sheet.texture.userData.contactStrength = true;
  const uniforms = {...contactUniforms(sheet), picture: {value: sheet.texture}, mode: {value: 0},
    stepPx: {value: new THREE.Vector2()}, samplesAcross: {value: new THREE.Vector2()},
    framePhase: {value: new THREE.Vector2()}, frameRect: {value: new THREE.Vector4()}};
  const process = new THREE.ShaderMaterial({vertexShader, fragmentShader, uniforms, depthTest: false, depthWrite: false});
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), process);
  plane.frustumCulled = false;
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    expose(renderWorld, camera, width, height, radar, thermal, frame) {
      sheet.samples = sceneSamples(renderer, width, height);
      sheet.setSize(width, height);
      focusContacts(uniforms, camera, height);
      setFilmFrame(uniforms, width, height, frame);
      uniforms.stepPx.value.set(1 / width, 1 / height);
      uniforms.mode.value = radar ? 1 : thermal ? 2 : 0;
      renderer.setRenderTarget(sheet);
      renderWorld();
      renderer.setRenderTarget(null);
      renderer.render(plane, flat);
    },
    release() { sheet.setSize(1, 1); },
    dispose() { sheet.dispose(); process.dispose(); plane.geometry.dispose(); },
  };
}

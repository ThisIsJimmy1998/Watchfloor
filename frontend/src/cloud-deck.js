import * as THREE from 'three';

// Keep the photograph in frame even when the camera is looking straight
// down. During the dissolve, give it the depth of a plane above the globe
// so the ground can't poke through the lower corners of the picture.
const vertexShader = `
uniform vec3 up;
uniform float inverseHeight, farDepth;
varying vec2 frame;
varying vec3 ray;
void main() {
  frame = uv;
  vec2 slope = position.xy / vec2(projectionMatrix[0][0], projectionMatrix[1][1]);
  ray = vec3(slope, -1.) * mat3(viewMatrix);
  float invZ = max(1. / farDepth, -dot(ray, up) * inverseHeight);
  float z = projectionMatrix[3][2] * invZ - projectionMatrix[2][2];
  gl_Position = vec4(position.xy, z, 1.);
}`;

const fragmentShader = `
uniform sampler2D photograph;
uniform vec3 sun, up;
uniform vec2 span, wind;
uniform float pan, horizon, opacity;
varying vec2 frame;
varying vec3 ray;
void main() {
  // The distant bank is 31.5% of the way up the plate. Compress the
  // foreground progressively as the view pitches down, retaining the
  // full detail of the cloud tops around the horizon.
  float y = frame.y - horizon;
  float bend = max(0., span.y / .298 - 1. / horizon);
  float v = .315 + y * span.y / (1. + max(0., -y) * bend);
  float nearBank = 1. - smoothstep(.02, .32, v);
  float shift = .08 + pan * (.21 + .08 * nearBank)
              + wind.x * .046 + wind.y * .048 * nearBank;
  float u = .5 + (frame.x - .5) * span.x + (1. - span.x) * shift;
  vec3 plate = texture2D(photograph, vec2(u, v)).rgb;

  // Preserve the original daylight exposure. At twilight the high
  // white crests hold the last warm light above cool blue shadows.
  float elevation = dot(up, sun);
  float day = smoothstep(-.095, .26, elevation);
  float dusk = smoothstep(-.22, -.04, elevation) * (1. - day);
  float facing = max(0., dot(normalize(ray), sun));
  float light = dot(plate, vec3(.213, .715, .072));
  float crest = smoothstep(.24, .85, plate.r);
  vec3 night = vec3(.002, .005, .015) + light * vec3(.032, .061, .121);
  vec3 twilight = plate * vec3(.26, .14, .26)
                + crest * vec3(.69, .235, .052);
  twilight += vec3(.18, .052, .012) * exp(-abs(v - .315) * 12.);
  vec3 color = mix(night, twilight, dusk);
  color = mix(color, plate, day);
  vec3 glow = day * vec3(1., .89, .7) + dusk * vec3(1., .42, .13);
  color += glow * (.10 * pow(facing, 8.) + .38 * pow(facing, 110.));
  gl_FragColor = vec4(color, opacity);
  #include <colorspace_fragment>
}`;

export function createCloudDeck(scene) {
  const up = new THREE.Vector3(), east = new THREE.Vector3(), right = new THREE.Vector3();
  const uniforms = {
    photograph: { value: null }, up: { value: up }, sun: { value: new THREE.Vector3() },
    span: { value: new THREE.Vector2() }, wind: { value: new THREE.Vector2() },
    inverseHeight: { value: 0 }, farDepth: { value: 1 }, pan: { value: 0 },
    horizon: { value: .6 }, opacity: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
  });
  // Vertical subdivisions follow the change in depth at the horizon.
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 1, 32), material);
  deck.name = 'Cloud deck';
  deck.frustumCulled = deck.visible = false;
  deck.renderOrder = -1;
  scene.add(deck);
  material.addEventListener('dispose', () => uniforms.photograph.value?.dispose());

  return function drawCloudDeck(camera, anchor, sunDir, t, opacity) {
    deck.visible = false;
    if (!anchor || !(opacity > 0)) return false;
    if (!uniforms.photograph.value) {
      const url = window.CA_EMBEDDED?.['cloud-deck.png'] ||
        new URL('./assets/cloud-deck.png', document.baseURI).href;
      const texture = new THREE.TextureLoader().load(url);
      texture.colorSpace = THREE.SRGBColorSpace;
      uniforms.photograph.value = texture;
    }
    const image = uniforms.photograph.value.image;
    if (!image?.width) return false;

    up.copy(anchor).normalize();
    east.set(up.z, 0, -up.x).normalize();
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    const distance = camera.position.distanceTo(anchor);
    const height = camera.position.dot(up) - 100;
    const altitude = anchor.length() - 100;
    const down = THREE.MathUtils.clamp((height - altitude) / distance, 0, 1);
    uniforms.farDepth.value = distance + .5;
    uniforms.inverseHeight.value = opacity >= 1 ? 0 : 1 / Math.max(.01, height - altitude * .18);
    uniforms.sun.value.copy(sunDir);
    uniforms.opacity.value = Math.min(1, opacity);
    uniforms.pan.value = right.dot(east);
    uniforms.horizon.value = .45 + .41 * down;
    const aspect = camera.aspect * image.height / image.width;
    const span = Math.min(.62, .88 / aspect);
    uniforms.span.value.set(span * aspect, span);
    uniforms.wind.value.set(Math.sin(t * .00047), Math.sin(t * .00083 + 1.3));
    deck.visible = true;
    return true;
  };
}

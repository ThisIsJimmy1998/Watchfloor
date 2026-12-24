// Detector calibration helpers shared by projection and exposure tests.
import * as THREE from 'three';
export function contactUniforms(target) {
  target.depthTexture = new THREE.DepthTexture(target.width, target.height);
  return {wfPairs: {value: 4}, wfDepth: {value: target.depthTexture}, wfLens: {value: new THREE.Vector3()}};
}
export function focusContacts(u, camera, height, detail = 1) {
  u.wfPairs.value = detail > .75 ? 4 : detail > .25 ? 2 : 0;
  u.wfLens.value.set(1 / camera.near, 1 / camera.far, Math.abs(camera.projectionMatrix.elements[5]) * height * .5);
}

export const printOf = c => { c = Math.max(0, Math.min(1, c)); c += .8 * c * (1 - c) * (c - .35); return Math.max(c - .012, 0) / .988; };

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

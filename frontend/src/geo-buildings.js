// The towns, villages and piers of the surveyed country, standing: footprints from the map raised by geo-worker.js, a
// square of country to a mesh, near the lens only. Farther off the ground itself carries their roofs (geo-terrain.js).
// What a hand-built place already stands on its own ground is left to it.
import * as THREE from 'three';
import {cityMaterial} from './city-build.js';
import {placeTile} from './geo-terrain.js';
import {M_DEGREE} from './geo-tiles.js';

export const SQUARE = .02;                     // degrees: two kilometres and a bit
const KEEP = 14, NEAR = 5200, FAR = 15000, MOST = 8, BUDGET = 4e5;                     // (vertices in one picture)
export function createGeoBuildings(terrain) {
  const group = new THREE.Group(), lights = {value: 0}, material = cityMaterial(lights), kept = new Map();
  group.name = 'surveyed towns';
  const lens = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere();
  let frameId = '', owned = '', clock = 0, asking = 0;
  function drop(e) { if (e.mesh) { group.remove(e.mesh); e.mesh.geometry.dispose(); } }
  function clear() { for (const e of kept.values()) { drop(e); e.gone = true; } kept.clear(); }
  function made(e, data, frame) {
    asking--;
    if (e.gone || frame !== frameId) return;
    e.state = 'ready';
    if (!data) return;
    e.data = data;
  }
  // Lower or raise each building with the ground it stands on: a place near by bends the country (padded).
  function seat(e) {
    const {position, items} = e.data, version = terrain.store.version;
    if (e.seated === version) return false;
    e.seated = version; e.shift ??= new Float32Array(items.length / 6);
    let moved = false;
    for (let i = 0, k = 0; i < items.length; i += 6, k++) {
      if (items[i + 2] < 0) continue;
      const by = terrain.bend(items[i], items[i + 1], items[i + 2]), from = items[i + 3], to = from + items[i + 4], d = by - e.shift[k];
      if (Math.abs(d) < .05) continue;
      for (let v = from; v < to; v++) position[3 * v + 1] += d;
      e.shift[k] = by; moved = true;
    }
    return moved;
  }
  // `eye` and `aim` in the frame's metres, `pixel(d)` the breadth of a sample d metres off, `claims` the places' rectangles.
  function update({frame, camera, eye, aim, angle, pixel = 0, claims, night = 0, curve = null}) {
    lights.value = night; clock++;
    const own = claims.map(c => c.box.map(Math.round).join()).join(';');
    if (frame.id !== frameId || own !== owned) { clear(); frameId = frame.id; owned = own; }
    for (const e of kept.values()) if (e.mesh) e.mesh.visible = false;
    if (!terrain.ready) return;
    lens.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const wanted = new Map(), look = (at, reach) => {
      const g = terrain.geoOf(at.x, at.z), ry = Math.ceil(reach / (SQUARE * M_DEGREE)), rx = Math.ceil(ry / Math.cos(g.lat * Math.PI / 180)), y0 = Math.floor(g.lat / SQUARE), x0 = Math.floor(g.lon / SQUARE);
      for (let y = y0 - ry; y <= y0 + ry; y++) for (let x = x0 - rx; x <= x0 + rx; x++) {
        const key = x + '_' + y;
        if (wanted.has(key) || !terrain.store.index?.mapped(x * SQUARE, y * SQUARE, SQUARE)) continue;
        const e = kept.get(key) || {key, state: 'none', x, y, west: x * SQUARE, south: y * SQUARE, mesh: null};
        if (!e.at) { e.at = placeTile(frame, e.west, e.south, SQUARE); const m = [.5, .5]; e.cx = e.at[0] + m[0] * e.at[2] + m[1] * e.at[4]; e.cz = e.at[1] + m[0] * e.at[3] + m[1] * e.at[5]; }
        const d = Math.hypot(Math.max(0, Math.hypot(e.cx - eye.x, e.cz - eye.z) - 1100), eye.y), sample = Math.max(pixel, d * angle);
        // a house is worth standing up where it is more than a few samples across
        if (sample > 3.2) continue;
        const h = terrain.heightAt(e.cx, e.cz), sunk = curve ? curve.k * ((e.cx - curve.x) ** 2 + (e.cz - curve.z) ** 2) : 0;
        ball.center.set(e.cx, h - sunk, e.cz); ball.radius = 1750;
        if (!lens.intersectsSphere(ball)) continue;
        wanted.set(key, {e, d: Math.min(d, 4 * Math.hypot(e.cx - at.x, e.cz - at.z) + 500), sample});
      }
    };
    look(eye, NEAR); if (aim) look(aim, Math.min(FAR, 4600));
    const list = [...wanted.values()].sort((a, b) => a.d - b.d).slice(0, MOST);
    let room = eye.y < 40 ? BUDGET / 4 : BUDGET;             // (from an apron only the first streets show over the fence)
    for (const {e, sample} of list) {
      e.used = clock; kept.set(e.key, e);
      if (e.state === 'none') { if (asking < 3) { asking++; e.state = 'asked'; const id = frameId; terrain.store.build({west: e.west, south: e.south, size: SQUARE, at: e.at, cx: e.cx, cz: e.cz, claims}, data => made(e, data, id)); } continue; }
      if (!e.data) continue;
      const moved = seat(e);
      if (!e.mesh) {
        const g = new THREE.BufferGeometry(), {position, normal, color, tone, face} = e.data;
        g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
        g.setAttribute('tone', new THREE.BufferAttribute(tone, 2, true)); g.setAttribute('face', new THREE.BufferAttribute(face, 3));
        // (only the heights are ever written again: the rest is let go once the graphics card has it)
        for (const name of ['normal', 'color', 'tone', 'face']) { g.attributes[name].onUpload(function () { this.array = null; }); e.data[name] = null; }
        e.mesh = new THREE.Mesh(g, material); e.mesh.position.set(e.cx, 0, e.cz); e.mesh.receiveShadow = true; e.mesh.frustumCulled = false; e.mesh.name = 'surveyed town'; group.add(e.mesh); e.mesh.updateMatrixWorld();
      } else if (moved) e.mesh.geometry.attributes.position.needsUpdate = true;
      // (what is smaller than a few samples is left out: the ground carries its roof)
      { const {items} = e.data, least = (2.6 * sample) ** 2; let end = e.data.position.length / 3; if (least > 30) for (let i = 0; i < items.length; i += 6) if (items[i + 5] < least) { end = items[i + 3]; break; } end = Math.min(end, room - room % 3); room -= end; e.mesh.geometry.setDrawRange(0, end); }
      e.mesh.visible = true; e.mesh.castShadow = sample < 1.6;
    }
    terrain.uniforms.gBuilt.value = list.some(w => w.e.mesh) ? 1 : 0;
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) if (e.used < clock) { drop(e); e.gone = true; kept.delete(key); }
  }
  return {group, update, clear, dispose() { clear(); material.dispose(); }, stats: () => ({squares: [...kept.values()].filter(e => e.mesh?.visible).length, asking})};
}

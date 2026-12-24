// The towns, villages and piers of the surveyed country, standing: footprints from the map raised by geo-worker.js, a
// square of country to a mesh, near the lens only. Farther off the ground itself carries their roofs (geo-terrain.js).
// What a hand-built place already stands on its own ground is left to it.
import * as THREE from 'three';
import {cityMaterial} from './city-build.js';
import {placeTile} from './geo-terrain.js';
import {localClaims} from './geo-scenery.js';
import {M_DEGREE} from './geo-tiles.js';

export const SQUARE = .02;                     // degrees: two kilometres and a bit
const KEEP = 14, NEAR = 5200, FOCUS = 4600, SEARCH = 11, BUDGET = 4e5;                     // (vertices in one picture)
export function createGeoBuildings(terrain) {
  const group = new THREE.Group(), lights = {value: 0}, material = cityMaterial(lights), kept = new Map();
  group.name = 'surveyed towns';
  const lens = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere();
  let frameId = '', clock = 0, asking = 0;
  function drop(e) { if (e.mesh) { group.remove(e.mesh); e.mesh.geometry.dispose(); e.mesh = null; } }
  function clear() { for (const e of kept.values()) { drop(e); e.gone = true; } kept.clear(); }
  function request(e, claims) {
    if (e.pending || asking >= 3) return;
    const {local, key} = localClaims(claims, e.cx, e.cz, 1200);
    if (e.keyBuilt === key) return;
    e.pending = true; asking++;
    terrain.store.build({west: e.west, south: e.south, size: SQUARE, at: e.at, cx: e.cx, cz: e.cz, claims: local}, data => {
      asking--; e.pending = false;
      if (e.gone) return;
      // Check the boundary again on the next draw. A slow response for
      // a previous boundary must not replace a current street.
      e.replacement = {key, data};
    });
  }
  function accept(e, claims) {
    if (!e.replacement) return;
    const {key, data} = e.replacement;
    e.replacement = null;
    if (key !== localClaims(claims, e.cx, e.cz, 1200).key) return;
    drop(e);
    e.data = data; e.keyBuilt = key; e.seated = e.shift = e.houses = undefined;
  }
  // Lower or raise each building with the ground it stands on: a place near by bends the country (padded).
  function seat(e) {
    const {position, items} = e.data, version = terrain.store.relief || terrain.store.version;
    if (e.seated === version) return false;
    e.seated = version; e.shift ??= new Float32Array(items.length / 6);
    let moved = false;
    for (let i = 0, k = 0; i < items.length; i += 6, k++) {
      if (items[i + 2] < 0) continue;
      const by = terrain.store.relief
        ? terrain.heightAt(items[i], items[i + 1]) - items[i + 2]
        : terrain.bend(items[i], items[i + 1], items[i + 2]);
      const from = items[i + 3], to = from + items[i + 4], d = by - e.shift[k];
      if (Math.abs(d) < .05) continue;
      for (let v = from; v < to; v++) position[3 * v + 1] += d;
      e.shift[k] = by; moved = true;
    }
    return moved;
  }
  // Keep an index of complete structures. The previous prefix of the
  // vertex buffer could end half way up a wall, and spent the budget
  // on houses behind the camera before drawing those in front.
  function bounds(e) {
    const {position, items} = e.data;
    e.houses = [];
    for (let i = 0; i < items.length; i += 6) {
      const start = items[i + 3], count = items[i + 4];
      if (!count) continue;
      const box = new THREE.Box3().setFromArray(position.subarray(3 * start, 3 * (start + count)));
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      sphere.center.add(e.mesh.position);
      e.houses.push({sphere, start, count, area: items[i + 5], last: -1});
    }
  }
  const bands = Array.from({length: 64}, () => []);
  function collect(e, eye, angle, pixel, curve) {
    for (const house of e.houses) {
      ball.copy(house.sphere);
      const p = ball.center;
      if (curve) p.y -= curve.k * ((p.x - curve.x) ** 2 + (p.z - curve.z) ** 2);
      if (!lens.intersectsSphere(ball)) continue;
      const sample = Math.max(.01, pixel, angle * Math.max(0, p.distanceTo(eye) - ball.radius));
      // Fade to the terrain roof layer over a range of projected
      // sizes. No one camera position switches off a whole street.
      const size = Math.sqrt(house.area);
      const retained = house.last === clock - 1;
      if (sample > Math.min(3.2, 2 + size / 20) * (retained ? 1.18 : 1)) continue;
      const priority = size / sample * (retained ? 1.25 : 1);
      if (priority < 2.6) continue;
      bands[Math.min(63, Math.floor(6 * Math.log2(priority)))].push(house);
    }
  }
  function draw(e) {
    const g = e.mesh.geometry, index = g.index;
    let end = 0, changed = false;
    for (const h of e.houses) if (h.last === clock) {
      if (index.array[end] !== h.start || h.offset !== end) {
        for (let j = 0; j < h.count; j++) index.array[end + j] = h.start + j;
        changed = true;
      }
      h.offset = end;
      end += h.count;
    }
    if (changed) {
      index.clearUpdateRanges(); index.addUpdateRange(0, end); index.needsUpdate = true;
    }
    g.setDrawRange(0, end);
    e.mesh.visible = end > 0;
    if (end) e.shown = clock;
  }
  // `eye` and `aim` in the frame's metres, `pixel(d)` the breadth of a sample d metres off, `claims` the places' rectangles.
  function update({frame, camera, eye, aim, angle, pixel = 0, claims, night = 0, curve = null}) {
    lights.value = night; clock++;
    if (frame.id !== frameId) { clear(); frameId = frame.id; }
    for (const e of kept.values()) if (e.mesh) e.mesh.visible = false;
    if (!terrain.ready) return;
    lens.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const wanted = new Map();
    const consider = e => {
      const active = e.shown === clock - 1, h = terrain.heightAt(e.cx, e.cz);
      const d = Math.hypot(Math.max(0, Math.hypot(e.cx - eye.x, e.cz - eye.z) - 1100), eye.y - h);
      const sample = Math.max(pixel, d * angle);
      if (sample > (active ? 3.9 : 3.2)) return;
      const sunk = curve ? curve.k * ((e.cx - curve.x) ** 2 + (e.cz - curve.z) ** 2) : 0;
      ball.center.set(e.cx, h - sunk, e.cz); ball.radius = 1750;
      if (!lens.intersectsSphere(ball)) return;
      const target = aim ? 4 * Math.hypot(e.cx - aim.x, e.cz - aim.z) + 500 : Infinity;
      wanted.set(e.key, {e, d: Math.min(d, target) * (active ? .75 : 1), sample});
    };
    const look = (at, reach) => {
      const g = terrain.geoOf(at.x, at.z), ry = Math.ceil(reach / (SQUARE * M_DEGREE)), rx = Math.ceil(ry / Math.cos(g.lat * Math.PI / 180)), y0 = Math.floor(g.lat / SQUARE), x0 = Math.floor(g.lon / SQUARE);
      for (let y = y0 - ry; y <= y0 + ry; y++) for (let x = x0 - rx; x <= x0 + rx; x++) {
        const key = x + '_' + y;
        if (wanted.has(key) || !terrain.store.index?.mapped(x * SQUARE, y * SQUARE, SQUARE)) continue;
        const e = kept.get(key) || {key, x, y, west: x * SQUARE, south: y * SQUARE, mesh: null};
        if (!e.at) { e.at = placeTile(frame, e.west, e.south, SQUARE); const m = [.5, .5]; e.cx = e.at[0] + m[0] * e.at[2] + m[1] * e.at[4]; e.cz = e.at[1] + m[0] * e.at[3] + m[1] * e.at[5]; }
        consider(e);
      }
    };
    look(eye, NEAR);
    if (aim) look(aim, FOCUS);
    // The search footprint moves by whole cells, sometimes kilometres
    // when the aim crosses the horizon. Let visible houses outside it
    // finish leaving the lens before recycling their buffers.
    for (const e of kept.values()) if (e.shown === clock - 1 && !wanted.has(e.key)) consider(e);
    const ranked = [...wanted.values()].sort((a, b) => a.d - b.d);
    const list = ranked.slice(0, SEARCH);
    for (const w of ranked.slice(SEARCH)) if (w.e.shown === clock - 1 && list.length < KEEP) list.push(w);
    const ready = [];
    for (const {e, sample} of list) {
      e.used = clock; kept.set(e.key, e);
      accept(e, claims);
      request(e, claims);
      if (!e.data) continue;
      const moved = seat(e);
      if (!e.mesh) {
        const g = new THREE.BufferGeometry(), {position, normal, color, tone, face} = e.data;
        g.setIndex(new THREE.BufferAttribute(new Uint32Array(position.length / 3), 1).setUsage(THREE.DynamicDrawUsage));
        g.setAttribute('position', new THREE.BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
        g.setAttribute('tone', new THREE.BufferAttribute(tone, 2, true)); g.setAttribute('face', new THREE.BufferAttribute(face, 3));
        // (only the heights are ever written again: the rest is let go once the graphics card has it)
        for (const name of ['normal', 'color', 'tone', 'face']) { g.attributes[name].onUpload(function () { this.array = null; }); e.data[name] = null; }
        e.mesh = new THREE.Mesh(g, material); e.mesh.position.set(e.cx, 0, e.cz); e.mesh.receiveShadow = true; e.mesh.frustumCulled = false; e.mesh.name = 'surveyed town'; group.add(e.mesh); e.mesh.updateMatrixWorld();
      } else if (moved) e.mesh.geometry.attributes.position.needsUpdate = true;
      if (moved || !e.houses) bounds(e);
      e.mesh.castShadow = sample < 1.6;
      collect(e, eye, angle, pixel, curve);
      ready.push(e);
    }
    let room = BUDGET;
    for (let i = bands.length - 1; i >= 0; i--) {
      for (const house of bands[i]) if (room >= house.count) {
        room -= house.count;
        house.last = clock;
      }
      bands[i].length = 0;
    }
    for (const e of ready) draw(e);
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) if (e.used < clock) { drop(e); e.gone = true; kept.delete(key); }
  }
  return {group, update, clear, dispose() { clear(); material.dispose(); }, stats: () => ({squares: [...kept.values()].filter(e => e.mesh?.visible).length, asking})};
}

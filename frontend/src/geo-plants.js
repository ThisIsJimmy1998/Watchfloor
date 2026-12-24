// Trees on the surveyed country, near the lens: flora.js's plants stood where the land-cover map has wood, orchards and
// gardens, a square of country at a time. Farther off the terrain's own painted crowns carry the same woods.
import * as THREE from 'three';
import {scatter, plant} from './flora.js';
import {insideBy} from './geo-terrain.js';
import {toLocal} from './world-frame.js';
import {localClaims} from './geo-scenery.js';
import {M_DEGREE} from './geo-tiles.js';

export const PLOT = .003;                      // degrees: about 330 m
const REACH = 1850, MOST = 14, KEEP = 32, FINE = .95, WOOD = .62;     // metres; squares in a picture; squares held; metres a sample at which a tree is worth its leaves
// What grows on each share of the ground, plants a hectare.
const MIX = [['forest', 95, c => c[0] > .55 ? 1 : 0], ['mango', 10, c => c[2] > .35 ? .8 : c[0] > .2 && c[0] <= .55 ? 1 : c[1] > .4 ? .16 : .1], ['coconut', 9, c => c[2] > .35 ? .8 : c[1] > .4 ? .18 : .04], ['shrub', 26, c => c[0] <= .55 && c[2] < .5 ? .12 + .5 * c[0] : 0]];

export function createGeoPlants(terrain) {
  const group = new THREE.Group(), kept = new Map(), lens = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere();
  group.name = 'surveyed trees';
  let frameId = '', asking = 0, clock = 0, left = 0, deferred = false;
  const drop = e => { if (!e.group) return; group.remove(e.group); e.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }, SLICE = 7;   // milliseconds of planting a picture, or one square
  function clear() { for (const e of kept.values()) drop(e); kept.clear(); }
  function stand(x, y, frame, claims, source) {
    const a = toLocal(frame, {lat: (y + 1) * PLOT, lon: x * PLOT}), b = toLocal(frame, {lat: y * PLOT, lon: (x + 1) * PLOT}), out = new THREE.Group(), cover = [0, 0, 0, 0];
    const mine = claims.filter(({box: q}) => q[0] < b.x && q[2] > a.x && q[1] < b.z && q[3] > a.z);
    function coverAt(px, pz) {
      if (!source) return terrain.coverAt(px, pz, cover);
      const cell = t => Math.min(63, Math.max(0, Math.floor(t * 64)));
      const offset = 4 * (64 * cell((pz - a.z) / (b.z - a.z)) + cell((px - a.x) / (b.x - a.x)));
      for (let i = 0; i < 4; i++) cover[i] = source[offset + i] / 255;
      return cover;
    }
    const taken = (px, pz) => mine.some(({box: q, fence}) => px > q[0] && px < q[2] && pz > q[1] && pz < q[3] && (!fence || insideBy(fence, px, pz) > -30));
    for (const [kind, density, share] of MIX) {
      let lot = 0;
      const keep = (px, pz) => {
        lot = (lot * 1664525 + 1013904223) >>> 0;
        const c = coverAt(px, pz);
        return !!c && c[3] < .25 && lot / 4294967296 < share(c) && !taken(px, pz);
      };
      const places = scatter(kind, {x0: a.x, z0: a.z, x1: b.x, z1: b.z}, density, x + '/' + y, {keep, heightAt: terrain.heightAt, most: 1700});
      if (places.length > 3) { const from = out.children.length; plant(out, kind, places, {limit: 2600}); for (const o of out.children.slice(from)) o.userData.close = kind === 'forest'; }
    }
    return out;
  }
  // As createGeoBuildings' update. Squares are planted nearest first, a few milliseconds of them a picture, once the ground under them is read
  // from the ten-metre survey.
  function update({frame, camera, eye, aim, angle, claims, curve = null}) {
    clock++; left = 0; deferred = false;
    if (frame.id !== frameId) { clear(); frameId = frame.id; }
    for (const e of kept.values()) if (e.group) e.group.visible = false;
    if (!terrain.ready) return;
    lens.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const wanted = new Map();
    for (const at of aim ? [eye, aim] : [eye]) {
      const g = terrain.geoOf(at.x, at.z), ry = Math.ceil(REACH / (PLOT * M_DEGREE)), rx = Math.ceil(ry / Math.cos(g.lat * Math.PI / 180)), y0 = Math.floor(g.lat / PLOT), x0 = Math.floor(g.lon / PLOT);
      for (let y = y0 - ry; y <= y0 + ry; y++) for (let x = x0 - rx; x <= x0 + rx; x++) {
        const key = x + '_' + y;
        if (wanted.has(key)) continue;
        const p = toLocal(frame, {lat: (y + .5) * PLOT, lon: (x + .5) * PLOT}), h = terrain.heightAt(p.x, p.z), d = Math.hypot(Math.max(0, Math.hypot(p.x - eye.x, p.z - eye.z) - 250), eye.y - h);
        const active = kept.get(key)?.shown === clock - 1;
        if (d * angle > FINE * (active ? 1.2 : 1)) continue;
        ball.center.set(p.x, h - (curve ? curve.k * ((p.x - curve.x) ** 2 + (p.z - curve.z) ** 2) : 0), p.z); ball.radius = 290;
        if (lens.intersectsSphere(ball)) wanted.set(key, {key, x, y, d, p, rank: active ? d * .8 : d});
      }
    }
    const from = performance.now(); let shut = false, planted = false;
    // Ask ahead of the draw budget. Pending plots never displace a
    // ready neighbour, and a small change in rank keeps the existing stand.
    let shown = 0;
    for (const w of [...wanted.values()].sort((a, b) => a.rank - b.rank).slice(0, MOST + 4)) {
      let e = kept.get(w.key);
      if (!e) {
        if (terrain.store.relief) {
          if (asking >= 3) { left++; continue; }
          e = {waiting: true, used: clock};
          kept.set(w.key, e);
          asking++;
          terrain.store.build({plants: true, west: w.x * PLOT, south: w.y * PLOT, size: PLOT}, data => {
            asking--;
            if (kept.get(w.key) !== e) return;
            e.waiting = false;
            e.source = data?.cover;
            e.failed = !e.source;
          });
        } else {
          if ((terrain.store.under((w.y + .5) * PLOT, (w.x + .5) * PLOT)?.z ?? 0) < 9) { left++; continue; }
          kept.set(w.key, e = {});
        }
      }
      e.used = clock;
      if (e.waiting) { left++; continue; }
      if (e.failed) continue;
      const {key, local} = localClaims(claims, w.p.x, w.p.z, 200);
      if (e.key !== key) {
        if (shut) { left++; deferred = true; }
        else {
          const next = stand(w.x, w.y, frame, local, e.source);
          drop(e);
          e.key = key;
          e.group = next;
          group.add(next); next.updateMatrixWorld(true);
          planted = true; shut = performance.now() - from > SLICE;
        }
      }
      if (!e.group) continue;
      e.group.visible = e.group.children.length > 0 && shown < MOST;
      if (!e.group.visible) continue;
      shown++; e.shown = clock;
      // Resolve the edge of woodland one crown at a time. The plot
      // bounds are just a conservative first cut for the camera.
      for (const o of e.group.children) o.userData.drawDistance = (o.userData.close ? WOOD : FINE) / angle;
    }
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) if (e.used < clock) { drop(e); kept.delete(key); }
    return planted;
  }
  return {group, update, clear, dispose: clear, get deferred() { return deferred; }, stats: () => ({squares: [...kept.values()].filter(e => e.group).length, left})};
}

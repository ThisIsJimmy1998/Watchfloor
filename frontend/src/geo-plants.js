// Trees on the surveyed country, near the lens: flora.js's plants stood where the land-cover map has wood, orchards and
// gardens, a square of country at a time. Farther off the terrain's own painted crowns carry the same woods.
import * as THREE from 'three';
import {scatter, plant} from './flora.js';
import {insideBy} from './geo-terrain.js';
import {toLocal} from './world-frame.js';
import {M_DEGREE} from './geo-tiles.js';

export const PLOT = .003;                      // degrees: about 330 m
const REACH = 1250, MOST = 14, KEEP = 32, FINE = .95, WOOD = .62;     // metres; squares in a picture; squares held; metres a sample at which a tree is worth its leaves
// What grows on each share of the ground, plants a hectare.
const MIX = [['forest', 95, c => c[0] > .55 ? 1 : 0], ['mango', 10, c => c[2] > .35 ? .8 : c[0] > .2 && c[0] <= .55 ? 1 : c[1] > .4 ? .16 : .1], ['coconut', 9, c => c[2] > .35 ? .8 : c[1] > .4 ? .18 : .04], ['shrub', 26, c => c[0] <= .55 && c[2] < .5 ? .12 + .5 * c[0] : 0]];

export function createGeoPlants(terrain) {
  const group = new THREE.Group(), kept = new Map(), lens = new THREE.Frustum(), clip = new THREE.Matrix4(), ball = new THREE.Sphere();
  group.name = 'surveyed trees';
  let frameId = '', owned = '', clock = 0, left = 0, deferred = false;
  const drop = e => { group.remove(e.group); e.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); }, SLICE = 7;   // milliseconds of planting a picture, or one square
  function clear() { for (const e of kept.values()) drop(e); kept.clear(); }
  function stand(x, y, frame, claims) {
    const a = toLocal(frame, {lat: (y + 1) * PLOT, lon: x * PLOT}), b = toLocal(frame, {lat: y * PLOT, lon: (x + 1) * PLOT}), out = new THREE.Group(), cover = [0, 0, 0, 0];
    const mine = claims.filter(({box: q}) => q[0] < b.x && q[2] > a.x && q[1] < b.z && q[3] > a.z);
    const taken = (px, pz) => mine.some(({box: q, fence}) => px > q[0] && px < q[2] && pz > q[1] && pz < q[3] && (!fence || insideBy(fence, px, pz) > -30));
    for (const [kind, density, share] of MIX) {
      let lot = 0;
      const keep = (px, pz) => {
        lot = (lot * 1664525 + 1013904223) >>> 0;
        const c = terrain.coverAt(px, pz, cover);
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
    const own = claims.map(c => c.box.map(Math.round).join()).join(';');
    if (frame.id !== frameId || own !== owned) { clear(); frameId = frame.id; owned = own; }
    for (const e of kept.values()) e.group.visible = false;
    if (!terrain.ready) return;
    lens.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const wanted = new Map();
    for (const at of aim ? [eye, aim] : [eye]) {
      const g = terrain.geoOf(at.x, at.z), ry = Math.ceil(REACH / (PLOT * M_DEGREE)), rx = Math.ceil(ry / Math.cos(g.lat * Math.PI / 180)), y0 = Math.floor(g.lat / PLOT), x0 = Math.floor(g.lon / PLOT);
      for (let y = y0 - ry; y <= y0 + ry; y++) for (let x = x0 - rx; x <= x0 + rx; x++) {
        const key = x + '_' + y;
        if (wanted.has(key)) continue;
        const p = toLocal(frame, {lat: (y + .5) * PLOT, lon: (x + .5) * PLOT}), h = terrain.heightAt(p.x, p.z), d = Math.hypot(Math.max(0, Math.hypot(p.x - eye.x, p.z - eye.z) - 250), eye.y - h);
        if (d * angle > FINE) continue;
        ball.center.set(p.x, h - (curve ? curve.k * ((p.x - curve.x) ** 2 + (p.z - curve.z) ** 2) : 0), p.z); ball.radius = 290;
        if (lens.intersectsSphere(ball)) wanted.set(key, {key, x, y, d});
      }
    }
    const from = performance.now(); let shut = false, planted = false;
    for (const w of [...wanted.values()].sort((a, b) => a.d - b.d).slice(0, MOST)) {
      let e = kept.get(w.key);
      if (!e) {
        // A finer tile may never be requested outside the crop. Only a square
        // that could be planted now warrants another draw of a held view.
        if ((terrain.store.under((w.y + .5) * PLOT, (w.x + .5) * PLOT)?.z ?? 0) < 9) { left++; continue; }
        if (shut) { left++; deferred = true; continue; }
        kept.set(w.key, e = {group: stand(w.x, w.y, frame, claims)});
        group.add(e.group); e.group.updateMatrixWorld(true);
        planted = true; shut = performance.now() - from > SLICE;
      }
      e.used = clock; e.group.visible = true;
      // (a closed wood reads as its painted canopy until the lens can part one crown from the next)
      for (const o of e.group.children) o.visible = !o.userData.close || w.d * angle < WOOD;
    }
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) if (e.used < clock) { drop(e); kept.delete(key); }
    return planted;
  }
  return {group, update, clear, dispose: clear, get deferred() { return deferred; }, stats: () => ({squares: kept.size, left})};
}

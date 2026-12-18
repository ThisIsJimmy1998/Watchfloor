// The region's rule as pictures a shader can read, laid on a frame's own map: one square of the theatre about the
// frame's origin, each cell [height, how built-up, share worked, share of coast in ponds] in eight bits. Height is
// stored as the square root of its share of 4,200 m, so the low ground keeps its inches and the summits their hundreds.
// Built once for a frame (a quarter of a second) and kept for the last few; both the horizon view and the world's
// sheet read the same one, so what a climbing aircraft leaves is what it later sees on the skyline.
import * as THREE from 'three';
import {toGeo} from './world-frame.js';
import {heightAt, urbanAt, countryShares, places, CITIES, CORES, AIRFIELDS, ROADS, BRIDGES, inRegion} from './region.js';
import {toLocal} from './world-frame.js';

export const REGION_CELLS = 512, REGION_TOP = 4200, REGION_HALF = 704000;   // (the half-breadth is the horizon view's far field's: 128 nodes of 11 km)
const kept = new Map();
const [,ritaLat,ritaLon] = CITIES.find(([name])=>name==='Santa Rita');
// The coarse Palawan raster averages the narrow ridges behind the
// Bautista estuary into one broad shelf. Sculpt a broken wooded spine
// in the visual height texture, shared by the mesh and the far skyline.
// Coordinates are kilometres east and south of the runway. The shoulders
// inherit the lowland heights and stay low beside the inhabited valleys.
function palawanRange(lat,lon,h) {
  if (lat<9.43 || lat>10.04 || lon<118.26 || lon>118.77 || h<75) return h;
  const x=(lon-118.75)*109.65, z=(9.74-lat)*111.2;
  const fade=t=>{ const a=Math.max(0,Math.min(1,t)); return a*a*(3-2*a); };
  const cover=fade((31-Math.abs(z))/10)*fade((48+x)/9)*fade((h-75)/140);
  const axis=x+.71*z+21.8+1.4*Math.sin(.37*z)+.82*Math.sin(.83*z);
  const crest=Math.exp(-.044*axis*axis)*(.71+.22*Math.cos(.53*z)+.09*Math.sin(1.24*z));
  const spur=axis-7.4+1.9*Math.cos(.31*z+.16*x);
  const flank=Math.exp(-.084*spur*spur)*(.46+.19*Math.sin(.57*z-.34*x));
  const rise=630*cover*Math.hypot(crest,flank);
  return h+rise*fade((Math.hypot(x,z)-10)/12);
}

// `half`: metres from the frame's origin to the square's edge. Returns {data, box: [x0, z0, span, span], top: the
// highest ground in it (m), urban: whether any of it is built-up}.
export function regionField(frame, half) {
  const key = frame.id + '/' + half;
  let out = kept.get(key);
  if (out) return out;
  const n = REGION_CELLS, data = new Uint8Array(n * n * 4), cell = 2 * half / n;
  // (the place of each cell from a lattice of true places eased between, and the country, which changes over tens of
  // kilometres, from the same lattice: a tenth of the work of asking for each cell afresh)
  const L = 41, step = 2 * half / (L - 1), lat = new Float64Array(L * L), lon = new Float64Array(L * L), worked = new Float32Array(L * L), ponds = new Float32Array(L * L);
  for (let j = 0, o = 0; j < L; j++) for (let i = 0; i < L; i++, o++) { const g = toGeo(frame, -half + i * step, -half + j * step); lat[o] = g.lat; lon[o] = g.lon; const c = countryShares(g.lat, g.lon); worked[o] = c.worked; ponds[o] = c.ponds; }
  let top = 0, urban = false;
  for (let j = 0, o = 0; j < n; j++) {
    const fy = (j + .5) * cell / step, y0 = Math.min(L - 2, Math.floor(fy)), ty = fy - y0;
    for (let i = 0; i < n; i++, o += 4) {
      const fx = (i + .5) * cell / step, x0 = Math.min(L - 2, Math.floor(fx)), tx = fx - x0, q = y0 * L + x0;
      const mix = a => (a[q] * (1 - tx) + a[q + 1] * tx) * (1 - ty) + (a[q + L] * (1 - tx) + a[q + L + 1] * tx) * ty;
      const la = mix(lat), lo = mix(lon);
      if (!inRegion(la, lo)) continue;
      const h = palawanRange(la, lo, heightAt(la, lo));
      let u = urbanAt(la, lo).urban;
      // Guam's narrow east-west settlements can lie between raster
      // rows. Santa Rita in particular is barely half a texel across.
      // Sample the inner thirds of each row before the city is filtered.
      if (la>13.3 && la<13.53 && lo>144.6 && lo<144.86 && u<1) {
        const offset=cell/(3*111195);
        u=Math.max(u,urbanAt(la-offset,lo).urban,urbanAt(la+offset,lo).urban);
      }
      if (h > top) top = h;
      if (u > .3) urban = true;
      data[o] = Math.round(255 * Math.sqrt(Math.min(1, h / REGION_TOP))); data[o + 1] = Math.round(255 * u);
      data[o + 2] = Math.round(255 * mix(worked) * (1 - Math.min(1, Math.max(0, (h - 140) / 480)))); data[o + 3] = Math.round(255 * mix(ponds));
    }
  }
  // the highest ground in each of 64 by 64 parts of the square, for asking what high ground a camera could see
  const C = 64, per = n / C, coarse = new Float32Array(C * C);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = data[(j * n + i) * 4], o = Math.floor(j / per) * C + Math.floor(i / per); if (v > coarse[o]) coarse[o] = v; }
  for (let o = 0; o < C * C; o++) coarse[o] = (coarse[o] / 255) ** 2 * REGION_TOP;
  const santaRita = toLocal(frame,{lat:ritaLat, lon:ritaLon});
  out = {key, data, santaRita, box: [-half, -half, 2 * half, 2 * half], top, urban, coarse, half};
  kept.set(key, out);
  if (kept.size > 4) kept.delete(kept.keys().next().value);
  return out;
}
// Maximum encoded height in squares reaching 1, 2, 4 and 8 cells in
// every direction. Each pass expands the previous square, including
// diagonals. A ray above the whole square can cross it in a single step.
export function terrainCeilings(data, n = REGION_CELLS) {
  const out = new Uint8Array(n*n*4), row = new Uint8Array(n*n);
  for (let level=0; level<4; level++) {
    const r = level ? 1 << (level-1) : 1;
    const source = level ? out : data, channel = level ? level-1 : 0;
    for (let j=0; j<n; j++) for (let i=0; i<n; i++) {
      const base = j*n;
      row[base+i] = Math.max(source[4*(base+i)+channel],
        source[4*(base+Math.max(0,i-r))+channel], source[4*(base+Math.min(n-1,i+r))+channel]);
    }
    for (let j=0; j<n; j++) {
      const base = j*n, a = Math.max(0,j-r)*n, b = Math.min(n-1,j+r)*n;
      for (let i=0; i<n; i++) out[4*(base+i)+level] = Math.max(row[base+i],row[a+i],row[b+i]);
    }
  }
  return out;
}

const textures = new Map();
export function regionTexture(frame, half) {
  const field = regionField(frame, half);
  let t = textures.get(field.key);
  if (!t) {
    t = new THREE.DataTexture(field.data, REGION_CELLS, REGION_CELLS, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
    const peaks = new THREE.DataTexture(terrainCeilings(field.data), REGION_CELLS, REGION_CELLS, THREE.RGBAFormat);
    peaks.magFilter = peaks.minFilter = THREE.NearestFilter;
    peaks.needsUpdate = true;
    t = {texture:t, peaks};
    textures.set(field.key, t);
    if (textures.size > 4) {
      const [old, maps] = textures.entries().next().value;
      maps.texture.dispose(); maps.peaks.dispose(); textures.delete(old);
    }
  }
  return {...t, ...field};
}
// The high-rise cores and the airfields nearest a point of a frame, in the frame's metres, for a shader's short lists:
// cores as [x, z, radius m], runways as [x, z, cos, sin of the heading, half-length m, strips].
export function nearbyWorks(frame, at, cores = 12, fields = 4) {
  const by = list => list.map(e => { const p = toLocal(frame, {lat: e[0], lon: e[1]}); return {p, e, d: Math.hypot(p.x - at.x, p.z - at.z)}; }).filter(q => q.d < 4e5).sort((a, b) => a.d - b.d);
  const c = by(CORES).slice(0, cores).map(q => [q.p.x, q.p.z, q.e[2] * 500]);
  const f = by(AIRFIELDS.map(a => [a[1], a[2], a[3], a[4], a[5]])).slice(0, fields).map(q => [q.p.x, q.p.z, Math.sin(q.e[2] * Math.PI / 180), -Math.cos(q.e[2] * Math.PI / 180), q.e[3] / 2, q.e[4]]);
  return {cores: c, fields: f};
}
// Ease sharp turns through tangent points, keeping the actual junctions,
// bridge abutments and the straight approaches to the airfields fixed.
const nodes = new Map();
for (const line of [...ROADS,...BRIDGES]) for (const point of line) {
  const key = point.join();
  nodes.set(key,(nodes.get(key) || 0) + 1);
}
const trunkRoads = ROADS.map(line => line.flatMap(([lat,lon],i) => {
  if (!i || i === line.length-1 || nodes.get([lat,lon].join()) > 1) return [[lat,lon]];
  const ca = Math.cos(lat*Math.PI/180);
  const leg = ([a,b]) => {
    const length = Math.hypot(a-lat,(b-lon)*ca);
    return [(a-lat)/length,(b-lon)/length,length];
  };
  const [ax,az,al] = leg(line[i-1]), [bx,bz,bl] = leg(line[i+1]);
  if (ax*bx + az*bz*ca*ca < -.965) return [[lat,lon]];
  const reach = Math.min(.004,al*.18,bl*.18);
  return [0,.5,1].map(t => [
    lat + reach*(ax*(1-t)**2 + bx*t*t),
    lon + reach*(az*(1-t)**2 + bz*t*t)
  ]);
}));

// The trunk roads and the great bridges nearest a point of a frame, as straight pieces [x0, z0, x1, z1, bridge] in
// the frame's metres: the `count` nearest within 150 km.
export function nearbyWays(frame, at, count = 24) {
  const out = [];
  const add = (lines, bridge) => { for (const line of lines) { const p = line.map(([lat, lon]) => toLocal(frame, {lat, lon}));
    for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz, u = L > 0 ? Math.max(0, Math.min(1, ((at.x - a.x) * dx + (at.z - a.z) * dz) / L)) : 0;
      out.push({d: Math.hypot(a.x + u * dx - at.x, a.z + u * dz - at.z), way: [a.x, a.z, b.x, b.z, bridge]}); } } };
  add(BRIDGES, 1); add(trunkRoads, 0);
  return out.filter(w => w.d < 150000).sort((a, b) => a.d - b.d).slice(0, count).map(w => w.way);
}
// Is any town's footprint within `km` of a place (for a night picture to know there may be lights in it)?
export function townNear(lat, lon, km) { return places().some(p => Math.abs(p.lat - lat) * 111.2 < km + p.a && Math.hypot((p.lat - lat) * 111.2, (p.lon - lon) * 111.2 * Math.cos(lat * Math.PI / 180)) < km + p.a); }
// The highest ground a camera at (x, z) of the frame and `alt` metres up could have in its line of sight: land whose
// top stands over the camera's horizon. Nought when there is none (open sea far from any coast: nothing to march).
export function reliefInSight(field, x, z, alt) {
  const C = 64, cell = 2 * field.half / C, R = 6371008.8, own = Math.sqrt(2 * R * Math.max(2, alt));
  let top = 0;
  for (let j = 0, o = 0; j < C; j++) for (let i = 0; i < C; i++, o++) {
    const h = field.coarse[o];
    if (h <= top || h < 3) continue;
    const d = Math.max(0, Math.hypot(-field.half + (i + .5) * cell - x, -field.half + (j + .5) * cell - z) - .75 * cell);
    if (d < own + Math.sqrt(2 * R * h)) top = h;
  }
  return top;
}

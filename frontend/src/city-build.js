// The cities of the region as buildings. From height a city is its painted fabric (sensor-horizon.js): streets, roofs,
// lamps. Near the camera that is a grey floor, so here the same blocks stand up: the high-rise of the cores, the
// mid-rise fabric round them, the low roofs of the towns. Built a district (2.6 km) at a time, only for districts
// within sight of the camera. Keep the actual building heights and hillside elevations at every range. A zoom lens
// can resolve individual houses outside the usual near band. Distant districts provide just the skyline.
//
// The blocks are the painted ones. `cityGrid` below is the lattice the shader paints (a district's streets turned by
// its own angle, 80 m blocks in a core and 140 m outside), in arithmetic that is exact in a shader's floats and in
// JavaScript alike, so a building stands on its painted block and a street runs between.
import {surfaceUniforms} from './surface-material.js';
import * as THREE from 'three';
import {look,paintMaterial} from './target-core.js';
import {fieldLeaves} from './field-leaves.js';
import {woodland} from './airfield-foliage.js';
import {shoreInset} from './regional-relief.js';
import {corridors} from './regional-corridors.js';
import {toGeo, toLocal} from './world-frame.js';
import {landAt, CORES} from './region.js';
import {regionField, REGION_HALF} from './region-maps.js';

export const DISTRICT = 2600;
export const cityBuild = {sync: false};        // a tool taking one still asks for the whole city at once
// A lattice's own number in [0, 1): whole-number arithmetic, the same in a shader's floats as here.
export const latticeRand = (i, j) => { const v = (i * i * 3 + j * j * 5 + i * j * 7 + i * 11 + j * 13) % 97; return (v < 0 ? v + 97 : v) / 97; };
export {LATTICE_GLSL} from './city-pattern.js';
export function latticeNoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  return (latticeRand(i, j) * (1 - a) + latticeRand(i + 1, j) * a) * (1 - b) + (latticeRand(i, j + 1) * (1 - a) + latticeRand(i + 1, j + 1) * a) * b;
}
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// How far into a high-rise core a point is, among cores [x, z, radius] in frame metres (as the shader's hCores).
export const coreAt = (cores, x, z) => { let c = 0; for (const [cx, cz, r] of cores) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) c = Math.max(c, 1 - smooth(.35, 1, d)); } return c; };
// A district's lattice: its angle and block size.
export function cityGrid(di, dj, cores) {
  // Districts in a conurbation inherit most of their orientation from the
  // same plain. Let blocks turn locally along the edge of each township.
  const ang = (latticeNoise(di * .25 + 30, dj * .25 - 17) - .5) * 1.12 +
    (latticeRand(di, dj) - .5) * .35;
  return {ang, ca: Math.cos(ang), sa: Math.sin(ang), size: coreAt(cores, di * DISTRICT, dj * DISTRICT) > .2 ? 80 : 140};
}
// Parks, wooded hills and unbuilt ground in a city (0 built, 1 green): as the shader paints them.
export const leafyAt = (x, z, urban, core) => smooth(.56, .74, .47 + .6 * (latticeNoise(x / 6500 + 40, z / 6500 + 40) - .5) + .32 * (1 - smooth(.5, .95, urban)) - .25 * core);

const WALLS = [0xb9b4aa, 0xc9c2b4, 0xa9a59e, 0xd4cec2, 0xbfb3a2, 0x9c9a96, 0xc7c9c6, 0xb5aa9a];
const TOWERS = [0xa9b6c4, 0xc2c8cc, 0x8fa0b2, 0xd6d6d0, 0xb0bcc4, 0x9aa7ae];
const ROOFS = [0x8d8a86, 0x9d9a94, 0x7d7b78, 0xa8a49c, 0x86807a];
const colours = new Map(), colourOf = hex => { let c = colours.get(hex); if (!c) colours.set(hex, c = new THREE.Color(hex)); return c; };

// One district's buildings as two geometries: `low` (the fabric) and `tall` (towers over 45 m). Null where there are none.
const ROOF_TILES = [0x96938b, 0x706862, 0x727b7e, 0x907f6e, 0x567181, 0x954f3e, 0x9b7469, 0x777158];
const omit = {box() {}, geometry: () => null};
export function buildDistrict(frame, di, dj, cores, claims = [], layer = 'all', chart = null) {
  const field = regionField(frame, REGION_HALF), n = Math.round(Math.sqrt(field.data.length / 4)), cell = 2 * field.half / n;
  const read = (x, z, ch) => {
    const fx = Math.max(0, Math.min(n - 1.001, (x + field.half) / cell - .5)), fz = Math.max(0, Math.min(n - 1.001, (z + field.half) / cell - .5)), i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j, o = (j * n + i) * 4 + ch;
    return ((field.data[o] * (1 - a) + field.data[o + 4] * a) * (1 - b) + (field.data[o + n * 4] * (1 - a) + field.data[o + n * 4 + 4] * a) * b) / 255;
  };
  const cx = di * DISTRICT, cz = dj * DISTRICT, H = DISTRICT / 2;
  // A named scene can already own the entire district. Avoid building
  // the coastline grid and testing thousands of lots just to reject all.
  if (claims.some(([x0,z0,x1,z1]) => x0 <= cx-H && x1 >= cx+H && z0 <= cz-H && z1 >= cz+H))
    return {low:null,tall:null};
  if (Math.max(read(cx, cz, 1), read(cx - H, cz - H, 1), read(cx + H, cz - H, 1), read(cx - H, cz + H, 1), read(cx + H, cz + H, 1)) < .5) return {low: null, tall: null};
  // where the district is land: a lattice of true answers, and a building stands only where all round it is land
  const L = 15, land = new Uint8Array(L * L); let dry = 0;
  for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const g = toGeo(frame, cx - H + i * DISTRICT / (L - 1), cz - H + j * DISTRICT / (L - 1)); if (landAt(g.lat, g.lon)) { land[j * L + i] = 1; dry++; } }
  if (!dry) return {low: null, tall: null};
  const onLand = (x, z) => { if (dry === L * L) return true; const fi = (x - cx + H) / DISTRICT * (L - 1), fj = (z - cz + H) / DISTRICT * (L - 1), i = Math.max(0, Math.min(L - 2, Math.floor(fi))), j = Math.max(0, Math.min(L - 2, Math.floor(fj)));
    return land[j * L + i] && land[j * L + i + 1] && land[(j + 1) * L + i] && land[(j + 1) * L + i + 1]; };
  const {ca, sa, size} = cityGrid(di, dj, cores);
  // Distant districts only need a skyline. Consume the same seeded
  // sequence in either case so flying closer never moves a tower.
  // Filter after choosing each lot so omitting a wet footprint doesn't
  // reseed the rest of its block, move a house or change a tower's height.
  const reserved = corridors(frame, cx, cz, H * Math.SQRT2 + 125);
  const dryPlot = (x, z, l, w) => {
    const margin = .5 * Math.hypot(l, w);
    if (reserved(x, z, margin)) return false;
    if (!chart) return true;
    const dist = shoreInset(frame, chart, x, z);
    if (dist < -320) return true;
    if (dist >= -margin - 16) return false;
    for (const a of [-margin, margin]) for (const b of [-margin, margin]) {
      if (shoreInset(frame, chart, x + a, z + b) > -12) return false;
    }
    return true;
  };
  // Dededo runs into lower-density wards below the Andersen plateau.
  // Thin whole groups of lots near the join so the edge of the regional
  // grid does not become a straight row of roofs against the woodland.
  const centre=toGeo(frame,cx,cz);
  const santaRita=field.santaRita;
  const islandRange=Math.hypot(cx-santaRita.x,cz-santaRita.z);
  const nearby=islandRange<3500;
  const islandWard=islandRange<19000;
  const dededo=claims.length && Math.abs(centre.lat-13.51)<.1 && Math.abs(centre.lon-144.828)<.1;
  const gardens=islandWard && chart?.relief && layer!=='tall' ? [] : null;
  function plant(x,z,r) {
    if (!onLand(x,z) || reserved(x,z,r+1) || claims.some(([a,b,c,d])=>x>a-r && x<c+r && z>b-r && z<d+r)) return;
    if (shoreInset(frame,chart,x,z)>-r-3) return;
    gardens.push([x,chart.relief.heightAt(x,z)+3.02-r*.12,z,r]);
  }
  const out = {low: layer === 'tall' ? omit : cityWriter(dryPlot, chart?.relief?.heightAt), tall: layer === 'low' ? omit : cityWriter(dryPlot, chart?.relief?.heightAt)};
  // the lattice cells whose blocks lie in the district
  const R = H * Math.SQRT2, gx0 = ca * cx - sa * cz, gz0 = sa * cx + ca * cz;
  const i0 = Math.floor((gx0 - R) / size), i1 = Math.ceil((gx0 + R) / size), j0 = Math.floor((gz0 - R) / size), j1 = Math.ceil((gz0 + R) / size);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const bx = (i + .5) * size, bz = (j + .5) * size, mx = ca * bx + sa * bz, mz = -sa * bx + ca * bz;
    if (Math.round(mx / DISTRICT) !== di || Math.round(mz / DISTRICT) !== dj) continue;
    const urban = read(mx, mz, 1);
    if (urban < (nearby ? .36 : .6)) continue;
    const core = coreAt(cores, mx, mz);
    // A single grove in the 6.5 km forest pattern can span the whole
    // settlement. Cluster the low houses along the highway, with more
    // space between the outer blocks where the forest closes in.
    if (nearby) {
      const x=mx-santaRita.x, z=mz-santaRita.z;
      const along=.56*x-.83*z, across=.83*x+.56*z-180;
      const d=Math.hypot((along-190)/1210,across/790);
      if (d>.58+.29*latticeNoise(mx/540,mz/540)+.55*latticeRand(i,j)) continue;
    } else if (leafyAt(mx, mz, urban, core) > .3) continue;
    let seed = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(di, 83492791) ^ Math.imul(dj, 2971215073)) >>> 0;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const kind = rnd();
    // four lots to a block, each its own building; a lot here and there is a yard
    const lot = size / 2, plot = lot - 9;
    for (let q = 0; q < 4; q++) {
      const ox = (q & 1 ? .5 : -.5) * lot, oz = (q & 2 ? .5 : -.5) * lot, gx = bx + ox, gz = bz + oz, x = ca * gx + sa * gz, z = -sa * gx + ca * gz, r = rnd(), r2 = rnd(), r3 = rnd();
      // (clear of the arteries, which run along a district's axes and its edge)
      const dx = Math.abs(x - cx), dz = Math.abs(z - cz), reach = plot / 2 * (Math.abs(ca) + Math.abs(sa));
      if (Math.min(dx, dz) < 9 + reach || H - Math.max(dx, dz) < 9 + reach) continue;
      if (r3 < .12 && gardens) {
        // A skipped plot can carry a cluster of fruit trees.
        for (let t=0;t<7;t++) {
          const angle=2.4*t+r2*6.28, extent=7.2*Math.sqrt(t);
          plant(x+extent*Math.cos(angle),z+extent*Math.sin(angle),4.4+3.3*latticeRand(i+t,j+q));
        }
      }
      if (r3 < .12 || !onLand(x, z) || claims.some(c => x > c[0] && z > c[1] && x < c[2] && z < c[3])) continue;
      if (dededo) {
        const grove=60+610*latticeNoise(x/320+32,z/320-19)+175*r3;
        if (claims.some(([a,b,c,d])=>
          Math.hypot(Math.max(a-x,0,x-c),Math.max(b-z,0,z-d))<grove)) continue;
      }
      const ground = chart?.relief ? 3.02 + chart.relief.heightAt(x, z) : read(x, z, 0) ** 2 * 4200;
      const tower = core > .05 && r < .18 + .5 * core;
      if (tower) {
        const h = 46 + (60 + 190 * core) * r2 * r2 + 30 * core, w = 19 + 16 * rnd(), l = w * (1 + .55 * rnd());
        out.tall.box(x, z, Math.min(l, plot), Math.min(w, plot), h, TOWERS[Math.floor(rnd() * TOWERS.length)], ROOFS[Math.floor(r3 * ROOFS.length)], ground, ca, sa, seed % 997);
        // (its podium, in the fabric)
        out.low.box(x, z, plot, plot, 9 + 8 * r3, WALLS[Math.floor(kind * WALLS.length)], ROOFS[Math.floor(r2 * ROOFS.length)], ground, ca, sa, seed % 991, false);
      } else {
        const h = core > .05 ? 14 + 40 * r2 * (.4 + core) : urban > .85 && !nearby ? 7 + 18 * r2 : 4.5 + 8 * r2;
        const l = plot * (.62 + .38 * rnd()), w = plot * (.5 + .5 * rnd());
        const wall = WALLS[Math.floor(rnd() * WALLS.length)], id = seed % 983;
        const a = r > .5 ? ca : -sa, b = r > .5 ? sa : ca;
        if (core <= .05 && plot > 50 && r3 < (nearby ? .89 : islandWard ? .82 : .69)) {
          if (out.low === omit) continue;
          // Low-rise districts mix two-up houses with small factories
          // and open yards. Keep the alleys between neighbouring lots.
          const row = r3 < (nearby ? .68 : islandWard ? .56 : .33), spacing = plot * .244;
          if (row && gardens && r2>.17) plant(x,z,3.1+1.4*r3);
          for (let k = 0; k < (row ? 4 : 2); k++) {
            const side = k % 2 ? 1 : -1;
            const u = side * spacing + 1.8 * Math.sin(id + k);
            const v = row ? (k < 2 ? -1 : 1) * spacing : 3.7 * Math.cos(id + k);
            const span = row ? 14 + (id + k * 3) % 10 : 34 + (id + k) % 14;
            const depth = 13 + (id + k * 5) % 9;
            const rise = row ? 4 + (id + k * 7) % 6 : h * (.57 + .4 * r);
            const tile = ROOF_TILES[(id + k * 3) % ROOF_TILES.length];
            out.low.box(x + a * u + b * v, z - b * u + a * v, span, depth, rise, wall, tile, ground, -b, a, id + k, islandWard && row && (id+k)%3===0 ? 'hip' : true);
          }
        } else {
          (h > 45 ? out.tall : out.low).box(x, z, l, w, h, wall, ROOFS[Math.floor(r3 * ROOFS.length)], ground, a, b, id);
        }
      }
    }
  }
  return {gardens, low: out.low.geometry(), tall: out.tall.geometry()};
}

// Store the signed normals, colours and sensor tones as normalized bytes. Keep wall and roof
// coordinates as floats so that the face details and window IDs stay aligned.
export function roofRise(h, width, id) {
  return h < 14 && id % 5 !== 0 ? Math.min(width * .14, 3.6) : 0;
}

const PAVING_SPAN = 14;
// Match the two triangles per paving cell in cityWriter.surface.
// A sloping lot can cross a terrain crease between its four corners.
export function pavingAt({x,z,c,s,l,w},heightAt,px,pz) {
  const u=(px-x)*c-(pz-z)*s, v=(px-x)*s+(pz-z)*c;
  const dx=l/Math.ceil(l/PAVING_SPAN), dz=w/Math.ceil(w/PAVING_SPAN);
  const fu=((u+l/2)/dx)%1, fv=((v+w/2)/dz)%1;
  const h=(a,b)=>heightAt(px+dx*(a-fu)*c+dz*(b-fv)*s,pz-dx*(a-fu)*s+dz*(b-fv)*c);
  return (1-Math.max(fu,fv))*h(0,0)+Math.min(fu,fv)*h(1,1)+
    (fu>fv ? (fu-fv)*h(1,0) : (fv-fu)*h(0,1));
}

export function cityWriter(accept = null, landHeight = null) {
  let cap = 1 << 13, n = 0, pos = new Float32Array(cap * 3), nor = new Int8Array(cap * 3), col = new Uint8Array(cap * 3), ton = new Uint8Array(cap * 2), fac = new Float32Array(cap * 3);
  const grow = () => { cap *= 2; const r = (a, w) => { const b = new a.constructor(cap * w); b.set(a); return b; }; pos = r(pos, 3); nor = r(nor, 3); col = r(col, 3); ton = r(ton, 2); fac = r(fac, 3); };
  const put = (x, y, z, nx, ny, nz, c, shade, sar, ir, u, v, id) => {
    const o = n * 3;
    pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
    nor[o] = Math.round(127 * nx); nor[o + 1] = Math.round(127 * ny); nor[o + 2] = Math.round(127 * nz);
    col[o] = Math.round(255 * c.r * shade); col[o + 1] = Math.round(255 * c.g * shade); col[o + 2] = Math.round(255 * c.b * shade);
    ton[n * 2] = Math.round(255 * sar); ton[n * 2 + 1] = Math.round(255 * ir);
    fac[o] = u; fac[o + 1] = v; fac[o + 2] = id; n++;
  };
  return {
    get count() { return n; },
    // Paving shares the buildings' sensor material. Subdivide on the
    // relief grid so a side street follows the hillside between blocks.
    surface(x, z, l, w, ca, sa, colour, lift, surfaceId = -1) {
      const c = colourOf(colour), columns = Math.ceil(l / PAVING_SPAN), rows = Math.ceil(w / PAVING_SPAN);
      for (let i=0;i<columns;i++) for (let j=0;j<rows;j++) {
        if (n + 6 > cap) grow();
        for (const a of [0,2,1,0,3,2]) {
          const u = l * ((i + Number(a===1 || a===2)) / columns - .5);
          const v = w * ((j + Number(a>=2)) / rows - .5);
          const px=x+ca*u+sa*v, pz=z-sa*u+ca*v;
          put(px,landHeight(px,pz)+3.02+lift,pz,0,1,0,c,1,.58,.39,u,v,surfaceId);
        }
      }
    },
    // l along (ca, -sa), w across it, standing on y0
    box(x, z, l, w, h, wall, roof, y0, ca, sa, id, roofline = true, atGrade = true) {
      if (atGrade && accept && !accept(x, z, l, w)) return;
      if (n + 42 > cap) grow();
      const ux = ca * l / 2, uz = -sa * l / 2, vx = sa * w / 2, vz = ca * w / 2, c = [[x - ux - vx, z - uz - vz], [x + ux - vx, z + uz - vz], [x + ux + vx, z + uz + vz], [x - ux + vx, z - uz + vz]];
      // The four corners of a hillside house can sit on different
      // triangles. Extend its footing to the lowest of them. A penthouse
      // instead meets the flat roof of its parent.
      const bottom = atGrade ? -4 : -.1;
      let base = y0 + bottom;
      if (atGrade && landHeight) {
        y0 = landHeight(x, z) + 3.02;
        base = y0 + bottom;
        for (const [px, pz] of c) base = Math.min(base, landHeight(px, pz) + 2.02);
      }
      const top = y0 + h, rc = colourOf(roof), wc = colourOf(wall);
      // Low sheet roofs have an actual ridge, sloping faces and gable
      // triangles. Use the building's own rotation for the roof seams.
      const pitched = roofline && roofRise(h, w, id);
      if (pitched) {
        const rise = pitched;
        // Shorten the ridge to form hips. The two gable triangles
        // become roof planes without adding faces or extending the lot.
        const inset = roofline === 'hip' ? Math.min(.36 * l, .5 * w) : 0;
        const ridge = [[x - ux + inset * ca, z - uz - inset * sa], [x + ux - inset * ca, z + uz + inset * sa]];
        const len = Math.hypot(w / 2, rise), slope = rise / len, lift = w / (2 * len);
        for (const side of [0, 1]) {
          const dir = side ? 1 : -1;
          const quad = [c[side * 2], c[side * 2 + 1], ridge[1 - side], ridge[side]];
          for (const k of [0, 2, 1, 0, 3, 2]) {
            put(quad[k][0], top + (k < 2 ? 0 : rise), quad[k][1], sa * dir * slope, lift, ca * dir * slope,
              rc, side ? .96 : 1, .9, .8, k === 2 ? l - inset : k === 3 ? inset : k * l, -1 - (k < 2 ? 0 : len), id);
          }
          const end = [c[side ? 1 : 3], ridge[side], c[side ? 2 : 0]];
          if (inset) {
            const run = Math.hypot(inset, rise), lean = dir * rise / run;
            for (let k = 0; k < 3; k++) {
              put(end[k][0], top + (k === 1 ? rise : 0), end[k][1], ca * lean, inset / run, -sa * lean,
                rc, .98, .9, .8, k * w / 2, k === 1 ? -1 - run : -1, id);
            }
          } else for (let k = 0; k < 3; k++) put(end[k][0], top + (k === 1 ? rise : 0), end[k][1], ca * dir, 0, -sa * dir, wc, .86, .95, .42, 0, -1, id);
        }
      } else {
        for (const k of [0, 2, 1, 0, 3, 2]) put(c[k][0], top, c[k][1], 0, 1, 0, rc, 1, .9, .8, k === 1 || k === 2 ? l : 0, -1 - (k < 2 ? 0 : w), id);
      }
      for (let k = 0; k < 4; k++) {
        const a = c[k], b = c[(k + 1) % 4], len = k % 2 ? w : l, nx = (b[1] - a[1]) / len, nz = -(b[0] - a[0]) / len, shade = k % 2 ? .93 : 1;
        put(a[0], base, a[1], nx, 0, nz, wc, shade, .95, .42, 0, bottom, id); put(a[0], top, a[1], nx, 0, nz, wc, shade, .95, .42, 0, h, id); put(b[0], top, b[1], nx, 0, nz, wc, shade, .95, .42, len, h, id);
        put(a[0], base, a[1], nx, 0, nz, wc, shade, .95, .42, 0, bottom, id); put(b[0], top, b[1], nx, 0, nz, wc, shade, .95, .42, len, h, id); put(b[0], base, b[1], nx, 0, nz, wc, shade, .95, .42, len, bottom, id);
      }
      if (!roofline || pitched) return;
      // Setbacks and offset service penthouses break up flat silhouettes
      // without adding draw calls or changing the seeded street layout.
      const step = h > 45 && id % 3 === 0;
      const crown = step ? Math.min(11, h * .11) : 0;
      if (step) this.box(x, z, l * .78, w * .78, crown, wall, roof, top, ca, sa, id, false, false);
      if (h > 32 || id % 4 === 0) {
        const offset = (id % 7 - 3) * .064;
        this.box(x + offset * ca * l, z - offset * sa * l, l * .28, w * .31, h > 45 ? 4.3 : 2.6,
          0xb5afa3, 0x888987, top + crown, ca, sa, id, false, false);
      }
    },
    geometry() {
      if (!n) return null;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, n * 3), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(col.slice(0, n * 3), 3, true)); g.setAttribute('tone', new THREE.BufferAttribute(ton.slice(0, n * 2), 2, true));
      g.setAttribute('face', new THREE.BufferAttribute(fac.slice(0, n * 3), 3)); g.computeBoundingSphere();
      return g;
    },
  };
}

// The paint: the kit's (a colour for the eye, a tone each for radar and heat) with windows on the walls: dark glass by
// day in rows and bays, some of them lit by night. Far off, where a pixel is broader than a window, their mean.
export function cityMaterial(lights) {
  const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .82, metalness: 0});
  m.onBeforeCompile = shader => {
    shader.uniforms.wfSensor = look.sensor; shader.uniforms.wfCityLights = lights; Object.assign(shader.uniforms, surfaceUniforms);
    shader.vertexShader = 'attribute vec2 tone;\nattribute vec3 face;\nvarying vec2 vTone;\nvarying vec3 vFace;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTone = tone; vFace = face;');
    shader.fragmentShader = 'uniform sampler2D wfkTile;\nuniform float wfSensor, wfCityLights;\nvarying vec2 vTone;\nvarying vec3 vFace;\nfloat wfLitPane = 0.;\n' + shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      // A face number is interpolated in raster space. Round it before
      // hashing it, or a single window can have thousands of different
      // blind positions across its panes as the eye moves.
      float wfBuilding = floor(vFace.z + .5);
      if (wfBuilding < 0.) {
        // Earth yards, side lanes and mains. Pool the light only on
        // developed streets, in the local coordinates of each segment.
        vec2 p = vFace.xy;
        float grain = sin(.71 * p.x + sin(p.y)) * cos(1.19 * p.y + sin(.31 * p.x));
        diffuseColor.rgb *= 1. + .087 * grain * (1. - smoothstep(.5, 3., fwidth(p.x) + fwidth(p.y)));
        if (wfBuilding < -1.5) {
          bool mainStreet = wfBuilding < -2.5;
          float u = mainStreet ? abs(p.x) - 17. : p.x;
          float v = p.y - (mainStreet ? 2.1 : -1.35);
          float pool = exp(-.016 * u*u - .052 * v*v);
          wfLitPane = (mainStreet ? .145 : .057) * pool + .002;
        }
      } else if (vFace.y > -.5) {
        // Frame, glass, splash course and partial blinds in a mixture of
        // residential, commercial and glazed facades. Keep the glass faces
        // and the night lights on the same window grid.
        float style = fract(wfBuilding * .618034);
        vec2 w = vFace.xy / vec2(mix(2.47,3.86,style), mix(3.1,3.32,style));
        float row = floor(w.y);
        vec2 f = fract(w), edge = min(f,1.-f);
        vec2 px = max(fwidth(w), vec2(.003));
        float sharp = 1. - smoothstep(.23,.81,max(px.x,px.y));
        vec2 border = style < .23 ? vec2(.062,.11) : (style < .74 ? vec2(.17,.218) : vec2(.233,.204));
        vec2 pane = smoothstep(border-px*.44,border+px*.44,edge);
        float door = step(.83,fract(floor(w.x) * .743 + style)) * (1. - step(1., row)) * step(.02,vFace.y);
        float entry = door * pane.x * (1. - smoothstep(.77,.8,f.y));
        float cut = max(pane.x * pane.y * step(0.,vFace.y), entry);
        float room = fract(sin(dot(floor(w) + wfBuilding, vec2(12.9898,78.233))) * 43758.5453);
        float floorTint = fract(sin(row * 8.35 + wfBuilding) * 3184.13);
        float blind = step(.72,room) * step(.69 - .36 * floorTint, f.y);
        float glass = mix((1. - border.x * 2.) * (1. - border.y * 2.), cut, sharp);
        float reflection = 1. - abs(dot(normalize(vViewPosition),normalize(vNormal)));
        vec3 tint = mix(vec3(.107,.18,.238),vec3(.35,.48,.57),style) *
          (.75 + .69 * mix(.5,room,sharp) + .55 * reflection);
        tint *= .68 + .36 * f.y * sharp + .18 * (1. - sharp);
        tint = mix(tint, vec3(.65,.59,.51), blind * sharp);
        tint = mix(tint, vec3(.133,.117,.102), entry * sharp);
        vec2 feather = clamp(px * .47, vec2(.004), vec2(.1));
        float pair = 1. - smoothstep(.007, .012 + feather.x, abs(f.x - .5));
        float bar = 1. - smoothstep(.007, .016 + feather.y, abs(f.y - .65));
        float split = max(pair, bar * step(.45, style));
        float close = 1. - smoothstep(.035,.22,max(px.x,px.y));
        tint = mix(tint,vec3(.87,.84,.78),split * .72 * close);
        vec2 recess = smoothstep(border - px * .53 - .032,border + px * .53 - .032,edge);
        float groove = max(0.,recess.x * recess.y - cut);
        float trim = (1. - smoothstep(.022,.058 + px.y, edge.y)) * sharp;
        vec3 wall = diffuseColor.rgb * (.86 + .16 * floorTint * sharp + .08 * style);
        diffuseColor.rgb = wall * mix(vec3(1. - .39 * trim), tint, glass);
        diffuseColor.rgb *= (1. - .46 * groove * close) * (.61 + .39 * smoothstep(0.,6.,vFace.y));
        diffuseColor.rgb *= 1. - .28 * (1. - smoothstep(.29,.43,vFace.y)) * sharp;
        diffuseColor.rgb *= 1. - .23 * step(.57,style) * trim * step(.5,f.y);
        // Lit rooms occupy several window bays on some floors. Keep
        // thresholds fixed within each window as magnification changes.
        float occupied = .73 + .12 * fract(wfBuilding * .351 + row * .071);
        float litFloor = .39 + .61 * fract(wfBuilding * .131 + row * .521);
        float inside = cut * step(occupied,room) * (.38 + .47 * floorTint) * litFloor * (1. - .55 * blind);
        wfLitPane = mix(.012 + .036 * style, inside, sharp);
      } else if (vFace.y <= -1.) {
        vec2 tile = vFace.xy / vec2(2.4,4.1);
        float fade = 1. - smoothstep(.11, .7, max(fwidth(tile.x), fwidth(tile.y)));
        float rib = 1. - smoothstep(0., .08, abs(fract(tile.x) - .5));
        float weathered = fract(sin(dot(floor(tile),vec2(7.7,31.4)) + wfBuilding) * 4823.7);
        vec2 course = vFace.xy * vec2(3.6,2.8);
        float sheet = 1. - smoothstep(.12,.5,max(fwidth(course.x),fwidth(course.y)));
        float corrugation = .083 * cos(course.x * 6.283) - .066 * step(.83, fract(course.y));
        float rain = .053 * sin(vFace.x * 4.8 + sin(vFace.y * 1.9) * .54);
        diffuseColor.rgb *= 1. + fade * (.24 * (weathered - .5) - .23 * rib + rain) + sheet * corrugation;
      }
      // Weather: soot down the walls, stains and chalked patches on the roofs, no two blocks alike. Read in the
      // district's metres, so it holds still under a moving camera.
      if (wfSensor < .5 && wfBuilding >= 0.) {
        vec2 at = vFace.xy + 31. * vec2(fract(wfBuilding * .754), fract(wfBuilding * .569));
        vec4 near = texture2D(wfkTile, at / 13.), wide = texture2D(wfkTile, at.yx / 71.);
        vec3 paint = diffuseColor.rgb; float grey = dot(paint, vec3(.2126,.7152,.0722));
        bool wall = vFace.y > -.5;
        paint = mix(vec3(grey), paint, .8) / (1. + .6 * max(0., grey - .4));
        paint *= 1. + .5 * (near.r - .5) + .55 * (wide.r - .5);
        if (wall) paint *= 1. - .3 * smoothstep(.5, .82, texture2D(wfkTile, vec2(at.x / 5., at.y / 60.)).r);
        else { paint *= 1. - .34 * smoothstep(.5, .72, .6 * wide.r + .4 * near.r); paint = mix(paint, vec3(.2,.1,.055), .3 * smoothstep(.58, .8, .5 * near.r + .5 * wide.g)); }
        diffuseColor.rgb = paint;
      }
      diffuseColor.rgb *= 1. - .083 * wfCityLights;
      if (wfSensor > .5) diffuseColor.rgb = vec3(wfSensor < 1.5 ? pow(vTone.x, 1.6) : .08 + .8 * vTone.y);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (wfSensor < .5) totalEmissiveRadiance += wfCityLights * wfLitPane * mix(vec3(1., .55, .28), vec3(.84, .91, 1.), fract(wfBuilding * .476)) * .48;');
  };
  m.customProgramCacheKey = () => 'wf-city';
  return m;
}

// The cities of a sensor view's world: `update` brings the districts near a free look's camera into `group`.
export function createCities() {
  const group = new THREE.Group(); group.name = 'cities';
  const lights = {value: 0}, material = cityMaterial(lights), kept = new Map();
  let frameId = null, cores = [];
  const NEAR = 6500, FAR = 30000, KEEP = 90;
  const frustum = new THREE.Frustum(), projection = new THREE.Matrix4(), bounds = new THREE.Sphere();
  // `eye` {x, z, alt} the camera over the frame, `aim` the ground point looked at, `fwd` the look's direction on the
  // ground (unit, or null), `night` 0..1 how far the lamps are lit, `claims` the standing places' rectangles.
  function update({frame, eye, aim, camera, anglePerPixel = .001, fwd = null, half = .6, night = 0, claims = [], chart = null, budget = 7}) {
    lights.value = night;
    if (frame.id !== frameId) { clear(); frameId = frame.id; cores = CORES.map(c => { const p = toLocal(frame, {lat: c[0], lon: c[1]}); return [p.x, p.z, c[2] * 500]; }).filter(c => Math.hypot(c[0], c[1]) < REGION_HALF); }
    const field = regionField(frame, REGION_HALF);
    group.visible = field.urban && eye.alt < 20000;
    if (!group.visible) return;
    if (camera) frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const wanted = [], reach = THREE.MathUtils.clamp(6 / anglePerPixel, NEAR, 12500);
    const focus = aim || eye;
    function search(origin, radius, beyond = false) {
      const d0 = Math.round(origin.x / DISTRICT), d1 = Math.round(origin.z / DISTRICT);
      const span = Math.ceil(radius / DISTRICT);
      for (let dj = d1-span; dj <= d1+span; dj++) for (let di = d0-span; di <= d0+span; di++) {
        const cx = di * DISTRICT, cz = dj * DISTRICT;
        const x = cx - eye.x, z = cz - eye.z, d = Math.hypot(x, z);
        const target = Math.hypot(cx - focus.x, cz - focus.z);
        if (beyond ? (d <= FAR || target > radius) : d > FAR) continue;
        if (camera) {
          bounds.center.set(cx, chart?.relief?.heightAt(cx, cz) || 0, cz);
          bounds.radius = 2100;
          if (!frustum.intersectsSphere(bounds)) continue;
        } else if (fwd && d > 4000 && (x*fwd.x + z*fwd.z)/d < Math.cos(Math.min(Math.PI,half+.5))) continue;
        const resolved = Math.hypot(d, eye.alt) * anglePerPixel < 9;
        const close = d < reach || (target < 4600 && resolved);
        wanted.push({key: di + '/' + dj, di, dj, d, close, priority: Math.min(d, target * .83)});
      }
    }
    search(eye, FAR);
    if (Math.hypot(focus.x-eye.x,focus.z-eye.z) > FAR-4600) search(focus,4600,true);
    wanted.sort((a,b) => a.priority-b.priority);
    const t0 = performance.now(), seen = new Set();
    const ownership = claims.map(c => c.map(Math.round).join('/')).sort().join(';');
    const chartBox = chart?.box;
    for (const w of wanted) {
      let e = kept.get(w.key);
      const close = w.close;
      const useChart = chartBox && Math.abs(w.di * DISTRICT - chartBox[0] - chartBox[2] / 2) < chartBox[2] * .45 &&
        Math.abs(w.dj * DISTRICT - chartBox[1] - chartBox[3] / 2) < chartBox[3] * .45;
      if (e && (e.ownership !== ownership || (useChart && !e.charted))) {
        drop(e);
        kept.delete(w.key);
        e = null;
      }
      if ((!e || close && !e.detailed) && (cityBuild.sync || performance.now() - t0 <= budget)) {
        const layer = e ? 'low' : close ? 'all' : 'tall';
        const buildings = buildDistrict(frame, w.di, w.dj, cores, claims, layer, useChart ? chart : null);
        e ??= {low: null, tall: null, ownership, charted: !!useChart};
        for (const part of ['low', 'tall']) if (buildings[part]) {
          const m = e[part] = new THREE.Mesh(buildings[part], material);
          m.castShadow = m.receiveShadow = true;
          if (part==='low' && buildings.gardens?.length) {
            const leaves=fieldLeaves(paintMaterial({roughness:.9,side:THREE.DoubleSide}));
            woodland(m,[buildings.gardens],leaves,true,true,6200);
          }
          group.add(m);
        }
        e.detailed = close;
        kept.set(w.key, e);
      }
      if (!e) continue;
      // Hysteresis avoids rebuilding the block when the aircraft turns
      // over the boundary. A long flight need not keep every house.
      if (e.detailed && !close && w.d > reach * 1.35) {
        if (e.low) { release(e.low); e.low = null; }
        e.detailed = false;
      }
      seen.add(w.key); e.used = t0;
      if (e.low) { e.low.visible = close; e.low.castShadow = w.priority < 4000; }
      if (e.tall) e.tall.visible = true;
    }
    for (const [key, e] of kept) if (!seen.has(key)) { if (e.low) e.low.visible = false; if (e.tall) e.tall.visible = false; }
    if (kept.size > KEEP) for (const [key, e] of [...kept].sort((a, b) => a[1].used - b[1].used).slice(0, kept.size - KEEP)) { if (seen.has(key)) continue; drop(e); kept.delete(key); }
  }
  function release(mesh) {
    group.remove(mesh);
    mesh.traverse(o=>{
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    });
  }
  const drop = e => { for (const m of [e.low, e.tall]) if (m) release(m); };
  function clear() { for (const e of kept.values()) drop(e); kept.clear(); }
  return {group, update, clear, dispose() { clear(); material.dispose(); }, get districts() { return kept.size; }};
}

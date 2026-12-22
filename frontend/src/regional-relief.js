// A shared foreground surface for the free camera. Each height belongs to
// the same geographic sample as the signed distance to shore. The terrain
// triangles, the bases of city buildings and the air pass all read this grid.
import * as THREE from 'three';
import {toLocal} from './world-frame.js';
import {regionField, REGION_HALF} from './region-maps.js';
import {COAST_CELLS, COAST_REACH, seaTiles} from './target-water.js';
const smooth = (a, b, value) => {
  const f = Math.max(0, Math.min(1, (value - a) / (b - a)));
  return f * f * (3 - 2 * f);
};

// The visual shore bends inland and seaward of the geographic line. Match
// the repeating noise texture and cubic interpolation of wfMapCoast.
function grain(tile, px, pz, channel) {
  const u = Math.floor(px), v = Math.floor(pz);
  const a = smooth(0, 1, px - u), b = smooth(0, 1, pz - v);
  const u0 = (u & 255) * 4 + channel, u1 = ((u + 1) & 255) * 4 + channel;
  const v0 = (v & 255) * 1024, v1 = ((v + 1) & 255) * 1024;
  const top = tile[v0 + u0] * (1 - a) + tile[v0 + u1] * a;
  const bottom = tile[v1 + u0] * (1 - a) + tile[v1 + u1] * a;
  return ((1 - b) * top + b * bottom) / 255;
}

function bend(tile, gx, gz) {
  let offset = 0;
  for (let i = 0; i < COAST_CELLS.length; i++) {
    offset += COAST_REACH[i] * (grain(tile, gx / COAST_CELLS[i], gz / COAST_CELLS[i], i & 3) - .5);
  }
  return offset;
}

export function shoreInset(frame, chart, x, z) {
  const {shore, wild} = chart.at(x, z);
  if (wild <= .001 || Math.abs(shore) > 1800) return shore;
  const gx = x * frame.mapScale[0] + frame.mapAt[0];
  const gz = z * frame.mapScale[1] + frame.mapAt[1];
  return shore + wild * bend(seaTiles().grain.image.data, gx, gz);
}

export function elevations(frame, chart, levelled = []) {
  const {n, cell, shore, wild, clear, box} = chart;
  const samples = new Float32Array(n * n);
  const x0 = box[0] + cell / 2, z0 = box[1] + cell / 2;
  const tile = seaTiles().grain.image.data;
  const {data, half} = regionField(frame, REGION_HALF);
  const m = Math.round(Math.sqrt(data.length / 4)), scale = m / (2 * half);
  const crest = toLocal(frame, {lat: 9.74, lon: 118.55});
  const palawan = Math.abs(crest.x - box[0] - box[2]/2) < box[2]/2 + 36000 &&
    Math.abs(crest.z - box[1] - box[3]/2) < box[3]/2 + 36000;
  let top = 0;
  for (let j = 0, k = 0; j < n; j++) {
    const z = z0 + j * cell, gz = z * frame.mapScale[1] + frame.mapAt[1];
    const v = (z + half) * scale - .5, row = Math.floor(v), b = v - row;
    for (let i = 0; i < n; i++, k++) {
      if (shore[k] > 1580 || clear[k] <= .005) continue;
      const x = x0 + i * cell, gx = x * frame.mapScale[0] + frame.mapAt[0];
      const inland = shore[k] < -3400 ? -shore[k] : -shore[k] - wild[k] * bend(tile, gx, gz);
      if (inland < 420) continue;
      const u = (x + half) * scale - .5, col = Math.floor(u), a = u - col, p = (row * m + col) * 4;
      const channel = c => ((data[p + c] * (1 - a) + data[p + c + 4] * a) * (1 - b) +
        (data[p + c + 4 * m] * (1 - a) + data[p + c + 4 * (m + 1)] * a) * b) / 255;
      // The coarse height raster averages hills into the low coastal towns.
      // Slope down to their streets, the waterline and hand-modelled ground.
      let available = clear[k], raised = 0;
      for (const [px, pz, radius, level = 0] of levelled) {
        // On an inland airfield the flat apron opens onto the surrounding
        // plain. Its height, without any of its paint, extends to the farms.
        const clearing = Math.max(0, (Math.hypot(x - px, z - pz) - radius) / 4000);
        available = Math.min(available, clearing);
        // (`level`: how far above the lowland its real ground lies, falling away over the same distance)
        raised = Math.max(raised, level * (1 - smooth(0, 1, clearing)));
      }
      const urban = smooth(.4, .85, channel(1));
      let h = 4200 * channel(0) ** 2 * smooth(0, 1, available) *
        smooth(420, 2450, inland) * (1 - .94 * urban);
      if (h > 48) {
        const a = 2 * grain(tile, gx / 5400, gz / 5400, 3) - 1;
        const b = 2 * grain(tile, gz / 1650, gx / 1650, 2) - 1;
        const c = 2 * grain(tile, gx / 700, gz / 700, 0) - 1;
        const valley = .4 * Math.abs(a + .15 * b) + .165 * Math.abs(b + .19 * c) + .064 * Math.abs(c);
        h *= 1 - smooth(48, 535, h) * valley;
        // Short, branching ravines run down either side of the Palawan
        // spine. Cut into the raster so the silhouette remains within
        // its skyline bounds and the low approach keeps its grade.
        if (palawan && h > 170) {
          const dx = x - crest.x, dz = z - crest.z;
          const u = .82*dx + .57*dz, v = .82*dz - .57*dx;
          const cover = (1-smooth(8500,16500,Math.abs(u))) * (1-smooth(19000,31000,Math.abs(v)));
          if (cover > 0) {
            const stream = grain(tile, u/2900 + .17*c, v/1080 + .42*b, 1);
            const fork = grain(tile, u/1620 + .31*b, v/620 + .24*c, 2);
            const ravine = 1 - smooth(.03,.46,Math.abs(stream + .31*fork - .66));
            h *= 1 - cover * smooth(170,560,h) * (.155*ravine + .055*fork);
          }
        }
      }
      h += raised;
      samples[k] = h;
      top = Math.max(h, top);
    }
  }
  function heightAt(x, z) {
    const u = (x - x0) / cell, v = (z - z0) / cell;
    if (!(u >= 0 && v >= 0 && u < n - 1 && v < n - 1)) return 0;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * n + i;
    // The surface shares the south-west to north-east diagonals of
    // PlaneGeometry. A bilinear sample leaves a gap across a steep saddle.
    return a + b <= 1
      ? samples[k] * (1 - a - b) + samples[k + 1] * a + samples[k + n] * b
      : samples[k + n + 1] * (a + b - 1) + samples[k + 1] * (1 - b) + samples[k + n] * (1 - a);
  }
  return {heightAt, top, samples};
}

// The same topology is kept across camera movements. Only replace heights
// on crossing to another coast chart. Submit the local rectangle in one
// draw, keeping the original triangle diagonal and full-grid normals.
export function reliefSurface(n, cell) {
  const span = cell * (n - 1);
  const geometry = new THREE.PlaneGeometry(span, span, n - 1, n - 1).rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const index = geometry.index.setUsage(THREE.DynamicDrawUsage);
  const full = index.array.slice();
  let current, left, right, first, last;
  function fit(chart, footprint) {
    const {box, relief} = chart;
    if (current !== relief) {
      index.array.set(full);
      left = null;
      for (let i = 0; i < positions.count; i++) positions.setY(i, relief.samples[i]);
      positions.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      current = relief;
    }
    const row = (footprint.z - box[1]) / cell - .5, half = footprint.size * .5 / cell + 2;
    const col = (footprint.x - box[0]) / cell - .5;
    const clamp = v => Math.min(n-1, Math.max(0,v));
    const a = clamp(Math.floor(col-half)), b = clamp(Math.ceil(col+half));
    const c = clamp(Math.floor(row-half)), d = clamp(Math.ceil(row+half));
    if (left===a && right===b && first===c && last===d) return;
    left=a; right=b; first=c; last=d;
    const stride = (n-1)*6, length = (b-a)*6;
    let offset = 0;
    for (let j=c;j<d;j++) {
      const start = j*stride+a*6;
      index.array.set(full.subarray(start,start+length),offset);
      offset += length;
    }
    geometry.setDrawRange(0,offset);
    index.clearUpdateRanges();
    if (offset) {
      index.addUpdateRange(0,offset);
      index.needsUpdate = true;
    }
  }
  return {geometry, fit};
}

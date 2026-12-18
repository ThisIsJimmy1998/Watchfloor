// Low coastal ridges with a broad valley between them. Grow the hills in
// one continuous field, so the lower saddle of the next hill can overlap
// the spur of the first. Trim them to the same riverbanks as the shore.
import * as THREE from 'three';
import {hash} from './target-works.js';
import {runway} from './subic-coast.js';

const smooth = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
// Include the continued shoreline beyond the three inland cuts. The grid
// uses 80 m faces to bound the triangle cost of the extended hills.
const ox = -8300, oz = -8720, cell = 20;
const nx = 768, nz = 840, step = 4;

function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z);
  const a = smooth(x - i), b = smooth(z - j);
  return (1 - b) * ((1 - a) * hash(i, j) + a * hash(i + 1, j)) +
    b * ((1 - a) * hash(i, j + 1) + a * hash(i + 1, j + 1));
}

// Distance inside the shore. Scan each row of the surveyed polygon, then
// propagate the shoreline in both directions. This also leaves a rim of
// flat ground between the last foothills and the regional terrain.
function inland(points) {
  const dist = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    const z = oz + j * cell, xs = [];
    for (let k = 0, m = points.length - 1; k < points.length; m = k++) {
      const [x0, z0] = points[m], [x1, z1] = points[k];
      if ((z0 > z) !== (z1 > z)) xs.push(x0 + (x1 - x0) * (z - z0) / (z1 - z0));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k < xs.length - 1; k += 2) {
      const first = Math.ceil((xs[k] - ox) / cell), last = Math.ceil((xs[k + 1] - ox) / cell);
      dist.fill(999, j * nx + Math.max(0, first), j * nx + Math.min(nx, last));
    }
  }
  for (const inc of [1, -1]) {
    for (let j = inc === 1 ? 1 : nz - 2; j > 0 && j < nz - 1; j += inc) {
      for (let i = inc === 1 ? 1 : nx - 2; i > 0 && i < nx - 1; i += inc) {
        const a = j * nx + i, b = a - nx * inc;
        if (!dist[a]) continue;
        dist[a] = Math.min(dist[a], dist[a - inc] + 1, dist[b] + 1,
          dist[b - 1] + Math.SQRT2, dist[b + 1] + Math.SQRT2);
      }
    }
  }
  return (x, z) => {
    const u = (x - ox) / cell, v = (z - oz) / cell;
    if (!(u >= 0 && v >= 0 && u < nx - 1 && v < nz - 1)) return 0;
    const i = Math.floor(u), j = Math.floor(v), k = j * nx + i;
    const a = u - i, b = v - j;
    const value = (dist[k] * (1 - a) + dist[k + 1] * a) * (1 - b) +
      (dist[k + nx] * (1 - a) + dist[k + nx + 1] * a) * b;
    return Math.max(0, cell * (value - 1.15));
  };
}

// Centre, radii, turn and rise in metres, relative to the port district.
// The gap to the north-east is the valley road out of the town.
const ridges = [
  [-5400,-5810,950,570,-.24,109], [-3910,-5710,1340,650,-.35,195], [-3130,-5290,670,810,.08,82],
  [-2500,-5980,1370,710,.14,104], [-1750,-5090,725,1170,.47,193], [-1520,-3780,481,1110,.04,145],
  [-1610,-2940,372,826,.17,108], [-1780,-2150,222,441,.29,50], [-1060,-5630,670,1380,.29,167],
  [1080,-5870,1090,1210,-.49,103], [1920,-5200,1200,1120,.39,172], [2760,-4520,1080,820,-.2,151],
  [3360,-5820,2040,1360,-.28,238], [4430,-4980,1430,1300,-.31,246],
  [2310,-2690,1080,670,.06,107], [3370,-2170,1670,1060,-.42,170], [4050,-1420,1090,1920,-.2,282],
  [2850,-1100,710,1350,.37,112], [3180,353,1420,1250,.06,137], [4350,600,1210,1440,.09,230],
  [2320,1560,860,1190,.29,131], [3800,2060,1730,1410,-.46,245], [3130,3160,1510,1320,-.85,212],
  [1240,3590,1090,2130,.12,165], [1790,4450,1380,1230,-.81,156], [3630,4960,2190,1640,.17,270],
  [-15,4730,881,1340,.46,99], [-2050,5190,1770,890,-.36,148], [-2990,4490,807,1060,.27,88],
  [-3410,5200,1130,930,.57,107], [-910,4930,1240,650,-.38,86],
  // Broken spurs dropping into the inland valleys, across the scene joins.
  [4940,-5940,1920,1090,.47,203], [5480,-2190,1180,1530,.68,152],
  [5230,450,1040,1760,-.36,158], [5000,3570,1610,1140,.53,201],
  [3370,6060,1400,1470,-.48,182], [480,5740,1710,1010,.39,141],
  [-1110,6060,813,1040,.58,95], [1180,-6730,1370,1190,.37,134],
  [-2820,-6590,1370,1150,.41,156],
].map(([x, z, u, v, yaw, rise]) => ({x, z, u, v, c: Math.cos(yaw), s: Math.sin(yaw), rise}));

function relief(x, z, dry) {
  if (dry < 89) return 0;
  const a = x + 114 * Math.sin(z / 430) + 135 * (noise(x / 633, z / 731) - .5);
  const b = z + 66 * Math.cos(x / 520) + 190 * (noise(z / 361, x / 497) - .5);
  let height = 0;
  for (const r of ridges) {
    const dx = a - r.x, dz = b - r.z;
    const u = (r.c * dx - r.s * dz) / r.u, v = (r.s * dx + r.c * dz) / r.v;
    const fall = 1 - u * u - v * v;
    if (fall > 0) height += (r.rise * fall * fall) ** 2;
  }
  if (height < .01) return 0;
  const [u, v] = runway.local(x, z);
  const runwayGap = Math.max(Math.abs(u) - 1700, Math.abs(v - 130) - 562);
  const ridged = Math.abs(.94 - 1.88 * noise((x + b * .12) / 319, (z + a * .42) / 567));
  const grit = noise(x / 163, z / 204);
  return Math.sqrt(height) * smooth((dry - 89) / 365) * smooth(runwayGap / 276) *
    (1.13 - .46 * ridged + .29 * (grit - .5));
}

export function valleyFloor(points, grade = () => 1, chartPoints = points) {
  // The continuation carries relief only. Residential lots and gardens
  // still need a foundation inside the actual municipal ground mesh.
  const inset = inland(points);
  const dry = chartPoints === points ? inset : inland(chartPoints);
  const width = Math.ceil(nx / step), depth = Math.ceil(nz / step), pitch = cell * step;
  const heights = new Float32Array(width * depth);
  const refs = new Int32Array(heights.length).fill(-1);
  const pos = [], indices = [];
  for (let j = 0; j < depth; j++) for (let i = 0; i < width; i++) {
    const x = ox + i * pitch, z = oz + j * pitch;
    // Roll down at varying distances, before the artificial closing
    // segments of the chart. The coast still clips every headland.
    const beyond = Math.max(x - 4540, z - 5410, -6040 - z);
    const shoulder = 1740 + 860 * (noise(x / 890, z / 710) - .5);
    const rise = relief(x, z, dry(x, z)) * smooth((shoulder - beyond) / 970);
    heights[i + j * width] = 2.74 + (rise > 0 ? rise * smooth(grade(x, z)) : 0);
  }
  const vertex = k => {
    if (refs[k] >= 0) return refs[k];
    pos.push(ox + k % width * pitch, heights[k], oz + Math.floor(k / width) * pitch);
    return refs[k] = pos.length / 3 - 1;
  };
  for (let j = 0; j < depth - 1; j++) for (let i = 0; i < width - 1; i++) {
    const a = i + j * width, b = a + 1, c = a + width, d = c + 1;
    if (Math.max(heights[a], heights[b], heights[c], heights[d]) <= 3) continue;
    indices.push(vertex(a), vertex(c), vertex(b), vertex(b), vertex(c), vertex(d));
  }
  const heightAt = (x, z) => {
    const u = (x - ox) / pitch, v = (z - oz) / pitch;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    if (i < 0 || j < 0 || i >= width - 1 || j >= depth - 1) return 0;
    const k = i + j * width;
    const h = a + b <= 1
      ? heights[k] * (1 - a - b) + heights[k + 1] * a + heights[k + width] * b
      : heights[k + width + 1] * (a + b - 1) + heights[k + 1] * (1 - b) + heights[k + width] * (1 - a);
    return Math.max(3, h);
  };
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('coast', new THREE.BufferAttribute(new Uint8Array(pos.length / 3 * 2), 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return {inset, heightAt, geometry};
}

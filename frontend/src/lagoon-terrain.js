// The low sand, outcrops and forest share one surface. Query its actual
// triangles when spreading the canopy and the waterfront village.
import * as THREE from 'three';
import {scan, noise} from './island-relief.js';

const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Smooth, overlapping ridgelines with successively shorter gullies.
// A saddle between summits preserves the longer near-horizontal profile.
export function islandSurface(points, {step, summits, clearing}) {
  const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
  const start = Math.floor(Math.min(...xs) / step) * step - step * 3;
  const top = Math.floor(Math.min(...zs) / step) * step - step * 3;
  const width = 4 + Math.ceil((Math.max(...xs) - start) / step);
  const rows = 4 + Math.ceil((Math.max(...zs) - top) / step);
  const section = scan(points, start, width, step, 310, step * 2.4);
  const coords = [], coast = [], faces = [];
  const grid = new Int32Array(rows * width).fill(-1);
  for (let j = 0; j < rows; j++) {
    const z = top + j * step;
    section(z, (i, dist) => {
      const x = start + i * step;
      const rolling = noise(x, z, 258), run = noise(z, x, 83), fine = noise(-x, z, 29);
      // Waterline to forest line varies in width. Carry a few metres
      // of terrain under water, so that tides always meet a solid beach.
      const sand = 9 + rolling * 9 + run * 6 + 3 * fine;
      const shore = 1 - smooth(.4, 1.5, dist / sand);
      const ux = x + 54 * run + 17 * fine, uz = z + 68 * rolling + 22 * fine;
      let rise = 0;
      for (const [a, b, h, sx, sz] of summits) {
        const d = ((ux - a) / sx) ** 2 + ((uz - b) / sz) ** 2;
        if (d < 6) rise += (h * Math.exp(-d)) ** 4;
      }
      const hill = rise ** .25 * (1 + rolling * .28 + run * .096 + fine * .033);
      const shoreRise = 1 - Math.exp(-(Math.max(0, dist - 7) ** 2) / (95 + .52 * hill) ** 2);
      const gullies = 12 * rolling + 7 * run + 3.8 * fine + 1.1 * noise(x, z, 13);
      const relief = Math.max(0, hill * shoreRise + smooth(10, 95, dist) * (8 + gullies));
      // The valley opens out into a short shelf above the village.
      // Limit the grade directly. Flattening the same radius around
      // every house would etch a circular cliff into this slope.
      let riseLimit = 1e4;
      if (clearing) {
        const offset = Math.max(0, clearing[1] - z - clearing[3]);
        const bend = Math.min(offset * .5, 85) * (rolling + run);
        const width = Math.max(0, Math.abs(x - clearing[0] + bend) - clearing[2]);
        const depth = Math.max(0, Math.abs(z - clearing[1]) - clearing[3]);
        const runout = Math.hypot(.62 * width, .42 * depth);
        riseLimit = runout * (.96 + .22 * rolling + .12 * run + .06 * fine) * smooth(0, 24, runout);
      }
      const beach = dist < 0 ? Math.max(-5, dist * .34) : 3.2 * Math.min(1, dist / 17) ** .74;
      const y = beach + relief * riseLimit / (1e-6 + (relief ** 4 + riseLimit ** 4) ** .25);
      const p = j * width + i, n = grid[p] = coords.length / 3;
      coords.push(x, y, z);
      coast.push(shore, 0);
      if (!i || !j) return;
      const west = grid[p - 1], north = grid[p - width], nw = grid[p - width - 1];
      if (nw >= 0 && west >= 0 && north >= 0) faces.push(nw, west, n, nw, n, north);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
  geometry.setAttribute('coast', new THREE.Float32BufferAttribute(coast, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const vertices = geometry.attributes.position;
  const covered = geometry.attributes.coast;
  function sample(x, z, attr, channel) {
    const u = (x - start) / step, v = (z - top) / step, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= width - 1 || j >= rows - 1) return 0;
    const p = j * width + i, nw = grid[p], east = grid[p + 1], south = grid[p + width], se = grid[p + width + 1];
    if (nw < 0 || east < 0 || south < 0 || se < 0) return 0;
    const a = u - i, b = v - j, values = attr.array, stride = attr.itemSize;
    return (1 - Math.max(a, b)) * values[nw * stride + channel] + Math.min(a, b) * values[se * stride + channel]
      + Math.abs(a - b) * values[(a > b ? east : south) * stride + channel];
  }
  return {geometry, heightAt: (x, z) => sample(x, z, vertices, 1), sand: (x, z) => sample(x, z, covered, 0),
    normalY: (x, z) => sample(x, z, geometry.attributes.normal, 1), finish};
}

function finish(material) {
  const original = material.onBeforeCompile;
  material.customProgramCacheKey = () => 'wf-lagoon-land';
  material.onBeforeCompile = shader => {
    original(shader);
    shader.fragmentShader = shader.fragmentShader.replace('/*wf-site-finish*/', `
      // Exposed warm limestone above the tree line and at the steep
      // scarps. Use the rock face itself to address the mineral layers.
      vec4 ore = wfGrain(vec2(wp.x + wp.y * .42, height + n2.g) / vec2(5.,1.3));
      float bare = 1. - smoothstep(.47,.73, flatness + .2 * (n2.b - .5) + .21 * (n3.a - .5));
      float crags = smoothstep(.68,.81,.59 * n3.g + .41 * n1.b) * smoothstep(26.,122.,height);
      float mineral = clamp(bare + .42 * crags, 0.,1.) * smoothstep(1.,5.,height);
      vec3 bed = mix(vec3(.19,.162,.111),vec3(.55,.457,.303), n3.r);
      bed *= .4 + .53 * ore.g + .26 * ore.r + .34 * n1.a;
      col = mix(col,bed,mineral);
    `);
  };
}

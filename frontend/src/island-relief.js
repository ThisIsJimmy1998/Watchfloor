// A continuous surface for each of the northern islands. All positions and texture addresses
// are local metres so a change in the camera's tangent frame cannot slide the soil under a town.
import * as THREE from 'three';
import {hash} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {seaTiles} from './target-water.js';

const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
function step(a, b, x) { return x < a ? 0 : x >= b ? 1 : ease((x - a) / (b - a)); }
export function noise(x, z, scale) {
  const i = Math.floor(x / scale), j = Math.floor(z / scale), u = ease(x / scale - i), v = ease(z / scale - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v) - .5;
}

// Keep the small inlets of a rounded coast and add successively shorter headlands. The same
// outline supplies both the cliff faces and the edge of the upland grid.
export function headlands(points, scale) {
  return points.map(([x, z]) => {
    const warp = (a, b) => scale * (1.1 * noise(a, b, 6 * scale) + .44 * noise(a, b, 2.2 * scale) + .14 * noise(a, b, scale));
    return [x + warp(x, z), z + warp(z, x)];
  });
}

function range2(x, z, ax, az, dx, dz, l2) {
  const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2));
  return (x - ax - u * dx) ** 2 + (z - az - u * dz) ** 2;
}

// Intersect a horizontal scan line with the island. Only measure shore distance beside an
// edge: the interior does not need a search through every segment of a 40 km perimeter.
export function scan(coast, start, width, spacing, band, shelf = 0) {
  const shore = new Float32Array(width);
  const edges = coast.map(([x, z], i) => {
    const [a, b] = coast[(i + 1) % coast.length], dx = a - x, dz = b - z;
    return {x, z, dx, dz, l2: dx * dx + dz * dz || 1, low: Math.min(z, b), high: Math.max(z, b),
      first: Math.max(0, Math.ceil((Math.min(x, a) - band - start) / spacing)),
      last: Math.min(width - 1, Math.floor((Math.max(x, a) + band - start) / spacing))};
  });
  return (z, set) => {
    const cuts = [];
    shore.fill(band ** 2);
    for (const e of edges) {
      if (z < e.low - band || z > e.high + band) continue;
      if (z >= e.low && z < e.high) cuts.push(e.x + (z - e.z) * e.dx / e.dz);
      for (let i = e.first; i <= e.last; i++)
        shore[i] = Math.min(shore[i], range2(start + spacing * i, z, e.x, e.z, e.dx, e.dz, e.l2));
    }
    cuts.sort((a, b) => a - b);
    // A custom shoreline can continue its mesh below the sea. Return the
    // signed distance in that narrow shelf, ordered from west to east.
    if (shelf) {
      let c = 0;
      for (let i = 0; i < width; i++) {
        while (c < cuts.length && start + i * spacing >= cuts[c]) c++;
        if (c % 2 || shore[i] <= shelf * shelf) set(i, (c % 2 ? 1 : -1) * Math.sqrt(shore[i]));
      }
    } else {
      for (let c = 1; c < cuts.length; c += 2) {
        const end = Math.floor((cuts[c] - start) / spacing);
        for (let i = Math.ceil((cuts[c - 1] - start) / spacing); i <= end; i++) set(i, Math.sqrt(shore[i]));
      }
    }
  };
}

// Eroded flanks curve around the ridges below the summit. A summit has a fixed height,
// independent of how much of its foot the shoreline and airfield cut away.
function peak(x, z, cx, cz, radius, height, broad, fine) {
  const dx = x - cx, dz = z - cz, r = Math.sqrt(dx * dx + dz * dz) / radius;
  if (r >= 1.25) return 0;
  const f = step(.04, .35, r), a = Math.atan2(dz, dx) + .31 * broad + .046 * fine + .16 * r;
  const gutter = Math.abs(Math.sin(7 * a + 2.3 * Math.cos(3 * a))) + .45 * Math.abs(Math.sin(18 * a + 4.3 * r));
  const warp = r * (1 + f * (.19 * broad + .09 * fine + .14 * (gutter - .91)));
  const profile = Math.max(0, 1 - Math.sqrt(.0036 + warp * warp) + .06);
  return height * profile ** 1.76;
}

export function batanHeight(x, z, a, b) {
  const north = peak(x, z, 2500, -2224, 3690, 1006, a, b);
  const mid = peak(x, z, -1580, 5460, 3090, 454, a, b);
  const south = peak(x, z, -2610, 8730, 2850, 326, a, b);
  const rolling = Math.max(0, 51 + a * 82 + b * 43 + noise(z, x, 2500) * 110);
  return Math.max(0, (north ** 4 + mid ** 4 + south ** 4 + rolling ** 4) ** .25 * (1 + b * .058 * (1 - step(580, 880, north))));
}
export function plateauHeight(x, z, a, b) {
  return Math.max(0, 52 + 86 * a + 43 * b + 119 * noise(z, -x, 2450));
}
export function cragHeight(x, z, a, b) {
  return Math.max(0, 21 + 27 * a + 10 * b + 32 * noise(x, z, 170));
}

// The rock, scrub and windbreaks keep their contrast at oblique angles. Reuse the renderer's
// mipmapped noise tile and its sensor response; do not allocate a separate map per island.
let vegetation;
function cover() {
  if (vegetation) return vegetation;
  const base = paintMaterial({roughness: .96});
  const mat = base.clone();
  mat.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    shader.uniforms.wfSoil = {value: seaTiles().grain};
    shader.vertexShader = 'varying vec3 vHill; varying float vSlope;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvHill = position; vSlope = normal.y;');
    shader.fragmentShader = 'varying vec3 vHill; varying float vSlope; uniform sampler2D wfSoil;\n' + shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      vec2 hill = vHill.xz + vHill.y * vec2(.35, -.43);
      vec4 leaf = texture2D(wfSoil, hill / 620.);
      vec4 clump = texture2D(wfSoil, hill / 3200.);
      vec4 stand = texture2D(wfSoil, hill / 15600.);
      vec4 soil = texture2D(wfSoil, hill.yx / 121.);
      float crown = .52 * leaf.x + .31 * clump.y + .17 * soil.z;
      float dry = smoothstep(.42, .79, stand.r * .48 + .32 * clump.g + .2 * leaf.b);
      if (wfSensor < .5) {
        diffuseColor.rgb *= mix(vec3(.73,.85,.77),vec3(1.45,1.19,1.04),dry);
        diffuseColor.rgb *= .34 + 1.18 * crown + .23 * (stand.g - .25) + .25 * (soil.r - .5);
        // Small walled fields follow the gentler uplands. Adjacent strips
        // change hands in clusters; filter hedges and crop rows at altitude.
        vec2 bend = texture2D(wfSoil, hill / 63328.).gb - .5;
        vec2 farm = mat2(.917, .399, -.399, .917) * (vHill.xz + bend * 55.);
        vec2 cell = farm / vec2(83.,47.);
        cell.x += floor(cell.y) * .37;
        vec3 planted = texture2D(wfSoil, (floor(cell) + .5) / 256., -9.).rgb;
        float footprint = max(length(fwidth(farm)), .1);
        float meadows = smoothstep(.956,.997,vSlope) * (1. - smoothstep(5.,44.,footprint));
        meadows *= smoothstep(.42,.66,.79 * (bend.x + .5) + .21 * planted.x);
        meadows *= smoothstep(31.,74.,vHill.y) * (1. - smoothstep(148.,285.,vHill.y));
        vec2 edge = (.5 - abs(fract(cell) - .5)) * vec2(83.,47.);
        float margin = min(edge.x, edge.y) + (clump.g - .5) * 3.;
        float hedge = (1. - smoothstep(.5,2.3 + footprint,margin)) * (1. - smoothstep(2.,9.,footprint));
        float rows = .08 * sin(farm.y * 2.4 + planted.b * 6.) * (1. - smoothstep(.35,1.6,footprint));
        vec3 field = mix(vec3(.058,.101,.042),vec3(.239,.193,.105),planted.g);
        field *= .6 + .68 * crown + rows + .15 * planted.x;
        diffuseColor.rgb = mix(diffuseColor.rgb, field * (1. - .7 * hedge), meadows * .89);
      } else diffuseColor.rgb *= .84 + .32 * crown;
      #include <roughnessmap_fragment>
    `);
  };
  mat.customProgramCacheKey = () => 'wf-island-soil';
  return vegetation = mat;
}

// At a plateau's lip, switch from the shared grid to the exact shoreline
// polygon. Both surfaces carry the same finish and edge colour, avoiding
// a band of different vegetation at the intersection of the meshes.
const verge = [.062, .099, .043];
export function coverRim(mesh) {
  const {geometry, material} = mesh, p = geometry.attributes.position;
  const colors = new Float32Array(3 * p.count), tones = new Float32Array(2 * p.count);
  for (let i = 0; i < p.count; i++) {
    colors.set(p.getY(i) > 2 ? verge : [.05, .043, .035], 3 * i);
    tones.set([.31, .54], 2 * i);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('tone', new THREE.BufferAttribute(tones, 2));
  // Keep ownership with the ground mesh so its usual disposal still applies.
  const grass = cover();
  material.vertexColors = true; material.roughness = grass.roughness;
  material.onBeforeCompile = grass.onBeforeCompile;
  material.customProgramCacheKey = grass.customProgramCacheKey;
}

// Flat places are discs or stretches of road with a graded edge. Keep a margin wider than
// one grid cell around each footprint so the interpolation never lifts a building or road.
export function islandRelief(coast, {step: spacing, base, height, clear, roads = [], scale = 1}) {
  const bx = coast.map(p => p[0]), bz = coast.map(p => p[1]), left = Math.min(...bx), top = Math.min(...bz);
  const width = 1 + Math.ceil((Math.max(...bx) - left) / spacing), rows = 1 + Math.ceil((Math.max(...bz) - top) / spacing);
  const section = scan(coast, left, width, spacing, 755 * scale);
  const segments = roads.flatMap(road => road.slice(1).map(([x, z], i) => {
    const [ax, az] = road[i], dx = x - ax, dz = z - az;
    return [ax, az, dx, dz, dx * dx + dz * dz || 1];
  }));
  const position = [], colors = [], tone = [], index = [], row = new Int32Array(width).fill(-1);
  for (let j = 0; j < rows; j++) {
    const z = top + j * spacing, prev = row.slice();
    row.fill(-1);
    section(z, (i, shore) => {
      const x = left + i * spacing;
      let margin = 860 * scale;
      for (const [cx, cz, r] of clear) margin = Math.min(margin, Math.sqrt((x - cx) ** 2 + (z - cz) ** 2) - r);
      for (const seg of segments) margin = Math.min(margin, Math.sqrt(range2(x, z, ...seg)) - 12);
      const a = noise(x, z, 632 * scale), b = noise(z, -x, 186 * scale);
      const slope = step(spacing * 1.55, 580 * scale, margin) * step(spacing * 1.2, 750 * scale, shore);
      const y = Math.max(0, height(x, z, a, b) + noise(x, z, 89 * scale) * 10 * scale) * slope;
      const n = row[i] = position.length / 3;
      position.push(x, base + y - (1 - step(spacing * 1.52, spacing * 2.73, shore)) * 1.15, z);
      const pasture = step(-.42, .52, a + .65 * b + noise(-z, x, 390 * scale)) * (1 - .84 * step(60, 430, y));
      const light = .89 + .43 * noise(x, z, 100 * scale) + .2 * b;
      const green = step(spacing * 2.8, spacing * 4.5, shore);
      colors.push(mix(verge[0], (.033 + .117 * pasture) * light, green),
        mix(verge[1], (.068 + .114 * pasture) * light, green),
        mix(verge[2], (.031 + .047 * pasture) * light, green));
      tone.push(.31 + .15 * b, .52 + .08 * pasture - y * .00012);
      if (i < 1 || prev[i - 1] < 0 || row[i - 1] < 0 || prev[i] < 0) return;
      // Alternate diagonals through valleys, picking the smaller jump to avoid ridged stair steps.
      const l = row[i - 1], u = prev[i], d = prev[i - 1];
      if (Math.abs(position[n * 3 + 1] - position[d * 3 + 1]) < Math.abs(position[l * 3 + 1] - position[u * 3 + 1]))
        index.push(d, l, n, d, n, u);
      else index.push(d, l, u, l, n, u);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const up = g.attributes.normal;
  for (let i = 0; i < up.count; i++) {
    const rock = 1 - step(.54, .8, up.getY(i));
    if (rock) {
      const rgb = g.attributes.color;
      rgb.setXYZ(i, mix(rgb.getX(i), .16, rock), mix(rgb.getY(i), .145, rock), mix(rgb.getZ(i), .118, rock));
    }
  }
  const mesh = new THREE.Mesh(g, cover());
  mesh.name = 'relief'; mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// The limestone coast has a wave-cut notch, broken shelves and dark, wet
// stone at the foot. Extrude out from each shoreline segment so even a
// deeply indented stretch still meets the cap laid by finishGround().
export function coastalCliffs(coast, top, scale = 1) {
  const winding = Math.sign(coast.reduce((sum, [x, z], i) => {
    const [a, b] = coast[(i + 1) % coast.length];
    return sum + x * b - z * a;
  }, 0));
  const shelf = [
    // height as a share of cliff height, seaward reach, pigmentation
    [-.08, 19, .34], [.04, 15, .46], [.11, 9, .69], [.18, 4, .58],
    [.24, 5.4, .81], [.29, 6, .94], [.49, 4.5, .88], [.54, 3.1, .62],
    [.56, 4.4, .97], [.81, 4.1, .96], [.94, 3.2, .88], [1, 2, .93], [1, -8, .78],
  ];
  const pos = [], colors = [], tone = [], index = [], stride = shelf.length;
  for (let i = 0; i < coast.length; i++) {
    const [px, pz] = coast[(i + coast.length - 1) % coast.length], [x, z] = coast[i];
    const [nx, nz] = coast[(i + 1) % coast.length], [qx, qz] = coast[(i + 2) % coast.length];
    const span = Math.hypot(nx - x, nz - z), sections = Math.max(1, Math.ceil(span / (18 * scale)));
    for (let j = 0; j < sections; j++) {
      const t = j / sections, u = mix(x, nx, t), v = mix(z, nz, t);
      const dx = mix(nx - px, qx - x, t), dz = mix(nz - pz, qz - z, t);
      const norm = winding / (Math.hypot(dx, dz) || 1);
      const crag = noise(u, v, 84 * scale), seam = noise(v, -u, 276 * scale), rough = noise(u, -v, 24 * scale);
      const fluting = Math.max(.12, 1.04 + crag * 1.1 + rough + (hash(i, j) - .5));
      for (let k = 0; k < stride; k++) {
        const [elev, offset, shade] = shelf[k], grit = hash(i * 917 + j, k) - .5;
        const mid = Math.max(0, Math.sin(Math.PI * elev));
        const reach = scale * (offset * (1.13 + .67 * crag + .81 * rough + .58 * grit)
          + 5.6 * mid * fluting + 8.4 * mid * grit);
        const y = elev >= 1 ? top + .09 + (k === stride - 2 ? .91 * fluting : 0) :
          top * (elev + (.19 * seam + .15 * crag + .23 * rough) * mid) + mid * 1.2 * grit;
        pos.push(u + dz * norm * reach, y, v - dx * norm * reach);
        const bright = shade * (.81 + .53 * crag + .28 * rough + .45 * grit);
        colors.push(.245 * bright, .228 * bright, (.195 - .051 * seam) * bright);
        tone.push(.37 + .11 * rough, .49 + .04 * bright);
      }
    }
  }
  const n = pos.length / 3;
  for (let i = 0; i < n; i += stride) {
    const next = (i + stride) % n;
    for (let k = 0; k < stride - 1; k++) {
      const a = i + k, b = next + k;
      if (winding > 0) index.push(a, a + 1, b, b, a + 1, b + 1);
      else index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(tone, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, limestone());
  mesh.name = 'sea cliffs'; mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

// Three planes of noise keep mineral seams continuous around curved faces.
// The plane weights depend on the normal. The texture coordinates never do.
let rock;
function limestone() {
  if (rock) return rock;
  const base = paintMaterial({roughness: .99});
  const mat = base.clone();
  mat.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    shader.uniforms.wfRock = {value: seaTiles().grain};
    const common = 'varying vec3 cliff, cliffNormal;\n';
    shader.vertexShader = common + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncliff = position; cliffNormal = normal;');
    shader.fragmentShader = common + 'uniform sampler2D wfRock;\n' + shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>', `
      if (wfSensor < .5) {
        vec3 rockN = abs(normalize(cliffNormal));
        rockN *= rockN;
        vec4 fault = texture2D(wfRock, cliff.xz / 3360.);
        vec3 ledge = cliff + vec3(1.,2.,1.) * (fault.r - .5);
        vec4 crack = texture2D(wfRock, ledge.zy / vec2(413.,1250.)) * rockN.x +
                     texture2D(wfRock, ledge.xz / 460.) * rockN.y +
                     texture2D(wfRock, ledge.xy / vec2(413.,1250.)) * rockN.z;
        vec4 pores = texture2D(wfRock, ledge.zy / 72.) * rockN.x +
                     texture2D(wfRock, ledge.xz / 86.) * rockN.y +
                     texture2D(wfRock, ledge.xy / 72.) * rockN.z;
        float layers = sin((ledge.y + crack.r * .3) * 3.61 + fault.g * 13.);
        float cavities = smoothstep(.43,.81,.58 * crack.g + .29 * pores.r + .13 * fault.b);
        float dark = 1. - .51 * cavities + .1 * layers * (1. - smoothstep(.2,1.,fwidth(ledge.y)));
        float wet = smoothstep(.6,5.4,cliff.y + crack.r);
        vec3 mineral = diffuseColor.rgb * vec3(1.,.97,.92) * mix(.42,1.,wet);
        mineral *= dark * (.37 + .71 * pores.b + .33 * fault.r + .22 * crack.b);
        float tuft = smoothstep(.52,.77, .31 * fault.a + .34 * rockN.y + .18 * crack.b + .17 * pores.g);
        diffuseColor.rgb = mix(mineral, vec3(.047,.076,.031) * (.5 + pores.a), tuft * wet);
      }
      #include <roughnessmap_fragment>
    `);
  };
  mat.customProgramCacheKey = () => 'wf-shore-strata';
  return rock = mat;
}

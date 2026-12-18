// Irrigation channels and levees on the cultivated plain. A cross-section
// shares vertices from bank to bank and with both its neighbouring rows.
// The large river's terraced banks use this same set of surfaces.
import * as THREE from 'three';
import {paintMaterial, tone} from './target-core.js';
import {seaTiles} from './target-water.js';
import {curved} from './target-ground.js';
import {P, hash} from './target-works.js';
import {housing} from './airfield-district.js';

const lanePaint = tone(0xbeae7c);
let ground;
function bankMaterial() {
  if (ground) return ground;
  const source = paintMaterial();
  ground = source.clone();
  ground.customProgramCacheKey = () => 'wf-terraced-banks';
  ground.onBeforeCompile = shader => {
    source.onBeforeCompile(shader);
    const shared = 'varying vec2 wfLevel; varying vec2 wfPosition;\n';
    shader.uniforms.wfWaterGrain = {value: seaTiles().grain};
    shader.vertexShader = 'attribute vec2 wfChannel;\n' + shared +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        wfLevel = wfChannel;
        wfPosition = position.xz;`);
    shader.fragmentShader = shared + 'uniform sampler2D wfWaterGrain;\n' +
      shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        float surfaceWater = smoothstep(.72, 1., wfLevel.x);
        vec4 pits = texture2D(wfWaterGrain, wfPosition / 7.);
        vec4 stains = texture2D(wfWaterGrain, wfPosition / 116.);
        float riffle = .5;
        if (wfSensor < .5) {
          vec4 shelf = texture2D(wfWaterGrain, wfPosition / 870.);
          float colour = .47 * stains.r + .42 * shelf.a + .26 * pits.g;
          float grain = .5 + .29 * pits.b + .32 * stains.r + .29 * shelf.r;
          vec3 clay = vec3(.101,.081,.047);
          vec3 grass = vec3(.036,.067,.026);
          vec3 patches = mix(clay, grass, smoothstep(.26,.79,colour));
          vec3 slope = mix(diffuseColor.rgb, patches, .14 + .35 * stains.g) * grain;
          vec3 eye = normalize(vViewPosition);
          float high = abs(dot(eye, normalize(vNormal)));
          float reflection = 1. - smoothstep(.03, .65, high + .17 * (pits.g - .5));
          vec3 water = mix(vec3(.039,.091,.077), vec3(.161,.228,.24), reflection);
          float side = smoothstep(.53,.96,abs(wfLevel.y) + .39 * (stains.r - .5) + .24 * (shelf.b - .5));
          vec2 rippleUV = vec2(wfPosition.x - .45 * wfPosition.y, wfPosition.y + .45 * wfPosition.x);
          vec2 ripple = texture2D(wfWaterGrain, rippleUV / vec2(28.,119.) + .1 * shelf.bg).gb;
          riffle = .49 * ripple.x + .28 * stains.b + .23 * shelf.r;
          water *= (.52 + .32 * ripple.y + .33 * stains.b + .26 * pits.g) * (1. - .56 * side);
          slope *= .83 + .46 * stains.b;
          diffuseColor.rgb = mix(slope, water, surfaceWater);
        }`).replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        if (wfSensor < .5) roughnessFactor = mix(.97, .32 + .35 * riffle, surfaceWater);`);
  };
  return ground;
}

export function watercourses() {
  const pos = [], rgb = [], tone = [], channel = [], index = [];
  const cells = new Map();
  return {
    strip(frames, colours, side = 1) {
      const count = colours.length;
      const palette = colours.map(n => new THREE.Color(n));
      for (let i = 0; i < frames.length; i++) for (let j = 0; j < count; j++) {
        const [x, y, z, edge = 0] = frames[i][j], wet = edge !== 0;
        const at = pos.length / 3;
        pos.push(x, y, z);
        rgb.push(palette[j].r, palette[j].g, palette[j].b);
        tone.push(wet ? .05 : .35, wet ? .42 : .51);
        channel.push(+wet, edge);
        if (!i || !j) continue;
        const a = at - count - 1, b = at - count, c = at - 1;
        if (side > 0) index.push(a, b, c, b, at, c);
        else index.push(a, c, b, b, c, at);
      }
    },
    reserve(a, b, edge) {
      const lowX = Math.min(a[0], b[0]) - edge, highX = Math.max(a[0], b[0]) + edge;
      const lowZ = Math.min(a[1], b[1]) - edge, highZ = Math.max(a[1], b[1]) + edge;
      const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const segment = {a, dx: (b[0] - a[0]) / len, dz: (b[1] - a[1]) / len, len, lowX, highX, lowZ, highZ, edge};
      for (let i = Math.floor(lowX / 96); i <= Math.floor(highX / 96); i++) {
        for (let j = Math.floor(lowZ / 96); j <= Math.floor(highZ / 96); j++) {
          const key = i * 256 + j;
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(segment);
        }
      }
    },
    clear(x, z) {
      const reaches = cells.get(Math.floor(x / 96) * 256 + Math.floor(z / 96));
      if (!reaches) return true;
      for (const {a, dx, dz, len, lowX, highX, lowZ, highZ, edge} of reaches) {
        if (x < lowX || x > highX || z < lowZ || z > highZ) continue;
        const u = x - a[0], v = z - a[1];
        const t = Math.max(0, Math.min(len, u * dx + v * dz));
        if ((u - dx * t) ** 2 + (v - dz * t) ** 2 < edge * edge) return false;
      }
      return true;
    },
    finish(g, floor) {
      const shape = new THREE.BufferGeometry();
      for (const [name, attr, k] of [['position',pos,3],['color',rgb,3],['tone',tone,2],['wfChannel',channel,2]])
        shape.setAttribute(name, new THREE.Float32BufferAttribute(attr, k));
      shape.setIndex(index);
      shape.computeVertexNormals();
      const mesh = new THREE.Mesh(shape, bankMaterial());
      mesh.position.y = floor;
      mesh.receiveShadow = true;
      mesh.name = 'irrigation and riverbanks';
      mesh.userData.blockMetres = 320;
      g.add(mesh);
    }
  };
}

// Clip the banks where an approach needs to cross them, seating the
// bridge deck on both verges. Ignore duplicate ends at a road junction.
function crossings(d, path, radius, roads, seed) {
  const spans = [];
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i-1], [u, v] = path[i];
    const dx = u - x, dz = v - z;
    for (const [[a, b], [c, e], width] of roads) {
      if (Math.abs(a - x) + Math.abs(b - z) > 165) continue;
      const ax = c - a, az = e - b, det = dx * az - dz * ax;
      if (Math.abs(det) < 1e-4) continue;
      const s = ((a - x) * az - (b - z) * ax) / det;
      const t = ((a - x) * dz - (b - z) * dx) / det;
      if (s < 0 || s > 1 || t < 0 || t > 1) continue;
      const px = x + s * dx, pz = z + s * dz;
      if (spans.some(p => Math.hypot(p.x - px, p.z - pz) < 20)) continue;
      const sin = Math.abs(det) / (Math.hypot(dx, dz) * Math.hypot(ax, az));
      const yaw = Math.atan2(-az, ax), run = (radius + 10) / Math.max(.41, sin);
      spans.push({x: px, z: pz, cut: (width * .5 + 8) / Math.max(.38, sin) + 6});
      d.in(px, pz, yaw, () => {
        d.claim(0, 0, 2 * run, width + 3, 1.8);
        d.plate(0, 0, 2 * run, width + .35, P.tarmac, .14);
        // The unsealed farm track is the only unmarked approach.
        if (width > 5) d.line(-run + 1.7, 0, run, 0, .146, lanePaint, .153, 3.42, 4.58);
        for (const side of [-1, 1]) {
          const verge = side * (.5 * width + .52);
          d.plate(side * (run - .29), 0, .136, width, P.joint, .155);
          d.plate(0, side * (width * .5 - .24), 2 * run, .101, P.fresh, .156);
          d.box(0, verge, 2 * run, .99, .31, P.concrete, -.053);
          d.box(0, verge, 2 * run, .27, .41, P.kerb, .23);
          d.box(0, verge, 2 * run, .16, .11, P.steel, 1.13);
          const count = Math.ceil(run / 1.7);
          for (let n = 0; n <= count; n++)
            d.box(run * (1 - 2 * n / count), verge, .16, .28, .55, P.steel, .61);
          for (const end of [1, -1]) {
            d.box(end * run, verge, 1.22, .67, 1.43, P.fresh);
            d.box(end * run, verge, 1.26, .71, .34, P.plant, .84);
          }
          const [lx, lz] = d.where(side * run, verge);
          (housing(d).courtLamps ??= []).push([lx, lz, side * Math.sin(yaw), side * Math.cos(yaw), true, seed * i + side, true, 1.41]);
        }
      });
    }
  }
  return spans;
}

const profile = [0x6d6940, 0x8c8053, 0xa69d76, 0x796844, 0x446465, 0x446465,
  0x73694c, 0x6d7340, 0xb7a884, 0xb6a685, 0x677435, 0x535f33];

function waterway(d, banks, roads, line, width, seed) {
  const path = curved(line, 12), half = width * .5;
  const spans = crossings(d, path, half, roads, seed);
  const frames = [], trees = housing(d).trees;
  for (let i = 0; i < path.length; i++) {
    const [x, z] = path[i], h = k => hash(seed + i * 653, k);
    const [a, b] = path[Math.max(0, i - 1)], [u, v] = path[Math.min(path.length - 1, i + 1)];
    const len = Math.hypot(u - a, v - b), dx = (u - a) / len, dz = (v - b) / len;
    if (i > 0) banks.reserve(path[i - 1], path[i], half + 11);
    const end = Math.min(i, path.length - 1 - i);
    let open = Math.min(1, end / 4);
    for (const p of spans)
      open = Math.min(open, Math.max(0, (Math.hypot(x - p.x, z - p.z) - p.cut) / 15));
    const bed = half * (.23 + .77 * Math.min(1, end / 6));
    const waviness = .22 * Math.sin((x + z) / 47) + .09 * (h(5) - .5);
    const ridge = .53 + .07 * waviness, turf = 1.3 + .62 * h(9);
    const point = (s, y, edge = 0) => [x - dz * (s + waviness), .02 + (y - .02) * open, z + dx * (s + waviness), edge];
    frames.push([point(-bed - 8, .023), point(-bed - 4, .32), point(-bed - turf, .53),
      point(-bed - .54, .39), point(-bed, .068, -1), point(bed, .068, 1),
      point(bed + .56, .42), point(bed + 1.8, ridge), point(bed + 2.1, ridge),
      point(bed + 5, ridge), point(bed + 5.36, .49), point(bed + 8.3, .023)]);
    if (open < .75) continue;
    // Irregular groups of low scrub sit on the water side of the levee.
    // Sink the stems into the raised earth and leave the path unobstructed.
    if (h(97) < .46) {
      const edge = h(96) < .39 ? 1 : -1, radius = .72 + .82 * h(98);
      for (let j = 0; j < 4; j++) {
        const u = edge * (bed + .63 + h(61 + j) * .48) + waviness;
        const v = (j - 1.5) * 1.33 + h(83 + j) * .64;
        trees.push([x + v * dx - u * dz, z + v * dz + u * dx, radius * (.76 + .53 * h(74 + j))]);
      }
    }
    const density = hash(seed + Math.floor(i / 10), 18);
    for (let j = 0; j < 5; j++) {
      if (h(10 + j) > .21 + .71 * density) continue;
      const side = j % 3 === 0 ? 1 : -1;
      const offset = side * (half + 6.8 + 6.4 * h(20 + j));
      const t = 11.5 * (h(30 + j) - .5);
      trees.push([x + t * dx - offset * dz, z + t * dz + offset * dx, 3.8 + 4.9 * h(40 + j)]);
    }
  }
  banks.strip(frames, profile);
}

export function irrigation(d, banks, track) {
  const roads = housing(d).ways.filter(way => way[4] === 2);
  for (let i = 1; i < track.length; i++) roads.push([track[i - 1], track[i], 5]);
  waterway(d, banks, roads, [[3450,-2480],[2690,-1260],[2300,-700],[2100,148],[1900,900],[1500,2200],[900,3450],[590,3860]], 8.2, 61);
  waterway(d, banks, roads, [[2910,-1750],[1940,-2360],[1460,-2510],[740,-2600],[80,-2570],[-430,-2610]], 5.2, 71);
  // The branch follows the eastern perimeter, then rounds the south gate.
  waterway(d, banks, roads, [[1790,546],[1280,620],[960,826],[680,1250],[445,1690],[245,1955],[20,2120],[-400,2220]], 5.7, 82);
  waterway(d, banks, roads, [[-4000,-280],[-3320,-343],[-2885,-485],[-2510,-650]], 5.6, 93);
  waterway(d, banks, roads, [[-3690,2510],[-2560,2780],[-2180,3060],[-2030,3250],[-1910,3610]], 6.3, 104);
}

// Cultivated land in the valleys behind the shore. A warped survey grid
// keeps adjoining fields on the same boundary, even as the furrows turn.
// Planting and fallow vary across much larger, irregular parcels. Group by
// geography so a camera over one valley does not draw every other valley.
import * as THREE from 'three';
import {paintMaterial, tone} from './target-core.js';
import {P, hash} from './target-works.js';
import {seaTiles} from './target-water.js';

const field = [
  tone(0x5b6847, .35, .5), tone(0x737d52, .3, .5), tone(0x596b57, .12, .45),
  tone(0x827858, .4, .55), tone(0x776952, .45, .56), tone(0x637449, .32, .5),
  tone(0x475e3e, .6, .5), tone(0x51613d, .5, .5), tone(0x3e5538, .5, .5),
];
const pools = [0x486763, 0x59766e, 0x4c6970, 0x3c5656, 0x6c8173].map(c => tone(c, .05, .42));
const roofs = [P.roofBlue, P.roofGrey, P.roofFlat, P.white, P.roofDark, P.roofRed];
const cropColour = /* glsl */ `
  if (wfSensor < .5) {
    vec2 p = vFieldLoc.xy;
    vec2 q = vFieldLoc.zw * vec2(93., 57.);
    float pixel = max(length(dFdx(p)), length(dFdy(p)));
    vec4 grain = texture2D(fieldGrain, p / 71.);
    vec4 spot = texture2D(fieldGrain, p / 512.);
    vec4 tint = texture2D(fieldGrain, p / 3908.);
    vec4 district = texture2D(fieldGrain, p / 37479.);
    float cover = .48 * tint.x + .52 * district.r;
    float close = 1. - smoothstep(.53, 2.8, pixel);
    // In flooded ponds the ripples catch a little light. Low banks,
    // faded sandy footpaths and wetter earth ring the water.
    if (vTone.x < .09) {
      vec4 ripples = texture2D(fieldWaves, (p + .41 * spot.xy) / 81.);
      float shore = min(min(q.x, 93. - q.x), min(q.y, 57. - q.y));
      float rim = 1. - smoothstep(1.7, 2.4 + min(1.2, pixel) * .5, shore);
      vec3 bed = vec3(.216,.191,.139) * (.73 + .26 * grain.x + .22 * spot.b);
      vec3 pond = diffuseColor.rgb * (.77 + .12 * ripples.a + .31 * tint.b);
      pond += vec3(.042,.049,.046) * smoothstep(.65, .88, ripples.x) * close;
      pond *= .65 + .35 * smoothstep(2., 7., shore);
      diffuseColor.rgb = mix(pond, bed, rim);
    } else {
      vec3 crop = diffuseColor.rgb;
      crop *= .76 + .27 * tint.a + .19 * spot.g + .09 * grain.y;
      crop *= vec3(.88 + .19 * cover, .86 + .2 * district.b, .84 + .27 * cover);
      crop = mix(crop, vec3(.086,.108,.061), smoothstep(.48, .86, cover) * .34);
      if (vTone.x > .48) {
        vec2 a = fract(q / vec2(7.35, 6.41) + .07 * spot.xy);
        float tree = 1. - smoothstep(.26, .45, length(a - .5));
        float treeShade = 1. - smoothstep(.19, .51, length(a - vec2(.59, .55)));
        float leafLight = tree * (.38 + .49 * a.y + .22 * grain.w);
        vec3 canopy = crop * (.38 + leafLight + .43 * (1. - treeShade));
        crop = mix(crop * .89, canopy, 1. - smoothstep(1.1, 4., pixel));
      } else {
        float furrow = cos(q.x * 3.84 + .87 * spot.a);
        float pale = smoothstep(.64, .82, .64 * spot.r + .36 * tint.g);
        crop *= 1. + .13 * furrow * close;
        crop += vec3(.06,.047,.024) * pale;
      }
      diffuseColor.rgb = crop;
    }
  }
`;

let material;
function fieldFinish() {
  if (material) return material;
  const base = paintMaterial(), m = base.clone();
  m.onBeforeCompile = shader => {
    base.onBeforeCompile(shader);
    const {grain, waves} = seaTiles();
    shader.uniforms.fieldGrain = {value: grain};
    shader.uniforms.fieldWaves = {value: waves};
    shader.vertexShader = 'attribute vec2 lot; varying vec4 vFieldLoc;\n' +
      shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvFieldLoc = vec4(position.xz, lot);');
    shader.fragmentShader = 'uniform sampler2D fieldGrain, fieldWaves; varying vec4 vFieldLoc;\n' +
      shader.fragmentShader.replace('#include <metalnessmap_fragment>', cropColour + '\n#include <metalnessmap_fragment>');
  };
  m.customProgramCacheKey = () => 'wf-valley';
  return (material = m);
}

function ease(x) { return x * x * (3 - 2 * x); }
function mix(a, b, t) { return a + t * (b - a); }
function patch(x, z) {
  const i = Math.floor(x), j = Math.floor(z), s = ease(x - i), t = ease(z - j);
  return mix(mix(hash(i, j), hash(i + 1, j), s), mix(hash(i, j + 1), hash(i + 1, j + 1), s), t);
}
const W = 93, H = 57;
function corner(i, j) {
  const x = W * i + 19 * hash(i, 13), z = H * j + 14 * hash(j, 61);
  return [
    x + 105 * Math.sin(z / 612 + x / 1671) + 64 * patch(x / 529, z / 317) + 4 * hash(i, j),
    z + 136 * Math.sin(x / 796 - z / 2052) + 79 * patch(x / 442 + 3, z / 570) + 4 * hash(j, i),
  ];
}

function plots([ox, oz]) {
  const pos = [], norm = [], col = [], lot = [], ton = [], index = [];
  const tint = new THREE.Color();
  function plant(points, colour, shade, pond = false) {
    const start = pos.length / 3;
    tint.setHex(colour.color).multiplyScalar(shade);
    for (let k = 0; k < 4; k++) {
      pos.push(points[k][0] - ox, pond ? .045 : .035, points[k][1] - oz);
      norm.push(0, 127, 0);
      col.push(tint.r, tint.g, tint.b);
      ton.push(colour.sar, colour.ir);
      lot.push(k === 1 || k === 2 ? 1 : 0, k > 1 ? 1 : 0);
    }
    index.push(start, start + 2, start + 1, start, start + 3, start + 2);
  }
  function mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Int8BufferAttribute(norm, 3, true));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('tone', new THREE.Float32BufferAttribute(ton, 2));
    g.setAttribute('lot', new THREE.Float32BufferAttribute(lot, 2));
    g.setIndex(index);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, fieldFinish());
    m.position.y = 3.02;
    m.receiveShadow = true;
    m.name = 'farmland';
    return m;
  }
  return {plant, mesh};
}

function basin(x, z) {
  const edge = Math.min(
    Math.hypot((x - 15500) / 1120, (z + 7530) / 1680),
    Math.hypot((x - 16220) / 1120, (z + 3510) / 1060),
    Math.hypot((x + 20260) / 1430, (z + 9320) / 760));
  return edge < .65 + .56 * patch(x / 625, z / 425);
}

// One band per construction slice. New points of each row use the previous
// row's exact corners. A check at the centre and each corner keeps fields
// off the city limits, runway, roads and the foot of each hill.
export function plantValley({bounds, origin, band, allowed, farmhouse, emit}) {
  const [x0, z0, x1, z1] = bounds;
  const i0 = Math.floor(band / W), i1 = Math.floor(Math.min(x1, band + 7000) / W);
  const j0 = Math.floor(z0 / H), j1 = Math.ceil(z1 / H);
  const tiles = new Map();
  const row = j => Array.from({length: i1 - i0 + 1}, (_, n) => corner(i0 + n, j));
  let previous = row(j0);
  for (let j = j0; j < j1; j++) {
    const next = row(j + 1);
    for (let i = i0; i < i1; i++) {
      const n = i - i0, a = previous[n], b = previous[n + 1], c = next[n + 1], d = next[n];
      const x = (a[0] + c[0]) * .5, z = (a[1] + c[1]) * .5;
      if (!allowed(x, z)) continue;
      const woodland = .54 * patch(x / 1261, z / 948) + .29 * patch(x / 413 - 4, z / 391) +
        .11 * patch(x / 197, z / 211) + .06 * hash(i, j);
      const fade = Math.min(1, Math.max(0, Math.min(x - x0, z - z0) / 1470));
      const pond = basin(x, z);
      if ((!pond && woodland > .584 * fade) || hash(j + 31, i) < (pond ? .072 : .028)) continue;
      if (!allowed(...a) || !allowed(...b) || !allowed(...c) || !allowed(...d)) continue;
      const tile = Math.floor((z - z0) / 5100);
      if (!tiles.has(tile)) tiles.set(tile, plots(origin));
      const t = tiles.get(tile), k = hash(i, j + 17);
      const point = (u, v) => [
        mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v),
        mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v),
      ];
      const strip = (from, to) => [point(.012, from), point(.988, from), point(.988, to), point(.012, to)];
      if (pond) {
        t.plant(strip(.01, .99), pools[Math.floor(k * pools.length)], .85 + .24 * hash(j, i), true);
      } else {
        const area = hash(Math.floor(i / 4), Math.floor(j / 5));
        const orchard = woodland > .505 || area < .16;
        const crop = orchard ? 6 + Math.floor(3 * k) : (Math.floor(area * 6) + (k < .57 ? 0 : k < .8 ? 1 : 2)) % 6;
        const colour = field[crop], shade = .89 + .18 * hash(j, i);
        if (!orchard && hash(j, i - 17) > .28) {
          const mid = .33 + .31 * hash(i - 5, j);
          t.plant(strip(.021, mid - .011), colour, shade);
          t.plant(strip(mid + .011, .979), k < .3 ? field[(crop + 3) % 6] : colour, .77 + .43 * k);
        } else t.plant(strip(.018, .982), colour, shade);
      }
      // Intermittent farm sheds, yards and pond pump houses along the
      // headlands. Small enough to sit inside even the shortest plots.
      if (hash(i + 393, j) < (pond ? .054 : .023)) {
        const [u, v] = point(pond ? .076 : .23, .34), yaw = Math.atan2(a[1] - b[1], b[0] - a[0]);
        const t = pond ? 5 : 11 + 6 * k, w = pond ? 4 : 7, h = pond ? 2.6 : 4;
        const px = u - origin[0], pz = v - origin[1];
        farmhouse.plate(px, pz, t + 7, w + 8, P.gravel, .077, yaw);
        farmhouse.box(px, pz, t, w, h, P.render, .08, yaw);
        farmhouse.roof(px, pz, t + .7, w + .7, 1.28, roofs[Math.floor(k * roofs.length)], h + .08, yaw, .92);
      }
    }
    previous = next;
  }
  for (const t of tiles.values()) emit(t.mesh());
}

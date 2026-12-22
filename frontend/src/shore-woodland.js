// Coastal woodland for the small gallery dioramas. Bark and the main
// limbs remain solid parts of the waterfront. Bent leaf sprays share one
// indexed, shadow-casting mesh and the same artwork as the larger trees.
import * as THREE from 'three';
import {random as stream} from './target-water.js';
import {leafCover, leafCut} from './airfield-foliage.js';
import {atlasPixels, CELL, SIZE} from './leaf-atlas.js';

const tau = Math.PI * 2;
const greens = [0x486638, 0x547236, 0x3f643c, 0x638244, 0x436748, 0x465a2e, 0x5c753f]
  .map(c => new THREE.Color(c));
const palms = [0x65813d, 0x4c7438, 0x5d8137, 0x6a863c].map(c => new THREE.Color(c));
const oldFrond = new THREE.Color(0x847139);
const bark = [0x695b48, 0x524534, 0x594735, 0x776753, 0x60543a];

// Taper silhouette texels that would otherwise end sharply against the
// atlas border. This also softens the cutout in the standard depth pass.
function galleryAtlas() {
  // The gallery keeps its own small sheet: acacia, mango, needles and the
  // coconut frond at half size, in a square of four.
  const tile = CELL / 2, width = 2 * tile, all = atlasPixels(), data = new Uint8Array(width * width * 4);
  for (let cell = 0; cell < 4; cell++) for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) {
    const from = 4 * (2 * y * SIZE + cell * CELL + 2 * x), to = 4 * (((cell >> 1) * tile + y) * width + (cell & 1) * tile + x);
    for (let i = 0; i < 4; i++) data[to + i] = (all[from + i] + all[from + 4 + i] + all[from + 4 * SIZE + i] + all[from + 4 * SIZE + 4 + i]) / 4;
  }
  const map = new THREE.DataTexture(data, width, width, THREE.RGBAFormat);
  map.generateMipmaps = map.needsUpdate = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.anisotropy = 4;
  for (let cell = 0; cell < 3; cell++) {
    const base = (cell >> 1) * tile * width + (cell & 1) * tile;
    for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) {
      const p = 4 * (base + y * width + x);
      if (!data[p + 3]) continue;
      const u = x * 2 / tile - 1, v = y * 2 / tile - 1;
      const fade = 1 - u * u - v * v + (data[p + 1] - 96) / 1230;
      data[p + 3] *= Math.max(0, Math.min(1, 4.7 * fade));
    }
  }
  return map;
}

let galleryLeaves;
function leaves() {
  if (galleryLeaves) return galleryLeaves;
  // A private texture for this viewer. Closing the viewer releases the
  // map and material together, independently of any landscape in use.
  const m = new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: .89, metalness: 0,
    alphaTest: leafCut, alphaToCoverage: true, map: galleryAtlas(),
  });
  m.customProgramCacheKey = () => 'shore-foliage';
  m.onBeforeCompile = shader => {
    // Thin, edge-on surfaces give way to the spray behind them. The
    // colour of small backlit leaves comes through from the upper side.
    shader.fragmentShader = leafCover + shader.fragmentShader
      .replace('#include <alphatest_fragment>', `
        // Its four tiles stand for the first row of the full sheet.
        diffuseColor.a *= leafCover(vMapUv * .5 + vec2(floor(vMapUv.y * 2.) * .5, -floor(vMapUv.y * 2.) * .25));
        #include <alphatest_fragment>`)
      .replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec3 skyFacing = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
        normal = normalize(normal * faceDirection + .33 * skyFacing);
        diffuseColor.rgb *= gl_FrontFacing ? 1. : .87;
      `);
  };
  m.addEventListener('dispose', () => { if (galleryLeaves === m) galleryLeaves = null; });
  galleryLeaves = m;
  return m;
}

function canopy() {
  const vertices = [], colours = [], normals = [], uv = [], index = [];
  function vertex(x, y, z, nx, ny, nz, tint, light, tile, s, t) {
    const n = vertices.length / 3;
    vertices.push(x, y, z);
    const inv = 1 / Math.hypot(nx, ny, nz);
    normals.push(Math.round(nx * inv * 127), Math.round(ny * inv * 127), Math.round(nz * inv * 127));
    colours.push(Math.round(tint.r * light * 255), Math.round(tint.g * light * 255), Math.round(tint.b * light * 255));
    uv.push(Math.round(((tile & 1) + .014 + .972 * s) * 32767.5),
      Math.round(((tile >> 1) + .014 + .972 * t) * 32767.5));
    return n;
  }
  function patch(a, b, c, d) { index.push(a, b, c, a, c, d); }

  // A spray spreads from the end of one bough. Curl its edges down,
  // with the tip opening towards the sky, the outside or the ground.
  function spray(x, y, z, angle, extent, width, rise, tilt, tint, light, tile) {
    const u = Math.cos(angle), v = Math.sin(angle);
    const skew = Math.sin(tilt), spread = Math.cos(tilt);
    const at = (s, t) => {
      const side = (s - .5) * width, edge = Math.abs(s - .5);
      const reach = extent * (t - .12) - Math.abs(side) * .23;
      const lift = rise * (t - .12) + side * skew - edge * .27 * width;
      return vertex(x + u * reach - v * side * spread, y + lift, z + v * reach + u * side * spread,
        u * .57 - v * side / width, .48 + .41 * t, v * .57 + u * side / width,
        tint, light * (.66 + .44 * t - .16 * edge), tile, s, t);
    };
    const a = at(0, 0), b = at(0, 1), c = at(.5, 0), d = at(.5, 1), e = at(1, 0), f = at(1, 1);
    patch(a, c, d, b);
    patch(c, e, f, d);
  }

  // A palm leaf curves along and across its rib. Each half rolls away
  // from the rib, most visibly on the heavy older leaves near the base.
  function frond(x, y, z, angle, length, width, rise, fall, roll, bend, tint, light) {
    const u = Math.cos(angle), v = Math.sin(angle), count = 5;
    for (let j = 0; j <= count; j++) {
      const t = j / count, a = t * length;
      const rollAt = roll * (.42 + t), skew = Math.sin(rollAt);
      const shift = bend * t * t, cx = x + u * a - v * shift, cz = z + v * a + u * shift;
      const hy = y + rise * t - fall * t * t;
      const dy = (2 * fall * t - rise) / length;
      const row = vertices.length / 3;
      for (let i = -1; i <= 1; i++) {
        const across = i * width * (.45 + .09 * t), sag = (.16 + .17 * t) * Math.abs(across);
        const out = across * Math.cos(rollAt);
        const bias = i * .49 - skew;
        vertex(cx - v * out, hy + skew * across - sag, cz + u * out,
          u * dy - v * bias, 1, v * dy + u * bias, tint,
          light * (.66 + .56 * t - .08 * Math.abs(i)), 3, t, .5 + .5 * i);
      }
      if (j) {
        patch(row - 3, row - 2, row + 1, row);
        patch(row - 2, row - 1, row + 2, row + 1);
      }
    }
  }
  // A fine comb of blades taken from one side of a frond. Each clump
  // has three small, differently lit fans flaring out from the root.
  function grass(x, y, z, angle, h, r, tint, k) {
    const u = Math.cos(angle), v = Math.sin(angle);
    const at = (side, t) => {
      const reach = .63 * t * h;
      const wide = r * (.51 + .49 * t) * side;
      return vertex(x + u * reach + v * wide, y - .007 + t * h, z + v * reach - u * wide,
        u + v * side, 1.2, v - u * side, tint, k * (.36 + .91 * t), 3, .48 + .48 * side, .5 + .5 * t);
    };
    patch(at(-1, 0), at(-1, 1), at(1, 1), at(1, 0));
  }
  function mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setAttribute('color', new THREE.Uint8BufferAttribute(colours, 3, true));
    g.setAttribute('normal', new THREE.Int8BufferAttribute(normals, 3, true));
    g.setAttribute('uv', new THREE.Uint16BufferAttribute(uv, 2, true));
    g.setIndex(index);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, leaves());
    m.name = 'Coastal foliage';
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  return {spray, frond, grass, mesh};
}

// Broken, softly sloping contact shadows on the drifts and banks.
function shadeTree(ctx, x, y, z, r, alpha) {
  ctx.shade(x, z, 1.18 * r, r, alpha, y + .006, ctx.groundHeight);
}

function palm(ctx, leaves, x, y, z, h, i, random) {
  const yaw = tau * random(), ux = Math.cos(yaw), uz = Math.sin(yaw);
  const reach = h * (.059 + .22 * random()), height = h * (.76 + .08 * random());
  const r = .011 + h * .007;
  const at = t => {
    const lean = reach * t * (1.8 - .8 * t);
    return [x + ux * lean, y + t * height, z + uz * lean];
  };
  const trunk = bark[(i + 3) % bark.length];
  const count = 7;
  let last = [x, y - .038, z], wide = r * 1.67;
  for (let k = 1; k <= count; k++) {
    const t = k / count, next = at(t);
    const narrow = r * (1.18 - .52 * t + .21 * Math.cos(5 * t));
    ctx.rod(k === count ? 0x5a6737 : trunk, last, next, wide, narrow, 5);
    last = next;
    wide = narrow * 1.19;
  }
  shadeTree(ctx, x, y, z, h * .28, .39);
  const [a, b, c] = last;
  const branches = 14 + Math.floor(random() * 6);
  const tint = palms[i % palms.length];
  for (let j = 0; j < branches; j++) {
    const angle = yaw + j * 2.39996 + .27 * random();
    const age = (j + .58 * random()) / branches;
    const length = h * (.19 + .22 * Math.sin(age * Math.PI * .88)) * (.81 + .27 * random());
    const width = h * (.098 + .065 * random());
    const rise = h * (.465 - .34 * age + .09 * (random() - .5));
    const fall = h * (.2 + .139 * age + .087 * random());
    const roll = .82 * (random() - .5), bend = length * .31 * (random() - .5);
    const old = age > .78 && random() < .57;
    leaves.frond(a, b + h * (.031 - .052 * age), c, angle, length, width,
      rise, fall, roll, bend, old ? oldFrond : tint, 1.43 - .49 * age + .31 * random());
  }
  for (let j = 0; j < 6; j++) {
    const angle = yaw + j * 1.04;
    ctx.rod(j % 3 ? 0x69602b : 0x857334, [a,b - .047,c],
      [a + Math.cos(angle) * r * 1.38, b + .014, c + Math.sin(angle) * r * 1.38],
      r * .63, r, 4);
  }
}

// A branching crown of several uneven lobes, breaking into narrower
// shoots on its sunward side. Keep a darker layer between the boughs.
function tree(ctx, leaves, x, y, z, h, i, random) {
  const yaw = tau * random();
  const reach = (.041 + random() * .104) * h, height = h * (.49 + .18 * random());
  const width = (.317 + random() * .215) * h;
  const tint = greens[i % greens.length];
  const ax = Math.cos(yaw) * reach, az = Math.sin(yaw) * reach;
  const a = [x, y - .045, z], b = [x + ax * .8, y + height * .48, z + az * .8];
  const c = [x + ax, y + height, z + az];
  const r = .012 + h * .014, trunk = bark[i % bark.length];
  ctx.rod(trunk, a, b, r * 1.42, r, 5);
  ctx.rod(trunk, b, c, r, r * .56, 4);
  const n = 6 + Math.floor(4 * random());
  const aspect = .63 + .4 * random();
  for (let j = 0; j < n; j++) {
    const angle = yaw + 2.4 * j + .27 * random();
    const u = Math.cos(angle), v = Math.sin(angle);
    const level = (j + random()) / n;
    const base = .41 + .53 * level;
    const spread = width * (.36 + .37 * random()) * (1 - level * .49);
    const w = spread * (.87 + random() * .24);
    const tip = [x + ax + u * w * aspect, y + h * (.49 + level * .30 + .094 * (random() - .5)), z + az + v * w];
    // Interpolate on the actual two-part stem, including its lean.
    const by = y + height * base;
    const [low, high] = by < b[1] ? [a,b] : [b,c];
    const t = (by - low[1]) / (high[1] - low[1]);
    const basePoint = low.map((v, axis) => v + (high[axis] - v) * t);
    ctx.rod(trunk, basePoint, tip, r * (.64 - .27 * level), r * .19, 3);
    const light = .93 + .34 * level + .25 * random();
    leaves.spray(...tip, angle, width * (.34 + .26 * random()), width * (.72 + .41 * random()),
      h * (.037 + .19 * level), .78 * (random() - .5), tint, light, (i + j) % 3);
    leaves.spray(...tip, angle + .75 + .83 * random(), width * .37, width * .63,
      h * (.117 + .089 * random()), 1.07 * (random() - .5), tint, light * 1.06, (i + j + 1) % 3);
    leaves.spray(...tip, angle - .83, width * .41, width * .71,
      h * (-.123 + .36 * random()), 1.14 * (random() - .5), tint, light * .87, 1);
    const knuckle = tip.map((v, axis) => v + (basePoint[axis] - v) * .21);
    leaves.spray(...knuckle, angle + 2.34, width * .41, width * .78,
      h * (.15 + .049 * level), .74 * Math.sin(angle), tint, light * .79, j % 3);
  }
  const crown = h - height;
  for (let j = 0; j < 4; j++) {
    const angle = yaw + j * 1.61;
    leaves.spray(...c, angle, width * (.31 + .29 * random()), width * 1.09, crown * .7,
      .56 * (random() - .5), tint, 1.11, j % 3);
    leaves.spray(c[0], c[1] + crown * .38, c[2], angle - .74,
      width * .49, width * .76, crown * (.62 - .047 * j), .42 * Math.sin(angle), tint, 1.58 - .075 * j, (j + i) % 3);
  }
  shadeTree(ctx, x, y, z, width * 1.26, .75);
}

function bush(ctx, leaves, x, y, z, r, i, random) {
  const tint = greens[(i + 3) % greens.length], count = 5 + Math.floor(random() * 4);
  const yaw = random() * tau;
  for (let j = 0; j < count; j++) {
    const a = yaw + j * 2.4, size = r * (.57 + .62 * random());
    leaves.spray(x, y - .013, z, a, size, r * (1.24 + .42 * random()),
      r * (.37 + random()), 1.1 * (random() - .5), tint, .93 + random() * .52, (i + j) % 3);
  }
  shadeTree(ctx, x, y, z, r * 1.14, .55);
}

// The sheltered understorey is shorter and more closely spaced. Place
// small groups along wandering contours, leaving the occasional clear
// patch. Very young growth forks low and does not need full limbs.
function thickets(ctx, leaves, random) {
  const {groundHeight, shore} = ctx;
  for (let i = 0; i < 134; i++) {
    const a = random() * 39 - 19.5, d = 4.69 + 10 * random();
    const height = (.63 + .83 * random()) * Math.min(1, (d - 2) / 6);
    const n = 3 + Math.floor(5 * random());
    for (let j = 0; j < n; j++) {
      const x = a + 2.04 * (random() - .5), offset = d + .87 * (random() - .5);
      const z = shore.road(x) - offset, y = groundHeight(x, z);
      const h = height * (.43 + .72 * random()), r = h * (.48 + .25 * random());
      const green = greens[(i + (j % 3)) % greens.length];
      const top = y + .4 * h;
      ctx.rod(bark[i % bark.length], [x, y - .033, z], [x, top, z], h * .033, h * .012, 3);
      const yaw = random() * tau;
      for (let k = 0; k < 6; k++) {
        const angle = yaw + 2.4 * k;
        leaves.spray(x, top, z, angle, r * (.91 - k * .09), r * (1.43 - k * .089),
          h * (.08 + k * .12), random() - .5, green, .67 + .12 * k, (k + j) % 3);
      }
      if (j % 2 === 0) shadeTree(ctx, x, y, z, r * 1.49, .61);
      if (j === 0) bush(ctx, leaves, x, y, z, r * .56, i, random);
    }
  }
}

const meadow = [0xb1a065, 0x8d8848, 0x757741, 0x6b7845, 0x77864b, 0x475e38].map(c => new THREE.Color(c));

// Stray tussocks catch the light along the shoulder. Grow these in
// streaks, with fewer dry grasses in the lee of the trees.
function drift(ctx, leaves, open, random) {
  const {groundHeight, shore} = ctx;
  for (let i = 0; i < 460; i++) {
    const x = 40 * random() - 20, inland = random() < .29;
    const z = shore.road(x) + (inland ? -4.52 - random() * 2.7 : .91 + random() ** 1.71 * 7.5);
    const n = 5 + Math.floor(random() * 12);
    const colour = inland ? 3 + Math.floor(random() * 3) : Math.floor(random() * (shore.theme === 'solar' ? 4 : 6));
    const size = .042 + random() * .102;
    for (let j = 0; j < n; j++) {
      const ax = x + 1.13 * (random() - .5), az = z + .52 * (random() - .5);
      if (!open(ax, az, .11)) continue;
      const y = groundHeight(ax, az), h = size * (.34 + random() * .78);
      const yaw = random() * tau;
      if (j === 0 && size > .114) {
        bush(ctx, leaves, ax, y, az, h * 1.39, i, random);
        continue;
      }
      for (let k = 0; k < 3; k++) {
        leaves.grass(ax, y, az, yaw + k * 2.04, h * (.82 + random() * .26), h * .82,
          meadow[colour], .89 + random() * .37);
      }
    }
  }
}

// Placement follows the existing layout seed. The independent shoot
// stream can change the leaf detail without moving roads, lots or trees.
export function woodland(ctx, clear, level) {
  const {shore, rand, groundHeight} = ctx;
  const line = shore.road, leaves = canopy();
  const random = stream('coastal foliage');
  const layout = stream(shore.theme + ' hillside');
  const broadleaf = (x, z, h, i, palmChance) => {
    const grow = layout() < palmChance ? palm : tree;
    grow(ctx, leaves, x, groundHeight(x, z), z, h, i, random);
  };
  for (let i = 0; i < 170; i++) {
    const x = rand() * 40 - 20, beyond = 4.63 + rand() * 9.7, h = .61 + rand() * 1.58;
    const z = line(x) - beyond;
    broadleaf(x, z, h, i, beyond < 6 ? .28 : .092);
    if (layout() > .44) continue;
    const dx = .92 * (layout() - .5), dz = .46 * layout();
    broadleaf(x + dx, z + dz, h * (.41 + .37 * layout()), i + 23, .047);
  }
  // On the beach side, leave clear the road shoulder, paved works and
  // the public access tracks. Bushes begin above the damp sand.
  const open = (x, z, pad) => groundHeight(x, z) > level - .005 && Math.abs(z - line(x)) > .71 + pad &&
    !clear.some(([x0,z0,x1,z1]) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad);
  for (let i = 0; i < 300; i++) {
    const x = rand() * 40 - 20, z = line(x) - 1 + rand() * 9.5, grown = rand() < .1, size = rand();
    if (!open(x, z, grown ? .85 : .25)) continue;
    if (grown) broadleaf(x, z, .61 + size * 1.02, i, .74);
    else bush(ctx, leaves, x, groundHeight(x, z), z, .081 + size * .114, i, random);
  }
  thickets(ctx, leaves, stream(shore.theme + ' scrub'));
  drift(ctx, leaves, open, stream(shore.theme + ' grass'));
  ctx.group.add(leaves.mesh());
}

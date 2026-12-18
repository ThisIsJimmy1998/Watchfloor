// A single shared, mipmapped sheet for the folded leaf sprays. The small
// atlas is drawn once from twigs, individual leaves and palm leaflets. The
// branches have their own geometry, so adjacent trees never face the lens
// as a row of flat cutouts.
import * as THREE from 'three';
import {random} from './target-water.js';
import {hash} from './target-works.js';
import {windShader} from './tree-wind.js';
import {addBlocks} from './airfield-blocks.js';

const cell = 256, size = 2 * cell;
// The range pass reads the very same texels and threshold as the colour
// pass. A missing atlas doesn't allocate one in scenes without any trees.
export const leafMap = {value: null}, leafCut = .32;
export const leafCover = /* glsl */ `
  bool isSpray(vec2 uv) {
    return uv.x < .5 || uv.y < .25 || uv.y >= .5;
  }
  float leafCover(vec2 uv) {
    vec2 along = dFdx(uv) * vec2(1.,2.), across = dFdy(uv) * vec2(1.,2.);
    float area = abs(along.x * across.y - along.y * across.x);
    float footprint = dot(along, along) + dot(across, across);
    float weight = area / max(footprint,1e-9);
    if (uv.y >= .5) return smoothstep(.174,.424,weight);
    return isSpray(uv) ? smoothstep(.129,.326,weight) : 1.;
  }
`;
// The gallery creates its own copy. The live world shares one across
// sites and releases it after the last mesh has gone.
export function createLeafAtlas() {
  const rnd = random('airfield leaves'), pixels = new Uint8Array(4 * size * (2 * size));
  // Set the transparent pixels' colour too. The mip levels should retain
  // the colour of a leaf even where it only partly fills a pixel.
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 162; pixels[i + 1] = 175; pixels[i + 2] = 147;
  }
  let tile = 0;
  function ink(x, y, light, warmth = 0) {
    if (x < 3 || y < 3 || x >= cell - 3 || y >= cell - 3) return;
    const o = 4 * ((x + (tile & 1) * cell) + (y + (tile >> 1) * cell) * size);
    pixels[o] = Math.min(255, light * (1 + warmth));
    pixels[o + 1] = Math.min(255, light);
    pixels[o + 2] = Math.min(255, light * (1 - warmth * .63));
    pixels[o + 3] = 255;
  }
  // A blade narrows at either end. Colour shifts across its centre vein.
  function blade(x, y, angle, length, width, colour, warmth) {
    const a = Math.cos(angle), b = Math.sin(angle);
    for (let t = 0; t <= length; t += .66) {
      const w = width * (.12 + .88 * Math.sin(Math.PI * t / length));
      const k = colour * (.78 + .35 * t / length);
      for (let d = -w; d <= w; d += .72)
        ink(Math.round(x + t * a - d * b), Math.round(y + t * b + d * a), k * (d < 0 ? .87 : 1.08), warmth);
    }
  }
  // Three profiles, in pyramidal, spreading and weeping growth.
  for (; tile < 3; tile++) {
    // Lay the twigs down first. Stamping a twig over every previous
    // leaf makes a dark comb where many overlapping shoots meet.
    const n = tile === 1 ? 21 : 19, buds = [];
    const bend = (tile - 1) * 15;
    const spine = y => 126 + (y - 12) * bend / 156 + 6 * Math.sin(y * .058 + tile * 2);
    for (let j = 0; j < 9; j++) {
      const y = 12 + 18 * j;
      limb(spine(y), y, spine(y + 18), y + 18, 2.8 - .17 * j);
    }
    for (let i = 0; i < n; i++) {
      const level = i / (n - 1), s = i % 2 ? -1 : 1;
      const oy = 25 + 133 * level + 12 * (rnd() - .5), ox = spine(oy);
      const spread = Math.sqrt(1 - .93 * (level * 2 - 1) ** 2);
      const reach = (34 + rnd() * 54) * spread;
      const tx = 128 + bend * level + s * reach;
      const ty = 39 + 171 * level + 19 * (rnd() - .5) + (tile === 1 ? 8 : 0);
      blade(ox, oy, Math.atan2(ty - oy, tx - ox), Math.hypot(tx - ox, ty - oy), 1.45, 105, .33);
      const light = 112 + 76 * rnd() + level * 27;
      for (let j = 0; j < 4; j++) {
        const root = (.15 + .85 * rnd()), angle = 6.28 * rnd();
        const x = tx + Math.cos(angle) * (11 + 13 * rnd());
        const y = ty + Math.sin(angle) * (14 + 12 * rnd());
        const a = ox + (tx - ox) * root, b = oy + (ty - oy) * root;
        blade(a, b, Math.atan2(y - b, x - a), Math.hypot(y - b, x - a), 1.02, 113, .27);
        buds.push([x, y, 11 + 16 * rnd(), light * (.86 + .28 * rnd())]);
      }
    }
    for (const [x, y, reach, light] of buds) {
      const warm = .28 * (rnd() - .35);
      const edge = reach + 12;
      const u = Math.max(edge, Math.min(cell - edge, x));
      const v = Math.max(edge, Math.min(cell - edge, y));
      for (let j = 0; j < 22; j++) {
        const a = 6.28 * rnd(), r = reach * Math.sqrt(rnd());
        const cx = u + r * Math.cos(a), cy = v + r * (.71 + .12 * tile) * Math.sin(a);
        const tilt = tile === 2 ? -1.57 + 2.5 * (rnd() - .5) : a + 1.66 * (rnd() - .5);
        blade(cx, cy, tilt, 4 + 5.66 * rnd(), 1.23 + 1.31 * rnd(), light * (.72 + .48 * rnd()), warm);
      }
    }
  }
  // A palm frond, centre rib along the horizontal. Pairs near the outer
  // end of the rib trail more than the stiff ones at its root.
  for (let i = 0; i < 39; i++) {
    const t = i / 39;
    for (const side of [-1, 1]) {
      const angle = side * (1.27 - .44 * t + .11 * (rnd() - .5));
      const length = Math.min(231 - 191 * t, (73 + 54 * rnd()) * (1 - .35 * t ** 4));
      blade(11 + 192 * t + 2.2 * rnd(), 128, angle, length, 2.1 + 2.2 * rnd(), 146 + 96 * rnd(), .19 * rnd());
    }
  }
  blade(4, 128, 0, 244, 4.1, 219, .16);
  // Four profiles at the scale of a whole tree. Small branches and
  // twigs that read naturally at arm's length would become thick bands
  // on a crown ten metres across. Draw the branching structure first,
  // then layer much smaller leaf clusters over its tips.
  function limb(x, y, u, v, r) {
    const length = Math.max(1, Math.hypot(u - x, v - y));
    for (let i = 0; i <= length; i += .6) {
      const f = i / length, w = Math.max(.65, r * (1 - .6 * f));
      for (let j = -w; j <= w; j += .65) {
        ink(Math.round(x + (u - x) * f + j * (v - y) / length),
          Math.round(y + (v - y) * f - j * (u - x) / length), 78 + 19 * j / w, .71);
      }
    }
  }
  for (tile = 4; tile < 8; tile++) {
    const tips = [];
    const stem = tile < 6, bottom = tile === 4 ? 89 : 54;
    if (stem) {
      limb(128, 2, 126, bottom * .78, 5.3);
      limb(126, bottom * .63, 139, bottom + 66, 3.7);
    }
    for (let branch = 0; branch < 25; branch++) {
      const a = branch * 2.4 + rnd() * .26, radius = .22 + .73 * Math.sqrt(branch / 25);
      const x = 128 + Math.cos(a) * radius * (tile === 5 ? 77 : 98);
      const y = stem ? bottom + (221 - bottom) * (.5 + .5 * radius * Math.sin(a)) : 128 + 93 * radius * Math.sin(a);
      const tx = 128 + (x - 128) * .52, ty = bottom * .66 + (y - bottom * .66) * .45;
      if (stem) {
        limb(126, bottom * .67, tx, ty, 2.6);
        limb(tx, ty, x, y, 1.74);
      }
      for (let bunch = 0; bunch < 5; bunch++) {
        const turn = 6.28 * rnd(), r = 24 * Math.sqrt(rnd());
        const u = x + r * Math.cos(turn), v = y + r * Math.sin(turn);
        if (stem) limb(x, y, u, v, 1.1);
        tips.push([u, v, 10 + 15 * rnd(), 103 + 76 * rnd() + (stem ? .17 * v : 39 * (1 - radius))]);
      }
    }
    for (const [u, v, reach, light] of tips) {
      const warm = .24 * (rnd() - .21);
      for (let i = 0; i < 42; i++) {
        const angle = 6.28 * rnd(), r = reach * Math.sqrt(rnd());
        const x = u + r * Math.cos(angle), y = v + .81 * r * Math.sin(angle);
        blade(x, y, angle + 1.3 * (rnd() - .5), 2 + 4.1 * rnd(), .84 + .97 * rnd(),
          light * (.69 + .56 * rnd() + .14 * Math.sin(angle)), warm);
      }
    }
  }
  const foliage = new THREE.DataTexture(pixels, size, 2 * size, THREE.RGBAFormat);
  foliage.generateMipmaps = true;
  foliage.minFilter = THREE.LinearMipmapLinearFilter;
  foliage.magFilter = THREE.LinearFilter;
  foliage.anisotropy = 4;
  foliage.needsUpdate = true;
  return foliage;
}

function treeShape(palm, level) {
  const compact = level < 0, close = level > 0;
  const positions = [], normals = [], colors = [], index = [], uv = [];
  function vertex(x, y, z, nx, ny, nz, colour, k, tile, u, v) {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    colors.push(colour.r * k, colour.g * k, colour.b * k);
    uv.push(.5 * ((tile & 1) + u), .25 * ((tile >> 1) + v));
    return positions.length / 3 - 1;
  }
  if (palm) {
    const tan = new THREE.Color(0x90785d);
    const trunk = compact ? [0, .4, .75, 1] : close ? [0, .03, .09, .23, .39, .6, .79, .92, .98, 1] :
      [0, .06, .29, .62, .92, .98, 1];
    const radial = compact ? 4 : close ? 8 : 6;
    // A flared root, a bending shaft and the wider collar of old fronds.
    for (const h of trunk) {
      const radius = .014 - h * .005 + Math.max(.12 - h, 0) * .096 + Math.max(0, h - .93) * .18;
      for (let i = 0; i < radial; i++) {
        const a = 2 * Math.PI * i / radial, x = Math.sin(a), z = Math.cos(a);
        const v = vertex(radius * x + .113 * h * (2 - h), h, radius * z + .033 * h * (1 - h),
          x, .12, z, tan, .77 + .42 * h, 3, .49, .5);
        if (h) {
          const next = i === radial - 1 ? v + 1 - radial : v + 1;
          index.push(v - radial, next - radial, v, next - radial, next, v);
        }
      }
    }
    const colours = [0x987344, 0x74803c, 0x52622b, 0x627e36, 0x5f7142].map(c => new THREE.Color(c));
    const count = compact ? 11 : 17;
    for (let j = 0; j < count; j++) {
      const a = j * 2.4, x = Math.cos(a), z = Math.sin(a), upper = j / (count - 1);
      const reach = (.293 + .16 * hash(j, 2)) * (1 - .42 * upper ** 4);
      const lift = .042 + .061 * hash(j, 7) + .081 * upper;
      const drop = .16 + .16 * hash(j, 9) - .33 * upper ** 2;
      const green = colours[j < 2 ? 0 : 1 + j % 4];
      const side = .063 + .018 * hash(j, 8);
      // The trailing end turns away from the rib and the two sides
      // of a blade droop at different rates along the curve.
      const twist = hash(j, 37) - .5, pieces = compact ? 3 : close ? 8 : 5;
      for (let i = 0; i <= pieces; i++) {
        const t = i / pieces, fan = Math.sin(t * Math.PI);
        const w = side * (.15 + .9 * Math.sin((t + .05) * Math.PI * .87));
        const curl = twist * t * t * .099, u = reach * t;
        const px = .113 + x * u - z * curl, pz = z * u + x * curl;
        const py = 1 + lift * 4 * t * (1 - t) - drop * t * t;
        for (const s of [-1, 0, 1]) {
          const light = (.72 + .54 * upper) * (s ? .89 : 1.16);
          const droop = Math.abs(s) * w * (.43 + .45 * t + twist * s * fan * .69);
          const nx = x * t - z * s, nz = z * t + x * s;
          const v = vertex(px - s * z * w, py - droop, pz + s * x * w, nx, .89, nz,
            green, light, 3, t, .5 + .5 * s);
          if (i && s > -1) index.push(v - 4, v - 3, v, v - 4, v, v - 1);
        }
      }
    }
  } else {
    const greens = [0x657d43, 0x5d774b, 0x71884d, 0x516a3a, 0x658353].map(c => new THREE.Color(c));
    const bark = new THREE.Color(0x6c5842);
    // Taper into the fork. A short flared foot and several bent limbs
    // carry the main shoots, leaving an open space under the crown.
    function limb(rows, sides) {
      for (let k = 0; k < rows.length; k++) {
        const [u, h, b, r] = rows[k];
        for (let i = 0; i < sides; i++) {
          const a = Math.PI * 2 * i / sides, x = Math.cos(a), z = Math.sin(a);
          const v = vertex(u + r * x, h, b + r * z, x, .14, z, bark, .79 + .24 * h, 3, .49, .5);
          if (k) {
            const next = i < sides - 1 ? v + 1 : v + 1 - sides;
            index.push(v - sides, v, next, v - sides, next, next - sides);
          }
        }
      }
    }
    limb([[0, 0, 0, .081], [-.021, .096, .01, .059], [-.027, .417, -.021, .045],
      [-.093, .87, .051, .021]], close ? 7 : 5);
    for (let j = 0; j < (close ? 4 : 2); j++) {
      const a = j * (close ? 1.67 : 3.17) + .31, x = Math.cos(a), z = Math.sin(a), h = .304 + j * .067;
      limb([[-.032, h, -.008, .033], [x * .315 - .061, h + .235, z * .261, .022],
        [x * .59 - .036, h + .577, z * .53, .011]], close ? 4 : 3);
    }
    // The inner shoots fill the crown. Smaller outer sprays cover the
    // surface at different angles and elevations, breaking up the edges.
    const shoots = close ? 62 : 46, core = close ? 17 : 14;
    for (let i = 0; i < shoots; i++) {
      const inner = i < core, band = inner ? i / (core - 1) : (i - core) / (shoots - core - 1);
      const a = i * 2.4, x = Math.cos(a), z = Math.sin(a);
      const radial = Math.sqrt(1 - (.67 - 1.64 * band) ** 2);
      const reach = (inner ? .46 : .75 + .23 * hash(i, 8)) * radial;
      const h = .736 + 1.052 * band + .24 * (hash(i, 9) - .5);
      const w = (inner ? .66 : .38) + .23 * hash(i, 42);
      const k = .65 + .61 * band, height = (inner ? 1.02 : .62) + .28 * hash(i, 83);
      const lean = (hash(i, 43) - .43) * .73;
      const tilt = .29 * (hash(i, 5) - .5), turn = .59 * (hash(i, 31) - .5);
      // Curl the topmost sprays over the crown. A canopy built entirely
      // from upright shoots would show a ragged ring of spikes from above.
      const pitch = (inner ? .46 : 1) * ((band - .38) * 1.83 + .36 * band ** 5 - lean * .64);
      const up = Math.cos(pitch), tiltIn = Math.sin(pitch);
      const bend = .081 + hash(i, 13) * .117;
      const columns = inner || !close ? [-1, 1] : [-1, 0, 1];
      for (const side of columns) for (const v of [0, 1]) {
        const lift = (v - .5) * height;
        const offset = side ? side * turn : bend;
        const y = h + lift * up + tilt * side + offset * tiltIn;
        const d = reach - lift * tiltIn + offset * up;
        const nx = x * (.34 + .35 * up) - z * side * .53;
        const nz = z * (.34 + .35 * up) + x * side * .53;
        const ny = .27 + v * .52 + .46 * tiltIn;
        const o = vertex(x * d - z * side * w, y, z * d + x * side * w,
          nx, ny, nz, greens[i % greens.length], k * (.73 + .41 * v), i % 3, .5 + side * .5, v);
        if (side > -1 && v) index.push(o - 3, o - 2, o, o - 3, o, o - 1);
      }
    }
  }
  const shape = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries({position: positions, normal: normals, color: colors}))
    shape.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
  shape.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2).fill(.42), 2));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  shape.setAttribute('wfLeafUV', shape.attributes.uv);
  shape.setIndex(index);
  return shape;
}

let foliage, material, shade, uses = 0;
// In the shadow map a nearly edge-on branch can filter down to one
// opaque rectangle. Thin the overlapping tips here, as in the colour
// image, keeping full coverage on the wood and the ribs of palms.
function branchDepth() {
  if (shade) return shade;
  shade = new THREE.MeshDepthMaterial();
  shade.customProgramCacheKey = () => 'wf-leaf-depth';
  shade.onBeforeCompile = shader => {
    windShader(shader);
    shader.fragmentShader = leafCover + shader.fragmentShader.replace('#include <alphatest_fragment>', `
      #ifdef USE_MAP
        diffuseColor.a *= leafCover(vMapUv);
        if (isSpray(vMapUv)) diffuseColor.a *= .77;
      #endif
      #include <alphatest_fragment>`);
  };
  return shade;
}

function crownMaterial(leaves) {
  if (material) return material;
  material = leaves.clone();
  material.map = leafMap.value = foliage = createLeafAtlas();
  material.alphaTest = leafCut;
  material.customProgramCacheKey = () => 'wf-tree-fans';
  // Only the plan film uses this hint. The free camera needs the
  // ordinary opaque alpha for its view of the sky and the terrain.
  const contact = {value: 1};
  material.onBeforeRender = renderer => {
    contact.value = renderer.getRenderTarget()?.texture.userData.contactStrength ? .44 : 1;
  };
  material.onBeforeCompile = shader => {
    leaves.onBeforeCompile(shader);
    windShader(shader);
    shader.uniforms.wfBranchContact = contact;
    shader.fragmentShader = 'uniform float wfBranchContact;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
      #include <opaque_fragment>
      gl_FragColor.a = wfBranchContact;`);
    // A broadleaf spray nearly edge-on can shrink to a sharp streak.
    // Let the adjacent sprays show through as its two tangents coincide.
    shader.fragmentShader = leafCover + shader.fragmentShader.replace('#include <alphatest_fragment>', `
      diffuseColor.a *= leafCover(vMapUv);
      #include <alphatest_fragment>`).replace('#include <normal_fragment_maps>', `
      #include <normal_fragment_maps>
      // A cluster of small leaves is lit from above on either face of its
      // card. The trunk and the ridged palm fronds keep their own normals.
      if (isSpray(vMapUv)) {
        vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
        normal = normalize(normal * faceDirection + .32 * up);
      }`);
  };
  return material;
}

function release() {
  this.removeEventListener('dispose', release);
  if (--uses) return;
  material.dispose();
  shade?.dispose();
  shade = null;
  foliage.dispose();
  material = foliage = leafMap.value = null;
}

// Dense background woodland uses intersecting branch cards and a crown. The
// underside is in shade, with a brighter fringe on the high, outer sprays.
// These are small enough to combine by locality for frustum culling.
function copse() {
  const positions = [], uv = [], colors = [], normals = [], index = [];
  for (let j = 0; j < 5; j++) {
    const a = j * 2.43, x = Math.sin(a), z = Math.cos(a);
    const w = 1.04 + .16 * hash(j, 33), top = .77 + .33 * hash(j, 42), n = positions.length / 3;
    for (const s of [-1, 1]) for (const t of [0, 1]) {
      const d = j === 4 ? 2 * t - 1 : .64 - t * (.54 + .62 * hash(j, 78));
      const y = j === 4 ? .898 + .16 * t : top * (t * 1.79 - .46);
      positions.push(x * d + s * z * w, y + .14 * s, z * d - x * s * w);
      normals.push(x * d + .52 * z * s, .52 + t * .42, z * d - .52 * x * s);
      const k = j === 4 ? .94 : .3 + t * .69;
      colors.push(.123 * k, .208 * k, .069 * k);
      uv.push((s + 1) * .25 + (j === 1 ? .5 : 0), t * .25 + (j === 2 ? .25 : 0));
    }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries({position: positions, normal: normals, color: colors}))
    g.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2).fill(.39), 2));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('wfLeafUV', g.attributes.uv);
  g.setIndex(index);
  return g;
}

// A garden tree stands alone, so its crown must hide the intersection of
// the two narrow trunk profiles. Tilt the sprays over one another as
// they rise to keep a rounded edge at both steep and shallow angles.
export function gardenTree() {
  const positions = [], uv = [], colors = [], normals = [], index = [];
  for (let i = 0; i < 6; i++) {
    const stem = i < 2, tile = stem ? 4 + i : 6 + i % 2;
    const a = stem ? i * Math.PI * .5 : (i - 2) * 1.57 + .31;
    const x = Math.cos(a), z = Math.sin(a), n = positions.length / 3;
    for (const s of [-1, 1]) for (const t of [0, 1]) {
      // The first opaque pixels lie just inside the edge of the tile.
      // Let those texels touch the ground without buried foliage.
      const rim = .78 + .085 * x;
      const depth = stem ? -.024 * t : rim - t * 1.05 + .124 * s;
      const side = s * (stem ? .949 - .164 * t : .904 - .09 * t);
      const h = stem ? -.016 + 1.456 * t : .48 + t * 1.252 + .085 * s * x + .102 * z;
      const u = x * depth + z * side, v = z * depth - x * side;
      positions.push(u, h, v);
      normals.push(u, Math.max(.102, h - .441), v);
      if (stem && !t) colors.push(.066,.097,.046);
      else {
        const k = .127 + .691 * h;
        colors.push(.096 * k,.182 * k,.073 * k);
      }
      uv.push(.5 * ((tile & 1) + (s + 1) * .5), .25 * ((tile >> 1) + t));
    }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, data] of Object.entries({position: positions, normal: normals, color: colors}))
    g.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
  g.setAttribute('tone', new THREE.Float32BufferAttribute(new Float32Array(positions.length / 3 * 2).fill(.39), 2));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('wfLeafUV', g.attributes.uv);
  g.setIndex(index);
  return g;
}

export function woodland(g, sectors, leaves, shadows = false, garden = false, maxHeight = Infinity, prepare = null) {
  const turn = new THREE.Matrix4(), scale = new THREE.Vector3(), tint = new THREE.Color();
  for (const list of sectors) {
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(garden ? gardenTree() : copse(), crownMaterial(leaves), list.length);
    uses++;
    mesh.addEventListener('dispose', release);
    mesh.name = 'woodland';
    list.forEach(([x, y, z, r], i) => {
      turn.makeRotationY(hash(i, 33) * 6.28);
      turn.scale(scale.set(r * (.68 + hash(x, 67) * .55), r * (.81 + .48 * hash(i, 66)), r));
      mesh.setMatrixAt(i, turn.setPosition(x, y, z));
      const light = .58 + .46 * hash(i, 82), brown = .16 * (hash(x, z) - .5);
      mesh.setColorAt(i, tint.setRGB(light + brown, light, light - brown));
    });
    prepare?.(mesh, list);
    if (shadows) mesh.customDepthMaterial = branchDepth();
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    if (garden || Number.isFinite(maxHeight)) {
      addBlocks(g, mesh, 220, 107, maxHeight);
      continue;
    }
    mesh.computeBoundingSphere();
    const centre = mesh.boundingSphere;
    const lod = new THREE.LOD();
    lod.position.copy(centre.center);
    mesh.position.copy(centre.center).negate();
    lod.addLevel(mesh, 0);
    lod.addLevel(new THREE.Group(), 4700 + centre.radius);
    lod.name = 'woodland sector';
    g.add(lod);
  }
}

// Every detailed mesh owns one reference to the shared leaf texture.
// Calling the InstancedMesh disposal method releases that reference.
export function detailedTreeMesh(palm, leaves, count, level = 0) {
  const mesh = new THREE.InstancedMesh(treeShape(palm, level), crownMaterial(leaves), count);
  mesh.customDepthMaterial = branchDepth();
  uses++;
  mesh.addEventListener('dispose', release);
  return mesh;
}

export function canopy(group, field, trees, leaves, palms = []) {
  const matrix = new THREE.Matrix4(), tint = new THREE.Color();
  // Measure the visible size of a city block, including when the camera
  // is far from the field but close to the waterfront or a village.
  for (const [palm, compact] of [[false, false], [true, false], [true, true]]) {
    const list = compact ? palms : trees.filter(t => !!t.palm === palm);
    if (!list.length) continue;
    const mesh = detailedTreeMesh(palm, leaves, list.length, compact ? -1 : 1);
    mesh.name = compact ? 'roadside palms' : palm ? 'coconut palms' : 'outer foliage';
    list.forEach(({x, y, z, r}, i) => {
      const size = compact ? 7 + .82 * r : palm ? 9 + .92 * r : r;
      matrix.makeRotationY(hash(x, z) * 6.28);
      matrix.scale(new THREE.Vector3(size * (.84 + .44 * hash(z, 55)), size * (.87 + .3 * hash(x, 29)), size));
      mesh.setMatrixAt(i, matrix.setPosition(x, y - field.elevation, z));
      const light = .72 + .38 * hash(i, 87), warmth = .28 * (hash(i, 86) - .5);
      mesh.setColorAt(i, tint.setRGB(light + warmth, light, light - .41 * warmth));
    });
    mesh.receiveShadow = true;
    mesh.castShadow = palm;
    mesh.position.y = field.elevation;
    addBlocks(group, mesh, 198, 58, compact ? 6500 : palm ? 4350 : 3150);
  }
}

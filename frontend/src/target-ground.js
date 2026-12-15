// The ground and the water of every target scene, in metres: the sea, the land, the shallows and what
// grows on it, and the wake a moving hull leaves. x is east, z is south, the water surface is y = 0.
import * as THREE from 'three';
import {M, C, box, cyl, disc} from './target-core.js';
import {works} from './target-works.js';
import {floats} from './target-floats.js';

function random(seed) {
  let s = 0;
  for (const c of seed) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let seaMaps;
function seaTextures() {
  if (seaMaps) return seaMaps;
  const size = 256, rnd = random('sea'), height = new Float32Array(size * size);
  for (let o = 0; o < 5; o++) {
    const n = 4 << o, grid = Float32Array.from({length: n * n}, rnd), amp = .5 ** o;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * n, v = y / size * n, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
      const at = (p, q) => grid[(q % n) * n + (p % n)];
      height[y * size + x] += amp * ((1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1)));
    }
  }
  const make = paint => { const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d'), img = ctx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) img.data.set(paint(i), i * 4); ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const h = (x, y) => height[((y + size) % size) * size + ((x + size) % size)];
  const map = make(i => { const v = 200 + 55 * (height[i] - .95); return [v, v, v, 255]; });
  map.colorSpace = THREE.SRGBColorSpace;
  const normal = make(i => { const x = i % size, y = (i - x) / size, dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2;
    return [128 + 127 * Math.max(-1, Math.min(1, -dx)), 128 + 127 * Math.max(-1, Math.min(1, -dy)), 255, 255]; });
  return seaMaps = {map, normal};
}

// Ground cover painted once per kind: mottled scrub, jointed concrete, rippled sand, worn tarmac.
const ground = new Map();
function groundTexture(kind) {
  if (ground.has(kind)) return ground.get(kind);
  const size = 256, c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'), rnd = random('ground/' + kind), img = ctx.createImageData(size, size);
  const n = 16, coarse = Float32Array.from({length: n * n}, rnd), fine = Float32Array.from({length: size * size}, rnd);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * n, v = y / size * n, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (p, q) => coarse[(q % n) * n + (p % n)];
    const low = (1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) + b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1)), hi = fine[y * size + x];
    let value = kind === 'scrub' ? 150 + 80 * (low - .5) + 60 * (hi - .5) - (hi > .93 ? 70 : 0)
      : kind === 'concrete' ? 222 + 26 * (low - .5) + 14 * (hi - .5) - (x % 64 < 1 || y % 64 < 1 ? 26 : 0)
      : kind === 'sand' ? 226 + 30 * (low - .5) + 10 * (hi - .5) + 8 * Math.sin((x + y * .4 + low * 30) * .5)
      : 205 + 36 * (low - .5) + 26 * (hi - .5);
    value = Math.max(0, Math.min(255, value));
    img.data.set([value, value, value, 255], 4 * (y * size + x));
  }
  ctx.putImageData(img, 0, 0);
  const texture = new THREE.CanvasTexture(c);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.colorSpace = THREE.SRGBColorSpace;
  const metres = {scrub: 260, concrete: 190, sand: 220, tarmac: 150}[kind];
  texture.repeat.set(1 / metres, 1 / metres);
  ground.set(kind, texture);
  return texture;
}

function sea(g, extent, color = 0x143a55) {
  const {map, normal} = seaTextures(), size = extent * 4, repeat = size / 420;
  const m = M(color, .035, .12, {map, normalMap: normal, roughness: .42, metalness: .05});
  m.normalScale = new THREE.Vector2(.55, .55);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), m);
  mesh.receiveShadow = true; mesh.userData.sea = repeat; mesh.name = 'sea';
  g.add(mesh);
}
// Extruded ground: [[x, z], ...] going round the outline, its top `h` metres above the water.
//   kind  what the surface is: 'scrub', 'grass', 'sand', 'fill' (reclaimed reef sand), 'rock', 'concrete', 'tarmac'.
//         Left out, it is guessed from the colour.
//   edge  how the outline meets the water: 'beach' (shelving sand and swash), 'riprap' (armour stone),
//         'wall' (a vertical quay or seawall face), 'none' (no treatment: ground laid on other ground).
//         Left out, natural kinds get a beach and made ground gets a wall.
// Scenes say what the ground is with these two options; how it is drawn is this file's business.
function land(g, points, {h = 3, color = C.sand, sar = .28, ir = .56, y = 0, kind, edge} = {}) {
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  const drawn = ['scrub', 'concrete', 'sand', 'tarmac'].includes(kind) ? kind : {grass: 'scrub', fill: 'sand', rock: 'tarmac'}[kind];
  kind = drawn ?? (color === C.concrete ? 'concrete' : color === C.tarmac ? 'tarmac' : [C.sand, 0xcdbd95, 0xe2d6b4, 0xcfc8a6, 0xefe6c6].includes(color) ? 'sand' : 'scrub');
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: false}).rotateX(-Math.PI / 2),
    M(color, sar, ir, {roughness: .95, map: groundTexture(kind)}));
  mesh.position.y = y; mesh.receiveShadow = true; mesh.castShadow = h > 1.5;
  g.add(mesh);
}
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// Scatter tree clumps and small buildings over a rectangle of ground at height y.
function dress(g, rnd, x0, z0, x1, z1, {trees = 60, huts = 8, y = 3, keep = () => true} = {}) {
  const leaf = [M(0x33492f, .42, .42), M(0x3d5535, .42, .42), M(0x2b3f2a, .42, .42)];
  for (let i = 0; i < trees; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), r = 6 + rnd() * 12;
    if (!keep(x, z)) continue;
    const m = cyl(g, x, z, r, 5 + rnd() * 7, leaf[i % 3], y); m.scale.z = r * (.7 + rnd() * .5);
  }
  for (let i = 0; i < huts; i++) {
    const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
    if (keep(x, z)) works.building(g, x, z, 18 + rnd() * 30, 12 + rnd() * 14, 5 + rnd() * 6, [0xb9b5a8, 0xa9a59a, 0x9aa0a3, 0xb7a58f][i % 4], rnd() * .3).position.y += y;
  }
}
// A pale shelf of shallow water along a straight shore.
const raised = (g, y) => { const top = new THREE.Group(); top.position.y = y; g.add(top); return top; };
const shelf = (g, x0, z0, x1, z1) => floats.patch(g, (x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, 0x2b7480, .38, .06, .05);
function blob(cx, cz, rx, rz, rnd, n = 18, rough = .18) {
  return Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + rough * (rnd() - .5) * 2; return [cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]; });
}
const shallows = (g, x, z, rx, rz, color = 0x2f8f96, opacity = .62) => floats.patch(g, x, z, rx, rz, color, opacity, .08, .05);
function grid(n, perRow, x0, z0, dx, dz, place) { for (let i = 0; i < n; i++) place(x0 + (i % perRow) * dx, z0 + Math.floor(i / perRow) * dz, i); }

// The wake of a hull of length L and beam B at `speed` knots, added to the ship's own group (bow along +x).
let wakeTexture;
function wake(g, {L, B}, speed) {
  if (!wakeTexture) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const ctx = c.getContext('2d'), image = ctx.createImageData(256, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) {
      const u = x / 255, v = Math.abs(y / 31.5 - 1), spread = .12 + .88 * u;
      const core = Math.max(0, 1 - v / (spread * .45)) * (1 - u) ** 1.4;
      const arm = Math.exp(-(((v - spread) / .05) ** 2)) * (1 - u) ** .7 * .8;
      const n = .75 + .25 * Math.sin(x * 1.7 + y * 2.3) * Math.sin(x * .31);
      const a = Math.min(1, (core + arm) * n);
      image.data.set([235, 243, 244, 255 * a], 4 * (y * 256 + x));
    }
    ctx.putImageData(image, 0, 0);
    wakeTexture = new THREE.CanvasTexture(c);
    wakeTexture.colorSpace = THREE.SRGBColorSpace;
  }
  const length = Math.max(4, speed) * L * .22, width = B * (2.4 + speed * .2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(length, width).rotateX(-Math.PI / 2),
    M(0xffffff, .38, .42, {map: wakeTexture, transparent: true, depthWrite: false, roughness: 1}));
  m.scale.x = -1;
  m.position.set(-L / 2 - length / 2 + L * .12, .35, 0);
  m.renderOrder = 2;
  g.add(m);
}

// Called once when a scene has been laid out, with the width of ground it covers: the place to build
// whatever needs the whole coast at once (a depth chart for the sea, surf along the shore).
function finishGround(group, extent) {}

export {random, sea, land, rect, dress, raised, shelf, blob, shallows, grid, wake, finishGround};

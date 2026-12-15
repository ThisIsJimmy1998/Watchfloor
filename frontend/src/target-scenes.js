// The ground truth as a scene: for each requirement and each hidden variant, what is really at the
// target. x is east, z is south, in metres from the target's centre. The sensor view renders these;
// the analyst never sees this file's labels, only what the sensor resolves.
import * as THREE from 'three';
import {M, C, ship, things, box, cyl, disc} from './target-models.js';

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
// Extruded ground: [[x, z], ...] going round the outline.
function land(g, points, {h = 3, color = C.sand, sar = .28, ir = .56, y = 0, kind} = {}) {
  const s = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
  kind ??= color === C.concrete ? 'concrete' : color === C.tarmac ? 'tarmac' : [C.sand, 0xcdbd95, 0xe2d6b4, 0xcfc8a6, 0xefe6c6].includes(color) ? 'sand' : 'scrub';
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
    if (keep(x, z)) things.building(g, x, z, 18 + rnd() * 30, 12 + rnd() * 14, 5 + rnd() * 6, [0xb9b5a8, 0xa9a59a, 0x9aa0a3, 0xb7a58f][i % 4], rnd() * .3).position.y += y;
  }
}
// A pale shelf of shallow water along a straight shore.
const raised = (g, y) => { const top = new THREE.Group(); top.position.y = y; g.add(top); return top; };
const shelf = (g, x0, z0, x1, z1) => things.patch(g, (x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, 0x2b7480, .38, .06, .05);
function blob(cx, cz, rx, rz, rnd, n = 18, rough = .18) {
  return Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + rough * (rnd() - .5) * 2; return [cx + Math.cos(a) * rx * r, cz + Math.sin(a) * rz * r]; });
}
const shallows = (g, x, z, rx, rz, color = 0x2f8f96, opacity = .62) => things.patch(g, x, z, rx, rz, color, opacity, .08, .05);
function grid(n, perRow, x0, z0, dx, dz, place) { for (let i = 0; i < n; i++) place(x0 + (i % perRow) * dx, z0 + Math.floor(i / perRow) * dz, i); }

const SCENES = {
  // ------------------------------------------------------------------ Yulin, east pier
  AMPHIB(g, v, ccd, rnd) {
    sea(g, 2400);
    land(g, rect(-1400, -1300, 1400, -210), {color: 0x6b7559});
    shelf(g, -1400, -260, 1400, -90);
    dress(g, rnd, -1380, -1250, 1380, -230, {trees: 150, huts: 26, keep: (x, z) => !(x > -700 && x < 700 && z > -720) && Math.abs(z + 555) > 26});
    land(g, rect(-640, -520, 640, -196), {h: 4.2, color: C.concrete, sar: .22});
    box(g, 0, -198, 1280, 3, .4, M(0x55595c, .3, .5), 4.2);
    for (let i = 0; i < 17; i++) box(g, -620 + i * 77.5, -200, 1.6, 1.6, 1.2, M(C.yellow, .8, .5), 4.2);
    for (const x of [-560, 560]) things.mobileCrane(g, x, -226, 90, 4.2);
    grid(36, 12, 420, -300, 13, 7, (x, z, i) => box(g, x, z, 12, 2.5, 2.6 * (1 + (i % 3 === 0 ? 1 : 0)), M([0x9a3b32, 0x2e6a83, 0x8a7a55, 0x3f6b4f][i % 4], .9, .55), 4.2));
    land(g, rect(700, -205, 760, 420), {h: 3.5, color: 0x77766f, sar: .5});
    for (const [x, z, l, w] of [[-430, -640, 150, 50], [-230, -640, 150, 50], [-20, -650, 180, 60], [240, -640, 150, 50], [470, -640, 110, 70]])
      things.building(g, x, z, l, w, 13, 0xb9b5a8).position.y += 3;
    land(g, rect(-1400, -565, 1400, -545), {h: 3.2, color: C.tarmac, sar: .12});
    const xs = [-405, -135, 135, 405], berth = [];
    const fleet = {true: ['lhd', 'lhd', 'lhd', 'lhd'], benign: ['roro', 'roro', 'hospital', 'roro'], different: ['minelayer', 'auxiliary', 'minelayer', 'auxiliary']}[v];
    fleet.forEach((kind, i) => { const s = ship(kind, xs[i], -196 + 9 + ({lhd: 18, roro: 13.5, hospital: 12.5, minelayer: 7.5, auxiliary: 8.5}[kind]), 90); g.add(s); berth.push(s); });
    const top = raised(g, 4.2);
    if (v === 'true') { grid(108, 27, -520, -470, 9.5, 14, (x, z) => things.vehicle(top, x, z, 0)); grid(24, 12, 230, -470, 12, 16, (x, z) => things.truck(top, x, z, Math.PI / 2)); }
    if (v === 'benign') { grid(12, 6, -360, -440, 22, 20, (x, z) => things.bus(top, x, z, .12));
      for (const [x, z] of [[-60, -300], [120, -330], [-250, -290], [330, -300]]) things.crowd(top, x, z, 70, 34); }
    if (v === 'different') { things.mines(top, -300, -440, 6, 34); things.mines(top, 130, -440, 6, 34);
      things.mobileCrane(top, -400, -240, 80); things.mobileCrane(top, 140, -240, 100); things.mines(top, -390, -262, 1, 8); }
    if (ccd) { for (const s of berth) things.net(g, s.userData.x, s.userData.z, 262, 60); things.net(g, -200, -420, 520, 150); things.smoke(g, 60, -60, 300, 14); things.smoke(g, -420, -160, 220, 9); }
    return [...xs.map(x => [x, -178, 120]), [-100, -420, 260]];
  },
  // ------------------------------------------------------------------ Yulin, basin and harbour mouth
  SORTIE(g, v, ccd, rnd) {
    sea(g, 4200);
    land(g, rect(-2600, -2600, 2600, -1210), {color: 0x6b7559});
    shelf(g, -2600, -1260, 2600, -1060);
    dress(g, rnd, -2500, -2500, 2500, -1240, {trees: 220, huts: 40, keep: (x, z) => !(x > -720 && x < 720 && z > -1640)});
    land(g, rect(-640, -1420, 640, -1196), {h: 4.2, color: C.concrete, sar: .22});
    for (const x of [-430, -150, 130, 400]) things.building(g, x, -1520, 170, 55, 13).position.y += 3;
    // two rock breakwaters leave a 520 m mouth
    land(g, [[-2600, 120], [-320, 60], [-260, 130], [-2600, 230]], {h: 5, color: 0x6e6b63, sar: .55});
    land(g, [[2600, 60], [320, 20], [260, 90], [2600, 180]], {h: 5, color: 0x6e6b63, sar: .55});
    const xs = [-405, -135, 135, 405], atPier = () => xs.map(x => g.add(ship('lhd', x, -1168, 90)));
    const ev = [];
    if (ccd) {                                           // netted hull shapes at the pier, smoke across the basin
      for (const x of xs) { box(g, x, -1168, 230, 34, 12, M(0x8a8f8a, .06, .5)); things.net(g, x, -1168, 262, 60); }
      things.smoke(g, 0, -600, 520, 16); things.smoke(g, 0, 80, 420, 12);
      return [...xs.map(x => [x, -1168, 130]), [0, 300, 500]];
    }
    if (v === 'true') { [420, 780, 1140, 1500].forEach((z, i) => g.add(ship('lhd', 30 + i * 14, z, 180, {speed: 15}))); ev.push([40, 900, 700], [0, -1168, 500]); }
    if (v === 'benign') { [[-520, -520, 70], [-170, -360, 95], [230, -480, 80], [560, -300, 110]].forEach(([x, z, h]) => g.add(ship('lhd', x, z, h, {awning: 14.4})));
      ev.push([0, -420, 650], [0, -1168, 500]); }
    if (v === 'different') { atPier(); for (let i = 0; i < 8; i++) g.add(ship('fac', -30 + (i % 2) * 22, -150 + i * 175, 180, {speed: 30})); ev.push([0, 480, 700], [0, -1168, 500]); }
    return ev;
  },
  // ------------------------------------------------------------------ Yulin, submarine piers
  SUBS(g, v, ccd, rnd) {
    sea(g, 2000);
    land(g, rect(-1300, -1300, 1300, -160), {color: 0x68735a});
    shelf(g, -1300, -200, 1300, -70);
    dress(g, rnd, -1250, -1250, 1250, -440, {trees: 130, huts: 22});
    land(g, rect(-700, -420, 700, -150), {h: 4, color: C.concrete, sar: .22});
    shallows(g, -120, -40, 760, 150, 0x2f7f8d, .5); shallows(g, -470, 420, 260, 130, 0x2f7f8d, .5);
    land(g, rect(-1300, 240, -520, 900), {color: 0x68735a});
    dress(g, rnd, -1280, 300, -720, 880, {trees: 50, huts: 6});
    const piers = [-450, -250, -50, 150], ev = [];
    for (const x of piers) land(g, rect(x - 9, -150, x + 9, 20), {h: 3.6, color: 0x8d8e8a, sar: .5});
    land(g, rect(430, -150, 440, 110), {h: 3.6, color: 0x8d8e8a, sar: .5}); for (let i = 0; i < 5; i++) land(g, rect(412, -100 + i * 44, 458, -92 + i * 44), {h: 3.6, color: 0x8d8e8a, sar: .5});
    const home = v === 'different' ? [0, 1, 2, 3] : [0, 2];
    piers.forEach((x, i) => {
      if (home.includes(i)) g.add(ship('ssbn', x + 17, -62, 0));
      else if (ccd) things.cover(g, x + 17, -62, 138, 14, Math.PI / 2);
      ev.push([x + 17, -62, 80]);
    });
    // dry docks cut into the north side
    for (const [i, x] of [[0, -330], [1, -130]]) {
      const dry = v === 'benign';
      box(g, x, -300, 40, 190, .4, M(dry ? 0x7f8082 : 0x1b4258, dry ? .3 : .04, dry ? .5 : .15), 4.2).receiveShadow = true;
      box(g, x, -204, 40, 5, dry ? 7 : .6, M(C.dark, .8, .5), 4.2);
      if (dry) { const s = ship('ssbn', x, -300, 0); s.position.y = 4.6; g.add(s); things.staging(g, x, -300, 150, 20); }
      ev.push([x, -300, 110]);
    }
    for (const x of [-560, 330]) things.building(g, x, -330, 130, 60, 16, 0xb3b0a4).position.y += 4;
    // attack-submarine piers to the south-west
    const south = [[-560, 330], [-560, 400], [-560, 470]];
    for (const [x, z] of south) land(g, rect(x, z - 7, x + 150, z + 7), {h: 3.4, color: 0x8d8e8a, sar: .5});
    if (v !== 'different') for (const [x, z] of south) g.add(ship('ssn', x + 90, z + 16, 90));
    g.add(ship('tender', v === 'different' ? -180 : -330, v === 'different' ? 610 : 545, v === 'different' ? 118 : 90, v === 'different' ? {speed: 3} : {}));
    if (v === 'different') { g.add(ship('tug', -60, 560, 140, {speed: 3})); }
    if (ccd) things.smoke(g, -430, 420, 190, 8);
    ev.push([-470, 400, 170]);
    return ev;
  },
  // ------------------------------------------------------------------ Fiery Cross Reef, north spit
  RADARS(g, v, ccd, rnd) {
    sea(g, 1400, 0x17485e);
    shallows(g, 0, 80, 900, 620, 0x2d8d92, .5); shallows(g, -40, 60, 640, 420, 0x4fb3ad, .55);
    land(g, blob(-20, 60, 520, 300, rnd, 26, .1), {h: 2.6});
    land(g, [[-700, 250], [700, 110], [700, 170], [-700, 310]], {h: 2.9, color: C.tarmac, sar: .1});
    for (const [x, z] of [[-300, 150], [-200, 135], [140, 250], [260, 240]]) things.building(g, x, z, 60, 26, 8).position.y += 2.6;
    dress(g, rnd, -420, -40, 420, 100, {trees: 26, huts: 10, y: 2.6});
    land(g, blob(10, -110, 360, 120, rnd, 16, .12), {h: 2.8, color: 0xcdbd95});
    const pads = [[-150, -120], [130, -110]], top = raised(g, 2.8);
    for (const [x, z] of pads) things.pad(top, x, z, 62, v !== 'benign');
    if (ccd) { for (const [x, z] of pads) { things.tarp(top, x, z, 50, 44); things.tarp(top, x + 60, z + 46, 30, 16); } return pads.map(([x, z]) => [x, z, 55]); }
    if (v === 'true') pads.forEach(([x, z], i) => things.radar(top, x, z, i * 1.3));
    if (v === 'benign') { things.dome(top, pads[0][0], pads[0][1]); things.plant(top, pads[1][0], pads[1][1]); }
    if (v === 'different') { for (const [x, z] of pads) { things.tel(top, x - 14, z - 6, .5); things.tel(top, x + 14, z + 8, .5); } things.truck(top, 0, -86, .2); things.mobileCrane(top, 14, -70, 30); }
    return pads.map(([x, z]) => [x, z, 55]);
  },
  // ------------------------------------------------------------------ Fiery Cross Reef, apron
  FIGHTERS(g, v, ccd, rnd) {
    sea(g, 1200, 0x17485e);
    shallows(g, 0, 0, 1100, 640, 0x3a9c9c, .5);
    land(g, blob(0, 0, 760, 400, rnd, 24, .07), {h: 2.6});
    land(g, rect(-800, 120, 800, 180), {h: 2.9, color: C.tarmac, sar: .1});
    for (let i = -7; i <= 7; i++) box(g, i * 100, 150, 30, 1.2, .05, M(C.white, .1, .5), 2.92);
    land(g, rect(-300, -150, 300, 60), {h: 2.9, color: C.concrete, sar: .16});
    land(g, rect(-40, 60, 40, 120), {h: 2.9, color: C.concrete, sar: .16});
    for (const x of [-250, -150, 150, 250]) things.building(g, x, -200, 60, 44, 11, 0x9c9f93).position.y += 2.6;
    things.building(g, 0, -215, 90, 30, 14, 0xb9b5a8).position.y += 2.6;
    dress(g, rnd, -640, -330, 640, -250, {trees: 30, huts: 8, y: 2.6});
    for (let i = -5; i <= 5; i++) box(g, i * 56, -45, 1, 190, .05, M(C.yellow, .1, .5), 2.92);
    const spots = [], top = raised(g, 2.9);
    grid(8, 4, -150, -80, 100, 80, (x, z, i) => spots.push([x, z, i]));
    for (const [x, z, i] of spots) {
      if (v === 'true') { things.fighter(top, x, z, Math.PI / 2 + .04 * (i % 3 - 1)); things.bowser(top, x + 22, z + 12, .3); things.trolley(top, x - 14, z + 9); things.trolley(top, x - 14, z - 9); }
      if (v === 'benign') things.fighter(top, x, z, Math.PI / 2 + .3 * (rnd() - .5), true, i === 2 || i === 5);
      if (v === 'different') things.uav(top, x, z, Math.PI / 2);
    }
    if (v === 'different') for (const x of [-210, 0, 210]) things.van(top, x, -128, 0);
    return [[0, -40, 230]];
  },
  // ------------------------------------------------------------------ Bashi Channel, mid-strait
  COMBATANTS(g, v) {
    sea(g, 3600, 0x10344f);
    if (v === 'true') { g.add(ship('destroyer', -40, -420, 184, {speed: 16})); g.add(ship('destroyer', 30, 470, 184, {speed: 16, helicopter: true})); return [[0, 20, 700]]; }
    if (v === 'benign') { g.add(ship('cable', 0, -60, 186, {speed: 6})); g.add(ship('tug', 150, 120, 186, {speed: 6})); return [[60, 20, 420]]; }
    g.add(ship('tender', -20, -260, 184, {speed: 9})); g.add(ship('submarine', 40, 240, 184, {speed: 9}));
    return [[10, 0, 520]];
  },
  // ------------------------------------------------------------------ Bashi Channel, northern entrance
  BARRIER(g, v, ccd, rnd) {
    sea(g, 3200, 0x11374f);
    land(g, blob(-1750, -700, 520, 900, rnd, 20, .2), {h: 14, color: 0x5f6f55});
    land(g, blob(1500, 900, 200, 140, rnd, 14, .25), {h: 9, color: 0x5f6f55});
    shallows(g, -1750, -700, 640, 1040, 0x2b7480, .4); shallows(g, 1500, 900, 290, 220, 0x2b7480, .4);
    dress(g, rnd, -2100, -1400, -1380, 0, {trees: 90, huts: 0, y: 14});
    if (v === 'true') {
      for (let i = 0; i < 74; i++) things.pontoon(g, -1250 + i * 16.4, -260 + i * 1.6, -.097);
      g.add(ship('workboat', -20, -150, 96)); g.add(ship('workboat', 40, -40, 80));
      for (let i = 0; i < 5; i++) things.pontoon(g, 30 + i * 3, -24 + i * 5, 1.2);
      return [[-640, -200, 700]];
    }
    if (v === 'benign') {
      for (let i = 0; i < 10; i++) { things.pen(g, -620 + i * 96, 330 - i * 78); things.patch(g, -660 + i * 96, 362 - i * 78, 26, 9, 0xe6efef, .35, .1, .2).rotation.z = .68; }
      g.add(ship('workboat', 400, -470, 52, {speed: 4})); g.add(ship('workboat', 470, -400, 52, {speed: 4}));
      return [[-180, -20, 640]];
    }
    g.add(ship('workboat', -420, -210, 92, {speed: 5, spheres: true})); g.add(ship('workboat', 330, 40, 272, {speed: 5, spheres: true}));
    for (let i = 0; i < 4; i++) things.patch(g, -900 + i * 330, -150 + (i % 2) * 130, 150, 5, 0xd5e2e4, .22, .1, .12);
    return [[-40, -90, 560]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lee of the bank
  MILITIA(g, v, ccd, rnd) {
    sea(g, 2200, 0x143f58);
    shallows(g, -300, -900, 1500, 560, 0x2c8a90, .55); shallows(g, -300, -980, 1250, 420, 0x55b7ae, .6);
    land(g, blob(-380, -820, 210, 46, rnd, 16, .2), {h: 1.4, color: 0xe2d6b4});
    const ev = [], centres = [[-520, -190], [60, -40], [560, -260]];
    if (v === 'benign' || ccd) {
      for (let i = 0; i < 40; i++) {
        const x = -900 + rnd() * 1800, z = -520 + rnd() * 820, h = 60 + rnd() * 40;
        g.add(ccd ? ship('trawler', x, z, h, {tint: i, speed: i % 3 ? 0 : 3}) : ship('fishing', x, z, h, {tint: i, size: i}));
        if (ccd) { const a = (270 - h) * Math.PI / 180; for (let k = 1; k < 6; k++) things.patch(g, x + Math.cos(a) * (34 + k * 13), z + Math.sin(a) * (34 + k * 13), 1.6, 1.6, C.orange, .9, .5, .15); }
      }
      if (!ccd) for (let i = 0; i < 5; i++) g.add(ship('fishing', -470 + i * 44, -790 + (i % 2) * 8, 20 + i * 30, {tint: i + 2, size: 0}));
      return [[0, -160, 900]];
    }
    centres.forEach(([cx, cz], c) => {
      const n = [14, 13, 13][c];
      if (v === 'different') g.add(ship('missileboat', cx, cz, 70));
      for (let i = 0; i < n; i++) {
        const row = i % 2 ? 1 : -1, k = Math.floor(i / 2) - Math.floor(n / 4), skip = v === 'different' && Math.abs(k) < 1 ? 14 * row : 0;
        g.add(ship('trawler', cx + row * 29 + (i % 3) * 2, cz + k * 10.6 + skip, 70 + row * 2, {tint: i + c, cargo: v === 'true' && c === 1 && (i === 4 || i === 7)}));
      }
      ev.push([cx, cz, 130]);
    });
    return ev;
  },
  // ------------------------------------------------------------------ east of Scarborough Shoal
  SAG(g, v, ccd, rnd) {
    sea(g, 5200, 0x0f3350);
    if (v === 'true') {
      g.add(ship('cruiser', 0, 0, 120, {speed: 12, helicopter: true}));
      for (const [x, z, h] of [[-760, -560, true], [-620, 640, false], [820, 250, true]]) g.add(ship('frigate', x, z, 120, {speed: 12, helicopter: h}));
      return [[0, 0, 1100]];
    }
    if (v === 'benign') { [[-700, -480, 40, 210], [420, -620, 135, 225], [-300, 560, 250, 190], [900, 380, 10, 200]].forEach(([x, z, h, L]) => g.add(ship('bulk', x, z, h, {L}))); return [[60, -40, 1100]]; }
    for (const [x, z, h] of [[-520, -220, 80], [560, 260, 100]]) {
      g.add(ship('replenishment', x, z, h)); g.add(ship('tanker', x + 40, z + 190, h));
      for (let i = 0; i < 3; i++) { g.add(ship('trawler', x - 60 + i * 62, z + 30 + (i % 2 ? 0 : 0), h, {tint: i})); box(g, x - 60 + i * 62, z + 18, 1, 8, .5, M(C.black, .5, .5), 9); }
      for (let i = 0; i < 2; i++) g.add(ship('trawler', x - 30 + i * 70, z + 222, h, {tint: i + 1}));
    }
    return [[20, 60, 1000]];
  },
  // ------------------------------------------------------------------ Scarborough Shoal, lagoon entrance
  DREDGE(g, v, ccd, rnd) {
    sea(g, 2400, 0x134058);
    shallows(g, -500, -300, 1700, 1300, 0x2a8a93, .55); shallows(g, -700, -420, 1300, 950, 0x4fb5ad, .6); shallows(g, -900, -520, 900, 640, 0x7fd0c0, .5);
    // the reef rim, broken by the entrance
    land(g, [[-200, 420], [520, 300], [960, -120], [1020, -700], [930, -700], [870, -160], [470, 210], [-200, 330]], {h: 1.1, color: 0xcfc8a6, sar: .2});
    land(g, [[-420, 440], [-1500, 380], [-1500, 300], [-420, 350]], {h: 1.1, color: 0xcfc8a6, sar: .2});
    const ev = [];
    if (ccd) {
      for (let i = 0; i < 11; i++) g.add(ship('trawler', -410 + i * 21, 395 + (i % 2) * 5, 4 + i % 3, {tint: i}));
      things.smoke(g, -330, 20, 560, 24); things.smoke(g, 520, 190, 380, 14); things.smoke(g, 60, 240, 420, 14);
    }
    if (v === 'true') {
      [[-560, 120, 60], [-330, -20, 75], [-80, -150, 55]].forEach(([x, z, h], i) => {
        g.add(ship('dredger', x, z, h));
        things.pipeline(g, [[x - 40, z + 40], [x + 120 + i * 60, z + 190 - i * 20], [520 + i * 40, 250 - i * 60]]);
      });
      land(g, blob(640, 150, 170, 110, rnd, 14, .25), {h: 1.6, color: 0xefe6c6, sar: .4});
      things.patch(g, 760, 330, 300, 130, 0xb9c9b0, .55, .1, .08).rotation.z = -.5;
      ev.push([-320, -20, 330], [620, 190, 220]);
    }
    if (v === 'benign') {
      const wreck = ship('fishing', 380, 250, 30, {size: 2, tint: 2}); wreck.rotation.z = .16; wreck.position.y = 1.4; g.add(wreck);
      g.add(ship('cranebarge', 300, 150, 40)); g.add(ship('survey', 170, 20, 110)); g.add(ship('survey', 470, 60, 300, {speed: 2}));
      things.patch(g, 420, 110, 90, 40, 0xb9c9b0, .4, .1, .08);
      ev.push([330, 130, 260]);
    }
    if (v === 'different') {
      g.add(ship('heavylift', -250, 130, 70)); g.add(ship('barge', -60, 250, 80)); g.add(ship('barge', -330, 300, 70));
      things.platform(g, -110, 360);
      ev.push([-180, 240, 300]);
    }
    return ev;
  },
};

// Build one target as it really is. `ccd` adds camouflage, concealment and deception where OPFOR
// can apply it. Returns the scene, the width of ground it covers and the evidence anchors
// [x, z, radius] the hidden rating checks for frame and cloud.
export function buildTargetScene(pir, ccd = false) {
  const group = new THREE.Group(), rnd = random(pir.key + '/' + pir.variant);
  group.name = pir.key;
  const evidence = SCENES[pir.key](group, pir.variant, ccd && pir.deceivable, rnd) || [[0, 0, pir.extent_m / 4]];
  const spinners = [];
  group.traverse(o => { if (o.userData.spin) spinners.push(o); });
  return {group, extent: pir.extent_m, evidence: evidence.map(([x, z, r]) => ({x, z, r})),
    animate(t) { for (const o of spinners) o.rotation.y = t * o.userData.spin; },
    dispose() { group.traverse(o => { if (o.geometry && !o.geometry.userData.shared && o.geometry.type !== 'BoxGeometry' && o.geometry.type !== 'CylinderGeometry'
      && o.geometry.type !== 'CircleGeometry' && o.geometry.type !== 'RingGeometry' && o.geometry.type !== 'SphereGeometry') o.geometry.dispose(); }); }};
}
export const SCENE_KEYS = Object.keys(SCENES);

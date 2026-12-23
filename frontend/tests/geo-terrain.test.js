// The surveyed terrain (geo-terrain.js, geo-tiles.js, geo-worker.js): the tile grid, the frame it is laid on, the
// decoding and resampling of the baked files, how a hand-built place bends the ground round it, and what happens
// when there are no files.
import test from 'node:test';
import assert from 'node:assert/strict';
import {geoWorker, TILE} from '../src/geo-worker.js';
import {catalogue, createTileStore, canFetch, sideOf, tileAt, keyOf, heightIn, coverIn, WEST, SOUTH} from '../src/geo-tiles.js';
import {PerspectiveCamera} from 'three';
import {createGeoTerrain, tileGrid, placeTile, onTile, padded, padsOf} from '../src/geo-terrain.js';
import {toLocal, frameFor} from '../src/world-frame.js';
import {world} from './helpers.js';

const frame = frameFor(world, {lat: 15, lon: 120.5});

test('a tile lands on the frame where its corners truly are, and neighbours share an edge', () => {
  for (const z of [5, 8, 10]) {
    const t = tileAt(z, 15.02, 120.47), s = sideOf(z), west = WEST + t.x * s, south = SOUTH + t.y * s;
    assert.ok(west <= 120.47 && 120.47 < west + s && south <= 15.02 && 15.02 < south + s);
    const here = placeTile(frame, west, south, s), east = placeTile(frame, west + s, south, s);
    for (const [u, v] of [[.25, .3], [.5, .5], [.8, .1], [1, 1]]) {
      const p = onTile(here, u, v), q = toLocal(frame, {lat: south + s * (1 - v), lon: west + s * u});
      assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < (z > 7 ? .01 : .4), `${z} ${u} ${v}: ${Math.hypot(p.x - q.x, p.z - q.z)}`);
    }
    for (const v of [0, .37, .5, 1]) { const p = onTile(here, 1, v), q = onTile(east, 0, v); assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < (z > 7 ? .01 : .4)); }
  }
});

test('the tile grid closes with a skirt and every face looks up or out', () => {
  const g = tileGrid(8), p = g.attributes.position, i = g.index;
  assert.equal(p.count, 81 + 32); assert.equal(i.count, 6 * 64 + 6 * 32);
  let area = 0;
  for (let t = 0; t < i.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map(k => i.getX(t + k));
    // (x east, z south: a face that looks up runs from east to north, a negative cross product in these axes)
    if (p.getZ(a) + p.getZ(b) + p.getZ(c) === 0) { const n = (p.getY(b) - p.getY(a)) * (p.getX(c) - p.getX(a)) - (p.getX(b) - p.getX(a)) * (p.getY(c) - p.getY(a)); assert.ok(n > 0); area += n / 2; }
  }
  assert.ok(Math.abs(area - 1) < 1e-9);
});

test('a hand-built place holds the ground at its level and lets it go with distance', () => {
  const pads = [{box: [-1000, -1000, 1000, 1000], level: 3, shift: -45, apron: 1100}];
  assert.equal(padded(pads, 0, 0, 48), 3);
  assert.equal(padded(pads, 1040, 0, 48), 3);
  assert.ok(Math.abs(padded(pads, 2300, 0, 48) - 4) < 2);
  assert.equal(padded(pads, 40000, 0, 48), 48);
  let last = 3;
  for (let x = 1000; x < 30000; x += 50) { const h = padded(pads, x, 0, 48); assert.ok(Math.abs(h - last) < 2.5); last = h; }
});

test('evicting a pad centre cannot move distant hills when its visible tiles stay put', () => {
  const camera = new PerspectiveCamera(), pad = {box: [-100, -100, 100, 100], level: 3, apron: 1100};
  let centre = null;
  const store = {state: 'open', textures: {}, version: 0, index: {}, open() {}, tick() {}, dispose() {},
    node: () => ({depth: 2, z: 2, state: 'ready', sea: 1, size: 1, west: 120, south: 14, high: 1}),
    under: () => centre};
  const sample = (z, h) => {
    centre = z == null ? null : {z, west: 120, south: 14, size: 1, heights: new Float32Array(TILE.H ** 2).fill(h)};
    store.version++;
  };
  const terrain = createGeoTerrain(store);
  function draw(owner = terrain, place = pad) {
    owner.update({frame, camera, places: [place], height: 900, reach: 1000});
    assert.equal(owner.uniforms.gPadBend.value[0].y, place.shift);
    return Math.round(place.shift);
  }
  assert.equal(draw(), 0);
  sample(2, 378); assert.equal(draw(), -375);
  sample(7, 77); assert.equal(draw(), -74);
  const hill = terrain.bend(12000, 0, 500);
  sample(2, 378); assert.equal(draw(), -74);
  assert.equal(terrain.bend(12000, 0, 500), hill);
  sample(null); assert.equal(draw(), -74);
  sample(9, NaN); assert.equal(draw(), -74);
  sample(9, 70); assert.equal(draw(), -67);
  sample(2, 378); assert.equal(draw(terrain, {...pad}), -375);
  const other = createGeoTerrain(store);
  assert.equal(draw(other), -375);
  assert.equal(draw(), -67);
  store.index = {};
  assert.equal(draw(), -375);
  sample(9, 70); assert.equal(draw(), -67);
  sample(null); pad.box = [100, -100, 300, 100];
  assert.equal(draw(), 0);
  terrain.dispose(); other.dispose();
});

test('the catalogue finds the finest file under a tile and knows open sea', () => {
  const c = catalogue({levels: [{level: 0, per: .2, tiles: {'24_2': 'hck'}}, {level: 1, per: 1, tiles: {'120_14': 'hck'}}, {level: 2, per: 10, tiles: {'1204_149': 'hckbr'}}]});
  const at = (z, lat, lon) => { const t = tileAt(z, lat, lon); return c.depth(t.z, t.x, t.y); };
  assert.equal(at(8, 14.95, 120.45), 11); assert.equal(at(8, 14.3, 120.2), 6); assert.equal(at(5, 11.5, 124), 4); assert.equal(at(5, 30, 100), -1);
  assert.equal(at(3, 14.95, 120.45), 11);
});

// A worker's port and the two things a browser would lend it, for files made up here.
async function serve(files, request) {
  const saved = {fetch: globalThis.fetch, bitmap: globalThis.createImageBitmap, canvas: globalThis.OffscreenCanvas};
  globalThis.fetch = async url => { const f = files[url.slice(7)]; return {ok: !!f, status: f ? 200 : 404, blob: async () => f, arrayBuffer: async () => f.buffer, json: async () => f}; };
  globalThis.createImageBitmap = async f => f;
  globalThis.OffscreenCanvas = class { getContext() { let p; return {drawImage: f => { p = f; }, getImageData: () => p}; } };
  try {
    const replies = [], port = {postMessage: m => { replies.push(m); port.told?.(); }};
    geoWorker(port);
    port.onmessage({data: {op: 'open', base: 'base://', index: files['index.json']}});
    port.onmessage({data: {op: 'tile', id: 1, ...request}});
    while (!replies.some(r => r.op === 'tile')) await new Promise(r => { port.told = r; });
    return replies.find(r => r.op === 'tile');
  } finally { globalThis.fetch = saved.fetch; globalThis.createImageBitmap = saved.bitmap; globalThis.OffscreenCanvas = saved.canvas; }
}
const image = (n, at) => { const data = new Uint8ClampedArray(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) data.set([...at(i, j), 255].slice(0, 4), (j * n + i) * 4); return {width: n, height: n, data}; };
const terrarium = m => { const v = Math.round((m + 32768) * 256); return [v >> 16, v >> 8 & 255, v & 255]; };

test('the worker decodes heights, colour, cover and roads into one tile', async () => {
  const roads = new Uint16Array([1, 0, 3 | 20 << 8, 2, 5461, 32768, 60074, 32768]);       // a primary road 20 m wide, due east through the middle
  const files = {'index.json': {version: 2, files: {h: 'height.webp', c: 'colour.webp', k: 'cover.webp', b: 'buildings.bin', r: 'roads.bin'}, levels: [{level: 2, per: 10, tiles: {'1204_149': 'hckr'}}]},
    '2/1204_149.height.webp': image(361, (i, j) => terrarium(10 + i * .5)), '2/1204_149.colour.webp': image(1000, i => i < 500 ? [200, 40, 40] : [40, 200, 40]),
    '2/1204_149.cover.webp': image(1000, (i, j) => j < 500 ? [10, 10, 10] : [40, 40, 40]), '2/1204_149.roads.bin': new Uint8Array(roads.buffer)};
  const z = 9, t = tileAt(z, 14.95, 120.45), s = sideOf(z), west = WEST + t.x * s, south = SOUTH + t.y * s;
  const out = await serve(files, {west, south, size: s, vectors: true});
  assert.ok(out.ok, out.error);
  assert.equal(out.height.length, TILE.H ** 2); assert.equal(out.colour[0].length, TILE.C ** 2 * 4); assert.equal(out.normal[0].length, TILE.N ** 2 * 4);
  assert.deepEqual([out.colour.length, out.cover.length, out.ways.length, out.normal.length], [9, 9, 9, 8]);
  const n = {west, south, size: s, heights: out.height, cover: out.cover[2]};
  const lon = Math.max(west, 120.4) + .006, lat = Math.max(south, 14.9) + .006;
  assert.ok(Math.abs(heightIn(n, lat, lon) - (10 + (lon - 120.4) / .1 * 360 * .5)) < .2);
  // the slope east: half a metre in thirty
  const k = Math.round((lon - west) / s * 128), code = out.normal[0][(64 * TILE.N + k) * 4] / 127.5 - 1, slope = 3 * code * code;
  assert.ok(Math.abs(slope - 180 / (.1 * 111195 * Math.cos(lat * Math.PI / 180))) < .004, slope);
  const row = Math.floor((south + s - 14.95) / s * 256);
  if (row > 4 && row < 251) {
    const c = i => (row * 256 + i) * 4;
    assert.ok(out.ways[0][c(128)] > 128, 'the middle of the road is inside its edge'); assert.ok(out.ways[0][((row + 5) * 256 + 128) * 4] < 60);
  }
  const above = coverIn(n, 14.955, lon), below = coverIn(n, 14.945, lon);
  if (14.955 < south + s) assert.ok(above[0] > .95); if (14.945 > south) assert.ok(below[1] > .95);
});

test('without files the store stands aside', () => {
  assert.equal(canFetch(), false);
  const store = createTileStore({slots: 2}); store.open();
  assert.equal(store.state, 'none'); assert.equal(store.under(15, 120), null);
});

test('a scene leaves its own rectangle, a field on a plain only its paving', () => {
  const lands = [{mainland: true, top: 3, shape: {bounds: [-100, -200, 300, 400]}}];
  const [coast, field] = padsOf([{key: 'A', x: 10, z: 20, ground: {lands}}, {key: 'B', x: 0, z: 0, ground: {lands: [{top: 3.2, shape: {bounds: [-50, -50, 50, 50]}}], levelRadius: 5000}}, {key: 'C', x: 0, z: 0, ground: null}], new Map());
  assert.deepEqual(coast.box, [-90, -180, 310, 420]); assert.ok(coast.hole[0] > coast.box[0]);
  assert.equal(field.hole, null);
  const [open] = padsOf([{key: 'A', x: 0, z: 0, ground: {lands}}], new Map(), () => ({cut: [true, true, true, false], reach: 2000}));
  assert.deepEqual(open.hole, [-84, -184, 284, 2400], 'the sea side is the scene’s own out to its reach');
});

test('an airfield on a coast that claims its ground leaves the sea cliff and the beach their own height', async () => {
  const {padsOf, padded, yieldPlain} = await import('../src/geo-terrain.js'), {mainlandOf} = await import('../src/world-ground.js'), THREE = await import('three');
  const outline = [[-100, -100], [100, -100], [100, 100], [-100, 100]], mesh = () => new THREE.Mesh(new THREE.BufferGeometry());
  const lawn = {kind: 'grass', points: outline, top: 160, mesh: mesh(), shape: {area: 40000, bounds: [-100, -100, 100, 100]}}, coast = {mainland: true, top: 160, points: [[-900, -900], [900, -900], [900, 900], [-900, 900]], mesh: mesh(), shape: {area: 3240000, bounds: [-900, -900, 900, 900]}};
  const ground = {lands: [coast, lawn], claim: {outline, level: 160, lawn}}, [pad] = padsOf([{key: 'F', x: 0, z: 0, ground}], new Map(), mainlandOf);
  assert.ok(pad.cling && pad.hole === null); assert.deepEqual(pad.box, [-100, -100, 100, 100]);
  pad.shift = 0;
  assert.ok(Math.abs(padded([pad], 0, 150, 171) - pad.level) < .01, 'nearby ground of nearly its height is brought to it');
  assert.equal(padded([pad], 0, 150, 60), 60, 'the foot of the cliff is not');
  assert.equal(padded([{...pad, level: 13}], 0, 150, .5), .5, 'nor the beach');
  assert.ok(mainlandOf(ground), 'without the survey its own coast stands');
  const group = new THREE.Group(); lawn.mesh.visible = false; group.add(coast.mesh, lawn.mesh);
  yieldPlain(group, ground);
  assert.equal(mainlandOf(ground), null); assert.equal(coast.mesh.visible, false); assert.equal(lawn.mesh.visible, true);
});

test('an airfield on a plain keeps what stands inside its fence and gives up the rest', async () => {
  const THREE = await import('three'), {yieldPlain, insideBy} = await import('../src/geo-terrain.js');
  const points = [[-100, -100], [100, -100], [100, 100], [-100, 100]], ground = {levelRadius: 5000, lands: [{kind: 'grass', points, shape: {area: 40000, bounds: [-100, -100, 100, 100]}, mesh: null}]};
  assert.equal(insideBy(points, 0, 0), 100); assert.equal(insideBy(points, 150, 0), -50);
  const group = new THREE.Group(), posts = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 3), hills = new THREE.Group();
  [0, 90, 400].forEach((x, i) => posts.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0, 0)));
  hills.name = 'airfield skyline';
  const sheds = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 0, 1, 900, 0, 0, 901, 0, 0, 900, 0, 1], 3)), posts.material);
  const houses = new THREE.LOD(), rows = new THREE.InstancedMesh(posts.geometry, posts.material, 2); houses.add(rows);
  group.add(posts, hills, sheds, houses); group.position.set(5000, 0, 5000);
  assert.equal(yieldPlain(group, ground), 3);
  assert.equal(rows.userData.instanceView.scale(50, 50), 1); assert.equal(rows.userData.instanceView.scale(500, 50), 0);
  const m = new THREE.Matrix4(); posts.getMatrixAt(2, m); assert.equal(m.elements[0], 0); posts.getMatrixAt(1, m); assert.equal(m.elements[0], 1);
  assert.equal(hills.visible, false); assert.equal(sheds.geometry.index.count, 3);
  assert.equal(yieldPlain(group, ground), 0);
});

test('a place on a plateau is met at the height of its own edge, all the way round', async () => {
  const {rimAt, rimPoint} = await import('../src/geo-terrain.js');
  const box = [-1000, -500, 3000, 700], rim = Float32Array.from({length: 64}, (_, k) => { const [x, z] = rimPoint(box, k); return 100 + .01 * x + .02 * z; });
  for (const [x, z] of [[-1000, -500], [1000, -500], [3000, 0], [500, 700], [-1000, 300], [-1400, 100], [3500, 900]]) {
    const cx = Math.max(-1000, Math.min(3000, x)), cz = Math.max(-500, Math.min(700, z));
    assert.ok(Math.abs(rimAt({box, rim}, x, z) - (100 + .01 * cx + .02 * cz)) < .8, `${x} ${z}`);
  }
  assert.ok(Math.abs(padded([{box, level: 3, shift: 0, apron: 1100, rim}], 3020, 0, 20) - 130) < 1);
});

test('a surveyed shore is measured from its own water, and the sea is kept under the first cells ashore', async () => {
  const {coastField} = await import('../src/world-ground.js');
  const land = coastField(frame, 0, 0, [], 96000, (x) => x > 5000 ? 0 : 1);
  assert.ok(land.land && land.wild.every(w => w === 0));
  assert.ok(Math.abs(land.at(-5000, 0).shore - 10000) < 400);
  assert.ok(land.at(5400, 0).shore >= -60 && land.at(30000, 0).shore < -20000 + 400);
  assert.equal(coastField(frame, 0, 0, [], 96000, () => 1).land, false);
});

test('a plot in the picture keeps its colour and its place and gains a steep edge', async () => {
  // two fields that meet in a line due north, their edge softened over three of the survey's cells
  const edge = 455, files = {'index.json': {version: 2, files: {h: 'height.webp', c: 'colour.webp', k: 'cover.webp'}, levels: [{level: 2, per: 10, tiles: {'1204_149': 'hck'}}]},
    '2/1204_149.height.webp': image(361, () => terrarium(10)), '2/1204_149.cover.webp': image(1000, () => [40, 40, 40]),
    '2/1204_149.colour.webp': image(1000, i => { const f = Math.max(0, Math.min(1, (i - edge + 1.5) / 3)); return [60 + 60 * f, 90 + 20 * f, 50 + 20 * f]; })};
  const z = 10, t = tileAt(z, 14.955, 120.4455), s = sideOf(z), west = WEST + t.x * s, south = SOUTH + t.y * s;
  const {colour, normal} = await serve(files, {west, south, size: s, vectors: false}), row = 128 * 256, red = i => colour[0][4 * (row + i)];
  const at = (120.4 + edge * 1e-4 - west) / s * 256;
  assert.ok(at > 12 && at < 244, 'the edge lies in the tile');
  for (const i of [2, 250]) assert.ok(Math.abs(red(i) - (i < at ? 60 : 120)) < 4, `${red(i)}`);
  let wide = 0, middle = 0; for (let i = 1; i < 256; i++) if (red(i) > 70 && red(i) < 110) wide++; else if (red(i) >= 110 && red(i - 1) < 110) middle = i;
  assert.ok(wide <= 4, 'thirty metres of blur is drawn up to a step: ' + wide); assert.ok(Math.abs(middle - at) < 4);
  assert.ok(colour[0][4 * (row + Math.round(at)) + 3] > 60 && colour[0][4 * (row + (at > 128 ? 20 : 236)) + 3] === 0, 'the edge is marked and the field is not');
  const way = normal[0][4 * (64 * TILE.N + Math.round(at / 2)) + 3] / 256; assert.ok(Math.abs(way - .5) < .06, 'the plots run north and south: ' + way);
});

test('a page without the survey is never made to wait for it', async () => {
  const {geoLibrary} = await import('../src/geo-tiles.js');
  assert.equal(await geoLibrary().warm([{lat: 15, lon: 120}]), 0); assert.equal(geoLibrary().state, 'none');
});

test('adjacent terrain samples follow arrivals, slot reuse, tile edges and retirement', () => {
  const store = createTileStore({slots: 2});
  const lat = 15, lon = 120;
  function insert(z, longitude, state) {
    const tile = {...tileAt(z, lat, longitude), state, used: 0, slot: -1};
    store.nodes.set(keyOf(z, tile.x, tile.y), tile);
    return tile;
  }
  const parent = insert(2, lon, 'ready');
  assert.equal(store.under(lat, lon), parent);
  const child = insert(3, lon, 'asked');
  assert.equal(store.under(lat, lon), parent);
  child.state = 'ready';
  assert.equal(store.under(lat, lon), child);
  assert.equal(store.under(lat, lon, 2), parent);
  child.state = 'none';
  assert.equal(store.under(lat, lon), parent);
  child.state = 'ready';
  const east = WEST + (child.x + 1) * sideOf(3);
  insert(2, east, 'ready');
  const neighbour = insert(3, east, 'ready');
  assert.equal(store.under(lat, east - 1e-6), child);
  assert.equal(store.under(lat, east), neighbour);
  for (let i = 0; i < 9000; i++) store.nodes.set('unused' + i, {used:0, slot:-1});
  for (let i = 0; i < 1200; i++) store.tick();
  assert.equal(store.under(lat, east), null);
  const replacement = insert(2, east, 'ready');
  assert.equal(store.under(lat, east), replacement);
  store.dispose();
  assert.equal(store.under(lat, east), null);
});

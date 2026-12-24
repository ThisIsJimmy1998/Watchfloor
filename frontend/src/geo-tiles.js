// The streamed terrain's tiles: which exist, which a picture needs, and the graphics memory they live in.
//
// The world is cut into squares of latitude and longitude, each a quarter of the one above it: `SIDE / 2 ** z` degrees
// across. A tile holds the same number of samples at every depth, so a deeper tile is the same ground drawn finer. The
// baked files (assets/geo/) come in three resolutions of their own; geo-worker.js resamples whichever is finest where
// a tile lies. All the tiles of a kind share one array texture, so any number of them is drawn in one call.
//
// Nothing here is fetched until a picture asks for land, and where the index or a file is missing (a page opened from a
// folder, the single-file edition) the store says so and the world is drawn from the region's own rule instead.
import * as THREE from 'three';
import {readRelief} from './geo-relief.js';
import {geoWorker, TILE} from './geo-worker.js';

export const SIDE = 10.24, WEST = 81.92, SOUTH = -20.48;     // degrees: a tile's side at depth 0, and the grid's corner
export const TOP_DEPTH = 2, SLOTS = 120, M_DEGREE = 111195;
export const sideOf = z => SIDE / 2 ** z;
export const texelOf = z => sideOf(z) / TILE.C * M_DEGREE;   // metres between a tile's picture cells, along a meridian
export const keyOf = (z, x, y) => z + '/' + x + '/' + y;
// The tile of a depth that holds a place.
export const tileAt = (z, lat, lon) => ({z, x: Math.floor((lon - WEST) / sideOf(z) + 1e-9), y: Math.floor((lat - SOUTH) / sideOf(z) + 1e-9)});
// How deep a tile is worth cutting, by the finest file under it: past this its children would only repeat it.
const DEPTH_FOR = [4, 6, 11];

// What the index holds, asked by box.
export function catalogue(index) {
  const levels = index.levels.filter(l => l.tiles && Object.keys(l.tiles).length);
  const meets = (l, west, south, size) => {
    const x0 = Math.floor(west * l.per + 1e-7), x1 = Math.ceil((west + size) * l.per - 1e-7), y0 = Math.floor(south * l.per + 1e-7), y1 = Math.ceil((south + size) * l.per - 1e-7);
    // (a broad box over a fine level has more cells than the level has files)
    if ((x1 - x0) * (y1 - y0) > 400) { for (const key of Object.keys(l.tiles)) { const [x, y] = key.split('_').map(Number); if (x >= x0 && x < x1 && y >= y0 && y < y1) return true; } return false; }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (l.tiles[x + '_' + y]) return true;
    return false;
  };
  const known = new Map();
  // the deepest useful cut under a tile, or -1 where there is no file at all
  function depth(z, x, y) {
    const key = keyOf(z, x, y);
    let d = known.get(key);
    if (d == null) {
      const s = sideOf(z), west = WEST + x * s, south = SOUTH + y * s;
      d = -1;
      for (const l of levels) if (DEPTH_FOR[l.level] > d && meets(l, west, south, s)) d = DEPTH_FOR[l.level];
      known.set(key, d);
    }
    return d;
  }
  // whether anything standing is mapped in a square of country
  const fine = levels.find(l => l.level === 2), standing = new Set(fine ? Object.keys(fine.tiles).filter(k => fine.tiles[k].includes('b')) : []), areas = index.areas || [];
  const mapped = (west, south, size) => {
    if (fine) for (let y = Math.floor(south * fine.per + 1e-6); y < (south + size) * fine.per - 1e-6; y++) for (let x = Math.floor(west * fine.per + 1e-6); x < (west + size) * fine.per - 1e-6; x++) if (standing.has(x + '_' + y)) return true;
    return areas.some(a => a.features && a.bbox[0] < west + size && a.bbox[2] > west && a.bbox[1] < south + size && a.bbox[3] > south);
  };
  return {depth, mapped, levels, areas};
}

// Whether this page can have the files at all. A browser writes every failed request to its console, so a build made
// without the survey (build.mjs looks for its index) says so and never asks for it.
export const canFetch = () => (typeof __WATCHFLOOR_GEO__ === 'undefined' || __WATCHFLOOR_GEO__) && typeof document !== 'undefined' && typeof fetch === 'function' && typeof window !== 'undefined' && !window.CA_EMBEDDED && /^https?:$/.test(window.location?.protocol || '');

function startWorker() {
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') throw 0;
    const url = URL.createObjectURL(new Blob(['(' + geoWorker.toString() + ')(self)'], {type: 'text/javascript'})), worker = new Worker(url);
    return worker;
  } catch {
    // the same work on this thread, a message at a time
    const there = {postMessage: data => queueMicrotask(() => here.onmessage?.({data}))}, here = {postMessage: data => setTimeout(() => there.onmessage({data}), 0), onmessage: null, terminate() {}};
    geoWorker(there);
    return here;
  }
}

function arrayTexture(size, depth, {float = false, srgb = false, mips = true} = {}) {
  const t = new THREE.DataArrayTexture(null, size, size, depth);
  t.format = float ? THREE.RedFormat : THREE.RGBAFormat; t.type = float ? THREE.FloatType : THREE.UnsignedByteType;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false;
  t.magFilter = float ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = float ? THREE.NearestFilter : mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  // three.js sizes the storage from the number of levels it is told of, and is told there is nothing to send: the
  // layers are written one at a time as tiles arrive (upload, below)
  if (mips) t.mipmaps = Array.from({length: Math.floor(Math.log2(size)) + 1}, () => null);
  t.source.dataReady = false; t.needsUpdate = true;
  if (!float) t.anisotropy = 8;
  return t;
}

// What every sensor's view shares: the index, the workers, and the broad tiles of the country kept ready in memory, so
// that a view opened later has its land in its first picture. Nothing here touches a graphics card.
const COARSE = 5, HELD = 72, JOBS = 170;                  // tiles this broad are kept, so many of them (about 1.1 MB each; open sea is next to nothing)
let shared = null;
export function geoLibrary() {
  if (shared) return shared;
  let index = null, state = 'idle', serial = 0, land = 0, files = null, base = '';
  const workers = [], waiting = new Map(), loading = new Map(), kept = new Map(), lib = {relief: null, detail: null, open, tile, build, warm, get state() { return state; }, get index() { return index; }, get held() { return kept.size; }};
  const told = ({data}) => {
    if (data.op === 'detail') { lib.detail = data.grit; return; }
    const job = waiting.get(data.id); waiting.delete(data.id); job?.done(data);
  };
  // (neighbours go to the same worker, which has their files decoded already)
  const worker = (west, south, size) => { const w = size > .15 ? 2.56 : .2; return workers[(Math.floor(west / w + 1e-6) + 2 * Math.floor(south / w + 1e-6)) % workers.length]; };
  function request(message, done) {
    const w = worker(message.west, message.south, message.size);
    if (!w) { done({ok:false}); return; }
    const id = ++serial;
    waiting.set(id, {w, done});
    w.postMessage({...message, id});
  }
  function open() {
    if (state !== 'idle') return;
    if (!canFetch()) { state = 'none'; return; }
    state = 'opening'; base = new URL('./assets/geo/', document.baseURI).href;
    // Commit the elevation source once, before any view can see the pool.
    // A failed survey stays on the regional map for this session.
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 30000);
    const get = async (name, method) => {
      const response = await fetch(new URL(name,base), {signal:controller.signal});
      if (!response.ok) throw Error('Missing survey ' + name);
      return response[method]();
    };
    lib.opened = Promise.all([get('index.json','json'), get('../relief.bin','arrayBuffer').then(readRelief)]).then(([found,relief]) => {
      lib.relief = relief;
      if (!found?.levels?.length) { state = 'none'; return; }
      index = catalogue(found); files = {h: 'height.png', c: 'colour.jpg', k: 'cover.png', b: 'buildings.bin', r: 'roads.bin', ...found.files};
      if (!index.levels.length) { state = 'none'; return; }
      for (let i = 0, n = Math.max(1, Math.min(2, Math.floor((globalThis.navigator?.hardwareConcurrency || 2) / 2))); i < n; i++) {
        const w = startWorker(); w.onmessage = told; w.onerror = () => {
          // Lost imagery must never take the flight mesh with it.
          const at = workers.indexOf(w);
          if (at >= 0) workers.splice(at, 1);
          w.terminate();
          for (const [id, job] of waiting) if (job.w === w) { waiting.delete(id); job.done({ok:false}); }
        };
        w.postMessage({op: 'open', base, index: found, detail: !i}); workers.push(w);
      }
      state = 'open';
    }).catch(() => { state = 'none'; }).finally(() => clearTimeout(timer));
  }
  // One tile: `done` is called with the worker's reply, at once where the tile is kept.
  function tile(req, done) {
    const key = req.z != null && req.z <= COARSE ? keyOf(req.z, req.x, req.y) : null, had = key && kept.get(key);
    if (had) { kept.delete(key); kept.set(key, had); done(had); return; }
    // Warm-up and a live lens can ask for the same coast concurrently.
    // Share one decode and one immutable result.
    if (key && loading.has(key)) { loading.get(key).push(done); return; }
    if (key) loading.set(key, [done]);
    request({op:'tile', west:req.west, south:req.south, size:req.size, vectors:req.vectors}, data => {
      if (data.ok && data.sea >= 1) data = {ok: true, sea: 1, low: data.low, high: data.high, rough: data.rough, height: data.height, cover: [null, null, data.cover[2]], colour: [null, null, data.colour[2]]};
      if (key && data.ok) {
        kept.set(key, data);
        if (data.sea < 1 && ++land > HELD) for (const [k, d] of kept) if (d.sea < 1) { kept.delete(k); land--; break; }
      }
      if (!key) { done(data); return; }
      const listeners = loading.get(key);
      loading.delete(key);
      for (const listener of listeners) listener(data);
    });
  }
  function build(square, done) { request({op:'build', ...square}, data => done(data.position?.length || data.cover ? data : null)); }
  // Make ready for the places a watch will look at, [{lat, lon}]: the broad tiles about each, prepared, and the fine files
  // of the ground there, in the browser's own cache. Quiet work: a few at a time, given up if there is no survey.
  async function warm(places) {
    open(); await lib.opened;
    if (state !== 'open') return 0;
    const jobs = new Map(), urls = new Set();
    for (const [z, reach] of [[2, 5.5], [3, 2], [4, .8], [5, .3]]) for (const p of places) {
      const s = sideOf(z), a = tileAt(z, p.lat - reach, p.lon - reach), b = tileAt(z, p.lat + reach, p.lon + reach);
      for (let y = a.y; y <= b.y; y++) for (let x = a.x; x <= b.x; x++) if (index.depth(z, x, y) >= 0 && jobs.size < JOBS) jobs.set(keyOf(z, x, y), {z, x, y, west: WEST + x * s, south: SOUTH + y * s, size: s, vectors: false});
    }
    for (const l of index.levels) if (l.level) for (const p of places) {
      const r = l.level > 1 ? .07 : .3;
      for (let y = Math.floor((p.lat - r) * l.per); y <= Math.floor((p.lat + r) * l.per); y++) for (let x = Math.floor((p.lon - r) * l.per); x <= Math.floor((p.lon + r) * l.per); x++) for (const c of l.tiles[x + '_' + y] || '') urls.add(base + l.level + '/' + x + '_' + y + '.' + files[c]);
    }
    const list = [...jobs.values()], each = async (items, work) => { for (const item of items) await work(item); };
    await Promise.all([0, 1, 2].map(k => each(list.filter((_, i) => i % 3 === k), job => new Promise(r => tile(job, r)))));
    await each([...urls], u => fetch(u).then(r => r.arrayBuffer()).catch(() => null));
    return list.length;
  }
  return shared = lib;
}

export function createTileStore({slots = SLOTS} = {}) {
  const library = geoLibrary();
  let gone = false;
  const nodes = new Map(), free = Array.from({length: slots}, (_, i) => slots - 1 - i), arrived = [], asked = new Set();
  let building = 0;
  const textures = {height: arrayTexture(TILE.H, slots, {float: true, mips: false}), normal: arrayTexture(TILE.N, slots), colour: arrayTexture(TILE.C, slots, {srgb: true}), cover: arrayTexture(TILE.C, slots), ways: arrayTexture(TILE.C, slots)};
  const plain = new THREE.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1, THREE.RGBAFormat);
  let grit = plain; plain.needsUpdate = true;
  let clock = 0, version = 0;

  const open = () => library.open();
  function node(z, x, y) {
    const key = keyOf(z, x, y);
    let n = nodes.get(key);
    if (!n) { const s = sideOf(z); nodes.set(key, n = {key, z, x, y, west: WEST + x * s, south: SOUTH + y * s, size: s, depth: library.index.depth(z, x, y), state: 'none', slot: -1, used: 0, low: 0, high: 4200, rough: 0, sea: 0, heights: null, place: null, children: null}); if (n.depth < 0) n.state = 'empty'; }
    n.used = clock;
    return n;
  }
  const childrenOf = n => n.children ??= [[0, 1], [1, 1], [0, 0], [1, 0]].map(([i, j]) => node(n.z + 1, 2 * n.x + i, 2 * n.y + j));
  function want(n) {
    // Leave room for new horizon tiles during a fast turn. Workers do
    // two jobs at once each. A long LIFO queue starves older views.
    if (n.state !== 'none' || n.tries > 2) return;
    if (n.z > TOP_DEPTH && asked.size + arrived.length >= 16) return;
    n.state = 'asked'; asked.add(n);
    library.tile({z: n.z, x: n.x, y: n.y, west: n.west, south: n.south, size: n.size, vectors: n.z >= 7}, data => {
      asked.delete(n);
      if (gone) return;
      if (data.ok) {
        if (n.z === TOP_DEPTH) arrived.unshift([n, data]);
        else arrived.push([n, data]);
      }
      else { n.state = data.dropped ? 'none' : 'missing'; n.tries = (n.tries || 0) + 1; }
    });
  }
  // Write what has arrived into the graphics card's arrays, a few tiles a picture. `renderer` must not be mid-draw.
  function upload(renderer, most = 6) {
    if (grit === plain && library.detail) {
      const list = library.detail;
      grit = new THREE.DataTexture(list[0], 512, 512, THREE.RGBAFormat);
      grit.mipmaps = list.map((data, i) => ({data, width: 512 >> i, height: 512 >> i})); grit.generateMipmaps = false;
      grit.wrapS = grit.wrapT = THREE.RepeatWrapping; grit.magFilter = THREE.LinearFilter; grit.minFilter = THREE.LinearMipmapLinearFilter; grit.anisotropy = 8; grit.needsUpdate = true;
    }
    if (!arrived.length) return 0;
    const gl = renderer.getContext(), handles = {};
    for (const [name, t] of Object.entries(textures)) { if (!renderer.properties.get(t).__webglTexture) renderer.initTexture(t); handles[name] = renderer.properties.get(t).__webglTexture; }
    let done = 0;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    while (arrived.length && done < most) {
      const [n, data] = arrived[0];
      // (open sea is not drawn, and takes no room on the card)
      if (data.sea >= 1) { arrived.shift(); Object.assign(n, {state: 'ready', known: true, slot: -1, low: data.low, high: data.high, rough: data.rough, sea: 1, heights: data.height, cover: data.cover[2], picture: data.colour[2], used: clock}); version++; continue; }
      const slot = free.length ? free.pop() : evict();
      if (slot < 0) break;
      arrived.shift();
      const write = (name, list, size) => { renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, handles[name]); list.forEach((a, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, i, 0, 0, slot, Math.max(1, size >> i), Math.max(1, size >> i), 1, gl.RGBA, gl.UNSIGNED_BYTE, a)); };
      renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, handles.height);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, slot, TILE.H, TILE.H, 1, gl.RED, gl.FLOAT, data.height);
      write('normal', data.normal, TILE.N); write('colour', data.colour, TILE.C); write('cover', data.cover, TILE.C); write('ways', data.ways, TILE.C);
      Object.assign(n, {state: 'ready', known: true, slot, low: data.low, high: data.high, rough: data.rough, sea: data.sea, heights: data.height,
        // (a small copy of the cover stays here, for what plants or builds on the ground: 64 cells a side)
        cover: data.cover[2], picture: data.colour[2]});
      n.used = clock; done++; version++;
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    renderer.state.unbindTexture();
    return done;
  }
  // The slot of the tile unused for longest; none if every one is in this picture.
  function evict() {
    let oldest = null;
    let lowest = Infinity;
    for (const n of nodes.values()) if (n.slot >= 0 && n.used < clock) {
      // Keep recently used broad relief between adjacent views. Releasing
      // it before fine detail makes the next pan lose all its mountains.
      const score = n.used + (n.z === TOP_DEPTH ? 180 : n.z <= 5 ? 20 : 0);
      if (score < lowest) { lowest = score; oldest = n; }
    }
    if (!oldest) return -1;
    const slot = oldest.slot; Object.assign(oldest, {slot: -1, state: 'none', tries: 0, heights: null, cover: null, picture: null}); version++;
    return slot;
  }
  // Ask for what stands in a square of country; `done` is called with the arrays, or null where nothing does.
  function build(square, done) { building++; library.build(square, data => { building--; if (!gone) done(data); }); }
  // Neighbouring shore and vegetation samples usually fall on the same
  // tile. Cache its address per level, including repeated misses until the node set changes.
  const recent = [], misses = [];
  // Forget the addresses of country long left behind (what they held went back with their slots).
  function forget() {
    if (nodes.size < 9000) return;
    recent.length = misses.length = 0;
    for (const n of nodes.values()) n.children = null;
    for (const [key, n] of nodes) if (n.slot < 0 && n.state !== 'asked' && n.used < clock - 900) nodes.delete(key);
  }
  // The deepest loaded tile over a place.
  function under(lat, lon, deepest = 12) {
    // A coast chart makes 65,536 of these queries. Descend in tile
    // coordinates so each level is just a doubling of the previous one.
    let best = null, u = (lon - WEST) / sideOf(TOP_DEPTH), v = (lat - SOUTH) / sideOf(TOP_DEPTH);
    for (let z = TOP_DEPTH; z <= deepest; z++, u *= 2, v *= 2) {
      const x = Math.floor(u + 1e-9), y = Math.floor(v + 1e-9);
      let n = recent[z];
      if (!n || n.x !== x || n.y !== y) {
        const miss = misses[z];
        if (miss && miss.size === nodes.size && miss.x === x && miss.y === y) break;
        n = recent[z] = nodes.get(keyOf(z, x, y));
        if (!n) { misses[z] = {x, y, size: nodes.size}; break; }
      }
      if (n.state === 'ready') best = n;
      else if (n.state === 'empty') break;
    }
    return best;
  }
  function dispose() { gone = true; for (const t of Object.values(textures)) t.dispose(); plain.dispose(); grit.dispose(); recent.length = misses.length = 0; nodes.clear(); }
  return {open, build, node, childrenOf, want, upload, under, dispose, textures, get grit() { return grit; }, get state() { return gone ? 'none' : library.state; }, get relief() { return library.relief; }, get index() { return library.index; }, get arrived() { return arrived.length; }, get version() { return version; },
    tick: () => { if (!(++clock % 600)) forget(); return clock; }, get clock() { return clock; }, pending: () => asked.size + arrived.length, building: () => building, held: () => slots - free.length, nodes};
}
// The height of a loaded tile at a place, metres, on the same two triangles a cell is drawn with.
export function heightIn(n, lat, lon) {
  const k = TILE.H - 1, u = Math.max(0, Math.min(k - 1e-6, (lon - n.west) / n.size * k)), v = Math.max(0, Math.min(k - 1e-6, (n.south + n.size - lat) / n.size * k)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * TILE.H + i, h = n.heights;
  return a + b <= 1 ? h[o] * (1 - a - b) + h[o + 1] * a + h[o + TILE.H] * b : h[o + TILE.H + 1] * (a + b - 1) + h[o + 1] * (1 - b) + h[o + TILE.H] * (1 - a);
}
// What covers it: [share wooded, cropped, built, water], 0 to 1 (water above .75 is the sea).
export function coverIn(n, lat, lon, out = [0, 0, 0, 0]) {
  const w = 64, i = Math.max(0, Math.min(w - 1, Math.floor((lon - n.west) / n.size * w))), j = Math.max(0, Math.min(w - 1, Math.floor((n.south + n.size - lat) / n.size * w))), o = (j * w + i) * 4;
  for (let k = 0; k < 4; k++) out[k] = n.cover[o + k] / 255;
  return out;
}

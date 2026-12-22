// The baked geographic tiles: the manifest tells the truth, tiles decode as docs/GEODATA.md says, neighbours meet, and the budget holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {inflateSync} from 'node:zlib';

const ROOT = new URL('../../watchfloor/web/assets/geo/', import.meta.url), read = p => readFileSync(new URL(p, ROOT));
const index = JSON.parse(read('index.json')), FILES = {h: 'height.png', c: 'colour.jpg', k: 'cover.png', b: 'buildings.bin', r: 'roads.bin'};

// A PNG of one byte a channel, or of a palette in four bits, as rows of its samples (a palette's as its red).
function png(data) {
  const view = new DataView(data.buffer, data.byteOffset, data.length), parts = []; let at = 8, w, h, bits, kind, palette;
  while (at < data.length) {
    const n = view.getUint32(at), type = data.toString('latin1', at + 4, at + 8), body = data.subarray(at + 8, at + 8 + n); at += 12 + n;
    if (type === 'IHDR') [w, h, bits, kind] = [body.readUInt32BE(0), body.readUInt32BE(4), body[8], body[9]];
    if (type === 'PLTE') palette = body;
    if (type === 'IDAT') parts.push(body);
  }
  const raw = inflateSync(Buffer.concat(parts)), step = kind === 2 ? 3 : 1, line = Math.ceil(w * bits * step / 8), out = new Uint8Array(line * h);
  for (let y = 0; y < h; y++) for (let i = 0, f = raw[y * (line + 1)]; i < line; i++) {
    const a = i >= step ? out[y * line + i - step] : 0, b = y ? out[(y - 1) * line + i] : 0, c = y && i >= step ? out[(y - 1) * line + i - step] : 0, p = a + b - c;
    const near = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
    out[y * line + i] = raw[y * (line + 1) + 1 + i] + [0, a, b, a + b >> 1, near][f];
  }
  if (kind === 2) return {w, h, at: (x, y) => out.subarray(y * line + x * 3, y * line + x * 3 + 3)};
  return {w, h, at: (x, y) => palette[3 * (bits === 4 ? out[y * line + (x >> 1)] >> (x & 1 ? 0 : 4) & 15 : out[y * line + x])]};
}
const heights = (level, key) => { const p = png(read(`${level}/${key}.height.png`)); return {n: p.w, at: (x, y) => { const [r, g, b] = p.at(x, y); return r * 256 + g + b / 256 - 32768; }}; };
// Ground height at a place, from the finest level that has it.
const loaded = new Map();
function ground(lat, lon) {
  for (const {level, per, tiles} of [...index.levels].reverse()) {
    const x = Math.floor(lon * per + 1e-9), y = Math.floor(lat * per + 1e-9), key = `${x}_${y}`;
    if (!tiles[key]) continue;
    if (!loaded.has(level + key)) loaded.set(level + key, heights(level, key));
    const h = loaded.get(level + key); return h.at(Math.round((lon * per - x) * (h.n - 1)), Math.round((y + 1 - lat * per) * (h.n - 1)));
  }
}

test('every file the manifest names is there, no other, within the budget', () => {
  const named = new Set(['index.json', ...index.areas.map(a => a.features)]);
  for (const {level, tiles} of index.levels) for (const [key, letters] of Object.entries(tiles)) for (const l of letters) named.add(`${level}/${key}.${FILES[l]}`);
  const found = readdirSync(ROOT, {recursive: true}).map(p => p.replaceAll('\\', '/')).filter(p => statSync(new URL(p, ROOT)).isFile());
  assert.deepEqual(found.sort(), [...named].sort());
  const sizes = found.map(p => statSync(new URL(p, ROOT)).size);
  assert.ok(sizes.reduce((a, b) => a + b) < 125e6 && Math.max(...sizes) < 20e6, sizes.reduce((a, b) => a + b) / 1e6 + ' MB');
  for (const s of index.sources) assert.ok(s.credit && s.licence && /^https:/.test(s.url));
});

test('neighbouring tiles agree along their common edge', () => {
  const {tiles} = index.levels[2]; let pairs = 0;
  for (const key of Object.keys(tiles)) {
    const [x, y] = key.split('_').map(Number), east = `${x + 1}_${y}`, south = `${x}_${y - 1}`;
    if (!tiles[east] || !tiles[south] || pairs > 12) continue;
    const a = heights(2, key), b = heights(2, east), c = heights(2, south), m = a.n - 1; pairs++;
    for (let i = 0; i <= m; i += 9) { assert.equal(a.at(m, i), b.at(0, i)); assert.equal(a.at(i, m), c.at(i, 0)); }
  }
  assert.ok(pairs > 4);
});

test('known heights are where they are', () => {
  for (const [name, lat, lon, low, high] of [['Basa runway', 14.9865, 120.4925, 38, 56], ['Pinatubo crater rim and lake', 15.142, 120.35, 700, 1500], ['Mount Arayat', 15.2, 120.742, 850, 1040],
    ['Subic Bay', 14.77, 120.23, -80, -5], ['Andersen runway', 13.583, 144.93, 150, 200], ['Yulin ridge', 18.24, 109.62, 20, 500], ['Philippine Sea', 17.4, 126, -7000, -1500]]) {
    const h = ground(lat, lon); assert.ok(h >= low && h <= high, `${name}: ${h}`);
  }
});

test('cover reads back as WorldCover classes, and vectors decode inside their tile', () => {
  const classes = new Set([0, 10, 20, 30, 40, 50, 60, 80, 90, 95, 100]), k = png(read('2/1204_149.cover.png'));
  for (let i = 0; i < k.w; i += 7) for (let j = 0; j < k.h; j += 13) assert.ok(classes.has(k.at(i, j)));
  for (const layer of ['buildings', 'roads']) {
    const b = read(`2/1204_149.${layer}.bin`), a = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let at = 2, seen = 0;
    while (at < a.length) { assert.ok((a[at] & 255) <= 10 && a[at + 1] >= 2); at += 2 + 2 * a[at + 1]; seen++; }
    assert.equal(at, a.length); assert.equal(seen, a[0] + a[1] * 65536); assert.ok(seen > 1000);
  }
});

test('the bases have their real runways', () => {
  for (const [id, area, bearing, metres] of [['BASA', 'basa', 207, 2500], ['BAUTISTA', 'bautista', 92.5, 2600], ['ANDERSEN', 'guam', 66, 3300]]) {
    const {origin, scale, features} = JSON.parse(read(`areas/${area}.json`));
    const lines = features.filter(f => f.k === 'runway' && f.g === 'line').map(f => {
      const p = f.p.map((v, i) => origin[i % 2] + v * scale), n = p.length, e = (p[n - 2] - p[0]) * Math.cos(p[1] * Math.PI / 180) * 111195, s = (p[n - 1] - p[1]) * 111195;
      return [Math.atan2(e, s) * 180 / Math.PI, Math.hypot(e, s)];
    });
    assert.ok(lines.some(([b, l]) => Math.abs(((b - bearing) % 180 + 270) % 180 - 90) < 2 && Math.abs(l - metres) < 350), id + ' ' + JSON.stringify(lines));
  }
});

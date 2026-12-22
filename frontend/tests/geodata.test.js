// The baked geographic tiles: the manifest tells the truth, the vectors decode as docs/GEODATA.md says, and the budget holds.
// tests/test_geodata.py checks the rasters: Node has no WebP decoder.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';

const ROOT = new URL('../../watchfloor/web/assets/geo/', import.meta.url), read = p => readFileSync(new URL(p, ROOT));
const index = JSON.parse(read('index.json')), FILES = index.files;

test('every file the manifest names is there, no other, within the budget', () => {
  const named = new Set(['index.json', ...index.areas.map(a => a.features)]);
  for (const {level, tiles} of index.levels) for (const [key, letters] of Object.entries(tiles)) for (const l of letters) named.add(`${level}/${key}.${FILES[l]}`);
  const found = readdirSync(ROOT, {recursive: true}).map(p => p.replaceAll('\\', '/')).filter(p => statSync(new URL(p, ROOT)).isFile());
  assert.deepEqual(found.sort(), [...named].sort());
  const sizes = found.map(p => statSync(new URL(p, ROOT)).size);
  assert.ok(sizes.reduce((a, b) => a + b) < 135e6 && Math.max(...sizes) < 20e6, sizes.reduce((a, b) => a + b) / 1e6 + ' MB');
  for (const s of index.sources) assert.ok(s.credit && s.licence && /^https:/.test(s.url));
});

test('vectors decode inside their tile', () => {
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

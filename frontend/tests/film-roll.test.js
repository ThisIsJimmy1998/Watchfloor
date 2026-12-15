import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {rollAt, saveShot, shotCountAt, shotsAt} from '../src/film-roll.js';
import {PHOTO_ART_REVISION, canAnalyzeArtwork} from '../src/photo-history.js';

const world = {id: 'day', seed: 0, epoch: '2026-01-01'};
const info = {alias: 'Contact 08', source: 'Camera', mode: 'Manual', t: 1, quality: .72};
const current = {...info, artRevision:PHOTO_ART_REVISION};

function camera(context) {
  const mocks = {
    indexedDB: {open() { throw Error('Storage denied'); }},
    document: {createElement() {
      let pixels;
      return {
        getContext: () => ({drawImage: canvas => { pixels = canvas.pixels; }}),
        toDataURL: type => 'data:' + type + ';base64,' + btoa(pixels)
      };
    }},
    FileReader: class {
      async readAsDataURL(blob) {
        this.result = 'data:' + blob.type + ';base64,' + btoa(await blob.text());
        this.onload();
      }
    }
  };
  for (const [key, value] of Object.entries(mocks)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, {configurable: true, value});
    context.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  return {
    width: 1024, height: 768, pixels: 'A',
    toBlob(done, type) {
      const image = new Blob([this.pixels], {type});
      setTimeout(() => done(image), this.pixels === 'A' ? 10 : 0);
    }
  };
}

test('unawaited snapshots preserve shutter order and public metadata during replay', async context => {
  const canvas = camera(context);
  const details = {...info, id: 'private', answer: 'private'};
  saveShot(world, canvas, details);
  details.t = 1.5;
  canvas.pixels = 'B';
  saveShot(world, canvas, details);
  canvas.pixels = 'C';
  const first = 'data:image/jpeg;base64,QQ==', second = 'data:image/jpeg;base64,Qg==';
  const rows = await shotsAt(world, 2);
  assert.deepEqual(rows, [
    {...current, t: 1.5, url: second, thumbnail: second},
    {...current, url: first, thumbnail: first}
  ]);
  rows[1].alias = 'changed';
  assert.deepEqual(await shotsAt(world, 1), [{...current, url: first, thumbnail: first}]);
  assert.deepEqual(await shotsAt(world, .99), []);
  assert.equal(await shotCountAt(world, 1), 1);
  for (const difference of [{id: 'other'}, {seed: 1}, {epoch: 'tomorrow'}]) {
    assert.deepEqual(await shotsAt({...world, ...difference}, 2), []);
  }
});

test('blocked storage retains only ten photos and invalid captures do not displace them', async context => {
  const canvas = camera(context);
  const run = {...world, id: 'limited'};
  for (let t = 0; t < 12; t++) saveShot(run, canvas, {...info, t});
  saveShot(run, canvas, {...info, t: NaN});
  saveShot(run, canvas, {...info, source: {id: 'private'}});
  saveShot(run, {...canvas, toBlob: done => done(null)}, info);
  saveShot(run, {...canvas, toBlob() { throw Error('unreadable'); }}, info);
  assert.deepEqual((await shotsAt(run, Infinity)).map(frame => frame.t), [11,10,9,8,7,6,5,4,3,2]);
});

test('session previews defer reading pixels and isolate unreadable photos', async context => {
  const canvas = camera(context);
  const run = {...world, id: 'previews'};
  let reads = 0;
  const read = FileReader.prototype.readAsDataURL;
  FileReader.prototype.readAsDataURL = function(blob) {
    if (++reads === 1) this.onerror();
    else return read.call(this, blob);
  };
  const first = saveShot(run, canvas, {...info, shotId: 'first', answer: 'private'});
  canvas.pixels = 'B';
  const next = saveShot(run, canvas, {...info, shotId: 'next'});
  const {rows, sessionOnly, unreadable} = await rollAt(run, 1);
  assert.equal(await first, 'session');
  assert.equal(await next, 'session');
  assert.equal(sessionOnly, true);
  assert.equal(unreadable, true);
  assert.equal(reads, 0);
  assert.deepEqual(rows.map(row => row.shotId), ['next', 'first']);
  assert.equal((await rollAt(run, 0)).rows.length, 0);
  const {load, ...preview} = rows[1];
  assert.deepEqual(preview, {...current, shotId: 'first', thumbnail: 'data:image/jpeg;base64,QQ=='});
  assert.equal(await rows[0].load(), null);
  assert.deepEqual(await load(), {...preview, url: preview.thumbnail});
  assert.equal(reads, 2);
});

test('failed encodes always resolve and leave the queue usable', async context => {
  const canvas = camera(context);
  const run = {...world, id: 'encoder'};
  for (const input of [
    null, {...canvas, width: 0}, {...canvas, toBlob: done => done(null)},
    {...canvas, toBlob: done => done(new Blob([], {type: 'image/jpeg'}))},
    {...canvas, toBlob() { throw Error('unreadable'); }}
  ]) {
    const result = saveShot(run, input, info);
    assert.ok(result instanceof Promise);
    assert.equal(await result, 'failed');
  }
  assert.equal(await saveShot(run, canvas, info), 'session');
  assert.equal(await shotCountAt(run, 1), 1);
});

test('reload restores only browser photos, and a failed write keeps the previous frames', async context => {
  const canvas = camera(context);
  const run = {...world, id: 'persisted'};
  const data = new Map();
  let full = false, readError = false;
  const db = {
    close() {},
    transaction() {
      const tx = {objectStore: () => ({
        get(key) {
          const request = {result: structuredClone(data.get(key))};
          queueMicrotask(() => {
            if (readError) { request.onerror(); tx.onabort(); return; }
            request.onsuccess();
            if (tx.failed) tx.onabort();
            else tx.oncomplete();
          });
          return request;
        },
        put(value, key) {
          if (full) tx.failed = true;
          else data.set(key, structuredClone(value));
        }
      })};
      return tx;
    }
  };
  indexedDB.open = () => {
    const request = {result: db};
    queueMicrotask(() => request.onsuccess());
    return request;
  };
  const details = {...info, pirId:'PIR-15'};
  assert.equal(await saveShot(run, canvas, details), 'saved');
  details.pirId = 'PIR-18';
  const roll = await rollAt(run, 1);
  assert.equal(roll.sessionOnly, false);
  assert.equal(roll.unreadable, false);
  assert.equal(roll.rows.length, 1);
  readError = true;
  assert.deepEqual(await rollAt(run, 1), {rows: [], sessionOnly: true, unreadable: true});
  readError = false;
  assert.equal(await shotCountAt(run, 1), 1);
  const saved = [...data.values()][0];
  const changed = {kind:'ship', id:'R-SURF-01'};
  assert.equal(saved[0].artRevision,PHOTO_ART_REVISION);
  assert.ok(canAnalyzeArtwork(await roll.rows[0].load(),changed));
  // Simulate an actual old database record without the revision. A read
  // through the new client must never silently stamp it with today's art.
  delete saved[0].artRevision;
  saved.push({...saved[0], thumbnail: 'https://invalid.example/'}, null);
  const reloaded = await import('../src/film-roll.js?reload');
  const restored = await reloaded.rollAt(run, 1);
  assert.equal(restored.unreadable, true);
  assert.equal(restored.rows[0].pirId, 'PIR-15');
  assert.equal(restored.rows[0].artRevision,undefined);
  const archive = await restored.rows[0].load();
  assert.equal(canAnalyzeArtwork(archive,changed),false);
  assert.match(archive.url,/^data:image\/jpeg/);
  assert.equal(saved[0].artRevision,undefined);
  assert.equal((await restored.rows[0].load()).pirId, 'PIR-15');
  assert.deepEqual((await reloaded.shotsAt(run, 1)).map(row => row.t), [1]);
  assert.deepEqual(await reloaded.shotsAt({...run, seed: 2}, 1), []);
  const replay = {...world,id:'durable-rewind'};
  canvas.pixels = 'B';
  for (let t=20;t<30;t++) await saveShot(replay,canvas,{...info,t});
  assert.equal(await saveShot(replay,canvas,{...info,t:10}), 'outside-roll');
  assert.equal(await reloaded.shotCountAt(replay,10), 0);
  assert.deepEqual((await reloaded.rollAt(replay,30)).rows.map(row=>row.t),[29,28,27,26,25,24,23,22,21,20]);
  full = true;
  assert.equal(await reloaded.saveShot(run, canvas, {...info, t: 2}), 'session');
  assert.deepEqual((await reloaded.shotsAt(run, 2)).map(row => row.t), [2, 1]);
});

test('conditions are copied at shutter time, isolated on reopen and restricted to public values', async context => {
  const canvas = camera(context);
  const run = {...world, id:'conditions'};
  const expected = {weather:.5, interference:0, darkness:1, detail:.25, framing:.8};
  const conditions = {...expected, answer:'secret'};
  const saved = saveShot(run, canvas, {...info, conditions});
  conditions.detail = .9;
  await saved;
  const {rows} = await rollAt(run, 1);
  assert.deepEqual(rows[0].conditions, expected);
  rows[0].conditions.weather = .8;
  assert.deepEqual((await rows[0].load()).conditions, expected);
});

test('rewind cannot displace ten later photos, and paused retakes stay in shutter order',async context=>{
  const canvas=camera(context), run={...world,id:'rewind-full'};
  canvas.pixels='B';
  for(let t=20;t<30;t++)await saveShot(run,canvas,{...info,t,shotId:String(t)});
  const before=(await rollAt(run,30)).rows.map(row=>row.shotId);
  assert.equal(await saveShot(run,canvas,{...info,t:10,shotId:'replay'}),'outside-roll');
  assert.deepEqual((await rollAt(run,10)).rows,[]);
  assert.deepEqual((await rollAt(run,30)).rows.map(row=>row.shotId),before);
  assert.equal(await saveShot(run,canvas,{...info,t:25,shotId:'retake'}),'session');
  assert.deepEqual((await rollAt(run,30)).rows.map(row=>row.shotId),
    ['29','28','27','26','retake','25','24','23','22','21']);
});

test('the photo roll preserves thumbnail edges and provides wrapping touch controls', () => {
  const css = readFileSync(new URL('../src/film-roll.css', import.meta.url), 'utf8');
  const rule = selector => {
    const start = css.indexOf(selector + ' {');
    assert.notEqual(start, -1, selector);
    return css.slice(start,css.indexOf('}',start));
  };
  const preview = rule('.wf-shell .wf-roll button img');
  assert.match(preview,/height:\s*auto/);
  assert.match(preview,/object-fit:\s*contain/);
  const overlay = rule('.wf-shell .wf-modal-layer:has(.wf-roll, .wf-photo-view)');
  assert.match(overlay,/position:\s*fixed/);
  assert.match(overlay,/max-height:\s*100dvh/);
  assert.match(rule('.wf-shell .wf-modal:is(.wf-photo-view, :has(> .wf-roll))'),/overscroll-behavior:\s*contain/);
  assert.match(rule('.wf-shell .wf-photo-bar'),/flex-wrap:\s*wrap/);
  assert.match(rule('.wf-shell .wf-photo-bar :is(button, a)'),/min-height:\s*44px/);
});

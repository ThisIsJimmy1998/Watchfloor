import test from 'node:test';
import assert from 'node:assert/strict';
import {saveImage, thumbFor, imageMark, loadImage, dropImage} from '../src/library.js';

const world = {id: 'fpv', seed: 42, epoch: '2026-12-21T00:00:00Z'};
function camera(ctx, id) {
  // Delay only JPEG encoding. The camera and the analyst share a local library.
  const previous = globalThis.document;
  globalThis.document = {createElement: () => {
    let source;
    return {getContext: () => ({drawImage: image => { source = image; }}), toDataURL: () => source.name};
  }};
  ctx.after(async () => { globalThis.document = previous; await dropImage(world, id); });
  return name => {
    let finish;
    const canvas = {name, width: 1920, height: 1080, toBlob: callback => { finish = callback; }};
    return {canvas, done: () => finish(new Blob([name], {type: 'image/jpeg'})), fail: () => finish(null)};
  };
}

test('a thumbnail and exploitation opened during encoding read the completed exposure', async ctx => {
  const id = 'IMG-001', photo = camera(ctx, id)('fresh');
  const pending = saveImage(world, id, photo.canvas, 'mark');
  const thumb = thumbFor(world, id), image = loadImage(world, id);
  photo.done();
  assert.equal(await pending, 'session');
  assert.equal(await thumb, 'fresh');
  assert.equal((await image).thumb, 'fresh');
  assert.equal(await imageMark(world, id), 'mark');
});

test('loading a different watch log cancels an unfinished image and protects a reused ID', async ctx => {
  const id = 'IMG-002', make = camera(ctx, id);
  let active = true;
  const first = make('before'), write = saveImage(world, id, first.canvas, 'before', () => active);
  active = false;
  first.done();
  assert.equal(await write, 'superseded');
  assert.equal(await imageMark(world, id), null);
  const old = make('earlier branch'), next = make('new branch');
  const earlier = saveImage(world, id, old.canvas, 'old'), newer = saveImage(world, id, next.canvas, 'new');
  next.done();
  await newer;
  old.done();
  assert.equal(await earlier, 'superseded');
  assert.equal(await thumbFor(world, id), 'new branch');
  assert.equal(await imageMark(world, id), 'new');
});

test('an encoder failure lets waiting readers request regeneration from the watch record', async ctx => {
  const id = 'IMG-003', photo = camera(ctx, id)('unavailable');
  const pending = saveImage(world, id, photo.canvas, 'failed'), image = loadImage(world, id);
  photo.fail();
  assert.equal(await pending, 'failed');
  assert.equal(await image, null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {downloadPrint, photoPrint} from '../src/photo-print.js';

function setup(t) {
  const frame = {width:1000, height:750};
  const details = {alias:'Contact 05', mode:'EO', t:3661.9};
  const captions = [], links = [];
  const ctx = {
    fillRect(){}, translate(){}, scale(){},
    drawImage(...args) { this.photo = args; },
    getImageData() { return {data:new Uint8ClampedArray([10,65,205,255])}; },
    putImageData({data}) { this.pixel = [...data]; },
    fillText(text) { captions.push(text); },
  };
  const canvas = {
    getContext:() => ctx,
    toBlob(callback, type) { callback(new Blob([], {type})); },
  };
  globalThis.document = {
    createElement(tag) {
      if (tag === 'canvas') return canvas;
      assert.equal(tag, 'a');
      return {click() { links.push(this.download); }};
    },
  };
  t.after(() => { delete globalThis.document; });
  return {frame, details, canvas, ctx, captions, links};
}

test('a print preserves the full image and labels the border with the capture details', t => {
  const {frame, details, ctx, captions} = setup(t);
  const print = photoPrint(frame, details);
  assert.deepEqual(ctx.photo, [frame, 35, 35]);
  assert.equal(print.width, 1070);
  assert.equal(print.height, 895);
  assert.deepEqual(captions, ['WATCHFLOOR','Contact 05','01:01:01 UTC','EO FILTER']);
  assert.equal(ctx.pixel, undefined);
});

test('download applies review tones to the copy and releases the PNG URL', async t => {
  const {frame, details, ctx, links} = setup(t);
  t.mock.method(URL, 'createObjectURL', blob => {
    assert.equal(blob.type, 'image/png');
    return 'blob:print';
  });
  const release = t.mock.method(URL, 'revokeObjectURL', () => {});
  t.mock.method(globalThis, 'setTimeout', callback => callback());
  await downloadPrint(frame, {...details, gain:2, contrast:1.2});
  assert.deepEqual(ctx.pixel, [0,130,255,255]);
  assert.deepEqual(links, ['Watchfloor-Contact-05-EO-010101Z.png']);
  assert.deepEqual(release.mock.calls[0].arguments, ['blob:print']);
});

test('reduced contrast softens clipped highlights just as in review', t => {
  const {frame, details, ctx} = setup(t);
  photoPrint(frame, {...details, gain:2, contrast:.5});
  assert.deepEqual(ctx.pixel, [74,129,191,255]);
});

test('a failed encode does not start a download', async t => {
  const {frame, details, canvas, links} = setup(t);
  canvas.toBlob = callback => callback(null);
  await assert.rejects(downloadPrint(frame, details), /encode/);
  assert.deepEqual(links, []);
});

test('the print caption records original measurements independently of adjustments', t => {
  const {frame, details, captions} = setup(t);
  const conditions = {detail:.89, framing:.5, weather:.02, interference:0, darkness:.9, expected:'secret'};
  photoPrint(frame, {...details, gain:2, quality:.75, conditions});
  assert.equal(captions.at(-1), 'Quality 75% · Detail 89% · Framing 50% · Weather 2% · Interference 0% · Darkness 90%');
});

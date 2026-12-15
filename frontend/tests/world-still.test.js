import test from 'node:test';
import assert from 'node:assert/strict';
import {mountStillButton, saveWorldStill} from '../src/world-still.js';

function stubDocument(t, createElement) {
  globalThis.document = {createElement, body: {append() {}}};
  t.after(() => { delete globalThis.document; });
}

function view(t, {size=[800,450], viewport=[4096,4096], allocation=[4096,4096]}={}) {
  const shown = {visible: true}, hidden = {visible: false}, terrain = {visible: true};
  const scene = {shown, hidden, terrain}, camera = {}, frames = [];
  const gl = {
    MAX_RENDERBUFFER_SIZE:1, MAX_VIEWPORT_DIMS:2,
    isContextLost: () => false, getParameter: key => key===2 ? viewport : 2048
  };
  const renderer = {
    domElement: {},
    getContext: () => gl,
    getSize: result => result.set(...size),
    getPixelRatio: () => 1.5,
    setDrawingBufferSize(w, h, ratio) {
      this.size = [w, h, ratio];
      gl.drawingBufferWidth = Math.min(w * ratio,allocation[0]);
      gl.drawingBufferHeight = Math.min(h * ratio,allocation[1]);
    },
    render(world, lens) {
      assert.equal(world, scene);
      assert.equal(lens, camera);
      frames.push([...this.size, shown.visible, hidden.visible, terrain.visible]);
    }
  };
  const ctx = {drawImage(source) {
    assert.equal(source, renderer.domElement);
    assert.equal(frames.length, 1);
  }};
  const canvas = {
    getContext: () => ctx,
    toBlob(done, type) { done(new Blob([], {type})); }
  };
  const link = {click: t.mock.fn(), remove: t.mock.fn()};
  stubDocument(t, tag => ({canvas, a: link})[tag]);
  const save = () => saveWorldStill(renderer, scene, camera, 'view.png', [shown, hidden]);
  return {save, canvas, link, ctx, frames};
}

const capture = [2048, 1152, 1, false, false, true];
const restored = [800, 450, 1.5, true, false, true];

test('only requested overlays disappear for the PNG and the live view is redrawn', async t => {
  const {save, canvas, link, frames} = view(t);
  t.mock.method(URL, 'createObjectURL', blob => {
    assert.equal(blob.type, 'image/png');
    return 'blob:view';
  });
  const revoke = t.mock.method(URL, 'revokeObjectURL', () => {});
  t.mock.method(globalThis, 'setTimeout', callback => callback());
  assert.deepEqual(await save(), {width: 2048, height: 1152});
  assert.deepEqual([canvas.width, canvas.height], [2048, 1152]);
  assert.deepEqual(frames, [capture, restored]);
  assert.deepEqual([link.download, link.href], ['view.png', 'blob:view']);
  assert.equal(link.click.mock.callCount(), 1);
  assert.equal(link.remove.mock.callCount(), 1);
  assert.deepEqual(revoke.mock.calls[0].arguments, ['blob:view']);
});

test('a failed frame copy restores overlays, size and pixel ratio without downloading', async t => {
  const {save, ctx, frames, link} = view(t);
  ctx.drawImage = () => { throw new Error('copy failed'); };
  await assert.rejects(save(), /copy failed/);
  assert.deepEqual(frames, [capture, restored]);
  assert.equal(link.click.mock.callCount(), 0);
});

test('a width-limited framebuffer saves the entire view at the granted scale',async t=>{
  const {save,canvas,frames,link}=view(t,{allocation:[1600,2048]});
  t.mock.method(globalThis,'setTimeout',callback=>callback());
  assert.deepEqual(await save(),{width:1600,height:900});
  assert.deepEqual([canvas.width,canvas.height],[1600,900]);
  assert.deepEqual(frames,[[1600,900,1,false,false,true],restored]);
  assert.equal(link.click.mock.callCount(),1);
});

test('a portrait export respects independent viewport limits and restores the resized view',async t=>{
  const {save,frames}=view(t,{size:[450,800],viewport:[2048,1600]});
  t.mock.method(globalThis,'setTimeout',callback=>callback());
  assert.deepEqual(await save(),{width:900,height:1600});
  assert.deepEqual(frames,[[900,1600,1,false,false,true],[450,800,1.5,true,false,true]]);
});

test('a pending export locks only its own toolbar button and unlocks after failure', async t => {
  stubDocument(t, () => ({
    setAttribute() {}, removeAttribute() {},
    addEventListener(event, handler) { this[event] = handler; }
  }));
  const left = [], right = [];
  const pending = Promise.withResolvers();
  const save = t.mock.fn(() => pending.promise);
  mountStillButton({append: el => left.push(el)}, save);
  mountStillButton({append: el => right.push(el)}, t.mock.fn());
  const request = left[0].click();
  assert.equal(left[0].disabled, true);
  assert.ok(!right[0].disabled);
  left[0].click();
  assert.equal(save.mock.callCount(), 1);
  pending.reject(new Error('export failed'));
  await assert.rejects(request, /export failed/);
  assert.equal(left[0].disabled, false);
});

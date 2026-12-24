import test from 'node:test';
import assert from 'node:assert/strict';
import {mountStillButton, saveWorldStill} from '../src/world-still.js';

function stubDocument(t, createElement) {
  globalThis.document = {createElement, body: {append() {}}};
  t.after(() => { delete globalThis.document; });
}

function view(t, width = 800, height = 450) {
  const scene = {}, camera = {clone: () => ({pose: 71})}, options = {globe:{chart:0}};
  const canvas = {toBlob(done, type) {done(new Blob([], {type}));}};
  const link = {click: t.mock.fn(), remove: t.mock.fn()};
  stubDocument(t, tag => ({a: link})[tag]);
  const renderer = {
    setSize(w,h,css) {assert.equal(css,false); canvas.width=w; canvas.height=h;},
    render(world,lens,settings) {
      assert.equal(world,scene);
      assert.deepEqual(lens,{pose:71});
      assert.equal(settings, options);
    },
    flush: async () => canvas
  };
  const save = () => saveWorldStill(renderer, scene, camera, 'view.png', width, height, options);
  return {save, canvas, link, renderer};
}

test('the map PNG is encoded from the completed native camera in a separate viewport', async t => {
  const {save, canvas, link} = view(t);
  t.mock.method(URL,'createObjectURL',blob => {assert.equal(blob.type,'image/png'); return 'blob:view';});
  const revoke=t.mock.method(URL,'revokeObjectURL',()=>{});
  t.mock.method(globalThis,'setTimeout',fn=>fn());
  assert.deepEqual(await save(),{width:1920,height:1080});
  assert.deepEqual([canvas.width,canvas.height],[1920,1080]);
  assert.deepEqual([link.download,link.href],['view.png','blob:view']);
  assert.equal(link.click.mock.callCount(),1);
  assert.equal(link.remove.mock.callCount(),1);
  assert.deepEqual(revoke.mock.calls[0].arguments,['blob:view']);
});

test('a missing Unreal frame cannot turn into a screenshot of the UI or a previous view', async t => {
  const {save,link,renderer} = view(t);
  renderer.flush = async () => { throw new Error('no frame'); };
  await assert.rejects(save(),/no frame/);
  assert.equal(link.click.mock.callCount(),0);
});

test('portrait and square stills fit the Unreal frame budget without cropping', async t => {
  t.mock.method(globalThis,'setTimeout',fn=>fn());
  for (const [w,h] of [[450,800],[900,900]]) {
    const {width,height} = await view(t,w,h).save();
    assert.ok(width*height<=2100000 && height<=1920);
    assert.ok(Math.abs(width/height-w/h)<.001);
  }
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

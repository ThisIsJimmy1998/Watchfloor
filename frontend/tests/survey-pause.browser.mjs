// Run with WATCHFLOOR_URL pointing at a local server built with the survey.
// All game calls use the fixture. Only the static files come from the server.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';

const url = new URL(process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8765/');
assert.equal(url.protocol, 'http:');
assert(['localhost', '127.0.0.1'].includes(url.hostname));
url.searchParams.delete('unreal');
const world = await readFile(new URL('./fixtures/world-42.json', import.meta.url));
const browser = await chromium.launch({
  executablePath: process.env.WATCHFLOOR_CHROME,
  args: process.env.WATCHFLOOR_GPU ? ['--enable-gpu', '--use-angle=metal'] : ['--enable-unsafe-swiftshader']
});

try {
  const page = await browser.newPage({viewport: {width: 1120, height: 760}});
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/**', route => route.fulfill({body: world, contentType: 'application/json'}));
  // Force a cold start. The first terrain requests finish only after the
  // player has stopped steering, when the clock and pose cannot trigger draws.
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/geo/**', async route => {
    if (!route.request().url().endsWith('index.json')) await gate;
    await route.continue();
  });
  await page.goto(url.href, {waitUntil: 'domcontentloaded'});
  await page.waitForFunction(() => window.CA?.test?.skip);
  await page.evaluate(() => {
    const a = window.CA.test;
    a.skip(); a.pause(); a.hold({passes:'off', events:false});
    a.seek(57); a.openCamera('MQ9-2');
  });
  await page.waitForFunction(() => window.CA.test.sensor().stats().frames > 0);
  await page.evaluate(() => {
    const sensor = window.CA.test.sensor();
    sensor.swivel({to: 230}); sensor.pitch({to: .7});
  });
  const read = () => page.evaluate(() => {
    const a = window.CA.test, {frames, land} = a.sensor().stats();
    return {frames, land, t: a.state().t, playing: a.state().playing};
  });
  let prev;
  async function settled() {
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline) {
      const current = await read();
      assert.equal(current.playing, false);
      assert.equal(current.t, 57);
      if (current.frames && current.frames === prev) return current;
      prev = current.frames;
      await page.waitForTimeout(900);
    }
    assert.fail('A held camera kept repainting');
  }
  const before = await settled();
  assert.equal(before.land.tiles, 0);
  assert(before.land.surveyed && before.land.patches > 0, 'the hills must already be present without a single texture');
  assert.equal(await page.locator('.cam-live').count(),0);
  release();
  await page.waitForFunction(() => {
    const {land} = window.CA.test.sensor().stats();
    return land.state === 'open' && land.tiles > 0 && land.depth >= 9 && land.tilePending === 0;
  });
  const after = await settled();
  assert(after.frames > before.frames && after.frames <= before.frames + 128);
  assert.equal(after.land.tilePending, 0);
  assert(after.land.planted > 0);
  assert.equal(after.land.patches, before.land.patches);
  assert.deepEqual(errors, []);
  console.log('Basa paused at 57 s', {before: before.frames, after: after.frames, ...after.land});
} finally {
  await browser.close();
}

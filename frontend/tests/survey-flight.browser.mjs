// Reproduce the RQ-170 climb and zoom at Basa using the real terrain files.
// Use a local Watchfloor server. No exercise is opened or saved on the server.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const url = new URL('/__survey_flight', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert.equal(url.protocol, 'http:');
assert(['localhost', '127.0.0.1'].includes(url.hostname));
const {outputFiles} = await build({
  write: false, bundle: true, format: 'iife', platform: 'browser', target: 'es2020',
  define: {__WATCHFLOOR_GEO__: 'true'},
  stdin: {resolveDir: fileURLToPath(new URL('../../', import.meta.url)), contents: `
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {simulate} from './frontend/src/game.js';
    import {sightOf} from './frontend/src/blue-sight.js';
    import {previewPace} from './frontend/src/preview-pace.js';
    import world from './frontend/tests/fixtures/world-42.json';

    const id = 'RQ170-1', asset = world.assets.find(a => a.id === id);
    const sim = simulate(world, {orders: [{id:'QA', t:150, asset:id, pir:'PIR-2', profile:'close', search:false}]});
    const size = {width:1728, height:1194}, canvas = document.querySelector('canvas');
    Object.assign(canvas, size);
    const sensor = createSensorView(world), pace = previewPace(sensor);

    window.replay = async () => {
      const lost = [], times = [], samples = new Set();
      let last, initial = 0;
      for (let i = 0; i < 222; i++) {
        const runway = i < 52, moving = i >= 70;
        const t = runway ? 270.42 : 353.8 + Math.max(0, i - 70) / 20;
        const yaw = runway ? 29 : 58 + Math.max(0, Math.min(32, (i - 113) * 1.3));
        const pitch = runway ? -5.5 : -3.4 - Math.max(0, Math.min(6, (i - 120) * .31));
        const fov = runway ? 3.6 : i < 100 ? 14 : 42;
        const {view} = sightOf(world, sim, asset, t, {size, airfield:true, feed:'airfield', gaze:{yaw,pitch,fov}, mode:'EO'});
        view.cover = 0;
        do { await new Promise(requestAnimationFrame); } while (!pace.ready(performance.now()));
        const start = performance.now();
        sensor.frame(view, t, size, {draft:pace.scale(size, moving), destination:canvas,
          settled:!moving, detail:pace.detail(moving)});
        pace.submitted(start, moving);
        const {land,nativeSample,nativeError,calls} = sensor.stats();
        if (nativeError) throw Error(nativeError);
        if (i === 99) initial = land.surveyed && land.tiles;
        if (i >= 100) {
          if (nativeSample && calls>0) samples.add(nativeSample);
          if (!land.surveyed || !land.tiles) lost.push(i);
          times.push(start - last);
        }
        last = start;
        if (i < 10) await new Promise(resolve => setTimeout(resolve, 75));
      }
      pace.dispose();
      sensor.dispose();
      return {lost, initial, times, displayed:samples.size};
    };
  `}
});

const browser = await chromium.launch({
  executablePath: process.env.WATCHFLOOR_CHROME,
  args: ['--disable-webgl']
});
try {
  const page = await browser.newPage({viewport:{width:1336, height:924}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route(url.href, route => route.fulfill({contentType:'text/html',
    body:'<!doctype html><canvas data-field-display="1"></canvas>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const {lost, initial, times, displayed} = await page.evaluate(() => window.replay());
  assert.deepEqual(errors, []);
  assert.ok(displayed>=2, 'The widening lens did not display successive Unreal captures');
  assert.ok(initial, 'The survey must appear before widening the lens');
  assert.deepEqual(lost, [], 'The zoom or pan dropped surveyed terrain');
  times.sort((a,b) => a - b);
  console.log('Basa climb', times.length, 'surveyed frames, median interval',
    times[Math.floor(times.length / 2)].toFixed(1), 'ms');
} finally { await browser.close(); }

// From Watchfloor Art with the renderer and loopback server running:
// WATCHFLOOR_URL=http://127.0.0.1:8876/ node frontend/tests/unreal.browser.mjs
// Optional WATCHFLOOR_CHROME points to a local Chromium executable.
// Only the test document is intercepted. All renderer requests use the real server.
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const {build} = require(require.resolve('esbuild', {paths: [root, root + '../Watchfloor']}));
const address = new URL('/__sensor_probe?unreal=1', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost', '127.0.0.1'].includes(address.hostname) && address.protocol === 'http:');
const output = new URL('../../work/', import.meta.url);
await mkdir(output, {recursive:true});

// Draw through the original sensor entry point and scene builders. The test
// world is local to this tab, with no orders, saves or server session changes.
const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  stdin:{resolveDir:root, contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {toSite} from './frontend/src/scenes-reef.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import world from './frontend/tests/fixtures/world-42.json';
    const radar = world.pirs.find(p => p.key === 'RADARS');
    // Seed 42 includes the north spit. Add the other original Fiery Cross
    // scene to this test copy using the location and extent in sentry.SITES.
    const apron = {id:'PIR-FLIGHT', key:'FIGHTERS', lat:9.548, lon:112.888,
      extent_m:1200, variant:'true', issued:0, deadline:86400};
    world.pirs.push(apron);
    const size={width:960,height:720};
    const lens=document.querySelector('canvas');
    const sensor=createSensorView(world);
    const scenes=[{pir:radar,ccd:false},{pir:apron,ccd:false}];
    const close=location.pathname.endsWith('/dragon');
    const at=close ? toGeo(apron,...toSite([-50,-80])) : radar;
    const view={at, scenes, mode:'EO', orbital:false, azimuth:close?128:210,
      elevation:close?34:51, slantKm:12, gsd:.12, extent:close?1200:1400,
      zoom:close?22:2.2, cover:0, dazzle:0, jam:0, dark:false};
    window.drawSensor=()=>{
      sensor.frame(view,10800,size,{destination:lens});
      return sensor.stats().scenes;
    };
  `},
});

const browser = await chromium.launch({
  executablePath: process.env.WATCHFLOOR_CHROME,
  args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'],
});

async function capture(label) {
  const page = await browser.newPage({viewport:{width:960,height:720}});
  const url = new URL(address);
  url.pathname += '/' + label;
  const errors = [];
  const failures = [];
  const frames = [];
  let sent = 0;
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => { if (new URL(req.url()).pathname === '/api/unreal/frame') ++sent; });
  page.on('response', async response => {
    const path = new URL(response.url()).pathname;
    if (!path.startsWith('/api/unreal/')) return;
    if (!response.ok()) {
      failures.push(path+' '+response.status());
      return;
    }
    if (path !== '/api/unreal/frame') return;
    try {
      const request = response.request();
      assert.equal(request.method(), 'POST');
      const {seq,width,height,objects} = request.postDataJSON();
      assert(Number.isInteger(seq) && seq > 0);
      assert(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0);
      assert(objects.length > 0, 'Native view has no scene geometry');
      assert.match(response.headers()['content-type'], /^application\/octet-stream/);
      const bytes = await response.body();
      assert.equal(bytes.length, 4 + width*height*4);
      assert.equal(bytes.readUInt32LE(0), seq);
      // Ignore alpha. A constant clear colour is not an image of the scene.
      const colors = new Set();
      for (let i=4; i<bytes.length && colors.size<12; i+=4)
        colors.add(bytes.readUIntLE(i,3));
      assert(colors.size>=12, 'Native RGB image is empty or flat');
      frames.push({seq,width,height,count:objects.length,bytes});
    } catch (err) {
      if (!page.isClosed()) errors.push(String(err));
    }
  });
  try {
    await page.route(url.href, route => route.fulfill({contentType:'text/html',
      body:'<!doctype html><style>body{margin:0;background:#000}canvas{display:block}</style><canvas width="960" height="720"></canvas>'}));
    await page.goto(url.href);
    await page.addScriptTag({content:outputFiles[0].text});
    const deadline = Date.now()+90_000;
    let scenes, draws=0;
    while (!frames.length && !errors.length && Date.now()<deadline) {
      scenes = await page.evaluate(() => window.drawSensor());
      ++draws;
      await page.waitForTimeout(120);
    }
    assert.deepEqual(errors, []);
    assert(frames.length, label+' did not receive a valid frame: '+JSON.stringify({draws,sent,scenes,failures:failures.slice(-5)}));
    assert(scenes.includes(label==='dragon' ? 'PIR-FLIGHT' : 'PIR-3'));
    // The native response is consumed asynchronously by a later draw.
    for (let i=0; i<3; i++) {
      await page.evaluate(() => window.drawSensor());
      await page.waitForTimeout(90);
    }
    const {bytes,...summary}=frames.at(-1);
    await page.locator('canvas').first().screenshot({path:fileURLToPath(new URL('unreal-'+label+'-lens.png',output))});
    // Keep native RGB bytes unchanged for inspection, forcing only opaque
    // alpha in the diagnostic PNG (native render targets can omit alpha).
    const png = await page.evaluate(({raw,width,height}) => {
      const data=Uint8ClampedArray.from(atob(raw), c=>c.charCodeAt(0));
      for (let i=3; i<data.length; i+=4) data[i]=255;
      const canvas=document.createElement('canvas');
      canvas.width=width; canvas.height=height;
      canvas.getContext('2d').putImageData(new ImageData(data,width,height),0,0);
      return canvas.toDataURL().split(',')[1];
    }, {...summary, raw:bytes.subarray(4).toString('base64')});
    await writeFile(new URL('unreal-'+label+'-raw.png',output),Buffer.from(png,'base64'));
    assert.deepEqual(errors, []);
    console.log(label, {...summary,draws:draws+3,sent,received:frames.length,scenes});
  } finally {
    await page.close();
  }
}

try {
  const ready = await browser.newContext();
  const result = await ready.request.get(new URL('/api/unreal/ready',address).href);
  assert(result.ok() && (await result.json()).ready, 'Start the Unreal renderer and watchfloor.unreal_feed first');
  await ready.close();
  await capture('north-spit');
  await capture('dragon');
} finally {
  await browser.close();
}

// A live run uses the local WatchCamera service. --protocol supplies test pixels
// and validates the viewer inputs and transport without requiring Unreal.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const protocol = process.argv.includes('--protocol');
const address = new URL('/__viewers?unreal=1', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert.equal(address.protocol, 'http:');
assert(['localhost', '127.0.0.1'].includes(address.hostname));
const root = fileURLToPath(new URL('../../', import.meta.url));
const bundle = await build({bundle:true, write:false, absWorkingDir:root, outdir:'viewer-check',
  external:['assets/*'], stdin:{resolveDir:root, contents:`
    import {mountHangar} from './frontend/src/hangar.js';
    import {mountSiteViewer} from './frontend/src/site-viewer.js';
    import './frontend/src/sentry.css';
    import world from './frontend/tests/fixtures/world-42.json';
    window.openViewer = which => {
      window.unmount?.();
      const root = document.querySelector('main');
      root.replaceChildren();
      root.className = 'wf-modal';
      window.unmount = which === 'hangar' ? mountHangar(root, world) :
        mountSiteViewer(root, {world, clock: {t: 60}});
    };
  `}});
const browser = await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME, args:['--disable-webgl']});
try {
  const page = await browser.newPage({viewport:{width:1000, height:840}, reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== address.origin) return route.abort();
    if (url.href === address.href) return route.fulfill({contentType:'text/html',
      body:'<!doctype html><body class="wf-shell"><main></main></body>'});
    if (url.pathname === '/assets/cloud-deck.png') return route.fulfill({path:root+'watchfloor/web/assets/cloud-deck.png'});
    if (!protocol && url.pathname.startsWith('/api/unreal/')) return route.continue();
    return route.abort();
  });
  await page.addInitScript(mock => {
    const context = HTMLCanvasElement.prototype.getContext, fetch = window.fetch.bind(window);
    const probe = window.probe = {frames:[], uploads:[], errors:[]};
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (/webgl/i.test(type)) probe.errors.push('Requested '+type);
      return context.call(this, type, ...args);
    };
    window.fetch = async (path, options = {}) => {
      const url = new URL(path, document.baseURI);
      if (url.pathname === '/api/unreal/ready' && mock) return Response.json({ready:true});
      if (url.pathname.startsWith('/api/unreal/mesh/')) {
        const upload = await new Response(options.body).arrayBuffer();
        const view = new DataView(upload);
        if (view.getUint32(0) !== 0x57465231 || 12 + 24*view.getUint32(4,true) + 4*view.getUint32(8,true) !== upload.byteLength)
          probe.errors.push('Malformed WFR1');
        probe.uploads.push(url.pathname.split('/').pop());
        if (mock) return new Response(null, {status:204});
      }
      if (url.pathname === '/api/unreal/frame') {
        const frame = JSON.parse(options.body);
        probe.frames.push(frame);
        if (mock) {
          const n = frame.width * frame.height;
          const data = new ArrayBuffer(4 + 8*n);
          new DataView(data).setUint32(0, probe.mismatch ? frame.seq + 1 : frame.seq, true);
          probe.mismatch = false;
          new Uint32Array(data, 4, n).fill(0xff755e33);
          new Float32Array(data, 4 + n*4, n).fill(8);
          return new Response(data);
        }
      }
      return fetch(path, options);
    };
  }, protocol);
  await page.goto(address.href);
  await page.addStyleTag({content:bundle.outputFiles.find(f => f.path.endsWith('.css')).text});
  await page.addScriptTag({content:bundle.outputFiles.find(f => f.path.endsWith('.js')).text});
  const advance = async (previous = 0) => {
    await page.waitForFunction(old => {
      const id = Number(document.querySelector('main canvas')?.dataset.frame);
      return id && id !== old && window.probe.frames.some(f => f.seq === id);
    }, previous, {timeout:30000});
    const frame = await page.evaluate(() => window.probe.frames.find(f =>
      f.seq === Number(document.querySelector('main canvas').dataset.frame)));
    assert(frame.objects.length > 0);
    assert.equal(frame.presentation, 2);
    assert.equal(frame.depth, true);
    assert(frame.camera.every(Number.isFinite) && frame.projection.every(Number.isFinite));
    assert(frame.objects.every(o => o.m.length === 16 && o.m.every(Number.isFinite)));
    const visible = await page.locator('main canvas').evaluate(canvas => {
      const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      let count = 0, different = false, first;
      for (let i=0; i<pixels.length; i+=16) {
        if (!pixels[i+3]) continue;
        count++;
        const color = (pixels[i]<<16) | (pixels[i+1]<<8) | pixels[i+2];
        first ??= color;
        if (color !== first) different = true;
      }
      return {count,different};
    });
    assert(visible.count > 50, 'No opaque geometry on the viewer canvas');
    if (!protocol) assert(visible.different, 'Unreal returned a flat colour');
    return frame;
  };
  await page.evaluate(() => window.openViewer('hangar'));
  const first = await advance();
  const uploaded = await page.evaluate(() => window.probe.uploads.length);
  assert(uploaded > 0);
  await page.getByText('Side view', {exact:true}).click();
  const side = await advance(first.seq);
  assert.notDeepEqual(side.camera, first.camera);
  assert.equal(await page.evaluate(() => window.probe.uploads.length), uploaded, 'Turning uploaded static geometry again');
  await page.getByText('Wheels', {exact:true}).click();
  const gear = await advance(side.seq);
  assert.equal(Math.abs(gear.objects.length - side.objects.length), 1);
  const download = page.waitForEvent('download');
  await page.getByRole('button', {name:'Save aircraft still'}).click();
  const file = await download, still = await readFile(await file.path());
  assert.match(file.suggestedFilename(), /MQ-9A-Reaper\.png$/);
  assert.equal(still.toString('ascii', 1, 4), 'PNG');
  assert(still.readUInt32BE(16) > first.width, 'Expected the higher resolution capture');
  let previous = await advance(gear.seq);
  if (protocol) {
    let staleDownload = false;
    page.once('download', () => { staleDownload = true; });
    await page.evaluate(() => { window.probe.mismatch = true; });
    await page.getByRole('button', {name:'Save aircraft still'}).click();
    await page.getByText('Could not save the Unreal still').waitFor();
    previous = await advance(previous.seq);
    assert(!staleDownload, 'A mismatched frame was saved');
  }
  for (const style of ['mist','dusk','graphite','pearl']) {
    await page.locator('nav button[data-style="'+style+'"]').click();
    previous = await advance(previous.seq);
  }
  await page.evaluate(() => window.openViewer('sites'));
  const shore = await advance();
  assert(shore.objects.length >= 8, 'Missing static or moving shore meshes');
  const shoreUploads = await page.evaluate(() => window.probe.uploads.length);
  await page.locator('main canvas').press('ArrowRight');
  const orbit = await advance(shore.seq);
  assert.notDeepEqual(shore.camera, orbit.camera);
  assert.equal(await page.evaluate(() => window.probe.uploads.length), shoreUploads, 'Orbit uploaded unchanged meshes');
  await page.locator('nav button').nth(3).click();
  const laser = await advance(orbit.seq);
  assert.notDeepEqual(laser.objects.map(o => o.id), orbit.objects.map(o => o.id));
  await page.evaluate(() => window.unmount());
  assert.equal(await page.locator('main canvas').count(), 0);
  assert.deepEqual(errors, []);
  assert.deepEqual(await page.evaluate(() => window.probe.errors), []);
  console.log('Aircraft, gear, still, orbit and both sites passed with WebGL disabled ('+(protocol?'simulated service':'live Unreal')+').');
} finally {
  await browser.close();
}

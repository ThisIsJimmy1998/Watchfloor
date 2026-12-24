// Compare the actual range pass with no photographs, after site imagery
// arrives, and after rotating through enough new views to evict it.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {build} from 'esbuild';

const url = new URL('/__terrain_depth', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8765/');
assert(['localhost','127.0.0.1'].includes(url.hostname));
const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import * as THREE from 'three';
    import {geoLibrary} from './frontend/src/geo-tiles.js';
    import {createGeoTerrain} from './frontend/src/geo-terrain.js';
    import {frameFor,toLocal} from './frontend/src/world-frame.js';
    import world from './frontend/tests/fixtures/world-42.json';

    window.check = async () => {
      const lib = geoLibrary();
      lib.open(); await lib.opened;
      if (!lib.relief) throw Error('Flight mesh unavailable');
      const geo = createGeoTerrain(), scene = new THREE.Scene();
      scene.add(geo.group);
      const w = 640, h = 360, rt = new THREE.WebGLRenderTarget(w,h);
      const renderer = new THREE.WebGLRenderer();
      renderer.setRenderTarget(rt);
      const camera = new THREE.PerspectiveCamera(36,w/h,2,120000);
      const places = [{lat:14.99,lon:120.49}, {lat:13.55,lon:144.9}, {lat:9.74,lon:118.75}];
      function aim(at, yaw) {
        const frame = frameFor(world,at), p = toLocal(frame,at);
        camera.position.set(p.x,1000,p.z);
        camera.lookAt(p.x+1000*Math.sin(yaw),650,p.z-1000*Math.cos(yaw));
        camera.updateMatrixWorld();
        return {frame,camera,height:1500,reach:140000};
      }
      const pose = () => aim(places[0], -1.25);
      function capture() {
        if (!geo.update(pose()) || !geo.stats().patches) throw Error('Missing terrain');
        geo.setPass(true);
        renderer.render(scene,camera);
        const result = new Uint8Array(w*h*4);
        renderer.readRenderTargetPixels(rt,0,0,w,h,result);
        return result;
      }
      const original = capture(), cold = geo.stats();
      const hits = original.reduce((n,b,i) => n + (i%4 === 0 && b > 0 ? 1 : 0),0);
      const diff = pixels => original.reduce((n,v,i) => n + (pixels[i] !== v),0);
      async function stream(view, limit) {
        for (let i=0; i<limit; i++) {
          await new Promise(r=>setTimeout(r,30));
          geo.upload(renderer);
          geo.update(view);
          if (geo.stats().pending === 0) break;
        }
      }
      await stream(pose(),220);
      const loaded = diff(capture()), warm = geo.stats();
      const held = [...geo.store.nodes.values()].filter(n=>n.slot >= 0);
      for (const p of places.slice(1)) for (const yaw of [0,2,4]) await stream(aim(p,yaw),45);
      const evicted = held.filter(n=>n.slot < 0).length;
      const returned = diff(capture());
      geo.dispose(); rt.dispose(); renderer.dispose();
      return {hits,cold:cold.tiles,depth:warm.depth,loaded,evicted,returned};
    };
  `}
});
const browser = await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{ if (m.type()==='error') errors.push(m.text()); });
  await page.route(url.href,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const result = await page.evaluate(()=>window.check());
  console.log('Basa range pass',result);
  assert.deepEqual(errors,[]);
  assert(result.hits > 640*360/4);
  assert.equal(result.cold,0);
  assert(result.depth >= 10);
  assert(result.evicted > 0);
  assert.equal(result.loaded,0);
  assert.equal(result.returned,0);
} finally { await browser.close(); }

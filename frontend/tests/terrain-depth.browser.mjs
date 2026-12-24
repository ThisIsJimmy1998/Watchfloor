// Compare the actual range pass with no photographs, after site imagery
// arrives, and after rotating through enough new views to evict it.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {build} from 'esbuild';

const url = new URL('/__terrain_depth', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost','127.0.0.1'].includes(url.hostname));
const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import * as THREE from 'three';
    import {surveyMeshes} from './frontend/src/unreal-land.js';
    import {unrealCamera} from './frontend/src/unreal-camera.js';
    import {geoLibrary} from './frontend/src/geo-tiles.js';
    import {createGeoTerrain} from './frontend/src/geo-terrain.js';
    import {frameFor,toLocal} from './frontend/src/world-frame.js';
    import world from './frontend/tests/fixtures/world-42.json';

    window.check = async () => {
      const lib = geoLibrary();
      lib.open(); await lib.opened;
      if (!lib.relief) throw Error('Flight mesh unavailable');
      const geo = createGeoTerrain(), scene = new THREE.Scene();
      const w = 640, h = 360;
      const camera = new THREE.PerspectiveCamera(36,w/h,2,120000);
      const feed = unrealCamera(scene,camera,new THREE.DirectionalLight(),new THREE.HemisphereLight());
      const places = [{lat:14.99,lon:120.49}, {lat:13.55,lon:144.9}, {lat:9.74,lon:118.75}];
      function aim(at, yaw) {
        const frame = frameFor(world,at), p = toLocal(frame,at);
        camera.position.set(p.x,1000,p.z);
        camera.lookAt(p.x+1000*Math.sin(yaw),650,p.z-1000*Math.cos(yaw));
        camera.updateMatrixWorld();
        return {frame,camera,height:1500,reach:140000};
      }
      const pose = () => aim(places[0], -1.25);
      async function capture() {
        if (!geo.update(pose()) || !geo.stats().patches) throw Error('Missing terrain');
        // Rebuild geometry from the permanent flight survey each time,
        // including after its photograph and land-cover tiles change.
        const parts = surveyMeshes({land:true,box:[0,0,160000,160000],relief:geo,
          at:(x,z)=>({shore:geo.wetAt(x,z)?1:-1,wild:.5})},
          {x:camera.position.x,z:camera.position.z,radius:5000});
        if (!parts.length) throw Error('No survey geometry supplied to Unreal');
        const still = {};
        feed.update({mode:'EO'},900,[],'basa',w,h,still,false,{parts});
        const sample = await still.ready;
        if (still.error) throw still.error;
        if (sample.calls!==parts.length) throw Error('Missing native terrain');
        return sample.distances;
      }
      const original = await capture(), cold = geo.stats();
      const hits = original.reduce((n,d) => n + Number(d>0 && d<120000),0);
      const diff = pixels => original.reduce((n,v,i) => n + (pixels[i] !== v),0);
      async function stream(view, limit) {
        for (let i=0; i<limit; i++) {
          await new Promise(r=>setTimeout(r,30));
          geo.upload();
          geo.update(view);
          if (geo.stats().pending === 0) break;
        }
      }
      await stream(pose(),220);
      const loaded = diff(await capture()), warm = geo.stats();
      const held = [...geo.store.nodes.values()].filter(n=>n.slot >= 0);
      for (const p of places.slice(1)) for (const yaw of [0,2,4]) await stream(aim(p,yaw),45);
      const evicted = held.filter(n=>n.slot < 0).length;
      const returned = diff(await capture());
      geo.dispose(); feed.dispose();
      return {hits,cold:cold.tiles,depth:warm.depth,loaded,evicted,returned};
    };
  `}
});
const browser = await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:['--disable-webgl']});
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

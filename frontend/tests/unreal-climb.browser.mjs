// Run against a local Watchfloor build with the Unreal service and survey.
// Use fixture orders in a fresh browser. Never open or write a saved game.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const url = new URL('/__climb?unreal=1', process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert.equal(url.protocol, 'http:');
assert(['localhost','127.0.0.1'].includes(url.hostname));

const {outputFiles} = await build({
  write:false, bundle:true, format:'iife', platform:'browser', target:'es2020',
  define:{__WATCHFLOOR_GEO__:'true'},
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import {Scene} from 'three';
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {simulate} from './frontend/src/game.js';
    import {sightOf} from './frontend/src/blue-sight.js';
    import {previewPace} from './frontend/src/preview-pace.js';
    import world from './frontend/tests/fixtures/world-42.json';

    // A submitted fullscreen quad can have every pixel discarded by
    // the shader. Count frames with surviving samples on the GPU.
    const add = Scene.prototype.add;
    let layer;
    Scene.prototype.add = function(...objects) {
      layer ??= objects.find(o=>o.name==='WatchCamera');
      return add.apply(this,objects);
    };
    const sensor = createSensorView(world);
    Scene.prototype.add = add;
    const gl = sensor.context(), pace = previewPace(gl);
    const size = {width:1728,height:1194}, canvas = document.querySelector('canvas');
    Object.assign(canvas,size);
    const id = 'RQ170-1', asset = world.assets.find(a=>a.id===id);
    const sim = simulate(world,{orders:[{id:'QA',t:0,asset:id,pir:'PIR-2',profile:'close',runway:true}]});
    const tick = () => new Promise(requestAnimationFrame);

    window.climb = async () => {
      const queries = [], times = [];
      let last, missing = 0;
      for (let i = 0; i <= 154; i++) {
        const moving = i>45, t = 195+Math.max(0,i-45)/7;
        const {view} = sightOf(world,sim,asset,t,{size,airfield:true,feed:'airfield',
          gaze:{yaw:113,pitch:-3.8,fov:42},mode:'EO'});
        view.cover = 0;
        if (i===46) {
          if (!layer) throw Error('Expected an Unreal layer in the sensor scene');
          const done = layer.onAfterRender;
          layer.onBeforeRender = () => {
            const query = gl.createQuery();
            gl.beginQuery(gl.ANY_SAMPLES_PASSED,query);
            queries.push(query);
          };
          layer.onAfterRender = function(...args) {
            gl.endQuery(gl.ANY_SAMPLES_PASSED);
            return done.apply(this,args);
          };
        }
        do {await tick();} while (!pace.ready(performance.now()));
        const start = performance.now();
        sensor.frame(view,t,size,{draft:pace.scale(size,moving),destination:canvas,
          settled:!moving,detail:pace.detail(moving)});
        pace.submitted(start,moving);
        if (moving) {
          const {land} = sensor.stats();
          if (!land.surveyed || !land.tiles) missing++;
          times.push(start-last);
        }
        last=start;
        if (i<10) await new Promise(resolve=>setTimeout(resolve,75));
      }
      for(let i=0;i<180 && queries.some(q=>!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE));i++) await tick();
      let passed = 0;
      for (const q of queries) {
        if (!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)) throw Error('GPU query timed out');
        if (gl.getQueryParameter(q,gl.QUERY_RESULT)) passed++;
        gl.deleteQuery(q);
      }
      pace.dispose();
      sensor.dispose();
      return {frames:times.length,missing,submitted:queries.length,passed,
        fps:Math.round(10000*times.length/times.reduce((n,t)=>n+t,0))/10};
    };
  `}
});
const browser = await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:1336,height:924}});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if (m.type()==='error') errors.push(m.text());});
  await page.route(url.href,route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><canvas data-field-display="1"></canvas>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const stats = await page.evaluate(()=>window.climb());
  console.log('Basa moving climb', stats);
  assert.deepEqual(errors,[]);
  assert.equal(stats.missing,0,'The survey disappeared during translation');
  assert(stats.passed>0,'No Unreal geometry passed the depth test in the moving climb');
} finally {await browser.close();}

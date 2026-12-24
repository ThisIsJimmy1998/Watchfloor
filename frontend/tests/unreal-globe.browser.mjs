// Exercise the real map, request serialization and browser presentation without
// creating a graphics context. CI emulates only the HTTP peer. Use --live
// against a running WatchCamera service to require real native imagery.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

const live = process.argv.includes('--live');
const origin = new URL(process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/').origin;
assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname));
const entry = origin + '/__globe_probe';
const bundle = await build({stdin:{
  resolveDir:fileURLToPath(new URL('.',import.meta.url)),
  contents:`
    import {createWorld} from '../src/world.js';
    import seed from './fixtures/world-42.json';
    const target = document.querySelector('main');
    const home = {lat:15,lon:120,id:'base',name:'Field'};
    const aircraft = {name:'Reaper',id:'plane',kind:'aircraft',side:'blue',
      route:[{t:0,...home},{t:3600,lat:14,lon:122,alt:8}],home};
    const payload = {weather:seed.weather, epoch:seed.epoch, assets:[aircraft],
      pirs:[{id:'case',lat:15,lon:120}],collections:[{id:'start',asset:'plane',pir:'case',t:0}]};
    const options = {sites:[{kind:'target',id:'case',lat:10,lon:109,label:'Field',sub:'Open',ringKm:30}]};
    window.map = createWorld(target,payload,{onSelect:id=>{window.selection=id;}});
    window.draw = t => map.update(t,options);
    window.draw(0);`
},bundle:true,write:false,format:'iife'});
const browser = await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME || undefined,
  args:['--disable-webgl','--disable-webgl2']});
try {
  const page = await browser.newPage({viewport:{width:700,height:425}});
  page.setDefaultTimeout(20000);
  const errors = [], packets = [];
  let broken = false, uploads = 0;
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.attempts = [];
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(id,...args) {
      if (id!=='2d') {
        attempts.push(id);
        throw Error('Unexpected browser graphics context');
      }
      return original.call(this,id,...args);
    };
  });
  await page.route(entry, route=>route.fulfill({contentType:'text/html',body:
    '<main style="position:relative;width:640px;height:360px"></main>'}));
  await page.route(origin+'/api/unreal/mesh/**', async route=>{
    uploads++;
    if (live) return route.continue();
    await route.fulfill({status:204});
  });
  await page.route(origin+'/api/unreal/frame', async route=>{
    const body = route.request().postDataJSON();
    const {seq,width,height,depth,objects,globe,presentation} = body;
    packets.push({seq,width,height,depth,objects,globe,presentation});
    if (broken) return route.fulfill({status:503});
    if (live) return route.continue();
    const data = Buffer.alloc(4+width*height*8);
    data.writeUInt32LE(seq);
    data.fill(Buffer.from([25,82,133,255]),4,4+width*height*4);
    const metres = Buffer.alloc(4);
    metres.writeFloatLE(36);
    data.fill(metres,4+width*height*4);
    return route.fulfill({contentType:'application/octet-stream',body:data});
  });
  await page.goto(entry);
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  await page.waitForFunction(()=>map.diagnostics().nativeGlobe>0);
  const actual = await page.evaluate(()=>{
    draw(0);
    const canvas = document.querySelector('[data-renderer=unreal]');
    const ctx=canvas.getContext('2d'), samples=new Set();
    for (let y=30;y<330;y+=10) for (let x=30;x<610;x+=10)
      samples.add(ctx.getImageData(x,y,1,1).data.toString());
    return {count:samples.size,frame:+canvas.dataset.frame,stats:map.diagnostics(),coverage:map.weatherCheck(500)};
  });
  if (live) assert.ok(actual.count>64, 'Unreal returned a flat globe');
  assert.equal(actual.frame,packets[0].seq);
  assert.ok(actual.stats.activeBeams>0);
  assert.ok(actual.coverage.worst<.002);
  await page.locator('.wf-source-tag').click();
  assert.equal(await page.evaluate(()=>window.selection),'plane');
  for (const mode of ['orbital','globe','surface','theatre']) {
    const before = await page.evaluate(mode=>{
      const old=map.diagnostics().nativeGlobe;
      map.setView(mode); draw(old*10);
      return old;
    },mode);
    await page.waitForFunction(old=>map.diagnostics().nativeGlobe>old,before);
    assert.equal(await page.evaluate(()=>map.diagnostics().view),mode);
  }
  const shot = await page.evaluate(async()=>{
    const photo = await map.renderCameraEarth({lat:12,lon:119},500,2,false);
    return [photo.width,photo.height,!!photo.dataset.frame];
  });
  assert.deepEqual(shot,[1440,810,true]);
  const downloaded = page.waitForEvent('download');
  const still = await page.evaluate(()=>map.saveStill());
  assert.deepEqual(still,{width:1920,height:1080});
  assert.match((await downloaded).suggestedFilename(),/\.png$/);
  assert.equal(uploads,1,'reuse the one static sphere across all views');
  for (const p of packets) {
    assert.equal(p.depth,true);
    assert.equal(p.presentation,2);
    assert.equal(p.objects.length,1);
    assert.match(p.objects[0].id,/^[a-f0-9]{64}$/);
    assert.equal(Buffer.from(p.globe.fieldA,'base64').length,256*(128+160));
  }
  broken=true;
  await page.evaluate(()=>draw(555));
  await page.waitForFunction(()=>!!document.querySelector('[data-renderer=unreal]').dataset.error);
  assert.equal(await page.evaluate(()=>map.diagnostics().unreal),false);
  assert.equal(await page.evaluate(()=>map.saveStill().then(()=>true,()=>false)),false);
  assert.deepEqual(await page.evaluate(()=>{map.destroy(); return attempts;}),[]);
  assert.deepEqual(errors,[]);
  console.log('Globe checks passed ('+(live?'live Unreal':'protocol only')+'). Four views, photo, PNG, missing renderer, zero browser 3D contexts.');
} finally {
  await browser.close();
}

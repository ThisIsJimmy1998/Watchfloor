// Verify the **built** bundle and the real 2D watch. A stand-in exchange
// tests frame delivery, sensor time and failure handling on Linux. --live
// expects an isolated, seed-42 QA launcher and never intercepts Unreal.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep} from 'node:path';
import {chromium} from '@playwright/test';

const live=process.argv.includes('--live');
const endpoint=new URL(process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost','127.0.0.1'].includes(endpoint.hostname));
const web=fileURLToPath(new URL('../../watchfloor/web/',import.meta.url));
const script=await readFile(web+'continuous.js','utf8');
assert.doesNotMatch(script,/WebGLRenderer|WebGLRenderTarget|gl_Position|gl_FragColor|sampler2D/);
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,args:['--disable-webgl']});
try {
  const page=await browser.newPage({viewport:{width:1080,height:720}});
  const errors=[];
  page.on('pageerror', e=>{errors.push(e.message); console.error(e.stack);});
  page.on('console', m=>{if(m.type()==='error') console.error(m.text().slice(0,300));});
  if(!live) await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if (url.origin!==endpoint.origin) return route.abort();
    if (url.pathname==='/api/world' || url.pathname==='/api/command') return route.fulfill({contentType:'application/json',
      path:fileURLToPath(new URL('fixtures/world-42.json',import.meta.url))});
    const path=resolve(web,'.'+(url.pathname==='/' ? '/live.html' : url.pathname));
    if(!path.startsWith(resolve(web)+sep)) return route.abort();
    try {await route.fulfill({path});} catch {await route.abort();}
  });
  await page.addInitScript(live=>{
    const original=HTMLCanvasElement.prototype.getContext;
    const fetch=window.fetch.bind(window);
    window.probe={contexts:[],frames:[],fail:false};
    HTMLCanvasElement.prototype.getContext=function(context,...args){
      if (context!=='2d') {
        window.probe.contexts.push(context);
        throw Error('Unexpected graphics context '+context);
      }
      return original.call(this,context,...args);
    };
    window.fetch=async(path,opts={})=>{
      const url=new URL(path,document.baseURI);
      if (!live && url.pathname.startsWith('/api/unreal/mesh/')) return new Response(null,{status:204});
      if (url.pathname==='/api/unreal/frame') {
        const {width,height,seq,camera,projection,presentation,sensor,objects,globe}=JSON.parse(opts.body);
        probe.frames.push({seq,sensor:!!sensor,globe:!!globe,presentation,objects:objects.length,
          valid:[...camera,...projection].every(Number.isFinite)});
        if (!live) {
          if (probe.fail) return new Response(null,{status:503});
          const size=width*height;
          const data=new ArrayBuffer(4+size*8);
          new DataView(data).setUint32(0,seq,true);
          new Uint32Array(data,4,size).fill(0xff866644);
          new Float32Array(data,4+4*size,size).fill(22);
          return new Response(data);
        }
      }
      return fetch(path,opts);
    };
  },live);
  await page.goto(endpoint.href);
  await page.waitForFunction(()=>window.CA?.test?.skip);
  await page.evaluate(()=>{CA.test.skip(); CA.test.pause();});
  await page.waitForFunction(()=>CA.test.state().nativeGlobe>0);
  const globe=await page.evaluate(()=>CA.test.state().unreal);
  assert.equal(globe,true);
  await page.evaluate(()=>{CA.test.seek(51); CA.test.openCamera('RQ170-1');});
  try {
    await page.waitForFunction(()=>CA.test.sensor()?.stats()?.nativeSample,null,{timeout:45000});
  } catch (err) {
    console.error(await page.evaluate(()=>[CA.test.sensor()?.stats(),probe.frames.slice(-3),
      document.querySelector('.wf-camera')?.innerText?.slice(0,200)]));
    throw err;
  }
  const shown=await page.evaluate(()=>CA.test.sensor().stats().nativeSample);
  const {contexts,frames}=await page.evaluate(()=>probe);
  assert.deepEqual(contexts,[]);
  assert(frames.some(f=>f.globe && f.objects>0));
  assert(frames.some(f=>f.seq===shown && f.sensor && f.objects>0));
  assert(frames.every(f=>f.presentation===2 && f.valid));
  if (!live) {
    await page.evaluate(()=>{probe.fail=true; CA.test.seek(71);});
    await page.waitForFunction(()=>CA.test.sensor()?.stats()?.nativeError);
    assert.equal(await page.evaluate(()=>CA.test.sensor().stats().nativeSample),null);
    assert.equal(await page.evaluate(()=>CA.test.game().log.shots.length),0);
    await page.evaluate(()=>{probe.fail=false;});
    await page.waitForFunction(()=>CA.test.sensor()?.stats()?.nativeSample);
  }
  assert.deepEqual(errors,[]);
  console.log('Built watch, globe, aircraft and 2D controls passed with WebGL disabled',
              live?'(live renderer)':'(simulated exchange, including outage and recovery)');
} finally {await browser.close();}

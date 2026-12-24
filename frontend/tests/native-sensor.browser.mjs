// Protocol-level integration, no GPU or Unreal installation needed. The test
// double returns a distinctive image and enforces the real frame contract.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const root=fileURLToPath(new URL('../../',import.meta.url));
const {outputFiles}=await build({write:false,bundle:true,format:'iife',platform:'browser',
  define:{__WATCHFLOOR_GEO__:'false'},stdin:{resolveDir:root,contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {paintExposure} from './frontend/src/pictures.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import {groundRange} from './frontend/src/sensor-horizon.js';
    import world from './frontend/tests/fixtures/world-42.json';
    import {simulate} from './frontend/src/game.js';
    import {sightOf} from './frontend/src/blue-sight.js';
    const sensor=createSensorView(world), lens=document.querySelector('canvas');
    const size={width:320,height:240};
    window.run=async (mode,orbital,kind)=>{
      const {key,lat,lon,extent_m}=world.pirs.find(p=>p.key===(kind==='covered'?'RADARS':'COMBATANTS'));
      const pir={key,lat,lon,extent_m,id:'TEST-'+key,variant:'true',issued:0,deadline:86400,deceivable:true};
      const at=toGeo(pir,-40,-420);
      let view={at,scenes:[{pir,ccd:kind==='covered'}],mode,orbital,
        azimuth:148,elevation:44,slantKm:12,gsd:.12,extent:3600,zoom:1,
        cover:.32,dazzle:0,jam:0,dark:false,radarTrack:22};
      if(kind==='free') {
        const alt=5000,pitch=-65;
        view.free={...toGeo(at,0,groundRange(alt,pitch)),alt,pitch,yaw:0,fov:2.7,ifov:.00004};
      }
      if(kind==='field') {
        const source=world.assets.find(a=>a.home?.id==='BASA' && a.route[0].alt===0);
        view=sightOf(world,simulate(world),source,51,{size,airfield:true,mode:'EO'}).view;
      }
      sensor.reset();
      const start=performance.now(), t=kind==='field'?51:10800;
      let stats;
      do {
        sensor.frame(view,t,size,{destination:lens});
        stats=sensor.stats();
        if (stats.nativeError) throw Error(stats.nativeError);
        if (!stats.nativeSettled) await new Promise(r=>setTimeout(r,20));
      } while(!stats.nativeSettled && performance.now()-start<90000);
      if (!stats.nativeSettled) throw Error('preview timeout '+JSON.stringify([stats,window.packets.length]));
      const canvas=document.createElement('canvas');
      const preview=lens.getContext('2d').getImageData(12,12,1,1).data;
      if (!view.free) await paintExposure(sensor,view,t,size,canvas);
      const sequence=sensor.nativeSample();
      return {preview:[...preview],sequence,before:stats.nativeSample};
    };
  `}});

const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,args:['--disable-webgl']});
try {
  const page=await browser.newPage();
  await page.route('http://127.0.0.1:8876/**',route=>route.fulfill({body:'<canvas></canvas>',contentType:'text/html'}));
  await page.goto('http://127.0.0.1:8876/');
  await page.evaluate(()=>{
    const get=HTMLCanvasElement.prototype.getContext;
    window.glCalls=0;
    HTMLCanvasElement.prototype.getContext=function(type,...opts){
      if (/webgl/.test(type)) {window.glCalls++;throw Error('Unexpected GL context');}
      return get.call(this,type,...opts);
    };
    window.packets=[];
    window.fetch=async (url,opts)=>{
      if (url.startsWith('/api/unreal/mesh/')) return {ok:true};
      if (url!=='/api/unreal/frame') throw Error(url);
      const packet=JSON.parse(opts.body);
      window.packets.push(packet);
      const n=packet.width*packet.height;
      const raw=new ArrayBuffer(4+n*8);
      new DataView(raw).setUint32(0,packet.seq,true);
      const bytes=new Uint8Array(raw,4,n*4);
      for (let i=0;i<n;i++) bytes.set([42,86,130,255],i*4);
      new Float32Array(raw,4+n*4).fill(35);
      return {ok:true,arrayBuffer:async()=>raw};
    };
  });
  await page.addScriptTag({content:outputFiles[0].text});
  for(const probe of [['EO',false,'live'],['IR',true,'sat'],['SAR',false,'radar'],['ISAR',false,'radar'],['EO',false,'free'],['EO',false,'covered'],['EO',false,'field']]){
    const result=await page.evaluate(args=>window.run(...args),probe);
    const packet=await page.evaluate(()=>window.packets.at(-1));
    assert.equal(packet.seq,result.sequence);
    assert.equal(packet.mode,probe[0]);
    assert.equal(packet.sensor,true);
    assert.equal(packet.orbital,probe[1]);
    assert.equal(packet.depth,true);
    assert.equal(packet.presentation,2);
    assert.equal(packet.cloudMask?.length,probe[0].includes('SAR')?undefined:96*72);
    if(!packet.free) assert.notEqual(result.sequence,result.before);
    if(probe[0]==='EO') assert.deepEqual(result.preview,[42,86,130,255]);
    assert(packet.objects.length>0,'Expected visible geometry');
    console.log(probe.join(' '),packet.objects.length,'objects');
  }
  assert.equal(await page.evaluate(()=>window.glCalls),0);
} finally {await browser.close();}

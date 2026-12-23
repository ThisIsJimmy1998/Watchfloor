// Live runs use a separate QA launcher specified by WATCHFLOOR_URL.
// --protocol exercises the camera and shutter with synthetic depth over
// an intercepted transport. It does not produce native image evidence.
import {waterBands} from './water-bands.mjs';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const protocol=process.argv.includes('--protocol');
const site=protocol?'http://localhost/':process.env.WATCHFLOOR_URL;
assert(site,'Set WATCHFLOOR_URL to the isolated QA server');
const url=new URL('/__sortie?unreal=1',site);
assert(url.protocol==='http:' && ['127.0.0.1','localhost'].includes(url.hostname));
const output=new URL('../../work/sorties/',import.meta.url);
if(!protocol) await mkdir(output,{recursive:true});
const survey=!protocol && existsSync(new URL('../../watchfloor/web/assets/geo/index.json',import.meta.url));
const {outputFiles}=await build({
  define:{__WATCHFLOOR_GEO__:String(survey)},
  write:false,bundle:true,target:'es2020',format:'iife',platform:'browser',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {paintExposure} from './frontend/src/pictures.js';
    import {AIRFIELD,toSite} from './frontend/src/scenes-reef.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import {destination} from './frontend/src/geo.js';
    import {STANDS,apronAt,AIRFRAMES,WING_DELAY} from './frontend/src/sorties.js';
    import {sortieParts} from './frontend/src/target-vehicles.js';
    import {sortiePropeller} from './frontend/src/sortie-rig.js';
    import {aircraftMaterial} from './frontend/src/aircraft-finish.js';
    import {encodeMesh} from './frontend/src/unreal-camera.js';
    import world from './frontend/tests/fixtures/world-42.json';
    import data from './frontend/tests/fixtures/tracks-reference.json';

    window.watch=async(variant,width)=>{
      const sorties=data.flying.find(f=>f.seed===3&&f.variant===variant).sorties;
      const pir={id:'PIR-FLIGHT',key:'FIGHTERS',lat:9.548,lon:112.888,
        extent_m:1200,variant,issued:0,deadline:86400,sorties};
      world.pirs.push(pir);
      const radar=world.pirs.find(p=>p.key==='RADARS'),sensor=createSensorView(world);
      const lens=document.querySelector('canvas'),size={width,height:width*3/4};
      const s=sorties.find(s=>s.taxi>0),jet=variant==='true',air=AIRFRAMES[s.slots.length];
      const lift=s.off+air.unstick/air.push;
      const ids={}, parts={...sortieParts(jet?'fighter':'uav')};
      const blur=!jet && sortiePropeller();
      if(blur) parts.rotor=blur.geometry;
      for(const [name,g] of Object.entries(parts)) {
        if(jet) ids[name]='dragon_'+name;
        else {
          const hash=await crypto.subtle.digest('SHA-256',encodeMesh(g,name==='rotor'?blur.material:aircraftMaterial()));
          ids[name]=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
        }
      }
      window.draw=async(name,t,shot)=>{
        const slot=s.slots[name==='wing'?1:0], f=apronAt(sorties,t,STANDS)[slot];
        const view={at:toGeo(pir,...toSite([f.u,f.v])),scenes:[{pir:radar,ccd:false},{pir,ccd:false}],
          mode:name==='ir'?'IR':name==='sar'?'SAR':'EO',orbital:['sar','orbit'].includes(name),
          azimuth:151,elevation:54,slantKm:12,gsd:.047,extent:1200,zoom:1200/42,cover:0,
          dazzle:0,jam:0,dark:false,radarTrack:22};
        if(!view.orbital) {
          let az=90,dh=2,range=112,span=jet?34:22,above=jet?2.9:1.82;
          if(name==='fold'){az=124;dh=-6;range=62;}
          if(name==='climb'){az=112;dh=42;range=260;span=37;}
          if(name==='hood'){az=121;dh=8;range=34;span=16;above=3.2;}
          if(name==='top'){az=108;dh=27;range=72;span=28;above=3.2;}
          if(['start','taxi','disc','next'].includes(name)){
            az=18;dh=2;range=36;span=7;above=1.78;
            // The first few metres of taxi are in reverse.
            const r=(name==='start'?-90:f.heading)*Math.PI/180;
            view.at=toGeo(pir,...toSite([f.u-5.21*Math.cos(r),f.v-5.21*Math.sin(r)]));
          }
          const yaw=AIRFIELD.bearing+(name==='start'?-90:f.heading)+az,alt=f.y+2.9+above+dh;
          view.free={...destination(view.at,yaw+180,range/1000),yaw,alt,agl:Math.max(.6,alt-2.9),
            pitch:Math.atan2(-dh,range)*180/Math.PI,fov:2*Math.atan(span/2/Math.hypot(range,dh))*180/Math.PI,ifov:.000018};
        }
        if(shot) await paintExposure(sensor,view,t,size,lens);
        else sensor.frame(view,t,size,{destination:lens});
        const {nativeSample:seq,nativeSettled:settled}=sensor.stats();
        return {seq,settled};
      };
      return {ids,lift,wing:lift+WING_DELAY-.4,touch:s.on,taxi:s.taxi};
    };
  `}
});

const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:!protocol && process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal']
    : ['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
async function inspect(variant) {
  const page=await browser.newPage(), packets=new Map(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  page.on('request',req=>{
    if(req.url().endsWith('/api/unreal/frame')) {
      const packet=req.postDataJSON();
      packets.set(packet.seq,packet);
    }
  });
  await page.route('**/*',r=>{
    const target=new URL(r.request().url());
    if(target.href===url.href) return r.fulfill({contentType:'text/html',body:'<canvas></canvas>'});
    if(target.origin!==url.origin) return r.abort();
    if(survey && r.request().method()==='GET' && target.pathname.startsWith('/assets/geo/')) return r.continue();
    if(!target.pathname.startsWith('/api/unreal/')) return r.abort();
    return protocol?r.abort():r.continue();
  });
  if(protocol) await page.addInitScript(()=>{
    const accepted=new Set();
    window.packets={};window.transportErrors=[];
    window.fetch=async (path,{body}={})=>{
      if(path==='/api/unreal/ready')return {ok:true,json:async()=>({ready:true})};
      if(path.startsWith('/api/unreal/mesh/')){
        const key=path.split('/').at(-1);
        if(body instanceof Blob) body=await body.arrayBuffer();
        const view=new DataView(body);
        if(view.getUint32(0)!==0x57465231||12+24*view.getUint32(4,true)+4*view.getUint32(8,true)!==body.byteLength) window.transportErrors.push('bad mesh');
        accepted.add(key);
        return {ok:true};
      }
      if(path==='/api/unreal/frame'){
        const p=JSON.parse(body);
        window.packets[p.seq]=p;
        for(const o of p.objects)if(o.id.length===64&&!accepted.has(o.id))window.transportErrors.push('missing dynamic upload');
        const buffer=new ArrayBuffer(4+8*p.width*p.height);
        new DataView(buffer).setUint32(0,p.seq,true);
        return {ok:true,arrayBuffer:async()=>buffer};
      }
      window.transportErrors.push(path);throw Error('unrecognized request');
    };
  });
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const {ids,lift,wing,touch,taxi}=await page.evaluate(args=>window.watch(...args),[variant,protocol?320:960]);
  const draw=(...args)=>page.evaluate(a=>window.draw(...a),args);
  const jet=variant==='true', kind=jet?'fighter':'uav';
  let disc;
  async function hold(name,t,shot=false) {
    const deadline=Date.now()+180000;
    let frame=await draw(name,t,shot);
    while(!shot && !frame.settled && !errors.length && Date.now()<deadline) {
      await page.waitForTimeout(80);
      frame=await draw(name,t);
    }
    assert.deepEqual(errors,[]);
    if(protocol) assert.deepEqual(await page.evaluate(()=>window.transportErrors),[]);
    const packet=protocol?await page.evaluate(seq=>window.packets[seq],frame.seq):packets.get(frame.seq);
    assert(packet?.depth && (shot||frame.settled),kind+' missing depth at '+name);
    assert.equal(packet.time,t);
    assert.equal(packet.mode,name==='ir'?'IR':name==='sar'?'SAR':'EO');
    assert.equal(packet.orbital,['orbit','sar'].includes(name));
    const bodies=packet.objects.filter(o=>o.id===ids.body);
    assert.equal(bodies.length,1,kind+' body count at '+name);
    const centre=bodies[0].m;
    const nearby=packet.objects.filter(o=>Math.hypot(o.m[12]-centre[12],o.m[14]-centre[14])<12);
    assert(!nearby.some(o=>o.id==='dragon'),'parked mesh over the moving fighter');
    const gear=!['up','climb','top','disc','next'].includes(name);
    for(const [part,id] of Object.entries(ids)) {
      const visible=part==='body'||(part==='prop'?name==='start':part==='rotor'?name!=='start':gear);
      assert.equal(nearby.filter(o=>o.id===id).length,Number(visible),kind+' '+part+' at '+name);
    }
    if(name==='disc'||name==='next') {
      const m=nearby.find(o=>o.id===ids.rotor).m.slice(4,11);
      if(name==='next') assert.notDeepEqual(m,disc,'propeller froze during flight');
      else if(disc) assert.deepEqual(m,disc,'rotor phase drifted on rewind');
      else disc=m;
    }
    if(!protocol) {
      if(name==='climb') {
        for(const y of [12,112,516]) {
          const stats=await page.evaluate(waterBands,[40,y,880,146]);
          console.log('Fiery Cross water',y,stats);
          assert(stats.bands<3.5 && stats.detail>1,'striped or featureless water in the climb');
        }
      }
      const image=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]);
      await writeFile(new URL(kind+'-'+name+(shot?'-still':'')+'.png',output),Buffer.from(image,'base64'));
    }
    console.log(kind,name,t,shot?'shutter':'held',protocol?'protocol':'live',frame.seq);
    return frame.seq;
  }
  try {
    const t=lift-.4, first=await hold('rotate',t);
    assert.equal((await draw('rotate',t+.15)).seq,null,'takeoff left a second image');
    assert.equal(await hold('rotate',t),first,'lost the held takeoff on rewind');
    if(jet) {
      await hold('wing',wing);
      await hold('hood',t);
      await hold('climb',lift+34);
      await hold('top',lift+34);
    } else {
      await hold('start',taxi+.65);
      await hold('taxi',taxi+36);
      const aft=await hold('disc',lift+84);
      await hold('next',lift+84+.018);
      assert.equal(await hold('disc',lift+84),aft,'lost propeller pose on rewind');
    }
    await hold('fold',lift+(jet?14.5:52));
    await hold('up',lift+(jet?34:84));
    await hold('landing',touch-.15);
    await hold('ir',lift+4);
    for(const name of ['orbit','sar']) {
      const seq=await hold(name,t);
      await draw(name,t+.2);
      assert.equal(await hold(name,t),seq,'satellite rewind');
      assert.notEqual(await hold(name,t,true),seq,'the shutter needs its own sample');
    }
  } finally {await page.close()}
}
try {
  for (const variant of ['true','different']) await inspect(variant);
} finally {await browser.close()}

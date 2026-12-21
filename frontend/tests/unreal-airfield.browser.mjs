// Exercise the live camera without starting, advancing or saving a player watch.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const url=new URL('/__field_camera?unreal=1',process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(url.protocol==='http:' && ['localhost','127.0.0.1'].includes(url.hostname));
const output=new URL('../../work/airfields/',import.meta.url);
await mkdir(output,{recursive:true});
const {outputFiles}=await build({
  write:false,bundle:true,format:'iife',platform:'browser',target:'es2020',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {sightOf} from './frontend/src/blue-sight.js';
    import {bookInvestigation,trafficAt} from './frontend/src/blue-traffic.js';
    import {FIELDS,placeOf} from './frontend/src/blue-bases.js';
    import {km,bearing,destination} from './frontend/src/geo.js';
    import {toGeo} from './frontend/src/world-frame.js';
    import {simulate} from './frontend/src/game.js';
    import world from './frontend/tests/fixtures/world-42.json';
    const sim=simulate(world), sensor=createSensorView(world), size={width:960,height:720};
    const lens=document.querySelector('canvas');
    window.inspectField=base=>{
      const source=world.assets.find(a=>a.home?.id===base && a.route[0].alt===0);
      const opts={size,airfield:true,mode:'EO'}, field=FIELDS[base];
      const departure=trafficAt(world,sim,24,base).find(a=>a.phase==='roll');
      const arrival=trafficAt(world,sim,120,base).find(a=>a.phase==='final');
      const {lift}=departure.movement, {down}=arrival.movement;
      const simultaneous=simulate(world);
      const response=bookInvestigation(world,simultaneous,base,0,'A',1200);
      const night={BASA:71689.308,BAUTISTA:74172.835,ANDERSEN:69919.738}[base];
      const transport={BASA:78859.193,BAUTISTA:77955.959,ANDERSEN:72125.195}[base];
      const noseUp=trafficAt(world,sim,night,base).find(a=>a.phase==='roll').movement.lift-3.1;
      const targets={BASA:[1150,-700,22],BAUTISTA:[1010,560,20],ANDERSEN:[1150,1950,24]};
      window.draw=(name,t)=>{
        const {view}=sightOf(world,name==='pair'?simultaneous:sim,source,t,opts);
        const eye=view.free;
        // Use the parked observer for the screenshot reproduction. Hold
        // the same line of sight as the watch advances underneath it.
        if (name==='roll') {
          const range=km(eye,departure)*1000;
          const gaze={yaw:bearing(eye,departure),fov:35/range*180/Math.PI,
            pitch:Math.atan2(departure.alt*1000+1.8-eye.alt,range)*180/Math.PI};
          Object.assign(view,sightOf(world,sim,source,t,{...opts,gaze}).view);
        } else {
          // Inspection positions only. No new collection or shutter access.
          function aim(at,yaw,range,height,above,fov) {
            view.at=at;
            view.free={...eye,...destination(at,yaw+180,range/1000),alt:field.elevation+height,
              agl:height,yaw,pitch:Math.atan2(above-height,range)*180/Math.PI,fov,ifov:.000025};
          }
          if (name==='van') aim(toGeo(source.home,883.91,-557.45),39,180,75,2,6);
          else if (name==='pair') {
            const [a,b]=view.traffic.filter(a=>a.base===base && a.type===response.type);
            const mid=placeOf(field,source.home,[(a.u+b.u)/2,(a.v+b.v)/2]);
            aim(mid,field.bearing-field.side*90,640,185,2,12);
          } else if (name==='night' || name==='rain' || name==='noseup') {
            const a=view.traffic.find(a=>a.base===base && a.phase==='roll');
            if (name==='night') aim(a,a.heading+212,132,7,1.8,13);
            else if (name==='noseup') aim(a,a.heading+213,132,8,1.8,14);
            else aim(a,a.heading+222,204,26,4.4,21);
          } else if (name.startsWith('tower')) {
            const [u,v,h]=targets[base], pan=name==='tower-pan';
            aim(placeOf(field,source.home,[u,v]),pan?39.4:39,415,120,h*.65,pan?6:8);
          } else {
            const flight=name==='landing'?arrival:departure;
            const a=trafficAt(world,sim,t,base).find(a=>a.id===flight.id);
            if (name==='fold') aim(a,a.heading+175,69,a.agl-25,a.agl+.6,7.8);
            else if (name==='front') aim(a,a.heading+191,102,2.1,2,10);
            else aim(a,field.bearing+90,205,a.agl+12,a.agl+2,a.type==='KC130'?16:9);
          }
        }
        if (name!=='night') view.cover=name==='rain'?1:0;
        sensor.frame(view,t,size,{destination:lens});
        const {nativeSample,nativeSettled}=sensor.stats();
        return {seq:nativeSample,settled:nativeSettled};
      };
      return {lift,down,night,transport,noseUp};
    };
  `}
});
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']});
async function inspect(base) {
  const page=await browser.newPage({viewport:{width:960,height:720}});
  const packets=new Map(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (!r.url().endsWith('/api/unreal/frame')) return;
    const packet=r.postDataJSON();
    packets.set(packet.seq,packet);
  });
  await page.route(url.href,r=>r.fulfill({contentType:'text/html',body:'<canvas width="960" height="720"></canvas>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const {lift,down,night,transport,noseUp}=await page.evaluate(id=>window.inspectField(id),base);
  const draw=(name,t)=>page.evaluate(a=>window.draw(...a),[name,t]);
  async function save(name) {
    const data=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]);
    await writeFile(new URL(base+'-'+name+'.png',output),Buffer.from(data,'base64'));
  }
  async function hold(name,t) {
    const deadline=Date.now()+60000;
    let frame=await draw(name,t);
    while (!frame.settled && !errors.length && Date.now()<deadline) {
      await page.waitForTimeout(80);
      frame=await draw(name,t);
    }
    assert.deepEqual(errors,[]);
    const packet=packets.get(frame.seq);
    assert(frame.settled && packet?.objects.length,base+' missing native '+name);
    assert.equal(packet.time,t);
    assert(packet.depth && packet.mode==='EO');
    if (name==='pair') {
      const flights=packet.sites.filter(key=>key.startsWith('air/'));
      assert(flights.includes('air/VISIT-'+base+'-0') && flights.includes('air/RESPONSE-'+base+'-A-0'));
    }
    if (name==='night' || name==='rain' || name==='noseup') {
      assert.equal(packet.lamps[0],1);
      assert.equal(packet.lamps[1],t%3600);
      if (name==='rain') assert(packet.precipitation[1]>.2);
    }
    await save(name);
    console.log(base,name,t,packet.objects.length);
    return frame.seq;
  }
  async function advance(name,t,step) {
    const seq=await hold(name,t);
    const moved=await draw(name,t+step);
    assert.equal(moved.seq,null,base+' replayed a vehicle at its previous position');
    await save(name+'-moving');
    assert.equal((await hold(name,t)),seq,base+' lost the held frame on rewind');
  }
  try {
    await advance('roll',24,.14);
    await hold('front',24);
    await hold('rotation',lift-.3);
    await hold('climb',lift+6);
    await hold('fold',lift+8);
    await hold('landing',down-.35);
    await hold('tower',24);
    await hold('tower-pan',24);
    if (base==='BASA') await advance('van',0,.5);
    await hold('pair',{BASA:34,BAUTISTA:32,ANDERSEN:33}[base]);
    await hold('night',night);
    await hold('noseup',noseUp);
    await hold('rain',transport);
  } finally { await page.close(); }
}
try {
  for (const base of ['BASA','BAUTISTA','ANDERSEN']) await inspect(base);
} finally { await browser.close(); }

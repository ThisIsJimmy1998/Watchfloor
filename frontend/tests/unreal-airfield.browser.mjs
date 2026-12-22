// Exercise the live camera without starting, advancing or saving a player watch.
import {waterBands} from './water-bands.mjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

// --offline exercises only the local scene and horizon shaders. The normal
// run still requires a real Unreal frame at every held inspection pose.
const offline=process.argv.includes('--offline');
const url=offline ? new URL('http://localhost/__field_camera')
  : new URL('/__field_camera?unreal=1',process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(url.protocol==='http:' && ['localhost','127.0.0.1'].includes(url.hostname));
const output=new URL(offline?'../../work/airfields-offline/':'../../work/airfields/',import.meta.url);
await mkdir(output,{recursive:true});
const {outputFiles}=await build({
  write:false,bundle:true,format:'iife',platform:'browser',target:'es2020',
  stdin:{resolveDir:fileURLToPath(new URL('../../',import.meta.url)),contents:`
    import {createSensorView} from './frontend/src/sensor-view.js';
    import {encodeMesh} from './frontend/src/unreal-camera.js';
    import {rampModel} from './frontend/src/ramp-aircraft.js';
    import {aircraftMaterial} from './frontend/src/aircraft-finish.js';
    import {Group} from 'three';
    import {maintenanceHalls} from './frontend/src/maintenance-hall.js';
    import {waterTower} from './frontend/src/airfield-detail.js';
    import {navigationAids} from './frontend/src/field-navigation.js';
    import {draft} from './frontend/src/target-works.js';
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
      const northTower=[-1820,2500,26];
      const fieldShots={
        glide:{yaw:258,fov:6.4}, guides:{yaw:230,fov:42}, reflector:{yaw:222.36,fov:1.3},
      };
      window.aidIds=async name=>{
        const group=new Group(), station=navigationAids(group,0);
        if(name!=='glide') station.radar(draft(),0,0);
        if(name!=='reflector') station.glide(draft(),0,0);
        return Promise.all(group.children.map(async m=>{
          const hash=await crypto.subtle.digest('SHA-256',encodeMesh(m.geometry,m.material));
          return [m.name,Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')];
        }));
      };
      window.hallIds=async()=>{
        const group=new Group(), place=maintenanceHalls(group,field,draft(),0);
        place(0,0,100,64,20);
        place.build();
        const ids=[];
        for (const mesh of group.children[0].children) {
          const bytes=encodeMesh(mesh.geometry,mesh.material);
          const hash=await crypto.subtle.digest('SHA-256',bytes);
          ids.push(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join(''));
          mesh.dispose();
        }
        return ids;
      };
      window.reservoirId=async north=>{
        const mesh=waterTower(new Group(),draft(),0,...(north ? northTower : targets[base]));
        const bytes=encodeMesh(mesh.geometry,mesh.material);
        mesh.geometry.dispose();
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
      };
      const big=base==='ANDERSEN', coastal=base==='BAUTISTA';
      window.parkedId=async name=>{
        const kind=name==='tread' ? (big?'fighter':'lightFighter') : (coastal?'hercules':'airlifter');
        const bytes=encodeMesh(rampModel(kind),aircraftMaterial());
        const hash=await crypto.subtle.digest('SHA-256',bytes);
        return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
      };
      window.draw=(name,t)=>{
        const tracking=name.startsWith('follow');
        const {view}=sightOf(world,name==='pair'||tracking?simultaneous:sim,source,t,opts);
        const eye=view.free;
        // Use the parked observer for the screenshot reproduction. Hold
        // the same line of sight as the watch advances underneath it.
        if (fieldShots[name]) {
          const observer=world.assets.find(a=>a.id==='MQ9-2');
          const gaze={...fieldShots[name],pitch:.7};
          const held=sightOf(world,sim,observer,t,{...opts,gaze});
          if(held.flight.runway!=='21'||held.flight.phase!=='hold'||held.flight.heading!==343)
            throw Error('Basa runway 21 observer moved');
          Object.assign(view,held.view);
        } else if (name==='tank' || name==='tank2') {
          const [u,v,h]=name==='tank2'?northTower:targets[base];
          const target=placeOf(field,source.home,[u,v]);
          const range=km(eye,target)*1000;
          const gaze={yaw:bearing(eye,target),fov:36/range*180/Math.PI,
            pitch:Math.atan2(field.elevation+h+4.5-eye.alt,range)*180/Math.PI};
          Object.assign(view,sightOf(world,sim,source,t,{...opts,gaze}).view);
        } else if (name==='roll') {
          const range=km(eye,departure)*1000;
          const gaze={yaw:bearing(eye,departure),fov:35/range*180/Math.PI,
            pitch:Math.atan2(departure.alt*1000+1.8-eye.alt,range)*180/Math.PI};
          Object.assign(view,sightOf(world,sim,source,t,{...opts,gaze}).view);
        } else if (!tracking) {
          // Inspection positions only. No new collection or shutter access.
          function aim(at,yaw,range,height,above,fov) {
            view.at=at;
            view.free={...eye,...destination(at,yaw+180,range/1000),alt:field.elevation+height,
              agl:height,yaw,pitch:Math.atan2(above-height,range)*180/Math.PI,fov,ifov:.000025};
          }
          if (name.startsWith('lamp')) {
            const rw=field.runways[0], steps=Math.round((rw.b-rw.a)/60);
            const u=rw.a+Math.round(steps*.33)*(rw.b-rw.a)/steps;
            const v=rw.v+field.side*(rw.width/2+2);
            const spot=placeOf(field,source.home,[u,v]);
            if(name==='lamp') aim(spot,field.bearing+field.side*41,4,1.14,.5,14);
            else if (name==='lamp-wide') aim(spot,field.bearing+field.side*5,24,1.9,.38,16);
            else aim(spot,field.bearing+field.side*29,9,1.4,.69,11);
          } else if (name.startsWith('bogie')) {
            const a=view.traffic.find(a=>a.base===base && a.pitch>0 && ['C17','KC130','E3'].includes(a.type));
            const d=a.type==='C17'?2.36:a.type==='KC130' ? .94 : 2;
            aim(destination(a,a.heading+180,d/1000),a.heading+87,58,1.53,1.15,6.4);
          } else if (name==='tread' || name==='trucks') {
            const stand=big ? [1335,752] : coastal ? [-240,300] : [40,-322];
            const cargo=big ? [560,842] : coastal ? [780,280] : [950,-322];
            const centre=([u,v],along,over)=>placeOf(field,source.home,[u+over,v+along]);
            const yaw=field.bearing-90;
            if (name==='tread') aim(centre(stand,big?-1.46:-.91,big?1.69:1.3),yaw+58,14,1.8,.84,big?13:10);
            else aim(centre(cargo,coastal?-.94:-1.64,coastal?2.11:3.36),yaw+65,31,2.5,1.07,13);
          } else if (name.startsWith('shade')) {
            const pos={ANDERSEN:[1335,752],BASA:[40,-324],BAUTISTA:[-240,298]}[base];
            const mid=placeOf(field,source.home,pos), yaw=field.bearing-90, scale=base==='ANDERSEN'?1:.78;
            if (name==='shade-rear') aim(mid,yaw+150,27*scale,2.4,3.95,61);
            else if (name==='shade-high') aim(mid,yaw+44,58,47,4,38);
            else if (name==='shade-row') aim(mid,yaw-47,118,21,4,27);
            else aim(mid,yaw+6,34*scale,1.99,3.98,44);
          } else if (name==='van') aim(toGeo(source.home,883.91,-557.45),39,180,75,2,6);
          else if (name==='pair') {
            const [a,b]=view.traffic.filter(a=>a.base===base && a.type===response.type);
            const mid=placeOf(field,source.home,[(a.u+b.u)/2,(a.v+b.v)/2]);
            aim(mid,field.bearing-field.side*90,640,185,2,12);
          } else if (name==='night' || name==='rain' || name==='noseup') {
            const a=view.traffic.find(a=>a.base===base && a.phase==='roll');
            if (name==='night') aim(a,a.heading+212,132,7,1.8,13);
            else if (name==='noseup') aim(a,a.heading+213,132,8,1.8,14);
            else aim(a,a.heading+222,204,26,4.4,21);
          } else if (name.startsWith('hall')) {
            const [u,v,l,w,h,sign]={BASA:[-250,-472,86,60,18,1],BAUTISTA:[-180,439,80,58,17,-1],ANDERSEN:[-1170,984,100,74,24,-1]}[base];
            const centre=placeOf(field,source.home,[u,v]), front=placeOf(field,source.home,[u,v+sign*w/2]), normal=field.bearing-sign*90;
            if(name==='hall-roof') aim(centre,normal+49,86,108,h,52);
            else if(name==='hall-low') aim(front,normal-23,l*.86,h*.35,h*.45,29);
            else if(name==='hall-door') aim(front,normal+6,43,2.35,h*.33,24);
            else if(name==='hall-wing') aim(placeOf(field,source.home,[u+sign*l*.21,v+sign*w/2]),normal+20,18,6,h*.34,32);
            else if(name==='hall-far') aim(centre,normal+46,2880,1750,h*.6,1.9);
            else aim(front,normal+17,l*1.28,h*1.36,h*.55,43);
          } else if (name.startsWith('service') || name.startsWith('north-tank')) {
            const north=name.startsWith('north-tank');
            const [u,v,h]=north ? northTower : targets[base];
            const anchor=placeOf(field,source.home,[u,v]);
            const normal=field.bearing+90-60*Math.round(Math.atan2(u,v)*3/Math.PI);
            const front=destination(anchor,normal+180,.0106);
            if (name.endsWith('-top')) aim(front,normal-48,36,h+15,h+7.3,11);
            else if (name.endsWith('-roof')) aim(anchor,normal+117,32,h+79,h+8,19);
            else if (name.endsWith('-low')) aim(anchor,normal+31,125,6,h+4.5,8);
            else aim(anchor,normal+32,160,87,h*.65,14);
          } else if (name.startsWith('tower')) {
            const [u,v,h]=targets[base], pan=name==='tower-pan';
            aim(placeOf(field,source.home,[u,v]),pan?39.4:39,415,120,h*.65,pan?6:8);
          } else {
            const flight=name==='landing'?arrival:departure;
            const a=trafficAt(world,sim,t,base).find(a=>a.id===flight.id);
            if (name==='stow' || name==='tucked') aim(a,a.heading+172,69,a.agl-33,a.agl+1,10);
            else if (name==='fold') aim(a,a.heading+175,69,a.agl-25,a.agl+.6,7.8);
            else if (name==='front') aim(a,a.heading+191,102,2.1,2,10);
            else aim(a,field.bearing+90,205,a.agl+12,a.agl+2,name==='wide'?15:a.type==='KC130'?16:9);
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
  args:!offline && process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']});
async function inspect(base) {
  const page=await browser.newPage({viewport:{width:960,height:720}});
  const packets=new Map(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  if (offline) await page.route('**/*',r=>r.abort());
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
    // Seed 42, EO. These crops stay inside the backlit crown behind the
    // jet and the uninterrupted part of the cylinder below the roof.
    // The native and fallback walls must both be free of the striped
    // pattern. The backlit foliage has a renderer-specific exposure.
    if (base==='BAUTISTA' && (name==='tank' || (offline && name==='front'))) {
      const stats=await page.evaluate(([x,y,w,h])=>{
        const pixels=document.querySelector('canvas').getContext('2d').getImageData(x,y,w,h).data;
        let light=0,hot=0,edges=0;
        for (let j=0;j<h;j++) {
          let prev;
          for (let i=0;i<w;i++) {
            const k=4*(j*w+i);
            const l=(pixels[k]+2*pixels[k+1]+pixels[k+2])/4;
            if (l>130) hot++;
            if (i && Math.abs(l-prev)>17) edges++;
            prev=l;
            light+=l;
          }
        }
        return {mean:light/(w*h),glare:hot/(w*h),edges:edges/((w-1)*h)};
      },name==='front' ? [580,260,90,55] : [400,280,268,163]);
      console.log(base,name,'crop',stats);
      if (name==='front') assert(stats.mean>30 && stats.glare<.024,'backlit leaves lost their colour');
      else assert(stats.mean>100 && stats.mean<200 && stats.edges<.01,'tank wall missing or striped');
    }
    // The Basa plume passes directly over a tree at this time. A coverage
    // error leaves a bright disc over the tree and erases the gas either
    // side of it. Sample red excess along the same sightline in the CPU
    // reference renderer. Native lighting can have a different exposure.
    if (offline && base==='BASA' && name==='climb') {
      const [start,tree,trail,clear]=await page.evaluate(()=>{
        const {data,width}=document.querySelector('canvas').getContext('2d').getImageData(0,0,960,720);
        return [724,754,778,838].map(x=>{
          let light=0;
          for (let i=x;i<x+12;i++) {
            const mid=Math.round(411+.347*(i-706));
            for (let j=mid-10;j<=mid+10;j++) {
              const index=(j*width+i)*4;
              light+=Math.max(0,data[index]-data[index+1]);
            }
          }
          return light/(12*21);
        });
      });
      console.log(base,'plume',{start,tree,trail,clear});
      assert(start>20 && tree>20 && trail>.5*tree && tree<1.5*start && clear<8,
        'exhaust detached or clipped at the treeline');
    }
    // In these two seed-42 looks only water lies between the far shore
    // and the jet. Measure horizontal bands after removing the broad
    // sky gradient. Retain cross-track texture too, to reject flat grey.
    if(base==='BAUTISTA' && (name==='climb' || name==='wide')) {
      const stats=await page.evaluate(waterBands,name==='climb'?[30,186,890,95]:[80,266,750,48]);
      console.log(base,name,'bay',stats);
      assert(stats.bands<2.25 && stats.detail>1,'unresolved striping or blank water at '+name);
    }
    const data=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]);
    await writeFile(new URL(base+'-'+name+'.png',output),Buffer.from(data,'base64'));
  }
  async function hold(name,t) {
    const deadline=Date.now()+60000;
    let frame=await draw(name,t);
    if (offline) {
      await save(name);
      assert.deepEqual(errors,[]);
      assert.equal(packets.size,0);
      console.log(base,name,t,'offline');
      return;
    }
    while (!frame.settled && !errors.length && Date.now()<deadline) {
      await page.waitForTimeout(80);
      frame=await draw(name,t);
    }
    assert.deepEqual(errors,[]);
    const packet=packets.get(frame.seq);
    assert(frame.settled && packet?.objects.length,base+' missing native '+name);
    assert.equal(packet.time,t);
    assert(packet.depth && packet.mode==='EO');
    if (['glide','guides','reflector'].includes(name)) {
      const ids=await page.evaluate(key=>window.aidIds(key),name);
      for (const [part,id] of ids)
        assert(packet.objects.some(o=>o.id===id),base+' missing native '+part+' at '+name);
    }
    if (name.startsWith('hall')) {
      const ids=await page.evaluate(()=>window.hallIds());
      for (const id of ids)
        assert(packet.objects.some(o=>o.id===id),base+' missing native hall or door at '+name);
    }
    if (name.startsWith('service') || name.startsWith('north-tank')) {
      const id=await page.evaluate(north=>window.reservoirId(north),name.startsWith('north-tank'));
      assert.equal(packet.objects.filter(o=>o.id===id).length,1,base+' reservoir count at '+name);
    }
    if (name.startsWith('bogie')) {
      assert(packet.sites.some(key=>key.startsWith('air/VISIT-'+base+'-')),base+' missing visitor at '+name);
      assert(packet.objects.some(o=>o.curve),base+' missing runway at '+name);
    }
    if (name==='tread' || name==='trucks') {
      const id=await page.evaluate(n=>window.parkedId(n),name);
      assert(packet.objects.some(o=>o.id===id),base+' missing detailed parked aircraft at '+name);
    }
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
    if(!offline) assert.equal(moved.seq,null,base+' replayed a vehicle at its previous position');
    await save(name+'-moving');
    assert.equal((await hold(name,t)),seq,base+' lost the held frame on rewind');
  }
  try {
    if (base==='BASA') {
      await hold('glide',48);
      await hold('guides',57);
      await hold('reflector',78);
    }
    await advance('roll',24,.14);
    await hold('front',24);
    await hold('rotation',lift-.3);
    await hold('climb',lift+6);
    await hold('wide',lift+6);
    await hold('fold',lift+8);
    await hold('stow',lift+10.1);
    await hold('tucked',lift+11.01);
    await hold('landing',down-.35);
    await hold('tank',24);
    if(base==='ANDERSEN') await hold('tank2',24);
    await hold('tower',24);
    await hold('tower-pan',24);
    for (const name of ['service','service-top','service-low','service-roof']) await hold(name,24);
    // From the parked aircraft the second tank is behind a hangar.
    if (base==='ANDERSEN') for (const name of ['north-tank','north-tank-top','north-tank-roof']) await hold(name,24);
    for (const name of ['shade','shade-rear','shade-high','shade-row']) await hold(name,24);
    await hold('tread',24);
    await hold('trucks',24);
    for (const name of ['hall','hall-low','hall-door','hall-wing','hall-roof','hall-far']) await hold(name,24);
    await hold('hall-night',night);
    await hold('lamp',24);
    await hold('lamp-wide',24);
    await hold('lamp-night',night);
    await hold('bogie-roll',{ANDERSEN:3180.5,BASA:1889.7,BAUTISTA:926.2}[base]);
    await hold('bogie-down',{ANDERSEN:2536,BASA:1418,BAUTISTA:283}[base]);
    await hold('follow-lead',lift-.3);
    await hold('follow-next',lift+11);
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

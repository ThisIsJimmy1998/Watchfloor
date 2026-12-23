// Exercise the live camera without starting, advancing or saving a player watch.
import {waterBands} from './water-bands.mjs';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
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
const survey=!offline && existsSync(new URL('../../watchfloor/web/assets/geo/index.json',import.meta.url));
const bundle=withSurvey=>build({
  define:{__WATCHFLOOR_GEO__:String(withSurvey)},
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
    import {FIELDS,placeOf,toField} from './frontend/src/blue-bases.js';
    import {km,bearing,destination} from './frontend/src/geo.js';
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
      // The saved angles were measured on the rules map. Rotate the camera
      // through the same change in bearing as the surveyed runway.
      const turn=field.bearing-field.ruled.bearing;
      const fieldShots={
        localiser:{pitch:.07,fov:6.4}, 'localiser-close':{pitch:.07,fov:1.3},
        beacon:{yaw:234.62,pitch:.2,fov:2.6}, 'beacon-close':{yaw:234.62,pitch:.2,fov:1.3},
        glide:{yaw:258,fov:6.4}, guides:{fov:42}, reflector:{yaw:222.36,fov:1.3},
      };
      window.aidIds=async name=>{
        const group=new Group(), station=navigationAids(group,0);
        if(name.startsWith('localiser')) {
          station.localiser(draft(),0,0);
          // At the narrow crop the separate shelter is outside the image.
          group.remove(group.getObjectByName('navigation equipment shelter'));
        } else if(name.startsWith('beacon')) {
          station.beacon(draft(),0,0);
        } else {
          if(name!=='glide') station.radar(draft(),0,0);
          if(name!=='reflector') station.glide(draft(),0,0);
        }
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
          const gaze={pitch:.7,...fieldShots[name]};
          // The near array is only 333 m from the observer, so aim the tight crop at its actual centre.
          if (name.startsWith('localiser')) gaze.yaw=bearing(sightOf(world,sim,observer,t,opts).view.free,placeOf(field,observer.home,[-1480,0]));
          else if (name==='guides') {
            // Hold the original wide field with both stations inside its edges.
            const from=sightOf(world,sim,observer,t,opts).view.free;
            const angle=point=>bearing(from,placeOf(field,observer.home,point));
            gaze.yaw=(angle([-960,125])+angle([100,205]))/2;
          } else gaze.yaw+=turn;
          const held=sightOf(world,sim,observer,t,{...opts,gaze});
          if(held.flight.runway!=='21'||held.flight.phase!=='hold'||Math.abs(held.flight.heading-(343+turn))>1e-6)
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
          } else if (name==='van') aim(placeOf(field,source.home,toField(field.ruled,[883.91,-557.45])),39+turn,180,75,2,6);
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
          } else if (name==='tank' || name==='tank2' || name.startsWith('service') || name.startsWith('north-tank')) {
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
            aim(placeOf(field,source.home,[u,v]),(pan?39.4:39)+turn,415,120,h*.65,pan?6:8);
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
        const {nativeSample,nativeSettled,land}=sensor.stats();
        return {seq:nativeSample,settled:nativeSettled,land};
      };
      return {lift,down,night,transport,noseUp};
    };
  `}
});
// Mirror frontend/build.mjs when the survey files are absent. Both builds
// still use the real camera exchange on a native run.
const normal=await bundle(survey), withoutSurvey=survey ? await bundle(false) : normal;
const browser=await chromium.launch({executablePath:process.env.WATCHFLOOR_CHROME,
  args:!offline && process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']});
async function inspect(base, towersOnly=false) {
  const {outputFiles}=towersOnly ? withoutSurvey : normal;
  const coastalSurvey=survey && !towersOnly && base!=='BASA';
  const page=await browser.newPage({viewport:{width:960,height:720}});
  const packets=new Map(), errors=[];
  let checkTowers=false;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  if (offline) await page.route('**/*',r=>r.abort());
  page.on('request',r=>{
    if (!r.url().endsWith('/api/unreal/frame')) return;
    const packet=r.postDataJSON();
    // Surveyed fields hide off-road traffic by collapsing the instance.
    // Unreal drops depth for the entire frame if even one such pose is submitted.
    for (const {id,m} of packet.objects) {
      if ([0,4,8].some(i=>Math.hypot(m[i],m[i+1],m[i+2])<=1e-6)) {
        errors.push(base+' collapsed native pose '+id+' at '+packet.time);
        break;
      }
    }
    if (checkTowers && packet.objects.some(o=>hiddenTowers.includes(o.id)))
      errors.push(base+' ghost reservoir in surveyed packet '+packet.seq);
    packets.set(packet.seq,packet);
  });
  await page.route(url.href,r=>r.fulfill({contentType:'text/html',body:'<canvas width="960" height="720"></canvas>'}));
  await page.goto(url.href);
  await page.addScriptTag({content:outputFiles[0].text});
  const {lift,down,night,transport,noseUp}=await page.evaluate(id=>window.inspectField(id),base);
  const hiddenTowers=coastalSurvey ? await page.evaluate(async north=>[
    await window.reservoirId(false), ...(north ? [await window.reservoirId(true)] : [])
  ],base==='ANDERSEN') : [];
  const draw=(name,t)=>page.evaluate(a=>window.draw(...a),[name,t]);
  async function save(name) {
    const data=await page.evaluate(()=>document.querySelector('canvas').toDataURL().split(',')[1]);
    await writeFile(new URL(base+'-'+name+'.png',output),Buffer.from(data,'base64'));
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
      // Include both sides of the curved wall. At the updated bearing
      // the narrow centre sample falls entirely in shadow. Stop before the ladder.
      },name==='front' ? [580,260,90,55] : [236,280,432,163]);
      console.log(base,name,'crop',stats);
      if (name==='front') assert(stats.mean>30 && stats.glare<.024,'backlit leaves lost their colour');
      else assert(stats.mean>100 && stats.mean<200 && stats.edges<.01,'tank wall missing or striped');
    }
    if (offline && base==='BASA' && name==='glide') {
      // Compare coherent stripes with crosswise detail on the infield
      // between runway and pad. Use a ratio to allow for exposure.
      const {bands,detail}=await page.evaluate(waterBands,[32,580,896,26]);
      assert(detail>1 && bands<.125*detail,'striped or empty grass under the glide slope');
      // To the right of the mast, the near ridge used to form a blue
      // shelf against the farther hill. Compare the two lit slopes.
      const ratio=await page.evaluate(()=>{
        const {data,width,height}=document.querySelector('canvas').getContext('2d').getImageData(900,250,50,15);
        let above=0, below=0;
        for (let i=0;i<width;i++) {
          above+=data[i*4+1];
          below+=data[((height-1)*width+i)*4+1];
        }
        return below/above;
      });
      console.log(base,name,{bands,detail,ratio});
      assert(ratio>.83 && ratio<1.15,'abrupt brightness step across the foothills');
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
    if (coastalSurvey && base==='ANDERSEN' && name==='wide') {
      // Seed 42, 6 s after lift. Two patches of open sea on either side
      // of the jet used to contain palms from the old plateau.
      const foliage=await page.evaluate(()=>{
        const ctx=document.querySelector('canvas').getContext('2d');
        return [[0,275],[670,280]].map(([x,w])=>{
          const {data}=ctx.getImageData(x,293,w,91);
          let dark=0;
          for (let i=0;i<data.length;i+=4)
            if (data[i+1]<115 && data[i+2]-data[i+1]<14) dark++;
          return dark/(w*91);
        });
      });
      console.log(base,name,'offshore foliage',foliage);
      assert(foliage.every(ratio=>ratio<.002),'tree crowns suspended over the ocean');
    }
    // In these two seed-42 looks only water lies between the far shore
    // and the jet. Measure horizontal bands after removing the broad
    // sky gradient. Retain cross-track texture too, to reject flat grey.
    if(base==='BAUTISTA' && (name==='climb' || name==='wide')) {
      const stats=await page.evaluate(waterBands,name==='climb'?[30,186,890,95]:[80,266,750,48]);
      console.log(base,name,'bay',stats);
      assert(stats.bands<2.25 && stats.detail>1,'unresolved striping or blank water at '+name);
    }
  }
  // The native sample may arrive before terrain tiles, buildings or trees.
  // Plant plots outside a narrow crop can wait indefinitely for fine tiles.
  // Drain the tile and building queues, then require the full stats (including
  // planting) to agree on two consecutive draws of the held view.
  async function ready(name,t,native=true) {
    const deadline=Date.now()+60000;
    let previous,frame;
    do {
      frame=await draw(name,t);
      assert.deepEqual(errors,[]);
      const {land}=frame;
      const complete=!survey || towersOnly || (land.state==='open' && land.tilePending===0);
      const key=complete ? JSON.stringify(land) : null;
      if ((!native || frame.settled) && key && (key===previous || !survey || towersOnly)) return frame;
      previous=key;
      await page.waitForTimeout(80);
    } while (Date.now()<deadline);
    assert.fail(base+' '+name+' did not settle '+JSON.stringify(frame));
  }
  async function hold(name,t) {
    const frame=await ready(name,t,!offline);
    if (offline) {
      await save(name);
      assert.deepEqual(errors,[]);
      assert.equal(packets.size,0);
      console.log(base,name,t,'offline');
      return;
    }
    assert.deepEqual(errors,[]);
    const packet=packets.get(frame.seq);
    assert(frame.settled && packet?.objects.length,base+' missing native '+name);
    assert.equal(packet.time,t);
    assert(packet.depth && packet.mode==='EO');
    if (coastalSurvey && frame.land.tiles) {
      assert(!packet.objects.some(o=>hiddenTowers.includes(o.id)),base+' off-field reservoir in surveyed '+name);
    }
    if (towersOnly) assert.equal(frame.land.tiles,0,'tower inspection must use the no-survey build');
    const fixture = name.startsWith('localiser') || name.startsWith('beacon');
    if (fixture || ['glide','guides','reflector'].includes(name)) {
      const ids=await page.evaluate(key=>window.aidIds(key),name);
      if (fixture) assert.equal(ids.length,1);
      for (const [part,id] of ids) {
        const count=packet.objects.filter(o=>o.id===id).length;
        assert(fixture ? count===1 : count>0,base+' native '+part+' count '+count+' at '+name);
      }
    }
    if (name.startsWith('hall')) {
      const ids=await page.evaluate(()=>window.hallIds());
      for (const id of ids)
        assert(packet.objects.some(o=>o.id===id),base+' missing native hall or door at '+name);
    }
    if (name==='tank' || name==='tank2' || name.startsWith('service') || name.startsWith('north-tank')) {
      const id=await page.evaluate(north=>window.reservoirId(north),name==='tank2' || name.startsWith('north-tank'));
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
  async function towers() {
    await hold('tank',24);
    if(base==='ANDERSEN') await hold('tank2',24);
    await hold('tower',24);
    await hold('tower-pan',24);
    for (const name of ['service','service-top','service-low','service-roof']) await hold(name,24);
    // From the parked aircraft the second tank is behind a hangar.
    if (base==='ANDERSEN') for (const name of ['north-tank','north-tank-top','north-tank-roof']) await hold(name,24);
  }
  try {
    if (towersOnly) return await towers();
    if (base==='BASA') {
      await hold('glide',48);
      await hold('guides',57);
      await hold('reflector',78);
      for (const name of ['localiser','localiser-close','beacon','beacon-close']) await hold(name,57);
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
    if (coastalSurvey) {
      // In the surveyed scene these sites are outside the field boundary.
      // Aim at the original tanks to catch any native copy left behind.
      for (const name of base==='ANDERSEN' ? ['tank','tank2'] : ['tank']) {
        checkTowers=true;
        const frame=await ready(name,24,false);
        assert(frame.land.tiles>0,base+' missing survey at '+name);
      }
    } else await towers();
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
  for (const base of ['BASA','BAUTISTA','ANDERSEN']) {
    await inspect(base);
    if (survey && base!=='BASA') await inspect(base,true);
  }
} finally { await browser.close(); }

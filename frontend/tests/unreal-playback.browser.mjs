// Run with a local seed-42 watch and its Unreal camera. Use a fresh
// browser context per platform so each replay has its own watch history.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {passEffects,satelliteStatus,simulate} from '../src/game.js';
import {accessList,isSatellite} from '../src/sensors.js';

const url=new URL(process.env.WATCHFLOOR_URL || 'http://127.0.0.1:8876/');
assert(['localhost','127.0.0.1'].includes(url.hostname) && url.protocol==='http:');
url.searchParams.set('unreal','1');
const browser=await chromium.launch({
  executablePath:process.env.WATCHFLOOR_CHROME,
  args:process.env.WATCHFLOOR_GPU ? ['--enable-gpu','--use-angle=metal'] : ['--enable-unsafe-swiftshader']
});

async function follow(asset, pir, mode) {
  const page=await browser.newPage({viewport:{width:1366,height:820}});
  const errors=[], requests=new Map();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (!r.url().endsWith('/api/unreal/frame')) return;
    const {seq,time,orbital,camera,projection,mode,objects,ocean}=r.postDataJSON();
    requests.set(seq,{time,orbital,camera,projection,mode,ocean,
      shore:objects.filter(o=>o.id.startsWith('riprap_')).length,
      trees:objects.filter(o=>o.crown).length});
  });
  try {
    const loaded=page.waitForResponse(r=>r.url().endsWith('/api/world'));
    await page.goto(url.href);
    const world=await (await loaded).json();
    assert.equal(world.seed,42,'Playback test needs the original seed 42');
    await page.waitForFunction(()=>window.CA?.test?.skip);
    // The ephemeris is refreshed independently of the seed. Find a live
    // access with room for the entire 30-second rewind, just as the player can.
    const orbital=asset===null;
    let peak;
    if (orbital) {
      const sim=simulate(world,{}), subject=sim.pirs.find(p=>p.id===pir);
      for (const pass of accessList(world,subject,600,subject.deadline-600)) {
        const sat=world.satellites.find(s=>s.id===pass.sat);
        if (!sat || !isSatellite(sat) || !sat.national || pass.dark || pass.mode!==mode ||
            pass.end<=pass.tca+30 || satelliteStatus(world,sim,sat,pass.tca).down ||
            passEffects(world,sim,sat,subject,pass).dazzle) continue;
        asset=sat.id;
        peak=pass.tca;
        break;
      }
      assert(asset,'No eligible orbital '+mode+' pass for '+pir);
    }
    const log=await page.evaluate(({asset,pir,orbital})=>{
      const a=window.CA.test;
      a.skip(); a.pause(); a.hold({passes:'off',events:false}); a.setRate(1);
      if (!orbital) {
        a.seek(600);
        const g=a.game();
        g.nextId('ORD');
        const order=g.order(asset,pir,asset==='MQ9-1'?'close':'standoff',600);
        if (!order.ok) throw Error(order.why);
      }
      return a.game().log;
    },{asset,pir,orbital});
    // Use actual on-station events for the two aircraft.
    const t=orbital ? peak : simulate(world,log).events.find(e=>e.kind==='on_station' && e.asset===asset)?.t+246;
    assert(Number.isFinite(t),'Missing aircraft arrival');
    await page.evaluate(({asset,pir,t})=>{
      const a=window.CA.test;
      // A new session can only open at the latest time. Rewind inside
      // that session and leave the normal replay shutter lock in place.
      a.seek(t+30); a.openCamera(asset,pir); a.seek(t);
    },{asset,pir,t});
    await page.waitForFunction(()=>window.CA.test.sensor()?.stats().nativeSettled,null,{timeout:60000});
    assert(await page.locator('.wf-camera [data-action=shutter]').isDisabled(),'Replay shutter unlocked');
    const start=await page.evaluate(()=>{
      const a=window.CA.test, id=a.sensor().stats().nativeSample;
      a.play();
      return id;
    });
    const seen=new Set();
    const deadline=Date.now()+12000;
    while (Date.now()<deadline && seen.size<10) {
      const {id,running}=await page.evaluate(()=>{
        const a=window.CA.test;
        return {id:a.sensor()?.stats().nativeSample,running:a.state().playing};
      });
      if (running && id && id!==start) seen.add(id);
      await page.waitForTimeout(50);
    }
    await page.evaluate(()=>window.CA.test.pause());
    const frames=[...seen].map(id=>requests.get(id));
    console.log(asset,mode,'displayed replay samples at',frames.map(f=>f?.time));
    assert(frames.length>=2,'Expected multiple Unreal samples during playback for '+asset);
    assert(frames.every(f=>f.orbital===orbital && f.mode===mode && f.time>=t && f.time<t+30));
    assert(frames.at(-1).time>frames[0].time,'Watch time did not advance');
    if (pir==='PIR-3') {
      const counts=frames.map(f=>f.shore);
      console.log(asset,'revetments per sample',counts);
      assert(counts.every(n=>n>0 && n<=80),'Missing Fiery Cross stone during playback');
      // Use the real camera control to resolve individual crowns without
      // leaving replay, advancing the watch or unlocking a new exposure.
      const held=await page.evaluate(()=>window.CA.test.sensor().stats().nativeSample);
      for (let i=0; i<3; ++i) await page.keyboard.press('+');
      await page.waitForFunction(previous=>{
        const state=window.CA.test.sensor()?.stats();
        return state?.nativeSettled && state.nativeSample!==previous;
      },held,{timeout:30000});
      const seq=await page.evaluate(()=>window.CA.test.sensor().stats().nativeSample);
      const zoom=requests.get(seq);
      console.log(asset,'native tree count after zoom',zoom?.trees);
      assert(zoom?.trees>0 && zoom.trees<=64 && zoom.orbital===orbital);
      assert(await page.locator('.wf-camera [data-action=shutter]').isDisabled(),'Zoom unlocked replay shutter');
    }
    // Orbital EO uses a fixed overhead camera with time-varying shear.
    // Aircraft EO moves the camera itself. SAR keeps its plan view.
    if (mode==='EO') {
      // The moving lens and the waves must represent the same watch
      // time, including the shear-only updates in satellite playback.
      for (const {ocean,time} of frames) {
        assert(ocean?.length===30 && ocean.every(Number.isFinite));
        assert(Math.abs(ocean[13]-(time*.001)%256)<1e-9,'Wave clock drift during replay');
      }
      assert.notEqual(frames.at(-1).ocean[17],frames[0].ocean[17],'Swell stalled during replay');
      console.log(asset,'synchronized sea samples',frames.length);
      const field=orbital?'projection':'camera';
      assert.notDeepEqual(frames.at(-1)[field],frames[0][field],field+' did not move');
    } else assert(frames.every(f=>f.ocean===undefined),'Optical sea leaked into radar');
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
}

try {
  await follow(null,'PIR-3','EO');
  await follow('MQ9-1','PIR-3','EO');
  await follow('RQ4-1','PIR-2','SAR');
} finally { await browser.close(); }

// Exercise the actual cooked script, independently of its source modules. Verify those
// unchanged dependencies against 4242bba and compare the changed grading path to native source.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import * as rules from '../src/game.js';
import {positionAt} from '../src/timeline.js';
import {passesFor,modeOptions} from '../src/sensors.js';
import {feedAccess} from '../src/feed-access.js';
import {sunElevation} from '../src/geo.js';
import {toLocal,toGeo} from '../src/world-frame.js';
import {cloudFraction} from '../src/weather-field.js';
import {truthAt} from '../src/tracks.js';
import {assess} from '../src/scoring.js';
import {fileReport} from '../src/reporting.js';
import {layout} from '../scenes.js';

const legacy = file => execFileSync('git',['show','4242bba:frontend/'+file],{cwd:new URL('../',import.meta.url),maxBuffer:8e6});
const world = JSON.parse(legacy('tests/fixtures/world-42.json'));
const context = {};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js', import.meta.url),'utf8'),context);
function ask(op,params={}) {
  const res=JSON.parse(context.watchRequest(JSON.stringify({op,...params})));
  assert.equal(res.ok,true,res.why);
  return res;
}
const action=(name,...args)=>ask('action',{action:name,args}).result;
const clean=x=>JSON.parse(JSON.stringify(x));

test('unchanged simulation, sensors and tasking dependencies match 4242bba',()=>{
  const verified=new Set();
  const revised=new Set(['game.js','scoring.js','reporting.js','worksheets.js','red-commander.js','agent-cells.js',
    'tracks.js','red-patrols.js','red-sky.js','red-watch.js','red-command.js','maritime-routes.js','white-cases.js']);
  function verify(file) {
    if (verified.has(file)) return;
    verified.add(file);
    const src=readFileSync(new URL('../src/'+file,import.meta.url));
    if (!revised.has(file)) assert.ok(legacy('src/'+file).equals(src),file);
    for(const m of src.toString().matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)) verify(m[1]);
  }
  for(const file of ['game.js','scoring.js','reporting.js']) verify(file);
  assert.equal(verified.size,33);
  for (const file of revised) assert.ok(verified.has(file), file);
});

test('full watch, launch window, orbital passes, aircraft states, crew, events, scoring and save replay',()=>{
  rules.forgetGames();
  const old=rules.openGame(world,null), a=world.assets[0], p=rules.targetsAt(old.sim,0)[0];
  const initial=ask('open',{world,plan:true});
  const notice=world.duration-world.meta.decision_notice_hours*3600;
  for(const op of ['read','events']) {
    const row=ask(op,{t:notice}).events.find(e=>e.kind==='inject' && e.t===notice);
    assert.equal(row.title,'J2 · Reporting status');
  }
  assert.deepEqual(initial.plan[a.id],clean(rules.taskingOptions(world,old.sim,a,p,0)));
  const args=[a.id,p.id,'close',0,{search:true}];
  assert.deepEqual(action('order',...args),old.order(...args));
  const lift=ask('read',{t:140}).aircraft[0].flight.lift;
  assert.equal(ask('read',{t:lift+59.99}).camera.state,'airfield');
  assert.equal(ask('read',{t:lift+60}).camera.state,'transit');
  for(const t of [0,60,140,1800,7100,9000,24000,45678,86400]) {
    const row=ask('read',{t});
    assert.ok(JSON.stringify(row).length<80000);
    for(const plane of row.aircraft) {
      const expected=clean(rules.aircraftAt(old.sim,plane.id,t));
      for(const key of Object.keys(expected)) assert.deepEqual(plane[key],expected[key]);
      assert.deepEqual(plane.crew,clean(rules.crewAt(old.sim,plane.id,t)));
    }
    for(const s of world.satellites) {
      const at=positionAt(s.route,t), actual=row.satellites.find(x=>x.id===s.id);
      for(const k of ['lat','lon','alt']) assert.equal(actual[k],at[k]);
      const passes=passesFor(world,s,rules.pirAt(old.sim,p.id,t)).filter(x=>x.end>=t);
      assert.deepEqual(row.passes.filter(x=>x.asset===s.id).map(x=>[x.start,x.peak,x.end]),passes.map(x=>[x.start,x.tca,x.end]));
    }
    assert.equal(row.score,assess(world,old,t).score);
    assert.deepEqual(row.events.map(e=>e.id),old.sim.events.filter(e=>e.t<=t).slice(-12).reverse().map(e=>e.id));
  }
  const save=ask('save').save;
  assert.deepEqual(save,old.log);
  const before=ask('read',{t:9000});
  const restored=ask('open',{world,save,t:9000});
  assert.deepEqual(restored.aircraft,before.aircraft);
  assert.deepEqual(restored.events,before.events);
});

test('exposure, original worksheet, draft validation, transmission, assessment and restore',()=>{
  rules.forgetGames();
  const old=rules.openGame(world,null), t=3484, pir='PIR-3';
  const initial=ask('open',{world,t,pir,asset:'LEGION-4',mode:'EO'});
  assert.equal(initial.camera.objects.length,2);
  const shot=action('capture','LEGION-4',pir,'EO',t);
  assert.equal(shot.visible,1);
  assert.equal(shot.id,old.nextId('IMG'));
  old.addShot({...shot});
  const sheet=ask('worksheet',{shot:shot.id,t});
  assert.ok(sheet.keys.length>0);
  const draft={pir,action:'DISSEMINATE',reading:'CONFIRMED',certainty:'CONFIRMED',channel:'PRIMARY',cites:[shot.id],limits:[],comment:'Two arrays are visible on separate pads.'};
  assert.ok(ask('draft',{draft,t}).problems.length);
  const finding={t,note:'Visible at both sites.',answers:sheet.observables.map(({id,prompt,options})=>({id,prompt,answer:options[0]}))};
  action('updateShot',shot.id,{finding});
  old.updateShot(shot.id,{finding});
  const preview=ask('draft',{draft,t});
  assert.deepEqual(preview.problems,[]);
  const sent=action('fileReport',draft,t);
  assert.deepEqual(sent,clean(fileReport(world,old,draft,t)));
  assert.equal(sent.report.text,preview.text);
  assert.deepEqual(ask('save').save,clean(old.log));
  ask('open',{world,save:old.log,t});
  assert.deepEqual(ask('assess',{t}),{ok:true,...clean(assess(world,old,t))});
  assert.equal(ask('shot',{shot:shot.id,t}).camera.objects.length,2);
});

test('all target variants have finite evidence anchors',()=>{
  for(const key of 'AMPHIB SORTIE SUBS RADARS FIGHTERS COMBATANTS BARRIER MILITIA SAG DREDGE'.split(' '))
    for(const variant of ['true','benign','different']) for(const ccd of [false,true]) {
      const {objects,evidence}=layout(world,{key,variant},0,ccd);
      assert.ok(evidence.length);
      for (const row of [...objects,...evidence]) assert.ok(Number.isFinite(row.x)&&Number.isFinite(row.z),key);
    }
});

test('automatic aircraft range handoff, manual mode fallback, and shutter consistency',()=>{
  const asset='MQ9-1', pir='PIR-1', params=[asset,pir,'close',0,{search:true}];
  rules.forgetGames();
  const old=rules.openGame(world,null), aircraft=world.assets.find(a=>a.id===asset);
  old.order(...params);
  ask('open',{world});
  action('order',...params);
  for (const [t,mode] of [[6360,'SAR'],[6600,'EO']]) {
    const access=feedAccess(world,old.sim,aircraft,t,pir);
    const target=rules.pirAt(old.sim,access.pir,t);
    const c=ask('read',{asset,pir,t}).camera;
    assert.ok(c.ok);
    assert.equal(c.mode,mode);
    assert.equal(c.mode,access.mode);
    assert.deepEqual(c.sensors,clean(modeOptions(world,aircraft,access.at,access.at.profile,
      {...target,isar_target:target.isar_identifies},t)));
    assert.equal(c.previewGsd,c.gsd);
    if(mode==='SAR') assert.equal(c.deck,null);
    else assert.ok(c.deck && Number.isFinite(c.deck.threshold));
  }
  const t=6360;
  assert.equal(ask('read',{asset,pir,t,mode:'EO'}).camera.mode,'SAR');
  assert.equal(ask('read',{asset,pir,t:6800,mode:'IR'}).camera.mode,'IR');
  const stale=JSON.parse(context.watchRequest(JSON.stringify({op:'action',action:'capture',args:[asset,pir,'EO',t]})));
  assert.equal(stale.ok,false);
  assert.equal(ask('save').save.shots.length,0);
  assert.equal(action('capture',asset,pir,'SAR',t).mode,'SAR');
});

test('a moving-part fix updates the cue but preserves the original exposure and parent report',()=>{
  rules.forgetGames();
  const old=rules.openGame(world,null), t=3538, pir='PIR-2b', asset='LEGION-4';
  const p=rules.pirAt(old.sim,pir,t), ref=rules.estimateAt(old.sim,pir,t);
  const c=ask('open',{world,pir,asset,t}).camera;
  assert.equal(c.moving,true);
  assert.deepEqual(c.ref,{lat:ref.lat,lon:ref.lon});
  const offset=toLocal(c.ref,truthAt(world,p,t));
  assert.ok(Math.hypot(c.dx-offset.x,c.dz-offset.z)<1e-6);
  const image=action('capture',asset,pir,c.mode,t);
  assert.equal(image.pir,pir);
  const frozen=ask('shot',{shot:image.id,t}).camera;
  const fix=action('markFix',image.id,toGeo(c.ref,600,-800),3540);
  assert.equal(fix.fix.pir,pir);
  assert.equal(ask('fixes',{pir,t:3539}).fixes.length,0);
  assert.equal(ask('fixes',{pir,t:3540}).fixes.length,1);
  assert.deepEqual(ask('shot',{shot:image.id,t:3541}).camera,frozen);
  const sheet=ask('worksheet',{shot:image.id,t:3541});
  assert.ok(sheet.observables.some(o=>o.id==='course'));
  const answers=sheet.observables.map(({id,prompt,options})=>({id,prompt,answer:options[0]}));
  const finding={answers,t:3541};
  action('updateShot',image.id,{finding});
  const draft={pir,action:'QUALIFY',reading:'CONSISTENT',certainty:'PROBABLE',channel:'PRIMARY',cites:[image.id],
    limits:['single'],comment:'A single pass is available.'};
  const preview=ask('draft',{draft,t:3541});
  assert.equal(preview.pir,p.of);
  const sent=action('fileReport',draft,3541);
  assert.equal(sent.report.pir,p.of);
  assert.equal(sent.report.text,preview.text);
  assert.deepEqual(sent.report.cites,[image.id]);
  action('clearFix',image.id,3542);
  assert.equal(ask('fixes',{pir,t:3542}).fixes.length,0);
  assert.deepEqual(ask('shot',{shot:image.id,t:3542}).camera,{...frozen,finding});
});

test('solar geometry, steered weather, commercial preview degradation and delivery restrictions',()=>{
  const asset='PNEO-4', t=9833, pir='PIR-3', pan={x:170,z:-90};
  ask('open',{world});
  const commercial=action('capture','ICEYE-X49',pir,'SAR',8690);
  const c=ask('read',{t,asset,pir,pan}).camera;
  assert.ok(c.ok && c.commercial);
  assert.equal(c.previewGsd,Math.max(2.6,5*c.gsd));
  assert.ok(Math.abs(c.solar.elevation-sunElevation(c.lat,c.lon,Date.parse(world.epoch)+1000*t))<1e-9);
  assert.ok(Math.abs(c.cloud-cloudFraction(world.weather,c.lat,c.lon,t/3600))<1e-9);
  assert.ok(Math.hypot(c.panX-pan.x,c.panZ-pan.z)<.001);
  const shot=action('capture',asset,pir,c.mode,t,{pan});
  assert.equal(shot.gsd,c.gsd);
  assert.equal(shot.cloud,c.cloud);
  assert.equal(shot.bumped,true);
  assert.equal(shot.visible,0);
  const reject=(id,when)=>JSON.parse(context.watchRequest(JSON.stringify({op:'action',action:'updateShot',
    args:[id,{finding:{t:when,answers:[]}}]})));
  assert.equal(reject(shot.id,world.duration).ok,false);
  assert.ok(!commercial.bumped && commercial.availableAt>commercial.t);
  assert.equal(reject(commercial.id,commercial.availableAt-.001).ok,false);
  assert.equal(ask('worksheet',{shot:commercial.id,t:commercial.availableAt}).shot.id,commercial.id);
  assert.ok(ask('save').save.shots.every(row=>!row.finding));
});

test('airfield navigation optics use local light and weather and never become a collection sensor',()=>{
  const asset='MQ9-1', t=43200;
  const day=ask('open',{world,asset});
  assert.equal(day.camera.mode,'EO');
  const night=ask('read',{asset,t});
  const flight=night.aircraft.find(a=>a.id===asset).flight;
  assert.equal(night.camera.state,'airfield');
  assert.equal(night.camera.mode,'IR');
  assert.equal(night.camera.fieldWeather,cloudFraction(world.weather,flight.lat,flight.lon,t/3600));
  assert.ok(night.camera.sun<-6);
  assert.equal(night.camera.sensors.find(s=>s.mode==='SAR').ok,false);
  assert.equal(ask('read',{asset,t,mode:'EO'}).camera.mode,'EO');
  const navigation=ask('read',{asset:'RQ180-1',mode:'SAR',t}).camera;
  assert.ok(navigation.live && !navigation.ok && navigation.mode==='EO');
  const denied=JSON.parse(context.watchRequest(JSON.stringify({op:'action',action:'capture',args:[asset,'PIR-3','IR',t]})));
  assert.equal(denied.ok,false);
  assert.equal(ask('save').save.shots.length,0);
});

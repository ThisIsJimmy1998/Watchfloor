// Replay the desktop exploitation panel's facts at delivery and on reopening.
// Run from a checkout with the original game history and a fresh watch.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import * as sensors from '../src/sensors.js';
import {dtg,pct} from '../src/geo.js';
import '../bridge.js';

const root=new URL('../../../',import.meta.url);
const original=path=>execFileSync('git',['show','98f2c95:frontend/'+path],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(original('tests/fixtures/world-42.json'));
const exploit=original('src/exploit.js');
const start=exploit.indexOf('function imageDescription(');
assert.ok(start>=0);
const describe=runInNewContext(exploit.slice(start,exploit.indexOf('\n}',start)+2)+'\nimageDescription',{...sensors,dtg,pct});
const bundle={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),bundle);
function ask(op,fields={},ok=true) {
  const req=JSON.stringify({op,...fields});
  const result=JSON.parse(bundle.watchRequest(req));
  assert.deepEqual(JSON.parse(globalThis.watchRequest(req)),result,op+' differs from bundled code');
  assert.equal(result.ok,ok,result.why||op);
  return result;
}
const act=(action,...args)=>ask('action',{action,args}).result;
const saved=()=>ask('save').save;
function check(record,t=record.availableAt) {
  const req={shot:record.id,t}, plain=ask('worksheet',req);
  const {imageData:d,...sheet}=ask('worksheet',{...req,imageData:true});
  assert.deepEqual(sheet,plain);
  const s=plain.shot;
  const pir=world.pirs.find(p=>p.id===s.pir||p.parts?.moving.target===s.pir);
  const part=pir.parts && (pir.id===s.pir?pir.parts.fixed:pir.parts.moving);
  assert.equal(d.aimed,part?.name||'');
  assert.equal(d.required,sensors.TIER_TEXT[pir.min_res]);
  const expected=Object.fromEntries(describe(world,world,s).facts);
  const facts={[s.mode]:d.sensor,GSD:d.gsd+' · '+d.tier,NIIRS:d.niirs,Elevation:d.elevation,
    Azimuth:d.azimuth,Slant:d.slant,Cloud:d.cloud,...(d.sun?{Sun:d.sun}:{}),...(d.track?{'Track up':d.track}:{})};
  assert.deepEqual(facts,expected);
  // Nothing about hidden variants, truth, observable answers or grading.
  assert.deepEqual(Object.keys(d).sort(),['sensor','tier','gsd','niirs','required','aimed','elevation',
    'azimuth','slant','cloud',...(sensors.isRadar(s.mode)?[]:['sun']),...(s.radarTrack==null?[]:['track'])].sort());
  return d;
}

test('both halves of a requirement keep their exposure data through delayed release, comparison and reload',()=>{
  ask('open',{world});
  const eo=act('capture','LEGION-4','PIR-3','EO',3484);
  const moving=act('capture','LEGION-4','PIR-2b','EO',3538);
  const pier=act('capture','ICEYE-X49','PIR-2','SAR',8552);
  const sea=act('capture','ICEYE-X49','PIR-2b','SAR',8563);
  assert.equal(check(eo).required,'very high');
  assert.equal(check(moving).aimed,'to seaward');
  for(const order of [pier,sea]) {
    const denied=ask('worksheet',{shot:order.id,imageData:true,t:order.availableAt-.001},false);
    assert.equal(denied.imageData,undefined);
    assert.match(denied.why,/not been delivered/);
    const facts=check(order);
    assert.equal(facts.cloud,'not a factor');
    assert.equal(facts.aimed,order===pier?'the harbour':'to seaward');
  }
  const log=saved(),t=sea.availableAt+1;
  const score=ask('assess',{t});
  const shots=[eo,moving,pier,sea],facts=shots.map(s=>check(s,t));
  assert.deepEqual(saved(),log);
  ask('open',{world,save:log,t});
  assert.deepEqual(shots.map(s=>check(s,t)),facts);
  assert.deepEqual(ask('assess',{t}),score);
  assert.deepEqual(saved(),log);
});

test('new airborne radar images use the optical sight and old track-up images keep their metadata',()=>{
  for(const [asset,mode,t,track] of [['MQ9-1','SAR',6360,6],['MQ9-1','IR',6800],['MQ4C-1','ISAR',3600,225]]) {
    ask('open',{world});
    act('order',asset,'PIR-1','close',0,{search:true});
    const shot=act('capture',asset,'PIR-1',mode,t);
    assert.equal(shot.mode,mode);
    const d=check(shot);
    assert.equal(d.track,undefined);
    if(sensors.isRadar(mode)) {
      assert.equal(shot.projection,'oblique');
      assert.equal(d.cloud,'not a factor');
    }
    else assert.match(d.cloud,/^\d+%$/);
    assert.deepEqual(check(shot,t+300),d);
    if(track!=null) {
      const save=saved();
      delete save.shots[0].projection;
      save.shots[0].radarTrack=track;
      ask('open',{world,save,t});
      assert.equal(check(shot).track,String(track).padStart(3,'0')+'°');
      assert.equal(ask('shot',{shot:shot.id,t}).camera.radarTrack,track);
      assert.deepEqual(saved(),save);
    }
  }
});

test('comparing two parts and different sensors never replaces the evidence or its finding',()=>{
  ask('open',{world});
  const a=act('capture','LEGION-4','PIR-2b','EO',3538);
  const b=act('capture','LEGION-4','PIR-2','EO',3549);
  const c=act('capture','ICEYE-X49','PIR-2','SAR',8552);
  const note='Comparison remains read-only.';
  const answers=ask('worksheet',{shot:a.id,t:a.t}).observables.map(({id,prompt,options})=>({id,prompt,answer:options[0]}));
  act('updateShot',a.id,{finding:{t:8553,note,answers,measured:2}});
  assert.equal(ask('worksheet',{shot:c.id,t:c.availableAt-.001,imageData:true},false).imageData,undefined);
  const t=c.availableAt, savedA=ask('worksheet',{shot:a.id,t,imageData:true});
  const log=saved(),score=ask('assess',{t});
  assert.equal(savedA.finding.note,note);
  assert.equal(savedA.imageData.aimed,'to seaward');
  for(const image of [b,c,b,a]) {
    const facts=check(image,t);
    assert.equal(facts.aimed,image===a?'to seaward':'the harbour');
    assert.equal(facts.sensor,image===c?'Synthetic aperture radar':'Electro-optical');
    assert.deepEqual(ask('worksheet',{shot:a.id,t,imageData:true}),savedA);
  }
  assert.deepEqual(saved(),log);
  assert.deepEqual(ask('assess',{t}),score);
});

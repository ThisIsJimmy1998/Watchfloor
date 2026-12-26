// node Tests/light.mjs runs the checked-in world-42 fixture against the player bundle.
// --generated uses the seed 42 exercise produced by Tests/check.sh.
// --three additionally compares every evidence sample with 4242bba's renderer.
// The optional reference needs Three r182 in Node's resolution path or
// THREE_MODULE set to an installed three.cjs. Nothing is downloaded or installed.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {frameFor,toLocal,METRES_PER_DEGREE} from '../Rules/Engine/src/world-frame.js';
import {truthAt} from '../Rules/Engine/src/tracks.js';
import {cloudFraction} from '../Rules/Engine/src/weather-field.js';
import {openGame,satelliteStatus} from '../Rules/Engine/src/game.js';
import {sightOf} from '../Rules/Engine/src/sensor-aim.js';
import {passesFor,isSatellite,isRadar} from '../Rules/Engine/src/sensors.js';
import {evidenceShown} from '../Rules/Engine/src/evidence.js';
import {layout} from '../Rules/Engine/scenes.js';

const root=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');
const git=path=>execFileSync('git',['show','4242bba:frontend/'+path],{encoding:'utf8',cwd:root,maxBuffer:8e6});
const legacy=file=>git('src/'+file+'.js');
const flags=new Set(process.argv.slice(2));
for(const flag of flags)assert.ok(['--generated','--three'].includes(flag),flag);
for(const file of ['game','sensors','weather-field','tracks','scoring','timeline','geo','blue-flight']) {
  assert.ok(read('Rules/Engine/src/'+file+'.js')===legacy(file),file);
}
const aim=read('Rules/Engine/src/sensor-aim.js');
for(const file of [aim,legacy('sensor-aim')])assert.ok(file.includes('export function sightOf'));
const split=txt=>[txt.slice(txt.indexOf('export const AIM'),txt.indexOf('export function viewOfShot')),txt.slice(txt.indexOf('export function exposureOf'))];
assert.deepEqual(split(aim),split(legacy('sensor-aim')));
// Evaluate only the original lens matrices, weather field and evidence
// probes. Build no browser scene or renderer. Pin the original module by
// Git revision so the reference cannot drift with the native implementation.
function reference(){
  const THREE=createRequire(import.meta.url)(process.env.THREE_MODULE || 'three');
  assert.equal(THREE.REVISION,'182');
  const lines=legacy('sensor-view').split('\n');
  const blocks=[[55,65],[110,161],[168,201],[207,224],[250,250],[296,317],[324,328],[334,359]];
  const code=blocks.map(([a,b])=>lines.slice(a-1,b).join('\n')).join('\n').replaceAll('export function ','function ');
  return runInNewContext(code+'\n;evidenceShown',{THREE,isRadar,frameFor,toLocal,METRES_PER_DEGREE,truthAt,cloudFraction});
}
const original=flags.has('--three')?reference():null;
const bundle={};
runInNewContext(read('Content/Rules/watch.js'),bundle);
const ask=(op,req={},must=true)=>{
  const r=JSON.parse(bundle.watchRequest(JSON.stringify({op,...req})));
  if(must) assert.ok(r.ok,r.why);
  return r;
};
const generated=flags.has('--generated');
const world=JSON.parse(generated?read('Saved/QA/Standard42.json'):git('tests/fixtures/world-42.json'));
assert.equal(world.seed,42);
const game=openGame(world,null);
const sim=game.sim;
ask('open',{world});
const before=ask('save').save;
const counts={};
const count=k=>counts[k]=(counts[k]||0)+1;
const close=(a,b,key)=>{
  if(a===undefined||b===undefined)assert.equal(a,b,key);
  else assert.ok(Math.abs(a-b)<1e-9,key+' '+a+' vs '+b);
};
const examples=[];
const visited=new Set;
// Golden visible shares from 4242bba sensor-view.js with Three r182,
// in the same Git fixture, target, pass, time and size order as below.
// Retaining actual fractions lets a stock Node install diagnose the
// particular time and frame size of any changed cloud or detector probe.
const expected={
  'LEGION-4':[
    0,0,0,0,0,0,3/5,3/5,3/5,4/5,4/5,4/5,0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1/10,1/10,1/10,
    2/5,2/5,2/5,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,
    0,0,0,1/5,1/5,1/5,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,
    1/10,1/10,1/10,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,2/5,2/5,2/5,
    2/5,2/5,2/5,1,1,1,1,1,1,1/2,1/2,1/2,2/5,2/5,2/5,4/5,4/5,4/5,3/5,3/5,3/5,
    3/5,3/5,3/5,0,0,0,0,0,0,1/10,1/10,1/10,1/10,1/10,1/10,1,1,1,1,1,1,
    0,0,0,
  ],
  'LEGION-6':[
    3/5,3/5,3/5,4/35,4/35,4/35,1,1,1,0,0,0,2/5,2/5,2/5,1,1,1,0,0,1,
    0,0,0,3/10,3/10,3/10,0,0,0,0,0,0,27/35,27/35,1,0,0,0,0,0,0,
    0,0,0,3/7,3/7,19/35,1/5,1/5,1/5,1/5,1/5,1/5,1/5,1/5,1/5,0,0,0,0,0,0,
    0,0,0,1/5,1/5,3/10,1/10,1/10,1/10,0,0,0,0,0,0,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,3/5,3/5,3/5,
    3/5,3/5,3/5,4/35,4/35,4/35,2/7,2/7,11/35,1,1,1,1,1,1,1,1,1,0,0,1,
    19/35,19/35,4/7,19/35,19/35,4/7,0,0,0,8/35,8/35,11/35,0,0,1,0,0,1,0,0,1,
    27/35,27/35,1,1/35,1/35,1/35,2/5,2/5,18/35,1,1,1,1/5,1/5,1/5,0,0,0,0,0,0,
  ],
  'CAPELLA-14':[
    9/10,9/10,1,9/10,9/10,1,
  ],
  'CAPELLA-13':[
    9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,
    27/35,27/35,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,
    9/10,9/10,1,0,0,0,0,0,0,0,0,0,9/10,9/10,1,1,1,1,1,1,1,
    1,1,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,9/10,9/10,1,
    9/10,9/10,1,9/10,9/10,1,1,1,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,
    9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,
    27/35,27/35,1,27/35,27/35,1,27/35,27/35,1,1,1,1,1,1,1,1,1,1,1,1,1,
  ],
  'PNEO-4':[
    0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,
    0,0,0,0,0,0,1/2,1/2,1/2,1,1,1,0,0,0,0,0,0,0,0,0,
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,0,0,7/10,7/10,7/10,1,1,1,1,1,1,9/10,9/10,9/10,1,1,1,1/2,1/2,1/2,
    0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
    0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,4/5,4/5,4/5,0,0,0,
    0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,
    0,0,0,0,0,0,9/10,9/10,1,
  ],
  'SKYSAT-C3':[
    1,1,1,1,1,1,1,1,1,1,1,1,7/10,7/10,4/5,3/5,3/5,7/10,9/10,9/10,1,
    1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,
    1,1,1,4/5,4/5,9/10,9/10,9/10,1,9/10,9/10,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,1,1,1,1,1,1,3/10,3/10,2/5,7/10,7/10,4/5,9/10,9/10,1,
    9/10,9/10,1,1,1,1,1,1,1,1/2,1/2,1/2,1,1,1,1,1,1,1,1,1,
    1,1,1,1,1,1,4/5,4/5,9/10,4/5,4/5,9/10,4/5,4/5,9/10,
  ],
  'ICEYE-X49':[
    9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,1/5,1/5,1,0,0,1,0,0,1,
    1,1,1,1,1,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,1,1,1,0,0,1,
    0,0,1,0,0,1,9/10,9/10,1,1,1,1,1,1,1,1,1,1,0,0,1,
    0,0,1,0,0,1,0,0,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,9/10,9/10,1,
    1,1,1,1,1,1,1,1,1,
  ],
};
const referenceIndex={};
function check(sat,p,t) {
  if(t<0||t>world.duration||t<p.issued)return;
  const key=[sat.id,p.id,t].join('/');
  if(visited.has(key))return;
  visited.add(key);
  const size={width:1600,height:900};
  const c=ask('lens',{asset:sat.id,pir:p.id,t,...size}).camera;
  const status=satelliteStatus(world,sim,sat,t);
  if(status.down) {
    assert.ok(!c.ok&&!c.live&&!c.orbitalPreview,key);
    count('unavailable');return;
  }
  const s=sightOf(world,sim,sat,t,{feed:'satellite',selected:p.id,size});
  const idle=!s.chosen && s.aim.phase==='idle';
  const preview=idle || (!s.chosen && s.aim.pass && s.aim.cue?.issued<=t);
  assert.equal(!!c.ok,!!s.chosen,key+' shutter');
  assert.equal(!!c.orbitalPreview,!!preview,key+' preview');
  if(preview) {
    assert.equal(c.orbitalPreview.phase,s.aim.phase,key);
    if(idle){
      assert.equal(c.scene,'GROUND_TRACK',key);
      assert.equal(c.orbitalPreview.regional,true,key);
      assert.equal(c.orbitalPreview.opens,undefined,key);
      assert.equal(c.pir,null,key);
      assert.ok(!c.objects.length && !c.liveFix,key);
    } else {
      assert.equal(c.orbitalPreview.opens,Math.max(s.aim.pass.start,s.aim.cue.issued),key);
      assert.equal(c.pir,s.aim.cue.id,key);
    }
    count(s.aim.phase);
    if(examples.every(x=>x.phase!==s.aim.phase))examples.push({phase:s.aim.phase,asset:sat.id,pir:c.pir ?? p.id,t,mode:c.mode});
  }
  if(!s.chosen&&!preview){count('off-pass');return;}
  assert.equal(c.dark,!!s.look.dark,key);
  assert.equal(c.mode,s.look.mode,key);
  close(c.field,s.field,key+'/field');
  close(c.lat,s.at.lat,key+'/latitude');
  close(c.lon,s.at.lon,key+'/longitude');
  for(const field of ['sun','cloud','cflos','gsd','dazzle','jam','azimuth','elevation'])close(c[field],s.look[field],key+'/'+field);
  if(isRadar(c.mode)) {
    assert.equal(c.cflos,1,key);
    assert.equal(c.cloud,0,key);
    assert.equal(c.deck,null,key);
    count('radar');
  } else {
    assert.ok(Number.isFinite(c.deck?.threshold),key);
    count(c.dark?'dark':'daylight');
    if(c.cloud>.6)count('cloudy');
    if(c.dazzle>0)count('dazzled');
  }
  if(!s.chosen)return;
  assert.equal(c.pir,s.chosen.pir.id,key);
  count('collectable');
  const target=s.chosen.pir;
  const anchors=layout(world,target,t,c.ccd).evidence;
  for(const ratio of [size,{width:1920,height:1080},{width:1440,height:1080}]) {
    const args=[world,s.view,t,ratio,target,anchors];
    const value=evidenceShown(...args);
    if(original)assert.equal(value,original(...args),key+' evidence '+ratio.width);
    if(!generated) {
      const i=referenceIndex[sat.id]??0;
      assert.equal(value,expected[sat.id]?.[i],key+' evidence '+ratio.width);
      referenceIndex[sat.id]=i+1;
    }
    assert.ok(Number.isFinite(value) && value>=0 && value<=1,key);
    count('evidence');
    if(value===0)count('obscured');
    if(value>0&&value<1)count('partial');
  }
}
for(const sat of world.satellites.filter(isSatellite))for(const p of sim.pirs)for(const pass of passesFor(world,sat,p)){
  const a=Math.max(pass.start,p.issued),b=pass.end;
  if(a>b)continue;
  count('passes');
  for(const t of [a-60.001,a-60,a-30,a-.001,a,pass.tca,b,b+.001,b+20,b+30,b+30.001])check(sat,p,t);
}
for(const x of examples){
  const refusal=ask('action',{action:'capture',args:[x.asset,x.pir,x.mode,x.t,{width:1600,height:900}]},false);
  assert.ok(!refusal.ok,x);
}
assert.deepEqual(ask('save').save,before);
for(const k of ['approach','release','idle','dark','daylight','radar','cloudy','collectable','obscured','partial'])assert.ok(counts[k]>0,k);
if(original)console.log('Verified all evidence probes with the original Three r182 lens.');
if(!generated) {
  for(const [asset,shares] of Object.entries(expected)) assert.equal(referenceIndex[asset],shares.length,asset);
  assert.equal(counts.evidence,1008);
}
console.log('Checks',visited.size,JSON.stringify(counts));
console.log('Preview shutters refused without modifying the decision log',JSON.stringify(examples));

// node Tests/ground-track.mjs [--generated]
// Exercise the live bundle at the original orbit hand-offs. No engine,
// renderer, user files or browser storage are needed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame} from '../Rules/Engine/src/game.js';
import {km} from '../Rules/Engine/src/geo.js';
import {AIM,sightOf} from '../Rules/Engine/src/sensor-aim.js';
import {positionAt} from '../Rules/Engine/src/timeline.js';
import {isRadar} from '../Rules/Engine/src/sensors.js';

const root=new URL('../',import.meta.url);
const text=file=>readFileSync(new URL(file,root),'utf8');
const legacy=file=>execFileSync('git',['show','4242bba:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const generated=process.argv.includes('--generated');
const world=JSON.parse(generated?text('Saved/QA/Standard42.json'):legacy('tests/fixtures/world-42.json'));
assert.equal(world.seed,42);
const game=openGame(world,null),size={width:1600,height:900};
const runtime={};
runInNewContext(text('Content/Rules/watch.js'),runtime);
const request=(op,data={})=>JSON.parse(runtime.watchRequest(JSON.stringify({op,...data})));
const ask=(op,data)=>{
  const reply=request(op,data);
  assert.ok(reply.ok,reply.why);
  return reply;
};
ask('open',{world});
const original=ask('save').save;
const modes=new Set(), tried=new Set();
const pir='PIR-3';
for(const sat of world.satellites) {
  for(const t of [0,1,30,60,600,3600]){
    const asset=sat.id;
    const sample=opts=>ask('lens',{asset,pir,t,...size,...opts}).camera;
    const base=sample();
    const ruled=sightOf(world,game.sim,sat,t,{selected:pir,feed:'satellite',size});
    if(!base.live || ruled.aim.phase!=='idle')continue;
    assert.equal(base.state,'satellite');
    assert.equal(base.ok,false);
    assert.equal(base.pir,null);
    assert.equal(base.scene,'GROUND_TRACK');
    assert.deepEqual(base.orbitalPreview,{phase:'idle',regional:true});
    assert.equal(base.field,40000);
    assert.equal(base.extent,40000);
    assert.deepEqual(base.objects,[]);
    assert.equal(base.liveFix,undefined);
    assert.equal(base.variant,undefined);
    const ahead=positionAt(sat.route,t+20);
    assert.equal(AIM.ahead,20);
    assert.ok(km(base,ahead)<1e-5);
    assert.ok(km(base,positionAt(sat.route,t))>10);
    modes.add(base.mode);
    if(tried.has(asset)) continue;
    const moved=sample({pan:{x:500,z:-300},field:20000});
    assert.ok(km(moved,base)>.55 && km(moved,base)<.60);
    assert.equal(moved.field,20000);
    assert.equal(moved.extent,40000);
    assert.equal(moved.ok,false);
    assert.deepEqual(base,sample());
    if(isRadar(base.mode))assert.equal(base.deck,null);
    else assert.ok(Number.isFinite(base.deck?.threshold));
    const reply=request('action',{action:'capture',args:[asset,pir,base.mode,t,size]});
    assert.ok(!reply.ok && /No access/.test(reply.why),asset+' unexpectedly took an exposure');
    tried.add(asset);
  }
}
assert.ok(modes.has('EO') && modes.has('SAR'));
assert.ok(tried.size>=2);
if(generated) {
  const lens=t=>ask('lens',{asset:'LEGION-6',pir:t>15000?'PIR-1':'PIR-3',t,...size}).camera;
  // The legacy cue starts sixty seconds before access and completes its
  // release after thirty seconds. Check one millisecond to either side.
  for(const [t,phase] of [[14624.508,'idle'],[14624.509,'approach'],[14684.508,'approach'],
    [14684.509,null],[15104.132,null],[15104.133,'release'],[15134.132,'release'],[15134.133,'idle']]){
    const c=lens(t);
    assert.equal(c.orbitalPreview?.phase??null,phase,t);
    assert.equal(c.ok,phase===null,t);
    if(phase!==null)assert.ok(!c.liveFix,t);
  }
  for(const t of [14624.509,15134.133])assert.ok(km(lens(t-.001),lens(t))<.01,t);
  assert.ok(km(lens(15114.132),lens(15135.132))>100);
}
assert.deepEqual(ask('save').save,original);
console.log('Verified orbital look-ahead, steering, zoom, weather, target isolation and closed shutter for',tried.size,'satellites.');

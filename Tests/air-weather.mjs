// node Tests/air-weather.mjs [--generated]
// Exercise weather changes in memory. No save or user settings are written.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {openGame} from '../Rules/Engine/src/game.js';
import {flightAt} from '../Rules/Engine/src/blue-flight.js';
import {feedAccess} from '../Rules/Engine/src/feed-access.js';
import {cloudFraction} from '../Rules/Engine/src/weather-field.js';
import {sunElevation} from '../Rules/Engine/src/geo.js';
import {camera,capture} from '../Rules/Engine/camera.js';
const root=new URL('../',import.meta.url);
const path=new URL('Rules/Engine/src/',root).href;
const original=execFileSync('git',['show','4242bba:frontend/src/feed-access.js'],{encoding:'utf8',cwd:root});
const prior=await import('data:text/javascript;base64,'+Buffer.from(original.replaceAll("from './","from '"+path)).toString('base64'));
const get=file=>readFileSync(new URL(file,root),'utf8');
const world=JSON.parse(process.argv.includes('--generated')?get('Saved/QA/Standard42.json'):
  execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],{cwd:root,encoding:'utf8',maxBuffer:8e6}));
const game=openGame(world,null);
const runtime={};
runInNewContext(get('Content/Rules/watch.js'),runtime);
const ask=(op,data={})=>{
  const r=JSON.parse(runtime.watchRequest(JSON.stringify({op,...data})));
  assert.ok(r.ok,r.why);return r;
};
ask('open',{world});
const key='MQ9-3',player=world.assets.find(a=>a.id===key),pir='PIR-2';
const before=ask('save').save;
const modes=new Set;
for(let t=0;t<86400;t+=900) {
  const pos=flightAt(world,game.sim,player,t);
  const view=ask('lens',{t,asset:key,pir}).camera;
  const sun=sunElevation(pos.lat,pos.lon,Date.parse(world.epoch)+t*1000);
  assert.ok(Math.abs(view.fieldWeather-cloudFraction(world.weather,pos.lat,pos.lon,t/3600))<1e-10);
  assert.ok(Math.abs(view.sun-sun)<1e-6);
  assert.equal(view.mode,sun>-6?'EO':'IR');
  modes.add(view.mode);
  assert.equal(view.ok,false);
}
assert.ok(modes.has('EO')&&modes.has('IR'));
assert.deepEqual(ask('save').save,before);
console.log('96 field samples matched local sun, EO / IR twilight threshold, cloud and closed shutter.');
assert.ok(game.order(key,pir,'close',0));
const sim=game.sim;
const lift=flightAt(world,sim,player,120).movement.lift;
let native=0,legacy=0,diff=0;
for(const t of [0,120,lift+59.999,lift+60,lift+119.999,lift+120,...Array.from({length:144},(_,i)=>i*600)]) {
  const current=feedAccess(world,sim,player,t,pir),previous=prior.feedAccess(world,sim,player,t,pir);
  if(t>=lift+60 && t<lift+120) {
    assert.equal(current.state,'transit');
    assert.equal(previous.state,'airfield');
    diff++;
  }else assert.deepEqual(current,previous);
  native+=current.live;legacy+=previous.live;
}
assert.equal(diff,2);
console.log('Tested 150 flight states including the one-minute launch view cutoff.',{native,legacy,diff});
const t=15210,p=sim.pirs.find(x=>x.id===pir);
assert.equal(camera(game,player,p,t,{}).ok,true);
const log=JSON.stringify(game.log);
const wx=world.weather;
try{
  world.weather={...wx,severe:0};
  const live=feedAccess(world,sim,player,t,pir);
  assert.deepEqual(live,prior.feedAccess(world,sim,player,t,pir));
  assert.equal(live.weather,true);
  const cam=camera(game,player,p,t,{});
  assert.ok(!cam.live&&!cam.ok&&cam.reason==='weather');
  assert.equal(capture(game,player,p,t,{}).ok,false);
  assert.equal(JSON.stringify(game.log),log);
} finally {world.weather=wx;}
assert.equal(camera(game,player,p,t,{}).ok,true);
console.log('Forced severe-convection gate blocked live collection and writes. Restoring weather reopened the original view.');

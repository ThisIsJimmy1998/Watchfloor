// node Tests/order-forecast.mjs ../Watchfloor [standard-42/Exercise.json]
// Read the shipped bundle and compare the planner with the supplied browser
// game. There is no browser or disk-backed save, and no synthetic forecast.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const source=pathToFileURL(resolve(process.argv[2]||'../Watchfloor','frontend/src')+'/').href;
const {openGame,targetsAt}=await import(source+'game.js');
const {taskingHtml,passRows}=await import(source+'tasking-ui.js');
const world=JSON.parse(readFileSync(process.argv[3]||new URL('../tests/fixtures/world-42.json',source)));
assert.equal(world.satellites.length,8,'Supply a full orbital fixture.');
assert.equal(world.seed,42);
const game=openGame(world,null), context={};
runInNewContext(readFileSync(new URL('../Content/Rules/watch.js',import.meta.url),'utf8'),context);
const ask=(op,fields={})=>{
  const r=JSON.parse(context.watchRequest(JSON.stringify({op,...fields})));
  assert.ok(r.ok,r.why);
  return r;
};
ask('open',{world});
const before=ask('save');
const clean=text=>text.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'")
  .replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/\s+/g,' ').trim();
const plan=(pir,t)=>ask('board',{dialog:'plan',panel:'collect',pir,t});
const aircraft=t=>ask('board',{dialog:'aircraft',asset:'MQ9-1',t}).routes;
let checked=0,sensors=0,passes=0;
for(const t of [0,239.5,2400,8999.99,9000,14600,14785,14884,26999.99,27000,36000,71822,0]){
  for(const p of targetsAt(game.sim,t).filter(p=>p.deadline>t)) {
    const b=plan(p.id,t);
    const {aircraft:html}=taskingHtml(world,game,p,t);
    const details=new Map(Array.from(html.matchAll(/<details data-forecast="([^"]*)">([\s\S]*?)<\/details>/g),m=>[m[1],m[2]]));
    const all=clean(html);
    for(const row of b.routes)for(const o of row.options) {
      const id=[p.id,row.id,o.profile].join('/');
      if(o.blocked||o.same){assert.ok(!o.limits&&!details.has(id));continue;}
      const detail=details.get(id);assert.ok(detail,id);
      const lines=Array.from(detail.matchAll(/<li>([\s\S]*?)<\/li>/g),m=>clean(m[1]));
      assert.deepEqual(o.limits,lines,id);
      for(const k of ['height','cloud','fuelLimit','why']) if(o[k])assert.ok(clean(detail).includes(o[k]),id+' '+o[k]);
      for(const k of ['alert','warning','search']) if(o[k]) {
        for(const sentence of o[k].split(/(?<=\.) /))assert.ok(all.includes(sentence),id+' '+sentence);
      }
      details.delete(id);checked++;sensors+=lines.length;
    }
    assert.equal(details.size,0);
    const expected=passRows(world,game,p,t,8);
    assert.equal(b.passes.length,expected.length);
    for(const [i,r] of expected.entries()){
      const q=b.passes[i];
      assert.equal(q.asset,r.sat.id);assert.equal(q.start,r.start);assert.equal(q.end,r.pass.end);
      assert.equal(q.peak,r.pass.tca);assert.equal(q.down,r.status.down);
      assert.equal(q.deliveryLate,r.deliveryLate);assert.equal(q.provisional,r.provisional);
      assert.equal(q.fit.text,r.fit.text);passes++;
    }
  }
}
assert.ok(checked>300&&sensors>800&&passes>300);
const target=(t,pir,asset)=>plan(pir,t).routes.find(a=>a.id===asset).options.find(o=>o.profile==='close');
const weather=target(0,'PIR-2','MQ4C-1');
assert.equal(weather.clear,'6% clear on arrival');
assert.match(weather.cloud,/55% for a clear look within 4 h/);
assert.match(weather.limits[1],/Inverse synthetic.*Identify · probable at best/);
assert.match(weather.limits[2],/Synthetic aperture.*Detect only/);
assert.match(target(0,'PIR-1','MQ9-1').search,/15 km, SAR 31 km/);
assert.match(target(14600,'PIR-1','MQ9-1').alert,/reconnaissance.*Defences on alert after 1 earlier detection/);
assert.equal(aircraft(8999.99)[3].pir,'PIR-3');
assert.equal(aircraft(9000)[3].pir,'PIR-4');
assert.equal(aircraft(9000)[4].pir,'PIR-3');
assert.equal(aircraft(27000)[2].pir,'PIR-3');
assert.ok(!aircraft(27000).some(q=>q.pir==='PIR-2'));
assert.deepEqual(ask('save'),before);
// Real queue, duplicate rejection, cancellation, and a reload do not depend
// on whether the aircraft or requirement was used to reach the same plan.
const action=(action,...args)=>ask('action',{action,args});
action('order','MQ9-1','PIR-2','close',239.5,{});
const pending=ask('save').save;
assert.equal(aircraft(239.5)[0].task.stage,'pending');
assert.equal(aircraft(240)[0].task.stage,'queued');
assert.equal(aircraft(240)[0].recall,'Cancel launch');
assert.equal(aircraft(240)[0].options[0].same,true);
const duplicate=JSON.parse(context.watchRequest(JSON.stringify({op:'action',action:'order',args:['MQ9-1','PIR-2','close',240,{}]})));
assert.ok(!duplicate.ok && duplicate.why.includes('Already tasked'));
assert.deepEqual(ask('save').save,pending);
action('recall','MQ9-1',240,false);
const saved=ask('save').save;
assert.equal(saved.orders.length,2);
assert.equal(aircraft(240)[0].task,null);
ask('open',{world,save:saved});
assert.equal(aircraft(240)[0].task,null);
assert.equal(aircraft(239.5)[0].task.stage,'pending');
assert.deepEqual(ask('save').save,saved);
console.log(checked,'forecasts,',sensors,'sensor limits,',passes,'orbital rows, queue, cancel and replay passed');

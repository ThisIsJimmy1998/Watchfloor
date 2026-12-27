// Exercise the old chart's crewSites with the same player-visible readers.
// Include a replay from the holding contact back into its earlier search.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {picture} from '../picture.js';
import * as rules from '../src/game.js';
import {isAircraft} from '../src/sensors.js';
import {dtg} from '../src/geo.js';

const root=new URL('../../../',import.meta.url);
const old=name=>execFileSync('git',['show','98f2c95:frontend/'+name],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const source=old('src/main.js');
const fn=source.slice(source.indexOf('function crewSites('),source.indexOf('function collectorsOn('));
const asset='MQ9-2',pir='PIR-1';

function watch() {
  const api={};
  runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),api);
  const ask=(op,data={})=>{
    const r=JSON.parse(api.watchRequest(JSON.stringify({op,...data})));
    assert.ok(r.ok,r.why);
    return r;
  };
  ask('open',{world});
  ask('action',{action:'order',args:[asset,pir,'close',0,{}]});
  return ask;
}
function model(ask) {
  const log=ask('save').save;
  return {world,log,sim:rules.simulate(world,log)};
}
function compare(ask,times) {
  const game=model(ask);
  const oldSites=runInNewContext(fn+'\ncrewSites',{...rules,world:()=>world,sim:()=>game.sim,isAircraft,dtg});
  for(const t of times) {
    const expected={};
    for(const p of rules.targetsAt(game.sim,t)) {
      const st=rules.requirementState(world,game,p.of||p.id,t);
      if(!p.aim || t>=p.deadline+3600 || (t>=p.deadline && st.status!=='open')) continue;
      for(const site of oldSites(p,t)) {
        const {id,kind,label,sub,lat,lon}=site;
        const view={id,kind,label,sub,lat,lon};
        if(site.path) view.path=Array.from(site.path,k=>[k.lat,k.lon]);
        if(site.solid) view.solid=true;
        (expected[p.id]??=[]).push(view);
      }
    }
    assert.deepEqual(picture(world,game,t,false).crewSites,expected,'source at '+t);
    assert.deepEqual(ask('picture',{t,details:true}).crewSites,expected,'bundle at '+t);
  }
  assert.deepEqual(ask('save').save,game.log,'crew map changed the watch');
}

test('crew pattern, latest reported sensor, rejection and rewind match the original',()=>{
  const ask=watch();
  const map=t=>ask('picture',{t}).crewSites[pir]||[];
  compare(ask,[0,600,7140,7799.99,7800,8099.99,8100,9000,10680,11099.99,11100,14500,33000,7800]);
  const [next,flown]=map(8100);
  assert.equal(next.path.length,13);
  assert.ok(flown.solid && flown.path.length===3);
  assert.deepEqual(flown.path.at(-1),next.path[0]);
  const [contact]=map(14500);
  assert.equal(contact.label,'PIR-1 CONTACT 0400Z');
  assert.equal(contact.sub,'held by MQ-9A 02 · EO');
  ask('action',{action:'crew',args:[asset,'reject',14500]});
  // The decision is recorded at 14500. The crew executes it at
  // the next simulation minute, not when the button was pressed.
  compare(ask,[14500,14519.99,14520,15000,7800,14499.99,14500]);
  assert.equal(map(14519.99)[0].kind,'contact');
  assert.equal(map(14520).some(s=>s.kind==='contact'),false);
  assert.equal(map(14499.99)[0].kind,'contact');
});
test('hold immediately removes the pattern and restart is visible only as it happens',()=>{
  const ask=watch();
  ask('action',{action:'crew',args:[asset,'hold',7800]});
  compare(ask,[7799,7800,7890]);
  assert.deepEqual(ask('picture',{t:7890}).crewSites,{});
  ask('action',{action:'crew',args:[asset,'search',7900]});
  compare(ask,[7890,7900,8100,8400,14500,7890]);
});
test('later detections, truth, route changes beyond twelve legs and future reports stay hidden',()=>{
  const game=model(watch());
  const chart=t=>picture(world,game,t,false).crewSites;
  const search=chart(7800),contact=chart(14500);
  const s=game.sim.searches.find(r=>r.asset===asset && r.from===7800);
  assert.ok(s.points.length>12 && s.reached.length && s.until>7800);
  const p=game.sim.pirs.find(r=>r.id===pir);
  p.track=p.track.map(k=>({...k,lat:-73,lon:-155}));
  s.points=s.points.map((v,i)=>i>=12?{x:-123,y:321}:v);
  s.index=100; s.reached=[]; s.end='UNDISCLOSED'; s.until=11000;
  const future=game.sim.contacts.filter(r=>r.t>14500);
  assert.ok(future.length);
  game.sim.contacts=game.sim.contacts.map(r=>r.t>14500?{...r,mode:'UNDISCLOSED',lat:-71,lon:-151}:r);
  assert.deepEqual(chart(7800),search);
  assert.deepEqual(chart(14500),contact);
  assert.match(chart(future[0].t)[pir][0].sub,/UNDISCLOSED/);
});

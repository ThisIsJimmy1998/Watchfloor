// Compare chart payloads with the original analyst display, including the
// as-of boundary on its forward track. No source for the map is player truth.
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {picture} from '../picture.js';
import {fixesOn,requirementState,simulate,targetsAt} from '../src/game.js';
import {aimer,dtgOf,STOPPED_KN} from '../src/tracks.js';
import {dtg} from '../src/geo.js';
import {toGeo} from '../src/world-frame.js';

const root=new URL('../../../',import.meta.url);
const old=name=>execFileSync('git',['show','98f2c95:frontend/'+name],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const main=old('src/main.js');
const body=main.slice(main.indexOf('function movingSites('),main.indexOf('function crewSites('));
function expected(game,t) {
  const legacy=runInNewContext(body+'\nmovingSites',{S:{game},world:()=>world,fixesOn,dtg,dtgOf,STOPPED_KN});
  const layers={};
  for(const p of targetsAt(game.sim,t)) {
    const st=requirementState(world,game,p.of||p.id,t);
    if(!p.aim || (t>=p.deadline && st.status!=='open') || t>=p.deadline+3600) continue;
    const [target,...marks]=legacy(p,t,false,'');
    layers[p.id]={path:Array.from(target.path,({lat,lon})=>[lat,lon]),
      marks:marks.map(({kind,lat,lon,label,sub,ringKm})=>({kind,lat,lon,label,sub,ringKm}))};
  }
  return JSON.parse(JSON.stringify(layers));
}
function watch() {
  const api={};
  runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),api);
  const ask=(op,data={})=>{
    const r=JSON.parse(api.watchRequest(JSON.stringify({op,...data})));
    assert.ok(r.ok,r.why);
    return r;
  };
  ask('open',{world});
  return ask;
}
function check(ask,times) {
  const log=ask('save').save;
  const game={world,log,sim:simulate(world,log)};
  for(const t of times) {
    const before=expected(game,t);
    assert.deepEqual(picture(world,game,t,false).moving,before,'source at '+t);
    assert.deepEqual(ask('picture',{t,details:true}).moving,before,'bundle at '+t);
  }
  assert.deepEqual(ask('save').save,log,'chart inspection changed the record');
}
test('original report, path, issue, deadline and rewind boundaries',()=>{
  const ask=watch();
  check(ask,[0,8999,14760,15059.99,15060,26999.99,27000,29039.99,29040,33000,71999,72000,86400,0]);
  assert.equal(ask('picture',{t:0}).moving['PIR-2b'].marks[0].label,'PIR-2b RECKONED FROM 2104Z');
});
test('actual exposure, later fix and withdrawal do not repaint an earlier chart',()=>{
  const ask=watch();
  const asset='LEGION-4',pir='PIR-2b',t=3538;
  const shot=ask('action',{action:'capture',args:[asset,pir,'EO',t,{pan:{x:480,z:-350}}]}).result;
  const pos=toGeo(shot.ref,shot.aim.x+20,shot.aim.z-30);
  ask('action',{action:'liveFix',args:[asset,pir,shot.id,t+12,pos]});
  ask('action',{action:'clearFix',args:[shot.id,t+24]});
  check(ask,[t,t+11.999,t+12,t+23,t+24,t+12,t]);
  const rows=ask('picture',{t:t+12}).moving[pir].marks;
  assert.equal(rows.length,2);
  assert.equal(rows[0].ringKm,0);
  assert.ok(rows[1].kind==='fix' && rows[1].ringKm>0);
});
test('changing hidden route, presence, and future data cannot reveal the subject',()=>{
  const log=watch()('save').save;
  const game={world,log,sim:simulate(world,log)};
  const t=14760,p=game.sim.pirs.find(p=>p.id==='PIR-1');
  const get=()=>picture(world,game,t,false).moving;
  const visible=get();
  assert.ok(visible[p.id]);
  // Replace the record, never mutate the fixture or shared track arrays.
  const changed={...p,lat:-74,lon:-158,track:p.track.map(k=>({...k,lat:-74,lon:-158})),
    reports:p.reports.map(r=>r.received>t?{...r,lat:-72,lon:-154}:r)};
  const later={pir:p.id,id:'unseen',shot:'future',lat:-73,lon:-155,at:t-1,t:t+1};
  game.log={...log,fixes:[later]};
  changed.aim=aimer(changed,game.log.fixes);
  game.sim.pirs=game.sim.pirs.map(q=>q.id===p.id?changed:q);
  assert.deepEqual(get(),visible);
  changed.absent=true; changed.track=null;
  assert.deepEqual(get(),visible);
  // The later point really changes the result once it is known.
  assert.equal(picture(world,game,t+1,false).moving[p.id].marks.at(-1).lat,-73);
});
test('only six standing marks and the active datum can add a reach ring',()=>{
  const log=watch()('save').save,t=14760;
  const game={world,log,sim:simulate(world,log)};
  const p=game.sim.pirs.find(p=>p.id==='PIR-2b');
  log.fixes=Array.from({length:9},(_,i)=>({id:'mark-'+i,pir:p.id,shot:'test-'+i,
    lat:18-.01*i,lon:109,at:300+i*1300,t:320+i*1300}));
  p.aim=aimer(p,log.fixes);
  const visible=picture(world,game,t,false).moving;
  assert.deepEqual(visible,expected(game,t));
  const marks=visible[p.id].marks;
  assert.deepEqual(marks.slice(1).map(m=>m.lat),log.fixes.slice(-6).map(f=>f.lat));
  assert.deepEqual(marks.filter(m=>m.ringKm>0),[marks.at(-1)]);
  p.aim=aimer(p,log.fixes,[{id:'report-1',asset:'MQ9-3',at:t-60,t:t-30,lat:18,lon:109}]);
  const held=picture(world,game,t,false).moving;
  assert.deepEqual(held,expected(game,t));
  assert.ok(held[p.id].marks.every(m=>m.ringKm===0));
});

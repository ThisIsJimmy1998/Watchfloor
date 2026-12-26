// Run 98f2c95's selection painter with small in-memory text/button sinks.
// Verify the new read-only board response against the actual earlier UI.
import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as rules from '../src/game.js';
import * as sensors from '../src/sensors.js';
import {dtg} from '../src/geo.js';
import {feedAccess} from '../src/feed-access.js';
const root=new URL('../../../',import.meta.url);
const old=name=>execFileSync('git',['show','98f2c95:frontend/'+name],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const tasking=old('src/tasking-ui.js').replaceAll("from './","from '"+new URL('../src/',import.meta.url).href);
const {collectorTask}=await import('data:text/javascript;base64,'+Buffer.from(tasking).toString('base64'));
const main=old('src/main.js');
const painter=main.slice(main.indexOf('function assetStatus('),main.indexOf('function crewWord('));
const short=main.split('\n').find(row=>row.startsWith('const shortType ='));
const api={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),api);
const ask=(op,data={})=>{
  const r=JSON.parse(api.watchRequest(JSON.stringify({op,...data})));
  assert.ok(r.ok,r.why);return r;
};
function expected(game,t,a,historical) {
  const entries={},cmd=[];
  const sink=()=>({dataset:{},append(b){b.run?.();},after(){},remove(){},setAttribute(){}});
  const card={dataset:{},classList:{remove(){}},append(){},querySelector:key=>entries[key]??=sink()};
  const helpers={
    ...rules,...sensors,dtg,feedAccess,collectorTask,assetIcon:()=>'',icon:()=>'',esc:x=>x,
    sim:()=>game.sim,world:()=>world,findAsset:()=>a,replaying:()=>historical,
    openTargets:t=>rules.targetsAt(game.sim,t).filter(p=>p.deadline>t),
    S:{game,selection:card,selected:a.id,clock:{t}},
    button:(title,label,run)=>({label,run}),el:sink,crewWord:(_id,word)=>cmd.push(word)
  };
  Function(...Object.keys(helpers),short+'\n'+painter+'\nshowSelected();')(...Object.values(helpers));
  const title=card.innerHTML.match(/<strong>(.*?)<\/strong>/)[1];
  return {id:a.id,title,class:entries.small.textContent,status:entries['.wf-track-name span'].textContent,
    feed:entries['.wf-selected-feed'].innerHTML.trim(),word:entries['.wf-selected-task']?.textContent,
    lost:!!entries['.wf-selected-task']?.disabled,commands:cmd};
}
test('98f2c95 chart selection across every collector, historical view and crew state',()=>{
  rules.forgetGames();
  const game=rules.openGame(world,null);
  ask('open',{world});
  const all=[...world.assets.filter(sensors.isAircraft),...world.satellites.filter(sensors.isSatellite)];
  assert.equal(all.length,15);
  const check=(a,t,historical=false)=>{
    const original=expected(game,t,a,historical);
    const got=ask('board',{track:a.id,t,historical}).track;
    assert.deepEqual({...got,word:got.word,commands:got.commands.map(c=>c.word)},original);
    return got;
  };
  const before=ask('save');
  for(const t of [0,239.5,7800,14500,14785,36900,64711,77247,86340])for(const a of all)check(a,t);
  assert.equal(ask('board',{track:'missing',t:0}).track,undefined);
  assert.deepEqual(ask('save'),before);
  const a=all.find(q=>q.id==='MQ9-2');
  const order=[a.id,'PIR-1','close',0,{}];
  assert.ok(game.order(...order).ok);
  ask('action',{action:'order',args:order});
  const ordered=ask('save');
  const words=new Set();
  for(const t of [0,30,90,300,7800,10000,13000,14500]) {
    check(a,t).commands.forEach(m=>words.add(m.word));
    assert.deepEqual(check(a,t,true).commands,[]);
  }
  assert.deepEqual(words,new Set(['hold','datum','reject']));
  assert.deepEqual(ask('save'),ordered);
  const hold=[a.id,'hold',7800];
  assert.ok(game.crew(...hold).ok);
  ask('action',{action:'crew',args:hold});
  const result=check(a,7890);
  assert.deepEqual(result.commands.map(c=>c.word),['search','datum']);
  const saved=ask('save');
  for(let i=0;i<4;i++)check(a,7890);
  assert.deepEqual(ask('save'),saved);
});

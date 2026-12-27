// From the project root, node Tests/alert-actions.mjs [--exercise file | --run PlanRun/ID].
// The optional run checks the eight screens from -WatchPlanningQA -WatchAlertQA.
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {runInNewContext} from 'node:vm';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const get=file=>readFileSync(file,'utf8').replace(/^\uFEFF/,'').trim();
const original=file=>execFileSync('git',['show','98f2c95:frontend/'+file],{
  cwd:process.env.WATCHFLOOR_REFERENCE || process.cwd(),encoding:'utf8',maxBuffer:8e6});
const [option,path]=process.argv.slice(2);
assert.ok(!option || (['--exercise','--run'].includes(option) && path));
const run=option==='--run'?path:null;
const slot=run?join(run,get(join(run,'Current.txt'))):null;
const w=JSON.parse(slot?get(join(slot,'Exercise.json')):option?get(path):original('tests/fixtures/world-42.json'));
assert.equal(w.seed,42);
const rules=await import(pathToFileURL(resolve('Rules/Engine/src/game.js')));
assert.equal(get('Rules/Engine/src/game.js'),original('src/game.js').trim());
const {dtg}=await import(pathToFileURL(resolve('Rules/Engine/src/geo.js')));
const api={};
runInNewContext(get('Content/Rules/watch.js'),api);
function ask(op,p={}) {
  const r=JSON.parse(api.watchRequest(JSON.stringify({op,...p})));
  assert.ok(r.ok,r.why); return r;
}
function fn(source,name){
  const index=source.indexOf('function '+name+'(');
  assert.notEqual(index,-1);
  return source.slice(index,source.indexOf('\n}\n',index)+2);
}
const setup=()=>{
  ask('open',{world:w});
  ask('action',{action:'order',args:['RQ170-1','PIR-2b','close',0]});
};
setup();
const game=rules.openGame(w,null);
assert.ok(game.order('RQ170-1','PIR-2b','close',0).ok);
const S={game,clock:{t:0}}, events=game.sim.events;
const main=original('src/main.js'), flow=original('src/workflow.js');
const describe=runInNewContext([fn(flow,'crewNoticeActions'),fn(main,'describe'),'describe'].join('\n'),{
  ...rules,S,dtg,world:()=>w,sim:()=>game.sim,
  openRequirement:pir=>['requirement',pir], openTasking:id=>['task',id],openReport:pir=>['report',pir]});
const before=ask('save').save;
for(const [t,kind,pir] of [[6180,'search_suspended','PIR-2b'],[6480,'aircraft_lost','PIR-2b'],
                           [9000,'pir_issued','PIR-4'],[23400,'ltiov','PIR-2']]){
  const cue=ask('cue',{mode:'manual',t:t-1,from:t-1,high:t-1}).cue;
  assert.deepEqual([cue.t,cue.eventKind||cue.kind,cue.pir],[t,kind,pir]);
  S.clock.t=t;
  const event=events.find(e=>e.kind===kind && e.t===t && e.pir===pir);
  const expected=describe({kind:cue.kind,t,pir,event}).actions;
  assert.equal(expected.length,cue.actions.length);
  for(const [n,[label,act]] of expected.entries()){
    const [action,id]=act();
    assert.deepEqual([cue.actions[n],action==='task'?cue.asset:cue.pir],[action,id],label);
    if(action==='task'){
      const r=ask('board',{t,asset:id,dialog:'aircraft'});
      assert.equal(r.plane.id,id);assert.equal(r.routes.length,4);
      assert.ok(r.routes.every(route=>route.id===id));
      assert.ok(r.routes.find(route=>route.pir==='PIR-3').options.some(x=>!x.blocked&&!x.same));
    }else if(action==='requirement'){
      const r=ask('board',{t,pir:id,dialog:'requirement',read:[id.replace(/b$/,'')]});
      assert.equal(r.subject.id,id);assert.ok(r.subject.question);
    }
  }
  ask('cue',{mode:'dismiss',t});
  assert.deepEqual(ask('save').save,before);
}
const state=()=>ask('read',{t:6480}).aircraft.find(r=>r.id==='RQ170-1');
assert.equal(state().lost,true);
setup();
ask('action',{action:'order',args:['RQ170-1','PIR-3','close',6180]});
assert.equal(state().phase,'transit');assert.ok(state().airborne&&!state().lost);
console.log('Four original alerts matched. All choices retained, no extra decisions. RQ170-1 can still retask at 6180.');
if(run){
  assert.ok(!existsSync(join(run,'Failure.txt')));
  const save=JSON.parse(get(join(slot,'Watch.txt')));
  assert.equal(save.time,23400); assert.equal(save.high,23400);
  assert.deepEqual(save.record,before);
  const names=readdirSync(run).filter(f=>/^QA-\d+\.png$/.test(f)).sort();
  assert.deepEqual(names,Array.from({length:8},(_,i)=>'QA-0'+(i+1)+'.png'));
  for(const f of names){
    const bytes=readFileSync(join(run,f));
    assert.equal(bytes.toString('ascii',1,4),'PNG');
    assert.ok(bytes.length>10000);
    assert.ok(['1600x900','3840x2160'].includes(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20)));
  }
  console.log('Eight controller frames and the complete one-order save verified.');
}

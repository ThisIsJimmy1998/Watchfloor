// Compare the complete native Next event sequence against the original watch
// functions, including every satellite, requirement and overlapping pass.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import * as rules from '../src/game.js';
import {accessList} from '../src/sensors.js';
import {requirementId} from '../src/tracks.js';
import {watchCues} from '../cues.js';

const legacy = file => execFileSync('git',['show','4242bba:frontend/'+file],
  {cwd:new URL('../',import.meta.url),encoding:'utf8',maxBuffer:8e6});
const world = JSON.parse(legacy('tests/fixtures/world-42.json'));
const main = legacy('src/main.js'), workflow = legacy('src/workflow.js');
const runtime = {};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),runtime);
function ask(op, params={}) {
  const result = JSON.parse(runtime.watchRequest(JSON.stringify({op,...params})));
  assert.equal(result.ok,true,result.why);
  return result;
}

function original(game) {
  const extract = (source,name) => {
    const first = source.indexOf('function '+name+'(');
    assert.notEqual(first,-1,name);
    return source.slice(first,source.indexOf('\n}\n',first)+2);
  };
  const code = [...['planningEvents','reportLate','needsReport'].map(k => extract(workflow,k)),
    extract(main,'cueList'),extract(main,'holds'),'({cueList,holds})'].join('\n');
  const S = {game};
  const model = runInNewContext(code,{...rules,S,accessList,world:()=>world,sim:()=>game.sim,
    asked:id=>requirementId(game.sim.pirs.find(p=>p.id===id)) || id});
  return hold => {
    S.hold = hold;
    return Array.from(model.cueList().filter(model.holds),c=>c.key);
  };
}

test('Next event matches all original held cues and pass priorities through day end',()=>{
  rules.forgetGames();
  const old = rules.openGame(world,null), expected = original(old);
  for (const [passes,events] of [['all',true],['p1',true],['off',true],['off',false]]) {
    const hold = {passes,events}, keys = [];
    ask('open',{world});
    let t = 0;
    for (let i=0;i<500;i++) {
      const next = ask('cue',{mode:'manual',t,high:t,hold});
      assert.ok(next.t>=t);
      t = next.t;
      if (t===world.duration) break;
      assert.equal(next.cue.t,t);
      if (next.cue.kind==='pass') {
        assert.equal(next.cue.asset,next.cue.pass.sat);
        assert.equal(next.cue.until,next.cue.pass.end);
        assert.ok(!next.cue.pass.dark);
      }
      keys.push(next.cue.key);
    }
    assert.equal(t,world.duration);
    assert.deepEqual(keys,expected(hold));
  }
});

test('automatic notices keep the frame time, expire on closing, and survive save only while live',()=>{
  const start = ask('open',{world});
  const first = ask('cue',{mode:'manual',high:0}).cue;
  assert.ok(start.nextPlan<=first.t);
  ask('open',{world});
  const frame = {from:first.t-1,mode:'auto',t:first.t+0.25};
  assert.equal(ask('cue',{...frame,high:first.t+1}).cue,null,'historical frames do not alert');
  const shown = ask('cue',{...frame,high:frame.from});
  assert.equal(shown.t,frame.t);
  assert.deepEqual(shown.cue,first);
  const backup = ask('save',{high:shown.t});
  assert.deepEqual(backup.cues.raised,[first.key]);
  ask('open',{world,save:backup.save,t:shown.t});
  const restored = ask('cue',{mode:'restore',saved:backup.cues,t:shown.t});
  assert.deepEqual(restored.cue,first);
  assert.equal(ask('read',{t:first.until}).cue,null);
  const next = ask('cue',{mode:'manual',high:first.t,t:0});
  assert.ok(next.t>first.t);
  assert.equal(ask('cue',{mode:'dismiss',t:next.t}).cue,null);
  assert.equal(ask('save',{high:next.t}).cues.alert,null);
});

test('fast frames prioritize air results and contacts, while manual steps retain tied cues',()=>{
  const create = () => watchCues({duration:100},{revision:0,sim:{pirs:[],events:[
    {kind:'white_event',t:2,title:'Brief'},
    {kind:'pir_issued',t:2,pir:'PIR-1',title:'Requirement'},
    {kind:'air_contact',t:3,contact:'A',title:'First',reportBy:10},
    {kind:'air_contact',t:4,contact:'B',title:'Second',reportBy:10},
    {kind:'air_result',t:5,contact:'A',title:'Result'},
    {kind:'air_result',t:6,contact:'B',title:'Later result'}]},
    log:{shots:[{t:0,id:'S1',availableAt:1,pir:'PIR-1'},{t:0,id:'S2',availableAt:1,bumped:true}],reports:[]}});
  const auto = (t,events=true) => create().choose({mode:'auto',from:0,t,hold:{events}});
  assert.equal(auto(2).cue.shot,'S1');
  assert.equal(auto(2,false).cue.kind,'pir');
  assert.equal(auto(4,false).cue.contact,'B');
  assert.equal(auto(7).cue.title,'Result');
  const run = create();
  const manual = high => run.choose({mode:'manual',high,t:0}).cue;
  assert.equal(manual(0).shot,'S1');
  assert.equal(manual(1).title,'Requirement');
  assert.equal(manual(2).title,'Brief');
  assert.equal(manual(2).title,'First');
});

test('extending a requirement retires its old warning and recalculates the hour-before cue',()=>{
  ask('open',{world});
  const hold = {passes:'off',events:false};
  let t=0, warning;
  for (let i=0;i<40;i++) {
    const step = ask('cue',{mode:'manual',hold,t,high:t});
    t = step.t;
    if (step.cue?.kind==='ltiov') { warning=step.cue; break; }
  }
  assert.equal(warning.until,t+3600);
  ask('action',{action:'escalate',args:[warning.pir,t]});
  const updated = ask('read',{t});
  assert.equal(updated.cue,null);
  const revised = updated.pirs.find(p=>p.id===warning.pir).deadline;
  assert.ok(revised>warning.until);
  for (let i=0;i<40;i++) {
    const step = ask('cue',{mode:'manual',hold,t,high:t});
    t = step.t;
    if (step.cue?.kind==='ltiov' && step.cue.pir===warning.pir) {
      assert.equal(t,revised-3600);
      return;
    }
    if (t>=world.duration) break;
  }
  assert.fail('Revised LTIOV warning missing');
});

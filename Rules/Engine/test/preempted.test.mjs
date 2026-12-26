import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';

const root=new URL('../../../',import.meta.url);
const world=JSON.parse(execFileSync('git',['show','4242bba:frontend/tests/fixtures/world-42.json'],{cwd:root,maxBuffer:8e6}));
const runtime={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),runtime);
const raw=(op,args={})=>JSON.parse(runtime.watchRequest(JSON.stringify({op,...args})));
const ask=(op,args)=>{
  const reply=raw(op,args);
  assert.ok(reply.ok,reply.why);
  return reply;
};
const action=(action,...args)=>ask('action',{action,args}).result;
const saved=()=>ask('save').save;

test('preemption makes the identical original decision without commissioning an evidence file',()=>{
  const asset='PNEO-4', pir='PIR-3', t=9833;
  const args=[asset,pir,'EO',t,{width:1600,height:900}];
  ask('open',{world});
  const reference=action('capture',...args);
  const expected=saved();
  const before=ask('open',{world,asset,pir,t});
  assert.ok(before.camera.ok && before.camera.commercial && !('bumped' in before.camera));
  const shot=action('preempted',...args);
  assert.deepEqual(shot,reference);
  assert.ok(shot.bumped && !shot.frame && !shot.visible);
  assert.deepEqual(saved(),expected);
  const again=action('preempted',asset,pir,'EO',t+1);
  assert.ok(again.bumped && !again.frame);
  const log=saved();
  ask('open',{world,save:log,t:world.duration});
  assert.deepEqual(saved(),log);
  for(const id of [shot.id,again.id])for(const op of ['worksheet','shot','grade'])
    assert.equal(raw(op,{shot:id,t:world.duration}).ok,false);
});

test('fulfilled and national looks take no early decision and retain normal IDs and delivery',()=>{
  const orders=[['LEGION-4','PIR-3','EO',3484],['ICEYE-X49','PIR-1','SAR',8653]];
  ask('open',{world});
  for(const args of orders)action('capture',...args);
  const expected=saved();
  ask('open',{world});
  for(const args of orders){
    const before=saved();
    assert.equal(raw('action',{action:'preempted',args}).ok,false);
    assert.deepEqual(saved(),before);
    const shot=action('capture',...args);
    assert.ok(shot.frame && !shot.bumped);
  }
  assert.deepEqual(saved(),expected);
});

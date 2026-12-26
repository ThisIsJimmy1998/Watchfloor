import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';

const root=new URL('../../../',import.meta.url);
const old=file=>execFileSync('git',['show','4242bba:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const runtime={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),runtime);
const raw=(op,args={})=>JSON.parse(runtime.watchRequest(JSON.stringify({op,...args})));
const ask=(op,args)=>{
  const r=raw(op,args);
  assert.ok(r.ok,r.why);
  return r;
};
const action=(action,...args)=>ask('action',{action,args});
const draft=(pir,cites)=>({action:'DISSEMINATE',pir,cites,reading:'CONSISTENT',certainty:'POSSIBLE',
  channel:'PRIMARY',limits:[],comment:'Two frames show the same feature.'});
const pir='PIR-3';
const reference=old('src/report-desk.js').match(/export function copyForResend\(report\) \{[\s\S]*?\n\}/)[0].replace('export ','');
const copyOf=report=>JSON.parse(JSON.stringify(runInNewContext(reference+'\ncopyForResend(report)',{report})));
function prepare(channel,t){
  ask('open',{world});
  const shot=action('capture','LEGION-4',pir,'EO',3484).result;
  action('updateShot',shot.id,{finding:{t:3485,answers:[],note:'Single pass.'}});
  const first={...draft(pir,[shot.id]),action:'QUALIFY',limits:['single'],limitsText:'Kept verbatim.',channel};
  return action('fileReport',first,t).report;
}
const preview=(t,extra={},replay=false)=>ask('draft',{t,draft:{pir,...extra},replay}).retry;

test('resend offers only the failed dispatch, never overwrites a draft or reuses a broken channel',()=>{
  const t=56200;
  const report=prepare('ALTERNATE',t);
  assert.equal(report.delivery.status,'failed_channel_down');
  const before=ask('save');
  assert.equal(preview(t-.01),null);
  assert.equal(preview(t,{},true),null);
  for(const extra of [{action:'QUALIFY'},{comment:'Keep this text.'},{cites:report.cites}])
    assert.equal(preview(t,extra),null);
  const {id,...copy}=preview(t);
  assert.equal(id,report.id);
  assert.deepEqual(copy,copyOf(report));
  assert.deepEqual(ask('save'),before);
  assert.ok(!raw('action',{action:'fileReport',args:[{...copy,pir},t]}).ok);
  const resent=action('fileReport',{...copy,pir,channel:'PRIMARY'},t).report;
  assert.equal(resent.version,2);
  assert.equal(resent.delivery.status,'delivered');
  assert.equal(preview(t),null);
  const end=ask('assess',{t:world.duration});
  assert.equal(end.requirements.find(r=>r.pir.id===pir).latest.id,resent.id);
  const saved=ask('save').save;
  ask('open',{world,save:saved,t});
  assert.equal(preview(t),null);
  assert.deepEqual(ask('assess',{t:world.duration}),end);
});

test('courier arriving on the LTIOV needs no retry, an extension rescues a late dispatch',()=>{
  const deadline=world.pirs.find(p=>p.id===pir).deadline;
  assert.equal(prepare('COURIER',deadline-21600).delivery.at,deadline);
  assert.equal(preview(deadline-1),null);
  const late=prepare('COURIER',deadline-21600+1);
  assert.equal(late.delivery.at,deadline+1);
  assert.equal(preview(deadline-1).id,late.id);
  assert.equal(preview(deadline),null);
  action('fileReport',{pir,action:'ESCALATE',comment:'Allow the courier to arrive.'},deadline-10);
  assert.equal(preview(deadline-10),null);
  const row=ask('assess',{t:world.duration}).requirements.find(r=>r.pir.id===pir);
  assert.equal(row.latest.id,late.id);
  assert.equal(row.timeliness,1);
});

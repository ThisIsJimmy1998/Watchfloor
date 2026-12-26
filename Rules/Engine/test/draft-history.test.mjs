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
const template=old('src/report-desk.js').split('\n').find(line=>line.includes('draft.cites = draft.cites.filter('));
const original=(request,held)=>runInNewContext(template+'\ndraft.cites',{draft:{...request},held});

test('going back before a cited capture hides its ID, finding and location in the draft',()=>{
  ask('open',{world});
  const pir='PIR-3';
  const first=action('capture','LEGION-4',pir,'EO',3484).result;
  const next=action('capture','LEGION-4',pir,'EO',3486).result;
  const finding=(s,note)=>action('updateShot',s.id,{finding:{t:s.t,note,answers:[]}});
  finding(first,'First source only.');
  finding(next,'Later source only.');
  const request=draft(pir,[first.id,next.id]);
  const preview=t=>ask('draft',{draft:request,t});
  const before=ask('save');
  const none=preview(3483.999);
  assert.deepEqual(none.cites,[]);
  assert.ok(none.problems.length && !none.text.includes('IMG-') && !none.text.includes('image centre'));
  const earlier=preview(3485);
  assert.deepEqual(earlier.cites,original(request,[first]));
  assert.ok(earlier.text.includes(first.id) && !earlier.text.includes(next.id));
  assert.ok(earlier.text.includes('First source only.') && !earlier.text.includes('Later source only.'));
  const current=preview(3486);
  assert.deepEqual(current.cites,request.cites);
  assert.ok(current.text.includes('Later source only.'));
  assert.deepEqual(current.problems,[]);
  assert.equal(raw('action',{action:'fileReport',args:[request,3485]}).ok,false);
  assert.deepEqual(ask('save'),before);
  const filed=action('fileReport',request,3486).report;
  assert.deepEqual(filed.cites,request.cites);
  assert.equal(filed.text,current.text);
  assert.equal(ask('read',{pir,t:3485}).reports.length,0);
  assert.equal(ask('read',{pir,t:3486}).reports.length,1);
});

test('both halves of a split requirement remain citable, unrelated exposures stay out',()=>{
  ask('open',{world});
  const other=action('capture','LEGION-4','PIR-3','EO',3484).result;
  const fixed=action('capture','LEGION-4','PIR-2','EO',3538).result;
  const moving=action('capture','LEGION-4','PIR-2b','EO',3538).result;
  const request=draft('PIR-2b',[moving.id,other.id,fixed.id]);
  const preview=ask('draft',{draft:request,t:3538});
  assert.equal(preview.pir,'PIR-2');
  assert.deepEqual(preview.cites,original(request,[fixed,moving]));
  assert.ok(!preview.text.includes(other.id));
  assert.equal(raw('action',{action:'fileReport',args:[request,3538]}).ok,false);
});

test('commercial receipt is inclusive and time review cannot expose an undelivered source',()=>{
  ask('open',{world});
  const pir='PIR-1';
  const shot=action('capture','ICEYE-X49',pir,'SAR',8653).result;
  assert.ok(!shot.bumped && shot.availableAt>shot.t);
  const request=draft(pir,[shot.id]);
  const preview=t=>ask('draft',{draft:request,t});
  const late=preview(shot.availableAt);
  assert.deepEqual(late.cites,[shot.id]);
  assert.ok(late.text.includes(shot.id));
  const before=preview(shot.availableAt-.01);
  assert.deepEqual(before.cites,[]);
  assert.ok(!before.text.includes(shot.id));
  assert.deepEqual(preview(shot.availableAt),late);
});

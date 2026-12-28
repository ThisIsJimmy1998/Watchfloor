// All decisions are made against an in-memory watch. Exercise the source
// bridge so a stale cooked script cannot accidentally satisfy these checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import '../bridge.js';
import {shotsAtFiling, citedShots, fixesAtFinding} from '../src/game.js';

const world=JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../',import.meta.url),encoding:'utf8',maxBuffer:8e6}));
const raw=(op,data={})=>JSON.parse(globalThis.watchRequest(JSON.stringify({op,...data})));
function ask(op,data) {
  const r=raw(op,data);
  assert.ok(r.ok,r.why);
  return r;
}
const action=(action,...args)=>ask('action',{action,args}).result;
const save=()=>ask('save').save;
const pir='PIR-3';
const start=()=>{
  ask('open',{world});
  return action('capture','LEGION-4',pir,'EO',3484).id;
};
const sheet=(shot,t)=>ask('worksheet',{shot,t});
function record(shot,t,note,choice=0) {
  const answers=sheet(shot,t).observables.map(({id,prompt,options})=>({id,prompt,answer:options[choice]}));
  return action('updateShot',shot,{finding:{t,note,answers,measured:choice}}).finding;
}
const draft=(id,channel='PRIMARY')=>({pir,cites:[id],action:'QUALIFY',channel,reading:'CONSISTENT',
  certainty:'POSSIBLE',limits:['single'],comment:'A second observation is needed.'});
const row=t=>ask('assess',{t}).requirements.find(r=>r.pir.id===pir);

test('rewind, replayed camera, draft, board and grade see only the worksheet then on file',()=>{
  const shot=start(), first=record(shot,3600,'Initial reading');
  const expectedGrade=ask('grade',{shot,t:3600});
  const sent=action('fileReport',draft(shot),3700).report;
  const end=row(world.duration);
  const second=record(shot,4000,'Later interpretation',1);
  assert.deepEqual(row(world.duration).review,end.review);
  assert.deepEqual(ask('grade',{shot,t:3600}),expectedGrade);
  const log=save();
  ask('open',{world,save:log,t:world.duration});
  assert.deepEqual(save(),log);
  assert.equal(sheet(shot,3599).finding,undefined);
  assert.equal(ask('shot',{shot,t:3599}).camera.finding,undefined);
  assert.equal(ask('read',{t:3599}).shots[0].exploited,false);
  assert.equal(ask('board',{t:3599,dialog:'reports'}).reports.find(x=>x.id===pir).exploited,0);
  const preview=t=>ask('draft',{t,draft:draft(shot),sources:true,replay:true});
  assert.ok(preview(3599).problems.length);
  assert.doesNotMatch(JSON.stringify(preview(3599)),/Initial reading|Later interpretation/);
  assert.equal(preview(3600).sources.rows[shot].note,first.note);
  assert.deepEqual(sheet(shot,3999).finding,first);
  assert.deepEqual(sheet(shot,4000).finding,second);
  assert.equal(preview(4000).sources.rows[shot].note,second.note);
  assert.equal(ask('report',{report:sent.id,t:4000}).report.text,sent.text);
  assert.deepEqual(row(world.duration).review,end.review);
  assert.equal(raw('action',{action:'updateShot',args:[shot,{finding:first}]}).ok,false);
  assert.deepEqual(save(),log);
});

test('same-clock edits, new orders and fixes cannot alter an earlier dispatch',()=>{
  const shot=start(), t=3600;
  const first=record(shot,t,'One');
  const sent=action('fileReport',draft(shot),t).report;
  const original=row(world.duration).review;
  const second=record(shot,t,'Two',1);
  const supplement=action('fileReport',draft(shot),t).report;
  record(shot,t,'Three',2);
  const log=save();
  log.shots.push({...log.shots[0],id:'IMG-004',t,availableAt:7000,finding:undefined});
  log.fixes.push({id:'FIX-005',t,shot});
  const game={world,log};
  assert.equal(shotsAtFiling(game,sent).length,1);
  assert.deepEqual(citedShots(game,sent)[0].finding,first);
  assert.deepEqual(citedShots(game,supplement)[0].finding,second);
  assert.deepEqual(fixesAtFinding(game,citedShots(game,sent)[0]),[]);
  assert.deepEqual(row(world.duration).versions[1],original);
  ask('open',{world,save:save(),t:world.duration});
  assert.deepEqual(row(world.duration).versions[1],original);
  assert.equal(sheet(shot,t).finding.note,'Three');
});

test('legacy saves recover only observations in filed text, starting at filing, without rewriting the log',()=>{
  const shot=start(), first=record(shot,3600,'Earlier interpretation');
  const report=action('fileReport',draft(shot),3700).report;
  record(shot,4000,'Later interpretation',1);
  const legacy=save();
  delete legacy.worksheets;
  ask('open',{world,save:legacy,t:world.duration});
  assert.equal(sheet(shot,3699).finding,undefined);
  const recovered=sheet(shot,3700).finding;
  assert.equal(recovered.recoveredFrom,report.id);
  assert.equal(recovered.note,first.note);
  assert.deepEqual(recovered.answers,first.answers);
  assert.deepEqual(save(),legacy);
  legacy.reports[0].text='Unstructured message';
  ask('open',{world,save:legacy,t:world.duration});
  assert.equal(sheet(shot,3700).finding,undefined);
  assert.equal(sheet(shot,4000).finding.note,'Later interpretation');
});

test('a failed first attempt leads to an initial retransmission, then a genuine supplement',()=>{
  const shot=start(), t=56200;
  record(shot,3500,'Single pass.');
  const failed=action('fileReport',draft(shot,'ALTERNATE'),t).report;
  assert.equal(failed.delivery.status,'failed_channel_down');
  const preview=ask('draft',{draft:draft(shot),t});
  const retry=action('fileReport',draft(shot),t).report;
  assert.equal(retry.type,'IPIR');
  assert.equal(retry.retryOf,failed.id);
  assert.equal(retry.text,preview.text);
  assert.match(retry.text,/Retransmission/);
  assert.doesNotMatch(retry.text,/supersedes/);
  const next=action('fileReport',draft(shot),t).report;
  assert.equal(next.type,'SUPIR');
  assert.match(next.text,/supersedes report 002/);
});

test('receipts and score follow actual arrival and the effective deadline across an extension',()=>{
  const shot=start(), deadline=world.pirs.find(p=>p.id===pir).deadline;
  record(shot,3500,'Single pass.');
  const report=action('fileReport',draft(shot,'COURIER'),deadline-21600+1).report;
  action('fileReport',{pir,action:'ESCALATE',comment:'Await delivery.'},deadline-10);
  for(const [t,status] of [[deadline,'transit'],[deadline+1,'delivered']]) {
    assert.equal(ask('report',{t,report:report.id}).report.receipt.status,status);
    assert.equal(ask('read',{t}).reports.find(r=>r.id===report.id).receipt.status,status);
    assert.equal(row(t).status,status);
  }
});

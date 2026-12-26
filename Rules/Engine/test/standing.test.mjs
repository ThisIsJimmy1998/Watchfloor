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
const reference=old('src/outbrief.js').match(/function standing\(world, game, t\) \{[\s\S]*?\n\}/)[0];
const original=(world,game,t,helpers)=>runInNewContext(reference+'\nstanding(world,game,t)',{world,game,t,...helpers,esc:s=>s});
const {openGame,pirsAt,requirementState}=await import('../src/game.js');
const {dtg}=await import('../src/geo.js');
const game=openGame(world,null);

function compare(t) {
  const before=ask('save',{t,high:t});
  game.log=before.save;game.save();
  const summary=ask('standing',{t});
  assert.equal(summary.at,t);
  const html=original(world,game,t,{pirsAt,requirementState,dtg});
  const rows=[...html.matchAll(/<tr><td>(.*?)<\/td>\s*<td>(.*?)<\/td>\s*<td>(.*?)<\/td>\s*<td>(.*?)<\/td><\/tr>/gs)];
  assert.equal(summary.rows.length,rows.length);
  for(const [i,r] of summary.rows.entries()){
    assert.deepEqual(Object.keys(r).sort(),['deadline','held','id','latest','pending','priority','status','title']);
    assert.deepEqual(rows[i].slice(1),[
      '<b>'+r.id+'</b> · Priority '+r.priority+' · '+r.title,dtg(r.deadline),
      String(r.held)+(r.pending?' (+'+r.pending+' on order)':''),
      r.status+(r.latest?' · '+r.latest:'')]);
  }
  assert.deepEqual(Object.keys(summary).sort(),['at','ok','rows']);
  assert.deepEqual(ask('save',{t,high:t}),before);
  return summary.rows;
}
test('summary shows the original issued requirements, split targets, vendor orders and delivery boundaries',()=>{
  ask('open',{world});
  const atStart=compare(0);
  assert.ok(atStart.length<world.pirs.length);
  action('capture','LEGION-4','PIR-2','EO',3538);
  action('capture','LEGION-4','PIR-2b','EO',3538);
  const early=compare(3538);
  assert.equal(early.find(r=>r.id==='PIR-2').held,2);
  assert.ok(!early.some(r=>r.id==='PIR-2b'));
  const commercial=action('capture','ICEYE-X49','PIR-1','SAR',8653).result;
  const bumped=action('capture','PNEO-4','PIR-3','EO',9833).result;
  assert.ok(bumped.bumped);
  assert.equal(compare(9833).find(r=>r.id==='PIR-3').pending,0);
  assert.equal(compare(commercial.availableAt-.01).find(r=>r.id==='PIR-1').pending,1);
  assert.equal(compare(commercial.availableAt).find(r=>r.id==='PIR-1').held,1);
});
test('history uses the latest watch time, including same-time ties and an extension, without consuming a decision',()=>{
  ask('open',{world});
  const pir='PIR-3', t=71000;
  const file=action=>ask('action',{action:'fileReport',args:[{pir,action,comment:'Insufficient evidence.'},t]}).report;
  file('WITHHOLD');
  const newer=file('WITHHOLD');
  file('ESCALATE');
  const save=ask('save',{t:100,high:t});
  const display=ask('read',{t:100});
  const standing=compare(t).find(r=>r.id===pir);
  assert.equal(standing.latest,newer.id);
  assert.equal(standing.status,'withheld');
  assert.equal(standing.deadline,86400);
  assert.deepEqual(ask('read',{t:100}),display);
  assert.deepEqual(ask('save',{t:100,high:t}),save);
});

// Exercise the native report menu against a disposable in-memory watch.
// No player profile, sent message or renderer is involved.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame,pirsAt,forgetGames} from '../src/game.js';
const root=new URL('../../../',import.meta.url);
const world=JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:root,encoding:'utf8',maxBuffer:8e6}));
const ctx={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),ctx);
const ask=(op,data={})=>{
  const result=JSON.parse(ctx.watchRequest(JSON.stringify({op,...data})));
  assert.ok(result.ok,result.why);return result;
};
const choices=t=>ask('board',{t,dialog:'reports'}).reports;
const row=t=>choices(t).find(p=>p.id==='PIR-3');
const act=(action,...args)=>ask('action',{action,args}).result;

test('one row per issued parent, open before closed and nearest LTIOV first, including rewind',()=>{
  forgetGames(); const game=openGame(world,null);
  ask('open',{world}); const before=ask('save');
  for(const t of [0,14785,28859,28860,49000,71822,86000,0]) {
    const ids=pirsAt(game.sim,t).sort((a,b)=>Number(t>=a.deadline)-Number(t>=b.deadline)||
      a.deadline-b.deadline||a.priority-b.priority).map(p=>p.id);
    assert.deepEqual(choices(t).map(p=>p.id),ids);
    assert.ok(!ids.includes('PIR-2b'));
  }
  assert.deepEqual(ask('save'),before);
});

test('the report menu follows real evidence, filing and historical availability, without consuming an order',()=>{
  const t=3484,pir='PIR-3';
  ask('open',{world,t,pir,asset:'LEGION-4',mode:'EO'});
  assert.equal(row(t).evidence,'No imagery held yet');
  const shot=act('capture','LEGION-4',pir,'EO',t);
  assert.equal(row(t).evidence,'1 held · none exploited');
  const sheet=ask('worksheet',{shot:shot.id,t});
  const finding={t,note:'Visible at both sites.',answers:sheet.observables.map(({id,prompt,options})=>({id,prompt,answer:options[0]}))};
  act('updateShot',shot.id,{finding});
  assert.equal(row(t).evidence,'1 exploited image to cite');
  const sent=act('fileReport',{pir,action:'DISSEMINATE',reading:'CONFIRMED',certainty:'CONFIRMED',
    channel:'PRIMARY',cites:[shot.id],limits:[],comment:'Two arrays are visible on separate pads.'},t);
  const before=ask('save');
  assert.ok(row(t).status.includes(sent.report.id));
  assert.notEqual(row(t).action,'Report');
  assert.equal(row(t-1).action,'Report');
  assert.equal(row(t-1).evidence,'No imagery held yet');
  assert.deepEqual(ask('save'),before);
});

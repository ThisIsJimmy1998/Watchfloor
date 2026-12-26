// Compare actual bundled native planning responses with 4242bba's UI.
// No external service, renderer, personal profile or saved game is used.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame,pirAt,targetsAt,forgetGames} from '../src/game.js';
import {passWindow,fit} from '../pass-plan.js';
import {supportOf,TIERS,levelRank} from '../src/sensors.js';

const root=new URL('../../../',import.meta.url);
const old=file=>execFileSync('git',['show','4242bba:frontend/'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const original=old('src/tasking-ui.js').replaceAll("from './","from '"+new URL('../src/',import.meta.url).href);
const prior=await import('data:text/javascript;base64,'+Buffer.from(original).toString('base64'));
const world=JSON.parse(old('tests/fixtures/world-42.json'));
forgetGames();
const game=openGame(world,null);
const runtime={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),runtime);
const ask=(op,data={})=>{
  const result=JSON.parse(runtime.watchRequest(JSON.stringify({op,...data})));
  assert.ok(result.ok,result.why);
  return result;
};
const selected='LEGION-4';
const plan=(pir,t)=>ask('read',{pir,t,asset:selected,plan:true}).plan.windows;
const offer=(row,t)=>ask('passOffer',{asset:row.asset,pir:row.pir,id:row.id,t}).window;
ask('open',{world});

test('forecast capability is the original clear-evidence limit and keeps radar and EO restrictions',()=>{
  for(const pir of world.pirs)for(const mode of ['EO','IR','SAR','ISAR'])for(const [i,tier] of TIERS.entries()){
    const shot={mode,gsd:[4,2,.8,.2][i],visible:1,pir:pir.id};
    const forecast=fit(pir,mode,tier,false);
    assert.deepEqual(forecast,prior.fit(pir,mode,tier));
    assert.equal(forecast.tone==='green',levelRank(supportOf(pir,shot).level)>=levelRank(pir.level));
    assert.deepEqual(fit(pir,'EO',tier,true),prior.fit(pir,'EO',tier,true));
  }
});

test('each advertised original pass has the same forecast, active effects and first receipt',()=>{
  const before=ask('save');
  let checks=0;
  const examples=new Set;
  for(const t of [0,2400,12200,28859,28860,36000,57190,71822])for(const p of targetsAt(game.sim,t)){
    if(p.deadline<=t)continue;
    const windows=plan(p.id,t);
    for(const row of prior.passRows(world,game,p,t,14)){
      const key=p.id+'/'+row.sat.id+'/'+row.pass.start;
      const next=windows[row.sat.id]?.find(r=>r.id===key);
      assert.ok(next,key);
      for(const name of ['start','status','fit','delay','receipt','late','deliveryLate','provisional','cloud']){
        assert.deepEqual(next[name],row[name],key+'/'+name);
        if(row[name]===true)examples.add(name);
      }
      assert.equal(next.peak,row.pass.tca);
      assert.equal(next.elevation,row.pass.maxElevation);
      assert.equal(next.gsd,row.pass.gsd);
      assert.equal(next.mode,row.pass.mode);
      assert.equal(next.dark,!!row.pass.dark);
      assert.deepEqual(next.risk,row.risk?.p?{p:row.risk.p,site:row.risk.parts[0].name}:null);
      if(row.status.down || row.late){
        assert.equal(next.first,null);
        assert.equal(next.best,null);
      }else{
        assert.ok(next.first>=t && next.first>=row.start && next.first<p.deadline);
        assert.ok(next.best>=next.first && next.best<=next.end && next.best<p.deadline);
      }
      assert.ok(!('dazzle' in next || 'jam' in next || 'variant' in next));
      checks++;
    }
  }
  assert.ok(checks>=100);
  for(const k of ['deliveryLate','provisional','late'])assert.ok(examples.has(k),k);
  assert.equal(ask('read',{asset:selected,pir:'PIR-1',t:0}).plan,undefined);
  assert.equal(ask('read',{asset:'MQ9-1',pir:'PIR-1',t:0,plan:true}).plan.windows,undefined);
  assert.deepEqual(ask('save'),before);
});

test('forecast and final click respect jamming, recovery and rewind without disclosing future outages',()=>{
  const p='PIR-3',sat='CAPELLA-14',before=ask('save');
  const known=plan(p,28859)[sat][0];
  assert.equal(known.status.down,false);
  assert.ok(offer(known,28859).best>28859);
  const blocked=offer(known,28860);
  assert.equal(blocked.status.down,true);
  assert.equal(blocked.fit.text,'No access');
  assert.equal(blocked.best,null);
  assert.equal(blocked.first,null);
  assert.deepEqual(plan(p,28859)[sat][0],known);
  const original=prior.passRows(world,game,pirAt(game.sim,p,28860),28860,14).find(r=>r.sat.id===sat);
  const overlap={...original.pass,end:original.status.until+60};
  const recovery=passWindow(world,game.sim,original.sat,28860,overlap);
  assert.deepEqual(recovery,prior.passWindow(world,game.sim,original.sat,28860,overlap));
  assert.equal(recovery.start,original.status.until);
  assert.equal(recovery.status.down,false);
  assert.equal(offer(known,known.end),null);
  assert.deepEqual(ask('save'),before);
});

test('delivery after deadline remains visible and passing peak reduces forecast quality',()=>{
  const late=plan('PIR-2',0)['UMBRA-07'][0];
  assert.ok(!late.late && late.deliveryLate);
  assert.equal(late.receipt,late.start+world.meta.commercial_latency_hours*3600);
  assert.ok(offer(late,late.peak).receipt>late.receipt);
  const peak=plan('PIR-1',0)[selected][0], last=offer(peak,peak.end-1);
  assert.ok(last.gsd>peak.gsd);
  assert.equal(last.best,peak.end-1);
  assert.equal(last.first,last.best);
  assert.equal(offer(peak,peak.end),null);
});

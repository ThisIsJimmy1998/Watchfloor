// Simulated provider choices drive the exact script embedded in the game.
// node test/agent-day.mjs ../../Saved/QA/Standard42.json ../../Saved/QA/Heavy14.json
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const cases = process.argv.slice(2);
assert.ok(cases.length, 'Pass one or more Standard or Heavy exercise JSON files.');
for(const name of cases){
 const world=JSON.parse(readFileSync(name,'utf8'));
 const ctx={};runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),ctx);
 const ask=(op,data={})=>{const out=JSON.parse(ctx.watchRequest(JSON.stringify({op,...data})));if(!out.ok)throw Error(op+' '+out.why);return out};
 const day={t:world.duration};
 const initial=ask('open',{world});
 const total=world.pirs.length;
 assert.equal(initial.pirs.filter(p=>!p.parent).length,total/2);
 let t=0,n=0,issued=0,nondefault=0,seen=new Set();
 for (let i=0;i<120;i++) {
   const a=ask('agentNext',{t,high:t});
   if (a.next<0) break;
   if (!a.due){assert.ok(a.next>t);t=a.next;continue;}
   assert.equal(a.next,t);assert.ok(!seen.has(a.id));seen.add(a.id);
   const d=JSON.parse(a.prompt.split('\n').at(-1));
   const payload={id:a.id,t,high:t};
   if(a.role==='red') {
    assert.ok(d.options.length);
    payload.choice=d.options.at(-1).choice;
    if(payload.choice!=='c1')nondefault++;
   }else{
    payload.message='Update received. Review the watch log for details.';
    issued+=d.issued?.length||0;
   }
   const result=ask('agentCommit',payload);
   assert.equal(result.source,'model');
   if(++n%5===0) {
     const {save}=ask('save',{t,high:t}),post=ask('agentNext',{t,high:t});
     ask('open',{world,t,save});assert.deepEqual(ask('agentNext',{t,high:t}),post);
     assert.ok(!ask('agentNext',{t:0,high:t}).due);
   }
 }
 assert.equal(issued,total);
 const log=ask('save',day).save;assert.equal(log.agents.length,n);
 const orders=ask('redOrders',day);
 assert.equal(orders.counts.red+orders.counts.white,n);
 const views=['events','redOrders','assess','debriefReplay','outbrief'];
 const saved=views.map(k=>ask(k,{...day,limit:9999}));
 ask('open',{t:day.t,world,save:log});
 for(const [i,k] of views.entries())assert.deepEqual(ask(k,{...day,limit:9999}),saved[i],k);
 const reopened=ask('agentNext',{t:day.t,high:day.t});assert.equal(reopened.next,-1);
 assert.ok(orders.stages.every(s=>s.moves.every(m=>m.source==='Model')));
 console.log(name,issued,'PIRs,',orders.counts.red,'Red orders ('+nondefault+' variant choices),',orders.counts.white,'White announcements,',Math.trunc(n/5)+1,'reopens, all replay checks passed.');
}

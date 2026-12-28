import fs from 'node:fs';
import assert from 'node:assert/strict';
import {simulate} from '../src/game.js';
import {agentNext,agentCommit} from '../src/agent-cells.js';
const world=JSON.parse(fs.readFileSync(new URL('../../../Saved/QA/Standard42.json',import.meta.url)));
// Use the generated Standard watch for actual deployments. The submitted
// replies use choice IDs from each ticket, never asset coordinates or effects.
function game(log={}) {
  const g={log:{command:1,commandSeed:17,redWatch:2,...log},world,
    save(){this.sim=simulate(this.world,this.log);}};
  g.save();
  return g;
}
const get=(g,t)=>agentNext(g,{t,high:t});
const commit=(g,t,pick,plan='screen')=>{
  const a=get(g,t);
  assert.equal(a.role,'red');
  const data=JSON.parse(a.prompt.split('\n').at(-1));
  const selected=pick(data.options,data);
  const reply=agentCommit(g,{t,high:t,id:a.id,decision:{plan,orders:selected.map(o=>o.choice)}});
  assert.equal(reply.source,'model',JSON.stringify(selected));
  const r=g.sim.red.find(d=>d.t===t);
  assert.equal(r.plan,plan);assert.deepEqual(r.moves.map(m=>m.type),selected.map(m=>m.type));
  return r.moves;
};
const ref=game(),t0=ref.sim.red[0].t;
const data=JSON.parse(get(ref,t0).prompt.split('\n').at(-1));

const seen=new Set();
for (const item of data.options){
  const tag=item.type==='SAT_INTERRUPTION'?item.rationale.split('.')[0]:item.type;
  if(seen.has(tag))continue;
  const g=game();
  const [m]=commit(g,t0,()=>[item],'recon');

  if (m.type.startsWith('UAS_')){
    const f=g.sim.redWatch.flights.find(f=>f.id.startsWith('SCOUT-') && f.type===m.scout && f.from===m.from);
    assert.ok(f);assert.ok(g.sim.redWatch.reports.some(r=>r.observer===f.id));
  }
  if (m.type==='DECOY')assert.ok(g.sim.effects.some(e=>e.kind==='ccd' && e.target===m.target && e.from===m.from));
  if (m.type==='SAT_INTERRUPTION')assert.ok(g.sim.satOutages.some(o=>o.sat===m.target));
  if (m.type==='DOWNLINK_DEGRADATION')assert.ok(g.sim.effects.some(e=>e.kind==='downlink'&&e.target===m.target));
  assert.deepEqual(g.sim.red,simulate(world,JSON.parse(JSON.stringify(g.log))).red);
  seen.add(tag);
}
const g=game({orders:[{asset:'MQ9-1',pir:'PIR-3',id:'Act',profile:'close',t:0}]});
commit(g,t0,list=>[list.find(m=>m.type==='FIGHTER_CAP'&&m.target==='C'),list.find(m=>m.type==='DECOY'&&m.target==='A')]);
let t=t0,moved=false,redeployment=false;
for(let k=0;k<18;++k){
  t=g.sim.red.find(r=>r.t>t)?.t;if(!t)break;
  const a=get(g,t);if(a.role!=='red')continue;
  const [m]=commit(g,t,(list,state)=>{
    const cand=list.find(m=>m.type==='FIGHTER_RETASK'&&m.target==='A') || list.find(m=>m.type==='SAM_REDEPLOY') || list.at(-1);
    if(cand.type==='FIGHTER_RETASK') assert.notEqual(state.trigger,'Scheduled review');
    return [cand];
  },'screen');
  if (m.type==='SAM_REDEPLOY') {
    redeployment=true;
    assert.ok(g.sim.effects.some(e=>e.kind==='system' && e.target===m.target && e.from===m.from));
  }
  if (m.type==='FIGHTER_RETASK') {
    moved=true;
    const old=g.sim.redWatch.fighters.find(f=>f.id===m.relieves);
    assert.equal(old.end,t);
    assert.equal(old.until,m.until);
    assert.equal(g.sim.effects.find(e=>e.system?.sortie===m.relieves).until,t);
    assert.equal(g.sim.effects.find(e=>e.system?.sortie===m.sortie).from,m.from);
  }
}
assert.ok(moved && redeployment);
for (const kind of ['DECOY','UAS_HALE','UAS_MALE','REROUTE','DOWNLINK_DEGRADATION','FIGHTER_CAP','SURFACE_PICKET','COMMS_DISRUPTION','HOLD'])
  assert.ok(seen.has(kind),kind);
console.log('Red deployment, observation, command and replay checks passed.');

// Repeat the same opening while changing only the plan seed and player activity.
// Run on generated Standard42 and Heavy14 exercises. No models or network.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {simulate} from '../src/game.js';
import {agentNext,agentCommit} from '../src/agent-cells.js';

const paths=process.argv.slice(2);
assert.ok(paths.length,'Supply Standard42.json and Heavy14.json');
const seeds=48;
for(const path of paths) {
  const world=JSON.parse(readFileSync(path,'utf8'));
  const before=JSON.stringify(world);
  const run=log=>({world,log,sim:simulate(world,log),save(){this.sim=simulate(world,log);}});
  const log={command:1,commandSeed:18,redWatch:2};
  const base=run(log);
  const t=base.sim.red[0].t;
  const next=(g,t)=>agentNext(g,{t,high:t});
  const hidden=run({...log,shots:[{t:t-1,comment:'PRIVATE'}],
    orders:[{id:'future',asset:'MQ9-1',pir:'PIR-2',profile:'close',t:t+10}],
    reports:[{action:'WITHHOLD',channel:'PRIMARY',t:0,comment:'PRIVATE'},
      {channel:'COURIER',t:0,comment:'PRIVATE'}]});
  assert.deepEqual(next(base,t),next(hidden,t));
  const outcomes=new Set();
  for(const review of base.sim.red) {
    const {t}=review, ticket=next(base,t);
    if(ticket.role!=='red')continue;
    assert.doesNotMatch(ticket.prompt,/PIR-|PRIVATE|variant|truth|LTIOV|MQ9-1|latitude|longitude/);
    const {options}=JSON.parse(ticket.prompt.split('\n').at(-1));
    for(const [label,kind] of [['Laser dazzle','dazzle'],['Radar jamming','jam']]){
      if(outcomes.has(kind))continue;
      const o=options.find(x=>x.rationale.startsWith(label));
      if(!o)continue;
      const copy=run({...log});
      assert.equal(agentCommit(copy,{t,high:t,id:ticket.id,decision:{plan:'disrupt',orders:[o.choice]}}).source,'model');
      assert.ok(copy.sim.satOutages.some(x=>x.sat===o.target && x.kind===kind && x.from>=t));
      outcomes.add(kind);
    }
  }
  assert.equal(outcomes.size,2);
  const orders=world.assets.slice(0,6).map(({id:asset},i)=>({
    id:'launch-'+i,asset,pir:'PIR-'+(1+i%3),t:0,profile:'close',runway:true
  }));
  const sets=[new Set(),new Set(),new Set()], sizes=[0,1,6];
  let different=0,active=0;
  for(let seed=1;seed<=seeds;seed++){
    const runs=sizes.map((count,i)=>{
      const data={...log,commandSeed:seed,orders:orders.slice(0,count)};
      const sim=simulate(world,data);
      assert.equal(sim.rejections.length,0);
      if(seed===1)assert.deepEqual(sim.red,simulate(world,JSON.parse(JSON.stringify(data))).red);
      const ordersTaken=sim.red.flatMap(r=>r.moves.filter(m=>m.type!=='HOLD').map(m=>m.type+'/'+m.target));
      const key=ordersTaken.join('|');
      sets[i].add(key);
      if(count && sim.red.some(r=>r.trigger!=='Scheduled review'))active++;
      return key;
    });
    different+=runs.slice(1).filter(key=>key!==runs[0]).length;
  }
  assert.equal(JSON.stringify(world),before);
  assert.ok(sets.every(set=>set.size>seeds*.8) && different>seeds*1.6);
  console.log(JSON.stringify({scenario:world.seed,exercises:seeds*3,launchCounts:sizes,
    distinctOrderSequences:sets.map(s=>s.size),sameSeedComparisons:seeds*2,different,active,
    interruptionEffects:[...outcomes],hiddenInputsExcluded:true,seedPreserved:true}));
}

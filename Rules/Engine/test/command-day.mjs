// Exercise the packaged command protocol without credentials or a network.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const worlds=process.argv.slice(2);
assert.ok(worlds.length,'Supply Standard42.json and Heavy14.json');
for (const name of worlds) {
  const world=JSON.parse(readFileSync(name,'utf8'));
  const vm={};
  runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),vm);
  const send=(op,data={})=>JSON.parse(vm.watchRequest(JSON.stringify({op,...data})));
  const ask=(op,data)=>{const reply=send(op,data);assert.ok(reply.ok,reply.why);return reply;};
  const next=t=>ask('agentNext',{t,high:t});
  const save=t=>ask('save',{t,high:t}).save;
  const act=(action,...args)=>ask('action',{action,args});
  const day={t:world.duration};
  const start=commandSeed=>ask('open',{world,commandSeed});
  const initial=start(17);
  assert.equal(initial.command,true);
  assert.equal(initial.pirs.filter(p=>!p.parent).length,world.pirs.length/2);
  const idle=ask('redOrders',day);
  start(363);
  assert.notDeepEqual(ask('redOrders',day).stages,idle.stages);
  start(17);
  assert.deepEqual(ask('redOrders',day),idle);
  for(const [asset,pir] of [['MQ9-1','PIR-3'],['MQ9-2','PIR-1'],['MQ9-3','PIR-2']])
    act('order',asset,pir,'close',0);
  assert.notDeepEqual(ask('redOrders',day).stages,idle.stages);

  // Corrupt pairs must fall back atomically and cannot be submitted twice.
  const base=save(0);
  const first=next(0).next, slot=next(first);
  assert.equal(slot.field,'command');
  const bad={t:first,high:first,id:slot.id,decision:{plan:'screen',orders:['c1','c1']}};
  assert.equal(ask('agentCommit',bad).source,'scripted');
  assert.equal(send('agentCommit',bad).ok,false);
  assert.equal(save(first).agents[0].orders,undefined);
  ask('open',{world,save:base});

  let t=0,calls=0,pairs=0,contact=0,white=0,plan,requested=false,checked=false;
  const extension=world.pirs[0].deadline-1800.5;
  const ids=new Set(), types=new Set();
  while(calls<100) {
    const ticket=next(t);
    if (!requested && (ticket.next<0 || ticket.next>extension)) {
      t=extension;
      act('fileReport',{action:'ESCALATE',pir:'PIR-1',comment:'PRIVATE ANALYST NOTE'},t);
      requested=true;
      continue;
    }
    if (ticket.next<0) break;
    if (!ticket.due) {assert.ok(ticket.next>t);t=ticket.next;continue;}
    assert.equal(ticket.next,t);
    assert.ok(!ids.has(ticket.id));ids.add(ticket.id);
    const state=JSON.parse(ticket.prompt.split('\n').at(-1));
    assert.doesNotMatch(ticket.prompt,/PRIVATE ANALYST NOTE|commandSeed|fallback|groundTruth/);
    const {options}=state;
    assert.ok(options.length>1);
    let decision;
    if(ticket.field==='command') {
      assert.doesNotMatch(ticket.prompt,/PIR-|reportText|worksheet|variant":|truth":/);
      if(plan) assert.equal(state.plan,plan);
      if(state.trigger!=='Scheduled review') contact++;
      const preferred=['REROUTE','UAS_MALE','UAS_HALE','DECOY','FIGHTER_CAP','SAT_INTERRUPTION'];
      const pick=preferred.flatMap(type=>options.filter(o=>o.type===type && !types.has(type)))[0] || options[0];
      const orders=[pick.choice];
      if(pick.pairs?.length) {orders.push(pick.pairs[0]);pairs++;}
      for(const id of orders) types.add(options.find(o=>o.choice===id).type);
      plan=state.trigger==='Scheduled review'?'recon':'screen';
      decision={plan,orders};
    } else {
      assert.equal(ticket.field,'ruling');
      white++;
      const choice=state.kind==='extension'?'partial':options.at(-1).id;
      decision={ruling:choice,reason:'Current exercise conditions warrant this adjustment.'};
      const wait=ask('cue',{mode:'auto',t,from:t-.25,high:t-.25,limit:t});
      assert.notEqual(wait.cue?.t,t);
    }
    const params={t,high:t,id:ticket.id,decision};
    assert.equal(ask('agentCommit',params).source,'model',JSON.stringify({t,decision}));
    assert.equal(send('agentCommit',params).ok,false);
    calls++;
    if (state.kind==='extension') {
      const read=ask('read',{t});
      const receipt=read.reports.at(-1).adjudication;
      assert.equal(receipt.ruling,'partial');
      assert.equal(receipt.deadline,world.pirs[0].deadline+world.meta.extension_hours*1800);
      assert.equal(read.pirs.find(p=>p.id==='PIR-1').deadline,receipt.deadline);
      checked=true;
    }
    if(calls%5===0) {
      const record=save(t), checkpoint=next(t);
      assert.equal(record.commandSeed,17);
      ask('open',{world,save:record,t});
      assert.deepEqual(next(t),checkpoint);
      assert.equal(ask('agentNext',{t:0,high:t}).due,false);
    }
  }
  assert.ok(calls<100 && pairs && contact && white>1 && checked);
  const record=save(day.t);
  assert.equal(record.agents.length,calls);
  assert.doesNotMatch(JSON.stringify(record.agents),/PRIVATE ANALYST NOTE|prompt|API key/);
  const views=['events','redOrders','assess','debriefReplay','outbrief'];
  const result=views.map(op=>ask(op,{...day,limit:9999}));
  const summary=result[1];
  assert.ok(summary.stages.every(s=>s.count===s.moves.length));
  assert.equal(summary.counts.red+summary.counts.white,calls);
  assert.match(result.at(-1).html,/White Cell rulings/);
  ask('open',{world,save:record,...day});
  assert.equal(next(day.t).next,-1);
  for(const [i,op] of views.entries()) assert.deepEqual(ask(op,{...day,limit:9999}),result[i],op);
  console.log(world.pirs.length,'PIRs,',calls-white,'Red decisions,',pairs,'pairs,',contact,'contact reviews,',white,'White rulings, full replay identical.',[...types].join(' '));
}

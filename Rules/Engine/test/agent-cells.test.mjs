// Compare the actual Unreal bundle to the source bridge. All replies in
// these tests are local stand-ins. No keys, network or wall clock involved.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import '../bridge.js';

const world = JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../',import.meta.url), maxBuffer:8e6}));
const player = {};
runInNewContext(readFileSync(new URL('../../../Content/Rules/watch.js',import.meta.url),'utf8'),player);
function ask(op, data={}, ok=true) {
  const req = JSON.stringify({op,...data});
  const reply = JSON.parse(player.watchRequest(req));
  assert.deepEqual(reply,JSON.parse(globalThis.watchRequest(req)),op+' bundle parity');
  assert.equal(reply.ok,ok,reply.why || op);
  return reply;
}
const next = (t,high=t) => ask('agentNext',{t,high});
const facts = item => JSON.parse(item.prompt.split('\n').at(-1));
const commit = ({id,next:t}, data, ok=true) => ask('agentCommit',{id,t,high:t,...data},ok);
const save = t => ask('save',{t,high:t});
const end = {t:world.duration};
const events = t => ask('events',{t,limit:4096}).events;
const open = (params={}) => ask('open',{world,...params});
const message = 'Review the reporting deadlines for the newly issued requirements.';

test('White sees only issued facts and adds an announcement without modifying the ruling or score',()=>{
  open();
  const checkpoint = next(0);
  assert.equal(checkpoint.role,'white');
  const issued = world.pirs.filter(p=>!p.issued);
  assert.deepEqual(facts(checkpoint).issued.map(p=>p.id),issued.map(p=>p.id));
  assert.doesNotMatch(JSON.stringify(facts(checkpoint)),/PIR-4|truth|twist|redWatch|orders|score|COMBATANTS/);
  const opening = events(0).find(e=>e.kind==='inject');
  const assessment = ask('assess',end);
  assert.equal(commit(checkpoint,{message}).source,'model');
  const updated = events(0).find(e=>e.id===opening.id);
  assert.equal(updated.text,'White Cell · '+message+'\n'+opening.text);
  assert.deepEqual(ask('assess',end),assessment);
  assert.deepEqual(next(0),{ok:true,due:false,next:1200,counts:{red:0,white:1,fallback:0}});
  commit(checkpoint,{message},false);
  assert.equal(save(0).save.agents.length,1);
  // Delivery stops exactly at an injected PIR, before consuming its alert.
  const t = world.pirs.find(p=>p.issued).issued;
  const slot = next(t);
  assert.equal(slot.role,'white');
  assert.equal(facts(slot).issued.length,1);
  assert.equal(facts(slot).issued[0].id,'PIR-4');
  assert.doesNotMatch(slot.prompt,/PIR-5|PIR-6/);
  const hold = {passes:'off',events:false};
  const jump = ask('cue',{mode:'manual',from:0,t:0,high:0,limit:t,hold});
  assert.equal(jump.t,t);
  assert.equal(jump.cue,null);
  assert.equal(jump.deferred,true);
  assert.deepEqual(save(t).cues.raised,[]);
  const shown = ask('cue',{mode:'manual',from:t,t,high:t,hold,limit:-1}).cue;
  assert.equal(shown.pir,'PIR-4');
  const update = 'PIR-4 has been issued. Review the new deadline.';
  assert.equal(commit(slot,{message:update}).source,'model');
  const after = ask('read',{t}).cue;
  assert.equal(after.key,shown.key);
  assert.equal(after.detail,'White Cell · '+update+'\n'+shown.detail);
});

test('Red selects a different legal action, its effect occurs, and recorded actions survive replay and reload',()=>{
  open();
  const t = 1200;
  assert.equal(next(t-0.1).due,false);
  const red = next(t);
  assert.equal(red.role,'red');
  assert.equal(red.next,t);
  const {options} = facts(red);
  assert.equal(options[0].target,'UMBRA-07');
  assert.equal(options[1].target,'BASA');
  assert.equal(options[1].type,'UAS_RECON');
  assert.doesNotMatch(red.prompt,/PIR-|issued|truth|twist|reports":|readings|fixes|orders":|evidence|watchId/);
  assert.equal(new Set(options.map(x=>x.type+'/'+x.target)).size,options.length);
  const prior=save(t);
  assert.equal(prior.save.agents,undefined);
  const deferred=ask('cue',{mode:'manual',t:0,high:0,limit:t,hold:{passes:'off',events:false}});
  assert.equal(deferred.t,t);
  assert.equal(deferred.deferred,true);
  assert.equal(deferred.cue,null);
  commit(red,{choice:'c2',id:'another watch'},false);
  commit(red,{choice:'c2',high:t+1},false);
  assert.deepEqual(save(t).save,prior.save);
  const before=events(t);
  assert.equal(commit(red,{choice:'c2',type:'DECEPTION',target:'wrong',api_key:'DO_NOT_SAVE_THIS'}).source,'model');
  assert.deepEqual(events(t),before);
  assert.equal(next(t).due,false);
  assert.equal(next(t-1,t).due,false);
  assert.equal(next(t-1,t).prompt,undefined);
  assert.equal(next(t-1,t).counts.red,0);
  const record=save(t).save;
  assert.deepEqual(Object.keys(record.agents[0]).sort(),['provenance','role','source','t','target','type']);
  const orders=ask('redOrders',end);
  assert.equal(orders.stages[0].moves[0].target,'BASA');
  assert.equal(orders.stages[0].moves[0].source,'Model');
  assert.equal(orders.counts.red,1);
  assert.ok(events(7680).some(e=>e.t===7680 && e.kind==='counter_recon' && e.base==='BASA'));
  assert.equal(ask('redOrders',{t},false).why,'The watch is still running.');
  for (const op of ['read','standing','board']) {
    const ui=JSON.stringify(ask(op,{t}));
    assert.doesNotMatch(ui,/DO_NOT_SAVE_THIS|provenance":"OBS-|UAS_RECON|White Cell controller|fictional strategy game/);
  }
  open({t,save:record});
  assert.equal(next(t).due,false);
  assert.deepEqual(ask('redOrders',end),orders);
  assert.deepEqual(save(t).save,record);
  commit(red,{choice:'c1'},false);
  // A real tasking command recomputes the simulation including Red's order.
  ask('action',{action:'order',args:['RQ170-1','PIR-2b','close',t+50]});
  assert.equal(ask('redOrders',end).stages[0].moves[0].target,'BASA');
  assert.equal(save(t+50).save.orders.length,1);
});

test('bad output and provider failures preserve scripted effects, avoid duplicate calls and expose no response data',()=>{
  open();
  const old=ask('redOrders',end);
  const original=events(0).find(e=>e.kind==='inject');
  assert.equal(commit(next(0),{message:'A new deadline for PIR-9 at 2359Z.'}).source,'scripted');
  assert.equal(events(0).find(e=>e.id===original.id).text,original.text);
  assert.equal(commit(next(1200),{choice:'c999',message:'<bad>'}).source,'scripted');
  const slot=next(next(1200).next);
  assert.equal(commit(slot,{choice:'c2',fallback:true}).source,'scripted');
  const data=save(slot.next).save;
  assert.doesNotMatch(JSON.stringify(data),/2359Z|<bad>|PIR-9|c999|c2/);
  const current=ask('redOrders',end);
  assert.equal(current.stages[0].moves[0].source,'Scripted fallback');
  assert.deepEqual(current.stages.flatMap(s=>s.moves.map(m=>m.effect)),old.stages.flatMap(s=>s.moves.map(m=>m.effect)));
  assert.deepEqual(current.counts,{red:0,white:0,fallback:3});
  open({save:data,t:slot.next});
  assert.equal(next(slot.next).due,false);
  assert.deepEqual(ask('redOrders',end),current);
  assert.equal(next(world.duration).next,-1);
  assert.equal(next(0,world.duration).prompt,undefined);
  // A fresh replay of the seed or a legacy watch has no provider history.
  open();
  assert.deepEqual(ask('redOrders',end),old);
});


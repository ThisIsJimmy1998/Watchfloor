import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {simulate, pirAt, effectsAt, canEscalate, openGame, forgetGames} from '../src/game.js';
import {whiteCases, whiteExtension} from '../src/white-cases.js';
import {agentNext, agentCommit} from '../src/agent-cells.js';
import {actionsFor, ACTIONS, fileReport} from '../src/reporting.js';
import {debriefReplay} from '../debrief-replay.js';

const world=JSON.parse(execFileSync('git',['show','98f2c95:frontend/tests/fixtures/world-42.json'],
  {cwd:new URL('../../../',import.meta.url),maxBuffer:8e6}));
const pir='PIR-1', t=32998.5, request={pir,t};
const connected={command:1,escalations:[request]};
const respond=(ticket,ruling,overrides={})=>({role:'white',event:ticket.id,t:ticket.t,source:'model',
  ruling,message:'Collection is still pending.',...overrides});

test('legacy watches retain guaranteed extensions while command watches weigh restrictions',()=>{
  const offline=simulate(world,{escalations:[request]}), fallback=simulate(world,connected);
  assert.deepEqual(whiteCases(offline),[]);
  assert.equal(whiteExtension(offline,pir,t),null);
  assert.equal(actionsFor({log:{}}),ACTIONS);
  assert.equal(whiteExtension(fallback,pir,t).source,'scripted');
  assert.equal(pirAt(offline,pir,t).deadline,47400);
  assert.equal(pirAt(fallback,pir,t).deadline,40200);
  assert.match(whiteExtension(fallback,pir,t).reason,/service disruption/);
});

test('local White distinguishes absent, timely and late collection and preserves an adjudicated request',()=>{
  const quiet={...world,white_events:[]};
  for (const [delivery,ruling] of [[null,'deny'],[34500,'partial'],[40700,'grant'],[48000,'deny']]) {
    const shots=delivery ? [{pir,t:t-1,availableAt:delivery}] : [];
    const sim=simulate(quiet,{...connected,shots}), ticket=whiteCases(sim).find(c=>c.kind==='extension');
    const receipt=whiteExtension(sim,pir,t);
    assert.equal(receipt.ruling,ruling);
    assert.equal(receipt.reason,ticket.fallback.message);
    const row=respond(ticket,ruling,{source:'scripted',message:ticket.fallback.message});
    const resolved=simulate(quiet,{...connected,agents:[row],shots:[...shots,{pir,t,availableAt:t}]});
    assert.deepEqual(whiteExtension(resolved,pir,t),receipt);
  }
});

test('local White protects scarce aircraft and staggers multiple satellite disruptions',()=>{
  const sim=simulate(world,{command:1});
  const abort=whiteCases(sim).find(c=>c.id.includes('GROUND_ABORT'));
  const pick=abort.options.find(o=>o.id===abort.fallback.ruling);
  assert.ok(pick.ready>abort.options[0].ready);
  assert.ok(effectsAt(sim,abort.t).nmc.has(pick.target));
  const first=world.white_events[0], next={...first,id:'WC-SECOND',t:first.t+60};
  const overlap=simulate({...world,white_events:[first,next]},{command:1});
  const second=whiteCases(overlap).find(c=>c.id.includes(next.id));
  assert.equal(second.fallback.ruling,'defer');
  assert.match(second.fallback.message,/Another satellite/);
  assert.equal(overlap.white[1].at,next.t+1800);
  assert.equal(whiteCases(overlap).length,2);
});

test('an exact-time extension request is binding, visible in replay, private and limited even if denied',()=>{
  forgetGames();
  const game=openGame(world,null);
  game.log.command=1;
  game.save();
  assert.ok(fileReport(world,game,{action:'ESCALATE',pir,comment:'PRIVATE WORKSHEET'},t).ok);
  const ticket=whiteCases(game.sim).find(c=>c.kind==='extension');
  assert.equal(ticket.t,t);
  assert.doesNotMatch(JSON.stringify(ticket),/PRIVATE WORKSHEET/);
  assert.deepEqual(ticket.options.map(o=>o.id),['grant','partial','deny']);
  const clock={t,high:t};
  const slot=agentNext(game,clock);
  assert.equal(slot.role,'white');
  assert.equal(slot.next,t);
  assert.doesNotMatch(slot.prompt,/PRIVATE WORKSHEET|fallback/);
  const commit={...clock,id:slot.id,
    decision:{ruling:'deny',reason:'Collection is still pending.',deadline:999999}};
  assert.equal(agentCommit(game,commit).source,'model');
  assert.equal(agentCommit(game,commit).ok,false);
  const receipt=whiteExtension(game.sim,pir,t);
  assert.equal(receipt.ruling,'deny');
  assert.equal(receipt.source,'model');
  assert.equal(receipt.deadline,33000);
  assert.equal(pirAt(game.sim,pir,t).deadline,33000);
  assert.equal(canEscalate(world,game,pir,t).ok,false);
  assert.ok(!whiteCases(game.sim).some(c=>c.id===ticket.id));
  const event=game.sim.events.find(e=>e.caseId===ticket.id);
  assert.equal(event.t,t);
  assert.match(event.detail,/Collection is still pending/);
  assert.match(event.detail,/imagery available/);
  const replay=debriefReplay(world,game,world.duration);
  const report=replay.events.find(e=>e.lane===3 && e.t===t);
  assert.match(report.detail,/Extension denied/);
  assert.doesNotMatch(report.detail,/extension granted/i);
  const reload=simulate(world,JSON.parse(JSON.stringify(game.log)));
  assert.deepEqual(whiteExtension(reload,pir,t),receipt);
});

test('provider failure saves the actual local outcome, with a reason and without invalid model data',()=>{
  forgetGames();
  const game=openGame(world,null), clock={t,high:t};
  Object.assign(game.log,structuredClone(connected));
  game.save();
  const {id}=agentNext(game,clock);
  const local=whiteExtension(game.sim,pir,t);
  assert.equal(agentCommit(game,{...clock,id,decision:{ruling:'unlimited',reason:'private data'}}).source,'scripted');
  const [saved]=game.log.agents;
  assert.equal(saved.ruling,local.ruling);
  assert.equal(saved.message,local.reason);
  assert.deepEqual(whiteExtension(game.sim,pir,t),local);
  assert.doesNotMatch(JSON.stringify(saved),/unlimited|private data/);
});

test('only the offered deadlines are legal and later imagery cannot influence a ruling',()=>{
  const log={...connected,shots:[{pir,t:t-1,availableAt:t+12},{pir,t:t+20,availableAt:t+33}]};
  const ticket=whiteCases(simulate(world,log)).find(c=>c.kind==='extension');
  assert.equal(ticket.facts.pending,1);
  for (const [ruling,deadline] of [['partial',40200],['grant',47400],['unlimited',40200]]) {
    const sim=simulate(world,{...log,agents:[respond(ticket,ruling,{deadline:999999,pir:'PIR-3'})]});
    assert.equal(pirAt(sim,pir,t-0.1).deadline,33000);
    assert.equal(pirAt(sim,pir,t).deadline,deadline);
    assert.equal(whiteExtension(sim,pir,t).source,ruling==='unlimited'?'scripted':'model');
  }
});

test('White can redirect or defer an eligible disruption once, without choosing arbitrary assets',()=>{
  const sim=simulate(world,{command:1});
  const ticket=whiteCases(sim)[0], [first,second]=ticket.options;
  assert.equal(ticket.kind,'inject');
  assert.ok(!ticket.facts.issuedOpen.some(p=>p.pir==='PIR-4'));
  const choose=ruling=>simulate(world,{command:1,agents:[respond(ticket,ruling,{target:'bogus',deferUntil:99999})]});
  const redirected=choose(second.id), deferred=choose('defer');
  assert.ok(effectsAt(redirected,ticket.t).satDown.has(second.target));
  assert.ok(!effectsAt(redirected,ticket.t).satDown.has(first.target));
  assert.ok(!effectsAt(deferred,ticket.t).satDown.has(first.target));
  assert.ok(effectsAt(deferred,ticket.t+1800).satDown.has(first.target));
  assert.equal(deferred.white[0].at,ticket.t+1800);
  assert.equal(whiteCases(deferred).length,whiteCases(sim).length-1);
  assert.equal(whiteCases(redirected).length,whiteCases(sim).length-1);
  assert.ok(effectsAt(choose('invented'),ticket.t).satDown.has(first.target));
});

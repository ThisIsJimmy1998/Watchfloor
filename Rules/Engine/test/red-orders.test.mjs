// Compare the native outbrief tab with the actual original player's Red Cell section.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {forgetGames,openGame,redStages} from '../src/game.js';
import {dtg} from '../src/geo.js';
import {redOrders} from '../outbrief.js';
import '../bridge.js';

const root=new URL('../../../',import.meta.url);
const prior=name=>execFileSync('git',['show','98f2c95:frontend/'+name],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(prior('tests/fixtures/world-42.json')), t=world.duration;
const source=prior('src/outbrief.js');
const start=source.indexOf('function stagesOf(');
assert.ok(start>=0);
const stagesOf=runInNewContext(source.slice(start,source.indexOf('\n}',start)+2)+'\nstagesOf',{redStages});
const bundled={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),bundled);
function ask(op,fields={},ok=true) {
  const req=JSON.stringify({op,...fields});
  const res=JSON.parse(bundled.watchRequest(req));
  assert.deepEqual(JSON.parse(globalThis.watchRequest(req)),res,'bundle parity at '+op);
  assert.equal(res.ok,ok,res.why||op);
  return res;
}
function compare() {
  const stored=ask('save',{t}),score=ask('assess',{t}),html=ask('outbrief',{t}).html;
  const {save}=stored;
  forgetGames();
  const {sim}=openGame(world,{getItem:()=>JSON.stringify(save),setItem(){}});
  const out=ask('redOrders',{t});
  assert.equal(out.capacity,world.meta.red_capacity);
  assert.equal(out.reviews,sim.reviews);
  assert.equal(out.role,world.doctrine.commander.role);
  assert.equal(out.objective,world.doctrine.commander.objective);
  const original=stagesOf(world,sim);
  assert.equal(out.stages.length,original.length);
  for(const [i,stage]of original.entries()) {
    const s=out.stages[i];
    assert.equal(s.name,stage.name);assert.equal(s.intent,stage.intent);
    assert.deepEqual([s.from,s.until],[dtg(stage.from),dtg(stage.until)]);
    assert.equal(s.count,stage.orders.length);
    assert.equal(s.estimate,stage.orders[0]?.estimate.lines.join(' ')||'');
    let j=0;
    for(const order of stage.orders)for(const m of order.moves) {
      assert.deepEqual(s.moves[j++],{issued:dtg(order.t),label:m.label,target:String(m.target),
        rationale:m.rationale,effect:m.effect});
    }
    assert.equal(j,s.moves.length);
  }
  assert.deepEqual(ask('save',{t}),stored);
  assert.deepEqual(ask('assess',{t}),score);
  assert.equal(ask('outbrief',{t}).html,html);
  return out;
}

test('Red orders are final-only, with no order, estimate or timing data in early replies',()=>{
  ask('open',{world});
  for(const when of [undefined,0,1200,t-.001,t+1])
    assert.deepEqual(ask('redOrders',{t:when},false),{ok:false,why:'The watch is still running.'});
  const orders=compare();
  assert.deepEqual(orders.stages.map(s=>s.count),[4,3,7]);
  const first=orders.stages[0].moves[0];
  assert.equal(first.issued,'D1 0020Z');
  assert.equal(first.target,'UMBRA-07');
  assert.match(first.effect,/D1 0032Z/); // the effect is later than the issue time
  assert.equal(orders.stages.at(-1).until,'D2 0000Z');
  for(const op of ['read','standing','save']) {
    const body=JSON.stringify(ask(op,{t:t-1}));
    for(const s of orders.stages) {
      assert.ok(!body.includes(s.estimate));
      assert.ok(!body.includes(s.moves[0].rationale));
    }
  }
  ask('redOrders',{t:t-1},false);
});

test('the decision history belongs to this run, including tasking, save and reopen',()=>{
  ask('open',{world});
  ask('action',{action:'order',args:['MQ9-1','PIR-1','close',0,{search:true}]});
  const save=ask('save',{t}).save,orders=compare();
  ask('open',{world,save,t});
  assert.deepEqual(compare(),orders);
});

test('empty stages and two measures on one order preserve count and issue time',()=>{
  const [first]=world.doctrine.stages;
  const move={label:'Measure',target:'A',rationale:'Reason',effect:'Effect'};
  const order={stage:first.key,t:60,moves:[move,{...move,target:'B'}],estimate:{lines:['a','b']}};
  const {stages}=redOrders(world,{sim:{reviews:1,red:[order]}},t);
  assert.equal(stages[0].count,1);
  assert.deepEqual(stages[0].moves.map(m=>[m.issued,m.target]),[['D1 0001Z','A'],['D1 0001Z','B']]);
  assert.equal(stages[0].estimate,'a b');
  for(const s of stages.slice(1))assert.deepEqual([s.count,s.moves,s.estimate],[0,[],'']);
});

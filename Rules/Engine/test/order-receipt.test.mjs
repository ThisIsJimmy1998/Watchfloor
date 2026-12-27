// Compare successful acknowledgements with the original desktop order()
// on the same watch. The display option must not change the replay log.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {execFileSync} from 'node:child_process';
import {openGame,forgetGames,aircraftAt,targetsAt} from '../src/game.js';
import {findCollector} from '../src/sensors.js';
import {dtg} from '../src/geo.js';
import '../bridge.js';

const root=new URL('../../../',import.meta.url);
const old=path=>execFileSync('git',['show','98f2c95:frontend/'+path],{cwd:root,encoding:'utf8',maxBuffer:8e6});
const world=JSON.parse(old('tests/fixtures/world-42.json'));
const main=old('src/main.js'),i=main.indexOf('function order(');
assert.ok(i>=0);
const orderSource=main.slice(i,main.indexOf('\n}',i)+2)+'\norder';
const native={};
runInNewContext(readFileSync(new URL('Content/Rules/watch.js',root),'utf8'),native);
function ask(op,fields={}) {
  const req=JSON.stringify({op,...fields});
  const result=JSON.parse(native.watchRequest(req));
  assert.deepEqual(JSON.parse(globalThis.watchRequest(req)),result,op+' bundle parity');
  return result;
}
function session() {
  forgetGames();
  const game=openGame(world,null);
  let message;
  const S={game,camera:true,clock:{}};
  const order=runInNewContext(orderSource,{S,dtg,aircraftAt,sim:()=>game.sim,
    replaying:()=>false,openTargets:t=>targetsAt(game.sim,t).filter(p=>t<p.deadline),
    findAsset:id=>findCollector(world,id),toast:s=>{message=s;},syncDisplay(){},checkpoint(){},updateUI(){}});
  assert.ok(ask('open',{world}).ok);
  return (id,pir,t,options={})=>{
    message=null; S.clock.t=t;
    assert.ok(order(id,pir,'close',options),message);
    const args=[id,pir,'close',t,options];
    const response=ask('action',{action:'order',args,orderReceipt:true});
    assert.ok(response.ok,response.why);
    assert.equal(response.orderReceipt,message);
    assert.ok(!('orderReceipt' in response.result));
    assert.deepEqual(ask('save',{t}).save,game.log);
    return message;
  };
}
test('runway queue and station times reflect accepted orders, including an order between ticks',()=>{
  const issue=session();
  assert.match(issue('MQ9-1','PIR-1',0),/runway 21 at D1 0001Z · on station D1 0158Z/);
  assert.match(issue('MQ9-2','PIR-1',0),/runway 21 at D1 0003Z · on station D1 0200Z/);
  assert.match(issue('RQ170-1','PIR-1',7,{search:false}),/runway/);
  const save=ask('save',{t:7}).save;
  const refused=ask('action',{action:'order',args:['RQ170-1','PIR-1','close',7],orderReceipt:true});
  assert.equal(refused.ok,false);
  assert.equal(refused.orderReceipt,undefined);
  assert.deepEqual(ask('save',{t:7}).save,save);
  assert.ok(ask('open',{world,save,t:7}).ok);
  assert.deepEqual(ask('save',{t:7}).save,save);
});
test('airborne retask and a fuel-limited return give distinct acknowledgements',()=>{
  const retask=session()('MQ4C-1','PIR-3',1);
  assert.match(retask,/on station/);
  assert.doesNotMatch(retask,/runway/);
  assert.match(session()('MQ4C-1','PIR-3',43200),/out of range · returning for fuel$/);
});
test('ordinary action replies, ID sequence and score stay unchanged',()=>{
  const args=['MQ9-1','PIR-1','close',0];
  const run=options=>{
    assert.ok(ask('open',{world}).ok);
    const {orderReceipt,...reply}=ask('action',{action:'order',args,...options});
    assert.equal(typeof orderReceipt,options?'string':'undefined');
    return {reply,save:ask('save'),score:ask('assess',{t:world.duration})};
  };
  assert.deepEqual(run(),run({orderReceipt:true}));
});

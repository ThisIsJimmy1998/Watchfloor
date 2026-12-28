// node Tests/aborted-flight.mjs [Standard42.json] [previous watch.js]
// The latest permitted recall arrives while four of these five aircraft
// are already rolling. Verify both sides of every camera transition.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {openGame} from '../Rules/Engine/src/game.js';
import {flightAt,_test} from '../Rules/Engine/src/blue-flight.js';
import {taxiInView} from '../Rules/Engine/field-blue.js';

const root=new URL('..',import.meta.url);
const world=JSON.parse(readFileSync(process.argv[2]||new URL('Saved/QA/Standard42.json',root)));
function load(file) {
  const scope={};
  runInNewContext(readFileSync(file,'utf8'),scope);
  return q=>JSON.parse(scope.watchRequest(JSON.stringify(q)));
}
const player=load(new URL('Content/Rules/watch.js',root));
const previous=process.argv[3] && load(process.argv[3]);
let checked=0,poses=0,starts=0;
function ask(req,aborted=false) {
  const r=player(req);
  assert.ok(r.ok,r.why);
  if(previous) {
    const before=previous(req),actual=structuredClone(r);
    if(aborted && actual.camera) {
      delete before.camera.taxiView;
      delete actual.camera.taxiView;
    }
    assert.deepEqual(actual,before,req.op+' at '+req.t);
  }
  ++checked;
  return r;
}
const near=(x,y,epsilon=1e-6)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y);
for(const asset of ['MQ9-1','MQ9-2','MQ9-3','RQ170-1','RQ180-1']) {
  const plane=world.assets.find(a=>a.id===asset),pir='PIR-2';
  const origin={BASA:56.84,BAUTISTA:35,ANDERSEN:218}[plane.home.id];
  const query={op:'lens',asset,pir,width:1920,height:1080};
  const order={op:'action',action:'order',args:[asset,pir,'close',0]};
  ask({op:'open',world});
  ask(order);
  const game=openGame(world,null);
  game.reset();
  game.order(asset,pir,'close',0);
  const ordinary=_test.plansOf(world,game.sim,plane)[0].out;
  for(const t of [0,ordinary.roll0,100,ordinary.lift-1,ordinary.lift+59.999,ordinary.lift+60]) {
    const c=ask({...query,t}).camera;
    assert.equal(c.taxiView,undefined);
  }
  // An ordinary recovery must still use the original arrival path.
  ask({op:'action',action:'recall',args:[asset,180]});
  for(const t of [660,690,730,770,810])ask({...query,t});
  ask({op:'open',world});
  ask(order);
  ask({op:'action',action:'recall',args:[asset,100]});
  game.recall(asset,100);
  const save=ask({op:'save'}).save;
  const out=_test.plansOf(world,game.sim,plane)[0].out;
  assert.ok(out.abandoned);
  const roll=out.roll0,brake=roll+out.abandoned.up,exit=brake+out.abandoned.slow;
  const pose=t=>taxiInView(world,plane,flightAt(world,game.sim,plane,t));
  assert.equal(pose(roll-.001),undefined);
  near(pose(roll).x,origin);
  if(roll<100) {
    const elapsed=100-roll,duration=ordinary.lift-roll,p=elapsed/duration;
    near(pose(100).x,origin+.5*58*elapsed**2/duration+(35-origin)*p*p*(3-2*p));
    ++starts;
  }
  near(pose(exit).x,origin+out.abandoned.d1+out.abandoned.d2);
  let last=origin;
  for(let i=1;i<=(exit-roll)*30;i++) {
    const p=pose(roll+i/30);
    assert.ok(p.x>last && p.x-last<2,asset+' skipped at '+i);
    assert.equal(p.y,0);assert.equal(p.yaw,0);
    last=p.x;++poses;
  }
  for(const t of [roll,brake,exit]) {
    const p=pose(t);
    near(p.x,pose(t+1e-5).x,.001);
    if(t>roll)near(p.x,pose(t-1e-5).x,.001);
    for(const request of [query,{...query,op:'read'},{...query,fieldMotion:true}])
      assert.deepEqual(ask({...request,t},true).camera.taxiView,p);
  }
  assert.deepEqual(ask({op:'save'}).save,save);
  ask({op:'open',world,save});
  for(const t of [exit+3,brake,roll+.5])
    assert.deepEqual(ask({...query,t},true).camera.taxiView,pose(t));
}
assert.equal(starts,4);
console.log('Five aborted launches,',poses,'positions at 30 Hz and',checked,
  'packets verified'+(previous?' against the previous game bundle.':'.'));

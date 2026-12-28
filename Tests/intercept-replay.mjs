// From the native root, run node Tests/intercept-replay.mjs Saved/QA/Standard42.json
// Use the generated watch, whose pass geometry and sky differ from the old November fixture.
// Flight and shutter outcomes come from 98f2c95. The watch earns partial
// coverage of one priority-one PIR and no corroboration without a report.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInThisContext} from 'node:vm';

const world=JSON.parse(readFileSync(process.argv[2] || 'Saved/QA/Standard42.json','utf8'));
assert.equal(world.seed,42);
assert.equal(world.meta.load,'standard');
runInThisContext(readFileSync('Content/Rules/watch.js','utf8'));
const raw=(op,q={})=>JSON.parse(globalThis.watchRequest(JSON.stringify({op,...q})));
function ask(op,q) {
    const answer=raw(op,q);
    assert.ok(answer.ok,answer.why);
    return answer;
}
const act=(action,...args)=>ask('action',{action,args}).result;
const saved=()=>ask('save').save;
function reject(action,...args) {
    const before=saved();
    assert.equal(raw('action',{action,args}).ok,false,action);
    assert.deepEqual(saved(),before);
}
const asset='MQ9-3',pir='PIR-2',t=15210;
const read=(t,detectIntercept=false)=>ask('read',{asset,pir,t,detectIntercept});
const crew=row=>row.aircraft.find(a=>a.id===asset);
ask('open',{world});
act('order',asset,pir,'close',0);
// A plan-page exit straddles the first call in this seed. A stale feed
// flag here issues an invisible challenge which can cost the aircraft.
const initial=saved();
for(const stale of [false,true]) {
    ask('open',{world,save:initial,t:15189});
    const shown=read(15189,true);
    assert.ok(shown.camera.live && !shown.intercept);
    const left=read(15191,stale);
    assert.equal(!!left.intercept,stale);
    assert.equal(crew(read(15420)).lost,stale);
    if(!stale)assert.deepEqual(saved(),initial);
}
ask('open',{world,save:initial,t});
const before=saved();
assert.equal(read(t).intercept,null);
ask('lens',{asset,pir,t,detectIntercept:true});
assert.deepEqual(saved(),before);
const call=read(t,true).intercept;
assert.deepEqual(call,{asset,patrol:'QRA-LS',order:'ORD-001',pir,t,lossAt:15420});
assert.deepEqual(read(t,true).intercept,call);
reject('capture',asset,pir,'EO',t,{gaze:{yaw:0,pitch:0,fov:26,locked:true}});
const optical=act('capture',asset,pir,'EO',t);
const radar=act('capture',asset,pir,'SAR',t);
assert.deepEqual([optical.id,optical.visible,radar.id,radar.visible],['IMG-002',.3,'IMG-003',1]);
assert.ok(optical.cloud>.65 && radar.cloud===0 && radar.cflos===1);
const pending=saved();
assert.deepEqual(pending.intercepts,[call]);
assert.equal(pending.seq,3);
// The ordinary skip command can reach or cross the unresolved loss. The
// native RetaskCheck exercises N itself and must never reach this request.
for(const events of [true,false]) {
    ask('open',{world,save:pending,t});
    const skip=ask('cue',{mode:'manual',from:t,t,high:t,hold:{events,passes:'all'}});
    assert.ok(skip.t>=call.lossAt);
    assert.ok(crew(read(skip.t,true)).lost);
    assert.deepEqual(saved(),pending);
}
for(const [choice,when,end,expected] of [
    ['proceed',15210,15420,14],['proceed',15255,15480,14],
    ['retask',15255,15420,15],[null,15420,15420,14]
]) {
    ask('open',{world,save:pending,t});
    assert.deepEqual(read(t,true).intercept,call);
    reject('respond',{...call,t:t-1},'proceed',t);
    reject('respond',call,'ignore',t);
    if(choice) {
        assert.equal(act('respond',call,choice,when),true);
        reject('respond',call,choice==='retask'?'proceed':'retask',when);
    }
    const decided=saved(),withdraw=choice==='retask';
    assert.equal(decided.orders.length,withdraw?2:1);
    if(withdraw)assert.deepEqual(decided.orders[1],{id:'ORD-004',t:when,asset,rtb:true,runway:true});
    assert.equal(decided.intercepts.length,1);
    const status=decided.intercepts[0];
    assert.equal(status.lossAt,end);
    assert.equal(status.choice,choice || undefined);
    assert.equal(status.responded,choice?when:undefined);
    ask('open',{world,save:decided,t:choice?when:t});
    const imminent=read(end-.001,true);
    assert.equal(crew(imminent).lost,false);
    if(!withdraw)assert.deepEqual(imminent.intercept,status);
    else assert.equal(crew(imminent).phase,'rtb');
    const deadline=read(end,true);
    assert.equal(deadline.intercept,null);
    assert.equal(crew(deadline).lost,!withdraw);
    assert.equal(crew(deadline).phase,withdraw?'rtb':'lost');
    if(!choice)reject('respond',call,'proceed',end);
    if(!withdraw)reject('capture',asset,pir,'EO',end);
    const finish=read(86400);
    assert.equal(crew(finish).phase,withdraw?'parked':'lost');
    assert.equal(finish.score,expected);
    const assessment=ask('assess',{t:86400});
    assert.equal(assessment.tradecraft,0);
    assert.equal(assessment.components.find(c=>c.key==='strategy').points,.6);
    assert.equal(assessment.components.find(c=>c.key==='preservation').points,withdraw?5:4.3);
    ask('open',{world,save:decided,t:86400});
    const historical=read(t-.001);
    assert.equal(historical.intercept,null);
    assert.equal(historical.shots.length,0);
    assert.deepEqual(read(t).shots.map(s=>s.id),[optical.id,radar.id]);
    for(const shot of [optical,radar])
        assert.deepEqual(ask('worksheet',{shot:shot.id,t:86400}).shot,shot);
    assert.deepEqual(ask('assess',{t:86400}),assessment);
    assert.deepEqual(saved(),decided);
}
console.log('Both Proceed clocks, Retask, timeout, EO/SAR evidence and day-end replay agree.');

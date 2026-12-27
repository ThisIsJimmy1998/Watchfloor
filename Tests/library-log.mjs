// Replay the captured player watch through the rules, or run the same timeline
// directly with --exercise <seed-42 Exercise.json> on a machine without UE.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').trim();
const json=p=>JSON.parse(read(p));
const [run,file]=process.argv.slice(2);
const dry=run==='--exercise';
assert.ok(run && (!dry || file),'Usage: node Tests/library-log.mjs <PlanRun path> | --exercise <file>');
const slot=dry?null:path.join(run,read(path.join(run,'Current.txt')));
const world=json(dry?file:path.join(slot,'Exercise.json'));
const api={};
vm.runInNewContext(read('Content/Rules/watch.js'),api);
const raw=(op,data={})=>JSON.parse(api.watchRequest(JSON.stringify({op,...data})));
const ask=(op,data)=>{ const r=raw(op,data); assert.ok(r.ok,r.why||op); return r; };
let record;
if(dry) {
    ask('open',{world});
    for(let i=0;i<8;i++) {
        const options={width:1600,height:900,pan:{x:i?(i-1)*85:0,z:0}};
        ask('action',{action:'capture',args:[i?'LEGION-6':'PNEO-4','PIR-3','EO',i?14785:10720,options]});
    }
    record=ask('save',{t:32320}).save;
} else {
    const watch=json(path.join(slot,'Watch.txt'));
    assert.equal(watch.id,world.id);
    assert.equal(watch.seed,42);
    assert.equal(watch.time,32320);
    assert.equal(watch.high,32320);
    record=watch.record;
}
assert.equal(record.seq,8);
assert.equal(record.shots.length,8);
for(const key of ['reports','orders','intercepts','fixes','escalations']) assert.deepEqual(record[key]||[],[],key);
for(const [i,x] of record.shots.entries()) {
    assert.equal(x.id,'IMG-00'+(i+1));
    assert.equal(x.asset,i?'LEGION-6':'PNEO-4');
    assert.equal(x.pir,'PIR-3');
    assert.equal(x.mode,'EO');
    assert.equal(x.t,i?14785:10720);
    assert.equal(x.availableAt,i?14785:32320);
    assert.ok(!x.bumped && !x.finding);
}
ask('open',{world,save:record,t:32320});
for(const step of [2,...Array.from({length:13},(_,i)=>10+i)]) {
    const t=step===2||step===18?10720:step===17?10719.99:step===14?32319.99:
        step<14||step===19||step===20?14785:32320;
    const at=ask('read',{t});
    const delivered=at.shots.filter(x=>x.delivered).reverse();
    assert.equal(delivered.length,t<14785?0:t<32320?7:8);
    assert.equal(at.reports.length,0);
    const work=raw('worksheet',{shot:'IMG-001',t});
    assert.equal(work.ok,t>=32320);
    if(work.ok) assert.equal(work.shot.id,'IMG-001');
    const inspect=step===12?2:step===16?1:0;
    const first=[11,14,15,20,21].includes(step)?6:0;
    const visible=inspect?[]:delivered.slice(first,first+6).map(x=>Number(x.id.slice(4)));
    if(!dry) {
        const r=json(path.join(run,'QA-'+String(step).padStart(2,'0')+'.json'));
        assert.deepEqual(r,{step,t,high:step>=15?32320:t,seq:step===2?1:8,score:Math.round(at.score),inspect,visible});
    }
}
// Repeat the worksheet sequence after reload. Rewind can retain the exact
// decoded exposure while the corresponding authoritative worksheet is stable.
const atPeak=ask('save',{t:32320,high:32320});
const assessed=ask('assess',{t:32320});
const image=(shot,t)=>raw('worksheet',{shot,t,imageData:true});
const selected=image('IMG-002',32320);
assert.ok(selected.ok);
for(const t of [32320,32319.99,32319,20000,14785,14784.99,10720,10719.99,32320]) {
    const state=ask('read',{t,asset:'LEGION-6',pir:'PIR-3',detectIntercept:false});
    for(const [id,release] of [['IMG-002',14785],['IMG-001',32320]]) {
        const frame=image(id,t);
        assert.equal(frame.ok,t>=release,id+' delivery at '+t);
        assert.equal(state.shots.some(s=>s.id===id && s.delivered),frame.ok);
        if(frame.ok && id==='IMG-002') assert.deepEqual(frame,selected);
    }
}
assert.deepEqual(ask('save',{t:32320,high:32320}),atPeak);
assert.deepEqual(ask('assess',{t:32320}),assessed);
assert.deepEqual(ask('save',{t:32320}).save,record,'Viewing imagery changed the exercise');
console.log('Library replay verified eight exposures, delivery boundary, read-only score and watch.');

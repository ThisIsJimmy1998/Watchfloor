// node Tests/field-packets.mjs [directory of seed fixtures] [previous 2.8 bundle]
// Only the new animation samples use the short packet. Replay, follow,
// commanded sensor, decisions, lighting and ordinary reads remain complete.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {runInThisContext} from 'node:vm';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import '../Rules/Engine/bridge.js';

const source=globalThis.watchRequest;
function load(path) {
    runInThisContext(readFileSync(path,'utf8'));
    return globalThis.watchRequest;
}
const player=load('Content/Rules/watch.js');
const baseline=process.argv[3]?load(process.argv[3]):null;
const work=mkdtempSync(resolve(tmpdir(),'field-packets-'));
let ordinary=0,short=0,boundary=0,bytes=0,savedBytes=0;
const modes=new Set(),bases=new Set(),types=new Set(),phases=new Set();
const ask=(op,data={})=>{
    const req=JSON.stringify({op,...data});
    const response=player(req);
    assert.equal(source(req),response,'Packaged response differs from source');
    if(baseline)assert.equal(baseline(req),response,'Ordinary 2.8 response changed');
    const reply=JSON.parse(response);
    assert.ok(reply.ok,reply.why);++ordinary;
    return reply;
};
function frame(q,expectField=true) {
    const full=ask('lens',q).camera;
    const req=JSON.stringify({op:'lens',...q,fieldMotion:true});
    const result=player(req);
    assert.equal(source(req),result);
    const packet=JSON.parse(result);
    assert.ok(packet.ok);
    if(full.state!=='airfield') {
        assert.ok(!expectField);
        assert.deepEqual(packet.camera,full);
        ++boundary;
        return full;
    }
    const {state,live,visitors,blue,redAir,taxiView}=full;
    assert.ok(live&&full.moon&&full.solar&&Number.isFinite(full.fieldWeather)&&full.sensors.length);
    const motion={visitors,blue,redAir};
    if(taxiView)motion.taxiView=taxiView;
    assert.deepEqual(packet.camera,{state,live,...motion});
    // This is the only replacement the native sampler performs.
    assert.deepEqual({...full,...packet.camera},full);
    const originalSize=JSON.stringify(full).length;
    bytes+=originalSize;
    savedBytes+=originalSize-JSON.stringify(packet.camera).length;
    ++short;modes.add(full.mode);
    for(const v of [...blue,...visitors,...redAir]){
        types.add(v.type);
        if(v.phase)phases.add(v.phase);
    }
    return full;
}
function run(w) {
    const opening=ask('open',{world:w});
    const pir='PIR-2';
    const before=ask('save');
    const assets=opening.aircraft.filter(a=>a.phase==='parked');
    for(const plane of assets) {
        bases.add(plane.home);
        const asset=plane.id;
        for(const [i,t] of [0,1/30,23,12108,14190,14400,18000,36000,43200,54321,72100,81000,86400].entries()) {
            const q={asset,pir,t,width:i%2?3840:1600,height:i%2?2160:900,renderScreens:true};
            if(i%3)q.mode=i%3===1?'EO':'IR';
            frame(q,false);
        }
    }
    assert.deepEqual(ask('save'),before);
    if(w.seed!==42)return;
    for(const [id,args] of [['order',['MQ9-2',pir,'close',0]],['recall',['MQ4C-1',0,false]],['recall',['RQ4-1',0,false]]])
        ask('action',{action:id,args});
    const saved=ask('save').save;
    const make=(t,asset='MQ9-1',mode='IR')=>({t,asset,pir,mode,width:3840,height:2160,renderScreens:true});
    // Step, play, change speed, stop between lens samples and rewind.
    const samples=[70,70+1/60,70+2/60,71,71+10/60,72,73,109,109+1/60,109+1/60,70,109,132,138,173,200];
    for(const t of samples){
        const q=make(t);
        assert.deepEqual(ask('read',{...q,fieldMotion:true}).camera,frame(q));
    }
    const lift=ask('read',make(132,'MQ9-2')).aircraft.find(a=>a.id==='MQ9-2').flight.lift;
    for(const dt of [-3,0,59.999,60,60.001,120]){
        const c=frame(make(lift+dt,'MQ9-2'),false);
        assert.equal(c.state,dt<60?'airfield':'transit');
    }
    const recovered=[];
    for(const t of [12692,12860,13320])recovered.push(frame(make(t,'RQ180-1')));
    // A selected arrival must match the same aircraft as a companion,
    // on a regular read, on a short motion frame, and after a rewind.
    const arrival=make(12860,'MQ4C-1');
    const {x,y,yaw}=recovered[1].blue.find(row=>row.id===arrival.asset);
    const ramp=frame(arrival);
    assert.deepEqual(ramp.taxiView,{x,y,yaw});
    assert.deepEqual(ask('read',arrival).camera.taxiView,ramp.taxiView);
    assert.equal(frame(make(12692,arrival.asset)).taxiView,undefined);
    const paused=frame(make(109+1/60));
    assert.deepEqual(ask('save').save,saved);
    ask('open',{world:w,save:saved,...make(109+1/60)});
    assert.deepEqual(frame(make(109+1/60)),paused);
    assert.deepEqual(frame(make(12860,'RQ180-1')),recovered[1]);
    assert.deepEqual(frame(arrival),ramp);
    assert.deepEqual(ask('save').save,saved);
}
try {
    const files=process.argv[2]?readdirSync(process.argv[2]).filter(s=>/^\d+\.json$/.test(s)):['42.json','12.json'];
    assert.ok(files.includes('42.json')&&files.includes('12.json'));
    for(const name of files) {
        const path=resolve(process.argv[2]||work,name);
        if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',
            ['--seed',name.split('.')[0],'--load',name==='42.json'?'standard':'heavy','--output',path]);
        run(JSON.parse(readFileSync(path)));
    }
    assert.deepEqual([...bases].sort(),['ANDERSEN','BASA','BAUTISTA']);
    assert.deepEqual([...modes].sort(),['EO','IR']);
    assert.ok(short>=100&&boundary>=3&&savedBytes/bytes>.25);
    for(const type of ['MQ9','F35','HALE','MALE'])assert.ok(types.has(type),type);
    for(const p of ['hold','taxi','roll','climb','rollout','taxi-in'])assert.ok(phases.has(p),p);
    console.log(files.length,'watches,',ordinary,'ordinary packets,',short,'short frames,',boundary,
        'boundaries,',types.size,'types,',phases.size,'phases,',(100*savedBytes/bytes).toFixed(1)+'% fewer payload characters');
} finally {rmSync(work,{recursive:true,force:true});}

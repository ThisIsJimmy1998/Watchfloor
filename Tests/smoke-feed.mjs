// node Tests/smoke-feed.mjs [generated world directory] [prior Content/Rules/watch.js]
// Exercise the real feed boundary and real captures in six watches. No renderer required.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';
import {screenPositions} from '../Rules/Engine/camera-smoke.js';

function bundle(path){
    const context={};
    runInNewContext(readFileSync(path,'utf8'),context);
    return context.watchRequest;
}
const current=bundle('Content/Rules/watch.js');
const prior=process.argv[3]&&bundle(process.argv[3]);
let requests=0,decorated=0;
function ask(op,params={}) {
    const request=JSON.stringify({op,...params});
    const result=JSON.parse(current(request));
    assert.ok(result.ok,result.why);
    assert.deepEqual(JSON.parse(globalThis.watchRequest(request)),result,op+' bundle mismatch');
    const copy=structuredClone(result);
    if(copy.camera?.smoke) {
        assert.ok(params.renderScreens&&['lens','read','shot'].includes(op));
        for(const row of copy.camera.smoke)
            assert.deepEqual(Object.keys(row).sort(),['n','r','x','z']);
        ++decorated;
        delete copy.camera.smoke;
    }
    if(prior) assert.deepEqual(copy,JSON.parse(prior(request)),op+' changed the existing response');
    ++requests;
    return result;
}
const fixtures=new Map();
function world(seed) {
    if(fixtures.has(seed))return fixtures.get(seed);
    const dir=process.argv[2]||mkdtempSync(resolve(tmpdir(),'watch-smoke-'));
    const file=resolve(dir,seed+'.json');
    try {
        if(!process.argv[2]) execFileSync('Binaries/Generator/WatchWorld',
            ['--seed',String(seed),'--load',seed===42?'standard':'heavy','--output',file]);
        const data=JSON.parse(readFileSync(file));
        fixtures.set(seed,data);
        return data;
    } finally {if(!process.argv[2])rmSync(dir,{recursive:true,force:true});}
}
function sameScreens(a,b) {
    assert.equal(a.smoke.length,b.smoke.length);
    for(const [i,row] of a.smoke.entries()) {
        const other=b.smoke[i];
        assert.deepEqual([row.r,row.n],[other.r,other.n]);
        assert.ok(Math.hypot(row.x-a.dx-other.x+b.dx,row.z-a.dz-other.z+b.dz)<.1,'screen position changed');
    }
}
const noScreens=[];
for(const key of ['AMPHIB','SUBS','SORTIE','DREDGE'])screenPositions(noScreens,{key,of:'PIR-1'},0,0);
for(const key of ['SAG','FIGHTERS','BARRIER','MILITIA','NETPEN','RADARS'])screenPositions(noScreens,{key},0,0);
assert.deepEqual(noScreens,[]);
for(const [seed,asset,pir,t,scene,expected] of [
    [38,'MQ9-1','PIR-1',23770,'DREDGE',[24,14,14]],
    [12,'MQ9-1','PIR-4',13250,'SUBS',[8,14,9]],
    [60,'MQ9-1','PIR-1',13410,'AMPHIB',[14,9,8]],
    [76,'MQ9-1','PIR-1',13250,'SORTIE',[16,12]],
    [14,'PNEO-4','PIR-1',11923,'AMPHIB',[14,9,8]],
    [76,'PNEO-4','PIR-1',10815,'SORTIE',[16,12]]
]){
    const w=world(seed),drone=asset.startsWith('MQ9');
    ask('open',{world:w});
    if(drone)ask('action',{action:'order',args:[asset,pir,'close',0]});
    const lens={width:1600,height:900,field:1700};
    const look={asset,pir,t,...lens,mode:'EO'};
    const get=extra=>ask('lens',{...look,renderScreens:true,...extra}).camera;
    const save=()=>ask('save',{t,high:t}).save;
    const before=save();
    const raw=ask('lens',look).camera;
    assert.ok(!('smoke' in raw));
    const eo=get();
    assert.deepEqual([eo.scene,eo.pir,eo.mode,eo.ccd,eo.ok,eo.live],[scene,pir,'EO',true,true,true]);
    assert.deepEqual(eo.smoke.map(s=>s.n),expected);
    assert.deepEqual(get({width:3840,height:2160}).smoke,eo.smoke);
    const sampled=ask('read',{...look,renderScreens:true,detectIntercept:false}).camera;
    assert.deepEqual(sampled.smoke,eo.smoke);
    if(drone) {
        const ir=get({mode:'IR'}),sar=get({mode:'SAR'});
        assert.equal(ir.mode,'IR');
        assert.deepEqual(ir.smoke,eo.smoke);
        assert.equal(sar.mode,'SAR');
        assert.ok(!sar.smoke&&!sar.ccd);
        const free=get({gaze:{yaw:(180+eo.azimuth)%360,pitch:-eo.elevation,fov:8}});
        assert.ok(free.free&&!free.ccd);
        assert.deepEqual(free.smoke,eo.smoke);
    }
    if(seed===38) {
        const clear=get({t:23759.999}),start=get({t:23760});
        assert.ok(clear.ok&&!clear.smoke&&!clear.ccd);
        assert.deepEqual(start.smoke,eo.smoke);
        assert.ok(!get({t:39600}).smoke);
        assert.deepEqual(get(),eo);
    }
    assert.deepEqual(save(),before);
    const shot=ask('action',{action:'capture',args:[asset,pir,'EO',t,lens]}).result;
    assert.ok(shot.id&&!shot.bumped&&shot.fx.ccd&&shot.availableAt<=w.duration);
    assert.ok(!('smoke' in shot));
    const now=w.duration;
    const saved=ask('save',{t:now,high:now}).save;
    const grade=ask('grade',{t:now,shot:shot.id});
    const shotAt=()=>ask('shot',{t:now,shot:shot.id,renderScreens:true}).camera;
    const historical=shotAt();
    assert.equal(historical.t,t);
    sameScreens(historical,eo);
    ask('open',{world:w,save:saved,t:now,high:now});
    assert.deepEqual(shotAt(),historical);
    assert.deepEqual(ask('grade',{t:now,shot:shot.id}),grade);
    assert.deepEqual(ask('save',{t:now,high:now}).save,saved);
    console.log(seed,asset,scene,eo.smoke.length,'screens, saved/reviewed at',t);
}
// Active CCD in the same Yulin sector. Radar never sees the smoke, even in review.
{
    const w=world(14),t=6801,asset='ICEYE-X49',pir='PIR-1';
    const size={width:1600,height:900,field:850,pan:{x:-183,z:72}};
    ask('open',{world:w});
    const sar=ask('lens',{asset,pir,t,...size,renderScreens:true}).camera;
    assert.ok(sar.ok&&sar.mode==='SAR'&&!sar.smoke);
    const shot=ask('action',{action:'capture',args:[asset,pir,'SAR',t,size]}).result;
    assert.ok(shot.id&&!shot.fx.ccd);
    assert.ok(!ask('shot',{t:w.duration,shot:shot.id,renderScreens:true}).camera.smoke);
}
// A held collector, an unissued site and an unavailable feed carry no rows.
{
    ask('open',{world:world(42)});
    for(const [asset,pir,t] of [['MQ9-3','PIR-2',0],['LEGION-6','PIR-6',0],['MQ9-3','PIR-2',25910]])
        assert.ok(!ask('lens',{asset,pir,t,renderScreens:true}).camera?.smoke);
}
console.log(requests,'requests checked with',decorated,'eligible pictures.',prior?'All existing fields matched the prior bundle.':'');

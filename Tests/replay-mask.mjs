// Reproduce six real deception windows plus clear EO and radar controls.
// node Tests/replay-mask.mjs [generated-world-folder] [pre-change-watch.js]
// The optional folder contains 12.json, 14.json etc. Otherwise use WatchWorld.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';

function script(file){
    const context={};
    runInNewContext(readFileSync(file,'utf8'),context);
    return context.watchRequest;
}
const askBundle=script('Content/Rules/watch.js');
const old=process.argv[3] && script(process.argv[3]);
const list=[
    [12,'PIR-4','SUBS','LEGION-6',15819],
    [14,'PIR-1','AMPHIB','PNEO-4',11923],
    [76,'PIR-1','SORTIE','PNEO-4',10815],
    [61,'PIR-4','RADARS','LEGION-6',16715],
    [218,'PIR-5','DREDGE','LEGION-4',31194],
    [42,'PIR-4','MILITIA','LEGION-6',14906],
    [42,'PIR-3','RADARS','LEGION-6',14785,'clear'],
    [14,'PIR-1','AMPHIB','ICEYE-X49',6801,'radar'],
];
const cache=new Map();
function fixture(seed){
    if(cache.has(seed))return cache.get(seed);
    const path=process.argv[2]||mkdtempSync(resolve(tmpdir(),'watch-mask-'));
    const file=resolve(path,seed+'.json');
    try {
        if(!process.argv[2]) execFileSync('Binaries/Generator/WatchWorld',
            ['--seed',String(seed),'--load',seed===42?'standard':'heavy','--output',file]);
        const world=JSON.parse(readFileSync(file,'utf8'));
        cache.set(seed,world);
        return world;
    } finally { if(!process.argv[2])rmSync(path,{recursive:true,force:true}); }
}
// Aim and geographic reference are stored in centimetres and six decimal
// degrees. Compare every pose in scene metres, independent of that rounding.
function sameRows(a,b){
    assert.equal(a.objects.length,b.objects.length);
    for(const [i,{x,z,...row}]of a.objects.entries()){
        const {x:u,z:v,...other}=b.objects[i];
        assert.deepEqual(row,other);
        assert.ok(Math.hypot(x-a.dx-u+b.dx,z-a.dz-v+b.dz)<1.e-5);
    }
}
let changed=0;
for(const [seed,pir,key,asset,t,control]of list){
    const world=fixture(seed);
    const width=seed%2?3840:1600,height=width*9/16;
    const lens={width,height,field:850};
    if(key==='AMPHIB')lens.pan={x:-183,z:72};
    const ask=(op,opts={})=>{
        const data=JSON.stringify({op,...opts});
        const result=JSON.parse(askBundle(data));
        assert.ok(result.ok,result.why);
        assert.deepEqual(JSON.parse(globalThis.watchRequest(data)),result,op+' bundle mismatch');
        if(old){
            const original=JSON.parse(old(data));
            if(op==='shot'&&!control){
                const {objects,...a}=original.camera;
                const {objects:updated,...b}=result.camera;
                assert.deepEqual(a,b,op+' modified an unrelated field');
                if(JSON.stringify(objects)!==JSON.stringify(updated))++changed;
            }else assert.deepEqual(original,result,op+' changed');
        }
        return result;
    };
    ask('open',{world});
    const live=ask('lens',{asset,pir,t,...lens}).camera;
    const mode=control==='radar'?'SAR':'EO';
    assert.ok(live.live&&live.ok&&!live.dark);
    assert.deepEqual([live.pir,live.scene,live.mode,live.ccd],[pir,key,mode,!control]);
    const held=ask('action',{action:'capture',args:[asset,pir,mode,t,lens]}).result;
    assert.ok(held.id&&!held.bumped&&held.availableAt<world.duration);
    assert.deepEqual([held.t,held.asset,held.pir,held.mode,held.fx.ccd],[t,asset,pir,mode,!control]);
    const time=held.availableAt+1;
    const sheet=ask('worksheet',{shot:held.id,t:time});
    const answers=sheet.observables.map(({id,prompt,options})=>({id,prompt,answer:options.at(0)}));
    const finding={t:time,note:'Insufficient evidence to resolve every element.',answers};
    ask('action',{action:'updateShot',args:[held.id,{finding}]});
    const draft={pir,action:'QUALIFY',reading:'CONSISTENT',certainty:'PROBABLE',channel:'PRIMARY',
        limits:control?['single']:['single','ccd'],cites:[held.id],comment:'One frame only. A separate collection opportunity should be requested.'};
    const result=ask('action',{action:'fileReport',args:[draft,time]});
    assert.ok(result.result.report);
    const now=world.duration;
    const before=ask('save',{t:now,high:now}).save;
    const review=()=>ask('shot',{shot:held.id,t:now}).camera;
    const historic=review();
    assert.deepEqual([historic.pir,historic.scene,historic.variant,historic.t,historic.ccd],
        [pir,key,live.variant,t,!control]);
    sameRows(live,historic);
    for(const near of live.neighbors){
        const replay=historic.neighbors.find(r=>r.pir===near.pir);
        if(replay)sameRows(near,replay);
    }
    const grade=ask('grade',{shot:held.id,t:now});
    const score=ask('assess',{t:now});
    assert.deepEqual(ask('save',{t:now,high:now}).save,before);
    ask('open',{world,save:before,t:now,high:now});
    assert.deepEqual(review(),historic);
    assert.deepEqual(ask('grade',{shot:held.id,t:now}),grade);
    assert.deepEqual(ask('assess',{t:now}),score);
    assert.deepEqual(ask('save',{t:now,high:now}).save,before);
    console.log(seed,asset,pir,key,t,control||'CCD',historic.objects.length,'rows before and after reload');
}
if(old)console.log(changed,'changed primary layouts across original and reloaded exposures. Other replies identical.');

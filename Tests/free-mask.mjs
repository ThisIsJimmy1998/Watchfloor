// node Tests/free-mask.mjs [heavy fixture directory] [unpatched watch.js]
// The cue and free eye must see identical scene masks, even though free
// look has no chosen target, no shutter, and no lens-level CCD indicator.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';

function load(path) {
    const c={};
    runInNewContext(readFileSync(path,'utf8'),c);
    return c.watchRequest;
}
const bundle=load('Content/Rules/watch.js'),prior=process.argv[3] && load(process.argv[3]);
let changed=0;
function ask(op,data={}) {
    const request=JSON.stringify({op,...data});
    const result=JSON.parse(bundle(request));
    assert.ok(result.ok,result.why);
    assert.deepEqual(result,JSON.parse(globalThis.watchRequest(request)));
    if(prior) {
        const old=JSON.parse(prior(request));
        if(op==='lens' && result.camera.free) {
            const rows=result.camera.objects;
            if(JSON.stringify(rows)!==JSON.stringify(old.camera.objects))++changed;
            old.camera.objects=rows;
        }
        assert.deepEqual(result,old,op+' changed outside the free scene geometry');
    }
    return result;
}
const dir=process.argv[2]||mkdtempSync(resolve(tmpdir(),'watch-free-mask-'));
try {
    for(const [seed,asset,pir,t,scene] of [
        [61,'MQ9-3','PIR-4',16715,'RADARS'],[38,'MQ9-1','PIR-1',23770,'DREDGE'],
        [12,'MQ9-1','PIR-4',13250,'SUBS'],[60,'MQ9-1','PIR-1',13410,'AMPHIB'],
        [76,'MQ9-1','PIR-1',13250,'SORTIE']
    ]) {
        const file=resolve(dir,seed+'.json');
        if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',
            ['--seed',String(seed),'--load','heavy','--output',file]);
        const world=JSON.parse(readFileSync(file));
        ask('open',{world});
        assert.ok(ask('action',{action:'order',args:[asset,pir,'close',0]}).result.ok);
        const before=ask('save',{t,high:t}).save;
        const camera=extra=>ask('lens',{asset,pir,t,width:1600,height:900,mode:'EO',renderScreens:true,...extra}).camera;
        const eo=camera();
        assert.ok(eo.ccd && eo.canLookAhead && eo.scene===scene && eo.objects.length);
        const gaze=seed===61 ? {yaw:144.1825,pitch:-37.6329,fov:3} :
            {yaw:(180+eo.azimuth)%360,pitch:-eo.elevation,fov:8};
        for(const mode of ['EO','IR']) {
            const eye=camera({mode,gaze});
            assert.ok(eye.free && !eye.ccd && eye.mode===mode);
            assert.deepEqual(eye.objects,eo.objects,scene+' changed under free '+mode);
            assert.deepEqual(eye.smoke,eo.smoke);
            if(seed===61){
                assert.ok(Math.hypot(eye.panX,eye.panZ)<30 && eye.field<700);
                assert.deepEqual(eye.objects.map(o=>o.kind),Array(4).fill('tarp'));
                const viaApron=camera({mode,gaze,pir:'PIR-5'}).neighbors.find(n=>n.pir===pir);
                assert.deepEqual(viaApron.objects.map(o=>o.kind),eye.objects.map(o=>o.kind));
                const clear=camera({mode,gaze,t:22620});
                assert.deepEqual(clear.objects.map(o=>o.kind),['radar','radar']);
            }
        }
        assert.deepEqual(camera(),eo);
        assert.deepEqual(ask('save',{t,high:t}).save,before);
        console.log(seed,scene,eo.objects.length,'masked scene objects preserved in both free modes');
    }
} finally {if(!process.argv[2])rmSync(dir,{recursive:true,force:true});}
if(prior)assert.equal(changed,10);
// In a different RADARS exercise, both four TELs and four tarps have
// identical row counts. Fixed geometry still has to change on expiry.
assert.match(readFileSync('Source/Watchfloor/Sensor.cpp','utf8'),
    /C.key=="RADARS"\) return C.data\["objects"\]\[0\]\["kind"\].str\(\)/);

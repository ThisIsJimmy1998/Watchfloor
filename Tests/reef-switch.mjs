// node Tests/reef-switch.mjs [directory containing heavy 61.json]
// A camera cued on the apron can see or expose the two radar pads nearby.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';

const text=path=>readFileSync(path,'utf8');
const folder=process.argv[2]||mkdtempSync(resolve(tmpdir(),'watch-reef-'));
const file=resolve(folder,'61.json');
let world;
try {
    if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',
        ['--seed','61','--load','heavy','--output',file]);
    world=JSON.parse(text(file));
} finally {if(!process.argv[2])rmSync(folder,{recursive:true,force:true});}
const bundle={};
runInNewContext(text('Content/Rules/watch.js'),bundle);
const ask=(op,data={})=>{
    const r=JSON.parse(bundle.watchRequest(JSON.stringify({op,...data})));
    assert.ok(r.ok,r.why);
    return r;
};
const act=(action,...args)=>ask('action',{action,args}).result;
const asset='MQ9-3',pir='PIR-5',pads='PIR-4',end=22620;
const aim={width:1600,height:900,pan:{x:1380,z:-1150}};
const tarp=['tarp','tarp','tarp','tarp'],clear=['radar','radar'];
const steps=[[16715,'EO',tarp],[16715,'IR',tarp],[16715,'SAR',clear],
             [16715,'EO',tarp],[end-1,'EO',tarp],[end,'EO',clear],[end+1,'EO',clear]];
const shots=[],layouts=[];
ask('open',{world});
assert.ok(act('order',asset,pads,'close',0).ok);
for(const [t,mode,expected] of steps){
    const reply=ask('read',{asset,pir,t,mode,...aim,detectIntercept:true,renderScreens:true});
    const c=reply.camera;
    assert.ok(!reply.intercept && c.live && c.ok && !c.dark);
    assert.deepEqual(c.sensors.filter(x=>x.ok).map(x=>x.mode),['EO','IR','SAR']);
    assert.deepEqual([c.scene,c.pir,c.variant,c.objects.length,c.ccd,c.mode],
        ['FIGHTERS',pir,'different',11,false,mode]);
    const n=c.neighbors.find(x=>x.pir===pads);
    assert.equal(n.scene,'RADARS');
    assert.deepEqual(n.objects.map(x=>x.kind),expected);
    layouts.push(n.objects[0].kind);
    for(const row of n.objects)assert.ok(Math.hypot(row.x-c.panX,row.z-c.panZ)<240);
    if(mode==='IR'||t===end-1||t>end)continue;
    assert.equal(ask('exposureField',{asset,pir,mode,t,...aim}).field,1400);
    const shot=act('capture',asset,pir,mode,t,aim);
    assert.deepEqual([shot.pir,shot.mode,shot.fx.ccd,shot.availableAt],[pads,mode,expected===tarp,t]);
    shots.push({id:shot.id,expected});
}
const state=ask('save',{t:end+1,high:end+1}).save;
ask('open',{world,save:state,t:end+1,high:end+1});
for(const {id,expected} of shots) {
    const shot=ask('shot',{shot:id,t:end+1}).camera;
    assert.equal(shot.pir,pads);
    assert.deepEqual(shot.objects.map(x=>x.kind),expected);
}
assert.deepEqual(ask('save',{t:end+1,high:end+1}).save,state);
// Guard the production wiring. A pad-only change retires fixed geometry
// without resetting the lens. A stale read cannot arm the shutter.
const cpp=text('Source/Watchfloor/Sensor.cpp');
assert.match(cpp,/C.site==0 && C.key=="FIGHTERS"[\s\S]*?Other\["scene"\].s\(\)=="RADARS"\) return Other\["objects"\]\[0\]\["kind"\].str\(\)/);
assert.match(cpp,/ReefPads!=NextPads\)[\s\S]*?Landscape.Build\([\s\S]*?if\(Scene!=NextScene \|\| LensCue!=C.pir \|\| LensSubject!=Utf\(C.key\)\) ResetLens\(\);[\s\S]*?ReefPads=NextPads;[\s\S]*?FrameAge=0;/);
assert.match(cpp,/FrameAge>=4 && Scene==C.site\+3 && Population==C.count && ReefPads==ReefPadLayout\(C\)/);
assert.match(cpp,/const bool Ready=ShutterShown && C.canCapture && !Historical && SiteSettled\(C\);/);
assert.match(text('Source/Watchfloor/Archive.cpp'),/IsScreenshotRequested\(\) \|\| !SiteSettled\(C\)/);
console.log('Fiery Cross',layouts.join(' / '),shots.length,'exposures verified after reload.');

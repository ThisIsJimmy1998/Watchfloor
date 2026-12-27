// node Tests/site-motion.mjs [directory containing 12.json] [legacy repository]
// Heavy 12, including the existing MQ9-3 optical views and a surface subject.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';

const text=p=>readFileSync(p,'utf8');
const old=key=>execFileSync('git',['show','98f2c95:frontend/src/'+key+'.js'],
    {cwd:process.argv[3]||'.',encoding:'utf8'});
assert.ok(old('main').includes('S.camera.update(now)'));
assert.ok(old('camera-session').includes('now - last < 30'));
const cpp=text('Source/Watchfloor/Simulation/WatchSim.cpp');
const hud=text('Source/Watchfloor/Sensor.cpp');
assert.match(hud,/if\(Pending<0 && C\.canCapture && !Orbital && Work\.LiveFixID\.IsEmpty\(\)\)\s+Game\.sampleSiteMotion\(Asset,C,Rate==0\);\s+PointCamera\(C\);/);
assert.match(cpp,/activeLook=view;\s+motionAt=now;\s+siteFrame.reset\(\);/);
assert.match(cpp,/now-asOf>=\.2/);
const work=mkdtempSync(resolve(tmpdir(),'site-motion-'));
function compile() {
    const part=cpp.slice(cpp.indexOf('void Sim::sampleSiteMotion('),cpp.indexOf('Camera Sim::camera('));
    assert.ok(part.includes('viewRequest("lens")'));
    writeFileSync(resolve(work,'SiteProduction.inl'),part);
    const bin=resolve(work,'check');
    execFileSync(process.env.CXX||'c++',['-std=c++17','-I',work,'Tests/SiteMotion.cpp','-o',bin]);
    execFileSync(bin);
}
// Only the packaged code sees the additional lens reads. Both watches
// must give identical decisions, shutter geometry, grades and replay.
const bundle={};
runInNewContext(text('Content/Rules/watch.js'),bundle);
let extra=0,coupled=0;
const ask=(op,data={})=>{
    const q=JSON.stringify({op,...data});
    const a=JSON.parse(globalThis.watchRequest(q));
    assert.ok(a.ok,a.why);assert.deepEqual(JSON.parse(bundle.watchRequest(q)),a);
    coupled++;
    return a;
};
const sample=cfg=>{
    const a=JSON.parse(bundle.watchRequest(JSON.stringify({op:'lens',...cfg})));
    assert.ok(a.ok&&a.camera.ok&&a.camera.live&&!a.camera.orbital&&!a.camera.free);
    extra++;
    return a.camera;
};
function point(c,k,width) {
    const v=c.objects[k],r=Math.max(550,Math.min(15000,c.field*1.14)),d=Math.PI/180;
    const x=v.x-c.panX,y=v.z-c.panZ,z=v.alt||0;
    const yaw=(c.azimuth+180)*d,pitch=-Math.max(2,Math.min(c.elevation,89.9))*d;
    const along=x*Math.sin(yaw)-y*Math.cos(yaw),across=x*Math.cos(yaw)+y*Math.sin(yaw);
    const depth=r+along*Math.cos(pitch)+z*Math.sin(pitch),f=width*r/(depth*c.field);
    return [across*f,(along*Math.sin(pitch)-z*Math.cos(pitch))*f];
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function review(world,jet) {
    const [asset,pir]=jet?['MQ9-3','PIR-3']:['MQ9-1','PIR-2'];
    ask('open',{world});
    ask('action',{action:'order',args:[asset,pir,'close',0]});
    const snapshot=t=>ask('save',{t,high:t});
    const before=snapshot(0).save;
    const scene=jet?'FIGHTERS':'COMBATANTS',k=jet?6:0;
    const cases=jet?[[11121,402,-734,125,317.2],[11128,-8,-322,120,407.0],
        [11138,-790,463,125,520.2],[11142,-1166,841,160,559.2],
        [15722,673,-1007,145,337.6]]:[[8760,-487.87,-465.49,180,7.0]];
    for(const [t,x,z,field,prior] of cases)for(const width of [1600,3840]) {
        const cfg={asset,pir,width,height:width*9/16,mode:'EO',pan:{x,z},field,renderScreens:true};
        const c=ask('read',{t,...cfg}).camera;
        assert.equal(c.scene,scene);assert.equal(c.mode,'EO');
        assert.ok(!c.dark&&!c.ccd&&c.live&&c.ok);
        const views=Array.from({length:7},(_,i)=>sample({...cfg,t:t+i/30}));
        const points=views.map(lens=>point(lens,k,width));
        const oldStep=distance(points[0],points[6]);
        const peak=Math.max(...points.slice(1).map((p,i)=>distance(p,points[i])));
        if(width===3840)assert.ok(Math.abs(oldStep-prior)<.1,JSON.stringify({t,oldStep,prior}));
        assert.ok(peak<.18*oldStep);
        assert.deepEqual(views[0],c);
        assert.deepEqual(sample({...cfg,t}),c);
        assert.deepEqual(snapshot(t).save,before);
        if(width===3840)console.log(scene,t,'4K movement',oldStep.toFixed(1),'to',peak.toFixed(1),'px');
    }
    const [t,x,z,field]=cases[jet?2:0];
    const cfg={asset,pir,width:3840,height:2160,mode:'EO',pan:{x,z},field,renderScreens:true};
    const first=ask('read',{...cfg,t}).camera;
    for(const rate of [0,1,10,50,100,1000]) {
        const n=extra;
        let last=t,motion=t;
        for(let i=1;i<=12;i++){
            const at=t+rate*i/60;
            if(at-last>=.2) {
                ask('read',{...cfg,t:at,detectIntercept:true});
                last=motion=at;
            } else if(at-motion+1e-9>=1/30) {
                sample({...cfg,t:at});
                motion=at;
            }
        }
        if(!rate||rate>=50)assert.equal(n,extra);
        else assert.ok(extra-n>=5);
        assert.deepEqual(ask('read',{...cfg,t}).camera,first);
        assert.deepEqual(snapshot(t).save,before);
    }
    const at=t+.125;
    const live=ask('read',{...cfg,t:at}).camera;
    assert.deepEqual(live,sample({...cfg,t:at}));
    const span=ask('exposureField',{...cfg,t:at}).field;
    assert.ok(span>0);
    const lens={width:cfg.width,height:cfg.height,pan:cfg.pan,field};
    const shot=ask('action',{action:'capture',args:[asset,pir,'EO',at,lens]}).result;
    assert.ok(shot.id&&!shot.bumped&&shot.t===at);
    const delivered=Math.max(shot.availableAt,at+60);
    const replay=()=>ask('shot',{shot:shot.id,t:delivered,renderScreens:true}).camera;
    const historical=replay(),grade=ask('grade',{t:delivered,shot:shot.id}),saved=snapshot(delivered);
    assert.equal(historical.scene,live.scene);assert.equal(historical.field,span);
    assert.equal(historical.objects[k].heading,live.objects[k].heading);
    ask('open',{world,save:saved.save,t:delivered,high:delivered});
    assert.deepEqual(replay(),historical);
    assert.deepEqual(ask('grade',{t:delivered,shot:shot.id}),grade);
    assert.deepEqual(snapshot(delivered).save,saved.save);
}
try {
    compile();
    const file=resolve(process.argv[2]||work,'12.json');
    if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',['--seed','12','--load','heavy','--output',file]);
    const world=JSON.parse(text(file));
    review(world,true);review(world,false);
    console.log(coupled,'matched operations with',extra,'extra presentation-only samples');
} finally {rmSync(work,{recursive:true,force:true});}

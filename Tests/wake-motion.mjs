// node Tests/wake-motion.mjs [world folder] [native Git checkout]
// Compare the live observation boundary, speed increments and watch-driven
// foam phase to revision 98f2c95. No rendering, save migration or hidden UI.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import {eastSite,STANDS} from '../Rules/Engine/src/yulin-plan.js';
import {harbourPassage} from '../Rules/Engine/src/harbour-passage.js';
import '../Rules/Engine/bridge.js';

const source=key=>execFileSync('git',['show','98f2c95:frontend/src/'+key+'.js'],{
    encoding:'utf8',cwd:process.argv[3]||'.'});
const water=source('target-water');
assert.ok(water.includes('q.x / 14. + wfWakeClock'));
assert.ok(source('yulin-harbour').includes('Math.round(kn*2)/2'));
assert.ok(source('scenes-sea').includes('Math.round(speed * 10) / 10'));
const slow=water.match(/^const SLOW = .*?;/m)[0];
const clock=water.match(/^export const setWakeClock = .+$/m)[0].replace('export ','');
const shift=runInNewContext(slow+'const wakeClock={};'+clock+'; t=>{setWakeClock(t);return wakeClock.value;}');
const native=readFileSync('Source/Watchfloor/Sites.cpp','utf8');
assert.ok(native.includes('WatchWake::Travel(C.data["t"].n())'));
assert.ok(native.includes('Kn=WatchWake::DrawSpeed(Kn,WakeSteps)'));
assert.ok(!native.includes('C.data["t"].n()*Kn'));
assert.ok(readFileSync('Tools/Art/wakes.py','utf8').includes('.75*Travel'));
const work=mkdtempSync(resolve(tmpdir(),'wake-motion-'));
function world(seed) {
    const file=resolve(process.argv[2]||work,seed+'.json');
    if(!process.argv[2]) execFileSync('Binaries/Generator/WatchWorld',
        ['--seed',String(seed),'--load','heavy','--output',file]);
    return JSON.parse(readFileSync(file));
}
const samples=[];
const add=(t,kn,key,part,rate)=>samples.push({t,kn,key,part,rate})-1;
const ask=(op,params={})=>{
    const a=JSON.parse(globalThis.watchRequest(JSON.stringify({op,...params})));
    assert.ok(a.ok,a.why);
    return a;
};
const wrapped=(a,b)=>{const x=Math.abs(a-b)%256;return Math.min(x,256-x);};
try {
    const pir='PIR-2',asset='MQ9-1';
    ask('open',{world:world(12)});
    ask('action',{action:'order',args:[asset,pir,'close',0]});
    const snapshot=()=>ask('save',{t:8761,high:8761}).save;
    const before=snapshot();
    const looks=[8760-1/30,8760,8760+1/30,8760-1/30].map(t=>{
        const c=ask('lens',{t,asset,pir,width:1600,height:900,field:1800,mode:'EO'}).camera;
        assert.ok(c.ok&&c.live&&c.pir===pir&&c.mode==='EO'&&c.cloud<.01&&!c.ccd);
        const o=c.objects[0];
        assert.equal(o.kind,'destroyer');
        assert.ok(Math.hypot(o.x-c.panX,o.z-c.panZ)<720);
        add(t,o.kn,c.scene,c.part||'none',10);
        return o;
    });
    assert.deepEqual(snapshot(),before);
    assert.deepEqual(looks[0],looks.at(-1));
    assert.ok(Math.abs(looks[0].heading-looks[1].heading)<.1);
    assert.ok(Math.abs(looks[0].kn-19.259)<.01 && Math.abs(looks[1].kn-16.609)<.01);

    // Also check each cast-off and final acceleration against the renderer
    // schedule directly. This does not expose otherwise unavailable views.
    const groups=[];
    for(const seed of [76,97]) {
        const w=world(seed),p=w.pirs.find(p=>p.key==='SORTIE');
        const voyage=p.parts.moving;
        for(const path of harbourPassage(p.variant,voyage,eastSite(STANDS.SORTIE.point))){
            const indices=[];
            for(const [start,seconds] of [[path.leave,48],[voyage.leaves-40,40]])
                for(let tick=0;tick<seconds*30;++tick) {
                    const t=start+tick/30;
                    indices.push(add(t,path.at(t).kn,'SORTIE','fixed',2));
                }
            groups.push(indices);
        }
    }
    assert.equal(groups.length,12);
    // Half-minute samples, the ends of the watch, and both sides of every
    // material period boundary. The ship's changing speed must never reset foam.
    for(let t=0;t<=86400;t+=30)add(t,12.373357,'SAG','none',10);
    const seams=[];
    for(let t=256*.75*200/(14*.2);t<86400;t+=256*.75*200/(14*.2))
        seams.push([add(t-.01,18.,'SORTIE','moving',10),add(t+.01,24.,'SORTIE','moving',10)]);
    const bin=resolve(work,'wake');
    execFileSync(process.env.CXX||'c++',['-std=c++17','-O2','-Wall','-Wextra','-Werror',
        'Tests/WakeMotion.cpp','-o',bin]);
    const input=samples.map(a=>[a.t,a.kn,a.key,a.part].join(' ')).join('\n')+'\n';
    const result=execFileSync(bin,[],{input,encoding:'utf8',maxBuffer:4<<20})
        .trim().split('\n').map(row=>row.split(' ').map(Number));
    assert.equal(result.length,samples.length);
    for(const [index,{t,kn,rate}] of samples.entries()){
        const [travel,speed]=result[index];
        assert.ok(wrapped(travel,shift(t)*14/.75)<.00002);
        assert.equal(speed,Math.round(kn*rate)/rate);
    }
    assert.deepEqual(result[0],result[3]);
    for(const [i,j] of seams)assert.ok(wrapped(result[i][0],result[j][0])<.0005);
    const oldPhase=i=>samples[i].t*samples[i].kn*.514444%256;
    const oldJump=wrapped(oldPhase(0),oldPhase(1)),newJump=wrapped(result[0][0],result[1][0]);
    assert.ok(oldJump>90 && newJump<.001);
    const rebuilds=read=>groups.reduce((total,group)=>{
        let last=0;
        for(const i of group) {
            const speed=read(i);
            if(speed>.8&&last!==speed){++total;last=speed;}
        }
        return total;
    },0);
    const prior=rebuilds(i=>samples[i].kn),next=rebuilds(i=>result[i][1]);
    assert.ok(next*20<prior);
    console.log(samples.length,'speed and phase samples. Leg change, WashTravel metres',oldJump,newJump);
    console.log('12 vessel passage samples, mesh rebuilds at 30 Hz',prior,'to',next);
} finally {rmSync(work,{recursive:true,force:true});}

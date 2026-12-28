// node Tests/field-motion.mjs [directory containing 42.json] [legacy repository]
// No renderer required. The optional second path lets a scratch tree use the supplied history.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';

const text=p=>readFileSync(p,'utf8');
const old=(k,rev='98f2c95')=>execFileSync('git',['show',rev+':frontend/src/'+k+'.js'],
    {cwd:process.argv[3]||'.',encoding:'utf8'});
// This player retains the later supplied ridge clearance from 4242bba.
assert.equal(text('Rules/Engine/src/blue-flight.js'),old('blue-flight','4242bba'));
for(const k of ['blue-traffic','blue-bases'])
    assert.equal(text('Rules/Engine/src/'+k+'.js'),old(k));
const source=old('blue-sight');
assert.ok(source.includes('trafficAt(world, sim, t, p.base)')&&source.includes('blueNear(world, sim, t,'));
const cpp=text('Source/Watchfloor/Simulation/WatchSim.cpp');
const hdr=text('Source/Watchfloor/Simulation/WatchSim.h');
const sensor=text('Source/Watchfloor/Sensor.cpp');
assert.match(hdr,/LaunchSeconds\s*=\s*60;/);
assert.match(cpp,/activeLook=view;\s+motionAt=now;/);
assert.match(sensor,/if\(FollowingTraffic\) Game\.refreshView\(true\);\s+else Game\.sampleFieldMotion\(Rate==0\);/);
assert.equal(sensor.split('Game.sampleFieldMotion(Rate==0)').length,2);
const context={};
runInNewContext(text('Content/Rules/watch.js'),context);
const calls={};
let compareBundle=false;
function ask(op,params={}) {
    const q=JSON.stringify({op,...params});
    const a=JSON.parse(globalThis.watchRequest(q));
    assert.ok(a.ok,a.why);
    if(compareBundle)assert.deepEqual(a,JSON.parse(context.watchRequest(q)),op+' source and bundle disagree');
    calls[op]=(calls[op]??0)+1;
    return a;
}
const work=mkdtempSync(resolve(tmpdir(),'field-motion-'));
function checkCpp(rows) {
    // Stop before the unrelated orbital and imaging branches. A stale
    // airfield state is exercised at the cutoff even if a read is late.
    const body=cpp.slice(cpp.indexOf('void Sim::sampleFieldMotion('),cpp.indexOf('void Sim::refresh(bool'));
    const camera=cpp.slice(cpp.indexOf('Camera Sim::camera('),cpp.indexOf('    const auto preview=look['));
    assert.ok(body.includes('viewRequest("lens")')&&camera.includes('LaunchSeconds'));
    writeFileSync(resolve(work,'FieldProduction.inl'),'constexpr double LaunchSeconds=60;\n'+body+camera+'return c;\n}\n');
    const bin=resolve(work,'check');
    execFileSync(process.env.CXX||'c++',['-std=c++17','-I',work,'Tests/FieldMotion.cpp','-o',bin]);
    const lines=execFileSync(bin,[],{encoding:'utf8',input:rows.map(r=>r.input.join(' ')).join('\n')+'\n'}).trim().split('\n');
    assert.equal(lines.length,rows.length);
    for(const [i,row] of rows.entries()){
        const values=lines[i].split(' ').map(Number);
        assert.equal(values.length,9);
        const [,roll,,t]=row.input;
        row.expected.forEach((v,k)=>{
            // Only the moving turn uses a 96-interval table in production.
            const moving=t>roll-28 && t<roll-6;
            const limit=moving && (k===4 || k===5) ? .0025 : moving && k===7 ? .004 : 1e-6;
            assert.ok(Math.abs(values[k]-v)<limit,JSON.stringify({row,values,k,limit}));
        });
    }
}
// Independent reference at fixed seconds before roll. Integrate the three
// surveyed cubic curves with 65,536 equal parameter intervals, invert length
// at smoothstep((28-seconds)/22) on the entire link and evaluate the tangent.
// Rows are along/right (metres) and runway-relative heading (degrees).
const taxiSeconds=[28,17,15,13,11,9,7,6];
const taxi=[
    [[36.42,-100,89.0946606],[37.2961606,-44.5554638,89.0946606],[37.5324804,-29.6008518,89.0946606],
     [38.0398495,-15.6669629,79.2492487],[43.6468947,-5.32100025,43.8571982],
     [51.2967375,-.82138007,16.9416843],[56.1735475,-.01146186,1.97311581],[56.84,0,0]],
    [[-17.81,-109,89.44086617],[-17.0890206,-35.12186361,89.44086617],[-13.87034898,-15.79845191,58.19646491],
     [.2053992,-4.05364632,24.45999722],[15.57693186,-.1792088,4.69006565],
     [27.50636864,0,0],[34.11186591,0,0],[35,0,0]],
    [[112,130.31,-47.6493807],[170.633442,65.5092154,-52.7846054],[181.985785,44.938456,-68.7269544],
     [188.62983,23.9763441,-73.0154675],[196.879648,7.21954147,-46.6213976],
     [209.184803,.7867778,-11.3725607],[216.949427,.00917578,-1.01259143],[218,0,0]]
];
function expected(field,roll,lift,t) {
    const smooth=x=>{let v=Math.min(1,Math.max(0,x));return v*v*(3-2*v);};
    const dt=t-lift,d=lift-roll;
    if(dt>=60)return [0,0,-1];
    if(t<roll) {
        const [x,y,yaw]=taxi[field][taxiSeconds.indexOf(roll-t)];
        return [1,0,field,67,x,y,1.35,yaw,-2];
    }
    const elapsed=Math.max(0,dt);
    const origin=35+(taxi[field].at(-1)[0]-35)*(1-smooth((t-roll)/d));
    const x=origin+(dt<0?29*(t-roll)**2/d:29*d+58*dt+.25*dt*dt);
    const height=1.35+5.7*(elapsed-2*(1-Math.exp(-elapsed/2)));
    const pitch=-2+5*smooth((dt+3)/5)-11*smooth((dt-2)/21);
    return [1,0,field,67,x,0,height,0,pitch];
}
const rows=[],paths=new Map();
function departures(world) {
    const bases=['BASA','BAUTISTA','ANDERSEN'],clocks=[0,3600,18000,51350];
    const assets=['MQ9-1','MQ9-2','MQ9-3','RQ170-1','RQ180-1'];
    const flights=new Set(),late=new Set();
    ask('open',{world});
    for(const at of clocks)for(const asset of assets)for(const pir of ['PIR-2','PIR-3']){
        ask('action',{action:'reset',args:[]});
        ask('action',{action:'order',args:[asset,pir,'close',at]});
        const sample=t=>ask('read',{t,asset,pir});
        const pose=r=>r.aircraft.find(a=>a.id===asset).flight;
        let f;
        for(let i=0;i<=900;i+=30){f=pose(sample(at+i));if(f.lift!=null)break;}
        assert.notEqual(f.lift,null,'Expected the seed-42 departure for '+asset+' at '+at);
        const {roll,lift,base}=f,field=bases.indexOf(base);
        assert.ok(field>=0&&roll>=at&&lift>roll);
        flights.add(asset);if(at===51350)late.add(base);
        const key=asset+' '+at,ref={roll,lift,base,runway:f.runway};
        if(paths.has(key))assert.deepEqual(paths.get(key),ref);
        paths.set(key,ref);
        const before=ask('save').save;
        const points=[...taxiSeconds.map(seconds=>roll-seconds),roll,roll+1,(roll+lift)/2,lift-3,lift-.001,lift,lift+2,lift+5,lift+23,
            lift+46,lift+54,lift+59.999,lift+60,lift+60.001];
        for(const t of points){
            const view=sample(t),flight=pose(view);
            assert.equal(flight.lift,lift);assert.equal(flight.roll,roll);
            const active=t-lift<60;
            assert.equal(view.camera.state,active?'airfield':'transit');
            assert.equal(view.camera.live,active);
            rows.push({input:[field,roll,lift,t,flight.phase],expected:expected(field,roll,lift,t)});
        }
        assert.deepEqual(ask('save').save,before);
        if(at!==51350||pir!=='PIR-3')continue;
        const replay=ask('open',{world,save:before,asset,pir,t:lift+59.999});
        assert.deepEqual(replay.camera,sample(lift+59.999).camera);
    }
    assert.equal(flights.size,5);assert.equal(late.size,3);
    assert.equal(paths.size,20);assert.equal(rows.length,880);
}
// The existing Metal Blue 07/13 and Traffic 01/03 controls record these
// horizontal fields of view at 4K. Project the true rays from the Basa
// holding point at fixed zoom. This is target-centre travel, independent of camera
// sway, and is deliberately separate from the raster silhouette checks.
const optics=new Map([[109,[10.2017479,155.887]],[173,[4.73770475,156.731]],
    [23,[15.08161259,198.250]],[4573,[15.08161259,198.475]]]);
function displacement(t,rows) {
    if(!optics.has(t))return;
    const [fov,control]=optics.get(t);
    const f=1920/Math.tan(fov*Math.PI/360);
    const [x,y]=taxi[0][0];
    const rays=rows.map(p=>[p.x-x,p.y-y,p.agl-1.35]);
    const distance=(a,b)=>{
        const cos=a.reduce((sum,v,i)=>sum+v*b[i],0)/(Math.hypot(...a)*Math.hypot(...b));
        return f*Math.tan(Math.acos(Math.min(cos,1)));
    };
    const prior=distance(rays[0],rays[6]);
    const peak=Math.max(...rays.slice(1,7).map((v,i)=>distance(v,rays[i])));
    assert.ok(Math.abs(prior-control)<.01 && peak<prior*.18,JSON.stringify({t,prior,peak}));
}
function motion(world,ordered) {
    compareBundle=true;
    const pir='PIR-2',asset='MQ9-1';
    ask('open',{world});
    if(ordered)for(const [id,cue] of [['MQ9-2','PIR-2'],['MQ4C-1'],['RQ4-1']]){
        ask('action',{action:cue?'order':'recall',args:cue?[id,cue,'close',0]:[id,0]});
    }
    const start=ask('save').save;
    const snapshots=[];
    for(const [t,observer,kind,target] of [[70,asset,'blue','MQ9-2'],[109,asset,'blue','MQ9-2'],
        [132,asset,'blue','MQ9-2'],[138,asset,'blue','MQ9-2'],[173,asset,'blue','MQ9-2'],
        [12692,'RQ180-1','blue','MQ4C-1'],[12860,'RQ180-1','blue','MQ4C-1'],
        [23,asset,'visitors','VISIT-BASA-0'],[4573,asset,'visitors','VISIT-BASA-5'],
        [14400,asset,'redAir','SCOUT-2']]){
        if((kind==='blue')!==ordered)continue;
        const sample=t=>ask('lens',{t,pir,asset:observer,width:1600,height:900,renderScreens:true}).camera;
        const first=sample(t);
        assert.equal(first.state,'airfield');
        const values=[];
        for(let i=0;i<31;i++){
            const frame=sample(t+i/30);
            const row=frame[kind].find(v=>v.id===target);
            assert.ok(row,JSON.stringify({t,target,i}));
            values.push(row);
            if(i%6===0) {
                const control=ask('read',{t:t+i/30,pir,asset:observer}).camera;
                for(const k of ['blue','visitors','redAir'])assert.deepEqual(frame[k],control[k]);
            }
        }
        assert.equal(new Set(values.map(v=>v.x)).size,31);
        displacement(t,values);
        assert.deepEqual(sample(t),first);
        snapshots.push([t,observer,first]);
    }
    assert.deepEqual(ask('save').save,start);
    ask('open',{world,save:start});
    for(const [t,id,ref] of snapshots.reverse())
        assert.deepEqual(ask('lens',{t,pir,asset:id,width:1600,height:900,renderScreens:true}).camera,ref);
    assert.deepEqual(ask('save').save,start);
}
try{
    const file=resolve(process.argv[2]||work,'42.json');
    if(!process.argv[2])execFileSync('Binaries/Generator/WatchWorld',['--seed','42','--load','standard','--output',file]);
    const world=JSON.parse(text(file));
    departures(world);
    checkCpp(rows);
    motion(world,true);
    motion(world,false);
    console.log('Checked',paths.size,'departure windows,',rows.length,'production camera samples and 30 Hz traffic.',calls);
} finally {rmSync(work,{recursive:true,force:true});}

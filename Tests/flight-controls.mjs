// node Tests/flight-controls.mjs [path to a Standard seed 42 Exercise.json]
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import '../Rules/Engine/bridge.js';

const text=p=>readFileSync(p,'utf8');
const world=JSON.parse(text(process.argv[2] || 'Saved/QA/Standard42.json'));
assert.equal(world.seed,42);
const bundle={};
runInNewContext(text('Content/Rules/watch.js'),bundle);
const ask=(op,args={})=>{
    const packet=JSON.stringify({op,...args});
    const live=JSON.parse(globalThis.watchRequest(packet));
    assert.deepEqual(JSON.parse(bundle.watchRequest(packet)),live);
    assert(live.ok,live.why);
    return live;
};
const asset='MQ9-3',pir='PIR-2',at=15210,turn=15260;
ask('open',{world});
ask('action',{action:'order',args:[asset,pir,'close',0]});
const before=ask('save').save;
const lens=(t,gaze,mode='EO')=>ask('lens',{t,asset,pir,width:1600,height:900,gaze,mode}).camera;
const forward={locked:true,yaw:0,pitch:0,fov:26};
const heading=lens(at,forward).free.yaw,turned=lens(turn,forward).free.yaw;
assert(Math.abs(heading-turned)>.001);

const scratch=mkdtempSync(resolve(tmpdir(),'flight-controls-'));
try {
    const src='Source/Watchfloor/Simulation/WatchSim';
    const header=text(src+'.h'),cpp=text(src+'.cpp');
    const declarations=header.slice(header.indexOf('bool selectMode('),header.indexOf('Camera camera('));
    const production=cpp.slice(cpp.indexOf('bool Sim::lookAhead('),cpp.indexOf('int Sim::score('));
    assert(declarations.includes('void returnToCue()') && production.includes('bool Sim::selectMode('));
    writeFileSync(resolve(scratch,'FlightDeclarations.inl'),declarations);
    writeFileSync(resolve(scratch,'FlightProduction.inl'),production);
    const bin=resolve(scratch,'check');
    execFileSync(process.env.CXX || 'c++',['-std=c++17','-I',scratch,'Tests/FlightControls.cpp','-o',bin]);
    const rows=execFileSync(bin,{input:heading+' '+turned+'\n',encoding:'utf8'});
    const [zoom,release,manual]=rows.trim().split('\n').map(row=>{
        const [yaw,pitch,fov,locked]=row.split(' ').map(Number);
        return {yaw,pitch,fov,locked:!!locked};
    });
    const frame=lens(turn,zoom);
    assert(frame.free.locked && frame.free.yaw===turned && frame.free.pitch===0 && frame.free.fov===18);
    assert.deepEqual(frame.sensors.map(m=>[m.mode,m.ok]),[['EO',true],['IR',true],['SAR',false]]);
    const ir=lens(turn,zoom,'IR');
    assert(ir.mode==='IR' && ir.free.locked && ir.free.yaw===turned && ir.free.fov===18);
    const unlocked=lens(turn,release);
    assert(!unlocked.free.locked && unlocked.free.yaw===turned && unlocked.free.fov===18);
    const moved=lens(turn+10,manual);
    assert(!moved.free.locked && moved.free.yaw===turned && moved.free.pitch===-6 && moved.free.fov===12);
    assert.notEqual(lens(turn+10,forward).free.yaw,moved.free.yaw);
    assert.deepEqual(ask('save').save,before);
    console.log('Verified sensor selection, locked zoom through a turn, release and free steering with unchanged watch decisions.');
} finally { rmSync(scratch,{recursive:true,force:true}); }

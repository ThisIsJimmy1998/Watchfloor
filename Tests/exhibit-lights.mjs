// Run from the native project with node Tests/exhibit-lights.mjs <Exercise.json> ../Watchfloor.
// The sibling checkout supplies the pinned artwork's installed geometry package.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const world=JSON.parse(readFileSync(process.argv[2]));
assert.equal(world.seed,42);
const source=pathToFileURL(resolve(process.argv[3] || '../Watchfloor','frontend/src')+'/').href;
await import(pathToFileURL(resolve('Rules/Engine/bridge.js')));
registerHooks({
    resolve(id,ctx,next) {
        if(id.startsWith(source) || (ctx.parentURL?.startsWith(source) && id.startsWith('.')))
            return {url:new URL(id,ctx.parentURL).href,shortCircuit:true};
        return next(id,ctx);
    },
    load(url,ctx,next) {
        if(!url.startsWith(source) || !url.endsWith('.js')) return next(url,ctx);
        const rev='4242bba:frontend/src/'+url.slice(source.length);
        return {format:'module',shortCircuit:true,source:execFileSync('git',['show',rev],{encoding:'utf8'})};
    },
});
const {createShoreScene,updateShoreScene}=await import(source+'shore-scene.js');
const {dusk}=await import(source+'night-light.js');
const scene=createShoreScene('laser');
const beam=scene.getObjectByName('Laser beam'), lamps=scene.getObjectByName('Workshop lights');
const near=(x,y)=>assert.ok(Math.abs(x-y)<2e-5,x+' != '+y);
for(const [obj,id] of [[beam,'beam'],[lamps,'laser_lights']]) {
    const mesh=readFileSync('Content/Art/Models/ex_'+id+'.wfr');
    const {position,color}=obj.geometry.attributes;
    assert.equal(mesh.readUInt32LE(4),position.count);
    for(let i=0;i<position.count;i++) {
        const p=12+i*24;
        const place=[-position.getZ(i),position.getY(i),position.getX(i)];
        const tint=[color.getX(i),color.getY(i),color.getZ(i)];
        for(let j=0;j<3;j++) {
            near(mesh.readFloatLE(p+4*j),place[j]*6.5);
            assert.equal(mesh[p+16+j],Math.round(tint[j]*255));
        }
        assert.equal(mesh[p+23],9);
    }
}
const call=(op,data={})=>{
    const response=JSON.parse(globalThis.watchRequest(JSON.stringify({op,...data})));
    assert.ok(response.ok,response.why);
    return response;
};
call('open',{world});
const before=call('save').save;
const picture=t=>call('picture',{t,details:true}).sites.find(o=>o.id==='LASER-WC');
const table=readFileSync(new URL('../Source/Watchfloor/BeamCheck.inl',import.meta.url),'utf8');
const samples=[...table.matchAll(/\{(\d{5}\.\d{3}),"([^"]*)",([\d.]+)/g)];
assert.equal(samples.length,17);
for(const [,at,expected,drive] of samples) {
    const t=Number(at), {status,sun}=picture(t);
    const {tracking,firing}=status;
    assert.equal(firing?.pir || '',expected);
    const night=dusk(sun.y);
    updateShoreScene(scene,t,night,{bearing:tracking.bearing,elevation:tracking.elevation,firing:!!firing});
    near(beam.material.opacity,Number(drive)*(.55+.45*night));
    assert.equal(beam.visible,Number(drive)>.01);
    near(lamps.material.color.r,.29+.93*night);
    near(beam.parent.rotation.x,-tracking.elevation*Math.PI/180);
    near(Math.sin(beam.parent.parent.rotation.y),Math.sin(Math.PI-tracking.bearing*Math.PI/180));
}
for(const [first,last] of [[14743.783,14924.870],[83245.499,83318.308]]) {
    assert.equal(picture(first-.001).status.firing,null);
    assert.ok(picture(first).status.firing);
    assert.ok(picture(last).status.firing);
    assert.equal(picture(last+.001).status.firing,null);
}
assert.deepEqual(call('save').save,before);
console.log('Original beam and lamp geometry, 17 display samples, four inclusive pass edges and unchanged decisions verified.');

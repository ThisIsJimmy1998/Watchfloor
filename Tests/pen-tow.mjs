// Native project root: node Tests/pen-tow.mjs ../Watchfloor [seed76/Exercise.json]
// Use the supplied sea builder directly. No browser, GPU or export of watch data.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const legacy=pathToFileURL(resolve(process.argv[2]||'../Watchfloor','frontend/src/scenes-sea.js'));
const {seas}=await import(legacy);
const THREE=createRequire(legacy)('three');
const {layout}=await import(pathToFileURL(resolve('Rules/Engine/scenes.js')));
const {withParts}=await import(pathToFileURL(resolve('Rules/Engine/src/tracks.js')));
const world=JSON.parse(process.argv[3]?readFileSync(process.argv[3]):execFileSync(process.env.PYTHON||'python3',
  ['-B','-c','import json; from watchfloor.continuous import build_world; print(json.dumps(build_world(seed=76,load="heavy")))'],
  {cwd:'Rules/Generator',maxBuffer:16*1024*1024}));
assert.equal(world.seed,76);
const candidates=withParts(world,world.pirs).filter(p=>p.key==='BARRIER');
const moving=candidates.find(p=>p.of), fixed=candidates.find(p=>!p.of);
assert.equal(moving.variant,'benign');
const data=readFileSync(new URL('../Content/Art/Models/netpen_tow.wfr',import.meta.url));
const n=data.readUInt32LE(4), count=data.readUInt32LE(8);
assert.equal(data.toString('ascii',0,4),'WFR1');
assert.equal(data.length,12+24*n+4*count);
const native=Array.from({length:n},(_,i)=>{
    const j=12+i*24;
    assert.equal(data[j+22],131); // net finish, no glowing panes
    assert.equal(data[j+23],0);
    return new THREE.Vector3(data.readFloatLE(j),data.readFloatLE(j+4),data.readFloatLE(j+8));
});
const indices=Array.from({length:count},(_,i)=>data.readUInt32LE(12+n*24+4*i));
const cpp=readFileSync(new URL('../Source/Watchfloor/Sites.cpp',import.meta.url),'utf8');
for(const fragment of [
    'Key=="BARRIER" && Variant=="benign" && Group["objects"].count()==12',
    'Group["part"].s()=="moving"?3.:4.', '(Kind=="pen" || Kind=="workboat")) Kn=TowKn',
    'TowKn>0. && Index==0 && Kind=="pen" && !Contact.Tow.IsValid()',
    'WatchArt::Spawn(Root,Body,TEXT("netpen_tow"),FVector::ZeroVector)',
    'Contact.Tow->SetCastShadow(false)', 'Tow.Reset()', 'PenTow?0:WatchWake::Steps(Key,Group["part"].s())', 'Index,Key,Variant,TowKn,WakeSteps);'
]) assert.ok(cpp.includes(fragment),fragment);
let poses=0,worst=0;
for(const part of ['moving',null,'fixed']){
    const g=new THREE.Group(), mobile=part==='moving';
    const p=mobile?moving:part?fixed:{...moving,track:null,of:null,parts:null,moving:false};
    const anchors=seas.BARRIER(g,'benign',false,()=>.5,{part,steam:mobile?p:null});
    const line=g.getObjectByName('pen tow');
    if(part==='fixed'){
        assert.equal(line,undefined);
        assert.equal(layout(world,p,2802,false).objects.length,0);
        continue;
    }
    const hulls=line.parent.children.filter(o=>o.name==='pen'||o.userData.kind==='workboat');
    assert.equal(hulls.length,12);
    assert.ok(hulls.every(o=>o.getObjectByName('wake').userData.wake.knots===(mobile?3:4)));
    const samples=[0,2802,10800,86400,14860,2802,0];
    if(mobile) for(let t=0;t<=world.duration;t+=37) samples.push(t);
    for(const t of samples){
        const scene=layout(world,p,t,false);
        assert.deepEqual(scene.evidence.map(({x,z,r})=>[x,z,r]),anchors);
        assert.equal(scene.objects.length,12);
        g.userData.animate?.(t);
        line.parent.updateMatrixWorld(true);
        for(const [i,o] of scene.objects.entries()){
            assert.equal(o.kind,i<10?'pen':'workboat');
            const matrix=hulls[i].matrixWorld.elements, a=o.heading*Math.PI/180;
            assert.ok(Math.hypot(matrix[12]-o.x,matrix[14]-o.z)<1e-8);
            assert.ok(Math.hypot(matrix[0]-Math.sin(a),matrix[2]+Math.cos(a))<1e-8);
        }
        poses++;
    }
    // Compare triangles after each model's compaction, which can merge a
    // different number of vertices at different translations. Ignore winding.
    assert.equal(line.geometry.index.count,count);
    const mapped=native.map(v=>v.clone().applyMatrix4(hulls[0].matrixWorld));
    for(let i=0;i<count;i+=3){
        const remain=indices.slice(i,i+3).map(j=>mapped[j]);
        for(let k=0;k<3;k++){
            const j=line.geometry.index.getX(i+k);
            const point=new THREE.Vector3().fromBufferAttribute(line.geometry.attributes.position,j).applyMatrix4(line.matrixWorld);
            const distances=remain.map(v=>v.distanceTo(point));
            const error=Math.min(...distances);
            assert.ok(error<.0002,'Unregistered tow triangle '+i/3+' at '+error+' metres');
            remain.splice(distances.indexOf(error),1);
            worst=Math.max(worst,error);
        }
    }
}
console.log(poses,'poses,',count/3,'original triangles per formation, max discrepancy',(worst*1000).toFixed(4),'mm');

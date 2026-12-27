// node Tests/harbour-masks.mjs ../Watchfloor [native Git checkout]
// Recreate the original covers with the older 98f2c95 source directly.
// The shipped generator shares 4242bba's import path with the other meshes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {eastSite,STANDS} from '../Rules/Engine/src/yulin-plan.js';
import {layout} from '../Rules/Engine/scenes.js';

const read=f=>readFileSync(f,'utf8');
const dependency=resolve(process.argv[2]||'../Watchfloor');
const checkout=resolve(process.argv[3]||'.');
const work=mkdtempSync(join(tmpdir(),'watch-harbour-'));
const models=['berth_net','lane_net','vault','float','float_net'];
try{
    const loader=read('Tools/Art/visitors.mjs');
    assert.ok(loader.includes('4242bba:frontend'));
    writeFileSync(join(work,'visitors.mjs'),loader.replace('4242bba:frontend','98f2c95:frontend'));
    writeFileSync(join(work,'harbour-masks.mjs'),read('Tools/Art/harbour-masks.mjs'));
    execFileSync(process.execPath,[join(work,'harbour-masks.mjs'),dependency,work],{cwd:checkout});
    for(const [i,kind] of models.entries()){
        const f='yulin_'+kind+'.wfr',data=readFileSync('Content/Art/Models/'+f);
        assert.ok(data.equals(readFileSync(join(work,f))),f+' differs from original');
        assert.equal(data.toString('ascii',0,4),'WFR1');
        const n=data.readUInt32LE(4);
        const coords=Array.from({length:n},(_,j)=>[0,4,8].map(k=>data.readFloatLE(12+24*j+k)));
        const dimensions=[0,2].map(k=>Math.max(...coords.map(a=>a[k]))-Math.min(...coords.map(a=>a[k])));
        const lengths=[[262,60],[520,116],[138,14],[212,30],[228,39]][i];
        lengths.forEach((value,k)=>assert.ok(Math.abs(value-dimensions[k])<.01));
        const top=Math.max(...coords.map(p=>p[1]));
        assert.ok(Math.abs(top-[36,12,11.2,17,19][i])<.8);
        if(kind.endsWith('_net')){
            for(let k=0;k<n;++k)assert.equal(data[12+24*k+20],Math.round(255*.94));
        }
    }
} finally {rmSync(work,{recursive:true,force:true});}
const cloth=read('Source/Watchfloor/Localities/HarbourMask.inl');
const drawing=read('Source/Watchfloor/Sites.cpp');
for(const name of models)assert.ok((drawing+cloth).includes('TEXT("yulin_'+name+'")'));
assert.ok(cloth.includes('C.mode!=wf::Mode::EO && C.mode!=wf::Mode::IR'));
assert.ok(drawing.includes('if(O["covered"].b()) BerthMasks')&&!drawing.includes('Scale.Z=.11;'));
const site=eastSite(STANDS.AMPHIB.point);
const lane=[...site.point(-200,-460,'lanes'),site.heading(90,'lanes')];
for(const value of lane)assert.ok(cloth.includes(value.toFixed(9)));
const w={pirs:[]};
for(const key of ['AMPHIB','SUBS','SORTIE'])for(const variant of ['true','different','benign']){
    const p={key,variant,id:'PIR-1',issued:0},t=11923;
    if(key==='SORTIE')p.parts={moving:{leaves:5000,track:null}};
    w.pirs=[p];
    const masked=layout(w,p,t,true),plain=layout(w,p,t,false);
    assert.deepEqual(masked.evidence,plain.evidence);
    assert.ok(!plain.objects.some(o=>o.covered||o.kind==='cover'||o.kind==='decoy'));
    if(key==='AMPHIB')assert.equal(masked.objects.filter(o=>o.covered).length,4);
    if(key==='SUBS')assert.equal(masked.objects.filter(o=>o.kind==='cover').length,variant==='different'?0:2);
    if(key==='SORTIE')assert.equal(masked.objects.filter(o=>o.kind==='decoy').length,variant==='true'?2:0);
}
console.log('Five original masks registered, nine layouts verified. Evidence anchors unchanged.');

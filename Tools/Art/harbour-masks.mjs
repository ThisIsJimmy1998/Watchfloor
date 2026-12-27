// From the native Git checkout, run node Tools/Art/harbour-masks.mjs ../Watchfloor.
// Optional next argument selects a pre-existing output directory for verification.
// 4242bba and 98f2c95 have identical target-vehicles and yulin-harbour definitions.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {src,save} from './visitors.mjs';

// Read the original low pontoon, including its raised spool frame. It is
// a local builder in yulin-harbour.js. Expose it in the exporter only.
registerHooks({load(url,context,next) {
    const reply=next(url,context);
    if(url!==src+'yulin-harbour.js') return reply;
    return {...reply,source:String(reply.source)+'\nexport {decoy};\n'};
}});
const {vehicles}=await import(src+'target-vehicles.js');
const {decoy}=await import(src+'yulin-harbour.js');
const base=process.argv[3]?pathToFileURL(resolve(process.argv[3])+'/'):
    new URL('../../Content/Art/Models/',import.meta.url);
const prefix=new URL('yulin_',base).href;
const scene={add(){}};

function bake(name,meshes) {
    const materials=[];
    const parts=meshes.map(mesh=>{
        mesh.updateMatrix();
        const source=mesh.geometry.clone().applyMatrix4(mesh.matrix);
        const {position,color}=source.attributes;
        const paint=mesh.material;
        const amount=(i,f)=>color&&paint.vertexColors?color[f](i):1;
        const tone=paint.userData.tone;
        const shade=paint.color;
        materials.push([paint.opacity<1?paint.opacity:paint.roughness,position.count]);
        source.attributes.color={
            getX:i=>shade.r*amount(i,'getX'),
            getY:i=>shade.g*amount(i,'getY'),
            getZ:i=>shade.b*amount(i,'getZ')};
        source.attributes.tone={getX:()=>tone.SAR,getY:()=>tone.IR};
        source.attributes.coat={getX:()=>0};
        return {geometry:source};
    });
    save(name,parts,null,prefix);
    const url=new URL('yulin_'+name+'.wfr',base),file=readFileSync(url);
    let v=0;
    for(const [alpha,count] of materials)for(let i=0;i<count;++i,++v){
        // The translucent pass reads optical opacity in the same byte
        // the opaque pass uses for roughness. Neither casting is metal.
        file[12+24*v+20]=Math.round(255*alpha);
        file[12+24*v+21]=0;
    }
    if(v!==file.readUInt32LE(4))throw new Error('Unmapped surface vertices on '+name);
    writeFileSync(url,file);
}
bake('berth_net',[vehicles.net(scene,0,0,262,60)]);
bake('lane_net',[vehicles.net(scene,0,0,520,116)]);
bake('vault',[vehicles.cover(scene,0,0,138,14)]);
const fake=decoy({x:0,z:0,yaw:0});
bake('float',fake.children.filter(o=>!o.material.transparent));
bake('float_net',fake.children.filter(o=>o.material.transparent&&o.material.vertexColors));

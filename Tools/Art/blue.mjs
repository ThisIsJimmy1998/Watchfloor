// Offline conversion of the owner's original Hangar geometry, including all
// paint masks, inlays, wheels and the independently pivoted pusher propeller.
// node Tools/Art/blue.mjs ../Watchfloor
// Supply a legacy checkout with its node_modules, using Node 22.15 or newer.
// Only the converter needs these packages. The game consumes WFR1 files.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const source=pathToFileURL(resolve(process.argv[2] || '../Watchfloor','frontend/src')+'/').href;
const out=new URL('../../Content/Art/Models/',import.meta.url);
const revision='4242bba';
// Pin every art module to the same revision even if the legacy checkout
// has since moved on. Bare package imports still use that checkout.
registerHooks({
    resolve(id,context,next) {
        if (id.startsWith(source) || (context.parentURL?.startsWith(source) && id.startsWith('.')))
            return {url:new URL(id,context.parentURL).href,shortCircuit:true};
        return next(id,context);
    },
    load(url,context,next) {
        if (!url.startsWith(source) || !url.endsWith('.js')) return next(url,context);
        const path=revision+':frontend/src/'+url.slice(source.length);
        return {format:'module',shortCircuit:true,source:execFileSync('git',['show',path],{encoding:'utf8'})};
    },
});
const {blueMiniature}=await import(source+'blue-art.js');
const {dryFinish}=await import(source+'lacquer.js');
const {AIRFRAMES}=await import(source+'blue-bases.js');
const byte=x=>Math.max(0,Math.min(255,Math.round(x*255)));
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

function encode(name,parts,scale,origin) {
    const points=[],normals=[],records=[],indices=[];
    for (const mesh of parts) {
        const base=records.length;
        const {position,normal,color,coat}=mesh.geometry.attributes;
        const tint=mesh.material.color.toArray();
        for(let i=0;i<position.count;i++) {
            // The legacy gallery has +Z forward, +X port, +Y up.
            const p=[position.getZ(i)+mesh.position.z,position.getY(i)+mesh.position.y,
                     -position.getX(i)-mesh.position.x];
            const xyz=sub(p,origin).map(x=>Math.fround(x*scale));
            const n=[normal.getZ(i),normal.getY(i),-normal.getX(i)];
            if (Math.hypot(...n)<1e-9) n[1]=1;
            const size=Math.hypot(...n);
            const packed=n.map(x=>Math.round(127*x/size));
            const finish=dryFinish[coat.getX(i)] || {};
            const rgb=tint.map((v,j)=>byte(v*color.array[3*i+j]));
            const record=Buffer.alloc(24);
            xyz.forEach((x,j)=>record.writeFloatLE(x,j*4));
            packed.forEach((x,j)=>record.writeInt8(x,12+j));
            record.set([218,...rgb,153,byte(finish.roughness??mesh.material.roughness),
                byte(finish.metalness??mesh.material.metalness),0,0],15);
            records.push(record);
            points.push(xyz);
            normals.push(packed);
        }
        const faces=mesh.geometry.index.array;
        for(let i=0;i<faces.length;i+=3) {
            const a=base+faces[i],b=base+faces[i+1],c=base+faces[i+2];
            const face=cross(sub(points[b],points[a]),sub(points[c],points[a]));
            if (Math.hypot(...face)<1e-10) continue;
            const facing=face.reduce((s,v,j)=>s+v*(normals[a][j]+normals[b][j]+normals[c][j]),0);
            if (facing<0) indices.push(a,c,b);
            else indices.push(a,b,c);
        }
    }
    const header=Buffer.alloc(12);
    header.write('WFR1');
    header.writeUInt32LE(records.length,4);
    header.writeUInt32LE(indices.length,8);
    const triangles=Buffer.alloc(indices.length*4);
    indices.forEach((v,i)=>triangles.writeUInt32LE(v,4*i));
    writeFileSync(new URL('blue_'+name+'.wfr',out),Buffer.concat([header,...records,triangles]));
    console.log(name,records.length,'vertices,',indices.length/3,'faces');
}

for (const [type,style] of Object.entries({MQ9:'cloud',MQ4:'mist',RQ4:'dusk',RQ170:'graphite',RQ180:'pearl'})) {
    const group=blueMiniature(style,'studio');
    const gear=group.getObjectByName('display-wheels');
    const rotor=group.getObjectByName('spinning-art');
    const parts=group.children.filter(o=>o.isMesh && o!==gear && o!==rotor);
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for (const mesh of [...parts,gear,...(rotor?[rotor]:[])]) {
        if (mesh.parent!==group || mesh.quaternion.w!==1 || mesh.scale.toArray().some(v=>v!==1))
            throw new Error('Unexpected transform on '+mesh.name);
        if (mesh===rotor || mesh===gear) continue;
        const a=mesh.geometry.attributes.position;
        for (let i=0;i<a.count;i++) {
            [a.getZ(i)+mesh.position.z,a.getY(i)+mesh.position.y,-a.getX(i)-mesh.position.x].forEach((v,j)=>{
                lo[j]=Math.min(lo[j],v);
                hi[j]=Math.max(hi[j],v);
            });
        }
    }
    const scale=AIRFRAMES[type].span/(hi[2]-lo[2]);
    const origin=lo.map((v,j)=>(v+hi[j])*.5);
    const id=type.toLowerCase();
    encode(id,parts,scale,origin);
    encode(id+'_gear',[gear],scale,origin);
    if (rotor) {
        const centre=[rotor.position.z,rotor.position.y,-rotor.position.x];
        encode(id+'_prop',[rotor],scale,centre);
        const [x,z,y]=sub(centre,origin).map(v=>v*scale);
        console.log('Unreal propeller pivot (metres)',x,y,z);
    }
}

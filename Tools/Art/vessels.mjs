// Offline conversion of the original procedural shipyard meshes to WFR1.
// Use the geometry library already installed in the legacy checkout. No
// browser modules or rendering API ship in the player.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const source=pathToFileURL(resolve(process.argv[2] || '../Watchfloor','frontend/src')+'/').href;
const out=new URL('../../Content/Art/Models/',import.meta.url);
// Read the original modules without requiring a second worktree or modifying
// the user's reference checkout. Its dependencies resolve relative to it.
registerHooks({
    resolve(id,context,next) {
        if (id.startsWith(source) || (context.parentURL?.startsWith(source) && id.startsWith('.')))
            return {url:new URL(id,context.parentURL).href,shortCircuit:true};
        return next(id,context);
    },
    load(url,context,next) {
        if (!url.startsWith(source) || !url.endsWith('.js')) return next(url,context);
        const file='4242bba:frontend/src/'+url.slice(source.length);
        return {format:'module',shortCircuit:true,source:execFileSync('git',['show',file],{encoding:'utf8'})};
    },
});
const {shipModel}=await import(source+'target-ships.js');
const byte=v=>Math.round(Math.min(1,Math.max(0,v))*255);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];

function bake(name,kind,options={}) {
    const {geometry,L,B}=shipModel(kind,options);
    const {position,normal,color,tone,deckLight}=geometry.attributes;
    const xyz=[],normals=[],triangles=[];
    const data=Buffer.alloc(12+position.count*24);
    for(let i=0;i<position.count;++i) {
        const at=12+i*24;
        // Both coordinate frames look along +X. Y is height above the
        // waterline and Z is starboard. Unreal does the final axis swap.
        const p=[position.getX(i),position.getY(i),position.getZ(i)].map(Math.fround);
        const n=[normal.getX(i),normal.getY(i),normal.getZ(i)];
        const norm=Math.hypot(...n);
        if(!(norm>0)) throw new Error('Invalid normal on '+name);
        const packed=n.map(v=>Math.round(127*v/norm));
        p.forEach((v,k)=>data.writeFloatLE(v,at+4*k));
        packed.forEach((v,k)=>data.writeInt8(v,at+12+k));
        const shade=deckLight?.getX(i)??1;
        const rgb=[color.getX(i),color.getY(i),color.getZ(i)].map(v=>byte(v*shade));
        const glass=rgb[2]>rgb[0]*1.42 && rgb[0]<42;
        data.set([byte(tone.getX(i)),...rgb,byte(tone.getY(i)),glass?62:164,glass?24:48,0,0],at+15);
        xyz.push(p);
        normals.push(packed);
    }
    const faces=geometry.index.array;
    for(let i=0;i<faces.length;i+=3) {
        const a=faces[i],b=faces[i+1],c=faces[i+2];
        const face=cross(sub(xyz[b],xyz[a]),sub(xyz[c],xyz[a]));
        if(Math.hypot(...face)<1e-10) continue;
        const facing=face.reduce((s,v,j)=>s+v*(normals[a][j]+normals[b][j]+normals[c][j]),0);
        if(facing<0) triangles.push(a,c,b); else triangles.push(a,b,c);
    }
    if(!triangles.length || position.count>500000) throw new Error(name+' exceeds WFR1 bounds');
    data.write('WFR1');
    data.writeUInt32LE(position.count,4);
    data.writeUInt32LE(triangles.length,8);
    const indices=Buffer.alloc(triangles.length*4);
    triangles.forEach((v,i)=>indices.writeUInt32LE(v,i*4));
    writeFileSync(new URL(name+'.wfr',out),Buffer.concat([data,indices]));
    console.log(name,L,B,triangles.length/3);
}

for(const kind of ['fac','submarine','hospital','minelayer','tender','replenishment',
    'heavylift','tug','bulk','survey','tanker','roro','cable','cranebarge','auxiliary'])
    bake(kind,kind);
bake('wreck','fishing',{size:2,tint:2});

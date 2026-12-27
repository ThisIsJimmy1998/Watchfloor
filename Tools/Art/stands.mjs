// Bake the supplied watch's support equipment. The source is a local
// checkout with its original Three dependencies, never needed by the game.
// node Tools/Art/stands.mjs ../Watchfloor [output-directory]
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const src=pathToFileURL(resolve(process.argv[2]||'../Watchfloor','frontend/src')+'/');
const out=process.argv[3]?pathToFileURL(resolve(process.argv[3])+'/'):new URL('../../Content/Art/Models/',import.meta.url);
const {groundCrew}=await import(new URL('blue-aircraft.js',src));
const {COAT}=await import(new URL('lacquer.js',src));
mkdirSync(out,{recursive:true});

// Same dry finishes as the original aircraft-finish and lacquer shaders.
// The carrier is the watch's existing weather-aware solid material.
const rough=new Map([[COAT.glass,.155],[COAT.alloy,.284],[COAT.rubber,.864],
    [COAT.fabric,.924],[COAT.skin,.653],[COAT.enamel,.404],[COAT.equipment,.521]]);
const byte=x=>Math.round(255*Math.min(1,Math.max(0,x)));
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
for(const type of ['MQ9','MQ4','RQ4','RQ170','RQ180']) {
    for(const state of ['ready','start','parked','turnaround','repair']) {
        const name='blue_'+type.toLowerCase()+'_'+state;
        const g=groundCrew(type,state);
        const {position,normal,color,tone,coat}=g.attributes;
        const data=Buffer.alloc(12+24*position.count+4*g.index.count);
        data.write('WFR1');
        data.writeUInt32LE(position.count,4);
        const points=[],normals=[];
        for(let i=0;i<position.count;++i) {
            // Original +X forward, +Y up and +Z starboard in metres.
            // Support coordinates already use the wheel contact datum.
            const a=[position.getX(i),position.getY(i),position.getZ(i)].map(Math.fround);
            const n=[normal.getX(i),normal.getY(i),normal.getZ(i)];
            if(Math.hypot(...n)<1e-9)n[1]=1;
            const unit=n.map(x=>Math.round(x*127/Math.hypot(...n)));
            const offset=12+24*i,k=coat.getX(i);
            a.forEach((v,j)=>data.writeFloatLE(v,offset+j*4));
            unit.forEach((v,j)=>data.writeInt8(v,offset+12+j));
            data.set([byte(tone.getX(i)),byte(color.getX(i)),byte(color.getY(i)),byte(color.getZ(i)),
                byte(tone.getY(i)),byte(rough.get(k)??.461),byte(k===COAT.alloy?.7:.126),0,0],offset+15);
            points.push(a);
            normals.push(unit);
        }
        let count=0;
        for(let i=0;i<g.index.count;i+=3) {
            const [a,b,c]=g.index.array.subarray(i,i+3);
            const f=cross(minus(points[b],points[a]),minus(points[c],points[a]));
            if(Math.hypot(...f)<1e-10)continue;
            const d=f.reduce((v,x,j)=>v+x*(normals[a][j]+normals[b][j]+normals[c][j]),0);
            for(const j of (d<0?[a,c,b]:[a,b,c]))data.writeUInt32LE(j,12+24*position.count+4*count++);
        }
        data.writeUInt32LE(count,8);
        writeFileSync(new URL(name+'.wfr',out),data.subarray(0,12+24*position.count+4*count));
        console.log(name,position.count,'vertices',count/3,'faces');
    }
}

// Run node Tools/Art/visitors.mjs ../Watchfloor with Node 22.15 or newer.
// Read the original procedural aircraft at the same revision as blue.mjs.
// The legacy checkout supplies only dependencies. No browser or renderer.
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const src=pathToFileURL(resolve(process.argv[2] || '../Watchfloor','frontend/src')+'/').href;
const out=new URL('../../Content/Art/Models/',import.meta.url);
registerHooks({
    resolve(id,ctx,next) {
        if (id.startsWith(src) || ctx.parentURL?.startsWith(src) && id.startsWith('.'))
            return {url:new URL(id,ctx.parentURL).href,shortCircuit:true};
        return next(id,ctx);
    },
    load(url,ctx,next) {
        if (!url.startsWith(src) || !url.endsWith('.js')) return next(url,ctx);
        const path='4242bba:frontend/src/'+url.slice(src.length);
        return {format:'module',shortCircuit:true,source:execFileSync('git',['show',path],{encoding:'utf8'})};
    }
});
const {trafficModel}=await import(src+'traffic-aircraft.js');
const {rampModel}=await import(src+'ramp-aircraft.js');
const {dryFinish}=await import(src+'lacquer.js');

const byte=v=>Math.round(255*Math.min(1,Math.max(0,v)));
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const vector=([x,y,z]=[0,0,0])=>'{'+[x,z,y].map(v=>v.toFixed(9)).join(',')+'}';
const configs=[],bindings=[];

// The kit and WFR1 both use x forward, y up and z starboard. Correct
// winding after float packing so the stock mesh checker sees the same face.
export function save(name,meshes,flapData,prefix='visit_') {
    const vertices=[],points=[],normals=[],indices=[];
    const cuts=[];
    for (const {geometry,faces=geometry.index.array} of meshes) {
        const {position:p,normal:n,color:c,tone,coat}=geometry.attributes;
        const local=new Map();
        function vertex(i) {
            const a=[p.getX(i),p.getY(i),p.getZ(i)].map(Math.fround);
            const normal=[n.getX(i),n.getY(i),n.getZ(i)];
            if (Math.hypot(...normal)<1e-9) normal[1]=1;
            const packed=normal.map(x=>Math.round(x*127/Math.hypot(...normal)));
            const finish=dryFinish[coat.getX(i)]||{};
            const data=Buffer.alloc(24);
            a.forEach((x,j)=>data.writeFloatLE(x,4*j));
            packed.forEach((x,j)=>data.writeInt8(x,12+j));
            data.set([byte(tone.getX(i)),byte(c.getX(i)),byte(c.getY(i)),byte(c.getZ(i)),byte(tone.getY(i)),
                byte(finish.roughness??.586),byte(finish.metalness??.126),0,0],15);
            local.set(i,points.length);
            points.push(a);
            normals.push(packed);
            vertices.push(data);
        }
        // Consecutive vertices with a common axis share one entry in the
        // generated table. The fixed side of each joint follows all runs.
        if (flapData) {
            const groups=new Map(),used=new Set(faces);
            for (let k=0;k<flapData.length;k+=3) {
                const i=flapData[k];
                if (!used.has(i)) continue;
                const key=flapData[k+1]+','+flapData[k+2];
                if (!groups.has(key)) groups.set(key,[]);
                groups.get(key).push(i);
            }
            for (const [key,group] of groups) {
                group.forEach(vertex);
                cuts.push('{'+[points.length,...key.split(',').map(x=>(Number(x)*100).toFixed(6))].join(',')+'}');
            }
        }
        for (const i of faces) if (!local.has(i)) vertex(i);
        for (let i=0;i<faces.length;i+=3) {
            const a=local.get(faces[i]),b=local.get(faces[i+1]),c=local.get(faces[i+2]);
            const plane=cross(sub(points[b],points[a]),sub(points[c],points[a]));
            if (Math.hypot(...plane)<1e-10) continue;
            const dot=plane.reduce((s,v,j)=>s+v*(normals[a][j]+normals[b][j]+normals[c][j]),0);
            indices.push(a,dot<0?c:b,dot<0?b:c);
        }
    }
    const header=Buffer.alloc(12),triangles=Buffer.alloc(4*indices.length);
    header.write('WFR1');
    header.writeUInt32LE(points.length,4);
    header.writeUInt32LE(indices.length,8);
    indices.forEach((v,i)=>triangles.writeUInt32LE(v,i*4));
    writeFileSync(new URL(prefix+name+'.wfr',out),Buffer.concat([header,...vertices,triangles]));
    console.log(name,points.length,'vertices,',indices.length/3,'triangles');
    return cuts;
}

if (import.meta.url===pathToFileURL(process.argv[1]).href) {
    for (const type of ['F16','F22','F35','C17','E3','KC130']) {
        const m=trafficModel(type),key=type.toLowerCase(),moving=new Set();
        const {flaps,body}=m;
        for (let i=0;i<flaps.data.length;i+=3) moving.add(flaps.data[i]);
        const fixed=[],wing=[],idx=body.index.array;
        for (let i=0;i<idx.length;i+=3) {
            const face=[idx[i],idx[i+1],idx[i+2]];
            (face.some(v=>moving.has(v))?wing:fixed).push(...face);
        }
        const shell=[{geometry:body,faces:fixed}];
        if (m.canopy) shell.push({geometry:m.canopy});
        save(key,shell);
        const cuts=save(key+'_wing',[{geometry:body,faces:wing}],flaps.data);
        bindings.push('static const FFlapRun '+type+'Runs[]={\n    '+cuts.join(',\n    ')+'\n};');
        const legs=m.gear.map(({geometry,pivot,shift,axis,angle},i)=>{
            save(key+['_nose','_port','_starboard'][i],[{geometry}]);
            return '{'+[vector(pivot),vector(shift.toArray()),vector(axis.toArray()),angle.toFixed(12)].join(',')+'}';
        });
        if (m.dish) save(key+'_dome',[{geometry:m.dish}]);
        if (m.prop) save(key+'_prop',[{geometry:m.prop}]);
        const [x,,radius]=m.gear[1].tyres[0];
        const rotor=m.dome?[m.dome]:m.hubs||[];
        const rig=[
            'TEXT("'+type+'"),TEXT("visit_'+key+'")',
            '{'+legs.join(',\n         ')+'}',
            flaps.angle.toFixed(12)+','+type+'Runs,UE_ARRAY_COUNT('+type+'Runs)',
            m.gear[1].tandem+',{'+x.toFixed(9)+','+radius.toFixed(9)+'}',
            '{'+[...m.lamps,m.landingLight].map(vector).join(',')+'}',
            rotor.length+',{'+[0,1,2,3].map(i=>vector(rotor[i])).join(',')+'}'
        ];
        configs.push('    {\n        '+rig.join(',\n        ')+'\n    }');
    }
    for (const key of ['airlinerBlue','airlinerYellow','commuter','airlinerRed'])
        save(key.toLowerCase(),[{geometry:rampModel(key)}]);
    writeFileSync(new URL('../../Source/Watchfloor/World/VisitorRig.inl',import.meta.url),
        '// Generated from 4242bba by Tools/Art/visitors.mjs. Rebuild alongside visit_*.wfr.\n'+
        bindings.join('\n')+'\nstatic const FVisitorRig Rigs[]={\n'+configs.join(',\n')+'\n};\n');
}

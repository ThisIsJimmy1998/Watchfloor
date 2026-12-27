// Offline conversion of the two original notional recognition scenes.
// Run node Tools/Art/exhibit.mjs ../Watchfloor with the legacy artwork's
// installed geometry package. The game uses only the baked WFR1 models.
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
const {createShoreScene}=await import(source+'shore-scene.js');
const {batch}=await import(source+'shore-batch.js');
const unit=6.5;
const byte=v=>Math.round(Math.min(1,Math.max(0,v))*255);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];

function save(name,parts,emissive=false) {
    const total=parts.reduce((n,part)=>n+part.geometry.attributes.position.count,0);
    const data=Buffer.alloc(12+total*24);
    const points=[],normals=[],indices=[];
    for (const obj of parts) {
        const {position:p,normal:n,color:c,shoreKind}=obj.geometry.attributes;
        const base=points.length;
        for(let i=0;i<p.count;i++) {
            // Original shore axes are east, up, south. WFR1 stores north,
            // up, east. Moving assemblies retain their local pivots.
            const xyz=[-p.getZ(i),p.getY(i),p.getX(i)].map(v=>Math.fround(unit*v));
            const normal=[-n.getZ(i),n.getY(i),n.getX(i)];
            if(Math.hypot(...normal)<1e-8) normal[1]=1;
            const size=Math.hypot(...normal);
            const packed=normal.map(v=>Math.round(v*127/size));
            const color=[c.getX(i),c.getY(i),c.getZ(i)];
            // Bake the shore's wet sand band and ground colour transitions.
            if(shoreKind?.getX(i)===7) {
                const y=p.getY(i);
                const damp=Math.min(1,Math.max(.56,.56+y*5));
                const beach=Math.min(1,Math.max(0,(.17-y)*19));
                const sand=name.includes('sam')?[.4,.33,.22]:[.31,.275,.21];
                for(let j=0;j<3;j++) color[j]=damp*(color[j]*(1-beach)+sand[j]*beach);
            }
            const at=12+points.length*24;
            xyz.forEach((v,j)=>data.writeFloatLE(v,at+4*j));
            packed.forEach((v,j)=>data.writeInt8(v,at+12+j));
            data.set([88,...color.map(byte),105,byte(obj.material?.roughness??.72),
                      byte(obj.material?.metalness??0),0,emissive?9:0],at+15);
            points.push(xyz);
            normals.push(packed);
        }
        const faces=obj.geometry.index.array;
        for(let i=0;i<faces.length;i+=3) {
            const a=base+faces[i],b=base+faces[i+1],c=base+faces[i+2];
            const face=cross(sub(points[b],points[a]),sub(points[c],points[a]));
            if(Math.hypot(...face)<1e-10) continue;
            const facing=face.reduce((s,v,j)=>s+v*(normals[a][j]+normals[b][j]+normals[c][j]),0);
            if(facing<0) indices.push(a,c,b); else indices.push(a,b,c);
        }
    }
    if(!indices.length || points.length>500000) throw new Error(name+' exceeds WFR1 model bounds');
    data.write('WFR1');
    data.writeUInt32LE(points.length,4);
    data.writeUInt32LE(indices.length,8);
    const triangles=Buffer.alloc(indices.length*4);
    indices.forEach((v,i)=>triangles.writeUInt32LE(v,i*4));
    writeFileSync(new URL('ex_'+name+'.wfr',out),Buffer.concat([data,triangles]));
    console.log(name,points.length,'vertices,',indices.length/3,'faces');
}

// The old viewer replaced the fence's transparent sheet with open wire.
function wireFence(mesh) {
    const strands=batch(),p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i+=4) {
        const dx=p.getX(i+1)-p.getX(i), dz=p.getZ(i+1)-p.getZ(i);
        const length=Math.hypot(dx,dz), h=p.getY(i+2)-p.getY(i);
        const point=(u,v)=>[p.getX(i)+dx*u/length,p.getY(i)+v,p.getZ(i)+dz*u/length];
        for(let x=-h;x<length;x+=.08) {
            const a=Math.max(0,x),b=Math.min(length,x+h);
            if (b-a<.001) continue;
            strands.rod(0x94a29d,point(a,a-x),point(b,b-x),.0015,.0015,3);
            strands.rod(0x94a29d,point(a,h-a+x),point(b,h-b+x),.0015,.0015,3);
        }
    }
    return strands.mesh('Fence strands',mesh.material);
}

// Preserve the model-space paint ranges supplied by shore-batch.js.
// Run-length encode substrate changes beside the meshes. The sparse
// edge data stays separate from the WFR1 heat, radar and light bytes.
const header=['// Generated by Tools/Art/exhibit.mjs. Ranges end before Last.'];
function shoreLayout(name,waterfront,count) {
    const {position,shoreKind,shoreEdge}=waterfront.geometry.attributes;
    const runs=[],edges=[];
    for(let i=0;i<position.count;++i) {
        const tag=shoreKind.getX(i);
        if(tag<0 || tag>11) throw new Error('unknown shore material');
        let last=runs.at(-1);
        if(!last || last.tag!==tag) runs.push(last={first:i,tag});
        last.end=i+1;
        if([3,4,8,9,10].includes(tag)){
            const x=shoreEdge.getX(i),y=shoreEdge.getY(i);
            if(x || y) edges.push([i,x,y]);
        }
    }
    header.push('static constexpr int32 '+name+'Count='+count+';',
                'static constexpr FShoreBand '+name+'Bands[]={');
    for(const {first,end,tag} of runs) if(tag) header.push('    {'+[first,end,tag].join(',')+'},');
    header.push('};','static constexpr FShoreEdge '+name+'Edges[]={');
    for(const [i,x,y] of edges)
        header.push('    {'+[i,x.toFixed(7)+'f',y.toFixed(7)+'f'].join(',')+'},');
    header.push('};');
}

for(const scene of ['sam','laser']) {
    const group=createShoreScene(scene);
    const part=name=>group.getObjectByName(name);
    const parts=[part('Waterfront'),part('Coastal foliage'),wireFence(part('Perimeter fence'))];
    save(scene,parts);
    shoreLayout(scene==='sam'?'Battery':'Laser',parts[0],
        parts.reduce((n,part)=>n+part.geometry.attributes.position.count,0));
    save(scene+'_lights',[part('Workshop lights')],true);
    console.log(scene,'pennant scale',part('Relief pennant').scale.x);
    if(scene==='sam') {
        save('flag',[part('Relief pennant')]);
        save('pack',[part('Launch canisters')]);
        save('radar',[part('Engagement radar')]);
        save('array',[part('Acquisition radar')]);
    } else {
        const mounts=group.children.filter(node=>node.getObjectByName('Dome'));
        mounts.forEach((mount,i)=>{
            save('dome'+i,[mount.getObjectByName('Dome')]);
            save('scope'+i,[mount.getObjectByName('Beam director')]);
        });
        save('beam',[part('Laser beam')],true);
    }
}
writeFileSync(new URL('../../Source/Watchfloor/Art/ShoreData.inl',import.meta.url),header.join('\n')+'\n');

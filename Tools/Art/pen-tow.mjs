// Offline WFR1 conversion. Run node Tools/Art/pen-tow.mjs ../Watchfloor
// with the supplied marine-lines source and its own installed geometry library.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const source=pathToFileURL(resolve(process.argv[2] || '../Watchfloor','frontend/src')+'/').href;
const {penTow}=await import(source+'marine-lines.js');
// The stationary and moving formations in scenes-sea.js have identical
// relative offsets. Express them in the first pen's forward / up / right
// frame, so its existing root transform drives the entire tow on a seek.
const pens=Array.from({length:10},(_,i)=>[96*i,-78*i]);
const {geometry}=penTow({add(){}},pens,[[1020,-800],[1090,-730]],52);
const {position,normal,color,tone}=geometry.attributes;
const size=position.count;
const c=Math.cos(51*Math.PI/180),s=Math.sin(51*Math.PI/180);
const axis=(a,i)=>[s*a.getX(i)-c*a.getZ(i),a.getY(i),c*a.getX(i)+s*a.getZ(i)];
const unit=x=>Math.round(255*Math.min(1,Math.max(0,x)));
const vertices=Buffer.alloc(12+size*24),p=[],n=[],faces=[];
for(let i=0;i<size;i++){
    const j=12+i*24,q=axis(position,i).map(Math.fround),m=axis(normal,i);
    const r=Math.hypot(...m);
    if(!(r>0)) throw new Error('Tow vertex lacks a normal.');
    const packed=m.map(v=>Math.round(127*v/r));
    q.forEach((v,k)=>vertices.writeFloatLE(v,j+4*k));
    packed.forEach((v,k)=>vertices.writeInt8(v,j+12+k));
    vertices.set([unit(tone.getX(i)),unit(color.getX(i)),unit(color.getY(i)),unit(color.getZ(i)),
        unit(tone.getY(i)),unit(.86),0,131,0],j+15);
    p.push(q); n.push(packed);
}
const tri=geometry.index.array;
for(let i=0;i<tri.length;i+=3){
    const a=tri[i],b=tri[i+1],d=tri[i+2];
    const u=p[b].map((v,k)=>v-p[a][k]),v=p[d].map((w,k)=>w-p[a][k]);
    const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    if(Math.hypot(...cross)<1e-10) continue;
    const facing=cross.reduce((t,f,k)=>t+f*(n[a][k]+n[b][k]+n[d][k]),0);
    faces.push(a,facing<0?d:b,facing<0?b:d);
}
vertices.write('WFR1');
vertices.writeUInt32LE(size,4);
vertices.writeUInt32LE(faces.length,8);
const index=Buffer.alloc(faces.length*4);
faces.forEach((v,i)=>index.writeUInt32LE(v,i*4));
const path=new URL('../../Content/Art/Models/netpen_tow.wfr',import.meta.url);
writeFileSync(path,Buffer.concat([vertices,index]));
console.log('netpen_tow:',size,'vertices,',faces.length/3,'triangles');

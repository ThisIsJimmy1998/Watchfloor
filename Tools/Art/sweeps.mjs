// Run node Tools/Art/sweeps.mjs ../Watchfloor. Restore the original
// twisted, double-skinned short exposures at their actual hub radii.
import {writeFileSync} from 'node:fs';
import {src} from './visitors.mjs';
const {propellerBlur}=await import(src+'aircraft-finish.js');
const {blueAircraft}=await import(src+'blue-aircraft.js');
const {sortiePropeller}=await import(src+'sortie-rig.js');
const {redAircraft}=await import(src+'red-aircraft.js');

const byte=x=>Math.round(Math.min(1,Math.max(0,x))*255);
function save(key,part,phase=0) {
    const geometry=part.geometry.clone().rotateX(phase);
    const paint=part.material.color,{position:p,normal:n,color:c,tone}=geometry.attributes;
    const size=12+p.count*24,faces=geometry.index.array;
    const data=Buffer.alloc(size+faces.length*4);
    data.write('WFR1');
    data.writeUInt32LE(p.count,4);
    data.writeUInt32LE(faces.length,8);
    for(let i=0;i<p.count;i++) {
        const at=12+i*24;
        for(let j=0;j<3;j++) {
            data.writeFloatLE(p.array[3*i+j],at+4*j);
            data.writeInt8(Math.round(127*n.array[3*i+j]),at+12+j);
        }
        // The translucent blade material reads alpha as exposure coverage.
        data.set([byte(tone.getX(i)),byte(c.getX(i)*paint.r),byte(c.getY(i)*paint.g),
            byte(c.getZ(i)*paint.b),byte(tone.getY(i)),byte(c.getW(i)),0,0,0],at+15);
    }
    faces.forEach((v,i)=>data.writeUInt32LE(v,size+4*i));
    writeFileSync(new URL('../../Content/Art/Models/sweep_'+key+'.wfr',import.meta.url),data);
    console.log(key,p.count,'vertices and',faces.length/3,'triangles');
}
const blue=blueAircraft('MQ9'),scout=redAircraft('MALE');
save('mq9',blue.group.getObjectByName('propeller exposure'));
save('male',scout.group.getObjectByName('propeller exposure'));
save('kc130',propellerBlur(6,2.06));
// The pusher blade mesh is authored half a radian ahead of its hinge.
save('uav',sortiePropeller(),.5);
blue.dispose();
scout.dispose();

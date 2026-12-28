// Run node Tools/Art/yard.mjs ../Watchfloor. visitors.mjs resolves the
// original meshes at 4242bba, preserving their colour, radar and heat data.
// An optional third argument sends the output to a verification directory.
import {resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {src,save} from './visitors.mjs';
import {finishVehicle} from './yard-vehicle.mjs';

const {vehicles}=await import(src+'target-vehicles.js');
const {ferryCrowd}=await import(src+'ferry-crowd.js');
const {COAT}=await import(src+'lacquer.js');
const prefix=process.argv[3]?pathToFileURL(resolve(process.argv[3],'yard_')).href:'yard_';
const group={add(){}};

function bake(name,source,length,width,height,person=false) {
    const geometry=source.clone();
    geometry.computeBoundingBox();
    const {min,max}=geometry.boundingBox;
    geometry.translate(-.5*(min.x+max.x),-min.y,-.5*(min.z+max.z));
    if(person){
        // Keep every shoulder and hand inside the original half-metre pad.
        const p=geometry.attributes.position;
        let radius=0;
        for(let i=0;i<p.count;i++) radius=Math.max(radius,Math.hypot(p.getX(i),p.getZ(i)));
        geometry.scale(.25/radius,height/(max.y-min.y),.25/radius);
    } else {
        geometry.scale(length/(max.x-min.x),height/(max.y-min.y),width/(max.z-min.z));
    }
    const {position,normal,color,tone}=geometry.attributes;
    const face=[],index=new Map();
    const count=geometry.index?.count??position.count;
    for(let j=0;j<count;j++){
        const i=geometry.index?.getX(j)??j;
        const key=[position,normal,color,tone].map(a=>a.array.subarray(i*a.itemSize,(i+1)*a.itemSize).join(',')).join('/');
        if(!index.has(key)) index.set(key,i);
        face.push(index.get(key));
    }
    geometry.attributes.coat={getX(i){
        if(person) return COAT.fabric;
        const r=color.getX(i),g=color.getY(i),b=color.getZ(i);
        if(r+g+b<.052) return COAT.rubber;
        if(b>r*1.38&&r<.045) return COAT.glass;
        return COAT.paint;
    }};
    save(name,[{geometry,faces:face}],null,prefix);
}

// Quantities, pitches and positions remain in the native scene. Only the
// original shared mesh for one item is exported in each case.
for(let j=0;j<3;j++) bake('coach'+j,vehicles.bus(group,j,0,0).geometry,11.,2.57,3.42);
bake('vehicle',vehicles.vehicle(group,0,0,0).geometry,6.8,2.57,2.94);
const vehicle=new URL(prefix+'vehicle.wfr',new URL('../../Content/Art/Models/',import.meta.url));
const detailed=finishVehicle(readFileSync(vehicle));
writeFileSync(vehicle,detailed);
console.log('vehicle after detailing',detailed.readUInt32LE(4),'vertices,',detailed.readUInt32LE(8)/3,'triangles');
bake('cradle',vehicles.mines(group,0,0,1,1).geometry,3.8,2.4,2.21);

for(let j=0;j<2;j++){
    // Select the two shirt families and independent postures from the
    // supplied passenger kit. Leave bags off the narrow standing pads.
    const pick=(a,b=0)=>{
        if(a===17||a===20) return 0;
        if(a===18) return j?.66:.54;
        let h=Math.imul(a,0x27d4eb2d)^Math.imul(b+j,0x165667b1);
        h=Math.imul(h^h>>>15,0x85ebca6b);
        h=Math.imul(h^h>>>13,0xc2b2ae35);
        return ((h^h>>>16)>>>0)/4294967296;
    };
    bake('passenger'+j,ferryCrowd(1,0,pick).detail(),.5,.5,1.66,true);
}

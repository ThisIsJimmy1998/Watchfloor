// Run node Tools/Art/reef_aircraft.mjs ../Watchfloor. Take the original
// procedural apron models from the same pinned revision as visitors.mjs.
import {src,save} from './visitors.mjs';
const {vehicles,sortieParts}=await import(src+'target-vehicles.js');
const {COAT}=await import(src+'lacquer.js');

// The old target kit emits triangle soup. Share only identical vertices,
// keeping all split normals, livery edges and thermal / radar contrasts.
function bake(name,geometry) {
    const {position,normal,color,tone}=geometry.attributes;
    const indices=new Map(),faces=[];
    const kind=name.startsWith('decoy')?COAT.fabric:COAT.paint;
    for(let i=0;i<position.count;i++) {
        const key=[position,normal,color,tone].map(a=>a.array.subarray(i*a.itemSize,(i+1)*a.itemSize).join(',')).join('/');
        if(!indices.has(key)) indices.set(key,i);
        faces.push(indices.get(key));
    }
    geometry.attributes.coat={getX:()=>kind};
    save(name,[{geometry,faces}],null,'reef_');
}

const parts=sortieParts('uav');
for(const [name,g] of Object.entries(parts)) {
    // The blade mesh is authored with a half-radian offset. Keep this
    // clocking, moving only the local pivot to the pusher shaft.
    const geometry=name==='prop'?g.clone().translate(5.21,-1.78,0):g;
    bake('uav_'+name,geometry);
}
for(const flat of [false,true]) {
    const aircraft=vehicles.fighter({add(){}},0,0,0,true,flat);
    bake(flat?'decoy_flat':'decoy',aircraft.geometry);
}

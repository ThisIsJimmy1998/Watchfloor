// Run node Tools/Art/station.mjs ../Watchfloor. The shared converter
// reads the pinned procedural source and writes native WFR1 meshes.
import {src,save} from './visitors.mjs';
const {floats}=await import(src+'target-floats.js');
const {vehicles}=await import(src+'target-vehicles.js');
const {COAT}=await import(src+'lacquer.js');

const pieces=[];
const group={add(part){pieces.push(part);}};
floats.platform(group,0,0);
const [deck,sweep]=pieces;
if (deck.name!=='platform' || sweep.userData.spin!==.5 ||
    sweep.position.distanceTo({x:12,y:42.2,z:10})>1e-6)
    throw new Error('Review the antenna pivot and sweep in Sites.cpp.');

// Keep the original baked ambient shading in the deck, crane, railings
// and helicopter pad. Material colours are already in linear space.
const surface=deck.geometry.clone();
const {color,deckLight}=surface.attributes;
for(let i=0;i<color.count;i++) {
    const f=deckLight.getX(i);
    color.setXYZ(i,color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f);
}
surface.attributes.coat={getX:()=>COAT.paint};
save('offshore_deck',[{geometry:surface}],null,'');

// The antenna is a scaled unit mesh with its own clock about its centre.
const head=sweep.geometry.clone().scale(...sweep.scale.toArray());
const rgb=sweep.material.color;
head.attributes.color={getX:()=>rgb.r,getY:()=>rgb.g,getZ:()=>rgb.b};
head.attributes.tone={getX:()=>1,getY:()=>.6};
head.attributes.coat={getX:()=>COAT.enamel};
save('offshore_antenna',[{geometry:head}],null,'');

// The source launcher already includes its tractor, canisters and tyres.
// The raised pad and its azimuth are applied when placing each instance.
const launcher=vehicles.tel(group,0,0,0).geometry;
launcher.attributes.coat={getX:()=>COAT.paint};
const faces=Array.from({length:launcher.attributes.position.count},(_,i)=>i);
save('reef_launcher',[{geometry:launcher,faces}],null,'');

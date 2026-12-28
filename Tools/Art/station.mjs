// Run node Tools/Art/station.mjs ../Watchfloor. The shared converter
// reads the pinned procedural source and writes native WFR1 meshes.
// Pass --antenna-only after the checkout path to update the head in isolation.
import {createRequire} from 'node:module';
import {src,save} from './visitors.mjs';
const {BoxGeometry,CylinderGeometry,ExtrudeGeometry,Shape}=createRequire(src+'target-floats.js')('three');
const headOnly=process.argv.includes('--antenna-only');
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
if(!headOnly) save('offshore_deck',[{geometry:surface}],null,'');

// Retain the original 8 x 3 x .8 m swept bounds, centre, surface response
// and ivory enamel. The cladding is original illustrative maritime artwork.
if (sweep.scale.distanceTo({x:8,y:3,z:.8})>1e-6)
    throw new Error('Recheck the head against the source platform proportions.');
const head=[];
const rgb=sweep.material.color;
function enamel(geometry,k) {
    const a=geometry.attributes;
    a.color={getX:()=>rgb.r*k,getY:()=>rgb.g*k,getZ:()=>rgb.b*k};
    a.tone={getX:()=>1,getY:()=>.6};
    a.coat={getX:()=>COAT.enamel};
    const faces=geometry.index?.array??Array.from({length:a.position.count},(_,i)=>i);
    head.push({geometry,faces});
}
function rail(x,y,z,w,h,d,k,angle=0) {
    enamel(new BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z),k);
}
function casing(w,h,d,z,r,bevel,k) {
    const a=w/2-bevel,b=h/2-bevel;
    const shape=new Shape();
    shape.moveTo(-a+r,-b);
    shape.lineTo(a-r,-b); shape.quadraticCurveTo(a,-b,a,-b+r);
    shape.lineTo(a,b-r); shape.quadraticCurveTo(a,b,a-r,b);
    shape.lineTo(-a+r,b); shape.quadraticCurveTo(-a,b,-a,b-r);
    shape.lineTo(-a,-b+r); shape.quadraticCurveTo(-a,-b,-a+r,-b);
    enamel(new ExtrudeGeometry(shape,{depth:d-2*bevel,curveSegments:4,
        bevelSegments:2,bevelThickness:bevel,bevelSize:bevel}).translate(0,0,z-d/2+bevel),k);
}
casing(7.96,2.95,.365,.124,.20,.065,.85);
casing(7.85,2.85,.084,.335,.16,.019,.37);
casing(7.73,2.73,.053,.371,.144,.017,1.);
casing(7.66,2.60,.105,-.096,.116,.024,.58);
// Narrow face joints, rolled drip edges, reinforced end caps and pressed
// stiffeners. A shallow central housing conceals the support attachment.
for(const s of [-1,1]) {
    rail(1.99*s,0,.393,.024,2.66,.014,.73);
    rail(0,s*1.466,.051,7.57,.068,.41,.97);
    rail(3.96*s,0,.055,.08,2.58,.409,.93);
    rail(0,s*1.051,-.193,7.54,.128,.13,.83);
    rail(0,s*1.051,-.261,7.54,.188,.03,.95);
    for(let i=0;i<5;i++){
        const x=s*(.69+i*.749);
        rail(x,0,-.195,.07,1.98,.115,.84);
        rail(x,0,-.262,.123,1.99,.029,.96);
        for(const y of [-1.39,1.39])
            enamel(new CylinderGeometry(.033,.033,.022,8).rotateX(Math.PI/2)
                .translate(x,y,.376),.48);
    }
    rail(1.769*s,0,-.299,2.88,.103,.076,.80,.705*s);
}
rail(0,-.25,-.24,1.28,2.38,.22,.86);
rail(0,-.192,-.36,1.045,1.77,.08,.72);
for(let j=0;j<6;j++) rail(0,.50-.115*j,-.386,.78,.049,.026,.41);
save('offshore_antenna',head,null,'');

// The source launcher already includes its tractor, canisters and tyres.
// The raised pad and its azimuth are applied when placing each instance.
const launcher=vehicles.tel(group,0,0,0).geometry;
launcher.attributes.coat={getX:()=>COAT.paint};
const faces=Array.from({length:launcher.attributes.position.count},(_,i)=>i);
if(!headOnly) save('reef_launcher',[{geometry:launcher,faces}],null,'');

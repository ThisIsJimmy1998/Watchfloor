// Fitted vehicles, street trees and shaded courtyards. The three
// different host scenes can all use the same local island coordinates.
import {P,hash,draft} from './target-works.js';
import {avenueTrees} from './avenue-trees.js';
import {residentialCars} from './airfield-vehicles.js';
import {apronBank,litStreet} from './coastal-lighting.js';
import {avenueLights,vergeLights} from './avenue-lights.js';
import {islandRoutes} from './reef-life.js';
import {portFronts} from './harbour-fronts.js';
import {districts} from './reef-plan.js';

export function islandStreet(group,d,lights,ground,at) {
  const trees=[],parked=[],posts=[];
  portFronts(d,lights);
  // Use the existing supports, with the asymmetric banks directed
  // inwards. No street furniture stands on a paved aircraft stand.
  d.mast=(x,z,h)=>{
    const u = h<25 ? x : x<500 ? 0 : 1100;
    const v = h<25 ? z<-280 ? -270 : -201 : x<500 ? -63 : -22;
    const yaw=Math.atan2(u-x,v-z);
    return d.in(x,z,yaw,()=>apronBank(d,lights,0,0,h,42,78));
  };
  d.streetTree=(x,z,r,palm,near)=>{
    const [u,v]=d.where(x,z);
    trees.push({x:u,z:v,r,y:ground+d.level-.064,palm,near});
  };
  d.car=(x,z,angle=0,colour=0)=>{
    const [u,v]=d.where(x,z),[a,b]=d.where(x+1,z);
    const id=parked.length*197+colour;
    parked.push([u,v,Math.atan2(v-b,a-u)+angle,hash(id,24),hash(id,8),hash(id,17),
      ground+d.level+.064]);
    d.plate(x,z,4.1,1.67,P.patch,.075,angle);
    return d;
  };
  // The regular ground pass visits every root. Retain its test for
  // the inset of a beach and an extra clearance for each canopy.
  function crowns(_,list) {
    for (const {x,z,y,sx,sy} of list) {
      if (d.taken(x,z,sx+1.8)) continue;
      // On the level fill, the palm and salt bush use a root
      // coordinate. Inland broadleaf crowns start partway up a trunk.
      const broadleaf=y>ground+.46, palm=!broadleaf && sy>=6;
      const r=palm ? 2.38 : broadleaf ? sx : sx*.83;
      const root=y-(broadleaf ? sy*3/7+.17 : .18);
      trees.push({x,z,r,y:root,palm,near:false});
    }
  }
  function columns() {
    const clear=draft();
    for (const {points,width} of islandRoutes(at)) {
      for (let i=1;i<points.length;i++) {
        const [x,z]=points[i-1], [u,v]=points[i];
        clear.claim((x+u)/2,(z+v)/2,Math.hypot(x-u,z-v)+width,width,.21,Math.atan2(z-v,u-x));
      }
    }
    for(const [x,z,angle] of parked) clear.claim(x,z,4.64,2.21,.21,angle);
    for(const {x,z,r} of trees) clear.claim(x,z,r,r,.14);
    const free=(x,z)=>!clear.taken(x,z);
    return (points,options={})=>{
      const {width=8,spacing=44,level=0,bulbs=true}=options;
      if (!bulbs || level>.3) {
        litStreet(lights,points,{...options,bulbs:false});
      } else {
        vergeLights(posts,lights,points,width,free,{floor:level+.058,spacing,base:ground});
      }
    };
  }
  function finish() {
    avenueLights(group,posts);
    const ready=group.userData.onGroundReady;
    group.userData.onGroundReady=()=>{
      residentialCars(group,parked,-.071,2950);
      avenueTrees(group,trees);
      ready();
    };
  }
  return {crowns,finish,columns};
}

// A pair of land-based harbour lanterns. Brackets stand away from
// their painted columns, leaving a slot in the gallery for the ladder.
export function harbourLantern(d,x,z,tint) {
  d.in(x,z,0,()=>{
    d.cyl(0,0,2,.6,P.concrete);
    d.cyl(0,0,.81,.19,P.steel,.6);
    d.cyl(0,0,.5,6.81,P.white,.79);
    for (const y of [1.09,3.32,5.55]) d.cyl(0,0,.511,1.05,tint,y);
    for (const y of [2.2,4.43,6.66]) d.cyl(0,0,.534,.078,P.galv,y);
    d.cyl(0,0,1.34,.13,P.steel,7.19);
    d.hoop(0,0,1.315,P.cream,7.323);
    for (const side of [-1,1]) {
      for (const y of [1.14,3.42,5.7,7.1]) d.box(.24*side,.55,.053,.384,.076,P.dark,y);
      d.pole(.24*side,.714,.038,6.58,P.galv,.6);
    }
    for (let i=0;i<21;i++) d.box(0,.714,.48,.058,.046,P.steel,.94+i*.302);
    let last;
    for(let i=1;i<=11;i++) {
      const a=i*Math.PI/6,p=[1.26*Math.sin(a),1.26*Math.cos(a)];
      d.pole(...p,.033,.934,P.galv,7.304);
      if(last) for(const y of [7.72,8.2]) d.run(...last,...p,.056,.051,P.white,y);
      last=p;
    }
    d.cyl(0,0,.7,.71,tint,7.6);
    d.cyl(0,0,.73,.1,P.dark,8.31);
    d.cyl(0,0,.46,.384,tint,8.41);
    d.cyl(0,0,.53,.072,P.white,8.795);
  });
}

// Small streetside facilities are built to the height of the paths.
// The bench and its roof leave the centre of the footpath open.
function bench(d,x,z,yaw=0) {
  d.in(x,z,yaw,()=>{
    for(const s of [-1,1]) {
      d.box(s*.831,0,.129,.556,.437,P.dark,.062);
      d.box(s*.831,-.213,.088,.093,.557,P.steel,.429);
    }
    for(const v of [-.178,0,.178]) d.box(0,v,2.18,.161,.077,P.timber,.491);
    for(const y of [.662,.847]) d.box(0,-.155,2.18,.086,.14,P.timber,y);
  });
}
function shelter(d,x,z,yaw,roof) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,8.24,3.21,1.72);
    d.plate(0,0,9.15,3.846,P.kerb,.127);
    for (const s of [-1,1]) {
      for (const b of [-1,1]) d.box(s*3.476,b*1.282,.13,.132,3.101,P.steel);
      d.box(s*3.47,-.31,.109,1.729,.271,P.render,.131);
      d.box(s*3.47,-.31,.071,1.751,1.86,P.glass,.417);
      d.box(s*3.48,-.31,.21,1.793,.082,P.galv,2.278);
      bench(d,s*1.417,-.698);
      d.box(1.83*s,.385,1.244,.169,.118,P.white,2.938);
      d.bulb(1.83*s,.385,'warm',.68,2.917);
    }
    d.box(0,-1.274,6.89,.106,1.22,P.wall);
    d.box(0,-1.269,6.89,.097,1.152,P.glass,1.22);
    for (const u of [-1.743,0,1.743]) d.box(u,-1.271,.109,.137,1.172,P.galv,1.22);
    d.box(0,0,8.56,3.512,.18,roof,3.042);
    d.taper(0,0,8.6,3.61,.617,roof,3.207,0,.716,.071);
    d.box(-4.321,1.328,.103,.101,2.463,P.steel);
    d.box(-4.321,1.328,.638,.148,.676,P.roofBlue,2.091);
    d.box(-4.321,1.412,.336,.023,.291,P.cream,2.271);
  });
}

function lightPitch(d,lights,x,z,dx,dz,h,reach) {
  for(const sx of [-1,1]) for(const sz of [-1,1]) {
    const ox=dx*sx, oz=dz*sz, heading=Math.atan2(-ox,-oz);
    d.in(x+ox,z+oz,heading,()=>apronBank(d,lights,0,0,h,24,reach));
  }
}

export function islandAmenities(d,lights) {
  // The two sports grounds have corner floodlights, aimed at the turf.
  lightPitch(d,lights,1408,-78,54,32,17,58);
  lightPitch(d,lights,-561,-80,50,19,13,49);
  for(const x of [1378,1438]) {
    // Painted seats and the central concrete stair through the stand.
    for(let i=0;i<3;i++){
      const h=.43*(1+i),z=-118-i;
      for (let j=-5;j<=5;j++) {
        d.box(x+2.56*j,z,2.384,.68,.182,j ? P.roofBlue : P.fresh,h);
        if(j) d.box(x+2.56*j,z-.31,2.38,.101,.33,P.roofBlue,h+.164);
      }
    }
    for(const s of [-1,1]) {
      d.box(x+s*14.412,-120,.083,.086,2.224,P.steel);
      d.box(x+s*14.412,-119,.086,2.134,.086,P.galv,1.697);
      d.box(x+s*14.412,-118,.083,.086,1.733,P.steel);
    }
  }
  // Short, stepped paths onto the lawns in front of the two residences.
  d.plate(497,-191,128,50,P.lawn,.034);
  d.plate(497,-172,130,3.556,P.fresh,.068);
  for(const x of [462,531]) {
    d.plate(x,-175,3.588,31,P.kerb,.088);
    for (const s of [-1,1]) {
      bench(d,x+s*6.594,-174.21);
      d.plate(x+s*16.417,-178.815,19.82,4.951,P.earth,.078);
      d.box(x+s*16.417,-176.334,20.01,.216,.311,P.kerb);
      for(let i=0;i<3;i++) {
        const u=x+s*(9.51+i*7.325);
        d.streetTree(u,-178.346,2.04+hash(x,i)*.61,i===2,true);
      }
    }
  }
  // Covered waiting areas beside the east-west roads and the park.
  shelter(d,490,-164,0,P.roofGreen);
  shelter(d,508,-143,Math.PI,P.roofBlue);
  shelter(d,-413,-215,Math.PI,P.roofGreen);
  shelter(d,504,-92,0,P.roofRed);
  shelter(d,-414,-154,0,P.roofBlue);
  for(const [x,z] of [[-431,-143],[-401,-192],[488,-53],[525,-84]])
    bench(d,x,z,x>500 ? Math.PI : 0);
  // A broken strip of grass and trees lines the blank side of the
  // warehouse street. Leave the driveways as paved openings.
  for (const [x,l] of [[965,183],[1068,15],[1147,48],[1296,63]]) {
    d.plate(x,-121.63,l,16.36,P.lawn,.028);
    d.plate(x,-129.827,l,2.734,P.kerb,.063);
    for(let i=5;i<l;i+=12.83) {
      const u=x+i-l/2;
      d.streetTree(u,-121.77,2.173+hash(x,i)*1.09,hash(x+12,i)<.42,true);
    }
  }
  // (laid out in the yards' frame, and set down where each district stands)
  d.in(0,0,0,()=>{
    const y=districts(d);
    // The headland car park and the coastal causeway are slightly
    // higher than the old fill. Short trees allow for the taller palms.
    shelter(y,1562,403,Math.PI,P.roofBlue);
    for(const x of [1543,1606]) y.in(x,397,Math.PI,()=>apronBank(d,lights,0,0,12,18,46));
    for(const x of [-1013,-668,-315])
      y.in(x,374.62,0,()=>apronBank(d,lights,0,0,16,33,63));
    for(const x of [-139,-209]) y.in(x,534,Math.PI,()=>apronBank(d,lights,0,0,12,19,44));
    y.plate(-216,577,26,14,P.lawn,.04);
    y.plate(-202,574,6.7,14.037,P.old,.061);
    for(const x of [-226,-217,-209]) y.streetTree(x,577,2.753,false,true);
    shelter(y,-229,566,Math.PI,P.roofGreen);
  },.02);
}

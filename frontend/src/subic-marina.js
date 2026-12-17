// Small civilian sailboats and launch berths. Keep the hull footprint
// below each allotted beam and the gangway clear between finger piers.
import * as THREE from 'three';
import {hash, P, paint} from './target-works.js';
import {launchHull} from './harbour-craft.js';

const side=[-1,1], half=Math.PI/2;
const decks=[P.white,P.cream,P.fresh,P.white,P.white,P.roofGrey];
const fabrics=[0x8b534b,0x315177,0x477064,0x565660,0x586f8b,0x2b3748].map(c=>paint(c,P.roofBlue));
const mast=new THREE.CylinderGeometry(.66,1,1,6,1,true).toNonIndexed();
const plane=new THREE.PlaneGeometry().toNonIndexed();
const teak=paint(0xba8b61,P.timber), window=paint(0x233e50,P.glass);
const cable=new THREE.CylinderGeometry(1,1,1,3,1,true).toNonIndexed();
function stay(d,a,b,r=.019,c=P.steel) {
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
  const dy=Math.hypot(x,z);
  d.put(cable,c,a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,
    r,Math.hypot(dy,y),r,Math.atan2(-z,x),-Math.atan2(dy,y));
}

function rig(d,length,width,tint) {
  const x=length*.087, height=length*1.066;
  d.put(mast,P.white,x,1.14+height*.5,0,.106,height,.106);
  d.box(x-length*.174,0,length*.36,.117,.176,P.galv,2.98);
  d.taper(x-length*.16,0,length*.311,.343,.332,tint,3.16,0,.937,.69);
  d.box(x,0,.106,width*.59,.079,P.galv,height*.63);
  for(const s of side) {
    stay(d,[x,height+1,0],[x,width*.013+1,width*.43*s]);
    stay(d,[x,height+1,0],[length*.415*s,s>0?1.087:.94,0],.026);
    d.box(-length*.013,width*.306*s,length*.273,.037,.33,window,1.228);
  }
  d.box(x,0,.17,.167,.244,P.cream,height+1.146);
}

function cabin(d,length,width,tint,colour) {
  d.taper(-length*.038,0,length*.47,width*.741,.359,colour,.904,0,.93,.936);
  d.taper(-length*.047,0,length*.381,width*.664,.83,window,1.263,0,.757,.876,-.084);
  d.taper(-length*.086,0,length*.311,width*.641,.164,P.white,2.093,0,.95,.924);
  d.plate(-length*.057,0,length*.169,width*.41,tint,2.265);
  for(const s of side) {
    for(const u of [-.094,.012]) {
      d.put(plane,colour,u*length,1.677,s*width*.317,.096,.855,1,
        s>0 ? 0 : Math.PI,0,-Math.atan2(width*.041,.83));
    }
    stay(d,[-length*.239,2.103,s*width*.291],[-length*.308,2.678,s*width*.282],.055,P.white);
  }
  d.box(-length*.308,0,.178,width*.587,.161,P.cream,2.632);
  d.pole(-length*.307,0,.081,.46,P.white,2.788);
}

export function pleasureBoat(d,length,width,key) {
  const n=key+1802, sail=hash(key,13)>.65;
  const tint=fabrics[Math.floor(hash(n,1)*fabrics.length)];
  const colour=decks[Math.floor(hash(n,2)*decks.length)];
  d.put(launchHull,hash(n,7)>.68 ? tint : colour,0,-.57,0,length,1.478,width);
  d.plate(-length*.083,0,length*.744,width*.897,colour,.922);
  d.plate(-length*.359,0,length*.199,width*.67,teak,.938);
  d.box(-length*.434,0,length*.065,width*.63,.202,P.cream,.942);
  d.box(.264*length,0,.106*length,.292*width,.16,P.cream,.917);
  d.plate(.264*length,0,.088*length,.24*width,window,1.085);
  if(sail) {
    d.taper(0,0,.473*length,.75*width,.74,P.cream,.927,0,.68,.709);
    d.plate(.033*length,0,length*.077,width*.312,window,1.678);
    rig(d,length,width,tint);
  } else cabin(d,length,width,tint,colour);
  for(const s of side) {
    d.box(-length*.103,s*.49*width,length*.618,.088,.122,P.rubber,.768);
    for(const u of [-.312,.185]) d.put(mast,P.galv,length*u,1.129,s*width*.438,
      .048,.446,.048);
    stay(d,[-.312*length,1.324,s*.438*width],[.185*length,1.324,s*.438*width],.036,P.white);
    stay(d,[.185*length,1.324,s*.438*width],[.401*length,1.286,s*.243*width],.036,P.white);
    stay(d,[-length*.461,.972,s*width*.308],[-length*.5-1.267,.829,s*width*.676],.037,P.timber);
    d.put(plane,P.rockDark,-.146*length,.561,s*width*.482,.316*length,.136,1,
      s>0?0:Math.PI);
    d.box(-.352*length,s*.362*width,length*.185,.264,.279,colour,.948);
  }
}

// White deck lights and a cap rail at the ends of each timber pontoon.
// The lightmap washes the boarding floats without brightening open water.
export function landing(d,lights,x) {
  for(let i=0;i<5;i++) {
    const z=-904+28.9*i;
    const a=x+1.157;
    d.box(a,z,.16,.162,1.244,P.steel,-2.323);
    d.box(a,z,.266,.284,.13,P.roofDark,-1.097);
    d.box(a,z,.192,.207,.243,P.cream,-1.339);
    d.bulb(a,z,'warm',.97,-1.21);
    lights.pool(a,z,14,{kind:'warm',gain:.29});
  }
  for(const s of side) d.plate(x+s*1.368,-845,.139,133,P.white,-2.268);
  for(let i=0;i<67;i++) d.plate(x,-910+i*1.985,2.68,.049,P.door,-2.267);
  for(const z of [-889,-806]) {
    d.box(x-1.234,z,.316,.316,1.566,P.dark,-2.347);
    d.box(x-1.234,z,.377,.349,.308,P.white,-.784);
    d.plate(x-1.234,z,.187,.215,P.orange,-.47);
  }
}

// One rail along the shore breaks for the gangway. The timber deck
// sits 0.87 m above chart level instead of at the quay pavement level.
export function boardwalk(d,lights) {
  const rails=(x1,x2,z)=>{
    const n=Math.ceil((x2-x1)/3.69);
    for(let i=0;i<=n;i++) {
      const u=x1+(x2-x1)*i/n;
      d.put(cable,P.galv,u,-1.679,z,.069,1.14,.069);
    }
    for(const y of [-1.69,-1.11]) d.box((x1+x2)*.5,z,x2-x1,.108,.088,P.white,y);
  };
  rails(-141,-57.4,-914.08);
  rails(-52.6,133.5,-914.08);
  for(let x=-160;x<134;x+=1.384) d.plate(x,-912,.044,4.31,P.rockDark,-2.132);
  for(let i=0;i<5;i++) {
    const x=-111+i*49;
    // Keep the timber edge free for passengers walking the length of
    // the pier. Bollards at the finger ends are outside this line.
    d.plate(x+24.5,-909.831,45,.069,P.white,-2.128);
    for(const k of [8.5,28.1]) {
      const u=x+k;
      d.box(u,-913.71,.16,.16,2.68,P.steel,-2.21);
      d.box(u,-913.71,.482,.477,.442,P.cream,.423);
      d.taper(u,-913.71,.733,.689,.22,P.roofDark,.862,0,.32,.34);
      d.bulb(u,-913.56,'warm',1.11,.597);
      lights.pool(u,-912,15,{kind:'warm',gain:.36});
    }
    if(i===1) continue;
    const u=x+15.51;
    d.box(u,-913.62,3.74,.66,.41,P.old,-2.15);
    d.box(u,-913.56,3.87,.763,.116,teak,-1.74);
    d.box(u,-913.882,3.87,.122,.462,teak,-1.627);
  }
}

// The passenger liner alongside the two covered boarding bridges. The
// local origin, berth envelope and uppermost stack belong to the existing
// waterfront. Heights are relative to the terminal, water is at -3.02 m.
import * as THREE from 'three';
import {unitBox,tone} from './target-core.js';
import {P,hash} from './target-works.js';
import {launchHull} from './harbour-craft.js';

const sides=[-1,1], half=Math.PI/2;
const china=tone(0xf1f1ee,.95,.55), hull=tone(0x263746,.95,.55);
const band=tone(0x345b7b,.95,.51), ochre=tone(0xbe976d,.37,.57);
const timber=tone(0xa98561,.37,.58), pool=tone(0x3ea1b6,.04,.42);
const awnings=[china,P.roofBlue,P.cream,P.roofGreen];
const round=new THREE.CircleGeometry(1,9).toNonIndexed();
const pane=new THREE.PlaneGeometry().toNonIndexed();
const tube=new THREE.CylinderGeometry(1,1,1,5,1,true).toNonIndexed();

// Sections run from the transom to the stem. Each station supplies the
// rail position, half beam, immersed stem setback and head of the sheer.
const stations=[
  [-131,9.3,3.87,.19],[-130.4,12.8,3.66,.12],[-128.7,15.3,2.78,.04],
  [-125.4,17.05,1.33,0],[-119.2,17.86,.68,0],[-110,18,0,0],
  [68,18,0,0],[83,17.84,-.4,0],[96,17.27,-.84,0],[105,16.39,-1.66,0],
  [113,15.16,-2.96,.38],[120,13.27,-4.01,.84],[126,10.92,-5.33,1.41],
  [132,7.91,-6.81,1.93],[138,4.1,-8.29,2.35],[143,.11,-9.65,2.68]
];
const section=(row,y)=>{
  const [x,w,rake,sheer]=row, u=(3-y)/9;
  return [x+rake*u,y+sheer*(1-u),w*(1-u*(.034+.134*u))];
};
const loop=row=>[...row.map(([x,y,w])=>[x,y,-w]),...row.slice().reverse()];

// Short rounded ends on the deckhouses. Leave the open promenades
// clear in front of each continuous band of cabin glazing.
function floor(left,right,beam,y) {
  return [[left,.72],[left+.69,.862],[left+1.83,.956],[left+3.61,1],
    [right-5.61,1],[right-2.78,.958],[right-.86,.865],[right,.708]]
    .map(([x,f])=>[x,y,beam*f]);
}

function shell() {
  const panels=new Map();
  function quad(c,a,b,e,f) {
    if(!panels.has(c))panels.set(c,[]);
    panels.get(c).push(...a,...b,...e,...a,...e,...f);
  }
  function skin(colour,lower,upper) {
    const a=loop(lower),b=loop(upper);
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      quad(colour,a[i],b[i],b[j],a[j]);
    }
  }
  function cap(colour,row,down=false) {
    const left=row.map(([x,y,w])=>[x,y,-w]);
    for(let i=1;i<row.length;i++) {
      const j=i-1;
      if(down) quad(colour,left[j],left[i],row[i],row[j]);
      else quad(colour,row[j],row[i],left[i],left[j]);
    }
  }
  const lines=[[-6,P.brick],[-3.087,hull],[-2.27,china],[-2.064,band],
    [-1.844,hull],[2.69,band],[3,ochre]];
  const curves=lines.map(([y])=>stations.map(s=>section(s,y)));
  for(let j=1;j<curves.length;j++)skin(lines[j-1][1],curves[j-1],curves[j]);
  cap(hull,curves[0],true);
  cap(ochre,curves.at(-1));
  for(let i=0;i<9;i++) {
    const [left,right,width]=levels[i], y=3+i*3;
    const bay=h=>floor(left,right,width,y+h);
    skin(china,bay(0),bay(.55));
    skin(P.glass,bay(.55),bay(2.53));
    skin(china,bay(2.53),bay(2.821));
    const rim=h=>floor(left-1.08,right+1.37,width+1.16,y+h);
    cap(P.cream,rim(2.821),true);
    skin(china,rim(2.821),rim(3));
    cap(i===8?ochre:P.fresh,rim(3));
    for(const side of sides) {
      const z=side*width, lip=z+side*1.096;
      for(let x=left+5;x<right-6;x+=4.79) {
        // Vertical partitions cast an actual shadow into the bay.
        const bl=[x,y+.22,z], br=[x,y+.22,lip], tl=[x,y+2.79,z], tr=[x,y+2.79,lip];
        quad(china,bl,tl,tr,br);
        quad(P.cream,bl,br,tr,tl);
        const u=x-.139*side,v=x+.139*side;
        quad(china,[u,y+.17,lip],[v,y+.17,lip],[v,y+2.808,lip],[u,y+2.808,lip]);
      }
    }
  }
  const faces=[];
  for(const [colour,coords] of panels) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.computeVertexNormals();
    faces.push([colour,g]);
  }
  return faces;
}

// The upper storeys recede from the ends and the projecting bridge
// stands a little forward of the top observation gallery.
const levels=[
  [-123,103,15.24],[-121,100,15.39],[-120,98,14.46],[-118,94,15.73],
  [-115,91,15.72],[-112,86,15.69],[-108,79,15.14],
  [-103,64,14.66],[-95,42,13.67],
];
const plating=shell();

function wire(d,a,b,r,c=P.galv) {
  const dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
  const u=Math.hypot(dx,dz);
  d.put(tube,c,a[0]+dx*.5,a[1]+dy*.5,a[2]+dz*.5,
    r,Math.hypot(u,dy),r,Math.atan2(-dz,dx),-Math.atan2(u,dy));
}
function deckRail(d,row) {
  const points=loop(row);
  for(let i=0;i<points.length;i++) {
    const [x,y,z]=points[i],[u,h,v]=points[(i+1)%points.length];
    const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/4.14));
    for(let j=0;j<steps;j++) {
      const f=j/steps;
      d.box(x+(u-x)*f,z+(v-z)*f,.074,.074,1.13,china,y+(h-y)*f);
    }
    for(const off of [.62,1.083]) wire(d,[x,y+off,z],[u,h+off,v],.046,china);
  }
}

function cabins(d) {
  for(const [t,g] of plating)d.put(g,t,0,0,0,1,1,1);
  for(let i=0;i<levels.length;i++) {
    const [a,b,w]=levels[i],y=3+i*3;
    const l=b-a-10,x=(b+a-2)/2;
    for(const s of sides) {
      const z=s*(w+1.11);
      if(i!==2) {
        d.box(x,z,l,.102,.61,i<2 ? band : china,y+.16);
        d.box(x,z,l,.107,.084,china,y+1.109);
      }
      d.box(x,s*(w+1.17),l,.093,.132,i===6 ? band : P.cream,y+2.803);
      // The end galleries face the foredeck and the terraced stern.
      const end=s>0?b:a;
      for(let k=-3;k<=3;k++)
        d.box(end+s*.067,k*w*.192,.125,.157,2.029,china,y+.52);
      if(i%2===0) for(let k=0;k<4;k++)
        d.bulb(a+16+k*(l-16)/4,z+s*.24,'warm',.693,y+2.564);
    }
  }
  // The receiving side of each of the passenger bridges has a blue
  // surround, glass side lights and sliding doors.
  for(const x of [-78,67]) {
    d.box(x,-16.46,5.94,1.59,2.863,band,6.204);
    for(const s of sides) {
      d.box(x+s*1.126,-17.283,2.118,.123,2.352,P.glass,6.27);
      d.box(x+s*.148,-17.354,.073,.071,.63,P.steel,7.143);
    }
    d.box(x,-16.48,6.432,2.581,.207,china,9.061);
  }
}

function equipment(d) {
  // The full-height bridge wraps around the deck at the top of the
  // passenger galleries. Narrow mullions follow the raked windscreen.
  d.box(80,0,9.6,35.31,.55,china,21.1);
  d.taper(80.2,0,8.88,34.55,2.604,china,21.63,0,1.129,.991,.057);
  d.put(pane,P.glass,85.404,23.24,0,33.162,1.755,1,half,0,.397);
  for(let i=-8;i<=8;i++)
    d.put(unitBox,china,85.496,23.24,i*2.018,.094,1.815,.128,0,-.37);
  for(const s of sides) {
    d.box(80.19,s*17.275,8.126,.136,1.46,P.glass,22.493);
    for(let i=0;i<4;i++)d.box(76.47+i*2.471,s*17.35,.151,.133,1.63,china,22.43);
    d.bulb(84.86,s*17.26,'cool',.925,23.948);
  }
  d.box(80.66,0,11.27,35.92,.412,china,24.2);
  d.plate(80.66,0,10.43,34.93,P.roofGrey,24.643);
  // Slanted, twin-colour stack and the three dark exhaust liners.
  d.taper(-62,0,22.06,11.1,6.9,china,30,0,.956,.92,-.079);
  d.taper(-63.79,0,21.176,10.218,1.97,P.roofBlue,36.9,0,.972,.983,-.025);
  d.box(-64.26,0,21.92,10.82,.216,band,38.871);
  for(const x of [-70,-64,-58]) {
    d.cyl(x,0,2.259,1.113,P.dark,39.087);
    d.spot(x,0,1.95,P.void,40.21);
  }
  for(const side of sides) {
    for(let j=0;j<5;j++) {
      const x=-54.637-j*3.948;
      d.put(pane,P.dark,x,33.573,5.364*side,3.31,1.027,1,side>0 ? 0 : Math.PI,0,-.064);
      for(let k=-1;k<=1;k++)
        d.put(pane,P.galv,x,33.573+k*.294,side*(5.43-.021*k),3.286,.084,1,side>0 ? 0 : Math.PI);
    }
    // Davits, enclosed tenders, windows and the white roof hatches.
    for(let i=0;i<9;i++) {
      const x=i*19-84,z=side*16.49;
      d.put(launchHull,P.orange,x,9.308,z,11.89,1.206,2.733);
      d.taper(x-.162,z,9.841,2.559,1.198,P.orange,10.474,0,.816,.795);
      d.box(x-.17,z,8.384,2.18,.122,china,11.65);
      d.plate(x-.157,z,1.537,1.416,P.roofGrey,11.794);
      for(let k=-3;k<=3;k++)
        d.put(pane,P.glass,x+k*1.148,11.18,z+side*1.188,.776,.482,1,side>0 ? 0 : Math.PI,0,-.21);
      for (const k of sides) {
        d.box(x+k*4.967,z-.867*side,.328,.389,2.762,P.white,9.043);
        d.box(x+k*4.967,z-.36*side,.34,1.441,.241,P.white,11.623);
        d.box(x+k*4.967,z+.128*side,.088,.061,1.309,P.steel,10.372);
      }
    }
  }
  // Soft awnings on the aft observation deck. The forward pair shelter
  // the glazed stairwell below the bridge.
  for(const x of [-84,-43,36]) {
    d.box(x,0,6.41,5.316,2.52,china,30);
    d.box(x,0,6.516,5.416,.962,P.glass,31.576);
    d.plate(x,0,6.75,5.63,P.roofGrey,32.558);
    for(const s of sides) {
      d.box(x,s*5.719,5.743,4.06,.213,china,32.162);
      for(const u of [-2.63,2.63]) d.box(x+u,s*7.61,.147,.147,2.174,P.galv,30);
    }
  }
  for(const [x,y] of [[-43,32.558],[36,32.558]]) {
    d.pole(x,0,.214,7.26,P.white,y);
    for(const s of sides)wire(d,[x-1.815,y,s*1.66],[x,y+6,0],.071,china);
    d.box(x,0,.126,5.631,.217,P.white,y+4.425);
    d.bulb(x,0,'warm',.96,y+7.4);
  }
}

function sunDeck(d) {
  // Narrow, slatted chaise longues. The seats and feet stand on the
  // teak sun deck either side of the tiled pool.
  for (const s of sides) {
    for(let k=0;k<16;k++) {
      const x=25-k*2.641,z=s*10.031;
      const c=awnings[Math.floor(hash(k,320+s)*4)];
      d.box(x,z,.77,1.42,.157,c,30.264);
      d.put(unitBox,c,x,30.577,z+s*1.025,.773,.126,.923,0,0,-s*.657);
      for (const a of sides) d.box(x,z+.543*a,.623,.074,.294,P.galv,30);
    }
    for(const x of [-24,-7,8,21]) {
      const z=s*11.615;
      d.pole(x,z,.068,2.573,china,30);
      d.cone(x,z,1.574,.655,x%3 ? china : P.roofBlue,32.499);
      d.bulb(x,z,'warm',.74,32.38);
    }
    for (let i=0;i<7;i++) d.plate(-3,s*(i*.58+8.213),64,.052,timber,30.028);
  }
  d.box(15,0,24.62,12.748,.248,china,30);
  d.plate(15,0,23.55,11.605,band,30.282);
  d.plate(15,0,23.173,11.343,pool,30.301);
  for (const s of sides) {
    d.plate(15,s*4.821,22,.124,china,30.324);
    for(let i=0;i<4;i++)d.plate(s*10.5+15-s*i*.306,-3.282,.228,1.834,china,30.351);
    for (const z of [-2.375,-4.19]) {
      const x=15+s*11.81;
      wire(d,[x,30.234,z],[x,31.23,z],.052);
      wire(d,[x,31.23,z],[x-s*1.42,30.331,z],.052);
    }
  }
  const [a,b,w]=levels.at(-1);
  deckRail(d,floor(a-1,b+1.22,w+1.013,30));
  for(const s of sides)
    for(let i=0;i<11;i++)d.bulb(a+3+i*12,s*14.448,'warm',.891,31.121);
}

function waterline(d) {
  const top=stations.map(row=>section(row,3));
  // Short bulwarks and fairleads follow the curvature at both ends.
  for(const side of sides) {
    for (let i=1;i<top.length;i++) {
      const [x,y,z]=top[i-1], [a,b,c]=top[i];
      const length=Math.hypot(a-x,b-y,c-z);
      d.put(unitBox,china,(a+x)/2,(y+b)/2+.352,side*((z+c)/2-.129),
        length+.043,.72,.175,Math.atan2((z-c)*side,a-x),Math.atan2(b-y,Math.hypot(a-x,c-z)));
      if(i>1 && i<top.length-1)
        d.bulb(a,side*(c-.12),'cool',.75,b+.769);
    }
    // Fit the port rings and cargo hatches to the flare of the side
    // plating. The straight midship section slopes outwards at the lip.
    const hatches=[-106,-71,-55,26,55,68];
    const flare=Math.atan2(section(stations[5],2.69)[2]-section(stations[5],-1.844)[2],4.534);
    const outer=y=>section(stations[5],2.69)[2]+(y-2.69)*Math.tan(flare);
    const yaw=side>0 ? 0 : Math.PI;
    for(let i=-21;i<=15;i++) {
      const x=5*i;
      if(hatches.some(u=>Math.abs(x-u)<2.34))continue;
      const z=outer(1.23)-Math.max(0,x-68)*.01;
      d.put(round,P.dark,x,1.23,side*(z+.043),.422,.422,1,yaw,0,flare);
      d.put(round,P.glass,x,1.23,side*(z+.074),.327,.327,1,yaw,0,flare);
    }
    for(const x of hatches) {
      d.put(unitBox,band,x,1.283,side*outer(1.283),3.663,2.148,.144,yaw,0,flare);
      d.put(pane,P.steel,x,1.073,side*(outer(1.073)+.11),3.352,1.326,1,yaw,0,flare);
      for(let j=0;j<5;j++) {
        const y=.49+j*.263;
        d.put(pane,hull,x,y,side*(outer(y)+.136),3.294,.075,1,yaw,0,flare);
      }
    }
    for(const [x,y,z] of [[-126,3,12],[112,3.54,11.2],[119,3.92,8.55]]) {
      d.box(x,side*z,3.78,2.024,.367,P.steel,y-.097);
      for(const s of sides)d.cyl(x+s*.896,side*z,.458,.69,P.dark,y+.238);
    }
  }
  // Fitted spring lines to the actual quay bollards.
  for (const [x,y,z,k] of [[-126,3.62,-12,-12],[-125,3.62,-12,-11],[112,4.2,-11.2,9],[119,4.69,-8.55,11]])
    d.mooring(x,z,y,k*12.6,-28,.875,.591);
  d.pole(134,0,.184,6.843,P.white,4.91);
  d.bulb(134,0,'warm',.825,11.828);
  d.pole(-130,0,.149,6.31,P.white,3.097);
  d.bulb(-130,0,'warm',.825,9.486);
  for(const x of [128,113.631]) {
    const y=x===128?4.648:3.455;
    d.box(x,0,6.627,4.274,.81,P.white,y-.182);
    d.plate(x,0,6.273,4.071,band,y+.649);
    d.plate(x,0,5.722,3.756,P.roofGrey,y+.689);
  }
}

export function cruise(d,x,z,yaw) {
  return d.in(x,z,yaw,()=>{
    cabins(d);
    equipment(d);
    sunDeck(d);
    waterline(d);
  });
}

// A low salt-stained wall protects the outer street. Two stone arms
// shelter the launch landing. The boardwalk at their heads stands
// below the houses, approached by a sloping concrete slab.
import {P,paint,hash} from './target-works.js';
import {unitBox} from './target-core.js';
import {ARMS,TOWN} from './bank-layout.js';
import {painters} from './bank-launches.js';
import {harbourPath,trip} from './harbour-path.js';

const block=unitBox.toNonIndexed();
const rise=2.85;
const crest=1.93-rise;
const coping=paint(0xa69f90,P.old);
const salts=paint(0xb7b6ac,P.kerb);
const seal=paint(0x554e43,P.joint);
const moss=paint(0x626350,P.rockDark);
const cream=paint(0xd9d1bc,P.cream);
const oxide=paint(0x974839,P.steel);

function marker(d,lights,x,i) {
  d.in(x,0,0,()=>{
    d.cyl(0,0,1.72,1.74,P.rockDark,-1.724);
    d.cyl(0,0,1.65,.17,salts,.016);
    d.cyl(0,0,.816,.381,P.old,.186);
    d.taper(0,0,1.21,1.21,2.76,cream,.55,.12,.54,.54);
    d.taper(0,0,.986,.986,.67,oxide,1.83,.12,.88,.88);
    d.cyl(0,0,.81,.237,oxide,3.26);
    d.cyl(0,0,.347,.13,P.dark,3.49);
    d.cyl(0,0,.246,.457,cream,3.6);
    d.cyl(0,0,.324,.116,P.galv,4.055);
    d.bulb(0,0,'red',1.61,4.19);
    const lamp=lights.pulses.at(-1);
    lamp[1]=.12+.29*i;
    lamp[2]=2;
    (lights.outward ??= new Set()).add(lamp[0]);
    for (const s of [-1,1]) {
      d.box(-.726,.226*s,.071,.094,2.84,P.steel,.51);
      d.box(-.624,.226*s,.238,.064,.067,P.galv,2.88);
    }
    for (let j=0;j<9;j++) d.box(-.725,0,.068,.456,.058,P.galv,.641+.29*j);
  },crest);
}

function ramp(d,from,to,y0,y1) {
  const run=to-from, drop=y1-y0, tilt=Math.atan2(drop,run);
  const span=Math.hypot(run,drop), mid=(y0+y1)*.5;
  const width=2.26;
  // Offset the top face so that the slope meets both level walks
  // exactly. The walkers use the same two heights at the joins.
  d.put(block,coping,.5*(from+to)+.247*Math.sin(tilt),mid-.247*Math.cos(tilt),
    0,span,.494,width,0,tilt);
  for (const s of [-1,1]) {
    const z=s*1.026;
    const member=(h,w,centre,material)=>d.put(block,material,
      .5*(from+to)-centre*Math.sin(tilt),mid+centre*Math.cos(tilt),
      z,span,h,w,0,tilt);
    member(.18,.189,.062,P.old);
    for (const height of [.57,1.024]) member(.068,.074,height,salts);
    const n=Math.ceil(run/3.15);
    for (let i=0;i<n;i++) {
      const x=from+i*run/n;
      d.box(x,z,.078,.078,1.039,P.galv,y0+i*drop/n);
    }
    d.box(to,z,.079,.079,1.04,P.steel,y1);
  }
}

function arm(d,trips,lights,[x,z],[u,v],index) {
  const len=Math.hypot(u-x,v-z);
  const yaw=Math.atan2(z-v,u-x);
  const top=.061, head=len-4.11, start=2.28, bottom=start+8.7;
  d.in(x,z,yaw,()=>{
    const side=index ? -1 : 1;
    // A landing closes the small triangular joint between rubble and
    // shore. The landward wall is interrupted here to let people pass.
    d.box(0,side*.47,start*2,5.17,3.38,P.rockDark,-3.4);
    d.box(0,side*.47,start*2,5.17,.127,P.concrete,top-.127);
    d.claim(0,side*.47,start*2,5.17,.45);
    ramp(d,start,bottom,top,crest);
    for (let i=1;i<6;i++) {
      const t=i/6, x=start+t*(bottom-start);
      d.box(x,0,1.48,2.17,2.72+(crest-top)*t,P.old,-3.396);
    }
    ramp(d,bottom,head-1.13,crest,crest);
    marker(d,lights,head,index);
    const n=Math.floor((head-4-bottom)/5.83);
    for (let i=1;i<=n;i++) {
      const x=bottom+(head-4-bottom)*i/n;
      d.plate(x,0,.068,1.87,seal,crest+.013);
      if (i%4===0) {
        d.box(x,side*1.06,.135,.138,.917,P.steel,crest+.127);
        d.box(x,side*1.02,.171,.242,.14,P.cream,crest+.932);
        d.bulb(x,side*.932,'warm',.493,crest+1.019);
      }
    }
    if (!index) {
      const at=(a,y)=>[...d.where(a,0),y+rise];
      const path=harbourPath([at(.19,top),at(start,top),at(bottom,crest),at(head-2.55,crest)]);
      trips.push(trip(path,{variant:6,speed:1.18,pause:26,phase:.39}));
    }
  });
}

function bond(d,length,outer,seed) {
  const width=outer ? .937 : .728, top=outer ? .433 : .092;
  d.box(length*.5,.16,length+.12,width,top+.58,P.old,-.58);
  d.box(length*.5,.132,length+.16,width+.133,.145,coping,top-.145);
  d.box(length*.5,-.089,length,.207,.462,moss,.016-rise);
  const n=Math.ceil(length/5.49), span=length/n;
  for (let j=0;j<n;j++) {
    const age=hash(seed,j), x=(j+.5)*span;
    d.plate(x,.128,span-.058,width+.08,age<.39?coping:age<.74?P.concrete:salts,top+.009);
    if (age>.68) {
      const h=.57+1.1*hash(j,seed+3);
      d.box(x,-.067,.153+.13*age,.167,h,P.joint,-.58-h);
    }
    if (j && j%2===0) {
      d.box(j*span,-.063,.083,.173,1.834,P.rockDark,-2.4);
      d.box(j*span,-.057,.12,.697,top+.587,seal,-.58);
    }
  }
}

// Short flights down to two little shingle beaches. The rise comes
// from the actual beach surface. A small landing links the top step to
// both sides of the road instead of running through the wall.
const stairs=[
  [13,6.15,[[71,120],[59,134]]],
  [22,44,[[-137,177]]],
  [10,70,[[145,40]]],
];

function passage(d,x,z,yaw,position,links) {
  d.in(x,z,yaw,()=>d.in(position,0,0,()=>{
    const run=3.13, drop=rise-1.23, depth=drop/9;
    for (let i=0;i<9;i++) {
      const y=depth*(i+1), v=-run*(i+.5)/9;
      d.box(0,v,2.247,run/9,drop+.106-y,P.kerb,-drop-.106);
      d.plate(0,v+.128,2.17,.061,P.old,.008-y);
    }
    const tilt=Math.atan2(drop,run), rail=Math.hypot(run,drop);
    for (const side of [-1,1]) {
      const u=side*1.12;
      d.put(block,P.steel,u,.941-drop*.5,-run*.5,.072,.068,rail,0,0,-tilt);
      d.put(block,cream,u,.395-drop*.5,-run*.5,.052,.037,rail,0,0,-tilt);
      for (let j=0;j<=3;j++)
        d.box(u,-run*j/3,.086,.092,1.19,P.galv,-drop*j/3-.217);
      d.pole(side*1.49,.58,.106,.79,P.steel,.141);
      d.pole(side*1.49,.58,.118,.132,P.cream,.833);
    }
    const [cx,cz]=d.where(0,4.67);
    d.plate(0,2.43,2.51,4.87,coping,.04);
    d.plate(0,.23,2.36,.154,P.cream,.046);
    d.claim(0,3.13,4.41,6.28,.09);
    d.spot(0,4.67,1.43,P.gravel,.029);
    d.in(-4.5,3.52,0,()=>{
      d.claim(0,0,3,1.62,.12);
      d.plate(0,0,2.96,1.66,P.concrete,.027);
      for (const side of [-1,1]) d.box(.92*side,0,.184,.46,.463,P.old,.019);
      d.box(0,0,2.541,.492,.122,P.timber,.443);
      d.box(0,.201,2.541,.081,.443,P.timber,.563);
      d.box(-1.23,.54,.084,.084,2.36,P.steel,.019);
      d.box(-1.23,.43,.212,.438,.135,P.cream,2.24);
      d.bulb(-1.23,.284,'warm',.641,2.207);
    });
    for (const [tx,tz] of links) {
      const dx=tx-cx,dz=tz-cz;
      const u=Math.cos(yaw)*dx-Math.sin(yaw)*dz;
      const v=4.67+Math.sin(yaw)*dx+Math.cos(yaw)*dz;
      d.line(0,4.67,u,v,2.42,P.gravel,.027);
      d.claim(.5*u,.5*(4.67+v),Math.hypot(dx,dz),2.42,.24,Math.atan2(4.67-v,u));
    }
  }));
}

function wall(d) {
  for (let i=0;i<TOWN.length;i++) {
    const [x,z]=TOWN[i], [u,v]=TOWN[(i+1)%TOWN.length];
    if (i===29) continue; // A low, open working quay.
    const gap=i===0 || i===25 ? 3.11 : 0;
    const stop=i===24 || i===TOWN.length-1 ? 3.18 : i===28 ? .76 : 0;
    const length=Math.hypot(u-x,v-z)-gap-stop;
    const yaw=Math.atan2(z-v,u-x);
    const stair=stairs.find(([index])=>index===i);
    if (stair) {
      const [,cut,links]=stair;
      d.in(x,z,yaw,()=>{
        bond(d,cut-1.22,true,i);
        d.in(cut+1.22,0,0,()=>bond(d,length-cut-1.22,true,i+1));
      });
      passage(d,x,z,yaw,cut,links);
    } else d.in(x,z,yaw,()=>d.in(gap,0,0,()=>bond(d,length,i<25 || i===43,i)));
  }
}

// Timber and rubber against the face of the boat landing. The launch
// lines end at the two tall bollards. The lower pair sits between them.
function landing(d,trips) {
  const [x,z]=TOWN[29], [u,v]=TOWN[30];
  const length=Math.hypot(u-x,v-z), yaw=Math.atan2(z-v,u-x);
  d.in(x,z,yaw,()=>{
    d.claim(length*.5,4.43,length,8.91,.21);
    d.plate(length*.5,4.07,length,8.14,salts,.033);
    d.plate(24.38,11.76,3.54,8.07,salts,.028);
    d.claim(24.38,11.76,3.54,8.07,.24);
    d.box(length*.5,.117,length,.594,.511,P.old,-.38);
    d.box(length*.5,.139,length+.091,.677,.169,coping,-.037);
    d.box(length*.5,-.064,length,.189,.57,moss,-rise-.05);
    d.plate(length*.5,1.638,length,.154,P.plant,.042);
    d.plate(length*.5,1.82,length,.072,seal,.042);
    for (let i=0;i<7;i++) {
      const x=(i+.5)*length/7;
      d.line(x,0,x,8.12,.07,P.joint,.044);
      d.box(x,-.318,.893,.68,1.924,P.rubber,-2.274);
      d.box(x,-.684,.632,.146,1.763,P.dark,-2.143);
      d.box(x,-.121,1.023,.201,.162,P.galv,-.527);
      if (i%2===0) {
        const u=i===0 ? 2.22 : i===6 ? length-2.22 : x;
        d.plate(u,.925,1.21,.88,P.concrete,.047);
        d.pole(u,.606,.361,.121,P.steel,.087);
        d.pole(u,.606,.207,.378,P.dark,.177);
        d.pole(u,.606,.269,.139,oxide,.531);
        d.box(u,.606,.848,.186,.129,P.steel,.463);
      }
    }
    for (const u of [5.93,length-6.31]) {
      for (const side of [-1,1]) {
        d.box(u+.336*side,-.413,.073,.075,3.32,P.galv,-2.643);
        d.box(u+.336*side,-.18,.098,.524,.106,P.plant,.66);
        d.box(u+.336*side,.065,.074,.075,.67,P.steel,.11);
      }
      for (let k=0;k<8;k++) d.box(u,-.412,.71,.077,.061,P.steel,-.267-.314*k);
    }
    for (const u of [1.13,length-1.13]) {
      d.cyl(u,1.32,.34,.448,P.old,.031);
      d.pole(u,1.32,.132,5.851,P.galv,.391);
      d.box(u,1.72,.176,.964,.139,P.steel,6.13);
      d.box(u,2.28,.689,.841,.218,P.dark,6.057);
      d.box(u,2.34,.612,.632,.187,P.white,5.963);
      d.bulb(u,2.33,'white',1.08,5.894);
    }
    // Sun canopy and seats behind the loading apron.
    d.claim(16.48,10.31,10.45,4.46,.215);
    d.box(16.48,10.31,10.52,4.76,.131,P.concrete);
    for (const s of [-1,1]) {
      for (const u of [11.69,16.48,21.27]) d.box(u,10.31+1.91*s,.138,.161,2.83,P.steel,.135);
      const u=16.48+2.37*s;
      d.box(u,11.48,3.431,.472,.108,P.timber,.593);
      d.box(u,11.67,3.431,.076,.394,P.timber,.712);
      for (const x of [u-1.37,u+1.37]) d.box(x,11.53,.237,.331,.476,P.old,.121);
      d.box(u,10.44,1.317,.357,.145,P.white,2.701);
      d.bulb(u,10.44,'warm',.83,2.658);
      d.box(16.48,10.31+1.96*s,10.461,.179,.191,P.wall,2.791);
    }
    d.taper(16.48,10.31,10.92,4.631,.81,P.roofGreen,2.967,0,.939,.039);
    d.box(16.48,10.31,10.47,.256,.139,P.galv,3.739);
    // A receipt board and pallets on the loading apron.
    d.box(16.48,12.23,1.77,.152,.977,P.timber,1.343);
    d.box(16.48,12.11,1.524,.041,.786,cream,1.438);
    for (let j=0;j<4;j++) d.box(16.28,12.08,1.011,.025,.034,P.steel,1.526+.187*j);
    d.materials(5.2,8.39,'pallets',{n:3,seed:5});
    d.line(2.81,6.171,10.13,6.171,.108,P.white,.048,.69,.29);
    const points=[[6.2,3.4],[19.2,3.4],[24.09,6.32],[24.38,12.78]].map(p=>d.where(...p));
    trips.push(trip(harbourPath(points,{height:rise+.033,radius:2.4}),
      {variant:7,speed:1.23,phase:.49,pause:11}));
  });
  painters(d);
}

export function basin(d,trips,lights) {
  wall(d);
  d.line(-170,-185,-182,-204,2.77,P.gravel,.026);
  d.line(-170,-185,-182,-204,2.26,P.earth,.032);
  d.line(-220,-133,-221,-142,1.91,P.earth,.032);
  d.line(-220,-133,-221,-142,2.32,P.gravel,.026);
  d.claim(-176,-194.5,22.47,2.77,.41,Math.atan2(19,-12));
  d.claim(-220.5,-137.5,9.07,2.32,.41,Math.atan2(9,-1));
  landing(d,trips);
  ARMS.forEach(([a,b],i)=>arm(d,trips,lights,a,b,i));
}

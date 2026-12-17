// A fictional passenger hall on the civilian side of the Palawan field.
// In the hall frame +z is the apron. The elevated walkway connects the
// stand bridges to the long vaulted roof and the street-level entrance.
import * as THREE from 'three';
import {tone} from './target-core.js';
import {P, paint, hash} from './target-works.js';
import {toSite} from './blue-bases.js';
import {architecture, buildingDetail} from './airfield-architecture.js';
import {lettering} from './airfield-detail.js';
import {parking} from './airfield-district.js';
import {van, baggageTrain} from './airfield-vehicles.js';

const centre = -440;
const gates = [0,1,2,4];
const gateAt = i => i * 100 - 220;
const indigo = tone(0x19496a), navy = tone(0x1f3746);
const aluminum = tone(0xc7cbc9,.9,.57), chalk = tone(0xe7e6dc,.69,.6);
const marigold = tone(0xf0b438), shadow = tone(0x474c50);
const amber = paint(0xe8b33a,P.concrete), porcelain = paint(0xe9e7df,P.concrete);
const sheet = new THREE.PlaneGeometry().toNonIndexed();
const beam = new THREE.BoxGeometry().toNonIndexed();
const wheel = new THREE.CylinderGeometry(1,1,1,12).toNonIndexed();

function arm(d,x) {
  // Bridge pedestal, enclosed link, bellows, and a small wheeled cab.
  d.box(x,9,3.18,48,3.07,P.galv,3.39);
  d.box(x,9,3.39,48,.39,P.steel,3.02);
  d.box(x,9,3.55,48.44,.18,chalk,6.45);
  for (const z of [-6,12]) {
    d.cyl(x,z,.78,.56,P.kerb,.3);
    d.pole(x,z,.39,2.6,P.galv,.64);
    d.box(x,z,2.58,2.11,.35,shadow,2.77);
  }
  d.box(x,35.1,3.7,8.42,3.21,P.wall,3.24);
  d.box(x,35.1,4.02,8.52,.24,chalk,6.42);
  d.cyl(x,39.1,2.25,3.26,shadow,3.17);
  d.cyl(x,39.1,2.28,.26,aluminum,6.37);
  d.box(x-1.12,41.85,3.41,4.41,3.12,P.galv,3.29,-.42);
  d.box(x-1.74,43.49,3.88,1.86,3.54,shadow,3.06,-.42);
  d.box(x,34.8,3.73,1.08,.46,P.steel,.83);
  for (const s of [-1,1]) {
    d.box(x+1.36*s,34.8,.53,.68,2.29,P.galv,1);
    d.put(wheel,P.rubber,x+1.83*s,.843,34.8,.54,.52,.54,0,Math.PI/2);
    d.put(wheel,P.steel,x+2.13*s,.843,34.8,.29,.17,.29,0,Math.PI/2);
  }
}

// Apron vehicles sit on the same slab as the parked airliners.
export function standFleet(d,u,v,i) {
  van(d,u+9,v-10,.3,true,.304);
  van(d,u-12,v+22,0,true,.304);
  van(d,u-16,v-6,Math.PI/2,false,.304);
  baggageTrain(d,u+24,v+24,-.06,i%2 ? P.door : indigo,.305);
}

function gardenCourt(d,lights,trees,y,far) {
  const pavement = (x,z,w,h) => {
    d.plate(x,z,w,h,P.tarmac,.063);
    for (const s of [-1,1]) d.plate(x,z+s*(h/2-.51),w,.13,porcelain,.078);
  };
  for (const x of [-137,-104,104,137]) pavement(x,-141,6.8,52);
  for (const x of [-73,-23,27,77]) {
    for (let i=0;i<8;i++) {
      d.plate(x-.18+i*.46,-134,.232,6.8,porcelain,.092);
      d.plate(x-.18+i*.46,-112,.232,5.81,porcelain,.092);
    }
  }
  // Broken rows of palms and rain trees shade the two parking aisles.
  for (const [row,z] of [[0,-122.5],[1,-163.2]]) {
    for (let i=-7;i<=7;i++) {
      if (Math.abs(i)===5) continue;
      const seed=i*17+row;
      const x=i*18.3+(hash(seed,13)-.5)*3;
      const radius=2.18+.5*hash(seed,19);
      d.cyl(x,z,radius,.18,P.kerb,.03);
      d.spot(x,z,radius-.27,P.lawn,.219);
      const [a,b]=d.where(x,z);
      const palm=row===0 ? i%3!==0 : i%2!==0;
      trees.push({x:a,z:b,y:y+.16,r:palm?2.7+3.6*hash(seed,11):6.7+5*hash(seed,7),palm});
    }
    for (const x of [-120,-47,46,118]) {
      const side=row===0?-1:1;
      d.cyl(x,z,.62,.78,P.kerb);
      d.pole(x,z,.134,8.68,P.galv,.71);
      d.box(x,z+side, .19,2.1,.18,P.steel,9.32);
      d.box(x,z+side*2.22,.57,.94,.17,shadow,9.32);
      d.box(x,z+side*2.22,.52,.86,.081,P.white,9.24);
      lights.lamp(centre+x,z+side*2.22+far,'white',.82,9.18);
      lights.spills.push([centre+x,z+side*5+far,38,29,0,.37,row===0 ? .33 : .61]);
    }
  }
}

// The end doors feed back to the pavement outside the sheltered
// waiting area. Each side has a turnaround and a planted court.
function sideWalks(d,lights,trees,y,far) {
  for (const s of [-1,1]) {
    d.plate(s*154,-70.85,3.21,69.73,P.fresh,.052);
    d.plate(s*140.4,-104.19,25,3.12,P.fresh,.054);
    for(const z of [-37.74,-62.26]) d.plate(s*151.24,z,2.63,4.37,P.fresh,.054);
    for(let i=0;i<28;i++) d.plate(s*154,-36.19-i*2.54,3.21,.034,P.joint,.056);
    for(let i=0;i<9;i++) d.plate(s*(130.5+i*2.54),-104.19,.034,3.1,P.joint,.057);
    d.plate(s*169,-82.65,6.42,52,P.old,.051);
    d.plate(s*165.96,-58.73,20.73,8.81,P.concrete,.057);
    for(let i=0;i<7;i++) d.plate(s*166,-54.74-i*1.29,20.64,.047,P.joint,.061);
    for(let i=0;i<6;i++) d.plate(s*(157.55+3.41*i),-58.72,.063,8.77,P.joint,.063);
    for(const [i,z] of [-48,-75,-97].entries()) {
      const x=156.61*s;
      d.cyl(x,z,.36,.5,P.kerb,.032);
      d.pole(x,z,.122,4.87,P.steel,.49);
      d.box(x-s*.51,z,1.46,.21,.164,P.galv,5.28);
      d.box(x-s*1.29,z,.59,.39,.171,navy,5.23);
      d.box(x-s*1.29,z,.56,.36,.074,chalk,5.16);
      lights.lamp(centre+x-s*1.29,far+z,'white',.72,5.14);
      lights.spills.push([centre+154*s,far+z,14,20,0,.34,i%2 ? .14 : .49]);
    }
    for (const [i,[x,z]] of [[163,-39],[162,-68],[145,-85],[182,-87],[181,-54],[182,-68],[136,-95]].entries()) {
      const [a,b]=d.where(s*x,z);
      const palm=i!==0 && i!==2 && i!==3;
      const radius=palm ? 3.42+hash(i,s)*2.13 : 7.18+hash(i,s)*2.42;
      trees.push({x:a,z:b,y:y+.017,r:radius,palm});
      d.spot(s*x,z,1.86+hash(i,31)*.91,P.lawn,.044);
    }
  }
}

// The shell, forecourt, garden and suspended portions remain in view
// when the lens is too far out to resolve the trim.
export function hall(d,F,lights,trees) {
  const far=F.civil.apron.far;
  d.in(centre,far,0,()=>{
    d.shed(0,-50,300,46,13,{roof:P.roofGrey,style:'vault',seed:8});
    d.shed(0,-85,220,25,7,{roof:P.roofGrey,style:'flat',seed:9});
    d.box(0,-50,186,9.61,1.34,P.glass,19.55);
    d.box(0,-50,187,10.41,.24,chalk,20.84);
    d.box(0,-26.65,295,1,6.47,P.glass,3.31);
    d.box(0,-25.71,298,3.38,.44,P.wall,9.62);
    d.box(0,-25.84,298,2.91,.29,indigo,3.17);
    for (const x of [-114,-62,-8,46,100]) {
      d.box(x,-22.5,13.64,8.3,3.19,P.glass,3.35);
      d.box(x,-22.5,14,8.3,.42,P.old,2.97);
      d.box(x,-22.5,14,8.3,.28,chalk,6.47);
    }
    d.box(-20,-16,410,5.39,3.1,P.glass,3.34);
    d.box(-20,-16,410.5,5.68,.46,P.old,3.01);
    d.box(-20,-16,410.5,5.92,.29,chalk,6.39);
    d.box(-20,-13.05,410.5,.23,.24,indigo,6.13);
    for (let i=0;i<=20;i++) {
      const x=-220+i*20;
      d.box(x,-16,.93,1.83,2.89,P.wall,.3);
      d.box(x,-16,1.62,4.56,.46,P.galv,2.57);
    }
    for (const i of gates) arm(d,gateAt(i));
    d.box(0,-98.52,253,4,5.59,P.glass);
    d.box(0,-99.25,255,2.84,.62,indigo,5.46);
    d.box(0,-104.31,259,11.22,.32,chalk,5.58);
    d.box(0,-109.91,259,.35,.49,indigo,5.37);
    d.plate(0,-103.93,260,8.91,P.fresh,.051);
    d.box(0,-108.41,260,.19,.125,P.kerb,.042);
    // Roof girders and cantilever braces meet the same support line.
    for (let x=-125;x<=125;x+=25) {
      d.pole(x,-107.91,.245,5.57,aluminum);
      d.cyl(x,-107.91,.437,.88,P.kerb);
    }
    for (let i=-2;i<=2;i++) {
      const x=i*50;
      lights.lamp(centre+x,far-104,'white',.81,5.23);
      lights.spills.push([centre+x,far-105,43,17,0,.48,.48]);
      lights.spills.push([centre+x,far-19,38,26,0,.23,.19]);
    }
    parking(d,0,-132,70,1,{seed:9,fill:.75});
    parking(d,0,-154,70,1,{seed:10,fill:.6});
    gardenCourt(d,lights,trees,F.elevation,far);
    sideWalks(d,lights,trees,F.elevation,far);
  });
}

// Sheltered footway. A double row of glazing, signs and display cases
// lines the doors, with seats and luggage between the two walking lanes.
function bench(d,x,z,i) {
  d.in(x,z,i%2 ? Math.PI : 0,()=>{
    d.box(0,0,3.23,.131,.13,shadow,.397);
    for (const s of [-1,1]) {
      d.box(s*1.17,0,.146,.58,.147,P.steel,.059);
      d.box(s*1.17,0,.127,.143,.35,P.steel,.111);
      d.box(s*1.53,0,.064,.53,.08,aluminum,.78);
      d.box(s*1.53,-.19,.067,.071,.31,aluminum,.496);
    }
    for (let j=-2;j<=2;j++) {
      d.box(j*.61,0,.576,.534,.089,indigo,.5);
      d.put(beam,j===-1&&i===1?marigold:indigo,j*.61,.828,-.284,.571,.593,.096,0,0,-.132);
    }
    if (i===0 || i===3) {
      d.box(2.21,.11,.52,.33,.78,i?P.red:navy,.13);
      d.box(2.21,.03,.34,.075,.56,P.steel,.72);
      d.box(2.21,.032,.39,.089,.053,P.black,1.27);
      for (const s of [-.17,.17]) d.box(2.21+s,.11,.11,.28,.1,P.dark,.057);
    }
  });
}

// Thin mortar joints and the yellow path along the covered footway.
// The standing water and grout need the same ground plane as the feet.
function pavers(d) {
  const seam=paint(0x929693,P.fresh), guide=paint(0xd1b751,P.fresh);
  const joint=paint(0x6d7474,P.fresh), mat=paint(0x464f51,P.fresh);
  const length=257.4, step=1.65;
  for (let i=-78;i<=78;i++) d.plate(i*step,4.01,.021,7.27,seam,.054);
  for (let i=0;i<5;i++) d.plate(0,.74+i*step,length,.02,seam,.054);
  for (const z of [2.61,5.6]) {
    d.plate(0,z,length,.185,guide,.055);
    for (const side of [-1,1]) d.plate(0,z+side*.151,length,.041,joint,.055);
  }
  // Slot drain along the kerb. Break the grate at every other slab.
  d.plate(0,7.16,length,.19,joint,.056);
  for (let i=-78;i<78;i+=2) d.plate((i+1)*step,7.16,.064,.18,P.kerb,.059);
  for (let i=-2;i<=2;i++) {
    const x=i*50;
    d.plate(x,1.32,7.97,1.63,mat,.056);
    for (let j=0;j<6;j++) d.plate(x,.72+j*.243,7.81,.062,joint,.058);
    for (const s of [-1,1]) {
      const p=x+s*8.95;
      d.plate(p,3.79,1.12,1.05,joint,.058);
      d.box(p,3.79,.84,.82,.91,i%2 ? navy : indigo,.052);
      d.box(p,3.79,.72,.71,.18,shadow,.91);
      d.box(p,3.79,.92,.89,.086,aluminum,1.072);
      for (const face of [-1,1]) d.box(p,3.79+face*.414,.42,.021,.224,chalk,.535);
    }
  }
}

function hallFront(d,finish) {
  const {GLASS,pane} = finish;
  d.in(0,-100.52,Math.PI,()=>{
    pavers(d);
    d.finish(GLASS,()=>{
      for (let i=-50;i<50;i++) {
        const x=(i+.5)*2.52;
        d.put(sheet,pane(i,77),x,1.65,.042,2.44,2.94,1);
        d.put(sheet,pane(i,74),x,3.97,.042,2.44,1.46,1);
      }
    });
    for (let i=-50;i<=50;i++) {
      const x=i*2.52;
      d.box(x,.08,.097,.17,4.8,i%5 ? aluminum : chalk,.074);
      d.box(x,4.56,.113,9.18,.31,aluminum,5.31);
    }
    for (const y of [.17,1.12,3.14,4.72]) d.box(0,.124,252,.16,.118,aluminum,y);
    d.box(0,.071,252,.095,.041,marigold,1.23);
    d.box(0,.143,252,.433,.63,indigo,4.75);
    // The two pedestrian lanes are clear beneath the shelter trusses.
    d.box(0,7.39,256,.31,.38,chalk,5.06);
    d.box(0,5.14,256,.25,.38,aluminum,5.22);
    for (let i=-5;i<=5;i++) {
      const x=i*25;
      d.box(x,4.84,.272,9.71,.34,aluminum,5.04);
      for (const side of [-1,1]) {
        d.put(beam,aluminum,x+side*1.19,4.31,7.39,3,.173,.238,0,side*.593);
        if (i===5*side) continue;
        d.box(x+side*8.74,5.14,4.34,.493,.147,navy,5.11);
        d.backlit(()=>d.box(x+side*8.74,5.14,4.15,.414,.068,chalk,5.055));
      }
    }
    for (let i=-2;i<=2;i++) {
      const x=i*50;
      d.box(x,.27,8.39,.57,.261,navy,3.13);
      d.finish(GLASS,()=>{
        for (let j=-2;j<2;j++) d.put(sheet,pane(j,i),x+1.92*(j+.5),1.63,.233,1.83,2.91,1);
      });
      for (let j=-2;j<=2;j++) d.box(x+1.92*j,.286,.104,.153,3.16,aluminum,.07);
      for (const s of [-1,1]) {
        d.box(x+s*.22,.424,.087,.131,.814,P.white,.84);
        d.box(x+s*3.55,3.22,.084,.113,1.18,shadow,4.03);
        d.box(x+s*3.5,.301,6.88,.096,.079,marigold,1.39);
        d.box(x+s*6.5,.307,1.63,.44,2.4,shadow,.089);
        d.put(sheet,s===-1?indigo:P.court,x+s*6.5,1.4,.535,1.46,1.9,1);
        for (let j=0;j<7;j++) d.put(sheet,j===1?marigold:chalk,x+s*6.5,2.15-j*.23,.549,1.17,.045,1);
      }
      const word=i<0?'ARRIVALS':i>0?'DEPARTURES':'PALAWAN';
      d.box(x,3.22,10.67,.26,1.13,indigo,3.27);
      d.box(x+4.61,3.37,1.4,.13,1.12,marigold,3.27);
      d.backlit(()=>lettering(d,word,x-.65,3.56,3.382,.54,chalk));
      lettering(d,String(i+3),x+4.64,3.52,3.474,.624,navy);
      bench(d,x+12.6,3.77,i+2);
      bench(d,x-14.62,3.46,4-i);
    }
    for (let x=-121;x<125;x+=4) {
      if (Math.abs(x-25*Math.round(x/25))<1.65) continue;
      d.box(x,7.37,.195,.195,1.01,navy,.04);
      d.box(x,7.37,.2,.2,.118,marigold,.835);
      d.box(x,7.37,.217,.217,.092,aluminum,1.029);
    }
    d.box(0,1.4,59,2.71,.23,shadow,5.86);
    d.box(0,1.4,59,2.88,3.42,indigo,6.04);
    d.box(0,1.4,60,3.08,.18,aluminum,9.48);
    d.box(0,2.89,59,.136,.161,marigold,6.01);
    d.backlit(()=>lettering(d,'PUERTO PRINCESA',0,6.71,2.91,1.99,chalk));
  });
}

// Access steps rise up the side of the rolling bridge, leaving room
// for its carriage to swivel beneath the rubber-sided cab.
function bridgeCab(d,i) {
  const side=i%2 ? -1 : 1;
  const height=3.09, run=4.16, from=26.66;
  const slope=Math.atan2(height,run), length=Math.hypot(height,run);
  const x=side*2.46;
  d.box(x,31.82,1.47,2.34,.18,P.galv,3.22);
  for (let k=0;k<14;k++) {
    const z=from+(k+.5)*run/14,top=.31+(k+1)*height/14;
    d.box(x,z,1.27,.305,.09,aluminum,top-.09);
    d.box(x,z-.128,1.27,.042,.032,marigold,top-.021);
  }
  for (const s of [-1,1]) {
    const a=x+s*.631;
    d.put(beam,P.steel,a,1.842,from+run*.5,.099,.152,length+.06,0,0,-slope);
    d.put(beam,marigold,a,2.932,from+run*.5,.069,.081,length+.06,0,0,-slope);
    for (let k=0;k<=4;k++) d.box(a,from+run*k*.25,.071,.071,1.1,marigold,.292+height*k*.25);
  }
  d.box(x+side*.631,31.87,.069,2.22,.083,marigold,4.418);
  d.box(x+side*.631,32.95,.072,.072,1.16,marigold,3.307);
  d.box(x,32.96,1.28,.085,.08,marigold,4.411);
  d.box(x,32.97,1.28,.085,.071,marigold,3.814);
  d.box(side*1.96,31.88,.217,1.42,2.33,P.door,3.38);
  d.box(side*2.077,31.88,.045,.96,.86,P.glass,4.44);
  d.box(side*2.128,31.49,.098,.19,.056,marigold,4.32);

  for (const s of [-1,1]) {
    const a=s*1.36;
    d.box(a,34.8,.66,.74,.29,navy,1.18);
    d.box(a,34.8,.68,.76,.17,marigold,1.45);
    d.box(a,34.8,.68,.76,.16,marigold,2.79);
    d.box(a,34.8,.86,.92,.27,P.steel,2.98);
    d.box(s*1.76,34.8,.11,.27,1.28,shadow,1.58);
    d.box(s*1.84,34.8,.083,.26,.29,P.red,2.38);
    d.box(s*1.872,34.8,.094,.14,.09,marigold,2.42);
    d.put(wheel,P.steel,s*2.247,.843,34.8,.145,.09,.145,0,Math.PI/2);
    for (const y of [.996,1.11,1.22]) d.box(s*1.33,34.24,.68,.048,.047,shadow,y);
    // A raised rubber seal outlines the cab window.
    for (const y of [4.48,5.78]) d.box(s*1.89,35.55,.167,2.59,.079,aluminum,y);
    for (const z of [34.32,35.6,36.79]) d.box(s*1.89,z,.167,.065,1.37,aluminum,4.46);
  }
  d.box(0,34.8,3.68,.87,.081,navy,1.287);
  for(let j=-4;j<=4;j++) {
    d.put(beam,marigold,j*.372,1.066,34.23,.16,.392,.074,0,-.41);
  }
  // Accordion hood parked short of the aircraft door.
  d.in(-1.74,43.49,-.42,()=>{
    for (let j=0;j<5;j++) d.box(0,-.783+j*.372,4.01,.094,3.63,P.rubber,3.03);
    d.box(0,.96,3.74,.21,3.64,navy,3.01);
    d.box(0,1.073,3.37,.068,3.13,P.void,3.24);
    d.box(0,1.116,2.99,.103,2.88,P.door,3.36);
    for (let j=1;j<=9;j++) d.box(0,1.184,2.93,.045,.057,shadow,3.32+j*.286);
    for (const s of [-1,1]) d.box(s*1.739,1.208,.107,.22,.412,marigold,3.31);
    d.box(0,1.22,3.37,.393,.096,aluminum,3.261);
  });
}

function armDetail(d,i,finish) {
  const {GLASS,pane} = finish, x = gateAt(i);
  d.in(x,0,0,()=>{
    bridgeCab(d,i);
    // The seams and weather strip foreshorten toward the rotating cab.
    for (const side of [-1,1]) {
      d.in(side*1.59,8.92,side*Math.PI/2,()=>{
        d.finish(GLASS,()=>{
          for (let j=-8;j<=8;j++)
            d.put(sheet,pane(j,14),j*2.31,4.96,.042,2.18,1.51,1);
        });
        for (let j=-8;j<=9;j++) {
          d.box((j-.5)*2.31,.037,.123,.156,3.08,chalk,3.38);
          d.put(beam,aluminum,j*2.31,4.96,.12,2.476,.066,.085,0,(j%2 ? .59 : -.59));
        }
        for (const y of [3.51,4.1,5.71,6.17]) d.box(0,.082,43.67,.118,.149,aluminum,y);
        d.box(0,.134,43.83,.056,.17,indigo,3.76);
        d.box(.7,.23,4.13,.33,2.34,indigo,3.79);
        d.backlit(()=>lettering(d,'A'+(i+1),.7,4.28,.425,1.19,chalk));
      });
      for (let k=0;k<8;k++) d.box(side*1.856,31.9+k*.283,.149,.185,3.28,shadow,3.18);
      d.put(sheet,P.glass,side*1.886,5.18,35.55,2.51,1.29,1,side*Math.PI/2);
      d.box(side*1.896,35.55,.147,2.62,.108,marigold,4.42);
      d.box(side*1.416,12,.18,.1,2.21,marigold,.34);
      d.box(side*1.416,12,.31,.23,.33,shadow,1.76);
    }
    d.box(0,27.2,1.89,2.64,.87,P.galv,6.61);
    d.box(0,27.2,2.01,2.79,.118,chalk,7.49);
    for (let k=0;k<6;k++) d.box(0,28.53,1.48,.09,.058,shadow,6.78+k*.093);
    d.box(.5,16.1,.13,29.86,.12,shadow,2.95);
    for (const side of [-1,1]) {
      d.plate(side*4.55,32,.16,19.14,amber,.315);
      d.plate(side*4.55,10,.115,16.76,porcelain,.314);
    }
    for (let k=-3;k<=3;k++) d.plate(k*1.18,34.96,.188,9.77,porcelain,.313,.22);
  });
}

// Lower service entrances beneath the moving walk. Each bay clears
// both the passage to the apron and the supports for the upper floor.
function hallDoors(d,finish) {
  const {GLASS,pane}=finish;
  for (let i=-5;i<=5;i++) {
    const x=i*23.36+5.84;
    d.box(x,-26.62,7.32,.87,2.99,indigo,.28);
    d.box(x,-26.18,7.58,1.66,.22,aluminum,3.05);
    d.backlit(()=>d.box(x,-25.87,3.84,.15,.075,chalk,2.978));
    d.box(x,-26.09,6.78,.16,2.78,shadow,.3);
    if(i%3) {
      for (const s of [-1,1]) {
        d.box(x+s*1.54,-25.93,2.91,.13,2.59,aluminum,.3);
        d.finish(GLASS,()=>d.put(sheet,pane(i,s),x+s*1.54,1.98,-25.84,2.29,.66,1));
        d.box(x+s*.39,-25.82,.24,.112,.13,navy,1.5);
        d.box(x+s*1.54,-25.84,2.86,.081,.26,shadow,.42);
      }
    } else {
      d.box(x,-25.95,6.37,.14,2.27,P.door,.806);
      for (let k=0;k<8;k++) d.box(x,-25.87,6.3,.026,.043,shadow,.962+.261*k);
    }
    for (const side of [-1,1]) {
      const a=x+side*3.82;
      d.box(a,-25.32,.27,.26,1.22,marigold,.302);
      for (const y of [.75,1.25]) d.box(a,-25.32,.28,.28,.16,navy,y);
    }
    d.plate(x,-24.99,7.34,.085,amber,.308);
    for(const side of [-1,1]) d.plate(x+side*3.66,-25.5,.085,1.07,amber,.308);
  }
}

// Inset translucent bands follow the ribs of the barrel vault. Each
// skylight lies on two facets of the same ten-section arc as the shell.
function roofLights(d,finish) {
  const ice=tone(0xa1b8be,.81,.56), frame=tone(0x70797b,.89,.62);
  for (const s of [-1,1]) {
    for (let i=0;i<8;i++) {
      const x=-150+8*(4.5+4*i);
      for (const j of [2,3]) {
        const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
        const y1=13+Math.sin(a)*7,y2=13+Math.sin(b)*7;
        const z1=23.4*Math.cos(a),z2=23.4*Math.cos(b);
        const y=(y1+y2)*.5,z=-50+s*(z1+z2)*.5;
        const tilt=s*Math.atan2(y2-y1,z1-z2), length=Math.hypot(y1-y2,z1-z2);
        d.put(beam,frame,x,y+.02,z,4.58,.21,length+.05,0,0,tilt);
        d.put(beam,ice,x,y+.146,z,4.29,.053,length-.23,0,0,tilt);
        d.put(beam,aluminum,x,y+.164,z,.185,.093,length-.12,0,0,tilt);
      }
    }
    for (let i=-19;i<=19;i++) d.box(i*4.84,-50+s*4.84,.138,.17,1.19,aluminum,19.7);
    d.box(0,-50+s*4.91,186,.19,.28,frame,19.62);
    d.box(0,-50+s*4.97,187,.24,.1,aluminum,20.76);
    d.box(0,-50+s*23.29,300.87,.55,.46,aluminum,12.67);
    d.in(s*150,-50,s*Math.PI*.5,()=>{
      // Short end wall, maintenance doors and a recessed ventilation grille.
      d.box(0,.09,42,.46,.51,P.steel,12.57);
      d.box(0,.46,23,.3,3.8,navy,13.58);
      d.box(0,.58,23.45,.49,.23,aluminum,17.29);
      for(let j=0;j<9;j++) d.box(0,.673,22.69,.17,.148,frame,13.88+j*.372);
      for(let j=-4;j<=4;j++) d.box(j*2.81,.69,.128,.24,3.68,aluminum,13.66);
      for(let j=-4;j<=4;j++) {
        const x=j*4.91;
        d.box(x,.084,.244,.278,12.91,aluminum,.06);
        if(j===4) continue;
        for (const y of [4.12,9.09]) {
          d.finish(finish.GLASS,()=>d.put(sheet,finish.pane(j,s),x+2.45,y+1.57,.11,4.59,2.96,1));
          d.box(x+2.45,.157,.139,.18,3.05,chalk,y+.02);
          d.box(x+2.45,.238,4.85,.53,.15,frame,y);
          d.box(x+2.45,.29,4.87,.64,.18,aluminum,y+3.05);
        }
      }
      for (const x of [-12.26,12.26]) {
        d.box(x,.16,3.96,.318,3.19,P.steel);
        d.box(x,.328,3.52,.131,3.01,P.door);
        d.box(x,.434,.081,.163,2.99,shadow);
        d.box(x,.81,4.21,1.86,.14,aluminum,3.16);
        for(const side of [-1,1]) d.box(x+side*.96,.421,1.41,.074,.79,P.glass,1.48);
      }
    });
  }
}

function gallery(d,finish) {
  roofLights(d,finish);
  hallDoors(d,finish);
  const {GLASS,pane} = finish;
  d.finish(GLASS,()=>{
    for (let j=-50;j<50;j++) {
      const x=(j+.5)*2.92;
      d.put(sheet,pane(j,97),x,7.94,-26.08,2.85,2.93,1);
      d.put(sheet,pane(j,76),x,4.95,-26.08,2.85,2.68,1);
    }
  });
  for (let j=-50;j<=50;j++) d.box(j*2.92,-26.03,.134,.2,6.21,chalk,3.38);
  d.box(0,-25.97,294,.31,.47,shadow,6.19);
  d.box(0,-25.81,294,.21,.19,aluminum,6.57);
  for (let j=-12;j<=12;j++) {
    const x=j*11.68;
    d.put(beam,P.galv,x,8.86,-25.24,.149,2.83,.127,0,0,.823);
    d.box(x,-26.83,.259,.34,3.24,P.steel,.3);
    // Segmented louvres above service entrances.
    for (let k=0;k<5;k++) d.put(sheet,k%2?P.steel:navy,x,10.4+k*.314,-26.68,11.38,.198,1);
  }
  d.box(0,-26.45,71,1.47,2.95,indigo,9.85);
  d.box(0,-27.13,71.28,1.92,.15,chalk,12.74);
  d.box(0,-25.88,71.08,.22,.189,marigold,9.77);
  d.backlit(()=>lettering(d,'PUERTO PRINCESA',0,10.34,-25.68,1.86,chalk));
  // Viewing gallery aligned with all four boarding arms.
  const n=134,w=410/n;
  for (const side of [-1,1]) {
    d.in(-20,-16+side*2.71,side===1?0:Math.PI,()=>{
      d.finish(GLASS,()=>{
        for (let i=0;i<n;i++)
          d.put(sheet,pane(i,57),(i-(n-1)*.5)*w,4.86,.038,w-.105,2.47,1);
      });
      for (let i=0;i<=n;i++) {
        const x=(i-n*.5)*w;
        d.box(x,.078,.145,.185,3.04,aluminum,3.37);
        if (i%4===1) d.put(beam,chalk,x+.5*w,4.88,.166,3.97,.127,.128,0,i%8===1 ? .695 : -.695);
      }
      d.box(0,.083,410,.147,.152,shadow,3.53);
      d.box(0,.126,410,.064,.108,aluminum,5.48);
      d.box(0,.111,410,.048,.059,marigold,3.84);
    });
  }
  for (let i=0;i<20;i++) {
    const x=-210+i*20;
    d.box(x,-16,8.9,.5,.116,P.void,2.91);
    d.backlit(()=>d.box(x,-16,8.57,.357,.074,chalk,2.867));
    d.box(x,-16,.3,5.99,.7,chalk,6.14);
    d.box(x,-16,.35,5.91,.069,P.steel,6.82);
  }
  for (const i of gates) armDetail(d,i,finish);
  d.plate(-20,-3.61,429,.15,amber,.312);
  for (let i=-20;i<=19;i++) d.plate(i*10-15,-9.7,5.1,.124,porcelain,.315);
}

export function terminalDetail(group,F,turn) {
  const lod = new THREE.LOD(), close = new THREE.Group();
  const [x,z] = toSite(F,[centre,F.civil.apron.far]);
  architecture(close,(d,parts,finish)=>{
    hallFront(d,finish);
    gallery(d,finish);
  },'terminal detail');
  lod.position.set(x,F.elevation,z);
  lod.rotation.y=turn;
  buildingDetail(lod, close, 2600);
  lod.name = 'passenger hall';
  group.add(lod);
}

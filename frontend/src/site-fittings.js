// Yard-scale details common to the observation and battery scenes. All
// fixed surfaces go into the existing site mesh, with the same spectral
// channels as the other buildings, including glass and hot fan outlets.
import * as THREE from 'three';
import {P,hash,paint} from './target-works.js';

const sides=[-1,1], tau=Math.PI*2;
const caution=paint(0xe5c078), chalk=paint(0xcac6b4);
const rim=new THREE.TorusGeometry(1,.009,5,48).rotateX(Math.PI/2).toNonIndexed();
const drum=new THREE.CylinderGeometry(1,1,1,48).toNonIndexed();

function hoop(d,x,z,y,r,finish=P.steel){
  d.put(rim,finish,x,y,z,r,r,r);
}
function grille(d,x,z,y){
  d.cyl(x,z,.94,.24,P.steel,y);
  d.cyl(x,z,.87,.04,P.hot,y+.239);
  for(let j=0;j<7;j++){
    const a=j*tau/7;
    d.box(x+.457*Math.cos(a),z-.457*Math.sin(a),.69,.156,.035,P.joint,y+.28,a+.21);
  }
  d.cyl(x,z,.17,.105,P.void,y+.25);
  for(const r of [.42,.63,.8,.92]) hoop(d,x,z,y+.36,r,P.dark);
  for(let i=0;i<3;i++) d.box(x,z,1.85,.032,.027,P.dark,y+.359,i*tau/6);
}

function cooling(d,x,z,y){
  d.box(x,z,5.24,3.32,.21,P.old,y);
  d.box(x,z,4.91,3,1.91,P.galv,y+.19);
  for(const s of sides){
    d.box(x,z+s*1.52,4.49,.086,1.28,P.dark,y+.61);
    for(let j=0;j<10;j++) d.box(x,z+s*1.57,4.5,.064,.055,P.steel,y+.62+j*.134);
    d.box(x,z+s*1.58,.078,.12,1.44,P.galv,y+.52);
    grille(d,x+1.17*s,z,y+2.1);
  }
}

function ladder(d,x,z,y,h){
  for(const s of sides) {
    d.pole(x+s*.31,z,.039,h+.86,P.galv,y);
    for(let i=0;i<h;i+=1.45) d.box(x+s*.31,z-.19,.057,.45,.068,P.dark,i+y);
  }
  for(let u=.27;u<h;u+=.31) d.box(x,z,.62,.04,.041,P.steel,y+u);
}

function entry(d,x,z){
  d.box(x,z,2.79,.19,2.68,P.dark);
  for(const s of sides){
    d.box(x+.645*s,z+.09,1.22,.15,2.57,P.door);
    d.box(x+.645*s,z+.168,.97,.033,1,P.glass,1.26);
    d.box(x+.125*s,z+.21,.052,.079,.47,P.white,.97);
    d.pole(x+1.72*s,z+1.67,.062,2.84,P.steel);
  }
  d.box(x,z+.92,3.96,2.11,.129,P.roofGrey,2.84);
  d.box(x,z+.15,.52,.17,.11,P.white,2.69);
  d.bulb(x,z+.55,'warm',.3,2.63);
}

export function opticsWorks(d){
  const wall={...P.cream,color:0xb8b3a1};
  d.box(0,0,44,24,9,wall);
  d.box(0,0,44.29,24.18,.52,P.old);
  d.plate(0,0,43.89,23.81,P.roofFlat,9.03);
  d.box(-8,0,12,12,3,wall,9);
  d.put(drum,P.galv,-8,11.94,0,5.93,.15,5.93);
  for(const s of sides){
    d.box(0,s*11.95,44,.26,.47,P.cream,9);
    d.box(s*21.95,0,.26,24,.47,P.cream,9);
    d.box(0,s*11.95,44.1,.33,.091,P.galv,9.47);
    d.box(s*21.95,0,.33,24.1,.091,P.galv,9.47);
    for(let j=-3;j<=3;j++){
      const x=6*j;
      d.box(x,12.02*s,3.48,.32,1.75,P.render,3.88);
      d.box(x,12.19*s,3.19,.11,1.49,P.glass,4);
      for(const u of [-.58,.58]) d.box(x+u,12.27*s,.043,.053,1.5,P.cream,4);
      d.box(x,12.35*s,3.68,.97,.12,P.fresh,5.68);
      d.box(x,12.21*s,3.44,.4,.084,P.old,3.95);
      d.box(x+2.97,12.02*s,.06,.047,8.55,P.render,.51);
    }
    for(const x of [-20,-8,8,20]) d.pole(x,s*12.22,.083,9.41,P.steel,.12);
    for(let i=0;i<4;i++){
      d.box(22.07*s,7.43-i*5,.18,3.04,1.64,P.dark,3.79);
      for(let j=0;j<10;j++) d.box(22.17*s,7.43-i*5,.21,3.15,.073,P.door,3.84+j*.16);
    }
  }
  entry(d,12,12.1);
  ladder(d,4,12.41,.12,9.42);
  // Staggered joints on the roofing felt and separate, slightly
  // discoloured cap sheets. Clear the drum and the roof access hatch.
  for(let i=-8;i<=8;i++){
    const x=i*2.47;
    d.plate(x,0,.048,23.63,P.joint,9.04);
    for(let j=-2;j<2;j++) {
      const z=j*4.73+hash(i,34)*4.31;
      d.plate(x+1.22,z,2.43,.052,P.joint,9.04);
    }
  }
  for(const z of [-5.6,-1.46,2.68]) cooling(d,11.5,z,9.06);
  for(const x of [5.9,6.61,7.39]) {
    d.box(x,-1.44,.4,14,.39,P.steel,9.23);
    for(let j=0;j<9;j++) d.box(x,j*1.66-8.1,.48,.085,.47,P.galv,9.17);
  }
  d.box(3.95,8.33,2.03,2.26,.14,P.steel,9.04);
  d.box(3.95,8.33,1.88,2.1,.08,P.cream,9.18);
  for(const x of [-20,20]){
    d.pole(x,-10,.068,3.43,P.galv,9);
    d.pole(x,-10,.032,1.34,P.dark,12.4);
    d.bulb(x,-10,'red',.38,13.76);
  }

  // Pier lip, roof walk, service door and access ladder.
  d.put(drum,wall,34,3,-30,2.6,6,2.6);
  for(const y of [.36,5.66]) d.put(drum,P.old,34,y,-30,2.82,.29,2.82);
  for(const y of [6.24,6.85]) hoop(d,34,-30,y,3.31);
  d.put(drum,P.galv,34,5.93,-30,3.37,.14,3.37);
  for(let j=0;j<22;j++) {
    const a=j*tau/22;
    d.pole(34+3.31*Math.cos(a),-30+3.31*Math.sin(a),.032,.88,P.steel,6);
  }
  d.box(34,-27.44,1.35,.19,2.29,P.door);
  ladder(d,34,-26.58,.05,6);
  for(let i=0;i<4;i++) cooling(d,-50+i*7,-34,.046);
  d.plate(-39.5,-34,29,8,P.old,.043);
  for(const x of [-60,-50]){
    d.put(drum,P.tank,x,4,26,3.2,8,3.2);
    d.put(drum,P.galv,x,8,26,3.21,.18,3.21);
    d.cyl(x+.91,25.8,.56,.25,P.steel,8.09);
    ladder(d,x,29.53,.052,8.05);
    for(let j=0;j<5;j++) hoop(d,x,26,.26+j*1.91,3.2);
    for(const y of [8.61,9.11]) hoop(d,x,26,y,3.01,P.steel);
    for(let i=0;i<16;i++) d.pole(x+3.01*Math.cos(i*tau/16),26+3.01*Math.sin(i*tau/16),.035,1.06,P.galv,8.08);
  }
  for(const x of [40,54]){
    d.box(x,30,12,2.5,2.6,P.tank);
    for(let j=0;j<40;j++) d.box(x-5.87+j*.3,31.26,.087,.052,2.37,P.galv,.12);
    d.box(x-4,31.36,1.2,.1,2.17,P.door,.16);
    d.box(x+2.62,31.36,3.4,.11,1.24,P.dark,.88);
    for(let j=0;j<9;j++) d.box(x+2.62,31.43,3.4,.091,.051,P.steel,.91+.14*j);
  }
  d.road([[0,85],[0,38],[0,22],[12,19]],7.5,P.old,.054);
  d.road([[-75,52],[0,52],[59,52],[54,34]],6,P.tarmac,.058);
  d.plate(0,18,48,9,P.fresh,.059);
  for(let i=0;i<12;i++) d.line(-21+i,14,-16+i,20,.15,caution,.069);
  for(const side of sides) d.line(3.28*side,83,3.28*side,38,.115,chalk,.072);
}

export function checkpoint(d,gate){
  d.in(-14,gate+5,0,()=>{
    d.box(0,0,3.4,3.4,2.8,P.wall);
    d.box(0,0,4.5,4.5,.31,P.roofGreen,2.79);
    for(let j=0;j<4;j++) d.in(0,0,j*tau/4,()=>{
      d.box(0,1.74,2.72,.11,1.2,P.glass,1.29);
      for(const x of [-1.41,0,1.41]) d.box(x,1.82,.087,.12,1.32,P.white,1.24);
      d.box(0,1.85,3.04,.38,.091,P.cream,1.21);
    });
    d.box(1.8,-.73,.24,1,2.31,P.door);
    d.bulb(1.9,.36,'warm',.5,2.59);
  });
  for(const side of sides) {
    d.box(side*5,gate,.52,.56,2.56,P.render);
    d.box(side*5,gate,.66,.69,.13,P.cream,2.58);
    for(let i=0;i<5;i++){
      const z=gate+1.3+i*1.15;
      d.pole(side*3.43,z,.113,.91,P.plant);
      d.pole(side*3.43,z,.115,.18,P.dark,.45);
    }
    d.box(side*4.41,gate+3,.49,.73,1.08,P.red);
    d.box(side*4.41,gate+.77,.14,4.44,.14,P.white,.94);
    for(let j=0;j<4;j++) d.box(side*4.41,gate+.36-j*.49,.15,.24,.16,P.red,.93);
  }
  d.plate(0,gate+4,16,17,P.old,.076);
  d.line(-2.9,gate+11,2.9,gate+11,.46,chalk,.087);
  for(let j=0;j<9;j++) d.plate(-2.66+j*.66,gate+7.35,.37,2.44,chalk,.085);
}

const plank=new THREE.BoxGeometry(1,1,1).toNonIndexed();
const olive={...P.roofGreen,color:0x666e53}, canvas={...P.concrete,color:0x827e62};
function store(d,x,z,yaw,paintOf) {
  d.in(x,z,yaw,()=>{
    d.box(0,0,5.91,2.38,2.55,paintOf,.056);
    for(let i=0;i<18;i++){
      d.box(-2.79+i*.33,0,.144,2.46,2.36,paintOf,.15);
      d.plate(-2.79+i*.33,0,.151,2.23,P.joint,2.61);
    }
    for(const s of sides){
      for(const x of [-2.93,2.93]) d.box(x,s*1.17,.13,.13,2.6,P.dark,.055);
      d.box(2.98,s*.55,.082,1.08,2.42,olive,.12);
      for(const z of [.25,.86]) d.pole(3.07,s*z,.028,2.14,P.galv,.23);
      d.box(3.09,s*.48,.09,.49,.07,P.steel,.78);
    }
  });
}

function tracks(d,a,b,width,seed){
  const dx=b[0]-a[0], dz=b[1]-a[1], run=Math.hypot(dx,dz);
  d.in(a[0],a[1],Math.atan2(-dz,dx),()=>{
    d.plate(run*.5,0,run,width,P.earth,.049);
    for(const sign of sides){
      d.plate(run*.5,sign*1.13,run,.68,P.gravel,.055);
      for(let i=0;i<run-3;i+=3){
        const x=i+1.5, h=hash(x,seed+sign);
        d.plate(x,sign*(1+h*.24),2.4+h,.05+.3*h,h>.42?P.graded:P.old,.061,.026*(h-.51));
      }
    }
  });
}

export function camp(d,seed){
  // A service yard tucked against the back wall. Keep all the roads
  // outside the swept width of the moving carriers and walking loops.
  d.plate(-37,-125,105,38,P.gravel,.044);
  d.plate(69,-121,41,13,P.old,.051);
  tracks(d,[1,-119],[1,-30],5.9,seed);
  tracks(d,[-152,-113],[82,-113],5.1,seed+1);
  tracks(d,[0,160],[-12,93],6.4,seed+2);
  tracks(d,[-12,93],[-12,28],6.2,seed+3);
  tracks(d,[-12,72],[8,72],5.9,seed+4);
  d.plate(0,70,21,16,P.old,.054);
  d.plate(0,70,17,12,P.concrete,.057);
  for(const x of [-61,-49]){
    d.box(x,-125,6.1,3.21,.27,P.old,.057);
    d.box(x,-125,4.93,2.47,2.03,olive,.32);
    d.box(x+1.55,-125,1.29,2.53,1.19,P.dark,.91);
    for(let i=0;i<10;i++) d.box(x+1.55,-125,1.34,2.59,.044,olive,.93+i*.119);
    d.pole(x+.56,-125,.122,1.47,P.dark,2.03);
    d.cyl(x+.56,-125,.15,.59,P.steel,2.59);
    d.cyl(x+.56,-125,.13,.07,P.hot,3.51);
  }
  for(let i=0;i<4;i++){
    const x=-140+i*14;
    d.plate(x,-130,12.2,8.7,P.earth,.046);
    d.box(x,-130,10,6,2.4,olive);
    d.taper(x,-130,10.4,6.4,1.2,canvas,2.4,0,.9,0);
    for(const side of sides){
      for(let j=0;j<5;j++){
        const px=x-4.82+j*2.41;
        d.pole(px,-130+side*3.14,.048,2.61,P.dark);
        d.put(plank,P.roofGreen,px,1.3,-130+side*3.75,.03,2.82,.03,0,0,-side*.438);
      }
      for(const dx of [-3.4,3.4]) d.box(x+dx,-130+side*3.02,1.36,.06,.72,P.dark,1.21);
    }
    d.box(x,-126.93,1.55,.13,2.23,P.void,.046);
    d.box(x-.89,-126.7,.36,.62,2.2,canvas,.058);
    d.bulb(x,-126.5,'warm',.49,2.29);
  }
  for(let i=0;i<4;i++) store(d,-82+i*7,-138,Math.PI*.5,i===2 ? P.roofGrey : olive);
  for(let i=0;i<18;i++){
    d.box(55+i*1.15,-117.94,.94,.86,.46,P.graded,.048);
    d.box(55+i*1.15,-117.94,.97,.89,.06,olive,.5);
  }
}

export function siteRoads(d){
  tracks(d,[57,52],[78,52],5.1,17);
  tracks(d,[78,52],[78,-53],5.1,85);
  tracks(d,[78,-53],[-74,-53],5.1,54);
  tracks(d,[-74,-53],[-74,52],5.1,41);
  for(const x of [53,61,69]) store(d,x,-44,Math.PI*1.5,x===61 ? P.roofGrey:olive);
  for(let i=0;i<11;i++){
    const x=-59+i*2.66;
    d.plate(x,-42,2.2,4.2,P.old,.058);
    d.box(x,-42,1.7,3.65,.33,P.steel,.058);
    for(let j=0;j<6;j++) d.box(x,-43.37+j*.55,1.94,.11,.13,P.galv,.39);
  }
}

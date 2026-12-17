// A village green between the beach road and the harbour. Worn patches
// at the goals, faded lines and alternate strips of newly mown grass.
import {P,paint,hash} from './target-works.js';
import {lantern} from './bank-trail.js';

const chalk=paint(0xd8d6b6,P.lawn), timber=paint(0x857363,P.timber);
const turf=[0x78864e,0x727f4b,0x748249,0x6f7d49].map(c=>paint(c,P.lawn));
const net=paint(0xaba993,P.cable);
function goal(d,x) {
  const s=Math.sign(x), depth=1.71;
  for (const z of [-3.25,3.25]) {
    d.box(x,z,.116,.116,2.26,P.white,.065);
    d.box(x+s*depth,z,.082,.082,1.84,P.galv,.065);
    d.line(x,z,x+s*depth,z,.083,net,.103);
    d.box(x+s*depth*.5,z,depth,.062,.079,P.galv,1.874);
  }
  d.box(x,0,.121,6.61,.121,P.white,2.26);
  d.box(x+s*depth,0,.079,6.6,.079,P.galv,1.874);
  for (let j=-7;j<=7;j++) d.box(x+s*depth,.416*j,.015,.015,1.79,net,.092);
  for (let i=1;i<=4;i++) d.box(x+s*depth,0,.016,6.51,.016,net,.348*i);
  for (let i=0;i<5;i++) d.stain('rut',x-s*(i+1)*1.47,0,4.42,5.65,
    .21*hash(i,25),true,.085);
}

function teamShade(d,x) {
  d.in(x,21.6,0,()=>{
    d.box(0,0,8.7,2.06,.205,P.kerb,.07);
    for (const u of [-4,0,4]) {
      d.box(u,.88,.077,.077,2.08,P.steel,.27);
      d.box(u,0,.097,1.83,.093,P.steel,2.31);
      d.box(u,.19,.11,.46,.485,P.timber,.27);
    }
    d.box(0,.19,8.17,.45,.11,timber,.73);
    d.box(0,.43,8.13,.115,.37,P.cream,1.008);
    d.box(0,.06,8.69,2.02,.146,P.roofGrey,2.39);
  });
}

export function green(d) {
  d.in(56,-38,.912,()=>{
    d.claim(0,0,84,48,.64);
    d.box(0,0,84,48,.051,timber);
    for (let i=0;i<16;i++) d.plate((i-7.5)*5.25,0,5.25,48,turf[i%4],.059);
    const mark=(a,b,c,e)=>d.line(a,b,c,e,.164,chalk,.087);
    mark(0,-19.5,0,19.5);
    d.arc(0,0,7.16,0,Math.PI*2,.164,chalk,.087,32);
    d.spot(0,0,.21,chalk,.087);
    for (const s of [-1,1]) {
      mark(-38.3,19.5*s,38.3,19.5*s);
      mark(38.3*s,-19.5,38.3*s,19.5);
      for (const [x,v] of [[33,5.96],[25.8,12.12]]) {
        mark(x*s,-v,x*s,v);
        for (const k of [-1,1]) mark(x*s,v*k,38.3*s,v*k);
      }
      goal(d,38.3*s);
      d.spot(28*s,0,.18,chalk,.091);
      teamShade(d,9.7*s);
      for (const v of [-1,1]) {
        lantern(d,33*s,22.2*v,v===1?Math.PI:0,true);
        d.pole(38.3*s,19.5*v,.041,1.34,P.galv,.076);
        d.box(38.3*s,19.5*v,.492,.039,.27,P.orange,1.237);
      }
    }
    for (let i=0;i<34;i++) {
      const x=hash(i,1)*81-40.5,z=hash(i,83)*45-22.5;
      d.stain('rut',x,z,1.6+3.8*hash(i,8),.4+2.3*hash(i,7),.62*hash(i,9),true,.079);
    }
  });
  // A round paved meeting place at the head of the green.
  d.claim(98,-79,25,25,.35);
  d.spot(98,-79,12.15,P.old,.046);
  d.spot(98,-79,11.79,P.fresh,.056);
  d.spot(98,-79,8.56,P.kerb,.062);
  for (let j=0;j<10;j++) {
    const a=.2*Math.PI*j;
    d.line(98,-79,98+11.58*Math.cos(a),-79+11.58*Math.sin(a),.089,P.joint,.068);
    if (j%2) d.in(98,-79,a,()=>{
      d.box(0,10.37,2.43,.42,.39,timber,.07);
      d.box(0,10.54,2.45,.105,.46,P.timber,.46);
    });
  }
  d.spot(98,-79,1.33,P.brick,.081);
}

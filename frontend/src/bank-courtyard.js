// Domestic details shared by the cay cottages and the larger harbour.
// The island homes face local +Z. Rooms and roofs are part of the same
// solid batch as the veranda steps and shutters.
import {P,paint,hash} from './target-works.js';
import {cottage} from './scenic-props.js';

const aged = paint(0x795d45,P.timber);
const planks = paint(0xb29276,P.timber);
const zinc = paint(0x899595,P.galv);
const seaBlue = paint(0x546f73,P.door);
const terracotta = paint(0x975b3e,P.brick);
const chalk = paint(0xd1cab9,P.wall);
const lamp = paint(0xfff6d8,P.white);
const colours = [P.white,seaBlue,P.roofRed,P.green,P.cream,P.roofBlue];

export function porch(d,x,z,length,width,yaw,seed) {
  cottage(d,x,z,{length,width,yaw,seed});
  let door;
  d.claim(x,z,length,width,1.41,yaw);
  d.in(x,z,yaw,()=>{
    const l=length*.887, front=.27*width, edge=.449*width;
    const u=-l*.175, step=l*.283;
    d.box(u,edge+.26,step,.53,.135,P.old);
    d.box(u,edge+.136,step,.32,.134,P.kerb,.135);
    d.box(u,front+.102,l*.132,.087,.113,P.void,2.31);
    d.box(u+.041*l,front+.139,.068,.046,.21,P.galv,1.25);
    d.box(u,front+.405,.225,.17,.135,lamp,2.54);
    if (!(seed&1)) d.bulb(u,front+.47,'warm',.54,2.594);
    // Half-open hurricane shutters, gutter, wall brackets and downpipe.
    const trim = seed%3 ? seaBlue : aged;
    for (const s of [-1,1]) {
      const a = (s<0 ? -.38 : .31)*l;
      d.box(a+s*l*.084,front+.178,l*.052,.078,1.19,trim,1.32,s*.63);
      d.box(s*.449*l,front+.074,.093,.104,3.04,trim,.327);
      d.box(s*.481*l,front+.079,.087,.748,.106,zinc,3.21);
    }
    d.box(0,width*.343,length,.102,.147,zinc,3.25);
    d.pole(.448*l,front+.137,.068,3.09,zinc,.135);
    d.box(.448*l,front+.226,.166,.319,.162,P.old,.074);
    // A few terracotta herb pots, some shaded by the porch.
    const n=seed%3+1;
    for (let i=0;i<n;i++) {
      const px=(.047+.102*i)*l;
      d.pole(px,front+.53,.26,.34,terracotta,.325);
      d.pole(px,front+.53,.287,.072,P.brick,.609);
      d.taper(px,front+.53,.45,.46,.31+.22*hash(seed,i),P.lawn,.658,.31,.49,.67);
    }
    d.stain('rut',u,edge+1.47,step*1.08,2.72,0,true,.05);
    door=[d.where(u,edge),d.where(u,width*.5+1.67)];
  });
  return door;
}

// Open-sided shade over a shared table. Narrow seams and a rolled edge
// show which way the paired roof panels drain.
export function picnic(d,x,z,yaw,roof=P.roofGreen) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,5.3,4.2,.51);
    d.box(0,0,4.85,3.72,.095,P.fresh);
    for (const side of [-1,1]) {
      for (const a of [-1,1]) {
        d.box(a*2.17,1.53*side,.143,.143,2.42,aged,.09);
        d.box(a*2.17,1.53*side,.206,.204,.24,P.concrete,.08);
        d.box(a,side*.79,.18,.31,.406,aged,.09);
      }
      d.box(0,1.53*side,4.7,.17,.19,planks,2.44);
      d.box(0,.79*side,2.78,.38,.094,planks,.5);
      d.box(1.09*side,0,.148,.81,.734,aged,.09);
    }
    d.box(0,0,2.85,.913,.137,P.timber,.789);
    d.box(0,0,3.81,.15,.157,aged,2.44);
    d.box(0,0,1.48,.145,.102,P.white,2.339);
    d.bulb(0,0,'warm',.62,2.293);
    d.taper(0,0,5.2,4.07,.79,roof,2.609,0,.848,.04);
    d.box(0,0,4.56,.29,.123,zinc,3.34);
  });
}

export function laundry(d,x,z,yaw,seed=0) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,5.8,.95,.38);
    for (const s of [-1,1]) {
      d.box(s*2.84,0,.09,.11,2.28,aged);
      d.box(s*2.84,0,.14,.72,.093,planks,2.123);
      d.box(s*1.42,0,2.85,.026,.026,P.cable,2.051,.012*s);
    }
    for (let i=0;i<6;i++) {
      const px=i*.854-2.11;
      const length=.61+.64*hash(i,seed), w=.48+.27*hash(seed+5,i);
      d.box(px,0,w,.036,length,colours[(i+seed)%colours.length],2.062-length);
      d.box(px,-.018,w,.069,.092,chalk,1.979);
    }
  });
}

export function rainTank(d,x,z,radius=1.31) {
  const h = 1.1+.93*radius;
  d.in(x,z,0,()=>{
    d.claim(0,0,radius*2,radius*2,.58);
    d.cyl(0,0,radius+.16,.157,P.old);
    d.cyl(0,0,radius,h,P.tank,.15);
    for (let i=0;i<3;i++) d.cyl(0,0,radius+.025,.071,zinc,.21+(h-.21)*i/2);
    d.cyl(0,0,radius*.96,.132,P.galv,h+.147);
    d.cyl(0,0,.307,.129,P.roofDark,h+.259);
    d.pole(0,radius+.08,.061,h+.252,P.pipe,.074);
    d.box(0,radius-.19,.13,.661,.16,zinc,h+.264);
    d.box(0,radius+.22,.114,.43,.114,P.steel,.45);
    d.box(0,radius+.512,.79,.71,.102,P.concrete);
  });
}

export function store(d,x,z,l,w,yaw,roof) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,l,w,.53);
    d.box(0,0,l,w,.18,P.concrete);
    d.box(0,0,l-.16,w-.16,2.43,P.cream,.18);
    d.box(0,0,l+.22,w+.23,.13,zinc,2.587);
    d.taper(0,0,l+.34,w+.39,.53,roof,2.687,0,.974,.04);
    d.box(0,0,l+.24,.153,.078,zinc,3.198);
    d.box(0,w*.5,Math.min(2.46,l*.74),.183,2.04,seaBlue,.18);
    d.box(0,w*.5+.106,.063,.054,2.06,P.galv,.179);
    d.box(0,w*.5+.021,Math.min(2.7,l*.9),.31,.089,P.door,2.232);
    d.box(0,w*.5+.169,Math.min(2.53,l*.92),.591,.12,P.kerb);
    for (const side of [-1,1]) {
      d.box(side*(l*.5-.063),0,.104,w*.71,.42,P.glass,1.773);
      d.box(side*(l*.5-.039),0,.207,.097,.455,P.galv,1.761);
      d.box(side*(l*.5+.017),0,.34,w*.79,.08,zinc,2.2);
      d.box(side*(l*.5-.11),w*.5,.118,.135,2.48,aged,.18);
      if (l>5) {
        d.box(side*l*.341,w*.5-.075,l*.14,.126,.74,P.glass,1.13);
        d.box(side*l*.341,w*.5,l*.19,.214,.077,P.wall,1.059);
      }
    }
  });
}

export function racks(d,x,z,yaw) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,4.8,2.5,.51);
    for (const s of [-1,1]) {
      for (const i of [-1,1]) d.box(s*1.93,i*.76,.097,.105,1.52,P.timber);
      d.box(0,s*.76,4.34,.138,.091,planks,1.369);
    }
    d.box(0,0,4.24,1.67,.126,zinc,.62);
    for (let i=0;i<5;i++) d.box(.8*i-1.65,0,.726,1.48,.313,i%2?chalk:seaBlue,.746);
  });
}

const shoots = [0x859148,0x4f692f,0x647b38,0x465827,0x769243].map(c=>paint(c,P.lawn));

// Two planted troughs separated by a narrow sandy aisle. A shade frame
// straddles one end, leaving room to tend the beds from either side.
export function greens(d,x,z,yaw,seed) {
  d.in(x,z,yaw,()=>{
    d.claim(0,0,5.8,2.79,.32);
    d.plate(0,0,5.8,2.69,P.sandbag,.014);
    for (const s of [-1,1]) {
      const v=s*.82;
      d.box(0,v,5.49,.93,.389,aged);
      d.box(0,v,5.35,.831,.075,P.turned,.341);
      for (let j=0;j<7;j++) {
        const k=hash(seed,j+11*s), u=.76*(j-3);
        d.taper(u,v,.714,.731,.17+.27*k,shoots[(j+seed+s)%5],.386,k-.42,.61,.57);
        if (k>.47) d.taper(u+.16,v+.1,.369,.45,.179,P.lawn,.54,k,.57,.6);
      }
      for (const u of [-2.44,-.63]) d.box(u,1.19*s,.076,.092,1.63,aged,.31);
      d.box(-1.54,1.19*s,2.12,.096,.093,aged,1.87);
    }
    for (let i=0;i<3;i++) d.box(-2.4+.87*i,0,.39,2.63,.058,seed%2 ? P.sandbag : zinc,1.953);
  });
}

export function screen(d,x,z,yaw,seed) {
  d.in(x,z,yaw,()=>{
    const rail=seed%3===0 ? seaBlue : seed%3===1 ? aged : chalk;
    d.claim(0,0,8.39,.34,.33);
    d.box(0,0,8.41,.253,.193,P.old);
    for (let i=0;i<=4;i++) {
      const u=2.07*(i-2);
      d.box(u,0,.178,.173,1.27,rail,.159);
      d.box(u,0,.21,.206,.083,planks,1.43);
      if (i===4) break;
      d.box(u+1.035,0,1.97,.091,.109,rail,1.22);
      if (seed%2) d.box(u+1.035,0,1.97,.078,.099,planks,.73);
      else for (let j=1;j<=3;j++) d.box(u+.519*j,0,.102,.096,1.05,planks,.19);
    }
  });
}

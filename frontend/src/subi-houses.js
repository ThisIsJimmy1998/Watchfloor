// Repeated district architecture, with most of the relief carried by
// sunshades and roof plant. A pane or a painted grille needs only one
// front face. Keep all of the street elevations in the district draft.
import * as THREE from 'three';
import {P,hash} from './target-works.js';

const panel = new THREE.PlaneGeometry(1,1).toNonIndexed();
const plaster = [P.cream,P.wall,P.render,{...P.wall,color:0xb1b1a8},
  {...P.wall,color:0xc5b6a2},{...P.wall,color:0xd4cabe}];
const trim = [P.roofBlue,P.roofDark,P.brick,P.roofGreen,P.cream];
const pane = (d,x,y,z,width,height,finish) => d.put(panel,finish,x,y,z,width,height,1);

function porch(d, z, accent, seed) {
  const front = z+2.4;
  d.box(0,front+.49,5.72,1.76,.18,accent,2.97);
  d.box(0,front+.75,4.77,1.86,.17,P.kerb);
  pane(d,0,1.47,front+.034,4.41,2.51,P.dark);
  for (const s of [-1,1]) {
    pane(d,s*.58,1.42,front+.052,1.08,2.19,P.glass);
    pane(d,s*1.7,1.62,front+.052,.88,1.62,P.glass);
    pane(d,s*1.7,.574,front+.055,.88,.38,accent);
    d.box(s*2.39,front+1.14,.16,.16,2.91,P.galv,.136);
  }
  pane(d,0,2.69,front+.057,4.35,.17,P.kerb);
  d.bulb(0,front+.56,hash(seed,77)<.5?'warm':'cool',.76,2.88);
}

function endWall(d, w, floors, seed, accent) {
  const h = floors*3.3+.6;
  const depth = .057;
  const center = hash(seed,3) > .29;
  const spacing = Math.min(3.6,.23*w);
  // Slotted stairwell beside the end flats. A strip of vents or a
  // painted centre bay takes the place of a window on some elevations.
  d.box(0,.14,2.26,.39,h-.3,accent,.26);
  for (let i = 0; i < floors; i++) {
    const y = 2.02 + i*3.3;
    if (center) {
      pane(d,0,y,.36,1.44,1.82,P.glass);
      pane(d,0,y+.27,.385,1.48,.1,P.galv);
    } else {
      for (let j=0;j<4;j++) pane(d,0,y-.41+j*.27,.37,1.2,.12,P.dark);
    }
    for (const s of [-1,1]) {
      const x = s*spacing;
      pane(d,x,y,depth,2.19,1.55,P.glass);
      pane(d,x,y,depth+.019,.143,1.57,P.white);
      if (hash(seed+i,s) > .7) pane(d,x-.525,y+.29,depth+.04,.94,.85,P.door);
      d.box(x,.27,2.87,.67,.11,accent,y+.88);
    }
  }
  d.box(-w*.43,.07,.15,.24,h-.17,P.galv,.18);
}

export function residence(d,x,z,length,width,floors,{yaw=0,seed=1,hip=false,roof=P.roofFlat}={}) {
  const wall = plaster[Math.floor(hash(seed,47)*plaster.length)];
  const accent = trim[Math.floor(hash(seed,911)*trim.length)];
  d.in(x,z,yaw,() => {
    d.block(0,0,length,width,floors,{wall,roof,hip,seed});
    porch(d,width/2,accent,seed);
    for (const s of [-1,1]) d.in(s*length*.5,0,s*Math.PI/2,()=>
      endWall(d,width,floors,seed+s,accent));
    if (!hip) {
      const y = floors*3.3+.6;
      d.plate(-length*.3,0,4.46,3.72,accent,y+2.615);
      d.plate(length*.3,0,4.46,3.72,accent,y+2.615);
      // Flat rooftop collectors between the stairwell bulkheads.
      if (hash(seed,22) > .36) {
        const n = Math.floor(length*.43/4);
        for (let j=0;j<n;j++) for (const s of [-1,1]) {
          const u = (j-(n-1)*.5)*4;
          d.plate(u,2.15*s,3.84,3.96,P.roofDark,y+.68);
          d.plate(u,2.15*s,3.64,3.75,P.roofBlue,y+.704);
        }
      }
    }
  });
}

export function kiosk(d,x,z,seed) {
  const shade = seed%3 === 0 ? P.roofGreen : seed%3 === 1 ? P.roofRed : P.roofBlue;
  d.in(x,z,0,() => {
    d.shed(0,0,11,6,3.4,{wall:P.cream,roof:shade,seed});
    for (const s of [-1,1]) d.in(0,s*3,s>0?0:Math.PI,() => {
      pane(d,0,1.38,.034,1.69,2.42,P.door);
      pane(d,0,1.76,.048,1.32,1.34,P.glass);
      for (const side of [-1,1]) {
        pane(d,side*3.06,1.81,.034,3.03,1.44,P.glass);
        pane(d,side*3.06,1.81,.052,.14,1.51,P.cream);
      }
      d.box(0,.46,10.83,1.08,.15,shade,2.87);
      d.bulb(.75,.55,'warm',.74,2.82);
    });
    for (const s of [-1,1]) d.in(s*5.5,0,s*Math.PI/2,() => {
      pane(d,0,1.83,.051,3.08,1.43,P.glass);
      pane(d,0,1.83,.071,.143,1.46,P.cream);
    });
  });
}

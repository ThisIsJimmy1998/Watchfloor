// Small offices and walk-up accommodation behind the apron. The existing
// shells determine the occupied footprint, window spacing and roof slope.
// All of the trim goes in the same mesh and follows the same street lamps.
import * as THREE from 'three';
import {P, hash} from './target-works.js';
import {tone} from './target-core.js';
import {toField} from './blue-bases.js';

const sheet = new THREE.PlaneGeometry().toNonIndexed();
const sides = [-1, 1];
const ivory = tone(0xdddcd0, P.wall.sar, P.wall.ir);
const aluminium = tone(0xb3b5af, P.galv.sar, P.galv.ir);
const shutter = tone(0x687068, P.steel.sar, P.steel.ir);
const accent = [0x4d665c, 0x76544a, 0x5b6164, 0x84755b].map(c => tone(c, P.wall.sar, P.wall.ir));

// Two whorls of bent, lance-shaped leaves in the planter beside
// each entrance. Back faces are visible between neighbouring leaves.
function rosette() {
  const leaves = [], tri = (a,b,c) => leaves.push(...a,...b,...c,...c,...b,...a);
  for (let i=0; i<17; i++) {
    const phi = 2.39996*i, u = Math.cos(phi), v = Math.sin(phi);
    const span = .19+.36*i/16, h = (.79-.31*i/16)*(.9+.31*hash(i,9));
    const base = [.081*u,0,.081*v], tip = [span*u,h*(1.01-.52*i/16),span*v];
    const a = [.62*span*u-.064*v,.81*h,.62*span*v+.064*u];
    const b = [.61*span*u+.059*v,.86*h,.61*span*v-.059*u];
    tri(base,a,b);
    tri(a,tip,b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));
  g.computeVertexNormals();
  return g;
}
const foliage = rosette();
const green = tone(0x506d32,P.lawn.sar,P.lawn.ir);
const teak = tone(0x815e43,P.wall.sar,P.wall.ir);
function entranceCourt(d,length,width,seed,trim) {
  const side = hash(seed,27)<.5 ? 1 : -1;
  const path = (x,z,l,w) => d.box(x,z,l,w,.081,P.kerb);
  for (const s of sides) {
    // Walk from the steps along the facade and around the end.
    const end = length*.5+1.97, span = end+.72-3.22;
    (d.officeEnds ??= []).push({top:d.where(s*end,-width), bottom:d.where(s*end,4.15), side:s});
    path(s*(3.22+.5*span),3.22,span,1.86);
    path(s*end,1.145-width*.5,1.44,width+2.29);
    const n = Math.ceil(span/2.82);
    for (let j=1; j<n; j++) d.plate(s*(3.22+j*span/n),3.22,.033,1.86,P.joint,.087);
    for (let j=1; j<width/3; j++) d.plate(s*end,2.29-3*j,1.44,.034,P.joint,.087);
    d.plate(s*(3.22+.5*span),4.08,span,.086,ivory,.087);
    const size = .81+.19*hash(seed,s*13);
    d.box(s*4.11,1.53,.97,.94,.52,trim);
    d.box(s*4.11,1.53,1.045,1.016,.123,ivory,.496);
    d.plate(s*4.11,1.53,.889,.869,P.dark,.623);
    d.put(foliage,green,s*4.11,.616,1.53,size,size,size,seed+s);
  }
  // Some front walks are occupied. Keep to the outside of the bench,
  // and turn toward the stairs before reaching the corner of the block.
  const origin = d.where(0,3.22);
  const route = Math.floor(169000+hash(seed,origin[0]*3+origin[1])*90000);
  if (hash(route,40) < .57) {
    const edge = side * (.5*length+1.97);
    (d.officePaths ??= []).push({route, points:[
      d.where(edge,-width+1.54),d.where(edge,3.22),d.where(side*3.72,3.22)
    ]});
  }
  // A small seat at the sheltered edge of the walkway.
  d.in(side*6.86,1.34,0,()=>{
    for (const s of sides) {
      d.box(.91*s,0,.123,.518,.442,P.dark);
      d.box(.91*s,-.263,.08,.078,.55,P.steel,.393);
    }
    for (let i=0; i<4; i++) d.box(0,.19-i*.125,2.43,.11,.071,teak,.435);
    for (let i=0; i<3; i++) d.box(0,-.211,2.43,.062,.104,teak,.579+.132*i);
  });
}

// A broad paved route from the steps to a car park or the small
// parade lawn. Cream edging and split-leaf beds frame its open centre.
function approach(d,end,trim,seed) {
  const start = 4.17, span = end-start;
  const middle = .5*(start+end), n = Math.ceil(span/2.8);
  d.box(0,middle,3.74,span,.083,P.kerb);
  d.plate(0,middle,.032,span,P.joint,.091);
  for (let j=1; j<n; j++) d.plate(0,start+j*span/n,3.64,.036,P.joint,.091);
  for (const side of sides) {
    d.box(side*1.92,middle,.13,span,.135,ivory);
    for (const z of [start+2.54,end-2.34]) {
      const x=side*2.83;
      d.box(x,z,1.44,3.18,.455,P.concrete);
      d.box(x,z,1.57,3.32,.121,trim,.428);
      d.plate(x,z,1.28,3.05,P.earth,.56);
      for (const i of [-1,0,1]) {
        const factor=.87+.33*hash(seed+side*12,Math.round(z*3)+i);
        d.put(foliage,green,x,.542,z+i*.966,factor,factor,factor,seed+i);
      }
    }
  }
}

// Pair aligned side walks across the gardens between successive rows.
// Wait for the streets to be laid out before claiming the path so that
// it can butt up against both kerbs instead of breaking a street in two.
export function connectOffices(d) {
  const ends = d.officeEnds ?? [], maxGap = 51;
  for (const {top:[u,v], bottom:[x,z],side} of ends) {
    const span=Math.hypot(x-u,z-v), a=(x-u)/span, b=(z-v)/span;
    let length=maxGap;
    for (const other of ends) {
      if (other.side !== side) continue;
      const dx=other.top[0]-x, dz=other.top[1]-z;
      const along=dx*a + dz*b;
      if (along>2 && along<length && Math.abs(dx*b-dz*a)<.01) length=along;
    }
    if (length===maxGap) continue;
    d.in(x,z,Math.atan2(a,b),()=>{
      d.claim(0,length*.5,1.44,length,.18);
      // The crossing street is a little higher than the footway.
      d.box(0,length*.5,1.44,length+.048,.068,P.kerb);
      const n=Math.ceil(length/2.72);
      for(let j=1; j<n; j++) d.plate(0,j*length/n,1.44,.038,P.joint,.075);
    });
  }
  delete d.officeEnds;
}

// Cover a small doorway with an aluminium canopy, inset transom,
// door closers, cast thresholds and a glass-fronted notice board.
function vestibule(d, trim, face) {
  d.box(0, 3.04, 5.8, 1.42, .16, P.concrete);
  d.box(0, 3.96, 4.33, .42, .105, P.kerb);
  d.box(0, 2.36, 2.81, .32, 2.79, P.dark, .16);
  face(0, 2.548, 2.57, .29, 2.53, P.glass);
  face(0, 2.576, 2.62, 2.36, .09, aluminium);
  face(0, 2.576, 2.62, .28, .13, aluminium);
  face(0, 2.571, 2.58, 1.04, .095, ivory);
  d.box(0, 2.59, .111, .074, 2.04, aluminium, .33);
  for (const side of sides) {
    d.box(1.28 * side, 2.55, .073, .18, 2.52, aluminium, .3);
    d.box(.198 * side, 2.646, .04, .058, .4, P.steel, 1.048);
    for (const y of [1.07,1.42]) d.box(.198 * side, 2.59, .051, .111, .047, P.dark, y);
    d.box(2.39 * side, 3.49, .22, .22, 2.9, ivory, .16);
    d.box(2.39 * side, 3.49, .39, .39, .43, trim, .16);
    d.box(2.39 * side, 3.19, .138, 1.7, .13, P.roofDark, 2.94);
  }
  d.box(0, 3.27, 6.5, 2.18, .194, ivory, 3.055);
  d.box(0, 4.32, 6.56, .141, .3, trim, 2.998);
  d.box(0, 4.42, 6.5, .066, .069, aluminium, 3.19);
  for (let i=-4; i<=4; i++) d.box(i*.714, 3.32, .041, 2.192, .054, aluminium, 3.224);
  d.box(0, 3.52, 1.58, .18, .06, P.white, 2.972);
  (d.officeLamps ??= []).push([d.where(0,3.52), d.where(0,5.25)]);
  d.box(-1.991, 2.446, .834, .105, 1.033, trim, 1.037);
  face(-1.991, 2.515, .745, 1.08, .936, P.kerb);
  for (let k = 0; k < 3; k++) {
    face(-2.193 + .213 * k, 2.532, .172, 1.59 + .058 * hash(k), .246, ivory);
    face(-2.184 + .213 * k, 2.532, .178, 1.238 + .043 * hash(k+11), .25, P.cream);
  }
}

// A soft light on the landing makes the doorway visible from outside
// the covered porch. The hotspot itself remains under the projecting roof.
export function officeLights(d, F, lights) {
  for (const [bulb, landing] of d.officeLamps ?? []) {
    const [x,z] = toField(F,bulb), [a,b] = toField(F,landing);
    lights.pulses.push([lights.lamps.length / 7, 0, 3]);
    lights.lamp(x,z,'flood',.51,2.661);
    lights.spills.push([a,b,8,10,Math.atan2(x-a,b-z),.59,.67]);
  }
}

// A stairwell at either gable. Narrow louvres alternate with glazed
// landings. Projecting blades give the tower a depth of its own in sun.
function stairwell(d, floors, h, trim, face, variant) {
  const axis = variant ? -.99 : .83;
  d.box(axis, .136, 3.96, .51, h-.16, P.render, .16);
  d.box(axis, .318, 4.21, .98, .16, ivory, h-.1);
  for (const s of sides) d.box(axis+s*1.68, .51, .208, .47, h-.26, ivory, .16);
  for (let j = 0; j < floors; j++) {
    const y = .53 + j*3.3;
    face(axis, .423, 3.15, y, 2.58, P.glass);
    face(axis, .472, 3.2, y+.93, .092, aluminium);
    face(axis, .455, .079, y, 2.58, aluminium);
    d.box(axis,.586, 3.45, .86, .173, trim, y+2.59);
    for (let i=0; i<5; i++) {
      const v=y+1.21+.282*i;
      d.put(sheet,P.kerb,axis,v,.51,3.18,.21,1,0,0,-.71);
      d.put(sheet,shutter,axis,v,.51,3.18,.21,1,0,0,Math.PI-.71);
    }
  }
  const vent = variant ? 3.96 : -3.96;
  face(vent,.034,1.92, .37, 1.39, P.dark);
  for (let i=0; i<8; i++) face(vent,.068,1.89,.43+.164*i,.096,shutter);
  d.box(vent,.165, 2.14,.48,.107, trim,1.795);
}

export function office(d, x, z, length, width, floors, options={}) {
  const {seed=1, yaw=0, hip=false} = options;
  d.block(x, z, length, width, floors, options);
  const h=floors*3.3+.6, trim=accent[Math.floor(hash(seed,241)*accent.length)];
  const bays=Math.max(2, Math.round((length-3)/4.3)), pitch=(length-3)/bays;
  const face = (u,v,w,y,t,c) => d.put(sheet,c,u,y+.5*t,v,w,t,1);
  d.in(x,z,yaw,()=>{
    d.in(0,width*.5,0,()=>{
      vestibule(d,trim,face);
      entranceCourt(d,length,width,seed,trim);
      if (options.walkTo) approach(d,options.walkTo,trim,seed);
    });
    for (const s of sides) {
      d.in(.5*length*s,0,.5*Math.PI*s,()=>stairwell(d,floors,h,trim,face,s<0));
      if (!hip) d.in(.3*length*s,0,0,()=>{
        d.box(0,0,4.31,3.62,.168,P.galv,h+2.58);
        face(0,1.738,2.76,h+.53,1.57,P.dark);
        for (let j=0;j<7;j++) face(0,1.795,2.73,h+.618+.211*j,.125,shutter);
      });
      // Both long elevations use a local +Z facing the street. Thin
      // strips sit just in front of the core's existing panes and sills.
      d.in(0,.5*width*s,s===1?0:Math.PI,()=>{
        d.box(0,.152,length+.34,.566,.18,trim,h-.231);
        d.box(0,.493,length+.16,.201,.143,aluminium,h-.199);
        for (const end of sides) {
          const edge = end * (.5*length-.62);
          d.box(edge,.135,.163,.232,h-.12,aluminium);
          d.box(edge,.18,.221,.28,.476,trim);
        }
        for (let f=0;f<floors;f++) {
          const y=1.3+3.3*f;
          d.box(0,.397,length-.59,.93,.126,ivory,y+1.678);
          face(0,.878,length-.65,y+1.656,.095,trim);
          for (let i=0;i<bays;i++) {
            const bx=(i+.5-.5*bays)*pitch;
            const u=hash(i+f*73,seed+13*s);
            face(bx,.125,pitch*.787,y+1.126,.066,aluminium);
            if (u<.46) {
              const len=.2+.68*u;
              face(bx+.19*pitch,.104,pitch*.347,y+1.545-len,len,P.kerb);
            }
          }
        }
        // Shade alternate groups of rooms. Leave the original vertical
        // service chase and the central porch unobstructed.
        const skip = hash(seed,11) < .51 ? 3 : 4;
        for(let j=1;j<bays;j+=skip) {
          const u=(j-.5*bays)*pitch;
          if (Math.abs(u+.21*length*s)<1.19 || (s>0 && Math.abs(u)<3.52)) continue;
          d.box(u,.314,.195,.773,h-.86,ivory,.619);
          face(u,.728,.152,.73,h-1.19,trim);
        }
      });
    }
  });
  return d;
}

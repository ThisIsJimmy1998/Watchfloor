// Red air-defence and counterspace sites for the shore camera. Each builder
// bakes its fixed parts into the waterfront batch and adds the parts that
// move as separate meshes, posed from the watch clock alone so a seek
// restores them. One scene unit is about 6.5 m, the scale of the yard
// trucks. Vehicle proportions follow published figures: an HQ-9 launcher
// rides a Taian TA5380 8x8 about 11 m long and 3 m wide and raises four
// 7 m canisters at the rear; its radars ride the same chassis and a 6x6
// about 9.4 m long and 2.6 m wide. The placements in the watch are notional.
import * as THREE from 'three';
import {apron, utilityStation, yardLamp} from './industrial-structures.js';
import {axle, localFrame, yardVehicle} from './yard-vehicles.js';

const tau=2*Math.PI, both=[-1,1];
const olive=0x697658, moss=0x4c5946, band=0x333e36, cap=0xb3aa88;
const sand=0xa89c70, joint=0x303b40, steel=0x657376, zinc=0x98a4a2, iron=0x39454a;
const concrete=0xbcb5a3, render=0x989487, shell=0xebeae2, gore=0xcdd3d0, dark=0x10171c;
const rubber=0x202528, chrome=0xb4bcba, pane=0x1b3340, amber=0xee9b26, brake=0xb23a2a;
const hatch=0x58643f, cooler=0x6c7758;
const vector=p=>new THREE.Vector3(...p);
const ease=f=>{f=Math.min(1,Math.max(0,f));return f*f*(3-2*f);};

// Where a point of a vehicle placed at (x,z) and turned by yaw sits in the scene.
function seat(x,z,yaw,[u,h,v]){
  const c=Math.cos(yaw), s=Math.sin(yaw);
  return [x+c*u+s*v,apron+h,z+c*v-s*u];
}

// ---- Camouflage. The vehicles wear a pixellated pattern of field green,
// dark green, sand and black-green. It is laid as square cells of vertex
// colour, so a flat panel is a few quads and no texture is needed. The
// pattern is a pure function of the seed and the cell, so it never changes.
const tones=[olive,0x47533a,0x978f68,0x2e362b], cell=.04;
function hash(a,b,c){
  let h=Math.imul(a|0,0x27d4eb2d)^Math.imul(b|0,0x165667b1)^Math.imul(c|0,0x9e3779b1);
  h=Math.imul(h^h>>>15,0x85ebca6b);
  h=Math.imul(h^h>>>13,0xc2b2ae35);
  return ((h^h>>>16)>>>0)/4294967296;
}
function lump(seed,u,v){
  const i=Math.floor(u), j=Math.floor(v), f=u-i, g=v-j;
  const a=hash(seed,i,j), b=hash(seed,i+1,j);
  return (a+(b-a)*f)*(1-g)+(hash(seed,i,j+1)*(1-f)+hash(seed,i+1,j+1)*f)*g;
}
// Blotches about a metre across with ragged, stepped edges.
function tone(seed,i,j){
  const a=lump(seed,i/4.2,j/4.2)+.14*(hash(seed+5,i,j)-.5);
  const b=lump(seed+11,i/3.3,j/3.3)+.14*(hash(seed+9,i,j)-.5);
  return a>.62 ? 1 : b>.68 ? 2 : a<.29 ? 3 : 0;
}
const camoSeed=(x,z)=>Math.round(37*x+91*z)*16;

// One flat panel from `origin`, A along `along` and B along `up`, seen from
// the side that `along` x `up` points to. Cells of one tone in a row merge
// into a run, and equal runs in successive rows merge into one quad.
// Cells are counted from the frame's origin, so panels in one plane match.
function camoFace(face,seed,origin,along,up,A,B){
  const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const na=Math.max(1,Math.round(A/cell)), nb=Math.max(1,Math.round(B/cell));
  const i0=Math.round(dot(origin,along)/cell), j0=Math.round(dot(origin,up)/cell);
  const at=(a,b)=>origin.map((o,k)=>o+along[k]*A*a/na+up[k]*B*b/nb);
  const wide=A>=B, rows=wide ? nb : na, run=wide ? na : nb;
  const pick=(k,r)=>wide ? tone(seed,i0+k,j0+r) : tone(seed,i0+r,j0+k);
  let growing=new Map();
  for(let r=0;r<=rows;r++){
    const next=new Map();
    for(let k=1,start=0,now=r<rows ? pick(0,r) : -1;r<rows && k<=run;k++){
      const after=k<run ? pick(k,r) : -1;
      if(after===now)continue;
      const key=(start*256+k)*4+now;
      next.set(key,growing.has(key) ? growing.get(key) : r);
      start=k;
      now=after;
    }
    for(const [key,first] of growing){
      if(next.has(key))continue;
      const start=key>>10, k=key>>2&255;
      if(wide)face(tones[key&3],at(start,first),at(k,first),at(k,r),at(start,r));
      else face(tones[key&3],at(first,start),at(r,start),at(r,k),at(first,k));
    }
    growing=next;
  }
}

// A box in the pattern, without its underside. `skip` names more faces to
// leave out: E and W across the width, N and S along the length, T on top.
function camoBox(face,seed,x,y,z,w,h,d,skip=''){
  const l=x-w/2, r=x+w/2, b=y-h/2, t=y+h/2, s=z-d/2, n=z+d/2;
  if(!skip.includes('E'))camoFace(face,seed+1,[r,b,n],[0,0,-1],[0,1,0],d,h);
  if(!skip.includes('W'))camoFace(face,seed+2,[l,b,s],[0,0,1],[0,1,0],d,h);
  if(!skip.includes('N'))camoFace(face,seed+3,[l,b,n],[1,0,0],[0,1,0],w,h);
  if(!skip.includes('S'))camoFace(face,seed+4,[r,b,s],[-1,0,0],[0,1,0],w,h);
  if(!skip.includes('T'))camoFace(face,seed+5,[l,t,n],[1,0,0],[0,0,-1],w,d);
}

// An upright tube in the pattern, open at both ends. Facets that face
// `inward` are hidden by the neighbouring tubes and are left plain.
function camoTube(face,seed,x,z,y0,y1,r,inward,n=10){
  const rows=Math.max(1,Math.round((y1-y0)/cell));
  for(let k=0;k<n;k++){
    const a=tau*k/n, c=tau*(k+1)/n, m=(a+c)/2;
    const p=[x+r*Math.sin(a),z+r*Math.cos(a)], q=[x+r*Math.sin(c),z+r*Math.cos(c)];
    const plain=Math.sin(m)*inward[0]+Math.cos(m)*inward[1]>.55*Math.hypot(...inward);
    for(let j=1,start=0,now=tone(seed,k,0);j<=rows;j++){
      const next=j<rows && !plain ? tone(seed,k,j) : j<rows ? now : -1;
      if(next===now)continue;
      const low=y0+(y1-y0)*start/rows, high=y0+(y1-y0)*j/rows;
      face(plain ? moss : tones[now],[p[0],low,p[1]],[q[0],low,q[1]],[q[0],high,q[1]],[p[0],high,p[1]]);
      start=j;
      now=next;
    }
  }
}

// A wall between four corners with panes let into it. Each pane is a span
// along the foot of the wall and a span up it, both as fractions.
function glazed(face,paint,[p,q,r,s],panes){
  const at=(u,t)=>p.map((_,k)=>(p[k]+(q[k]-p[k])*u)*(1-t)+(s[k]+(r[k]-s[k])*u)*t);
  const quad=(color,u0,u1,t0,t1)=>face(color,at(u0,t0),at(u1,t0),at(u1,t1),at(u0,t1));
  let edge=0;
  for(const [u0,u1,t0,t1] of panes){
    quad(paint,edge,u0,0,1);
    quad(paint,u0,u1,0,t0);
    quad(pane,u0,u1,t0,t1);
    quad(paint,u0,u1,t1,1);
    edge=u1;
  }
  quad(paint,edge,1,0,1);
}

// Flat-fronted crew cab. The body is cut away over the front wheel, the
// glasshouse tapers to the roof behind a raked two-pane windscreen, and
// the doors carry mirrors, steps and handles. `grille` adds the radiator
// of a truck with its engine under the cab.
function crewCab(v,seed,{nose,half,length,floor,chin,arch,sill,roof,rake,grille}){
  const front=nose-.014, back=nose-length, top=roof-.018, inset=.014;
  camoBox(v.face,seed,0,(floor+sill)/2,(front+back)/2,2*half,sill-floor,front-back,'ST');
  camoBox(v.face,seed,0,(chin+floor)/2,(front+arch)/2,2*half,floor-chin,front-arch,'ST');
  const A=[half,sill,front], B=[half,sill,back], C=[-half,sill,back], D=[-half,sill,front];
  const a=[half-inset,top,front-rake], b=[half-inset,top,back];
  const c=[-half+inset,top,back], d=[-half+inset,top,front-rake];
  glazed(v.face,olive,[D,A,a,d],[[.05,.485,.14,.9],[.515,.95,.14,.9]]);
  glazed(v.face,olive,[A,B,b,a],[[.1,.52,.14,.88],[.63,.87,.22,.88]]);
  glazed(v.face,olive,[C,D,d,c],[[.13,.37,.22,.88],[.48,.9,.14,.88]]);
  glazed(v.face,olive,[B,C,c,b],[]);
  const deep=front-rake+.016-back;
  camoBox(v.face,seed+7,0,roof-.009,back+deep/2,2*(half-inset)+.014,.018,deep);
  // Roof hatch, clearance lamps and a whip aerial.
  v.rod(moss,[half*.42,roof,back+deep*.45],[half*.42,roof+.007,back+deep*.45],.048,.048,10);
  v.box(band,half*.42,roof+.01,back+deep*.45,.05,.006,.012);
  for(const s of both)v.box(amber,s*half*.62,roof+.005,front-rake,.022,.01,.012);
  v.rod(zinc,[-half+.03,roof,back+.03],[-half+.03,roof+.27,back+.03],.004,.002,4);
  // Bumper, lamps in their guards, registration plate and towing eyes. The
  // lamps are unlit: an emplaced battery shows no lights after dark.
  v.box(joint,0,chin-.012,nose-.014,2*half+.012,.058,.03);
  v.box(0xd8d4c0,0,chin-.012,nose+.002,.07,.022,.003);
  for(const s of both){
    v.box(joint,s*half*.74,chin+.047,front+.002,.074,.05,.006);
    v.box(0xd5d2bd,s*half*.78,chin+.047,front+.005,.04,.032,.006);
    v.box(amber,s*half*.6,chin+.047,front+.005,.014,.024,.006);
    v.box(steel,s*half*.4,chin-.014,nose+.005,.018,.03,.012);
    // Door seams, handle, two steps and the mirror on its arm.
    for(const z of [back+.05,back+length*.66])
      v.box(band,s*(half+.001),(floor+sill)/2,z,.003,sill-floor-.012,.004);
    v.box(steel,s*(half+.003),sill-.028,back+.085,.004,.008,.03);
    for(const y of [chin-.075,chin-.03])v.box(joint,s*(half-.02),y,arch+.07,.03,.008,.09);
    v.box(joint,s*(half+.022),sill+.07,front-rake-.02,.05,.006,.006);
    v.box(rubber,s*(half+.046),sill+.06,front-rake-.02,.008,.07,.032);
  }
  if(grille){
    v.box(joint,0,(floor+sill)/2-.004,front+.002,half*1.1,sill-floor-.05,.006);
    for(let i=0;i<5;i++)v.box(steel,0,floor+.04+i*.022,front+.006,half*1.02,.006,.004);
  }else{
    v.box(joint,0,sill-.05,front+.002,half*.8,.05,.005);
    for(let i=0;i<3;i++)v.box(moss,0,sill-.066+i*.016,front+.005,half*.74,.006,.004);
  }
}

// Mud flaps behind a group of wheels.
function flaps(v,z,reach){
  for(const s of both)v.box(rubber,s*(reach-.036),.105,z,.07,.13,.006);
}

// Hydraulic stabilisers on outriggers, lowered on to round pads.
function jacks(v,stations,reach){
  for(const z of stations)for(const s of both){
    v.box(joint,s*(reach-.05),.165,z,.1,.04,.05);
    v.rod(moss,[s*reach,.1,z],[s*reach,.25,z],.021,.021,6);
    v.rod(chrome,[s*reach,.018,z],[s*reach,.1,z],.011,.011,4);
    v.rod(joint,[s*reach,.002,z],[s*reach,.02,z],.045,.038,6);
  }
}

// Taian TA5380 8x8: the cab ahead of the first axle, the engine behind it
// under a louvred cover, four axles in two pairs and a flat load deck that
// runs aft to `end`. A fuel tank and a locker hang between the pairs.
function heavyCarrier(v,seed,end=-.845){
  const nose=.845, half=.231;
  v.shade(0,(nose+end)/2,.39,(nose-end)*.75,.84);
  for(const z of [nose-.36,nose-.64,-nose+.58,-nose+.3]){
    axle(v,z,half+.001,.1,.072,moss);
    v.rod(joint,[-.15,.1,z],[.15,.1,z],.03,.03,6);
  }
  v.box(joint,0,.15,(nose-.1+end)/2,.26,.09,nose-.1-end);
  camoBox(v.face,seed+20,0,.218,(end+.3)/2,2*half,.03,.3-end,'N');
  crewCab(v,seed,{nose,half:.23,length:.34,floor:.215,chin:.14,arch:.6,sill:.36,roof:.505,rake:.05});
  // Engine cover: fan grille, silencer and two air cleaners on top, louvres on the flanks.
  camoBox(v.face,seed+30,0,.352,.4,.44,.237,.18,'NS');
  v.box(joint,0,.472,.415,.24,.006,.11);
  for(let i=-2;i<=2;i++)v.box(moss,0,.477,.415+i*.02,.23,.005,.008);
  v.rod(0x4d4a3f,[-.19,.492,.335],[.03,.492,.335],.021,.021,8);
  v.rod(joint,[.03,.492,.335],[.075,.55,.335],.011,.011,6);
  for(const u of [.14,.19]){
    v.rod(moss,[u,.47,.345],[u,.515,.345],.021,.021,8);
    v.rod(joint,[u,.515,.345],[u,.522,.345],.025,.025,8);
  }
  for(const s of both){
    for(let k=0;k<4;k++)v.box(band,s*.2215,.31+k*.03,.4,.004,.012,.12);
    v.box(brake,s*.19,.17,end-.001,.04,.026,.006);
    v.box(amber,s*.145,.17,end-.001,.022,.026,.006);
  }
  flaps(v,.094,half);
  flaps(v,-nose+.3-.112,half);
  v.rod(0x59634a,[-.183,.125,-.15],[-.183,.125,.02],.05,.05,10);
  for(const z of [-.11,-.02])v.rod(band,[-.183,.125,z],[-.183,.125,z+.012],.052,.052,10);
  camoBox(v.face,seed+40,.183,.14,-.07,.092,.11,.16,'WT');
  v.box(band,.2305,.14,-.07,.003,.09,.004);
  v.box(joint,0,.17,end+.008,.44,.05,.016);
  v.box(joint,0,.1,end+.016,.42,.02,.02);
  return end;
}

// Licence-built 6x6 with its engine under the cab, as carries the battery's
// acquisition radar: narrower than the 8x8, on smaller wheels.
function mediumCarrier(v,seed){
  const nose=.72, half=.2, end=-nose;
  v.shade(0,0,.34,nose*1.5,.84);
  for(const z of [.5,-.22,-.44]){
    axle(v,z,half+.001,.088,.062,moss);
    v.rod(joint,[-.13,.088,z],[.13,.088,z],.026,.026,6);
  }
  v.box(joint,0,.14,-.05,.22,.08,1.3);
  camoBox(v.face,seed+20,0,.2,-.16,2*half,.026,1.12,'N');
  crewCab(v,seed,{nose,half,length:.3,floor:.19,chin:.11,arch:.6,sill:.33,roof:.47,rake:.028,grille:true});
  // Upright exhaust and air cleaner in the gap behind the cab.
  v.rod(0x4d4a3f,[.15,.213,.39],[.15,.43,.39],.018,.018,8);
  v.rod(joint,[.15,.43,.39],[.15,.52,.39],.009,.009,6);
  v.rod(moss,[-.14,.213,.39],[-.14,.33,.39],.022,.022,8);
  flaps(v,.5-.1,half);
  flaps(v,-.44-.1,half);
  v.rod(0x59634a,[-.155,.115,.06],[-.155,.115,.3],.046,.046,10);
  for(const z of [.1,.25])v.rod(band,[-.155,.115,z],[-.155,.115,z+.012],.048,.048,10);
  camoBox(v.face,seed+40,.155,.125,.19,.086,.1,.2,'WT');
  for(const s of both){
    v.box(brake,s*.16,.15,end-.001,.036,.024,.006);
    v.box(amber,s*.12,.15,end-.001,.02,.024,.006);
  }
  v.box(joint,0,.15,end+.008,.38,.046,.016);
  return end;
}

// Four ribbed canisters, two by two, clamped in three yokes on a strongback.
// The origin is the hinge at the tail of the deck. Built erected, standing
// on the ground behind the hinge. Turning the mesh a quarter turn about X
// lays it along the deck. The two erecting rams are part of the mesh and
// pass through the deck, so the length that shows shortens as the pack
// comes down, as a ram does when it retracts.
function launchPack(batch,finish){
  const b=batch(), r=.069, length=1.08, drop=.262;
  const rows=[-(.035+r),-(.043+3*r)];
  rows.forEach((z,k)=>{
    for(const s of both){
      const x=s*(r+.004);
      camoTube(b.face,900+31*k+7*s,x,z,.02-drop,length-drop,r,[-s,k ? 1 : -1]);
      for(const y of [.012,.27,.53,.79,1.06])
        b.rod(band,[x,y-drop,z],[x,y-drop+.018,z],r+.006,r+.006,10);
      b.rod(cap,[x,length-drop-.002,z],[x,length-drop+.008,z],r*.88,r*.82,10);
    }
  });
  const middle=(rows[0]+rows[1])/2, deep=rows[0]-rows[1]+2*r+.016;
  for(const y of [-.13,.3,.66]){
    for(const s of both)b.box(moss,s*(2*r+.015),y,middle,.012,.04,deep);
    for(const z of [middle-deep/2,middle+deep/2])b.box(moss,0,y,z,4*r+.042,.04,.012);
  }
  for(const s of both){
    b.box(joint,s*.1,.26,-.018,.03,.92,.03);
    b.box(joint,s*.167,0,-.012,.026,.06,.05);
    b.rod(joint,[s*.167,-.05,.24],[s*.167,.13,.1],.015,.015,6);
    b.rod(chrome,[s*.167,.13,.1],[s*.167,.3,-.03],.009,.009,6);
    b.box(joint,s*.167,.3,-.03,.03,.04,.03);
  }
  b.box(joint,0,.007-drop,middle,4*r+.05,.012,deep+.01);
  return b.mesh('Launch canisters',finish);
}

// HT-233 engagement radar head: a cabin that turns on the rear of its
// truck and carries a flat phased-array face leaning back from the vertical.
// An identification array runs across the top of the frame, two smaller
// arrays flank the foot, and the small feed of the HQ-9B's radar stands
// ahead of the face on a boom. The origin is the top of the turntable.
// The face looks along +Z.
function arrayHead(batch,finish){
  const b=batch(), width=.47, height=.52, tilt=.38, panel=0x8c9878;
  const sin=Math.sin(tilt), cos=Math.cos(tilt), foot=[.3,.14];
  const at=(u,v,d)=>[u,foot[0]+v*cos+d*sin,foot[1]-v*sin+d*cos];
  b.rod(joint,[0,0,0],[0,.022,0],.18,.18,16);
  camoBox(b.face,700,0,.15,-.01,.4,.256,.34);
  // Door at the back of the cabin, louvres and a cooler on its flanks.
  b.box(hatch,0,.14,-.182,.12,.2,.004);
  b.box(steel,.045,.14,-.186,.006,.03,.004);
  for(let k=0;k<4;k++)b.box(band,-.202,.1+k*.03,-.02,.004,.012,.16);
  b.box(cooler,.215,.16,-.04,.03,.12,.14);
  b.rod(dark,[.231,.16,-.04],[.232,.16,-.04],.04,.04,10);
  // The array: a deep frame, the face in sub-arrays, a raised border.
  b.box(moss,...at(0,height/2,0),width,height,.05,-tilt);
  b.box(panel,...at(0,height/2,.027),width-.04,height-.04,.006,-tilt);
  for(let i=-1;i<=1;i++){
    b.box(0x73805f,...at(i*(width-.04)/4,height/2,.031),.004,height-.045,.003,-tilt);
    b.box(0x73805f,...at(0,height/2+i*(height-.04)/4,.031),width-.045,.004,.003,-tilt);
  }
  for(const s of both){
    b.box(band,...at(s*(width/2-.01),height/2,.03),.02,height,.012,-tilt);
    b.box(band,...at(0,height/2+s*(height/2-.01),.03),width,.02,.012,-tilt);
    b.box(panel,...at(s*.15,-.03,.03),.1,.06,.03,-tilt);
    // Ribs on the back of the frame and the struts that hold it erect.
    b.box(band,...at(s*.12,height/2,-.03),.02,height*.94,.012,-tilt);
    b.rod(joint,[s*.14,.28,-.16],at(s*.14,height*.74,-.03),.011);
  }
  for(const v of [.12,.4])b.box(band,...at(0,v,-.03),width*.94,.02,.012,-tilt);
  b.box(olive,...at(0,.25,-.05),.2,.16,.05,-tilt);
  b.box(panel,...at(0,height+.03,.005),width*.82,.04,.03,-tilt);
  b.rod(joint,[0,.286,.16],[0,.33,.35],.009);
  b.box(moss,0,.335,.365,.06,.045,.045,.5);
  return b.mesh('Engagement radar',finish);
}

// Acquisition radar of the Type 305B class: a tall, narrow planar array of
// stacked rows that turns continuously on a short mast. The origin is the
// top of the pedestal. The face looks along +Z.
function searchHead(batch,finish){
  const b=batch(), width=.44, height=.62, base=.2, lean=-.1;
  const sin=Math.sin(lean), cos=Math.cos(lean), middle=base+height/2;
  const at=(u,v,d)=>[u,middle+v*cos-d*sin,.03+v*sin+d*cos];
  b.rod(steel,[0,0,0],[0,.05,0],.075,.06,10);
  b.box(joint,0,.095,0,.1,.09,.12);
  b.rod(steel,[0,.14,0],[0,.26,0],.028,.024,8);
  b.box(moss,...at(0,0,0),width,height,.024,lean);
  for(let i=0;i<16;i++)
    b.box(i%2 ? 0x8b9778 : 0x7f8b6c,...at(0,(i-7.5)*(height-.03)/16,.016),width-.02,.02,.008,lean);
  for(const s of both){
    b.box(joint,...at(s*(width/2+.004),0,.004),.012,height+.016,.04,lean);
    b.box(joint,...at(0,s*(height/2+.004),.004),width+.02,.012,.04,lean);
    b.box(band,...at(s*.12,0,-.026),.022,height*.92,.03,lean);
    b.rod(joint,[s*.04,.12,-.05],at(s*.12,.12,-.04),.01);
  }
  for(const v of [-.22,0,.22])b.box(band,...at(0,v,-.026),width*.92,.02,.028,lean);
  b.box(olive,...at(0,-.11,-.06),.18,.16,.06,lean);
  return b.mesh('Acquisition radar',finish);
}

// Earth-filled barrier wall between two points: fabric-lined wire baskets,
// each with its fill heaped a little differently.
function barrier({box,face,shade,rand},x0,z0,x1,z1){
  const span=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(span/.19));
  const yaw=Math.atan2(x1-x0,z1-z0), c=Math.cos(yaw), s=Math.sin(yaw), half=.088;
  shade((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2+.2,Math.abs(z1-z0)/2+.2,.6);
  for(let i=0;i<n;i++){
    const f=(i+.5)/n, x=x0+(x1-x0)*f, z=z0+(z1-z0)*f, h=.19+.03*rand();
    const fill=new THREE.Color(sand).multiplyScalar(.9+.18*rand());
    const at=(u,y,v)=>[x+c*u+s*v,apron+y,z+c*v-s*u];
    box(0x9a9478,x,apron+h/2,z,2*half,h,2*half,0,yaw);
    // Wire mesh shows as uprights and a top frame over the fabric liner.
    for(const [u,v,du,dv] of [[half,half,0,-1],[-half,-half,0,1],[-half,half,1,0],[half,-half,-1,0]]){
      const out=[-dv,du].map(k=>k*.002);
      for(let k=0;k<=3;k++){
        const a=u+du*2*half*k/3+out[0], b=v+dv*2*half*k/3+out[1], w=.004;
        face(zinc,at(a-du*w,0,b-dv*w),at(a+du*w,0,b+dv*w),at(a+du*w,h,b+dv*w),at(a-du*w,h,b-dv*w));
      }
    }
    box(zinc,x,apron+h-.003,z,2*half+.008,.006,2*half+.008,0,yaw);
    const lean=.07*(hash(i,n,7)-.5), top=at(lean,h+.012+.018*hash(i,n,3),-lean);
    const rim=[at(-half+.01,h,-half+.01),at(-half+.01,h,half-.01),at(half-.01,h,half-.01),at(half-.01,h,-half+.01)];
    rim.forEach((p,k)=>face(k%2 ? fill : fill.clone().multiplyScalar(.93),p,rim[(k+1)%4],top));
  }
}

// ---- Vehicles of the battery. Each takes its place (x, z) and heading and
// returns the moving part it carries, already seated. Placement, ground works
// and the clock live in samBattery below.

// HQ-9B launcher: the carrier, an equipment cabinet behind the engine, the
// cradle the pack rests on in travel, hinge blocks at the tail, the
// trunnions of the erecting rams, stabilisers down, and one launch pack.
// The deck stops at the hinge so the erected canisters stand clear of it.
function launcher(ctx,x,z,yaw,pack,legs=ctx){
  const v=localFrame(ctx,x,z,yaw), seed=camoSeed(x,z), hinge=-.715;
  heavyCarrier(v,seed,hinge-.03);
  camoBox(v.face,seed+50,0,.319,.215,.44,.172,.15,'N');
  for(const s of both){
    v.box(band,s*.2215,.32,.215,.003,.14,.004);
    v.box(steel,s*.2225,.33,.25,.004,.008,.024);
    v.box(joint,s*.21,.425,.2,.016,.04,.03);
    // Cradle rails, hinge blocks and ram trunnions.
    v.box(moss,s*.1,.2475,(hinge+.1)/2,.03,.029,.1-hinge-.04);
    v.box(joint,s*.19,.24,hinge,.03,.075,.08);
    v.box(joint,s*.167,.243,hinge+.24,.04,.02,.07);
  }
  // Stowed datalink mast across the cabinet, saddles under the canisters.
  v.rod(steel,[-.21,.425,.2],[.21,.425,.2],.011,.011,6);
  for(const z of [-.5,-.2])v.box(joint,0,.2475,z,.3,.029,.026);
  v.box(moss,0,.262,.085,.32,.058,.03);
  v.rod(steel,[-.2,.262,hinge],[.2,.262,hinge],.013,.013,6);
  jacks(legs===ctx ? v : localFrame(legs,x,z,yaw),[hinge+.015,.045],.252);
  const pivot=pack.clone();
  pivot.position.set(...seat(x,z,yaw,[0,.262,hinge]));
  pivot.rotation.order='YXZ';
  pivot.rotation.y=yaw;
  ctx.group.add(pivot);
  return pivot;
}

// HT-233 vehicle: equipment shelter amidships, the turntable and array head at the tail.
function radarVehicle(ctx,x,z,yaw){
  const r=localFrame(ctx,x,z,yaw), seed=camoSeed(x,z)+3, tail=heavyCarrier(r,seed);
  camoBox(r.face,seed+50,0,.368,.03,.45,.27,.53,'N');
  // Door and its steps to starboard, louvres to port, a cooler and hatch on the roof.
  r.box(hatch,.2265,.36,.12,.003,.21,.11);
  r.box(steel,.229,.36,.085,.004,.03,.006);
  for(const y of [.14,.19])r.box(joint,.24,y,.12,.03,.008,.1);
  for(let k=0;k<5;k++)r.box(band,-.2265,.3+k*.03,-.05,.004,.012,.2);
  r.box(cooler,-.09,.54,.19,.17,.058,.13);
  r.rod(dark,[-.09,.569,.19],[-.09,.571,.19],.045,.045,10);
  r.box(band,.1,.515,-.08,.12,.008,.12);
  r.box(joint,0,.25,-.275,.1,.034,.08);
  r.rod(joint,[0,.232,tail+.33],[0,.262,tail+.33],.2,.2,16);
  jacks(r,[tail+.08,.045],.252);
  const head=arrayHead(ctx.batch,ctx.finish);
  head.position.set(...seat(x,z,yaw,[0,.262,tail+.33]));
  ctx.group.add(head);
  return head;
}

// Acquisition radar on the 6x6: electronics shelter behind the cab, the
// pedestal and antenna on the open deck at the tail.
function searchVehicle(ctx,x,z,yaw){
  const a=localFrame(ctx,x,z,yaw), seed=camoSeed(x,z)+5, aft=mediumCarrier(a,seed);
  camoBox(a.face,seed+50,0,.335,.08,.41,.245,.56,'N');
  a.box(hatch,-.2065,.33,.2,.003,.2,.1);
  a.box(steel,-.209,.33,.165,.004,.03,.006);
  for(let k=0;k<4;k++)a.box(band,.2065,.29+k*.03,0,.004,.012,.18);
  a.box(cooler,.07,.492,.22,.16,.052,.12);
  a.rod(dark,[.07,.518,.22],[.07,.52,.22],.042,.042,10);
  a.rod(joint,[0,.213,aft+.24],[0,.3,aft+.24],.12,.1,12);
  // Folding guard rails along the deck beside the pedestal.
  for(const s of both){
    for(const v of [aft+.03,aft+.24,aft+.45])a.rod(steel,[s*.19,.213,v],[s*.19,.3,v],.005,.005,4);
    a.rod(steel,[s*.19,.3,aft+.03],[s*.19,.3,aft+.45],.005,.005,4);
  }
  jacks(a,[aft+.08,0],.222);
  const search=searchHead(ctx.batch,ctx.finish);
  search.position.set(...seat(x,z,yaw,[0,.3,aft+.24]));
  ctx.group.add(search);
  return search;
}

// Command post: a box-bodied 6x6 with roof coolers, a stowed mast and two whip aerials.
function commandPost(ctx,x,z,yaw){
  const c=localFrame(ctx,x,z,yaw), seed=camoSeed(x,z)+9, end=mediumCarrier(c,seed);
  camoBox(c.face,seed+50,0,.39,-.17,.42,.355,1.06,'N');
  // Crew door and folding steps at the back, a second door and a cable panel on the flanks.
  c.box(hatch,.06,.38,end+.018,.12,.26,.003);
  c.box(steel,.02,.38,end+.015,.006,.03,.004);
  for(const y of [.1,.16])c.box(joint,.06,y,end-.02,.13,.008,.04);
  c.box(hatch,.2115,.38,.2,.003,.26,.11);
  c.box(steel,.214,.38,.16,.004,.03,.006);
  c.box(joint,-.2115,.3,-.45,.004,.1,.14);
  for(const v of [-.3,0])c.box(dark,-.2115,.45,v,.004,.06,.09);
  for(const v of [.16,-.2]){
    c.box(cooler,-.07,.602,v,.17,.052,.14);
    c.rod(dark,[-.07,.628,v],[-.07,.63,v],.045,.045,10);
  }
  c.rod(steel,[.14,.59,-.62],[.14,.59,.3],.012,.012,6);
  for(const v of [-.5,-.1,.25])c.box(joint,.14,.582,v,.04,.014,.02);
  for(const u of [-.16,.16])c.rod(zinc,[u,.57,end+.12],[u,1.02,end+.12],.006,.003,5);
}

// Towed generator set: a louvred canopy on a single-axle trailer, with a
// drawbar, a jockey wheel and an exhaust stack. The drawbar points along +X.
function generator(ctx,x,z){
  const g=localFrame(ctx,x,z,Math.PI/2), seed=camoSeed(x,z)+13;
  g.shade(0,0,.3,.42,.8);
  axle(g,-.04,.2,.07,.045,moss);
  g.box(joint,0,.1,-.04,.3,.03,.54);
  camoBox(g.face,seed,0,.235,-.04,.32,.24,.5);
  for(const s of both){
    g.box(moss,s*.185,.15,-.04,.05,.012,.2);
    for(let k=0;k<5;k++)g.box(band,s*.1615,.18+k*.03,.08,.004,.012,.18);
    g.rod(joint,[s*.12,.1,.21],[0,.1,.33],.012,.012,5);
    g.rod(steel,[s*.13,.02,-.27],[s*.13,.1,-.27],.008,.008,4);
  }
  g.box(hatch,.1615,.24,-.16,.003,.17,.14);
  g.box(joint,0,.25,-.292,.2,.12,.004);
  g.rod(steel,[-.09,.355,-.2],[-.09,.47,-.2],.02,.018,8);
  g.rod(joint,[-.09,.47,-.2],[-.09,.476,-.2],.026,.026,8);
  g.box(joint,0,.372,-.04,.03,.02,.2);
  g.rod(steel,[0,.1,.33],[0,.1,.36],.014,.014,6);
  g.rod(steel,[0,.05,.3],[0,.13,.3],.008,.008,4);
  g.rod(rubber,[-.012,.028,.3],[.012,.028,.3],.028,.028,8);
}

// ---- The battery: where everything stands, the ground works, and the clock.
// An emplaced site on a gravel hardstand: the engagement radar in the middle
// of a loop track, a launcher on its own pad at each quarter behind an
// earth-filled wall, the support vehicles by the gate, and a fence all round.
// The scenes are laid out with north up the page: a part turned by `heading(bearing)` about the
// vertical faces that compass bearing (degrees clockwise from north).
export const heading=bearing=>Math.PI-THREE.MathUtils.degToRad(bearing);

// Moves driven parts toward where the watch says they should be, at the rate a machine would,
// rather than jumping. `step(t)` gives the seconds since the last frame (none across a jump in
// the clock, which snaps the parts into place).
function slew(){
  const now={};
  let last=null, jump=true;
  return {
    step(t){
      const dt=last==null?Infinity:Math.abs(t-last);
      last=t; jump=dt>3;
      return jump?0:dt;
    },
    forget(){ last=null; for(const k of Object.keys(now))delete now[k]; },
    toward(key,goal,most){
      const from=now[key];
      now[key]=from==null||jump?goal:from+THREE.MathUtils.clamp(goal-from,-most,most);
      return now[key];
    },
    turn(key,goal,most){
      const from=now[key];
      if(from==null||jump)return now[key]=goal;
      const gap=Math.atan2(Math.sin(goal-from),Math.cos(goal-from));
      return now[key]=from+THREE.MathUtils.clamp(gap,-most,most);
    }
  };
}

export function samBattery(ctx){
  const {strip,group,batch,finish,surface,shore}=ctx;
  const east=Math.PI/2, west=-Math.PI/2, land=Math.PI;
  const gravel=0x9a917b, pad=0x8f8c80, cable=0x1d2326;
  const sites=[[-1.45,1.25,land],[1.45,1.25,land],[-2.05,-1,east],[2.05,-1,west]];
  const hub=[0,-.15], gateway=-.2, north=-3.4;
  ctx.spread(surface.gravel,gravel,ctx.plot(-3.74,north-.05,3.74,2.7,.8,.005),.25);
  // Wheel paths: round the radar, out to each pad, and in from the gate.
  const loop=Array.from({length:28},(_,i)=>[hub[0]+1.5*Math.cos(tau*i/28),hub[1]+1.02*Math.sin(tau*i/28)]);
  const ruts=(path,width=.42)=>ctx.ribbon(surface.ruts,gravel,path,width,apron-.0055);
  ctx.ribbon(surface.ruts,gravel,loop,.42,apron-.0055,{closed:true});
  ruts(ctx.sweep([[gateway,north],[gateway+.05,-2.3],[hub[0],hub[1]-1.02]]));
  ctx.track(ctx.sweep([[gateway-.4,shore.road(gateway-.4)+.55],[gateway-.1,north-1],[gateway,north+.1]]),.52);
  const pack=launchPack(batch,finish);
  const packs=sites.map(([x,z,yaw])=>{
    const along=[Math.sin(yaw),Math.cos(yaw)], across=[Math.cos(yaw),-Math.sin(yaw)];
    const at=(a,l)=>[x+along[0]*a+across[0]*l,z+along[1]*a+across[1]*l];
    const angle=Math.atan2((z-hub[1])/1.02,(x-hub[0])/1.5);
    ruts([[hub[0]+1.5*Math.cos(angle),hub[1]+1.02*Math.sin(angle)],at(.3,0)],.4);
    const [px,pz]=at(-.1,0), sideways=Math.abs(along[0])>.5;
    strip(pad,px,apron-.003,pz,sideways ? 2.1 : .84,sideways ? .84 : 2.1,surface.concrete);
    ctx.ribbon(surface.marking,cable,[hub,at(.2,.16)],.02,apron+.006);
    // Barrier walls on three sides shield each launcher from its neighbours.
    barrier(ctx,...at(-1.26,-.52),...at(.42,-.52));
    barrier(ctx,...at(-1.26,.52),...at(.42,.52));
    barrier(ctx,...at(-1.3,-.36),...at(-1.3,.36));
    return launcher(ctx,x,z,yaw,pack);
  });
  // Engagement radar in the middle of the loop, its cab to the east. The
  // acquisition radar stands between the forward launchers.
  strip(pad,.4,apron-.003,hub[1],2.1,.84,surface.concrete);
  strip(pad,0,apron-.003,1.55,1.8,.76,surface.concrete);
  const head=radarVehicle(ctx,.4,hub[1],east);
  const search=searchVehicle(ctx,0,1.55,west);
  // Support area inside the gate: command post, generator, and their cables.
  strip(pad,1.05,apron-.003,-2.45,1.8,.76,surface.concrete);
  commandPost(ctx,1.05,-2.45,east);
  generator(ctx,-1.2,-2.45);
  ctx.ribbon(surface.marking,cable,ctx.sweep([[-1.2,-2.25],[-.85,-1.3],[-.2,hub[1]-.2]],.2),.02,apron+.006);
  ctx.ribbon(surface.marking,cable,ctx.sweep([[.5,-2.22],[.35,-1.3],[.2,hub[1]-.2]],.2),.02,apron+.006);
  ctx.ribbon(surface.marking,cable,[[0,hub[1]+.2],[0,1.35]],.02,apron+.006);
  const left=-3.76, right=3.76, south=2.74;
  ctx.fence([[gateway-.32,north],[left,north],[left,south],[right,south],[right,north],[gateway+.32,north]]);
  ctx.gate([gateway-.32,north],[gateway+.32,north],[0,1]);
  ctx.sentry(gateway-.74,north+.3);
  yardLamp(ctx,gateway-1.3,north+.1,1);
  yardLamp(ctx,2.9,north+.15,1);
  ctx.pennant(1.9,-3.05,1.12,.5);

  // One launcher at the front and one at the rear run the emplacement
  // drill, half a cycle apart. The others stay erected.
  const period=150;
  const drill=t=>{
    const u=((t%period)+period)%period/period;
    return (u<.55 ? 0 : u<.65 ? ease((u-.55)/.1) : u<.85 ? 1 : u<.95 ? 1-ease((u-.85)/.1) : 0)*Math.PI/2;
  };
  // Driven by the watch, the battery shows its state instead: `erected` launchers stand ready and
  // the rest lie in the travelling position, and the engagement radar turns to the compass
  // bearing of the aircraft it is tracking. Launchers come up in a fixed order.
  const order=[1,2,0,3], pose=slew();
  group.userData.animate=(t,night,drive)=>{
    search.rotation.y=west+t*.63;
    if(!drive){
      pose.forget();
      packs[0].rotation.x=drill(t);
      packs[1].rotation.x=packs[2].rotation.x=0;
      packs[3].rotation.x=drill(t+period/2);
      head.rotation.y=east+.2+.8*Math.sin(t*.21);
      return;
    }
    const step=pose.step(t), up=Math.max(0,Math.min(4,drive.erected??4));
    order.forEach((index,rank)=>{
      packs[index].rotation.x=pose.toward('pack'+index,rank<up?0:Math.PI/2,.16*step);
    });
    const scan=east+.2+.8*Math.sin(t*.21);
    head.rotation.y=pose.turn('head',drive.bearing==null?scan:heading(drive.bearing),.9*step);
  };
  return new THREE.Box3(vector([-3.22,apron,-2.8]),vector([3.22,1.42,2.45]));
}

// Upper half of a sphere about the origin, opening downwards, in flat
// panels between gores that meet at the crown, as such shells are built.
// A parallel-sided slit of half-width `gap` is cut through it along Z and
// closed again below `low` radians of elevation at the front and from
// `over` radians past the zenith to the back. `tint` gives each gore its
// colour. Flat panels also keep the terminator of the sun's shadow clean.
function domeShell(b,radius,rings,sides,gap,low,over,tint){
  const grid=[];
  for(let i=0;i<=rings;i++){
    const el=Math.PI/2*i/rings, row=[];
    for(let j=0;j<sides;j++){
      const az=tau*j/sides;
      row.push([radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)]);
    }
    grid.push(row);
  }
  const crown=[0,radius,0];
  // Keep the part of a panel on one side of the slit.
  function clip(points,s){
    const out=[], inside=p=>s*p[0]>=gap-1e-9;
    points.forEach((p,k)=>{
      const q=points[(k+1)%points.length];
      if(inside(p))out.push(p);
      if(inside(p)!==inside(q)){
        const f=(s*gap-p[0])/(q[0]-p[0]);
        out.push(p.map((v,n)=>v+(q[n]-v)*f));
      }
    });
    return out;
  }
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides;
    const panel=i===rings-1 ? [grid[i][j],grid[i][k],crown] : [grid[i][j],grid[i][k],grid[i+1][k],grid[i+1][j]];
    for(const s of both){
      const kept=clip(panel,s);
      for(let n=1;n+1<kept.length;n+=2)
        b.face(tint(j),kept[0],kept[n],kept[n+1],...(n+2<kept.length ? [kept[n+2]] : []));
    }
  }
  // The two closed lengths of the slit, as a strip three points wide.
  const span=x=>Math.sqrt(radius*radius-x*x);
  for(const [from,to] of [[0,low],[Math.PI/2+over,Math.PI]]){
    const steps=Math.max(1,Math.round((to-from)/(Math.PI/2/rings)));
    const rows=Array.from({length:steps+1},(_,n)=>{
      const a=from+(to-from)*n/steps;
      return [-gap,0,gap].map(x=>[x,span(x)*Math.sin(a),span(x)*Math.cos(a)]);
    });
    for(let n=0;n<steps;n++)for(let m=0;m<2;m++)
      b.face(tint(0),rows[n][m],rows[n][m+1],rows[n+1][m+1],rows[n+1][m]);
  }
}

// A dome that turns, the telescope inside it that elevates, and the dark
// lining seen through the slit. The shell has an up-and-over shutter: two
// arch rails run the length of the slit and the shutter is parked on them
// over the back of the dome. The telescope is a short tube in a fork whose
// elevation axis stands above the floor, so it swings clear of the shell
// and the floor at every elevation in use. Returns the pieces the clock poses.
function beamDirector({batch,finish,group,rod},[x,y,z],radius,beam){
  const R=radius, large=R>.3, sides=large ? 36 : 24, gap=.27*R, low=.2, over=.2, axis=.3*R;
  rod(dark,[x,y-.01,z],[x,y+.012*R,z],.93*R,.93*R,16);
  const mount=new THREE.Group();
  mount.position.set(x,y,z);
  const b=batch();
  domeShell(b,R,large ? 8 : 6,sides,gap,low,over,j=>j%2 ? shell : gore);
  domeShell(b,.95*R,4,14,gap,low,over,()=>0x242b2e);
  // Rotating skirt at the foot of the shell.
  for(let j=0;j<sides;j++){
    const p=a=>[1.012*R*Math.sin(a),0,1.012*R*Math.cos(a)], q=a=>[1.012*R*Math.sin(a),.07*R,1.012*R*Math.cos(a)];
    const a=tau*j/sides, c=tau*(j+1)/sides;
    b.face(j%7===3 ? 0x9fa7a2 : 0xbfc5c0,p(a),p(c),q(c),q(a));
  }
  // Arch rails beside the slit, the sill across its foot, and the parked shutter.
  const arc=(u,a,r)=>[u,Math.sqrt(r*r-u*u)*Math.sin(a),Math.sqrt(r*r-u*u)*Math.cos(a)];
  for(const s of both)for(let n=0;n<12;n++)
    b.rod(0xaab1ad,arc(s*gap,Math.PI*n/12,1.004*R),arc(s*gap,Math.PI*(n+1)/12,1.004*R),.02*R,.02*R,4);
  b.rod(0x8e9692,arc(-gap,low,1.01*R),arc(gap,low,1.01*R),.018*R,.018*R,4);
  const from=Math.PI/2+over+.03, to=Math.PI-.16, wide=gap*1.14;
  for(let n=0;n<5;n++){
    const a=from+(to-from)*n/5, c=from+(to-from)*(n+1)/5;
    b.face(0xdde0db,arc(-wide,a,1.04*R),arc(wide,a,1.04*R),arc(wide,c,1.04*R),arc(-wide,c,1.04*R));
    for(const s of both)b.rod(0x8e9692,arc(s*wide,a,1.04*R),arc(s*wide,c,1.04*R),.014*R,.014*R,4);
  }
  for(const a of [from,to])b.rod(0x8e9692,arc(-wide,a,1.04*R),arc(wide,a,1.04*R),.014*R,.014*R,4);
  // Fork mount: a turning base, two arms and the elevation bearings.
  b.rod(steel,[0,.012*R,0],[0,.035*R,0],.34*R,.32*R,12);
  for(const s of both){
    b.box(0x56686c,s*.31*R,(axis+.1*R)/2,0,.07*R,axis+.08*R,.2*R);
    b.rod(zinc,[s*.27*R,axis,0],[s*.36*R,axis,0],.075*R,.075*R,8);
  }
  mount.add(b.mesh('Dome',finish));
  const t=batch();
  t.rod(0xd3d6d2,[0,0,-.2*R],[0,0,.54*R],.2*R,.2*R,14);
  t.rod(0x8e9692,[0,0,.54*R],[0,0,.58*R],.215*R,.215*R,14);
  t.rod(0x16242c,[0,0,.58*R],[0,0,.584*R],.185*R,.185*R,14);
  t.rod(0x8e9692,[0,0,.54*R],[0,0,.61*R],.06*R,.05*R,8);
  t.box(joint,0,0,.587*R,.38*R,.014*R,.008*R);
  t.box(joint,0,0,.587*R,.014*R,.38*R,.008*R);
  t.rod(steel,[0,0,-.23*R],[0,0,-.2*R],.16*R,.2*R,12);
  t.box(joint,0,0,-.24*R,.16*R,.14*R,.06*R);
  for(const u of [-.1,.3])t.rod(0x8e9692,[0,0,u*R],[0,0,(u+.03)*R],.208*R,.208*R,14);
  t.box(steel,0,0,0,.56*R,.16*R,.16*R);
  t.rod(0x2a3438,[0,.245*R,-.1*R],[0,.245*R,.34*R],.04*R,.04*R,8);
  for(const u of [-.02,.26])t.box(steel,0,.215*R,u*R,.05*R,.05*R,.03*R);
  const scope=t.mesh('Beam director',finish);
  scope.position.y=axis;
  mount.add(scope);
  let light=null;
  if(beam){
    // A bright core inside a soft sleeve, drawn additively and left out of
    // the shadow pass. It runs well past the edge of any frame.
    const g=batch();
    g.rod(0xffd9a0,[0,0,radius*.62],[0,0,13],.007,.005,6);
    g.rod(0xb5521c,[0,0,radius*.62],[0,0,13],.024,.016,8);
    light=g.mesh('Laser beam',new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
      depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    light.frustumCulled=false;
    scope.add(light);
  }
  group.add(mount);
  return {mount,scope,light};
}

// ---- Buildings and plant of the laser site. Placement and the clock live in laserSite below.

// A run of open cable tray between two points at one height: two rails and rungs.
function cableTray({box},[x0,z0],[x1,z1],y){
  const along=Math.abs(x1-x0)>Math.abs(z1-z0), length=along ? Math.abs(x1-x0) : Math.abs(z1-z0);
  const cx=(x0+x1)/2, cz=(z0+z1)/2;
  for(const s of both){
    if(along)box(zinc,cx,y,cz+s*.03,length,.014,.006);
    else box(zinc,cx+s*.03,y,cz,.006,.014,length);
  }
  if(along)box(0x2b3336,cx,y-.002,cz,length,.006,.05);
  else box(0x2b3336,cx,y-.002,cz,.05,.006,length);
  const n=Math.max(1,Math.round(length/.09));
  for(let i=0;i<=n;i++){
    if(along)box(zinc,x0+(x1-x0)*i/n,y,cz,.008,.01,.066);
    else box(zinc,cx,y,z0+(z1-z0)*i/n,.066,.01,.008);
  }
}

// A rainwater pipe down a wall, with its hopper at the head.
function downpipe({box,rod},x,z,top){
  rod(zinc,[x,apron,z],[x,top,z],.012,.012,6);
  box(zinc,x,top+.01,z,.04,.03,.04);
  for(const f of [.25,.7])box(iron,x,apron+(top-apron)*f,z,.032,.008,.032);
}

// Operations building: precast walls on a plinth, a flat roof behind a
// parapet, roof plant, and the drum for the main dome towards its east
// end with a railed walk around it. Returns the dome's centre and radius.
function operationsBuilding(ctx,bx,bz){
  const {box,rod,shade,lamps,glow}=ctx;
  const width=2.6, depth=1.3, height=.62, top=apron+height, front=bz+depth/2, back=bz-depth/2;
  const west=bx-width/2, east=bx+width/2, seam=0x8f8c7e, roofing=0x6d716a;
  shade(bx,bz,width*.6,depth*.82,.82);
  box(concrete,bx,apron+height/2,bz,width,height,depth);
  box(0x77756b,bx,apron+.04,bz,width+.02,.08,depth+.02);
  // Panel joints on all four walls.
  for(let i=1;i<6;i++)for(const z of [front+.001,back-.001])
    box(seam,west+width*i/6,apron+height/2+.04,z,.008,height-.08,.004);
  for(let i=1;i<3;i++)for(const x of [west-.001,east+.001])
    box(seam,x,apron+height/2+.04,back+depth*i/3,.004,height-.08,.008);
  // Roof deck, parapet upstand and coping.
  box(roofing,bx,top+.009,bz,width-.04,.018,depth-.04);
  for(const s of both){
    box(concrete,bx,top+.035,bz+s*(depth/2-.02),width,.07,.04);
    box(render,bx,top+.076,bz+s*(depth/2-.02),width+.03,.012,.062);
    box(concrete,bx+s*(width/2-.02),top+.035,bz,.04,.07,depth-.08);
    box(render,bx+s*(width/2-.02),top+.076,bz,.062,.012,depth+.03);
  }
  // Entrance: door in a frame under a canopy, a step and a lamp.
  const door=bx-width*.36;
  box(iron,door,apron+.225,front+.008,.24,.45,.016);
  box(0x983145,door,apron+.22,front+.014,.2,.4,.02);
  box(0x244555,door+.04,apron+.3,front+.026,.06,.12,.004);
  box(zinc,door-.075,apron+.22,front+.027,.01,.03,.008);
  box(render,door,apron+.5,front+.08,.34,.02,.16);
  box(0x77756b,door,apron+.012,front+.09,.34,.024,.18);
  lamps.box(0xffcd82,door,apron+.48,front+.1,.16,.012,.04);
  glow(door,front+.14,.3,.36,.22);
  // Office windows in frames with sills, and a roller door for equipment under the dome.
  for(let i=0;i<4;i++){
    const u=bx-width*.2+i*.31;
    box(iron,u,apron+.36,front+.008,.21,.19,.016);
    if(i%2)lamps.box(0xc19863,u,apron+.36,front+.018,.17,.15,.008);
    else box(0x244555,u,apron+.36,front+.018,.17,.15,.008);
    box(iron,u,apron+.36,front+.021,.008,.15,.006);
    box(render,u,apron+.258,front+.016,.23,.014,.032);
  }
  const bay=bx+.98;
  box(iron,bay,apron+.24,front+.008,.44,.48,.016);
  for(let k=0;k<10;k++)box(k%2 ? 0x74817f : 0x687573,bay,apron+.03+k*.044,front+.018,.38,.042,.008);
  box(0x43484b,bay,apron+.5,front+.03,.44,.05,.05);
  for(const s of both){
    rod(0xd5b24a,[bay+s*.27,apron,front+.1],[bay+s*.27,apron+.11,front+.1],.016,.016,6);
    lamps.box(0xffcd82,bx+s*(width/2-.25),apron+.52,front+.02,.05,.016,.03);
    downpipe(ctx,bx+s*(width/2-.06),front+.014,top-.02);
    downpipe(ctx,bx+s*(width/2-.1),back-.014,top-.02);
  }
  // Caged ladder up the west wall, with a guard rail where it lands.
  const ladder=bz+.3;
  for(let k=0;k<8;k++)box(zinc,west-.02,apron+.07+k*.08,ladder,.012,.01,.13);
  for(const s of both){
    box(iron,west-.02,apron+(height+.2)/2,ladder+s*.065,.012,height+.2,.012);
    box(iron,west-.085,apron+.24+(height-.16)/2,ladder+s*.075,.008,height-.16,.008);
    box(iron,west+.06,top+.15,ladder+s*.065,.17,.008,.008);
  }
  for(let k=0;k<4;k++){
    const y=apron+.26+k*.14;
    box(iron,west-.085,y,ladder,.008,.01,.158);
    for(const s of both)box(iron,west-.052,y,ladder+s*.075,.066,.01,.008);
  }
  // East wall: a plant door, a louvre and a switchgear cabinet.
  box(0x4f6068,east+.008,apron+.21,bz+.25,.016,.4,.2);
  box(iron,east+.006,apron+.42,bz-.2,.012,.16,.3);
  for(let k=0;k<5;k++)box(0x74817f,east+.014,apron+.36+k*.03,bz-.2,.012,.012,.28);
  box(0x7d8a88,east+.05,apron+.16,bz-.38,.1,.3,.2);
  box(iron,east+.102,apron+.16,bz-.38,.004,.26,.008);
  // Back wall: louvres high up and a service door.
  for(const u of [bx-.9,bx+.8]){
    box(iron,u,apron+.44,back-.006,.34,.14,.012);
    for(let k=0;k<4;k++)box(0x74817f,u,apron+.39+k*.032,back-.014,.32,.012,.012);
  }
  box(0x4f6068,bx-.3,apron+.21,back-.008,.2,.4,.016);
  lamps.box(0xffcd82,bx-.3,apron+.46,back-.02,.08,.014,.03);
  glow(bx-.3,back-.14,.26,.3,.18);
  // Roof plant: two air handlers on rails with their ducts, vents and a weather mast.
  for(let i=0;i<2;i++){
    const u=bx-.95+i*.42, v=bz-.25;
    for(const s of both)box(iron,u+s*.12,top+.03,v,.02,.024,.26);
    box(0x7d8a88,u,top+.11,v,.3,.13,.26);
    box(0x66726f,u,top+.11,v+.132,.24,.09,.004);
    rod(0x566361,[u,top+.175,v],[u,top+.184,v],.1,.1,12);
    rod(0x1c2b2f,[u,top+.184,v],[u,top+.186,v],.086,.086,12);
    box(0x8a9896,u,top+.19,v,.19,.006,.01);
    box(0x8a9896,u,top+.19,v,.01,.006,.19);
    box(0x9aa5a1,u,top+.07,v-.19,.14,.08,.12);
  }
  for(const [u,v] of [[bx-.2,bz+.42],[bx-.05,bz+.42],[bx+.1,bz-.45]]){
    rod(zinc,[u,top+.018,v],[u,top+.1,v],.014,.014,6);
    rod(iron,[u,top+.1,v],[u,top+.11,v],.022,.022,6);
  }
  rod(zinc,[west+.12,top+.07,back+.1],[west+.12,top+.42,back+.1],.007,.005,5);
  box(zinc,west+.12,top+.36,back+.1,.1,.006,.006);
  box(0xd9dcd6,west+.165,top+.37,back+.1,.02,.03,.02);
  // Drum for the dome, with a door, and the railed walk around it.
  const centre=[bx+.72,top+.24,bz], radius=.46, [cx,cy]=centre;
  rod(0x77756b,[cx,top+.018,bz],[cx,top+.04,bz],radius+.06,radius+.06,28);
  rod(0xcfd0c8,[cx,top+.04,bz],[cx,cy,bz],radius+.025,radius+.025,28);
  rod(0x77756b,[cx,cy-.02,bz],[cx,cy,bz],radius+.04,radius+.04,28);
  box(0x4f6068,cx-(radius+.027),top+.12,bz,.008,.17,.1);
  const posts=16, ring=radius+.14, rail=a=>[cx+ring*Math.cos(a),0,bz+ring*Math.sin(a)];
  for(let k=0;k<posts;k++){
    const [px,,pz]=rail(tau*k/posts), [qx,,qz]=rail(tau*(k+1)/posts);
    if(Math.abs(pz-bz)>depth/2-.07 || px>east-.07)continue;
    rod(0xd5b24a,[px,top+.018,pz],[px,top+.13,pz],.006,.006,4);
    if(Math.abs(qz-bz)>depth/2-.07 || qx>east-.07)continue;
    for(const h of [.075,.13])rod(0xd5b24a,[px,top+h,pz],[qx,top+h,qz],.005,.005,4);
  }
  // Cable tray from the drum across the roof and down the back wall.
  cableTray(ctx,[cx-.3,bz-.4],[cx-.3,back+.05],top+.05);
  box(zinc,cx-.3,apron+(height+.05)/2,back-.012,.07,height+.05,.014);
  box(zinc,cx-.3,top+.062,back+.02,.07,.03,.1);
  return {centre,radius,width,depth};
}

// Pier for the tracking telescope's small dome: a concrete block with a
// door, a ladder to the railed top and a conduit. Returns the dome's centre.
function trackerPier({box,rod,shade},x,z){
  const pier=[x,apron+.52,z];
  shade(x,z,.5,.5,.8);
  box(0x989487,x,apron+.008,z,.66,.016,.66);
  box(concrete,x,apron+.24,z,.5,.48,.5);
  box(0x77756b,x,apron+.03,z,.52,.06,.52);
  box(render,x,apron+.5,z,.6,.04,.6);
  box(0x4f6068,x-.08,apron+.2,z+.254,.16,.32,.012);
  box(zinc,x-.03,apron+.2,z+.262,.008,.03,.008);
  box(0x7d8a88,x+.14,apron+.2,z+.27,.1,.16,.04);
  rod(zinc,[x+.14,apron+.28,z+.27],[x+.14,apron+.48,z+.27],.01,.01,5);
  for(let k=0;k<6;k++)box(zinc,x+.262,apron+.06+k*.08,z,.012,.01,.12);
  for(const s of both)box(iron,x+.262,apron+.3,z+s*.06,.012,.6,.012);
  // Rail around the top, open at the head of the ladder.
  for(const [u,v] of [[-1,-1],[-1,1],[1,-1],[1,1],[1,-.32],[1,.32]])
    rod(0xd5b24a,[x+u*.285,apron+.52,z+v*.285],[x+u*.285,apron+.62,z+v*.285],.006,.006,4);
  for(const h of [.57,.62]){
    for(const t of both)rod(0xd5b24a,[x-.285,apron+h,z+t*.285],[x+.285,apron+h,z+t*.285],.005,.005,4);
    rod(0xd5b24a,[x-.285,apron+h,z-.285],[x-.285,apron+h,z+.285],.005,.005,4);
    for(const t of both)rod(0xd5b24a,[x+.285,apron+h,z+t*.285],[x+.285,apron+h,z+t*.09],.005,.005,4);
  }
  rod(0xcfd0c8,[x,apron+.5,z],[x,pier[1],z],.245,.245,20);
  return pier;
}

// Generator in a container: corrugated sides, corner castings, cargo doors
// at one end, louvres at the other, and a silencer and stack on the roof.
function powerContainer({box,rod,shade},x,z){
  const body=0x5d6b52, rib=0x4d5a45, long=1.1, wide=.42, high=.4, y=apron+.03;
  shade(x,z,.8,.36,.84);
  for(const s of both)box(iron,x,apron+.015,z+s*.15,long,.03,.05);
  box(body,x,y+high/2,z,long,high,wide);
  for(const s of both){
    for(let i=-9;i<=9;i++){
      if(i>5 && i<9)continue;
      box(rib,x+i*.055,y+high/2,z+s*(wide/2+.003),.02,high-.05,.008);
    }
    // Radiator louvres near the east end and the top and bottom side rails.
    box(iron,x+.385,y+high/2,z+s*(wide/2+.004),.14,high-.1,.008);
    for(let k=0;k<7;k++)box(0x74817f,x+.385,y+.08+k*.04,z+s*(wide/2+.009),.13,.014,.008);
    for(const h of [.012,high-.012])box(rib,x,y+h,z+s*(wide/2+.004),long,.024,.01);
    // Cargo doors at the west end with their locking bars.
    box(rib,x-long/2-.004,y+high/2,z+s*.1,.008,high-.04,.19);
    for(const u of [.05,.15])rod(zinc,[x-long/2-.01,y+.02,z+s*u],[x-long/2-.01,y+high-.02,z+s*u],.005,.005,4);
    for(const t of both)for(const h of [.015,high-.015])
      box(iron,x+t*(long/2-.02),y+h,z+s*(wide/2-.02),.044,.034,.044);
  }
  box(0x4f6068,x-.1,y+.19,z+wide/2+.005,.1,.3,.01);
  box(0xd5b24a,x-.1,y+.3,z+wide/2+.011,.04,.04,.004);
  box(rib,x,y+high+.004,z,long-.04,.008,wide-.04);
  for(let i=-4;i<=4;i++)box(body,x+i*.11,y+high+.01,z,.03,.008,wide-.06);
  rod(0x8a8478,[x+.05,y+high+.06,z-.08],[x+.33,y+high+.06,z-.08],.04,.04,10);
  for(const u of [.1,.28])box(iron,x+u,y+high+.025,z-.08,.02,.03,.07);
  rod(steel,[x+.33,y+high+.06,z-.08],[x+.36,y+high+.2,z-.08],.022,.02,8);
  rod(iron,[x+.36,y+high+.2,z-.08],[x+.362,y+high+.21,z-.08],.028,.028,8);
  box(0x7d8a88,x+.42,y+high+.03,z+.08,.2,.05,.2);
  rod(0x1c2b2f,[x+.42,y+high+.055,z+.08],[x+.42,y+high+.058,z+.08],.075,.075,12);
  box(0x7d8a88,x+long/2+.03,y+.14,z-.1,.06,.2,.14);
}

// Horizontal fuel tank on two saddles inside a low bund, with dished
// ends, a manway, a vent, a fill line and a ladder to the top.
function fuelTank({box,rod,shade},x,z){
  const paint=0xc9cdc2, y=apron+.21;
  shade(x,z,.62,.24,.8);
  box(0x6f6e66,x,apron+.006,z,1.04,.012,.38);
  for(const s of both){
    box(concrete,x,apron+.035,z+s*.2,1.1,.07,.03);
    box(concrete,x+s*.535,apron+.035,z,.03,.07,.4);
    rod(paint,[x+s*.42,y,z],[x+s*.455,y,z],.13,.1,16);
    rod(paint,[x+s*.455,y,z],[x+s*.468,y,z],.1,.05,16);
    box(iron,x+s*.3,apron+.07,z,.06,.14,.24);
    rod(iron,[x+s*.3-.008,y,z],[x+s*.3+.008,y,z],.134,.134,16);
  }
  rod(paint,[x-.42,y,z],[x+.42,y,z],.13,.13,16);
  rod(steel,[x-.1,y+.12,z],[x-.1,y+.15,z],.04,.04,10);
  rod(iron,[x-.1,y+.15,z],[x-.1,y+.156,z],.046,.046,10);
  rod(zinc,[x+.25,y+.12,z],[x+.25,y+.26,z],.008,.008,5);
  rod(iron,[x+.25,y+.26,z],[x+.25,y+.27,z],.016,.016,6);
  rod(0xa8402a,[x-.3,y+.12,z+.03],[x-.3,y+.16,z+.03],.012,.012,6);
  rod(0xa8402a,[x-.3,y+.16,z+.03],[x-.3,y+.16,z+.165],.012,.012,6);
  rod(0xa8402a,[x-.3,y+.16,z+.165],[x-.3,apron+.1,z+.165],.012,.012,6);
  box(0xd5b24a,x+.05,y+.02,z+.131,.06,.06,.004);
  for(const s of both)box(iron,x+.12+s*.035,apron+.2,z+.145,.008,.38,.008);
  for(let k=0;k<5;k++)box(zinc,x+.12,apron+.06+k*.075,z+.145,.07,.008,.008);
}

// ---- The site: where everything stands, the ground works, and the clock.
// A fenced compound behind a seawall. The drive from the coast road enters
// by a gate at the north-west corner and ends in a parking bay. The
// building and the tracking pier share a jointed concrete apron. The
// cooling plant, generator and fuel stand on gravel in the yard behind.
export function laserSite(ctx){
  const {rod,strip,surface,shore}=ctx;
  const bx=-.6, bz=-.9;
  const drive=-2.9, north=-3.4;
  for(let i=-3;i<3;i++)for(let j=2;j<5;j++)
    strip(new THREE.Color(0x908d84).multiplyScalar(.965+.07*ctx.rand()),(i+.5)*.85,apron-.002,2.5-(j+.5)*.8125,.85,.8125,surface.slab);
  ctx.spread(surface.gravel,0x8d897c,ctx.plot(-2.62,-3.22,2.75,-1.5,.3,.004),.2);
  ctx.track([[drive,shore.road(drive)+.55],[drive,north-.8],[drive,north],[drive,-1.6],[drive,-.2],[drive,1.05]],.62,true);
  const left=-3.36, right=3.3, south=2.32;
  ctx.fence([[drive+.34,north],[right,north],[right,south],[left,south],[left,north],[drive-.34,north]]);
  ctx.gate([drive-.34,north],[drive+.34,north],[0,1]);
  ctx.sentry(drive+.75,north+.3);
  const {centre,radius,depth}=operationsBuilding(ctx,bx,bz);
  const main=beamDirector(ctx,centre,radius,true);
  // Tracking telescope in a small dome on its own pier, clear of the building.
  const tracker=beamDirector(ctx,trackerPier(ctx,1.95,.55),.23,false);
  // Cooling and power: fan units behind the building, a generator container, a fuel tank.
  utilityStation(ctx,-.95,-2.5,3);
  for(const u of [-1.4,-.5]){
    rod(0x7d8a88,[u,apron+.06,-2.2],[u,apron+.06,bz-depth/2],.03,.03,8);
    rod(0x7d8a88,[u,apron+.06,bz-depth/2+.01],[u,apron+.3,bz-depth/2+.01],.03,.03,8);
  }
  powerContainer(ctx,1.75,-2.4);
  fuelTank(ctx,1.75,-1.6);
  strip(0x1d2326,1.75,apron+.006,-2,.02,.5,surface.marking);
  strip(0x1d2326,.95,apron+.006,-1.75,1.6,.02,surface.marking);
  // Hatched keep-clear apron in front of the building, a site van, mast lights.
  for(let i=0;i<9;i++)strip(0xd5b24a,bx-.96+i*.24,apron+.006,.15,.1,.5,surface.marking);
  for(const z of [-.12,.42])strip(0xd5b24a,bx,apron+.006,z,2.06,.03,surface.marking);
  yardVehicle(ctx,'van',drive,.5);
  yardLamp(ctx,drive+.62,north-.1,1);
  yardLamp(ctx,2.95,north+.12,1);
  ctx.pennant(2.62,1.9,1.1,.5);

  // The domes slew together as they would to follow a pass. The beam is
  // on for part of each cycle, faint by day and bright after dark.
  // Driven by the watch, the domes follow the satellite the site is tracking (compass bearing and
  // elevation in degrees) or park, and the beam is on only while the site is dazzling a pass.
  const pose=slew();
  ctx.group.userData.animate=(t,night,drive)=>{
    let azimuth, elevation, on;
    if(drive){
      const step=pose.step(t), tracking=drive.bearing!=null;
      azimuth=pose.turn('azimuth',tracking?heading(drive.bearing):.35,.7*step);
      elevation=pose.toward('elevation',tracking?THREE.MathUtils.degToRad(THREE.MathUtils.clamp(drive.elevation??60,12,88)):1.3,.5*step);
      on=pose.toward('beam',drive.firing?1:0,1.6*step);
    }else{
      pose.forget();
      azimuth=.35+1.05*Math.sin(t*.045)+.25*Math.sin(t*.017);
      elevation=1.0+.3*Math.sin(t*.071+.6);
      const u=((t%200)+200)%200;
      on=ease((u-20)/5)*(1-ease((u-110)/5));
    }
    for(const {mount,scope} of [main,tracker]){
      mount.rotation.y=azimuth;
      scope.rotation.x=-elevation;
    }
    // A beam the watch has switched on is there to be noticed, and optical satellites image
    // only by day, so it is drawn stronger in daylight than the free-running one.
    main.light.material.opacity=on*(drive?.55+.45*night:.32+.68*night);
    main.light.visible=on>.01;
  };
  return new THREE.Box3(vector([-2.72,apron,-2.86]),vector([2.72,1.58,1.2]));
}

// The live sensor uses the same vehicles and optics as the site viewer.
// The camera environments supply their own finish, placement and timing.
export {launcher,launchPack,radarVehicle,searchVehicle,commandPost,beamDirector};

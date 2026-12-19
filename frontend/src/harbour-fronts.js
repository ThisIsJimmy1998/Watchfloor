// Glazing, loading doors and exterior fittings on the port's workshops,
// offices and delivery fleet. All are drawn in the local building frame.
import * as THREE from 'three';
import {P, hash} from './target-works.js';

const sheet = new THREE.PlaneGeometry(1,1).toNonIndexed();
const cross = Math.PI/2;
const both = [-1,1];
function panel(d,x,y,z,w,h,paint,yaw=0) {
  d.put(sheet,paint,x,y,z,w,h,1,yaw);
}

function serviceTruck(d,cab,boxed,seed) {
  let condenser;
  // Windshield seals, visor and wipers follow the rake of the cab.
  // Keep the visible highlights narrow enough to read as metal edging.
  d.box(4.321,0,.307,2.404,.082,cab,3.113);
  for (const s of both) {
    const yaw = s > 0 ? 0 : Math.PI;
    panel(d,3.49,2.226,1.208*s,1.938,.074,P.roofDark,yaw);
    panel(d,3.207,1.157,1.223*s,1.068,.058,P.kerb,yaw);
    d.put(sheet,P.steel,4.465,2.373,s*.53,.81,.046,1,cross,s*.108,-.224);
    d.put(sheet,P.dark,4.48,2.301,s*.551,.04,.27,1,cross,s*.71,-.224);
    d.box(4.142,s*1.195,.08,.381,.063,P.steel,2.49);
    panel(d,4.098,2.644,s*1.302,.205,.327,P.glass,-cross);
    panel(d,-4.055,1.174,s*1.247,.376,.091,P.orange,yaw);
    panel(d,.562,1.161,s*1.247,.394,.087,P.orange,yaw);
    d.box(.295,s*.986,2.73,.14,.134,P.galv,.532);
    panel(d,4.694,.853,s*.863,.433,.078,P.dark,cross);
  }
  panel(d,4.698,.902,0,.601,.187,P.fresh,cross);
  panel(d,-5.106,.837,0,.607,.184,P.fresh,-cross);
  // Some insulated vans have a shallow rooftop condenser. The face
  // of the roller shutter stays clear of its two lifting handles.
  if (boxed) {
    for (const s of both) {
      panel(d,-4.981,1.839,s*.762,.273,.078,P.galv,-cross);
      panel(d,-4.997,2.624,s*1.163,.095,2.371,P.steel,-cross);
    }
    if (hash(seed, 701) > .4) {
      const first=d.kit.triangles;
      d.taper(.896,0,1.718,1.927,.274,P.white,3.872,0,.828,.881,-.014);
      for (const s of both) {
        d.plate(.86,s*.447,1.146,.727,P.dark,4.157);
        for (let j=-2;j<=2;j++) d.plate(.86+j*.219,s*.447,.088,.737,P.galv,4.164);
      }
      condenser=[first,d.kit.triangles];
    }
  }
  // Seam at the cab door, step and bumper, headlamp divider and grille.
  for (const side of both) {
    const yaw = side > 0 ? 0 : Math.PI;
    const z = side*1.231;
    panel(d,3.76,1.61,z,.04,1.15,P.roofDark,yaw);
    panel(d,2.96,1.92,z,.26,.084,P.dark,yaw);
    panel(d,3.49,2.68,side*1.152,.086,.96,cab,yaw);
    panel(d,4.63,1.29,.91*side,.065,.3,cab,cross);
    panel(d,4.602,1.59,.93*side,.42,.123,P.orange,cross);
    d.box(2.68,side*1.05,.87,.46,.17,P.steel,.77);
    d.box(4.46,side*1.14,.17,.14,1.06,cab,2.13);
    d.box(-4.27,side*1.06,.11,.44,.81,P.rubber,.29);
    panel(d,-5.12,.86,side*.827,.41,.21,P.red,-cross);
    if (boxed) {
      for (const u of [-4.66,-3.3,-1.47,.35,1.73])
        panel(d,u,2.59,side*1.262,.084,2.43,P.steel,yaw);
      panel(d,-1.45,1.65,side*1.29,6.59,.116,cab,yaw);
    }
  }
  for (let i=0;i<4;i++) panel(d,4.615,1.24+.127*i,0,1.27,.048,P.steel,cross);
  d.box(4.54,0,.284,2.48,.24,P.steel,.73);
  d.box(-4.99,0,.21,2.22,.32,P.dark,.69);
  if (boxed) for (let i=1;i<=9;i++)
    panel(d,-4.95,1.54+.22*i,0,2.2,.04,P.dark,-cross);
  return condenser;
}

function serviceDoor(d,x,y,z,paint) {
  panel(d,x,y+1.23,z+.062,1.53,2.46,P.roofDark);
  panel(d,x,y+1.21,z+.11,1.31,2.32,paint);
  panel(d,x,y+1.78,z+.154,.82,.53,P.glass);
  panel(d,x+.47,y+1.13,z+.168,.18,.08,P.galv);
}

function louvres(d,x,y,z,width) {
  panel(d,x,y,z+.074,width,1.02,P.dark);
  for (let j=-2;j<=2;j++) panel(d,x,y+.186*j,z+.117,width-.12,.081,P.steel);
}

// Side elevations are visible as soon as a camera has a shallow look
// along a street. Narrow, recessed glazing follows the existing floors.
function office(d,l,w,floors) {
  for (const s of both) d.in(s*l/2,0,s*cross,()=>{
    d.box(0,.058,w,.18,.74,P.render);
    for (let i=0;i<floors;i++) {
      const y = i*3.3+2;
      for (const k of both) {
        const x = k*w*.257;
        panel(d,x,y,.065,w*.212,1.64,P.glass);
        panel(d,x,y,.119,.125,1.64,P.cream);
        panel(d,x,y+.31,.119,w*.212,.11,P.cream);
      }
      d.box(0,.142,w*.87,.48,.23,P.kerb,y-1);
      if (i) panel(d,0,y-.33,.08,1.2,2.06,P.glass);
    }
    serviceDoor(d,0,0,.249,P.door);
    d.box(0,.42,3.03,1.02,.16,P.roofDark,2.66);
    d.bulb(0,.89,'warm',.76,2.54);
    for (const k of both)
      d.box(k*(w/2-.49),.075,.16,.24,floors*3.3+.5,P.steel);
  });
  // Main lobby. The doorway occupies the existing projecting entrance.
  const z = w/2+2.4;
  d.box(0,z-1.106,5.65,3.65,.26,P.roofDark,3.12);
  for (const s of both) {
    panel(d,1.13*s,1.43,z+.067,2.14,2.69,P.glass);
    panel(d,1.13*s,2.34,z+.108,2.21,.124,P.galv);
    panel(d,1.28*s,1.42,z+.108,.13,2.8,P.galv);
    panel(d,.222*s,1.19,z+.134,.069,.62,P.steel);
    d.bulb(s*1.85,z+.48,'warm',.85,3.01);
  }
}

function workshop(d,l,w,h,{doors,style,seed=1},lights) {
  const edge = w/2, pitch = l/doors, opening = Math.min(7,pitch*.6);
  const height = Math.min(5.5,h*.72);
  const wide = pitch>15;
  for (let i=0;i<doors;i++) {
    const x = (i+.5)*pitch-l/2;
    const open = hash(seed+11,i)>.7;
    for (const s of both) {
      const u = x+s*(opening/2+.135);
      d.box(u,edge+.119,.26,.354,height,P.steel);
      panel(d,u,.993,edge+.32,.23,1.85,P.plant);
      for (const b of [.38,1.15,1.74])
        panel(d,u,b,edge+.35,.23,.22,P.black);
      if (!open) {
        panel(d,x+s*opening*.22,4*height/6-.4,edge+.23,opening*.32,.45,P.glass);
        panel(d,x+s*opening*.22,4*height/6-.4,edge+.265,.134,.46,P.steel);
      }
    }
    if (wide) serviceDoor(d,x+opening*.5+2.32,0,edge+.15,P.door);
    // Over-door fluorescent strip under a projecting steel lintel.
    const low = height-.088;
    d.box(x,edge+.77,2.18,.29,.14,P.white,low);
    d.bulb(x,edge+.96,'cool',1.18,low);
    lights.pool(...d.where(x,edge+3.32),14.7,{kind:'cool',gain:.093,y:d.level+.18});
    if (open) {
      const frame = P.dark;
      for (let j=1;j<=3;j++) {
        const u=opening*(1-j*.071);
        panel(d,x,height*(1-j*.068),edge+.205,u,.095,frame);
        for(const s of both) panel(d,x+s*u/2,height*.49,edge+.207,.096,height*(1-j*.105),frame);
      }
    }
  }
  // A long rear wall, with high vents and a row of small service doors.
  d.in(0,-edge,Math.PI,()=>{
    const count = Math.max(1,Math.floor(l/32));
    for (let i=0;i<count;i++) {
      const x = (i+.5)*l/count-l/2;
      louvres(d,x+2,h*.62,0,4.81);
      serviceDoor(d,x-4,0,.14,P.steel);
      d.box(x-4,.39,2.36,1.1,.17,P.roofDark,2.77);
      d.bulb(x-4,.89,'warm',.72,2.62);
    }
  });
  if (style==='vault') return; // the vaulted ends have their own louvres
  for (const side of both) d.in(side*l/2,0,side*cross,()=>{
    const bays = Math.max(2,Math.round(w/6));
    d.box(0,.058,w,.16,.63,P.render);
    d.box(0,.084,w,.32,.31,P.steel,h-.38);
    for(let i=0;i<bays;i++) {
      const x = (i+.5)*w/bays-edge;
      panel(d,x,h*.817,.068,w*.71/bays,h*.136,P.glass);
      panel(d,x,h*.817,.102,.17,h*.136,P.galv);
      d.box(x-w*.45/bays,.082,.24,.27,h-.26,P.steel);
      if (i%3===2) louvres(d,x,h*.47,0,w*.62/bays);
    }
    serviceDoor(d,-w*.27,0,.136,P.steel);
    d.box(-w*.27,.43,2.49,.97,.17,P.roofDark,2.67);
  });
}

// The long public buildings have sunshades over the upper windows,
// downpipes and a pair of small service balconies facing the street.
function streetFront(d,l,w,floors,{seed=1,hip=false}) {
  const bays=Math.max(2,Math.round((l-3)/4.3)), pitch=(l-3)/bays;
  const rim=hip ? P.cream : P.roofGrey;
  const stripe=[P.render,P.wall,P.kerb,P.roofGrey,P.brick][Math.floor(hash(seed,9)*5)];
  for(const side of both) d.in(0,w*side/2,side>0 ? 0 : Math.PI,()=>{
    const h=floors*3.3+.6;
    d.box(0,.103,l-.46,.27,.72,stripe);
    d.box(0,.23,l-.06,.56,.32,rim,h-.16);
    for(const s of both) {
      d.box(s*(l*.5-.57),.059,.714,.2,h,P.kerb);
      d.box(s*(l*.5-.52),.23,.138,.17,h-.13,P.steel);
    }
    for(let f=0;f<floors;f++) {
      const y=f*3.3;
      for(let j=0;j<bays;j++) {
        const x=(j+.5-bays*.5)*pitch;
        panel(d,x,y+2.375,.102,pitch*.78,.066,P.galv);
        if(hash(seed+j,side*f+24)>.78)
          panel(d,x-pitch*.209,y+2.65,.133,pitch*.34,.348,P.cream);
      }
      if(!f || side<0 || l<38) continue;
      for(const s of both) {
        const x=(bays*.5-1)*pitch*s;
        if(hip || seed%3===0) {
          d.box(x,.762,pitch*1.97,1.61,.194,P.kerb,y+.06);
          d.box(x,1.447,pitch*1.97,.183,.674,stripe,y+.254);
          d.box(x,1.447,pitch*1.97,.112,.098,P.galv,y+1.22);
          for (const u of [-1,0,1])
            d.box(x+u*pitch*.94,1.452,.083,.086,1.02,P.steel,y+.25);
          for(const k of both) d.box(x+k*pitch*.952,.767,.164,1.436,.756,P.kerb,y+.25);
          if(hash(seed+s*97,f)>.52) {
            const shade=hash(seed,71+f)>.39 ? P.roofBlue : P.cream;
            panel(d,x+.96*s,y+.762,1.559,1.442,.829,shade);
            panel(d,x+.96*s,y+.999,1.579,1.442,.097,P.roofGrey);
          }
        } else {
          d.box(x,.462,1.31,.833,.725,P.fresh,y+.364);
          panel(d,x,y+.731,.91,1.051,.52,P.roofDark);
          for(let k=0;k<4;k++) panel(d,x,y+.516+.128*k,.942,.95,.062,P.galv);
        }
      }
    }
    if(side>0) {
      for (const s of both) d.box(s*2.509,2.69,.187,.187,3.14,P.roofDark);
      d.plate(0,2.464,5.87,2.86,P.old,.081);
      d.box(0,.147,5.62,.56,floors*3.3-.3,stripe,.32);
      for(let f=1;f<floors;f++) {
        panel(d,0,f*3.3+1.991,.456,4.378,2.342,P.glass);
        for(const u of [-1,0,1])
          panel(d,u*1.114,f*3.3+1.991,.502,.123,2.414,P.cream);
      }
    }
  });
}

export function portFronts(d,lights) {
  const {shed,block} = d;
  d.shed=(x,z,l,w,h,options={})=>{
    shed(x,z,l,w,h,options);
    if (options.doors && l>=24)
      d.in(x,z,options.yaw??0,()=>workshop(d,l,w,h,options,lights));
    return d;
  };
  d.block=(x,z,l,w,floors,options={})=>{
    const finish=[P.cream,P.wall,P.render,P.cream,P.wall][Math.floor(hash(options.seed??1,44)*5)];
    block(x,z,l,w,floors,{wall:finish,...options});
    return d.in(x,z,options.yaw??0,()=>{
      office(d,l,w,floors);
      streetFront(d,l,w,floors,options);
    });
  };
  d.truckTrim=serviceTruck;
}

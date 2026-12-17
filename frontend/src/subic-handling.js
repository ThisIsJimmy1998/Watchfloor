// Painted trim, work lights and wheelhouse details on the small
// civilian machines at the outer terminal. No separate draw calls.
import * as THREE from 'three';
import {P, paint} from './target-works.js';

const side=[-1,1],turn=Math.PI/2;
const ring=new THREE.RingGeometry(.59,1,14).toNonIndexed();
const lens=new THREE.CircleGeometry(1,9).toNonIndexed();
const face=new THREE.PlaneGeometry().toNonIndexed();
const bar=new THREE.CylinderGeometry(1,1,1,5,1,true).toNonIndexed();
const window=paint(0x364e58,P.glass), border=paint(0xb7c5c3,P.steel);
const bumper=paint(0x282f2e,P.rubber), life=paint(0xed753e,P.plant);
const film=paint(0x243b47,P.glass), amber=paint(0xe5aa3d,P.plant);

export function cabinTrim(d,length,beam,paint,key) {
  const x=length*.11,l=length*.37,b=beam*.81;
  const panes=Math.ceil(l/1.49), ends=Math.ceil(b/1.31);
  for(const s of side) {
    const angle=s>0?0:Math.PI;
    const z=s*(b/2+.019),end=x+s*(l/2+.021);
    // The sides stop behind the face of the windscreen. The raised
    // rim is continuous around the side and both turned corners.
    for(let i=0;i<panes;i++) {
      const u=x+l*((i+.5)/panes-.5);
      d.put(face,i%3===1?window:film,u,4.473,z,l/panes-.105,1.014,1,angle);
    }
    for(let i=0;i<ends;i++) {
      const v=b*((i+.5)/ends-.5);
      d.put(face,i%2?film:window,end,4.488,v,b/ends-.107,.981,1,s*turn);
    }
    d.box(x,z,length*.386,.132,.176,paint,3.712);
    d.box(end,0,.161,b,.176,paint,3.712);
    d.box(x,s*beam*.44,length*.391,.104,.237,paint,5.207);
    d.box(end+s*.094,0,.39,beam*.878,.119,P.cream,5.076);
    // Service doors aft. A small glazed porthole, handle and deck access.
    const wall=s*(beam*.385+.021),u=.022*length;
    d.put(face,border,u,2.769,wall,1.071,1.865,1,angle);
    d.put(face,P.cream,u,2.772,wall+s*.031,.923,1.735,1,angle);
    d.put(lens,P.dark,u,3.128,wall+s*.051,.245,.245,1,angle);
    d.put(lens,window,u,3.128,wall+s*.071,.17,.17,1,angle);
    d.box(u+.291,wall+s*.087,.21,.054,.052,P.steel,2.576);
    for(const f of [.079,.157,.209]) {
      d.put(lens,bumper,length*f,3.05,wall,.242,.242,1,angle);
      d.put(lens,film,length*f,3.05,wall+s*.035,.172,.172,1,angle);
    }
    d.put(ring,life,.086*length,2.568,s*(beam*.45+.086),.408,.408,1,angle);
    for(const k of side)
      d.put(face,P.white,length*.086+.337*k,2.568,s*(beam*.45+.101),.166,.137,1,angle);
    d.box(-.012*length,s*.452*beam,.459*length,.086,.064,P.steel,2.388);
    d.box(-.021*length,s*.465*beam,.472*length,.149,.157,paint,1.731);
    d.box(x+s*l*.331,s*.418*beam,.388,.276,.187,border,5.46);
    if((key+s)%4===1) {
      d.put(bar,P.white,x+s*l*.331,5.712,s*.418*beam,.115,.24,.115);
      d.bulb(x+s*l*.331,s*.422*beam,'warm',.72,5.743);
    }
    for(let i=0;i<3;i++) {
      const v=s*(.32+.438*i);
      d.put(face,P.door,.247*length+.025,2.998,v,.334,.436,1,turn);
      d.put(face,film,.247*length+.039,2.998,v,.272,.34,1,turn);
    }
    // Rooftop coolers and a pair of mooring heads at each end.
    d.box(-.031*length,s*.192*beam,.922,.849,.339,P.steel,5.452);
    d.plate(-.031*length,s*.192*beam,.719,.633,P.door,5.811);
    for(let i=-2;i<=2;i++) d.plate(-.031*length+i*.136,s*.192*beam,.048,.514,P.void,5.831);
    d.put(bar,P.galv,.87,8.821,s*1.103,.046,3.092,.046);
    for(const f of side) {
      d.put(bar,bumper,length*s*.33,2.587,f*.541,.173,.411,.173);
      d.box(length*s*.33,f*.541,.526,.34,.108,bumper,2.771);
    }
  }
  d.box(x+.052*length,0,length*.109,beam*.314,.168,border,5.449);
  d.plate(x+.052*length,0,length*.103,beam*.269,window,5.629);
  d.box(.87,0,.711,.721,.158,paint,6.986);
  d.box(.87,0,.279,.281,.134,P.dark,9.214);
  d.put(bar,P.cream,.87,9.446,0,.114,.371,.114);
  d.bulb(.87,0,'white',.682,9.446);
  for(let i=0;i<6;i++)
    d.put(face,bumper,-.1*length,5.638+i*.113,beam*.28+.633,1.32,.066,1);
}

export function gantryCab(d,load,lights) {
  for(const s of side) {
    const z=load+s*1.729;
    const angle=s>0?0:Math.PI;
    for(const k of side) {
      d.put(face,window,6.25+k*.565,13.302,z,1.025,1.643,1,angle);
      d.put(face,window,6.25+s*1.218,13.302,load+k*.812,1.539,1.643,1,turn*s);
    }
    d.box(6.25,z,2.493,.11,.142,P.white,14.117);
    d.box(6.25+s*1.231,load,.11,3.479,.142,P.white,14.117);
    d.box(6.25,z,.116,.06,1.78,P.cream,12.344);
    d.box(6.25+s*1.224,load,.06,.117,1.78,P.cream,12.344);
    for(const f of side) d.box(6.25+s*1.199,load+f*1.715,.171,.171,1.881,P.cream,12.312);
    // Hooded lamps on the yellow trolley beam.
    for(const f of side) {
      const u=f*5.29,v=12.91*s;
      d.box(u,v,1.13,1.263,.275,P.steel,15.089);
      d.box(u,v,.861,.926,.132,P.white,14.977);
      d.bulb(u,v,'warm',1.01,14.924);
      lights?.pool(...d.where(u,v*.76),20,{kind:'white',gain:.257});
    }
    for(let i=0;i<6;i++) {
      const u=-3.6+i*1.44;
      d.put(face,P.dark,u,3.386,s*16.649,1.231,1.303,1,angle);
      for(let j=-1;j<=1;j++) d.put(face,P.steel,u,3.386+.37*j,s*16.692,1.138,.166,1,angle);
    }
    for(let i=0;i<8;i++) {
      const u=-3.65+i;
      d.put(face,amber,u,11.739,load+s*1.312,.37,.661,1,angle,.605);
    }
    d.put(face,P.white,-5.08,11.733,load+s*1.313,1.337,.315,1,angle);
    d.put(face,P.cream,5.14,11.733,load+s*1.313,1.081,.326,1,angle);
    d.box(-4.56,14.15*s,.646,.74,.521,P.steel,17.02);
    d.put(bar,amber,-4.56,17.668,14.15*s,.136,.31,.136);
  }
}

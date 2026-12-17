// Two small storm-washed outcrops. A timber crossing on concrete
// supports runs directly between the two raised landing aprons.
import {unitBox} from './target-core.js';
import {P,paint,hash} from './target-works.js';
import {solarBank} from './scenic-props.js';
import {porch,store,rainTank,racks,picnic} from './bank-courtyard.js';
import {lantern} from './bank-trail.js';
import {harbourPath,trip} from './harbour-path.js';
import {beacon,jetty} from './bank-light.js';

const girder=unitBox.toNonIndexed();
const patina = paint(0x746252,P.timber);
const mortar = paint(0xbab6a5,P.concrete);
const north=[-25,-58,2.59], south=[20,46,2.87];

function apron(d,r,seed) {
  d.cyl(0,0,r,.74,P.rockLight,-.739);
  d.cyl(0,0,r-.44,.16,mortar,-.151);
  for (let i=0;i<16;i++) {
    const yaw=(i+.5)*Math.PI/8;
    d.in(0,0,yaw,()=>{
      d.box(0,r*.977,r*.39,.51,.214,i%3?P.old:P.concrete,-.109);
      // Large tossed blocks interrupt the regular line at the base.
      for (const s of [-1,1]) {
        const height=1.04+.81*hash(i*s,seed);
        d.put(girder,P.rockLight,s*.08*r,height*.41-1.87,r+.07*r*hash(seed,i),
          2.3, height,2.1,.49*s,.34*hash(i,13),.18*s);
      }
    });
    const u=(i-7.5)*r*.125;
    const span=Math.sqrt(Math.max(0,(r-.73)**2-u*u));
    d.line(u,-span,u,span,.044,P.joint,.016);
    d.line(-span,u,span,u,.036,P.joint,.016);
    const theta=i*Math.PI/8;
    if (i===3 || i===11 || i===14) d.in(0,0,theta,()=>{
      d.box(0,r-1.1,1.17,.27,.13,P.dark,.024);
      for (const v of [-1,1]) d.pole(v*.34,r-1.1,.085,.219,P.steel,.164);
      d.stain('rut',.43,r-1.19,1.86,.7,theta,true,.042);
    });
    if (i%2) d.stain('rut',u,span*.7,1+1.73*hash(i,9),1+2.37*hash(i,21),.39,true,.026);
  }
}

function crossing(d,trips) {
  const [x,z,y] = north;
  const dx=south[0]-x, dz=south[1]-z;
  const a=Math.atan2(-dz,dx), span=Math.hypot(dx,dz)-33;
  const rise=south[2]-y, grade=Math.atan2(rise,span);
  const h=s=>y+s*rise/span;
  d.in(x,z,a,()=>d.in(18,0,0,()=>{
    function beam(start,end,v,width,height,paint,lift) {
      const u=.5*(start+end);
      d.put(girder,paint,u,h(u)+lift,v,(end-start)/Math.cos(grade),height,width,0,grade);
    }
    const piers=Math.ceil(span/6.54), walk=2.27;
    beam(0,span,0,walk,.19,patina,-.065);
    for (const side of [-1,1]) {
      beam(0,span,side*.84,.207,.38,P.old,-.309);
      for (const rail of [.54,1.09]) beam(0,span,side*1.063,.071,.077,P.cream,rail);
    }
    for (let i=0;i<=piers;i++) {
      const u=span*i/piers;
      d.box(u,0,.43,2.53,.17,P.concrete,h(u)-.568);
      for (const side of [-1,1]) {
        d.pole(u,.88*side,.189,h(u)+.23,P.old,-.77);
        d.pole(u,.88*side,.221,.81,P.rockDark,-.36);
        d.box(u,1.061*side,.094,.094,1.09,P.galv,h(u)+.04);
        if (i<piers) d.box(u+span/(2*piers),1.061*side,.072,.072,1.09,
          P.galv,h(u+span/(2*piers))+.04);
      }
      if (i%3===0) {
        d.box(u,-1.061,.154,.153,.296,P.steel,h(u)+1.104);
        d.box(u,-1.061,.154,.153,.12,P.white,h(u)+1.4);
        d.bulb(u,-1.061,'warm',.64,h(u)+1.523);
      }
    }
    const boards=Math.ceil(span/.36);
    for (let i=0;i<boards;i++) {
      const u=span*(i+.5)/boards;
      d.plate(u,0,span/boards-.021,walk-.07,i%4?P.earth:P.timber,h(u)+.048);
    }
    // The grade is small but visible at close range. Interpolate from
    // the two deck tops to keep the walker's feet on the planking.
    const path=harbourPath([[...d.where(.28,0),h(.28)+.048],
      [...d.where(span-.28,0),h(span-.28)+.048]]);
    trips.push(trip(path,{variant:4,phase:.218,speed:1.23,pause:32}));
  }));
}

export function rockHouses(d,trips,lights) {
  d.in(north[0],north[1],0,()=>{
    apron(d,22.2,18);
    beacon(d,lights,-1,-2,{length:15,width:10,height:16.8,yaw:-.26,seed:9});
    store(d,-11,-11,8.2,4.5,.62,P.roofGrey);
    solarBank(d,-14,5,{length:10.8,width:4.32,yaw:1.31,seed:34});
    solarBank(d,-1,14,{length:8.7,width:4.3,yaw:-.14,seed:56});
    rainTank(d,12,-6,1.6);
    picnic(d,10.8,12.7,.61,P.roofGrey);
    racks(d,12,5,.98);
    racks(d,15,3,.98);
    lantern(d,-4,-12,1.4,true);
    lantern(d,11,10,-1.9);
    jetty(d,-1,-17,1.39,18,1.57);
    jetty(d,-8,16,-1.797,19.3,1.8,-1);
  },north[2]);
  d.in(south[0],south[1],0,()=>{
    apron(d,17.6,29);
    porch(d,1.67,2,14.31,7.29,1.35,21);
    solarBank(d,-8,3,{length:12.23,width:4.72,yaw:1.35,seed:21});
    store(d,11,3,9,4.6,Math.PI+1.35,P.roofGrey);
    rainTank(d,8,-8,.99);
    racks(d,-1,-9,.29);
    lantern(d,-6,-8,.6,true);
    lantern(d,12,-3,-.57,true);
    jetty(d,-13,-4,Math.PI+.21,9.4,3.96);
  },south[2]);
  crossing(d,trips);
}

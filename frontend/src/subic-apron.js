// Raised apron. The doors and footways share the shed grid. The line
// of hoods lights the areas used by walkers between loading shifts.
import * as THREE from 'three';
import {P, paint, hash} from './target-works.js';

const sides=[-1,1], cream=paint(0xf0e4ad), road=paint(0x8a7b6b), safety=paint(0xf0ae32);
const pane=new THREE.PlaneGeometry(1,1).toNonIndexed();
const post=new THREE.CylinderGeometry(1,1,1,6,1,true).toNonIndexed();
const zinc=paint(0xc1c1bc,P.galv), trim=paint(0x385a73,P.steel);

// A shade hood over the door and a pair of dark bumpers low down.
export function loadingAisle(d,x,z,length,key) {
  d.in(x,z+27,0,()=>{
    const weather=key%3===1 ? P.roofBlue : P.galv;
    for(let j=-2;j<=2;j++) {
      const centre=j*length/5;
      d.box(centre,1.51,8.56,3.03,.217,weather,5.792);
      d.box(centre,3,8.63,.125,.33,P.steel,5.732);
      for(const s of sides) {
        const u=centre+3.65*s;
        d.box(u,1.03,.126,2.08,.417,P.steel,5.391);
        d.box(u,.317,.431,.391,1.1,P.rubber,.121);
        d.put(pane,safety,u,.93,.528,.427,.22,1);
      }
      d.put(pane,trim,centre,5.08,.228,5.57,.591,1);
      for(let t=-1;t<=1;t++)
        d.put(pane,P.glass,centre+t*1.81,5.08,.245,1.39,.438,1);
      d.plate(centre,12.1,.234,2.95,cream,.11);
      if(hash(key,j)>.32) {
        d.box(centre,2.06,1.64,.366,.163,P.white,5.629);
        d.bulb(centre,2.06,'warm',1.031,5.61);
      }
      // A single straight wheel track leaves the freshly patched slab.
      d.stain('rubber',centre+.83,10.9,.47,17.6,hash(key,j)*.088-.044,false,.114);
    }
    // Marked walking aisle between the apron and the older concrete.
    // Leave the gaps at the ends open to the side doors.
    for(const s of sides) d.line(-length/2,20+s*1.24,length/2,20+s*1.24,
      .172,s>0 ? cream : P.white,.103);
    const sign=(key%2 ? -1 : 1)*(length*.5-4.17);
    d.box(sign,.24,1.76,.52,2.53,trim,.04);
    d.box(sign,.512,1.58,.072,2.17,P.door,.066);
    d.box(sign,.619,.61,.067,.81,P.glass,1.16);
    d.box(sign,1.02,2.17,1.91,.19,zinc,2.53);
    d.box(sign,.64,1.8,.16,.44,trim,3.23);
    for(const u of [-.52,-.25,.06,.45])
      d.put(pane,cream,sign+u,3.45,.724,.15,.24,1);
    d.box(sign-1.41,.9,.268,.43,1.21,safety,.05);
    d.box(sign-1.41,.9,.32,.441,.192,P.dark,.792);
    const stamp=key+1;
    d.figures(String(stamp),sign,26,4.67,cream,.124);
  });
}

function office(d,lights) {
  d.in(-240,163.9,0,()=>{
    d.box(0,.011,3.95,.156,2.44,trim,.1);
    for(const s of sides) {
      d.box(.931*s,.123,1.787,.104,1.971,P.glass,.326);
      d.box(.108*s,.206,.057,.091,.661,P.cream,.867);
      d.box(2.481*s,-1.191,.11,1.883,1.74,P.glass,.681);
      d.box(2.484*s,.189,.213,.453,3.325,P.galv,.032);
      d.box(2.801*s,2.276,.428,.573,1.12,P.steel,.044);
    }
    d.box(0,.392,6.52,2.37,.279,trim,3.052);
    d.box(0,1.569,6.562,.116,.243,P.cream,3.32);
    d.box(0,.354,2.72,.971,.112,zinc,2.928);
    d.bulb(0,.83,'warm',1.13,2.91);
    for(const s of sides) {
      d.plate(17.3*s,.241,27.23,3.19,P.old,.061);
      d.plate(17.3*s,4.98,25.31,.31,cream,.083);
      for(let j=0;j<4;j++) {
        const x=s*(6.22+j*7.71);
        d.box(x,-1.431,.82,1.85,.642,P.kerb,.061);
        d.box(x,-1.431,.63,1.58,.421,P.lawn,.701);
        d.box(x,-2.25,1.324,.61,.127,P.steel,3.291);
        d.box(x,-2.097,.977,.37,.144,P.cream,3.146);
        d.bulb(x,-2.06,'warm',.93,3.116);
      }
      lights?.pool(-240+s*21,176,29,{kind:'white',gain:.31});
    }
    d.plate(0,18.1,5.21,20.89,P.tarmac,.088);
    for(let j=0;j<16;j++) d.plate(0,4.66+j*1.35,4.3,.548,P.white,.108);
  });
}

export function flood(d,lights,x,z,angle) {
  d.in(x,z,angle,()=>{
    d.box(0,0,.91,.93,.81,P.concrete);
    d.put(post,P.galv,0,7.267,0,.21,13.66,.21);
    d.box(0,0,3.94,.212,.213,P.steel,14.021);
    for(const s of sides) {
      d.box(.822*s,.231,1.54,.646,.912,P.steel,13.62);
      d.box(.822*s,.491,1.37,.211,.71,P.cream,13.63);
      d.bulb(.822*s,.563,'flood',1.22,13.896);
    }
    lights?.pool(...d.where(0,6),35,{kind:'white',gain:.36});
  });
}

export function apronServices(d,lights) {
  office(d,lights);
  // Standards are outside the running rails. Their light falls back
  // towards the pier among the apron traffic and the stacked boxes.
  for(let i=0;i<8;i++) {
    const z=11+i*54;
    flood(d,lights,383,z,-Math.PI/2);
    d.box(383,z+1.24,.546,.546,1.171,safety,.04);
    d.box(383,z+1.24,.632,.632,.176,P.dark,.724);
    for(let j=0;j<3;j++) d.plate(386,z+j*3,2.1,.18,cream,.091,.952);
  }
  for(let x=-146;x<348;x+=52) flood(d,lights,x,-60.35,Math.PI);
  for(let i=0;i<5;i++){
    const z=114+i*63;
    d.plate(81,z+36,445,2.77,road,.081);
    for(const s of sides) d.line(-134,z+36+s*1.11,300,z+36+s*1.11,.133,
      cream,.098,4.8,.916);
    for(let x=34;x<301;x+=97) {
      const u=x-26;
      d.stain('oil',u,z+29,3.7+hash(i,u)*3.44,2.71,.38,true,.093);
    }
  }
  for(const s of sides) {
    const z=-460+s*58;
    flood(d,lights,165,z,Math.PI/2);
    d.plate(167,z,2.57,24.44,P.old,.056);
  }
}

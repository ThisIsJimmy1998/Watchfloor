// Shaded verandas and long pitched roofs. The classroom blocks share a
// stone base and ridge colour. The door positions and wall panels vary.
import {P,paint,hash} from './target-works.js';

const plaster = [0xc1b49a,0xadaba1,0xd0bfa3,0xb5aea0].map(c=>paint(c,P.wall));
const tiles = [0xb1804e,0x934b39,0xa35842,0xb86c54,0x866e61].map(c=>paint(c,P.roofRed));
const painted = paint(0x5a7469,P.door);
const ochre = paint(0xcfab75,P.render);
const slate = paint(0x685755,P.roofDark);
const slab = paint(0xb6aea2,P.concrete);

export function hall(d,x,z,l,w,a,seed,tiers=1) {
  const bays = Math.max(5,Math.round(l/3.8)), span=l*.91, pitch=span/bays;
  const roof = tiles[seed%tiles.length], wall=plaster[seed%4], top=.269+3.21*tiers;
  const back=-.379*w, front=.228*w, mid=.5*(back+front);
  const door = Math.floor(bays*(.32+.36*hash(seed,19)));
  d.claim(x,z,l,w,1.79,a);
  let steps;
  d.in(x,z,a,()=>{
    d.box(0,0,l*.961,w*.927,.271,slab);
    d.box(0,mid,span,front-back,top-.25,wall,.25);
    for (let j=0;j<tiers;j++) {
      const y=.271+3.21*j;
      d.box(0,mid,span+.269,front-back+.27,.24,P.render,y);
      d.box(0,.351*w,l*.937,.228*w,.189,slab,y+3.021);
      for (let i=0;i<=bays;i++) {
        const u=-span*.5+pitch*i;
        d.box(u,.427*w,.21,.22,3.021,wall,y);
        d.box(u,.427*w,.269,.276,.417,P.render,y);
        if (i===bays) break;
        const v=u+pitch*.5;
        if (i===door) {
          d.box(v,front,.489*pitch,.127,2.194,painted,y);
          d.box(v,front+.081,.346*pitch,.089,.62,P.glass,y+1.22);
          d.box(v,front+.111,.062,.089,2.194,P.galv,y);
          d.box(v,front+.21,.81,.214,.121,P.white,y+2.68);
          if (j===0) {
            d.box(v,.476*w,pitch*.78,.81,.133,P.kerb);
            d.box(v,.464*w,pitch*.78,.58,.119,slab,.133);
            d.bulb(v,front+.268,'warm',.79,y+2.633);
            steps=[d.where(v,.463*w),d.where(v,w*.5+1.67)];
          }
        } else {
          d.box(v,front,pitch*.684,.171,1.36,painted,y+.96);
          d.box(v,front+.087,pitch*.592,.112,1.21,P.glass,y+1.03);
          d.box(v,front+.139,.063,.08,1.29,P.cream,y+.99);
          d.box(v,front+.136,pitch*.719,.334,.109,ochre,y+.875);
        }
        d.box(v,back,pitch*.637,.113,1.164,P.glass,y+1.24);
        d.box(v,back-.162,pitch*.745,.536,.137,P.render,y+2.481);
        d.box(v,back-.095,.094,.059,1.164,P.cream,y+1.24);
        if (j===0 && hash(i,seed)<.36) d.box(v+.17*pitch,back-.31,.92,.61,.59,P.fresh,y+.394);
        if (j>0) {
          d.box(v,.421*w,pitch,.126,.132,P.steel,y+.923);
          for (let k=1;k<6;k++) d.box(u+pitch*k/6,.421*w,.054,.057,.925,P.cream,y);
        }
      }
      if (j>0) d.box(0,.339*w,span,w*.28,.172,P.concrete,y-.058);
      for (const s of [-1,1]) {
        const u=s*span*.5;
        d.box(u,mid,.12,w*.373,1.19,P.glass,y+1.19);
        d.box(u+.059*s,mid,.12,.134,1.26,P.galv,y+1.155);
        d.box(u+.118*s,mid,.63,.417*w,.12,P.cream,y+2.48);
        d.box(u+.064*s,back,.118,.143,3.22,P.pipe,y);
        d.box(u,.324*w,.14,w*.19,.952,wall,y);
      }
    }
    d.box(0,0,l*.988,w*.98,.204,slate,top-.123);
    d.taper(0,0,l,w,.153*w,roof,top+.078,0,.819,.026);
    d.box(0,0,l*.826,.35,.183,roof,top+.153*w+.011);
    for (const s of [-1,1]) {
      d.box(0,w*.49*s,l,.141,.19,P.galv,top-.108);
      d.box(.317*l*s,-.18*w,1.97,1,.57,P.render,top+.078*w);
      d.box(.317*l*s,-.18*w,2.17,1.12,.122,slate,top+.078*w+.57);
    }
  });
  return steps;
}

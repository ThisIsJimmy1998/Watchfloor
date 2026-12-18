// Approximate game geometry inspired by the two parallel concrete landings
// in the beach references. Distances are invented, in the Sanya REF frame.
// Local +z runs a little west of south. The strand crosses at z=150–185.
import {P, paint} from './target-works.js';

const X = 9320, Z = -1298, yaw = -.22;
const point = (x,z) => [X+x*Math.cos(yaw)+z*Math.sin(yaw), Z-x*Math.sin(yaw)+z*Math.cos(yaw)];
const fingers = [[-200, 952], [200, 928]];
// Keep the moored craft aligned with the actual deck edges. These
// small background vessels are separate from the sortie at Yulin.
export const landingBerths = [
  [-226,733,'missileboat'],[-174,560,'fac'],[174,766,'missileboat'],[226,676,'fac'],
].map(([x,z,kind],i) => ({at:point(x,z),kind,heading:(i%2 ? 180 : 0)-yaw*180/Math.PI}));

export const landingRoad = [[9540,-2100], point(0,-270), point(0,-57)];

export function reserveLandings(raster, busy) {
  // Include room for projecting resort wings and gardens on the neighbouring lots.
  raster.band([point(-410,0),point(410,0)], 310, busy);
}

export function yalongLandings(d) {
  const stripe = paint(0xe4d08d), white = paint(0xe2e0d6);
  d.in(X,Z,yaw,() => {
    // A through lane, loading courts, low workshops and a gatehouse.
    d.claim(0,0,550,116,6);
    d.plate(0,0,550,116,P.concrete,.118);
    d.plate(0,14,536,14,P.old,.136);
    for (const side of [-1,1]) {
      const x = 115*side;
      d.box(x,-23,86,32,7,P.wall,.12);
      d.box(x,-23,89,34,.62,side<0 ? P.roofGrey : P.roofBlue,7.12);
      for (let i=-2;i<=2;i++) {
        d.box(x+16*i,-7,9,.3,5.4,P.door,.14);
        d.plate(x+16*i,-23,4,23,P.galv,7.78);
      }
      for (let i=0;i<=8;i++) d.plate(side*(221+i*5),-10,.22,14,white,.15);
      for (const pos of [40,98,156]) d.plate(side*pos,36,41,14,P.fresh,.14);
    }
    d.box(14,-45,10,12,3.7,P.cream,.12);
    d.box(14,-45,12,14,.4,P.roofGrey,3.82);
    for (const [x,end] of fingers) d.in(x,0,0,() => {
      // Narrow causeway through the sand and shallows, wider working deck
      // to seaward. Leave open water visible between the concrete bents.
      const split=360, deck=.22;
      d.claim(0,133,21,154,5);
      for (const [start,stop,width] of [[56,split,19],[split,end,31]]) {
        const mid=(start+stop)/2, len=stop-start;
        d.box(0,mid,width,len,1.22,P.concrete,deck-1.22);
        d.plate(0,mid,11,len,P.old,deck+.025);
        for (const s of [-1,1]) d.plate(s*(width/2-1.1),mid,.32,len,stripe,deck+.055);
        for (let z=start+12;z<stop;z+=24) {
          d.plate(0,z,width-.6,.21,P.joint,deck+.04);
          d.plate(0,z+4,.25,5,white,deck+.055);
          if (z<184) continue;
          d.box(0,z,width-1,1.5,3.6,P.old,-4.6);
          if (start!==split) continue;
          for (const s of [-1,1]) {
            d.box(s*15.75,z,.8,2.8,3.7,P.rubber,-3.75);
            d.box(s*13.45,z,1.1,1.4,.9,P.dark,deck);
          }
        }
      }
      for (let z=124;z<end;z+=100) {
        const x=z<split ? 7 : 10;
        d.box(x,z,.26,.26,8,P.steel,deck);
        d.box(x-.6,z,1.5,.52,.3,P.galv,deck+8);
        d.bulb(x-1,z,'street',1.05,deck+8);
      }
      d.box(12,end-4,1,1,3,P.white,deck);
      d.bulb(12,end-4,'red',1.3,deck+3);
    });
  });
}

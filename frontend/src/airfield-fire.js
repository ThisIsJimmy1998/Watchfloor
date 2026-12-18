import * as THREE from 'three';
import {P} from './target-works.js';
const sides=[-1,1];

// Civil fire appliance for the airfields. Keep the ladder
// stowed on the hose bed and all the lamps unlit.
export function fireEngine(d, body=P.red) {
  const tyre=new THREE.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2);
  d.plate(0,0,8.68,2.53,P.patch,.019);
  d.box(0,0,8.44,1.93,.44,P.dark,.58);
  d.box(-1.19,0,6.06,2.54,.28,P.galv,1.03);
  d.box(-1.19,0,5.97,2.5,1.88,body,1.31);
  d.box(2.98,0,2.38,2.47,1.23,body,.99);
  d.taper(3,0,2.34,2.41,1.04,P.glass,2.22,0,.87,.93,-.05);
  d.box(2.88,0,2.29,2.48,.19,P.white,3.25);
  d.box(3.35,0,.41,2.07,.19,P.dark,3.44);
  d.box(4.24,0,.26,2.54,.25,P.white,.79);
  d.box(4.19,0,.09,1.39,.63,P.roofDark,1.16);
  for(const side of sides) {
    for(const x of [-3.21,-1.89,2.96]) {
      d.put(tyre,P.rubber,x,.55,side*1.09,.55,.55,.41);
      d.put(tyre,P.steel,x,.55,side*1.31,.27,.27,.045);
    }
    d.box(4.18,side*.97,.1,.39,.29,P.white,1.27);
    d.box(3.35,side*.76,.39,.59,.19,P.red,3.63);
    d.box(2.09,side*1.12,.26,.15,1.22,body,2.1);
    d.box(3.87,side*1.31,.17,.27,.44,P.dark,2.42);
    d.box(2.99,side*1.24,2.24,.04,.21,P.white,1.68);
    d.box(-1.19,side*1.26,5.98,.04,.22,P.white,1.47);
    for (let i=0;i<4;i++) {
      const x=-3.38+i*1.45;
      d.box(x,side*1.274,1.27,.05,1.23,P.galv,1.76);
      for(let j=0;j<4;j++) d.box(x,side*1.31,1.26,.034,.044,P.steel,1.81+j*.21);
    }
    d.box(-1.19,.34*side,5.9,.12,.22,P.steel,3.27);
    d.box(-1.19,.95*side,5.41,.34,.35,P.white,3.19);
  }
  for(let i=0;i<15;i++) d.box(-3.81+i*.37,0,.07,.68,.07,P.galv,3.37);
}

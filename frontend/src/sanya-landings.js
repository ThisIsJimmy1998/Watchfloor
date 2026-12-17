// Local fittings at the river passenger landings and the freight yard.
// The ferry and brow share a datum with the quay, 3.02 m above sea level.
import {unitBox, tone} from './target-core.js';
import {P, paint} from './target-works.js';
import {ferry} from './harbour-craft.js';
import {apronBank} from './coastal-lighting.js';
import {delivery, liftTruck, stockpile, truckBays} from './harbour-detail.js';

const sides = [-1, 1];
const safety = paint(0xe3b040), chalk = paint(0xd6d3c4);
const enamel = tone(0x347a94, .87, .54), canvas = tone(0xe7e6d8,.36,.56);
const length = 88, beam = 16, water = -2.85;
const deck = .39, sill = water + 3.82;
const half = Math.PI / 2;

// A level sill clears the sheer of the hull. The sloping brow rests on
// a small roller at the landing, with a hinged plate over the joint.
function brow(d,x) {
  const foot = 9.934, top = beam/2 + .12;
  const run = foot-top, rise = sill-deck, pitch = Math.atan2(rise,run);
  const span = Math.hypot(run,rise);
  const middle = (top+foot)/2;
  d.box(x,7.43,1.92,1.39,.168,P.galv,sill-.144);
  d.plate(x,7.43,1.82,1.32,P.steel,sill+.022);
  d.put(unitBox,P.galv,x,(deck+sill)/2-.063,middle,1.92,.147,span+.046,0,0,pitch);
  d.box(x,foot,1.94,.323,.091,P.galv,deck-.046);
  for(const sign of sides) {
    const u = x+sign*.907;
    for(let i=0; i<3; i++) {
      const t=i/2;
      d.box(u,top+run*t,.073,.071,.992,canvas,sill-rise*t);
    }
    d.box(u,7.531,.073,1.284,.091,canvas,sill+.95);
    for(const off of [.52,.962])
      d.put(unitBox,off>.7 ? canvas : P.galv,u,(deck+sill)/2+off,middle,
        .071,.076,span+.094,0,0,pitch);
  }
  for (let i=1; i<8; i++)
    d.put(unitBox,P.steel,x,sill-i*rise/8+.027,top+i*run/8,1.667,.039,.06,0,0,pitch);
  d.bulb(x,6.98,'warm',1.21,water+6.06);
}

// A narrow stretch of covered boardwalk on piles. Place both walks
// between the existing quay bollards at each mooring. The far end
// slopes down to the local riverside pavement.
function boardwalk(d,x) {
  const first=18.8, last=44.8, middle=(first+last)/2;
  d.box(x,middle,4.64,last-first,.527,P.concrete,deck-.527);
  d.plate(x,middle,4.18,last-first-.05,P.fresh,deck+.012);
  d.put(unitBox,P.concrete,x,.222,last+1.034,4.64,.126,2.16,0,0,.105);
  for (const sign of sides) {
    const u=x+sign*2.161;
    d.box(u,middle,.326,last-first,.181,P.fresh,deck);
    for(const y of [.848,1.427])
      d.box(u,middle,.081,last-first,.078,canvas,y);
    d.box(u,middle,.14,last-first,.181,enamel,3.389);
    d.put(unitBox,enamel,x+sign*1.237,3.818,middle,2.541,.126,27.362,0,-sign*.193);
    d.put(unitBox,canvas,x+sign*1.237,3.714,middle,2.541,.086,27.362,0,-sign*.193);
    d.box(x+sign*2.497,middle,.109,27.44,.206,canvas,3.438);
    for(let i=0;i<=10;i++) {
      const z=first+(last-first)*i/10;
      if(i%2) d.box(u,z,.086,.088,.913,canvas,.556);
      else {
        d.box(u,z,.232,.221,3.02,enamel,.544);
        d.box(u,z,.291,.29,.544,canvas,.548);
        d.box(u,z,.271,.271,.099,canvas,2.481);
      }
    }
  }
  d.box(x,middle,.232,27.61,.174,canvas,3.999);
  for(let i=0;i<=5;i++) {
    const z=first+(last-first)*i/5;
    d.box(x,z,4.41,.167,.151,canvas,3.389);
    d.box(x,z,1.52,.344,.113,P.white,3.29);
    d.bulb(x,z,'warm',1.09,3.234);
    if(i>0 && i<4) {
      d.box(x,z,4.661,.775,.618,P.old,-.746);
      for(const side of sides) {
        d.box(x+side*1.786,z,.746,.734,4.25,P.old,-4.82);
        d.box(x+side*1.786,z,.804,.793,.815,P.rockDark,-3.41);
      }
    }
  }
}

export function passengerLanding(d,x,z,yaw) {
  return d.in(x,z,yaw,()=>{
    ferry(d,0,0,length,0,water,beam);
    d.bulb(.208*length+.803,0,'cool',.868,water+15.682);
    for (const side of sides) {
      d.bulb(.208*length+.264,side*6.52,'warm',.873,water+12.528);
      for(const u of [-.222*length,.175*length]) {
        d.bulb(u,side*7.56,'cool',.893,water+9.31);
        if(side<0) d.bulb(u,side*6.98,'warm',1.21,water+6.06);
      }
    }
    d.box(0,14.3,68,9,.768,P.old,deck-.768);
    d.plate(0,14.3,67.73,8.81,P.concrete,deck+.013);
    d.plate(0,10.51,67.82,.18,safety,deck+.025);
    for(let i=-5;i<=5;i++) {
      const u=i*6.32;
      d.box(u,14.3,.892,8.98,.654,P.old,-1.03);
      for(const edge of [10.92,17.74]) {
        d.box(u,edge,.815,.812,4.13,P.old,-4.98);
        d.box(u,edge,.862,.852,.65,P.rockDark,-3.397);
      }
      d.box(u,9.28,2.125,1.124,3.175,P.rubber,-3.008);
      d.box(u,8.659,1.679,.217,3.036,P.dark,-2.94);
      for (const y of [-2.205,-.628])
        d.box(u,8.599,1.857,.118,.184,P.black,y);
      if (i<5) d.plate(u+3.16,14.31,.075,8.71,P.joint,deck+.018);
    }
    for(const side of sides) {
      const bow=side>0, u=31.6*side;
      d.box(u,11.17,1.48,1.046,.183,P.steel,deck);
      d.pole(u,11.17,.335,.506,P.dark,deck+.18);
      d.pole(u,11.17,.437,.095,P.plant,deck+.67);
      d.mooring((bow ? .362 : -.433)*length,(bow ? .219 : .364)*beam,bow ? 1.837 : 1.618,
        u,11.17,.919,.172);
      boardwalk(d,side*12);
      d.in(side*30.2,17.264,0,()=>d.lamps(0,0,0,0,1,6.43),deck);
      d.box(side*33.86,14.3,.243,8.97,.161,P.fresh,deck);
      for(let i=0;i<=5;i++) d.box(side*33.86,9.93+i*1.73,.119,.12,.97,canvas,deck+.157);
      for(const y of [.941,1.484])d.box(side*33.86,14.3,.119,8.91,.096,canvas,y);
    }
    for(const u of [-.222*length,.175*length]) brow(d,u);
  });
}

function craneTrack(d) {
  for (const side of sides) {
    d.plate(0,8+side*6.94,226,.237,safety,.048);
    d.plate(0,8+side*5.25,226,.846,P.dark,.041);
    d.box(0,8+side*5.25,226,.238,.087,P.steel,.048);
    for(let i=-10;i<=10;i++)
      d.plate(i*10,8+side*5.25,.393,.611,P.steel,.103);
    for (const x of [-112,112]) {
      d.box(x,8+side*5.25,1.208,1.06,.655,P.dark,.115);
      d.box(x,8+side*5.25,.936,1.179,.184,P.plant,.646);
    }
    d.in(side*60,8,0,()=>d.portalCrane(0,0,{slew:side<0 ? .47 : 1.1}),.136);
  }
  for(let i=-12;i<=12;i++) {
    d.line(9*i-1.7,.059,9*i-.758,.91,.218,safety,.055);
    d.line(9*i+.758,.059,9*i+1.7,.91,.218,safety,.055);
  }
}

export function freightQuay(d,lights) {
  d.plate(0,55,476,101,P.concrete,.041);
  d.line(-232,98,231,98,.212,chalk,.062,4,3);
  for(const x of [-60,60]) {
    d.plate(x,66,.212,25,chalk,.062);
    d.plate(x,70,1.06,1.06,safety,.065,Math.PI/4);
  }
  d.in(0,0,0,()=>{
    d.containers(0,66,8,4,2,{seed:3,detailed:true});
    d.shed(-170,61,90,36,11,{roof:P.roofBlue,doors:4,seed:9});
    d.shed(170,59,70,30,10,{roof:P.roofGrey,doors:3,seed:10});
    stockpile(d,-98,52,'tarp',5,3,48);
    stockpile(d,102,54,'form',7,4,49);
    truckBays(d,-88,84,6,120,Math.PI);
    truckBays(d,99,78,5,288,0);
    delivery(d,-71,58,-half,8);
    delivery(d,74,55,half,4,false);
    liftTruck(d,-58,77,.69,true);
    liftTruck(d,27,77.8,-1.782);
    delivery(d,159.32,85.404,-half,13);
    delivery(d,-181.25,88,-half,1,false);
    for (const u of [-222,-114,-42,52,120,219])
      apronBank(d,lights,u,103,18,68,74);
  },.046);
  // Keep the crane apron below the riverside road and level with
  // the adjacent quay. The breaks between loads admit foot traffic
  // from the two walkways on the north ferry pier.
  d.in(0,0,0,()=>{
    craneTrack(d);
    stockpile(d,-169,10,'plate',7,3,4);
    stockpile(d,127.5,10.45,'tarp',4,3,7);
    stockpile(d,198,10.45,'form',7,3,12);
    liftTruck(d,-118,9,.461,true);
    liftTruck(d,180,3.111,-.731);
    delivery(d,-158,20,.13,7,false);
    d.line(-235,22.811,236,22.811,.186,safety,.032);
    d.lamps(-213,23.544,215,23.544,8);
    for(const u of [-213,-117,118,213])
      apronBank(d,lights,u,.036,14,25,48);
  },.176);
}

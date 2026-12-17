// The east-bank sheds follow the street grid. Let the shared canopy,
// gate, and yard geometry cast shadows in the same batch as the walls.
import * as THREE from 'three';
import {P, paint, hash} from './target-works.js';
import {van} from './airfield-vehicles.js';
import {carPark} from './subic-parked.js';
import {flood} from './subic-apron.js';

const panel=new THREE.PlaneGeometry(1,1).toNonIndexed();
const oxide=paint(0x725342,P.timber), pale=paint(0xd4b58c,P.timber);
const hazard=paint(0xdfad43), stripes=paint(0xe4dfca), track=paint(0x8f887c);
const sign=paint(0x396283,P.steel), sides=[-1,1], turn=Math.PI/2;

export function depotDoor(d,lights,u,v,key,cap) {
  d.in(u,v,0,()=>{
    // A pressed fascia, overhead bulkhead lamp and rubber stops in
    // front of each roller door. Keep the truck bay in the middle open.
    d.plate(0,3.38,12.36,6.91,P.steel,5.368);
    d.box(0,6.92,12.4,.223,.39,cap,5.338);
    d.box(0,3.33,2.06,.34,.15,P.white,5.508);
    if(hash(key,32)>.17) {
      d.bulb(0,3.33,'flood',1.12,5.456);
      lights.pool(...d.where(0,6.27),18,{kind:'white',gain:.26});
    }
    for(const s of sides) {
      d.box(4.37*s,.377,.57,.282,1.371,P.rubber,.07);
      d.put(panel,hazard,4.37*s,1.18,.533,.568,.22,1);
      d.put(panel,sign,3.792*s,3.92,.302,1.82,.627,1);
      d.put(panel,P.glass,1.75*s,3.18,.32,2.21,.542,1);
      d.put(panel,P.steel,1.75*s,3.18,.34,.113,.558,1);
    }
    for(let j=-2;j<=2;j++)
      d.put(panel,P.joint,0,2.67+j*.934,.296,9.45,.081,1);
    const a=hash(key,5);
    d.stain('grime',.21,6.82,8.86,12.416,a*.17-.085,true,.076);
    d.plate(-.858,7.7,.414,13.74,track,.084,(a-.5)*.073);
    if(a>.52) {
      d.stain('rubber',2.34,8.53,.377,16.226,(a-.72)*.101,false,.098);
      d.stain('rubber',-.47,8.53,.45,16.237,(a-.72)*.101,false,.098);
    }
    if(a<.6) d.plate(.82,7.065,.341,12.6,P.joint,.085,.04);
  });
}

export function gables(d,length,width,rise,roof,count) {
  for(const s of sides) {
    const ex=s*(length/2+.04);
    d.put(panel,P.render,ex,rise*.43,0,width,.515*rise,1,s*turn);
    d.put(panel,P.glass,ex+s*.043,rise*.76,0,width*.83,1.19,1,s*turn);
    for(let j=-3;j<=3;j++)
      d.put(panel,P.galv,ex+s*.09,rise*.76,j*width*.127,.247,1.43,1,s*turn);
    for(let j=0;j<count;j++) {
      const skip=width/count;
      const v=-width*.5+skip*(j+.5);
      d.put(panel,P.door,ex+s*.12,rise*.76,v,Math.min(skip*.61,5.18),2.01,1,s*turn);
      for(let i=-1;i<=1;i++)
        d.put(panel,P.rockDark,ex+s*.14,rise*.76+.51*i,v,Math.min(skip*.56,5.03),.18,1,s*turn);
    }
    d.put(panel,roof,0,rise-.356,s*(width*.5+.21),length+1.64,.733,1,s<0?Math.PI:0);
  }
  // Narrow northlight across the opposite elevation.
  d.put(panel,P.glass,0,rise-2.08,-width*.5-.09,length-3,1.16,1,Math.PI);
  const n=Math.max(4,Math.ceil(length/11));
  for(let j=1;j<n;j++)
    d.put(panel,P.galv,(j/n-.5)*length,rise-2.08,-width*.5-.13,.286,1.38,1,Math.PI);
}

function stock(d,lights,x,z,yaw,seed,bays) {
  d.in(x,z,yaw,()=>{
    const length=bays*15;
    d.plate(0,0,length+2,35,P.joint,.083);
    for(const side of sides) {
      d.plate(0,side*16.67,length,.19,hazard,.101);
      d.plate(0,side*4.53,length,.17,stripes,.101);
      d.plate(0,side*2.482,length,.37,track,.094);
    }
    for(let i=0;i<=bays;i++) {
      const u=-length/2+i*15;
      for(const s of sides) d.plate(u,s*10.42,.22,11.79,stripes,.099);
      if(i===bays) continue;
      const key=seed+i*41;
      for(const s of sides) {
        d.plate(u+7.52,s*15.63,14.96,.118,track,.151);
        d.stain('grime',u+7.31,s*11,16.96,10.21,.043,true,.114);
      }
      for(let j=0;j<4;j++) {
        const w=hash(key,j);
        if(w<.27) continue;
        const v=-14.27+j*2.55;
        const y=1.4+1.61*w;
        d.box(u+7.49,v,11.83,2.31,y,j%3 ? P.timber : pale,.09);
        for(const e of [-3.6,-1.04,1.04,3.6]) d.plate(u+7.49+e,v,.146,2.3,P.steel,y+.115);
        for(const e of [-.57,0,.57]) d.plate(u+7.49,v+e,11.82,.077,oxide,y+.125);
      }
      for(let j=-1;j<=1;j++) {
        const w=hash(key,31+j), u0=u+7.5+3.83*j;
        if(w<.31) continue;
        const h=1.36+.94*w;
        d.box(u0,10,2.95,6.4,.241,oxide,.087);
        d.box(u0,10,2.74,5.543,h,w>.75 ? P.cream : P.fresh,.335);
        for(const e of sides) d.plate(u0,10+1.33*e,2.73,.11,P.steel,h+.368);
      }
    }
    d.line(-length/2,0,length/2,0,.18,hazard,.11,4.11,2.3);
    if(length<76) flood(d,lights,1,-17.89,0);
    else for(const sign of sides) flood(d,lights,length*.32*sign,-17.89*sign,sign>0?0:Math.PI);
  });
}

function distribute(d,lights,x,z,yaw,seed,bays) {
  d.in(x,z,yaw,()=>{
    const length=5.9*bays;
    d.plate(0,0,length+5,24.9,P.old,.086);
    for(let i=0;i<=bays;i++) {
      const u=(i-bays/2)*5.9;
      d.plate(u,-3.6,.21,14.4,stripes,.109);
      d.plate(u,8.9,.28,2.95,hazard,.112,-.57);
      if(i===bays) continue;
      if(hash(seed,i)>.32) {
        const k=hash(seed+14,i);
        van(d,u+2.94,-5.05+k*1.67,turn,k>.21,.091);
        d.plate(u+2.94,-4.23,2.248,5.1,P.joint,.112);
      }
    }
    for(const z of [-11,3.7]) d.plate(0,z,length+.2,.18,stripes,.116);
    for(const s of sides) d.plate(0,5.63+s*1.21,length,.178,stripes,.119);
    for(let i=0;i<bays;i++) {
      const x=5.9*(i+.5-bays/2);
      d.stain('rubber',x,-3.22,.44,12.66,hash(seed+3,i)*.073-.031,false,.097);
      if(hash(seed+71,i)>.55) d.stain('grime',x+.46,-7.73,3.62,2.14,.427,true,.119);
    }
    flood(d,lights,-length/2+1.25,11.2,Math.PI);
    if(length>61) flood(d,lights,length/2-1.25,11.2,Math.PI);
  });
}

export function easternFreight(d,lights,trees) {
  stock(d,lights,568,-1280,turn,91,4);
  stock(d,lights,606,-1483,-turn,92,9);
  stock(d,lights,995,382,-turn,93,7);
  stock(d,lights,1032,-295,turn,94,9);
  distribute(d,lights,755,-1307,0,96,18);
  distribute(d,lights,723,-1111,-turn,97,8);
  distribute(d,lights,955,-851,-.425,98,12);
  distribute(d,lights,947,-1104,turn,99,11);
  distribute(d,lights,1044,-838,-turn,100,8);
  // Painted walkways link the cold store and the adjacent loading doors.
  // Restrict their height at the raised pavement by the passenger pier.
  for(const [x,z,length,yaw,h] of [
    [836,-978,134,0,.115],[843,-1054,146,.037,.099],
    [1234,-554,182,turn,.079],[537,-1063.6,177,Math.PI,.102]
  ]) {
    d.in(x,z,yaw,()=>{
      d.plate(0,0,length,3.08,track,h);
      for(const s of sides) {
        d.line(-length/2,s*1.28,length/2,s*1.28,.143,hazard,h+.018);
        d.line(-length/2,s*1.05,length/2,s*1.05,.105,stripes,h+.018,3.02,2.11);
        d.stain('grime',16*s,s*3.6,length*.681,3.66,.044*s,false,h+.011);
      }
      for(let i=13;i<length-6;i+=38) {
        const u=i-length/2;
        d.box(u,2.16,.154,.154,4.51,P.galv,.057);
        d.box(u,1.936,.419,1.221,.201,P.roofDark,4.392);
        d.box(u,1.693,.327,.632,.113,P.fresh,4.279);
        d.bulb(u,1.69,'warm',.917,4.236);
        lights.pool(...d.where(u,0),23,{kind:'warm',gain:.285});
      }
    });
  }
  // Staff parking between sheds and the gatehouse.
  for(const [x,z,columns,rows,seed] of [
    [467,-1253,12,3,107],[602,-1378,16,3,109],[799,-1036,23,1,113],
    [1201,-159,12,3,127],[1127,-546,6,5,131],[1098,-1285,23,1,137],
    [961,-1016,18,4,139]
  ]) {
    carPark(d,x,z,columns,rows,seed,.63,.033);
    flood(d,lights,x-columns*1.3-3,z,turn);
  }
  for(const [x,z,yaw,n] of [[1122,-420,turn,10],[633,-1502,-turn,12],
    [985,276,0,4],[773,-1281,0,10],[964,-977,0,6]]) {
    d.in(x,z,yaw,()=>{
      const length=9.8*n;
      d.plate(0,0,length+2.6,4.6,P.kerb,.131);
      d.plate(0,0,length+2,3.61,P.lawn,.146);
      for(let i=0;i<n;i++) {
        const [u,v]=d.where(9.8*(i+.5-n/2),.55*hash(i,x));
        trees.push({x:u,z:v,y:3.11,r:2.1+hash(i,x)*1.84,palm:i%3===1});
      }
    });
  }
}

// Insulated trailers wait beside the cooler stores. Their wheels and
// folding supports leave a visible gap between the box and the apron.
const wheel=new THREE.CylinderGeometry(1,1,1,9).rotateZ(turn);
export function insulatedVan(d,x,z,tint) {
  d.in(x,z,.142,()=>{
    d.box(0,0,1.74,12.914,.42,P.dark,.704);
    d.box(0,0,2.61,13,2.8,tint,1.12);
    d.plate(0,0,2.48,12.89,P.roofGrey,3.951);
    d.box(0,-6.69,1.822,.58,2.089,P.fresh,1.524);
    d.box(0,-6.993,1.649,.048,.623,P.dark,2.718);
    for(let j=0;j<6;j++)
      d.put(panel,P.galv,0,2.79+j*.094,-7.028,1.57,.031,1,Math.PI);
    d.box(0,6.571,2.456,.139,2.633,P.galv,1.18);
    d.box(0,6.672,2.576,.194,.153,P.steel,.644);
    d.box(0,-3.47,1.761,.219,.406,P.dark,.607);
    for(const s of sides) {
      d.box(s*.831,-3.47,.184,.225,.89,P.steel,.108);
      d.box(s*.831,-3.47,.366,.411,.056,P.dark,.094);
      d.box(s*.623,6.668,1.16,.073,2.556,tint,1.214);
      d.box(s*.329,6.778,.064,.124,2.493,P.dark,1.25);
      d.put(panel,P.red,s*1.049,.863,6.568,.326,.137,1);
      for(const v of [3.28,4.52,5.76]) {
        d.put(wheel,P.rubber,s*1.025,.611,v,1.024,.48,1.024);
        d.put(wheel,P.steel,s*1.214,.611,v,.612,.15,.612);
      }
      d.put(panel,sign,s*1.315,1.417,0,12.91,.198,1,s*turn);
      d.put(panel,P.galv,s*1.317,3.874,0,13.05,.093,1,s*turn);
      d.put(panel,sign,s*1.322,3.122,-4.372,2.22,.581,1,s*turn);
      for(let i=-6;i<=6;i++)
        d.put(panel,P.galv,s*1.327,2.541,i,.061,2.64,1,s*turn);
    }
  });
}

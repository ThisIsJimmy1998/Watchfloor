// Shared fixed scenery around the Fiery Cross flight line. Both apron
// surfaces stand 30 cm above the fill that carries the hangars.
import * as THREE from 'three';
import {fireEngine} from './airfield-fire.js';
import {P,paint,hash} from './target-works.js';
const sides=[-1,1], gold=paint(0xeca937), white=paint(0xf4ede0);
const curb=paint(0x786f60), stripe=paint(0xe6c376);
const cutGrass = [paint(0x858760,P.lawn),paint(0x767a57,P.lawn)];
const roofs = [P.roofFlat,P.steel,P.roofGrey];

// The service street ends at the west side of this turning area. The
// opposite side of the pad faces a blast fence, with no way through.
export function helipadAccess(d) {
  d.in(-520,-10,0,()=>{
    d.plate(0,0,46,46,P.concrete,.05);
    d.helipad(0,0,13);
    d.plate(-34,0,22,32,P.old,.05);
    for (let i=-3;i<=3;i++) {
      d.plate(0,i*5.75,46,.086,P.joint,.059);
      d.plate(i*5.75,0,.086,46,P.joint,.059);
    }
    for (const side of sides) {
      for(let k=-16;k<=16;k+=4) {
        d.plate(k,side*19,2.5,.34,white,.073);
        d.plate(side*19,k,.34,2.5,white,.073);
      }
      d.plate(-34,side*15.4,20,.22,gold,.091);
      for(const k of [-13,0,13]) {
        d.plate(side*21,k,.58,.58,P.steel,.081);
        d.plate(k,side*21,.58,.58,P.steel,.081);
        d.bulb(side*21,k,'green',.47,.19);
        d.bulb(k,side*21,'green',.47,.19);
      }
    }
    d.plate(-25,0,.34,30.8,gold,.092);
    for(let i=0;i<14;i++) d.plate(-26.4,-13+i*2,2.69,.23,gold,.089,-.69);
    // Vehicle bays at the back of the turning area keep the H clear.
    for(let i=0;i<5;i++) d.plate(-37+i*3.1,-12,.18,6.2,white,.089);
    d.plate(-30.8,-8.9,12.6,.18,white,.089);
    d.stain('grime',0,0,26,25,.4,true,.083);
    d.stain('rubber',-36,6,11,9,-.86,true,.167);
  });
}

// Leave clear the apron itself. All vertical detail fits against the
// threshold or on the shelter. Only paint and joints cross the stands.
export function shelterRow(d,x,z,open,onBays) {
  d.hangars(x,z,6,26,34,9,{open,recess:11,onBays});
  for(let i=0;i<6;i++) {
    const u=x+(i-2.5)*26;
    d.in(u,z+17,0,()=>{
      const raised=open.includes(i);
      const seed=u+17;
      d.plate(0,.53,23,1.04,P.steel,.329);
      for(const k of [-.25,0,.25]) d.plate(0,.53+k,22.8,.075,P.dark,.349);
      const start=d.kit.triangles;
      for(const s of sides) {
        d.box(s*11.49,.19,1.29,.45,8.68,P.wall);
        d.box(s*11.49,.47,.78,.16,1.69,P.dark);
        for(let j=0;j<3;j++) d.box(s*11.49,.565,.76,.07,.22,P.plant,.36+j*.43);
        d.box(s*12.33,.23,.17,.18,8.95,P.steel);
        d.box(s*10.81,.59,.16,.22,7.86,P.steel);
        d.box(s*11.51,.57,.49,.13,.66,P.roofRed,2.19);
        d.box(s*10.49,1.22,.79,.24,.28,P.white,8.58);
        if(raised) {
          d.box(s*10.66,-5.4,.16,10.91,.46,P.kerb,1.06);
          d.box(s*10.74,-5.4,.25,10.91,.22,P.plant,1.38);
          for(const k of [-1,-4,-7,-10])
            d.box(s*10.62,k,.24,.27,7.59,P.steel,.29);
        }
      }
      if (raised) {
        d.plate(0,-5.45,20.91,10.9,P.rockDark,.31);
        d.plate(0,-5.45,.25,10.9,stripe,.322);
        d.box(0,-10.62,20.3,.11,.51,P.roofDark,1.36);
        d.box(0,-10.32,19,.41,.14,P.steel,5.83);
        d.bulb(0,-2,'white',.46,7.24);
      } else {
        // Overlapping sliding door leaves and weathered lower panels.
        for(let k=0;k<4;k++) {
          const dx=(k-1.5)*5.375;
          d.box(dx,.25,5.11,.1,7.53,roofs[Math.floor(hash(seed,k)*3)],.34);
          d.box(dx,.328,5.11,.06,.52,P.roofDark,.39);
          for (let j=-2;j<=2;j++)
            d.box(dx+j,.32,.075,.089,6.71,P.galv,.97);
          d.box(dx,.32,4.71,.09,.67,P.glass,5.54);
          for (let j=-1;j<=1;j++) d.box(dx+j*1.18,.38,.085,.04,.69,P.galv,5.53);
        }
      }
      onBays?.(start,d.kit.triangles);
      // A drain strip follows the back of the apron. Short striped
      // islands at the door jambs keep the tow routes open.
      d.plate(0,6.18,26,.65,curb,.347);
      d.plate(0,6.18,26,.23,P.dark,.351);
      for(let k=-5;k<=5;k++) d.plate(k*2.3,6.18,.13,.65,P.galv,.369);
      d.plate(12.13,3.02,1.72,5.63,curb,.352);
      for (let k=0;k<5;k++) d.plate(12.13,1.12+k*.94,1.72,.33,gold,.369,.35);
      d.plate(0,9,21,.24,white,.369);
      d.plate(0,10.18,21,.27,gold,.369);
      for (const s of sides) d.plate(9.97*s,16,.27,11.4,white,.369);
      // The service annex behind each vault has its own vents.
      d.box(0,-37.15,3.43,2.11,.43,P.dark,4.24);
      d.box(0,-37.15,3.14,1.91,1.13,P.galv,4.53);
      for (let k=-1;k<=1;k++) d.plate(k*.92,-37.15,.73,1.68,P.door,5.68);
    });
  }
}

// Stop the paired edge stripes at each paved throat. The runway-facing
// links flare out from a 23 m neck. The shorter apron exits taper the
// other way and have an independent centreline.
export function taxiEdges(d, west, east, tw, links, entries) {
  const edge = paint(0xe3b34c);
  for(const side of sides) {
    const runway=side>0, centres=runway?links:entries;
    for (const inset of [.72,1.21]) {
      const z=tw+side*(11.5-inset);
      let left=west;
      for(const x of centres) {
        const mouth=runway ? 27.5-inset : 12-inset;
        d.line(left,z,x-mouth,z,.21,edge,.071);
        for(const k of sides) {
          const start=x+k*mouth;
          if(runway) {
            const u=x+k*(11.5-inset);
            d.path([[start,z],[u,tw+27.5],[u,tw+44],[start,tw+60]],.21,edge,.071);
          } else d.line(start,z,x+k*(26-inset),40,.21,edge,.071);
        }
        left=x+mouth;
      }
      d.line(left,z,east+9,z,.21,edge,.071);
    }
  }
  for (const x of links) {
    // Contrast the holding bars against the lighter slab.
    d.plate(x,tw+39.31,22.4,4.26,curb,.042);
    for(const side of sides) {
      for(let k=0;k<3;k++) d.plate(x+side*(15.8-k),tw+21+k,2.2,.36,gold,.088,side*.785);
    }
  }
}

// Narrow mown infields between concrete and taxiway. Let the tapered
// sides mirror the throat pavement with rounded corners at the drains.
export function apronMargins(d) {
  const grass=paint(0x80835e,P.lawn);
  for(const [a,b] of [[-250,250],[950,1250]]) {
    const patch=new THREE.Shape();
    patch.moveTo(a+31,-42);
    patch.lineTo(b-31,-42);
    patch.quadraticCurveTo(b-25,-42,b-22,-47);
    patch.lineTo(b-17,-55);
    patch.quadraticCurveTo(b-14,-60,b-22,-60);
    patch.lineTo(a+22,-60);
    patch.quadraticCurveTo(a+14,-60,a+17,-55);
    patch.lineTo(a+22,-47);
    patch.quadraticCurveTo(a+25,-42,a+31,-42);
    const island=new THREE.ShapeGeometry(patch,5).rotateX(-Math.PI/2);
    d.put(island,grass,0,.048,0,1,1,1);
    for(let x=a+34; x<b-33; x+=13) {
      const len=2+hash(x,381)*9;
      d.plate(x,51,len,17.7,cutGrass[hash(x,89)<.5 ? 0 : 1],.052);
    }
    d.line(a+28,56,b-28,56,.63,P.kerb,.059);
    d.line(a+28,56,b-28,56,.37,P.rockDark,.067);
    for(let x=a+36;x<b-28;x+=24) {
      d.plate(x,56,1.46,1.4,P.concrete,.075);
      for(let j=-1;j<2;j++) d.plate(x+.36*j,56,.19,1.13,P.dark,.084);
    }
  }
}

// The island road is below the taxiway. Taper a service drive up to the
// concrete without carrying kerbs or signs onto the aircraft pavement.
export function fireAccess(d,x,edge,rise) {
  const start=47, span=edge-start, h=.11, slope=(rise-h)/span;
  const panel=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  d.in(x,0,0,()=>{
    d.claim(0,8,11,edge+48);
    d.plate(0,-24.5,34,39,P.concrete,.05);
    d.plate(0,1.9,10,13.8,P.concrete,h);
    d.plate(0,(15+start)/2,10,start-15,P.concrete,h);
    const strip=(u,width,skin,lift=0)=>{
      d.put(panel,skin,u,h+slope*span/2+lift,edge-span/2,width,1,span*Math.hypot(1,slope),0,0,-Math.atan(slope));
    };
    strip(0,10,P.concrete);
    for (const side of sides) {
      strip(side*4.49,.23,white,.022);
      d.plate(side*4.49,31,.23,32,white,.137);
      for(let i=0;i<5;i++) d.plate(side*4.49,19+i*6,.38,1.38,curb,.149);
      d.plate(side*6.1,34,1.3,22,P.kerb,.063);
      d.plate(side*6.1,34,.91,21,P.old,.081);
      d.plate(side*8.5,-13,.26,16,white,.082);
      d.plate(side*8.5,-13,15.51,.15,P.joint,.071);
      d.plate(side*12.3,-11,6.18,7.8,curb,.093);
      for(let k=0;k<5;k++) d.plate(side*12.3,-14+k*1.4,6.23,.36,gold,.121,.47*side);
    }
    for(let k=-2;k<2;k++) {
      const centre=(k+.5)*8.5;
      for (const s of sides) {
        d.plate(centre+s*3.05,-33,.2,21,white,.102);
        d.box(centre+s*2.87,-43.6,.29,.37,1,P.plant);
        d.stain('rubber',centre+s,-31,.54,20,0,false,.087);
      }
    }
    d.in(-12.75,-36.8,-Math.PI/2,()=>fireEngine(d),.054);
    d.plate(0,-23,29.8,.29,gold,.11);
    d.plate(0,6,9.26,.57,white,.132);
    d.plate(0,43,9.26,.57,white,.132);
    d.plate(0,44,9.26,.34,white,.132);
    for(let z=19;z<=39;z+=5) d.plate(0,z,.26,2.6,white,.138);
    for(let z=-4;z<44;z+=5)
      if(z<7 || z>16) d.plate(0,z,9.84,.14,P.joint,.124);
  });
}

// Optional scenery for a works draft. The caller chooses every placement.
// Local +Z is the front and the base of each prop is at its supplied y.
// Paint, geometry and light points all pass through the same draft frame.
import * as THREE from 'three';
import {P,hash,paint} from './target-works.js';

const tau=Math.PI*2, sides=[-1,1];
const colour=(source,color)=>({...source,color});
const ivory=colour(P.cream,0xd8d3c3), sand=colour(P.graded,0xd0bda0);
const plaster=colour(P.wall,0xbcbdaf), iron=colour(P.steel,0x696f72);
const chalk=colour(P.white,0xe2e3de), rust=colour(P.red,0xaa5544);
const chalkLine=paint(0xe1e0d7), greenLine=paint(0x929981);
const roofFaces=[P.roofFlat,P.concrete,P.old,colour(P.old,0x9f9b8c)];
const block=new THREE.BoxGeometry(1,1,1).toNonIndexed();
const tank=new THREE.CylinderGeometry(1,1,1,36).toNonIndexed();
const rail=new THREE.TorusGeometry(1,.008,5,36).rotateX(Math.PI/2).toNonIndexed();
const highRail=new THREE.TorusGeometry(1,.00347,4,32).rotateX(Math.PI/2).toNonIndexed();
const pane=new THREE.PlaneGeometry(1,1).toNonIndexed();
const disk=new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2).toNonIndexed();
const ring=new THREE.RingGeometry(.97,1,64).rotateX(-Math.PI/2).toNonIndexed();
const triangleMark=new THREE.RingGeometry(.114,.15,3,1,-1.638).rotateX(-Math.PI/2).toNonIndexed();
const dash=new THREE.RingGeometry(.978,1,4,1,0,Math.PI/19).rotateX(-Math.PI/2).toNonIndexed();

function drum(d,radius,height,y,finish) {
  d.put(tank,finish,0,y+height*.5,0,radius,height,radius);
}
function handrail(d,r,y,h,n) {
  for(const t of [.47,1]) d.put(r>5 ? highRail : rail,iron,0,y+t*h,0,r,r,r);
  for(let i=0;i<n;i++) {
    const a=tau*i/n;
    d.box(r*Math.cos(a),r*Math.sin(a),.079,.079,h,iron,y);
  }
}
function roofVent(d,x,z,l,w,y) {
  d.box(x,z,l+.17,w+.16,.15,P.roofDark,y);
  d.box(x,z,l,w,.47,P.galv,y+.15);
  d.plate(x,z,l*.837,w*.739,P.dark,y+.626);
  for(let i=-2;i<=2;i++) d.plate(x,z+i*w*.133,l*.843,w*.067,P.steel,y+.632);
}

// Stagger joints in the cap sheets. Adjacent rolls have slightly different
// amounts of chalk, as do repairs by the parapets and equipment pads.
function capSheets(d,l,w,y,seed,surface) {
  const columns=Math.ceil(l/4.15), rows=Math.ceil(w/7.4);
  const dl=l/columns, dw=w/rows;
  const tint=new THREE.Color();
  d.plate(0,0,l,w,colour(surface,tint.setHex(surface.color).multiplyScalar(.754).getHex()),y);
  for(let i=0;i<columns;i++) {
    const u=(i+.5)*dl-l*.5;
    const start=(i%2 ? -.44 : 0)*dw;
    for(let j=0;j<rows+(i%2);j++) {
      const a=Math.max(start+j*dw,0), b=Math.min(w,start+(j+1)*dw);
      const damp=hash(seed+i,j)-.5;
      const c=tint.setHex(surface.color).multiplyScalar(1+.13*damp).getHex();
      d.plate(u,(a+b-w)*.5,dl-.057,b-a-.059,colour(surface,c),y+.006);
    }
  }
}
function skylights(d,x,z,count,y) {
  for(let j=0;j<count;j++) {
    const u=x+(j-(count-1)*.5)*2.972;
    d.box(u,z,2.54,1.591,.276,iron,y);
    d.taper(u,z,2.583,1.661,.24,P.galv,y+.272,0,.923,.811);
    for(const s of sides) {
      const a=u+.583*s;
      d.plate(a,z,1.084,1.242,colour(P.glass,0x667989),y+.516);
      d.plate(a,z-.533,1.066,.101,P.glass,y+.521);
    }
  }
}

// The cloth dome alternates slightly different whites from panel to panel.
// Trim a geodesic shell at its plinth and fold back a narrow lip along each
// edge. Every copy reuses the same small set of precomputed triangles.
const shells=new Map();
function domeShell(detail) {
  if(shells.has(detail)) return shells.get(detail);
  const surface=new THREE.IcosahedronGeometry(1,detail);
  const p=surface.attributes.position;
  const palettes=[0xecece7,0xe2e3e2,0xe6e6e3,0xd9d9d2,detail===3 ? 0x8f9291:0xc4c5bf];
  const batches=palettes.map(c=>({paint:colour(P.white,c),points:[],normals:[]}));
  const plane=-.446;
  function triangle(batch,a,b,c) {
    const n=new THREE.Triangle(a,b,c).getNormal(new THREE.Vector3());
    if(n.lengthSq()<.5) return;
    const part=batches[batch];
    for(const v of [a,b,c]) {
      part.points.push(...v.toArray());
      const normal=v.clone().normalize().lerp(n,.213).normalize();
      part.normals.push(...normal.toArray());
    }
  }
  for(let i=0;i<p.count;i+=3) {
    const face=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,i+j));
    const corners=[];
    for(let j=0;j<3;j++) {
      const a=face[j], b=face[(j+1)%3];
      if(a.y>=plane) corners.push(a);
      if((a.y<plane)!==(b.y<plane)) corners.push(a.clone().lerp(b,(plane-a.y)/(b.y-a.y)));
    }
    if(corners.length<3) continue;
    const mid=new THREE.Vector3();
    for(const v of corners) mid.add(v);
    mid.divideScalar(corners.length);
    const lip=corners.map(v=>v.clone().lerp(mid,detail===3 ? .054:.024).multiplyScalar(1.0017));
    const shade=Math.floor(hash(i,9)*4);
    for(let j=1;j<lip.length-1;j++) triangle(shade,lip[0],lip[j],lip[j+1]);
    for(let j=0;j<lip.length;j++) {
      const n=(j+1)%lip.length;
      triangle(4,corners[j],corners[n],lip[j]);
      triangle(4,corners[n],lip[n],lip[j]);
    }
  }
  surface.dispose();
  const parts=batches.map(({paint,points,normals})=>{
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    return {geometry,paint};
  });
  shells.set(detail,parts);
  return parts;
}

export function radome(d,x,z,{yaw=0,y=0,seed=1,radius=10,height=4,annex=true}={}) {
  return d.in(x,z,yaw,()=>{
    const r=radius, h=height;
    drum(d,r*.977,.258,0,P.concrete);
    drum(d,r*.873,h-.258,.258,plaster);
    drum(d,r*.887,.122,h*.251,P.render);
    drum(d,r*1.088,.179,h-.206,P.galv);
    drum(d,r*.913,.176,h-.042,ivory);
    handrail(d,r*1.038,h-.027,Math.min(.973,r*.131),20);
    for(const part of domeShell(3+(seed&1))) {
      d.put(part.geometry,part.paint,0,h+r*.446,0,r,r,r);
    }
    // A band of louvres in the drum and a covered entrance.
    for(let i=1;i<13;i++) {
      const angle=i*tau/13;
      d.in(0,0,angle,()=>{
        d.box(0,.866*r,.261*r,.119,.268*h,iron,h*.453);
        for(let j=0;j<3;j++) d.box(0,.874*r,.273*r,.128,.043,P.galv,h*(.487+j*.093));
      });
    }
    d.box(0,.855*r,Math.min(2.49,.46*r),.18*r,.623*h,P.render);
    d.box(0,.952*r,Math.min(1.819,.368*r),.09,.558*h,P.door,.043);
    d.box(0,.967*r,Math.min(2.867,.533*r),.244*r,.129,P.galv,.619*h);
    d.bulb(0,1.021*r,'street',.677,.596*h);
    if(annex) {
      const a=-1.758*r, top=Math.min(3.832,.51*r);
      d.box(0,a,1.368*r,.947*r,.195,P.fresh);
      d.box(0,a,1.232*r,.834*r,top,P.wall,.195);
      d.box(0,a,1.297*r,.886*r,.216,P.roofFlat,top+.195);
      d.box(0,-1.136*r,.24*r,.578*r,top*.62,P.render);
      for(const s of sides) {
        const wall=s*r*.609;
        d.box(.4*r*s,a+.417*r,.272*r,.077,top*.676,P.door,.19);
        roofVent(d,.337*r*s,a-.102*r,.282*r,.177*r,top+.411);
        d.box(wall,a-.351*r,.017*r,.022*r,top+.132,P.pipe,.112);
        d.box(wall,a,.077,.883*r,.136,P.galv,top+.411);
        d.box(0,a+.421*r*s,1.238*r,.081,.136,P.galv,top+.411);
      }
      d.box(0,a-.102*r,.462*r,.155,.187,P.pipe,top+.421);
      d.box(0,a-.225*r,.38,.285*r,.125,P.galv,top+.421);
      d.box(-.133*r,a-.409*r,.397*r,.229,.521,iron,top*.659);
      for(let i=0;i<4;i++) d.box(-.133*r,a-.121-.409*r,.368*r,.083,.035,P.galv,top*.667+i*.117);
      capSheets(d,r*1.205,r*.821,top+.417,seed,P.roofFlat);
    }
  },y);
}

// Square apron with faded inlay, separate concrete pours and the broken
// outer circle. The centre letter is painted on the same tilted axis.
export function helipad(d,x,z,{yaw=0,y=0,seed=1,size=36}={}) {
  return d.in(x,z,yaw,()=>{
    const r=size, base=.157;
    d.box(0,0,r,r,base,P.joint);
    const shades=[0xaaa9a3,0xb5b3ac,0xa9a7a1,0xafafa8,0xafafa9];
    const step=r/7;
    for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++) {
      const c=shades[Math.floor(hash(seed,i*7+j)*shades.length)];
      d.plate(i*step,j*step,step-.041,step-.041,colour(P.concrete,c),base+.009);
    }
    d.put(disk,greenLine,0,base+.018,0,r*.164,1,r*.164);
    d.put(ring,chalkLine,0,base+.031,0,r*.289,1,r*.289);
    for(let i=0;i<18;i++) d.put(dash,chalkLine,0,base+.032,0,r*.402,1,r*.402,i*tau/18);
    d.in(0,0,-.739,()=>{
      for(const s of sides) {
        d.plate(s*.025*r,0,.015*r,.082*r,chalkLine,base+.032);
      }
      d.plate(0,0,.05*r,.015*r,chalkLine,base+.034);
    });
    d.put(triangleMark,chalkLine,0,base+.035,0,r,1,r);
    // A recessed edge joint and short grates at the low points.
    for(const s of sides) {
      d.plate(0,s*.493*r,r*.986,.068,P.joint,base+.014);
      d.plate(s*.493*r,0,.068,r*.986,P.joint,base+.014);
      for(const t of sides) {
        const x=.388*r*s,z=.487*r*t;
        d.plate(x,z,1.447,.258,iron,base+.019);
        for(let j=-4;j<=4;j++) d.plate(x+j*.142,z,.081,.213,P.dark,base+.022);
      }
    }
    d.line(-.409*r,.409*r,-.309*r,.309*r,.012*r,chalkLine,base+.033);
    for(const a of [.317,.401]) {
      d.plate(-a*r,a*r,.047*r,.013*r,chalkLine,base+.036,-.785);
    }
    for(const sx of sides) for(const sz of sides) {
      d.box(sx*r*.466,sz*r*.466,.294,.294,.081,P.steel,base+.01);
      d.bulb(sx*r*.466,sz*r*.466,'green',.641,base+.146);
      const width=.013+.022*hash(seed,sx+sz*2);
      d.stain('grime',sx*r*.459,sz*r*.455,width*r,.048*r,sx*.381,true,base+.043);
    }
  },y);
}

// Piers, lintels and shade hoods give each row of windows depth. The
// spacing follows the facade length and stays aligned between storeys.
function windows(d,span,depth,levels,seed,entry) {
  let bays=Math.max(3,Math.round(span/3.423));
  if(entry && !(bays&1)) bays++;
  const pitch=span/bays;
  for(let i=0;i<bays;i++) {
    const u=(i+.5)*pitch-span*.5;
    for(let j=0;j<levels;j++) {
      const h=.204+j*3.38;
      if(entry&&j===0&&i===(bays-1)/2) {
        d.box(u,depth+.037,pitch*.681,.092,2.477,P.dark,h);
        d.box(u,depth+.086,pitch*.59,.067,2.374,P.door,h);
        d.box(u,depth+.134,.057,.048,2.374,P.steel,h);
        d.box(u,depth+.388,pitch*.938,.899,.132,P.roofGrey,h+2.611);
        d.bulb(u,depth+.49,'street',.843,h+2.516);
      } else {
        const light=hash(seed+i,j)<.237;
        const frame=light ? colour(P.glass,0x566068) : P.glass;
        d.box(u,depth+.021,.609*pitch,.112,1.354,P.door,h+1.038);
        d.put(pane,frame,u,h+1.712,depth+.084,.553*pitch,1.197,1);
        d.box(u,depth+.122,.049,.04,1.201,P.steel,h+1.112);
        d.box(u,depth+.176,.726*pitch,.417,.109,ivory,h+2.427);
      }
    }
  }
}

export function serviceHall(d,x,z,{yaw=0,y=0,seed=1,length=24,width=14,floors=2}={}) {
  return d.in(x,z,yaw,()=>{
    const l=length*.934, w=width*.816, h=.204+floors*3.38;
    d.box(0,0,length,width,.205,P.old);
    d.box(0,0,l,w,h-.204,seed&1?ivory:plaster,.204);
    for(let i=1;i<=floors;i++) {
      d.box(0,0,l+.244,w+.242,.193,P.render,i*3.38+.025);
    }
    for(let i=0;i<4;i++) d.in(0,0,i*Math.PI/2,()=>{
      const a=i%2?w:l, b=(i%2?l:w)*.5;
      windows(d,a,b,floors,seed+327*i,i===0);
      d.box(0,b,a+.134,.175,.419,P.wall,h);
      d.box(0,b,a+.182,.211,.067,P.kerb,h+.419);
      d.box(-a*.475,b+.073,.119,.134,h,P.pipe,.186);
    });
    capSheets(d,l-.094,w-.093,h+.021,seed,roofFaces[seed&3]);
    d.box(-l*.317,-w*.269,l*.244,w*.265,1.78,P.render,h+.023);
    d.box(-l*.317,-w*.269,l*.244+.208,w*.265+.209,.18,P.galv,h+1.803);
    d.box(-l*.32,-w*.132,1.11,.173,1.74,P.door,h+.041);
    const units=Math.max(1,Math.floor(l/8));
    for(let i=0;i<units;i++) {
      roofVent(d,l*.198+i*1.837,-w*.241,1.42,1.232,h+.023);
    }
    const roomTop=h+1.983;
    for(const s of sides) {
      const b=w*.299*s;
      d.box(0,b,l*.777,.147,.116,P.pipe,h+.074);
      for(const t of sides) d.box(l*.352*t,b,.191,.299,.054,P.steel,h+.031);
      // A low return joins the two lines of conduit. Steel saddles lift
      // the pipes clear of standing water on the overlapping roof sheets.
      d.box(s*l*.386,0,.149,w*.601,.118,P.pipe,h+.073);
      for(let i=-1;i<=1;i++) d.box(i*l*.172,b,.166,.29,.073,iron,h+.026);
      d.plate(-.317*l,-.269*w+s*.097*w,.227*l,.041,P.door,roomTop+.018);
    }
    for(let i=0;i<units;i++) d.box(l*.198+i*1.837,-w*.19,.159,w*.226,.146,iron,h+.043);
    const count=Math.min(5,Math.max(1,Math.floor(l/14.34)));
    skylights(d,.074*l,.081*w,count,h+.029);
    // A shaded grille and its eaves flashing on the stair enclosure.
    for(const u of [-.393,-.244]) {
      d.box(u*l,-w*.134,.056*l,.158,.713,iron,h+.637);
      for(let i=0;i<5;i++) d.box(u*l,-w*.134+.087,.057*l,.14,.048,P.galv,h+.673+i*.133);
    }
    d.box(-.32*l,-w*.121,1.699,.661,.083,P.steel,h+1.723);
    d.box(-.317*l,-w*.269,l*.207,w*.231,.019,P.roofGrey,roomTop-.005);
  },y);
}

// A bright lookout with a walkaround gallery. Each painted band shares
// exactly the same taper as its neighbours.
const towerBands=Array.from({length:5},(_,i)=>new THREE.CylinderGeometry(
  .72-(i+1)*.048,.72-i*.048,1,28,1,true).toNonIndexed());
export function signalTower(d,x,z,{yaw=0,y=0,height=23,radius=4}={}) {
  return d.in(x,z,yaw,()=>{
    const h=height, r=radius, step=h*.132;
    drum(d,.943*r,h*.033,0,P.concrete);
    drum(d,.765*r,h*.035,h*.033,P.render);
    for(let i=0;i<5;i++) d.put(towerBands[i],i===2||i===4?rust:chalk,
      0,h*.068+(i+.5)*step,0,r,step,r);
    for(let i=0;i<4;i++) {
      const b=(.656-i*.048)*r;
      d.in(0,0,i*Math.PI/2,()=>{
        d.box(0,b,.212*r,.181*r,.055*h,P.glass,(.25+i*.132)*h);
        d.box(0,b+.035*r,.272*r,.186*r,.007*h,P.galv,(.242+i*.132)*h);
      });
    }
    d.box(0,.698*r,.304*r,.061*r,.111*h,P.door,.033*h);
    d.box(0,.729*r,.413*r,.289*r,.011*h,P.galv,.146*h);
    drum(d,.724*r,.026*h,.724*h,iron);
    drum(d,.995*r,.019*h,.747*h,chalk);
    handrail(d,r*.93,h*.766,h*.052,16);
    drum(d,.563*r,.019*h,.766*h,P.steel);
    drum(d,.51*r,.105*h,.785*h,P.glass);
    for(let i=0;i<12;i++) {
      const a=tau*i/12;
      d.box(r*.511*Math.cos(a),r*.511*Math.sin(a),.091,.095,h*.105,chalk,h*.785);
    }
    drum(d,.615*r,.015*h,.89*h,rust);
    d.cone(0,0,.627*r,.066*h,rust,.905*h);
    d.pole(0,0,.052*r,.045*h,iron,.943*h);
    d.ball(0,0,.012*h,P.red,.988*h);
    d.bulb(0,0,'red',1.68,h+.081);
    d.bulb(0,.569*r,'street',1.469,h*.842);
  },y);
}

// The beams terminate inside a column and meet the underside of a
// concrete deck. Omit the buried faces on every bay, including those
// inside the upper and lower slabs of the same column.
function shuttered(include) {
  const g=new THREE.BoxGeometry(1,1,1), n=g.attributes.normal;
  g.setIndex(Array.from(g.index.array).filter(i=>include(n.getX(i),n.getY(i))));
  const sides=g.toNonIndexed();
  g.dispose();
  return sides;
}
const column=shuttered((x,y)=>!y), beam=shuttered((x,y)=>!x&&y<=0);
const rebar=new THREE.CylinderGeometry(.5,.5,1,3,1,true).toNonIndexed();
const tarp=colour(P.roofBlue,0x688d9e), strap=colour(P.steel,0x646661);

function bundle(d,x,z,y,l,w,seed) {
  const h=.681+.427*hash(seed,6);
  d.in(x,z,(hash(seed,3)-.5)*.167,()=>{
    const lumber=seed&1, skin=lumber ? P.timber : P.render;
    for(const s of sides) d.box(s*.32*l,0,.162,w+.14,.152,iron);
    d.box(0,0,l,w,h,skin,.149);
    if((seed&3)===1) d.taper(0,0,l+.102,w+.125,.293,tarp,h+.143,0,.913,.871);
    else {
      const seam=lumber ? P.timber : P.steel;
      for(let i=-2;i<=2;i++) d.plate(0,i*w*.188,l-.029,w*.158,
        lumber ? colour(P.timber,i&1?0x977353:0xa4805e) : P.wall,h+.154);
      for(const s of sides) d.put(pane,seam,0,h*.526+.15,s*(w*.5+.005),l,.064,1,s<0?Math.PI:0);
      for(const s of sides) d.box(s*.29*l,0,.074,w+.045,h+.054,strap,.144);
    }
  },y);
}

function roofWorks(d,x,z,dx,dz,nx,nz,h,seed) {
  // Short alternating pours break up the unfinished deck from above.
  for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) {
    const paint=hash(i+seed,j)>.62 ? 0xa5a29c:0xaaa7a0;
    d.plate(x+dx*(i+.5),z+dz*(j+.5),dx-.072,dz-.073,colour(P.concrete,paint),h+.008);
  }
  // Three walls and a narrow canopy around the stair opening.
  d.in(x+dx*.531,z+dz*.497,0,()=>{
    const l=dx*.612,w=dz*.694;
    d.plate(0,0,l,w,P.dark,.017);
    for(const s of sides) d.box(s*l*.5,0,.209,w+.181,2.414,P.wall);
    d.box(0,-w*.5,l,.196,2.419,P.old);
    d.box(0,w*.5,l,.198,.388,P.concrete,2.026);
    d.box(0,.094,l+.473,w+.613,.151,P.old,2.414);
    d.box(0,w*.5+.224,l+.431,.181,.074,P.galv,2.566);
  },h);
  for(let i=1;i<nx;i+=3) {
    const j=1+Math.floor(hash(i+seed,5)*(nz-1));
    bundle(d,x+dx*(i+.462),z+dz*(j+.537),h+.008,dx*.615,dz*.334,seed+i*7);
  }
  // A timber edge guard along the last shuttered bay.
  const front=z+dz*nz, a=x+dx*(nx-2), b=x+dx*nx;
  const n=Math.ceil((b-a)/2.1);
  for(let i=0;i<=n;i++) d.box(a+(b-a)*i/n,front-.087,.093,.096,1.18,P.timber,h);
  for(const y of [.52,1.021]) d.box((a+b)*.5,front+.018,b-a,.117,.131,P.timber,h+y);
}

// A single temporary scaffold at the open end. Cross braces run between
// steel posts just outside a pair of plank decks, clear of the pour.
function endScaffold(d,x,rear,step,bays,levels,storey,y) {
  const n=Math.min(3,bays), gap=step*.622;
  const z=rear+step*.238, xx=x-1.64;
  const h=storey*levels+1.054;
  const plank=colour(P.timber,0x917c64);
  for(let i=0;i<=n;i++) {
    const v=z+i*gap;
    for(const u of [xx,x-.384]) {
      d.box(u,v,.228,.231,.141,P.steel,y);
      d.box(u,v,.071,.072,h,P.galv,y+.085);
    }
  }
  for(let j=1;j<=levels;j++) {
    const floor=y+j*storey;
    d.box(x-1.013,z+.5*n*gap,1.184,n*gap+.332,.138,plank,floor-.166);
    for(const high of [.458,.964]) d.box(xx,z+.5*n*gap,.058,n*gap,.056,P.steel,floor+high);
    for(let i=0;i<=n;i++) {
      const v=z+i*gap;
      d.box(x-1.013,v,1.526,.106,.119,P.galv,floor-.288);
      if(i<n) {
        const rise=storey-.687;
        const angle=Math.atan2(rise,gap)*((i+j)%2 ? -1:1);
        d.put(block,iron,xx-.046,floor-storey*.505,v+gap*.5,
          Math.hypot(rise,gap),.069,.071,-Math.PI/2,angle);
      }
    }
    if(j===1) d.box(xx-.036,z+gap*.921,.058,gap*1.839,.548,rust,floor+.142);
  }
}

// Open concrete decks, starter bars and partially fitted blockwork.
// Leave a spoil strip, small shelter and stacks of formwork at the front.
export function works(d,x,z,{yaw=0,y=0,seed=1,length=36,width=24,floors=2}={}) {
  return d.in(x,z,yaw,()=>{
    d.box(0,0,length,width,.142,sand);
    const l=length*.764, w=width*.562, front=width*.133, back=front-w;
    const rows=Math.max(2,Math.round(w/5)), bays=Math.max(3,Math.round(l/5));
    const dx=l/bays, dz=w/rows;
    const at=i=>-l*.5+i*dx;
    const across=j=>back+j*dz;
    const slab=.212, stage=3.606;
    d.box(0,front-w*.5,l+.542,w+.548,slab,P.old,.142);
    for(let level=0;level<floors;level++) {
      const floor=.142+slab+level*stage;
      const limit=level===floors-1 ? Math.max(2,bays-1-(seed&1)):bays;
      for(let i=0;i<=bays;i++) for(let j=0;j<=rows;j++) {
        const x=at(i), z=across(j), full=i<=limit;
        const post=full ? stage : .879+1.461*hash(seed+i,j);
        if(full) d.put(column,P.concrete,x,floor+post*.5,z,.424,post,.418);
        else d.box(x,z,.424,.418,post,P.concrete,floor);
        if(level===floors-1) {
          for(const s of sides) {
            const lift=.448+.236*hash(i,j+s);
            d.put(rebar,iron,x+s*.134,floor+post+lift*.5,z+.092,.062,lift,.061);
          }
        }
        if(i<limit) d.put(beam,P.concrete,x+dx*.5,floor+stage-.36,z,dx,.41,.39);
        if(full && j<rows) d.put(beam,P.concrete,x,floor+stage-.36,z+dz*.5,dz,.416,.408,Math.PI/2);
        if(full && i<limit && (j===0||j===rows)) {
          const fill=hash(i+17*level,seed+j);
          if(fill<.663) d.box(x+dx*.5,z,dx-.398,.272,.877+fill*2.349,P.wall,floor);
        }
      }
      d.box((at(0)+at(limit))*.5,front-w*.5,limit*dx+.459,w+.46,slab,
        roofFaces[(seed+level)&3],floor+stage-slab);
      if(level===floors-1) roofWorks(d,at(0),back,dx,dz,limit,rows,floor+stage,seed);
    }
    endScaffold(d,at(0),back,dz,rows,floors,stage,.142);
    // Timber bundles on skids and an open shed under a blue cover.
    const z=width*.318, reach=length*.226;
    d.box(-length*.307,z,reach,width*.234,.172,P.old,.142);
    for(const s of sides) for(const t of sides) {
      d.box(-length*.307+s*reach*.397,z+t*width*.09,.132,.137,2.336,P.steel,.307);
    }
    d.taper(-length*.307,z,reach,width*.246,.579,P.roofBlue,2.633,0,.836,.041);
    const stacks=Math.max(3,Math.floor(length*.538/5.13));
    const step=length*.546/stacks;
    for(let i=0;i<stacks;i++) {
      const x=-length*.121+(i+.5)*step;
      const depth=Math.min(2.592,width*.09);
      bundle(d,x,z-width*.033,.142,step*.771,depth,seed+i);
      if(i%3===1) bundle(d,x,z+width*.061,.142,step*.809,depth*.763,seed+i+9);
    }
    const ribs=Math.floor(reach/4.64);
    for(let i=1;i<ribs;i++) {
      const x=-length*.307+reach*.794*(i/ribs-.5);
      for(const s of sides) d.box(x,z+s*width*.09,.147,.149,2.357,P.steel,.307);
      d.box(x,z,.147,width*.215,.14,P.steel,2.538);
    }
    d.stain('pale',0,z+.143*width,length*.941,.692,0,false,.154);
    d.stain('grime',l*.493,.384*width,.043*length,.058*width,.8,true,.152);
  },y);
}

// Rear service openings and a short drop from the gutter. Place on the
// back wall so the front porch and shutters can vary by neighbourhood.
function backWall(d,x,z,length,eave,y,seed) {
  const zinc=colour(P.galv,0xa5abad), shutter=colour(P.door,seed&1 ? 0x737e78 : 0x777a71);
  d.in(x,z,Math.PI,()=>{
    for(const s of sides) {
      const u=s*length*.244;
      const w=Math.min(length*.173,1.522);
      d.box(u,0,w+.193,.143,1.172,ivory,1.059);
      d.put(pane,P.glass,u,1.646,.076,w,1.003,1);
      d.box(u,.086,.065,.065,1.041,P.steel,1.124);
      d.box(u,.143,w+.394,.43,.112,shutter,2.208);
      d.box(u,.094,w+.219,.263,.081,P.render,1.082);
    }
    const service=length*.417;
    d.box(service,.093,.085,.086,eave-.137,zinc,.134);
    d.box(service,.124,.164,.164,.303,P.old);
    d.box(service,.204,.097,.328,.103,zinc,eave-.104);
    d.box(0,.069,.826,.173,.513,iron,1.931);
    for(let i=0;i<4;i++) d.box(0,.164,.771,.082,.044,zinc,2.011+i*.112);
  },y);
}

// One-room houses and low utility buildings for mixed waterfront blocks.
export function cottage(d,x,z,{yaw=0,y=0,seed=1,length=12,width=9}={}) {
  return d.in(x,z,yaw,()=>{
    const l=length*.887, w=width*.688, rear=-width*.074;
    const roof=[P.roofBlue,P.roofRed,P.roofGrey,P.roofGreen][seed&3];
    const wall=[ivory,plaster,P.cream,P.wall][(seed>>2)&3];
    d.box(0,0,l+.34,width*.897,.325,P.concrete);
    d.box(0,rear,l,w,2.927,wall,.325);
    d.box(0,rear,length*.982,width*.814,.169,iron,3.252);
    const ridge=length*(seed&1 ? .627:.939);
    d.taper(0,rear,length,width*.836,1.267,roof,3.421,0,ridge/length,.036);
    d.box(0,rear,ridge,.325,.102,roof,4.667);
    backWall(d,0,rear-w*.5,l,2.931,.325,seed);
    const front=rear+w*.5;
    d.box(-l*.175,front,l*.14,.156,2.127,P.timber,.325);
    d.box(-l*.175,front+.316,l*.361,width*.243,.165,roof,2.713);
    for(const s of sides) {
      d.box(l*(-.175+.154*s),front+.098*width,.114,.121,2.409,P.wall,.324);
      d.box(l*.5*s,rear,.097,w*.447,1.24,P.glass,1.373);
      d.box(l*.508*s,rear,.132,.064,1.25,P.galv,1.365);
      d.box(l*.501*s,rear,.313,w*.488,.099,ivory,2.637);
    }
    for(const u of [-.38,.123,.31]) {
      d.box(l*u,front,l*.125,.089,1.114,P.glass,1.352);
      d.box(l*u,front+.049,.053,.082,1.094,P.galv,1.358);
      d.box(l*u,front+.055,l*.159,.153,.084,P.wall,1.287);
    }
    if(seed&1) d.bulb(-l*.175,front+.359,'street',.663,2.607);
  },y);
}

const cell=colour(P.roofDark,0x37475f);
export function solarBank(d,x,z,{yaw=0,y=0,seed=1,length=12,width=6}={}) {
  return d.in(x,z,yaw,()=>{
    const rows=Math.max(1,Math.round(width/2.76)), columns=Math.max(2,Math.round(length/1.469));
    const pitch=width/rows, step=length/columns, angle=.283+.074*hash(seed);
    for(let j=0;j<rows;j++) {
      const z=(j+.5)*pitch-width*.5, span=pitch*.788, h=.643+span*Math.sin(angle)*.5;
      const panel=(x,u,offset,l,t,w,finish)=>{
        const y=h+offset*Math.cos(angle)-u*Math.sin(angle);
        d.put(block,finish,x,y,z+offset*Math.sin(angle)+u*Math.cos(angle),l,t,w,0,0,angle);
      };
      for(const s of sides) {
        const y=h-s*.324*span*Math.sin(angle);
        d.box(0,z+s*.31*span,length*.928,.119,.103,iron,y-.142);
        for(let i=0;i<3;i++) {
          const x=length*(i-1)*.407;
          d.box(x,z+s*.31*span,.358,.282,.136,P.concrete);
          d.box(x,z+s*.31*span,.091,.096,y-.243,P.steel,.142);
        }
      }
      panel(0,0,0,length,.129,span,P.galv);
      for(let i=0;i<columns;i++) {
        const x=(i+.5)*step-length*.5;
        panel(x,0,.073,step*.937,.025,span*.941,cell);
        panel(x,0,.087,.024,.014,span*.941,iron);
      }
      panel(0,0,.087,length,.023,.034,P.steel);
    }
  },y);
}

export function waterTower(d,x,z,{yaw=0,y=0,seed=1,height=14,radius=3}={}) {
  return d.in(x,z,yaw,()=>{
    const r=radius, h=height, deck=h*.532;
    const finish=seed&1 ? colour(P.roofBlue,0x7c9ba9):P.tank;
    drum(d,.883*r,.193,0,P.old);
    for(let i=0;i<6;i++) {
      const a=tau*i/6;
      const at=t=>[.669*r*Math.cos(t),.669*r*Math.sin(t)];
      d.box(...at(a),.312,.314,deck,P.render);
      for(const f of [.318,.681]) d.run(...at(a),...at(a+tau/6),.197,.251,P.wall,f*deck);
    }
    d.cyl(0,0,.172,deck,P.pipe);
    drum(d,.991*r,.024*h,deck,P.kerb);
    handrail(d,.944*r,deck+.024*h,.787,16);
    drum(d,.792*r,.347*h,.556*h,finish);
    for(const f of [.574,.709,.876]) drum(d,.804*r,.012*h,f*h,P.galv);
    d.cone(0,0,.846*r,.091*h,P.galv,.903*h);
    d.cyl(0,0,.187*r,.027*h,P.steel,.973*h);
    for(const s of sides) d.box(-.721*r,.247*s,.047,.045,deck,iron);
    const n=Math.ceil(deck/.316);
    for(let i=1;i<n;i++) d.box(-.721*r,0,.05,.526,.034,P.steel,i*deck/n);
  },y);
}

// The keeper's house shares a raised plinth with the lantern. Timber
// shutters, a low metal awning and the front rail read from the water.
export function lightHouse(d,x,z,{yaw=0,y=0,seed=1,length=14,width=10,height=15}={}) {
  return d.in(x,z,yaw,()=>{
    const l=length, w=width, h=Math.min(3.34,.274*height);
    const base=.336, cx=.156*l, front=.174*w, porch=.391*w;
    const roof=seed&1?rust:colour(P.roofRed,0x9e5e52);
    d.box(0,0,.968*l,.924*w,base,P.old);
    d.box(0,0,.947*l,.913*w,.076,ivory,base-.076);
    signalTower(d,-.294*l,-.087*w,{height:height-base,radius:Math.min(.184*l,.256*w),y:base});
    d.box(cx,-.086*w,.581*l,.52*w,h,chalk,base);
    d.box(cx,-.086*w,.602*l,.555*w,.184,P.render,base+h);
    d.taper(cx,-.086*w,.631*l,.593*w,h*.386,roof,base+h+.184,0,.381,.037);
    d.box(cx,-.086*w,.248*l,.251,.127,roof,base+h*1.386+.168);
    backWall(d,cx,-.346*w,.581*l,h,base,seed);
    const doorX=cx-.058*l;
    d.box(doorX,front,.106*l,.178,.718*h,iron,base);
    d.box(doorX,front+.093,.092*l,.093,.683*h,P.door,base);
    d.box(doorX,front+.145,.067*l,.019,.211*h,P.glass,base+.38*h);
    for(const u of [-.201,.078,.204]) {
      const x=cx+l*u;
      d.box(x,front+.033,l*.081,.17,h*.442,P.glass,base+h*.241);
      d.box(x,front+.139,l*.097,.218,.103,ivory,base+h*.217);
      d.box(x,front+.112,.073,.086,h*.436,P.galv,base+h*.241);
      for(const s of sides) d.box(x+s*l*.047,front+.043,l*.017,.127,h*.473,P.timber,base+h*.226);
    }
    for(const s of sides) {
      const side=-.086*w+s*w*.116, end=cx+.292*l;
      d.box(end,side,.082,.148*w,.396*h,P.glass,base+.27*h);
      d.box(end+.071,side,.163,.167*w,.089,P.fresh,base+.244*h);
      d.box(end+.055,side,.072,.051,.421*h,P.steel,base+.244*h);
    }
    const eave=base+h*.763;
    d.box(cx,porch,.629*l,.191,.159,plaster,eave);
    d.put(block,roof,cx,eave+.267,(porch+front)*.5,.641*l,.127,.274*w,0,0,.162);
    const posts=[-.292,-.211,-.119,.006,.149,.29];
    for(let i=0;i<posts.length;i++) {
      const u=cx+posts[i]*l;
      d.box(u,porch,.157,.164,eave-base+.021,chalk,base);
      d.box(u,porch,.243,.247,.267,P.render,base);
      if(i===0||i===3) continue;
      const length=(posts[i]-posts[i-1])*l, middle=u-length*.5;
      for(const lift of [.36,.829]) d.box(middle,porch,length,.071,.081,chalk,base+lift);
      for(let j=1;j<5;j++) d.box(u-length*j/5,porch,.039,.04,.791,P.render,base);
    }
    d.box(doorX,.466*w,.137*l,.065*w,.158,P.fresh);
    d.bulb(doorX,front+.218,'street',.972,eave-.104);
  },y);
}

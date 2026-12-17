// The passenger island's inshore berths. The same white hull may carry
// a sun awning or a short deckhouse with standing rigging. A boat is
// placed stern first against the fender of its own pontoon finger.
import * as THREE from 'three';
import {hash, P, paint} from './target-works.js';
import {launchHull,waterlineBand} from './harbour-craft.js';

const sides=[-1,1];
const paintwork=[P.white,P.tank,P.fresh,P.cream,P.white,P.tank,paint(0x48708a,P.steel),P.white];
const canvas=[0x244f72,0x2f5c66,0xbbbdb6,0x26405a,0x487bae].map(c=>paint(c,P.roofBlue));
const teak=paint(0xaa7e54,P.timber);
const front=new THREE.PlaneGeometry().toNonIndexed();
const rod=new THREE.CylinderGeometry(1,1,1,4,1,true).toNonIndexed();
const post=new THREE.BoxGeometry().toNonIndexed();

function wire(d,a,b,r=.03,colour=P.galv) {
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
  const run=Math.hypot(x,z);
  d.put(rod,colour,a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,r,Math.hypot(run,y),r,
    Math.atan2(-z,x),-Math.atan2(run,y));
}

function cockpit(d,l,w,colour) {
  // Settees around the aft well, a narrow opening in the transom
  // and a short swim step over the gap to the finger pier.
  d.plate(-.368*l,0,.204*l,w*.664,teak,.986);
  d.box(-.498*l,0,.612,w*.48,.108,P.white,.752);
  d.plate(-.506*l,0,.47,w*.429,teak,.877);
  d.box(-.444*l,0,.764,.938,.12,P.steel,.907);
  for (const sign of sides) {
    d.box(-.356*l,.267*w*sign,.191*l,w*.139,.323,colour,.981);
    d.box(-.352*l,.268*w*sign,.185*l,w*.153,.105,P.cream,1.295);
    d.box(-.362*l,.348*w*sign,.2*l,.083,.468,P.cream,1.206);
    d.box(-.425*l,.301*w*sign,.039*l,w*.133,.103,P.steel,1.622);
  }
}

function salon(d,l,w,trim,sailing) {
  const x=-.049*l;
  d.taper(x,0,.426*l,.705*w,.732,P.white,.974,0,.927,.928,-.017);
  d.taper(x-.008*l,0,.391*l,.634*w,.538,P.glass,1.662,0,.879,.911,-.037);
  d.box(x-.021*l,0,l*.389,w*.696,.151,P.white,2.183);
  for(const sign of sides) {
    d.box(x-.018*l,sign*w*.345,l*.372,.039,.117,trim,2.184);
    d.box(-.251*l,sign*w*.157,.152,.097,.668,P.white,1.563);
    for(const u of [-.124,.024,.123])
      d.put(post,P.white,u*l,1.931,w*.308*sign,.082,.562,.076,0,u>.1 ? .45 : .042,-sign*.046);
    for(const u of [-.163,-.07,.03])
      d.put(front,P.glass,u*l,1.363,sign*w*.347,l*.079,.163,1,sign<0 ? Math.PI : 0,0,-.112);
  }
  wire(d,[.144*l,1.674,0],[.107*l,2.182,0],.044,P.white);
  d.box(-.26*l,0,.101,w*.287,1.176,P.door,.986);
  d.box(-.267*l,0,.104,w*.229,.767,P.glass,1.352);
  d.plate(-.154*l,0,.143*l,.364*w,P.roofGrey,2.354);
  for(const sign of sides)d.plate(-.154*l,sign*.088*w,.131*l,.147*w,P.glass,2.371);
  if(sailing) {
    const h=2.38+l*.964, x=.059*l;
    d.box(x,0,.134,.162,h-2.328,P.white,2.328);
    d.box(x,0,.082,w*.641,.082,P.galv,h*.62);
    d.box(-.142*l,0,l*.41,.089,.113,P.galv,2.954);
    d.box(-.143*l,0,l*.403,.32,.349,trim,3.058);
    for(const sign of sides) {
      wire(d,[x,h*.92,0],[x,h*.62,w*.306*sign],.019);
      wire(d,[x,h*.62,w*.306*sign],[-.12*l,1.154,w*.421*sign],.019);
    }
    wire(d,[x,h-.12,0],[.453*l,1.26,0],.024);
    wire(d,[x,h-.13,0],[-.453*l,1.323,0],.021);
    d.bulb(x,0,'warm',.622,h+.059);
  } else {
    d.box(-.044*l,0,.146,.146,1.022,P.galv,2.326);
    d.box(-.044*l,0,.151,.761,.119,P.white,3.133);
    d.bulb(-.044*l,0,'warm',.648,3.395);
    for(const s of sides) {
      wire(d,[-.419*l,1.643,s*w*.312],[-.419*l,2.262,s*w*.312],.054);
      wire(d,[-.398*l,1.572,s*w*.312],[-.285*l,2.253,s*w*.312],.036);
    }
    d.taper(-.348*l,0,.171*l,.726*w,.207,trim,2.221,0,.923,.12);
  }
}

export function berthYacht(d,x,z,side,seed) {
  const length=8+5*hash(seed,22), beam=3.1+.68*hash(seed,9);
  const sailing=hash(seed,5)>.47;
  const trim=canvas[Math.floor(hash(seed,27)*canvas.length)];
  const colour=paintwork[Math.floor(hash(seed,11)*paintwork.length)];
  const mooring=length*.5+2.12+.246*hash(seed,52);
  const yaw=side<0 ? Math.PI : 0;
  d.in(x+side*mooring,z,yaw,()=>{
    const l=length,w=beam;
    d.put(launchHull,colour,0,-.47,0,l,1.42,w);
    d.put(waterlineBand,trim,0,-.47,0,l*1.004,1.42,w*1.026);
    d.plate(-.081*l,0,l*.681,w*.812,P.cream,.979);
    cockpit(d,l,w,colour);
    salon(d,l,w,trim,sailing);
    for(const s of sides) {
      d.box(-.111*l,s*.474*w,l*.612,.086,.128,trim,.905);
      const points=[[-.406*l,1.027,s*.445*w],[.171*l,1.027,s*.445*w],
        [.33*l,1.021,s*.395*w],[.415*l,1.084,s*.251*w],[.478*l,1.136,0]];
      const upper=points.map(([u,h,v])=>[u,h+.523,v]);
      for(let i=0;i<points.length;i++){
        wire(d,points[i],upper[i],.035);
        if(i)wire(d,upper[i-1],upper[i],.038);
      }
      for(const a of [-.224,.055])wire(d,[a*l,.974,s*.445*w],[a*l,1.566,s*.445*w],.034);
      d.box(.26*l,s*.116*w,.71,.53,.066,P.steel,1.003);
      d.plate(.26*l,s*.116*w,.54,.427,P.glass,1.082);
      const px=1.029-mooring;
      d.box(px,s*2.372,.273,.421,.24,P.steel,.821);
      d.box(px,s*2.372,.294,.529,.086,P.dark,1.012);
      d.mooring(-.423*l,s*.309*w,1.486,px,s*2.372,1.024,.187,P.timber);
    }
  });
  // A short dark fender and a bright utility pedestal break the
  // uninterrupted line of the wooden finger in a directly overhead view.
  d.box(x+side*1.338,z,.169,2.66,.628,P.rubber,.166);
  if(hash(seed,48)<.58) {
    d.box(x+side*.93,z+.672,.332,.595,.728,P.cream,.821);
    d.box(x+side*.93,z+.672,.362,.615,.119,P.roofBlue,1.525);
    d.box(x+side*1.116,z+.672,.066,.374,.189,P.steel,1.172);
  }
}

// Five shallow membrane vaults meet at the supports. Share the seam
// curve between the eaves, the cables and both skins of the canopy.
function vault(x,z) {
  const wave=.5+.5*Math.cos(Math.PI*x/9.6);
  const ridge=1-z*z;
  const ends=(x/48)**8;
  return [x*(1-.045*ends*z*z),
    4.826+ridge*(1.193+1.693*wave)+.744*wave+.307*z,
    z*(7.93-.647*wave-1.127*ends)+.37*Math.sin(.128*x)];
}

function membrane(down) {
  const points=[],indices=[];
  const steps=12, columns=60;
  for(let i=0;i<=columns;i++)for(let j=0;j<=steps;j++) {
    const [x,y,z]=vault(-48+96*i/columns,2*j/steps-1);
    points.push(x,y-(down ? .144 : 0),z);
    if(i<columns && j<steps) {
      const a=i*(steps+1)+j,b=a+steps+1;
      if(down)indices.push(a,b,a+1,b,b+1,a+1);
      else indices.push(a,a+1,b,b,a+1,b+1);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo.toNonIndexed();
}

const roof=membrane(false),lining=membrane(true);
const fabric=paint(0xe8ddc4,P.cream);
const teal=paint(0x2f797a,P.steel);
const enamel=paint(0xe1e3df,P.steel);
const harbourGlass=paint(0x2b4b5e,P.glass);

function ticketWindow(d,index) {
  d.box(0,0,14.4,6.77,3.788,harbourGlass,.491);
  d.box(0,0,14.61,6.952,.637,P.fresh);
  d.box(0,0,14.87,7.035,.378,P.cream,3.971);
  for(const s of sides) {
    const z=s*3.438;
    d.box(s*7.167,0,.284,7.057,4.15,P.wall);
    d.box(0,z,14.29,.147,.139,P.steel,2.939);
    for(let j=-4;j<=4;j++)
      d.box(j*1.671,z,.084,.168,3.357,P.galv,.626);
    d.box(0,z,3.76,.256,2.799,P.steel);
    d.box(0,z+.154*s,3.512,.136,2.63,P.glass);
    for(const side of sides)
      d.box(side*.264,z+.217*s,.086,.084,.789,P.galv,.911);
    d.box(0,z+.39*s,4.468,.994,.191,enamel,2.951);
    d.box(0,z+.925*s,4.273,.127,.372,index%2 ? teal : P.roofBlue,3.083);
    d.bulb(0,z+.859*s,'warm',.968,2.893);
    for(let k=-3;k<=3;k++)d.box(.416*k,z+1.007*s,.3,.064,.07,enamel,3.237);
    if(s<0) {
      for(const v of sides) {
        d.box(4.693*v,z-.154,3.408,.414,.857,P.steel);
        d.box(4.693*v,z-.348,3.578,.666,.098,P.fresh,.868);
        d.box(4.693*v,z-.143,2.06,.16,.686,P.dark,1.142);
      }
    }
  }
}

export function excursionHall(d) {
  d.in(-10,-156.24,0,()=>{
    d.plate(0,0,101,15.8,P.fresh,.016);
    d.put(roof,fabric,0,0,0,1,1,1);
    d.put(lining,P.cream,0,0,0,1,1,1);
    for(let i=0;i<5;i++)d.in((i-2)*19.2,0,0,()=>ticketWindow(d,i));
    for(const sign of sides) {
      let last=vault(-48,sign);
      for(let j=1;j<=60;j++) {
        const next=vault(-48+1.6*j,sign);
        wire(d,last,next,.122,enamel);
        last=next;
      }
      for(let j=0;j<12;j++)wire(d,vault(sign*48,j/6-1),vault(sign*48,(j+1)/6-1),.121,P.white);
    }
    for(let i=0;i<=5;i++) {
      const x=(i-2.5)*19.2;
      for(const sign of sides) {
        const z=sign*4.885;
        d.box(x,z,.74,.74,.743,P.old);
        d.pole(x,z,.199,3.529,P.white,.664);
        wire(d,[x,3.472,z],vault(x,sign),.127,P.galv);
        wire(d,[x,3.472,z],vault(x,sign*.338),.128,P.galv);
        d.box(x,z,.53,.56,.144,teal,3.028);
        d.box(x,z,.53,.56,.255,enamel,3.173);
        d.bulb(x,z,'cool',1.155,3.307);
      }
    }
    for(let i=0;i<5;i++)for(const u of [-6.4,0,6.4]) {
      const x=(i-2)*19.2+u;
      for(let j=0;j<12;j++)
        wire(d,vault(x,j/6-1),vault(x,(j+1)/6-1),.047,enamel);
      if(u===0) continue;
      d.box(x,-5.21,3.437,.616,.48,teak,.045);
      d.box(x,-4.932,3.439,.149,.542,teak,.477);
      for (const side of sides)d.box(x+1.41*side,-5.21,.157,.72,.692,P.steel);
    }
  },.28);
  for(const side of sides) {
    d.in(side*91,-164,0,()=>{
      for(let i=-4;i<=4;i++)
        d.box(2.06*i,0,.212,.212,.951,P.rockDark);
      for(let i=-3;i<=3;i++)
        d.box(2.06*i,0,.216,.216,.108,P.cream,.672);
    },.28);
    d.lamps(side*69,-149.79,side*105,-149.79,2,7.61);
    d.lamps(side*69,-165.641,side*105,-165.641,2,7.61);
  }
}

const ring=new THREE.RingGeometry(.221,.35,16).toNonIndexed();
const wharf=paint(0x836645,P.timber);
const edge=paint(0xb99a6e,P.timber);

// The wood is laid in replaceable sections. Rubber rubbing strips are
// interrupted at each joint, and an amber lamp faces each landing.
export function fingerBerth(d,x) {
  d.in(x,0,0,()=>{
    for(let i=0;i<14;i++) {
      const z=-4.456-i*4.67;
      if(i%4===1)d.plate(0,z,2.228,4.6,wharf,.812);
      for(let j=0;j<10;j++)d.plate(0,z+2.1-.467*j,2.221,.029,P.rockDark,.822);
      for(const s of sides) {
        d.box(s*1.181,z,.127,4.63,.078,edge,.774);
        d.box(s*1.33,z,.114,4.42,.195,P.rubber,.457);
      }
    }
    for(let i=0;i<3;i++) {
      const z=-12.167-i*22.35;
      d.box(-.906,z,.329,.357,.362,P.dark,.811);
      d.pole(-.906,z,.073,3.476,P.steel,1.14);
      d.box(-.688,z,.763,.283,.127,P.rockDark,4.582);
      d.box(-.567,z,.382,.253,.087,P.cream,4.499);
      d.bulb(-.567,z,'warm',.91,4.458);
      d.put(ring,P.orange,-.872,1.848,z+.132,1,1,1);
      d.put(ring,P.orange,-.872,1.848,z-.132,1,1,1,Math.PI);
    }
  });
}

export function pontoon(d) {
  for(let i=-16;i<=16;i++) {
    const x=i*7.912;
    if(i%3===0)d.plate(x,0,7.86,4.46,wharf,.82);
    for(let j=-8;j<=8;j++)d.plate(x+j*.466,0,.033,4.449,P.rockDark,.831);
    for(const s of sides) {
      d.box(x,s*2.331,7.878,.157,.064,edge,.776);
      d.box(x,s*2.467,7.614,.135,.177,P.rubber,.403);
    }
  }
  for(let j=-4;j<=4;j++) {
    const x=j*27+9.114;
    d.box(x,2.04,.322,.316,1.017,P.steel,.813);
    d.box(x,2.04,.363,.343,.341,P.cream,1.812);
    d.box(x,2.04,.429,.431,.11,P.rockDark,2.146);
    d.bulb(x,2.04,'warm',.848,1.988);
  }
}

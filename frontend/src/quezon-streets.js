// Avenues enter the circle between the inner gardens and the commercial
// frontage. The rivers have several meandering branches across town.
import {P} from './target-works.js';
import {memorial} from './quezon-memorial.js';
import {footpath} from './town-life.js';
import {tone} from './target-core.js';
import {avenues,rivers} from './quezon-plan.js';

const walk=tone(0xa29c8c,.24,.6);
const lanes=tone(0x777878,.13,.67);
const paint=tone(0xb8b3a6,.12,.56);
const water=tone(0x233439,.04,.38);
const bank=tone(0x5b5c48,.34,.47);
const tau=2*Math.PI;
const radius=254;
const pools=[[116,-70,39],[-117,62,32],[-64,-138,26]];
function crossesPool(x,z) {
  return pools.some(([u,v,r])=>u*x+v*z>0 && Math.abs(u*z-v*x)<r+8);
}
export const loop=(x,z,r,n=112)=>Array.from({length:n+1},(_,i)=>[x+r*Math.cos(i*tau/n),z+r*Math.sin(i*tau/n)]);

export function waterways(ctx) {
  const {b,plan,trees,elevation,rnd}=ctx;
  const banks=[];
  const bridges=[];
  for(const {path,width} of rivers) {
    for(let j=1; j<path.length; j++) {
      const [x,z]=path[j-1], [a,c]=path[j];
      const len=Math.hypot(a-x,c-z), t=Math.atan2(z-c,a-x);
      const w=width*(1+.13*Math.sin(j/25)+.073*Math.cos(j/9));
      plan.stamp((x+a)/2,(z+c)/2,len+33,w+24,t,0x4c523e,0,1);
      // The bridge is aligned with the road. Extend a skew crossing
      // to both banks rather than leaving one side of the cut exposed.
      for (const road of avenues) for(let i=1;i<road.path.length;i++) {
        const [qx,qz]=road.path[i-1],[vx,vz]=road.path[i];
        if (Math.min(qx,vx)>Math.max(x,a) || Math.max(qx,vx)<Math.min(x,a) ||
            Math.min(qz,vz)>Math.max(z,c) || Math.max(qz,vz)<Math.min(z,c)) continue;
        const dx=vx-qx,dz=vz-qz,denom=(a-x)*dz-(c-z)*dx;
        if(Math.abs(denom)<1e-5) continue;
        const along=((qx-x)*dz-(qz-z)*dx)/denom;
        const other=((qx-x)*(c-z)-(qz-z)*(a-x))/denom;
        if(along<0||along>=1||other<0||other>=1) continue;
        const sine=Math.abs(denom)/(len*Math.hypot(dx,dz));
        const span=Math.min(194,(w+9)/Math.max(.2,sine));
        bridges.push([x+along*(a-x),z+along*(c-z),Math.atan2(-dz,dx),span,road.width]);
      }
      b.plate((x+a)/2,(z+c)/2,len+6,w+7,tone(0x787565),.046,t);
      b.plate((x+a)/2,(z+c)/2,len+4,w+4,bank,.059,t);
      b.plate((x+a)/2,(z+c)/2,len+3,w,water,.072,t);
      for (const side of [-1,1]) {
        const v=side*(w*.5+2.6);
        const u=v*Math.sin(t),k=v*Math.cos(t);
        banks.push({x:x+u,z:z+k,a:a+u,c:c+k,wall:j%7<3,tree:rnd()<.47?3.18+3.97*rnd():0});
      }
    }
  }
  // Bridge decks interrupt embankments. Keep trees, coping and the
  // higher masonry on the dry side of the crossing.
  return ()=>{
    for (const [x,z,t,span,w] of bridges) ctx.d.in(x,z,t,()=>{
      const n=Math.ceil(span/3.8);
      for(const side of [-1,1]) {
        const v=side*(w/2+1.84);
        b.box(0,v,span,.43,.45,P.old,.115);
        for(const h of [.77,1.19]) b.box(0,v,span,.123,.126,P.galv,h);
        for(let i=0;i<=n;i++) b.box((i/n-.5)*span,v,.2,.22,.82,P.concrete,.49);
        for(const k of [-1,1]) b.box(k*span/2,v,.78,.71,1.26,P.fresh,.15);
      }
    });
    for (const {x,z,a,c,wall,tree} of banks) {
      if (plan.read(x,z)===2 || plan.read(a,c)===2) continue;
      if (wall) {
        b.run(x,z,a,c,1.21,.71,P.old,.055);
        b.run(x,z,a,c,1.34,.14,P.concrete,.765);
      }
      if (tree) trees.push([x,elevation,z,tree]);
    }
  };
}

// Sample a shoulder in the same direction as the adjacent lanes. Keep
// poles and moving traffic out of junctions, and buildings off the verge.
function ribbon(ctx,path,width,id) {
  const {plan,b,lights}=ctx;
  const broad=width>=20, ring=id===0;
  lights.row(path,ring?32:broad?63:127,'street',broad?.87:.64,7.6);
  for(let i=1;i<path.length;i++) {
    const [x,z]=path[i-1],[a,c]=path[i];
    const angle=Math.atan2(z-c,a-x), length=Math.hypot(a-x,z-c);
    const mx=(x+a)/2,mz=(z+c)/2, pad=ring?1.8:width*.55;
    const y=.139+(ring?.023:broad?.009:0);
    plan.stamp(mx,mz,length+pad+12,width+10,angle,0x767472,0,2);
    b.plate(mx,mz,length+pad,width+4.1,walk,.113,angle);
    b.plate(mx,mz,length+pad,width,lanes,y,angle);
    if (!broad) continue;
    b.plate(mx,mz,length+pad*.7,ring?1.41:2.23,ring?P.concrete:P.lawn,y+.008,angle);
    const co=Math.cos(angle),si=Math.sin(angle);
    const stripes=width>24?[-1,-.59,-.29,.29,.59,1]:[-1,-.5,.5,1];
    for (const s of stripes) {
      const offset=s*(width/2-.64), cont=Math.abs(s)===1;
      const u=offset*si,v=offset*co;
      if (cont) b.run(x+u,z+v,a+u,c+v,.18,0,paint,y+.024);
      else for(let k=4; k<length-6; k+=14) {
        b.plate(x+u+k*co,z+v-k*si,5.8,.18,paint,y+.022,angle);
      }
    }
  }
}

export function roads(ctx) {
  const {d,b,rnd,elevation,trees,plan,lights}=ctx;
  const paths=[{path:loop(0,0,radius,144),width:35},...avenues];
  for (const [id,{path,width}] of paths.entries()) ribbon(ctx,path,width,id);
  // Roadside planting and lamp supports belong to the street. Traffic
  // itself is sampled on the same paths by metroRoutes.
  for (const [id,{path,width}] of paths.entries()) {
    if (width < 20) continue;
    for (let i=1;i<path.length;i++) {
      const [x,z]=path[i-1],[a,c]=path[i],angle=Math.atan2(z-c,a-x);
      const length=Math.hypot(a-x,z-c),co=Math.cos(angle),si=Math.sin(angle);
      for(const side of [-1,1]) for(let k=id?15:4;k<length-(id?14:1); k+=10+18*rnd()) {
        const u=x+co*k, v=z-si*k;
        const off=side*(width/2+2.8),px=u+off*si,pz=v+off*co;
        const clear=plan.read(px+side*si*5,pz+side*co*5);
        const dist=Math.hypot(px,pz);
        if ((!id || dist>286) && (clear===0 || clear===3) && rnd()<(dist<2100?.88:.59)) {
          const r=4.43+6.54*rnd();
          if (id && dist<1450 && rnd()<.108) ctx.palms.push([px,elevation,pz,r]);
          else trees.push([px,elevation,pz,r]);
          plan.stamp(px,pz,1.57*r,1.57*r,0,0x42563a,0,0,true);
        }
        if (!id && side>0 && i%3===0) {
          d.pole(px,pz,.105,8.42,P.galv);
          b.run(px,pz,px-1.64*si,pz-1.64*co,.18,.14,P.steel,8.28);
          b.plate(px-1.53*si,pz-1.53*co,.42,.84,P.white,8.43,angle);
          lights.lamp(px-1.53*si,pz-1.53*co,'warm',.87,8.24);
        }
      }
    }
  }
}

// Cylindrical plazas and curving paths are made in metre space.
// Opposing lanes follow the painted carriageways. Keep vehicles on the
// edge of the park moving through the curve instead of turning across it.
export function metroRoutes(elevation) {
  const roads=[], walks=[];
  for(const [id,{path,width}] of avenues.entries()) {
    const points=path.map(([x,z])=>[x,z,elevation+(width>=20?.15:.141)]);
    for(const p of [points[0],points.at(-1)]) {
      const r=Math.hypot(p[0],p[1]);
      if(r<280) {p[0]*=280/r; p[1]*=280/r;}
    }
    const lanes=width>24?[3.39,7.45,11.83]:width>=20?[3.34,7.68]:[2.23];
    for (const [i,lane] of lanes.entries()) {
      roads.push({points,width,speed:(width>24?13.5:width>=20?10.8:7.3)-1.28*i,
        period:(width>24?3.72:width>=20?5.84:13.4)+i*.84+.35*(id%4),
        lane,seed:41*id+i,limit:width>24?3.6:2.2});
    }
    if (width>=20) for (const side of [-1,1]) {
      // Use the straight portions of the pavement short of the junctions.
      for(let j=1;j<points.length;j++) {
        const [x,z]=points[j-1],[u,v]=points[j];
        const len=Math.hypot(u-x,v-z);
        if (len<110) continue;
        const k=42/len;
        walks.push(footpath([[x+k*(u-x),z+k*(v-z)],[u-k*(u-x),v-k*(v-z)]],
          {height:elevation+.116,count:Math.ceil(len/188),side:(width/2+.88)*side,
            width:.97,seed:191*id+17*j+side}));
      }
    }
  }
  const ring=loop(0,0,radius,144).map(([x,z])=>[x,z,elevation+.165]);
  for(const [i,lane] of [3.36,7.24,11.32,14.94].entries()) for(const s of [-1,1]) {
    roads.push({points:s<0?ring:ring.slice().reverse(),closed:true,width:35,
      speed:10.94-.81*i+.14*s,lane,period:3.56+.43*i+.21*s,seed:901+i*8+s,limit:3.65});
  }
  for (const r of [62,92,199,228]) {
    walks.push(footpath(loop(0,0,r,100),{loop:true,count:Math.ceil(r*.21),
      height:elevation+(r===62?.157:.128),seed:r+101,width:r===62?1.24:2.43}));
  }
  for (let i=0;i<12;i++) {
    const a=tau*i/12-.23;
    if (crossesPool(Math.cos(a),Math.sin(a))) continue;
    walks.push(footpath([74,224].map(r=>[Math.cos(a)*r,Math.sin(a)*r]),
      {count:i%3?2:6,height:elevation+.114,seed:713+i*9,width:i%3?1.46:6.7}));
  }
  return {roads,walks};
}

const ivory=tone(0xe0dacb,.78,.54);
const copper=tone(0x587370,.59,.6);
const pond=tone(0x336863,.08,.34);
export function circle(ctx) {
  const {d,b,plan,rnd,trees,lights,elevation,palms}=ctx;
  plan.stamp(0,0,557,557,0,0x36532b,0,3,true);
  d.arc(0,0,228,0,tau,5.7,walk,.125,192);
  d.arc(0,0,199,0,tau,3.2,walk,.125,164);
  d.arc(0,0,92,0,tau,5,walk,.125,103);
  d.spot(0,0,73,walk,.1);
  d.arc(0,0,62,0,tau,2.2,ivory,.14,125);
  for(let i=0;i<72;i++) {
    const angle=i*tau/72;
    d.in(0,0,angle,()=>{
      b.plate(55.4,0,33.4,.07,P.old,.151);
      if (i%3!==0) return;
      const r=67.6;
      d.pole(r,0,.083,4.09,P.dark,.14);
      d.ball(r,0,.38,P.white,4.19);
      lights.lamp(...d.where(r,0),'warm',.75,4.28);
      if (i%6===0) return;
      for(const k of [-1,1]) {
        b.box(r,k*3.8,.71,2.94,.136,P.timber,.59);
        b.box(r+.37,k*3.8,.12,2.94,.49,P.timber,.67);
        for(const s of [-1,1]) b.box(r,k*3.8+s,.57,.15,.48,P.dark,.14);
      }
    });
  }
  for(let i=0;i<12;i++) {
    const t=i*tau/12-.23, x=Math.cos(t),z=Math.sin(t);
    if (crossesPool(x,z)) continue;
    const broad=i%3===0;
    d.run(x*64,z*64,x*238,z*238,broad?13:3.5,0,broad?P.concrete:walk,.106);
    if (broad) for (const side of [-1,1]) {
      for (let k=0;k<10;k++) {
        const r=81+15*k;
        if (k===1 || k===8) continue;
        palms.push([x*r+z*side*9.7,elevation,z*r-x*side*9.7,5.9+1.4*rnd()]);
      }
    }
    for (const r of [51,99,195,232]) lights.lamp(x*r,z*r,'warm',1.06,4.97);
  }
  for(let i=0;i<1563;i++) {
    const t=rnd()*tau, r=76+155*rnd(),x=r*Math.cos(t),z=r*Math.sin(t);
    const gap=(t+.23)*12/tau;
    if (Math.abs(gap-Math.round(gap))*r*tau/12<8.46 || Math.abs(r-92)<6 ||
      Math.abs(r-199)<6 || Math.abs(r-228)<6 || Math.hypot(x-116,z+70)<60 ||
      Math.hypot(x+117,z-62)<46 || Math.hypot(x+64,z+138)<34) continue;
    const crown=4.42+6.16*rnd();
    trees.push([x,elevation,z,crown]);
    plan.stamp(x,z,crown*2.1,crown*2.1,0,i%2?0x263c24:0x3b502e,0,0,true);
  }
  memorial(ctx);
  for (const [x,z,r] of pools) {
    ctx.walks.push(footpath(loop(x,z,r+2.46,72),{loop:true,count:9,seed:x,width:1.8,height:elevation+.149}));
    d.spot(x,z,r+5,walk,.14);
    d.cyl(x,z,r,.75,P.cream,.14);
    d.spot(x,z,r-1.33,pond,.91);
    d.cyl(x,z,r*.43,.53,P.concrete,.91);
    d.cyl(x,z,r*.37,.23,P.cream,1.44);
    d.cyl(x,z,r*.32,.28,pond,1.67);
    d.cyl(x,z,r*.087,2.02,copper,1.95);
    d.cone(x,z,r*.094,3.53,copper,3.97);
    for (let j=0;j<9;j++) {
      const a=tau*j/9;
      const u=x+Math.cos(a)*r*.633,v=z+Math.sin(a)*r*.633;
      d.spot(u,v,1.42,tone(0x66918a),.937);
      d.hoop(u,v,2.31,tone(0x52807e),.959);
      d.cyl(u,v,.36,.55,P.fresh,.91);
      d.cone(u,v,.26,1.26,P.cream,1.46);
    }
    for (let i=0;i<14;i++) {
      const t=tau*i/14,u=x+r*.84*Math.cos(t),v=z+r*.84*Math.sin(t);
      d.cyl(u,v,.76,1.1,P.fresh,.74);
      lights.lamp(u,v,'cool',.53,1.92);
    }
  }
}

// All roads and traffic share the same three-dimensional centre lines.
// The water actually goes under the bridges, including in plan views.
import * as THREE from 'three';
import {P,hash} from './target-works.js';
import {tone} from './target-core.js';
import {footpath} from './town-life.js';
import {channel} from './manila-plan.js';

const paving=tone(0x777674,.11,.58),edge=tone(0xb1ada4,.3,.58);
const concrete=tone(0x908f87,.48,.51),line=tone(0xd3ceba,.19,.51);
const girder=tone(0x596367,.9,.57),stripe=tone(0xc3aa77,.18,.53);
const member=new THREE.BoxGeometry().toNonIndexed();

export const highways=[
  // Connections to the avenues cut at the edge of Quezon.
  [[-8192,-442],[-10339,-454],[-11346,-789],[-12227,-1097]],
  [[-8192,728],[-9503,843],[-10720,1200]],
  [[-8192,1784],[-9544,1745],[-10470,1491]],
  [[-8192,3277],[-9202,3258],[-10162,3221]],
  [[-8192,4960],[-9094,5162],[-9320,5421]],
  [[-7555,5120],[-7461,6045],[-7343,7446],[-6722,8167],[-6219,9253],[-6017,10546],[-5877,12291],[-5332,14333]],
  [[-6755,5120],[-6766,5651],[-6725,6399],[-6470,7056],[-6023,8057],[-4851,8651],[-4391,9864],[-3184,10623],[-1827,10914],[-265,11973],[918,13469],[1109,14335]],
  [[-5364,5120],[-5400,5788],[-5562,6587],[-5338,7502],[-4380,8400],[-3755,9069],[-2502,10002],[-988,10929],[1320,11548],[2980,12619],[5690,14331]],
  [[-4078,5120],[-3973,5503],[-3722,7296],[-3885,9411],[-3945,10782],[-3812,12471],[-2400,14335]],
  [[-2503,5120],[-2316,6092],[-1992,7008],[-1844,8432],[-2275,9340],[-2692,10719],[-3204,13130],[-3214,14335]],
  [[-967,5120],[-588,6389],[-371,7418],[-425,9325],[312,10724],[1309,12293],[1786,14335]],
  [[972,5120],[1083,6348],[978,7274],[1423,9515],[2102,10272],[2748,11566],[3889,12168],[6045,12483],[8700,12325]],
  [[3072,1434],[3892,1257],[5366,846],[7216,782],[8702,294]],
  [[3072,1729],[4017,1871],[4599,2561],[5135,3968],[5043,5597],[4434,7463],[4544,8601],[5122,11108],[4901,14331]],
  [[3072,4643],[3578,4996],[4617,4898],[6723,4499],[8700,4765]],
  // Coastal service roads and the cross-town streets behind the quays.
  [[-11901,-3026],[-11568,-1699],[-10722,-94],[-10282,972],[-9864,2487],[-9644,3473],[-9265,4412],[-9115,5142],[-8996,5768],[-8522,6315],[-8341,7287],[-7774,8042],[-7138,9222],[-6853,10439],[-6727,11737],[-6201,14329]],
  [[-9567,-3071],[-9263,-1581],[-9503,843],[-9378,2151],[-9151,3884],[-8571,5168],[-7539,5824],[-5804,5917],[-3714,5547],[-1907,5763],[-168,5833],[876,5743],[2488,6459],[3525,7104],[4831,8654],[6706,8987],[8699,9549]],
  [[-8189,7473],[-6866,7711],[-5424,7805],[-3725,8104],[-1946,8591],[-845,8924],[471,9552],[2024,9615],[3732,9747],[6251,10622],[8699,10738]],
  [[-7209,9948],[-6803,10187],[-5677,10218],[-3909,11022],[-1632,10476],[-98,10212],[1800,10168],[4498,11467],[6759,11684],[8697,11492]],
  [[-7270,11559],[-6422,11778],[-4017,11886],[-1994,12118],[-120,12853],[1597,13157],[3993,13839],[7473,13987],[8699,13793]],
  [[-5677,14334],[-4786,12070],[-4810,10458],[-5411,9504],[-4997,8274],[-4892,7277],[-4443,5756],[-4452,5120]],
  [[3724,-3069],[3986,-1119],[3663,1555],[4009,3423],[3745,4891],[2824,6076],[2631,7259],[2893,8678],[4003,10835],[4421,12384],[4059,14334]],
  [[5324,-3070],[4894,-744],[4374,1413],[4688,2933],[5480,3569],[6287,5435],[6530,6797],[6931,8702],[7497,10886],[7402,14331]],
  [[8340,-3070],[7858,-1004],[7767,1162],[7397,2802],[7523,4947],[7925,6705],[8689,7490]],
  [[3072,-441],[4148,-391],[5810,-1191],[7777,-1124],[8701,-887]],
  [[3072,3052],[4252,3241],[5403,3277],[7143,3271],[8698,3052]],
];

// Intersect the untrimmed centre line with each surveyed reach. A skew
// crossing needs more deck than a perpendicular crossing. In tight bends,
// merge overlapping spans before fitting a single pair of approaches.
export function crossings(path) {
  let length=0;
  const stations=[0], spans=[];
  for(let i=1;i<path.length;i++) {
    const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z;
    const distance=Math.hypot(dx,dz);
    for(let j=1;j<channel.length;j++) {
      const a=channel[j-1],b=channel[j];
      if(Math.min(x,u)>Math.max(a.x,b.x) || Math.max(x,u)<Math.min(a.x,b.x) ||
        Math.min(z,v)>Math.max(a.z,b.z) || Math.max(z,v)<Math.min(a.z,b.z)) continue;
      const sx=b.x-a.x,sz=b.z-a.z,det=dx*sz-dz*sx;
      if(Math.abs(det)<1e-5) continue;
      const t=((a.x-x)*sz-(a.z-z)*sx)/det, k=((a.x-x)*dz-(a.z-z)*dx)/det;
      if(t<0 || t>=1 || k<0 || k>=1) continue;
      const along=distance*t+length;
      const half=Math.min(286,(a.width+30)*distance*Math.hypot(sx,sz)/Math.abs(det));
      spans.push([along-half,along+half]);
    }
    length+=distance;
    stations.push(length);
  }
  const joined=[];
  for(const [a,b] of spans.sort((a,b)=>a[0]-b[0])) {
    const last=joined.at(-1);
    if(last && a-last[1]<407) last[1]=Math.max(b,last[1]);
    else joined.push([a,b]);
  }
  const ramp=174;
  const grade=t=>{
    let y=0;
    for(const [a,b] of joined) y=Math.max(y,Math.min(1,1+(t-a)/ramp,1+(b-t)/ramp));
    return .171+8.72*y;
  };
  const result=[];
  for(let i=1;i<path.length;i++) {
    const start=stations[i-1],end=stations[i];
    const [x,z]=path[i-1],[u,v]=path[i];
    const add=t=>{
      const k=(t-start)/(end-start);
      result.push([x+(u-x)*k,z+(v-z)*k,grade(t)]);
    };
    add(start);
    for (const [a,b] of joined) for(const t of [a-ramp,a,b,b+ramp])
      if (t>start+3 && t<end-3) add(t);
  }
  return [...result,[...path.at(-1),grade(length)]];
}

function span(ctx,length,width,lo,hi,id) {
  const {d,b,lights,elevation,walks}=ctx;
  const delta=hi-lo, pitch=Math.atan2(delta,length), centre=(lo+hi)/2;
  const deck=(z,w,h,t,y,extra=0)=>d.put(member,t,length/2,centre+y-h/2,z,
    Math.hypot(length,delta)+extra,h,w,0,pitch);
  const rail=width/2+.83;
  deck(0,width+4.7,.96,concrete,-.035,1.21);
  deck(0,width,.09,paving,.004,1.31);
  deck(0,.26,.047,stripe,.032,1.05);
  const n=Math.max(1,Math.round(length/42));
  for(const k of [-1,1]) {
    deck(k*rail,1.93,.17,edge,.127,.51);
    deck(k*(rail+.87),.37,.28,concrete,.39,.34);
    deck(k*(rail+.87),.15,.18,P.galv,1.27,.19);
    deck(k*(rail-.6),.84,1.17,girder,-.91,.36);
    for(let j=0;j<n*8;j++) {
      const s=j/(n*8);
      b.box(s*length,k*(rail+.87),.154,.28,.89,P.steel,lo+delta*s+.33);
    }
    for(let j=0;j<n;j++) {
      const s=(j+.5)/n,x=length*s,y=lo+delta*s;
      b.box(x,k*(rail+.88),.2,.21,7.93,P.galv,y);
      b.box(x,k*(rail-.34),.19,2.61,.2,P.steel,y+7.91);
      b.box(x,k*(rail-1.44),.46,.96,.28,P.white,y+7.74);
      lights.lamp(...d.where(x,k*(rail-1.44)),'warm',1.13,y+7.76);
    }
    if(!delta && length>90) {
      walks.push(footpath([d.where(3,k*rail),d.where(length-3,k*rail)],{
        count:Math.ceil(length/43),seed:id+41*k,width:.82,height:elevation+lo+.13
      }));
    }
  }
  for(let j=0;j<n;j++) {
    const s=(j+.5)/n,x=length*s,y=lo+delta*s;
    if (y<1.34) continue;
    b.box(x,0,4.8,width+3.6,.88,concrete,y-2.94);
    for(const k of [-1,1]) b.box(x,k*width*.34,3.22,2.96,y+1.14,concrete,-4);
  }
  for(let x=6;x<length-4;x+=13) for(const k of [-1,1]) {
    d.put(member,line,x,lo+delta*x/length+.047,k*.258*width,4.94,.011,.17,0,pitch);
  }
}

export function streets(ctx,network=highways) {
  const {plan,d,b,roads,elevation,lights,trees}=ctx;
  for(const [id,path] of network.entries()) {
    const full=network===highways?crossings(path):path.map(([x,z])=>[x,z,.168]),width=id<5?13:id%3?19:24;
    const points=full.map(([x,z,h])=>[x,z,h+elevation]);
    roads.push({points,width,seed:id*141+313,speed:11.37,period:4.79+id%4,lane:3.34,limit:3.61});
    if(width>=19) roads.push({points,width,seed:id*193+13,speed:9.67,period:6.56,lane:7.24,limit:3.22});
    for(let j=1;j<full.length;j++) {
      const [x,z,lo]=full[j-1],[u,v,hi]=full[j];
      const length=Math.hypot(u-x,v-z),turn=Math.atan2(z-v,u-x);
      const mx=(x+u)/2,mz=(z+v)/2;
      plan.stamp(mx,mz,length+22,width+16,turn,0x74716a,0,2);
      if (lo>.18 || hi>.18) {
        d.in(x,z,turn,()=>span(ctx,length,width,lo,hi,id+j*17));
      } else {
        b.plate(mx,mz,length+8,width+4.3,edge,.108,turn);
        b.plate(mx,mz,length+6,width,paving,.168,turn);
        b.plate(mx,mz,length+5,.76,concrete,.19,turn);
        lights.row([[x,z],[u,v]],58,'street',1.24,8.58);
        for(let k=26;k<length-26;k+=22) {
          const a=x+(u-x)*k/length,c=z+(v-z)*k/length;
          for(const side of [-1,1]) {
            const off=side*(width*.5+4.72);
            const px=a+off*Math.sin(turn),pz=c+off*Math.cos(turn);
            if(hash(a,c)<.46 && plan.read(px,pz)===2) trees.push([px,elevation,pz,4.14+5.86*hash(k,id)]);
          }
          if(width>=19) for(const side of [-1,1]) {
            const offset=side*width*.263;
            b.plate(a+offset*Math.sin(turn),c+offset*Math.cos(turn),6.3,.18,line,.21,turn);
          }
        }
      }
    }
  }
}

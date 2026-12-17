// Connected coastal highway, bridge, orchard roads and small valley
// communities on the dry bank. All ground coordinates are local metres.
import * as THREE from 'three';
import {tone} from './target-core.js';
import {P,hash} from './target-works.js';
import {noise} from './island-relief.js';
import {cityWriter,cityMaterial} from './city-build.js';
import {suburbDetail} from './suburb-detail.js';

const from=[4863,-3996], to=[5162,-2794];
export const upper=[[-671,-7450],[-768,-6265],[-491,-5748],[90,-5501],[988,-4972],[1738,-4761],
  [2452,-4619],[3304,-4496],[4195,-4236],from];
export const lower=[to,[4822,-2293],[4590,-1714],[4534,-1280],[4558,-641],[4614,-206],[4758,506],
  [4721,1132],[4616,1788],[4510,2848],[4593,3612],[4995,4500],[5353,5321],[5537,6062],[5631,6889],[5803,7709]];
export const lanes=[
  [[-3110,-5618],[-2832,-5032],[-2614,-4720],[-2146,-4564],[-1334,-4691],[-667,-4741],
    [151,-4773],[808,-4767],[988,-4972]],
  [[-2660,-6962],[-1982,-6897],[-1379,-6546],[-768,-6265],[207,-6131],[917,-6041],
    [1367,-5567],[1738,-4761],[1807,-4081],[2125,-3546],[2244,-3668]],
  [[-2341,-7450],[-2312,-6140],[-2184,-5472],[-2146,-4564],[-1991,-3821],[-1976,-3080],[-1859,-2119]],
  [[-1797,-3297],[-1493,-3622],[-998,-4012],[-667,-4741],[-491,-5748]],
  [[-3145,-3540],[-2451,-3599],[-1968,-3444],[-1212,-2965],[-630,-2907],[-226,-3101],[416,-3296],[932,-3340],[1384,-3753],[1807,-4081]],
  [[90,-5501],[151,-4773],[101,-4241],[309,-3768],[416,-3296]],
  [[808,-4767],[991,-4152],[1012,-3754],[932,-3340],[1274,-2880]],
  [[-491,-5748],[-1126,-5488],[-1762,-5313],[-2184,-5472],[-2832,-5032]],
  [[2452,-4619],[2494,-5161],[2127,-5754],[1921,-6252],[1889,-7133]],
  [[4590,-1714],[3969,-1159],[3691,-658],[2989,-198],[2441,33],[1983,161],[1426,644]],
  [[1746,1199],[2292,824],[3131,755],[3834,841],[4199,1465],[4616,1788]],
  [[2441,33],[2530,485],[2871,907],[3082,987]],
  [[3691,-658],[3621,-168],[3663,548],[3834,841],[4758,506]],
  [[4534,-1280],[4257,-1025],[3931,52],[4026,492],[3834,841]],
  [[4014,2851],[4307,3067],[4510,2848],[4954,2589],[5382,2368]],
  [[4098,3584],[4422,3998],[4821,4143],[4995,4500]],
  [[5537,6062],[6145,6412],[6551,7080],[6398,7709]],
];
export const passes = [upper,[from,to],lower,...lanes.filter(l=>l.some(([x])=>x>2670))];

function crossing({d,blocks:b,lights}) {
  const [a,c]=from,[u,v]=to;
  const length=Math.hypot(u-a,v-c), half=length/2, yaw=Math.atan2(c-v,u-a);
  d.in((a+u)/2,(c+v)/2,yaw,()=>{
    d.claim(0,0,length,15.4,5);
    b.box(0,0,length,14.6,.66,P.old,-.51);
    b.plate(0,0,length,12.1,P.tarmac,.18);
    const spans=32, pitch=length/spans;
    for(const z of [-5.38,-2.58,2.58,5.38])
      b.box(0,z,length,.37,1.15,P.steel,-1.66);
    d.line(-half,0,half,0,.19,P.graded,.205,4.9,5.6);
    for(const s of [-1,1]) {
      const z=s*6.98;
      d.line(-half,s*5.34,half,s*5.34,.15,P.white,.21);
      b.box(0,z,length,.37,.58,P.fresh,.14);
      b.box(0,z,length,.18,.13,P.steel,1.24);
      for(let i=0;i<spans*9;i++) b.box(-half+i*pitch/9,z,.116,.117,.57,P.steel,.69);
    }
    for(let i=0;i<=spans;i++) {
      const x=i*pitch-half;
      b.plate(x,0,.24,12.14,P.patch,.194);
      b.box(x,0,2.65,13.3,1.27,P.concrete,-2.85);
      for(const s of [-1,1]) {
        d.cyl(x,s*4.26,1.04,9.41,P.old,-12.18);
        d.cyl(x,s*4.26,1.21,.64,P.steel,-3.44);
        if(i%2!==0) continue;
        d.pole(x,s*6.34,.11,7.34,P.galv,.19);
        b.box(x,s*5.47,.17,1.93,.13,P.steel,7.43);
        b.box(x,s*4.46,.38,.85,.18,P.cream,7.34);
        lights.lamp(...d.where(x,s*4.46),'warm',1,7.28);
      }
    }
  });
}

const walls=[0xc0ad91,0x968b82,0xb4aca1,0xb4ad94,0x8c9397,0xb9a68d,0xb69878];
const roofs=[0xb7aea8,0x954f43,0x95584e,0x926e56,0x64828c,0xb0adaa,0x967867,
  0x747670,0x869092,0x9d9281,0xa65d4e,0x888479,0x999c98,0x8d7d75];
const dust=tone(0x86745e), lane=tone(0x878580);
function villages(ctx) {
  const {group,night,d,blocks:b,rnd,trees,lights,flat}=ctx;
  const {chart}=group.userData.ground;
  const writer=new Map(), fittings=suburbDetail(), material=cityMaterial(night);
  // The paved highway, then thinner branch lanes shaded by roadside
  // trees. Every bend and bridge approach excludes houses.
  const routes=[upper,lower,...lanes];
  for (const [id,road] of routes.entries()) {
    const main=id<2;
    d.road(road,main?10.9:5.7,main?P.tarmac:lane,.064);
    lights.row(road,main?68:179,'street',main?.87:.58,6.7);
    for (let i=1;i<road.length;i++) {
      const [x,z]=road[i-1], [a,c]=road[i];
      b.run(x,z,a,c,main?14.61:8.04,0,dust,.048);
    }
  }
  for (const [id,road] of routes.entries()) for(let k=1;k<road.length;k++) {
    const [x,z]=road[k-1],[u,v]=road[k];
    const yaw=Math.atan2(z-v,u-x), c=Math.cos(yaw),s=Math.sin(yaw);
    const length=Math.hypot(u-x,v-z);
    for(const side of [-1,1]) for(let i=17; i<length-12;i+=16.18+6.1*rnd()) {
      const px=x+i*c,pz=z-i*s;
      const intensity=noise(px,pz,637)+noise(pz,px,210)*.55+(id<2?.18:.06);
      const centre=Math.hypot((px+559)/1250,(pz+5044)/1297)<1 || Math.hypot((px-4310)/869,(pz-318)/1351)<1;
      const rows=centre?6:1+Math.floor(Math.max(0,intensity*6));
      const offset=side*(id<2?8.23:5.02);
      if (rnd()<.44) {
        const a=px+offset*s,b=pz+offset*c;
        if (chart.at(a,b).shore<-32 && flat(a,b))
          trees.push([a,3.02,b,2.74+3*rnd()]);
      }
      if (intensity<-.12 && !centre) continue;
      for(let j=0;j<rows;j++) {
        const depth=side*(Math.abs(offset)+10.37+21.4*j+2*rnd());
        const a=px+depth*s,w=pz+depth*c;
        if (a>14600 || w< -7430 || w>7700 || !flat(a,w) || chart.at(a,w).shore>-67 || d.taken(a,w,8.63)) continue;
        if (rnd()>(centre?.76:.6+.33*intensity)) {
          if(rnd()>.36) trees.push([a,3.02,w,4+4.3*rnd()]);
          continue;
        }
        const key=Math.floor(a/1430)*53+Math.floor(w/1430);
        if (!writer.has(key)) writer.set(key,cityWriter());
        const size=8+7*rnd(), width=7.6+6.7*rnd(), n=Math.floor(930*rnd());
        const angle=yaw+.18*(rnd()-.5), cf=Math.cos(angle),sf=Math.sin(angle);
        const rise=centre && rnd()<.067?10.1:rnd()<.36?6.43:3.28;
        d.claim(a,w,size,width,0,angle);
        b.plate(a,w,size+2.6,width+2.9,dust,.022,angle);
        writer.get(key).box(a,w,size,width,rise,walls[n%walls.length],roofs[n%roofs.length],0,cf,sf,n);
        fittings.house(a,w,size,width,rise,cf,sf,n);
        if (j===0) b.run(a,w,px,pz,2.8,0,dust,.03);
        else if (j%2===1 && rnd()<.91) {
          const q=a+side*10.25*s, r=w+side*10.25*c;
          b.run(q-11*c,r+11*s,q+11*c,r-11*s,3,0,lane,.036);
        }
        if (rnd()<.36) trees.push([a+7.4*c+6*s,3.02,w-7.4*s+6*c,2.61+1.9*rnd()]);
      }
    }
  }
  for (const area of writer.values()) {
    const block=new THREE.Mesh(area.geometry(),material);
    block.name='valley village';
    block.castShadow=block.receiveShadow=true;
    block.position.y=ctx.elevation;
    group.add(block);
  }
  fittings.finish(group,ctx.elevation);
  return material;
}

export function valleyTown(ctx) {
  crossing(ctx);
  // One journey across the river. The two height changes belong on the
  // approaches, so tyres stay on the raised span all the way across.
  const pavement=ctx.elevation+.064, deck=ctx.elevation+.18;
  const ramp=(p,q)=>[p[0]+.016*(q[0]-p[0]),p[1]+.016*(q[1]-p[1]),pavement];
  ctx.routes.road([...upper.slice(0,-1),ramp(from,upper.at(-2)),[...from,deck],
    [...to,deck],ramp(to,lower[1]),...lower.slice(1)],
    {height:pavement,width:10.9,period:13.7,seed:8705,speed:14.2,kerb:4.91});
  lanes.forEach((line,i)=>ctx.routes.road(line,
    {height:pavement,width:5.7,period:39,seed:8805+i,speed:7.8}));
  return villages(ctx);
}

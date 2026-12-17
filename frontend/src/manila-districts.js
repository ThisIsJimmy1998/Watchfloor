// Shore warehouses, old neighbourhoods and new high-rise centres each
// follow a different street direction. A cell contains several roofs in
// the long view. At altitude the same angled footprints remain in the map.
import {random} from './target-ground.js';
import {noise} from './island-relief.js';
import {lowRise,houseMaterial} from './quezon-housing.js';
import {skyline} from './quezon-skyline.js';

const centres=[
  [-7594,5925,.13,14,731,37],[-7225,8285,.73,8,421,28],[-6732,9838,.11,9,821,44],
  [-5961,6665,.23,7,637,31],[-3541,10982,-.52,19,978,49],
  [-1961,10711,-.39,22,1124,60],[-1221,11558,-.36,8,617,36],
  [820,10878,-.11,15,793,52],[2215,6122,.45,14,634,46],
  [1482,5612,.4,7,511,30],[3222,7822,-.16,8,465,37],
  [4339,2786,-.35,7,584,27],[4161,-948,.18,3,481,21],
  [-9051,2652,.27,3,553,22],[-5713,13133,.04,5,629,33],
];
const roofs=[0xafaca4,0x9e705d,0x8b7671,0x8a8381,0xa0a5a3,0x9d8b80,0xa7a4a0,0x8c8277,
  0xa68f82,0x647781,0x975a46,0x938f89,0x9e7570,0x7a8493,0x8c675a,0x827776,0x828488,
  0x935347,0x665e5e,0x9e998a,0xa59f96,0x7e8792,0xa8958a,0x9b7057];

function districts(area) {
  const [west,north,east,south]=area, list=[];
  const rnd=random('MANILA-NEIGHBOURHOODS');
  for(let z=north-180;z<south+720;z+=1040) for(let x=west+180;x<east+720;x+=1090) {
    const u=x+rnd()*613-250,v=z+rnd()*580-260;
    const turn=(u<-7250?.21:v>8530?-.45:u<1800?.21:-.11)+.722*(rnd()-.5);
    const spread=rnd();
    list.push({u,v,turn,pitch:24+8*rnd(),width:26+17*rnd(),spread});
  }
  for(const a of list) {
    a.bounds=[];
    for(const b of list) if(a!==b) {
      const x=b.u-a.u,z=b.v-a.v,d=Math.hypot(x,z);
      if (d<3200) a.bounds.push([x/d,z/d,d*.5]);
    }
    a.bounds.sort((p,q)=>p[2]-q[2]);
  }
  return list;
}

export function manilaDistricts(ctx,cores=centres) {
  const {plan,elevation,lights,trees,night}=ctx;
  const tall=skyline(ctx,cores),rnd=random('MANILA-LOTS'),level=[],pitched=[];
  for(const {u,v,turn,pitch,width,spread,bounds} of districts(plan.area)) {
    const c=Math.cos(turn),s=Math.sin(turn);
    const warehouse=u< -8830 || (u>6216 && spread>.69);
    const length=warehouse?width*1.5:width;
    const depth=warehouse?pitch*1.47:pitch;
    const gap=warehouse?6.9:3.6;
    const block=Math.ceil(1240/length), rows=Math.ceil(1240/depth);
    for(let j=-rows;j<rows;j++) {
      const across=j*depth,offset=rnd()*length*.47;
      let first=-1,last=-1;
      for(let k=-block;k<block;k++) {
        const along=k*length+offset;
        const a=c*along+s*across, b=-s*along+c*across;
        const x=u+a,z=v+b;
        let free=!plan.read(x,z);
        if (free) for(const [p,q,t] of bounds) {
          if (a*p+b*q>t-Math.max(length,depth)*.623) {free=false;break;}
        }
        if (free && plan.open(x,z,length,depth,c,s)) {
          const woods=noise(x,z,412);
          if(first===-1) first=k;
          last=k;
          if (woods>.33 || rnd()<.063+spread*.063+.22*woods) {
            const r=4.38+7.84*rnd();
            trees.push([x,elevation,z,r]);
            if(woods>.22) {
              trees.push([x+9*c,elevation,z-9*s,r*.81]);
              trees.push([x-6*c+4*s,elevation,z+6*s+4*c,r*1.13]);
            }
            plan.stamp(x,z,length-.7,depth-.7,turn,0x3c4b31);
            continue;
          }
          const large=warehouse||rnd()<.135;
          const id=Math.floor(rnd()*977);
          const high=large&&!warehouse?10+rnd()*18:4.4+6.24*rnd();
          const l=length-gap-2.43*rnd(),w=depth-gap-3.17*rnd();
          const n=l>28&&!large?2:1;
          const L=l/n-(n===1?0:1.29);
          plan.stamp(x,z,length,depth,turn,id%3===0?0x6c6c60:0x706860);
          for(let n0=0;n0<n;n0++) {
            const step=(n0+.5-n/2)*l/n,px=x+c*step,pz=z-s*step;
            const h=high*(n0===0?1:.67+.72*rnd());
            const col=roofs[(id+n0*7)%roofs.length];
            plan.stamp(px,pz,L,w,turn,col,255);
            (large||id%3===0?level:pitched).push(px,pz,L,w,h,turn,col);
          }
          if(id%5===0)lights.lamp(x+s*.5*depth,z+c*.5*depth,id%6?'warm':'cool',.54,6.3);
        }
      }
      if(first!==-1 && last>first) {
        // The stamp itself is per lot. Bridges, waterways and parks
        // interrupt the light string just as they interrupt the street.
        for(let k=first;k<=last;k+=3) {
          const x=u+(k*length+offset)*c+(across+depth*.5)*s;
          const z=v-(k*length+offset)*s+(across+depth*.5)*c;
          if(!plan.read(x,z) && rnd()>.24)lights.lamp(x,z,'street',.71,8.1);
        }
      }
    }
  }
  const material=houseMaterial(night);
  lowRise(ctx,material,pitched,true);
  lowRise(ctx,material,level,false);
  return {dispose(){material.dispose();tall.dispose();}};
}

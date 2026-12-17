// Everyday foot traffic on the compound's paved walks. Place each
// route in the same local frame as the paving and the covered benches.
// Paths do not cross a road or arrive on the water side of a railing.
import {footpath} from './town-life.js';
import {hash} from './target-works.js';
import {ground} from './subi-coast.js';
import {quays} from './subi-quay.js';

const shirts = [0xece9da,0xad6045,0x486989,0x677f65,0xd3ba89,0x8d8899,0x858689,0xefe6ce];
const work = [0x4d8299,0xd89943,0x748293,0xa05237];
const tau = Math.PI*2;


// Keep the lot markings from the draft, but put the actual cars into
// one shared set of saloon bodies with wheels and glass. Projection is
// needed on the western apron because it uses the field's own axes.
export function parkBays(d,list,toSite=(x,z)=>[x,z]) {
  d.car = (x,z,yaw=0,colour=0) => {
    const [u,v] = toSite(...d.where(x,z));
    const [a,b] = toSite(...d.where(x+Math.cos(yaw),z-Math.sin(yaw)));
    const i = list.length;
    const turn = Math.atan2(v-b,a-u) + (hash(i,32) < .36 ? Math.PI : 0);
    list.push([u,v,turn,hash(i,colour+67),hash(i,17),hash(i,91),-.021]);
    return d;
  };
}

export function islandWalks(d,sidewalks,paths=[]) {
  const walks=[];
  const add=(path, seed, options={})=>walks.push(footpath(path,
    {seed,variants:[0,1],shirts,width:.32,speed:1.32,limit:.37,...options}));
  for (const [i,pair] of sidewalks.entries()) {
    const [a,b]=pair, n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/204);
    const at=k => a.map((x,j)=>x+(b[j]-x)*k/n);
    // A person can turn in either of two adjacent stretches without
    // having to share the same end point or pass through another walker.
    for(let j=0;j<n;j++) {
      if(hash(i+71,j)<.48) continue;
      add([at(j+.04),at(j+.96)],1931+17*i+j);
    }
  }
  for (const [i,q] of quays.entries()) d.in(q.x,q.z,q.yaw,()=>{
    const n=Math.floor(q.width/35);
    for (let j=0;j<n;j++) {
      const x=((j+.5)/n-.5)*q.width;
      const z=q.front-(j%2?5.4:7.36);
      add([d.where(x-15,z),d.where(x+15,z)],331+i*91+j,
        {height:ground+.046,shirts:j%4===0 ? work:shirts});
    }
    if (i===0) {
      // Open lane between the two rows of benches and each finger pier.
      add([d.where(-167,19),d.where(-51,19)],908,{height:ground+.046});
      for (let j=0; j<5; j++) {
        const x=-208+63*j;
        add([d.where(x,44.6),d.where(x,111-(j%3)*8)],617+j,
          {height:ground+.03,speed:1.12,shirts:work});
      }
    }
  });
  // Separate, concentric paths keep the walkers on different lanes.
  d.in(0,-964,18*Math.PI/180,()=> {
    for (const r of [9.16,11.32]) {
      const ring=Array.from({length:24},(_,i)=>d.where(847+r*Math.cos(tau*i/24),-206+r*Math.sin(tau*i/24)));
      add(ring,548+Math.round(r),{loop:true,height:ground+.099,speed:1.02});
    }
  });
  d.in(874,-1260,-33*Math.PI/180,()=>d.in(564,-288,Math.PI/2,()=>{
    for (const r of [35.29,37.75,41.44]) {
      const path=[];
      for(const s of [1,-1]) for(let i=0;i<=24;i++) {
        const a=Math.PI*(i/24-.5);
        path.push(d.where(s*(46+r*Math.cos(a)),s*r*Math.sin(a)));
      }
      add(path,104+Math.round(r),{loop:true,height:ground+.055,speed:1.68,width:.07});
    }
  }));
  for (const [i,path] of paths.entries())
    add(path,731+13*i,{width:.12,shirts:work,speed:1.14});
  return walks;
}

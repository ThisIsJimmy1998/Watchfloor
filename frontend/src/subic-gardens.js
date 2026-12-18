// Small neighbourhood businesses and informal trees along the valley
// floor. As with the two main street grids, placement is deterministic.
import * as THREE from 'three';
import {P,draft,hash,paint} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';
import {footpath} from './town-life.js';
import {runway} from './subic-coast.js';
import {flowerBeds} from './avenue-trees.js';

const sides=[-1,1];
const wood=paint(0x91634b,P.timber), woven=paint(0xd7ba86,P.timber);
const awnings=[paint(0x97594d),paint(0x346559),paint(0x3c5c83),paint(0xd99742)];
const fruit=[0xd7b840,0x9baa37,0xcb5826,0xd59646].map(c=>paint(c,P.lawn));
const gourds=new THREE.IcosahedronGeometry(1);
const plank=new THREE.BoxGeometry().toNonIndexed();

// Raised metal cover, a folded cloth shade and two rows of baskets
// behind a timber counter. Slats and roof cells share a single draw.
function marketStall(index) {
  const d=draft(), cloth=awnings[index];
  d.box(0,-.39,3.81,1.71,.824,wood,.057);
  d.box(0,.33,4.08,1.19,.1,woven,.869);
  d.box(0,.891,4.09,.19,.134,P.timber,.931);
  d.box(0,-1.166,3.83,.115,1.35,P.cream,.769);
  d.box(0,-1.081,3.83,.159,.12,P.roofDark,1.968);
  for (const s of sides) {
    for (const k of sides) d.box(1.85*k,s*1.162,.085,.081,2.61,P.steel,.058);
    d.put(plank,cloth,0,2.713,s*.811,4.19,.136,1.789,0,0,s*.334);
    for(let i=-4;i<=4;i+=2)
      d.put(plank,P.cream,i*.463,2.739,s*.811,.183,.129,1.782,0,0,s*.334);
    d.box(0,s*1.631,4.17,.12,.269,cloth,2.191);
    d.box(0,s*.939,.948,.23,.059,P.cream,2.526);
    d.box(s*1.946,0,.18,3.14,.13,wood,2.329);
  }
  for(let j=-2;j<=2;j++) {
    const x=j*.715;
    d.taper(x,.427,.584,.716,.236,wood,.927,0,1.12,1.18);
    d.plate(x,.427,.58,.778,woven,1.172);
    for(let i=-1;i<=1;i++) for(const s of sides) {
      const colour=fruit[(index+2+j)%4];
      d.put(gourds,colour,x+.177*s,1.204,.427+i*.238,
        .144,.127+hash(i,j)*.098,.157,s*.176);
    }
  }
  return d.kit.geometry();
}

function marketTables(group,list) {
  for(let index=0;index<4;index++) {
    const spots=list.filter(s=>s.index===index);
    if(!spots.length) continue;
    const geometry=marketStall(index);
    geometry.userData.shared=false;
    const stands=new THREE.InstancedMesh(geometry,paintMaterial(),spots.length);
    const matrix=new THREE.Matrix4();
    stands.name='fruit stalls';
    spots.forEach(({x,z,yaw},i)=>stands.setMatrixAt(i,matrix.makeRotationY(yaw).setPosition(x,3.118,z)));
    stands.castShadow=stands.receiveShadow=true;
    addBlocks(group,stands,105,55,1220);
  }
}

const concrete=paint(0xa6a59a), ground=paint(0x8f836b);
const yard=[P.earth,P.old,ground,P.gravel];
const walls=[P.wall,P.cream,P.render,paint(0xafa594)];
const roofs=[0xb98e7d,0xa7644e,0x99928b,0x8b8074,0x9eabae,0xc1ad8e,0x49748a]
  .map(c=>paint(c,P.roofGrey));

function pavilion(inputs,link,side,station,seed) {
  const {ux,uz,width,at}=link, [x,z]=at(station);
  const {lanes,occupied,buildings:d,walks,lights,market,flowers,plots}=inputs;
  const px=x-uz*side*(width/2+9.73), pz=z+ux*side*(width/2+9.73);
  const yaw=Math.atan2(-uz,ux)+(side>0 ? Math.PI : 0);
  const n=2+Math.floor(hash(seed,37)*3), l=5.49*n+4;
  const along=a=>[px+ux*a,pz+uz*a];
  for(let i=-1;i<=1;i++) {
    const [u,v]=along(i*l*.46);
    if (occupied.taken(u,v,6.45)||lanes.taken(u,v,5.9)||d.taken(u,v,4.31)) return;
  }
  occupied.claim(px,pz,l,11.3,.71,yaw);
  plots.claim(px,pz,l,11.3,1.72,yaw);
  d.in(px,pz,yaw,()=>{
    d.plate(0,2.47,l,12.6,ground,.084);
    d.plate(0,4.72,l,5.85,concrete,.095);
    d.plate(0,7.67,l,.217,P.cream,.103);
    for(let i=0;i<n;i++) {
      const u=(i+.5-n/2)*5.49;
      const [x,z]=d.where(u,0);
      const index=(i+Math.floor(hash(seed,34)*4))%4;
      market.push({x,z,yaw,index});
      d.bulb(u,.937,'warm',.914,2.59);
      lights.pool(...d.where(u,1.8),11,{kind:'warm',gain:.24});
    }
    // Two potted flowering shrubs at each end of a row.
    for(const s of sides) {
      const u=s*(l/2-.962);
      d.box(u,2.71,1.16,2.93,.761,P.kerb,.047);
      d.plate(u,2.71,1.106,2.83,P.earth,.818);
      for(const k of sides) flowers.push([...d.where(u,2.71+k*.62),3.808,1.039,1.289]);
    }
    const path=sides.map(s=>d.where((l/2-3.43)*s,3.15));
    walks.push(footpath(path,{height:3.126,count:n+1,seed,width:1.54,
      shirts:[0xf6dfac,0x9bbfc3,0xe8d2dd,0xf5dec6]}));
  });
}

function bungalow(inputs,x,z,yaw,seed) {
  const {occupied,buildings,lanes,houses:d,floor,lights}=inputs;
  if(floor.inset(x,z)<30 || floor.heightAt(x,z)>3) return;
  const h=k=>hash(seed,k);
  const l=7.88+6.47*h(11), w=6.84+3.25*h(21);
  const r=Math.hypot(l,w)/2+1;
  if(occupied.taken(x,z,r)||buildings.taken(x,z,r)||lanes.taken(x,z,r)) return;
  const c=Math.cos(yaw), s=Math.sin(yaw);
  for(const i of sides) for(const j of sides) {
    if(floor.heightAt(x+c*l*.5*i+s*w*.5*j,z-s*l*.5*i+c*w*.5*j)>3.042) return;
  }
  const high=h(63)>.685?6.49:3.62;
  const wall=walls[Math.floor(h(7)*walls.length)], roof=roofs[Math.floor(h(9)*roofs.length)];
  d.plate(x+s*1.7,z+c*1.7,l+2.95,w+6.37,yard[Math.floor(h(39)*yard.length)],.036,yaw);
  d.box(x,z,l,w,high,wall,0,yaw);
  d.roof(x,z,l+1.04,w+1.11,1.19+1.04*h(16),roof,high,yaw,.49+.51*h(34));
  if(h(17)>.26) {
    const x1=x+s*(w/2+.846),z1=z+c*(w/2+.846);
    d.plate(x1,z1,l*.658,2.2,awnings[Math.floor(h(42)*4)],2.78,yaw);
  }
  if(h(18)>.69) lights.bulb(x+s*(w/2+.38),z+c*(w/2+.38),'warm',.74,2.603);
  occupied.claim(x,z,l+.3,w+.5,1,yaw);
  inputs.plots.claim(x,z,l+.3,w+.5,.6,yaw);
}

function offRoad(x,z) {
  if(x>-360 && x<1430 && z>-1710 && z<978) return false;
  const [u,v]=runway.local(x,z);
  return Math.abs(u)>1787 || v < -226 || v>642;
}

export function townGardens(inputs) {
  const {occupied,buildings,lanes,trees,links,floor,group}=inputs;
  const market=[],flowers=[],plots=draft();
  const retail={...inputs,market,flowers,plots};
  let seed=1003;
  const clear=(x,z,r)=>!lanes.taken(x,z,r)&&!occupied.taken(x,z,r)&&!buildings.taken(x,z,r);
  const shade=(x,z,key,r,near=false)=>{
    if(floor.inset(x,z)<13 || !clear(x,z,r*.68)) return;
    const y=floor.heightAt(x,z);
    if(y<2.91) return;
    trees.push({x,z,y:y-.21,r,near:near&&hash(key,6)<.55,palm:near&&hash(key,23)<.21});
  };
  for(const link of links) {
    const {ux,uz,at,length,width,over}=link;
    for(const side of sides) {
      const yaw=Math.atan2(-uz,ux)+(side>0?Math.PI:0);
      for(let a=28;a+24<length;a+=19+16*hash(seed,12)) {
        const k=++seed, [x,z]=at(a);
        if(!offRoad(x,z) || floor.inset(x,z)<35) continue;
        if(over && Math.abs(a-over.t)<over.half+over.ramp+22) continue;
        const urban=Math.hypot(x+166,z+2132)<1841;
        if(urban && hash(k,71)<.239) pavilion(retail,link,side,a,k);
        const point=off=>[x-uz*side*(width/2+off),z+ux*side*(width/2+off)];
        const dist=15.4+hash(k,43)*7.31;
        bungalow(retail,...point(dist),yaw+.082*(hash(k,44)-.5),k);
        if(hash(k,65)>.37)
          bungalow(retail,...point(dist+16.38),yaw+.124*(hash(k,48)-.5),k+46123);
        for(let j=0;j<3;j++) {
          const [u,v]=point(8.92+hash(k,73+j)*13);
          const t=j*6.773;
          shade(u+ux*t,v+uz*t,k+j,3.15+hash(k,81+j)*2.93,true);
        }
      }
    }
  }
  // Smaller kitchen gardens and clusters of palms in the uneven blocks
  // left over behind the close-set rows of corrugated roofs.
  for(let i=0;i<11900;i++) {
    const x=-1711+hash(i,381)*3390, z=-4317+hash(i,621)*3591;
    if(!offRoad(x,z)) continue;
    for(let j=0;j<3;j++) {
      const yaw=6.28*hash(i,714+j);
      const u=x+8*j*Math.cos(yaw), v=z+8*j*Math.sin(yaw);
      const r=3.21+3.26*hash(i,417+j);
      if(!offRoad(u,v)) continue;
      shade(u,v,i+j,r,false);
    }
  }
  // The east bank has two newer estates above the port. Fan fruit
  // trees out behind the garden walls and into the folds of the slope.
  // Keep the apron of the freight yard and the access streets open.
  for (let i=0;i<730;i++) {
    const x=1330+hash(i,704)*1150, z=-1950+hash(i,570)*1840;
    if (x<1545 && z> -1060 && z< -670) continue;
    const wooded=Math.sin((x+z)*.018)+Math.cos(z*.033)+Math.sin(x*.028);
    const taper=Math.max((x-2010)/430,(-1740-z)/210,(z+300)/190);
    if (wooded<-.45 || taper>hash(i,702)) continue;
    for (let j=0;j<6;j++) {
      const key=i*8+j;
      const u=x+64*(hash(key,672)-.5), v=z+56*(hash(key,802)-.5);
      if (u<1320 || (u<1545 && v> -1060 && v< -670)) continue;
      shade(u,v,key,3.4+3.85*hash(key,429),false);
    }
  }
  // Older avenues already had shade trees before the new stalls.
  // Reserve the full canopy as well as the trunk over a public aisle.
  let n=0;
  for(const tree of trees) {
    if(!plots.taken(tree.x,tree.z,tree.palm ? 1.88 : tree.r*.89))
      trees[n++]=tree;
  }
  trees.length=n;
  marketTables(group,market);
  flowerBeds(group,flowers);
}

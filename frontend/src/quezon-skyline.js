// The two broadcast compounds and the long groups of towers behind
// the tree line are the visual bearings in the low Quezon views. All
// dimensions are illustrative. The street plan owns each reserved lot.
import * as THREE from 'three';
import {cityMaterial,cityWriter} from './city-build.js';
import {P} from './target-works.js';
import {random} from './target-ground.js';
import {tone,kit,paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';

const lattice=new THREE.BoxGeometry().toNonIndexed();
const porcelain=tone(0xe0dac7,.63,.49), deck=tone(0xaaa69a,.67,.55);
const panel=tone(0x60727b,.8,.44), adobe=tone(0xad8870,.68,.55);
const roof=0x9b9c96;
const walls=[0xccc6b3,0xd8d4c3,0xa7b2b9,0xe6ddc2,0xb6aca2,0xc4bbae];
const skins=[porcelain,P.fresh,P.wall,adobe,deck,P.render];

function beacon(ctx,x,z,y,phase) {
  ctx.lights.pulses.push([ctx.lights.lamps.length/7,phase,2]);
  ctx.lights.lamp(...ctx.d.where(x,z),'red',1.65,y);
}

// The long axis of each member joins the actual ends of the adjacent
// legs. This also works on the tapered portions of both masts.
function spar(d,a,b,gauge,paint) {
  const dx=b[0]-a[0], dz=b[1]-a[1], dy=b[2]-a[2], span=Math.hypot(dx,dz);
  d.put(lattice,paint,(a[0]+b[0])*.5,(a[2]+b[2])*.5,(a[1]+b[1])*.5,
    Math.hypot(span,dy)+gauge*.49,gauge,gauge,Math.atan2(-dz,dx),Math.atan2(dy,span));
}

function reserve(plan,cx,cz,l,w,yaw,range) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for (let i=0;i<=91;i++) {
    const r=range*Math.sqrt(i/91), a=2.39996323*i;
    const x=cx+r*Math.cos(a),z=cz+r*Math.sin(a);
    if (!plan.open(x,z,l+3,w+3,c,s)) continue;
    plan.stamp(x,z,l,w,yaw,0x939289,0,4);
    return [x,z];
  }
}

function transmitter(ctx,writer,site,turn,h,sides,phase) {
  const {d,b,plan}=ctx, [x,z]=site;
  const c=Math.cos(turn),s=Math.sin(turn);
  d.in(x,z,turn,()=>{
    b.plate(0,0,114,72,P.old,.078);
    for (const k of [1,-1]) {
      const [u,v]=d.where(28,k*16);
      writer.box(u,v,48,24,13.1,k>0?0xc6c1a5:0xcfcac1,0x8a9ba7,0,c,s,31+k,false);
      plan.stamp(u,v,48,24,turn,0x8a9ba7,255,4);
      b.taper(28,k*16,48.7,24.6,1.25,P.roofBlue,13.1,0,.84);
      b.box(28,k*32,49,1.7,.18,P.fresh);
      ctx.lights.lamp(...d.where(28,k*31),'warm',1.1,8);
      for(let j=-3;j<=3;j++) b.box(27+j*6.8,k*28.1,.67,.5,13,P.cream);
    }
    b.box(23,0,23,19,7.2,P.render);
    b.box(-26,0,12,7,4.8,P.wall);
    d.in(-26,0,.157,()=>{
      const tiers=21, rise=(h-23)/tiers;
      const leg=(i,k)=>{
        const r=2.15+12.6*Math.pow(1-i/tiers,1.57);
        return [Math.cos(k*2*Math.PI/sides)*r,Math.sin(k*2*Math.PI/sides)*r,i*rise];
      };
      for (let i=0;i<tiers;i++) {
        const paint=i%6<3?P.craneRed:P.white;
        for (let j=0;j<sides;j++) {
          const lo=leg(i,j),hi=leg(i+1,j),next=leg(i+1,j+1);
          if (!i) {
            b.box(lo[0],lo[1],4.4,4.4,2.32,P.concrete);
            b.box(lo[0],lo[1],2.6,2.6,1.16,P.steel,2.32);
          }
          const span=1-i/tiers;
          spar(d,lo,hi,.34+.48*span,paint);
          spar(d,hi,next,.28+.18*span,paint);
          spar(d,lo,next,.17+.17*span,paint);
          if (i<13) spar(d,leg(i,j+1),hi,.17+.17*span,paint);
          if (i===8 || i===15 || i===20) {
            const dir=j*2*Math.PI/sides;
            const r=Math.hypot(hi[0],hi[1]);
            d.in(0,0,-dir,()=>{
              b.box(r+.14,0,.42,.42,4.7,P.steel,hi[2]-1);
              b.box(r+.54,0,.54,1.24,3.56,P.tank,hi[2]-.8);
              if(i===8 && j!==0) d.lie(r+1.6,0,1.86,1.26,P.white,hi[2]-3.5);
            });
          }
        }
        if (i%6===5 || i===20) {
          const r=Math.hypot(...leg(i+1,0).slice(0,2))+.68;
          d.cyl(0,0,r,.35,P.galv,rise*(i+1));
          d.hoop(0,0,r,paint,rise*(i+1)+.36);
          beacon(ctx,0,0,rise*(i+1)+.64,phase);
        }
      }
      d.pole(0,0,.28,h-23,P.steel);
      for (let j=0;j<5;j++) d.cyl(0,0,1.2-j*.22,4.6,j%2?P.galv:P.red,h-23+j*4.6);
      beacon(ctx,0,0,h+.25,phase);
    });
  });
}

function buildingCrane(ctx,top,yaw) {
  const {d,b}=ctx;
  d.in(0,0,yaw,()=>{
    for (let i=0;i<10;i++) {
      const y=top+3*i;
      for (let k=0;k<4;k++) {
        d.in(0,0,k*Math.PI/2,()=>{
          b.box(1.3,1.3,.24,.24,3,P.plant,y);
          spar(d,[-1.3,1.3,y],[1.3,1.3,y+3],.16,P.plant);
          b.box(0,1.3,2.6,.21,.17,P.plant,y);
        });
      }
    }
    const y=top+30;
    b.box(2,-1.56,2.29,1.73,2.51,P.plant,y-1);
    b.box(2,-1.59,2.32,1.78,1.39,P.glass,y-.44);
    b.box(-12.5,0,7,2.26,2.56,P.old,y-1.9);
    for (const s of [-1,1]) {
      b.box(16,s*.94,65,.23,.24,P.plant,y);
      for (let j=-5;j<16;j++) {
        const x=j*3;
        spar(d,[x,s*.94,y],[x+1.5,0,y+1.58],.14,P.plant);
        spar(d,[x+1.5,0,y+1.58],[x+3,s*.94,y],.14,P.plant);
      }
      spar(d,[2*s,0,y],[0,0,y+9],.35,P.plant);
      spar(d,[s>0?42:-13,0,y+1.58],[0,0,y+9],.14,P.steel);
      spar(d,[29,s*.62,y],[29,0,y-18],.11,P.dark);
    }
    b.box(16,0,65,.26,.28,P.plant,y+1.55);
    b.box(29,0,1.26,.74,1.32,P.plant,y-19);
    beacon(ctx,0,0,y+9,.47);
  });
}

// In a telephoto shot individual slab returns, recessed balcony rails
// and window fins give the silhouette depth. Hide only the small pieces
// as they become subpixel. The pod, tower and plant rooms remain.
function facadeKit(ctx) {
  const parts=[];
  function box(x,z,l,w,h,t,y) {
    const [a,b]=ctx.d.where(x,z),[u,v]=ctx.d.where(x+1,z);
    parts.push([a,b,l,w,h,t.color,y,Math.atan2(b-v,u-a)]);
  }
  function finish() {
    if (!parts.length) return;
    const geo=kit().box(0,0,1,1,1,P.white).geometry();
    geo.userData.shared=false;
    const m=new THREE.InstancedMesh(geo,paintMaterial(),parts.length);
    m.name=ctx.name==='Manila'?'Manila balcony returns':'Quezon balcony returns';
    m.position.y=ctx.elevation;
    m.castShadow=m.receiveShadow=true;
    const mat=new THREE.Matrix4(),scale=new THREE.Vector3(),colour=new THREE.Color();
    parts.forEach(([x,z,l,w,h,t,y,turn],i)=>{
      mat.makeRotationY(turn).scale(scale.set(l,h,w)).setPosition(x,y,z);
      m.setMatrixAt(i,mat);
      m.setColorAt(i,colour.setHex(t));
    });
    addBlocks(ctx.group,m,168,40,3950);
  }
  return {box,finish};
}

function highRise(ctx,writer,trim,site,turn,l,w,floors,style,id) {
  const [x,z]=site, {d,b,plan,lights}=ctx, c=Math.cos(turn),s=Math.sin(turn);
  const glass=style===1, building=id+7;
  let face=building;
  if (glass) while ((face*.618034)%1>.2) face++;
  const storey=3.1+.22*((face*.618034)%1);
  const wall=glass?0x748893:walls[id%walls.length], skin=glass?panel:skins[id%skins.length];
  const podium=9.8+(id%2)*3.16;
  const height=storey*floors, top=height+podium;
  plan.stamp(x,z,l+13,w+13,turn,0x898884,255,4);
  plan.stamp(x,z,l,w,turn,roof,255,4);
  writer.box(x,z,l+13,w+13,podium,0xbebbb0,0x887f72,0,c,s,8+id,false);
  writer.box(x,z,l,w,height,wall,roof,podium,c,s,face,false,false);
  d.in(x,z,turn,()=>{
    b.plate(0,0,l+22,w+23,P.fresh,.064);
    b.box(0,0,l+14,w+14,.71,P.fresh,podium-.68);
    b.box(0,0,l+1.1,w+1.2,.64,skin,top-.32);
    b.box(0,w*.5+8.7,l*.46,5.5,.48,P.roofDark,4.5);
    for (const k of [-1,1]) {
      b.box(k*l*.197,w*.5+10.2,.59,.62,4.56,P.steel);
      lights.lamp(...d.where(k*l*.16,w*.5+9.6),'warm',.94,3.89);
      for (const j of [-1,1]) {
        const u=k*(l*.5-.35),v=j*w*.5;
        b.box(u,v,1.42,1.24,height+.87,skin,podium);
      }
      b.box(0,k*w*.5,l,.42,1.14,P.wall,top+.28);
      b.box(k*l*.5,0,.46,w,1.14,P.wall,top+.28);
      if (!glass) {
        const run=l*(style===2?.36:.72),mid=style===2?k*l*.19:0;
        for(let i=0;i<floors;i++) {
          const y=podium+i*storey;
          trim.box(mid,k*(w*.5+.72),run,1.72,.28,skin,y);
          trim.box(mid,k*(w*.5+1.54),run,.16,.82,panel,y+.21);
          trim.box(mid,k*(w*.5+1.54),run,.19,.12,P.white,y+1.03);
        }
        const bays=Math.round(run/6.9);
        for(let i=0;i<=bays;i++) {
          const a=mid+run*(i/bays-.5);
          trim.box(a,k*(w*.5+.76),.33,1.66,height,skin,podium);
        }
        if (style===2) b.box(-mid*1.24,k*w*.5,2.18,1.99,height+3.81,adobe,podium);
      } else {
        for(let i=1;i<12;i++) trim.box((i/12-.5)*l,k*(w*.5+.16),.19,.45,height,P.galv,podium);
        for(let i=3;i<floors;i+=5) trim.box(0,k*(w*.5+.21),l,.51,.22,P.galv,podium+i*storey);
      }
      for (let i=0;i<4;i++) {
        const a=(i-1.5)*l*.18,v=k*w*.33;
        trim.box(a,v,3.1,2.46,1.73,P.galv,top+.32);
        trim.box(a,v,2.57,1.93,.15,P.dark,top+2.05);
        for(let n=-2;n<=2;n++) trim.box(a+n*.46,v,.09,1.92,.08,P.galv,top+2.2);
      }
    }
    if (style===3) {
      b.box(0,0,8.3,8.2,5,P.concrete,top+.32);
      buildingCrane(ctx,top+5.32,1.16+id*.43);
    } else {
      b.box(0,0,l*.48,w*.37,5.16,skin,top+.32);
      b.box(0,0,l*.5,w*.39,.56,P.fresh,top+5.46);
      if (glass) {
        b.box(0,0,l*.34,w*.32,4.51,P.roofDark,top+6);
        b.box(0,0,l*.35,w*.33,.48,P.steel,top+10.5);
      }
      if (floors>25) {
        const y=top+(glass?11:6);
        b.box(0,0,.48,.48,5.71,P.galv,y);
        beacon(ctx,0,0,y+5.82,(id*.618)%1);
      }
    }
  });
}

// Each group follows the inclination of its avenue. Scatter the second
// row, keep a few taller profiles at the transit junctions and leave
// the foreground clear for the institutional gardens.
const centres=[
  [-1380,812,.55,9,510,38],[-1933,551,.34,5,460,28],
  [-1784,-174,-.19,7,540,31],[-2461,-193,.035,6,578,22],
  [-727,1432,-.97,4,410,29],[-372,1926,-1.06,6,537,33],
  [232,2812,-1.06,11,697,40],[822,4085,-1.26,8,734,35],
  [-2710,1236,.58,7,469,26],[-3726,1962,.73,8,707,31],
  [-5866,3973,.59,6,886,32],[-7034,4814,.18,12,850,34],
  [2440,2157,.21,6,465,22],[2611,-1689,-.19,4,489,26],
  [-1472,-1793,-.14,6,461,24],[-4241,-376,.03,3,491,27],
];

export function skyline(ctx,districts=centres) {
  const quezon=districts===centres;
  const {plan,group,night,elevation}=ctx, writer=cityWriter(),trim=facadeKit(ctx);
  const rnd=random(quezon?'QUEZON-BROADCAST':'MANILA-BAY');
  const masts=[],towers=[];
  if (quezon) for (const [x,z,angle,height,sides] of [[-474,620,.51,145,4],[-1631,1463,.47,197,3],[-2590,-834,.16,153,3]]) {
    const site=reserve(plan,x,z,121,76,angle,212);
    if (!site) continue;
    transmitter(ctx,writer,site,angle,height,sides,.31*masts.length);
    masts.push([...site,height]);
  }
  for (const [x,z,angle,count,radius,max] of districts) {
    for(let k=0;k<count;k++) {
      const theta=Math.PI*2*rnd(), r=radius*Math.sqrt(k/count);
      const l=30+rnd()*28,w=22+rnd()*16;
      const turn=angle+(k%4===2?Math.PI/2:0);
      const site=reserve(plan,x+r*Math.cos(theta),z+r*.61*Math.sin(theta),l+26,w+27,turn,141);
      if (!site) continue;
      const floors=k?Math.round(11+rnd()*(max-11)):max;
      const style=k===0 && max>30?1:(k===2 && max>29?3:(k%2===0?2:0));
      highRise(ctx,writer,trim,site,turn,l,w,floors,style,towers.length+59);
      towers.push([...site,floors]);
    }
  }
  trim.finish();
  const material=cityMaterial(night);
  const mesh=new THREE.Mesh(writer.geometry(),material);
  mesh.name=quezon?'Quezon skyline':'Manila skyline';
  mesh.position.y=elevation;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData.layout={masts,towers};
  group.add(mesh);
  return {dispose:()=>material.dispose()};
}

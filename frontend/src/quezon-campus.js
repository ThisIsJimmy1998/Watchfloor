// Civic gardens, athletic ground and the long university greens.
import * as THREE from 'three';
import {P,hash} from './target-works.js';
import {tone} from './target-core.js';
import {cityWriter,cityMaterial} from './city-build.js';
import {footpath} from './town-life.js';
import {civicCourt} from './quezon-civic.js';
import {suburbDetail} from './suburb-detail.js';

const pavement=tone(0xa39f92,.2,.59), red=tone(0x975849,.25,.57);
const cutGrass=tone(0x607744,.37,.47), infield=tone(0x6c854f,.38,.5);
const tile=tone(0xa25e45,.74,.62), stone=tone(0xc8bda7,.69,.52);
const tau=Math.PI*2;
// The rounded ends share the exact tangent of the straight. A coarse
// full circle left little grass-coloured notches beneath the lane marks.
const trackEnd=new THREE.CircleGeometry(1,128,-Math.PI/2,Math.PI)
  .rotateX(-Math.PI/2).toNonIndexed();

function athletics(ctx,x,z,turn) {
  const {d,b,lights}=ctx;
  d.in(x,z,turn,()=>{
    for (const [i,r] of [37.1,39.5,42.0,45.6].entries()) {
      const lane=[];
      for (const s of [1,-1]) for (let j=0;j<=40;j++) {
        const a=Math.PI*(j/40-.5);
        lane.push(d.where((56+r*Math.cos(a))*s,r*Math.sin(a)*s));
      }
      ctx.walks.push(footpath(lane,{loop:true,count:i+1,width:.3,seed:x+i*13,
        height:ctx.elevation+.085,speed:1.67-.113*i}));
    }
    b.plate(0,0,112,94,red,.071);
    for (const s of [-1,1]) {
      d.put(trackEnd,red,56*s,.071,0,47.01,1,47.01,s<0?Math.PI:0);
      d.put(trackEnd,cutGrass,56*s,.086,0,36,1,36,s<0?Math.PI:0);
    }
    b.plate(0,0,112.2,72,cutGrass,.086);
    for (let n=0;n<9;n++) {
      const r=36.5+1.217*n;
      d.arc(56,0,r,-Math.PI/2,Math.PI/2,.105,P.white,.104,124);
      d.arc(-56,0,r,Math.PI/2,3*Math.PI/2,.105,P.white,.104,124);
      for (const s of [-1,1]) b.plate(0,s*r,112,.105,P.white,.104);
    }
    for (let j=0;j<6;j++) b.plate(-48.12+j*17.5,0,8.75,66,infield,.092);
    for (const s of [-1,1]) {
      b.plate(0,s*33,105,.13,P.white,.1);
      b.plate(s*52.5,0,.13,66,P.white,.1);
      b.plate(s*36,0,.13,39,P.white,.1);
      for (const k of [-1,1]) b.plate(s*44.25,k*19.5,16.5,.13,P.white,.1);
      for (const k of [-1,1]) b.box(s*52.5,k*3.65,.14,.14,2.44,P.white);
      b.box(s*52.5,0,.13,7.39,.13,P.white,2.44);
      for (let i=0;i<11;i++) b.box(0,s*(52+i*1.08),97,1.16,.415*i+.57,stone);
      for (let i=-4;i<=4;i++) {
        b.box(i*11.2,s*63.2,.61,.72,10.2,P.steel);
        b.box(i*11.2,s*57.3,.43,14.9,.62,P.steel,9.56);
      }
      b.plate(0,s*57.3,99,14.9,P.roofGrey,10.22);
      for(const k of [-1,1]) {
        d.pole(k*74,s*49,.21,24,P.galv);
        b.box(k*74,s*49,4.4,.49,2.8,P.galv,23);
        lights.lamp(...d.where(k*74,s*49),'flood',1.38,24);
      }
    }
    b.plate(0,0,.14,66,P.white,.104);
    d.arc(0,0,9.15,0,tau,.13,P.white,.109,51);
  });
}

// Grove extents and school allotments are clipped back at the public
// roads. The remaining wooded plots can share their tree positions with
// the crown masks seen from high above the city.
const parks = [
  [-953,114,938,588,.19,true],[-675,496,538,216,.51,true],
  [-414,869,493,435,.28,true],[390,576,438,556,.23,true],
  [123,-557,568,515,.23,true],[-388,-422,441,418,-.38,true],
  [843,778,527,349,.07,true],[-202,1469,627,287,.91,true],
  [-883,-495,703,493,-.18,false],[-547,102,651,441,.39,true],
  [1343,-381,1431,639,.026,false],[1424,107,1193,366,.08,false],
  [1262,529,573,593,.14,true],[574,-792,491,502,.65,true],
  [728,2005,433,427,.35,false],[-421,1233,376,451,.44,false],
  [-1626,-601,346,309,-.22,false],[-1973,-721,438,281,-.18,false],
  [-5091,1514,634,841,-.14,true],[-5723,2131,541,611,-.35,true],
  [-6912,1196,478,399,.17,false],[-1946,2216,582,249,.37,false],
  [-2512,1989,555,214,.21,true],[-736,3388,489,1015,.43,false],
  [-1489,-2241,401,614,-.16,false],[-3678,-1769,422,283,.16,true],
  [-5671,-256,361,382,.37,false],[-5612,206,294,341,.11,true],
  [-7421,1645,321,222,.29,false],[-4661,3946,592,422,.47,true],
];

export function gardens(ctx) {
  const {plan,d,b,palms,night,trees,rnd,lights,elevation,group}=ctx;
  // Reserve the full neighbourhoods before growing homes on either side.
  for (const [x,z,l,w,t,round] of parks) plan.stamp(x,z,l,w,t,0x405335,0,3,round);
  // Two long lawns face the campus entrance across the main avenue.
  plan.stamp(1564,-416,942,81,.02,0x588244,0,4);
  plan.stamp(1447,-76,722,107,.04,0x4c6e36,0,4);
  plan.stamp(-883,-493,536,333,-.18,0x547447,0,4);
  plan.stamp(-543,132,233,113,.4,0x334f48,0,4,true);
  plan.stamp(1586,-18,286,235,.04,0x577242,0,4);
  plan.stamp(-5051,1544,287,216,-.19,0x5a773e,0,4);
  civicCourt(ctx);
  athletics(ctx,-5051,1544,-.19);
  athletics(ctx,1586,-18,.04);
  // Reflecting basin on one side of the memorial.
  for(let j=0;j<16;j++) {
    const a=tau*j/16;
    d.spot(-543+65*Math.cos(a)+14*Math.sin(a),118+22*Math.sin(a)-29*Math.cos(a),
      24+12*hash(j,172),tone(0x284841,.05,.27),.049);
  }
  d.in(-883,-493,-.18,()=>{
    ctx.walks.push(footpath([[-260,-156],[260,-156],[260,156],[-260,156]].map(p=>d.where(...p)),
      {loop:true,count:28,radius:4,seed:281,height:elevation+.083,width:3.1}));
    // A walled garden with a perimeter path, stands of conifers and a
    // central head house. The entrance walk aligns with the building.
    for (const side of [-1,1]) {
      b.plate(0,side*156,526,5.6,pavement,.08);
      b.plate(side*260,0,5.6,313,pavement,.08);
      for (let i=0;i<3;i++) {
        b.plate(0,side*(60+18*i),292,5.8,P.lawn,.077);
        b.plate(0,side*(68+18*i),292,2.7,pavement,.076);
      }
      for(let j=-21;j<=21;j++) {
        const x=11.2*j,z=side*142;
        const [u,v]=d.where(x,z);
        trees.push([u,elevation,v,6.4+rnd()*3.61]);
        if (j%2===0) lights.lamp(u,v,'street',.74,5);
      }
      for(let j=-10;j<=10;j++) {
        const [u,v]=d.where(side*241,j*12.66);
        trees.push([u,elevation,v,6.74+rnd()*3.24]);
      }
    }
    b.plate(0,0,515,9.7,pavement,.08);
    b.plate(0,0,13.7,302,pavement,.09);
    d.block(0,-19,79,16,3,{roof:tile,hip:true});
    d.block(0,21,61,16,3,{roof:tile,hip:true});
    for (const s of [-1,1]) {
      d.block(s*43,4,35,13,2,{roof:tile,hip:true,yaw:Math.PI/2});
      d.spot(181*s,0,31,pavement,.11);
      d.arc(181*s,0,21,0,tau,1.36,P.cream,.13,56);
      d.spot(181*s,0,18,cutGrass,.135);
    }
  });
  // Additional perimeter blocks and university buildings.
  const campus=cityWriter(), extra=suburbDetail();
  function school(x,z,length,width,turn,storeys,i) {
    const c=Math.cos(turn),s=Math.sin(turn),h=storeys*3.35+.3;
    const roof=[0xb9b7ab,0x9a6953,0x86857c,0xb7826c,0x87867b][i%5];
    plan.stamp(x,z,length+12,width+13,turn,0x88877b,0,4);
    plan.stamp(x,z,length,width,turn,roof,255,4);
    campus.box(x,z,length,width,h,0xc2bba7,roof,0,c,s,i);
    extra.house(x,z,length,width,h,c,s,i);
    b.plate(x,z,length+6,width+8,pavement,.051,turn);
    lights.lamp(x+s*width*.57,z+c*width*.57,'warm',.89,5.7);
  }
  // The lanes and water are reserved between these two steps.
  function populate() {
    const zones=[
      [1558,-554,1006,213,.03],[1423,164,1148,205,.013],
      [1088,513,357,587,.2],[-431,417,656,221,.44],[-967,377,594,145,.53],
      [-811,-901,738,194,-.15],[483,361,409,444,-.56],[-334,937,493,676,.27],
      [-2107,-735,687,427,-.19],[30,498,125,361,.09],[-2439,1888,492,219,.27],
    ];
    let id=1;
    for (const [cx,cz,l,w,angle] of zones) {
      const c=Math.cos(angle),s=Math.sin(angle);
      for (let a=-l/2+55;a<l/2;a+=111) for(let v=-w/2+47;v<w/2;v+=74) {
        const x=cx+a*c+v*s,z=cz-a*s+v*c;
        const length=45+43*rnd(),width=14+11*rnd();
        let ok=true;
        for(let i=-3;i<=3 && ok;i++) for(let j=-2;j<=2;j++) {
          const u=i*(length+21)/6,k=j*(width+16)/4;
          const mark=plan.read(x+u*c+k*s,z-u*s+k*c);
          if (mark && mark!==3) {ok=false;break;}
        }
        if (ok) school(x,z,length,width,angle,2+Math.floor(rnd()*5),id++);
      }
    }
    const g=campus.geometry();
    if (g) {
      const offices=new THREE.Mesh(g,cityMaterial(night));
      offices.name='university buildings';
      offices.castShadow=offices.receiveShadow=true;
      offices.position.y=elevation;
      group.add(offices);
      g.addEventListener('dispose',()=>offices.material.dispose());
    }
    extra.finish(group,elevation);
    for (const [x,z,l,w,t] of parks) {
      const c=Math.cos(t),s=Math.sin(t);
      for(let i=0;i<l*w/118;i++) {
        const a=(rnd()-.5)*l,b=(rnd()-.5)*w;
        const u=x+a*c+b*s,v=z-a*s+b*c;
        if (plan.read(u,v)!==3) continue;
        const r=(Math.abs(u)+Math.abs(v)<1545?5.86:3.62)+8.96*rnd();
        trees.push([u,elevation,v,r]);
        const hex=i%4===0?0x273625:i%3===0?0x30472b:0x3d542e;
        plan.stamp(u,v,2.5*r,2.5*r,0,hex,0,0,true);
      }
    }
    for(const side of [-1,1]) for(let i=0;i<44;i++) {
      const x=1083+i*21.3,z=-402+side*32-x*.02;
      if(plan.read(x,z)===4) palms.push([x,elevation,z,6.7+2*rnd()]);
    }
  }
  return populate;
}

// A working port at the west end of the river. Local jetty coordinates
// run inland along +x. The same layout works for the two fan orientations.
import * as THREE from 'three';
import {P,hash} from './target-works.js';
import {tone, kit, paintMaterial} from './target-core.js';
import {addBlocks} from './airfield-blocks.js';
import {footpath} from './town-life.js';
import {stockpile} from './harbour-detail.js';
import {shipModel} from './target-ships.js';
import {hullFinish} from './hull-finish.js';
import {northPiers,southPiers,channel} from './manila-plan.js';

const beam=new THREE.BoxGeometry().toNonIndexed();
const cargo=[P.roofRed,P.roofDark,P.roofBlue,P.roofGreen,P.steel,P.cream,
  tone(0xa64c3c,.84,.65),tone(0x355f88,.84,.63),tone(0x557575,.84,.61)];
const paint=tone(0xd1be71,.19,.57),rough=tone(0x918f85,.18,.63);
const girder=tone(0x45848d,.95,.57),faded=tone(0x97bab4,.9,.61);

function strut(d,x0,y0,x1,y1,z,r,t) {
  const a=Math.atan2(y1-y0,x1-x0);
  d.put(beam,t,(x0+x1)*.5,(y0+y1)*.5,z,Math.hypot(x1-x0,y1-y0),r,r,0,a);
}
function crane(ctx,u,v,turn,id) {
  const {b,d,lights}=ctx;
  const body=id%3===1?P.craneRed:girder, trim=id%3===1?P.cream:faded;
  d.in(u,v,turn,()=>{
    for (const k of [-1,1]) {
      for (const j of [-1,1]) {
        b.box(k*9,j*7.6,3.1,6.14,1.54,body,.38);
        for (const n of [-1,1]) b.box(k*9,j*7.6+n*2.46,3.52,1.58,1.26,P.dark,.09);
        strut(d,k*9,1.58,k*7,29.9,j*7.6,1.53,body);
        strut(d,k*8.7,7.33,-k*7,28.5,j*7.6,.55,trim);
        b.box(k*7.38,j*7.6,1.26,1.49,12.8,body,29);
        strut(d,k*7.38,41.5,0,53.8,j*7.6,1.18,body);
        strut(d,0,53.8,k===1?42:-17,32,j*7.6,.33,P.steel);
        strut(d,0,53.8,k===1?24:-8,32,j*7.6,.19,P.galv);
      }
      b.box(0,k*7.6,18,1.33,1.31,body,5.76);
      b.box(k*7,0,1.99,17.14,1.89,body,28.74);
      b.box(14,k*7.6,68,1.37,1.44,body,30.62);
      b.box(14,k*7.6,68,1.24,.66,trim,33.65);
      for(let i=0;i<17;i++) {
        const a=i*4-20;
        strut(d,a,32,a+2,33.65,k*7.6,.25,trim);
        strut(d,a+2,33.65,a+4,32,k*7.6,.25,trim);
      }
      for(let n=0;n<3;n++) b.box(26+10*n,k*7.6,.31,.47,1.04,P.galv,33.98);
      lights.lamp(...d.where(11,k*7.6),'flood',1.5,29.66);
    }
    b.box(0,0,1.46,16,1.35,body,53.73);
    b.box(-14.69,0,8.91,13.24,5.56,trim,30.69);
    b.box(-14.69,0,9.23,13.61,.41,P.fresh,36.25);
    b.box(47.6,0,1.14,15.61,.88,body,31.06);
    const pick=4+hash(id,332)*23, y=11.3+hash(id,62)*9.8;
    b.box(pick,0,4.8,16.14,1.14,body,29.16);
    for (const k of [-1,1]) {
      b.box(pick-1.35,k*5.2,.079,.079,29.2-y,P.cable,y);
      b.box(pick+1.35,k*5.2,.079,.079,29.2-y,P.cable,y);
    }
    b.box(pick,-5.2,3.9,2.94,2.5,P.white,26.72);
    b.box(pick+.1,-5.2,3.84,2.99,1.76,P.glass,27.07);
    b.box(pick,0,3.15,11.32,.88,P.plant,y-.75);
    lights.pulses.push([lights.lamps.length/7,.25*id%1,2]);
    lights.lamp(...d.where(0,0),'red',1.54,55.37);
  });
}

// A row of ISO-sized stacks. Vary the number of full containers above
// the first one. A few open slots leave room for the reach stackers.
function containers(ctx,x,z,cols,rows,id) {
  const {d,loads}=ctx;
  const [x0,z0]=d.where(0,0),[x1,z1]=d.where(1,0);
  const yaw=Math.atan2(z0-z1,x1-x0);
  for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
    const px=x+12.89*i,pz=z+2.93*j,n=id+i*11+j*191;
    if(hash(n,71)<.118) continue;
    const tiers=1+Math.floor(hash(n,103)*3.98);
    for(let k=0;k<tiers;k++) {
      const t=cargo[Math.floor(hash(n,k+12)*cargo.length)], y=.13+2.61*k;
      const [a,b]=d.where(px,pz);
      loads.push([a,y,b,yaw,t.color]);
    }
    ctx.plan.stamp(...d.where(px,pz),12.18,2.44,yaw,cargo[Math.floor(hash(n,tiers+11)*cargo.length)].color,209,4);
  }
}

// Doors, corner castings and corrugations can number in the millions
// on the container apron. Keep their geometry once. Resolve fine
// fittings only in blocks close enough for a lens to separate them.
function stacks({loads,group,elevation}) {
  const body=kit(),detail=kit(),finish=kit();
  body.box(0,0,12.18,2.44,2.56,tone(0xffffff,.83,.59));
  detail.box(-6.12,0,.083,2.32,2.47,P.roofDark,.04);
  detail.box(0,0,12.08,2.33,.041,P.steel,2.56);
  for(const s of [-1,1]) {
    detail.box(0,s*1.225,12.18,.066,.092,P.steel,2.445);
    for(const f of [-1,1]) {
      detail.box(f*6.034,s*1.196,.128,.106,2.56,P.steel);
      finish.box(-6.181,s*(.61+.34*f),.044,.059,2.31,P.galv,.126);
      finish.box(-6.2,s*(.66+.34*f),.05,.191,.045,P.galv,.88);
    }
    finish.box(-6.179,s*1.047,.051,.24,.235,P.cream,1.87);
    for(let j=-13;j<=13;j++) {
      finish.box(j*.43,s*1.218,.073,.034,2.23,P.roofDark,.148);
    }
  }
  const transform=new THREE.Matrix4(),tint=new THREE.Color();
  for (const [model,label,range] of [[body,'freight',6950],[detail,'doors',1170],[finish,'ribbing',210]]) {
    const shape=model.geometry();
    shape.userData.shared=false;
    const mesh=new THREE.InstancedMesh(shape,paintMaterial({roughness:.78}),loads.length);
    mesh.name='Manila container '+label;
    mesh.position.y=elevation;
    mesh.receiveShadow=mesh.castShadow=true;
    for (let i=0;i<loads.length;i++) {
      const [x,y,z,yaw,color]=loads[i];
      mesh.setMatrixAt(i,transform.makeRotationY(yaw).setPosition(x,y,z));
      if(model===body) mesh.setColorAt(i,tint.setHex(color));
    }
    addBlocks(group,mesh,model===finish?34:108,12,range);
  }
}

function berth(ctx,site,id) {
  const {x,z,reach,width,yaw}=site, {b,d,lights,elevation,plan,walks,roads,group}=ctx;
  d.in(x,z,yaw,()=>{
    plan.stamp(...d.where(-reach*.5+5,width*.5),reach+29,width+7,yaw,0x88877b,0,4);
    b.plate(-reach*.5,width/2,reach,width,rough,.063);
    const lane=width-15.2;
    b.plate(-reach*.5,lane,reach-2,11.24,P.tarmac,.122);
    for(let i=14;i<reach-6;i+=16) b.plate(-i,lane,6.17,.18,P.fresh,.139);
    for(let k of [-1,1]) {
      b.box(-reach*.5,lane+k*5.29,reach-1,.22,.041,paint,.13);
      b.box(-reach*.5,k>0?width-.29:.29,reach,.58,.48,P.kerb,.06);
    }
    const pts=[d.where(-reach+14,lane),d.where(12,lane)];
    roads.push({points:pts.map(([u,v])=>[u,v,elevation+.13]),speed:5.97,width:11.24,
      seed:id+837,period:14.8+id*.41,kind:id%2?'truck':'van'});
    walks.push(footpath([d.where(-reach+5,width-4.14),d.where(-1,width-4.14)],
      {height:elevation+.076,seed:122+id,width:3.2,count:11,shirts:[0xd1b264,0xe6c890,0xf3e3a8]}));
    for(let i=8;i<reach-3;i+=19.6) {
      b.box(-i,.16,.67,1.53,3.76,P.rubber,-3.31);
      b.box(-i,1.43,.71,.74,.92,P.dark,.059);
      b.box(-i,1.43,1.29,.91,.21,P.plant,.98);
      b.plate(-i,width*.58,1.74,6.35,paint,.105);
    }
    for(let i=27;i<reach;i+=67) {
      b.box(-i,width-6,.36,.36,14.3,P.galv,.07);
      b.box(-i,width-6,2.83,.63,.87,P.steel,13.59);
      lights.lamp(...d.where(-i,width-6.43),'flood',1.53,13.92);
    }
    // Keep a rail clear along the cargo face. The warehouses face it.
    if(id%2===0) {
      for(let k of [3,21]) b.box(-reach/2,k,reach-11,.28,.163,P.steel,.07);
      crane(ctx,-reach*.64,12,Math.PI/2,id);
      if(id===8) crane(ctx,-reach*.33,12,Math.PI/2,id+1);
      containers(ctx,-reach+22,29,Math.floor((reach-38)/12.9),4,id*17);
      containers(ctx,-reach+28,43,Math.floor((reach-49)/12.9),2,id*29);
    } else {
      const l=reach*.24;
      for(let k=0;k<2;k++) {
        const px=-reach*(.24+.37*k);
        b.box(px,24,l,28,9.22,P.wall);
        b.taper(px,24,l+2,29.31,2.55,id%4===1?P.roofBlue:P.roofGrey,9.21,0,.93);
        for(let j=0;j<8;j++) {
          const u=px+l*(.41-j*.115);
          b.box(u,38.12,l*.084,.34,4.86,P.door);
          b.box(u,39.36,l*.094,2.95,.21,P.white,5.07);
          b.box(u,38.21,.48,.26,1.28,P.plant,.059);
        }
        plan.stamp(...d.where(px,24),l,28,yaw,0x7894a5,255,4);
      }
      stockpile(d,-reach*.865,27,id%3===1?'timber':'tarp',3,5,id);
    }
    if(id===0 || id===2 || id===6 || id===9 || id===10) {
      const kind=id===9?'roro':id===2?'tug':'bulk';
      const {B,geometry}=shipModel(kind);
      const hull=new THREE.Mesh(geometry,hullFinish());
      const [u,v]=d.where(-reach*.58,-B/2-3.9);
      hull.position.set(u,0,v);
      hull.rotation.y=yaw+(id===2?0:Math.PI);
      hull.castShadow=hull.receiveShadow=true;
      hull.name='alongside '+kind;
      group.add(hull);
      lights.lamp(u,v,'cool',1.25,16.42);
    }
  });
}

export function waterfront(ctx,banks) {
  ctx.loads=[];
  for(const [i,p] of [...northPiers,...southPiers].entries()) berth(ctx,p,i);
  const {b,d,lights,walks,elevation,plan}=ctx;
  plan.stamp(-10993,3320,1690,413,0,0x92918d,0,4);
  b.plate(-11028,3323,1155,360,P.old,.068);
  for(let j=0;j<9;j++) {
    const x=-11513+j*123;
    for(let k=0;k<5;k++) containers(ctx,x,3170+k*55,7,9,71*j+k);
    if(j%2===0) crane(ctx,x,3487,-Math.PI/2,j+16);
    lights.lamp(x,3348,'flood',1.89,26);
  }
  stacks(ctx);
  ctx.loads=null;
  riverBanks({...ctx,b:banks});
}

function riverBanks({b,lights,walks,elevation,plan}) {
  for(let j=0;j<channel.length;j++) {
    const current=channel[j],next=channel[Math.min(channel.length-1,j+1)];
    const turn=Math.atan2(current.z-next.z,next.x-current.x);
    const parks=j>354;
    for(const bank of ['left','right']) {
      const [x,z]=current[bank],[a,c]=next[bank];
      const len=Math.hypot(x-a,z-c);
      if (len<1) continue;
      const side=bank==='left'?-1:1;
      const u=side*Math.sin(turn),v=side*Math.cos(turn);
      const raised=(width)=>[x+width*u,z+width*v];
      b.run(x,z,a,c,1.9,3.68,parks?P.rock:P.old,-3.14);
      b.run(x,z,a,c,2.33,.27,parks?P.rockLight:P.kerb,.54);
      plan.stamp((x+a)/2,(z+c)/2,len+27,parks?59:34,Math.atan2(z-c,a-x),0x52663c,0,1);
      if(!parks) {
        b.run(...raised(5.3),a+5.3*u,c+5.3*v,7.32,0,P.old,.091);
        if(j%2===0) lights.lamp(...raised(7),'street',.99,7.23);
        if(j%8===3) walks.push(footpath([raised(5.3),[a+5.3*u,c+5.3*v]],
          {height:elevation+.102,seed:j*39+side,count:3,width:2.57}));
      }
    }
  }
}

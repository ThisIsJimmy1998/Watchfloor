// Riverside scenery. Broad views retain every coloured hull, wheelhouse,
// mast and shelter. Up close each of the two wheelhouse shapes gains its
// own ropes, liferings, fenders and stacked boxes. All berths are cosmetic.
import * as THREE from 'three';
import {P, draft, hash, paint} from './target-works.js';
import {paintMaterial} from './target-core.js';
import {canvasRoof, launch, launchFittings} from './harbour-craft.js';
import {compactKit} from './coastal-batches.js';
import {addBlocks} from './airfield-blocks.js';
import {delivery} from './harbour-detail.js';
import {footpath} from './town-life.js';
import {trip} from './harbour-path.js';

const half = Math.PI / 2;
const signs = [-1,1];
const awnings = [P.roofBlue,P.fresh,P.roofGreen,P.roofGrey,P.cream,P.brick];
const marketColour = [paint(0x99604c),paint(0x336b88),paint(0x418680),paint(0x969684),paint(0xe8dfcd)];
const line = paint(0xd9d6c6);

// A curved bank can place neighbouring bows closer than their spacing
// at the quay. Leave room for the tyres and a narrow gap between boats.
function separated(a,b) {
  const dx=a.x-b.x, dz=a.z-b.z;
  if (Math.abs(dx)>22 || Math.abs(dz)>22) return true;
  const ac=Math.abs(a.c*b.c+a.s*b.s), as=Math.abs(a.c*b.s-a.s*b.c);
  const gap=(p,q)=>Math.abs(dx*p.c-dz*p.s)>(p.l+q.l*ac+q.w*as)/2+1.36 ||
    Math.abs(dx*p.s+dz*p.c)>(p.w+q.w*ac+q.l*as)/2+1.36;
  return gap(a,b) || gap(b,a);
}

function shore(bank) {
  const strips=[];
  let length=0;
  for(let i=1;i<bank.length;i++) {
    const [x,z]=bank[i-1],dx=bank[i][0]-x,dz=bank[i][1]-z;
    const run=Math.hypot(dx,dz);
    if(run<.001)continue;
    strips.push({x,z,ux:dx/run,uz:dz/run,start:length});
    length+=run;
  }
  function at(distance,offset=0) {
    const a=strips.findLast(p=>p.start<=distance);
    const t=distance-a.start;
    return [a.x+t*a.ux-offset*a.uz,a.z+t*a.uz+offset*a.ux,Math.atan2(-a.uz,a.ux)];
  }
  return {at,length};
}

// Alternate side-on rafts and groups made fast by their sterns. Measure
// spacing along the actual riverbank, including through the bend. The
// row nearest the shore keeps its tie point on that same segment.
export function marketBoats(bank, side, add) {
  const quay=shore(bank);
  const ready=[];
  let group=0, start=17;
  while(start<quay.length-22) {
    const seed=group++ + side*181;
    const endOn=hash(seed,7)<.278;
    const count=endOn ? 5+Math.floor(6*hash(seed,11)) : 1+Math.floor(5*hash(seed,8));
    const pitch=endOn ? 6.576 : 6.38;
    const lean=(hash(seed,91)-.5)*.209;
    const run=endOn ? count*pitch : 20.1;
    let prior=null;
    for(let j=0;j<count;j++) {
      const k=seed*41+j*3;
      const l=12.91+5.18*hash(k,4),w=3.47+.975*hash(k,5);
      const t=start+(endOn ? (j+.5)*pitch : 9.72+j*lean*2)+(hash(k,12)-.5)*.627;
      if(t>quay.length-16)break;
      const depth=endOn ? 7.8+l/2+hash(k,18)*2.4 : 9.24+j*pitch;
      const [x,z,heading]=quay.at(t,-side*depth);
      const yaw=heading+(endOn ? half*side+lean : (hash(k,19)<.53 ? 0 : Math.PI))
        +(hash(k,31)-.5)*(endOn ? .053 : .069);
      const boat={x,z,yaw,l,w,c:Math.cos(yaw),s:Math.sin(yaw)};
      if(!ready.every(other=>separated(other,boat))) {
        if(!endOn)break;
        continue;
      }
      ready.push(boat);
      const post=quay.at(t+(endOn ? -1.1 : -l*.29),-side*2.874);
      add(x,z,yaw,l,w,k,{post,endOn,prior});
      if(!endOn)prior=boat;
    }
    start+=run+2.3+hash(seed,21)*3.72;
    if(hash(seed,33)<.143)start+=14+hash(seed,28)*19;
  }
}

function tie(d,boat,point) {
  const {post,endOn,prior}=point;
  const nearest=(a,b,sign)=>{
    const dx=b.x-a.x, dz=b.z-a.z;
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
    const along=endOn ? -.426*a.l : sign*.3*a.l;
    const out=(endOn ? .198 : .403)*a.w*Math.sign(dx*s+dz*c);
    return [a.x+along*c+out*s,a.z-along*s+out*c,-1.496];
  };
  if(prior) {
    const reverse=Math.cos(boat.yaw-prior.yaw)<0 ? -1 : 1;
    d.mooring(...nearest(boat,prior,1),...nearest(prior,boat,reverse),.189);
  } else {
    const [x,z]=post, shore={x,z};
    const back=(x-boat.x)*Math.cos(boat.yaw)-(z-boat.z)*Math.sin(boat.yaw);
    d.box(x,z,.593,.578,.092,P.steel,.17);
    d.pole(x,z,.176,.313,P.dark,.242);
    d.pole(x,z,.216,.146,P.plant,.54);
    d.mooring(...nearest(boat,shore,Math.sign(back)),x,z,.496,.25);
  }
}

export function raftMarket(d,bank,side,fleet) {
  marketBoats(bank,side,(x,z,yaw,l,w,seed,point)=>{
    launch(d,x,z,yaw,l,w,seed);
    const open=hash(seed,17)>=.55;
    d.in(x,z,yaw,()=>{
      if(hash(seed,37)<.671)
        canvasRoof(d,l,w,awnings[Math.floor(hash(seed,38)*awnings.length)]);
      if(hash(seed,34)<.716)d.bulb(.075*l,-.28*w,'warm',.645,5.865);
      if(hash(seed,35)<.417)d.bulb((open ? -.291 : -.429)*l-.13,0,'cool',.773,open ? 2.94 : 2.47);
      // Colour on the sun-facing side of the shelter and the edge
      // of the wheelhouse breaks up the rows of white roofs.
      const roof=marketColour[Math.floor(hash(seed,43)*marketColour.length)];
      if(hash(seed,44)<.69)d.plate(-.156*l,0,l*.271,w*.72,roof,3.276);
    },-2.85);
    tie(d,{x,z,yaw,l,w},point);
    fleet.push({at:d.where(x,z),yaw,l,w,open});
  });
}

// Two opaque instanced draws. In broad views the base kit remains and
// the smaller details cost no draw calls. Give each district its own
// geometry lifetime and independent camera culling.
export function marketFittings(group,fleet) {
  const m=new THREE.Matrix4(), scale=new THREE.Vector3();
  const length=15.5,beam=3.96;
  for(const open of [true,false]) {
    const list=fleet.filter(p=>p.open===open);
    if(!list.length)continue;
    const d=draft();
    launchFittings(d,length,beam,open);
    const raw=d.kit.geometry(), geo=compactKit(raw);
    raw.dispose();
    const mesh=new THREE.InstancedMesh(geo,paintMaterial(),list.length);
    mesh.name='fish market deck fittings';
    mesh.position.y=3.02-2.85;
    mesh.userData.planHeight=186;
    mesh.userData.instanceReach=11;
    mesh.castShadow=mesh.receiveShadow=true;
    list.forEach(({at,yaw,l,w},i)=>{
      m.makeRotationY(yaw).scale(scale.set(l/length,1,w/beam));
      mesh.setMatrixAt(i,m.setPosition(at[0],0,at[1]));
    });
    addBlocks(group,mesh,82,18,186);
  }
}

function crates(d,x,z,key) {
  const shell=key%3 ? P.cream : P.roofBlue;
  const cap=key%5 ? P.fresh : P.roofGreen;
  const count=key%2 ? 2 : 3;
  for(let i=0;i<count;i++) {
    const offset=(i-(count-1)/2)*1.108;
    const h=.413*(1+Math.floor(hash(key,i)*3));
    d.box(x+offset,z,1.02,.76,h,shell);
    for(let y=.379;y<h;y+=.413)
      d.box(x+offset,z,1.075,.79,.059,cap,y);
  }
}

function stall(d,key) {
  const colour=marketColour[Math.floor(hash(key,81)*marketColour.length)];
  // Small open-air tables under deep pitched tarpaulins. The street
  // behind stays clear for sellers passing between the shore and vans.
  for(const s of signs) {
    for(const x of [-1.795,1.795])
      d.box(x,s*2.284,.102,.102,2.64,P.steel);
    d.box(0,s*2.284,3.797,.121,.14,P.steel,2.517);
  }
  d.taper(0,0,4.204,5.099,.787,colour,2.63,0,.066,.976);
  for(const x of [-2.012,2.012])d.box(x,0,.131,5.04,.238,colour,2.41);
  d.box(0,0,.141,5.211,.132,P.fresh,3.285);
  d.box(0,1.151,3.392,.935,.761,P.galv);
  d.plate(0,1.151,3.561,1.082,P.fresh,.783);
  for(const x of [-1.15,0,1.15]) {
    d.box(x,1.158,1.05,.786,.191,hash(key,x)>.5 ? P.timber : P.roofGreen,.781);
    d.plate(x,1.158,.963,.692,P.kerb,.988);
  }
  crates(d,.008,-1.52,key);
  d.box(0,.108,.14,.121,.524,P.steel,2.806);
  d.box(0,.108,.38,.647,.129,P.white,2.714);
  d.bulb(0,.108,'warm',.91,2.657);
}

export function marketLane(d,side,index,length,activity) {
  const seed=index*9+side*71, pitch=length*.16;
  const grade=.203;
  d.plate(0,side*9,length-2.5,10.4,index%3 ? P.concrete : P.gravel,grade);
  for(let j=-2;j<=3;j++) {
    const x=(j-.5)*pitch;
    d.plate(x,side*9,.202,9.84,line,grade+.021);
    if(j===3)continue;
    const choice=hash(seed,j),key=Math.abs(seed*29+j);
    d.in(x+pitch/2,side*9,side<0 ? Math.PI : 0,()=>{
      if(choice<.386)delivery(d,0,-.12,-half+.018*(hash(key,41)-.5),key,key%5!==1);
      else if(choice<.628) {
        stall(d,key);
        // Pause behind the counter, between the trays and the stacks.
        if(hash(key,83)>.24) {
          const points=[d.where(-1.107,-.056),d.where(1.107,-.056)];
          const item=footpath(points,{width:0,height:3.02+d.level,seed:key});
          item.people[0]=trip(item.path,{variant:key%6,phase:hash(key,84),
            speed:.802,pause:7+hash(key,85)*11});
          activity.walks.push(item);
        }
      }
      else if(choice<.814) {
        for(let row=-1;row<=1;row++)
          d.in(0,row*1.493,0,()=>crates(d,0,0,key+row));
      }
    },grade+.007);
  }
  d.in(-length*.5+1.579,side*15.38,0,()=>d.lamps(0,0,0,0,1,8.6),.17);
}

// The curved traffic lanes and the workers on both sides of the stalls
// follow the same tangent directions as the concrete sections below.
export function marketActivity(d,bank,side,market) {
  const {length,at}=shore(bank);
  const base=side>0 ? 165 : 82;
  const point=(s,n,y)=>[...d.where(...at(s,n*side).slice(0,2)),3.02+y];
  const points=[];
  for(let s=18;s<length-16;s+=12)points.push(point(s,26,.199));
  market.roads.push({points,width:10,lane:2.54,speed:6.24,seed:base,period:21,
    fleet:['van','car','car','van','car']});
  for(const [n,pitch,crew] of [[1.45,65,true],[17.61,78,false],[19.25,110,false]]) {
    const count=Math.floor((length-22)/pitch);
    for(let i=0;i<count;i++) {
      const a=13+pitch*i,b=a+pitch-7,lane=[];
      for(let t=a;t<b-3;t+=11.067)lane.push(point(t,n,.17));
      lane.push(point(b,n,.17));
      market.walks.push(footpath(lane,{width:.386,radius:1.45,seed:base+i*31+Math.floor(n),speed:1.18,
        variants:crew ? [6,7,6,1] : [0,1,2,3,4,5]}));
    }
  }
}

// The store fronts face the river service lane on either bank. Leave
// the long side aisle free for vehicles turning in behind the vans.
export function iceStore(d,side,index) {
  const seed=30+index+side*9;
  const roof=[P.roofGrey,P.roofBlue,P.roofFlat,P.roofBlue,P.roofGreen][seed%5];
  const pitch=hash(seed,23)>.684;
  d.plate(0,0,91,47,P.concrete,.054);
  d.plate(35,-side*12,6,38,P.tarmac,.23);
  d.in(0,0,side>0 ? Math.PI : 0,()=>{
    d.shed(0,0,61,23,7,{roof,seed,style:pitch ? 'pitch' : 'flat',plant:false,
      wall:seed%2 ? P.wall : P.cream,doors:3});
    if(!pitch) {
      // Paired axial fans and the insulated feed pipes over the cold rooms.
      const offset=hash(seed,87)>.54 ? -6 : 3;
      for(const x of [-11,0,11]) {
        d.box(x+offset,0,4,10,1.36,P.galv,7.036);
        d.plate(x+offset,0,3.68,9.59,P.steel,8.418);
        for(const sign of signs) {
          const z=sign*2.431;
          d.spot(x+offset,z,1.58,P.galv,8.462);
          d.spot(x+offset,z,1.355,P.dark,8.498);
          for(const yaw of [.184,1.755])
            d.plate(x+offset,z,2.52,.178,P.steel,8.526,yaw);
          d.spot(x+offset,z,.373,P.kerb,8.55);
        }
      }
      for(const z of [-2.8,-1.9])d.box(offset,z,37,.281,.332,P.steel,7.426);
    }
    for(let j=-1;j<=1;j++) {
      const x=j*61/3;
      for(const side of signs)d.plate(x+side*2.303,17.805,.181,10.256,line,.055);
      if(hash(seed,j+4)<.518)delivery(d,x,17.91,-half,seed+j);
      else if(hash(seed,j+2)<.47)d.in(x,15,0,()=>crates(d,0,0,seed+j));
    }
    d.lamps(-29.7,22.15,29.7,22.15,2,7.9);
  },.06);
}

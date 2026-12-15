// Red air-defence and counterspace sites for the shore camera. Each builder
// bakes its fixed parts into the waterfront batch and adds the parts that
// move as separate meshes, posed from the watch clock alone so a seek
// restores them. One scene unit is about 6.5 m, the scale of the yard
// trucks. Vehicle proportions follow published figures: an HQ-9 launcher
// rides a Taian TA5380 8x8 about 11 m long and 3 m wide and raises four
// 7 m canisters at the rear. The placements in the watch are notional.
import * as THREE from 'three';
import {apron, utilityStation, yardLamp} from './industrial-structures.js';
import {axle, cab, localFrame, yardVehicle} from './yard-vehicles.js';

const tau=2*Math.PI, both=[-1,1];
const olive=0x65714c, moss=0x4a5639, tube=0x58653f, band=0x3b452d, cap=0xb3aa88;
const sand=0xa89c70, joint=0x303b40, steel=0x657376, zinc=0x98a4a2, iron=0x39454a;
const concrete=0xb8b3a1, render=0x8f8b7d, shell=0xe7e8e2, gore=0xd6dad6, dark=0x10171c;
const vector=p=>new THREE.Vector3(...p);
const ease=f=>{f=Math.min(1,Math.max(0,f));return f*f*(3-2*f);};

// Where a point of a vehicle placed at (x,z) and turned by yaw sits in the scene.
function seat(x,z,yaw,[u,h,v]){
  const c=Math.cos(yaw), s=Math.sin(yaw);
  return [x+c*u+s*v,apron+h,z+c*v-s*u];
}

// Heavy forward-control 8x8: two steering axles under the cab end, two
// driven axles aft, a flat load deck between. Returns the tail station.
function carrier(v,nose,paint,axles=[nose-.32,nose-.6,-nose+.58,-nose+.3]){
  const {box,shade}=v, tail=-nose;
  shade(0,0,.39,nose*1.5,.84);
  for(const z of axles)axle(v,z,.232,.1,.072);
  box(joint,0,.15,0,.27,.085,nose*1.95);
  box(paint,0,.218,-.12,.462,.03,nose*1.62);
  cab(v,nose,.224,.35,.535,nose-.34,.05,paint);
  box(paint,0,.226,nose-.2,.44,.07,.36);
  box(moss,0,.36,nose-.5,.43,.25,.2);
  for(let i=-2;i<=2;i++)box(joint,0,.488,nose-.5+i*.032,.3,.008,.012);
  for(const s of both)for(const z of [nose-.46,tail+.44])box(moss,s*.212,.238,z,.058,.014,.52);
  return tail;
}

// Stabilisers lowered at four corners, each on a square pad.
function jacks({box,rod},stations){
  for(const z of stations)for(const s of both){
    rod(steel,[s*.252,.02,z],[s*.252,.215,z],.016);
    box(joint,s*.252,.012,z,.078,.02,.078);
  }
}

// Four canisters, two by two, on a strongback. The origin is the hinge at
// the tail of the deck. Built erected, standing on the ground behind the
// hinge. Turning the mesh a quarter turn about X lays it along the deck.
function launchPack(batch,finish){
  const b=batch(), r=.069, length=1.08, drop=.262;
  const rows=[-(.035+r),-(.043+3*r)];
  for(const z of rows)for(const s of both){
    const x=s*(r+.004);
    b.rod(tube,[x,.02-drop,z],[x,length-drop,z],r,r,12);
    for(const y of [.13,.52,.92])b.rod(band,[x,y-drop,z],[x,y-drop+.03,z],r+.007,r+.007,12);
    b.rod(cap,[x,length-drop,z],[x,length-drop+.008,z],r*.86,r*.86,12);
  }
  b.box(moss,0,length*.42-drop+.08,-.02,.29,length*.8,.026);
  b.box(joint,0,.012-drop,(rows[0]+rows[1])/2,.31,.022,.31);
  return b.mesh('Launch canisters',finish);
}

// HT-233 engagement radar head: a cabin that turns on the rear of its
// truck and carries a flat phased-array face leaning back from the vertical.
// The origin is the top of the turntable. The face looks along +Z.
function arrayHead(batch,finish){
  const b=batch(), width=.46, height=.51, tilt=.38;
  const sin=Math.sin(tilt), cos=Math.cos(tilt), foot=[.31,.17];
  const at=(u,v,d)=>[u,foot[0]+v*cos+d*sin,foot[1]-v*sin+d*cos];
  b.box(olive,0,.15,0,.44,.3,.42);
  b.box(moss,0,.306,0,.38,.012,.36);
  b.box(moss,...at(0,height/2,0),width,height,.05,-tilt);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)
    b.box((i+j)%2 ? 0x909c7c : 0x7c886a,...at((i-2)*.086,.045+j*.105,.028),.08,.098,.008,-tilt);
  b.box(0x909c7c,...at(0,height+.03,.005),width*.82,.04,.03,-tilt);
  for(const s of both)b.rod(joint,[s*.15,.3,-.17],at(s*.15,height*.78,-.03),.011);
  b.rod(joint,[0,.32,.2],[0,.36,.37],.009);
  b.box(moss,0,.365,.385,.07,.05,.05);
  return b.mesh('Engagement radar',finish);
}

// Acquisition radar: a wide ribbed antenna that turns continuously on a mast.
function searchHead(batch,finish){
  const b=batch();
  b.rod(steel,[0,0,0],[0,.3,0],.03,.024);
  b.box(joint,0,.31,0,.12,.05,.1);
  b.box(moss,0,.5,.03,.92,.34,.022,-.17);
  for(let i=0;i<7;i++)b.box(0x8b9778,0,.37+i*.043,.052-i*.0074,.9,.012,.012,-.17);
  for(const s of both)b.box(joint,s*.455,.5,.03,.014,.36,.04,-.17);
  b.rod(joint,[0,.33,-.02],[0,.6,-.06],.012);
  return b.mesh('Acquisition radar',finish);
}

// Earth-filled barrier wall between two points: sand-coloured cells in a wire frame.
function barrier({box,shade,rand},x0,z0,x1,z1){
  const span=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(span/.19));
  shade((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2+.2,Math.abs(z1-z0)/2+.2,.6);
  for(let i=0;i<n;i++){
    const f=(i+.5)/n, x=x0+(x1-x0)*f, z=z0+(z1-z0)*f, h=.19+.03*rand();
    box(new THREE.Color(sand).multiplyScalar(.9+.18*rand()),x,apron+h/2,z,.175,h,.175);
    box(zinc,x,apron+h-.004,z,.182,.008,.182);
  }
}

// ---- Vehicles of the battery. Each takes its place (x, z) and heading and
// returns the moving part it carries, already seated. Placement, ground works
// and the clock live in samBattery below.

// HQ-9B launcher: the carrier, the rails the pack rests on in travel, hinge
// blocks at the tail, stabilisers down, and one launch pack.
function launcher(ctx,x,z,yaw,pack){
  const v=localFrame(ctx,x,z,yaw), tail=carrier(v,.845,olive);
  for(const s of both){
    v.box(moss,s*.1,.262,-.05,.04,.06,1.02);
    v.box(moss,s*.2,.165,-.02,.06,.09,.42);
    v.box(joint,s*.17,.262,tail+.13,.05,.085,.07);
  }
  jacks(v,[tail+.1,.12]);
  const pivot=pack.clone();
  pivot.position.set(...seat(x,z,yaw,[0,.262,tail+.13]));
  pivot.rotation.order='YXZ';
  pivot.rotation.y=yaw;
  ctx.group.add(pivot);
  return pivot;
}

// HT-233 vehicle: equipment shelter amidships, the turntable and array head at the tail.
function radarVehicle(ctx,x,z,yaw){
  const r=localFrame(ctx,x,z,yaw), tail=carrier(r,.845,olive);
  r.box(olive,0,.362,.02,.44,.258,.62);
  r.box(moss,0,.497,.02,.36,.012,.5);
  for(const s of both)r.box(joint,s*.222,.36,.02,.006,.19,.2);
  r.rod(joint,[0,.232,tail+.33],[0,.262,tail+.33],.205,.205,16);
  jacks(r,[tail+.08,.36]);
  const head=arrayHead(ctx.batch,ctx.finish);
  head.position.set(...seat(x,z,yaw,[0,.262,tail+.33]));
  ctx.group.add(head);
  return head;
}

// Acquisition radar on a shorter three-axle truck, the mast at the tail.
function searchVehicle(ctx,x,z,yaw){
  const a=localFrame(ctx,x,z,yaw), aft=carrier(a,.72,olive,[.4,-.2,-.42]);
  a.box(olive,0,.33,-.02,.44,.2,.5);
  a.rod(joint,[0,.232,aft+.24],[0,.3,aft+.24],.12,.1,12);
  jacks(a,[aft+.08,.2]);
  const search=searchHead(ctx.batch,ctx.finish);
  search.position.set(...seat(x,z,yaw,[0,.3,aft+.24]));
  ctx.group.add(search);
  return search;
}

// Command post: a box-bodied three-axle truck with two whip aerials.
function commandPost(ctx,x,z,yaw){
  const c=localFrame(ctx,x,z,yaw), end=carrier(c,.72,olive,[.4,-.2,-.42]);
  c.box(olive,0,.4,-.2,.45,.34,.86);
  c.box(moss,0,.576,-.2,.4,.012,.78);
  c.box(joint,.228,.37,-.38,.006,.24,.14);
  for(const u of [-.16,.16])c.rod(zinc,[u,.57,end+.12],[u,1.02,end+.12],.006,.003,5);
}

// Towed generator set.
function generator({box,rod,shade},x,z){
  shade(x,z,.42,.3,.8);
  box(moss,x,apron+.2,z,.62,.26,.36);
  box(joint,x,apron+.34,z,.5,.02,.28);
  rod(steel,[x-.25,apron+.33,z],[x-.25,apron+.47,z],.022);
  for(const s of both)rod(0x202528,[x,apron+.07,z+s*.2],[x,apron+.07,z+s*.16],.07,.07,10);
}

// ---- The battery: where everything stands, the ground works, and the clock.
// An emplaced site on a gravel hardstand: the engagement radar in the middle
// of a loop track, a launcher on its own pad at each quarter behind an
// earth-filled wall, the support vehicles by the gate, and a fence all round.
export function samBattery(ctx){
  const {strip,group,batch,finish,surface,shore}=ctx;
  const east=Math.PI/2, west=-Math.PI/2, land=Math.PI;
  const gravel=0x9a917b, pad=0x8f8c80, cable=0x1d2326;
  const sites=[[-1.45,1.25,land],[1.45,1.25,land],[-2.05,-1,east],[2.05,-1,west]];
  const hub=[0,-.15], gateway=-.2, north=-3.4;
  ctx.spread(surface.gravel,gravel,ctx.plot(-3.74,north-.05,3.74,2.7,.8,.005),.25);
  // Wheel paths: round the radar, out to each pad, and in from the gate.
  const loop=Array.from({length:28},(_,i)=>[hub[0]+1.5*Math.cos(tau*i/28),hub[1]+1.02*Math.sin(tau*i/28)]);
  const ruts=(path,width=.42)=>ctx.ribbon(surface.ruts,gravel,path,width,apron-.0055);
  ctx.ribbon(surface.ruts,gravel,loop,.42,apron-.0055,{closed:true});
  ruts(ctx.sweep([[gateway,north],[gateway+.05,-2.3],[hub[0],hub[1]-1.02]]));
  ctx.track(ctx.sweep([[gateway-.4,shore.road(gateway-.4)+.55],[gateway-.1,north-1],[gateway,north+.1]]),.52);
  const pack=launchPack(batch,finish);
  const packs=sites.map(([x,z,yaw])=>{
    const along=[Math.sin(yaw),Math.cos(yaw)], across=[Math.cos(yaw),-Math.sin(yaw)];
    const at=(a,l)=>[x+along[0]*a+across[0]*l,z+along[1]*a+across[1]*l];
    const angle=Math.atan2((z-hub[1])/1.02,(x-hub[0])/1.5);
    ruts([[hub[0]+1.5*Math.cos(angle),hub[1]+1.02*Math.sin(angle)],at(.3,0)],.4);
    const [px,pz]=at(-.1,0), sideways=Math.abs(along[0])>.5;
    strip(pad,px,apron-.003,pz,sideways ? 2.1 : .84,sideways ? .84 : 2.1,surface.concrete);
    ctx.ribbon(surface.marking,cable,[hub,at(.2,.16)],.02,apron+.006);
    // Barrier walls on three sides shield each launcher from its neighbours.
    barrier(ctx,...at(-1.26,-.52),...at(.42,-.52));
    barrier(ctx,...at(-1.26,.52),...at(.42,.52));
    barrier(ctx,...at(-1.3,-.36),...at(-1.3,.36));
    return launcher(ctx,x,z,yaw,pack);
  });
  // Engagement radar in the middle of the loop, its cab to the east. The
  // acquisition radar stands between the forward launchers.
  strip(pad,.4,apron-.003,hub[1],2.1,.84,surface.concrete);
  strip(pad,0,apron-.003,1.55,1.8,.76,surface.concrete);
  const head=radarVehicle(ctx,.4,hub[1],east);
  const search=searchVehicle(ctx,0,1.55,west);
  // Support area inside the gate: command post, generator, and their cables.
  strip(pad,1.05,apron-.003,-2.45,1.8,.76,surface.concrete);
  commandPost(ctx,1.05,-2.45,east);
  generator(ctx,-1.2,-2.45);
  ctx.ribbon(surface.marking,cable,ctx.sweep([[-1.2,-2.25],[-.85,-1.3],[-.2,hub[1]-.2]],.2),.02,apron+.006);
  ctx.ribbon(surface.marking,cable,ctx.sweep([[.5,-2.22],[.35,-1.3],[.2,hub[1]-.2]],.2),.02,apron+.006);
  ctx.ribbon(surface.marking,cable,[[0,hub[1]+.2],[0,1.35]],.02,apron+.006);
  const left=-3.76, right=3.76, south=2.74;
  ctx.fence([[gateway-.32,north],[left,north],[left,south],[right,south],[right,north],[gateway+.32,north]]);
  ctx.gate([gateway-.32,north],[gateway+.32,north],[0,1]);
  ctx.sentry(gateway-.74,north+.3);
  yardLamp(ctx,gateway-1.3,north+.1,1);
  yardLamp(ctx,2.9,north+.15,1);
  ctx.pennant(1.9,-3.05,1.12,.5);

  // One launcher at the front and one at the rear run the emplacement
  // drill, half a cycle apart. The others stay erected.
  const period=150;
  const drill=t=>{
    const u=((t%period)+period)%period/period;
    return (u<.55 ? 0 : u<.65 ? ease((u-.55)/.1) : u<.85 ? 1 : u<.95 ? 1-ease((u-.85)/.1) : 0)*Math.PI/2;
  };
  group.userData.animate=t=>{
    packs[0].rotation.x=drill(t);
    packs[3].rotation.x=drill(t+period/2);
    head.rotation.y=east+.2+.8*Math.sin(t*.21);
    search.rotation.y=west+t*.63;
  };
  return new THREE.Box3(vector([-3.22,apron,-2.8]),vector([3.22,1.42,2.45]));
}

// Upper half of a sphere about the origin, opening downwards, with a slit
// centred on +Z from `low` radians of elevation past the zenith. Shared
// corner points give the shell a continuous highlight.
function domeShell(b,radius,rings,sides,slit,low){
  const grid=[];
  for(let i=0;i<=rings;i++){
    const el=Math.PI/2*i/rings, row=[];
    for(let j=0;j<sides;j++){
      const az=tau*j/sides;
      row.push([radius*Math.cos(el)*Math.sin(az),radius*Math.sin(el),radius*Math.cos(el)*Math.cos(az)]);
    }
    grid.push(row);
  }
  const crown=[0,radius,0];
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
    const k=(j+1)%sides, mid=tau*(j+.5)/sides, off=Math.min(mid,tau-mid);
    const el=Math.PI/2*(i+.5)/rings;
    if(el>low && (off<slit/2 || (i===rings-1 && off>Math.PI-slit)))continue;
    const tint=j%2 ? shell : gore;
    if(i===rings-1)b.smoothFace(tint,grid[i][j],grid[i][k],crown);
    else b.smoothFace(tint,grid[i][j],grid[i][k],grid[i+1][k],grid[i+1][j]);
  }
}

// A dome that turns, the telescope inside it that elevates, and the dark
// interior seen through the slit. Returns the pieces the clock poses.
function beamDirector({batch,finish,group,rod},[x,y,z],radius,beam){
  const sides=28, slit=tau*3/sides;
  rod(dark,[x,y-.01,z],[x,y+radius*.8,z],radius*.9,radius*.42,16);
  const mount=new THREE.Group();
  mount.position.set(x,y,z);
  const b=batch();
  domeShell(b,radius,6,sides,slit,.2);
  for(const s of both){
    b.box(steel,s*radius*.34,radius*.3,0,radius*.07,radius*.6,radius*.3);
    const edge=slit/2;
    b.box(zinc,s*radius*Math.sin(edge),radius*.62,radius*.7,radius*.035,radius*.75,radius*.035,-.72);
  }
  mount.add(b.mesh('Dome',finish));
  const t=batch();
  t.rod(0xd3d6d2,[0,0,-radius*.3],[0,0,radius*1.04],radius*.21,radius*.21,14);
  t.rod(0x8e9692,[0,0,radius*1.04],[0,0,radius*1.07],radius*.23,radius*.23,14);
  t.rod(0x16242c,[0,0,radius*1.07],[0,0,radius*1.075],radius*.18,radius*.18,14);
  t.box(steel,0,0,0,radius*.62,radius*.2,radius*.2);
  const scope=t.mesh('Beam director',finish);
  mount.add(scope);
  let light=null;
  if(beam){
    // A bright core inside a soft sleeve, drawn additively and left out of
    // the shadow pass. It runs well past the edge of any frame.
    const g=batch();
    g.rod(0xffd9a0,[0,0,radius*1.08],[0,0,13],.007,.005,6);
    g.rod(0xb5521c,[0,0,radius*1.08],[0,0,13],.024,.016,8);
    light=g.mesh('Laser beam',new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,
      depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    light.frustumCulled=false;
    scope.add(light);
  }
  group.add(mount);
  return {mount,scope,light};
}

// ---- Buildings and plant of the laser site. Placement and the clock live in laserSite below.

// Operations building: flat roof, parapet, roof plant, and the drum for the
// main dome towards its east end. Returns the dome's centre and radius.
function operationsBuilding({box,rod,shade,lamps,glow},bx,bz){
  const width=2.6, depth=1.3, height=.62, top=apron+height, front=bz+depth/2;
  shade(bx,bz,width*.6,depth*.82,.82);
  box(concrete,bx,apron+height/2,bz,width,height,depth);
  box(render,bx,top+.022,bz,width+.05,.044,depth+.05);
  box(0x6d716a,bx,top+.047,bz,width-.12,.008,depth-.12);
  box(iron,bx,apron+.04,bz,width+.02,.08,depth+.02);
  box(0x983145,bx-width*.36,apron+.22,front+.012,.2,.4,.024);
  lamps.box(0xffcd82,bx-width*.36,apron+.47,front+.03,.16,.03,.04);
  glow(bx-width*.36,front+.14,.3,.36,.22);
  for(let i=0;i<5;i++){
    const u=bx-width*.2+i*.31;
    box(iron,u,apron+.36,front+.008,.2,.17,.016);
    if(i%2)lamps.box(0xc19863,u,apron+.36,front+.018,.17,.14,.008);
    else box(0x244555,u,apron+.36,front+.018,.17,.14,.008);
  }
  for(let i=0;i<2;i++){
    const u=bx-.95+i*.42;
    box(0x7d8a88,u,top+.11,bz-.25,.3,.13,.26);
    rod(0x1c2b2f,[u,top+.175,bz-.25],[u,top+.18,bz-.25],.09,.09,12);
  }
  for(let k=0;k<7;k++)box(zinc,bx-width/2-.012,apron+.07+k*.085,bz+.3,.02,.012,.13);
  for(const s of both)box(iron,bx-width/2-.014,apron+height/2,bz+.3+s*.07,.012,height,.012);
  const centre=[bx+.72,top+.24,bz], radius=.46;
  rod(render,[centre[0],top+.04,bz],[centre[0],centre[1],bz],radius+.025,radius+.025,28);
  rod(0x77756b,[centre[0],centre[1]-.02,bz],[centre[0],centre[1],bz],radius+.04,radius+.04,28);
  return {centre,radius,width,depth};
}

// Pier for the tracking telescope's small dome. Returns the dome's centre.
function trackerPier({box,rod,shade},x,z){
  const pier=[x,apron+.52,z];
  shade(x,z,.5,.5,.8);
  box(concrete,x,apron+.24,z,.5,.48,.5);
  box(render,x,apron+.5,z,.56,.04,.56);
  for(let k=0;k<5;k++)box(zinc,x+.26,apron+.06+k*.085,z,.012,.012,.12);
  rod(render,[x,apron+.5,z],[x,pier[1],z],.245,.245,20);
  return pier;
}

// Generator container with louvres and an exhaust stack.
function powerContainer({box,rod,shade},x,z){
  shade(x,z,.8,.36,.84);
  box(0x5d6b52,x,apron+.2,z,1.1,.4,.42);
  for(let i=-6;i<=6;i++)box(0x4d5a45,x+i*.08,apron+.2,z+.212,.012,.36,.008);
  box(iron,x,apron+.41,z,1.02,.02,.36);
  rod(steel,[x+.35,apron+.4,z],[x+.35,apron+.6,z],.03,.026);
}

// Horizontal fuel tank on two saddles.
function fuelTank({box,rod,shade},x,z){
  shade(x,z,.62,.24,.8);
  rod(0xc9cdc2,[x-.45,apron+.2,z],[x+.45,apron+.2,z],.13,.13,16);
  for(const u of [x-.3,x+.3])box(iron,u,apron+.06,z,.06,.12,.24);
}

// ---- The site: where everything stands, the ground works, and the clock.
// A fenced compound behind a seawall. The drive from the coast road enters
// by a gate at the north-west corner and ends in a parking bay. The
// building and the tracking pier share a jointed concrete apron. The
// cooling plant, generator and fuel stand on gravel in the yard behind.
export function laserSite(ctx){
  const {rod,strip,surface,shore}=ctx;
  const bx=-.6, bz=-.9;
  const drive=-2.9, north=-3.4;
  for(let i=-3;i<3;i++)for(let j=2;j<5;j++)
    strip(new THREE.Color(0x908d84).multiplyScalar(.965+.07*ctx.rand()),(i+.5)*.85,apron-.002,2.5-(j+.5)*.8125,.85,.8125,surface.slab);
  ctx.spread(surface.gravel,0x8d897c,ctx.plot(-2.62,-3.22,2.75,-1.5,.3,.004),.2);
  ctx.track([[drive,shore.road(drive)+.55],[drive,north-.8],[drive,north],[drive,-1.6],[drive,-.2],[drive,1.05]],.62,true);
  const left=-3.36, right=3.3, south=2.32;
  ctx.fence([[drive+.34,north],[right,north],[right,south],[left,south],[left,north],[drive-.34,north]]);
  ctx.gate([drive-.34,north],[drive+.34,north],[0,1]);
  ctx.sentry(drive+.75,north+.3);
  const {centre,radius,depth}=operationsBuilding(ctx,bx,bz);
  const main=beamDirector(ctx,centre,radius,true);
  // Tracking telescope in a small dome on its own pier, clear of the building.
  const tracker=beamDirector(ctx,trackerPier(ctx,1.95,.55),.23,false);
  // Cooling and power: fan units behind the building, a generator container, a fuel tank.
  utilityStation(ctx,-.95,-2.5,3);
  for(const u of [-1.4,-.5]){
    rod(0x7d8a88,[u,apron+.06,-2.2],[u,apron+.06,bz-depth/2],.03,.03,8);
    rod(0x7d8a88,[u,apron+.06,bz-depth/2+.01],[u,apron+.3,bz-depth/2+.01],.03,.03,8);
  }
  powerContainer(ctx,1.75,-2.4);
  fuelTank(ctx,1.75,-1.6);
  strip(0x1d2326,1.75,apron+.006,-2,.02,.5,surface.marking);
  strip(0x1d2326,.95,apron+.006,-1.75,1.6,.02,surface.marking);
  // Hatched keep-clear apron in front of the building, a site van, mast lights.
  for(let i=0;i<9;i++)strip(0xd5b24a,bx-.96+i*.24,apron+.006,.15,.1,.5,surface.marking);
  for(const z of [-.12,.42])strip(0xd5b24a,bx,apron+.006,z,2.06,.03,surface.marking);
  yardVehicle(ctx,'van',drive,.5);
  yardLamp(ctx,drive+.62,north-.1,1);
  yardLamp(ctx,2.95,north+.12,1);
  ctx.pennant(2.62,1.9,1.1,.5);

  // The domes slew together as they would to follow a pass. The beam is
  // on for part of each cycle, faint by day and bright after dark.
  ctx.group.userData.animate=(t,night)=>{
    const azimuth=.35+1.05*Math.sin(t*.045)+.25*Math.sin(t*.017);
    const elevation=1.0+.3*Math.sin(t*.071+.6);
    for(const {mount,scope} of [main,tracker]){
      mount.rotation.y=azimuth;
      scope.rotation.x=-elevation;
    }
    const u=((t%200)+200)%200;
    const on=ease((u-20)/5)*(1-ease((u-110)/5));
    main.light.material.opacity=on*(.32+.68*night);
    main.light.visible=on>.01;
  };
  return new THREE.Box3(vector([-2.72,apron,-2.86]),vector([2.72,1.58,1.2]));
}

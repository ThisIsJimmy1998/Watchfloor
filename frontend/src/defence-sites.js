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

// The scenes are laid out with north up the page: a part turned by `heading(bearing)` about the
// vertical faces that compass bearing (degrees clockwise from north).
export const heading=bearing=>Math.PI-THREE.MathUtils.degToRad(bearing);

// Moves driven parts toward where the watch says they should be, at the rate a machine would,
// rather than jumping. `step(t)` gives the seconds since the last frame (none across a jump in
// the clock, which snaps the parts into place).
function slew(){
  const now={};
  let last=null, jump=true;
  return {
    step(t){
      const dt=last==null?Infinity:Math.abs(t-last);
      last=t; jump=dt>3;
      return jump?0:dt;
    },
    forget(){ last=null; for(const k of Object.keys(now))delete now[k]; },
    toward(key,goal,most){
      const from=now[key];
      now[key]=from==null||jump?goal:from+THREE.MathUtils.clamp(goal-from,-most,most);
      return now[key];
    },
    turn(key,goal,most){
      const from=now[key];
      if(from==null||jump)return now[key]=goal;
      const gap=Math.atan2(Math.sin(goal-from),Math.cos(goal-from));
      return now[key]=from+THREE.MathUtils.clamp(gap,-most,most);
    }
  };
}

export function samBattery(ctx){
  const {box,rod,shade,strip,group,batch,finish,surface}=ctx;
  const stand=Math.PI;        // noses to the land, canisters on the seaward side
  const sites=[[-1.6,.95],[1.6,.95],[-2.3,-1.25],[2.3,-1.25]];
  const pack=launchPack(batch,finish), packs=[];
  for(const [x,z] of sites){
    const v=localFrame(ctx,x,z,stand), tail=carrier(v,.845,olive);
    for(const s of both){
      v.box(moss,s*.1,.262,-.05,.04,.06,1.02);
      v.box(moss,s*.2,.165,-.02,.06,.09,.42);
      v.box(joint,s*.17,.262,tail+.13,.05,.085,.07);
    }
    jacks(v,[tail+.1,.12]);
    const pivot=pack.clone();
    pivot.position.set(...seat(x,z,stand,[0,.262,tail+.13]));
    pivot.rotation.order='YXZ';
    pivot.rotation.y=stand;
    packs.push(pivot);
    group.add(pivot);
    // Barrier walls shield each launcher from its neighbours.
    const out=Math.sign(x)*.5;
    barrier(ctx,x+out,z-.8,x+out,z+.95);
  }
  // Engagement radar in the middle of the hardstand, its cab to the east.
  const east=Math.PI/2, rx=0, rz=-.75;
  const r=localFrame(ctx,rx,rz,east), tail=carrier(r,.845,olive);
  r.box(olive,0,.362,.02,.44,.258,.62);
  r.box(moss,0,.497,.02,.36,.012,.5);
  for(const s of both)r.box(joint,s*.222,.36,.02,.006,.19,.2);
  r.rod(joint,[0,.232,tail+.33],[0,.262,tail+.33],.205,.205,16);
  jacks(r,[tail+.08,.36]);
  const head=arrayHead(batch,finish);
  head.position.set(...seat(rx,rz,east,[0,.262,tail+.33]));
  group.add(head);
  // Acquisition radar on its own truck between the forward launchers.
  const west=-Math.PI/2, ax=.1, az=1.1;
  const a=localFrame(ctx,ax,az,west), aft=carrier(a,.72,olive,[.4,-.2,-.42]);
  a.box(olive,0,.33,-.02,.44,.2,.5);
  a.rod(joint,[0,.232,aft+.24],[0,.3,aft+.24],.12,.1,12);
  jacks(a,[aft+.08,.2]);
  const search=searchHead(batch,finish);
  search.position.set(...seat(ax,az,west,[0,.3,aft+.24]));
  group.add(search);
  // Command post, generator and the cables that tie the battery together.
  const c=localFrame(ctx,.45,-2.3,east), end=carrier(c,.72,olive,[.4,-.2,-.42]);
  c.box(olive,0,.4,-.2,.45,.34,.86);
  c.box(moss,0,.576,-.2,.4,.012,.78);
  c.box(joint,.228,.37,-.38,.006,.24,.14);
  for(const u of [-.16,.16])c.rod(zinc,[u,.57,end+.12],[u,1.02,end+.12],.006,.003,5);
  shade(-1.35,-2.3,.42,.3,.8);
  box(moss,-1.35,apron+.2,-2.3,.62,.26,.36);
  box(joint,-1.35,apron+.34,-2.3,.5,.02,.28);
  rod(steel,[-1.6,apron+.33,-2.3],[-1.6,apron+.47,-2.3],.022);
  for(const s of both)rod(0x202528,[-1.35,apron+.07,-2.3+s*.2],[-1.35,apron+.07,-2.3+s*.16],.07,.07,10);
  const cable=0x1d2326;
  strip(cable,-.45,apron+.006,-2.3,1.5,.02,surface.marking);
  strip(cable,.2,apron+.006,-1.5,.02,1.2,surface.marking);
  strip(cable,0,apron+.006,-.2,4.4,.02,surface.marking);
  for(const [x,z] of sites)strip(cable,x,apron+.006,(z-.2)/2,.02,Math.abs(z+.2)+.02,surface.marking);
  yardLamp(ctx,-3.05,-2.9,1);
  yardLamp(ctx,3.05,-2.9,1);
  ctx.pennant(2.78,1.93,1.12,.5);

  // One launcher at the front and one at the rear run the emplacement
  // drill, half a cycle apart. The others stay erected.
  const period=150;
  const drill=t=>{
    const u=((t%period)+period)%period/period;
    return (u<.55 ? 0 : u<.65 ? ease((u-.55)/.1) : u<.85 ? 1 : u<.95 ? 1-ease((u-.85)/.1) : 0)*Math.PI/2;
  };
  // Driven by the watch, the battery shows its state instead: `erected` launchers stand ready and
  // the rest lie in the travelling position, and the engagement radar turns to the compass
  // bearing of the aircraft it is tracking. Launchers come up in a fixed order, front pair first.
  const order=[1,2,0,3], pose=slew();
  group.userData.animate=(t,night,drive)=>{
    search.rotation.y=west+t*.63;
    if(!drive){
      pose.forget();
      packs[0].rotation.x=drill(t);
      packs[1].rotation.x=packs[2].rotation.x=0;
      packs[3].rotation.x=drill(t+period/2);
      head.rotation.y=east+.2+.8*Math.sin(t*.21);
      return;
    }
    const step=pose.step(t), up=Math.max(0,Math.min(4,drive.erected??4));
    order.forEach((index,rank)=>{
      packs[index].rotation.x=pose.toward('pack'+index,rank<up?0:Math.PI/2,.16*step);
    });
    const scan=east+.2+.8*Math.sin(t*.21);
    head.rotation.y=pose.turn('head',drive.bearing==null?scan:heading(drive.bearing),.9*step);
  };
  return new THREE.Box3(vector([-2.86,apron,-2.62]),vector([2.86,1.42,2.12]));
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

export function laserSite(ctx){
  const {box,rod,shade,strip,lamps,glow,surface}=ctx;
  // Operations building: flat roof, parapet, plant room, the dome drum at the east end.
  const bx=-.6, bz=-.9, width=2.6, depth=1.3, height=.62, top=apron+height, front=bz+depth/2;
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
  const main=beamDirector(ctx,centre,radius,true);
  // Tracking telescope in a small dome on its own pier, clear of the building.
  const pier=[1.95,apron+.52,.55];
  shade(pier[0],pier[2],.5,.5,.8);
  box(concrete,pier[0],apron+.24,pier[2],.5,.48,.5);
  box(render,pier[0],apron+.5,pier[2],.56,.04,.56);
  for(let k=0;k<5;k++)box(zinc,pier[0]+.26,apron+.06+k*.085,pier[2],.012,.012,.12);
  rod(render,[pier[0],apron+.5,pier[2]],[pier[0],pier[1],pier[2]],.245,.245,20);
  const tracker=beamDirector(ctx,pier,.23,false);
  // Cooling and power: fan units behind the building, a generator container, a fuel tank.
  utilityStation(ctx,-.95,-2.5,3);
  for(const u of [-1.4,-.5]){
    rod(0x7d8a88,[u,apron+.06,-2.2],[u,apron+.06,bz-depth/2],.03,.03,8);
    rod(0x7d8a88,[u,apron+.06,bz-depth/2+.01],[u,apron+.3,bz-depth/2+.01],.03,.03,8);
  }
  shade(1.75,-2.4,.8,.36,.84);
  box(0x5d6b52,1.75,apron+.2,-2.4,1.1,.4,.42);
  for(let i=-6;i<=6;i++)box(0x4d5a45,1.75+i*.08,apron+.2,-2.188,.012,.36,.008);
  box(iron,1.75,apron+.41,-2.4,1.02,.02,.36);
  rod(steel,[2.1,apron+.4,-2.4],[2.1,apron+.6,-2.4],.03,.026);
  shade(1.75,-1.6,.62,.24,.8);
  rod(0xc9cdc2,[1.3,apron+.2,-1.6],[2.2,apron+.2,-1.6],.13,.13,16);
  for(const u of [1.45,2.05])box(iron,u,apron+.06,-1.6,.06,.12,.24);
  strip(0x1d2326,1.75,apron+.006,-2,.02,.5,surface.marking);
  strip(0x1d2326,.95,apron+.006,-1.75,1.6,.02,surface.marking);
  // Hatched keep-clear apron in front of the building, a site van, mast lights.
  for(let i=0;i<9;i++)strip(0xd5b24a,bx-.96+i*.24,apron+.006,.15,.1,.5,surface.marking);
  for(const z of [-.12,.42])strip(0xd5b24a,bx,apron+.006,z,2.06,.03,surface.marking);
  yardVehicle(ctx,'van',-2.5,.75);
  yardLamp(ctx,2.75,-2.9,1);
  yardLamp(ctx,-2.9,-2.9,1);
  ctx.pennant(2.62,1.9,1.1,.5);

  // The domes slew together as they would to follow a pass. The beam is
  // on for part of each cycle, faint by day and bright after dark.
  // Driven by the watch, the domes follow the satellite the site is tracking (compass bearing and
  // elevation in degrees) or park, and the beam is on only while the site is dazzling a pass.
  const pose=slew();
  ctx.group.userData.animate=(t,night,drive)=>{
    let azimuth, elevation, on;
    if(drive){
      const step=pose.step(t), tracking=drive.bearing!=null;
      azimuth=pose.turn('azimuth',tracking?heading(drive.bearing):.35,.7*step);
      elevation=pose.toward('elevation',tracking?THREE.MathUtils.degToRad(THREE.MathUtils.clamp(drive.elevation??60,12,88)):1.3,.5*step);
      on=pose.toward('beam',drive.firing?1:0,1.6*step);
    }else{
      pose.forget();
      azimuth=.35+1.05*Math.sin(t*.045)+.25*Math.sin(t*.017);
      elevation=1.0+.3*Math.sin(t*.071+.6);
      const u=((t%200)+200)%200;
      on=ease((u-20)/5)*(1-ease((u-110)/5));
    }
    for(const {mount,scope} of [main,tracker]){
      mount.rotation.y=azimuth;
      scope.rotation.x=-elevation;
    }
    // A beam the watch has switched on is there to be noticed, and optical satellites image
    // only by day, so it is drawn stronger in daylight than the free-running one.
    main.light.material.opacity=on*(drive?.55+.45*night:.32+.68*night);
    main.light.visible=on>.01;
  };
  return new THREE.Box3(vector([-2.72,apron,-2.86]),vector([2.72,1.58,1.2]));
}

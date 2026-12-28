// Same-field companion aircraft from blue-sight.js. Read only the motion
// already selected by the watch. The native aprons occupy different bays,
// so use the fraction travelled along a taxi leg to follow their pavement.
import {blueNear,FLIGHT} from './src/blue-flight.js';
import {AIRFRAMES,AIM_POINT,bayOf,fieldOf,fieldPoint,runwayInUse,standOf,wayIn,wayOn,wayFromPad,wayToPad} from './src/blue-bases.js';
import {steeringWind} from './src/weather-visuals.js';
import {lightOffset,taxiPath} from './visitors.js';

function progress(points,u,v) {
  let best=Infinity,along=0,total=0;
  for(let i=1;i<points.length;i++) {
    const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y;
    const d=Math.hypot(dx,dy);
    if(d<1e-6)continue;
    const f=Math.max(0,Math.min(1,((u-x)*dx+(v-y)*dy)/(d*d)));
    const error=Math.hypot(x+dx*f-u,y+dy*f-v);
    if(error<best) {best=error;along=total+d*f;}
    total+=d;
  }
  return total?along/total:0;
}

// The apron stops roughly 100 m short of Basa's parallel taxiway.
// Both end links follow the native Lane vertices in FlightWorld.cpp.
const basaLinks=[
  [[98,-311],[80,-306],[60,-295],[46,-282],[37,-268],[34,-253]],
  [[2474,-312],[2513,-311],[2531,-298],[2543,-286],[2552,-273],[2559,-253]]
];

// An unserviceable aircraft can return from the holding bay without a
// runway label. Recover the same end as blue-flight.js, even after a seek.
function withRunway(world,asset,field,f) {
  if(f.runway || f.phase!=='taxi-in')return f;
  const wind=world.weather?.flow?steeringWind(world.weather,asset.home.lat):null;
  return {...f,runway:runwayInUse(field,wind).name};
}

function atDistance(f,old,points) {
  const route=taxiPath(points),d=progress(old,f.u,f.v)*route.length;
  // At brake release sample within the first straight. This preserves
  // the incoming runway heading even beside a very short turnoff.
  const span=f.phase==='taxi-in'?Math.min(18,4+2*d):18;
  const p=route.pose(d,span);
  return {x:p.x,y:p.z,yaw:p.way*180/Math.PI};
}

// An aborted departure brakes to taxi speed before the first link.
// A normal arrival starts from the touchdown mark farther along.
function arrival(f,field,stand,dir) {
  const rw=field.runways[0],abort=f.movement.approach==null,air=AIRFRAMES[f.type];
  const touch=abort?wayOn(field,bayOf(field,dir,stand.index),dir).start:(dir>0?rw.a:rw.b)+dir*AIM_POINT;
  const stop=abort?field.links[dir>0?1:field.links.length-2]-dir*65:
    touch+dir*(air.over**2-FLIGHT.taxi**2)/(2*air.brake);
  const old=wayIn(field,stand,dir,touch,stop).points;
  old[0]=[stop,rw.v];
  return {old,start:stop-rw.a,abort,touch,stop};
}

function returnToStand(field,index,points) {
  const basa=field.id==='BASA',lane=basa?-311:276;
  const sx=basa?[230,283,449][index]:405+61*index,sy=basa?-366:350;
  const side=points.at(-1)[0]<sx?-1:1,back=sy+field.side*34;
  points.push([sx+side*29,lane],[sx+side*29,back],[sx,back],[sx,sy]);
}

// Empty pavement on the native field, clear of the visiting aircraft's
// stands, fixed shelters and static airframes. Coordinates are metres
// along the active runway and to its right, as in FlightWorld.cpp.
export function peerGroundPose(f,field,stand) {
  const rw=field.runways[0], basa=field.id==='BASA', i=stand.index;
  const dir=f.runway===rw.low?1:-1, low=dir>0;
  const bay=bayOf(field,dir,i),[sx,sy]=basa?[[230,283,449][i],-366]:[405+61*i,350];
  const bx=basa?(low?87+26*i:2513-26*i):(low?217+62*i:3405-62*i);
  const by=basa?-123.5:343, lane=basa?-311:276;
  const pose=([x,y],yaw)=>({x,y,yaw});
  if(f.phase==='hold')return pose([bx,by],bay.heading-field.bearing);
  if(f.phase!=='taxi' && f.phase!=='taxi-in')return pose([sx,sy],-90*field.side);
  const head=[bx,by], tail=[sx,sy], link=low?38:2562;
  // Leave tread clearance at Basa's beveled edge. At Andersen 24L
  // the outer bay must turn before the apron ends at x=3442.
  const bend=basaLinks[low?0:1], slant=i===2?36:39;
  const outer=!basa && !low && i===0;
  const enter=basa?[head,[bx-dir*slant,by+slant],[link,by+slant]]:
    outer?[head,[3426,322],[3435,301]]:[head,[bx-dir*65,lane]];
  let old,points;
  if(f.phase==='taxi' && f.movement?.roll!=null) {
    const way=wayOn(field,bay,dir);
    old=way.points;
    points=basa?[...enter,[link,0]]:
      low?[...enter,[4,276],[-30,265],[-62,253],[-89,238],[-117,214],[-151,143],[-150,0]]:
      [...enter,[3444,276],[3486,272],[3509,256],[3531,211],[3532,0]];
    points.push([way.start-rw.a,0]);
  } else if(f.phase==='taxi') {
    old=wayToPad(field,stand,bay,dir).points;
    if(basa) {
      // Approach from the back of the pad and turn into the bay.
      // The outside bay has only ten metres of pavement beyond it.
      const turn=i===2?7:20, entry=bx+dir*turn;
      points=[tail,[sx,lane],...bend,[low?35:2560,-188],[entry,-188],[entry,by-turn],head];
    } else points=[tail,[sx,lane],[bx+dir*65,lane],head];
  } else {
    if(f.movement?.down!=null) {
      const leg=arrival(f,field,stand,dir);
      old=leg.old;
      const exit=basa?(low!==leg.abort?1654:948):(low?2139:1532);
      points=[[leg.start,0],[exit,0],[exit,lane]];
    } else {
      old=wayFromPad(field,stand,bay,dir).points;
      points=basa?[...enter,...bend.slice().reverse()]:enter;
      if(outer)points.push([3435,lane]);
    }
    returnToStand(field,i,points);
  }
  return atDistance(f,old,points);
}

// An early recall has no lift instant. Keep the camera on the same
// centreline as a normal launch even when the rules book the opposite
// runway. Use the original roll distance and turn only at brake release.
const rollOrigin={BASA:56.84,BAUTISTA:35,ANDERSEN:218}; // WatchLaunch::RollStart
function abandoned(f,field,stand,dir) {
  const origin=rollOrigin[field.id];
  const {old,touch,stop}=arrival(f,field,stand,dir);
  if(f.phase!=='taxi-in') {
    let x=origin+dir*(f.u-touch);
    if(f.phase==='roll' && f.movement.roll!=null) {
      // A recall can arrive after entering the runway. Match the normal
      // acceleration exactly until the last cancellable instant and ease
      // onto the actual wheel distance before the brakes engage.
      const air=AIRFRAMES[f.type],duration=air.unstick/air.push;
      const elapsed=f.t-f.movement.roll;
      const last=FLIGHT.abortBefore+f.movement.taxi-f.movement.roll;
      if(last>0) {
        const p=elapsed/duration;
        const normal=origin+29*elapsed*p+(35-origin)*p*p*(3-2*p);
        const blend=Math.max(0,Math.min(1,(elapsed-last)/4));
        x=normal+(x-normal)*blend*blend*(3-2*blend);
      }
    }
    return {x,y:0,yaw:0};
  }
  const start=origin+dir*(stop-touch);
  if(field.id==='BAUTISTA')return palawanReturn(f,old,start,true);
  const basa=field.id==='BASA',exit=basa?948:1532;
  const points=[[start,0],[exit,0],[exit,basa?-311:276]];
  returnToStand(field,stand.index,points);
  return atDistance(f,old,points);
}

// The observer uses the companion's pavement after touchdown. A return
// without a roll starts at the fixed holding camera in LaunchLine.h.
export function taxiInView(world,asset,flight) {
  const field=fieldOf(asset.home);
  if(!field || !flight)return;
  const movement=flight.movement;
  // At the exact braking instant roundoff can advance the movement
  // record one sample before the phase changes from roll to rollout.
  const rolling=flight.phase==='roll'||flight.phase==='rollout';
  const abort=(rolling || flight.phase==='taxi-in') &&
    movement?.lift==null && movement?.approach==null &&
    (movement?.down!=null || (rolling && movement?.roll!=null));
  if(!abort && flight.phase!=='taxi-in')return;
  const f=withRunway(world,asset,field,flight),stand=standOf(world,asset);
  const dir=f.runway===field.runways[0].low?1:-1;
  if(abort)return abandoned(f,field,stand,dir);
  if(f.movement?.down==null) {
    const old=wayFromPad(field,stand,bayOf(field,dir,stand.index),dir).points;
    if(field.id==='BASA')return atDistance(f,old,[[36.42,-100],[36.67,-84],[65,-88],[65,-138]]);
    if(field.id==='ANDERSEN')return atDistance(f,old,[[112,130.31],[166,71.07],[195,0],
      [-150,0],[-151,143],[-137,185],[-117,214],[-89,238],[-62,253],[-30,265],[4,276],
      [376,276],[376,384],[405,384],[405,350]]);
    return atDistance(f,old,[[-17.81,-109],[-17.68,-95],[-51,-95],[-51,-127]]);
  }
  if(field.id!=='BAUTISTA')return peerGroundPose(f,field,stand);
  const {old,start}=arrival(f,field,stand,dir);
  return palawanReturn(f,old,start,dir>0);
}

function palawanReturn(f,old,start,forward) {
  // Puerto Princesa has one resident. Backtrack on the centreline to
  // the western concrete return and stop on the apron south of the link.
  if(start<547)return atDistance(f,old,[[start,0],[547,0],[564,-4],[577,-14],
    [585,-31],[586,-180],[586,-224]]);
  const points=[[start,0]];
  if(forward)points.push([start+24,0],[start+72,12],[start+87,12],[start+99,0],[start+87,-12],
    [start+72,-12],[start+14,0]);
  points.push([618,0],[600,-9],[592,-18],[585,-31],[586,-180],[586,-224]);
  return atDistance(f,old,points);
}

// A visitor and a companion may cross on a shortened taxi route in the
// survey. Suppress the companion for just the overlapping part of the
// picture. Never shift the schedule or displace a booked runway movement.
const radius={F16:8,F22:10,F35:8,E3:24,KC130:21,C17:27,MQ9:10,MQ4:20,RQ4:20,RQ170:6,RQ180:20};
export function fieldBlue(world,sim,t,own,visitors) {
  const field=fieldOf(own.home);
  if(!field) return [];
  const rw=field.runways[0],rows=[];
  for(const f of blueNear(world,sim,t,new Set([field.id]))) {
    if(f.id===own.id || !AIRFRAMES[f.type])continue;
    const asset=world.assets.find(a=>a.id===f.id);
    const [u,v]=f.ground?[f.u,f.v]:fieldPoint(field,asset.home,f);
    const dock=f.ground && !['roll','rollout','lineup'].includes(f.phase);
    const pos=dock && field.id!=='BAUTISTA'?peerGroundPose(withRunway(world,asset,field,f),field,standOf(world,asset)):
      {x:u-rw.a,y:v-rw.v,yaw:f.heading-field.bearing};
    const {id,type,phase,agl,gear,pitch,bank}=f;
    const overlaps=a=>Math.abs(a.agl-agl)<10 &&
      Math.hypot(a.x-pos.x,a.y-pos.y)<radius[type]+radius[a.type]+2;
    if(visitors.some(overlaps)||rows.some(overlaps))continue;
    const running=!f.ground || !['parked','shutdown','lost'].includes(phase);
    // Preserve flightAt's actual support state. A parked aircraft can
    // be under repair, turning around, or ready for another task.
    const support=f.ground ? f.state||'' : '';
    rows.push({id,type,phase,...pos,agl,gear,pitch,bank,running,offset:lightOffset(id),support});
  }
  return rows;
}

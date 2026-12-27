// Same-field companion aircraft from blue-sight.js. Read only the motion
// already selected by the watch. The native aprons occupy different bays,
// so use the fraction travelled along a taxi leg to follow their pavement.
import {blueNear,FLIGHT} from './src/blue-flight.js';
import {AIRFRAMES,AIM_POINT,bayOf,fieldOf,fieldPoint,standOf,wayIn,wayOn,wayFromPad,wayToPad} from './src/blue-bases.js';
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

// Empty pavement on the native field, clear of the visiting aircraft's
// stands, fixed shelters and static airframes. Coordinates are metres
// along the active runway and to its right, as in FlightWorld.cpp.
function ramp(f,field,stand) {
  const rw=field.runways[0], basa=field.id==='BASA', i=stand.index;
  const dir=f.runway===rw.low?1:-1, low=dir>0;
  const bay=bayOf(field,dir,i),[sx,sy]=basa?[[230,283,449][i],-366]:[405+61*i,350];
  const bx=basa?(low?87+26*i:2513-26*i):(low?217+62*i:3405-62*i);
  const by=basa?-123.5:343, lane=basa?-311:276;
  const pose=([x,y],yaw)=>({x,y,yaw});
  if(f.phase==='hold')return pose([bx,by],bay.heading-field.bearing);
  if(f.phase!=='taxi' && f.phase!=='taxi-in')return pose([sx,sy],-90*field.side);
  const head=[bx,by], tail=[sx,sy], link=low?38:2562;
  const enter=basa?[head,[bx-dir*39,-84.5],[link,-84.5]]:[head,[bx-dir*65,lane]];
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
    points=basa?[tail,[sx,lane],[bx+dir*60,lane],[bx+dir*40,-166],head]:
      [tail,[sx,lane],[bx+dir*65,lane],head];
  } else {
    if(f.movement?.down!=null) {
      // An aborted departure brakes to taxi speed before the first link.
      // A normal arrival starts from the touchdown mark farther along.
      const abort=f.movement.approach==null,air=AIRFRAMES[f.type];
      const touch=abort?wayOn(field,bay,dir).start:(low?rw.a:rw.b)+dir*AIM_POINT;
      const stop=abort?field.links[low?1:field.links.length-2]-dir*65:
        touch+dir*(air.over**2-FLIGHT.taxi**2)/(2*air.brake);
      old=wayIn(field,stand,dir,touch,stop).points;
      old[0]=[stop,rw.v];
      const exit=basa?(low!==abort?1654:948):(low?2139:1532);
      points=[[stop-rw.a,0],[exit,0],[exit,lane]];
    } else {
      old=wayFromPad(field,stand,bay,dir).points;
      points=basa?[...enter,[link,-253],[low?80:2513,lane]]:enter;
    }
    const side=points.at(-1)[0]<sx?-1:1,back=sy+field.side*34;
    points.push([sx+side*29,lane],[sx+side*29,back],[sx,back],tail);
  }
  const route=taxiPath(points),d=progress(old,f.u,f.v)*route.length;
  const p=route.pose(d,18);
  return {x:p.x,y:p.z,yaw:p.way*180/Math.PI};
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
    const pos=dock && field.id!=='BAUTISTA'?ramp(f,field,standOf(world,asset)):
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

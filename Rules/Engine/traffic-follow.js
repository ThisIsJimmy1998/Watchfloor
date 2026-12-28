// The holding camera's optional ramp follow. Use the timetable, easing
// and handoff from 4242bba blue-sight.js, in native runway coordinates.
import {standBrakingAt,trafficAt,visitorActivity} from './src/blue-traffic.js';
import {flightAt} from './src/blue-flight.js';
import {FREE} from './src/sensor-aim.js';
import {LIMITS} from './src/sensor-horizon.js';
import {visitors} from './visitors.js';

const ease=x=>{const k=Math.max(0,Math.min(1,x));return k*k*(3-2*k);};
const signed=x=>(x%360+540)%360-180;
const degrees=180/Math.PI;
// Threshold link origins in LaunchLine.h. Measure from the same
// eye and heading as the native hold, including the oblique 06R link.
const pad={
  BASA:[36.42,-100,1.28,81], BAUTISTA:[-17.81,-109,.81,83],
  ANDERSEN:[112,130.31,54,-59.24]
};
const start=a=>a.movement.approach??a.movement.taxi;

export function followTraffic(world,sim,t,source,point,poses) {
  if(!['hold','parked'].includes(point.phase) || !poses.length)return;
  const base=source.home.id,move=flightAt(world,sim,source,t)?.movement;
  const [x,y,dx,dy]=pad[base];
  const bearing=p=>(Math.atan2(p.y-y,p.x-x)-Math.atan2(dy,dx))*degrees;
  const untilTaxi=(move?.release??move?.taxi??Infinity)-t;
  const turn=ease(untilTaxi/12),pullback=ease((untilTaxi-12)/6);
  const traffic=trafficAt(world,sim,t,base).sort((a,b)=>start(b)-start(a));
  const wide=FREE.ahead,level=-1.2;
  let pan=0,pitch=level,fov=wide,following=0,next;
  for(const a of traffic) {
    const active=visitorActivity(a,t),p=poses.find(o=>o.id===a.id);
    if(!active || !p)continue;
    const d=Math.hypot(p.x-x,p.y-y);
    if(d>=3500)continue;
    const arrival=ease((t-(a.movement.down??Infinity)+20)/20);
    const weight=ease((3500-d)/(1300-950*arrival))*active;
    const fighter=/^F/.test(a.type);
    const proximity=2*Math.atan2(fighter?17:34,d)*degrees;
    const lock=ease((d-130)/230);
    const long=Math.max(4,Math.min(wide,2*Math.atan2(fighter?47:86,d)*degrees));
    const zoom=lock*ease((2650-d)/580)*pullback;
    const lens=Math.min(56,Math.max(proximity,wide+zoom*(long-wide)));
    const elevation=Math.atan2(a.agl,d)*degrees+level*(1-lock);

    // Hand off after rotation. Re-sample the turn direction at handoff
    // so a visitor crossing behind the pad cannot reverse it on seek.
    const sinceLift=t-(a.movement.lift??Infinity),leave=ease((sinceLift-3)/7);
    const mix=weight*(1-following*leave);
    let delta=signed(bearing(p))-pan;
    if(next?.phase==='taxi' && mix>0 && mix<1) {
      const from=sinceLift>3?a.movement.lift+3:standBrakingAt(a,t);
      if(from!=null) {
        const anchor=visitors(world,sim,from,base);
        const lead=anchor.find(v=>v.id===a.id),other=anchor.find(v=>v.id===next.id);
        if(lead && other) {
          const arc=signed(bearing(lead)-bearing(other));
          delta=arc+signed(delta-arc);
        }
      }
    }
    pan+=delta*mix;
    pitch+=(elevation-pitch)*mix;
    fov+=(lens-fov)*mix;
    const opening=weight*ease(sinceLift/4)*ease((13-sinceLift)/4);
    fov+=(LIMITS.wide-fov)*following*Math.max(opening,4*mix*(1-mix));
    if(weight>=following)next=a;
    following=Math.max(following,weight);
  }
  if(!following || !turn)return;
  // Restore the native waiting lens as the last visitor fades or the
  // aircraft starts taxiing. A full lock uses the original 26° lens.
  const gain=following*turn;
  return {pan:signed(pan)*turn,pitch:level+(pitch-level)*turn-.8*(1-gain),
    fov:Math.min(LIMITS.wide,wide+(fov-wide)*turn)+(67-wide)*(1-gain)};
}

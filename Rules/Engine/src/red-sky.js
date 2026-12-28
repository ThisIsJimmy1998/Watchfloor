// Air traffic in the exercise. Every route is sampled in watch seconds,
// including ingress and egress. It has no dependency on the active camera.
import {roll, destination, toward, km, bearing} from './geo.js';

const DEG=180/Math.PI;
const TWO=Math.PI*2;

export function scoutFlight(world,id,base,from,until,type,ordered=from-1800) {
  const medium=type==='MALE';
  const offset=roll(world.seed,id+':phase')*TWO;
  const hand=roll(world.seed,id+':hand')<.5 ? -1 : 1;
  const radius=medium?4.8:11;
  const speed=medium ? .059 : .132;
  // Choose a patch of sky off the airfield, with the near arc passing
  // close enough to be seen from the flight line on a clear day.
  const centre=destination(world.bases[base],offset*DEG,radius*(1.12+.52*roll(world.seed,id+':offset')));
  const leg=Math.min(1800,from-ordered);
  return {id,type,base,from,until,start:from-leg,end:until+leg,centre,
    offset:offset+Math.PI,radius,speed,hand,alt:medium?5.2:12.7};
}

// An alert flight and its wingman. They follow the same curved route
// with a small separation in time and height. Even when the player is
// elsewhere the game can evaluate their positions at any watch second.
export function patrolFlight(world,system,ordered=0) {
  const from=system.from??0, until=system.until??world.duration;
  const leg=Math.min(880,Math.max(0,from-ordered));
  const offset=roll(world.seed,'cap:'+system.id)*TWO;
  return {id:system.id,type:'PATROL',from,until,start:from-leg,end:until+leg,
    centre:{lat:system.lat,lon:system.lon},offset,radius:20,speed:.188,
    alt:8.22,hand:roll(world.seed,'left:'+system.id)<.5?-1:1};
}

export function patrolPair(f,t) {
  const leader=scoutAt(f,t);
  if (!leader) return [];
  const wing=scoutAt(f,Math.max(f.start,t-1.24));
  const position=destination(wing,wing.heading-90*f.hand,.276);
  return [leader,{...wing,...position,id:f.id+'-2',alt:wing.alt+.062}];
}

// A straight arrival tangent to the turn. Ease angular velocity through
// a short transition on each end so the bank never snaps upright.
function trace(f,t) {
  const inside=Math.max(f.from,Math.min(f.until,t)), outside=t-inside;
  const rate=f.hand*f.speed/f.radius;
  const turn=f.offset+(inside-f.from)*rate;
  const k=Math.min(1,Math.abs(outside)/25);
  const bend=outside*rate*(1-k)**3;
  const a=turn+bend;
  const travel=outside*f.speed-bend*f.radius/f.hand;
  const e=f.radius*Math.sin(a)+f.hand*travel*Math.cos(a);
  const n=f.radius*Math.cos(a)-f.hand*travel*Math.sin(a);
  const tilt=(1-k)**2*(1+2*k);
  return {e,n,bank:f.hand*tilt*(f.type==='PATROL'?10:f.type==='MALE'?6:9)};
}

function placeOf(f,p) {
  return destination(f.centre,Math.atan2(p.e,p.n)*DEG,Math.hypot(p.e,p.n));
}

// An already airborne flight moves from the exact point where the old
// patrol ended to the entry point of its new orbit. Earlier frames never
// depend on a later reassignment.
function transferAt(f,t) {
  const entry=placeOf(f,trace(f,f.from));
  return toward(f.transfer,entry,km(f.transfer,entry)*(t-f.start)/(f.from-f.start));
}

export function scoutPosition(f,t) {
  if (t<f.start || t>=f.end) return null;
  return {...(f.transfer && t<f.from ? transferAt(f,t) : placeOf(f,trace(f,t))),alt:f.alt};
}

export function scoutAt(f,t) {
  if (t<f.start || t>=f.end) return null;
  if (f.transfer && t<f.from) {
    const place=transferAt(f,t);
    return {...place,id:f.id,side:'red',role:'patrol',type:f.type,alt:f.alt,bank:0,
      heading:bearing(place,placeOf(f,trace(f,f.from))),phase:'inbound'};
  }
  const p=trace(f,t),a=trace(f,t-.25),b=trace(f,t+.25);
  const place=placeOf(f,p);
  return {...place,id:f.id,side:'red',role:f.type==='PATROL'?'patrol':'scout',type:f.type,alt:f.alt,bank:p.bank,
    heading:(Math.atan2(b.e-a.e,b.n-a.n)*DEG+360)%360,phase:t<f.from?'inbound':t<f.until?'orbit':'outbound'};
}

// Theatre-scale satellite looks. These are short, abstract game windows,
// never a copy of a player's actual overpass or their tasking. Stay below
// Blue's count of public opportunities even on light-load exercises.
export function skyWindows(seed,duration,sectors,available,blueLooks) {
  const capacity=Math.min(3,Math.max(0,available-1),Math.floor(available*.45));
  if (!capacity || !sectors.length) return [];
  const count=Math.min(Math.floor(.45*blueLooks),Math.round(capacity*duration/14400));
  const visits=[];
  for (let i=0;i<count;i++) {
    const sat='ORBIT-'+(i%capacity+1);
    const n=Math.floor(i/sectors.length),k=i%sectors.length;
    const sector=sectors[(k+Math.floor(roll(seed,'sweep:'+n)*sectors.length))%sectors.length];
    const t=60*Math.floor((i+.1+.8*roll(seed,sat+':look:'+i))*duration/(60*count));
    visits.push({id:sat+'-'+i,sat,sector,from:t,until:Math.min(t+240,duration)});
  }
  return visits;
}

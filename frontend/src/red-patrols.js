// Patrols are additional game pieces. They never change a requirement's
// answer, recorded track, evidence anchors or identity. Keep a history
// of course changes so a new decision cannot move a ship in an old photo.
import {km,destination,roll} from './geo.js';
import {scoutAt,patrolPair} from './red-sky.js';

const DEG=180/Math.PI;
const KNOT=1.852/3600;
const TAU=2*Math.PI;

// Fictional circuits around the exercise's sectors. At the landward
// location the entire circuit is offshore. Each has an ordinary patrol
// vessel and a second hull which can be called in from farther out.
export function patrolsFor(world) {
  const squadron=[];
  for (const s of Object.values(world.sectors)) {
    const anchor=s.id==='C' ? destination(s,177,44) : s;
    const offshore=s.id==='C' ? 32 : 38;
    for (let i=0;i<2;i++) {
      const id='RED-'+s.id+'-'+(i+1);
      const radius=i ? offshore : 16.5;
      const rate=(i ? -1:1)*(13+roll(world.seed,id+':speed')*4)*KNOT;
      const angle=TAU*roll(world.seed,id+':angle');
      squadron.push({id,sector:s.id,anchor:{lat:anchor.lat,lon:anchor.lon},reserve:!!i,
        kind:i?'destroyer':'frigate',radius,rate,
        changes:[{t:0,duration:1,from:radius,to:radius,angle,reason:'patrol'}]});
    }
  }
  return squadron;
}

// Cubic radial change and its integral for the heading. Interpolating
// the angular rates keeps position, velocity and wake direction smooth
// through an order, without stepping any simulation on the render thread.
function course(ship,t) {
  let index=ship.changes.length-1;
  while (index>0 && ship.changes[index].t>t) index--;
  const change=ship.changes[index], {from,to,duration,angle}=change;
  const elapsed=Math.max(0,t-change.t),u=Math.min(1,elapsed/duration);
  const blend=u*u*(3-2*u),average=u*u*u*(1-.5*u);
  const w0=ship.rate/from, w1=ship.rate/to;
  const a=angle+duration*(u*w0+average*(w1-w0))+w1*Math.max(elapsed-duration,0);
  const radius=from+(to-from)*blend,radial=(to-from)*6*u*(1-u)/duration;
  const tangential=radius*(w0+(w1-w0)*blend);
  return {angle:a,radius,heading:a+Math.atan2(tangential,radial),
    kn:Math.hypot(tangential,radial)/KNOT,reason:change.reason};
}

export function patrolAt(ship,t) {
  const p=course(ship,t);
  return {id:ship.id,kind:ship.kind,sector:ship.sector,side:'red',kn:p.kn,
    course:((p.heading*DEG%360)+360)%360,assignment:p.reason,
    ...destination(ship.anchor,p.angle*DEG,p.radius)};
}

function redirect(ship,t,to,duration,reason,basis) {
  const at=course(ship,t);
  if (Math.abs(at.radius-to)<.01) return false;
  ship.changes.push({t,angle:at.angle,from:at.radius,to,duration,reason,basis});
  return true;
}

export function reviewPatrols(fleet,t,forecast) {
  const moves=[];
  for (const ship of fleet) {
    const last=ship.changes.at(-1);
    if (ship.reserve || t<last.t+last.duration) continue;
    const p=forecast.find(o=>o.sector===ship.sector);
    const suspicious=(p?.confidence||0)>=.35;
    const radius=suspicious?11.25:ship.radius;
    if (!redirect(ship,t,radius,3600,suspicious?'investigate':'patrol',p?.reports||[])) continue;
    moves.push({id:ship.id,sector:ship.sector,reason:ship.changes.at(-1).reason});
  }
  return moves;
}

export function deployPicket(fleet,sector,t,from,until,basis) {
  const ship=fleet.find(v=>v.reserve && v.sector===sector);
  if (!ship) return null;
  const last=ship.changes.at(-1);
  // A second order can arrive as the previous picket is sailing back.
  // Start from its actual position, never from the stock circuit.
  if (t<last.t) return null;
  redirect(ship,t,23,Math.max(60,from-t),'picket',[basis]);
  redirect(ship,until,ship.radius,8400,'return',[]);
  return ship.id;
}

// Substitute the live position only when a scenario has given that
// ship an active role. Cached effect records remain immutable.
export function positioned(sim,system,t) {
  if (system.sortie) {
    const flight=sim.redWatch?.fighters?.find(f=>f.id===system.sortie);
    const p=flight && scoutAt(flight,t);
    return p ? {...system,lat:p.lat,lon:p.lon} : system;
  }
  if (!system.patrol && system.kind!=='ship_sam') return system;
  const ship=sim.redWatch?.fleet?.find(v=>system.patrol ? v.id===system.patrol :
    !system.event && v.sector===system.sector && !v.reserve);
  if (!ship) return system;
  const {lat,lon}=patrolAt(ship,t);
  return {...system,lat,lon};
}

// No hidden list of future contacts in a view or a saved exposure. Only
// pass poses for hulls and aircraft that may enter this particular lens.
export function nearbyRed(sim,view,t) {
  const w=sim?.redWatch;
  if (!w) return {};
  const near=(p,r)=>km(view.at,p)<r || !!(view.free && km(view.free,p)<r);
  const reach=view.free?92:Math.min(170,(view.extent||0)/1000*(view.orbital ? .88 : 2.2)+5);
  const redShips=[],redAir=[];
  for (const ship of w.fleet || []) {
    if (!near(ship.anchor,reach+ship.radius)) continue;
    const p=patrolAt(ship,t);
    if (near(p,reach)) redShips.push(p);
  }
  // Rectified ground imagery has no airborne layer. Free sights show a
  // passing aircraft at its own altitude without a label or a lock.
  if (view.free) for (const f of w.fighters||[]) {
    for(const p of patrolPair(f,t)) if(near(p,56)) redAir.push(p);
  }
  if (view.free) for (const f of w.flights||[]) {
    const p=scoutAt(f,t);
    if (p && near(p,46)) redAir.push(p);
  }
  return {...(redShips.length?{redShips}:{}),...(redAir.length?{redAir}:{})};
}

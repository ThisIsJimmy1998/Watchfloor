// Patrols are additional game pieces. They never change a requirement's
// answer, recorded track, evidence anchors or identity. Keep a history
// of course changes so a new decision cannot move a ship in an old photo.
import {km,bearing,destination,roll,R_EARTH} from './geo.js';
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
  const w0=change.angular ?? ship.rate/from, w1=ship.rate/to;
  const a=angle+duration*(u*w0+average*(w1-w0))+w1*Math.max(elapsed-duration,0);
  // An order during a return leg inherits both velocity components.
  // Ease out of the old radial motion over two minutes, then follow the
  // new circuit. The correction and its derivative vanish at the join.
  const turn=Math.min(1,elapsed/120), drift=change.radial ?? 0;
  const radius=from+(to-from)*blend+drift*elapsed*(1-turn)**2;
  const radial=(to-from)*6*u*(1-u)/duration+drift*(1-turn)*(1-3*turn);
  const angular=w0+(w1-w0)*blend;
  const tangential=R_EARTH*Math.sin(radius/R_EARTH)*angular;
  return {angle:a,radius,angular,radial,offset:Math.atan2(tangential,radial),
    kn:Math.hypot(tangential,radial)/KNOT,reason:change.reason};
}

export function patrolAt(ship,t) {
  const p=course(ship,t), point=destination(ship.anchor,p.angle*DEG,p.radius);
  // The radial bearing at the hull differs from the bearing at the centre.
  const heading=bearing(point,ship.anchor)+180+p.offset*DEG;
  return {id:ship.id,kind:ship.kind,sector:ship.sector,side:'red',kn:p.kn,
    course:(heading+360)%360,assignment:p.reason,...point};
}

function redirect(ship,t,to,duration,reason,basis) {
  const at=course(ship,t);
  if (Math.abs(at.radius-to)<.01 && at.reason===reason) return false;
  ship.changes.push({t,angle:at.angle,angular:at.angular,radial:at.radial,
    from:at.radius,to,duration,reason,basis});
  return true;
}

export function reviewPatrols(fleet,t,forecast,plan) {
  const moves=[];
  for (const ship of fleet) {
    const last=ship.changes.at(-1);
    if (ship.reserve || t<last.t+last.duration) continue;
    const p=forecast.find(o=>o.sector===ship.sector);
    const threshold=plan==='screen' || plan==='recon' ? .2 : plan==='deceive' ? .55 : .35;
    const suspicious=(p?.confidence||0)>=threshold;
    const radius=suspicious?11.25:ship.radius;
    if (!redirect(ship,t,radius,3600,suspicious?'investigate':'patrol',p?.reports||[])) continue;
    moves.push({id:ship.id,sector:ship.sector,reason:ship.changes.at(-1).reason});
  }
  return moves;
}

// A cubic change peaks at 1.5 times its mean radial speed. Reserve
// enough time for that component to stay under nine knots while on
// circuit. An existing commitment lasts until the scheduled return.
export function picketTransit(ship,t) {
  if (!ship?.reserve || t<ship.changes.at(-1).t) return null;
  const distance=Math.abs(course(ship,t).radius-23);
  return Math.max(120,Math.ceil(1.5*distance/(9*KNOT)));
}

export function deployPicket(fleet,sector,t,from,until,basis) {
  const ship=fleet.find(v=>v.reserve && v.sector===sector);
  const transit=picketTransit(ship,t);
  if (transit==null || from-t<transit || until<=from) return null;
  redirect(ship,t,23,from-t,'picket',[basis]);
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

import {km, destination} from './geo.js';
import {scoutAt} from './red-sky.js';

// The same local patrols drawn in the forward camera can challenge a
// collector. Checking the current feed never inspects a future position.
export function challengingPatrol(sim, at, t) {
  if (!at?.order || at.lost || at.damaged || at.alt < 1 ||
      !['station','transit'].includes(at.phase)) return null;
  let nearest = null, range = 56;
  for (const f of sim.redWatch?.fighters || []) {
    if (t < f.from || t >= f.until) continue;
    const fighter = scoutAt(f,t);
    if (!fighter) continue;
    const distance = Math.hypot(km(fighter,at), fighter.alt-at.alt);
    if (distance > range) continue;
    nearest = f.id;
    range = distance;
  }
  return nearest;
}

// Formation relative to the collector. The lead overtakes on the left,
// crosses the nose and banks away. The second jet follows in trail.
export function flybyPair(event, eye, heading, t) {
  const pair = [];
  for (let i=0;i<2;i++) {
    const s = t-event.t-i*5;
    if (s < -5 || s > 65) continue;
    const bend = Math.max(0, s-5), side = i ? -1 : 1;
    const forward = .125 + .043*s + .0018*bend*bend;
    const right = side * (-.061 + .013*s + .0025*bend*bend);
    const angle = Math.atan2(side*(.013+.005*bend), .043+.0036*bend)*180/Math.PI;
    const p = destination(destination(eye,heading,forward), heading+90,right);
    pair.push({...p,id:event.patrol+(i?'-2':''), side:'red', role:'patrol', type:'PATROL',
      phase:'intercept', alt:eye.alt/1000+.006+i*.012+.012*bend, heading:heading+angle,
      bank:-side*34*Math.min(1,bend/2)*Math.max(0,1-bend/18),pitch:3+Math.min(6,bend)});
  }
  return pair;
}

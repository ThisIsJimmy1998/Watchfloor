// Red can change a group's route, never its identity or the evidence already
// collected. The model sees two course choices. Only the simulation computes
// their waypoints, timing, sensor truth and the error of later observations.
import {bearing, destination, dtg, km} from './geo.js';
import {positionAt} from './timeline.js';
import {isMoving, afloat, KNOT_KMH, STOPPED_KN, divertTrack, rejoinsAt, trackState} from './tracks.js';

// Match the underway OPFOR variants and operating areas in watchfloor/tracks.py.
// No orders to civilian shipping, drifting groups, anchored barriers or empty seas.
const groups = {
  COMBATANTS: {name:'GROUP-TERN', radius:300, variants:['true','different']},
  SAG:        {name:'GROUP-KITE', radius:42, variants:['true']},
  SORTIE:     {name:'GROUP-PETREL', radius:260, variants:['true','different']},
  BARRIER:    {name:'GROUP-GULL', radius:3, variants:['different']}
};

function legFor(p, t) {
  // Leave time for the turn. Never change the harbour departure, or extend a
  // diversion onto another leg. Rejoin at an existing waypoint on schedule.
  const ready = t + 120;
  const minimum = p.key === 'BARRIER' ? 450 : 1200;
  for (let i=0; i<p.track.length-1; i++) {
    const a=p.track[i], end=p.track[i+1];
    if (p.leaves != null && a.t <= p.leaves) continue;
    const from = Math.max(ready, a.t);
    if (from > ready + minimum || from >= p.deadline) return null;
    if (end.t - from < minimum) continue;
    const start = from === a.t ? a : positionAt(p.track, from);
    const distance = km(start, end);
    if (distance * 3600 / (end.t-from) < STOPPED_KN * KNOT_KMH) return null;
    return {start, end, distance};
  }
  return null;
}

function choices(world, sim, t) {
  const result = [];
  for (const p of sim.pirs) {
    const group = groups[p.key];
    if (!group?.variants.includes(p.variant) || !isMoving(world,p) || !afloat(world,p,t) ||
        t < p.issued || t >= p.deadline || t < rejoinsAt(p.track)) continue;
    const leg = legFor(p,t);
    if (!leg) continue;
    const {start,end,distance} = leg;
    const at = (start.t + end.t)/2;
    const middle = positionAt(p.track,at);
    // Generator checks at <=5 km intervals with 15 km coast clearance and
    // 22 km separation from other sites. Stay within 6 km of that corridor,
    // well inside those margins even between samples. No stacking deviations.
    const offset = Math.min(6, .22*distance);
    const reach = p.motion.top_kn * KNOT_KMH * (at-start.t)/3600;
    for (const [side,angle] of [['port',-90],['starboard',90]]) {
      const turn = {t:at, ...destination(middle,bearing(middle,end)+angle,offset)};
      if (km(p,turn)>group.radius || turn.lat<5 || turn.lat>25 || turn.lon<105 || turn.lon>127 ||
          km(start,turn)>reach || km(turn,end)>reach) continue;
      const move = {type:'REROUTE', target:group.name, provenance:group.name+'-'+side.toUpperCase(),
        sector:p.sector, label:'Divert to '+side,
        rationale:`Shift ${group.name} to ${side} in sector ${p.sector} for ${Math.round((end.t-start.t)/60)} minutes to complicate reacquisition.`};
      result.push({move,p,start,turn,end});
    }
  }
  return result;
}

export const routeOptions = (world,sim,t) => choices(world,sim,t).map(c=>c.move);

// Only the final replay resolves the public group name to a true position.
export function groupAt(sim, name, t) {
  const p = sim.pirs.find(q=>q.track && groups[q.key]?.name===name);
  return p && trackState(p.track,t);
}

// Preserve the seeded observation error, delivery lag and the source's
// estimated course/speed (based on the suspected activity, not privileged
// knowledge of this group's actual type). Never relocate a prior reckoning.
function revisedReport(r, previous, track, from, until) {
  if (r.kind==='reckoned' || r.t<=from || r.t>=until) return r;
  const old = positionAt(previous,r.t);
  const at = destination(positionAt(track,r.t),bearing(old,r),km(old,r));
  return {...r,lat:+at.lat.toFixed(4),lon:+at.lon.toFixed(4)};
}

export function reroute(world,sim,t,order) {
  if (order?.type!=='REROUTE') return null;
  const choice = choices(world,sim,t).find(({move})=>move.target===order.target && move.provenance===order.provenance);
  if (!choice) return null;
  const {move,p,start,turn,end} = choice;
  const parent = p.of && sim.pirs.find(q=>q.id===p.of);
  if (world.pirs.includes(parent || p) || (p.of && !parent?.parts?.moving)) return null;
  const previous = p.track;
  p.track = divertTrack(previous,start,turn,end);
  p.reports = p.reports.map(r=>revisedReport(r,previous,p.track,start.t,end.t));
  p.aim?.forget();
  if (parent) {
    // A copied requirement can be read through movingPart again, including
    // in grading. Keep its nested view in step without touching the seed.
    p.parts = parent.parts = {...parent.parts,moving:{...parent.parts.moving,track:p.track,reports:p.reports}};
  }
  const offset = km(turn,positionAt(previous,turn.t));
  return {label:move.label,from:start.t,until:end.t,
    effect:`Changed course at ${dtg(start.t)}, moved ${offset.toFixed(1)} km off the original line and rejoined at ${dtg(end.t)}.`};
}

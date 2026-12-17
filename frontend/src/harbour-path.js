// Local civilian scenery, evaluated directly at the picture's watch time.
// Coordinates are [east, south, optional height] in the scene's own metres.
// A straight lane may cross sloping bridge approaches. Horizontal bends
// are tangent arcs, so a cab's front and rear follow the same smooth turn.
const PI = Math.PI;
const wrap = (t, span) => ((t % span) + span) % span;
const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
const blend = (a,b,t) => a.map((v,i) => v + t*(b[i]-v));

function corner(a,b,c,radius) {
  if (!a || !c || !radius) return {enter:b, leave:b};
  const start = Math.atan2(b[1]-a[1], b[0]-a[0]);
  const end = Math.atan2(c[1]-b[1], c[0]-b[0]);
  const turn = Math.atan2(Math.sin(end-start), Math.cos(end-start));
  if (Math.abs(turn) < .001) return {enter:b, leave:b};
  if (Math.abs(turn) > PI-.001) throw new Error('Provide room to turn between lane segments');
  const before = distance(a,b), after = distance(b,c), tangent = Math.tan(.5*Math.abs(turn));
  // Keep a sliver of straight road between the tightest adjacent corners.
  const trim = Math.min(radius*tangent, .46*before, .46*after);
  return {enter:blend(b,a,trim/before), leave:blend(b,c,trim/after),
    start, turn, length:trim/tangent*Math.abs(turn)};
}

export function harbourPath(points, {height=0, radius=1, loop=false}={}) {
  const line = [];
  for (const [x,z,y=height] of points) {
    const p = [x,z,y];
    if (!line.length || distance(line.at(-1),p) > .001) line.push(p);
  }
  if (loop && line.length > 1 && distance(line[0],line.at(-1)) < .001) line.pop();
  if (line.length < (loop ? 3 : 2)) throw new Error('Lane is too short');
  const joins = line.map((p,i) => corner(line[i-1] ?? (loop && line.at(-1)), p,
    line[i+1] ?? (loop && line[0]), radius));
  const spans = [];
  let length = 0;
  function add(a,b,run,start,turn=0) {
    if (run > .0001) spans.push({x:a[0],z:a[1],y:a[2],rise:b[2]-a[2],
      start,turn,run,offset:length});
    length += run;
  }
  for (let i=0; i<joins.length; i++) {
    const here = joins[i], next = joins[i+1] || (loop && joins[0]);
    if (here.turn) add(here.enter, here.leave, here.length, here.start, here.turn);
    if (next) {
      const a = here.leave, b = next.enter;
      add(a,b,distance(a,b),Math.atan2(b[1]-a[1], b[0]-a[0]));
    }
  }
  const xs = line.map(p => p[0]), zs = line.map(p => p[1]);
  const x = (Math.min(...xs)+Math.max(...xs))*.5, z = (Math.min(...zs)+Math.max(...zs))*.5;
  const reach = Math.max(...line.map(p => Math.hypot(p[0]-x,p[1]-z)));

  function at(s, out={}, side=0) {
    let lo = 0, hi = spans.length;
    while (hi-lo > 1) {
      const i = (lo+hi)>>1;
      if (s < spans[i].offset) hi = i;
      else lo = i;
    }
    const part = spans[lo], {run,start,turn} = part;
    const along = Math.max(0, Math.min(run,s-part.offset));
    const angle = start + turn * (along/run);
    const dx = Math.cos(angle), dz = Math.sin(angle);
    if (turn) {
      out.x = part.x + (dz-Math.sin(start))*run/turn;
      out.z = part.z + (Math.cos(start)-dx)*run/turn;
    } else {
      out.x = part.x + dx*along;
      out.z = part.z + dz*along;
    }
    out.x -= dz*side;
    out.z += dx*side;
    out.y = part.y + part.rise*(along/run);
    out.yaw = -angle;
    out.pitch = Math.atan2(part.rise,run);
    return out;
  }
  return {length, loop, x, z, reach, at};
}

// Pedestrians on a short open walk pause to turn at each end. Elsewhere
// a circuit closes on itself, or a road continues beyond the scenery.
// Phase is a fraction of the trip. Distance is the distance walked or
// driven, independent of how many pictures were drawn along the way.
export function trip(path, {kind='pedestrian', variant=0, speed=1.3, phase=0,
  reverse=false, side=0, pause, proxy=false}={}) {
  const walking = kind === 'pedestrian';
  const backAndForth = walking && !path.loop;
  const rest = pause ?? (backAndForth ? 3 : 0);
  if (!(speed > 0) || !(rest >= 0)) throw new Error('Invalid travel time');
  const {length} = path;
  const ramp = rest > 0 || backAndForth ? Math.min(walking ? .64 : 2.1, length/speed) : 0;
  const travel = length/speed + ramp;
  const leg = travel + rest;
  const duration = backAndForth ? 2*leg : leg;
  function at(time, out={}) {
    const absolute = time + phase*duration;
    const elapsed = wrap(absolute, duration);
    const away = elapsed < leg;
    const t = away ? elapsed : elapsed-leg;
    const u = Math.min(t, travel), left = travel-u;
    // A constant-speed middle with identical acceleration and braking.
    let along = speed * (u - ramp*.5);
    if (u < ramp) along = speed*u*u/(2*ramp);
    else if (left < ramp) along = length - speed*left*left/(2*ramp);
    const backwards = away === reverse;
    path.at(backwards ? length-along : along, out, side);
    if (backwards) { out.yaw += PI; out.pitch *= -1; }
    if (walking) out.pitch = 0;
    if (backAndForth && t > travel) {
      const turn = Math.min(1.4, rest);
      const f = Math.max(0, Math.min(1,(t-travel-(rest-turn)*.5)/turn));
      out.yaw += PI*f*f*(3-2*f);
    }
    out.speed = ramp ? speed*Math.min(1,u/ramp,left/ramp) : speed;
    out.distance = length * Math.floor(absolute/leg) + along;
    out.time = time;
    return out;
  }
  const size = walking ? 2 : kind === 'truck' ? 7 : 4;
  return {kind,variant,path,size,side,proxy,duration,at};
}

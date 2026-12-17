// Analytic local traffic. The same watch time always addresses the same
// vehicles, even when returning to a street after a long absence.
import {drivePath, onRoad} from './airfield-path.js';
import {inSight} from './observed.js';

function hash(n) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}

// Reject a whole part of a street with one conservative circle test.
// Distance along an arc bounds the straight-line distance from its
// midpoint even while a car brakes and accelerates through a corner.
function sections(route, speed) {
  const out = [], {duration, length} = route;
  const n = Math.max(1, Math.ceil(duration * speed / 220));
  let start = 0, path = 0;
  const pose = {};
  for (let i = 1; i <= n; i++) {
    const end = duration * i / n;
    const stop = i === n ? length : onRoad(route, end, pose).distance;
    const {x, z, distance} = onRoad(route, (start + end) * .5, pose);
    const size = 4 + Math.max(distance - path, stop - distance);
    out.push({x, z, size, start, end});
    start = end;
    path = stop;
  }
  return out;
}

function prepare(road, index, defaults) {
  const {width = 7, speed = 10, surface, lane, closed = false, seed = index + 1,
    period = defaults.period ?? 23, limit = defaults.limit ?? 2.6} = road;
  const points = [];
  for (const [x, z, y = 0] of road.points) {
    const last = points.at(-1);
    if (!last || Math.hypot(x - last[0], z - last[1]) > .01) points.push([x, z, y]);
  }
  if (closed && points.length > 1 && Math.hypot(points[0][0] - points.at(-1)[0], points[0][1] - points.at(-1)[1]) < .01)
    points.pop();
  if (points.length < (closed ? 3 : 2) || !(speed > 0 && period > 0 && width > 0)) return;
  const route = drivePath(points, width, speed, closed, surface, lane);
  if (!route || !(route.duration > 0 && Number.isFinite(route.duration))) return;
  // Keep a whole number of arrivals in a lap. This slightly slows a
  // fleet instead of leaving one short, unsafe gap at the time seam.
  const count = Math.ceil(route.duration / period);
  const spacing = route.duration / count, rate = spacing / period;
  const phase = road.phase ?? period * hash(seed + 113) / 4294967296;
  return {route, count, spacing, rate, phase, seed, period, limit, kind: road.kind, fleet: road.fleet, blocks: sections(route, speed)};
}

// Roads use points [x,z,y] in local metres, speed in m/s, period and
// phase in seconds. A closed loop defaults to the centreline. An open
// road travels out and back. A signed lane offset is positive to the right.
// For a mixed fleet, assign a body once by vehicle ordinal. The same
// vehicle then keeps it across laps, observation boundaries and replays.
// emit(pose,seed,kind) borrows one reused pose for the duration of the call.
export function roadTraffic(roads, emit, defaults = {}) {
  const lanes = roads.map((road, i) => prepare(road, i, defaults)).filter(Boolean);
  const pose = {};
  function update(t, view) {
    if (!view) return;
    for (const lane of lanes) {
      const {route, count, period, phase, rate, spacing, seed, limit} = lane;
      const tick = (t + phase) / period, cycle = Math.floor(tick);
      const position = (tick - cycle) * spacing;
      for (const block of lane.blocks) {
        if (!inSight(view, block.x, block.z, block.size, limit)) continue;
        const first = Math.max(0, Math.ceil((block.start - position) / spacing));
        const end = Math.min(count, Math.ceil((block.end - position) / spacing));
        for (let j = first; j < end; j++) {
          onRoad(route, position + spacing * j, pose);
          if (!inSight(view, pose.x, pose.z, 4, limit)) continue;
          pose.speed *= rate;
          const ordinal = ((j - cycle) % count + count) % count;
          const kind = lane.fleet?.length ? lane.fleet[ordinal % lane.fleet.length] : lane.kind;
          emit(pose, hash(seed * 65537 + ordinal), kind);
        }
      }
    }
  }
  update.count = lanes.reduce((sum, lane) => sum + lane.count, 0);
  return update;
}

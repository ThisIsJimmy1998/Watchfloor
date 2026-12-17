// Local road travel in metres, independent of frame rate. The picture can
// return to any watch time without simulating intermediate stops or turns.
// Road points are [x, z, pavement height] in the site's own coordinates.
const braking = 1.75;
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Trim each straight at the tangent to its corner. Use a larger radius
// on shallow turns while keeping both lanes inside the paved width.
function bends(points, width, offset, closed) {
  const n = points.length;
  return points.map(([x, z, y], i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n];
    const before = distance(a, points[i]), after = distance(points[i], b);
    const u = (x - a[0]) / before, v = (z - a[1]) / before;
    const dx = (b[0] - x) / after, dz = (b[1] - z) / after;
    const angle = Math.atan2(u * dz - v * dx, u * dx + v * dz);
    if (!closed && (i === 0 || i === n - 1)) {
      const span = Math.min(i ? before : after, 48) * .25;
      return {dx, dz, span, radius: 0, angle: 0, x, z, y};
    }
    if (Math.abs(angle) < .00001) return {dx, dz, span: 0, radius: 0, angle: 0, x, z, y};
    const half = Math.abs(angle) * .5, tangent = Math.tan(half);
    const shift = Math.abs(offset);
    const room = (width * .34 - shift * Math.cos(half)) / (1 - Math.cos(half));
    const r = Math.min(84, Math.max(shift + 1.15, room),
      .38 * Math.min(before, after) / tangent);
    return {dx, dz, span: r * tangent, radius: Math.sign(angle) * r, angle, x, z, y};
  });
}

// A car following one lane goes back along the other after a slow turn.
// On a closed street it carries straight on over the starting point.
function lane(route, points, width, offset, closed) {
  const corners = bends(points, width, offset, closed);
  const n = corners.length;
  const end = closed ? n : n - 1;
  for (let i = 0; i < end; i++) {
    const a = corners[i], b = corners[(i + 1) % n];
    const {dx, dz} = a, yaw = Math.atan2(dz, dx);
    const x = a.x + dx * a.span - dz * offset, z = a.z + dz * a.span + dx * offset;
    const length = distance(points[i], points[(i + 1) % n]);
    const grade = (b.y - a.y) / length, from = a.y + grade * a.span, to = b.y - grade * b.span;
    const straight = length - a.span - b.span;
    route.push({x, z, y: from, yaw, grade, length: straight, radius: 0});
    if (!closed && i === n - 2) {
      route.push({x: x + dx * straight, z: z + dz * straight, y: to,
        yaw, grade: 0, length: Math.PI * Math.abs(offset), radius: -offset});
    } else if (b.angle) {
      const c = corners[(i + 2) % n];
      const next = distance(points[(i + 1) % n], points[(i + 2) % n]);
      const rise = b.y + (c.y - b.y) * b.span / next - to;
      const radius = b.radius - offset, turn = radius * b.angle;
      route.push({x: x + dx * straight, z: z + dz * straight, y: to,
        yaw, grade: rise / turn, length: turn, radius});
    }
  }
}

// The arc limits lateral acceleration. Carry its speed backwards along
// the approach and forward around the exit. A second circuit propagates
// each limit through the seam where the route starts again.
function timetable(parts, speed) {
  const n = parts.length;
  const limits = parts.map(({radius}) => radius ? Math.min(speed, Math.sqrt(Math.abs(radius) * 1.96)) : speed);
  const joints = limits.map((limit, i) => Math.min(limits[(i + n - 1) % n], limit));
  for (let i = 0; i < n * 2; i++) {
    const a = i % n, b = (i + 1) % n;
    joints[b] = Math.min(joints[b], Math.sqrt(joints[a] ** 2 + 2 * braking * parts[a].length));
  }
  for (let i = n * 2 - 1; i >= 0; i--) {
    const a = i % n, b = (i + 1) % n;
    joints[a] = Math.min(joints[a], Math.sqrt(joints[b] ** 2 + 2 * braking * parts[a].length));
  }
  let time = 0, path = 0;
  for (let i = 0; i < n; i++) {
    const p = parts[i], from = joints[i], to = joints[(i + 1) % n];
    const peak = Math.min(limits[i], Math.sqrt(braking * p.length + .5 * (from ** 2 + to ** 2)));
    const up = Math.max(0, (peak - from) / braking), down = Math.max(0, (peak - to) / braking);
    const cruise = Math.max(0, (p.length - .5 * (up * (from + peak) + down * (to + peak))) / peak);
    const duration = up + cruise + down;
    Object.assign(p, {time, path, duration, from, to, up, down, peak});
    time += duration;
    path += p.length;
  }
  return {parts, duration: time, length: path};
}

// Stand the axle pair on the deck at a crest or at the toe of a ramp.
// On the hillside the two lanes are at different heights even when they
// share a station. Read the actual triangle under each wheel once, keep
// the compact profiles and let the terrain's full sampler be released.
function pavement(parts, surface) {
  const axle = 1.38, track = .81;
  for (let i = 0, n = parts.length; i < n; i++) {
    const p = parts[i], prev = parts[(i + n - 1) % n], next = parts[(i + 1) % n];
    if (Math.max(Math.abs(p.grade), Math.abs(prev.grade), Math.abs(next.grade)) < .00001) continue;
    const count = Math.ceil(p.length / 1.2);
    const heights = new Float32Array(3 * (count + 1));
    for (let k = 0; k <= count; k++) {
      const u = p.length * k / count, a = p.yaw, r = p.radius, b = r ? a + u / r : a;
      const dx = Math.cos(b), dz = Math.sin(b);
      const x = p.x + (r ? r * (dz - Math.sin(a)) : u * dx);
      const z = p.z + (r ? r * (Math.cos(a) - dx) : u * dz);
      function touch(along, side) {
        // A shallow bend can be shorter than the wheelbase.
        let at = u + along, j = i;
        while (at < 0) { j = (j + n - 1) % n; at += parts[j].length; }
        while (at > parts[j].length) { at -= parts[j].length; j = (j + 1) % n; }
        const base = parts[j].y + parts[j].grade * at;
        return surface ? surface(x + along * dx - side * dz, z + along * dz + side * dx, base) : base;
      }
      const fl = touch(axle, -track), fr = touch(axle, track);
      const bl = touch(-axle, -track), br = touch(-axle, track);
      heights[3 * k] = (fl + fr + bl + br) * .25;
      heights[3 * k + 1] = Math.atan((fl + fr - bl - br) / (4 * axle));
      heights[3 * k + 2] = Math.atan((fl + bl - fr - br) / (4 * track));
    }
    p.heights = heights;
  }
}

function settle(p, s, out) {
  const steps = p.heights.length / 3 - 1;
  const u = steps * s / p.length, i = Math.min(steps - 1, Math.max(0, Math.floor(u)));
  const f = u - i, k = 3 * i, h = p.heights;
  out.y = h[k] + f * (h[k + 3] - h[k]);
  out.pitch = h[k + 1] + f * (h[k + 4] - h[k + 1]);
  out.roll = h[k + 2] + f * (h[k + 5] - h[k + 2]);
}

export function drivePath(points, width, speed, closed = false, surface = null, laneOffset) {
  const parts = [];
  const offset = laneOffset ?? (closed ? 0 : Math.max(1.34, Math.min(2.54, .229 * width)));
  lane(parts, points, width, offset, closed);
  if (!closed) lane(parts, points.slice().reverse(), width, offset, false);
  // A very tight hairpin may leave no space for the requested lane.
  // Reject it before trying to sample the axle profile on an inverted arc.
  if (parts.some(p => !(p.length > 0))) return null;
  pavement(parts, surface);
  return timetable(parts, speed);
}

export function onRoad(route, time, out = {}) {
  const {parts, duration} = route;
  const sample = time - duration * Math.floor(time / duration);
  let i = 0, high = parts.length;
  while (i + 1 < high) {
    const mid = (i + high) >> 1;
    if (parts[mid].time <= sample) i = mid;
    else high = mid;
  }
  const p = parts[i], u = sample - p.time, v = p.duration - u;
  let s;
  if (u < p.up) {
    s = u * (p.from + .5 * braking * u);
    out.speed = p.from + braking * u;
  } else if (v < p.down) {
    s = p.length - v * (p.to + .5 * braking * v);
    out.speed = p.to + braking * v;
  } else {
    s = u * p.peak - .5 * braking * p.up ** 2;
    out.speed = p.peak;
  }
  const a = p.yaw, r = p.radius, b = r ? a + s / r : a;
  out.x = p.x + (r ? r * (Math.sin(b) - Math.sin(a)) : s * Math.cos(a));
  out.z = p.z + (r ? r * (Math.cos(a) - Math.cos(b)) : s * Math.sin(a));
  out.y = p.y + p.grade * s;
  out.yaw = -b;
  out.pitch = Math.atan(p.grade);
  out.roll = 0;
  if (p.heights) settle(p, s, out);
  out.distance = p.path + s;
  out.braking = v < p.down;
  out.radius = r;
  return out;
}

// Keep an approaching vehicle on the grade, then on the bridge deck,
// instead of turning it at the last stretch of street on either bank.
export function connectRoads(roads) {
  const routes = roads.filter(r => !r.bridge);
  const same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .01;
  for (const {bridge, points: span, width, surface} of roads) {
    if (!bridge) continue;
    const join = end => routes.find(({points}) => same(points[0], end) || same(points.at(-1), end));
    const a = join(span[0]), b = join(span.at(-1));
    if (!a || !b || a === b) continue;
    const left = same(a.points[0], span[0]) ? a.points.slice().reverse() : a.points;
    const right = same(b.points.at(-1), span.at(-1)) ? b.points.slice().reverse() : b.points;
    const points = [...left.slice(0, -1), ...span, ...right.slice(1)];
    routes[routes.indexOf(a)] = {points, seed: a.seed, width: width ?? Math.min(a.width, b.width), surface};
    routes.splice(routes.indexOf(b), 1);
  }
  return routes;
}

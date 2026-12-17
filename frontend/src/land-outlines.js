// The outlines do not move once a scene starts placing things. For a
// long shoreline or river, keep just the edges crossing each horizontal
// strip of the map. Every point is still tested against the exact segments.
const strips = new WeakMap();
function shoreline(points, margin = 0) {
  let left = Infinity, near = Infinity, right = -Infinity, far = -Infinity;
  for (const [x, z] of points) {
    left = Math.min(left, x); right = Math.max(right, x);
    near = Math.min(near, z); far = Math.max(far, z);
  }
  near -= margin; far += margin;
  const n = Math.min(192, Math.ceil(points.length / 4));
  const rows = Array.from({length: n}, () => []), step = n / (far - near || 1);
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x, z] = points[i], [u, v] = points[j];
    if (!margin && z === v) continue;
    const from = Math.min(n - 1, Math.floor((Math.min(z, v) - margin - near) * step));
    const to = Math.min(n - 1, Math.floor((Math.max(z, v) + margin - near) * step));
    for (let k = from; k <= to; k++) rows[k].push(x, z, u, v);
  }
  const coast = {left, right, near, far, rows, step};
  if (!margin) strips.set(points, coast);
  return coast;
}
export function inside(points, x, z) {
  let odd = false;
  if (points.length < 12) {
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const a = points[i], b = points[j];
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) odd = !odd;
    }
  } else {
    const c = strips.get(points) ?? shoreline(points);
    if (x < c.left || x >= c.right || z < c.near || z >= c.far) return false;
    const row = c.rows[Math.min(c.rows.length - 1, Math.floor((z - c.near) * c.step))];
    for (let i = 0; i < row.length; i += 4) {
      const ax = row[i], az = row[i + 1], bx = row[i + 2], bz = row[i + 3];
      if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) odd = !odd;
    }
  }
  return odd;
}

// A beach profile is level past the widest part of its bank. Enlarge
// the strips by that distance so each contains all segments that can
// change the answer, including horizontal edges and both endpoints.
export function beachDistance(points, width) {
  const {near, far, rows, step} = shoreline(points, width);
  return (x, z) => {
    let best = width;
    if (z <= near || z >= far) return best;
    const row = rows[Math.min(rows.length - 1, Math.floor((z - near) * step))];
    for (let i = 0; i < row.length; i += 4) {
      const bx = row[i], bz = row[i + 1], ax = row[i + 2], az = row[i + 3];
      if (x < Math.min(ax, bx) - best || x > Math.max(ax, bx) + best) continue;
      const u = bx - ax, v = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v || 1)));
      best = Math.min(best, Math.hypot(x - ax - t * u, z - az - t * v));
    }
    return best;
  };
}

// Per-instance north, south, west and east profiles in metres. At a join
// the finer mesh must meet the straight line between the coarser mesh's
// vertices, even if a more accurate height is available halfway along it.
import {TILE} from './geo-worker.js';
const H = TILE.H, K = H - 1;
export const PROFILE = 4 * H;

export function stitchEdges(tiles, parts, flat, out) {
  const patches = tiles.map((n, i) => {
    const part = parts[i], half = part > 0, u = half ? (part - 1) % 2 : 0, v = half ? (part - 1) >> 1 : 0;
    const size = n.size / (half ? 2 : 1), left = n.west + u * size, top = -n.south - n.size + v * size;
    const segments = flat[i] ? K / 4 : half ? K / 2 : K;
    const base = i * PROFILE, first = (u + v * H) * K / 2, length = half ? K / 2 : K;
    for (let j = 0; j <= segments; j++) {
      const t = j * length / segments;
      out[base + j] = n.heights[first + t];
      out[base + H + j] = n.heights[first + length * H + t];
      out[base + 2 * H + j] = n.heights[first + t * H];
      out[base + 3 * H + j] = n.heights[first + length + t * H];
    }
    return {left, top, right: left + size, bottom: top + size, base, segments, size, step: size / segments};
  });
  // Write the least-detailed joins last on each receiver, so that a
  // shared corner follows the same rule on both sides of a T junction.
  patches.sort((a, b) => b.step - a.step || b.size - a.size);
  for (let i = 1; i < patches.length; i++) {
    const b = patches[i];
    for (let j = i - 1; j >= 0; j--) {
      const a = patches[j];
      if (a.right < b.left - 1e-9 || a.left > b.right + 1e-9 || a.bottom < b.top - 1e-9 || a.top > b.bottom + 1e-9) continue;
      if (Math.abs(a.bottom - b.top) < 1e-9) join(a, b, 0, b.left - a.left, out);
      if (Math.abs(a.top - b.bottom) < 1e-9) join(a, b, 1, b.left - a.left, out);
      if (Math.abs(a.right - b.left) < 1e-9) join(a, b, 2, b.top - a.top, out);
      if (Math.abs(a.left - b.right) < 1e-9) join(a, b, 3, b.top - a.top, out);
    }
  }
}
function join(a, b, edge, offset, out) {
  const src = a.base + (edge ^ 1) * H, dst = b.base + edge * H;
  const start = Math.max(0, Math.ceil(-offset / b.step - 1e-6));
  const end = Math.min(b.segments, Math.floor((a.size - offset) / b.step + 1e-6));
  for (let k = start; k <= end; k++) {
    const t = Math.min(a.segments, Math.max(0, (offset + k * b.step) / a.step));
    const lo = Math.floor(t), hi = Math.ceil(t);
    const h = out[src + lo] + (t - lo) * (out[src + hi] - out[src + lo]);
    out[dst + k] = h;
    if (k === 0 || k === b.segments) {
      const cross = (edge < 2 ? 2 : 0) + (k === 0 ? 0 : 1);
      out[b.base + cross * H + (edge % 2) * b.segments] = h;
    }
  }
}

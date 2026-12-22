// The beds of the real reefs, read back from reef-charts.js (which scripts/geodata/reef_charts.py traces from the
// survey: Sentinel-2 colour for what the bed is, green-water depth for how far down it lies). A reef is given to a chart
// as a sounding (target-water.js fieldsOn): at a point it answers with the depth, how much of the bed is reef, and how
// far into the lagoon the point lies, which is what the sea's shader colours a bed by.
import {inflateSync} from 'three/examples/jsm/libs/fflate.module.js';
import {REEFS} from './reef-charts.js';

const DEEP = 90, SHALLOW = .3, STEP = Math.log(DEEP / SHALLOW) / 31;
const read = new Map();
function cellsOf(name) {
  if (!read.has(name)) {
    const {data} = REEFS[name], text = atob(data), bytes = new Uint8Array(text.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i);
    read.set(name, inflateSync(bytes));
  }
  return read.get(name);
}

// The bed of a reef about the origin its chart is drawn in, moved `shift` metres [east, south] with the place that
// stands on it. Between cells the logarithm of the depth runs smoothly, so a rim stays steep and a flat stays level.
// `keep(x, z)` can hold the survey off a piece of ground (it then says nothing there).
export function reefBed(name, {shift = [0, 0], keep = null} = {}) {
  const {x0, z0, cell, cols, rows} = REEFS[name], cells = cellsOf(name);
  const box = [x0 + shift[0], z0 + shift[1], x0 + shift[0] + cols * cell, z0 + shift[1] + rows * cell];
  return {name, box, bed(x, z, out) {
    const u = (x - box[0]) / cell - .5, v = (z - box[1]) / cell - .5, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= cols - 1 || j >= rows - 1 || keep && !keep(x, z)) return null;
    const a = u - i, b = v - j, o = j * cols + i;
    let level = 0, inner = 0;
    for (const [at, w] of [[o, (1 - a) * (1 - b)], [o + 1, a * (1 - b)], [o + cols, (1 - a) * b], [o + cols + 1, a * b]]) { level += (cells[at] & 31) * w; inner += (cells[at] >> 5) * w; }
    out.depth = level > 30.9 ? DEEP : SHALLOW * Math.exp(STEP * level);
    // coral and its sand as far down as a bed is seen; below that it is open sea
    const t = Math.max(0, Math.min(1, (out.depth - 18) / 30));
    out.inner = inner / 7; out.reef = Math.max(1 - t * t * (3 - 2 * t), inner > 3.5 ? 1 : 0);
    return out;
  }};
}

// Metre coordinates shared by the field shader, rural buildings and
// vegetation. Slopes are analytic derivatives within each noise cell.
import {regionField, REGION_HALF, REGION_CELLS} from './region-maps.js';
import {BASA_BED} from './country-river.js';
import {toLocal, METRES_PER_DEGREE} from './world-frame.js';
import {R_EARTH} from './geo.js';

// Keep the lane network fixed when a flight leaves an airfield frame.
// Use metres relative to the central Luzon plain, with the same local
// correction for meridian convergence as the ground shader.
export function ruralGrid(frame) {
  const east = (frame.lon - 120.49) * METRES_PER_DEGREE * Math.cos(Math.PI / 12);
  const south = (14.99 - frame.lat) * METRES_PER_DEGREE;
  const scale = frame.mapScale[0], bend = Math.tan(frame.lat * Math.PI / 180) / (1000 * R_EARTH);
  return {
    transform: [east, south, scale, bend],
    u: (x,z) => east + scale * x * (1 - bend * z),
    v: (x,z) => south + z + .5 * bend * x * x,
    local(u,v) {
      let x = (u - east) / scale;
      const z = v - south - .5 * bend * x * x;
      x /= 1 - bend * z;
      return [x, v - south - .5 * bend * x * x];
    },
  };
}

export const TILE = 768;
const fract = x => x - Math.floor(x);
const fade = v => v*v*(3-2*v);
const f = Math.fround;
// Match hRand in the shader, including single-precision multiplication.
// The second component of q.yzx is z, the third is x.
export function h(x, z) {
  const a = fract(f(x * f(.1031))), b = fract(f(z * f(.103))), c = fract(f(x * f(.0973)));
  const k = f(33.33);
  const d = f(f(f(a * f(b + k)) + f(b * f(c + k))) + f(c * f(a + k)));
  return fract(f(f(f(a + d) + f(b + d)) * f(c + d)));
}
export function contour(x, z, slope = null) {
  const i = Math.floor(x), j = Math.floor(z), u = x-i, v = z-j;
  const a = h(i,j), b = h(i+1,j), c = h(i,j+1), d = h(i+1,j+1);
  const fx = fade(u), fz = fade(v);
  if (slope) {
    slope[0] = 6*u*(1-u)*((b-a)*(1-fz)+(d-c)*fz);
    slope[1] = 6*v*(1-v)*((c-a)*(1-fx)+(d-b)*fx);
  }
  return ((1-fx)*a+fx*b)*(1-fz)+((1-fx)*c+fx*d)*fz-.5;
}


const slopeA = [0,0], slopeB = [0,0];
export function laneDistance(x,z,normal = null) {
  // Every cross-section has one through road per band. The minimum
  // derivative in z is > .65, so a bend cannot fold into a loop or a spur.
  // Match fieldRoad in country-fields.js, including the signed normal.
  const a = contour(x/8800, z/12000, slopeA);
  const b = contour((x+1731)/2850, (z-977)/4800, slopeB);
  const dx = .138 + (1900/8800)*slopeA[0] + (325/2850)*slopeB[0];
  const dz = 1 + (1900/12000)*slopeA[1] + (325/4800)*slopeB[1];
  const length = Math.hypot(dx,dz);
  const station = z + .138*x + 1900*a + 325*b;
  const distance = (station - 4520*Math.round(station/4520)) / length;
  if (normal) {
    normal.x = dx / length;
    normal.z = dz / length;
    normal.distance = distance;
  }
  return Math.abs(distance);
}

// Preserve the dry bars and the channels of the broad mountain river.
// Its two extensions can turn as much as 700 m off the centre line.
export function riverMargin(frame, home) {
  if (!home) return () => false;
  const origin = toLocal(frame, home);
  const mid = (i,k) => .5*(BASA_BED[i][k]+BASA_BED.at(-i-1)[k]);
  const dx = mid(5,0)-mid(0,0), dz = mid(5,1)-mid(0,1);
  const ox = origin.x+mid(0,0), oz = origin.z+mid(0,1);
  const span = Math.hypot(dx,dz), a = dx/span, b = dz/span;
  return (x,z) => {
    const t = (x-ox)*a+(z-oz)*b;
    const away = Math.max(0,-t,t-span);
    if (away > (t<0 ? 14700 : 17800)) return false;
    return Math.abs((z-oz)*a-(x-ox)*b-(t<0 ? .12 : -.49)*away) < (away>0 ? 1010 : 520);
  };
}

export function coverReader(frame) {
  const {data} = regionField(frame, REGION_HALF);
  const n = REGION_CELLS, scale = n/(REGION_HALF*2);
  return (x,z,ch) => {
    const u = (x+REGION_HALF)*scale-.5, v = (z+REGION_HALF)*scale-.5;
    const i = Math.floor(u), j = Math.floor(v), fx = u-i, fz = v-j;
    if (i<0 || j<0 || i>=n-1 || j>=n-1) return 0;
    const p = 4*(j*n+i)+ch;
    return (((1-fx)*data[p]+fx*data[p+4])*(1-fz)+((1-fx)*data[p+4*n]+fx*data[p+4*n+4])*fz)/255;
  };
}

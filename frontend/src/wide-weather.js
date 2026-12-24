// Grayscale weather data for the Unreal globe. The source is the same
// deterministic density field used by exercise rules and sensor access.
// Keep the global seam and polar joins outside the playable theatre.
import {density} from './weather-field.js';

const INTERVAL = 600;
const COLS = 256, ROWS = 128, LOCAL_ROWS = 160;
const SEAM = 160, POLE = [48,66];
const MEAN = .32;
export const WIDE = {INTERVAL, COLS, ROWS, LOCAL_ROWS, SEAM, POLE};
const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const k = unit((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const wrap = lon => lon >= -180 && lon < 180 ? lon : ((lon + 180) % 360 + 360) % 360 - 180;       // (a longitude already in range is left bit for bit)
// Two fields faded together lose contrast; give it back about the mean so the join has the same broken sky.
const join = (a, b, k) => k <= 0 ? a : unit(MEAN + ((1 - k) * a + k * b - MEAN) / Math.sqrt(k * k + (1 - k) * (1 - k)));

// density() with its edge at the antimeridian closed. Identical to density() for |lon| <= 160.
function ringed(wx, lat, lon, hours) {
  const here = density(wx, lat, lon, hours), over = Math.abs(lon) - SEAM;
  if (over <= 0) return here;
  return join(here, density(wx, lat, lon - Math.sign(lon) * 360, hours), .5 * smooth(0, 180 - SEAM, over));
}
// The seamless field. Identical to density() wherever |lat| <= 48 and |lon| <= 160.
export function worldDensity(wx, lat, lon, hours) {
  lon = wrap(lon);
  const far = smooth(POLE[0], POLE[1], Math.abs(lat));
  if (far <= 0) return ringed(wx, lat, lon, hours);
  // a plane about the pole, a degree of arc to a unit, set down well away from every travelling system
  const r = 90 - Math.abs(lat), a = lon * Math.PI / 180;
  const polar = density(wx, r * Math.sin(a), (lat > 0 ? 400 : 520) + r * Math.cos(a), hours);
  return far >= 1 ? polar : join(ringed(wx, lat, lon, hours), polar, far);
}

// Both grids are north-up. The finer grid is registered to 94–150° E,
// 4° S–36° N. WatchGlobe.cpp blends the borders with the worldwide field.
// The pair stays below 200 KiB, including Base64, in the 1 MiB request.
function coordinates(i) {
  const local = i >= COLS * ROWS, x = (i % COLS + .5) / COLS;
  const row = Math.floor(i / COLS) + .5;
  if (local) return [36 - 40 * (row - ROWS) / LOCAL_ROWS, 94 + 56 * x];
  return [90 - 180 * row / ROWS, 360 * x - 180];
}

function pack(bytes) {
  let data = '';
  for (let i = 0; i < bytes.length; i += 8192)
    data += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(data);
}

export function createWideWeather(wx) {
  const pair = new Map();
  let bakes = 0, current;
  function field(slot) {
    if (pair.has(slot)) return pair.get(slot);
    const hours = slot * INTERVAL / 3600;
    const bytes = new Uint8Array(COLS * (ROWS + LOCAL_ROWS));
    for (let i = 0; i < bytes.length; i++) {
      const [lat, lon] = coordinates(i);
      bytes[i] = Math.round(255 * worldDensity(wx, lat, lon, hours));
    }
    const data = {encoded:pack(bytes), hours};
    pair.set(slot, data);
    bakes++;
    return data;
  }
  function packet(t) {
    if (!wx) return {};
    const slot = Math.floor(t / INTERVAL);
    for (const k of pair.keys()) if (k !== slot && k !== slot + 1) pair.delete(k);
    current = field(slot);
    return {fieldA: current.encoded, fieldB: field(slot+1).encoded, blend:t/INTERVAL-slot};
  }
  // Test the actual bytes handed to Unreal against rules at texel centres.
  // This checks the exchange data. It does not sample the final shaded image.
  function check(points = 240) {
    if (!current) return null;
    const values = atob(current.encoded), hours = current.hours;
    let worst = 0, worstInForecastArea = 0;
    for (let i = 0; i < points; i++) {
      const k = (i * 12721 + 711) % values.length;
      const [lat,lon] = coordinates(k), actual = values.charCodeAt(k)/255;
      worst = Math.max(worst, Math.abs(actual - worldDensity(wx,lat,lon,hours)));
      if (k >= COLS*ROWS) worstInForecastArea = Math.max(worstInForecastArea, Math.abs(actual-density(wx,lat,lon,hours)));
    }
    return {points, hours, worst, worstInForecastArea, bakes};
  }
  return {packet, check, dispose() {current = null; pair.clear();}};
}

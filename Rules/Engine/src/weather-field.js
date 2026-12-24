// The exercise's weather: one cloud field carried across the theatre by the wind, with the
// travelling features of its pattern (a typhoon, a front, convective clusters). A port of the
// turn trainer's weather.py: the same lattice hash and the same features, so the cloud fraction
// the METOC brief quotes is the cloud the sensors look through.
const KM_PER_DEG = 111.2;
const unit = v => Math.max(0, Math.min(1, v));

function hash2(ix, iy, s) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return (h & 0xFFFFFF) / 0x1000000;
}
function vnoise(x, y, s) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  let fx = x - x0, fy = y - y0;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, s), b = hash2(x0 + 1, y0, s), c = hash2(x0, y0 + 1, s), d = hash2(x0 + 1, y0 + 1, s);
  return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
}
function fbm(x, y, s, octaves = 4) {
  let out = 0, amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    out += amp * vnoise(x * 2 ** o, y * 2 ** o, s + 101 * o);
    total += amp; amp *= .5;
  }
  return out / total;
}
function life(m, t) {
  if (m.kind === 'typhoon') return 1;
  const x = (t - m.t0) / (m.t1 - m.t0);
  return x <= 0 || x >= 1 ? 0 : Math.min(1, x / .3, (1 - x) / .3);
}

// Cloud and rain density in [0, 1] at a point, `hours` after the exercise start.
export function density(wx, lat, lon, hours) {
  const s = wx.noise_seed, f = wx.flow, t = hours;
  const xa = (lon - f.u * t) / 3.2, ya = (lat - f.v * t) / 3.2;
  const xb = (lon - 1.1 * f.u * t) / 1.3 + 40, yb = (lat - 1.1 * f.v * t) / 1.3 + 40;
  const warp = vnoise(xa * .7 + 9, ya * .7 + 9, s + 7) - .5;
  const deck = .62 * fbm(xa + warp, ya - warp, s, 4) + .38 * fbm(xb, yb, s + 31, 3);
  const trough = .05 * Math.exp(-(((lat - 8) / 6) ** 2)) - .05 * Math.exp(-(((lat - 22) / 5) ** 2));
  const env = fbm((lon - f.u * t) / 9 + 5, (lat - f.v * t) / 9 + 5, s + 77, 2);
  let d = unit((deck + trough + .55 * (env - .5) - (wx.base ?? .37)) * (wx.gain ?? 2.3)) * .84;
  const tex = .55 + .45 * fbm((lon - f.u * t) / .9 + 3, (lat - f.v * t) / .9, s + 55, 3);
  const cos = Math.cos(lat * Math.PI / 180);
  for (const m of wx.systems || []) {
    const k = life(m, t);
    if (k <= 0) continue;
    const dx = (lon - (m.lon0 + m.dlon * t)) * KM_PER_DEG * cos, dy = (lat - (m.lat0 + m.dlat * t)) * KM_PER_DEG;
    let v;
    if (m.kind === 'typhoon') {
      const r = Math.hypot(dx, dy) + 1e-6, th = Math.atan2(dy, dx), R = m.r_km;
      const cdo = Math.exp(-((r / (.42 * R)) ** 2)), eye = 1 - Math.exp(-((r / 26) ** 2));
      const arms = .5 + .5 * Math.cos(2 * (th + 2.3 * Math.log(r / 45 + 1) - m.spin * t - m.phase));
      v = unit(1.05 * cdo * eye + .9 * Math.exp(-((r / (1.7 * R)) ** 2)) * arms ** 1.3 * (.5 + .5 * tex));
    } else if (m.kind === 'front') {
      const c = Math.cos(m.rot), sn = Math.sin(m.rot);
      const along = dx * c + dy * sn;
      const across = -dx * sn + dy * c + (m.bend || 0) * along * along / m.len_km;
      const wid = m.wid_km * (.7 + .6 * vnoise(along / 180 + 3, m.len_km, s + 5));
      v = Math.exp(-((across / wid) ** 2)) * Math.exp(-((along / m.len_km) ** 4)) * (.4 + .6 * tex);
    } else {
      v = Math.exp(-((Math.hypot(dx, dy) / m.r_km) ** 2)) * (.35 + .65 * tex);
    }
    d = Math.max(d, unit(v * k * m.peak));
  }
  return d;
}

const OFFSETS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
// Opaque cloud fraction over a target: thin cloud counts for little, dense cloud is overcast.
export function cloudFraction(wx, lat, lon, hours, radiusDeg = .25) {
  let sum = 0;
  for (const [ox, oy] of OFFSETS) {
    const x = unit((density(wx, lat + oy * radiusDeg, lon + ox * radiusDeg, hours) - .12) / .68);
    sum += x * x * (3 - 2 * x);
  }
  return sum / OFFSETS.length;
}

// Probability of a cloud-free line of sight through cloud fraction n at this elevation angle.
// Straight down needs one gap; a slanting look has a longer path through the cloud.
export function cflos(n, elevationDeg = 90, aspect = .5) {
  const e = Math.max(10, Math.min(90, elevationDeg));
  return (1 - Math.min(Math.max(n, 0), .995)) ** (1 + aspect * Math.tan((90 - e) * Math.PI / 180));
}

// Severe convection (a cyclone's core or a mature cluster): too rough to hold an orbit in.
export function severe(wx, lat, lon, hours) {
  return density(wx, lat, lon, hours) >= (wx.severe ?? .86);
}

// METOC's scheduled forecasts: one at each of the exercise's synoptic hours (meta.metoc_hours). `briefHour` is
// the hour of the forecast in hand at time t, `nextBriefHour` the hour of the one to come (null after the last).
export const briefHour = (world, t) => world.meta.metoc_hours.filter(h => h * 3600 <= t).at(-1) ?? world.meta.metoc_hours[0];
export const nextBriefHour = (world, t) => world.meta.metoc_hours.find(h => h * 3600 > t) ?? null;
// The forecast issued at `hour`: cloud-free line of sight at nadir for each sector then, three hours on and
// five and a half hours on.
export function metocBrief(world, hour) {
  const hours = [0, 3, 5.5].map(h => hour + h), wx = world.weather;
  const rows = Object.values(world.sectors).sort((a, b) => (a.id < b.id ? -1 : 1)).map(s => ({sector: s.id, name: s.name,
    clear: hours.map(h => cflos(cloudFraction(wx, s.lat, s.lon, h), 90, wx.cloud_aspect)),
    severe: hours.some(h => severe(wx, s.lat, s.lon, h))}));
  return {hours, rows, pattern: wx.pattern_text,
    wind: String(wx.flow.from_deg).padStart(3, '0') + '° at ' + wx.flow.knots + ' kt (' + Math.round(wx.flow.speed_kmh) + ' km/h)'};
}
export const _test = {hash2, vnoise, fbm};

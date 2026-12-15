// Spherical geometry shared by the rules. Degrees in, kilometres and degrees out.
export const R_EARTH = 6371.0088;
const RAD = Math.PI / 180;
const unit = v => Math.max(0, Math.min(1, v));

export function km(a, b) {
  const h = Math.sin((b.lat - a.lat) * RAD / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin((b.lon - a.lon) * RAD / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(unit(h)));
}

// Initial great-circle bearing from a to b, clockwise from north.
export function bearing(a, b) {
  const dl = (b.lon - a.lon) * RAD, la = a.lat * RAD, lb = b.lat * RAD;
  const y = Math.sin(dl) * Math.cos(lb);
  const x = Math.cos(la) * Math.sin(lb) - Math.sin(la) * Math.cos(lb) * Math.cos(dl);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

export function destination(a, bearingDeg, distanceKm) {
  const d = distanceKm / R_EARTH, b = bearingDeg * RAD, la = a.lat * RAD;
  const lat = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
  const lon = a.lon * RAD + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(lat));
  return {lat: lat / RAD, lon: ((lon / RAD + 540) % 360) - 180};
}

// The point `distanceKm` from a along the great circle toward b.
export function toward(a, b, distanceKm) {
  const d = km(a, b);
  return d < 1e-6 ? {lat: a.lat, lon: a.lon} : destination(a, bearing(a, b), Math.min(distanceKm, d));
}

// How a collector at `alt` kilometres appears from a ground target: elevation above the
// horizon, azimuth clockwise from north, slant range and ground range.
export function lookAngles(target, collector) {
  const ground = km(target, collector), psi = ground / R_EARTH, r = R_EARTH + (collector.alt || 0);
  const slant = Math.sqrt(R_EARTH ** 2 + r ** 2 - 2 * R_EARTH * r * Math.cos(psi));
  const sin = slant < 1e-9 ? 1 : (r * Math.cos(psi) - R_EARTH) / slant;
  return {elevation: Math.asin(Math.max(-1, Math.min(1, sin))) / RAD, azimuth: bearing(target, collector),
    slantKm: slant, groundKm: ground};
}

// Sun elevation in degrees at a place and instant (low-precision solar position, good to about a degree).
export function sunElevation(lat, lon, epochMillis) {
  const days = epochMillis / 86400000 - 10957.5;            // days since J2000.0
  const mean = (280.46 + .9856474 * days) % 360, anomaly = (357.528 + .9856003 * days) * RAD;
  const ecliptic = (mean + 1.915 * Math.sin(anomaly) + .02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = (23.439 - 4e-7 * days) * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
  const sidereal = (280.46061837 + 360.98564736629 * days) % 360;
  const hour = (sidereal + lon) * RAD - ascension;
  const la = lat * RAD;
  return Math.asin(Math.sin(la) * Math.sin(declination) + Math.cos(la) * Math.cos(declination) * Math.cos(hour)) / RAD;
}

// Sun direction in the target's local frame: x east, y up, z south.
export function sunLocal(lat, lon, epochMillis) {
  const days = epochMillis / 86400000 - 10957.5;
  const mean = (280.46 + .9856474 * days) % 360, anomaly = (357.528 + .9856003 * days) * RAD;
  const ecliptic = (mean + 1.915 * Math.sin(anomaly) + .02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = (23.439 - 4e-7 * days) * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(ecliptic));
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(ecliptic), Math.cos(ecliptic));
  const sidereal = (280.46061837 + 360.98564736629 * days) % 360;
  const hour = (sidereal + lon) * RAD - ascension, la = lat * RAD;
  const up = Math.sin(la) * Math.sin(declination) + Math.cos(la) * Math.cos(declination) * Math.cos(hour);
  const east = -Math.cos(declination) * Math.sin(hour);
  const north = Math.cos(la) * Math.sin(declination) - Math.sin(la) * Math.cos(declination) * Math.cos(hour);
  return {x: east, y: up, z: -north};
}

// Deterministic uniform number in [0, 1) from a seed and a label.
export function roll(seed, label) {
  let x = (seed | 0) ^ 0x9e3779b9;
  for (let i = 0; i < label.length; i++) x = Math.imul(x ^ label.charCodeAt(i), 16777619);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function dtg(t) {
  const s = Math.max(0, Math.floor(t)), day = 1 + Math.floor(s / 86400), r = s % 86400;
  return 'D' + day + ' ' + String(Math.floor(r / 3600)).padStart(2, '0') + String(Math.floor(r / 60) % 60).padStart(2, '0') + 'Z';
}
export const hhmm = t => dtg(t).slice(3);
export const pct = p => Math.round(p * 100) + '%';

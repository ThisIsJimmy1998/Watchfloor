// The night sky as it is: where the stars, the Moon and the planets stand for a place and an instant.
//
// The stars are the real ones: every star to magnitude 5.5 (2,851 of them) with its place at J2000, its magnitude and
// its colour, reduced by scripts/build_star_catalogue.py from the data of d3-celestial (BSD 3-Clause, (c) 2015 Olaf
// Frohn), which took them from XHIP: An Extended Hipparcos Compilation (Anderson & Francis 2012, VizieR V/137D). The
// Milky Way is the Milky Way Outline Catalog's five isophotes (Jose R. Vieira) drawn once into a small picture in
// galactic coordinates. See watchfloor/web/assets/ATTRIBUTION.md.
//
// Nothing here is random and nothing reads a clock: every function is a pure function of the place and the instant.
// Places are good to a few hundredths of a degree for the stars (precession from J2000 is applied; proper motion,
// nutation, aberration and refraction are not), about a tenth of a degree for the Moon as seen from the place (its
// parallax is applied) and for the planets.
import {STAR_COUNT, STAR_BYTES, MILKY_SIZE, MILKY_BYTES} from './star-catalogue-data.js';

const RAD = Math.PI / 180, TAU = 2 * Math.PI;
const bytesOf = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
const daysOf = ms => ms / 86400000 - 10957.5;          // days from J2000.0
const turn = degrees => ((degrees % 360) + 360) % 360 * RAD;

// A star's colour from its B-V index, as a camera balanced for daylight would take it: blue-white through white to
// orange (the blackbody's colour at the star's temperature, eased toward white the way a small bright image is).
const TINTS = [[-.4, .62, .72, 1], [0, .80, .87, 1], [.3, .95, .96, 1], [.6, 1, .95, .87], [1, 1, .85, .68], [1.5, 1, .72, .47], [2.2, 1, .6, .36]];
export function tintOf(bv) {
  let i = 1;
  while (i < TINTS.length - 1 && TINTS[i][0] < bv) i++;
  const a = TINTS[i - 1], b = TINTS[i], f = Math.max(0, Math.min(1, (bv - a[0]) / (b[0] - a[0])));
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
}

// The catalogue, brightest first: right ascension and declination at J2000 (radians), magnitude, B-V, and each
// star's direction as a unit vector of the J2000 equator (x to the equinox, z to the pole).
let catalogue = null;
export function stars() {
  if (catalogue) return catalogue;
  const raw = bytesOf(STAR_BYTES), n = STAR_COUNT;
  const ra = new Float32Array(n), dec = new Float32Array(n), mag = new Float32Array(n), bv = new Float32Array(n), unit = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    const o = 6 * i;
    ra[i] = (raw[o] | raw[o + 1] << 8) / 65535 * TAU; dec[i] = ((raw[o + 2] | raw[o + 3] << 8) / 65535 - .5) * Math.PI;
    mag[i] = raw[o + 4] / 36 - 1.5; bv[i] = raw[o + 5] / 100 - .4;
    unit[3 * i] = Math.cos(dec[i]) * Math.cos(ra[i]); unit[3 * i + 1] = Math.cos(dec[i]) * Math.sin(ra[i]); unit[3 * i + 2] = Math.sin(dec[i]);
  }
  return catalogue = {count: n, ra, dec, mag, bv, unit};
}

// The Milky Way's picture: `width` by `height` cells of 0..15, all the way round in galactic longitude and `half`
// degrees either side of the plane (row 0 is the southern edge).
let milky = null;
export function milkyWay() {
  if (milky) return milky;
  const [width, height, half] = MILKY_SIZE, raw = bytesOf(MILKY_BYTES), cells = new Uint8Array(width * height);
  for (let i = 0; i < raw.length; i++) { cells[2 * i] = raw[i] >> 4; cells[2 * i + 1] = raw[i] & 15; }
  return milky = {width, height, half, cells};
}
// J2000 equator to galactic (rows; x to the galactic centre, z to the galactic pole)
export const GALACTIC = [-.0548755604, -.8734370902, -.4838350155, .4941094279, -.4448296300, .7469822445, -.8676661490, -.1980763734, .4559837762];

// Greenwich mean sidereal time, radians.
export const siderealTime = ms => turn(280.46061837 + 360.98564736629 * daysOf(ms));

// The turn from the equator of J2000 to the mean equator of the date (IAU 1976), rows.
export function precession(ms) {
  const T = daysOf(ms) / 36525, SEC = RAD / 3600;
  const zeta = (2306.2181 * T + .30188 * T * T + .017998 * T ** 3) * SEC, z = (2306.2181 * T + 1.09468 * T * T + .018203 * T ** 3) * SEC, theta = (2004.3109 * T - .42665 * T * T - .041833 * T ** 3) * SEC;
  const cz = Math.cos(z), sz = Math.sin(z), ct = Math.cos(theta), st = Math.sin(theta), ce = Math.cos(zeta), se = Math.sin(zeta);
  return [cz * ct * ce - sz * se, -cz * ct * se - sz * ce, -cz * st, sz * ct * ce + cz * se, -sz * ct * se + cz * ce, -sz * st, st * ce, -st * se, ct];
}
const times = (a, b) => { const out = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return out; };
const apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

// The equator of the date to a place's own sky (rows: east, up, south), by its latitude and the sidereal time there.
function local(lat, lon, ms) {
  const L = siderealTime(ms) + lon * RAD, cl = Math.cos(L), sl = Math.sin(L), cp = Math.cos(lat * RAD), sp = Math.sin(lat * RAD);
  return [-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp];
}
// The whole turn from a direction of the J2000 equator to the place's sky at the instant: x east, y up, z south (the
// frame sunLocal() uses). Nine numbers, rows.
export const skyTurn = (lat, lon, ms) => times(local(lat, lon, ms), precession(ms));

const horizontal = v => ({x: v[0], y: v[1], z: v[2], altitude: Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD, azimuth: (Math.atan2(v[0], -v[2]) / RAD + 360) % 360});
// Where a J2000 place (radians) stands in the sky of a place on the ground: altitude and azimuth (from north through
// east) in degrees, and the direction itself.
export function skyPlace(lat, lon, ms, ra, dec) {
  return horizontal(apply(skyTurn(lat, lon, ms), [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)]));
}

// ------------------------------------------------------------------------------------------------------ the Moon
// The Moon from the Earth's centre: ecliptic longitude and latitude of the date (radians), distance in Earth radii.
// The largest terms of the lunar theory (Meeus, Astronomical Algorithms, ch. 47): good to about a twentieth of a degree.
function moonEcliptic(ms) {
  const T = daysOf(ms) / 36525;
  const L = 218.3164477 + 481267.88123421 * T, D = turn(297.8501921 + 445267.1114034 * T), M = turn(357.5291092 + 35999.0502909 * T), N = turn(134.9633964 + 477198.8675055 * T), F = turn(93.272095 + 483202.0175233 * T);
  const longitude = L + 6.288774 * Math.sin(N) + 1.274027 * Math.sin(2 * D - N) + .658314 * Math.sin(2 * D) + .213618 * Math.sin(2 * N) - .185116 * Math.sin(M) - .114332 * Math.sin(2 * F)
    + .058793 * Math.sin(2 * D - 2 * N) + .057066 * Math.sin(2 * D - M - N) + .053322 * Math.sin(2 * D + N) + .045758 * Math.sin(2 * D - M) - .040923 * Math.sin(M - N) - .03472 * Math.sin(D) - .030383 * Math.sin(M + N);
  const latitude = 5.128122 * Math.sin(F) + .280602 * Math.sin(N + F) + .277693 * Math.sin(N - F) + .173237 * Math.sin(2 * D - F) + .055413 * Math.sin(2 * D - N + F) + .046271 * Math.sin(2 * D - N - F) + .032573 * Math.sin(2 * D + F);
  const km = 385000.56 - 20905.355 * Math.cos(N) - 3699.111 * Math.cos(2 * D - N) - 2955.968 * Math.cos(2 * D) - 569.925 * Math.cos(2 * N);
  return {longitude: turn(longitude), latitude: latitude * RAD, distance: km / 6378.14};
}
const obliquity = ms => (23.439291 - .0130042 * daysOf(ms) / 36525) * RAD;
const sunLongitude = ms => { const d = daysOf(ms), g = turn(357.528 + .9856003 * d); return turn(280.46 + .9856474 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)); };
// The Moon in a place's sky as seen from the place (its parallax, up to a degree, taken off): direction (x east, y up,
// z south), altitude and azimuth, the share of its disc that is lit, and the angle at the Moon between the Sun and
// the Earth (0: full).
export function moonPlace(lat, lon, ms) {
  const m = moonEcliptic(ms), e = obliquity(ms), cb = Math.cos(m.latitude), sb = Math.sin(m.latitude), cl = Math.cos(m.longitude), sl = Math.sin(m.longitude);
  const equator = [cb * cl, Math.cos(e) * cb * sl - Math.sin(e) * sb, Math.sin(e) * cb * sl + Math.cos(e) * sb];
  const v = apply(local(lat, lon, ms), equator);
  v[0] *= m.distance; v[1] = v[1] * m.distance - 1; v[2] *= m.distance;
  const far = Math.hypot(v[0], v[1], v[2]);
  const elongation = Math.acos(Math.max(-1, Math.min(1, cb * Math.cos(m.longitude - sunLongitude(ms)))));
  const phase = Math.atan2(Math.sin(elongation), m.distance / 23455 - Math.cos(elongation));   // (the Sun is 23,455 Earth radii off)
  return {...horizontal([v[0] / far, v[1] / far, v[2] / far]), lit: (1 + Math.cos(phase)) / 2, phase, distance: far};
}

// --------------------------------------------------------------------------------------------------- the planets
// Keplerian elements at J2000 and their change a century, on the ecliptic of J2000 (E. M. Standish, "Keplerian
// Elements for Approximate Positions of the Major Planets", JPL, the table for 1800 to 2050): semi-major axis (au),
// eccentricity, inclination, mean longitude, longitude of perihelion, longitude of the node (degrees).
const ELEMENTS = {
  Mercury: [.38709927, .00000037, .20563593, .00001906, 7.00497902, -.00594749, 252.2503235, 149472.67411175, 77.45779628, .16047689, 48.33076593, -.12534081],
  Venus: [.72333566, .0000039, .00677672, -.00004107, 3.39467605, -.0007889, 181.9790995, 58517.81538729, 131.60246718, .00268329, 76.67984255, -.27769418],
  Earth: [1.00000261, .00000562, .01671123, -.00004392, -.00001531, -.01294668, 100.46457166, 35999.37244981, 102.93768193, .32327364, 0, 0],
  Mars: [1.52371034, .00001847, .0933941, .00007882, 1.84969142, -.00813131, -4.55343205, 19140.30268499, -23.94362959, .44441088, 49.55953891, -.29257343],
  Jupiter: [5.202887, -.00011607, .04838624, -.00013253, 1.30439695, -.00183714, 34.39644051, 3034.74612775, 14.72847983, .21252668, 100.47390909, .20469106],
  Saturn: [9.53667594, -.0012506, .05386179, -.00050991, 2.48599187, .00193609, 49.95424423, 1222.49362201, 92.59887831, -.41897216, 113.66242448, -.28867794],
};
function heliocentric(name, T) {
  const k = ELEMENTS[name], a = k[0] + k[1] * T, e = k[2] + k[3] * T, I = (k[4] + k[5] * T) * RAD, L = k[6] + k[7] * T, peri = k[8] + k[9] * T, node = (k[10] + k[11] * T) * RAD;
  const w = peri * RAD - node, M = turn(L - peri);
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cn = Math.cos(node), sn = Math.sin(node), ci = Math.cos(I), si = Math.sin(I);
  return [(cw * cn - sw * sn * ci) * x + (-sw * cn - cw * sn * ci) * y, (cw * sn + sw * cn * ci) * x + (-sw * sn + cw * cn * ci) * y, sw * si * x + cw * si * y];
}
// how bright each is at a distance of one unit from Sun and Earth, and how that falls with the angle Sun-planet-Earth
const BRIGHT = {Mercury: [-.42, .038, -.000273, .000002], Venus: [-4.4, .0009, .000239, -.00000065], Mars: [-1.52, .016, 0, 0], Jupiter: [-9.4, .005, 0, 0], Saturn: [-8.88, .044, 0, 0]};
const TINT = {Mercury: [1, .93, .82], Venus: [1, .98, .9], Mars: [1, .66, .42], Jupiter: [1, .95, .84], Saturn: [1, .9, .7]};
// The five planets the eye can see, from the Earth's centre: each one's direction on the J2000 equator (a unit vector
// like a star's, so that one turn places them all), right ascension and declination (radians), magnitude and colour.
export function planets(ms) {
  const T = daysOf(ms) / 36525, earth = heliocentric('Earth', T), tilt = 23.43928 * RAD, ce = Math.cos(tilt), se = Math.sin(tilt);
  return Object.keys(BRIGHT).map(name => {
    const p = heliocentric(name, T), g = [p[0] - earth[0], p[1] - earth[1], p[2] - earth[2]];
    const r = Math.hypot(...p), away = Math.hypot(...g), sun = Math.hypot(...earth);
    const angle = Math.acos(Math.max(-1, Math.min(1, (r * r + away * away - sun * sun) / (2 * r * away)))) / RAD, k = BRIGHT[name];
    const unit = [g[0] / away, (ce * g[1] - se * g[2]) / away, (se * g[1] + ce * g[2]) / away];
    return {name, unit, ra: (Math.atan2(unit[1], unit[0]) + TAU) % TAU, dec: Math.asin(unit[2]), mag: k[0] + 5 * Math.log10(r * away) + k[1] * angle + k[2] * angle ** 2 + k[3] * angle ** 3, tint: TINT[name]};
  });
}

// How faint a star the camera still shows, by what brightens the sky behind it: the Sun's height (degrees; nothing
// but Venus by day, the brightest at civil dusk, all of them from astronomical dusk), the Moon's light, and haze.
export function faintest(sunAltitude, moon = null, haze = 0, metres = 0) {
  const s = sunAltitude, pts = [[-18, 5.9], [-12, 4.6], [-6, 1.6], [0, -2.6], [4, -4.6]];
  let limit = s <= -18 ? 5.9 : -4.6;
  for (let i = 1; i < pts.length; i++) if (s > pts[i - 1][0] && s <= pts[i][0]) limit = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (s - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
  const moonlight = moon && moon.y > -.05 ? 1.9 * moon.lit ** 1.5 * Math.min(1, (moon.y + .05) / .3) : 0;
  return Math.min(limit, 5.9 - moonlight) - 1.3 * Math.min(1, haze) * Math.exp(-metres / 2500);
}

// Appearance only. Cloud cover, the forecast and the rules still belong to weather-field.js.
// All phases come from exercise time, including the gusts between the METOC samples.
//
// Written for one site at a time; the continuous world asks the same questions of any point of the
// Earth. So a lightning strike is a place on the map (not a place in a frame), and every answer is a
// function of latitude, longitude and watch time alone.
import {cloudFraction, density} from './weather-field.js';
import {roll, sunLocal, km} from './geo.js';

const unit = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// The share of sky that density covers at a point: the integrand of cloudFraction(), which averages
// it over a neighbourhood. Thin cloud counts for little, dense cloud is overcast.
export const coverOf = d => smooth(.12, .8, d);
// And back: the density that would cover this share of the sky, for a picture drawn with a given cover.
export function densityFor(cover) {
  const c = unit(cover);
  // invert k*k*(3-2k) = c
  const k = c <= 0 ? 0 : c >= 1 ? 1 : .5 - Math.sin(Math.asin(1 - 2 * c) / 3);
  return .12 + .68 * k;
}
// Where rain falls and where convection is deep enough for lightning, from the plotted density.
// Use the same onset as the plotted rain bands. A nearby storm can cover a look
// without putting the ground under the heaviest part of the shower.
export const rainOf = d => smooth(.62, .88, d);
export const convectionOf = (wx, d) => smooth(.72, wx.severe ?? .86, d);

// How high the cloud top stands at a point, 0 (a low deck) to 1 (the canopy of the deepest convection), for the
// look of the sky from above: showers stand over the deck, deep convection over the showers, a cyclone's central
// overcast over everything with its tallest tops round the eye wall; a front's cloud lies in ropes along its
// line and a cluster domes toward its middle. `d` is the density there. It follows the field: it is not a rule.
const KM_PER_DEG = 111.2;
export function topOf(wx, lat, lon, hours, d = density(wx, lat, lon, hours), systems = wx.systems) {
  let h = .08 + .16 * smooth(.12, .62, d) + .3 * rainOf(d) + .2 * convectionOf(wx, d);
  const cos = Math.cos(lat * Math.PI / 180);
  for (const m of systems || []) {
    const x = (hours - m.t0) / (m.t1 - m.t0), k = m.kind === 'typhoon' ? 1 : x <= 0 || x >= 1 ? 0 : Math.min(1, x / .3, (1 - x) / .3);
    if (k <= 0) continue;
    const dx = (lon - (m.lon0 + m.dlon * hours)) * KM_PER_DEG * cos, dy = (lat - (m.lat0 + m.dlat * hours)) * KM_PER_DEG, r = Math.hypot(dx, dy);
    if (m.kind === 'typhoon') {
      if (r > 2.2 * m.r_km) continue;
      const canopy = Math.exp(-((r / (.42 * m.r_km)) ** 2)) * (1 - Math.exp(-((r / 26) ** 2))), wall = Math.exp(-(((r - 46) / 18) ** 2));
      h += .14 * canopy * smooth(.5, .9, d) + .1 * wall * smooth(.5, .9, d);
    } else if (m.kind === 'front') {
      const c = Math.cos(m.rot), sn = Math.sin(m.rot), along = dx * c + dy * sn, across = -dx * sn + dy * c + (m.bend || 0) * along * along / m.len_km;
      if (Math.abs(across) > 3 * m.wid_km || Math.abs(along) > 1.3 * m.len_km) continue;
      h += .07 * k * Math.cos(2 * Math.PI * across / 34) * Math.exp(-((across / (1.4 * m.wid_km)) ** 2)) * smooth(.2, .6, d);
    } else if (r < 2 * m.r_km) h += .1 * k * Math.exp(-((r / (.55 * m.r_km)) ** 2)) * smooth(.4, .8, d);
  }
  return unit(h);
}
// The cyclone of the exercise at a time, if it has one: where its eye is, how large it is, and how far its arms have turned.
export function cycloneAt(wx, hours) {
  const m = (wx.systems || []).find(s => s.kind === 'typhoon');
  return m ? {lat: m.lat0 + m.dlat * hours, lon: m.lon0 + m.dlon * hours, km: m.r_km, turned: m.spin * hours + m.phase} : null;
}

// East and south in scene metres per second. Keep the unmodulated flow for advection:
// multiplying time by a changing gust speed would make the deck jump when seeking.
export function steeringWind(weather, lat) {
  const x = weather.flow.u * 111200 * Math.cos(lat * Math.PI / 180) / 3600;
  const z = -weather.flow.v * 111200 / 3600;
  return {x, z, baseSpeed: Math.hypot(x, z)};
}

// A short return stroke and a diffuse afterglow. The strike location stays put across
// the pulse. Keep consecutive events well apart, even across two neighbouring slots.
const SLOT = 17, CELL = .5;              // seconds between possible strikes in a cell; degrees across a cell
function pulse(age, strength) {
  return age >= 0 && age < 1.4 ? strength * (.74 * Math.exp(-age * 4.4) + .52 * Math.exp(-(((age - .26) / .095) ** 2))) : 0;
}
// The lightning near a place: the brightest discharge within a cell or so of it, as a point of the
// Earth, and the thunder that reaches the place from all of them. `strength(lat, lon)` is how deep the
// convection is at a point. No timers or queued events: a seek lands on the same flash.
function lightning(seed, at, t, strength) {
  const slot = Math.floor(t / SLOT), i0 = Math.floor(at.lon / CELL), j0 = Math.floor(at.lat / CELL);
  let flash = 0, strike = null, thunder = 0, distance = Infinity;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
    const cell = seed ^ Math.imul(j, 73856093) ^ Math.imul(i, 19349663);
    const draw = key => roll(cell, 'lightning/' + slot + '/' + key);
    const point = {lat: (j + draw('south')) * CELL, lon: (i + draw('east')) * CELL}, power = strength(point.lat, point.lon);
    if (!(draw('chance') < power)) continue;
    const age = t - (SLOT * slot + 2 + 9 * draw('time')), away = km(at, point), now = pulse(age, power);
    if (now > flash) { flash = now; strike = point; distance = away; }
    // Delayed thunder for the optional ambient mix: later and fainter from further off.
    const lag = age - 1.25 - 2 * Math.min(1.5, away / 20);
    if (lag >= 0) thunder = Math.max(thunder, power * smooth(0, .22, lag) * (1 - smooth(.22, 3.25, lag)) / (1 + (away / 30) ** 2));
  }
  return {flash, strike, thunder, strikeKm: distance};
}

// The conditions at a place and time. `cover` is the share of sky covered there if the caller already
// has it (the rules' look carries it); `fixed` true means the whole picture is drawn with that cover in
// place of the exercise's weather (tests, tools), so the rain is the rain that goes with that much cloud.
export function conditions(world, {lat, lon}, t, cover, fixed = false) {
  const wx = world.weather, hours = t / 3600;
  const seed = wx.noise_seed ?? world.seed;
  const local = fixed && cover != null ? densityFor(cover) : density(wx, lat, lon, hours);
  cover ??= cloudFraction(wx, lat, lon, hours);
  const sun = sunLocal(lat, lon, Date.parse(world.epoch) + t * 1000);
  const daylight = smooth(-.105, .24, sun.y);
  const wind = steeringWind(wx, lat);
  const phase = 2 * Math.PI * roll(seed, 'gust') + lat * .7 + lon * .3;
  const gust = .075 * Math.sin(t * .33 + phase) + .11 * Math.sin(t * .093 - phase);
  const rain = rainOf(local), convection = convectionOf(wx, local);
  // the steady wind under the cloud (showers and squalls freshen it), and the wind of this moment
  wind.steady = wind.baseSpeed + rain * (4 + 10 * convection);
  wind.gust = gust;
  wind.speed = wind.baseSpeed * (1 + gust) + rain * (4 + 10 * convection);
  const seaMist = (1 - smooth(6, 12, wind.speed)) * smooth(.12, .55, local)
    * (1 - smooth(.02, .32, sun.y)) * (.5 + .5 * smooth(-.22, .02, sun.y));
  const fog = Math.min(1, seaMist + .62 * rain + .13 * cover);
  const deep = fixed ? () => convection : (la, lo) => convectionOf(wx, density(wx, la, lo, hours));
  return {seed, sun, wind, cover, local, daylight, rain, convection, fog, ...lightning(seed, {lat, lon}, t, deep)};
}

// The moon in a place's sky at an instant, the way sunLocal() gives the sun (x east, y up, z south), with the share
// of its disc that is lit. Low-precision theory: good to about a degree, which is what a picture of it needs.
export function moonLocal(lat, lon, epochMillis) {
  const RAD = Math.PI / 180, days = epochMillis / 86400000 - 10957.5;
  const longitude = (218.316 + 13.176396 * days + 6.289 * Math.sin((134.963 + 13.064993 * days) * RAD)) * RAD, latitude = 5.128 * Math.sin((93.272 + 13.22935 * days) * RAD) * RAD;
  const tilt = (23.439 - 4e-7 * days) * RAD;
  const x = Math.cos(latitude) * Math.cos(longitude), y = Math.cos(tilt) * Math.cos(latitude) * Math.sin(longitude) - Math.sin(tilt) * Math.sin(latitude);
  const declination = Math.asin(Math.sin(tilt) * Math.cos(latitude) * Math.sin(longitude) + Math.cos(tilt) * Math.sin(latitude)), ascension = Math.atan2(y, x);
  const hour = ((280.46061837 + 360.98564736629 * days) % 360 + lon) * RAD - ascension, la = lat * RAD;
  const anomaly = (357.528 + .9856003 * days) * RAD, sun = ((280.46 + .9856474 * days) % 360 + 1.915 * Math.sin(anomaly) + .02 * Math.sin(2 * anomaly)) * RAD;
  return {x: -Math.cos(declination) * Math.sin(hour), y: Math.sin(la) * Math.sin(declination) + Math.cos(la) * Math.cos(declination) * Math.cos(hour),
    z: -(Math.cos(la) * Math.sin(declination) - Math.sin(la) * Math.cos(declination) * Math.cos(hour)), lit: (1 - Math.cos(longitude - sun) * Math.cos(latitude)) / 2};
}

// Fictional mixed tide, in metres about mean level. The lunar and solar semidiurnal constituents beat
// against each other and the diurnal term makes the two highs unequal.
export function tideAt({lat = 0, lon = 0}, seed, t) {
  const TAU = 2 * Math.PI, RAD = Math.PI / 180, phase = TAU * roll(seed, 'tide') + lon * RAD;
  const cycle = hours => TAU * t / (3600 * hours);
  return .27 * Math.sin(cycle(12.4206) + 2 * phase)
    + .10 * Math.sin(cycle(12) + 2 * lon * RAD) + .08 * Math.sin(cycle(23.934) + phase + lat * RAD);
}
export const _test = {pulse, SLOT, CELL};

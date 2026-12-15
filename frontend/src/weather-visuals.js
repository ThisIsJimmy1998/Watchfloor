// Appearance only. Cloud cover, the forecast and the rules still belong to weather-field.js.
// All phases come from exercise time, including the gusts between the METOC samples.
import {cloudFraction, density} from './weather-field.js';
import {roll, sunLocal} from './geo.js';

const smooth = (a, b, x) => {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

// East and south in scene metres per second. Keep the unmodulated flow for advection:
// multiplying time by a changing gust speed would make the deck jump when seeking.
export function steeringWind(weather, lat) {
  const x = weather.flow.u * 111200 * Math.cos(lat * Math.PI / 180) / 3600;
  const z = -weather.flow.v * 111200 / 3600;
  return {x, z, baseSpeed: Math.hypot(x, z)};
}

// A short return stroke and a diffuse afterglow. The strike location stays put across
// the pulse. Keep consecutive events well apart, even across two neighbouring slots.
function lightning(seed, t, strength) {
  const slot = Math.floor(t / 17);
  const draw = key => roll(seed, 'lightning/' + slot + '/' + key);
  const age = t - (17 * slot + 2 + 9 * draw('time'));
  const active = draw('chance') < strength;
  const strike = {x: draw('east') - .5, z: draw('south') - .5};
  const flash = active && age >= 0 && age < 1.4 ? strength * (.74 * Math.exp(-age * 4.4)
    + .52 * Math.exp(-(((age - .26) / .095) ** 2))) : 0;
  // Delayed thunder for the optional ambient mix. No timers or queued events on seek.
  const lag = age - 1.25 - 2 * Math.hypot(strike.x, strike.z);
  const thunder = active && lag >= 0 ? strength * smooth(0, .22, lag) * (1 - smooth(.22, 3.25, lag)) : 0;
  return {flash, strike, thunder};
}

export function conditions(world, {lat, lon}, t, cover) {
  const wx = world.weather, hours = t / 3600;
  const seed = wx.noise_seed ?? world.seed;
  const local = density(wx, lat, lon, hours);
  cover ??= cloudFraction(wx, lat, lon, hours);
  const sun = sunLocal(lat, lon, Date.parse(world.epoch) + t * 1000);
  const daylight = smooth(-.105, .24, sun.y);
  const wind = steeringWind(wx, lat);
  const phase = 2 * Math.PI * roll(seed, 'gust') + lat * .7 + lon * .3;
  const gust = .075 * Math.sin(t * .33 + phase) + .11 * Math.sin(t * .093 - phase);
  // Use the same onset as the plotted rain bands. A nearby storm can cover a look
  // without putting the ground under the heaviest part of the shower.
  const rain = smooth(.62, .88, local);
  const convection = smooth(.72, wx.severe ?? .86, local);
  wind.speed = wind.baseSpeed * (1 + gust) + rain * (4 + 10 * convection);
  const seaMist = (1 - smooth(6, 12, wind.speed)) * smooth(.12, .55, local)
    * (1 - smooth(.02, .32, sun.y)) * (.5 + .5 * smooth(-.22, .02, sun.y));
  const fog = Math.min(1, seaMist + .62 * rain + .13 * cover);
  const cell = seed ^ Math.imul(Math.floor(lat * 2), 73856093) ^ Math.imul(Math.floor(lon * 2), 19349663);
  return {seed, sun, wind, cover, daylight, rain, fog, ...lightning(cell, t, convection)};
}

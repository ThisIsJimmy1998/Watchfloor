// The night sky: the catalogue's stars, the Moon and the planets stand where an independent ephemeris puts them.
import test from 'node:test';
import assert from 'node:assert/strict';
import {stars, skyPlace, skyTurn, moonPlace, planets, milkyWay, faintest, siderealTime, tintOf, GALACTIC} from '../src/star-catalogue.js';

const RAD = Math.PI / 180;
const apart = (a1, z1, a2, z2) => Math.acos(Math.min(1, Math.sin(a1 * RAD) * Math.sin(a2 * RAD) + Math.cos(a1 * RAD) * Math.cos(a2 * RAD) * Math.cos((z1 - z2) * RAD))) / RAD;
// Altitude and azimuth (degrees, no refraction) from PyEphem 4.2.1 (the XEphem engine: its own star places with
// proper motion, nutation and aberration; VSOP87 planets; its own lunar theory), computed apart from this code, for
// the Spratlys twice, Guam, Luzon and Sydney. A star is [altitude, azimuth, J2000 right ascension, declination];
// a planet [altitude, azimuth, magnitude]; the Moon [altitude, azimuth, share lit], as seen from the place.
const CASES = [
  {place: 'spratly', lat: 10.0, lon: 114.5, ms: 1773496800000,
    stars: {Sirius: [46.1549, 232.687, 101.283, -16.725], Canopus: [18.3628, 204.5267, 95.9882, -52.6955], Arcturus: [14.9443, 72.793, 213.9069, 19.1679], Vega: [-30.1394, 33.0548, 279.2366, 38.7858], Rigel: [29.6985, 254.528, 78.6345, -8.2016], Betelgeuse: [42.9601, 270.846, 88.7931, 7.4071], Acrux: [7.3539, 159.552, 186.649, -63.0992], Polaris: [9.9938, 359.3693, 37.9796, 89.264], Antares: [-23.2094, 114.6579, 247.3518, -26.4322], Achernar: [-20.2717, 212.4558, 24.4297, -57.237]},
    planets: {Mercury: [-65.4355, 279.1979, 2.75], Venus: [-35.6378, 281.0947, -3.8], Mars: [-65.6037, 270.1555, 1.19], Jupiter: [58.3199, 297.8942, -2.2], Saturn: [-42.1002, 278.3282, 0.97]},
    moon: [-70.9743, 136.3861, 0.212]},
  {place: 'spratly', lat: 10.0, lon: 114.5, ms: 1773520200000,
    stars: {Sirius: [-43.7794, 256.3218, 101.283, -16.725], Canopus: [-35.7211, 209.7381, 95.9882, -52.6955], Arcturus: [68.4399, 297.0821, 213.9069, 19.1679], Vega: [40.666, 46.5763, 279.2366, 38.7858], Rigel: [-65.7642, 272.2923, 78.6345, -8.2016], Betelgeuse: [-51.3243, 295.4591, 88.7931, 7.4071], Acrux: [8.3245, 199.581, 186.649, -63.0992], Polaris: [9.3853, 0.0908, 37.9796, 89.264], Antares: [51.2941, 160.7957, 247.3518, -26.4322], Achernar: [-37.5826, 160.0862, 24.4297, -57.237]},
    planets: {Mercury: [-17.0932, 92.6533, 2.66], Venus: [-43.809, 75.706, -3.8], Mars: [-18.3005, 96.2088, 1.19], Jupiter: [-29.4101, 303.6203, -2.2], Saturn: [-38.9188, 82.5959, 0.97]},
    moon: [12.0598, 116.1443, 0.1902]},
  {place: 'guam', lat: 13.58, lon: 144.92, ms: 1788351300000,
    stars: {Sirius: [-62.0912, 100.2152, 101.2829, -16.7252], Canopus: [-42.3709, 152.5474, 95.9882, -52.6955], Arcturus: [-1.218, 289.9331, 213.9067, 19.1676], Vega: [52.8722, 318.5205, 279.2366, 38.7858], Rigel: [-39.3414, 89.483, 78.6345, -8.2016], Betelgeuse: [-44.043, 65.2736, 88.7931, 7.4071], Acrux: [-26.7449, 204.9088, 186.649, -63.0992], Polaris: [13.5077, 0.6421, 37.98, 89.264], Antares: [17.2191, 236.269, 247.3518, -26.4322], Achernar: [-3.1368, 148.4065, 24.4297, -57.2371]},
    planets: {Mercury: [-47.9332, 297.1694, -1.35], Venus: [-21.2544, 261.3682, -4.39], Mars: [-45.9794, 33.5302, 1.24], Jupiter: [-58.6641, 348.3506, -1.65], Saturn: [26.7133, 93.6104, 0.45]},
    moon: [2.2777, 68.549, 0.702]},
  {place: 'luzon', lat: 14.99, lon: 120.49, ms: 1797874800000,
    stars: {Sirius: [55.2986, 204.3792, 101.2829, -16.7253], Canopus: [20.2054, 192.5385, 95.9882, -52.6955], Arcturus: [-2.8316, 69.4289, 213.9066, 19.1674], Vega: [-34.0705, 15.3473, 279.2367, 38.7858], Rigel: [46.7659, 240.0272, 78.6345, -8.2016], Betelgeuse: [62.8281, 256.7497, 88.7931, 7.4071], Acrux: [-5.2228, 154.6582, 186.649, -63.0992], Polaris: [15.2151, 359.4029, 37.9803, 89.264], Antares: [-43.9061, 112.5313, 247.3518, -26.4322], Achernar: [-13.1408, 213.892, 24.4297, -57.2371]},
    planets: {Mercury: [-57.9303, 111.7151, -0.62], Venus: [-18.8837, 98.8073, -4.36], Mars: [45.9674, 89.2513, 0.11], Jupiter: [57.3852, 88.5096, -2.19], Saturn: [-16.5774, 275.5374, 0.81]},
    moon: [30.1575, 289.8088, 0.9189]},
  {place: 'south', lat: -33.9, lon: 151.2, ms: 1812193200000,
    stars: {Sirius: [-5.0663, 245.9038, 101.2828, -16.7254], Canopus: [13.9734, 214.8589, 95.9882, -52.6955], Arcturus: [36.896, 5.1838, 213.9065, 19.1672], Vega: [-7.1422, 47.4093, 279.2367, 38.7859], Rigel: [-27.294, 237.3554, 78.6345, -8.2016], Betelgeuse: [-29.4746, 258.388, 88.7931, 7.4071], Acrux: [57.3911, 198.8884, 186.649, -63.0992], Polaris: [-34.4972, 359.7824, 37.9807, 89.264], Antares: [56.5879, 87.558, 247.3518, -26.4322], Achernar: [1.0982, 177.1926, 24.4298, -57.2371]},
    planets: {Mercury: [-32.3768, 278.7454, 1.31], Venus: [-63.2025, 240.3831, -3.8], Mars: [26.8918, 303.8416, 0.82], Jupiter: [10.1255, 296.4047, -1.77], Saturn: [-62.7898, 166.1907, 0.64]},
    moon: [-45.254, 276.3117, 0.0071]}
];

test('the catalogue is the real sky: every star to magnitude 5.5, brightest first', () => {
  const c = stars();
  assert.equal(c.count, 2851);
  assert.ok(Math.abs(c.mag[0] + 1.44) < .03, 'Sirius leads');
  assert.ok(Math.abs(c.ra[0] / RAD - 101.287) < .02 && Math.abs(c.dec[0] / RAD + 16.716) < .02);
  for (let i = 1; i < c.count; i++) assert.ok(c.mag[i] >= c.mag[i - 1] - 1e-6 && c.mag[i] <= 5.5 + 1e-6);
  for (let i = 0; i < c.count; i += 97) assert.ok(Math.abs(Math.hypot(c.unit[3 * i], c.unit[3 * i + 1], c.unit[3 * i + 2]) - 1) < 1e-6);
  assert.equal(stars(), c, 'decoded once');
  // Sirius is blue-white, Betelgeuse orange
  const sirius = tintOf(c.bv[0]), red = tintOf(1.85);
  assert.ok(sirius[2] >= sirius[0] && red[0] > red[2] + .4);
});

test('known stars stand where an independent ephemeris puts them, to a twentieth of a degree', () => {
  const c = stars();
  let worst = 0, n = 0;
  for (const k of CASES) for (const [name, [alt, az, ra, dec]] of Object.entries(k.stars)) {
    // the catalogue's own entry for the star: the one nearest its J2000 place
    let best = 0, d = 9;
    for (let i = 0; i < c.count; i++) { const s = apart(dec, ra, c.dec[i] / RAD, c.ra[i] / RAD); if (s < d) { d = s; best = i; } }
    assert.ok(d < .03, `${name} is in the catalogue (${d.toFixed(3)} degrees off)`);
    const p = skyPlace(k.lat, k.lon, k.ms, c.ra[best], c.dec[best]), miss = apart(alt, az, p.altitude, p.azimuth);
    assert.ok(miss < .05, `${name} over ${k.place}: ${miss.toFixed(3)} degrees from the ephemeris`);
    worst = Math.max(worst, miss); n++;
  }
  assert.equal(n, 50);
  assert.ok(worst < .03, 'the worst of them: ' + worst.toFixed(4));
});

test('the Southern Cross stands low in the south from the Spratlys before a December dawn, Orion in the west', () => {
  const ms = Date.parse('2026-12-19T20:00:00Z'), at = [10, 114.5];
  const acrux = skyPlace(...at, ms, 186.65 * RAD, -63.099 * RAD), canopus = skyPlace(...at, ms, 95.988 * RAD, -52.696 * RAD), betelgeuse = skyPlace(...at, ms, 88.793 * RAD, 7.407 * RAD), polaris = skyPlace(...at, ms, 37.95 * RAD, 89.264 * RAD);
  assert.ok(acrux.altitude > 5 && acrux.altitude < 14 && acrux.azimuth > 150 && acrux.azimuth < 175, 'Acrux');
  assert.ok(canopus.altitude > 10 && canopus.altitude < 22 && canopus.azimuth > 195 && canopus.azimuth < 220, 'Canopus');
  assert.ok(betelgeuse.azimuth > 255 && betelgeuse.azimuth < 285 && betelgeuse.altitude > 25, 'Orion westering');
  assert.ok(Math.abs(polaris.altitude - 10) < 1 && (polaris.azimuth < 2 || polaris.azimuth > 358), 'the pole star as high as the latitude');
  // the sky turns once a sidereal day, and the turn is a rotation
  assert.ok(Math.abs(siderealTime(ms + 86164090.5) - siderealTime(ms)) < 1e-6);
  const T = skyTurn(...at, ms);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) assert.ok(Math.abs(T[3 * r] * T[3 * q] + T[3 * r + 1] * T[3 * q + 1] + T[3 * r + 2] * T[3 * q + 2] - (r === q ? 1 : 0)) < 1e-9);
  assert.deepEqual(skyTurn(...at, ms), T, 'a pure function of the place and the instant');
});

test('the Moon and the planets likewise: place to a tenth of a degree, phase to a hundredth', () => {
  for (const k of CASES) {
    const m = moonPlace(k.lat, k.lon, k.ms);
    assert.ok(apart(k.moon[0], k.moon[1], m.altitude, m.azimuth) < .1, `the Moon over ${k.place}`);
    assert.ok(Math.abs(m.lit - k.moon[2]) < .01, 'its phase');
    assert.ok(Math.abs(Math.hypot(m.x, m.y, m.z) - 1) < 1e-9);
    for (const p of planets(k.ms)) {
      const [alt, az, mag] = k.planets[p.name], q = skyPlace(k.lat, k.lon, k.ms, p.ra, p.dec);
      assert.ok(apart(alt, az, q.altitude, q.azimuth) < .12, `${p.name} over ${k.place}`);
      assert.ok(Math.abs(p.mag - mag) < .6, `${p.name}'s brightness`);
    }
  }
  // (a pure function of the place and the instant)
  assert.deepEqual(moonPlace(0, 100, CASES[0].ms), moonPlace(0, 100, CASES[0].ms));
  assert.deepEqual(planets(CASES[0].ms).map(p => p.name), ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);
});

test('the Milky Way is brightest toward the galaxy\'s centre and keeps to its plane', () => {
  const g = milkyWay(), at = (l, b) => g.cells[Math.round((b + g.half) / (2 * g.half) * (g.height - 1)) * g.width + Math.round(l / 360 * g.width) % g.width];
  assert.equal(g.cells.length, g.width * g.height);
  assert.ok(at(2, -3) >= 12 && at(2, -3) > at(180, 0) && at(285, -1) > at(180, 0), 'Sagittarius and Carina over the anticentre');
  for (let l = 0; l < 360; l += 5) assert.equal(at(l, -g.half) + at(l, g.half), 0, 'nothing at the edge of the picture');
  let lit = 0; for (let l = 0; l < 360; l += 2) lit += at(l, 0) > 0;
  assert.ok(lit > 150, 'all the way round');
  // the galactic pole of the turn is the real one (12h51.4m, +27.13)
  assert.ok(Math.abs(Math.atan2(GALACTIC[7], GALACTIC[6]) / RAD + 360 - 192.86) < .05 && Math.abs(Math.asin(GALACTIC[8]) / RAD - 27.13) < .05);
});

test('what the sky leaves to the camera: nothing by day, the brightest at dusk, all of them in the dark', () => {
  assert.ok(faintest(20) < -4.4 && faintest(-6) > 1 && faintest(-6) < 2.2 && faintest(-30) > 5.5);
  for (let s = -20; s < 6; s++) assert.ok(faintest(s) >= faintest(s + 1));
  assert.ok(faintest(-40, {y: .7, lit: 1}) < faintest(-40, {y: .7, lit: .3}) && faintest(-40, {y: .7, lit: .3}) < faintest(-40));
  assert.equal(faintest(-40, {y: -.3, lit: 1}), faintest(-40), 'a Moon below the horizon lights nothing');
  assert.ok(faintest(-40, null, 1, 0) < faintest(-40, null, 1, 9000) && faintest(-40, null, 1, 9000) < faintest(-40));
});

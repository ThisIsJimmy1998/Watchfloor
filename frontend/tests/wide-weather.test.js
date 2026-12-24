// The exercise's weather as the weather of the whole globe (wide-weather.js): the seamless field the globe's
// cloud and the chart are baked from, against the rules' own density() wherever the rules read it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world} from './helpers.js';
import {density, cloudFraction, severe} from '../src/weather-field.js';
import {worldDensity, createWideWeather, WIDE} from '../src/wide-weather.js';

const wx = world.weather;
const reference = JSON.parse(readFileSync(new URL('./fixtures/weather-reference.json', import.meta.url), 'utf8'));
const weathers = [wx, ...Object.values(reference).map(r => ({...wx, ...r.wx, noise_seed: r.wx.noise_seed ?? wx.noise_seed}))];

test('the globe\'s field is the rules\' density() everywhere the exercise reaches', () => {
  let checked = 0, s = 7;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const w of weathers) {
    // the forecast area, every requirement, every sector, every base and a wide margin round them
    for (const p of [...world.pirs, ...Object.values(world.sectors), ...Object.values(world.bases || {})]) if (Number.isFinite(p.lat))
      for (const hours of [0, 5.5, 13.25, 23.9]) { assert.equal(worldDensity(w, p.lat, p.lon, hours), density(w, p.lat, p.lon, hours)); checked++; }
    for (let i = 0; i < 3000; i++) {
      const lat = -48 + 96 * rnd(), lon = -160 + 320 * rnd(), hours = 24 * rnd();
      assert.equal(worldDensity(w, lat, lon, hours), density(w, lat, lon, hours)); checked++;
    }
    const [south, north] = w.box.lat, [west, east] = w.box.lon;
    assert.ok(north < WIDE.POLE[0] - 15 && south > -WIDE.POLE[0] && east < WIDE.SEAM - 25 && west > -WIDE.SEAM, 'the joins are far from the forecast area');
  }
  assert.ok(checked > 9000);
  // (longitude is taken any way round)
  assert.ok(Math.abs(worldDensity(wx, 12, 115 + 360, 3) - density(wx, 12, 115, 3)) < 1e-9); assert.ok(Math.abs(worldDensity(wx, 12, 115 - 720, 3) - density(wx, 12, 115, 3)) < 1e-9);
});

test('it has no edge: it meets itself at the antimeridian and at both poles, and nothing steps in between', () => {
  for (const w of weathers) for (const hours of [0, 7.3, 19]) {
    for (let lat = -89; lat <= 89; lat += 3.1) assert.ok(Math.abs(worldDensity(w, lat, 179.99999, hours) - worldDensity(w, lat, -179.99999, hours)) < 1e-4, `antimeridian at ${lat}`);
    for (const pole of [90, -90]) {
      const at = worldDensity(w, pole, 0, hours);
      for (let lon = -180; lon < 180; lon += 23) assert.ok(Math.abs(worldDensity(w, pole * .9999999, lon, hours) - at) < 1e-4, `the ${pole > 0 ? 'north' : 'south'} pole is one place`);
    }
  }
  // two kilometres apart anywhere on the Earth, the field differs by no more than it does inside the theatre
  let theatre = 0, globe = 0;
  const step = (lat, lon, of) => Math.max(Math.abs(of(wx, lat, lon, 5) - of(wx, lat + .018, lon, 5)), Math.abs(of(wx, lat, lon, 5) - of(wx, lat, lon + .018 / Math.max(.02, Math.cos(lat * Math.PI / 180)), 5)));
  for (let lat = 5; lat <= 25; lat += .31) for (let lon = 105; lon < 127; lon += .29) theatre = Math.max(theatre, step(lat, lon, density));
  for (let lat = -89.5; lat <= 89.5; lat += .43) for (let lon = -180; lon < 180; lon += 1.7) globe = Math.max(globe, step(lat, lon, worldDensity));
  assert.ok(globe < 1.6 * theatre, `largest step over two kilometres: ${globe} on the globe, ${theatre} in the theatre`);
  // and it is the same broken sky in the joins as outside them: about as much of it clear, about as much overcast
  const share = (lat0, lat1, lon0, lon1) => { let clear = 0, n = 0; for (let lat = lat0; lat <= lat1; lat += .7) for (let lon = lon0; lon < lon1; lon += .9) { n++; if (worldDensity(wx, lat, lon, 9) < .12) clear++; } return clear / n; };
  const plain = share(-40, 40, -150, 90), seam = share(-40, 40, 165, 195), cap = share(60, 89, -180, 180);
  assert.ok(Math.abs(seam - plain) < .2 && Math.abs(cap - plain) < .25, `share of clear sky: ${plain} away from the joins, ${seam} across the antimeridian, ${cap} round the pole`);
});

test('weather packets contain the whole globe and the higher resolution theatre, with room for the pose', () => {
  const weather = createWideWeather(wx);
  const packet = weather.packet(300);
  assert.equal(packet.blend,.5);
  assert.ok(JSON.stringify(packet).length<200*1024);
  for (const field of [packet.fieldA,packet.fieldB]) {
    assert.equal(atob(field).length, WIDE.COLS*(WIDE.ROWS+WIDE.LOCAL_ROWS));
  }
  assert.notEqual(packet.fieldA,packet.fieldB);
  const errors=weather.check(1000);
  assert.ok(errors.worst<=1/510 && errors.worstInForecastArea<=1/510);
  assert.deepEqual(createWideWeather(null).packet(42),{});
});

test('the globe weather uses the original clock on rewind and reuses the shared next sample', () => {
  const weather = createWideWeather(wx), frame = weather.packet(791);
  assert.equal(frame.blend,791/600-1);
  assert.equal(weather.check().bakes,2);
  assert.equal(weather.packet(1100).fieldA,frame.fieldA);
  assert.equal(weather.check().bakes,2);
  assert.equal(weather.packet(1300).fieldA,frame.fieldB);
  assert.equal(weather.check().bakes,3);
  weather.packet(63000);
  assert.equal(weather.check().bakes,5);
  assert.deepEqual(weather.packet(791),frame);
  weather.dispose();
  assert.equal(weather.check(),null);
});

test('the rules that read the weather are untouched by any of this', () => {
  // (weather-field.js is not this work's to change: these are its answers at the fixture's requirements, recorded before)
  const p = world.pirs[1];
  assert.equal(cloudFraction(wx, p.lat, p.lon, 6060 / 3600), 0.907036595827835);
  assert.equal(density(wx, 16.25, 126.5, 0), 1);
  assert.equal(severe(wx, 16.25, 126.5, 0), true); assert.equal(severe(wx, world.pirs[0].lat, world.pirs[0].lon, 4.4), false);
});

// The exercise's weather as the weather of the whole globe (wide-weather.js): the seamless field the globe's
// cloud and the chart are baked from, against the rules' own density() wherever the rules read it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world} from './helpers.js';
import {density, cloudFraction, severe} from '../src/weather-field.js';
import {worldDensity, createWideWeather, fieldUniforms, fieldShader, wideWeatherShader, chartFragment, WIDE, _test as wide} from '../src/wide-weather.js';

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

test('the field is handed to the graphics card whole: seed, flow and every travelling system', () => {
  for (const w of weathers) {
    const u = fieldUniforms(w);
    assert.equal(u.wxSeed.value, w.noise_seed); assert.equal(u.wxCount.value, w.systems.length);
    assert.deepEqual(u.wxFlow.value.toArray(), [w.flow.u, w.flow.v, w.base ?? .37, w.gain ?? 2.3]);
    w.systems.forEach((m, i) => {
      assert.deepEqual(u.wxSysA.value[i].toArray(), [wide.KIND[m.kind], m.lat0, m.lon0, m.peak]);
      assert.deepEqual(u.wxSysB.value[i].toArray(), [m.dlat, m.dlon, m.t0, m.t1]);
      assert.equal(u.wxSysC.value[i].x, m.kind === 'front' ? m.len_km : m.r_km);
      if (m.kind === 'typhoon') assert.deepEqual([u.wxSysD.value[i].x, u.wxSysD.value[i].y], [m.spin, m.phase]);
      if (m.kind === 'front') assert.deepEqual([u.wxSysC.value[i].y, u.wxSysC.value[i].z, u.wxSysC.value[i].w], [m.wid_km, m.rot, m.bend || 0]);
    });
    assert.ok(w.systems.length <= wide.MAX_SYSTEMS);
  }
  // the lattice hash of weather-field.js, in integers (browser.mjs reads the baked texture back against density())
  for (const constant of ['374761393u', '668265263u', '2147483647u', '1274126177u', '0xFFFFFFu']) assert.ok(fieldShader.includes(constant), constant);
  assert.ok(!/wxBox|BORDER/.test(wideWeatherShader + chartFragment), 'nothing the globe draws knows of a box');
  assert.ok(!/cloudMap/.test(wideWeatherShader), 'nor of a photograph of another day\'s cloud');
});

test('the globe\'s clock drives the field identically after a rewind, blending the instants either side of it', () => {
  const weather = createWideWeather(wx), u = weather.uniforms;
  assert.deepEqual(weather.slotsAt(300), {slot: 0, fraction: .5}); assert.deepEqual(weather.slotsAt(600), {slot: 1, fraction: 0});
  assert.equal(weather.update(300, null), false, 'with no graphics card there is nothing to bake, and no error');
  // a stand-in for the renderer: it records what it is asked to draw into
  const drawn = [], renderer = {toneMapping: 1, autoClear: false, getRenderTarget: () => null, setRenderTarget: t => { if (t) drawn.push(t); }, render() {}};
  assert.equal(weather.update(791, renderer), true); assert.deepEqual(weather.slots().sort(), [1, 2]); assert.equal(drawn.length, 2);
  const frame = [u.wxBlend.value, u.wxVortex.value.toArray(), u.wxFieldA.value.uuid, u.wxFieldB.value.uuid];
  assert.ok(Math.abs(frame[0] - (791 / 600 - 1)) < 1e-12);
  assert.equal(weather.update(1100, renderer), false, 'within the same pair of instants nothing is baked again');
  assert.equal(weather.update(1300, renderer), true); assert.equal(drawn.length, 3, 'a step forward reuses one of the two');
  assert.equal(weather.update(63000, renderer), true); assert.equal(drawn.length, 5);
  assert.notDeepEqual(u.wxVortex.value.toArray(), frame[1]);
  weather.update(791, renderer, 0);
  assert.deepEqual([u.wxBlend.value, u.wxVortex.value.toArray()], frame.slice(0, 2));
  assert.deepEqual(weather.slots().sort(), [1, 2]);
  assert.notEqual(u.wxFieldA.value.uuid, u.wxFieldB.value.uuid);
  assert.equal(u.wxFlashes.value, 0, 'and lightning can be turned down');
  assert.equal(renderer.toneMapping, 1); assert.equal(renderer.autoClear, false);
  // the cyclone's eye is where the rules put it
  const eye = wx.systems.find(m => m.kind === 'typhoon'), hours = 791 / 3600;
  assert.ok(Math.abs(u.wxVortex.value.x - (eye.lon0 + eye.dlon * hours)) < 1e-9 && Math.abs(u.wxVortex.value.y - (eye.lat0 + eye.dlat * hours)) < 1e-9);
  weather.dispose();
});

test('the rules that read the weather are untouched by any of this', () => {
  // (weather-field.js is not this work's to change: these are its answers at the fixture's requirements, recorded before)
  const p = world.pirs[1];
  assert.equal(cloudFraction(wx, p.lat, p.lon, 6060 / 3600), 0.907036595827835);
  assert.equal(density(wx, 16.25, 126.5, 0), 1);
  assert.equal(severe(wx, 16.25, 126.5, 0), true); assert.equal(severe(wx, world.pirs[0].lat, world.pirs[0].lon, 4.4), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {cloudFraction} from '../src/weather-field.js';
import {conditions} from '../src/weather-visuals.js';
import {cloudPath, createAtmosphere, obscured} from '../src/sensor-atmosphere.js';
import {_test as sensor} from '../src/sensor-view.js';

const storm = {lat: 16.25, lon: 126.5};

test('weather follows local density and the watch sun, including a clear area in a typhoon watch', () => {
  const clear = conditions(world, world.pirs[0], 15900);
  assert.equal(clear.cover + clear.rain + clear.fog + clear.flash + clear.thunder, 0);
  const wet = conditions(world, world.pirs[1], 6060);
  assert.ok(wet.cover > .9 && wet.rain > 0 && wet.rain < 1 && wet.fog > 0);
  assert.equal(wet.cover, cloudFraction(world.weather, world.pirs[1].lat, world.pirs[1].lon, 6060 / 3600));
  assert.ok(wet.sun.x > 0 && wet.daylight === 1);
  const dusk = conditions(world, world.pirs[5], 33120);
  assert.ok(dusk.sun.x < 0 && dusk.daylight < 1 && dusk.daylight > 0 && dusk.fog > 0);
  assert.equal(conditions(world, world.pirs[5], 54000).daylight, 0);
  assert.ok(conditions(world, storm, 0).wind.speed > wet.wind.speed);
});

test('local lightning precedes thunder and replays after a seek with no queued effects', () => {
  const samples = Array.from({length: 68}, (_, i) => conditions(world, storm, i / 4));
  const first = samples.findIndex(w => w.flash > .1);
  assert.ok(first > 0 && samples[first].rain === 1 && samples[first].thunder === 0);
  assert.ok(samples.findIndex(w => w.thunder > .1) > first + 4);
  assert.equal(samples.at(-1).flash + samples.at(-1).thunder, 0);
  conditions(world, storm, 81000);
  assert.deepEqual(conditions(world, storm, first / 4), samples[first]);
  const other = {...world, weather: {...world.weather, noise_seed: 31415}};
  assert.notDeepEqual(conditions(other, storm, first / 4).strike, samples[first].strike);
});

test('the displayed cloud path and the original evidence mask agree at shallow and orbital angles', () => {
  const tile = sensor.clouds(), wx = world.weather, t = 82351.75, lat = 21;
  const layer = createAtmosphere(tile);
  for (const elevation of [2, 9, 45, 89]) for (const azimuth of [0, 61, 207, 314]) {
    const look = {mode: 'EO', elevation, azimuth, orbital: elevation > 25};
    const path = cloudPath(tile, wx, lat, look, t, .53);
    const weather = conditions(world, {lat, lon: 121}, t, .53);
    layer.update(path, weather, look, t, 1200);
    const u = layer.mesh.material.uniforms;
    assert.equal(u.orbital.value, look.orbital);
    assert.equal(u.threshold.value, tile.threshold(.53));
    const rad = Math.PI / 180, slope = 1700 / Math.tan(Math.max(4, elevation) * rad);
    const east = wx.flow.u * 111200 * Math.cos(lat * rad) / 3600, north = wx.flow.v * 111200 / 3600;
    for (let x = -1100; x <= 1100; x += 110) {
      const z = .43 * x;
      const a = (x + Math.sin(azimuth * rad) * slope - east * t) / 5200;
      const b = (z - Math.cos(azimuth * rad) * slope + north * t) / 5200;
      assert.equal(obscured(tile, path, x, z), tile.sample(a, b) > tile.threshold(.53) + .01);
      assert.ok(Math.abs(a - (x / 5200 + u.offset.value.x + u.drift.value.x)) < 1e-10);
      assert.ok(Math.abs(b - (z / 5200 + u.offset.value.y + u.drift.value.y)) < 1e-10);
    }
  }
  layer.dispose();
});

test('the infrared deck retains the mask without optical lightning, clear looks have no obstruction', () => {
  const tile = sensor.clouds(), layer = createAtmosphere(tile);
  const weather = {...conditions(world, storm, 4), flash: .8};
  const look = {azimuth: 45, elevation: 18};
  for (const mode of ['EO', 'IR', 'EO']) {
    const path = cloudPath(tile, world.weather, storm.lat, look, 4, weather.cover);
    layer.update(path, weather, {...look, mode}, 4, 1200);
    const u = layer.mesh.material.uniforms;
    assert.equal(u.thermal.value, mode === 'IR');
    assert.equal(u.flash.value, mode === 'IR' ? 0 : .8);
    assert.equal(u.threshold.value, tile.threshold(weather.cover));
  }
  const path = cloudPath(tile, world.weather, storm.lat, look, 4, 0);
  assert.equal(obscured(tile, path, 0, 0), false);
  layer.dispose();
});

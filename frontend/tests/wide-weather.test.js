import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {density} from '../src/weather-field.js';
import {createWideWeather} from '../src/wide-weather.js';

test('Wide samples the watch field south to north and reuses one grid across each boundary', () => {
  const wx = world.weather, {uniforms: u, update} = createWideWeather(wx);
  const box = u.wxBox.value, field = u.wxField.value;
  const {width, height, data} = field.image;
  update(300);
  assert.equal(u.wxBlend.value, .5);
  const version = field.version;
  update(599);
  assert.equal(field.version, version);
  const next = data.filter((_, i) => i % 2 === 1);
  update(600);
  assert.equal(field.version, version + 1);
  assert.equal(u.wxBlend.value, 1);
  assert.deepEqual(data.filter((_, i) => i % 2 === 1), next);
  for (let y = 0; y < height; y += 17) for (let x = 0; x < width; x += 19) {
    const lat = box.y + (y + .5) / height * box.w, lon = box.x + (x + .5) / width * box.z;
    assert.equal(next[y * width + x], Math.round(density(wx, lat, lon, 1 / 6) * 255));
  }
  field.dispose();
});

test('Wide clock drives the cyclone and clouds identically after rewind, with optional flashes', () => {
  const {uniforms: u, update} = createWideWeather(world.weather);
  const snapshot = () => [u.wxField.value.image.data.slice(), u.wxBlend.value, u.wxVortex.value.toArray()];
  update(791);
  const frame = snapshot();
  assert.equal(u.wxFlashes.value, true);
  update(63000);
  assert.notDeepEqual(u.wxVortex.value.toArray(), frame[2]);
  update(791, true);
  assert.deepEqual(snapshot(), frame);
  assert.equal(u.wxFlashes.value, false);
  u.wxField.value.dispose();
});

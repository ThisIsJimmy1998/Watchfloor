import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {world} from './helpers.js';
import {geodeticPosition, sunDirection} from '../src/world.js';
import {sunElevation} from '../src/geo.js';
import {conditions} from '../src/weather-visuals.js';
import {daylightAt, dusk, nightLight, setNightLight} from '../src/night-light.js';
import {makeClock, MAX_RATE} from '../src/timeline.js';

function compare(watch, point, t) {
  const epoch = Date.parse(watch.epoch);
  const sun = sunDirection(epoch, t);
  const up = geodeticPosition(point.lat, point.lon).normalize();
  const east = geodeticPosition(0, point.lon + 90).normalize();
  const south = new Vector3().crossVectors(east, up);
  const wx = conditions(watch, point, t);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} vs ${b} at ${t}`);
  near(sun.dot(up), wx.sun.y);
  near(sun.dot(east), wx.sun.x);
  near(sun.dot(south), wx.sun.z);
  near(daylightAt(sun.dot(up)), wx.daylight);
  near(Math.asin(sun.dot(up)) * 180 / Math.PI, sunElevation(point.lat, point.lon, epoch + t * 1000));
  setNightLight('EO', wx.sun.y, t, wx);
  near(nightLight.value, dusk(sun.dot(up)));
  return wx;
}

test('globe and optical sensors cross dusk and dawn together during accelerated playback and rewind', () => {
  const clock = makeClock(world.duration), point = world.bases.BASA;
  clock.setRate(MAX_RATE);
  clock.play();
  clock.tick(0);
  const crossings = [];
  let last = compare(world, point, 0);
  for (let t = 60; t <= world.duration; t += 60) {
    const now = compare(world, point, clock.tick(t * 1000 / MAX_RATE));
    if (last.sun.y * now.sun.y < 0) {
      crossings.push(t);
      assert.ok(now.daylight > 0 && now.daylight < 1);
      assert.ok(nightLight.value > 0 && nightLight.value < 1);
      assert.equal(now.daylight > last.daylight, now.sun.x > 0);
    }
    last = now;
  }
  assert.equal(crossings.length, 2);
  const [sunset, sunrise] = crossings;
  assert.ok(sunset > 9 * 3600 && sunset < 10 * 3600);
  assert.ok(sunrise > 22 * 3600 && sunrise < 23 * 3600);
  clock.setRate(-MAX_RATE);
  clock.play();
  clock.tick(100000);
  clock.tick(100000 + (world.duration - sunset) * 1000 / MAX_RATE);
  assert.equal(clock.t, sunset);
  const saved = compare(world, point, clock.t);
  clock.seek(sunrise);
  assert.ok(compare(world, point, clock.t).sun.x > 0);
  assert.deepEqual(compare(world, point, sunset), saved);
});

test('a new epoch changes the seasonal light, weather seed alone does not', () => {
  const point = world.bases.BASA, t = 10 * 3600 + .125;
  const winter = compare(world, point, t);
  const next = {...world, seed: 77, weather: {...world.weather, noise_seed: 77}};
  assert.deepEqual(compare(next, point, t).sun, winter.sun);
  const summer = compare({...next, epoch: '2026-06-21T00:00:00Z'}, point, t);
  assert.ok(winter.sun.y < 0 && summer.sun.y > 0);
});

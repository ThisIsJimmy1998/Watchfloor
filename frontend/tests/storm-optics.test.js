import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world} from './helpers.js';
import {rainMotion, discharge, CHANNEL_POINTS} from '../src/storm-optics.js';
import {gazeOf, BASE} from '../src/sensor-horizon.js';
import {conditions, residualWater} from '../src/weather-visuals.js';

const cases = JSON.parse(readFileSync(new URL('./fixtures/weather-cases.json', import.meta.url)));
const close = (x, y) => assert.ok(Math.abs(x-y) < 1e-6, x + ' vs ' + y);

test('rain swings across the lens on turning and foreshortens when looking down', () => {
  const at = {lat: 14.99, lon: 120.49};
  const camera = (yaw, pitch) => gazeOf(at, {...at, yaw, pitch, alt: 530, fov: 42}, 16/9);
  const wind = {x: 4, z: 0, speed: 14};
  const a = rainMotion(camera(0,0), wind);
  const b = rainMotion(camera(180,0), wind);
  close(a.right,14);
  close(b.right,-14);
  close(a.up,-9.2);
  close(b.up,a.up);
  const into = rainMotion(camera(270,0), wind);
  close(into.right,0);
  close(into.ahead,-14);
  const down = rainMotion(camera(267,-90), {x:0,z:0,speed:0});
  close(down.right,0);
  close(down.up,0);
  close(down.ahead,9.2);
});

test('a channel and its three branches share the two return strokes and end at the mapped strike', () => {
  const pt = {lat: 18.4865238139173, lon: 122.02222551649902};
  const eye = {lat: 18.495657636252986, lon: 122.06087113322099};
  const t = 85720.97518664444;
  const first = conditions(world,eye,t);
  const next = conditions(world,eye,t+.25);
  assert.ok(first.flash > .3 && next.flash > .3);
  assert.deepEqual(first.strike, pt);
  const trace = discharge(first.seed,first.strike,BASE);
  assert.deepEqual(discharge(next.seed,next.strike,BASE),trace);
  assert.notDeepEqual(discharge(first.seed+1,pt,BASE),trace);
  assert.equal(trace.length, CHANNEL_POINTS);
  assert.equal(trace.filter(p => p.gain === 0).length, 4);
  assert.deepEqual(trace.find(p => p.y === 0), {x:0,y:0,z:0,gain:1});
  assert.equal(conditions(world,eye,t+1.8).flash,0);
});

test('all seeded channels are finite, with branches terminating above the surface', () => {
  for (const {noise_seed} of Object.values(cases)) {
    for (let i = 0; i < 25; i++) {
      const line = discharge(noise_seed,{lat: 14+i*.03,lon: 117.845},BASE);
      for (const {x,y,z,gain} of line) {
        assert.ok(Number.isFinite(x+z+y+gain) && y>=0 && gain>=0 && gain<=1);
      }
      assert.equal(line.filter(p => p.y === 0).length,1);
    }
  }
});

test('ten weather fields replay cloud, rain, sunlight, wind and residual wetness at mountains and coastal bases', () => {
  const patterns = new Set(), flows = new Set();
  let cloud = 0, clear = 0, wet = 0, drying = 0;
  for (const [key,weather] of Object.entries(cases)) {
    const w = {...world, seed: +key, weather};
    patterns.add(weather.pattern);
    flows.add(weather.flow.name);
    for (const [lat,lon] of [[8.81,117.67],[12.4,108.43],[16.25,126.5],[14.99,120.49],[9.74,118.75],[13.55,144.9]]) {
      const at = {lat,lon};
      for (let t=0; t<86400; t+=997) {
        const wx = conditions(w,at,t);
        assert.ok(wx.wetness >= wx.rain && wx.wetness <= 1);
        assert.ok(Number.isFinite(wx.wind.speed) && wx.wind.speed > 0);
        assert.ok(wx.cover >= 0 && wx.cover <= 1);
        if (wx.wetness > wx.rain + .001) drying++;
        if (wx.rain > .8) wet++;
        if (wx.cover > .96) cloud++;
        if (wx.cover < .04) clear++;
        if (t % (997*13) === 0) {
          conditions(w,at,t+9000);
          assert.deepEqual(conditions(w,at,t),wx);
          close(residualWater(weather,lat,lon,t/3600,wx.rain),wx.wetness);
        }
      }
    }
  }
  assert.deepEqual([...patterns].sort(),['fair','front','monsoon','showers','typhoon']);
  assert.equal(flows.size,2);
  assert.ok(clear && cloud && wet && drying);
});

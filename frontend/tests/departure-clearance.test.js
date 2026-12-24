import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {flightAt, _test} from '../src/blue-flight.js';
import {sightOf} from '../src/blue-sight.js';
import {readRelief} from '../src/geo-relief.js';

const bytes = readFileSync(new URL('../../watchfloor/web/assets/relief.bin', import.meta.url));
const relief = readRelief(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
const asset = world.assets.find(a => a.id === 'RQ170-1');
const orders = [{asset: asset.id, id: 'ORD-001', t: 0, pir: 'PIR-2', profile: 'close', runway: true}];
const flow = world.weather.flow;
for (const runway of ['21', '03']) {
  test('RQ-170 clears the surveyed Basa ridge on PIR-2 from runway ' + runway, () => {
    const w = runway === '21' ? world : {...world, weather: {...world.weather,
      flow: {...flow, from_deg: 40, u: -flow.u, v: -flow.v}}};
    const sim = simulate(w, {orders});
    const plan = _test.plansOf(w, sim, asset)[0];
    assert.equal(plan.runway, runway);
    const {lift, join, height} = plan.out;
    let top = 0, previous = height(lift);
    for (let t = lift + .25; t < join; t += .25) {
      const f = flightAt(w, sim, asset, t);
      const ground = relief.height(f.lat, f.lon);
      top = Math.max(top, ground);
      const clearance = 1000 * f.alt - ground;
      if (t >= lift + 2) assert.ok(clearance > (t >= lift + 65 ? 150 : 0), 'at ' + t + ' s, clearance ' + clearance);
      const climb = 4 * (height(t) - previous);
      assert.ok(climb >= 0 && climb < 25, 'at ' + t + ' s, climb rate ' + climb);
      previous = height(t);
    }
    assert.ok(top > 900, 'crosses the actual ridge');
    const replay = simulate(w, {orders});
    for (const t of [209, 199, 180, 209]) {
      const f = flightAt(w, sim, asset, t);
      assert.equal(f.alt, flightAt(w, replay, asset, t).alt);
      const {view} = sightOf(w, sim, asset, t, {size: {width: 1120, height: 912},
        airfield: true, feed: 'airfield', gaze: {yaw: 113, pitch: -3.8, fov: 42}, mode: 'EO'});
      const eye = view.free;
      assert.ok(eye.alt - relief.height(eye.lat, eye.lon) > 150);
    }
  });
}

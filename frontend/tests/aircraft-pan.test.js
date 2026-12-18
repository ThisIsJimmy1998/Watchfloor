import test from 'node:test';
import assert from 'node:assert/strict';
import {aircraftLook, clampAircraftPan} from '../src/sensors.js';
import {destination} from '../src/geo.js';
import {toGeo} from '../src/world-frame.js';
import {readFileSync} from 'node:fs';

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const source = world.assets.find(a => a.id === 'MQ9-1');
const from = {lat: 15, lon: 120, alt: 7.6};
const outward = {x: 3000, z: 500};

for (const [mode, altitude, distance, pan, reason] of [
  ['EO', 7.6, 59, outward, 'range'],
  ['IR', 7.6, 59, outward, 'range'],
  ['SAR', 7.6, 79, outward, 'range'],
  ['SAR', 7.6, 5, {x: -3000, z: 500}, 'steep'],
  ['SAR', 1, 47, outward, 'horizon']
]) {
  test(`aircraft pan stays within the selected ${mode} sensor's ${reason} limit`, () => {
    const at = {...from, alt: altitude}, cue = destination(at, 90, distance);
    const through = offset => aircraftLook(world, source, at, 'close', toGeo(cue, offset.x, offset.z), 0, mode);
    assert.equal(through(pan).reason, reason);
    const clamped = clampAircraftPan(source, at, mode, cue, pan);
    assert.ok(through(clamped).ok);
    const fraction = clamped.x / pan.x;
    assert.ok(fraction > 0 && fraction < 1);
    assert.ok(Math.abs(fraction - clamped.z / pan.z) < 1e-9);
    assert.equal(through({x: (fraction + .001) * pan.x, z: (fraction + .001) * pan.z}).reason, reason);
    assert.deepEqual(clampAircraftPan(source, at, mode, cue, clamped), clamped);
  });
}

test('an alternate sensor keeps a valid pan even if the profile camera cannot reach that point', () => {
  const cue = destination(from, 90, 59);
  assert.deepEqual(clampAircraftPan(source, from, 'SAR', cue, outward), outward);
  assert.deepEqual(clampAircraftPan(source, from, 'EO', cue, {x: 0, z: 0}), {x: 0, z: 0});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {MathUtils} from 'three';
import {world} from './helpers.js';
import {trafficAt} from '../src/blue-traffic.js';
import {addShade, resetShade, shadePars, shadeUniforms} from '../src/aircraft-shade.js';

test('a C-17 flare and touchdown keep a soft shadow up to the pavement shader cutoff', t => {
  t.after(resetShade);
  const visitor = time => trafficAt(world, null, time, 'BASA').find(a => a.id === 'VISIT-BASA-2');
  const {movement, type} = visitor(1416);
  assert.equal(type, 'C17');
  // Sample along the fuselage using the shader's squared-distance window.
  const [, start, end] = shadePars.match(/float edge = 1\. - smoothstep\(([\d.]+), ([\d.]+), distance2\)/);
  assert.match(shadePars, /depth \* scale\.z \* scale\.w \* edge/);
  for (const dt of [-2, -1, 0, .5]) {
    const a = visitor(movement.down + dt);
    resetShade();
    addShade(a, {x: 0, z: 0});
    assert.equal(shadeUniforms.wfOnRamp.value, 1);
    const {x, z, w} = shadeUniforms.wfSilhouette.value[0];
    const axial = d => .54 * Math.exp(-((1.84 * d * x * z) ** 2)) * z * w;
    const shaded = d => axial(d) * (1 - MathUtils.smoothstep(d * d, +start, +end));
    assert.ok(axial(50) > .02, 'an abrupt cutoff would leave a visible edge');
    assert.equal(shaded(26.5), axial(26.5));
    assert.ok(shaded(42) > 0 && shaded(42) < axial(42));
    assert.ok(shaded(49.99) < 1e-6);
    assert.equal(shaded(50), 0);
  }
});

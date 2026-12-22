import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {sortieParts, vehicles} from '../src/target-vehicles.js';
import {aircraftMaterial} from '../src/aircraft-finish.js';
import {encodeMesh} from '../src/unreal-camera.js';

// Paint buckets can change the triangle order. Compare complete, oriented
// triangles including the original unquantized normals, colour and sensor tones.
function faces(geometry, counts, delta) {
  const streams = ['position', 'normal', 'color', 'tone'].map(name => {
    const {array, itemSize} = geometry.attributes[name];
    return {data: Buffer.from(array.buffer, array.byteOffset, array.byteLength), stride: 3 * itemSize * array.BYTES_PER_ELEMENT};
  });
  for (let i = 0; i < geometry.attributes.position.count / 3; i++) {
    const key = streams.map(({data, stride}) => data.toString('base64', i * stride, (i + 1) * stride)).join();
    const count = (counts.get(key) ?? 0) + delta;
    if (count) counts.set(key, count);
    else counts.delete(key);
  }
}

for (const kind of ['fighter', 'uav']) {
  test(kind + ' sortie preserves every parked triangle in independently encodable parts', () => {
    const parked = vehicles[kind](new THREE.Group(), 0, 0, 0);
    const parts = sortieParts(kind), counts = new Map();
    assert.equal(sortieParts(kind), parts);
    const names = ['body', 'nose', 'port', 'starboard'];
    if (kind === 'fighter') names.push('nose_door', 'port_door', 'starboard_door');
    else names.push('prop');
    assert.deepEqual(Object.keys(parts).sort(), names.sort());
    faces(parked.geometry, counts, 1);
    for (const [name, geometry] of Object.entries(parts)) {
      assert.equal(geometry.userData.shared, true);
      const data = Buffer.from(encodeMesh(geometry, aircraftMaterial()));
      assert.equal(data.toString('ascii', 0, 4), 'WFR1');
      assert.equal(data.readUInt32LE(4), geometry.attributes.position.count);
      const {min, max} = new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);
      if (name === 'body') assert.ok(min.y > (kind === 'fighter' ? 1.3 : .74));
      else if (name === 'prop') {
        assert.ok(min.x > -5.3 && max.x < -5.12);
        const positions = geometry.attributes.position;
        const tips = new Set();
        for (let i = 0; i < positions.count; i++) {
          const y = positions.getY(i) - 1.78, z = positions.getZ(i);
          const radius = Math.hypot(y, z);
          assert.ok(radius > .149 && radius < 1.151);
          if (radius < 1.149) continue;
          const phase = (Math.atan2(z, y) - .5) * 3 / (2 * Math.PI);
          assert.ok(Math.abs(phase - Math.round(phase)) < .013);
          tips.add(Math.round(phase));
        }
        assert.equal(tips.size, 3);
      } else {
        if (name.endsWith('_door')) {
          assert.ok(min.y > 1.2 && max.y > 1.9);
          if (name === 'nose_door') assert.ok(min.x > 5 && min.z > 0);
          if (name === 'port_door') assert.ok(max.z < -2);
          if (name === 'starboard_door') assert.ok(min.z > 2);
        } else assert.ok(Math.abs(min.y) < 1e-6 && max.y > 1.3);
        if (name === 'nose') assert.ok(min.x > 3);
        if (name === 'port') assert.ok(max.z < 0);
        if (name === 'starboard') assert.ok(min.z > 0);
      }
      faces(geometry, counts, -1);
    }
    assert.equal(counts.size, 0);
  });
}

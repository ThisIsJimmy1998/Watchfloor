import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {fieryCross, PADS, SITES, toSite} from '../src/scenes-reef.js';
import {fromStation} from '../src/reef-plan.js';

// Project the surveyed works independently of the generator's scene parent.
const station = point => toSite(fromStation(point), SITES.RADARS);

const root = new THREE.Group();
const evidence = fieryCross.RADARS(root, 'true', false, null, {shared: true});
root.updateMatrixWorld(true);
const hut = root.getObjectByName('generator hut');
const runs = root.getObjectByName('cable runs');

function checkModel(count, vertex) {
  const bounds = new THREE.Box3(), p = new THREE.Vector3();
  let hot = 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z, sar, ir] = vertex(i);
    p.set(x, y, z);
    assert.ok(p.length() < 7);
    bounds.expandByPoint(p);
    if (ir > .94) {
      assert.ok(Math.abs(sar - .9) < .005);
      assert.ok(Math.hypot(x - 3, z + 1.5) < .33 && y >= 3.47);
      hot++;
    }
  }
  assert.ok(hot > 0);
  assert.ok(bounds.min.distanceTo(new THREE.Vector3(-5.015, 0, -3.415)) < .001);
  assert.ok(bounds.max.distanceTo(new THREE.Vector3(5.015, 4.6, 5.44)) < .001);
}

test('Baked generator is grounded, bounded and carries its exhaust signature', () => {
  const data = readFileSync(new URL('../../Unreal/Content/Models/reef_generator.wfr', import.meta.url));
  assert.equal(data.toString('ascii', 0, 4), 'WFR1');
  const nv = data.readUInt32LE(4), ni = data.readUInt32LE(8), end = 12 + 24 * nv;
  assert.ok(nv > 0 && nv < 9000);
  assert.ok(ni > 0 && ni % 3 === 0);
  assert.equal(data.length, end + 4 * ni);
  for (let i = end; i < data.length; i += 4) assert.ok(data.readUInt32LE(i) < nv);
  checkModel(nv, i => {
    const j = 12 + 24 * i;
    return [data.readFloatLE(j), data.readFloatLE(j + 4), data.readFloatLE(j + 8), data[j + 15] / 255, data[j + 19] / 255];
  });
});

test('One local generator has the same anchor and extent as its native replacement', () => {
  assert.deepEqual(evidence, PADS.map(point => [...station(point), 55]));
  assert.equal(hut.parent, runs);
  assert.equal(hut.userData.unrealAsset, 'reef_generator');
  const [east, south] = station([-10, -40]);
  assert.ok(hut.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(east, 2.8, south)) < 1e-8);
  const {position, tone} = hut.geometry.attributes;
  assert.ok(position.count / 3 < 2000);
  checkModel(position.count, i => [position.getX(i), position.getY(i), position.getZ(i), tone.getX(i), tone.getY(i)]);
  for (const variant of ['true', 'benign', 'different']) for (const ccd of [false, true]) {
    if (variant === 'true' && !ccd) continue;
    const scene = new THREE.Group();
    fieryCross.RADARS(scene, variant, ccd, null, {shared: true});
    assert.equal(scene.getObjectByName('cable runs'), undefined);
    assert.equal(scene.getObjectByName('generator hut'), undefined);
  }
});

test('Both feeders stay above the slab and reach the generator across the wheelway', () => {
  const ray = new THREE.Raycaster();
  ray.ray.direction.set(0, -1, 0);
  function height(x, z) {
    const [east, south] = station([x, z]);
    ray.ray.origin.set(east, 10, south);
    return ray.intersectObject(runs.children[0])[0]?.point.y - runs.position.y;
  }
  for (const [i, [x, z]] of PADS.entries()) {
    const u = x + 26, v = z + 44, end = i ? 2 : -22;
    assert.ok(height(x + 25.51, z + 15.4) > 1.5);
    for (let j = 0; j <= 114; j++) {
      const dz = 15.5 + j * .25;
      const pad = Math.max(0, Math.min(.5, (32.5 - dz) / 3));
      assert.ok(height(u, z + dz) > pad + .08, 'pad exit at ' + dz);
    }
    for (let j = 0; j <= 320; j++) {
      const a = u + (end - u) * j / 320, b = v + (-40 - v) * j / 320;
      const crossing = i ? a >= 124 && a <= 136 : a >= -30 && a <= -24;
      const y = height(a, b);
      assert.ok(y > (crossing ? .10 : .08) && y < .23, 'feeder at ' + [a, b]);
    }
    const cabinet = i ? -5.33 : -14.67;
    for (let j = 0; j <= 30; j++) assert.ok(height(end + (cabinet - end) * j / 30, -40) > .1);
    assert.ok(height(cabinet, -40) > .21);
  }
});

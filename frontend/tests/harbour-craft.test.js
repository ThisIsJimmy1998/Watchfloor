import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {draft} from '../src/target-works.js';
import {ferry, launch, launchHull} from '../src/harbour-craft.js';

function size(geo, length, width, budget) {
  const p = geo.attributes.position;
  const box = new THREE.Box3().setFromBufferAttribute(p);
  assert.ok(p.count/3 <= budget);
  for (const sign of [-1,1]) {
    const corner = sign < 0 ? box.min : box.max;
    assert.ok(Math.abs(corner.x - sign*length/2) < .002);
    assert.ok(Math.abs(corner.z - sign*width/2) < .002);
  }
  return box;
}

test('the shared harbour hull has a closed deck, smooth sheer and a single raised stem', () => {
  const p = launchHull.attributes.position, n = launchHull.attributes.normal;
  size(launchHull,1,1,72);
  const cap = new THREE.Mesh(launchHull);
  const ray = new THREE.Raycaster();
  for (let i = -48; i <= 48; i++) {
    const x = i/100;
    ray.set(new THREE.Vector3(x,3,.003),new THREE.Vector3(0,-1,0));
    const hits = ray.intersectObject(cap);
    const y = 1 + .69*Math.max(0,x-.3);
    assert.ok(hits.length && Math.abs(hits[0].point.y-y) < .001);
  }
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(n,i);
    assert.ok(Math.abs(v.length()-1)<.001, 'nonzero unit normal');
  }
});

test('foredeck fittings and the wheelhouse stay on the ferry even at the shortest public berth', () => {
  for (const length of [61,67.6,78,81.2]) {
    const d = draft();
    ferry(d,0,0,length,0,0);
    const g = d.kit.geometry(), box = size(g,length,length*.207,4400);
    assert.ok(box.max.y < 16 && box.min.y < 0);
    const p = g.attributes.position;
    let front = 0;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 10 && p.getX(i) > 0) {
        front++;
        assert.ok(p.getX(i) < .3*length);
      }
    }
    assert.ok(front > 0);
    g.dispose();
  }
});

test('launch trim leaves the full length and beam of the fish market hull free from overhangs', () => {
  for (let i = 0; i < 12; i++) {
    const d = draft(), l = 12+.8*i, w = 3.5 + .133*i;
    launch(d,0,0,0,l,w,i,0);
    const g = d.kit.geometry();
    size(g,l,w,220);
    g.dispose();
  }
});

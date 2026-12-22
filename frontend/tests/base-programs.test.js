import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {prepareBasePrograms} from '../src/sensor-view.js';

test('a base queues visible roots once for its first free look, with the colour scene lights', () => {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  const field = new THREE.Group(), trees = new THREE.Group(), idle = new THREE.Group();
  idle.visible = false;
  scene.add(new THREE.DirectionalLight(), field, trees, idle);
  const compiled = [];
  const renderer = {compile: (...args) => compiled.push(args)};
  const visit = () => ({entry: {pir: {base: true}}});
  const site = visit(), other = visit(), ship = {entry: {pir: {}}};
  const preview = (...shown) => prepareBasePrograms(renderer, scene, camera, shown);
  preview(ship);
  assert.equal(compiled.length, 0);
  preview(site, other, ship);
  preview(other, site);
  assert.deepEqual(compiled, [[field, camera, scene], [trees, camera, scene]]);
  preview(visit());
  assert.equal(compiled.length, 4);
});

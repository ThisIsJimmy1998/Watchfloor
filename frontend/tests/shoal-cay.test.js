import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {SCARBOROUGH, shoal} from '../src/scenes-sea.js';
import {chartOf} from '../src/target-water.js';
import {cayFinish} from '../src/shoal-cay.js';

test('the cay composes the dry sand finish with the moving strand', () => {
  const material = {onBeforeCompile() {},customProgramCacheKey:()=> 'sand'};
  const shader = {fragmentShader:'/*wf-site-finish*/',uniforms:{}};
  cayFinish(material);
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/float highMark/);
  assert.match(shader.fragmentShader,/wfShoreClock/);
  assert.ok(shader.uniforms.wfShoreClock);
  assert.equal(material.customProgramCacheKey(),'sand-coral-cay-strand');
});

test('every vessel of the works on the southern rim has water under it, and the flat beside them stays awash', () => {
  shoal(new THREE.Group(),'DREDGE',false);
  const {records,sea:{wind,swell},sites:{DREDGE}}=SCARBOROUGH;
  const {at}=chartOf(records,DREDGE.extent,wind,swell);
  for (const [x,z] of [[-560,120],[-330,-20],[-80,-150],[300,150],[170,20],[470,60],[-250,130]])
    assert.ok(at(x,z).depth>6,'shoal beneath vessel at '+[x,z]);
  for (const [x,z] of [[-1000,400],[-300,450],[100,420]]) assert.ok(at(x,z).depth<1.1,'the flat at '+[x,z]);
});

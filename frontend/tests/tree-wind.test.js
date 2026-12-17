import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {branchMotion, canopyWind, setCanopyWind} from '../src/tree-wind.js';
import {detailedTreeMesh} from '../src/airfield-foliage.js';
import {paintMaterial} from '../src/target-core.js';

test('gusts bend trees in the scene direction and return to the same pose on seek', () => {
  const flow = {x:-3, z:4, speed:7};
  try {
    const calm = setCanopyWind(flow, 54421.5, true).clone();
    assert.equal(calm.x, -.6);
    assert.equal(calm.y, .8);
    assert.equal(calm.w, 61.5);
    const storm = setCanopyWind({...flow,speed:31}, 1, true);
    assert.ok(calm.z > 0 && storm.z > calm.z && storm.z <= .058);
    assert.deepEqual(setCanopyWind(flow, 54421.5, true),calm);
    assert.deepEqual(setCanopyWind(flow, -58.5, true),calm);
    for (const wind of [null,{x:0,z:0,speed:20},{...flow,speed:0}])
      assert.deepEqual(setCanopyWind(wind, 4, true).toArray(),[0,0,0,0]);
    assert.deepEqual(setCanopyWind(flow, 5, false).toArray(),[0,0,0,0]);
  } finally {
    setCanopyWind(null,0,false);
  }
});

test('tree shadows, branches and palm sprays share one wind field', () => {
  const material = paintMaterial({roughness:.9,side:THREE.DoubleSide});
  for (const palm of [true,false]) {
    const mesh = detailedTreeMesh(palm,material,3);
    try {
      for (const m of [mesh.material,mesh.customDepthMaterial]) {
        const shader = {uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:''};
        m.onBeforeCompile(shader);
        assert.equal(shader.uniforms.wfCanopyWind,canopyWind);
        assert.ok(shader.vertexShader.includes(branchMotion));
        assert.ok(shader.vertexShader.includes('bendTree(transformed)'));
      }
    } finally {
      mesh.dispose();
      mesh.geometry.dispose();
    }
  }
});

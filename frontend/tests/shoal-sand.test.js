import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {setMode} from '../src/target-core.js';
import {buildTargetScene} from '../src/target-scenes.js';

const build = (variant,shared=false) => buildTargetScene(
  {key:'DREDGE',variant,extent_m:2400,deceivable:true},false,{shared});
function compile(material) {
  const shader = {...THREE.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  return shader;
}

test('the three streams start inside their pipe rims and terminate in the fill, including the sloping bank', () => {
  const scene = build('true'), group = scene.group;
  const jet = group.getObjectByName('slurry');
  assert.equal(group.children.filter(o => o.name==='slurry').length,1);
  const {position,normal} = jet.geometry.attributes;
  assert.ok(jet.geometry.index.count/3 < 1200);
  const grade = group.userData.ground.heightAt;
  const direction = new THREE.Vector2(48,-22).normalize();
  const runs = [[568,228],[608,168],[648,108]].map(([x,z]) => {
    const samples = [];
    for (let i=0; i<position.count; i++) {
      const u = position.getX(i), v = position.getZ(i), h = position.getY(i);
      const p = new THREE.Vector2(u-x,v-z);
      if (p.length()>5) continue;
      samples.push({d:p.dot(direction), radius:Math.hypot(p.cross(direction),h-2.4), clearance:h-grade(u,v)});
      assert.ok(Math.abs(new THREE.Vector3().fromBufferAttribute(normal,i).length()-1)<.001);
    }
    const start = samples.filter(p => p.d<0), end = Math.max(...samples.map(p => p.d));
    assert.ok(start.length && start.every(p => p.radius<.45 && p.clearance>0));
    assert.ok(end>1 && end<4 && samples.filter(p => p.d>end-.01).every(p => p.clearance<0));
    return samples;
  });
  assert.equal(runs.flat().length,position.count);
  assert.ok(runs[0].length>runs[1].length,'overhanging outlet needs a longer fall');
  assert.deepEqual(scene.evidence,[{x:-320,z:-20,r:330},{x:620,z:190,r:220}]);
  scene.dispose();
});

test('only active dredging has an EO stream, outside range and shadow passes', () => {
  for (const variant of ['benign','different','true']) {
    const scene = build(variant,true), jet = scene.group.getObjectByName('slurry');
    if (variant==='true') {
      assert.equal(jet.layers.mask,2);
      assert.equal(jet.castShadow,false);
      assert.equal(jet.material.depthWrite,false);
      for (const mode of ['EO','IR','SAR','EO']) {
        setMode(mode);
        assert.equal(jet.material.visible,mode==='EO');
      }
    } else assert.equal(jet,undefined);
    scene.dispose();
  }
});

test('fan shading survives the beach finish and both flows rewind with the water', () => {
  const scene = build('true'), group = scene.group;
  const fill = group.userData.ground.lands.find(l => l.kind==='fill');
  const ground = compile(fill.mesh.material), jet = compile(group.getObjectByName('slurry').material);
  assert.match(ground.fragmentShader,/wfSensor < .5[^{}]*\{[^{}]*wfSluice/);
  assert.match(ground.fragmentShader,/shoreMask/);
  assert.doesNotMatch(ground.fragmentShader,/wf-site-finish/);
  assert.deepEqual(ground.uniforms.wfSluice.value.map(v=>v.toArray()),[[568,228],[608,168],[648,108]]);
  assert.equal(jet.uniforms.wfShoreClock,ground.uniforms.wfShoreClock);
  const phase = t => { scene.animate(t); return jet.uniforms.wfShoreClock.value; };
  const now = phase(10990);
  assert.notEqual(now,phase(10991));
  assert.equal(now,phase(10990));
  const stains = group.children.filter(o=>o.material?.customProgramCacheKey()==='wf-settled-fines');
  assert.equal(stains.length,3);
  assert.equal(new Set(stains.map(o=>o.material)).size,1);
  const stain = compile(stains[0].material);
  assert.deepEqual(stain.uniforms.wfStain.value.toArray(),[.3,.3,.75]);
  assert.match(stain.fragmentShader,/if \(wfSensor < .5\) diffuseColor.a \*=/);
  scene.dispose();
});

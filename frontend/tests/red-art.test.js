import test from 'node:test';
import assert from 'node:assert/strict';
import {ShaderLib} from 'three';
import {redAirIcon, redAirPinSize} from '../src/red-art.js';
import {createRedJet, createSkyPair} from '../src/flyby.js';

test('the nose-up red artwork fits its dark outline at the smallest display size', () => {
  const svg=redAirIcon();
  assert.match(svg,/width="24" height="24" viewBox="0 0 32 32"/);
  assert.match(svg,/M16 3 Q/);
  assert.match(svg,/vector-effect="non-scaling-stroke"/);
  assert.match(redAirIcon('100%'),/width="100%" height="100%"/);
  assert.doesNotMatch(svg,/\b(?:class|id|transform)=/);
  assert.ok(3*redAirPinSize(900)/32 >= .5);
});

test('red markers diminish smoothly from close view to the globe', () => {
  assert.equal(redAirPinSize(7),26);
  assert.equal(redAirPinSize(0),26);
  assert.ok(redAirPinSize(382)>=6 && redAirPinSize(382)<=7);
  for(let i=8;i<=382;i++) {
    const delta=redAirPinSize(i-1)-redAirPinSize(i);
    assert.ok(delta>0 && delta<.6);
  }
  assert.equal(redAirPinSize(382),redAirPinSize(900));
});

test('studio and flyby share a neutral exterior with distinct grayscale tones', () => {
  const [silver,dark]=createSkyPair().children;
  const luma=({r,g,b})=>.2126*r+.7152*g+.0722*b;
  assert.ok(luma(silver.material.color)>4*luma(dark.material.color));
  assert.ok(dark.material.roughness>silver.material.roughness);
  assert.equal(silver.material.customProgramCacheKey(),dark.material.customProgramCacheKey());
  let sharedShader;
  for (const [jet,variant] of [[silver,'morrow'],[dark,'kestrel']]) {
    const preview=createRedJet(variant);
    assert.ok(preview.isMesh && !preview.children.length);
    assert.equal(preview.userData.variant,variant);
    assert.equal(jet.userData.variant,variant);
    assert.deepEqual(preview.scale.toArray(),[1,1,1]);
    assert.ok(preview.material.color.equals(jet.material.color));
    assert.deepEqual(preview.geometry.attributes.position.array,jet.geometry.attributes.position.array);
    preview.geometry.computeBoundingBox();
    const {min,max}=preview.geometry.boundingBox;
    assert.ok(max.x>-min.x && max.x>max.z);
    const shader={...ShaderLib.standard};
    preview.material.onBeforeCompile(shader);
    const channels=preview.material.color.clone().convertLinearToSRGB().toArray();
    assert.ok(Math.max(...channels)-Math.min(...channels)<.05);
    assert.ok(preview.material.roughness>.45);
    assert.deepEqual(new Set(preview.geometry.attributes.glazed.array),new Set([0,1]));
    assert.match(shader.fragmentShader,/lacquerNoise/);
    assert.match(shader.fragmentShader,/reflect\(-eye,normal\)/);
    assert.match(shader.fragmentShader,/if \(vGlazed > \.5\)/);
    if(sharedShader)assert.equal(shader.fragmentShader,sharedShader);
    sharedShader=shader.fragmentShader;
  }
  assert.throws(()=>createRedJet('unknown'),RangeError);
});

test('both finishes use scene lights for sky reflections without adding a separate clock or texture',()=>{
  const shader={...ShaderLib.standard,uniforms:{}};
  createRedJet('kestrel').material.onBeforeCompile(shader);
  assert.deepEqual(shader.uniforms,{});
  const fragment=shader.fragmentShader;
  assert.match(fragment,/#if NUM_HEMI_LIGHTS > 0\s+skyFill \+= hemisphereLights\[0\]\.skyColor;\s+#endif/);
  assert.match(fragment,/#if NUM_DIR_LIGHTS > 0\s+vec3 sunView = directionalLights\[0\]\.direction;/);
  assert.match(fragment,/dot\(sunView,zenith\)/);
  assert.match(fragment,/sunsetGlint = sunPower\*dusk\*smoothstep\([^;]*dot\(skyRay,sunView\)/);
  const reflections=fragment.match(/totalEmissiveRadiance \+= [^;]*;/g);
  assert.equal(reflections.length,2);
  for(const term of reflections)assert.match(term,/skyStrength\*\([^;]*warm/);
});

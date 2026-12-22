import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {afterburner} from '../src/afterburner.js';
import {rangeFragment} from '../src/sensor-range.js';
import {look} from '../src/target-core.js';

test('the exhaust blends range coverage while retaining only the terrain share of alpha',()=>{
  const flame=afterburner([[-7.2,2,0,.75]]);
  try {
    const {mesh}=flame, {material}=mesh;
    assert.equal(material.uniforms.wfSensor,look.sensor);
    assert.equal(material.depthWrite,false);
    assert.equal(material.allowOverride,false);
    mesh.onBeforeRender(null,{overrideMaterial:{}});
    assert.equal(material.uniforms.maskPass.value,true);
    assert.equal(material.blending,THREE.CustomBlending);
    assert.equal(material.blendSrc,THREE.SrcAlphaFactor);
    assert.equal(material.blendDst,THREE.OneMinusSrcAlphaFactor);
    assert.equal(material.blendSrcAlpha,THREE.ZeroFactor);
    assert.equal(material.blendDstAlpha,THREE.OneMinusSrcAlphaFactor);
    const mask=material.fragmentShader.split(rangeFragment)[1];
    assert.match(mask,/^\s*gl_FragColor\.a\s*=.*alpha.*;\s*return;/);
    mesh.onBeforeRender(null,{overrideMaterial:null});
    assert.equal(material.uniforms.maskPass.value,false);
    assert.equal(material.blending,THREE.NormalBlending);
  } finally { flame.dispose(); }
});

test('paired exhaust keeps its nozzle coordinates, phase and climb fade on rewind',()=>{
  const outlets=[[-8.85,2,-.89,.83,true],[-8.85,2,.89,.83,true]];
  const flame=afterburner(outlets);
  try {
    const {mesh,update}=flame, {position,flow}=mesh.geometry.attributes;
    const {clockPhase,power,flatJet}=mesh.material.uniforms;
    assert.equal(flatJet.value,1);
    assert.equal(position.count,72);
    for(let i=0;i<position.count;i++) {
      const [x,y,z,r]=outlets[Math.floor(i/36)];
      assert.ok(Math.abs(position.getX(i)-x+flow.getX(i)*r)<1e-6);
      assert.ok(Math.abs(position.getY(i)-y-flow.getY(i)*r*.47)<1e-6);
      assert.ok(Math.abs(position.getZ(i)-z-flow.getZ(i)*r)<1e-6);
      assert.equal(flow.getW(i),Math.sign(z));
    }
    update({phase:'climb',agl:145},9);
    assert.equal(power.value,1);
    const first=clockPhase.value;
    update({phase:'climb',agl:285},12);
    assert.equal(power.value,.5);
    assert.notEqual(clockPhase.value,first);
    update({phase:'climb',agl:425},14);
    assert.equal(mesh.visible,false);
    update({phase:'climb',agl:145},9);
    assert.equal(mesh.visible,true);
    assert.equal(clockPhase.value,first);
  } finally { flame.dispose(); }
});

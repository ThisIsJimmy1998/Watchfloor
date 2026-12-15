import test from 'node:test';
import assert from 'node:assert/strict';
import {Color,ShaderLib} from 'three';
import {buildHull} from '../src/harbor-models.js';

function compileMaterial(hull) {
  const shader={...ShaderLib.standard,uniforms:{}};
  hull.getObjectByName('Painted metal').material.onBeforeCompile(shader);
  return shader;
}

test('gallery and photo finishes share a shader with independent palette controls',()=>{
  for(const photo of [false,true]){
    const shaders=['onyx','ember','sable'].map(name=>compileMaterial(buildHull(name,photo)));
    assert.deepEqual(shaders.map(s=>s.uniforms.steelFinish.value),[-1,1,0]);
    for(const s of shaders) {
      assert.equal(s.fragmentShader,shaders[0].fragmentShader);
      assert.match(s.vertexShader,/steelPos = position;/);
      assert.match(s.fragmentShader,/#include <normal_fragment_maps>[\s\S]*reflect\(-normalize\(vViewPosition\),normal\)/);
      assert.match(s.fragmentShader,/if \(steelFinish != 0\.\)/);
      assert.doesNotMatch(s.fragmentShader,/\bfloat patch\b/);
    }
  }
});

test('bridge reflections follow the dimmable sky fill without changing cabin lights',()=>{
  const hull=buildHull('onyx',true);
  const {fragmentShader}=compileMaterial(hull);
  assert.match(fragmentShader,/#if NUM_HEMI_LIGHTS > 0\s+skyFill \+= hemisphereLights\[0\]\.skyColor;\s+#endif/);
  assert.match(fragmentShader,/skyStrength = smoothstep\([^;]*dot\(skyFill,/);
  assert.match(fragmentShader,/totalEmissiveRadiance \+= pane\*skyStrength\*[^;]*gleam/);
  assert.ok(hull.getObjectByName('Cabin lights').material.isMeshBasicMaterial);
});

test('the reflection band includes every bridge pane of the squadron and civilian fits',()=>{
  for(const squadron of [false,true])for(const type of ['onyx','ember']){
    const hull=buildHull(type,squadron);
    const {position,color}=hull.getObjectByName('Painted metal').geometry.attributes;
    // Each fit reports its own band. The squadron bridges keep their original sills.
    const {x,sill,base}=hull.userData.bridge;
    if(squadron)assert.ok(Math.abs(sill-hull.userData.deckHeight-(type==='onyx'?.512:.389))<1e-9);
    assert.ok(base>hull.userData.deckHeight && base<sill);
    assert.deepEqual(compileMaterial(hull).uniforms.bridgeBand.value,{x,y:sill,z:base});
    const ink=new Color();
    let panes=0;
    for(let i=0;i<position.count;i++){
      const hex=ink.fromBufferAttribute(color,i).getHex();
      if(hex!==0x233444 && hex!==0x374753)continue;
      const y=position.getY(i);
      assert.ok(y>sill && y<sill+.094);
      assert.ok(Math.abs(position.getX(i)-x)<.54);
      panes++;
    }
    // Four vertices a pane: the front, both diagonals and both sides are glazed.
    assert.ok(panes>=4*15);
  }
});

test('Sable reflects the sky only in the two tiers of cabin glazing',()=>{
  const boat=buildHull('sable');
  const shader=compileMaterial(boat);
  const glass=shader.uniforms.wheelhouseTint.value;
  const {color,position}=boat.getObjectByName('Painted metal').geometry.attributes;
  const tint=new Color();
  let upper=0, lower=0;
  for(let i=0;i<color.count;i++){
    tint.fromBufferAttribute(color,i);
    const delta=Math.hypot(tint.r-glass.r,tint.g-glass.g,tint.b-glass.b);
    if(delta>=.0002)continue;
    const y=position.getY(i);
    if(y>=1.38&&y<=1.54)upper++;
    else if(y>=.82&&y<=.98)lower++;
    else assert.fail('A painted fitting shares the cabin glass finish');
  }
  assert.ok(upper>=4*18 && lower>=4*11);
  assert.match(shader.fragmentShader,/distance\(enamel,wheelhouseTint\)/);
  assert.equal(boat.getObjectByName('Cabin lights').material.isMeshBasicMaterial,true);
});

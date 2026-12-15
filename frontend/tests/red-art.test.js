import test from 'node:test';
import assert from 'node:assert/strict';
import {Color, MeshStandardMaterial, ShaderLib, Vector3} from 'three';
import {applyLacquer} from '../src/lacquer.js';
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

// Half-span of the widest point within a band of stations along the body.
function halfSpan(jet,from,to) {
  const p=jet.geometry.attributes.position;
  let wide=0;
  for(let i=0;i<p.count;i++)if(p.getX(i)>=from&&p.getX(i)<=to&&Math.abs(p.getY(i))<.06)wide=Math.max(wide,Math.abs(p.getZ(i)));
  return wide;
}

test('the two Red jets are different twin-engine designs of the same size, nose along +X', () => {
  const kestrel=createRedJet('kestrel'), morrow=createRedJet('morrow');
  for(const jet of [kestrel,morrow]){
    jet.geometry.computeBoundingBox();
    const {min,max}=jet.geometry.boundingBox;
    // The old shared skin was 2.26 long, 1.43 across and about .39 high.
    assert.ok(Math.abs(max.x-min.x-2.26)<.1 && Math.abs(max.z-min.z-1.43)<.1 && max.y-min.y<.44);
    assert.ok(Math.abs(max.z+min.z)<1e-9, 'symmetric about the centre line');
    // A slender nose ahead of the canopy and two jet pipes at the tail.
    assert.ok(halfSpan(jet,.95,1.2)<.07);
    const p=jet.geometry.attributes.position, pipes=new Set();
    for(let i=0;i<p.count;i++)if(p.getX(i)<-1.04&&Math.abs(p.getZ(i))>.04)pipes.add(Math.sign(p.getZ(i)));
    assert.equal(pipes.size,2);
    // The glazing sits on top, well forward of the middle.
    const glazed=jet.geometry.attributes.glazed;
    let front=-Infinity, back=Infinity;
    for(let i=0;i<p.count;i++)if(glazed.getX(i)){
      assert.ok(p.getY(i)>.03);
      front=Math.max(front,p.getX(i));back=Math.min(back,p.getX(i));
    }
    assert.ok(back>.2 && front<.9);
  }
  // Kestrel: tailplanes abeam the jet pipes and nothing but fuselage beside the canopy.
  assert.ok(halfSpan(kestrel,-1.04,-.96)>.4 && halfSpan(kestrel,.3,.42)<.26);
  // Morrow: canards beside a longer canopy and a bare tail behind the delta.
  assert.ok(halfSpan(morrow,.16,.3)>.3 && halfSpan(morrow,-1.04,-.96)<.2);
  const cockpit=jet=>{
    const p=jet.geometry.attributes.position, g=jet.geometry.attributes.glazed;
    let front=-Infinity, back=Infinity;
    for(let i=0;i<p.count;i++)if(g.getX(i)){front=Math.max(front,p.getX(i));back=Math.min(back,p.getX(i));}
    return front-back;
  };
  assert.ok(cockpit(morrow)>1.25*cockpit(kestrel));
});

test('navigation lamps are red to port, green to starboard and white at the tail', () => {
  const shade=new Color(), point=new Vector3();
  for(const variant of ['kestrel','morrow']){
    const jet=createRedJet(variant);
    const {position,color,lamp}=jet.geometry.attributes;
    const seen={port:false,starboard:false,tail:false};
    for(let i=0;i<position.count;i++){
      if(lamp.getX(i)<1)continue;
      point.fromBufferAttribute(position,i);shade.fromBufferAttribute(color,i);
      if(point.z<-.65){assert.ok(shade.r>4*shade.g);seen.port=true;}
      else if(point.z>.65){assert.ok(shade.g>4*shade.r);seen.starboard=true;}
      else if(point.x<-.9){assert.ok(Math.min(shade.r,shade.g,shade.b)>.6);seen.tail=true;}
    }
    assert.deepEqual(seen,{port:true,starboard:true,tail:true},variant);
    const shader={...ShaderLib.standard,uniforms:{}};
    jet.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader,/vLamp = lamp/);
    // Lamps brighten as the daylight goes, with no clock or uniform of their own.
    assert.match(shader.fragmentShader,/outgoingLight \+= vLamp \* vColor\.rgb \* mix\(2\.6,\.22,skyStrength\)/);
  }
});

test('an airframe that draws its own panel lines can switch off the tiled lacquer joints', () => {
  const tiled=applyLacquer(new MeshStandardMaterial()), plain=applyLacquer(new MeshStandardMaterial(),{joints:0});
  assert.notEqual(tiled.customProgramCacheKey(),plain.customProgramCacheKey());
  const compile=material=>{
    const shader={...ShaderLib.standard};
    material.onBeforeCompile(shader);
    return shader.fragmentShader;
  };
  assert.match(compile(tiled),/float seam = 1\.000 \* max\(cut\.x, cut\.y\)/);
  assert.match(compile(plain),/float seam = 0\.000 \* max\(cut\.x, cut\.y\)/);
  assert.match(compile(plain),/lacquerNoise\(/);
});

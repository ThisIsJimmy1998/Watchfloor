import { createShoreScene } from '../src/shore-scene.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createOcean } from '../src/ocean.js';

function oceanScene(options) {
  const scene = new THREE.Scene();
  const draw = createOcean(scene, options);
  const water = scene.children.find(mesh => mesh.geometry instanceof THREE.PlaneGeometry);
  const sky = scene.getObjectByName('Marine sky');
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(13, 8, -12);
  const sun = new THREE.Vector3(-2, 3, 1).normalize();
  const model = new THREE.Object3D();
  model.rotation.set(0.4, -1.2, 0.7);
  model.scale.setScalar(0.25);
  const track = { p: new THREE.Vector3(10, 5, -14), model, moving: true };
  return { scene, draw, water, sky, camera, sun, track };
}

test('water follows the track while the sky stays centered on the camera in the same orientation', () => {
  const { draw, water, sky, camera, sun, track } = oceanScene();
  function checkAlignment() {
    draw(track, camera, sun, 92, true);
    assert.ok(water.position.equals(track.p));
    assert.ok(water.scale.equals(track.model.scale));
    assert.ok(sky.position.equals(camera.position));
    for (const mesh of [water, sky]) {
      assert.ok(mesh.quaternion.equals(track.model.quaternion));
      const worldSun = mesh.material.uniforms.sun.value.clone().applyQuaternion(mesh.quaternion);
      assert.ok(worldSun.distanceTo(sun) < 1e-10);
    }
    const worldEye = water.localToWorld(water.material.uniforms.eye.value.clone());
    assert.ok(worldEye.distanceTo(camera.position) < 1e-10);
  }
  checkAlignment();
  camera.position.set(7, 12, -6);
  track.p.set(9, 8, -5);
  track.model.rotateY(0.6);
  track.model.scale.setScalar(2);
  checkAlignment();
});

test('sky and water switch presets and replay the same clock after a seek', () => {
  const { draw, water, sky, camera, sun, track } = oceanScene();
  function checkFrame(time, preset, climate, weather, moving) {
    track.moving = moving;
    draw(track, camera, sun, time, weather, preset);
    for (const mesh of [water, sky]) {
      const uniforms = mesh.material.uniforms;
      assert.equal(uniforms.t.value, time / 92);
      assert.equal(uniforms.climate.value, climate);
      assert.equal(uniforms.weather.value, Number(weather));
    }
    assert.equal(water.material.uniforms.underway.value, Number(moving));
  }
  checkFrame(115, 'clear', 1, true, true);
  checkFrame(460, 'overcast', 2, true, false);
  checkFrame(460, undefined, 0, false, true);
  checkFrame(115, 'clear', 1, true, true);
});

test('a null track hides both meshes and leaves their resources ready to resume', () => {
  const { scene, draw, water, sky, camera, sun, track } = oceanScene();
  const resources = [water.geometry, sky.geometry, water.material, sky.material,
    water.material.uniforms.noiseMap.value];
  for (const resource of resources) {
    resource.addEventListener('dispose', () => assert.fail('disposed a reusable ocean resource'));
  }
  function checkVisibility(visible) {
    assert.equal(water.visible, visible);
    assert.equal(sky.visible, visible);
  }
  checkVisibility(false);
  draw(track, camera, sun, 184, true);
  checkVisibility(true);
  draw(null);
  checkVisibility(false);
  draw(track, camera, sun, 0, true);
  checkVisibility(true);
  assert.equal(scene.children.length, 2);
  assert.equal(water.material.uniforms.t.value, 0);
});

test('photo quays align with the submerged slab corners of each shore scene', () => {
  const {draw, water, camera, sun, track} = oceanScene({aerial:true});
  const {quays, pierCount, vessel, underway, variation} = water.material.uniforms;
  for (const [shore, count] of [['yard',4], ['solar',2], ['wind',2]]) {
    draw({...track, shore, hull:false, variant:.7}, camera, sun, 38, false);
    assert.equal(pierCount.value, count);
    assert.equal(vessel.value, 0);
    assert.equal(underway.value, 0);
    assert.equal(variation.value, 0);
    const positions = createShoreScene(shore).getObjectByName('Waterfront').geometry.attributes.position;
    const submerged = new Set();
    const key = (x,z) => Math.round(x*1000)+','+Math.round(z*1000);
    for (let i=0; i<positions.count; i++) {
      if (positions.getY(i)<-.4) submerged.add(key(positions.getX(i), positions.getZ(i)));
    }
    for (const [i,rect] of quays.value.entries()) {
      for (const x of [rect.x,rect.z]) for (const z of [rect.y,rect.w]) {
        assert.equal(submerged.has(key(x,z)), i<count, shore+' corner '+key(x,z));
      }
    }
  }
});

test('photo replay separates stationary hull reflections from motion and resets shore state', () => {
  const {draw, water, camera, sun, track} = oceanScene({aerial:true});
  const {vessel, underway, variation, pierCount, t} = water.material.uniforms;
  const frame = (seconds, changes) => {
    draw({...track, ...changes},camera,sun,seconds,true);
    return [vessel.value, underway.value, variation.value, pierCount.value, t.value];
  };
  const moored = {hull:true, moving:false, variant:.25};
  assert.deepEqual(frame(38,moored), [1,0,-.25,0,10]);
  assert.deepEqual(frame(76,{hull:true,variant:.75}), [1,1,.25,0,20]);
  assert.deepEqual(frame(114,{shore:'yard',hull:false}), [0,0,0,4,30]);
  assert.deepEqual(frame(38,moored), [1,0,-.25,0,10]);
  assert.deepEqual(frame(38,{hull:false,variant:1}), [0,0,0,0,10]);
  assert.deepEqual(frame(38,{hull:true,variant:NaN}), [1,1,0,0,10]);
});

test('globe water ignores photography-only inputs', () => {
  const {draw, water, camera, sun, track} = oceanScene();
  draw({...track, hull:false, variant:1, shore:'yard'}, camera, sun, 184, true);
  const {uniforms} = water.material;
  assert.equal(uniforms.t.value, 2);
  assert.equal(uniforms.underway.value, 1);
  assert.equal(uniforms.quays, undefined);
  assert.equal(uniforms.variation, undefined);
});

test('fast foam and wave drift stay inside a repeating noise tile throughout replay',()=>{
  const wrap=x=>x-256*Math.round(x/256);
  for(const aerial of [false,true]){
    const {draw,water,camera,sun,track}=oceanScene({aerial});
    const u=water.material.uniforms, scale=aerial?3.8:92;
    const rates=[-.51*.76*56,.86*.76*85,.018*13,.086*54,.018*35,.086*105];
    function read(seconds){
      draw(track,camera,sun,seconds,true);
      return [u.sprayOffset,u.ridgeOffset,u.rippleOffset].flatMap(x=>x.value.toArray());
    }
    // The spray coordinate crosses an exact tile boundary between samples.
    const cross=256*scale/rates[1];
    for(const t of [0,cross-.001,43199,84000,86399.995]){
      const here=read(t), next=read(t+.002);
      for(const [i,rate] of rates.entries()){
        assert.ok(Math.abs(here[i])<256);
        assert.ok(Math.abs(wrap(here[i]-t/scale*rate))<1e-8);
        // Continuity at the precision the shader actually sees.
        const step=wrap(Math.fround(next[i])-Math.fround(here[i]));
        assert.ok(Math.abs(step-rate*.002/scale)<.00002);
      }
      assert.deepEqual(read(t),here);
    }
  }
});

test('the gallery sky continues the distant water below the actual horizon',()=>{
  const {water,sky}=oceanScene();
  const surface=water.material.fragmentShader, backdrop=sky.material.fragmentShader;
  assert.match(surface,/distant=seaHaze\(-view\)/);
  assert.match(backdrop,/mix\(seaHaze\(ray\),rgb,smoothstep\(-horizonWidth,horizonWidth,ray.y\)\)/);
  const definition=shader=>shader.match(/vec3 seaHaze\(vec3 ray\)\{[^}]+\}/)?.[0];
  assert.ok(definition(surface));
  assert.equal(definition(backdrop),definition(surface));
});

test('sky covers every corner and follows a rotated, offset photo crop',()=>{
  const {draw,water,sky,camera,sun,track}=oceanScene();
  assert.equal(sky.frustumCulled,false);
  assert.equal(sky.material.depthWrite,false);
  assert.ok(sky.renderOrder>water.renderOrder);
  const {position}=sky.geometry.attributes;
  const shape=new THREE.Triangle(...[0,1,2].map(i=>new THREE.Vector3().fromBufferAttribute(position,i)));
  assert.ok(shape.getNormal(new THREE.Vector3()).z>0);
  for(const [aspect,crop] of [[16/9,false],[9/16,false],[4/3,true]]){
    camera.clearViewOffset();
    camera.aspect=aspect;
    camera.zoom=crop?2.6:1;
    if(crop)camera.setViewOffset(2160,1620,710,18,1080,810);
    camera.lookAt(track.p);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    draw(track,camera,sun,1400,true);
    sky.updateMatrixWorld();
    const rotation=new THREE.Matrix3().setFromMatrix4(camera.matrixWorldInverse.clone().multiply(sky.matrixWorld)).transpose();
    const projection=camera.projectionMatrix.elements;
    for(const x of [-1,1])for(const y of [-1,1]){
      assert.ok(shape.containsPoint(new THREE.Vector3(x,y,0)));
      const ray=new THREE.Vector3((x+projection[8])/projection[0],(y+projection[9])/projection[5],-1)
        .applyMatrix3(rotation).normalize();
      const expected=new THREE.Vector3(x,y,0).unproject(camera).sub(camera.position)
        .applyQuaternion(sky.quaternion.clone().invert()).normalize();
      assert.ok(ray.distanceTo(expected)<1e-10);
    }
  }
});

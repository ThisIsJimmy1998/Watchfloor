import test from 'node:test';
import assert from 'node:assert/strict';
import {AdditiveBlending, Box3, Raycaster, Vector3} from 'three';
import {createShoreScene, updateShoreScene} from '../src/shore-scene.js';

for (const theme of ['yard', 'solar', 'wind']) {
  test(`${theme} frames only the subject, with finite geometry and a stationary shore`, () => {
    const group = createShoreScene(theme);
    const {photoBounds} = group.userData;
    const scenery = new Box3().setFromObject(group);
    assert.ok(photoBounds instanceof Box3 && !photoBounds.isEmpty());
    assert.ok(photoBounds.containsPoint(new Vector3(0, .48, 0)));
    assert.ok(photoBounds.min.y > 0);
    assert.ok(scenery.min.y < 0 && scenery.min.z < photoBounds.min.z - 5);
    let meshes = 0;
    group.traverse(child => {
      if (!child.isMesh) return;
      meshes++;
      const {geometry, material} = child;
      for (const attr of Object.values(geometry.attributes)) {
        assert.equal(attr.count, geometry.attributes.position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      assert.ok(geometry.index.array.every(i => i < geometry.attributes.position.count));
      if (material.onBeforeCompile) {
        const shader = {vertexShader:'#include <begin_vertex>',
          fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>'};
        material.onBeforeCompile(shader);
        assert.doesNotMatch(shader.vertexShader + shader.fragmentShader, /undefined/);
      }
    });
    assert.ok(meshes > 0 && meshes < 10);
    const shore = group.getObjectByName('Waterfront');
    assert.ok(shore.castShadow && shore.receiveShadow);
    const spill = group.getObjectByName('Apron light');
    assert.equal(spill.material.blending,AdditiveBlending);
    assert.equal(spill.visible,false);
    assert.ok(spill.geometry.index.count>0);
    const pose = shore.matrixWorld.clone();
    const cloth = group.getObjectByName('Relief pennant').geometry;
    const {position, pattern} = cloth.attributes;
    const initial = position.array.slice();
    updateShoreScene(group, 45, 1);
    assert.equal(spill.visible,true);
    assert.equal(spill.material.opacity,1);
    group.updateMatrixWorld();
    assert.ok(shore.matrixWorld.equals(pose));
    assert.notDeepEqual(position.array, initial);
    for (let i=0; i<position.count; i++) {
      const point = new Vector3().fromBufferAttribute(position,i);
      if (pattern.getX(i) === 0) {
        assert.ok(point.equals(new Vector3().fromArray(initial,i*3)));
      }
      assert.ok(cloth.boundingSphere.containsPoint(point));
    }
    updateShoreScene(group, 0, 0);
    assert.equal(spill.visible,false);
    assert.deepEqual(position.array, initial);
  });
}

test('grass, concrete, roads, and painted markings share one batch without overlapping finishes',()=>{
  for(const theme of ['wind','solar','yard','sam','laser']){
    const shore=createShoreScene(theme).getObjectByName('Waterfront');
    const {shoreKind,position}=shore.geometry.attributes;
    assert.equal(shoreKind.count,position.count);
    assert.ok(shoreKind.array instanceof Uint8Array);
    const kinds=new Set(shoreKind.array);
    assert.deepEqual(kinds,new Set([0,theme==='wind'?2:1,3,4,5,6]));
    const triangles=shore.geometry.index.array;
    for(let i=0;i<triangles.length;i+=3){
      const kind=shoreKind.getX(triangles[i]);
      assert.equal(shoreKind.getX(triangles[i+1]),kind);
      assert.equal(shoreKind.getX(triangles[i+2]),kind);
    }
    const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <roughnessmap_fragment>'};
    shore.material.onBeforeCompile(shader);
    assert.match(shader.vertexShader,/attribute float shoreKind/);
    assert.match(shader.fragmentShader,/fwidth\(uvShore\)/);
    assert.doesNotMatch(shader.fragmentShader,/\$\{|undefined/);
  }
});

test('repair yard frames the hull beneath a full-width gantry beside the steel hall', () => {
  const group = createShoreScene('yard');
  const {photoBounds} = group.userData;
  // The yard shares one mesh. Check the extent of each painted feature
  // independently so background buildings cannot stand in for the boat.
  const {position, color} = group.getObjectByName('Waterfront').geometry.attributes;
  const beam = new Box3(), hull = new Box3(), roof = new Box3();
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const {x,y,z} = point.fromBufferAttribute(position, i);
    const r = color.getX(i), g = color.getY(i), b = color.getZ(i);
    if (x < -1.5 && x > -2.6 && Math.abs(z) < 2 && y > 2.75 && r > 2*g && r > 3*b)
      beam.expandByPoint(point);
    if (photoBounds.containsPoint(point) && Math.abs(z) < .7 && y > .6 && y < .9 && r > 3*g && r > 3*b)
      hull.expandByPoint(point);
    if (z < -2 && z > -4 && x > -2.7 && x < 1.5 && y > 1.7 && b > r)
      roof.expandByPoint(point);
  }
  assert.ok(beam.min.z < -1.5 && beam.max.z > 1.5 && beam.max.y > 3, 'gantry spans the slip');
  assert.ok(hull.max.x - hull.min.x > 3.4 && hull.max.z - hull.min.z > 1, 'painted hull fills the cradle');
  assert.ok(roof.max.x - roof.min.x > 3.5 && roof.max.z - roof.min.z > 1.5, 'hall roof runs along the quay');

  // At eye level the open shutter should reveal the back of the bay.
  // A painted dark rectangle on a solid facade would fail this test.
  const wall = group.getObjectByName('Waterfront');
  function depth(bay) {
    const eye = new Vector3(-.581 + bay*3.997/3,.765,-1.805);
    return new Raycaster(eye,new Vector3(0,0,-1)).intersectObject(wall)[0].distance;
  }
  assert.ok(depth(0)>1.8);
  assert.ok(depth(-1)<.2 && depth(1)<.2);
});

test('the two power sites have different utility layouts, with raised fan guards', () => {
  function roof(mesh,x,z) {
    const hits = new Raycaster(new Vector3(x,5,z),new Vector3(0,-1,0)).intersectObject(mesh);
    return hits[0].point.y;
  }
  const wind = createShoreScene('wind').getObjectByName('Waterfront');
  const solar = createShoreScene('solar').getObjectByName('Waterfront');
  assert.ok(roof(wind,-3.99,-7.5)>2.7, 'water tower');
  assert.ok(roof(solar,-3.99,-7.5)<2);
  for(const x of [-1.985,-1.505,-1.025])
    assert.ok(roof(wind,x,-3.024)>1.07);
  assert.ok(roof(solar,-.008,-3.024)>1.07);
  assert.ok(roof(wind,-.008,-3.024)<.3);
});

test('seeking restores turbine angles and the lighting follows night independently', () => {
  const group = createShoreScene('wind');
  const rotors = group.children.filter(child => child.name === 'Rotor');
  assert.equal(rotors.length, 3);
  const brightness = () => group.getObjectByName('Workshop lights').material.color.r;
  const angles = () => rotors.map(rotor => rotor.rotation.z);
  updateShoreScene(group, 8.1, 0);
  const day = brightness(), initial = angles();
  updateShoreScene(group, 22.4, 1);
  assert.ok(brightness() > day);
  assert.ok(angles().every((angle, i) => angle !== initial[i]));
  updateShoreScene(group, 8.1, 1);
  assert.deepEqual(angles(), initial);
  assert.ok(brightness() > day);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {AdditiveBlending, Box3, Raycaster, Vector3} from 'three';
import {createShoreScene, updateShoreScene} from '../src/shore-scene.js';

const quarter = Math.PI/2;
const parts = (group, name) => {
  const found = [];
  group.traverse(child => { if (child.name === name) found.push(child); });
  return found;
};
// The world-space box of every part with this name, in its current pose.
function extent(group, name) {
  group.updateMatrixWorld(true);
  const box = new Box3();
  for (const part of parts(group, name)) box.union(new Box3().setFromObject(part));
  return box;
}

for (const theme of ['sam', 'laser']) {
  test(`${theme} frames only the site, with finite geometry and a stationary shore`, () => {
    const group = createShoreScene(theme);
    assert.equal(group.name, 'Shore · ' + theme);
    const {photoBounds} = group.userData;
    const scenery = new Box3().setFromObject(group.getObjectByName('Waterfront'));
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
    assert.ok(meshes > 5 && meshes < 14);
    const shore = group.getObjectByName('Waterfront');
    const spill = group.getObjectByName('Apron light');
    assert.equal(spill.visible, false);
    const pose = shore.matrixWorld.clone();
    const flag = group.getObjectByName('Relief pennant').geometry.attributes.position;
    const still = flag.array.slice();
    updateShoreScene(group, 97, 1);
    group.updateMatrixWorld();
    assert.ok(shore.matrixWorld.equals(pose));
    assert.equal(spill.visible, true);
    assert.notDeepEqual(flag.array, still);
    updateShoreScene(group, 0, 0);
    assert.deepEqual(flag.array, still);
  });
}

test('the battery is four rigid 8x8 launchers with four canisters each, around two radars', () => {
  const group = createShoreScene('sam');
  const packs = parts(group, 'Launch canisters');
  assert.equal(packs.length, 4);
  assert.equal(parts(group, 'Engagement radar').length, 1);
  assert.equal(parts(group, 'Acquisition radar').length, 1);
  const {photoBounds} = group.userData;
  const ground = group.getObjectByName('Waterfront');
  const down = new Vector3(0, -1, 0);
  const height = (x, z) => new Raycaster(new Vector3(x, 5, z), down).intersectObject(ground)[0].point.y;
  for (const pack of packs) {
    // Erected: about 7 m of canister (1.08 units at 6.5 m a unit) standing on the hardstand.
    const box = new Box3().setFromObject(pack);
    assert.ok(Math.abs(box.max.y - box.min.y - 1.09) < .03);
    assert.ok(box.min.y > .23 && box.min.y < .27);
    assert.ok(photoBounds.containsBox(box));
    // Four tubes, seen from above as two rows of two.
    const {position} = pack.geometry.attributes, tops = new Set();
    for (let i = 0; i < position.count; i++)
      if (position.getY(i) > .8) tops.add(Math.sign(position.getX(i)) + '/' + (position.getZ(i) < -.17));
    assert.equal(tops.size, 4);
    // One vehicle carries cab, deck and pack: an 11 m truck (1.69 units), unbroken from end to end.
    const {x, z} = pack.position;
    for (const along of [-.2, -.6, -1, -1.4]) assert.ok(height(x, z + along) > .44, 'deck under ' + along);
    assert.ok(height(x, z - 1.35) > .7, 'cab roof');
    assert.ok(height(x, z - 1.95) < .26, 'open hardstand ahead of the cab');
  }
});

test('two launchers run the emplacement drill half a cycle apart while the rest stay erected', () => {
  const group = createShoreScene('sam');
  const packs = parts(group, 'Launch canisters');
  const tilt = () => packs.map(pack => pack.rotation.x + 0);
  assert.deepEqual(tilt(), [0, 0, 0, 0]);
  const {photoBounds} = group.userData;
  let lowered = new Set(), most = 0;
  for (let t = 0; t <= 300; t += 2.5) {
    updateShoreScene(group, t, 0);
    const now = tilt();
    assert.equal(now[1], 0);
    assert.equal(now[2], 0);
    now.forEach((angle, i) => {
      assert.ok(angle >= 0 && angle <= quarter + 1e-9);
      if (angle === quarter) lowered.add(i);
    });
    // Never both down at once: the battery always shows three packs clear of the deck.
    most = Math.max(most, now.filter(angle => angle > .01).length);
    assert.ok(photoBounds.containsBox(extent(group, 'Launch canisters')));
  }
  assert.deepEqual([...lowered].sort(), [0, 3]);
  assert.equal(most, 1);
  // Lying on the deck the pack clears the cab and stays lower than the erected tubes.
  updateShoreScene(group, 150*.75, 0);
  assert.equal(packs[0].rotation.x, quarter);
  const down = new Box3().setFromObject(packs[0]), up = new Box3().setFromObject(packs[1]);
  assert.ok(down.max.y < .86 && up.max.y > 1.3);
  assert.ok(down.max.z - down.min.z > 1.05);
  // A seek restores the pose from the clock alone.
  updateShoreScene(group, 91, 0);
  const pose = tilt();
  updateShoreScene(group, 5000, 1);
  updateShoreScene(group, 91, 1);
  assert.deepEqual(tilt(), pose);
});

test('the engagement radar slews across a sector and the acquisition radar turns steadily', () => {
  const group = createShoreScene('sam');
  const head = group.getObjectByName('Engagement radar'), search = group.getObjectByName('Acquisition radar');
  const bearings = [], turns = [];
  for (let t = 0; t <= 120; t += 1) {
    updateShoreScene(group, t, 0);
    bearings.push(head.rotation.y);
    turns.push(search.rotation.y);
  }
  const spread = Math.max(...bearings) - Math.min(...bearings);
  assert.ok(spread > 1.4 && spread < 1.7, 'a sector of about ninety degrees');
  assert.ok(bearings.some((b, i) => i && b < bearings[i-1]) && bearings.some((b, i) => i && b > bearings[i-1]));
  for (let i = 1; i < turns.length; i++) assert.ok(Math.abs(turns[i] - turns[i-1] - .63) < 1e-9);
  // The array face is taller than the cabin and wider than it is deep.
  const face = new Box3().setFromBufferAttribute(head.geometry.attributes.position);
  assert.ok(face.max.y > .8 && face.max.x - face.min.x > .45);
  const antenna = new Box3().setFromBufferAttribute(search.geometry.attributes.position);
  assert.ok(antenna.max.x - antenna.min.x > .9 && antenna.max.z - antenna.min.z < .2);
});

test('the laser site carries a slit dome on the roof, a tracking dome and cooling plant', () => {
  const group = createShoreScene('laser');
  const domes = parts(group, 'Dome'), scopes = parts(group, 'Beam director');
  assert.equal(domes.length, 2);
  assert.equal(scopes.length, 2);
  assert.equal(parts(group, 'Laser beam').length, 1);
  const [main, tracker] = domes;
  const size = dome => new Box3().setFromBufferAttribute(dome.geometry.attributes.position);
  assert.ok(Math.abs(size(main).max.y - .46) < .01 && Math.abs(size(tracker).max.y - .23) < .01);
  group.updateMatrixWorld(true);
  const roof = new Vector3().setFromMatrixPosition(main.matrixWorld);
  const pier = new Vector3().setFromMatrixPosition(tracker.matrixWorld);
  assert.ok(roof.y > 1.05 && pier.y < .8 && roof.distanceTo(pier) > 2);
  // The slit is open sky: a ray down the telescope's line leaves the shell untouched.
  updateShoreScene(group, 0, 0);
  group.updateMatrixWorld(true);
  const scope = scopes[0];
  const aim = new Vector3(0, 0, 1).transformDirection(scope.matrixWorld);
  assert.ok(aim.y > .6, 'points well above the horizon');
  const origin = new Vector3().setFromMatrixPosition(scope.matrixWorld);
  assert.equal(new Raycaster(origin, aim).intersectObject(main).length, 0);
  assert.ok(new Raycaster(origin, aim.clone().multiply(new Vector3(-1, 1, -1))).intersectObject(main).length > 0);
  // Three fan units stand behind the building.
  const ground = group.getObjectByName('Waterfront');
  const top = (x, z) => new Raycaster(new Vector3(x, 5, z), new Vector3(0, -1, 0)).intersectObject(ground)[0].point.y;
  for (const x of [-1.43, -.95, -.47]) assert.ok(top(x, -2.5) > 1.05);
  assert.ok(top(-.6, -.6) > .84 && top(-.6, -.6) < .92, 'flat roof');
});

test('domes and beam director slew together and the beam follows the clock and the night', () => {
  const group = createShoreScene('laser');
  const [main, tracker] = parts(group, 'Dome').map(dome => dome.parent);
  const [scope, guide] = parts(group, 'Beam director');
  const beam = group.getObjectByName('Laser beam');
  assert.equal(beam.material.blending, AdditiveBlending);
  assert.equal(beam.castShadow, false);
  assert.equal(beam.parent, scope);
  const bearings = new Set(), heights = new Set();
  for (let t = 0; t <= 400; t += 4) {
    updateShoreScene(group, t, 0);
    assert.equal(main.rotation.y, tracker.rotation.y);
    assert.equal(scope.rotation.x, guide.rotation.x);
    const elevation = -scope.rotation.x;
    assert.ok(elevation > .65 && elevation < 1.35, 'stays inside the slit');
    bearings.add(Math.round(main.rotation.y*10));
    heights.add(Math.round(elevation*20));
    const phase = t % 200;
    if (phase < 20 || phase > 115) assert.equal(beam.visible, false);
    if (phase >= 25 && phase <= 110) {
      assert.equal(beam.visible, true);
      assert.ok(Math.abs(beam.material.opacity - .32) < 1e-9);
    }
  }
  assert.ok(bearings.size > 12 && heights.size > 6);
  updateShoreScene(group, 60, 1);
  assert.equal(beam.material.opacity, 1);
  const pose = [main.rotation.y, scope.rotation.x];
  updateShoreScene(group, 7000, 0);
  updateShoreScene(group, 60, 0);
  assert.deepEqual([main.rotation.y, scope.rotation.x], pose);
  // Framing credit ignores the beam, which runs far outside the site.
  const {photoBounds} = group.userData;
  group.updateMatrixWorld(true);
  assert.ok(!photoBounds.containsBox(new Box3().setFromObject(beam)));
  assert.ok(photoBounds.containsBox(new Box3().setFromObject(parts(group, 'Dome')[0])));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {AdditiveBlending, Box3, Raycaster, Vector3} from 'three';
import {createShoreScene, shoreline, updateShoreScene} from '../src/shore-scene.js';

const quarter = Math.PI/2;
const parts = (group, name) => {
  const found = [];
  group.traverse(child => { if (child.name === name) found.push(child); });
  return found;
};
// The world-space box of every part with this name, in its current pose. It
// is measured from the vertices, because the erecting rams reach ahead of the
// hinge and the box of a tilted box would dip below the hardstand.
function extent(group, name) {
  group.updateMatrixWorld(true);
  const box = new Box3();
  for (const part of parts(group, name)) box.union(new Box3().setFromObject(part, true));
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
    // One vehicle carries cab, deck and pack: an 11 m truck (1.69 units), unbroken from end to
    // end. Each launcher has its own heading, so measure forward of the hinge and across the deck.
    const {x, z} = pack.position, yaw = pack.rotation.y;
    const at = (ahead, aside = 0) => height(x + Math.sin(yaw)*ahead + Math.cos(yaw)*aside, z + Math.cos(yaw)*ahead - Math.sin(yaw)*aside);
    for (const ahead of [.2, .6, 1, 1.4]) assert.ok(at(ahead) > .44, 'deck at ' + ahead);
    assert.ok(at(1.35) > .7, 'cab roof');
    assert.ok(at(1.95) < .26, 'open hardstand ahead of the cab');
    // An earth-filled wall stands on both sides and behind the tail. The front is open.
    for (const aside of [-.52, .52]) {
      assert.ok(at(.3, aside) > .4 && at(.3, aside) < .5, 'side wall');
      assert.ok(at(1.5, aside) < .26, 'open beside the cab');
    }
    assert.ok(at(-.585) > .4 && at(-.585) < .5, 'wall behind the tail');
    // The pad is concrete laid in the gravel.
    assert.ok(Math.abs(at(.9, .36) - .237) < .001);
  }
});

test('the battery is emplaced: launchers dispersed about the radar inside a fenced hardstand', () => {
  const group = createShoreScene('sam');
  group.updateMatrixWorld(true);
  const packs = parts(group, 'Launch canisters');
  const hub = new Vector3().setFromMatrixPosition(group.getObjectByName('Engagement radar').matrixWorld);
  const search = new Vector3().setFromMatrixPosition(group.getObjectByName('Acquisition radar').matrixWorld);
  // The engagement radar stands in the middle, where the photo camera aims.
  assert.ok(Math.hypot(hub.x, hub.z) < .3);
  // One launcher in each quarter, none parked beside another, no two facing the same way round.
  const quarters = new Set(), headings = new Set();
  for (const pack of packs) {
    const {x, z} = pack.position;
    quarters.add(Math.sign(x - hub.x) + '/' + Math.sign(z - hub.z));
    headings.add(Math.round(pack.rotation.y*100));
    assert.ok(Math.hypot(x - hub.x, z - hub.z) > 2);
    for (const other of packs) assert.ok(other === pack || other.position.distanceTo(pack.position) > 2.5);
  }
  assert.equal(quarters.size, 4);
  assert.equal(headings.size, 3);
  assert.ok(search.z > hub.z + 1 && Math.abs(search.x) < 1, 'acquisition radar between the forward launchers');
  // Graded gravel under the whole battery, wheel paths round the radar, and a track in from the coast road.
  const {position, shoreKind} = group.getObjectByName('Waterfront').geometry.attributes;
  const laid = {8:new Box3(), 9:new Box3(), 10:new Box3()}, point = new Vector3();
  for (let i = 0; i < position.count; i++) laid[shoreKind.getX(i)]?.expandByPoint(point.fromBufferAttribute(position, i));
  const {photoBounds} = group.userData;
  assert.ok(laid[8].min.x < photoBounds.min.x && laid[8].max.x > photoBounds.max.x);
  assert.ok(laid[8].min.z < photoBounds.min.z && laid[8].max.z > photoBounds.max.z);
  assert.ok(laid[10].min.x < -1.5 && laid[10].max.x > 1.5 && laid[10].min.z < -3 && laid[10].max.z > .8);
  assert.ok(laid[9].min.z < shoreline('sam').road(-.6) + .7 && laid[9].max.z > -3.5 && laid[9].max.z < -3);
  // The fence clears the battery on every side and stays below the truck cabs.
  const fence = new Box3().setFromObject(group.getObjectByName('Perimeter fence'));
  assert.ok(fence.min.x < photoBounds.min.x - .3 && fence.max.x > photoBounds.max.x + .3);
  assert.ok(fence.min.z < photoBounds.min.z - .3 && fence.max.z > photoBounds.max.z + .2);
  assert.ok(fence.max.y < .62);
  // A sentry hut stands inside the gate, lower than a truck cab.
  const roof = new Raycaster(new Vector3(-.94, 5, -3.1), new Vector3(0, -1, 0)).intersectObject(group.getObjectByName('Waterfront'))[0].point.y;
  assert.ok(roof > .5 && roof < .6);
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
  // The acquisition antenna is a tall, narrow, thin panel on a short mast.
  const antenna = new Box3().setFromBufferAttribute(search.geometry.attributes.position);
  const wide = antenna.max.x - antenna.min.x, deep = antenna.max.z - antenna.min.z;
  assert.ok(wide > .4 && wide < .5 && deep < .25);
  assert.ok(antenna.max.y > .8 && antenna.max.y < .88 && antenna.max.y - .2 > 1.3*wide);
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
  // A compound on the waterfront: a seawall with rubble at its foot, turf
  // inside the fence, jointed concrete at the door and gravel in the plant yard.
  assert.ok(top(0, 2.62) > .27 && top(0, 2.62) < .3, 'coping on the seawall');
  assert.ok(top(0, 2.78) > 0 && top(0, 2.78) < .3 && top(0, 3.6) < 0, 'rubble toe, then the sea');
  const {position, shoreKind} = ground.geometry.attributes;
  const laid = {1:new Box3(), 8:new Box3()}, point = new Vector3();
  for (let i = 0; i < position.count; i++) laid[shoreKind.getX(i)]?.expandByPoint(point.fromBufferAttribute(position, i));
  assert.ok(laid[1].min.x < -2.5 && laid[1].max.x > 2.5 && laid[1].min.z < -1.5 && laid[1].max.z > .8, 'apron');
  assert.ok(pier.x > laid[1].min.x + .3 && pier.x < laid[1].max.x - .3 && pier.z < laid[1].max.z - .3, 'the tracking pier stands on the apron');
  assert.ok(laid[8].min.z < -3 && laid[8].max.z < -1.4 && laid[8].min.x < -2.4 && laid[8].max.x > 2.5, 'plant yard');
  const fence = new Box3().setFromObject(group.getObjectByName('Perimeter fence'));
  const {photoBounds} = group.userData;
  assert.ok(fence.min.x < photoBounds.min.x && fence.max.x > photoBounds.max.x && fence.min.z < photoBounds.min.z);
  assert.ok(fence.max.z > 2.2 && fence.max.z < 2.6 && fence.max.y < .62, 'inside the seawall and below the roof');
  assert.ok(top(-2.15, -3.1) > .5 && top(-2.15, -3.1) < .6, 'sentry hut inside the gate');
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

test('each launcher is cut off at the hinge, with erecting rams that reach ahead of it', () => {
  const group = createShoreScene('sam');
  const ground = group.getObjectByName('Waterfront');
  const height = (x, z) => new Raycaster(new Vector3(x, 5, z), new Vector3(0, -1, 0)).intersectObject(ground)[0].point.y;
  for (const pack of parts(group, 'Launch canisters')) {
    // Under the erected canisters there is hardstand, not deck. The launchers
    // stand on different headings, so measure along each one's own length.
    const {x, z} = pack.position, yaw = pack.rotation.y;
    const along = d => height(x + d*Math.sin(yaw), z + d*Math.cos(yaw));
    assert.ok(along(-.2) < .3, 'canisters stand clear of the deck');
    assert.ok(along(.05) > .44, 'deck reaches the hinge');
    // The rams run from the middle yoke down to the deck ahead of the hinge.
    const {position} = pack.geometry.attributes;
    const ahead = new Box3();
    for (let i = 0; i < position.count; i++)
      if (position.getZ(i) > .03) ahead.expandByPoint(new Vector3().fromBufferAttribute(position, i));
    assert.ok(ahead.max.z > .2 && ahead.max.z < .3 && ahead.min.y > -.1 && ahead.max.y < .35);
    assert.ok(ahead.max.x > .15 && ahead.min.x < -.15, 'one ram on each side');
  }
});

test('the battery wears a fixed pixellated camouflage in a few close shades', () => {
  const group = createShoreScene('sam');
  const tones = scene => {
    // Paint on the cab roof of the first launcher, seen from above, leaving
    // out the amber clearance lamps and the bare metal of the aerial's foot.
    const [pack] = parts(scene, 'Launch canisters');
    const {position, color} = scene.getObjectByName('Waterfront').geometry.attributes;
    const found = new Map();
    for (let i = 0; i < position.count; i++) {
      const dx = position.getX(i) - pack.position.x, dz = position.getZ(i) - pack.position.z;
      if (Math.abs(dx) > .23 || dz > -1.23 || dz < -1.5 || Math.abs(position.getY(i) - .745) > .002) continue;
      const rgb = [color.getX(i), color.getY(i), color.getZ(i)];
      if (rgb[0] > 1.5*rgb[1] || rgb[2] > .8*rgb[1]) continue;
      found.set(rgb.map(v => v.toFixed(3)).join(), rgb);
    }
    return found;
  };
  const found = tones(group);
  assert.ok(found.size >= 4 && found.size <= 6, 'several shades, not a flat coat');
  // Greens and a sand: never brighter than weathered paint, never blue.
  for (const [r, g, b] of found.values()) assert.ok(g >= b && r < .4 && g < .4);
  assert.ok([...found.values()].some(([r, g]) => r > .9*g), 'sand');
  assert.ok([...found.values()].some(([r, g]) => r < .75*g), 'green');
  assert.deepEqual([...tones(createShoreScene('sam')).keys()].sort(), [...found.keys()].sort());
  const again = createShoreScene('sam').getObjectByName('Waterfront').geometry.attributes.color.array;
  assert.deepEqual(again, group.getObjectByName('Waterfront').geometry.attributes.color.array);
});

test('the radar cabin turns clear of the shelter ahead of it', () => {
  const group = createShoreScene('sam');
  const {position} = group.getObjectByName('Engagement radar').geometry.attributes;
  // The shelter's back wall stands .28 ahead of the turntable and its roof .24 above it.
  let reach = 0;
  for (let i = 0; i < position.count; i++)
    if (position.getY(i) < .245) reach = Math.max(reach, Math.hypot(position.getX(i), position.getZ(i)));
  assert.ok(reach > .2 && reach < .28);
});

test('the dome has a parallel-sided slit and the telescope swings inside the shell', () => {
  const group = createShoreScene('laser');
  for (const [k, dome] of parts(group, 'Dome').entries()) {
    const scope = parts(group, 'Beam director')[k], radius = k ? .23 : .46;
    dome.parent.rotation.y = 0;
    for (const elevation of [.65, .85, 1.05, 1.2, 1.35]) {
      scope.rotation.x = -elevation;
      group.updateMatrixWorld(true);
      const centre = new Vector3().setFromMatrixPosition(dome.matrixWorld);
      const pivot = new Vector3().setFromMatrixPosition(scope.matrixWorld);
      const aim = new Vector3(0, 0, 1).transformDirection(scope.matrixWorld);
      // Sight lines down both edges of the tube leave through the slit at every elevation in use.
      for (const side of [-.2, 0, .2]) {
        const origin = pivot.clone().add(new Vector3(side*radius, 0, 0));
        assert.equal(new Raycaster(origin, aim).intersectObject(dome).length, 0);
      }
      // Beside the slit the shell is closed.
      for (const side of [-.34, .34])
        assert.ok(new Raycaster(pivot.clone().add(new Vector3(side*radius, 0, 0)), aim).intersectObject(dome).length > 0);
      // No part of the telescope reaches the lining or dips through the floor.
      const {position} = scope.geometry.attributes, point = new Vector3();
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i).applyMatrix4(scope.matrixWorld);
        assert.ok(point.distanceTo(centre) < .94*radius, 'inside the shell');
        assert.ok(point.y > centre.y, 'above the floor');
      }
    }
  }
});

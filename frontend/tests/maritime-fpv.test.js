import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera, Raycaster, Scene, Vector3} from 'three';
import {world} from './helpers.js';
import {aircraftAt, simulate} from '../src/game.js';
import {modeOptions} from '../src/sensors.js';
import {sightOf} from '../src/blue-sight.js';
import {patrolAt} from '../src/red-patrols.js';
import {gazeAt} from '../src/sensor-aim.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {gazeOf, touching} from '../src/sensor-horizon.js';
import {sampling, _test as sensor} from '../src/sensor-view.js';
import {km} from '../src/geo.js';

const size = {width: 1280, height: 720};
const source = world.assets.find(a => a.id === 'MQ4C-1');
const selected = 'PIR-3', t = 9630;
const sim = simulate(world, {orders: [{id: 'ORD-001', t: 0, asset: source.id, pir: selected, profile: 'close'}]});
const patrol = sim.redWatch.fleet.find(v => v.id === 'RED-A-1');
const target = patrolAt(patrol, t);
const sight = (mode, options = {}) => sightOf(world, sim, source, t, {selected, size, mode, ...options});

// Exercise the production fleet and the receiver's two-dimensional radar marks.
function render(scene, fleet, view, vessel = patrol, time = t) {
  const frame = frameFor(world, view.at, null, view.free);
  const aim = toLocal(frame, view.at);
  const camera = new PerspectiveCamera();
  if (view.free) {
    const g = gazeOf(frame, view.free, size.width / size.height), flat = touching(aim);
    camera.fov = 2 * Math.atan(g.tanY) * 180 / Math.PI;
    camera.aspect = size.width / size.height;
    camera.near = 600;
    camera.far = 900000;
    camera.position.copy(flat.point(g.eye));
    camera.up.copy(flat.way(g.top));
    camera.lookAt(camera.position.clone().add(flat.way(g.fwd)));
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
  } else {
    sensor.place(camera, view.extent, view, aim);
    sensor.setCrop(camera, {...size, zoom: view.zoom});
  }
  fleet.sail(view.free ? {...view, extent: 75000} : view, time, frame);
  const {k, metres} = sampling(view, size);
  fleet.returns(view, [], metres * k);
  scene.updateMatrixWorld(true);
  const group = scene.children.flatMap(c => c.children).find(o => o.userData.traffic === vessel.id);
  assert.ok(group?.visible && group.parent.visible);
  assert.equal(group.userData.kind, vessel.kind);
  assert.ok(group.getObjectByName('wake'));
  const marks = [];
  let spot, saves = 0;
  fleet.paintReturns({
    save() { saves++; }, restore() { saves--; }, beginPath() { spot = null; },
    arc(x, y, radius) { spot = {x, y, radius}; },
    fill() { marks.push({...spot, strength: this.globalAlpha}); },
  }, camera, size.width, size.height, size.width);
  assert.equal(saves, 0, 'the receiver restores the canvas state after drawing radar marks');
  return {camera, group, marks, points: scene.children.find(o => o.isPoints)};
}

function checkHull({camera, group}) {
  const mesh = group.children.find(c => c.isMesh && c.name !== 'wake');
  assert.ok(mesh.visible && mesh.material.visible && mesh.layers.test(camera.layers));
  const centre = group.position.clone().project(camera);
  assert.ok(Math.hypot(centre.x, centre.y) < .01 && Math.abs(centre.z) < 1);
  const ray = new Raycaster();
  ray.setFromCamera(centre, camera);
  assert.ok(ray.intersectObject(mesh).some(hit => hit.point.y > 0), 'centre ray hits the hull above water');
}

test('the console allows all four modes on this pass', () => {
  const flight = aircraftAt(sim, source.id, t);
  const pir = sim.pirs.find(p => p.id === selected);
  const choices = modeOptions(world, source, flight, flight.profile, {...pir, isar_target: pir.isar_identifies}, t);
  assert.deepEqual(choices.filter(o => o.ok).map(o => o.mode).sort(), ['EO', 'IR', 'ISAR', 'SAR']);
});

test('the Triton can lift off its cue and see a sailing frigate in both EO and IR', ctx => {
  const scene = new Scene(), fleet = sensor.createSurfaceFleet(world, scene);
  ctx.after(() => fleet.dispose());
  for (const mode of ['EO', 'IR', 'EO']) {
    const cue = sight(mode);
    assert.ok(km(cue.at, target) > 15);
    const {view, chosen} = sight(mode, {gaze: gazeAt(cue.aim.from, target, 1800)});
    assert.ok(view.free && !chosen && view.mode === mode);
    const result = render(scene, fleet, view);
    checkHull(result);
    assert.equal(result.points.visible, false);
    assert.equal(result.marks.length, 0, 'optical and thermal images have no radar overlay');
    assert.equal(scene.getObjectByName('hull reflections')?.visible, mode === 'EO');
    if (mode === 'IR') fleet.clearReflection(); // Suspend the lens and return to the same vessels.
  }
});

test('a patrol off the cue gives a wide radar return and resolves to the hull on zoom', ctx => {
  const scene = new Scene(), fleet = sensor.createSurfaceFleet(world, scene);
  ctx.after(() => fleet.dispose());
  for (const mode of ['SAR', 'ISAR']) {
    const pan = toLocal(sight(mode).at, target);
    const {view} = sight(mode, {field: 80000});
    assert.equal(view.mode, mode);
    const {camera, points, group, marks} = render(scene, fleet, view);
    const expected = group.position.clone().project(camera);
    assert.ok(Math.hypot(expected.x, expected.y) > .2 && Math.abs(expected.x) < 1 && Math.abs(expected.y) < 1);
    assert.ok(points.visible);
    const {position, strength} = points.geometry.attributes;
    let found = false;
    for (let i = 0; i < points.geometry.drawRange.count; i++) {
      const p = new Vector3().fromBufferAttribute(position, i).project(camera);
      if (Math.hypot(p.x - expected.x, p.y - expected.y) < .001 && Math.abs(p.z) < 1 && strength.getX(i) >= 5 && strength.getY(i) > .9) found = true;
    }
    assert.ok(found, mode + ' shows a bright point at the patrol position');
    const x = (expected.x + 1) * size.width / 2, y = (1 - expected.y) * size.height / 2;
    assert.ok(marks.some(dot => Math.hypot(dot.x - x, dot.y - y) < 1 && dot.radius >= 2.5 && dot.strength > .9),
      mode + ' paints the return over the patrol on the receiver canvas');
    const narrow = render(scene, fleet, sight(mode, {field: 1800, pan}).view);
    checkHull(narrow);
    assert.equal(narrow.points.visible, false);
    assert.equal(narrow.marks.length, 0, 'a resolved hull does not also carry a receiver dot');
  }
});

test('reloading a watch drops hulls and radar marks before drawing the same IDs again', ctx => {
  const scene = new Scene(), fleet = sensor.createSurfaceFleet(world, scene);
  ctx.after(() => fleet.dispose());
  const {view} = sight('SAR', {field: 80000});
  const {points, group} = render(scene, fleet, view);
  assert.ok(points.visible);
  fleet.reset();
  assert.equal(fleet.count(), 0);
  assert.equal(group.parent, null);
  assert.equal(points.visible, false);
  assert.equal(points.geometry.drawRange.count, 0);
  assert.notEqual(render(scene, fleet, view).group, group);
  assert.ok(points.visible);
});

test('a destroyer is cleared from the scene when the operator leaves its sector and restored on return', ctx => {
  const scene = new Scene(), fleet = sensor.createSurfaceFleet(world, scene);
  ctx.after(() => fleet.dispose());
  const pir = 'PIR-2', time = 10050;
  const watch = simulate(world, {orders: [{id: 'ORD-001', t: 0, asset: source.id, pir, profile: 'close'}]});
  const vessel = watch.redWatch.fleet.find(v => v.id === 'RED-C-2');
  const options = {selected: pir, size, mode: 'ISAR', field: 1800};
  const cue = sightOf(world, watch, source, time, options);
  const pan = toLocal(cue.at, patrolAt(vessel, time));
  const {view} = sightOf(world, watch, source, time, {...options, pan});
  const result = render(scene, fleet, view, vessel, time);
  checkHull(result);
  assert.equal(result.group.userData.kind, 'destroyer');
  render(scene, fleet, sight('SAR', {field: 80000}).view);
  assert.equal(result.group.visible, false);
  checkHull(render(scene, fleet, view, vessel, time));
});

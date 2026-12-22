import test from 'node:test';
import assert from 'node:assert/strict';
import {settlement} from '../src/settlement.js';
import {eastSite, westSite, STANDS, FINGERS, BOATS, BERTHS, QUAY, PIERS, quayLength} from '../src/yulin-plan.js';
import {eastPiers, westPiers} from '../src/yulin-coast.js';
import {groundFrame, offsetOf, standsAt, trueAim} from '../src/registration.js';
import {draft, P} from '../src/target-works.js';
import {toLocal, toGeo, frameFor} from '../src/world-frame.js';
import {inside} from '../src/land-outlines.js';

const near = (a, b, e = .01) => assert.ok(Math.abs(a - b) < e, a + ' is not ' + b);
const two = settlement([{name: 'a', box: [0, 0, 10, 10], from: [0, 0], to: [100, 0], yaw: Math.PI / 2}, {name: 'b', box: [10, 0, 20, 10], from: [10, 0], to: [0, 50], yaw: 0}]);

test('a yard goes to the real ground block by block, and a point can be read back', () => {
  for (const [x, z] of [[2, 3], [9, 1], [14, 6]]) { const [X, Z] = two.point(x, z), back = two.undo(X, Z); near(back.x, x); near(back.z, z); }
  assert.equal(two.point(40, 40), null);
  // a road is cut where the blocks part, and no length crosses the gap
  const runs = two.runs([[2, 5], [18, 5]], {least: 0});
  assert.equal(runs.length, 2);
  for (const run of runs) near(Math.hypot(run[0][0] - run.at(-1)[0], run[0][1] - run.at(-1)[1]), 8, .2);
});

test('a draft keeps what is drawn in one frame together, and leaves out what stands in no block', () => {
  const d = draft({settle: two});
  d.in(9, 5, 0, () => { d.box(0, 0, 1, 1, 1, P.white); d.box(4, 0, 1, 1, 1, P.white); });      // the second hangs over block b's ground
  d.box(60, 60, 1, 1, 1, P.white);
  const p = d.kit.geometry().attributes.position, xs = [], zs = [];
  for (let i = 0; i < p.count; i++) { xs.push(p.getX(i)); zs.push(p.getZ(i)); }
  assert.ok(Math.min(...xs) > 104 && Math.max(...xs) < 106, 'turned a quarter with its frame');
  assert.ok(Math.max(...zs) < -8 && Math.min(...zs) > -14);
});

test('the berths of both bases lie on the mapped piers', () => {
  near(quayLength, 1243, 1);
  const east = eastSite([0, 0]), west = westSite([0, 0]);
  BERTHS.forEach((x, i) => {
    assert.ok(FINGERS[i].long > 650 && FINGERS[i].wide > 34);
    const [X, Z] = east.point(x, QUAY - 6, 'berth' + (i + 1)), [U, V] = east.point(x, QUAY + 27, 'berth' + (i + 1));
    assert.ok(inside(eastPiers[i], X, Z), 'the quayside of berth ' + (i + 1) + ' is the pier');
    assert.ok(eastPiers.every(p => !inside(p, U, V)), 'and her ship is in the water');
  });
  PIERS.forEach((x, i) => { const [X, Z] = west.point(x, 28, 'pier' + (i + 1)); assert.ok(inside(westPiers[i], X, Z)); near(Math.hypot(X - BOATS[i].head[0], Z - BOATS[i].head[1]), 2, .1); });
});

test('a registered picture has the real berths at the rules\' own point, and the rules\' own sky over them', async () => {
  const subs = {id: 'S', key: 'SUBS', lat: 18.203, lon: 109.694}, amphib = {id: 'A', key: 'AMPHIB', lat: 18.221, lon: 109.563}, sortie = {id: 'H', key: 'SORTIE', lat: 18.196, lon: 109.558};
  assert.equal(offsetOf(sortie), null);
  const by = offsetOf(subs);
  near(by.x, STANDS.SUBS.point[0], 1); near(by.z, STANDS.SUBS.point[1], 1);
  for (const [world, pir] of [[{pirs: [sortie, subs]}, subs], [{pirs: [amphib, subs]}, amphib], [{pirs: [amphib, subs]}, subs]]) {
    const frame = frameFor(world, pir), point = toLocal(frame, pir), view = {at: {lat: pir.lat, lon: pir.lon}}, ground = groundFrame(world, frame, view);
    const berths = toLocal(ground, standsAt(pir, pir));
    near(berths.x, point.x, .02); near(berths.z, point.z, .02);
    // the picture's own frame, in which the aim, the cloud, the laser and the evidence are worked out, is not touched
    assert.notEqual(ground, frame); assert.equal(frameFor(world, pir), frame);
    assert.equal(groundFrame(world, frame, view), ground, 'the same frame while the sensor dwells');
    // steered within three kilometres the ground does not slide; far off, and in a free look, it is where it is
    assert.equal(groundFrame(world, frame, {at: toGeo(pir, 1500, -2000)}), ground);
    assert.equal(groundFrame(world, frame, {at: toGeo(pir, 0, 7000)}), frame);
    assert.equal(groundFrame(world, frame, {...view, free: {}}), frame);
    // a free look lifted off the target points at the berths
    const seen = toLocal(standsAt(pir, pir), trueAim(world, pir)); near(Math.hypot(seen.x, seen.z), 0, .5);
  }
  assert.equal(groundFrame({pirs: [sortie, subs]}, frameFor({pirs: [sortie, subs]}, sortie), {at: sortie}).id, 'site:H');
  assert.deepEqual([subs.lat, subs.lon], [18.203, 109.694]);
  assert.equal(standsAt({...subs, of: 'S'}, subs), subs, 'what has left the place is where it truly is');
});

// The water and ground engine of the target scenes: the chart the sea reads, the wake of a hull, the
// shapes land is given, and what is planted on it. Nothing here needs WebGL: shaders are not run, the
// geometry and the chart they read are checked.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {look, setMode, setLook, C} from '../src/target-core.js';
import {chartOf, wake, _test as water} from '../src/target-water.js';
import {sea, land, rect, dress, raised, shelf, shallows, reef, lagoon, channel, place, stand, curved, blob, rounded, random, finishGround, _test as ground} from '../src/target-ground.js';

const WIND = {from: 50, speed: 7}, SWELL = {from: 60, height: 1.3, length: 120};
const island = rect(-200, -200, 200, 200);
const close = (a, b, tolerance, label) => assert.ok(Math.abs(a - b) <= tolerance, `${label ?? ''} ${a} is not within ${tolerance} of ${b}`);
function laid(build, extent = 2400) { const g = new THREE.Group(); build(g); finishGround(g, extent); return g; }
const faces = mesh => { const p = mesh.geometry.attributes.position, ix = mesh.geometry.index.array, out = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) { a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]); out.push(b.clone().sub(a).cross(c.clone().sub(a))); }
  return out; };

test('the chart measures the distance to the shore, in and out of the water', () => {
  const chart = chartOf({lands: [{points: island, surf: 1}]}, 2400, WIND, SWELL);
  close(chart.at(300, 0).shore, 100, chart.cell, 'east of the island');
  close(chart.at(0, -420).shore, 220, chart.cell, 'north of the island');
  close(chart.at(0, 0).shore, -200, chart.cell, 'the middle of the island');
  close(chart.at(200 + chart.cell * .5, 37).shore, chart.cell * .5, chart.cell * .75, 'at the waterline');
  assert.equal(chart.at(5000, 5000).depth, water.DEEP, 'beyond the chart the sea is open and deep');
});

test('water shoals to a beach and to a declared shoal, and stays deep at a wall', () => {
  const beach = chartOf({lands: [{points: island, surf: 1}]}, 2400, WIND, SWELL), wall = chartOf({lands: [{points: island, surf: 0}]}, 2400, WIND, SWELL);
  const depths = [8, 30, 60, 150].map(d => beach.at(200 + d, 0).depth);
  assert.ok(depths.every((d, i) => i === 0 || d > depths[i - 1]), `the bed falls away from a beach: ${depths.map(d => d.toFixed(1))}`);
  assert.ok(depths[0] < 1.2 && depths[3] > 20);
  assert.ok(wall.at(215, 0).depth > 40, 'a quay wall stands in deep water');
  assert.ok(beach.at(215, 0).surf > .9 && wall.at(215, 0).surf < .1, 'a beach lets the sea break and a wall does not');
  const shoal = chartOf({shoals: [{x: 0, z: 0, rx: 400, rz: 250, depth: 4, reef: true}]}, 2400, WIND, SWELL);
  close(shoal.at(0, 0).depth, 4, .4, 'the middle of a shoal');
  assert.ok(shoal.at(0, 0).reef > .9 && shoal.at(900, 0).reef === 0);
  assert.ok(shoal.at(330, 0).depth > 4.5 && shoal.at(330, 0).depth < 40 && shoal.at(520, 0).depth > 60, 'its edge is a slope, not a step');
  const rim = chartOf({shoals: [{path: [[-600, 0], [600, 0]], width: 200, depth: .35, reef: true}]}, 2400, WIND, SWELL);
  assert.ok(rim.at(0, 0).depth < .6 && rim.at(0, 300).depth > 60, 'a reef drawn along a path is as wide as it is told');
});

test('land and drying reef shelter the water in their lee from wind and from swell', () => {
  const chart = chartOf({lands: [{points: rect(-600, -150, 600, 150), surf: 1}]}, 2400, WIND, SWELL);
  const windward = chart.at(350, -420), lee = chart.at(-350, 420);
  assert.ok(windward.swell > .9 && windward.wind > .9, 'the windward side is open');
  assert.ok(lee.swell < .5 * windward.swell, `the lee is out of the swell: ${lee.swell.toFixed(2)}`);
  assert.ok(lee.wind < windward.wind, 'and has less fetch');
  const atoll = chartOf({shoals: [{path: [[-800, -300], [800, -300]], width: 200, depth: .35, reef: true}]}, 2400, WIND, SWELL);
  assert.ok(atoll.at(0, 0).swell < .45 && atoll.at(0, -700).swell > .9, 'a reef awash stops the swell as land does');
});

test('an outline buried in other ground is not a shore', () => {
  // a quay standing out from a beach: the beach behind the quay has no waterline, so no surf and no shoaling there
  const chart = chartOf({lands: [{points: rect(-800, -600, 800, 0), surf: 1}, {points: rect(-200, -100, 200, 60), surf: 0}]}, 2400, WIND, SWELL);
  assert.ok(chart.at(0, 75).surf < .1 && chart.at(0, 75).depth > 40, 'off the quay face the water is deep and does not break');
  assert.ok(chart.at(-600, 15).surf > .9 && chart.at(-600, 15).depth < 2, 'off the open beach it shelves and breaks');
  close(chart.at(0, -30).shore, -90, chart.cell * 1.5, 'inside the quay the nearest water is its own face');
});

test('a sediment plume streaks downstream of its source and nowhere else', () => {
  const chart = chartOf({plumes: [{x: 0, z: 0, heading: 270, length: 800, width: 50, strength: 1}]}, 2400, WIND, SWELL);
  assert.ok(chart.at(-150, 0).turbid > .4, 'downstream');
  assert.ok(chart.at(-600, 0).turbid < chart.at(-150, 0).turbid, 'thinning with distance');
  assert.equal(chart.at(300, 0).turbid, 0, 'not upstream');
  assert.ok(chart.at(-300, 400).turbid < .01, 'not far to the side');
});

test('a wake is scaled by the speed and by the hull, and a stopped hull leaves none', () => {
  const g = new THREE.Group();
  assert.equal(wake(g, {L: 157, B: 17}, 0), null);
  assert.equal(g.children.length, 0);
  const made = [3, 9, 16, 33].map(knots => wake(new THREE.Group(), {L: 157, B: 17}, knots).userData.wake);
  // the transverse waves of a Kelvin wake are 2 pi U^2 / g long: 43.4 m at 16 knots
  close(made[2].kelvin, 2 * Math.PI * (16 * water.KNOT) ** 2 / 9.81, .01);
  close(made[2].kelvin, 43.4, .5);
  assert.ok(made.every((w, i) => i === 0 || (w.white > made[i - 1].white && w.length >= made[i - 1].length)), 'faster is longer');
  assert.ok(made[2].white > 2 * 157 && made[2].white < 6 * 157, 'white water for several ship lengths at 16 knots');
  // a fast attack craft at speed: a wake several times its own length
  const fac = wake(g, {L: 43, B: 12}, 30);
  assert.ok(fac.userData.wake.white > 6 * 43);
  assert.equal(fac.parent, g, 'the wake rides in the ship\'s own group');
  // the mesh is a wedge no narrower than the Kelvin arms (19.47 degrees a side) from stem to the end of the wake
  const p = fac.geometry.attributes.position, box = new THREE.Box3().setFromBufferAttribute(p), reach = box.max.x - box.min.x;
  assert.ok(box.max.x > 43 / 2 && box.min.x < -43 / 2 - 300);
  assert.ok(box.max.z >= Math.tan(19.47 * Math.PI / 180) * reach * .98);
  // a narrow hull leaves a narrow wake: the shader is given the hull it follows
  const sub = wake(new THREE.Group(), {L: 75, B: 8}, 9).userData.wake;
  assert.deepEqual([sub.L, sub.B, sub.knots], [75, 8, 9]);
});

test('the sea is a function of the watch time alone and never boils at any playback rate', () => {
  const g = laid(group => { sea(group, 3600, 0x10344f, {wind: {from: 42, speed: 9}}); }, 3600), mesh = g.children.find(o => o.name === 'sea');
  assert.equal(mesh.geometry.attributes.position.count, 4, 'one plane');
  const read = t => { g.userData.animate(t); const u = g.userData.ground.sea[0]; return JSON.stringify([u.wfShift.value, u.wfTrain.value, u.wfGust.value]); };
  const noon = read(43200);
  read(100);
  assert.equal(read(43200), noon, 'the same time gives the same sea');
  assert.notEqual(read(43260), noon, 'and it moves');
  // The fastest playback redraws about every 162 s of watch time. Between two such frames no wave train may
  // move more than a quarter of its length, or the eye sees noise instead of motion.
  const u = g.userData.ground.sea[0], phase = t => { g.userData.animate(t); return u.wfTrain.value.map(v => v.w); }, a = phase(50000), b = phase(50162);
  for (let i = 0; i < 4; i++) { const step = (b[i] - a[i] + 4 * Math.PI) % (2 * Math.PI); assert.ok(step > 0 && step < Math.PI / 2, `swell train ${i} advances ${step.toFixed(2)} rad`); }
  const shift = t => { g.userData.animate(t); return u.wfShift.value.map(v => v.x); }, s0 = shift(50000), s1 = shift(50005.4);
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(s1[i] - s0[i]) < .02, 'at the default rate the wind sea creeps');
});

test('the sensor in use and the place of the collector reach the shaders', () => {
  setMode('SAR'); assert.equal(look.sensor.value, 1);
  setMode('IR'); assert.equal(look.sensor.value, 2);
  setMode('EO'); assert.equal(look.sensor.value, 0);
  setLook(90, 30, 20000);
  close(look.toSensor.value.x, Math.cos(Math.PI / 6), 1e-6); close(look.toSensor.value.y, .5, 1e-6); close(look.toSensor.value.z, 0, 1e-6);
  assert.equal(look.slant.value, 20000);
  setLook(0, 90, 0); assert.equal(look.slant.value, 6e5, 'a look with no range is from orbit');
});

test('a colour says what the ground is when the scene does not', () => {
  const guess = (color, sar = .28) => ground.kindOf(undefined, color, sar);
  assert.equal(guess(0x6b7559), 'scrub'); assert.equal(guess(0x5f6f55), 'scrub');
  assert.equal(guess(C.sand), 'sand'); assert.equal(guess(0xcdbd95), 'sand'); assert.equal(guess(0xefe6c6), 'fill');
  assert.equal(guess(C.concrete), 'concrete'); assert.equal(guess(0x8d8e8a, .5), 'concrete'); assert.equal(guess(C.tarmac), 'tarmac');
  assert.equal(guess(0x6e6b63, .55), 'rock');
  assert.equal(ground.kindOf('grass', C.tarmac, .1), 'grass', 'a stated kind is kept');
});

test('made ground is a flat top on vertical walls; natural ground shelves from the waterline to a flat top', () => {
  const g = laid(group => {
    sea(group, 2400);
    land(group, rect(-300, -300, 300, 0), {h: 4.2, color: C.concrete});
    land(group, rect(-900, -900, 900, -200), {h: 3, color: 0x6b7559});
    land(group, rect(500, 100, 800, 136), {h: 4.6, kind: 'rock', edge: 'riprap'});
  });
  const [quay, coast, mole] = g.children.filter(o => o.name === 'land');
  // the quay: every vertex on its outline, top at exactly h, faces looking up or straight out
  const q = quay.geometry.attributes.position; let top = 0;
  for (let i = 0; i < q.count; i++) { assert.ok([0, 4.2].some(y => Math.abs(q.getY(i) - y) < 1e-6)); top = Math.max(top, q.getY(i)); assert.ok(Math.abs(Math.abs(q.getX(i)) - 300) < 1e-6 && [-300, 0].some(z => Math.abs(q.getZ(i) - z) < 1e-6)); }
  assert.equal(top, Math.fround(4.2));
  for (const n of faces(quay)) assert.ok(n.y > -1e-6, 'no face of a quay looks down');
  const south = faces(quay).filter(n => Math.abs(n.y) < 1e-6 && n.z > 1);
  assert.ok(south.length >= 2, 'its seaward face looks out to sea');
  // the coast: its top is flat at h, its waterline is the outline, and it goes below the water outside that
  const c = coast.geometry.attributes.position, box = new THREE.Box3().setFromBufferAttribute(c);
  close(box.max.y, 3, 1e-5); assert.ok(box.min.y < -.3 && box.min.y > -3);
  let atWater = 0;
  for (let i = 0; i < c.count; i++) if (Math.abs(c.getY(i)) < 1e-6 && Math.abs(c.getX(i)) > 310) { atWater++; assert.ok(Math.abs(Math.abs(c.getX(i)) - 900) < 1e-3 || Math.abs(c.getZ(i) + 900) < 1e-3 || Math.abs(c.getZ(i) + 200) < 1e-3, 'the waterline is the outline'); }
  assert.ok(atWater > 50);
  for (const n of faces(coast)) assert.ok(n.y > -1e-3, 'every face of the ground looks up');
  const where = g.userData.ground;
  assert.equal(where.heightAt(0, -100), 4.2, 'on the quay'); close(where.heightAt(-600, -500), 3, 1e-6, 'on the flat');
  assert.ok(where.heightAt(-600, -203) < 1.5 && where.heightAt(-600, -203) > 0, 'on the beach'); assert.equal(where.heightAt(0, 400), 0, 'at sea');
  // behind the quay the coast has no beach: its buried edge is not sand and not at the water
  const coastAttr = coast.geometry.attributes.coast; let sandy = 0;
  for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i)) < 250 && c.getZ(i) > -260 && coastAttr.getX(i) > .01) sandy++;
  assert.equal(sandy, 0, 'no beach inside the quay');
  // armour stone keeps within 8 m of the outline, so a crest road laid 9 m in stands on the flat top
  const m = mole.geometry.attributes.position, stone = mole.geometry.attributes.coast;
  for (let i = 0; i < m.count; i++) if (m.getY(i) < 4.6 - 1e-3 && m.getY(i) > 0) { const inset = Math.min(m.getX(i) - 500, 800 - m.getX(i), m.getZ(i) - 100, 136 - m.getZ(i)); assert.ok(inset < 8, `stone ${inset.toFixed(1)} m in`); assert.equal(stone.getY(i), 1); }
  close(where.heightAt(650, 118), 4.6, 1e-6, 'the crest of the mole');
});

test('slanted shores meeting along a flat strip keep finite unit normals after float32 upload', () => {
  const rotate = points => points.map(([u, v]) => [.871 * u + .492 * v - 493, -.492 * u + .871 * v + 1391]);
  const g = laid(group => {
    land(group, rotate(rect(-1445, -80, 1445, 112)), {kind: 'sand', h: 2.62});
    land(group, rotate(rect(-1791, -296, 1720, 32)), {kind: 'grass', h: 2.62});
  }, 7300);
  for (const shore of g.children.filter(o => o.name === 'land')) {
    const normal = shore.geometry.attributes.normal;
    for (let i = 0; i < normal.count; i++) {
      const n = new THREE.Vector3().fromBufferAttribute(normal, i);
      close(n.length(), 1, 1e-5, 'unit shore normal');
      assert.ok(n.y >= 0, 'no inverted bands at the edge of the flat top');
    }
    for (const n of faces(shore)) {
      assert.ok(n.lengthSq() > 0, 'omit collapsed strips');
      assert.ok(n.y >= 0, 'winding survives float rounding');
    }
  }
});

test('an island with relief rises into hills, and a hill laid on other ground rises from that ground', () => {
  const rnd = random('island'), outline = rounded(blob(0, 0, 500, 700, rnd, 18, .2));
  const g = laid(group => {
    sea(group, 3200);
    land(group, outline, {h: 5, kind: 'scrub', relief: 150});
    land(group, rect(1000, -400, 1600, 400), {h: 3, kind: 'scrub'});
    land(group, rounded(blob(1300, 0, 180, 220, rnd, 12, .1)), {h: 3.02, kind: 'scrub', relief: 60});
  }, 3200);
  const [isle, flat, hill] = g.children.filter(o => o.name === 'land'), where = g.userData.ground;
  const box = new THREE.Box3().setFromBufferAttribute(isle.geometry.attributes.position);
  assert.ok(box.max.y > 60 && box.max.y <= 155.1, `hills to ${box.max.y.toFixed(0)} m`);
  assert.ok(box.min.y < 0, 'the shore runs on under the water');
  for (const n of faces(isle)) assert.ok(n.y > -1e-3);
  // what is planted asks the same surface the mesh has
  const p = isle.geometry.attributes.position;
  for (let i = 0; i < p.count; i += 37) if (p.getY(i) > 0) close(where.heightAt(p.getX(i), p.getZ(i)), p.getY(i), Math.max(1.5, .04 * p.getY(i)), 'height at a vertex');
  const hillBox = new THREE.Box3().setFromBufferAttribute(hill.geometry.attributes.position);
  assert.ok(hillBox.max.y > 25 && hillBox.min.y > 2 && hillBox.min.y < 3, 'the hill starts at the top of the ground it is laid on');
  assert.equal(new THREE.Box3().setFromBufferAttribute(flat.geometry.attributes.position).max.y, 3, 'which stays flat');
  let sand = 0; for (let i = 0; i < hill.geometry.attributes.coast.count; i++) sand += hill.geometry.attributes.coast.getX(i);
  assert.equal(sand, 0, 'a hill inland has no beach');
});

test('trees stand on the ground under them, as one mesh, and keep off water, beach and paving', () => {
  const lay = () => laid(group => {
    sea(group, 2400);
    land(group, rect(-900, -900, 900, -200), {h: 3, kind: 'scrub'});
    land(group, rect(-300, -600, 300, -150), {h: 4.2, kind: 'concrete'});
    land(group, rounded(blob(0, 500, 300, 160, random('cay'), 14, .1)), {h: 2.6, kind: 'sand'});
    dress(group, random('trees'), -1000, -1000, 1000, 800, {trees: 120, huts: 0});
  });
  const g = lay(), trees = g.children.filter(o => o.name === 'trees');
  assert.equal(trees.length, 1);
  const p = trees[0].geometry.attributes.position, tone = trees[0].geometry.attributes.tone;
  assert.ok(p.count > 5000 && tone.count === p.count && trees[0].geometry.attributes.color.count === p.count);
  close(tone.getX(0), .42, 1e-6);
  let low = Infinity;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); low = Math.min(low, p.getY(i));
    assert.ok(!(Math.abs(x) < 290 && z > -590 && z < -160), 'no tree on the hardstand');
    assert.ok(z < -195 || (z > 300 && z < 700), 'no tree in the water');
  }
  assert.ok(low > 2.3, `no tree rooted below the berm: lowest ${low.toFixed(2)}`);
  // palms on the sand, broadleaf clumps on the scrub: the tallest thing on the cay is a palm crown on a thin trunk
  let onCay = 0; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 300) onCay++;
  assert.ok(onCay > 100);
  assert.deepEqual(Array.from(lay().children.find(o => o.name === 'trees').geometry.attributes.position.array.slice(0, 300)), Array.from(p.array.slice(0, 300)), 'the same seed plants the same trees');
});

test('the helpers scenes lean on keep their shapes', () => {
  const g = new THREE.Group();
  assert.deepEqual(rect(1, 2, 3, 4), [[1, 2], [3, 2], [3, 4], [1, 4]]);
  assert.equal(raised(g, 4.2).position.y, 4.2);
  assert.ok(shelf(g, 0, 0, 10, 10).isObject3D && shallows(g, 0, 0, 10, 10).isObject3D && reef(g, [[0, 0], [10, 0]], 5).isObject3D);
  assert.equal(blob(0, 0, 10, 20, random('b'), 12).length, 12);
  assert.equal(rounded(rect(0, 0, 10, 10), 4).length, 16);
  const mesh = land(g, rect(0, 0, 10, 10));
  assert.ok(mesh.isMesh && mesh.parent === g);
  // a scene that is never finished leaves nothing behind for the next one
  const next = laid(group => { sea(group, 1000); });
  assert.equal(next.userData.ground.lands.length, 0);
  assert.equal(next.userData.ground.chart.at(5, 5).depth, water.DEEP);
});

test('a lagoon shoals over its apron to the reef that rings it, and a channel cuts through the reef', () => {
  const ring = Array.from({length: 49}, (_, i) => [Math.cos(i / 48 * 5.6) * 900, Math.sin(i / 48 * 5.6) * 900]);       // a ring of reef, open on one side
  const shoals = [{path: ring, width: 160, depth: .4, reef: true}], pool = {outline: ring, depth: 14, rim: ring, apron: {depth: 5, width: 300}, reef: true};
  const chart = chartOf({shoals, lagoons: [pool]}, 2400, WIND, SWELL, {whole: true});
  assert.ok(chart.at(900, 0).depth < .6 && chart.at(0, -900).depth < .6, 'the rim is awash');
  const depths = [100, 200, 320, 600].map(d => chart.at(900 - d, 0).depth);
  assert.ok(depths.every((d, i) => i === 0 || d > depths[i - 1]) && depths[0] < 10 && depths[3] > 11 && depths[3] < 17, `the apron shelves to the floor: ${depths.map(d => d.toFixed(1))}`);
  assert.ok(chart.at(0, 0).reef > .9 && chart.at(0, 0).depth > 11 && chart.at(1300, 0).depth > 60, 'coral lagoon inside, deep water outside');
  assert.ok(chart.at(0, 0).swell < .5 && chart.at(1300, -1100).swell > .9, 'and the lagoon is out of most of the swell');
  // the same reef with a channel through its north side
  const cut = chartOf({shoals, lagoons: [pool], channels: [{path: [[0, -600], [0, -1200]], width: 120, depth: 9}]}, 2400, WIND, SWELL, {whole: true});
  assert.ok(cut.at(0, -900).depth > 8 && cut.at(0, -900).depth < 9.5, `nine metres in the channel: ${cut.at(0, -900).depth.toFixed(1)}`);
  assert.ok(cut.at(160, -886).depth < .6, 'the reef beside it stands');
  assert.equal(cut.at(0, 0).depth, chart.at(0, 0).depth, 'a channel only deepens: the lagoon floor is as it was');
  // scenes lay them with lagoon() and channel(), and a reef's run can be drawn through a few points
  const run = curved([[0, 0], [1000, 200], [2000, 0]], 50);
  assert.ok(run.length > 38 && run.length < 44 && run[0][0] === 0 && Math.abs(run.at(-1)[0] - 2000) < 1e-6 && run.every((p, i) => !i || Math.abs(Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]) - 51) < 3));
  const g = laid(group => { sea(group, 2400); reef(group, ring, 160, {depth: .4}); lagoon(group, ring, {depth: 14, rim: ring, apron: {depth: 5, width: 300}}); channel(group, [[0, -600], [0, -1200]], 120, 9); });
  assert.equal(g.userData.ground.chart.at(0, -900).depth, cut.at(0, -900).depth);
});

test('a place two scenes stand in is charted once in two sizes, and reads the same from either', () => {
  let laidOut = 0;
  const islet = place('test-islet', {sites: {NEAR: {x: 0, z: 0, extent: 1200}, FAR: {x: -6000, z: 1300, extent: 1000}}, sea: {color: 0x134058, wind: WIND, swell: SWELL}}, g => {
    laidOut++;
    const rim = curved([[-7000, 1500], [-3000, -400], [0, -300], [600, 300]], 60);
    reef(g, rim, 200, {depth: .4});
    land(g, rounded(rect(-6500, 1250, -6300, 1310)), {h: 1.4, kind: 'sand'});
  });
  const build = (site, shared, more) => laid(group => { stand(group, islet, site, {shared}); more?.(group); }, islet.sites[site].extent);
  const near = build('NEAR'), far = build('FAR'), a = near.userData.ground, b = far.userData.ground;
  assert.equal(laidOut, 1, 'the place is laid out once');
  assert.deepEqual(a.place, {name: 'test-islet', site: 'NEAR', x: 0, z: 0, shared: false});
  assert.equal(a.chart.chart.source, b.chart.chart.source, 'and charted once');
  assert.ok(a.chart.cell > 12 && a.chart.cell > 3 * a.chart.inset.boxes[0][2] / 320, `the whole of it at ${a.chart.cell.toFixed(1)} m, each site at ${(a.chart.inset.boxes[0][2] / 320).toFixed(1)} m`);
  // each chart is in its own scene's metres: the reef that passes the far site is 6 km from the near one
  assert.ok(b.chart.at(0, -275).depth < .8 && a.chart.at(-6000, 1025).depth < .8 && a.chart.at(0, -300).depth < .8);
  for (let x = -7500; x <= 1200; x += 173) for (let z = -1200; z <= 3200; z += 181) assert.deepEqual(a.chart.at(x, z), b.chart.at(x + 6000, z - 1300), `at ${x}, ${z}`);
  // closely at a site the window answers, and it is the same window from either scene
  const fine = a.chart.inset.boxes[0][2] / 320, across = Array.from({length: 12}, (_, i) => a.chart.at(40, -420 + i * fine).depth);
  assert.ok(new Set(across).size > 8, 'a sounding every few metres across the reef edge, where the whole place\'s cells would give two or three');
  // the ground comes with the place, at each scene's own offset
  assert.equal(a.lands.length, 1); assert.equal(b.lands.length, 1);
  close(a.lands[0].shape.centre[0], -6400, 5); close(b.lands[0].shape.centre[0], -400, 5);
  assert.ok(a.heightAt(-6400, 1280) > 1 && b.heightAt(-400, -20) > 1);
  // built shared, a scene has none of it: no sea, no ground, and no chart unless it puts something in the water
  const bare = build('FAR', true).userData.ground;
  assert.deepEqual([bare.lands.length, bare.sea.length, bare.chart.cols, bare.place.shared], [0, 0, 1, true]);
  assert.deepEqual(bare.wind, WIND, 'it still knows the place\'s weather');
  const busy = build('FAR', true, group => land(group, rect(-100, 200, 100, 350), {h: 2, kind: 'fill'})).userData.ground, drawn = build('FAR', false, group => land(group, rect(-100, 200, 100, 350), {h: 2, kind: 'fill'})).userData.ground;
  assert.deepEqual([busy.lands.length, busy.sea.length, busy.chart.level, busy.chart.cols], [1, 0, 1, 320]);
  assert.equal(drawn.lands.length, 2); assert.equal(drawn.chart.level, 0);
  for (let x = -600; x <= 600; x += 53) for (let z = -600; z <= 600; z += 59) assert.deepEqual(busy.chart.at(x, z), drawn.chart.at(x, z), `its own window, at ${x}, ${z}`);
  assert.ok(busy.chart.at(0, 275).shore < 0 && busy.chart.at(0, 380).surf > .8 && b.chart.at(0, 275).shore > 0, 'its own fill is in its chart and not in the place\'s');
  assert.ok(busy.chart.at(0, -275).depth < .8, 'on the place\'s own reef');
  assert.deepEqual(busy.chart.at(3000, 0), {shore: 1e3, depth: water.DEEP, wind: 1, swell: 1, surf: 0, reef: 0, turbid: 0}, 'beyond its window it says nothing: the scene that draws the place does');
});

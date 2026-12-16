import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {vehicles} from '../src/target-vehicles.js';
import {setMode} from '../src/target-core.js';

// One of each model, standing alone at the origin of its own group.
const alone = place => { const g = new THREE.Group(); place(g); g.updateMatrixWorld(true); return g; };
const meshes = g => { const out = []; g.traverse(o => { if (o.isMesh) out.push(o); }); return out; };
const triangles = g => meshes(g).reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);
const span = (g, axis) => { const b = new THREE.Box3().setFromObject(g, true); return b.max[axis] - b.min[axis]; };
const near = (value, want, share = .02) => assert.ok(Math.abs(value - want) <= want * share, `${value.toFixed(2)} is not within ${share * 100}% of ${want}`);
// Every vertex of a model with its radar and infrared tones.
function points(mesh) {
  const p = mesh.geometry.attributes.position, t = mesh.geometry.attributes.tone;
  return Array.from({length: p.count}, (_, i) => ({x: p.getX(i), y: p.getY(i), z: p.getZ(i), sar: t.getX(i), ir: t.getY(i)}));
}
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
// The share of a model's plan (in 1 m cells) under which something reaches down to the ground.
function grounded(mesh) {
  const low = new Map();
  for (const p of points(mesh)) { const key = Math.round(p.x) + ',' + Math.round(p.z); low.set(key, Math.min(low.get(key) ?? Infinity, p.y)); }
  return [...low.values()].filter(y => y < .1).length / low.size;
}

const fighter = alone(g => vehicles.fighter(g, 0, 0, 0)), decoy = alone(g => vehicles.fighter(g, 0, 0, 0, true)), flat = alone(g => vehicles.fighter(g, 0, 0, 0, true, true));
const uav = alone(g => vehicles.uav(g, 0, 0, 0));

test('the fighter measures 22 m by 15 m, as its recognition key says, and the drone 11 m by 20 m', () => {
  near(span(fighter, 'x'), 22); near(span(fighter, 'z'), 15);
  near(span(uav, 'x'), 11); near(span(uav, 'z'), 20);
  assert.ok(span(fighter, 'y') > 5.5 && span(fighter, 'y') < 6.3, 'twin fins stand about 5.9 m');
  // the drone's wing is long and straight: its tips are no further aft than a metre and a half behind its root
  const wing = points(meshes(uav)[0]).filter(p => Math.abs(p.z) > 9 && p.y < 2.2), root = points(meshes(uav)[0]).filter(p => Math.abs(p.z) > .5 && Math.abs(p.z) < 1 && p.y > 1.4 && p.y < 1.75);
  assert.ok(Math.abs(mean(wing.map(p => p.x)) - mean(root.map(p => p.x))) < 1.5);
});

test('the fighter and both parked variants carry the forward planes and swept delta of the exercise artwork', () => {
  for (const group of [fighter, decoy, flat]) {
    const vertices = points(meshes(group)[0]);
    for (const side of [-1, 1]) {
      assert.ok(vertices.some(p => p.x > 1 && p.x < 3 && p.z*side > 3.8), 'foreplane');
      assert.ok(vertices.some(p => p.x < -4 && p.z*side > 5.7), 'swept wing');
    }
  }
  const tips = points(meshes(fighter)[0]).filter(p => p.y > 5.5);
  assert.ok(tips.length && tips.every(p => Math.abs(p.z) > 3), 'outward-canted fins');
});

test('the fighter stands on its undercarriage with a gap beneath; the decoy lies on the apron all round', () => {
  const real = meshes(fighter)[0], fake = meshes(decoy)[0], burst = meshes(flat)[0];
  assert.ok(grounded(real) < .06, `only the wheels touch: ${grounded(real)}`);
  assert.ok(grounded(fake) > .9, `the decoy rests on its whole outline: ${grounded(fake)}`);
  assert.ok(grounded(burst) > .9);
  // the airframe itself is clear of the apron: nothing between the tyres' tops and the lowest skin but legs, doors and stores
  const wingLow = Math.min(...points(real).filter(p => Math.abs(p.z) > 6).map(p => p.y));
  assert.ok(wingLow > 2, `the wing is ${wingLow.toFixed(2)} m up`);
  // the same outline from overhead, within a metre; the decoy's fins are short and the collapsed one is flat
  const body = m => points(m).filter(p => p.x < 11.2 && Math.abs(p.z) < 7.7);   // leaving out the ballast bags and their lines
  const length = m => Math.max(...body(m).map(p => p.x)) - Math.min(...body(m).map(p => p.x)), width = m => Math.max(...body(m).map(p => p.z)) - Math.min(...body(m).map(p => p.z));
  near(length(fake), 22, .03); near(width(fake), 15, .04);
  assert.ok(span(decoy, 'y') < 3.2 && span(flat, 'y') < 1, 'a decoy is low and a collapsed one is nearly flat');
  assert.ok(width(burst) < width(fake) - .4, 'a collapsed decoy has lost its outline');
});

test('radar and infrared tell the aircraft from the decoy', () => {
  const real = points(meshes(fighter)[0]), fake = points(meshes(decoy)[0]);
  assert.ok(mean(real.map(p => p.sar)) > .85, 'a metal airframe is bright on radar');
  assert.ok(Math.max(...fake.map(p => p.sar)) <= .15, 'an inflatable is nearly dark on radar');
  assert.ok(Math.max(...real.map(p => p.ir)) >= .98, 'the jet pipes are hot');
  assert.ok(mean(real.filter(p => p.x < -8.4 && Math.abs(Math.abs(p.z) - 1.32) < .7 && p.y < 2.5).map(p => p.ir)) > .9, 'the nozzles are hot');
  assert.ok(Math.max(...fake.map(p => p.ir)) <= .5, 'the decoy is at ambient');
  assert.ok(mean(real.map(p => p.ir)) > mean(fake.map(p => p.ir)) + .1);
});

test('copies share one geometry, and each kind is its own', () => {
  const g = new THREE.Group();
  const a = vehicles.fighter(g, 0, 0, 0), b = vehicles.fighter(g, 100, 0, 1), c = vehicles.fighter(g, 0, 80, 0, true), d = vehicles.fighter(g, 0, 160, 0, true, true);
  assert.equal(a.geometry, b.geometry); assert.equal(a.material, b.material);
  assert.notEqual(a.geometry, c.geometry); assert.notEqual(c.geometry, d.geometry);
  assert.equal(a.geometry.userData.shared, true);
  assert.deepEqual([b.position.x, b.position.y, b.position.z, b.rotation.y], [100, 0, 0, 1]);
  const v = vehicles.vehicle(g, 5, 6, .3), w = vehicles.vehicle(g, 15, 6, .3);
  assert.equal(v.geometry, w.geometry);
  assert.ok(v.isMesh && v.castShadow, 'vehicle returns the object');
  assert.deepEqual([v.position.x, v.position.z, v.rotation.y], [5, 6, .3]);
  const bus = vehicles.bus(g, 0, 0, .12);
  assert.ok(bus.isMesh && bus.rotation.y === .12, 'bus returns the object');
});

test('every model is one draw call and holds its triangle budget', () => {
  const budgets = {
    fighter: [fighter, 6000], decoy: [decoy, 6000], collapsed: [flat, 6000], uav: [uav, 6000],
    vehicle: [alone(g => vehicles.vehicle(g, 0, 0, 0)), 800], bus: [alone(g => vehicles.bus(g, 0, 0, 0)), 1500], truck: [alone(g => vehicles.truck(g, 0, 0, 0)), 1500],
    van: [alone(g => vehicles.van(g, 0, 0, 0)), 1500], bowser: [alone(g => vehicles.bowser(g, 0, 0, 0)), 1500], trolley: [alone(g => vehicles.trolley(g, 0, 0)), 600],
    tel: [alone(g => vehicles.tel(g, 0, 0, 0)), 6000], crane: [alone(g => vehicles.mobileCrane(g, 0, 0, 30)), 3000], crowd: [alone(g => vehicles.crowd(g, 0, 0, 70, 34)), 4000],
  };
  for (const [name, [g, limit]] of Object.entries(budgets)) {
    assert.equal(meshes(g).length, 1, `${name} is one mesh`);
    assert.ok(triangles(g) <= limit, `${name}: ${triangles(g)} triangles, budget ${limit}`);
    assert.ok(triangles(g) > 100, `${name} is more than a box`);
  }
  const radar = alone(g => vehicles.radar(g, 0, 0, 0));
  assert.equal(meshes(radar).length, 2, 'a radar is its site and its turning antenna');
  assert.ok(triangles(radar) <= 6000);
  const mines = alone(g => vehicles.mines(g, 0, 0, 6, 34));
  assert.equal(meshes(mines).length, 1); assert.ok(triangles(mines) < 40000);
});

test('ground vehicles are the sizes the scenes space them for', () => {
  const size = place => { const g = alone(place); return [span(g, 'x'), span(g, 'z'), span(g, 'y')]; };
  const [vl, vw, vh] = size(g => vehicles.vehicle(g, 0, 0, 0)); near(vl, 7, .03); assert.ok(vw < 3.1 && vh > 2.2 && vh < 3);
  const [bl, bw] = size(g => vehicles.bus(g, 0, 0, 0)); near(bl, 12, .03); assert.ok(bw < 2.7);
  const [tl, tw] = size(g => vehicles.truck(g, 0, 0, 0)); near(tl, 9, .04); assert.ok(tw < 2.7);
  // a heading turns the model about the vertical: at a quarter turn its length lies north-south
  const turned = alone(g => vehicles.truck(g, 0, 0, Math.PI / 2)); near(span(turned, 'z'), tl, .001);
  // a reload vehicle is the same lorry carrying spare canisters in place of its tilt
  const [rl, rw, rh] = size(g => vehicles.truck(g, 0, 0, 0, undefined, 'canisters')); near(rl, tl, .01); assert.ok(rw < 2.7 && rh < 3.6);
  assert.notEqual(vehicles.truck(new THREE.Group(), 0, 0, 0).geometry, vehicles.truck(new THREE.Group(), 0, 0, 0, undefined, 'canisters').geometry);
  // buses come in three liveries chosen by where they stand, as before
  const g = new THREE.Group(), colours = new Set([0, 1, 2].map(i => vehicles.bus(g, i, 0, 0).geometry));
  assert.equal(colours.size, 3);
});

test('the air-search radar: a 12 m shelter, a 10 m array that turns about its own axis', () => {
  const g = new THREE.Group();
  vehicles.radar(g, -150, -120, 0); vehicles.radar(g, 130, -110, 1.3);
  const heads = []; g.traverse(o => { if (o.userData.spin) heads.push(o); });
  assert.equal(heads.length, 2);
  const [a, b] = heads, box = new THREE.Box3().setFromBufferAttribute(a.geometry.attributes.position);
  near(box.max.x - box.min.x, 10, .005);
  assert.ok(Math.abs(box.max.x + box.min.x) < .02, 'the array is centred on its axis');
  assert.ok(box.max.z - box.min.z < 3.2, 'the array is flat');
  assert.ok(box.max.y - box.min.y > 6, 'and tall');
  // the watch clock turns it exactly as target-scenes.js does, and the two antennas keep their phase apart
  const facing = (head, t) => { head.rotation.y = t * head.userData.spin; g.updateMatrixWorld(true); return new THREE.Vector3(0, 0, 1).transformDirection(head.matrixWorld); };
  const centre = head => head.getWorldPosition(new THREE.Vector3());
  assert.ok(facing(a, 0).angleTo(facing(a, 2)) > 1, 'it turns with the clock');
  assert.ok(Math.abs(facing(a, 5).angleTo(facing(b, 5)) - 1.3) < 1e-6, 'phase offsets the second antenna');
  assert.deepEqual([centre(a).x, centre(a).z], [-150, -120], 'about its own vertical axis');
  assert.equal(facing(a, 3).y.toFixed(6), '0.000000');
  // the shelter: the vehicle under the antenna is 12 m long; the hut and trench lie beyond it on the pad
  const site = meshes(g).find(m => !m.userData.spin), vehicle = points(site).filter(p => Math.abs(p.z) < 1.5 && p.x < 7 && p.y > .6);
  near(Math.max(...vehicle.map(p => p.x)) - Math.min(...vehicle.map(p => p.x)), 12);
  const hut = points(site).filter(p => p.x > 18 && p.x < 26);
  assert.ok(Math.max(...hut.map(p => p.ir)) >= .95, 'the generator hut is running: its exhaust is hot');
  assert.ok(Math.max(...points(site).map(p => p.x)) < 31 && Math.max(...points(site).map(p => p.z)) < 31, 'everything stays on a 62 m pad');
});

test('the launcher: a 12 m wheeled vehicle with its canister pack raised at the rear', () => {
  const g = alone(g2 => vehicles.tel(g2, 0, 0, 0)), p = points(meshes(g)[0]);
  near(span(g, 'x'), 12); assert.ok(span(g, 'z') < 4);
  const rear = Math.max(...p.filter(q => q.x < 1).map(q => q.y)), front = Math.max(...p.filter(q => q.x > 4).map(q => q.y));
  assert.ok(rear > front + 1.5, `the pack stands ${rear.toFixed(1)} m, well above the cab at ${front.toFixed(1)} m`);
  // not to be mistaken for the radar close up: nothing on it is anywhere near 10 m wide
  assert.ok(span(g, 'z') < 5);
  assert.ok(mean(p.map(q => q.sar)) > .85);
});

test('mines lie across rail cradles: 2 m cylinders, 2.6 m apart, rows 5 m apart', () => {
  const one = alone(g => vehicles.mines(g, 0, 0, 1, 8)), p = points(meshes(one)[0]), mine = p.filter(q => q.y > .75);
  near(Math.max(...mine.map(q => q.z)) - Math.min(...mine.map(q => q.z)), 2, .01);
  near(Math.max(...mine.map(q => q.y)) - .55, 1.1 + .05, .06);
  near(span(one, 'x'), 8 * 2.6, .03);
  const six = alone(g => vehicles.mines(g, 0, 0, 6, 34));
  near(span(six, 'z'), 25 + 2, .02); near(span(six, 'x'), 34 * 2.6, .01);
});

test('people are faint on radar and warm in infrared, one mesh a crowd', () => {
  const g = alone(g2 => vehicles.crowd(g2, 0, 0, 70, 34)), p = points(meshes(g)[0]), people = p.filter(q => q.ir > .7);
  assert.ok(people.length > p.length * .9);
  assert.ok(Math.max(...p.map(q => q.sar)) < .21);
  assert.ok(span(g, 'y') < 1.9 && span(g, 'y') > 1.6);
  const reach = Math.max(...p.map(q => Math.hypot(q.x, q.z)));
  assert.ok(reach > 20 && reach < 34 * 1.2, `the crowd spreads ${reach.toFixed(0)} m`);
});

test('nets, tarpaulins and covers hide from a camera and not from radar; smoke is thin in infrared', () => {
  const g = new THREE.Group();
  vehicles.net(g, 0, 0, 262, 60); vehicles.net(g, 0, 300, 520, 150); vehicles.tarp(g, 0, 0, 50, 44); vehicles.cover(g, 0, 0, 138, 14, Math.PI / 2); vehicles.smoke(g, 0, 0, 300, 14);
  const all = meshes(g), shown = mode => { setMode(mode); return all.filter(m => m.material.visible).length; };
  assert.equal(shown('SAR'), 0, 'radar sees through all of them');
  assert.equal(shown('EO'), 5, 'two nets, a tarpaulin, a cover and the smoke');
  assert.equal(shown('IR'), 5);
  setMode('EO');
  const smoke = all.filter(m => m.geometry.attributes.puff), eo = smoke.find(m => m.material.visible), ir = smoke.find(m => !m.material.visible);
  assert.ok(eo.material.opacity > .7 && ir.material.opacity < .3, 'smoke is opaque to a camera and thin to a thermal imager');
  assert.equal(eo.geometry, ir.geometry);
  // a ship's net hangs from the mastheads and reaches the water all round; a wide one stands low on poles
  const heights = (l, w) => { const net = all.find(m => !m.geometry.attributes.puff && Math.abs(span(m, 'x') - l) < 1 && Math.abs(span(m, 'z') - w) < 1), y = net.geometry.attributes.position; return [Math.min(...y.array.filter((_, i) => i % 3 === 1)), Math.max(...y.array.filter((_, i) => i % 3 === 1))]; };
  const [low, high] = heights(262, 60); assert.ok(low < .5 && high > 33 && high < 38);
  assert.ok(heights(520, 150)[1] < 14);
  const cover = all.find(m => m.rotation.y === Math.PI / 2 && m.geometry.attributes.color);
  near(new THREE.Box3().setFromBufferAttribute(cover.geometry.attributes.position).max.x * 2, 138, .01);
});

test('nothing in a model is left to chance: a second build of every model is the same, vertex for vertex', async () => {
  const again = (await import('../src/target-vehicles.js?again')).vehicles;
  const build = v => { const g = new THREE.Group();
    v.fighter(g, 0, 0, 0); v.fighter(g, 0, 0, 0, true, true); v.uav(g, 0, 0, 0); v.crowd(g, 0, 0, 23, 12); v.smoke(g, 0, 0, 77, 3); v.net(g, 0, 0, 40, 30); v.tarp(g, 0, 0, 20, 12); v.mobileCrane(g, 0, 0, 45);
    v.truck(g, 0, 0, 0, 0x8a8f8a); v.trolley(g, 3, 4); v.van(g, 0, 0, 0); v.bowser(g, 0, 0, 0); v.cover(g, 0, 0, 60, 12); v.radar(g, 0, 0, .4); v.tel(g, 0, 0, 0); v.mines(g, 0, 0, 2, 5); v.vehicle(g, 0, 0, 0); v.bus(g, 0, 0, 0);
    return meshes(g); };
  const first = build(vehicles), second = build(again);
  assert.equal(first.length, second.length);
  first.forEach((m, i) => {
    assert.notEqual(m.geometry, second[i].geometry, 'a separate build');
    assert.deepEqual(m.geometry.attributes.position.array, second[i].geometry.attributes.position.array);
    if (m.geometry.attributes.color) assert.deepEqual(m.geometry.attributes.color.array, second[i].geometry.attributes.color.array);
  });
  assert.deepEqual(Object.keys(vehicles).sort(), ['bowser', 'bus', 'cover', 'crowd', 'fighter', 'mines', 'mobileCrane', 'net', 'radar', 'smoke', 'tarp', 'tel', 'trolley', 'truck', 'uav', 'van', 'vehicle']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ship, shipModel, buildShip, SHIP_KINDS} from '../src/target-ships.js';
import {paintMaterial, tone} from '../src/target-core.js';
import {yard} from '../src/target-shipyard.js';
import {TARGETS} from '../src/target-data.js';

// What the recognition keys in target-data.js say each kind measures: [length range, beam (null where the key gives none)].
const KEYS = {
  lhd: [[230, 250], null], roro: [[170, 200], null], hospital: [[175, 185], null], minelayer: [[100, 130], null], auxiliary: [[110, 130], null],
  destroyer: [[157, 157], 17], frigate: [[134, 134], 16], cruiser: [[180, 180], 20], cable: [[140, 140], null], tug: [[20, 40], null], tender: [[150, 150], null],
  submarine: [[75, 75], 8], ssbn: [[135, 135], null], ssn: [[110, 110], null], trawler: [[50, 50], null], fishing: [[20, 40], null], missileboat: [[43, 43], 12], fac: [[43, 43], null],
  bulk: [[190, 225], 32], tanker: [[180, 180], null], replenishment: [[178, 178], null], dredger: [[110, 130], 22], cranebarge: [[80, 80], 28], survey: [[60, 90], null],
  heavylift: [[170, 170], 40], barge: [[40, 80], null], workboat: [[18, 18], null],
};
const BUDGET = kind => kind === 'workboat' ? 2500 : kind === 'trawler' || kind === 'fishing' ? 4000 : 14000;
const bounds = g => new THREE.Box3().setFromBufferAttribute(g.attributes.position);
const within = (value, target, share = .02) => Math.abs(value - target) <= target * share;

test('every kind of vessel builds as one mesh on the shared paint, with the size its recognition key gives', () => {
  assert.deepEqual([...SHIP_KINDS].sort(), Object.keys(KEYS).sort());
  for (const kind of SHIP_KINDS) {
    const s = ship(kind, 10, -20, 90), {L, B} = s.userData, [[lo, hi], beam] = KEYS[kind];
    assert.deepEqual(Object.keys(s.userData).sort(), ['B', 'L', 'heading', 'kind', 'x', 'z'], kind);
    assert.equal(s.children.length, 1, `${kind} is one draw call`);
    assert.equal(s.children[0].material, paintMaterial());
    assert.ok(L >= lo && L <= hi, `${kind} is ${L} m, the key says ${lo} to ${hi}`);
    if (beam) assert.equal(B, beam, `${kind} beam`);
    // the picture measures what the userData says: bow at +L/2, stern at -L/2, the sides at +-B/2, to 2 percent
    const b = bounds(s.children[0].geometry);
    assert.ok(within(b.max.x - b.min.x, L), `${kind} measures ${(b.max.x - b.min.x).toFixed(1)} m long, not ${L}`);
    assert.ok(within(b.max.z - b.min.z, B), `${kind} measures ${(b.max.z - b.min.z).toFixed(1)} m in the beam, not ${B}`);
    assert.ok(Math.abs(b.max.x - L / 2) <= L * .02 && Math.abs(b.min.x + L / 2) <= L * .02, `${kind} lies bow at +L/2, stern at -L/2`);
    assert.ok(Math.abs(b.max.z + b.min.z) <= B * .04, `${kind} lies on its centreline`);
    assert.ok(b.min.y < 0 && b.min.y >= -4 && b.max.y > 1, `${kind} floats at y = 0`);     // the deepest thing is a dredger's spud
    assert.deepEqual([s.position.x, s.position.y, s.position.z], [10, 0, -20]);
  }
});

test('the lengths the worksheet turns on are the keys\' own words', () => {
  const key = (target, name) => TARGETS[target].keys.find(k => k[0] === name)[1];
  const says = (text, n) => assert.ok(text.includes(String(n)), `"${text}" should give ${n}`);
  says(key('COMBATANTS', 'Destroyer'), shipModel('destroyer').L); says(key('COMBATANTS', 'Destroyer'), shipModel('destroyer').B);
  says(key('SAG', 'Cruiser'), shipModel('cruiser').L); says(key('SAG', 'Frigate'), shipModel('frigate').L); says(key('SAG', 'Replenishment ship'), shipModel('replenishment').L);
  says(key('SUBS', 'Ballistic-missile submarine'), shipModel('ssbn').L); says(key('SUBS', 'Nuclear attack submarine'), shipModel('ssn').L);
  says(key('COMBATANTS', 'Diesel submarine, surfaced'), shipModel('submarine').L); says(key('COMBATANTS', 'Submarine tender'), shipModel('tender').L);
  says(key('MILITIA', 'Militia trawler'), shipModel('trawler').L); says(key('MILITIA', 'Missile boat'), shipModel('missileboat').L);
  says(key('BARRIER', 'Minelaying craft'), shipModel('workboat', {spheres: true}).L); says(key('DREDGE', 'Heavy-lift ship'), shipModel('heavylift').L);
  for (const L of [190, 200, 210, 225]) { const b = bounds(shipModel('bulk', {L}).geometry); assert.equal(shipModel('bulk', {L}).L, L); assert.ok(within(b.max.x - b.min.x, L)); }
  for (const size of [0, 1, 2]) { const {L} = shipModel('fishing', {size}); assert.ok(L >= 20 && L <= 40); }
  assert.equal(new Set([0, 1, 2].map(size => shipModel('fishing', {size}).L)).size, 3, 'fishing boats come in three sizes');
});

test('every vessel stays inside its triangle budget', () => {
  const variants = {destroyer: [{helicopter: true}, {big: true}], cruiser: [{helicopter: true}], frigate: [{helicopter: true}], lhd: [{awning: 14.4}], trawler: [{cargo: true}], workboat: [{spheres: true}],
    heavylift: [{cargo: true}], bulk: [{L: 225}], ssbn: [{dock: true}], ssn: [{dock: true}], submarine: [{dock: true}], fishing: [{size: 1, tint: 3}, {size: 2, tint: 7}]};
  for (const kind of SHIP_KINDS) for (const options of [{}, ...(variants[kind] || [])]) {
    const n = shipModel(kind, options).geometry.attributes.position.count / 3;
    assert.ok(n <= BUDGET(kind), `${kind} ${JSON.stringify(options)} is ${n} triangles`);
    assert.ok(n >= 400, `${kind} is a model, not a box (${n} triangles)`);
  }
});

test('building is deterministic and copies share one geometry', () => {
  for (const kind of SHIP_KINDS) {
    const a = buildShip(kind).geometry, b = buildShip(kind).geometry;
    assert.deepEqual(a.attributes.position.array, b.attributes.position.array, kind);
    assert.deepEqual(a.attributes.color.array, b.attributes.color.array, kind);
    assert.equal(ship(kind, 0, 0, 0).children[0].geometry, ship(kind, 50, 9, 200, {speed: 0}).children[0].geometry, `${kind} copies share geometry`);
    assert.equal(shipModel(kind).geometry.userData.shared, true);
  }
  const of = (kind, o) => ship(kind, 0, 0, 0, o).children[0].geometry;
  // forty trawlers in three tints are three geometries; fifteen tints and three sizes of fishing boat are forty-five at most
  assert.equal(new Set(Array.from({length: 40}, (_, i) => of('trawler', {tint: i}))).size, 3);
  assert.equal(of('trawler', {tint: 4}), of('trawler', {tint: 1}));
  assert.notEqual(of('trawler', {tint: 1, cargo: true}), of('trawler', {tint: 1}));
  assert.equal(new Set(Array.from({length: 45}, (_, i) => of('fishing', {tint: i, size: i}))).size, 15);
  assert.equal(of('fishing', {tint: 2, size: 2}), of('fishing', {tint: 17, size: 5}));
});

test('options add what they name and leave the hull\'s measure alone', () => {
  const tris = (kind, o) => shipModel(kind, o).geometry.attributes.position.count / 3;
  assert.ok(tris('destroyer', {helicopter: true}) > tris('destroyer'));
  assert.ok(tris('cruiser', {helicopter: true}) > tris('cruiser'));
  assert.ok(tris('destroyer', {big: true}) > tris('destroyer'));
  assert.ok(tris('trawler', {cargo: true}) !== tris('trawler'));
  assert.ok(tris('workboat', {spheres: true}) > tris('workboat') + 300, 'six mines on a rack');
  assert.ok(tris('heavylift', {cargo: true}) !== tris('heavylift'));
  // an awning stands over the deck at the height asked, or on the deck if that is higher
  const plain = bounds(shipModel('lhd').geometry), rigged = shipModel('lhd', {awning: 14.4});
  assert.ok(tris('lhd', {awning: 14.4}) > tris('lhd'));
  assert.ok(within(bounds(rigged.geometry).max.x - bounds(rigged.geometry).min.x, 237) && bounds(rigged.geometry).max.y === plain.max.y);
  for (const [kind, o] of [['destroyer', {helicopter: true}], ['trawler', {cargo: true}], ['workboat', {spheres: true}], ['heavylift', {cargo: true}]]) {
    const a = bounds(shipModel(kind).geometry), b = bounds(shipModel(kind, o).geometry);
    assert.ok(Math.abs(a.max.x - b.max.x) < .01 && Math.abs(a.min.x - b.min.x) < .01 && Math.abs(a.max.z - b.max.z) < .01, `${kind} keeps its outline`);
  }
});

test('a submarine afloat shows only its back; docked, the whole round hull down to the keel', () => {
  for (const [kind, L, B, fb] of [['ssbn', 135, 12.5, 3.6], ['ssn', 110, 11, 3.2], ['submarine', 75, 8, 2.1]]) {
    const wet = bounds(shipModel(kind).geometry), dry = bounds(shipModel(kind, {dock: true}).geometry);
    assert.ok(wet.min.y > -2, `${kind} afloat draws nothing deep under the water`);
    // the scene seats the docked hull by its bounding box: the lowest point is the keel, a hull's depth under the back
    assert.ok(Math.abs(dry.min.y - (fb - B)) < .05, `${kind} docked: the lowest point is the keel, ${dry.min.y.toFixed(2)}`);
    assert.ok(Math.abs(dry.max.y - wet.max.y) < .01, `${kind} keeps its waterline at the origin when docked`);
    assert.ok(within(dry.max.z - dry.min.z, B) && within(dry.max.x - dry.min.x, L, .03));
    // the keel runs along the middle of the hull, not at a fin or the screw
    const p = shipModel(kind, {dock: true}).geometry.attributes.position; let low = 0;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < dry.min.y + .02) low = Math.max(low, Math.abs(p.getX(i)));
    assert.ok(low < L * .42, `${kind}: the lowest points lie along the parallel body, not at the tail`);
  }
  // docked is the scene's word: the hull is lifted as built and stays one mesh with no wake, even if a speed is given
  const docked = ship('ssbn', -330, -250, 0, {dock: true, speed: 9});
  assert.equal(docked.children.length, 1);
  assert.equal(docked.children[0].geometry, shipModel('ssbn', {dock: true}).geometry);
  assert.notEqual(docked.children[0].geometry, shipModel('ssbn').geometry);
  // an option a kind does not know changes nothing
  assert.equal(ship('destroyer', 0, 0, 0, {dock: true}).children[0].geometry, shipModel('destroyer').geometry);
  assert.equal(ship('tug', 0, 0, 0, {nonsense: 3}).children[0].geometry, shipModel('tug').geometry);
  // the ballistic-missile boat has a raised missile deck abaft the sail, the attack boat has not
  const high = (kind, x0, x1) => { const p = shipModel(kind).geometry.attributes.position; let y = -9; for (let i = 0; i < p.count; i++) if (p.getX(i) > x0 && p.getX(i) < x1) y = Math.max(y, p.getY(i)); return y; };
  assert.ok(high('ssbn', -15, 10) > high('ssbn', 40, 55) + 1.5);
  assert.ok(Math.abs(high('ssn', -15, 5) - high('ssn', 36, 44)) < .6);
});

test('the three tones say what each thing is made of', () => {
  const tones = (kind, o) => { const t = shipModel(kind, o).geometry.attributes.tone, sar = [], ir = []; for (let i = 0; i < t.count; i++) { sar.push(t.getX(i)); ir.push(t.getY(i)); } return {sar, ir}; };
  const max = a => a.reduce((m, v) => Math.max(m, v), -1), mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  for (const kind of SHIP_KINDS) {
    const g = shipModel(kind).geometry;
    assert.equal(g.attributes.tone.count, g.attributes.position.count, kind);
    assert.equal(g.attributes.color.count, g.attributes.position.count, kind);
  }
  // funnels and uptakes are the hot parts of a ship; a barge has none
  for (const kind of ['destroyer', 'frigate', 'cruiser', 'lhd', 'roro', 'hospital', 'bulk', 'tanker', 'replenishment', 'tender', 'minelayer', 'auxiliary', 'cable', 'tug', 'trawler', 'survey', 'dredger', 'heavylift', 'fac'])
    assert.ok(max(tones(kind).ir) >= .95, `${kind} has a hot funnel`);
  for (const kind of ['barge', 'ssbn', 'ssn', 'submarine']) assert.ok(max(tones(kind).ir) < .7, `${kind} has nothing hot`);
  // steel is bright on radar, wood faint, a submarine's tiled hull a weak return
  assert.ok(max(tones('fishing').sar) <= .5);
  assert.ok(mean(tones('trawler').sar) > mean(tones('fishing').sar) + .3);
  assert.ok(mean(tones('ssbn').sar) < .3 && mean(tones('submarine').sar) < .3);
  assert.ok(mean(tones('destroyer').sar) > .6);
});

test('window panes follow the tapered wheelhouse on both sides and at the front', () => {
  const m = yard(), glass = tone(0x122131, .4, .3);
  m.house(-5, 5, 4, 0, 4, tone(0xabb5bb, .9, .6), {s: 1, f: 2, z: 3, glazing: {glass, sill: 2, h: 1}});
  const {position: p, normal: n, tone: t, color: c} = m.geometry().attributes;
  const faces = new Set(), colors = new Set();
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(t.getX(i) - glass.sar) > .001) continue;
    const y = p.getY(i), side = Math.round(n.getZ(i));
    const offset = side ? side * (p.getZ(i) - 3) - (4 - y / 4) : p.getX(i) - (5 - y / 2);
    assert.ok(y >= 2 && y <= 3 && Math.abs(offset - .05) < .001);
    faces.add(side); colors.add(c.getZ(i));
  }
  assert.equal(faces.size, 3);
  assert.equal(colors.size, 2, 'dark panes with a band of reflected sky');
});

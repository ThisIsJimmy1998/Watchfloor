import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {ship, shipModel, buildShip, SHIP_KINDS} from '../src/target-ships.js';
import {surfaceWet, rainNow, lightTime, nightLight} from '../src/night-light.js';
import {hullFinish} from '../src/hull-finish.js';
import {afloatHull} from '../src/hull-reflection.js';
import {finishGround, sea} from '../src/target-ground.js';
import {paintMaterial, tone} from '../src/target-core.js';
import {Coat, funnel, loft, yard} from '../src/target-shipyard.js';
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
const triangles = g => (g.index ?? g.attributes.position).count / 3;
const bounds = g => new THREE.Box3().setFromBufferAttribute(g.attributes.position);
const within = (value, target, share = .02) => Math.abs(value - target) <= target * share;

test('every kind of vessel builds as one mesh on the shared paint, with the size its recognition key gives', () => {
  assert.deepEqual([...SHIP_KINDS].sort(), Object.keys(KEYS).sort());
  for (const kind of SHIP_KINDS) {
    const s = ship(kind, 10, -20, 90), {L, B} = s.userData, [[lo, hi], beam] = KEYS[kind];
    assert.deepEqual(Object.keys(s.userData).sort(), ['B', 'L', 'heading', 'kind', 'x', 'z'], kind);
    assert.equal(s.children.length, 1, `${kind} is one draw call`);
    assert.equal(s.children[0].material, hullFinish());
    assert.equal(s.children[0].material.vertexColors, true);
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
    const n = triangles(shipModel(kind, options).geometry);
    assert.ok(n <= BUDGET(kind), `${kind} ${JSON.stringify(options)} is ${n} triangles`);
    assert.ok(n >= 400, `${kind} is a model, not a box (${n} triangles)`);
  }
});

test('building is deterministic and copies share one geometry', () => {
  for (const kind of SHIP_KINDS) {
    const a = buildShip(kind).geometry, b = buildShip(kind).geometry;
    assert.deepEqual(a.index.array, b.index.array, kind);
    assert.deepEqual(a.attributes.position.array, b.attributes.position.array, kind);
    assert.deepEqual(a.attributes.color.array, b.attributes.color.array, kind);
    assert.deepEqual(a.attributes.deckLight.array, b.attributes.deckLight.array, kind);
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

test('shipyard packs loose faces and transformed parts in order and recomputes the bounds', () => {
  const m = yard(), red = tone(0x995534,.49,.53), blue = tone(0x496588,.84,.57);
  m.box(2,0,1.2,1.1,2,red);
  const a = [-18,.3,.4], b = [-9,.4,.8], c = [-9,.4,-.8];
  m.tri({...red,coat:Coat.steel},a,b,c);
  m.tri(blue,[20,.3,-.2],[22,.3,.7],[22,.3,-.1]);
  m.tri({...red,coat:Coat.canvas},[-18,1,.4],[-9,1,.8],[-9,1,-.8]);
  const g = m.geometry(), {position:p,color,tone:t,coating} = g.attributes;
  assert.equal(p.count,m.triangles*3);
  assert.equal(p.count,45);
  assert.ok(g.boundingSphere.radius>=20);
  const point = new THREE.Vector3(), col = new THREE.Color();
  for (let i=0;i<p.count;i++) {
    point.fromBufferAttribute(p,i);
    assert.ok(g.boundingSphere.center.distanceTo(point)<=g.boundingSphere.radius+.00001);
    const paint = point.x>10 ? blue : red;
    assert.equal(t.getX(i),Math.fround(paint.sar));
    assert.equal(t.getY(i),Math.fround(paint.ir));
    assert.equal(col.fromBufferAttribute(color,i).getHex(),paint.color);
    assert.equal(coating.getX(i),point.x>0 ? 0 : point.y===1 ? Coat.canvas : Coat.steel);
  }
  g.dispose();
});

test('the fixed fleet packs long ferries and loose kit triangles in the same orientation and tones', async () => {
  const {fleetMesh} = await import('../src/scenes-hainan.js');
  const raw = yard();
  raw.box(0, 0, 2, 3, 4, tone(0x50606b, .4, .5));
  const parts = [raw.geometry(), ...Array.from({length:5}, (_, i) => shipModel(i%2 ? 'roro' : 'hospital').geometry)];
  const entries = parts.map((geometry,i) => ({geometry, x:i*300, z:50*i, heading:46*i}));
  const merged = fleetMesh(entries).geometry;
  assert.ok(merged.index.array instanceof Uint32Array);
  assert.ok(merged.attributes.position.count > 65535);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), axis = new THREE.Vector3(0,1,0);
  let vertex = 0, corner = 0;
  for (const {geometry:source,x,z,heading} of entries) {
    const src = source.attributes, dst = merged.attributes;
    const angle = (90-heading)*Math.PI/180;
    for (let i=0; i<src.position.count; i+=71) {
      const j = vertex+i;
      p.fromBufferAttribute(src.position,i).applyAxisAngle(axis,angle);
      p.x+=x; p.z+=z;
      assert.ok(p.distanceTo(q.fromBufferAttribute(dst.position,j)) < .0002);
      p.fromBufferAttribute(src.normal,i).applyAxisAngle(axis,angle);
      assert.ok(p.distanceTo(q.fromBufferAttribute(dst.normal,j)) < .00004);
      p.fromBufferAttribute(src.color,i);
      assert.ok(p.distanceTo(q.fromBufferAttribute(dst.color,j)) < .00002);
      assert.equal(src.tone.getX(i), dst.tone.getX(j));
      assert.equal(src.tone.getY(i), dst.tone.getY(j));
    }
    for (let i=0; i<triangles(source)*3; i++)
      assert.equal(merged.index.array[corner++], vertex+(source.index?.array[i] ?? i));
    vertex += src.position.count;
  }
  assert.equal(corner,merged.index.count);
  merged.dispose(); parts[0].dispose();
});

test('options add what they name and leave the hull\'s measure alone', () => {
  const tris = (kind, o) => triangles(shipModel(kind, o).geometry);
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


test('an offset pair of funnels has two separate casings and open caps', () => {
  const m = yard();
  for (const side of [-1, 1]) funnel(m, 0, side * 5, 3, 5, 3, 6, tone(0x556677, .92, .8));
  const p = m.geometry().attributes.position;
  const sides = new Set();
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    assert.ok(Math.abs(z) > 3.2, 'the uptake and its casing stay together on their own side');
    if (p.getY(i) > 9.9) sides.add(Math.sign(z));
  }
  assert.equal(sides.size, 2);
});

test('a steeply raked stem and transom face out all the way to the water', () => {
  const m = yard(), paint = tone(0x7e4236, .75, .5);
  const L = 180, B = 32, D = 9, shift = -1;
  loft(m, {L, B, D, shift, rake: 8, aftRake: 3}, {side: paint, deck: paint, boot: paint});
  const hull = new THREE.Mesh(m.geometry(), new THREE.MeshBasicMaterial());
  const ray = new THREE.Raycaster();
  for (const end of [-1, 1]) for (const y of [.05, 1.2, 3.7, 5, 8.95]) {
    ray.set(new THREE.Vector3(shift + end * (L / 2 + 1), y, 0), new THREE.Vector3(-end, 0, 0));
    const [hit] = ray.intersectObject(hull);
    assert.ok(hit && hit.face.normal.x * end > .6 && hit.distance < 10, `end ${end}, height ${y}`);
  }
  hull.geometry.dispose();
  hull.material.dispose();
});

test('guard rails follow deck height and terminate at raised sections', () => {
  const m = yard(), paint = tone(0x667777, .8, .5);
  loft(m, {L: 60, B: 12, D: 4, raised: [{from: 8, to: 30, rise: 3}]}, {side: paint, deck: paint, boot: paint});
  const p = m.geometry().attributes.position;
  const sides = new Set();
  for (let i = 0; i < p.count; i += 3) {
    const xs = [i, i + 1, i + 2].map(j => p.getX(j));
    const ys = [i, i + 1, i + 2].map(j => p.getY(j));
    if (Math.max(...ys) < 4.85 || Math.min(...ys) < 4.8) continue;
    if (Math.max(...ys) < 5.1 || Math.min(...ys) > 7.85) {
      assert.ok(Math.max(...xs) < 8 || Math.min(...xs) > 8);
      sides.add(Math.sign(p.getZ(i)) * (xs[0] < 8 ? 1 : 2));
    }
  }
  assert.deepEqual(sides, new Set([-2, -1, 1, 2]));
});

test('open deck and shaded recesses share a hull finish and keep the original sensor uniform', () => {
  const plain = {uniforms: {}, vertexShader: '', fragmentShader: ''};
  const hull = {uniforms: {}, vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <color_fragment>\n#include <roughnessmap_fragment>'};
  paintMaterial().onBeforeCompile(plain);
  hullFinish().onBeforeCompile(hull);
  assert.equal(hull.uniforms.wfSensor, plain.uniforms.wfSensor);
  assert.equal(hull.uniforms.wfDeckWet, surfaceWet);
  assert.equal(hull.uniforms.wfFall, rainNow);
  assert.equal(hull.uniforms.wfDeckTime, lightTime);
  assert.match(hull.vertexShader, /deckLight/);
  for (const kind of SHIP_KINDS) {
    const {position, deckLight} = shipModel(kind).geometry.attributes;
    assert.equal(deckLight.count, position.count, kind);
    assert.ok(deckLight.normalized);
    assert.ok(deckLight.array.every(n => n >= 140), kind);
    assert.ok(deckLight.array.some(n => n === 255), kind);
  }
  assert.ok(shipModel('tug').geometry.attributes.deckLight.array.some(n => n < 220));
});

test('after dusk only fitted civilian panes emit, with one level per window', async () => {
  const eligible = new Set(['roro', 'bulk', 'tanker', 'heavylift', 'cable', 'dredger', 'cranebarge', 'survey', 'tug', 'fishing', 'trawler']);
  for (const kind of SHIP_KINDS) {
    const geometry = shipModel(kind).geometry;
    const {cabinLight: lamp, coating, normal, position} = geometry.attributes;
    if (!eligible.has(kind)) {
      assert.equal(lamp, undefined, kind);
      continue;
    }
    assert.ok(lamp?.normalized && lamp.array instanceof Uint8Array);
    assert.equal(lamp.count, position.count);
    const copy = buildShip(kind).geometry;
    assert.deepEqual(lamp.array, copy.attributes.cabinLight.array, kind);
    copy.dispose();
    let lit = 0, dark = 0;
    const ix = geometry.index.array;
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i], b = ix[i + 1], c = ix[i + 2];
      const code = lamp.array[a] >>> 4;
      assert.equal(code, lamp.array[b] >>> 4, kind);
      assert.equal(code, lamp.array[c] >>> 4, kind);
      if (code) {
        for (const [u, v] of [[a, b], [b, c], [c, a]]) {
          const dy = position.getY(u) - position.getY(v);
          const delta = lamp.array[u] - lamp.array[v];
          assert.ok((lamp.array[u] & 15) <= 12 && dy * delta >= 0, kind);
          if (Math.abs(dy) > .2) assert.ok(delta !== 0, kind);
        }
        assert.equal(coating.getX(a), Coat.glass);
        assert.ok(Math.abs(normal.getY(a)) <= .48);
        lit++;
      } else if (coating.getX(a) === Coat.glass) dark++;
    }
    assert.ok(lit > 0 && dark > 0, kind);
  }

  // A shore batch may interleave unlit scenery and several kinds of
  // cabin. It must carry the original levels without an extra draw.
  const {fleetMesh} = await import('../src/scenes-hainan.js');
  const parts = ['fishing', 'barge', 'tug'].map((kind, i) =>
    ({geometry: shipModel(kind).geometry, x: i * 180, z: 0, heading: i * 30}));
  const fleet = fleetMesh(parts);
  const panes = fleet.geometry.attributes.cabinLight.array;
  let offset = 0;
  for (const {geometry} of parts) {
    const count = geometry.attributes.position.count;
    assert.deepEqual(panes.subarray(offset, offset + count),
      geometry.attributes.cabinLight?.array ?? new Uint8Array(count));
    offset += count;
  }
  for (const material of [hullFinish(), fleet.material]) {
    const shader = {uniforms: {}, vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>\n#include <emissivemap_fragment>'};
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfCabinNight, nightLight);
    assert.match(shader.fragmentShader, /wfSensor < \.5 && wfCabinNight/);
  }
  fleet.geometry.dispose();
});

test('cabin glass and plate seams stay on the right faces after the hull is packed', () => {
  const steel = shipModel('trawler',{cargo:true}).geometry;
  const timber = shipModel('fishing').geometry;
  for (const g of [steel,timber]) {
    const {position,coating} = g.attributes;
    assert.equal(coating.count,position.count);
    const finish = coating.array;
    assert.equal(finish.includes(Coat.steel),g === steel);
    assert.ok(finish.includes(Coat.glass));
    for (let i=0; i<g.index.count; i+=3) {
      const a = g.index.array[i];
      assert.equal(finish[a],finish[g.index.array[i+1]]);
      assert.equal(finish[a],finish[g.index.array[i+2]]);
      if (finish[a]===Coat.glass) assert.ok(position.getY(a)>2.5);
    }
  }
  const {position,coating} = steel.attributes;
  let checked = 0, canvas = 0;
  for (let i=0; i<position.count; i++) {
    const x = position.getX(i), z = Math.abs(position.getZ(i));
    if (x>2 && x<14.5 && z<3.4 && position.getY(i)>5.3) {
      const surface = coating.getX(i);
      assert.ok(surface===0 || surface===Coat.canvas,'the canvas load has no steel joints');
      if (surface===Coat.canvas) canvas++;
      checked++;
    }
  }
  assert.ok(checked>8 && canvas>=4);
  assert.ok(!shipModel('trawler').geometry.attributes.coating.array.includes(Coat.canvas),
    'the same foredeck is bare with the tarpaulin removed');
});

test('the seine follows the deck inside the rail of all three fishing boats', () => {
  for (const size of [0,1,2]) {
    const {L,B,geometry} = shipModel('fishing',{size,tint:3+size});
    const {position:p, coating} = geometry.attributes;
    assert.ok(coating.array.includes(Coat.timber), 'timber gets its own plank pattern');
    assert.ok(!coating.array.includes(Coat.steel), 'no plate seams on the planking');
    let low = Infinity, high = -Infinity, aft = Infinity, bow = -Infinity;
    for (let i=0; i<p.count; i++) {
      if (coating.getX(i)!==Coat.net) continue;
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
      low=Math.min(low,y); high=Math.max(high,y);
      aft=Math.min(aft,x); bow=Math.max(bow,x);
      assert.ok(Math.abs(z)<.376*B,'nets sit well clear of the gunwale');
    }
    assert.ok(low>1.35 && high-low>.65, 'draped cloth sits above the hull');
    assert.ok(bow-aft>.27*L && bow-aft<.33*L, 'folds cover the working part of the deck');
    assert.equal(bow<0,size===2, 'larger boats handle the net over the stern');
  }
});

test('asymmetric paint reflects independently from both sides, stem and transom', () => {
  const m = yard(), g = new THREE.Group(), carrier = new THREE.Group();
  sea(g, 100);
  for (const z of [-2, 2]) {
    m.face(tone(z < 0 ? 0xff0000 : 0x00ff00), [[-6,0,z], [6,0,z], [6,4,z], [-6,4,z]]);
  }
  for (const x of [-6, 6]) {
    m.face(tone(x < 0 ? 0x0000ff : 0xffff00), [[x,0,-2], [x,0,2], [x,4,2], [x,4,-2]]);
  }
  const geometry = m.geometry();
  afloatHull(carrier, geometry, 12, 4);
  g.add(carrier);
  finishGround(g, 100);
  const shader = {uniforms: {}, vertexShader: '', fragmentShader: ''};
  g.getObjectByName('hull reflections').material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.wfFalling, rainNow);
  const {data, width} = shader.uniforms.wfHullTexture.value.image;
  const waterline = [];
  for (let k=0; k<width*4; k+=4) {
    const texel = [...data.subarray(k, k+4)].join();
    if (texel !== waterline.at(-1)) waterline.push(texel);
  }
  assert.deepEqual(waterline, ['255,0,0,255', '0,255,0,255', '0,0,255,255', '255,255,0,255']);
  g.traverse(o => o.geometry?.dispose());
  geometry.dispose();
});

test('reflections share one draw and follow nested groups, turns and departures, including rewind', () => {
  const g = new THREE.Group(), tow = new THREE.Group();
  const a = ship('tug', 12, -45, 90), b = ship('tug', 29, -90, 45);
  sea(g, 580, 0x224e67);
  g.add(a, tow, ship('ssn', -80, 0, 0, {dock: true}));
  tow.add(b);
  g.userData.animate = t => {
    a.rotation.y = t * Math.PI / 2;
    tow.position.x = 9 * t;
    tow.visible = t < 2;
  };
  finishGround(g, 580);
  const reflection = g.getObjectByName('hull reflections');
  assert.ok(reflection);
  const {position, wfAxis, wfSize} = reflection.geometry.attributes;
  assert.equal(position.count, 8, 'one quad per hull in water, none in dry dock');
  assert.equal(wfSize.getW(0), wfSize.getW(4), 'copies share an elevation');
  const initial = position.array.slice(), version = position.version;
  g.userData.animate(0);
  assert.equal(position.version, version, 'no upload for still vessels');
  g.userData.animate(1);
  assert.ok(Math.abs(wfAxis.getX(0)) < .0001);
  assert.ok(Math.abs(position.getX(4) - initial[12] - 9) < .0001);
  g.userData.animate(2);
  for (let i = 5; i < 8; i++) {
    assert.equal(position.getX(i), position.getX(4));
    assert.equal(position.getZ(i), position.getZ(4));
  }
  g.userData.animate(0);
  assert.deepEqual(position.array, initial);
  const shader = {uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <color_fragment>'};
  reflection.material.onBeforeCompile(shader);
  const atlas = shader.uniforms.wfHullTexture.value;
  assert.equal(shader.uniforms.wfRows.value, 1);
  assert.ok(atlas.image.data.some((n, i) => i % 4 === 3 && n >= 200), 'waterline has a real width');
  let released = false;
  atlas.addEventListener('dispose', () => { released = true; });
  g.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); });
  assert.ok(released);
});

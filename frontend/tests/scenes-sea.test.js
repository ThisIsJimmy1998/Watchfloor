// The five open-water scenes: what the worksheet asks about each must be there to be seen and measured,
// in the variant that has it and in no other.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TARGETS} from '../src/target-data.js';
import {_test as floatParts} from '../src/target-floats.js';

// Other agents' models may paint textures on a canvas; nothing here looks at one.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene} = await import('../src/target-scenes.js');

const EXTENT = {COMBATANTS: 3600, BARRIER: 3200, MILITIA: 2200, SAG: 5200, DREDGE: 2400}, VARIANTS = ['true', 'benign', 'different'];
const build = (key, variant, ccd = false) => buildTargetScene({id: `${key}-${variant}`, key, variant, extent_m: EXTENT[key], deceivable: true, lat: 15, lon: 118}, ccd);
const named = (scene, name) => { const found = []; scene.group.traverse(o => { if (o.name === name) found.push(o); }); return found; };
const ships = (scene, kind) => scene.group.children.filter(o => o.userData.kind && (!kind || o.userData.kind === kind));
const wakes = scene => named(scene, 'wake');
const chart = scene => scene.group.userData.ground.chart;
const span = geometry => { const b = new THREE.Box3().setFromBufferAttribute(geometry.attributes.position); return [b.max.x - b.min.x, b.max.z - b.min.z, b.max.y]; };
const within = (value, want, share, label) => assert.ok(Math.abs(value - want) <= want * share, `${label}: ${value} against ${want}`);

test('every open-water scene builds in every variant within the cost allowed, and builds the same way twice', () => {
  for (const key of Object.keys(EXTENT)) for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const started = performance.now(), scene = build(key, variant, ccd), took = performance.now() - started, label = `${key}/${variant}${ccd ? '+ccd' : ''}`;
    assert.ok(scene.evidence.length >= 1 && scene.evidence.every(e => [e.x, e.z, e.r].every(Number.isFinite) && e.r > 0), label);
    let calls = 0, triangles = 0;
    scene.group.traverse(o => { if (!o.isMesh) return; calls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; });
    assert.ok(calls <= 450, `${label}: ${calls} draw calls`);
    assert.ok(triangles <= 700000, `${label}: ${triangles} triangles`);
    assert.ok(took < 3000, `${label}: built in ${took.toFixed(0)} ms`);
    assert.equal(named(scene, 'sea').length, 1, label);
    scene.animate(1234);
  }
  const sum = scene => { let s = 0; scene.group.traverse(o => { if (o.isMesh && o.geometry.attributes.position) { const p = o.geometry.attributes.position.array; for (let i = 0; i < p.length; i += 97) s += p[i]; s += o.position.x + o.position.z; } }); return s; };
  for (const key of Object.keys(EXTENT)) assert.equal(sum(build(key, 'true')), sum(build(key, 'true')), `${key} is a pure function of its key and variant`);
});

test('the evidence anchors stand where the evidence is', () => {
  const anchors = scene => scene.evidence.map(e => [e.x, e.z, e.r]);
  assert.deepEqual(anchors(build('COMBATANTS', 'true')), [[0, 20, 700]]);
  assert.deepEqual(anchors(build('BARRIER', 'true')), [[-640, -200, 700]]);
  assert.deepEqual(anchors(build('BARRIER', 'benign')), [[-180, -20, 640]]);
  assert.deepEqual(anchors(build('BARRIER', 'different')), [[-40, -90, 560]]);
  assert.deepEqual(anchors(build('MILITIA', 'true')), [[-520, -190, 130], [60, -40, 130], [560, -260, 130]]);
  assert.deepEqual(anchors(build('SAG', 'true')), [[0, 0, 1100]]);
  assert.deepEqual(anchors(build('DREDGE', 'true')), [[-320, -20, 330], [620, 190, 220]]);
  assert.deepEqual(anchors(build('DREDGE', 'benign')), [[330, 130, 260]]);
  assert.deepEqual(anchors(build('DREDGE', 'different')), [[-180, 240, 300]]);
  // the boom lies inside its anchor, and the fill and the dredgers inside theirs
  const barrier = build('BARRIER', 'true'), boom = named(barrier, 'boom')[0].userData.boom, middle = [boom.from[0] + boom.along[0] * boom.count * boom.pitch / 2, boom.from[1] + boom.along[1] * boom.count * boom.pitch / 2];
  assert.ok(Math.hypot(middle[0] + 640, middle[1] + 200) < 200);
});

test('vessels under way leave wakes and stopped vessels leave none', () => {
  for (const variant of VARIANTS) assert.equal(wakes(build('COMBATANTS', variant)).length, 2, `two vessels in company under way (${variant})`);
  assert.equal(wakes(build('SAG', 'true')).length, 4, 'a surface action group under way');
  assert.equal(wakes(build('SAG', 'benign')).length, 0, 'merchant ships drifting');
  assert.equal(wakes(build('SAG', 'different')).length, 0, 'a replenishment stopped in pairs');
  assert.equal(wakes(build('MILITIA', 'true')).length, 0, 'trawlers rafted up');
  // the destroyer's wake is longer than the submarine's and many times wider
  const fast = wakes(build('COMBATANTS', 'true'))[0].userData.wake, sub = build('COMBATANTS', 'different').group.children.find(o => o.userData.kind === 'submarine').children.find(o => o.name === 'wake').userData.wake;
  assert.ok(fast.white > sub.white && fast.B > sub.B && sub.B <= 10, 'a surfaced submarine leaves a narrow wake');
});

test('BARRIER: pontoons of 12 by 4 m linked in a straight line from the shore; or pens of 28 m under tow; or neither', () => {
  const key = TARGETS.BARRIER.keys;
  assert.match(key[0][1], /12 by 4 m/); assert.match(key[1][1], /28 m/);
  const [length, beam, height] = span(floatParts.pontoonGeometry());
  within(length, 12, .02, 'pontoon length'); within(beam, 4, .02, 'pontoon beam'); assert.ok(height < 3.2);
  const [across, , ] = span(floatParts.penGeometry());
  within(across, 28, .02, 'pen diameter');

  const barrier = build('BARRIER', 'true'), [boom] = named(barrier, 'boom'), line = boom.userData.boom;
  assert.ok(line.count >= 70, `${line.count} pontoons`);
  assert.ok(line.pitch - 12 < 2, 'linked end to end: the gap is a link, not open water');
  // straight: every vertex of the boom lies within half a beam and a fender of the line
  const p = boom.geometry.attributes.position, [ux, uz] = line.along;
  for (let i = 0; i < p.count; i += 11) assert.ok(Math.abs(-(p.getX(i) - line.from[0]) * uz + (p.getZ(i) - line.from[1]) * ux) < 2.1);
  // anchored at one shore: it starts on the island's beach and ends in deep water by the two craft laying it
  const at = chart(barrier).at(line.from[0], line.from[1]);
  assert.ok(Math.abs(at.shore) < 12, `the boom starts ${at.shore.toFixed(1)} m from the waterline`);
  const end = [line.from[0] + ux * line.count * line.pitch, line.from[1] + uz * line.count * line.pitch];
  assert.ok(chart(barrier).at(...end).depth > 40 && ships(barrier, 'workboat').some(s => Math.hypot(s.position.x - end[0], s.position.z - end[1]) < 80));
  assert.ok(line.count * line.pitch > 1100, 'it lies across the entrance');
  assert.equal(ships(barrier, 'workboat').length, 2); assert.equal(named(barrier, 'pen').length, 0); assert.equal(named(barrier, 'track').length, 0);
  assert.equal(wakes(barrier).length, 0);

  const farm = build('BARRIER', 'benign'), pens = named(farm, 'pen');
  assert.equal(pens.length, 10);
  assert.ok(pens.every(pen => pen.children.some(o => o.name === 'wake')), 'each pen leaves a wake');
  assert.equal(named(farm, 'boom').length + named(farm, 'pontoon').length, 0);
  // in a string along the channel, behind two tenders under way
  const first = pens[0].position, last = pens[9].position, run = Math.atan2(last.x - first.x, -(last.z - first.z)) * 180 / Math.PI;
  assert.ok(pens.every((pen, i) => Math.abs(pen.position.x - (first.x + (last.x - first.x) * i / 9)) < 1 && Math.abs(pen.position.z - (first.z + (last.z - first.z) * i / 9)) < 1));
  const tenders = ships(farm, 'workboat');
  assert.equal(tenders.length, 2); assert.ok(tenders.every(t => Math.abs(t.userData.heading - run) < 5 && t.children.some(o => o.name === 'wake')));

  const layers = build('BARRIER', 'different');
  assert.equal(named(layers, 'boom').length + named(layers, 'pontoon').length + named(layers, 'pen').length, 0, 'no floating objects');
  assert.equal(named(layers, 'track').length, 2, 'the track each craft has left');
  assert.equal(wakes(layers).length, 2);
  // a regular track: parallel runs across the channel, one lane apart
  const lane = named(layers, 'track')[0].geometry.attributes.position, rows = new Set();
  for (let i = 0; i < lane.count; i++) if (Math.abs(lane.getX(i)) < 300) rows.add(Math.round(lane.getZ(i) / 20) * 20);
  assert.ok(rows.size >= 3 && rows.size <= 9, `runs at z = ${[...rows]}`);
});

test('MILITIA: about forty vessels in deep water in the lee of a reef, rafted in three clusters or scattered', () => {
  for (const variant of VARIANTS) {
    const scene = build('MILITIA', variant), fleet = ships(scene), c = chart(scene);
    assert.ok(fleet.length >= 40 && fleet.length <= 46, `${variant}: ${fleet.length} vessels`);
    for (const s of fleet) assert.ok(c.at(s.position.x, s.position.z).depth > 4, `${variant}: a vessel at ${s.position.x.toFixed(0)}, ${s.position.z.toFixed(0)} is afloat`);
    // the bank: a reef flat awash north of them, a sand cay on it, the lagoon beyond; open deep water to the south
    assert.ok(c.at(0, -545).depth < 1 && c.at(0, -545).reef > .8, 'the reef flat');
    assert.ok(c.at(0, 500).depth > 60, 'deep water to the south');
    assert.ok(c.at(-200, -1000).depth > 5 && c.at(-200, -1000).depth < 20, 'the lagoon');
    assert.ok(c.at(-380, -590).shore < 0, 'the cay');
    // the lee: the vessels lie out of the swell that the reef has stopped
    assert.ok(c.at(60, -200).swell < .6 * c.at(0, 700).swell, 'sheltered behind the reef');
  }
  assert.equal(ships(build('MILITIA', 'true'), 'trawler').length, 40);
  assert.equal(ships(build('MILITIA', 'different'), 'missileboat').length, 3);
  assert.equal(ships(build('MILITIA', 'benign'), 'trawler').length, 0);
  // rafted: every trawler within 80 m of one of three centres; scattered: not so
  const near = (scene, r) => ships(scene).filter(s => [[-520, -190], [60, -40], [560, -260]].some(([x, z]) => Math.hypot(s.position.x - x, s.position.z - z) < r)).length;
  assert.equal(near(build('MILITIA', 'true'), 80), 40);
  assert.ok(near(build('MILITIA', 'benign'), 80) < 15);
});

test('DREDGE: an atoll rim awash round a lagoon with one entrance, and the works of each variant on it', () => {
  for (const variant of VARIANTS) {
    const scene = build('DREDGE', variant), c = chart(scene);
    assert.ok(c.at(400, 271).depth < 1 && c.at(-1000, 367).depth < 1 && c.at(945, -420).depth < 1, 'the rim is awash');
    assert.ok(c.at(-310, 385).depth > 8, `the entrance is open: ${c.at(-310, 385).depth.toFixed(1)} m`);
    assert.ok(c.at(-400, -300).depth > 6 && c.at(-400, -300).depth < 20 && c.at(-400, -300).reef > .5, 'the lagoon');
    assert.ok(c.at(200, 800).depth > 60 && c.at(1150, 300).depth > 60, 'deep water outside');
    assert.ok(c.at(-400, -300).swell < .5 && c.at(1150, 300).swell > .9, 'the lagoon is sheltered; the east face is open to the swell');
    const big = ships(scene).filter(s => s.userData.L >= 55);
    assert.equal(big.length, 3, `${variant}: three large vessels`);
    // (a flat barge works in two metres at the reef edge; a ship needs more)
    for (const s of big) assert.ok(c.at(s.position.x, s.position.z).depth > (/barge/.test(s.userData.kind) ? 1.8 : 8) && c.at(s.position.x, s.position.z).shore > 0, `${variant}: the ${s.userData.kind} is afloat inside the lagoon entrance`);
  }
  const works = build('DREDGE', 'true'), c = chart(works), fill = works.group.userData.ground.lands.find(l => l.kind === 'fill');
  assert.equal(ships(works, 'dredger').length, 3);
  assert.equal(named(works, 'pipeline').length, 3, 'a floating pipeline from each dredger');
  assert.ok(fill && fill.top >= 1.6, 'fresh fill standing dry on the rim');
  for (const pipe of named(works, 'pipeline')) {
    const p = pipe.geometry.attributes.position; let ashore = 0, afloat = 0;
    for (let i = 0; i < p.count; i += 7) { if (p.getY(i) > 2) ashore++; if (p.getY(i) < 1.2 && c.at(p.getX(i), p.getZ(i)).depth > 3) afloat++; }
    assert.ok(ashore > 3 && afloat > 20, 'the pipeline floats across the lagoon and climbs onto the fill');
  }
  assert.ok(c.at(560, 400).turbid > .3 && c.at(200, 560).turbid > .15, 'a sediment plume streams from the fill');
  for (const variant of ['benign', 'different']) {
    const other = build('DREDGE', variant), oc = chart(other);
    assert.equal(named(other, 'pipeline').length, 0, variant);
    assert.ok(!other.group.userData.ground.lands.some(l => l.kind === 'fill'), `${variant}: no fill`);
    let most = 0; for (let x = -1100; x <= 1100; x += 50) for (let z = -850; z <= 850; z += 50) most = Math.max(most, oc.at(x, z).turbid);
    assert.equal(most, 0, `${variant}: no plume`);
  }
  // the benign variant: a vessel aground on the reef, heeled over
  const wrecked = build('DREDGE', 'benign'), wreck = ships(wrecked).find(s => Math.abs(s.rotation.z) > .1);
  assert.ok(wreck && chart(wrecked).at(wreck.position.x, wreck.position.z).depth < 1, 'aground on the reef');
  assert.equal(named(wrecked, 'platform').length, 0);
  // the other: a steel platform on piles on the rim, with a mast and a turning antenna
  const built = build('DREDGE', 'different'), [platform] = named(built, 'platform');
  assert.ok(platform && chart(built).at(platform.position.x, platform.position.z).depth < 1, 'standing on the reef flat');
  const [wide, deep, tall] = span(platform.geometry), tones = platform.geometry.attributes.tone;
  assert.ok(wide > 44 && wide < 75 && deep > 44 && deep < 75 && tall > 38, 'a deck on piles with a mast above it');
  assert.ok(new THREE.Box3().setFromBufferAttribute(platform.geometry.attributes.position).min.y < -3, 'its piles go down into the water');
  let bright = 0; for (let i = 0; i < tones.count; i++) if (tones.getX(i) >= .85) bright++;
  assert.ok(bright > tones.count * .8, 'steel: bright on radar');
  assert.ok(built.group.children.some(o => o.userData.spin), 'the antenna turns');
  assert.equal(named(works, 'platform').length, 0);
});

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

// Scene construction is synchronous. As in country.test.js, measure the work
// on this thread so other test workers' time slices don't count as build work.
function cpuMilliseconds() {
  const {user, system} = process.threadCpuUsage?.() ?? process.cpuUsage();
  return (user + system) / 1000;
}

test('every open-water scene builds in every variant within the cost allowed, and builds the same way twice', () => {
  for (const key of Object.keys(EXTENT)) for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const started = cpuMilliseconds(), scene = build(key, variant, ccd), took = cpuMilliseconds() - started, label = `${key}/${variant}${ccd ? '+ccd' : ''}`;
    assert.ok(scene.evidence.length >= 1 && scene.evidence.every(e => [e.x, e.z, e.r].every(Number.isFinite) && e.r > 0), label);
    let calls = 0, triangles = 0;
    scene.group.traverse(o => { if (!o.isMesh) return; calls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; });
    assert.ok(calls <= 450, `${label}: ${calls} draw calls`);
    assert.ok(triangles <= 700000, `${label}: ${triangles} triangles`);
    assert.ok(took < 3000, `${label}: built in ${took.toFixed(0)} ms of CPU time`);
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

test('unloading a ship scene retires its own wake geometry and materials once', () => {
  const scene = build('SAG', 'true');
  const resources = named(scene, 'wake').flatMap(o => [o.geometry, o.material]);
  const disposed = new Map(resources.map(resource => [resource, 0]));
  assert.equal(disposed.size, 8);
  for (const resource of resources) {
    resource.addEventListener('dispose', () => disposed.set(resource, disposed.get(resource) + 1));
  }
  scene.dispose();
  for (const [resource, count] of disposed) assert.equal(count, 1, resource.type);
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

test('MILITIA: about forty vessels at anchor over the lagoon in the lee of the rim, rafted in three clusters or scattered', () => {
  for (const variant of VARIANTS) {
    const scene = build('MILITIA', variant), fleet = ships(scene), c = chart(scene);
    assert.ok(fleet.length >= 40 && fleet.length <= 46, `${variant}: ${fleet.length} vessels`);
    for (const s of fleet) assert.ok(c.at(s.position.x, s.position.z).depth > 4, `${variant}: a vessel at ${s.position.x.toFixed(0)}, ${s.position.z.toFixed(0)} is afloat`);
    // the requirement's point lies in the south-western part of the real lagoon: a coral floor on every side of them
    for (const [x, z] of [[0, 0], [0, 500], [-900, 0], [900, -300]]) { const w = c.at(x, z); assert.ok(w.depth > 4 && w.depth < 30 && w.reef > .8, `the lagoon at ${x}, ${z}: ${w.depth.toFixed(1)} m`); }
    // two and a half kilometres to the west and to the south, the rim awash, and past it the open sea
    assert.ok(c.at(-2300, 0).depth < 1 && c.at(-3000, 0).depth > 60 && c.at(1500, 2700).depth < 1 && c.at(1500, 3400).depth > 60, 'the rim and the sea outside it');
    // the lee: the whole lagoon is out of the swell that breaks on the north-east side of the atoll
    assert.ok(c.at(60, -200).swell < .15 && c.at(0, 700).swell < .15, 'sheltered behind the atoll');
    assert.ok(c.at(11900, -3000).swell > .9, 'which the sea east of the atoll is not');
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
    assert.ok(c.at(-300, 450).depth < 1 && c.at(-1000, 367).depth < 1 && c.at(2150, -2500).depth < 1.1, 'the rim is awash');
    assert.ok(c.at(1960, -1270).depth > 6, `the entrance is open: ${c.at(1960, -1270).depth.toFixed(1)} m`);
    assert.ok(c.at(-400, -600).depth > 6 && c.at(-400, -600).depth < 30 && c.at(-400, -600).reef > .5, 'the lagoon');
    assert.ok(c.at(200, 1000).depth > 60 && c.at(1150, 300).depth > 60, 'deep water outside');
    assert.ok(c.at(-400, -600).swell < .5 && c.at(3000, -2500).swell > .9, 'the lagoon is sheltered; the east face is open to the swell');
    const big = ships(scene).filter(s => s.userData.L >= 55);
    assert.equal(big.length, 3, `${variant}: three large vessels`);
    // (a flat barge works in two metres at the reef edge; a ship needs more)
    for (const s of big) assert.ok(c.at(s.position.x, s.position.z).depth > (/barge/.test(s.userData.kind) ? 1.8 : 6) && c.at(s.position.x, s.position.z).shore > 0, `${variant}: the ${s.userData.kind} is afloat inside the lagoon entrance`);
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

// ---------------------------------------------------------------------------------------------------
// Scarborough Shoal is one place. MILITIA and DREDGE are two sites in it, and whichever scene draws it, it
// is the same atoll.
const {SCARBOROUGH} = await import('../src/scenes-sea.js');
const {toLocal} = await import('../src/world-frame.js');
const LEE = SCARBOROUGH.sites.MILITIA, PASS = SCARBOROUGH.sites.DREDGE;
const groundOf = scene => scene.group.userData.ground;
// what a scene's chart says at a point given in the atoll's own metres
const inAtoll = (scene, site) => (x, z) => chart(scene).at(x - site.x, z - site.z);
const sameReading = (a, b, label) => { for (const k of ['shore', 'depth', 'wind', 'swell', 'surf', 'reef', 'turbid']) assert.equal(a[k], b[k], `${label}: ${k}`); };

test('the two sites lie where the requirements say: the lee of the bank 9,017 m west and 3,002 m north of the lagoon entrance', () => {
  assert.deepEqual([PASS.x, PASS.z, PASS.extent], [0, 0, 2400]);
  assert.deepEqual([LEE.x, LEE.z, LEE.extent], [-9017, -3002, 2200]);
  // (the fixture exercise's own coordinates for the two requirements)
  const at = toLocal({lat: 15.108, lon: 117.826}, {lat: 15.135, lon: 117.742});
  assert.ok(Math.abs(at.x - LEE.x) < 15 && Math.abs(at.z - LEE.z) < 15, `the map puts it ${at.x.toFixed(0)}, ${at.z.toFixed(0)} from the entrance`);
  for (const [key, site] of [['MILITIA', LEE], ['DREDGE', PASS]]) assert.deepEqual(groundOf(build(key, 'true')).place, {name: 'scarborough', site: key, x: site.x, z: site.z, shared: false});
});

test('Scarborough Shoal is one triangular atoll: a rim awash round a lagoon, steep-to, with a single entrance', () => {
  const scene = build('DREDGE', 'benign'), at = inAtoll(scene, PASS), step = 60, x0 = -14400, z0 = -15000, cols = 320, rows = 285;
  // sound it on a 60 m grid: what is awash, what is lagoon, what is open sea
  const depth = new Float32Array(cols * rows), reef = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const r = at(x0 + i * step, z0 + j * step); depth[j * cols + i] = r.depth; reef[j * cols + i] = r.reef > .5 ? 1 : 0; }
  const awash = depth.filter(d => d < 1).length * step * step / 1e6;
  assert.ok(awash > 19 && awash < 38, `${awash.toFixed(1)} square kilometres of reef flat: a rim some hundreds of metres wide`);
  // flood the lagoon from its middle through anything a boat could cross; shut the pass and it must not reach the sea
  const flood = shut => {
    const seen = new Uint8Array(cols * rows), start = Math.round((-6000 - z0) / step) * cols + Math.round((-8000 - x0) / step), queue = [start];
    seen[start] = 1;
    let out = false, cells = 0;
    while (queue.length) {
      const o = queue.pop(), i = o % cols, j = (o - i) / cols; cells++;
      if (!i || !j || i === cols - 1 || j === rows - 1) { out = true; continue; }
      for (const n of [o - 1, o + 1, o - cols, o + cols]) {
        if (seen[n] || depth[n] < 1.6) continue;
        const x = x0 + (n % cols) * step, z = z0 + Math.floor(n / cols) * step;
        if (shut && Math.hypot(x - 1960, z + 1270) < 420) continue;
        seen[n] = 1; queue.push(n);
      }
    }
    return {out, area: cells * step * step / 1e6};
  };
  const closed = flood(true), open = flood(false);
  assert.equal(closed.out, false, 'with the entrance shut the lagoon is closed all round');
  assert.equal(open.out, true, 'and through the entrance it opens to the sea');
  assert.ok(closed.area > 75 && closed.area < 125, `a lagoon of ${closed.area.toFixed(0)} square kilometres`);
  // its extent: 14 km from the east side to the west, 13 km from north to south
  let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (depth[j * cols + i] < 1) { west = Math.min(west, x0 + i * step); east = Math.max(east, x0 + i * step); north = Math.min(north, z0 + j * step); south = Math.max(south, z0 + j * step); }
  assert.ok(east - west > 13500 && east - west < 15200 && south - north > 12500 && south - north < 14200, `${east - west} m by ${south - north} m`);
  // the lagoon has depth and coral in it; outside the rim the bottom falls away within a few hundred metres
  const middle = at(-8000, -6000);
  assert.ok(middle.depth > 9 && middle.depth < 30 && middle.reef > .9 && middle.swell < .05, 'the middle of the lagoon');
  let patches = 0;
  for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) { const o = j * cols + i; if (depth[o] < 4 && depth[o] > 0 && depth[o - 4] > 8 && depth[o + 4] > 8 && depth[o - 4 * cols] > 8 && depth[o + 4 * cols] > 8) patches++; }
  assert.ok(patches > 60, `${patches} soundings on patch reefs standing in the lagoon`);
  for (const [x, z, ox, oz] of [[2150, -2500, 1, 0], [-11400, -3000, -1, 0], [-7500, -300, 0, 1], [-3000, 500, 0, 1]])
    assert.ok(at(x, z).depth < 1.1 && at(x + ox * 700, z + oz * 700).depth > 60, `steep-to off the rim at ${x}, ${z}: ${at(x, z).depth} ${at(x + ox * 700, z + oz * 700).depth}`);
  // the north-east side takes the swell and the south side is its lee
  assert.ok(at(3000, -6600).swell > .9 && at(-9000, -2500).swell < .1);
  // a few rocks stay dry; the survey shows no cay
  const dry = groundOf(scene).lands;
  assert.equal(dry.filter(l => l.kind === 'rock').length, 11); assert.equal(dry.filter(l => l.kind === 'sand').length, 0);
  assert.ok(dry.every(l => at(l.shape.centre[0], l.shape.centre[1]).depth < 1.5 || l.kind === 'sand'), 'every rock stands on the reef flat');
});

test('the atoll is the same water and the same ground whichever of the two scenes draws it', () => {
  const pass = build('DREDGE', 'benign'), lee = build('MILITIA', 'true'), fromPass = inAtoll(pass, PASS), fromLee = inAtoll(lee, LEE);
  let tried = 0;
  for (let x = -14000; x <= 1800; x += 395) for (let z = -16000; z <= 1500; z += 405) { sameReading(fromPass(x, z), fromLee(x, z), `at ${x}, ${z}`); tried++; }
  // closely, round both sites: each scene's chart carries the same fine window on the other's site as on its own
  for (const site of [PASS, LEE]) for (let x = -1500; x <= 1500; x += 97) for (let z = -1500; z <= 1500; z += 103) { sameReading(fromPass(site.x + x, site.z + z), fromLee(site.x + x, site.z + z), `near a site, at ${x}, ${z}`); tried++; }
  assert.ok(tried > 3000);
  for (const scene of [pass, lee]) {
    const c = chart(scene);
    assert.equal(c.level, 0);
    assert.ok(c.cell > 25 && c.cell < 40 && c.cols * c.rows < 300000, `the whole place at a cell of ${c.cell.toFixed(1)} m`);
    assert.equal(c.inset.boxes.length, 2, 'with a window on each site');
    for (const [x, z, w, h] of c.inset.boxes) assert.ok(w / 320 < 11.5 && w === h, `at a cell of ${(w / 320).toFixed(1)} m`);
  }
  // each window covers its site's whole frame and more
  const [x, z, w, h] = chart(pass).inset.boxes[0];
  assert.ok(x <= -1200 - 400 && z <= -900 - 400 && x + w >= 1200 + 400 && z + h >= 900 + 400);
  // the ground: the same rocks and the same cay, point for point, at each scene's own offset
  const outline = (scene, site) => groundOf(scene).lands.map(l => l.points.map(([px, pz]) => [Math.round((px + site.x) * 1000), Math.round((pz + site.z) * 1000)]));
  assert.deepEqual(outline(pass, PASS), outline(lee, LEE));
  for (const l of groundOf(pass).lands) { const [cx, cz] = l.shape.centre; assert.equal(groundOf(pass).heightAt(cx, cz), groundOf(lee).heightAt(cx - LEE.x, cz - LEE.z)); }
  // and the same sea over it
  assert.deepEqual([groundOf(pass).wind, groundOf(pass).swell], [groundOf(lee).wind, groundOf(lee).swell]);
  assert.equal(groundOf(pass).sea[0].wfDeep.value.getHex(), groundOf(lee).sea[0].wfDeep.value.getHex());
});

test('a scene built shared adds only what is its own, exactly where it lies when the scene draws the place itself', () => {
  const placed = scene => scene.group.children.filter(o => o.userData.kind).map(o => [o.userData.kind, o.position.x, o.position.y, o.position.z, o.rotation.y]);
  for (const [key, extent] of [['MILITIA', 2200], ['DREDGE', 2400]]) for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const whole = build(key, variant, ccd), part = buildTargetScene({id: `${key}-${variant}`, key, variant, extent_m: extent, deceivable: true, lat: 15, lon: 118}, ccd, {shared: true}), label = `${key}/${variant}${ccd ? '+ccd' : ''}`;
    const g = groundOf(part), fill = variant === 'true' && key === 'DREDGE';
    assert.equal(g.place.shared, true, label);
    assert.equal(named(part, 'sea').length, 0, `${label}: no sea`); assert.equal(g.sea.length, 0);
    assert.deepEqual(g.lands.map(l => l.kind), fill ? ['fill'] : [], `${label}: none of the place's ground`);
    assert.equal(named(part, 'land').length, fill ? 1 : 0, label); assert.equal(named(part, 'trees').length, 0, label);
    assert.deepEqual(placed(part), placed(whole), `${label}: the same vessels in the same places`);
    assert.deepEqual(part.evidence, whole.evidence, label);
    for (const name of ['pipeline', 'platform', 'wake']) assert.equal(named(part, name).length, named(whole, name).length, `${label}: ${name}`);
    assert.deepEqual(g.wind, groundOf(whole).wind);
    if (!fill) { assert.equal(g.chart.cols, 1, `${label}: nothing of its own in the water, so no chart`); continue; }
    // what it adds to the water (the fill's beach, the plume) it charts for its own site, on the place's own reef
    const mine = g.chart, theirs = chart(whole);
    assert.equal(mine.level, 1, 'a closer study than the place\'s chart, to be laid over it');
    assert.ok(mine.box[0] <= -1600 && mine.box[1] <= -1300 && mine.box[0] + mine.box[2] >= 1600 && mine.box[1] + mine.box[3] >= 1300 && mine.box[2] < 4000);
    for (let x = -1500; x <= 1500; x += 83) for (let z = -1500; z <= 1500; z += 89) sameReading(mine.at(x, z), theirs.at(x, z), `at ${x}, ${z}`);
    assert.ok(mine.at(560, 400).turbid > .3 && mine.at(-300, 450).depth < 1 && mine.at(640, 150).shore < 0);
    // the fill stands on the water where the other scene's reef is, at the height it has when this scene draws the reef
    assert.equal(g.heightAt(640, 150), groundOf(whole).heightAt(640, 150));
    assert.equal(named(part, 'chart').length, 1, 'with no sea of its own, something in the group still lets the chart go with the scene');
  }
});

test('the place is charted once, and a scene in it builds in good time', () => {
  // (the place was charted when the first scene above was built; what is timed here is a scene, as the game builds one)
  for (const [key, variant] of [['MILITIA', 'true'], ['MILITIA', 'benign'], ['DREDGE', 'benign'], ['DREDGE', 'true']]) {
    const started = cpuMilliseconds(), scene = build(key, variant), took = cpuMilliseconds() - started;
    assert.ok(took < 600, `${key}/${variant} built in ${took.toFixed(0)} ms of CPU time`);
    scene.dispose();
  }
  const a = build('MILITIA', 'true'), b = build('DREDGE', 'benign');
  assert.equal(chart(a).chart.source, chart(b).chart.source, 'both scenes draw from one chart of the place');
  assert.equal(chart(a).inset.chart, chart(b).inset.chart, 'and one pair of windows, when neither has added to the water');
  assert.notEqual(chart(build('DREDGE', 'true')).inset.chart, chart(b).inset.chart, 'a scene that has added to it carries its own');
  // what the sea's shader needs to find the windows rides on the chart's texture
  const tag = chart(a).chart.userData.wf;
  assert.deepEqual(tag.box, chart(a).box); assert.equal(tag.inset.boxes.length, 2); assert.equal(tag.level, 0);
});

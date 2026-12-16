// The scenes of a requirement asked in two parts (watchfloor/tracks.py MIXED): the place built without what has left
// it, and what has left built without the place, so that nothing carries Yulin's ground or the entrance's island
// out to sea. With no part asked for, each scene is whole, as it was (base-scenes.test.js and sea-scenes hold that).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene} = await import('../src/target-scenes.js');
const {standing} = await import('../src/sensor-view.js');
const T = await import('../src/tracks.js');
const {km} = await import('../src/geo.js');

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const req = world.pirs.find(p => p.key === 'SORTIE'), part = T.movingPart(world, req);
const ships = (scene, kind) => { const out = []; scene.group.traverse(o => { if (o.userData.kind && o.userData.L && (!kind || o.userData.kind === kind)) out.push(o); }); return out; };
const lands = scene => scene.group.userData.ground.lands.length;
// the same requirement in another variant, as it is compiled; and a made-up requirement of the other key in parts
const variantOf = (p, variant) => ({...p, variant, parts: {...p.parts, moving: variant === 'benign' && p.key === 'SORTIE' ? {...p.parts.moving, track: null, leaves: null, axis: null} : p.parts.moving}});
const barrier = variant => ({...req, id: 'PIR-9', key: 'BARRIER', variant, extent_m: 3200, deceivable: false, lat: 21.82, lon: 121.28,
  parts: {fixed: {id: 'entrance', name: 'the entrance'}, shows: {},
    moving: {id: 'line', name: 'the line reported', target: 'PIR-9b', title: 'the line', extent_m: 3200, motion: req.parts.moving.motion, reports: req.parts.moving.reports, leaves: null,
      axis: variant === 'true' ? null : variant === 'benign' ? 226 : 90,
      track: variant === 'true' ? [{t: -25200, lat: 21.82, lon: 121.28}, {t: 86400, lat: 21.82, lon: 121.28}] : [{t: -25200, lat: 21.9, lon: 121.4}, {t: 0, lat: 21.82, lon: 121.28}, {t: 86400, lat: 21.2, lon: 120.6}]}}});

test('SORTIE in two parts: the harbour without the column, and the column without the harbour', () => {
  const harbour = buildTargetScene(req, false, {world}), column = buildTargetScene(part, false, {world});
  // the place: Yulin's ground, the ships alongside until they sail and gone after
  assert.ok(lands(harbour) > 3, 'the harbour is laid');
  const alongside = ships(harbour, 'lhd');
  assert.equal(alongside.length, 4);
  harbour.animate(part.leaves - 600); assert.ok(alongside.every(s => s.visible), 'alongside before they sail');
  harbour.animate(part.leaves + 600); assert.ok(alongside.every(s => !s.visible), 'the pier is empty once they have');
  assert.deepEqual(harbour.evidence, [{x: 0, z: -1168, r: 500}, {x: 0, z: -420, r: 650}]);
  // what has left: four large ships in column, turned to their course, and no ground at all
  assert.equal(lands(column), 0, 'the column carries no land with it');
  assert.equal(ships(column, 'lhd').length, 4);
  assert.equal(column.extent, part.extent_m);
  assert.deepEqual(column.evidence.map(e => e.r), [700]); assert.ok(Math.hypot(column.evidence[0].x, column.evidence[0].z) < 1);
  const t = 3600, heading = T.headingAt(part.track, t);
  column.animate(t);
  for (const s of ships(column)) assert.ok(Math.abs(s.userData.heading - heading) < 1e-9 && s.children.some(o => o.name === 'wake'), 'on her course, with her wake');
  // in column along the course: spread a kilometre fore and aft, a few metres abeam
  const axis = part.axis * Math.PI / 180, along = ships(column).map(s => s.position.x * Math.sin(axis) - s.position.z * Math.cos(axis)), abeam = ships(column).map(s => s.position.x * Math.cos(axis) + s.position.z * Math.sin(axis));
  assert.ok(Math.max(...along) - Math.min(...along) > 1000 && Math.max(...abeam.map(Math.abs)) < 10);
  // the other two variants: ships on the moorings and nothing at sea; ships alongside and eight fast craft at sea
  const moored = buildTargetScene(variantOf(req, 'benign'), false, {world});
  assert.ok(ships(moored, 'lhd').length === 4 && ships(moored, 'lhd').every(s => s.position.z < 0 && s.position.z > -1000));
  assert.deepEqual(moored.evidence, harbour.evidence, 'the same of the harbour must be seen whatever is in it');
  const ruse = buildTargetScene(variantOf(req, 'different'), false, {world}), craft = buildTargetScene(T.movingPart(world, variantOf(req, 'different')), false, {world});
  assert.ok(ships(ruse, 'lhd').length === 4 && ships(ruse, 'fac').length === 0 && ships(craft, 'fac').length === 8 && ships(craft, 'lhd').length === 0 && lands(craft) === 0);
  // camouflage is over the harbour and its evidence is still the harbour's
  assert.deepEqual(buildTargetScene(req, true, {world}).evidence, harbour.evidence);
  // with no world (a tool, the gallery) and with the switch off, the scene is whole
  const whole = buildTargetScene({...req, parts: null}, false, {world});
  assert.ok(ships(whole, 'lhd').length === 4 && ships(whole, 'lhd').every(s => s.position.z > 300) && whole.evidence.length === 2 && whole.evidence[0].z === 900);
});

test('BARRIER in two parts: the entrance and its islands are the place; the line reported is what moves, or does not', () => {
  for (const variant of ['true', 'benign', 'different']) {
    const pir = barrier(variant), line = T.movingPart(world, pir), place = buildTargetScene(pir, false, {world}), subject = buildTargetScene(line, false, {world});
    assert.ok(lands(place) >= 2 && lands(subject) === 0, `${variant}: the island is the place's alone`);
    assert.deepEqual(place.evidence, [{x: -640, z: -200, r: 700}], 'the water where a barrier would lie');
    assert.equal(ships(place).length, 0, `${variant}: no vessel is the place's`);
    assert.equal(ships(subject, 'workboat').length, 2, `${variant}: two vessels with the line`);
  }
  // anchored: the line lies in the entrance, so one picture shows both parts
  const laid = buildTargetScene(T.movingPart(world, barrier('true')), false, {world});
  assert.deepEqual(laid.evidence, [{x: -640, z: -200, r: 700}]);
  // under tow: the string turns to its course about its own middle
  const tow = barrier('benign'), towed = buildTargetScene(T.movingPart(world, tow), false, {world});
  assert.deepEqual(towed.evidence, [{x: 0, z: 0, r: 640}]);
  const string = towed.group.children.find(o => o.isGroup && o.children.some(c => c.name === 'pen'));
  assert.equal(string.children.filter(c => c.name === 'pen').length, 10);
  towed.animate(3600);
  assert.ok(Math.abs(string.rotation.y + (T.headingAt(tow.parts.moving.track, 3600) - 51) * Math.PI / 180) < 1e-9);
  // laying: the two craft work in company and turn together
  const laying = buildTargetScene(T.movingPart(world, barrier('different')), false, {world});
  laying.animate(3600);
  assert.ok(ships(laying).every(s => Math.abs(s.userData.heading - T.headingAt(barrier('different').parts.moving.track, 3600)) < 1e-9));
});

test('in the world the two parts stand as two scenes, each where it truly is; what is not there does not stand', () => {
  const scenes = world.pirs.map(pir => ({pir, ccd: false})), t = 3600, at = T.truthAt(world, part, t);
  assert.ok(km(at, req) > 60, 'the column is well out to sea');
  const atSea = standing(world, {at, scenes}, t).map(x => x.pir.id), atYulin = standing(world, {at: req, scenes}, t).map(x => x.pir.id);
  assert.ok(atSea.includes(part.id) && !atSea.includes(req.id), 'a picture of the column has the column and not the harbour');
  assert.ok(atYulin.includes(req.id) && !atYulin.includes(part.id), 'a picture of the harbour has the harbour and not the column');
  // before it sails it is the harbour's; where nothing sailed there is nothing to stand
  assert.ok(!standing(world, {at: req, scenes}, part.leaves - 60).some(x => x.pir.id === part.id));
  assert.ok(standing(world, {at: req, scenes}, part.leaves + 60).some(x => x.pir.id === part.id), 'as it clears the mouth both are in the picture');
  const empty = {...world, pirs: world.pirs.map(p => p.id === req.id ? variantOf(req, 'benign') : p)};
  assert.ok(!standing(empty, {at, scenes: empty.pirs.map(pir => ({pir, ccd: false}))}, t).some(x => x.pir.of));
});

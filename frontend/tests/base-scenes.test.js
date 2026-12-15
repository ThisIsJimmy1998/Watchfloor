// The five shore scenes: the Fiery Cross airfield and radar site, and the three at Yulin Naval Base.
// What is checked is what the worksheet asks about and what the fixed works must not disturb.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TARGETS} from '../src/target-data.js';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene} = await import('../src/target-scenes.js');

const EXTENT = {AMPHIB: 2400, SORTIE: 4200, SUBS: 2000, RADARS: 1400, FIGHTERS: 1200}, VARIANTS = ['true', 'benign', 'different'];
const build = (key, variant, ccd = false) => buildTargetScene({id: `${key}-${variant}`, key, variant, extent_m: EXTENT[key], deceivable: true, lat: 18, lon: 110}, ccd);
const named = (group, name) => { const found = []; group.traverse(o => { if (o.name === name) found.push(o); }); return found; };
const ships = (scene, kind) => scene.group.children.filter(o => o.userData.kind && (!kind || o.userData.kind === kind));
const worksOf = scene => { const [w] = named(scene.group, 'works'); return w; };
const solid = scene => worksOf(scene).children[0];
function extent(mesh, keep = () => true) {
  const p = mesh.geometry.attributes.position, box = new THREE.Box3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (keep(v)) box.expandByPoint(v); }
  return box;
}
const sameArray = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

test('every shore scene builds, clear and camouflaged, as one merged site within the cost allowed', () => {
  for (const key of Object.keys(EXTENT)) for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const scene = build(key, variant, ccd), label = `${key}/${variant}${ccd ? '+ccd' : ''}`;
    assert.ok(scene.evidence.length >= 1 && scene.evidence.every(e => [e.x, e.z, e.r].every(Number.isFinite) && e.r > 0), label);
    assert.equal(named(scene.group, 'works').length, 1, label);
    const site = worksOf(scene);
    assert.ok(site.children.length <= 8, `${label}: the fixed works are ${site.children.length} draw calls`);
    let triangles = 0;
    scene.group.traverse(o => { if (!o.isMesh) return; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (o.parent === site) assert.ok(g.attributes.position.array.every(Number.isFinite), label); });
    assert.ok(triangles < 700000, `${label}: ${triangles} triangles`);
    assert.equal(named(scene.group, 'building').length, 0, `${label}: buildings are part of the site mesh, not meshes of their own`);
    scene.dispose();
  }
});

test('a scene is a pure function of its key, variant and camouflage', () => {
  for (const key of Object.keys(EXTENT)) {
    const a = build(key, 'true'), b = build(key, 'true');
    assert.ok(sameArray(solid(a).geometry.attributes.position.array, solid(b).geometry.attributes.position.array), key);
    assert.deepEqual(a.evidence, b.evidence);
    assert.deepEqual(ships(a).map(s => [s.userData.kind, s.position.x, s.position.z]), ships(b).map(s => [s.userData.kind, s.position.x, s.position.z]));
  }
});

test('FIGHTERS: the airfield is the same in every variant, and nothing of it stands among the aircraft', () => {
  const scenes = VARIANTS.map(v => build('FIGHTERS', v)), [first] = scenes;
  for (const s of scenes) {
    assert.ok(sameArray(solid(s).geometry.attributes.position.array, solid(first).geometry.attributes.position.array));
    assert.deepEqual(s.evidence, [{x: 0, z: -40, r: 230}]);
    // The site's origin is the fill's surface; the pavement is 0.3 m above it. Paint and joints lie flat; anything taller would be an object on the apron.
    assert.ok(extent(solid(s), v => v.y > .5 && Math.abs(v.x) < 296 && v.z > -160 && v.z < 36).isEmpty());
  }
  const stripes = extent(solid(first), v => Math.abs(v.y - .36) < .005 && Math.abs(Math.abs(v.z - 165) - 28.5) < .6);
  assert.ok(Math.abs(stripes.max.x - stripes.min.x - 3000) < 30, 'a runway of about 3,000 m');
  assert.ok(stripes.max.x < 600 && stripes.max.x > 300, 'its eastern threshold is in the picture');
  assert.ok(extent(solid(first)).max.y > 30, 'a control tower tall enough to throw a shadow');
});

test('RADARS: two new pads whatever stands on them; revetted except where the work is benign; trenches only to the radars', () => {
  assert.deepEqual(TARGETS.RADARS.observables[1].truth, {true: 0, benign: 1, different: 0});
  const size = {};
  for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const scene = build('RADARS', variant, ccd), pads = named(scene.group, 'pad');
    assert.equal(pads.length, 2);
    assert.deepEqual(pads.map(p => [p.position.x, p.position.z]), [[-150, -120], [130, -110]]);
    assert.deepEqual(scene.evidence, [{x: -150, z: -120, r: 55}, {x: 130, z: -110, r: 55}]);
    for (const pad of pads) assert.equal(extent(pad).max.y > 4, variant !== 'benign', 'berms only where the worksheet says revetted');
    assert.equal(named(scene.group, 'dome').length, variant === 'benign' && !ccd ? 1 : 0);
    assert.equal(named(scene.group, 'plant').length, variant === 'benign' && !ccd ? 1 : 0);
    size[variant + ccd] = solid(scene).geometry.attributes.position.count;
    // nothing round like a tank or a radome in the fixed scenery of the spit: those are the benign answer
    assert.ok(extent(solid(scene), v => v.y > 6 && v.z < 90).isEmpty(), 'nothing tall on the spit but what the variant puts on the pads');
  }
  assert.ok(size.truefalse > size.benignfalse, 'cable trenches and the generator hut are drawn for the radars');
  for (const other of ['truetrue', 'benigntrue', 'differentfalse', 'differenttrue']) assert.equal(size[other], size.benignfalse, 'and for nothing else, nor under camouflage');
});

test('AMPHIB: four hulls of the variant\'s kinds lie 9 m off the quay at its four berths, and the hardstand is left clear for the activity', () => {
  const kinds = {true: ['lhd', 'lhd', 'lhd', 'lhd'], benign: ['roro', 'roro', 'hospital', 'roro'], different: ['minelayer', 'auxiliary', 'minelayer', 'auxiliary']};
  for (const variant of VARIANTS) {
    const scene = build('AMPHIB', variant), hulls = ships(scene);
    assert.deepEqual(hulls.map(s => s.userData.kind), kinds[variant]);
    assert.deepEqual(hulls.map(s => s.position.x), [-405, -135, 135, 405]);
    for (const s of hulls) assert.ok(Math.abs(s.position.z - s.userData.B / 2 - (-196 + 9)) < 1e-6 && s.userData.heading === 90);
    assert.deepEqual(scene.evidence.slice(0, 4).map(e => [e.x, e.z]), [[-405, -178], [-135, -178], [135, -178], [405, -178]]);
    // On the wharf deck (4.2 m) nothing of the fixed works stands where vehicles, buses, crowds or mine cradles are drawn up.
    assert.ok(extent(solid(scene), v => v.y > 4.7 && Math.abs(v.x + 90) < 480 && v.z > -492 && v.z < -252).isEmpty());
  }
});

test('SORTIE: the pier is empty unless the ships are still alongside; moorings lie inside the breakwater and the column outside it', () => {
  const at = (scene, kind) => ships(scene, kind).map(s => s.userData);
  const sortie = build('SORTIE', 'true'), moored = build('SORTIE', 'benign'), ruse = build('SORTIE', 'different');
  assert.ok(at(sortie, 'lhd').length === 4 && at(sortie, 'lhd').every(s => s.z > 300 && s.heading === 180 && Math.abs(s.x) < 150), 'four in column south of the mouth');
  assert.ok(at(moored, 'lhd').length === 4 && at(moored, 'lhd').every(s => s.z < 0 && s.z > -1000), 'four on moorings in the basin');
  assert.ok(at(ruse, 'lhd').length === 4 && at(ruse, 'lhd').every(s => Math.abs(s.z - s.B / 2 - (-1196 + 9)) < 1e-6), 'four still alongside, 9 m off the quay');
  assert.equal(at(ruse, 'fac').length, 8);
  // The breakwater heads stand either side of the column's track: the mouth is navigable.
  const heads = extent(solid(sortie), v => v.y > 12 && v.z > 0 && v.z < 150);
  assert.ok(heads.min.x < -250 && heads.max.x > 250 && at(sortie, 'lhd').every(s => Math.abs(s.x) + s.B / 2 < 200));
  // A brow is rigged only to a ship that is there: the site has more in it when the ships are alongside.
  assert.ok(solid(ruse).geometry.attributes.position.count > solid(sortie).geometry.attributes.position.count);
  assert.equal(solid(sortie).geometry.attributes.position.count, solid(moored).geometry.attributes.position.count);
});

test('SUBS: berths, docks and the attack piers are occupied as each variant\'s answers say', () => {
  const piers = [-450, -250, -50, 150];
  for (const variant of VARIANTS) {
    const scene = build('SUBS', variant), boomers = ships(scene, 'ssbn'), alongside = boomers.filter(s => s.position.z === -62), docked = boomers.filter(s => s.position.z === -250);
    assert.equal(alongside.length, variant === 'different' ? 4 : 2);
    for (const s of alongside) { const pier = piers.find(x => Math.abs(s.position.x - x - 17) < 1e-6);
      assert.ok(pier !== undefined && s.position.x - s.userData.B / 2 > pier + 9, 'beside its pier, not on it'); assert.ok(-62 + s.userData.L / 2 < 30 && -62 - s.userData.L / 2 > -150, 'and the pier is longer than the boat'); }
    assert.equal(docked.length, variant === 'benign' ? 2 : 0);
    assert.equal(named(scene.group, 'staging').length, variant === 'benign' ? 2 : 0);
    for (const s of docked) { assert.ok([-330, -130].includes(s.position.x)); assert.ok(new THREE.Box3().setFromObject(s).min.y >= 1.85, 'a docked hull stands on its blocks above the dock floor'); }
    for (const s of named(scene.group, 'staging')) assert.equal(s.position.y, .5);
    assert.equal(ships(scene, 'ssn').length, variant === 'different' ? 0 : 3);
    for (const s of ships(scene, 'ssn')) assert.ok(s.position.x - s.userData.L / 2 > -540 && s.position.x + s.userData.L / 2 < -390, 'within the length of its pier and clear of the quay');
    const [tender] = ships(scene, 'tender');
    assert.ok(tender && (variant === 'different') === (tender.userData.heading !== 90));
    assert.equal(ships(scene, 'tug').length, variant === 'different' ? 1 : 0);
    assert.deepEqual(scene.evidence.map(e => [e.x, e.z]), [...piers.map(x => [x + 17, -62]), [-330, -250], [-130, -250], [-470, 400]]);
  }
  // The dock gates: shut across the mouths when the docks are dry, floated clear of them when flooded.
  const gates = scene => extent(solid(scene), v => Math.abs(v.y - 4.62) < .004 && v.z > -160 && v.z < -140 && v.x > -360 && v.x < -40);
  const shut = gates(build('SUBS', 'benign')), open = gates(build('SUBS', 'true'));
  assert.ok(shut.min.x < -349 && shut.max.z < -149, 'the caisson closes the first dock mouth');
  assert.ok(open.min.x > -310 && open.min.z > -150, 'the caisson lies along the quay face, clear of the mouth');
});

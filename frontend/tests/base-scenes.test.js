// The five shore scenes: the three at Yulin Naval Base here, and with them the two on Fiery Cross Reef, whose own tests are in fiery-cross.test.js.
// What is checked is what the worksheet asks about and what the fixed works must not disturb.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TARGETS} from '../src/target-data.js';
import {eastSite, westSite, STANDS} from '../src/yulin-plan.js';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene} = await import('../src/target-scenes.js');


// The yards stand on the real harbour block by block (yulin-plan.js): what is asked here is asked in the metres they were laid out in.
const siteOf = key => (key === 'SUBS' ? westSite : eastSite)(STANDS[key].point);
const homeOf = (key, o) => { const p = siteOf(key).undo(o.position.x, o.position.z); assert.ok(p, key + ': something stands on no block at ' + o.position.x + ', ' + o.position.z); return {...p, heading: ((o.userData.heading ?? 0) + p.yaw * 180 / Math.PI + 360) % 360}; };
const spot = (key, x, z, name) => siteOf(key).point(x, z, name);
const close = (a, b, e = .01) => assert.ok(Math.abs(a - b) < e, a + ' is not ' + b);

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
    // The amphibious dock combines the full-size air group and ships.
    const budget = key === 'AMPHIB' ? 745000 : 700000;
    assert.ok(triangles < budget, `${label}: ${triangles} triangles`);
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

test('AMPHIB: four hulls of the variant\'s kinds lie 9 m off the quay at its four berths, and the hardstand is left clear for the activity', () => {
  const kinds = {true: ['lhd', 'lhd', 'lhd', 'lhd'], benign: ['roro', 'roro', 'hospital', 'roro'], different: ['minelayer', 'auxiliary', 'minelayer', 'auxiliary']};
  for (const variant of VARIANTS) {
    const scene = build('AMPHIB', variant), hulls = ships(scene).filter(s=>!s.userData.reserve);
    assert.deepEqual(hulls.map(s => s.userData.kind), kinds[variant]);
    hulls.forEach((s, i) => { const p = homeOf('AMPHIB', s); assert.equal(p.name, 'berth' + (i + 1)); close(p.x, [-405, -135, 135, 405][i]); close(p.z - s.userData.B / 2, -196 + 9); close(p.heading, 90);
      const [x, z] = spot('AMPHIB', [-405, -135, 135, 405][i], -178, p.name); close(scene.evidence[i].x, x); close(scene.evidence[i].z, z); });
    // the whole of the evidence lies in the frame the requirement is asked in
    assert.ok(scene.evidence.every(e => Math.abs(e.x) + e.r < 1200 && Math.abs(e.z) + e.r < 1200));
    // On the wharf deck (4.2 m) nothing of the fixed works stands where vehicles, buses, crowds or mine cradles are drawn up.
    const site = siteOf('AMPHIB');
    assert.ok(extent(solid(scene), v => { if (v.y <= 4.7) return false; const p = site.undo(v.x, v.z); return p?.name === 'lanes' && Math.abs(p.x + 90) < 480 && p.z > -492 && p.z < -402; }).isEmpty());
  }
});

test('SORTIE: the pier is empty unless the ships are still alongside; moorings lie inside the breakwater and the column outside it', () => {
  const at = (scene, kind) => ships(scene, kind).map(s => s.userData);
  const sortie = build('SORTIE', 'true'), moored = build('SORTIE', 'benign'), ruse = build('SORTIE', 'different');
  assert.ok(at(sortie, 'lhd').length === 4 && at(sortie, 'lhd').every(s => s.z > 300 && s.heading === 180 && Math.abs(s.x) < 150), 'four in column south of the mouth');
  assert.ok(at(moored, 'lhd').length === 4 && at(moored, 'lhd').every(s => s.z < 0 && s.z > -1000), 'four on moorings in the basin');
  assert.ok(at(ruse, 'lhd').length === 4 && ships(ruse, 'lhd').every(s => Math.abs(homeOf('SORTIE', s).z - s.userData.B / 2 - (-196 + 9)) < .01), 'four still alongside, 9 m off the quay');
  assert.equal(at(ruse, 'fac').length, 8);
  // The breakwater heads stand either side of the column's track: the mouth is navigable.
  // (the real harbour's: a gap of four hundred metres in the west between the two long moles, and open water down the middle)
  const arms = sortie.group.userData.ground.lands.filter(l => l.edge === 'riprap').map(l => l.shape.bounds).filter(b => b[3] - b[1] > 900 || b[2] - b[0] > 900);
  assert.equal(arms.length, 3);
  assert.ok(at(sortie, 'lhd').every(s => arms.every(b => s.x + s.B / 2 < b[0] || s.x - s.B / 2 > b[2] || s.z + s.L / 2 < b[1] || s.z - s.L / 2 > b[3])));
  // A brow is rigged only to a ship that is there: the site has more in it when the ships are alongside.
  assert.ok(solid(ruse).geometry.attributes.position.count > solid(sortie).geometry.attributes.position.count);
  assert.equal(solid(sortie).geometry.attributes.position.count, solid(moored).geometry.attributes.position.count);
});

test('SUBS: berths, docks and the attack piers are occupied as each variant\'s answers say', () => {
  const piers = [-450, -250, -50, 150];
  for (const variant of VARIANTS) {
    const scene = build('SUBS', variant), boomers = ships(scene, 'ssbn'), home = s => homeOf('SUBS', s), alongside = boomers.filter(s => Math.abs(home(s).z + 62) < .01), docked = boomers.filter(s => Math.abs(home(s).z + 250) < .01);
    assert.equal(alongside.length, variant === 'different' ? 4 : 2);
    for (const s of alongside) { const at = home(s), pier = piers.find(x => Math.abs(at.x - x - 17) < .01); close(at.heading % 360, 0);
      assert.ok(pier !== undefined && at.x - s.userData.B / 2 > pier + 9, 'beside its pier, not on it'); assert.ok(-62 + s.userData.L / 2 < 30 && -62 - s.userData.L / 2 > -150, 'and the pier is longer than the boat'); }
    assert.equal(docked.length, variant === 'benign' ? 2 : 0);
    assert.equal(named(scene.group, 'staging').length, variant === 'benign' ? 2 : 0);
    for (const s of docked) { assert.ok([-330, -130].includes(Math.round(home(s).x))); assert.ok(new THREE.Box3().setFromObject(s).min.y >= 1.85, 'a docked hull stands on its blocks above the dock floor'); }
    for (const s of named(scene.group, 'staging')) assert.equal(s.position.y, .5);
    assert.equal(ships(scene, 'ssn').length, variant === 'different' ? 0 : 3);
    for (const s of ships(scene, 'ssn')) assert.ok(home(s).x - s.userData.L / 2 > -540 && home(s).x + s.userData.L / 2 < -390, 'within the length of its pier and clear of the quay');
    const [tender] = ships(scene, 'tender');
    assert.ok(tender && (variant === 'different') === !siteOf('SUBS').undo(tender.position.x, tender.position.z));
    assert.equal(ships(scene, 'tug').length, variant === 'different' ? 1 : 0);
    [...piers.map((x, i) => [x + 17, -62, 'pier' + (i + 1)]), [-330, -250], [-130, -250], [-470, 400]].forEach((p, i) => { const [x, z] = spot('SUBS', ...p); close(scene.evidence[i].x, x); close(scene.evidence[i].z, z); });
    assert.ok(scene.evidence.every(e => Math.abs(e.x) + e.r < 1000 && Math.abs(e.z) + e.r < 1000), 'all of it in the frame the requirement is asked in');
  }
  // The dock gates: shut across the mouths when the docks are dry, floated clear of them when flooded.
  const gates = scene => { const site = siteOf('SUBS'), box = new THREE.Box3(), p = solid(scene).geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { if (Math.abs(p.getY(i) - 4.62) >= .004) continue; const q = site.undo(p.getX(i), p.getZ(i)); if (q?.name === 'docks' && q.z > -160 && q.z < -140 && q.x > -360 && q.x < -40) box.expandByPoint(new THREE.Vector3(q.x, 0, q.z)); }
    return box; };
  const shut = gates(build('SUBS', 'benign')), open = gates(build('SUBS', 'true'));
  assert.ok(shut.min.x < -349 && shut.max.z < -149, 'the caisson closes the first dock mouth');
  assert.ok(open.min.x > -310 && open.min.z > -150, 'the caisson lies along the quay face, clear of the mouth');
});

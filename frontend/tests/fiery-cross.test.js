// Fiery Cross Reef: one island, laid out once, which the RADARS and FIGHTERS requirements both stand on.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TARGETS} from '../src/target-data.js';
import {revetmentFinish} from '../src/reef-spit.js';
import {toLocal} from '../src/world-frame.js';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {buildTargetScene, placeOf} = await import('../src/target-scenes.js');
const {SITES, OUTLINE, PADS, RADARS_AT, toSite, toIsland} = await import('../src/scenes-reef.js');
const {fromStation, onIsland, STATION_FROM_RADARS} = await import('../src/reef-plan.js');
// Where the RADARS works stand in their scene's metres. They are laid out in a frame of their own (PADS), set down on the
// real island's radar station; the picture of the requirement is centred on them (sensor-aim.js SUBJECT).
const atStation = p => toSite(fromStation(p), SITES.RADARS);

const WHERE = {RADARS: {lat: 9.563, lon: 112.893, extent_m: 1400}, FIGHTERS: {lat: 9.548, lon: 112.888, extent_m: 1200}}, VARIANTS = ['true', 'benign', 'different'];
const build = (key, variant = 'true', {ccd = false, shared = false} = {}) => buildTargetScene({id: `${key}-${variant}`, key, variant, deceivable: true, ...WHERE[key]}, ccd, {shared});
const named = (group, name) => { const found = []; group.traverse(o => { if (o.name === name) found.push(o); }); return found; };
const solid = scene => named(scene.group, 'works')[0].children[0];
const ground = scene => scene.group.userData.ground;
const EAST = SITES.RADARS[0] - SITES.FIGHTERS[0], SOUTH = SITES.RADARS[1] - SITES.FIGHTERS[1];       // RADARS from FIGHTERS: 548 m east, 1,668 m north
// Every vertex of a scene's fixed works, in island metres.
function inIsland(scene, key, keep = () => true) {
  const p = solid(scene).geometry.attributes.position, box = new THREE.Box3();
  for (let i = 0; i < p.count; i++) { const [u, v] = toIsland([p.getX(i), p.getZ(i)], SITES[key]), y = p.getY(i); if (keep(u, v, y)) box.expandByPoint(new THREE.Vector3(u, y, v)); }
  return box;
}
// A whole build of each, made once: laying an island is the slow part.
const whole = {FIGHTERS: build('FIGHTERS'), RADARS: build('RADARS')};

test('the two requirements are one place, and their scenes stand apart as the map puts them', () => {
  assert.equal(placeOf('RADARS'), placeOf('FIGHTERS'));
  const {x, z} = toLocal(WHERE.FIGHTERS, WHERE.RADARS);
  assert.ok(Math.abs(x - EAST) < 3 && Math.abs(z - SOUTH) < 3, `the map says ${x.toFixed(0)} east, ${(-z).toFixed(0)} north`);
  assert.deepEqual([EAST, SOUTH], [548, -1668]);
  // the island's frame and a scene's are one rigid turn apart: distances keep, and the round trip closes
  for (const key of ['FIGHTERS', 'RADARS']) for (const p of [[0, 0], [1400, 165], [-1710, 40], [1775, -295]]) {
    const back = toIsland(toSite(p, SITES[key]), SITES[key]);
    assert.ok(Math.hypot(back[0] - p[0], back[1] - p[1]) < 1e-9);
  }
  const a = toSite([0, 165]), b = toSite([1000, 165]);
  assert.ok(Math.abs(Math.hypot(b[0] - a[0], b[1] - a[1]) - 1000) < 1e-9);
  assert.ok(Math.abs(Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180 / Math.PI + 360 - 224.86) < 1e-9, 'the runway lies on 045 and 225, as the real one does');
  assert.deepEqual(toSite([0, -40]).map(v => +v.toFixed(9)), [0, -40], 'the middle of the flight line is where the FIGHTERS anchor has always been');
});

test('Fiery Cross thermal views separate the cooler coral fill from the paved runway and aprons', () => {
  for (const scene of Object.values(whole)) {
    const {lands} = ground(scene);
    const fill = lands.filter(l => l.kind === 'fill');
    const paved = lands.filter(l => l.kind === 'concrete' && l.edge === 'none');
    assert.ok(fill.length >= 4 && paved.length >= 4);
    for (const bed of fill) for (const slab of paved) {
      assert.ok(slab.ir - bed.ir >= .1, 'unsealed fill should be cooler than concrete');
      assert.ok(bed.sar > slab.sar, 'keep the rougher radar return of the coral');
    }
  }
});

test('the north spit has a continuous salt-grass finish and the patrol lane clears the fill', () => {
  for (const [key, scene] of Object.entries(whole)) {
    const site = ground(scene);
    const fill = site.lands.filter(l => l.kind === 'fill' && l.finish);
    const layers = fill.filter(l=>l.finish!==revetmentFinish);
    const walls = fill.filter(l=>l.finish===revetmentFinish);
    assert.equal(walls.length,2);                             // the two stone jetties
    for(const wall of walls) {
      const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
      wall.mesh.material.onBeforeCompile(shader);
      assert.ok(shader.fragmentShader.includes('nextRock'));
    }
    assert.equal(layers.length, 2);
    for (const layer of layers) {
      const shader = {uniforms:{}, vertexShader:'#include <begin_vertex>',
        fragmentShader:'#include <common>\n#include <color_fragment>'};
      layer.mesh.material.onBeforeCompile(shader);
      const [x, z] = toSite(fromStation([0, 0]), SITES[key]), near = shader.uniforms.wfSpit.value.toArray();
      assert.ok(Math.hypot(near[0] - x, near[1] - z) < 1e-6 && Math.abs(Math.hypot(near[2], near[3]) - 1) < 1e-9);
      assert.ok(shader.fragmentShader.includes('wfPlot') && !shader.fragmentShader.includes('/*wf-site-finish*/'));
    }
    for (const p of [[-331,60], [-270,-200], [180,-222], [255,-60], [-40,110]]) {
      const xy = toSite(fromStation(p),SITES[key]);
      assert.ok(site.heightAt(...xy) < 2.64, 'the low patrol road must remain visible');
    }
  }
});

test('the island drawn from either site is the same ground, the same works and the same reef', () => {
  const f = ground(whole.FIGHTERS), r = ground(whole.RADARS);
  assert.equal(f.lands.length, r.lands.length);
  // the surface at a lattice of island points: sea, stone slope, fill, pavement, quay
  let land = 0, sea = 0, worst = 0;
  for (let u = -2207; u <= 2100; u += 60) for (let v = -1003; v <= 500; v += 30) {            // (off the round numbers the pavements' edges are drawn on)
    const hf = f.heightAt(...toSite([u, v], SITES.FIGHTERS)), hr = r.heightAt(...toSite([u, v], SITES.RADARS));
    worst = Math.max(worst, Math.abs(hf - hr)); if (hf > 0) land++; else sea++;
  }
  assert.ok(worst < .02, `heights differ by up to ${worst}`);
  assert.ok(land > 400 && sea > 1500);
  const levels = [[[0, 0], 2.9, 'the apron'], [[-1000, 165], 2.9, 'the runway'], [[700, 75], 2.9, 'the taxiway'], [[1100, -20], 2.9, 'the second apron'], [[0, -300], 2.6, 'the fill of the base'], [[1000, -250], 3, 'the harbour quay'],
    [onIsland([1100, 918]), 2.6, 'the arm'], [onIsland([-1757, 196]), 2.6, 'the south-western end'], [onIsland([1000, 560]), 0, 'the great basin'], [onIsland([647, 500]), 3, 'its quay'],
    [[1000, -320], 0, 'the harbour basin'], [[0, -1000], 0, 'the sea'], [fromStation(PADS[0]), 2.8, 'the graded ground of the first pad'], [fromStation(PADS[1]), 2.8, 'and of the second']];
  for (const [p, h, what] of levels) for (const [g, key] of [[f, 'FIGHTERS'], [r, 'RADARS']]) assert.ok(Math.abs(g.heightAt(...toSite(p, SITES[key])) - h) < 1e-6, `${what} from ${key}`);
  // the fixed works, vertex for vertex, once the 548 m and 1,668 m between the two origins are taken out
  const pf = solid(whole.FIGHTERS).geometry.attributes.position, pr = solid(whole.RADARS).geometry.attributes.position;
  assert.equal(pf.count, pr.count);
  let apart = 0;
  for (let i = 0; i < pf.count; i += 7) apart = Math.max(apart, Math.abs(pf.getX(i) - pr.getX(i) - EAST), Math.abs(pf.getZ(i) - pr.getZ(i) - SOUTH), Math.abs(pf.getY(i) - pr.getY(i)));
  assert.ok(apart < .002, `works differ by up to ${apart} m`);
  assert.deepEqual(named(whole.FIGHTERS.group, 'works')[0].children.map(c => c.name), named(whole.RADARS.group, 'works')[0].children.map(c => c.name));
  // the reef: a flat a few metres down round the island, deeper water off the harbour mouth, the open sea beyond
  for (const [p, test_, what] of [[onIsland([0, -260]), c => c.depth < 12 && c.reef > .5, 'the shelf on the seaward side'], [onIsland([0, 990]), c => c.depth < 8 && c.reef > .5, 'and under the south-eastern wall'], [onIsland([1960, 300]), c => c.depth < 12 && c.reef > .5, 'coral ground off the station'], [onIsland([1000, 560]), c => c.depth > 15, 'the dredged basin'],
    [[1000, -470], c => c.depth > 6, 'deeper water off the harbour'], [[0, -2400], c => c.depth > 60, 'the open sea'], [onIsland([0, -1500]), c => c.depth > 60, 'and to seaward']])
    for (const [g, key] of [[f, 'FIGHTERS'], [r, 'RADARS']]) assert.ok(test_(g.chart.at(...toSite(p, SITES[key]))), `${what} from ${key}: ${JSON.stringify(g.chart.at(...toSite(p, SITES[key])))}`);
  // the craft in the harbour and the trees
  const craft = (scene, key) => scene.group.children.filter(o => o.userData.kind).map(s => [s.userData.kind, ...toIsland([s.position.x, s.position.z], SITES[key]).map(Math.round)]);
  assert.deepEqual(craft(whole.FIGHTERS, 'FIGHTERS'), craft(whole.RADARS, 'RADARS'));
  assert.equal(craft(whole.FIGHTERS, 'FIGHTERS').length, 3);
  const trees = scene => named(scene.group, 'trees').reduce((n, t) => n + (t.geometry?.attributes.position.count || 0), 0);
  assert.ok(trees(whole.FIGHTERS) > 0 && trees(whole.FIGHTERS) === trees(whole.RADARS));
});

test('it is the island the place is: a 3,000 m runway along the seaward side of a slender reclaimed island, the base beside it, the new works at its north-eastern corner', () => {
  const us = OUTLINE.map(p => p[0]), vs = OUTLINE.map(p => p[1]);
  assert.ok(Math.max(...us) - Math.min(...us) > 3500 && Math.max(...us) - Math.min(...us) < 4000 && Math.max(...vs) - Math.min(...vs) < 1350);
  const stripes = inIsland(whole.FIGHTERS, 'FIGHTERS', (u, v, y) => Math.abs(y - .36) < .005 && Math.abs(Math.abs(v - 165) - 28.5) < .6);
  assert.ok(Math.abs(stripes.max.x - stripes.min.x - 3000) < 30, 'a runway of about 3,000 m');
  assert.ok(inIsland(whole.FIGHTERS, 'FIGHTERS').max.y > 30, 'a control tower tall enough to throw a shadow');
  // the base is built on from end to end: nothing like bare sand
  for (const [u0, u1] of [[650, 900], [900, 1150], [1150, 1400], [1400, 1620], [-600, -300], [-300, 0]]) assert.ok(inIsland(whole.RADARS, 'RADARS', (u, v, y) => u > u0 && u < u1 && v < 40 && y > 4).max.y > 6, `buildings between u = ${u0} and ${u1}`);
  // every pad and all the graded ground lie on the island, clear of its edge
  const inside = (x, z) => { let hit = false; for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) { const [xi, zi] = OUTLINE[i], [xj, zj] = OUTLINE[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) hit = !hit; } return hit; };
  for (const [x, z] of PADS) for (const [dx, dz] of [[-60, -60], [60, -60], [60, 60], [-60, 60]]) assert.ok(inside(...fromStation([x + dx, z + dz])));
  // each site's own frame still shows what its worksheet asks about: the apron's stands, and both pads
  for (const u of [-150, 150]) for (const v of [-80, 0]) { const [x, z] = toSite([u, v]); assert.ok(Math.abs(x) < 560 && Math.abs(z) < 410, 'every stand is inside the FIGHTERS frame'); }
  // (the RADARS picture is centred on the middle of its works, a kilometre from the point the rule names)
  assert.deepEqual(RADARS_AT, STATION_FROM_RADARS);
  for (const p of PADS) { const [x, z] = atStation(p); assert.ok(Math.abs(x - RADARS_AT[0]) < 640 && Math.abs(z - RADARS_AT[1]) < 390); }
});

test('FIGHTERS: eight aircraft-sized objects on the apron in every variant, and nothing of the airfield standing among them', () => {
  assert.deepEqual(TARGETS.FIGHTERS.observables[0].truth, {true: 2, benign: 2, different: 2});
  const count = {true: 32, benign: 8, different: 11};         // eight aircraft with a bowser and two trolleys each; eight decoys; eight drones and three vans
  for (const variant of VARIANTS) for (const shared of [false, true]) {
    const scene = variant === 'true' && !shared ? whole.FIGHTERS : build('FIGHTERS', variant, {shared}), [apron] = named(scene.group, 'apron');
    assert.deepEqual(scene.evidence, [{x: 0, z: -40, r: 230}]);
    assert.equal(apron.children.length, count[variant], `${variant}${shared ? ', shared' : ''}`);
    assert.equal(apron.position.y, 2.9);
    // where they stand, in island metres: on the two rows of stands, and so inside the evidence circle
    scene.group.updateMatrixWorld(true);
    const places = apron.children.map(c => c.getWorldPosition(new THREE.Vector3()));
    for (const p of places) { const [u, v] = toIsland([p.x, p.z]); assert.ok(Math.abs(u) < 240 && v > -140 && v < 20, `${u}, ${v}`); assert.ok(Math.hypot(p.x, p.z + 40) < 230); }
    if (!shared) {
      assert.equal(solid(scene).geometry.attributes.position.count, solid(whole.FIGHTERS).geometry.attributes.position.count, 'the island does not change with the variant');
      // The works' origin is the fill's surface; the pavement is 0.3 m above it. Paint and joints lie flat; anything taller would be an object on the apron.
      assert.ok(inIsland(scene, 'FIGHTERS', (u, v, y) => y > .5 && Math.abs(u) < 296 && v > -160 && v < 36).isEmpty());
    }
  }
});

test('RADARS: two new pads whatever stands on them; revetted except where the work is benign; trenches only to the radars', () => {
  assert.deepEqual(TARGETS.RADARS.observables[1].truth, {true: 0, benign: 1, different: 0});
  const extent = mesh => new THREE.Box3().setFromBufferAttribute(mesh.geometry.attributes.position);
  for (const variant of VARIANTS) for (const ccd of [false, true]) for (const shared of [false, true]) {
    const scene = variant === 'true' && !ccd && !shared ? whole.RADARS : build('RADARS', variant, {ccd, shared}), pads = named(scene.group, 'pad'), label = `${variant}${ccd ? '+ccd' : ''}${shared ? ', shared' : ''}`;
    assert.equal(pads.length, 2, label);
    assert.deepEqual(pads.map(p => [p.position.x, p.position.z]), [[-150, -120], [130, -110]]);
    assert.deepEqual(pads.map(p => [p.position.x, p.position.z]), PADS);
    assert.deepEqual(scene.evidence, PADS.map(p => { const [x, z] = atStation(p); return {x, z, r: 55}; }));
    for (const pad of pads) assert.equal(extent(pad).max.y > 4, variant !== 'benign', 'berms only where the worksheet says revetted');
    assert.equal(named(scene.group, 'dome').length, variant === 'benign' && !ccd ? 1 : 0, label);
    assert.equal(named(scene.group, 'plant').length, variant === 'benign' && !ccd ? 1 : 0, label);
    assert.equal(named(scene.group, 'cable runs').length, variant === 'true' && !ccd ? 1 : 0, 'cable trenches and the generator hut are drawn for the radars, and not under camouflage');
    assert.equal(named(scene.group, 'pads')[0].children.length, ccd ? 6 : {true: 6, benign: 4, different: 8}[variant], label);
    if (!shared) {
      assert.equal(solid(scene).geometry.attributes.position.count, solid(whole.RADARS).geometry.attributes.position.count, 'the island does not change with the variant or with camouflage');
      // nothing round like a tank or a radome, and nothing tall, in the fixed scenery of the head: those are the benign answer
      const p = solid(scene).geometry.attributes.position; let tall = 0;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 6) { const [u, v] = toIsland([p.getX(i), p.getZ(i)], SITES.RADARS), [u0, v0] = fromStation([0, 0]), x = v0 - v, z = u - u0; if (Math.abs(x) < 330 && z > -235 && z < 90) tall++; }
      assert.equal(tall, 0, 'nothing tall on the head but what the variant puts on the pads');
    }
  }
});

test('a scene built shared adds what is its own and none of the place: no sea, land, reef, trees, craft or fixed works', () => {
  for (const key of ['FIGHTERS', 'RADARS']) for (const variant of VARIANTS) for (const ccd of [false, true]) {
    const scene = build(key, variant, {ccd, shared: true}), full = variant === 'true' && !ccd ? whole[key] : build(key, variant, {ccd}), label = `${key}/${variant}${ccd ? '+ccd' : ''}`;
    assert.equal(ground(scene).lands.length, 0, label);
    assert.equal(ground(scene).sea.length, 0, label);
    assert.ok(ground(scene).chart.at(0, 0).depth > 60, 'it charts no shoal either');
    for (const name of ['works', 'land', 'trees', 'sea']) assert.equal(named(scene.group, name).length, 0, `${label}: no ${name}`);
    assert.equal(scene.group.children.filter(o => o.userData.kind || o.userData.sea).length, 0, label);
    assert.deepEqual(scene.group.children.map(c => c.name), key === 'FIGHTERS' ? ['apron'] : ['station'], label);
    if (key === 'RADARS') assert.deepEqual(named(scene.group, 'station')[0].children.map(c => c.name), variant === 'true' && !ccd ? ['pads', 'cable runs'] : ['pads'], label);
    // and what is its own is exactly what the whole build has: the same objects in the same places
    assert.deepEqual(scene.evidence, full.evidence);
    const own = s => { s.group.updateMatrixWorld(true); const out = []; for (const name of ['apron', 'pads', 'cable runs']) for (const o of named(s.group, name)) o.traverse(c => { if (c.isMesh) { const p = c.getWorldPosition(new THREE.Vector3()); out.push([c.geometry.attributes.position.count, +p.x.toFixed(4), +p.y.toFixed(4), +p.z.toFixed(4)]); } }); return out; };
    assert.deepEqual(own(scene), own(full), label);
    scene.dispose();
  }
});

test('one scene whole and the other shared, 548 m east and 1,668 m north apart, put the pads and the aircraft on the ground at the right height', () => {
  // FIGHTERS draws the island; RADARS adds its pads. A point of the RADARS scene is 548 m east and 1,668 m north of the same point of FIGHTERS.
  const island = ground(whole.FIGHTERS);
  for (const variant of VARIANTS) {
    const radars = build('RADARS', variant, {shared: true}), [pads] = named(radars.group, 'pads');
    assert.equal(pads.position.y, 2.8);
    for (const pad of named(radars.group, 'pad')) for (const [dx, dz] of [[0, 0], [-31, -31], [31, -31], [31, 31], [-31, 31], [-44, 0], [44, 0], [0, -44]])
      assert.ok(Math.abs(island.heightAt(...toSite(fromStation([pad.position.x + dx, pad.position.z + dz]))) - pads.position.y) < 1e-6, 'a pad and its berms stand on the graded ground');
    for (const run of named(radars.group, 'cable runs')) assert.equal(run.position.y, 2.8);
  }
  // RADARS draws the island; FIGHTERS adds what is on the apron.
  const other = ground(whole.RADARS);
  for (const variant of VARIANTS) {
    const fighters = build('FIGHTERS', variant, {shared: true}), [apron] = named(fighters.group, 'apron');
    fighters.group.updateMatrixWorld(true);
    for (const c of apron.children) { const p = c.getWorldPosition(new THREE.Vector3());
      assert.ok(Math.abs(other.heightAt(p.x - EAST, p.z - SOUTH) - apron.position.y) < 1e-6, 'every object on the apron stands on the apron');
      for (const [dx, dz] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) assert.ok(Math.abs(other.heightAt(p.x + dx - EAST, p.z + dz - SOUTH) - 2.9) < 1e-6, 'with pavement all round it'); }
  }
  // and the same the other way about: each scene's own things stand on its own island exactly as on the other's
  const pad = atStation(PADS[0]), [x, z] = toSite([-150, -80]);
  assert.ok(Math.abs(other.heightAt(...pad) - island.heightAt(pad[0] + EAST, pad[1] + SOUTH)) < 1e-6 && Math.abs(island.heightAt(x, z) - other.heightAt(x - EAST, z - SOUTH)) < 1e-6);
});

test('the service road to the gate has lights clear of both roads in either scene', () => {
  const matrix = new THREE.Matrix4();
  for (const [key,scene] of Object.entries(whole)) {
    const [mesh] = named(scene.group,'boulevard lights');
    // the last leg of the road, from the bend by the basin to the gate, in the works' own metres
    const gate=[-40,119], [bu,bv]=onIsland([1398,322]), [u0,v0]=fromStation([0,0]), bend=[v0-bv,bu-u0];
    let count=0;
    for (let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix);
      const [u,v]=toIsland([matrix.elements[12],matrix.elements[14]],SITES[key]), x=v0-v, z=u-u0;
      const along=[gate[0]-bend[0],gate[1]-bend[1]], length=Math.hypot(...along);
      const s=((x-bend[0])*along[0]+(z-bend[1])*along[1])/length, off=Math.abs((x-bend[0])*along[1]-(z-bend[1])*along[0])/length;
      if (s<20 || s>length || off>12) continue;
      assert.ok(off>5.25 && off<7,'light on haul lane at '+[x,z,s,off]);
      count++;
    }
    assert.ok(count>=1);
  }
});

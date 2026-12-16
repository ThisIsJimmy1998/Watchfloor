// The country round the stationary sites (country-places.js, scenes-hainan.js): Sanya and Yulin at the south tip of
// Hainan. It is no requirement: it holds no evidence, it leaves each requirement scene's ground to that scene and
// stands nothing inside a site's frame, it is the same whatever way it is built, and it costs nothing in a picture
// that cannot see it.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {world} from './helpers.js';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {countryPlaces, countriesInView, withCountries, layoutOf, REF} = await import('../src/country-places.js');
const {buildCountryScene, baseGround, subsGround} = await import('../src/scenes-hainan.js');
const {buildTargetScene} = await import('../src/target-scenes.js');
const {simulate} = await import('../src/game.js');
const {sightOf} = await import('../src/blue-sight.js');
const {viewOfShot} = await import('../src/sensor-aim.js');
const {toLocal, toGeo} = await import('../src/world-frame.js');
const {mainlandOf} = await import('../src/world-ground.js');
const {km} = await import('../src/geo.js');

// Exercises with the requirements at Yulin in each of the ways the exercises hold them (AMPHIB and SORTIE never together).
const SITE = {AMPHIB: [18.221, 109.563, 2400], SORTIE: [18.196, 109.558, 4200], SUBS: [18.203, 109.694, 2000]};
const withKeys = keys => ({...world, pirs: [...world.pirs.filter(p => !SITE[p.key]), ...keys.map((key, i) => ({...world.pirs.find(p => p.key === 'SUBS'), id: 'Y-' + i, key, lat: SITE[key][0], lon: SITE[key][1], extent_m: SITE[key][2]}))]});
const EXERCISES = {'SORTIE+SUBS': world, 'AMPHIB+SUBS': withKeys(['AMPHIB', 'SUBS']), AMPHIB: withKeys(['AMPHIB']), SUBS: withKeys(['SUBS'])};
const built = new Map();
const country = name => { if (!built.has(name)) { const w = EXERCISES[name], scn = buildCountryScene(countryPlaces(w)[0], w); scn.finish(); built.set(name, scn); } return built.get(name); };
const triangles = g => { let n = 0; g.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return n; };

test('Subic has a working waterfront, open water and the opposite bank of the bay', async () => {
  const {coastField} = await import('../src/world-ground.js');
  const {frameFor} = await import('../src/world-frame.js');
  const place = countryPlaces(world).find(p => p.country === 'SUBIC');
  const scene = buildTargetScene(place), ground = scene.group.userData.ground;
  assert.deepEqual(scene.evidence, []);
  assert.ok(countriesInView(world, {at: place, orbital: true, extent: 4000}).includes(place));
  assert.equal(ground.heightAt(180, 120), 3.8, 'loading apron');
  assert.equal(ground.heightAt(40, -150), 0, 'water between arms');
  assert.ok(ground.chart.at(720, 0).shore > 200);
  assert.ok(triangles(scene.group) < 190000);
  const frame = frameFor(world, place), pos = toLocal(frame, place);
  const coast = coastField(frame, pos.x, pos.z, [{...mainlandOf(ground), ...pos}]);
  for (const [metres, land] of [[-3500, true], [2600, false], [11000, true]]) {
    assert.equal(coast.at(pos.x + metres, pos.z).shore < 0, land);
  }
  scene.dispose();
});

test('the place copies each Yulin scene\'s ground exactly where that scene lays it, and leaves it to the scene', () => {
  for (const [name, w] of Object.entries(EXERCISES)) {
    const lay = layoutOf(w);
    for (const pir of w.pirs.filter(p => SITE[p.key])) {
      const scene = buildTargetScene(pir), own = scene.group.userData.ground.lands.find(l => l.mainland).points;
      const mine = pir.key === 'SUBS' ? subsGround() : baseGround().map(([x, z]) => [x, z + (pir.key === 'SORTIE' ? -1000 : 0)]);
      assert.equal(mine.length, own.length, `${name}: ${pir.key}`);
      mine.forEach((p, i) => { assert.ok(Math.abs(p[0] - own[i][0]) < 1e-9 && Math.abs(p[1] - own[i][1]) < 1e-9, `${name}: ${pir.key} point ${i}`); });
      scene.dispose();
    }
    // the place's own point is half-way between the base and the submarine base
    const site = key => { const p = toLocal(REF, w.pirs.find(q => q.key === key) || {lat: SITE[key][0], lon: SITE[key][1]}); return [p.x, p.z]; };
    const main = lay.main || 'AMPHIB', a = site(main), b = site('SUBS');
    assert.ok(Math.hypot(lay.origin[0] - (a[0] + b[0]) / 2, lay.origin[1] - (a[1] + b[1]) / 2) < 1e-6, name);
  }
});

test('the place is no requirement: no evidence, no hulls, nothing standing in any site\'s frame, and the scenes\' ground left to them', () => {
  for (const name of ['SORTIE+SUBS', 'AMPHIB+SUBS']) {
    const w = EXERCISES[name], place = countryPlaces(w)[0], scn = country(name), frameOf = pir => { const p = toLocal(place, pir); return [p.x - pir.extent_m / 2, p.z - pir.extent_m / 2, p.x + pir.extent_m / 2, p.z + pir.extent_m / 2]; };
    assert.deepEqual(scn.evidence, []); assert.deepEqual(scn.hulls, []);
    scn.group.updateMatrixWorld(true);
    for (const pir of w.pirs.filter(p => SITE[p.key])) {
      const [x0, z0, x1, z1] = frameOf(pir), v = new THREE.Vector3();
      let inside = 0;
      scn.group.traverse(o => { if (!(o.isMesh || o.isPoints) || o.parent?.name === 'Yulin Naval Base') return; const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.x > x0 && v.x < x1 && v.z > z0 && v.z < z1) inside++; } });
      assert.equal(inside, 0, `${name}: nothing of the place stands in ${pir.key}'s frame`);
    }
    // its mainland runs on to the north and west of its box; the sea is open to the south and east
    const m = mainlandOf(scn.group.userData.ground);
    assert.deepEqual(m.cut, [true, true, false, false], name);
    // it gives the sea no chart: the scenes keep theirs, the world reads its coast from the place's mainland
    assert.ok(!(scn.group.userData.ground.chart.cols > 1), name);
  }
});

test('the place is a pure function of the exercise', () => {
  const w = EXERCISES['AMPHIB+SUBS'], b = country('AMPHIB+SUBS'), a = buildCountryScene(countryPlaces(w)[0], w);
  assert.ok(!a.pending, 'a second scene of the same place gets all of it at once');
  const arrays = s => { const out = []; s.group.traverse(o => { if (o.isMesh || o.isPoints) out.push(o.name + ':' + o.geometry.attributes.position.count + ':' + o.geometry.attributes.position.array.slice(0, 600).join()); }); return out; };
  assert.deepEqual(arrays(a), arrays(b));
  a.dispose();
  // with neither of the base's requirements in the exercise, the place lays the base itself, empty
  const alone = country('SUBS');
  assert.ok(alone.group.children.some(o => o.name === 'Yulin Naval Base'));
  assert.ok(!country('AMPHIB+SUBS').group.children.some(o => o.name === 'Yulin Naval Base'));
  assert.ok(triangles(country('AMPHIB').group) > 500000);
});

test('the place costs nothing in a picture that cannot see it, and stands in every picture that can', () => {
  const sim = simulate(world, {orders: []}), place = countryPlaces(world)[0];
  // every requirement's own picture away from Hainan, from a satellite and from a turret over it: no place
  for (const pir of world.pirs.filter(p => !SITE[p.key])) {
    const view = {at: {lat: pir.lat, lon: pir.lon}, orbital: true, mode: 'EO', extent: Math.max(pir.extent_m, 40000)};
    // (Sanya and the sites are nowhere near; the reefs stand only about their own requirements)
    const near = v => countriesInView(world, v).filter(p => !(p.reef && km(p, pir) < 40));
    assert.deepEqual(near(view), [], pir.id);
    // (from a turret the Batanes may stand on the horizon, but never within 30 km of the requirement)
    assert.deepEqual(near({...view, orbital: false, extent: 6000, free: {lat: pir.lat, lon: pir.lon, alt: 7600}}).filter(p => !(p.island && km(p, pir) > 30)), [], pir.id + ' from a turret over it');
  }
  // the pictures at Yulin have it, whichever way they are taken
  for (const key of ['SORTIE', 'SUBS']) {
    const pir = world.pirs.find(p => p.key === key), view = {at: {lat: pir.lat, lon: pir.lon}, orbital: true, mode: 'EO', extent: pir.extent_m};
    assert.ok(countriesInView(world, view).some(p => p.key === 'COUNTRY_SANYA'), key);
    assert.ok(countriesInView(world, {...view, mode: 'SAR', orbital: false}).some(p => p.key === 'COUNTRY_SANYA'), key + ' by radar');
  }
  // a free look toward it from 50 km off has it; from 100 km off it does not
  const off = toGeo(place, place.box[2] + 50000, 0);
  assert.equal(countriesInView(world, {at: off, free: {...off, alt: 7500}, orbital: false, extent: 9000}).length, 1);
  assert.equal(countriesInView(world, {at: toGeo(place, 120000, 0), free: {...toGeo(place, 120000, 0), alt: 7500}, orbital: false, extent: 9000}).length, 0);
  // through the console's own sights: a satellite over the theatre adds it only where it can see it
  for (let t = 0; t < world.duration; t += 3600) for (const sat of world.satellites.slice(0, 3)) {
    const s = sightOf(world, sim, sat, t, {size: {width: 1920, height: 1200}});
    if (!s.ok) continue;
    const has = s.view.scenes.some(x => x.pir.country), sees = countriesInView(world, {...s.view, scenes: []}).length > 0;
    assert.equal(has, sees, `${sat.id} at ${t}`);
  }
  // an exposure drawn again at the desk stands the same country
  const pir = world.pirs.find(p => p.key === 'SUBS'), again = viewOfShot(world, sim, {pir: pir.id, mode: 'EO', t: 1000, orbital: true, azimuth: 0, elevation: 60, slantKm: 600, gsd: .5, extent: pir.extent_m, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200}});
  assert.ok(again.scenes.some(x => x.pir.country));
  assert.deepEqual(withCountries(world, {at: {lat: 12, lon: 115}, orbital: true, mode: 'EO', extent: 5000, scenes: []}).scenes, []);
});

test('the place leaves its height to the picture (a free look curves the world per vertex), and its lamps follow the dusk', () => {
  const scn = country('SORTIE+SUBS'), parent = new THREE.Group(), sortie = new THREE.Group(); sortie.name = 'SORTIE';
  parent.add(sortie, scn.group); sortie.position.y = -14; scn.group.position.y = -9;
  scn.animate(0);
  // (earth-curve.js lowers every vertex by its own distance from the point looked at: nothing here holds or moves a scene)
  assert.equal(scn.group.position.y, -9); assert.equal(sortie.position.y, -14);
  // lamps come on with the dusk at the place
  const lamps = scn.group.getObjectByName('country lights');
  const at = h => { const t = ((((h - countryPlaces(world)[0].lon / 15) % 24) + 24) % 24) * 3600; scn.animate(t); return lamps.material.uniforms.uNight.value; };
  assert.equal(at(12), 0); assert.ok(at(22) > .99);
});

test('with no requirement at the base the place lays the base and still lays all of its own ground', () => {
  const alone = country('SUBS'), full = country('AMPHIB+SUBS'), lands = s => s.group.userData.ground.lands.length;
  assert.equal(lands(alone), lands(full));
  assert.ok(mainlandOf(alone.group.userData.ground));
  const base = alone.group.getObjectByName('Yulin Naval Base');
  assert.ok(base.userData.ground.lands.some(l => l.mainland), 'the base on ground of its own');
});

test('the place is built in slices: its ground at once, the rest a slice a frame, the same slices in the same order', () => {
  const w = withKeys(['SORTIE']), place = countryPlaces(w)[0];
  const t0 = performance.now(), scn = buildCountryScene(place, w), first = performance.now() - t0;
  const names = () => { const out = []; scn.group.traverse(o => { if (o.isMesh) out.push(o.name); }); return out; };
  assert.ok(scn.pending, 'something is left to add');
  assert.ok(names().filter(n => n === 'land').length > 10, 'the ground is laid at once');
  assert.ok(!names().includes('city') && !names().includes('trees'));
  let frames = 0, worst = 0;
  while (scn.pending && frames < 100) { const t = performance.now(); scn.animate(frames++); worst = Math.max(worst, performance.now() - t); }
  assert.ok(!scn.pending && frames < 40, `${frames} frames`);
  assert.ok(names().includes('city') && names().includes('trees') && names().includes('farmland'));
  // (generous bounds: the machine the tests run on is shared and slow)
  assert.ok(first < 4000 && worst < 1500, `first ${first.toFixed(0)} ms, worst slice ${worst.toFixed(0)} ms`);
});

// ---------------------------------------------------------------- the air-defence and laser sites in the world
test('the Threat panel\'s batteries and laser sites stand on land, clear of every requirement\'s frame, doing what the watch says', async () => {
  const {threatPlaces} = await import('../src/country-places.js');
  const {buildSiteScene} = await import('../src/scenes-sites.js');
  const {landAt} = await import('../src/region.js');
  const {km} = await import('../src/geo.js');
  const places = threatPlaces(world);
  assert.deepEqual(places.map(p => p.site.id).sort(), ['HQ9-XW', 'HQ9-YL', 'LASER-ST', 'LASER-WC', 'LASER-ZJ', 'S400-ZJ'], 'every battery and laser site the viewer shows but the one on Fiery Cross Reef');
  for (const p of places) {
    assert.ok(landAt(p.lat, p.lon) || p.site.id === 'HQ9-YL', p.key + ' on land');
    assert.ok(p.moved < 6000, p.key + ' near where the panel puts it');
    for (const pir of Object.entries(SITE).map(([key, [lat, lon, extent]]) => ({key, lat, lon, extent}))) assert.ok(km(p, pir) * 1000 > pir.extent / 2 + 250, `${p.key} clear of ${pir.key}`);
    const scn = buildSiteScene(p, world);
    assert.deepEqual(scn.evidence, []);
    // driven by the watch: launchers up as the readiness says, the radar on its aircraft; the laser's beam on its pass
    if (p.threat === 'sam') {
      const packs = []; scn.group.traverse(o => { if (o.name === 'canister pack') packs.push(o); });
      p.stateAt = () => ({erected: 3, tracking: {bearing: 90}}); scn.animate(5000);
      assert.equal(packs.length, 4);
      assert.equal(packs.filter(m => Math.abs(m.rotation.z - Math.PI / 2) < 1e-6).length, 3, 'three of four launchers erected');
      p.stateAt = () => ({erected: 0, tracking: null}); scn.animate(5000);
      assert.equal(packs.filter(m => Math.abs(m.rotation.z) < 1e-6).length, 4, 'none erected');
    } else {
      const beam = scn.group.getObjectByName('beam');
      p.stateAt = () => ({tracking: {bearing: 120, elevation: 40}, firing: {strength: .5}}); scn.animate(100);
      assert.ok(beam.visible);
      p.stateAt = () => ({tracking: null, firing: null}); scn.animate(100);
      assert.ok(!beam.visible);
    }
    p.stateAt = null; scn.dispose();
  }
});

test('the reefs beyond their scenes: Fiery Cross Reef\'s long reef and anchorage, Scarborough\'s wrecks, clear of every frame', async () => {
  const {reefPlaces, countriesInView} = await import('../src/country-places.js');
  const {buildReefScene} = await import('../src/scenes-reefs.js');
  const FRAMES = {RADARS: [9.563, 112.893, 1400], FIGHTERS: [9.548, 112.888, 1200], MILITIA: [15.135, 117.742, 2200], DREDGE: [15.108, 117.826, 2400]};
  for (const place of reefPlaces()) {
    const scn = buildReefScene(place), v = new THREE.Vector3();
    assert.deepEqual(scn.evidence, []);
    scn.group.updateMatrixWorld(true);
    for (const [key, [lat, lon, extent]] of Object.entries(FRAMES)) {
      const c = toLocal(place, {lat, lon}); let inside = 0;
      scn.group.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (Math.abs(v.x - c.x) < extent / 2 + 50 && Math.abs(v.z - c.z) < extent / 2 + 50) inside++; } });
      assert.equal(inside, 0, `${place.key} in ${key}'s frame`);
    }
    scn.dispose();
  }
  // and only in pictures that can see them
  assert.deepEqual(countriesInView(world, {at: {lat: 18.2, lon: 109.6}, orbital: true, mode: 'EO', extent: 40000}).filter(p => p.reef), []);
  assert.deepEqual(countriesInView(world, {at: {lat: 9.56, lon: 112.89}, orbital: true, mode: 'EO', extent: 1400}).map(p => p.key), ['REEF_FIERY']);
});

test('the Batanes: Batan with Basco, its strip and Iraya; Itbayat on its cliffs; Mavulis; each on its own island and standing where it can be seen', async () => {
  const {islandPlaces, countriesInView} = await import('../src/country-places.js');
  const {buildIslandScene} = await import('../src/scenes-batanes.js');
  for (const place of islandPlaces()) {
    const scn = buildIslandScene(place, world), box = new THREE.Box3().setFromObject(scn.group);
    assert.deepEqual(scn.evidence, []);
    if (place.island === 'BATAN') assert.ok(box.max.y > 950 && box.max.y < 1100, `Iraya stands about 1,009 m: ${box.max.y.toFixed(0)}`);
    if (place.island === 'ITBAYAT') assert.ok(scn.group.userData.ground.lands.some(l => l.edge === 'wall' && l.top >= 40), 'cliffs');
    scn.dispose();
  }
  // Batan is up in a free look from the channel; nothing of the islands in a picture of the channel's sites
  const chan = {lat: 21.30, lon: 121.55};
  assert.ok(countriesInView(world, {at: chan, free: {...chan, alt: 7500}, orbital: false, extent: 9000}).some(p => p.key === 'ISLE_BATAN'));
  assert.deepEqual(countriesInView(world, {at: chan, orbital: true, mode: 'EO', extent: 40000}).filter(p => p.island), []);
});

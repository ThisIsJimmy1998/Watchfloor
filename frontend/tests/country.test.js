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
const {buildCountryScene, baseGround, subsGround, _test: scenery} = await import('../src/scenes-hainan.js');
const {buildTargetScene} = await import('../src/target-scenes.js');
const {simulate} = await import('../src/game.js');
const {sightOf} = await import('../src/blue-sight.js');
const {viewOfShot} = await import('../src/sensor-aim.js');
const {toLocal, toGeo} = await import('../src/world-frame.js');
const {mainlandOf} = await import('../src/world-ground.js');
const {km} = await import('../src/geo.js');
const {eastSite, STANDS} = await import('../src/yulin-plan.js');
const {standsAt} = await import('../src/registration.js');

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
  const scene = buildTargetScene(place, false, {world: {...world, epoch: '2025-06-12T04:00:00Z'}});
  const ground = scene.group.userData.ground;
  assert.deepEqual(scene.evidence, []);
  assert.ok(countriesInView(world, {at: place, orbital: true, extent: 4000}).includes(place));
  assert.equal(ground.heightAt(180, 120), 3.8, 'loading apron');
  assert.equal(ground.heightAt(40, -150), 0, 'water between arms');
  const {arrivals, dispatchRoutes, freightApron, workLot} = await import('../src/subic-works.js');
  const {draft, hash} = await import('../src/target-works.js');
  const deck = draft();
  arrivals(deck);
  dispatchRoutes(deck);
  freightApron(deck);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++)
    workLot(deck, i, j, -1250 + 177 * i, -179 + 166 * j,
      95 + 51 * hash(i, j), 11 + 12 * hash(j, i));
  const works = deck.build(), seen = new Set();
  for (const part of works.children) {
    const p = part.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), key = x + '/' + z;
      if (seen.has(key)) continue;
      seen.add(key);
      assert.equal(ground.heightAt(x, z), 3.8, `cargo and approach lanes stay on the quay at ${key}`);
    }
    part.geometry.dispose();
  }
  // The workshop lane meets the three ramps on level ground. The
  // hillside roads stay on the narrow strip between the crest and beach.
  const {westStreets} = await import('../src/subic-routes.js');
  for (const {width, path} of westStreets) for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [u, v] = path[i];
    const len = Math.hypot(x - u, z - v), dx = (u - x) / len, dz = (v - z) / len;
    for (let k = 8; k <= len - 8; k += 8) for (const s of [-1, 1])
      assert.equal(ground.heightAt(x + k * dx - s * dz * width / 2, z + k * dz + s * dx * width / 2), 3);
  }
  const light = scene.group.getObjectByName('lighting');
  for (const hour of [0, 12, 0]) {
    scene.animate(hour * 3600);
    assert.equal(light.visible, hour === 12);
  }
  assert.deepEqual(mainlandOf(ground).cut, [true, true, false, true]);
  assert.ok(ground.chart.at(720, 0).shore > 200);
  assert.ok(triangles(scene.group) < 315000);
  assert.equal(scene.group.children.filter(o => o.name === 'works').length, 2,
    'buildings and roads stay merged');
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
      const at = STANDS[pir.key].point, mine = (pir.key === 'SUBS' ? subsGround() : baseGround()).map(([x, z]) => [x - at[0], z - at[1]]);
      assert.equal(mine.length, own.length, `${name}: ${pir.key}`);
      mine.forEach((p, i) => { assert.ok(Math.abs(p[0] - own[i][0]) < 1e-9 && Math.abs(p[1] - own[i][1]) < 1e-9, `${name}: ${pir.key} point ${i}`); });
      scene.dispose();
    }
    // the place's own point is half-way between the base and the submarine base
    const site = key => { const p = toLocal(REF, w.pirs.find(q => q.key === key) || {lat: SITE[key][0], lon: SITE[key][1]}); return [p.x, p.z]; };
    const a = site('SORTIE'), b = site('SUBS');
    assert.ok(Math.hypot(lay.origin[0] - (a[0] + b[0]) / 2, lay.origin[1] - (a[1] + b[1]) / 2) < 1e-6, name);
  }
});

test('the place is no requirement: no evidence, no hulls, nothing standing in any site\'s frame, and the scenes\' ground left to them', () => {
  for (const name of ['SORTIE+SUBS', 'AMPHIB+SUBS']) {
    const w = EXERCISES[name], place = countryPlaces(w)[0], scn = country(name), frameOf = pir => { const p = toLocal(place, standsAt(pir, pir)); return [p.x - pir.extent_m / 2, p.z - pir.extent_m / 2, p.x + pir.extent_m / 2, p.z + pir.extent_m / 2]; };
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

test('the bay fleet has one reflection sheet per view, clear of the surf and other craft', () => {
  for (const name of ['SORTIE+SUBS', 'AMPHIB+SUBS']) {
    const w = EXERCISES[name], first = country(name);
    const other = buildCountryScene(countryPlaces(w)[0], w);
    other.finish();
    const sheets = scn => scn.group.children.filter(o => o.name === 'hull reflections');
    assert.equal(sheets(other).length, 1);
    const sheet = sheets(other)[0];
    assert.notEqual(sheet.geometry, sheets(first)[0].geometry);
    const {position, wfSize} = sheet.geometry.attributes;
    assert.equal(position.count, 4 * (17 + 4), 'one reflection per fishing boat and moored craft');
    const centres = [];
    for (let j = 0; j < position.count; j += 4) {
      const x = .5 * (position.getX(j) + position.getX(j + 2));
      const z = .5 * (position.getZ(j) + position.getZ(j + 2));
      assert.ok(wfSize.getX(j) > wfSize.getY(j) && wfSize.getY(j) > 0);
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        assert.equal(other.group.userData.ground.heightAt(x + 50 * Math.cos(a), z + 50 * Math.sin(a)), 0);
      }
      assert.ok(centres.every(([u,v]) => Math.hypot(x-u,z-v) >= 69.99));
      centres.push([x,z]);
    }
    let disposed = 0;
    sheet.material.addEventListener('dispose', () => disposed++);
    other.dispose();
    assert.equal(disposed, 1);
  }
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
  const city = scn.group.getObjectByName('city');
  const street = scn.group.userData.ground.lands[0].mesh;
  let shared;
  for (const o of [city,street]) {
    const {vertexShader,fragmentShader} = THREE.ShaderLib.standard;
    const shader = {uniforms:{},vertexShader,fragmentShader};
    o.material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.wfDusk,lamps.material.uniforms.uNight);
    if (o === street) {
      const map = shader.uniforms.wfDistrict.value;
      assert.ok(map.isDataTexture && map.generateMipmaps);
      const cells = map.image.data;
      assert.ok(cells.includes(225) && cells.includes(24) && cells.includes(12));
      assert.match(shader.vertexShader, /wfSanyaXZ = position.xz/);
      assert.match(shader.fragmentShader, /texture2D\(wfDistrict/);
    }
    assert.equal(shader.vertexShader.match(/uniform mat4 wfLocal/g).length,1);
    const map = shader.uniforms.wfApronMap.value;
    assert.ok(map?.isDataTexture);
    if (shared) assert.equal(map,shared);
    shared = map;
  }
  assert.equal(scn.group.getObjectByName('country pools').visible,false);
  const pulse = lamps.geometry.attributes.wfPulse;
  assert.ok(Array.from({length:pulse.count}, (_,i) => pulse.getY(i)).includes(1));
  assert.equal(at(12),0);
});

test('with no requirement at the base the place lays the base and still lays all of its own ground', () => {
  const alone = country('SUBS'), full = country('AMPHIB+SUBS'), lands = s => s.group.userData.ground.lands.length;
  assert.equal(lands(alone), lands(full));
  assert.ok(mainlandOf(alone.group.userData.ground));
  const base = alone.group.getObjectByName('Yulin Naval Base');
  assert.ok(base.userData.ground.lands.some(l => l.mainland), 'the base on ground of its own');
  // The workshop street stands in the frame of the nested harbour.
  // The surrounding country must convert its own observation into it.
  const {x,z} = base.position;
  const [u,v] = eastSite(STANDS.SORTIE.point).point(175,-584);
  alone.animate(223,{x:x+u,z:z+v,radius:153,pixel:.22});
  assert.ok(base.getObjectByName('passing traffic')?.visible);
  assert.ok(base.getObjectByName('ground crew')?.visible);
  alone.animate(224,{x:x+9600,z:z-1000,radius:132,pixel:.22});
  assert.equal(base.getObjectByName('passing traffic').visible,false);
  assert.equal(base.getObjectByName('foot traffic').visible,false);
  alone.animate(0);
});

test('the place is built in slices: its ground at once, the rest a slice a frame, the same slices in the same order', () => {
  const w = withKeys(['SORTIE']), place = countryPlaces(w)[0];
  // Processor time, not the clock on the wall: with other jobs on the machine the wall counts their work as this one's.
  const spent = () => { const {user, system} = process.threadCpuUsage?.() ?? process.cpuUsage(); return (user + system) / 1000; };
  const t0 = spent();
  let scn = buildCountryScene(place, w);
  const first = spent() - t0, plan = scenery.planOf(layoutOf(w));
  const names = () => { const out = []; scn.group.traverse(o => { if (o.isMesh) out.push(o.name); }); return out; };
  assert.ok(scn.pending, 'something is left to add');
  assert.ok(names().filter(n => n === 'land').length > 10, 'the ground is laid at once');
  assert.ok(!names().includes('city') && !names().includes('trees'));
  let frames = 0, worst = 0;
  while (scn.pending && frames < 100) {
    const t = spent();
    scn.animate(frames++);
    worst = Math.max(worst, spent() - t);
    assert.equal(plan.heightAt, null, 'the shared plan releases each view’s land after sampling');
    if (frames === 2) {
      const partial = names();
      scn.dispose();
      scn = buildCountryScene(place, w);
      assert.deepEqual(names(), partial, 'a new view resumes the unfinished city');
    }
  }
  assert.equal(plan.work, null, 'the finished city releases its construction buffers');
  assert.ok(!scn.pending && frames < 40, `${frames} frames`);
  assert.ok(names().includes('city') && names().includes('trees') && names().includes('farmland'));
  // (generous bounds: the machine the tests run on is shared and slow)
  assert.ok(first < 4000 && worst < 1500, `first ${first.toFixed(0)} ms, worst slice ${worst.toFixed(0)} ms`);
  scn.dispose();
});

// ---------------------------------------------------------------- the air-defence and laser sites in the world
test('the Threat panel\'s batteries and laser sites stand on land, clear of every requirement\'s frame, doing what the watch says', async () => {
  const {threatPlaces} = await import('../src/country-places.js');
  const {buildSiteScene} = await import('../src/scenes-sites.js');
  const {landAt} = await import('../src/region.js');
  const {km} = await import('../src/geo.js');
const {eastSite, STANDS} = await import('../src/yulin-plan.js');
const {standsAt} = await import('../src/registration.js');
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
      scn.group.traverse(o => {
        if (!o.isMesh) return;
        const p = o.geometry.attributes.position, pose = new THREE.Matrix4();
        // Check each actual placement. The unplaced source mesh is in
        // model space and would otherwise be counted at the reef origin.
        for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
          if (o.isInstancedMesh) {
            o.getMatrixAt(j, pose);
            pose.premultiply(o.matrixWorld);
          } else pose.copy(o.matrixWorld);
          for (let i = 0; i < p.count; i++) {
            v.fromBufferAttribute(p, i).applyMatrix4(pose);
            if (Math.abs(v.x - c.x) < extent / 2 + 50 && Math.abs(v.z - c.z) < extent / 2 + 50) inside++;
          }
        }
      });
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

test('island relief follows the shore, grades both airstrips and leaves the rest of the sea alone', async () => {
  const {islandPlaces} = await import('../src/country-places.js');
  const {buildIslandScene} = await import('../src/scenes-batanes.js');
  const {mainlandOf} = await import('../src/world-ground.js');
  const {toLocal} = await import('../src/world-frame.js');
  for (const place of islandPlaces()) {
    const scene = buildIslandScene(place, world);
    try {
      const {ground} = scene.group.userData, coast = mainlandOf(ground);
      assert.deepEqual(coast.cut, [false, false, false, false], 'no shore may extend beyond its island');
      assert.ok(coast.reach > 0 && coast.reach < 1000);
      const mesh = scene.group.getObjectByName('relief'), g = mesh.geometry;
      let triangles = 0, draws = 0, instanced = 0, trees = 0;
      scene.group.traverse(o => {
        if (!o.isMesh) return;
        const n = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3;
        triangles += n;
        draws++;
        instanced += n * (o.count ?? 1);
        if (['woodland', 'village trees', 'village palms'].includes(o.name)) {
          assert.ok(o.isInstancedMesh && o.parent.isLOD && o.material.map?.generateMipmaps);
          assert.ok(o.instanceMatrix.array.every(Number.isFinite));
          assert.ok(o.boundingSphere.radius > 0);
          trees += o.count;
        }
      });
      if (place.island === 'MAVULIS') {
        const {padsOf} = await import('../src/geo-terrain.js');
        const [pad] = padsOf([{key:place.key, ground, x:0, z:0}], new Map(), mainlandOf);
        // The coarse height sample south of the rock extends to about
        // 1,335 m. Only the hand-built shore should rise inside its chart.
        assert.ok(pad.isle && pad.hole[3] > 1335);
        assert.deepEqual(pad.hole, pad.box.map((v,i) => v + (i < 2 ? -coast.reach : coast.reach)));
        const points = scene.group.getObjectByName('country lights');
        const {wfPulse,position} = points.geometry.attributes;
        const panes = [], path = [];
        for (let i = 0; i < position.count; i++) {
          if (wfPulse.getY(i) === 2) {
            const r = Math.hypot(position.getX(i), position.getZ(i));
            assert.ok(r > .58 * .17 * 14 && r < .62 * .17 * 14, 'lens clears the lantern glass');
            panes.push(wfPulse.getX(i));
          } else if (position.getZ(i) > 6) path.push(i);
        }
        assert.deepEqual(panes, Array.from({length:8}, (_,i) => i / 8));
        assert.ok(path.length >= 6, 'steady lamps on the path and porches');
        scene.animate(60123.25);
        const clock = points.material.uniforms.wfLampTime;
        assert.equal(clock.value, 60123.25 % 3600);
        assert.equal(points.material.uniforms.uNight.value, 1);
        scene.animate(9512);
        assert.equal(points.material.uniforms.uNight.value, 0);
        scene.animate(60123.25);
        assert.equal(clock.value, 60123.25 % 3600);
      }
      const [min, max] = {BATAN: [220000, 540000], ITBAYAT: [150000, 370000], MAVULIS: [35000, 95000]}[place.island];
      assert.ok(triangles >= min && triangles < max && draws <= 24, `${place.island} ${triangles} triangles and ${draws} meshes`);
      const [floor, cap] = {BATAN: [18500, 1400000], ITBAYAT: [12000, 850000], MAVULIS: [1200, 102000]}[place.island];
      assert.ok(trees >= floor && instanced < cap, `${place.island} ${trees} trees and ${instanced} triangles at full detail`);
      if (place.island !== 'BATAN') {
        const cliffs = scene.group.getObjectByName('sea cliffs').geometry;
        cliffs.computeBoundingBox();
        assert.ok(cliffs.boundingBox.min.y < 0 && cliffs.boundingBox.max.y > ground.lands[0].top, 'cliffs close the shore above and below the water');
      }
      const {position, normal, color, tone} = g.attributes;
      assert.ok(g.index?.count > 90000, place.island);
      assert.equal(color.count, position.count);
      assert.equal(tone.count, position.count);
      const field = place.island === 'BATAN' ? [20.4515, 121.980, 18, 625, 3.015] :
        place.island === 'ITBAYAT' ? [20.7215, 121.8095, 40, 482, 41.992] : null;
      let level = 0;
      const airport = field && toLocal(place, {lat: field[0], lon: field[1]});
      const yaw = field && field[2] * Math.PI / 180;
      let maxRise = 0;
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), z = position.getZ(i), y = position.getY(i);
        assert.ok(Number.isFinite(x + y + z) && normal.getY(i) >= 0);
        // The ground lookup tests the outline independently of the relief grid.
        if (i % 191 === 0) assert.ok(ground.heightAt(x, z) > 0, 'no fan of ground over the sea');
        if (!field) continue;
        const u = x - airport.x, v = z - airport.z;
        if (Math.abs(u * Math.cos(yaw) - v * Math.sin(yaw)) < field[3] && Math.abs(u * Math.sin(yaw) + v * Math.cos(yaw)) < 26) {
          level++;
          maxRise = Math.max(maxRise, Math.abs(y - field[4]));
        }
      }
      if (field) assert.ok(level > 15 && maxRise < .001, 'graded strip, including both thresholds');
      if (place.island === 'BATAN') {
        assert.ok(ground.heightAt(-185, -845) > 0, 'lighthouse is on land');
        g.computeBoundingBox();
        assert.ok(Math.abs(g.boundingBox.max.y - 1009) < 10);
      }
    } finally { scene.dispose(); }
  }
});

test('each reef has one permanent island or shoal even when neither requirement is present', async () => {
  const {reefPlaces} = await import('../src/country-places.js');
  for (const place of reefPlaces()) {
    const fiery = place.reef === 'FIERY';
    const [one, two] = fiery ? ['RADARS', 'FIGHTERS'] : ['MILITIA', 'DREDGE'];
    for (const keys of [[], [one], [two], [two, one]]) {
      const exercise = {...world, pirs: [{key: 'UNRELATED'}, ...keys.map(key => ({key}))]};
      const fixed = buildTargetScene(place, false, {world: exercise});
      const ground = fixed.group.userData.ground;
      assert.deepEqual(fixed.evidence, []);
      if (keys.length) {
        // (what the far reef adds is a chart of its water: no sheet of sea, no land)
        assert.ok(fiery ? ground.lands.length + ground.sea.length === 0 : ground === undefined, place.key + ' already has a host in ' + keys.join(', '));
      } else {
        assert.equal(ground.sea.length, 1);
        assert.ok(ground.chart.cols > 1);
        if (fiery) {
          assert.ok(ground.heightAt(0, -40) > 2, 'island fill and apron');
          assert.ok(ground.lands.some(l => l.kind === 'concrete'));
          assert.equal(fixed.group.getObjectByName('pads'), undefined);
          assert.equal(fixed.group.getObjectByName('apron'), undefined);
        } else {
          assert.equal(ground.lands.filter(l => l.kind === 'rock').length, 11);
          assert.equal(ground.lands.filter(l => l.kind === 'sand').length, 0);
          assert.equal(ground.lands.some(l => l.kind === 'fill'), false);
          assert.equal(ground.chart.inset.boxes.length, 2);
        }
        fixed.animate(3200);
        fixed.animate(0);
      }
      fixed.dispose();
    }
  }
});

test('the Sanya river opens to the bay and both branches share their banks with the mainland', async () => {
  const {shore} = await import('../src/scenes-yulin.js');
  const {riverCourse} = await import('../src/sanya-river.js');
  const lay = layoutOf(world), [ox, oz] = lay.origin;
  const river = riverCourse(shore, (lat, lon) => {
    const p = toLocal(REF, {lat, lon});
    return [p.x, p.z];
  });
  const {group} = country('SORTIE+SUBS'), ground = group.userData.ground;
  const coast = new Set(ground.lands.find(l => l.mainland).points.map(p => p.join('/')));
  for (const [x, z] of river.outline) assert.ok(coast.has([x - ox, z - oz].join('/')));
  // The last station of the main reach is the tip of the island at the fork.
  for (const arm of [river.main, river.east, river.west]) {
    for (const [x, z] of arm.centre.slice(0, -1))
      assert.equal(ground.heightAt(x - ox, z - oz), 0);
  }
  const g = group.getObjectByName('estuary').geometry;
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < g.index.count; i += 3) {
    const point = j => new THREE.Vector3().fromBufferAttribute(p, g.index.getX(i + j));
    assert.ok(THREE.Triangle.getNormal(point(0), point(1), point(2), v).y > .99);
  }
  assert.ok(g.index.count < 1800, 'one modest indexed sheet for the whole river');
});

test('the eastern Subic waterfront stands on its own shore across the bay and keeps the water open', async () => {
  const {runway, bayShore} = await import('../src/subic-coast.js');
  const w = {...world, epoch: '2025-06-12T04:00:00Z'};
  const places = countryPlaces(w);
  const east = places.find(p => p.country === 'OLONGAPO');
  const west = places.find(p => p.country === 'SUBIC');
  const offset = toLocal(east, west);
  assert.ok(offset.x + west.box[2] < east.box[0], 'no common ground between the districts');
  assert.ok(countriesInView(w, {at: east, orbital: true, extent: 2200}).includes(east));
  assert.ok(!countriesInView(w, {at: west, orbital: true, extent: 1400}).includes(east));
  const scene = buildTargetScene(east, false, {world: w});
  try {
    const group = scene.group, ground = group.userData.ground;
    assert.deepEqual(scene.evidence, []);
    assert.deepEqual(scene.hulls, []);
    assert.deepEqual(mainlandOf(ground).box, east.box);
    assert.equal(ground.heightAt(-10, -830), 0, 'yacht slips');
    assert.equal(ground.heightAt(548, -887), 0, 'passenger basin');
    assert.equal(ground.heightAt(847, -1140), 3, 'loading apron');
    const bay = bayShore();
    for (const reach of [bay.basin, bay.river]) {
      for (const point of reach.centre.slice(1))
        assert.equal(ground.heightAt(...point), 0, 'both waterways remain open at ' + point);
    }
    for (let i = -1350; i <= 1350; i += 45) for (const v of [-23, 0, 23, 142])
      assert.equal(ground.heightAt(...runway.at(i, v)), 3, 'civilian strip and parallel service lane');
    let walls = 0, bytes = 0;
    group.traverse(m => {
      if (!m.geometry) return;
      const g = m.geometry;
      for (const a of Object.values(g.attributes)) bytes += a.array.byteLength;
      bytes += g.index?.array.byteLength || 0;
      if (m.name !== 'river town') return;
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getY(i) > .001) continue;
        const x = pos.getX(i), z = pos.getZ(i);
        assert.ok(Math.abs(ground.heightAt(x, z) - 3) < .12, 'wall foot at ' + x + '/' + z);
        walls++;
      }
    });
    assert.ok(walls > 26000);
    assert.ok(bytes < 35 * 1024 * 1024 && triangles(group) < 535000, 'eastern town remains compact');
    const lighting = group.getObjectByName('lighting');
    for (const hour of [0, 12, 0]) {
      scene.animate(hour * 3600);
      assert.equal(lighting.visible, hour === 12);
      assert.equal(group.getObjectByName('estuary').userData.t, hour * 3600);
    }
  } finally { scene.dispose(); }
});

test('launch passengers and freight crews return to the same decks after a change of view',()=>{
  const p=countryPlaces(world).find(p=>p.country==='OLONGAPO');
  const scene=buildCountryScene(p,world);
  const pier={x:-15,z:-868,radius:158,pixel:.103};
  const depot={x:997,z:-974,radius:294,pixel:.091};
  let count=0, released=0;
  try {
    scene.animate(44000,pier);
    const people=scene.group.getObjectByName('foot traffic');
    const read=()=>people.children.filter(o=>o.visible && o.geometry.attributes.wfStride)
      .flatMap(o=>Array.from({length:o.count},(_,i)=>{
        const m=new THREE.Matrix4();
        o.getMatrixAt(i,m);
        const {wfStride}=o.geometry.attributes;
        return [o.name,...m.elements.slice(12,15),wfStride.getX(i),wfStride.getY(i)];
      }));
    const first=read();
    assert.ok(first.some(([,x,y])=>Math.abs(y-.736)<.01 && x>-125),'lower pontoon');
    assert.ok(first.some(([,,y])=>Math.abs(y-.878)<.01),'upper pontoon');
    scene.animate(44004,pier);
    assert.notDeepEqual(read(),first);
    scene.animate(44004,depot);
    const crew=read().filter(([name])=>name==='ground crew');
    assert.ok(crew.length>10);
    assert.ok(crew.every(([,,y])=>y>3 && y<3.4));
    const traffic=scene.group.getObjectByName('passing traffic');
    assert.ok(traffic.visible);
    scene.animate(44004,{...depot,pixel:1.5});
    assert.equal(people.visible,false);
    assert.ok(traffic.visible);
    scene.animate(1125);
    assert.equal(people.visible,false);
    assert.equal(traffic.visible,false);
    scene.animate(44000,pier);
    assert.deepEqual(read(),first);
    for(const root of [people,traffic]) root.traverse(o=>{
      if(!o.isInstancedMesh) return;
      count++;
      o.addEventListener('dispose',()=>released++);
    });
  } finally { scene.dispose(); }
  assert.ok(count>0);
  assert.equal(released,count);
});

test('a bridge pass replays the same traffic after turning around or changing lenses',async()=>{
  const {_test}=await import('../src/scenes-hainan.js');
  const place=countryPlaces(world).find(p=>p.country==='SANYA');
  const scene=buildCountryScene(place,world);
  let released=0, total=0;
  try {
    scene.finish();
    const plan=_test.planOf(layoutOf(world));
    const [x,z]=plan.islandRoads[0].points[2];
    const close={x,z,radius:260,pixel:.117};
    scene.animate(46000,close);
    const streams=scene.group.children.filter(o=>o.name==='passing traffic');
    assert.equal(streams.length,2,'both the seafront and the bridge connect here');
    const poses=()=>streams.flatMap(o=>o.children)
      .filter(c=>c.visible && (c.name==='car'||c.name==='van'))
      .map(c=>[...c.position.toArray(),c.rotation.y,c.rotation.z]);
    const first=poses();
    assert.ok(first.some(([,y])=>y>8.55),'span');
    assert.ok(first.some(([,y])=>y>3.4 && y<8.4),'inclined ramp');
    assert.ok(first.some(([,y])=>y<3.2),'coast road');
    scene.animate(46001,close);
    assert.notDeepEqual(poses(),first);
    scene.animate(46000,{...close,pixel:1.1});
    for (const stream of streams) {
      const batch=stream.getObjectByName('passing cars');
      assert.ok(batch?.visible && batch.count>0);
      const lamps=stream.children.find(o=>o.name==='road lighting' && o.instanceMatrix===batch.instanceMatrix);
      assert.equal(lamps.count,batch.count);
    }
    scene.animate(2991);
    assert.ok(streams.every(o=>!o.visible));
    scene.animate(46000,close);
    assert.deepEqual(poses(),first);
    for (const stream of streams) stream.traverse(o=>{
      if (!o.isInstancedMesh) return;
      total++;
      o.addEventListener('dispose',()=>released++);
    });
    assert.ok(total>0);
    const columns=scene.group.getObjectByName('boulevard lights');
    assert.ok(columns.count>4000);
    const m=new THREE.Matrix4();
    for (let i=0;i<columns.count;i++) {
      columns.getMatrixAt(i,m);
      const [x,y,z]=m.elements.slice(12,15);
      assert.ok(Math.abs(y-scene.group.userData.ground.heightAt(x,z))<.22,
        'posts stand on land at '+x+'/'+z);
    }
  } finally { scene.dispose(); }
  assert.equal(released,total,'release each traffic buffer exactly once');
});

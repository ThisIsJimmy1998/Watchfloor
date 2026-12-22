// Red moves, as the sensors see it: where a sensor is cued for a subject under way, how wide it may search, what
// it shows and records of a subject that is not where it was thought to be, how a mark on an exposure becomes a
// place on the Earth, and the ships and aircraft that move in the world. The rules beneath are in tracks.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
import {world, still, newGame, shotFrom} from './helpers.js';
import {km, bearing, destination} from '../src/geo.js';
import * as T from '../src/tracks.js';
import {passesFor, isAircraft} from '../src/sensors.js';
import {targetsFor, lookAt, aircraftAt} from '../src/game.js';
import {frameFor, frameById, toLocal, toGeo, _test as frames} from '../src/world-frame.js';
import {AIM, satelliteAim, aircraftAim, sightOf, exposureOf, viewOfShot, steerLimit, refOf, placeOn} from '../src/sensor-aim.js';
import {groundPoint, screenPoint, projectorOf, evidenceShown, standing} from '../src/sensor-view.js';
import {buildTargetScene} from '../src/target-scenes.js';

vm.runInThisContext('var window = globalThis;' + readFileSync(new URL('../../watchfloor/web/geo.js', import.meta.url), 'utf8'));
const close = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what || ''}: ${a} is not within ${tolerance} of ${b}`);
const turn = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const size = {width: 1500, height: 900};
const game = newGame(), sim = game.sim;
const sat = id => world.satellites.find(s => s.id === id), asset = id => world.assets.find(a => a.id === id);
const mover = sim.pirs.find(p => p.key === 'COMBATANTS'), fixedPir = sim.pirs.find(p => !p.moving);
const truth = t => T.truthAt(world, mover, t);
// a satellite access of the moving requirement, by sensor
const access = sensor => { for (const s of world.satellites.filter(s => s.sensor === sensor)) for (const pass of passesFor(world, s, mover)) if (pass.tca > 600 && pass.end < mover.deadline) return {sat: s, pass}; };

// ---------------------------------------------------------------- the search table on the console
test('the console\'s widest field and its steering are the search table\'s: the radars search wide, the cameras as before', () => {
  assert.deepEqual([AIM.wide.satellite, AIM.steer.satellite], [40000, 30000]);
  assert.deepEqual([AIM.wide.turret, AIM.steer.turret], [12000, 12000]);
  assert.deepEqual([AIM.wide.radarSatellite, AIM.steer.radarSatellite], [100000, 50000]);
  assert.deepEqual([AIM.wide.maritimeRadar, AIM.steer.maritimeRadar], [200000, 150000]);
  assert.deepEqual([AIM.wide.standoffRadar, AIM.steer.standoffRadar], [100000, 100000]);
  assert.deepEqual([AIM.wide.radar, AIM.steer.radar], [60000, 60000]);
  // what a sensor can be made to search is its steering and a quarter of its field more: the rules' own reach
  for (const [kind, s] of Object.entries(T.SEARCH)) close(s.steer + s.field / 4, {satellite: 40, radarSatellite: 75, turret: 15, maritimeRadar: 200, standoffRadar: 125, radar: 75, tacticalRadar: 31.25}[kind], 1e-9, kind);
  assert.equal(steerLimit(sat('LEGION-4'), 'EO'), 30000);
  assert.equal(steerLimit(sat('CAPELLA-14'), 'SAR'), 50000);
  const triton = asset('MQ4C-1');
  assert.equal(steerLimit(triton, 'ISAR', triton.profiles.standoff), 150000);
  assert.equal(steerLimit(triton, 'EO', triton.profiles.close), 12000);
  assert.equal(steerLimit(asset('RQ4-1'), 'SAR', asset('RQ4-1').profiles.standoff), 100000);
  assert.equal(steerLimit(asset('RQ180-1'), 'SAR', asset('RQ180-1').profiles.close), 60000);
});

// ---------------------------------------------------------------- the cue
test('a satellite is cued to the estimate, not to the subject, and frames the area the estimate could be out by', () => {
  const {sat: s, pass} = access('EO'), t = pass.tca, est = mover.aim(t);
  const aim = satelliteAim(world, sim, s, t, mover.id);
  assert.equal(aim.cue.id, mover.id); assert.equal(aim.phase, 'hold');
  close(km(aim.point, est), 0, 1e-6, 'the aim is the estimate');
  assert.ok(km(aim.point, truth(t)) > 1, 'which is not where the subject is');
  const sight = sightOf(world, sim, s, t, {size, selected: mover.id});
  assert.deepEqual(sight.estimate, est);
  // the ring of the uncertainty fits the height of the picture, unless the sensor has no field so wide
  const want = Math.min(AIM.wide.satellite, AIM.cover * est.radiusKm * 1000 * size.width / size.height);
  close(sight.field, Math.max(want, mover.extent_m), 1e-6, 'the field left alone');
  if (sight.field < AIM.wide.satellite) assert.ok(sight.field * size.height / size.width >= 2 * est.radiusKm * 1000, 'the ring is in the picture');
  // a fixed requirement is framed on its site, as it always was
  const other = world.satellites.flatMap(x => passesFor(world, x, fixedPir).map(pass => ({x, pass}))).find(o => o.pass.tca > fixedPir.issued);
  const on = sightOf(world, sim, other.x, other.pass.tca, {size, selected: fixedPir.id});
  if (on.chosen?.pir.id === fixedPir.id) { assert.equal(on.estimate, null); close(on.field, fixedPir.extent_m * Math.min(4, 3 * size.width / size.height) / 4, 1e-6); }
});
test('the operator steers about the estimate, and an aircraft on station holds its sensor on it as it moves', () => {
  const {sat: s, pass} = access('EO'), t = pass.tca, est = mover.aim(t);
  const off = sightOf(world, sim, s, t, {size, selected: mover.id, pan: {x: 9000, z: -4000}});
  close(toLocal(est, off.at).x, 9000, 1); close(toLocal(est, off.at).z, -4000, 1);
  const g = newGame(), triton = asset('MQ4C-1');
  assert.ok(g.order(triton.id, mover.id, 'standoff', 0).ok);
  const pir = g.sim.pirs.find(p => p.id === mover.id);        // (the estimate of the watch as ordered: its crew's contact reports are in it)
  const on = g.sim.events.find(e => e.asset === triton.id && e.kind === 'on_station').t;
  let previous = null;
  for (let t2 = on + 300; t2 <= on + 3900; t2 += 600) {
    const aim = aircraftAim(world, g.sim, triton, t2), e = pir.aim(t2);
    assert.equal(aim.cue.id, pir.id);
    close(km(aim.point, e), 0, .05, 'the aim is the estimate at that moment');
    if (previous) assert.ok(km(previous, aim.point) > .5, 'and it has moved on with the dead reckoning');
    previous = aim.point;
  }
  const sight = sightOf(world, g.sim, triton, on + 600, {size});
  assert.equal(sight.kind, 'maritimeRadar'); assert.equal(sight.widest, 200000);
  // the aim comes onto a moving cue without a jump
  let last = null;
  for (let t2 = on - 1500; t2 <= on + 120; t2 += 10) { const p = aircraftAim(world, g.sim, triton, t2).point; if (last) assert.ok(km(last, p) < 30, `the aim moved ${km(last, p).toFixed(1)} km in ten seconds`); last = p; }
});

// ---------------------------------------------------------------- what is shown and recorded
test('the evidence of a subject under way is where the subject is: a frame on the estimate may show the sea', () => {
  const {sat: s, pass} = access('EO'), t = pass.tca, est = mover.aim(t), here = truth(t), anchors = buildTargetScene(mover, false, {world}).evidence;
  const view = at => ({mode: 'EO', orbital: true, azimuth: 200, elevation: 62, gsd: .4, extent: mover.extent_m, zoom: 1, cover: 0, at});
  const shot = {width: 1920, height: 1152};
  assert.equal(evidenceShown(world, view(here), t, shot, mover, anchors), 1, 'aimed where it is, all of it');
  assert.ok(km(est, here) * 1000 > mover.extent_m, 'this estimate is more than a frame out');
  assert.equal(evidenceShown(world, view({lat: est.lat, lon: est.lon}), t, shot, mover, anchors), 0, 'aimed at the estimate, none');
  assert.equal(evidenceShown(world, view({lat: mover.lat, lon: mover.lon}), t, shot, mover, anchors), 0, 'and the named site is empty water');
  // the same exercise with the switch off has it at the named site
  assert.equal(evidenceShown(still, view({lat: mover.lat, lon: mover.lon}), t, shot, mover, anchors), 1);
  // the scene stands in the world where the subject is, at that time
  const near = standing(world, {at: here, scenes: world.pirs.map(pir => ({pir, ccd: false}))}, t).map(x => x.pir.id);
  assert.ok(near.includes(mover.id));
  const far = standing(world, {at: here, scenes: world.pirs.map(pir => ({pir, ccd: false}))}, t + 6 * 3600).map(x => x.pir.id);
  assert.equal(far.includes(mover.id), km(truth(t + 6 * 3600), here) <= 60);
});
test('an exposure of a subject under way records the estimate it was laid out about and the frame it was drawn in', () => {
  const {sat: s, pass} = access('EO'), t = pass.tca, est = mover.aim(t), here = truth(t), shot = {width: 1920, height: 1152};
  const steer = toLocal(est, here), sight = sightOf(world, sim, s, t, {size, selected: mover.id, pan: steer});
  close(km(sight.at, here), 0, .01, 'steered onto the subject');
  const anchors = buildTargetScene(mover, false, {world}).evidence;
  const taken = exposureOf(world, sim, s, t, sight, shot, (v, p) => evidenceShown(world, {...v, cover: 0}, t, shot, p, anchors));
  assert.equal(taken.pir.id, mover.id); assert.equal(taken.seen, 1);
  assert.deepEqual(taken.ref, {lat: est.lat, lon: est.lon});
  close(taken.offset.x, steer.x, 1); close(taken.offset.z, steer.z, 1);
  // the record the console writes, and the view drawn again from it
  const record = JSON.parse(JSON.stringify({id: 'IMG-T', t, asset: s.id, pir: mover.id, mode: 'EO', gsd: taken.look.gsd, elevation: taken.look.elevation, azimuth: taken.look.azimuth, slantKm: taken.look.slantKm,
    orbital: true, extent: mover.extent_m, crop: {zoom: 1, x: 0, y: 0, ...shot}, fx: {}, aim: taken.offset, ref: taken.ref, frame: frameFor(world, sight.at).id}));
  const again = viewOfShot(world, sim, record);
  close(km(again.at, sight.at), 0, 1e-4, 'aimed where it was aimed');
  assert.equal(again.frameId, record.frame);
  assert.deepEqual(refOf(mover, record), taken.ref);
  assert.deepEqual(refOf(fixedPir, {}), {lat: fixedPir.lat, lon: fixedPir.lon}, 'a fixed requirement\'s exposure is laid out about its site');
  // a later fix moves the estimate, and the exposure is still drawn where it was taken
  const g = newGame(); g.addShot(record); g.markFix(record.id, here, t + 60);
  close(km(viewOfShot(world, g.sim, record).at, sight.at), 0, 1e-4);
});
test('a Reaper in close orbit holds its radius and rotates the optical view evenly between samples', () => {
  const g = newGame(), reaper = asset('MQ9-1'), radius = reaper.profiles.close.orbit_km;
  assert.ok(g.order(reaper.id, 'PIR-3', 'close', 120).ok);
  const delta = reaper.speed_kmh * 10 / 3600 / radius * 180 / Math.PI, pir = world.pirs.find(p => p.id === 'PIR-3');
  let previous;
  for (let t=11820; t<=11880; t+=10) {
    const s = sightOf(world, g.sim, reaper, t, {selected:'PIR-3', mode:'EO',size});
    assert.equal(s.aim.from.phase, 'station');
    close(km(s.aim.from,pir), radius, .001);           // the orbit is about the rule's point; the picture is centred on the works beside it
    if (previous != null) close(turn(previous, s.view.azimuth), delta, .001);
    previous = s.view.azimuth;
  }
});

test('Yulin ISAR turns proportionally through a whole Triton orbit even when panned inland at the widest field', () => {
  const g = newGame(), triton = asset('MQ4C-1'), size = {width:1280, height:746};
  g.log.seq = 1; // second sortie in this exercise survives to complete the turn
  assert.ok(g.order(triton.id, 'PIR-2', 'standoff', 900).ok);
  const step = 10, degrees = triton.speed_kmh * step / 3600 / 18 * 180 / Math.PI;
  let previous, centre, sum = 0;
  for (let t = 9610; t <= 10280; t += step) {
    const s = sightOf(world, g.sim, triton, t, {selected:'PIR-2', field:200000, pan:{x:6560,z:-45590}, mode:'ISAR', size});
    assert.equal(s.aim.from.phase, 'station');
    assert.equal(s.view.mode, 'ISAR');
    assert.equal(s.field, 200000);
    centre ??= s.at;
    close(km(s.at, centre), 0, .001, 'ground aim stays fixed');
    const crop = {...size, zoom:s.view.zoom, x:0, y:0};
    const p = screenPoint({...s.view, crop}, 0, -1800);
    const north = Math.atan2((p.u-.5)*size.width, (.5-p.v)*size.height) * 180/Math.PI;
    close(turn(north, -s.view.radarTrack), 0, .001, 'projected north follows track');
    if (previous != null) {
      const delta = (previous - north + 360) % 360;
      close(delta, degrees, .01, 'rotation in ten game seconds');
      sum += delta;
    }
    previous = north;
  }
  close(centre.lat, 18.606, .001);
  close(centre.lon, 109.620, .001);
  assert.ok(sum >= 360 && sum < 360 + degrees);
});

test('Global Hawk on the Fiery Cross stand-off orbit holds the reef and turns the live SAR frame with the route', () => {
  const g = newGame(), hawk = asset('RQ4-1');
  g.order(hawk.id, 'PIR-3', 'standoff', 150);
  const read = t => sightOf(world, g.sim, hawk, t, {size});
  const start = read(8340), later = read(8460);
  const crop = {...size, zoom: 1, x: 0, y: 0};
  for (const s of [start, later]) {
    assert.equal(s.aim.from.phase, 'station');
    assert.equal(s.chosen.pir.id, 'PIR-3');
    assert.equal(s.view.mode, 'SAR');
    assert.equal(s.view.radarTrack, s.aim.heading);
    const centre = screenPoint({...s.view, crop}, 0, 0);
    close(centre.u, .5, 1e-6);
    close(centre.v, .5, 1e-6);
  }
  assert.ok(km(start.at,later.at) < .001);
  assert.ok(km(start.aim.from,later.aim.from) > 10);
  assert.ok(turn(start.view.radarTrack,later.view.radarTrack) > 45);
  assert.ok(turn(start.view.azimuth,later.view.azimuth) < 5);
  const north = s => screenPoint({...s.view, crop}, 0, -200);
  assert.ok(Math.abs(north(start).u - north(later).u) > .07);
  const taken = exposureOf(world, g.sim, hawk, 8340, start, size, () => 1);
  const shot = shotFrom(g, hawk, taken.pir, taken.look, 8340, {crop, radarTrack: taken.view.radarTrack});
  const saved = viewOfShot(world, g.sim, JSON.parse(JSON.stringify(shot)));
  assert.equal(saved.radarTrack, start.aim.heading);
  const p = groundPoint(shot, north(start).u, north(start).v);
  close(p.x, 0, .001);
  close(p.z, -200, .001);
  // Older captures lack a track. Satellite images are always north-up.
  for (const image of [{...shot, radarTrack: undefined}, {...shot, orbital:true}]) {
    const mark = screenPoint(image, 0, -200);
    close(mark.u, .5, 1e-6);
    assert.ok(mark.v < .5);
  }
});

test('a mark on an exposure is a place on the Earth: through the picture and back within two per cent', () => {
  const t = 9000, here = truth(t), est = mover.aim(t), offset = toLocal(est, here);
  for (const meta of [
    {orbital: true, mode: 'EO', azimuth: 288, elevation: 63, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1152}},
    {orbital: true, mode: 'SAR', azimuth: 120, elevation: 31, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200}},
    {orbital: false, mode: 'ISAR', azimuth: 40, elevation: 12, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1080}},
    {orbital: false, mode: 'EO', azimuth: 200, elevation: 38, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1080}},
  ]) {
    const shot = {...meta, pir: mover.id, aim: {x: offset.x + 300, z: offset.z - 200}, ref: {lat: est.lat, lon: est.lon}};
    // where the subject falls in the picture, and the place a click there gives
    const local = toLocal(refOf(mover, shot), here), p = screenPoint(shot, local.x, local.z);
    assert.ok(p.u > 0 && p.u < 1 && p.v > 0 && p.v < 1, 'the subject is in the frame');
    const marked = placeOn(mover, shot, groundPoint(shot, p.u, p.v));
    assert.ok(km(marked, here) * 1000 < .02 * 500, `${meta.mode} ${meta.orbital ? 'satellite' : 'aircraft'}: ${Math.round(km(marked, here) * 1000)} m out`);
    // and the console's projector, which lays the cue over the glass, is the same camera
    const q = projectorOf(shot)(local.x, local.z);
    close(q.u, p.u, 1e-9); close(q.v, p.v, 1e-9); assert.equal(q.ahead, true);
    // a line measured from stern to bow gives the heading
    const a = groundPoint(shot, p.u, p.v), ahead = toLocal(refOf(mover, shot), destination(here, 203, .15)), b2 = screenPoint(shot, ahead.x, ahead.z), b = groundPoint(shot, b2.u, b2.v);
    close(turn((Math.atan2(b.x - a.x, a.z - b.z) * 180 / Math.PI + 360) % 360, 203), 0, .5, 'bearing of the measured line');
    close(Math.hypot(b.x - a.x, b.z - a.z), 150, 3, 'its length');
  }
});

// ---------------------------------------------------------------- the frame
test('the frame a picture is drawn in does not change at a boundary until the sensor is well past it', () => {
  const {LATTICE, HOLD} = frames;
  const a = frameFor(world, {lat: 12.02, lon: 115.2});
  assert.match(a.id, /^open:/);
  // a little past the half-way line toward the next lattice point: a fresh look takes the next frame, a look held from here keeps this one
  const over = {lat: a.lat + LATTICE * .56, lon: a.lon};
  assert.notEqual(frameFor(world, over).id, a.id);
  assert.equal(frameFor(world, over, a).id, a.id);
  assert.notEqual(frameFor(world, {lat: a.lat + LATTICE * .9, lon: a.lon}, a).id, a.id, 'but not for ever');
  // and it holds a site's frame the same way
  const site = frameFor(world, fixedPir);
  assert.match(site.id, /^site:/);
  let leaves = null;
  for (let d = 40; d < 400 && leaves == null; d += 5) if (frameFor(world, destination(fixedPir, 135, d)).id !== site.id) leaves = d;
  if (leaves != null) {
    const just = destination(fixedPir, 135, leaves + 2);
    assert.equal(frameFor(world, just, site).id, site.id, 'held just past the edge');
    assert.ok(HOLD > 1);
  }
  // an exposure names its frame and is drawn again in it
  assert.equal(frameById(world, a.id).id, a.id); assert.deepEqual(toLocal(frameById(world, a.id), a), {x: 0, z: 0});
  assert.equal(frameById(world, site.id), site);
  assert.equal(frameById(world, 'nonsense'), null);
});

// ---------------------------------------------------------------- the ships
const hullsOf = scene => { const out = []; scene.group.traverse(o => { if (o.userData.L && o.parent === scene.group) out.push(o); }); return out; };
const wakeOf = hull => hull.children.find(o => o.name === 'wake');
test('a group under way steams its track: its hulls turn to the course, keep station, and trail the wake of their speed', () => {
  const scene = buildTargetScene(mover, false, {world}), hulls = hullsOf(scene);
  assert.ok(hulls.length >= 2);
  const places = hulls.map(h => [h.position.x, h.position.z]);
  let turned = 0;
  for (const t of [600, 5400, 12000, 20000, 30000]) {
    scene.animate(t);
    const s = T.trackState(mover.track, t), heading = T.headingAt(mover.track, t);
    for (const [i, h] of hulls.entries()) {
      close(turn(h.userData.heading, heading), 0, 1e-9);
      close(turn(90 - h.rotation.y * 180 / Math.PI, heading), 0, 1e-6, 'the model points along the heading');
      assert.deepEqual([h.position.x, h.position.z], places[i], 'station kept: the formation holds its shape through every turn');
      const wake = wakeOf(h);
      if (s.kn > .4) { close(wake.userData.wake.knots, s.kn, .051, 'the wake is the leg\'s'); close(wake.userData.wake.kelvin, 2 * Math.PI * (s.kn * .5144) ** 2 / 9.81, .8, 'transverse wavelength 2 pi V^2 / g'); }
      else assert.equal(wake, undefined, 'no way on, no wake');
      assert.equal(h.children.filter(o => o.name === 'wake').length, s.kn > .4 ? 1 : 0, 'one wake, not one a leg');
    }
    if (turn(heading, mover.axis) > 5) turned++;
  }
  assert.ok(turned > 0, 'it has zigged off its base course');
  // as first found the company lies along the axis the exercise gives it
  const fresh = hullsOf(buildTargetScene(mover, false, {world}));
  const along = bearing({lat: 0, lon: 0}, {lat: -(fresh[1].position.z - fresh[0].position.z) / 111194, lon: (fresh[1].position.x - fresh[0].position.x) / 111194});
  assert.ok(Math.min(turn(along, mover.axis), turn(along + 180, mover.axis)) < 12, `the line of the formation lies near the axis (${along.toFixed(0)} against ${mover.axis})`);
  // the same requirement in an exercise without tracks is the scene it always was: fixed, on its drawn course
  const fixedScene = buildTargetScene(mover, false, {world: still}), before = hullsOf(fixedScene).map(h => h.rotation.y);
  fixedScene.animate(20000);
  assert.deepEqual(hullsOf(fixedScene).map(h => h.rotation.y), before);
  assert.deepEqual(hullsOf(buildTargetScene(mover)).map(h => h.rotation.y), before);
});
test('a heading follows the track through a turn at a ship\'s rate, not in one frame', () => {
  const track = mover.track, k = track.findIndex((p, i) => i > 0 && i < track.length - 1 && turn(bearing(track[i - 1], p), bearing(p, track[i + 1])) > 15 && p.t > 0);
  const at = track[k].t, before = T.trackState(track, at - 600).course, after = T.trackState(track, at + 600).course;
  close(turn(T.headingAt(track, at - 600), before), 0, 1e-9); close(turn(T.headingAt(track, at + 600), after), 0, 1e-9);
  // a degree and a half a second on the average, eased in and out
  let last = T.headingAt(track, at - 60);
  for (let t = at - 59; t <= at + 60; t++) { const h = T.headingAt(track, t); assert.ok(turn(h, last) <= 2.26, `turned ${turn(h, last).toFixed(2)} degrees in a second`); last = h; }
  close(turn(T.headingAt(track, at), before), turn(before, after) / 2, 1, 'half-way round at the waypoint');
});

// ---------------------------------------------------------------- neutral shipping
test('neutral shipping is where the exercise puts it, for every sensor, and nothing in it says what it is', () => {
  const reference = JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json', import.meta.url), 'utf8'));
  assert.ok(reference.vessels.length > 20);
  for (const [id, t, lat, lon] of reference.vessels) {
    const near = T.trafficNear(world, t, {lat, lon}, 1).find(v => v.id === id);
    assert.ok(near, `${id} at ${t}`);
    close(near.lat, lat, 1e-9); close(near.lon, lon, 1e-9);
  }
  const t = 20000, here = truth(t), wide = T.trafficNear(world, t, here, 100), narrow = T.trafficNear(world, t, here, 10);
  assert.ok(wide.length >= 3 && wide.length <= 30, `${wide.length} vessels within 100 km of the subject`);
  assert.ok(narrow.length <= wide.length);
  for (const v of wide) {
    assert.deepEqual(Object.keys(v).sort(), ['L', 'course', 'id', 'kind', 'kn', 'lat', 'lon', 'size', 'tint']);
    assert.ok(['bulk', 'tanker', 'roro', 'heavylift', 'survey', 'fishing'].includes(v.kind));
    assert.ok(km(v, here) <= 100 && v.kn >= 0 && v.kn < 22);
  }
  // a vessel is in the world only while it is on its route, and an exercise without tracks has none
  const v = world.traffic.find(x => x.route[0].t > 0);
  if (v) assert.equal(T.trafficNear(world, v.route[0].t - 60, v.route[0], 500).some(x => x.id === v.id), false);
  assert.deepEqual(T.trafficNear(still, t, here, 500), []);
  // it changes nothing the rules decide: the watch replays the same with the shipping taken out
  const bare = {...world, traffic: []}, a = newGame().sim.events, b = (() => { const g = newGame(); return g.sim.events; })();
  assert.deepEqual(a, b);
  assert.equal(targetsFor(bare, sim, sat('LEGION-4'), 3700).length, targetsFor(world, sim, sat('LEGION-4'), 3700).length);
});

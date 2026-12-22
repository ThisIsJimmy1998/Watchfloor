// The continuous world of the sensor console: the frame a picture is drawn in, where each scene stands in it,
// where a collector's sensor points through a pass, how far the operator may steer and zoom, what an exposure
// taken off the target shows and measures, and how sharp a picture is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
// `world` in the tests of the fixed frame is the exercise with every subject at its named site; `live` is the
// exercise as it ships, with the subjects of some requirements under way.
import {world as live, still as world, newGame as liveGame, stillGame as newGame} from './helpers.js';
import {km, bearing, lookAngles} from '../src/geo.js';
import {passesFor, isSatellite, satelliteLook, supportOf} from '../src/sensors.js';
import {targetsFor, lookAt, aircraftAt, simulate} from '../src/game.js';
import {frameFor, toLocal, toGeo, siteGroups} from '../src/world-frame.js';
import {AIM, satelliteAim, aircraftAim, sightOf, exposureFrame, exposureOf, viewOfShot, clampSteer, steerLimit, arrive, subjectPoint} from '../src/sensor-aim.js';
import {groundPoint, groundScale, evidenceShown, sampling, zoomFor, fieldOf, placeHost, standing, _test as view} from '../src/sensor-view.js';
import {buildTargetScene, placeOf} from '../src/target-scenes.js';
import {coastField, landAt, mainlandOf, createWorldGround, _test as ground} from '../src/world-ground.js';
import {chartOf} from '../src/target-water.js';

// the map the game ships: a classic script that fills window.CA_GEO
vm.runInThisContext('var window = globalThis;' + readFileSync(new URL('../../watchfloor/web/geo.js', import.meta.url), 'utf8'));
const close = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what || ''}: ${a} is not within ${tolerance} of ${b}`);
const game = newGame(), sim = game.sim;
const sat = id => world.satellites.find(s => s.id === id), pirOf = key => world.pirs.find(p => p.key === key);
const size = {width: 1366, height: 820};

// ---------------------------------------------------------------- the frame and where the scenes stand
test('a picture near a group of sites is drawn in that group\'s fixed frame, with each scene at its own latitude and longitude', () => {
  const sortie = pirOf('SORTIE'), subs = pirOf('SUBS');
  const frame = frameFor(world, sortie);
  assert.equal(frame, frameFor(world, subs), 'neighbouring sites share one frame');
  assert.equal(frame, frameFor(world, {lat: sortie.lat + .4, lon: sortie.lon - .5}), 'and so does the sea round them');
  const home = siteGroups(world).find(g => g.sites.includes(sortie)).sites[0], other = home === sortie ? subs : sortie;
  assert.deepEqual(toLocal(frame, home), {x: 0, z: 0});
  const at = toLocal(frame, other), d = Math.hypot(at.x, at.z), b = (Math.atan2(at.x, -at.z) * 180 / Math.PI + 360) % 360;
  close(d, km(home, other) * 1000, .01, 'distance between the two Yulin sites');
  close(b, bearing(home, other), 1e-6, 'bearing between them');
  const back = toGeo(frame, at.x, at.z);
  close(back.lat, other.lat, 1e-9); close(back.lon, other.lon, 1e-9);
  // single precision holds a scene this far from the origin to well under a centimetre
  assert.ok(Math.abs(Math.fround(at.x) - at.x) < .005 && Math.abs(Math.fround(at.z) - at.z) < .005);
});
test('over the open theatre the frame is the nearest point of a lattice, never far from what is looked at', () => {
  for (const at of [{lat: 12.03, lon: 115.2}, {lat: 30.7, lon: 124.26}, {lat: 5.2, lon: 106.9}]) {
    const frame = frameFor(world, at);
    assert.match(frame.id, /^open:/);
    assert.ok(km(frame, at) < 40, 'the origin is within 40 km');
    assert.equal(frame.id, frameFor(world, at).id);
  }
  // every site is within a hundred kilometres of the origin of the frame it is seen in
  for (const pir of world.pirs) assert.ok(km(frameFor(world, pir), pir) < 100, pir.id);
});

// ---------------------------------------------------------------- where a satellite's sensor points
// (the picture of RADARS is centred on the real radar station, a kilometre from the point its rule names: SUBJECT)
test('a satellite looks along its ground track, slews onto its target before the access opens, holds it and lets go', () => {
  const legion = sat('LEGION-4'), pir = pirOf('RADARS'), pass = passesFor(world, legion, pir)[0];
  const before = satelliteAim(world, sim, legion, pass.start - AIM.lead - 5);
  assert.equal(before.phase, 'idle'); assert.equal(before.cue, null);
  close(km(before.point, before.from), 7.6 * AIM.ahead, 25, 'idle aim is a few seconds of flight ahead of the satellite');
  let last = 0, previous = null;
  for (let t = pass.start - AIM.lead; t <= pass.start; t += .5) {
    const aim = satelliteAim(world, sim, legion, t);
    assert.equal(aim.cue.id, pir.id);
    assert.ok(aim.weight >= last - 1e-12, 'the sensor never turns back on its way in');
    // it travels: no step of the approach is a cut
    if (previous) assert.ok(km(previous, aim.point) < 40, `the aim moved ${km(previous, aim.point).toFixed(1)} km in half a second at ${t - pass.start}`);
    last = aim.weight; previous = aim.point;
  }
  const arrived = satelliteAim(world, sim, legion, pass.start - AIM.settle);
  assert.equal(arrived.weight, 1); close(km(arrived.point, subjectPoint(pir, 0)), 0, 1e-6, 'on the target before the access opens');
  for (const t of [pass.start, pass.tca, pass.end]) { const aim = satelliteAim(world, sim, legion, t, pir.id); assert.equal(aim.phase, 'hold'); close(km(aim.point, subjectPoint(pir, t)), 0, 1e-6); }
  // Several requirements share this revolution. The sensor releases after the last one.
  const lastPass = passesFor(world, legion, pirOf('COMBATANTS'))[0];
  const gone = satelliteAim(world, sim, legion, lastPass.end + AIM.release + 1);
  assert.equal(gone.phase, 'idle');
  // the last quarter of the approach is the slow part: the target is in a 40 km field for seconds, not frames
  const late = satelliteAim(world, sim, legion, pass.start - AIM.settle - .25 * (AIM.lead - AIM.settle));
  assert.ok(km(late.point, pir) < 30, `a quarter of the approach from its end the aim is ${km(late.point, pir).toFixed(1)} km out`);
  assert.ok(arrive(.5) > .7 && arrive(1) === 1 && arrive(0) === 0);
});
test('the aim is a function of the exercise and the time: replayed, it is the same', () => {
  const a = sightOf(world, sim, sat('PNEO-4'), 9470, {size}), b = sightOf(world, newGame().sim, sat('PNEO-4'), 9470, {size});
  assert.deepEqual(a.at, b.at); assert.equal(a.field, b.field); assert.deepEqual(a.look, b.look);
});
test('with several requirements in access the sensor stays on one until the operator chooses another', () => {
  const legion = sat('LEGION-4'), t = 3500, reach = targetsFor(world, sim, legion, t).map(x => x.pir.id);
  assert.ok(reach.length >= 2, 'two requirements are in access together on this pass');
  const held = satelliteAim(world, sim, legion, t);
  assert.equal(held.cue.id, 'PIR-3', 'the one whose access opened first');
  for (const id of reach) { const aim = satelliteAim(world, sim, legion, t, id); assert.equal(aim.cue.id, id); close(km(aim.point, subjectPoint(aim.cue, t)), 0, 1e-6); }
  assert.equal(sightOf(world, sim, legion, t, {size, selected: reach[1]}).chosen.pir.id, reach[1]);
  // a pass that only grazes the elevation limit is inside its rounded times and out of reach: the sensor goes to what it can image
  // (the geometry alone: the same watch with none of OPFOR's measures in force, so the satellite is not jammed at that hour)
  const calm = {...sim, effects: [], satOutages: [], cuts: null, pieces: null};
  const umbra = sat('UMBRA-07'), grazing = sightOf(world, calm, umbra, 5900, {size, selected: 'PIR-1'});
  assert.deepEqual(grazing.targets.map(x => x.pir.id), ['PIR-2']);
  assert.equal(grazing.chosen.pir.id, 'PIR-2');
});
test('the picture of RADARS is centred on its works, and everything the rules work out stays at the rule\'s point', () => {
  const legion = sat('LEGION-4'), pir = pirOf('RADARS'), t = 3500, sight = sightOf(world, sim, legion, t, {size, selected: pir.id}), rule = lookAt(world, sim, legion, pir, t);
  for (const key of Object.keys(rule)) assert.deepEqual(sight.look[key], rule[key], key);
  const {x, z} = toLocal(pir, sight.at), scene = buildTargetScene(pir);
  assert.ok(Math.hypot(x, z) > 900 && Math.hypot(x, z) < 1000);
  // every anchor of the evidence lies inside the frame an exposure records, with a quarter of the frame to spare
  for (const a of scene.evidence) assert.ok(Math.abs(a.x - x) + a.r < pir.extent_m * .375 && Math.abs(a.z - z) + a.r < pir.extent_m * .375 * .75);
  const taken = exposureOf(world, sim, legion, t, sight, size, () => 1);
  // recorded about the subject, with the offset displayed: unsteered none, steered the operator's own
  assert.deepEqual(taken.offset, sight.steer); close(km(taken.ref, sight.at), 0, 1e-6);
  const panned = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: {x: 300, z: -200}}), again = exposureOf(world, sim, legion, t, panned, size, () => 1);
  assert.deepEqual(again.offset, {x: 300, z: -200});
  const record = {pir: pir.id, t, mode: 'EO', crop: {zoom: 1}, ref: again.ref, aim: again.offset};
  close(km(viewOfShot(world, sim, record).at, panned.at), 0, 1e-6);
  scene.dispose();
});
test('an unsteered sight on a target is the rules\' own look, framed on the site', () => {
  const legion = sat('LEGION-4'), pir = pirOf('COMBATANTS'), t = 3700;
  const sight = sightOf(world, sim, legion, t, {size, selected: pir.id}), rule = lookAt(world, sim, legion, pir, t);
  for (const key of Object.keys(rule)) assert.deepEqual(sight.look[key], rule[key], key);
  assert.deepEqual(sight.at, {lat: pir.lat, lon: pir.lon});
  assert.equal(sight.extent, pir.extent_m); close(sight.zoom, 1, 1e-9); close(sight.field, pir.extent_m, 1e-6);
  assert.deepEqual(exposureFrame(sight, pir, {width: 1920, height: 1200}), {extent: pir.extent_m, zoom: 1});
  assert.equal(sight.view.scenes.length, world.pirs.length, 'every requirement of the exercise stands in the world, looked at or not');
});

// ---------------------------------------------------------------- an aircraft's sensor
test('an aircraft looks at the ground ahead of it in transit and holds its turret on its target on station', () => {
  const g = newGame(), reaper = world.assets.find(a => a.id === 'MQ9-1'), pir = pirOf('COMBATANTS');
  assert.ok(g.order(reaper.id, pir.id, 'close', 0).ok);
  const row = g.sim.aircraft.get(reaper.id).timeline.find(r => r.phase === 'station');
  assert.ok(row, 'the aircraft reaches its station');
  // (ten minutes after launch: in the minute it launches it is still on the runway, as its climb has it)
  const far = Math.max(600, row.t - 3 * 3600), transit = aircraftAim(world, g.sim, reaper, far), at = aircraftAt(g.sim, reaper.id, far);
  assert.equal(transit.phase, 'idle');
  close(km(transit.point, at), at.alt / Math.tan(AIM.turretDown * Math.PI / 180), .05, 'idle aim is ahead of and below the aircraft');
  close(Math.abs(((bearing(at, transit.point) - transit.heading + 540) % 360) - 180), 0, .5, 'and dead ahead');
  // the aim runs out to the target as the range closes, without a jump
  let last = 0, previous = null;
  for (let t = row.t - 1500; t <= row.t + 120; t += 10) {
    const aim = aircraftAim(world, g.sim, reaper, t);
    assert.ok(aim.weight >= last - 1e-9); last = aim.weight;
    if (previous) assert.ok(km(previous, aim.point) < 6, `aim moved ${km(previous, aim.point).toFixed(2)} km in ten seconds`);
    previous = aim.point;
  }
  const on = sightOf(world, g.sim, reaper, row.t + 600, {size});
  assert.equal(on.chosen.pir.id, pir.id); close(km(on.at, pir), 0, 1e-6);
  assert.equal(on.orbital, false); assert.equal(on.kind, 'turret');
});

// ---------------------------------------------------------------- steering and zoom
test('the operator steers within the collector\'s limit, and the look follows the aim', () => {
  const legion = sat('LEGION-4'), pir = pirOf('COMBATANTS'), t = 3700;
  assert.deepEqual(clampSteer(legion, 'EO', {x: 3000, z: -4000}), {x: 3000, z: -4000});
  const most = clampSteer(legion, 'EO', {x: 300000, z: -400000});
  close(Math.hypot(most.x, most.z), steerLimit(legion, 'EO'), 1e-6); close(most.x / most.z, -.75, 1e-9);
  const base = sightOf(world, sim, legion, t, {size, selected: pir.id});
  const off = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: {x: 20000, z: 0}});
  close(km(off.at, pir) * 1000, 20000, 1, 'the aim is where it was steered');
  close(toLocal(pir, off.at).x, 20000, 1);
  const here = lookAngles(off.at, off.aim.from);
  close(off.look.elevation, here.elevation, 1e-9); close(off.look.azimuth, here.azimuth, 1e-9); close(off.look.slantKm, here.slantKm, 1e-9);
  assert.notEqual(off.look.elevation, base.look.elevation);
  close(off.look.gsd, satelliteLook(world, legion, off.at, t).gsd, 1e-12, 'sharpness is the sensor\'s own rule at the point looked at');
  assert.equal(off.look.pass, base.look.pass, 'what belongs to the requirement stays with it');
  const pinned = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: {x: 9e5, z: 0}});
  close(km(pinned.at, pir) * 1000, steerLimit(legion, 'EO'), 2);
  assert.equal(steerLimit(world.assets.find(a => a.id === 'MQ9-1'), 'EO'), AIM.steer.turret);
});
test('zoom runs from a wide field to the sensor\'s limit and stops there', () => {
  const legion = sat('LEGION-4'), pir = pirOf('COMBATANTS'), t = 3700, look = lookAt(world, sim, legion, pir, t);
  const wide = sightOf(world, sim, legion, t, {size, selected: pir.id, field: 1e9}), tight = sightOf(world, sim, legion, t, {size, selected: pir.id, field: 1});
  assert.equal(wide.field, AIM.wide.satellite);
  close(tight.field, look.gsd / 3 * size.width, 1e-9, 'three screen pixels to a sample');
  close(fieldOf(tight.extent, {zoom: tight.zoom, ...size}), tight.field, 1e-6); close(zoomFor(tight.extent, tight.field, size), tight.zoom, 1e-9);
  assert.ok(wide.zoom >= 1 - 1e-12 && tight.zoom > 20);
  // zoom on the console is for looking: wide or close, the exposure is the site frame the sensor collects
  assert.deepEqual(exposureFrame(wide, pir), {extent: pir.extent_m, zoom: 1});
  assert.deepEqual(exposureFrame(tight, pir), {extent: pir.extent_m, zoom: 1});
  // off any access the sensor shows its wide field; on the way in it closes on the target as the target comes into it
  const pass = passesFor(world, sat('PNEO-4'), pir)[0];
  assert.equal(sightOf(world, sim, sat('PNEO-4'), pass.start - 200, {size}).field, AIM.idle.satellite);
  let last = Infinity;
  for (let t2 = pass.start - 30; t2 <= pass.start; t2 += 2) { const f = sightOf(world, sim, sat('PNEO-4'), t2, {size}).field; assert.ok(f <= last + 1e-6); last = f; }
  close(last, pir.extent_m, 1e-6);
});

// ---------------------------------------------------------------- what an exposure shows
const shown = (pir, more = {}, anchors = buildTargetScene(pir).evidence) => {
  const sight = sightOf(world, sim, sat('LEGION-4'), 3700, {size, selected: pir.id, pan: more.pan, field: more.field});
  return evidenceShown(world, {...sight.view, cover: 0, ...more.view}, 3700, size, pir, anchors);
};
test('the evidence an exposure shows depends on where the sensor is aimed and how closely', () => {
  const pir = pirOf('COMBATANTS');
  assert.equal(shown(pir), 1, 'the site frame on the target shows all of it');
  assert.equal(shown(pir, {pan: {x: 200, z: -150}}), 1, 'a small steer keeps it in frame');
  const part = shown(pir, {pan: {x: 1700, z: 0}});
  assert.ok(part > 0 && part < 1, `steered half a frame east, part of it is out of frame (${part})`);
  assert.equal(shown(pir, {pan: {x: 9000, z: 0}}), 0, 'steered off the site, it is a picture of the sea');
  assert.equal(shown(pir, {field: 150}), .2, 'at the sensor\'s limit on the centre of the site, only the middle of the evidence is in frame');
  assert.equal(shown(pir, {field: 150, pan: {x: 30, z: 470}}), 0, 'and on one hull at the edge of it, none: such a frame is worth nothing to the rules');
  assert.equal(shown(pir, {field: 40000}), 1, 'in a wide field it is all in frame');
  assert.equal(shown(pir, {view: {cover: 1}}), 0, 'under solid cloud none of it shows');
  assert.equal(shown(pir, {view: {mode: 'SAR', cover: 1}}), 1, 'which a radar does not mind');
  assert.equal(shown(pirOf('RADARS'), {}, buildTargetScene(pir).evidence.map(a => ({...a, x: a.x + 1e5}))), 0);
});
test('a dazzling laser sits where its requirement is: steering moves the bloom off-centre', () => {
  const pir = pirOf('COMBATANTS'), flare = {lat: pir.lat, lon: pir.lon}, anchors = [{x: 0, z: 0, r: 40}];
  assert.equal(shown(pir, {view: {dazzle: 1, flare}}, anchors), 0, 'evidence at the laser is blinded');
  assert.equal(shown(pir, {view: {dazzle: 1, flare}}, [{x: 1700, z: 1000, r: 20}]), 1, 'evidence in the corner of the frame is not');
  // steer so that the same ground is in the middle: it is still clear, because the bloom stayed with the target
  assert.equal(shown(pir, {pan: {x: 1700, z: 1000}, view: {dazzle: 1, flare}}, [{x: 1700, z: 1000, r: 20}]), 1);
  assert.equal(shown(pir, {pan: {x: 1700, z: 1000}, view: {dazzle: 1}}, [{x: 1700, z: 1000, r: 20}]), 0, 'a laser in the middle of the picture would have blinded it');
});

test('an exposure belongs to the requirement whose evidence it shows', () => {
  // the two Yulin requirements, both open: one pass has both in access, fourteen kilometres apart
  const both = {...world, pirs: world.pirs.map(p => p.key === 'SUBS' ? {...p, issued: 0} : p)}, s2 = simulate(both, {}), legion = both.satellites.find(s => s.id === 'LEGION-4');
  const sortie = both.pirs.find(p => p.key === 'SORTIE'), subs = both.pirs.find(p => p.key === 'SUBS'), t = 3520, shot = {width: 1920, height: 1153};
  assert.deepEqual(targetsFor(both, s2, legion, t).map(x => x.pir.key).filter(k => k === 'SORTIE' || k === 'SUBS'), ['SORTIE', 'SUBS']);
  const anchors = new Map([sortie, subs].map(p => [p.id, buildTargetScene(p).evidence]));
  const see = (v, pir) => evidenceShown(both, {...v, cover: 0, dazzle: 0}, t, shot, pir, anchors.get(pir.id));
  const on = sightOf(both, s2, legion, t, {size, selected: sortie.id}), mine = exposureOf(both, s2, legion, t, on, shot, see);
  assert.equal(mine.pir.id, sortie.id); assert.ok(mine.seen >= .9); assert.deepEqual(mine.offset, {x: 0, z: 0}); assert.deepEqual(mine.frame, {extent: sortie.extent_m, zoom: 1});
  // steered across to the submarine piers without choosing them: the picture is of the piers, and so is the exposure
  const across = sightOf(both, s2, legion, t, {size, selected: sortie.id, pan: toLocal(sortie, subs)}), theirs = exposureOf(both, s2, legion, t, across, shot, see);
  assert.equal(across.chosen.pir.id, sortie.id);
  assert.equal(theirs.pir.id, subs.id); assert.ok(theirs.seen > .6);
  assert.ok(Math.hypot(theirs.offset.x, theirs.offset.z) < 1, 'aimed at the piers themselves');
  assert.equal(theirs.frame.extent, subs.extent_m);
  close(theirs.look.elevation, lookAt(both, s2, legion, subs, t).elevation, 1e-6, 'with that requirement\'s own look');
  // steered to open water between them: a picture of the sea, kept against the cued requirement and worth nothing
  const sea = sightOf(both, s2, legion, t, {size, selected: sortie.id, pan: {x: 5000, z: 9000}}), none = exposureOf(both, s2, legion, t, sea, shot, see);
  assert.equal(none.pir.id, sortie.id); assert.equal(none.seen, 0); close(none.offset.x, 5000, 1e-6);
});

// The record the console writes for an exposure (camera-session.js), for a sight and what was taken.
const recordOf = (sat, taken, t, shot) => ({id: 'IMG-T', t, asset: sat.id, pir: taken.pir.id, mode: taken.look.mode, gsd: taken.look.gsd, elevation: taken.look.elevation, azimuth: taken.look.azimuth,
  slantKm: taken.look.slantKm, sun: taken.look.sun, cloud: taken.look.cloud, cflos: taken.look.cflos, dark: !!taken.look.dark, orbital: true, extent: taken.pir.extent_m, crop: {zoom: taken.frame.zoom, x: 0, y: 0, ...shot},
  fx: {dazzle: taken.look.dazzle || 0, jam: taken.look.jam || 0, ccd: !!taken.look.ccd}, visible: taken.seen, ...(taken.offset.x || taken.offset.z ? {aim: taken.offset} : {})});
test('zooming in to look at one hull does not narrow what the shutter collects', () => {
  const legion = sat('LEGION-4'), pir = pirOf('COMBATANTS'), t = 3700, shot = {width: 1920, height: 1153}, anchors = buildTargetScene(pir).evidence;
  const see = (v, p) => evidenceShown(world, {...v, cover: 0}, t, shot, p, anchors);
  const hull = {x: 30, z: 470};                           // the southern destroyer
  const looking = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: hull, field: 160}), framed = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: hull});
  assert.ok(looking.zoom > 20, 'the console is at the sensor\'s limit on the hull');
  assert.ok(evidenceShown(world, {...looking.view, cover: 0}, t, size, pir, anchors) < .25, 'and what is on the glass is one hull');
  const close_ = exposureOf(world, sim, legion, t, looking, shot, see), whole = exposureOf(world, sim, legion, t, framed, shot, see);
  assert.deepEqual(close_.frame, {extent: pir.extent_m, zoom: 1});
  assert.equal(close_.seen, whole.seen); assert.equal(close_.seen, 1, 'the site frame round the hull still holds all the evidence');
  assert.deepEqual(close_.view, whole.view, 'the same exposure, however closely the operator was looking');
  const a = supportOf(pir, recordOf(legion, close_, t, shot)), b = supportOf(pir, recordOf(legion, whole, t, shot));
  assert.deepEqual(a, b); assert.equal(a.meets, true); assert.equal(a.level, 'target');
  // steering is still the operator's choice: far enough off, the frame leaves the target behind
  const off = exposureOf(world, sim, legion, t, sightOf(world, sim, legion, t, {size, selected: pir.id, pan: {x: 2400, z: 0}, field: 160}), shot, see);
  assert.ok(off.seen < whole.seen);
});
test('an exposure can be drawn again from its record: the same view of the world, whole or in part', () => {
  const legion = sat('LEGION-4'), pir = pirOf('COMBATANTS'), t = 3700, shot = {width: 1920, height: 1153};
  const sight = sightOf(world, sim, legion, t, {size, selected: pir.id, pan: {x: 30, z: 470}, field: 400}), taken = exposureOf(world, sim, legion, t, sight, shot, () => 1);
  const record = JSON.parse(JSON.stringify(recordOf(legion, taken, t, shot))), again = viewOfShot(world, sim, record);
  for (const key of ['mode', 'orbital', 'azimuth', 'elevation', 'slantKm', 'gsd', 'dark', 'dazzle', 'jam', 'extent', 'zoom']) assert.deepEqual(again[key], taken.view[key], key);
  close(km(again.at, taken.view.at), 0, 1e-5, 'aimed where it was aimed');
  assert.deepEqual(again.scenes.map(x => [x.pir.id, x.ccd]), taken.view.scenes.map(x => [x.pir.id, x.ccd]));
  // The part of the exposure the operator was looking at when the shutter was pressed, drawn again, is the
  // console's own picture of it: the same camera and the same window of its frame.
  const camera = new THREE.PerspectiveCamera(), other = new THREE.PerspectiveCamera(), aim = record.aim;
  const z = sight.zoom, part = {u0: .5 - .5 / z, u1: .5 + .5 / z, v0: .5 - .5 / z, v1: .5 + .5 / z, width: shot.width, height: shot.height};
  view.place(camera, sight.extent, sight.view, aim); view.setCrop(camera, {zoom: z, ...shot});
  view.place(other, record.extent, again, aim); view.setCrop(other, {zoom: record.crop.zoom, ...shot, part});
  camera.projectionMatrix.elements.forEach((v, i) => close(other.projectionMatrix.elements[i], v, 1e-9 * Math.max(1, Math.abs(v)), 'projection ' + i));
  close(groundScale(record.extent, {zoom: 1, width: 960, height: 576, part}), groundScale(sight.extent, {zoom: z, width: 960, height: 576}), 1e-12);
  // a sharper part of the same image is still no sharper than the sensor
  const coarse = sampling({...again, part}, {width: 960, height: 576}), near = sampling({...again, part}, {width: 3840, height: 2304});
  assert.equal(coarse.k, 1); close(near.metres * near.k, record.gsd / 1.15, 1e-9);
});
test('a length measured on any part of an exposure drawn again is true', () => {
  const ends = [[-40 - 78.5 * Math.sin(4 * Math.PI / 180), -420 + 78.5 * Math.cos(4 * Math.PI / 180)], [-40 + 78.5 * Math.sin(4 * Math.PI / 180), -420 - 78.5 * Math.cos(4 * Math.PI / 180)]];   // 157 m of hull on 184
  const camera = new THREE.PerspectiveCamera();
  for (const meta of [
    {orbital: true, mode: 'EO', azimuth: 288, elevation: 63, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1153}, aim: {x: 30, z: 470}},
    {orbital: false, mode: 'EO', azimuth: 40, elevation: 38, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1080}},
    {orbital: true, mode: 'SAR', azimuth: 120, elevation: 31, extent: 3600, crop: {zoom: 3, x: .2, y: .3, width: 1920, height: 1200}},          // an older record, framed by its crop
  ]) for (const part of [{u0: .3, v0: .2, u1: .62, v1: .5}, {u0: 0, v0: 0, u1: 1, v1: 1}, {u0: .41, v0: .33, u1: .47, v1: .37}]) {
    view.place(camera, meta.extent, meta, meta.aim || {x: 0, z: 0});
    view.setCrop(camera, {...meta.crop, part: {...part, width: meta.crop.width, height: meta.crop.height}});
    // where each end of the hull falls in the part as drawn, and so in the whole image the measuring tool works on
    const [a, b] = ends.map(([x, z]) => { const p = new THREE.Vector3(x, 0, z).project(camera), u = part.u0 + (p.x + 1) / 2 * (part.u1 - part.u0), v = part.v0 + (1 - p.y) / 2 * (part.v1 - part.v0); return groundPoint(meta, u, v); });
    close(Math.hypot(a.x - b.x, a.z - b.z), 157, .01, `${meta.mode} ${meta.orbital ? 'satellite' : 'aircraft'} part ${part.u0}`);
    close(a.x, ends[0][0], .01); close(a.z, ends[0][1], .01);
  }
});

// ---------------------------------------------------------------- measuring on a saved image
test('a length measured on a saved image is true wherever the sensor was aimed', () => {
  const ends = [[-40, -420 - 78], [-40, -420 + 78]];                       // a hull of 156 m lying north and south
  const camera = new THREE.PerspectiveCamera();
  for (const meta of [
    {orbital: true, mode: 'EO', azimuth: 288, elevation: 63, extent: 3600, crop: {zoom: 6, x: 0, y: 0, width: 1920, height: 1153}, aim: {x: -60, z: -400}},
    {orbital: true, mode: 'SAR', azimuth: 120, elevation: 31, extent: 3600, crop: {zoom: 1, x: 0, y: 0, width: 1920, height: 1200}},
    {orbital: false, mode: 'EO', azimuth: 40, elevation: 38, extent: 3600, crop: {zoom: 4, x: 0, y: 0, width: 1920, height: 1080}, aim: {x: 30, z: -350}},
    {orbital: false, mode: 'IR', azimuth: 200, elevation: 12, extent: 3600, crop: {zoom: 2.5, x: .1, y: -.05, width: 1920, height: 1200}},      // an older record: framed by the crop, aimed at the target
  ]) {
    view.place(camera, meta.extent, meta, meta.aim || {x: 0, z: 0}); view.setCrop(camera, meta.crop);
    const [a, b] = ends.map(([x, z]) => { const p = new THREE.Vector3(x, 0, z).project(camera); return groundPoint(meta, (p.x + 1) / 2, (1 - p.y) / 2); });
    close(Math.hypot(a.x - b.x, a.z - b.z), 156, 156 * .02, `${meta.mode} ${meta.orbital ? 'satellite' : 'aircraft'}`);
    close(a.x, ends[0][0], .5); close(a.z, ends[0][1], .5);
  }
  // an older record centres a point of the site with crop offsets; the same picture is now an aim at that point
  const old = {orbital: true, mode: 'SAR', azimuth: 0, elevation: 60, extent: 2400, crop: {zoom: 4, x: -4 * 300 / 2400, y: -4 * -200 / (.75 * 2400), width: 1440, height: 1080}};
  const centre = groundPoint(old, .5, .5);
  close(centre.x, 300, 1e-6); close(centre.z, -200, 1e-6);
  const now = groundPoint({...old, crop: {...old.crop, x: 0, y: 0}, aim: {x: 300, z: -200}}, .5, .5);
  close(now.x, 300, 1e-6); close(now.z, -200, 1e-6);
  close(groundScale(2400, old.crop) * 1440, 600, 1e-9, 'four times magnified, a 2,400 m site is 600 m across');
});

// ---------------------------------------------------------------- sharpness
test('a picture is rendered pixel for pixel until the sensor\'s sampling is coarser than the screen, and no finer than that', () => {
  const optical = {mode: 'EO', gsd: .5, extent: 40000, zoom: 1}, wide = sampling(optical, size);
  assert.equal(wide.k, 1); assert.equal(wide.width, size.width); assert.equal(wide.height, size.height);
  const site = sampling({mode: 'EO', gsd: .5, extent: 2400, zoom: 1}, size);
  assert.equal(site.k, 1, 'the whole site: nothing is softened');
  const near = sampling({mode: 'EO', gsd: .5, extent: 2400, zoom: 12}, size);
  close(near.metres * near.k, .5 / 1.15, 1e-9, 'past the sensor\'s limit each rendered sample is the ground sample distance, a little oversampled');
  assert.ok(near.width < size.width);
  const radar = sampling({mode: 'SAR', gsd: .5, extent: 2400, zoom: 12}, size);
  close(radar.metres * radar.k, .5, 1e-9);
  assert.ok(sampling(optical, size, .5).width <= size.width / 2 + 1, 'a draft of a moving picture is thinner');
});

// ---------------------------------------------------------------- the land and sea of the map
test('the map says where the land is', () => {
  assert.equal(landAt(19.1, 109.6), true, 'Hainan'); assert.equal(landAt(16.5, 121.0), true, 'Luzon');
  assert.equal(landAt(21.3, 121.55), false, 'the Bashi Channel'); assert.equal(landAt(12, 115), false, 'the South China Sea');
});
test('distances to an outline are charted on both sides of it', () => {
  assert.equal(ground.distances([[[9e4, 9e4], [9.1e4, 9e4], [9.1e4, 9.1e4]]], -4000, -4000, 100, 80), null, 'an outline nowhere near is open water');
  const d = ground.distances([[[-1000, -1000], [1000, -1000], [1000, 1000], [-1000, 1000]]], -4000, -4000, 100, 80), at = (x, z) => d[Math.floor((z + 4000) / 100) * 80 + Math.floor((x + 4000) / 100)];
  close(at(50, 50), -950, 75); close(at(2050, 50), 1050, 75); close(at(-950, -3050), 2050, 75);
});
test('the chart of the map\'s coast has land where the map has land', () => {
  const frame = frameFor(world, {lat: 16.2, lon: 120.3}), aim = toLocal(frame, {lat: 16.2, lon: 120.3}), field = coastField(frame, aim.x, aim.z);
  assert.ok(field.land);
  for (const place of [{lat: 16.4, lon: 120.6}, {lat: 16.0, lon: 120.0}, {lat: 16.3, lon: 120.2}, {lat: 16.1, lon: 120.5}]) {
    const p = toLocal(frame, place), s = field.at(p.x, p.z).shore;
    if (Math.abs(s) > 900) assert.equal(s < 0, landAt(place.lat, place.lon), `${place.lat}, ${place.lon}: ${s.toFixed(0)} m`);
  }
  const open = frameFor(world, {lat: 12, lon: 115}), sea = coastField(open, 0, 0);
  assert.equal(sea.land, false); assert.ok(sea.at(3000, -2000).shore > 1e4);
});
test('a sensor over open sea defers regional land until it reaches a coast', ctx => {
  const surface = createWorldGround();
  ctx.after(() => surface.dispose());
  const shader = {uniforms: {}, vertexShader: '', fragmentShader: ''};
  surface.land.material.onBeforeCompile(shader);
  const show = (lat, lon) => {
    const frame = frameFor(world, {lat, lon}), aim = toLocal(frame, {lat, lon});
    surface.update({frame, aim, footprint: {...aim, size: 4000}, t: 0, scenes: []});
    return surface.land.visible;
  };
  assert.equal(show(12, 115), false);
  assert.equal(shader.uniforms.wfRegion.value, null);
  assert.equal(show(16.2, 120.3), true);
  const first = shader.uniforms.wfRegion.value;
  assert.ok(first?.isTexture);
  assert.equal(show(12, 115), false);
  assert.equal(show(16.2, 120.3), true);
  assert.equal(shader.uniforms.wfRegion.value, first);
});
test('a scene on the mainland keeps its own shore, and the map\'s country joins it with no sea behind the base', () => {
  for (const key of ['SORTIE', 'SUBS']) {
    const pir = pirOf(key), scene = buildTargetScene(pir), own = mainlandOf(scene.group.userData.ground);
    assert.ok(own, key + ' lays a piece of the mainland');
    assert.ok(own.cut[1], 'cut off square on its landward side');
    const frame = frameFor(world, pir), at = toLocal(frame, pir), field = coastField(frame, Math.round(at.x / 12000) * 12000, Math.round(at.z / 12000) * 12000, [{...own, x: at.x, z: at.z, key}]);
    const chart = scene.group.userData.ground.chart;
    // on the scene's own ground the world agrees with the scene about what is land and what is water
    let agree = 0, tried = 0;
    for (let x = own.box[0] + 300; x < own.box[2]; x += 450) for (let z = own.box[1] + 300; z < own.box[3]; z += 450) {
      const mine = chart.at(x, z).shore, theirs = field.at(at.x + x, at.z + z).shore;
      if (Math.abs(mine) < 450) continue;
      tried++; if ((mine < 0) === (theirs < 0)) agree++;
      close(field.at(at.x + x, at.z + z).wild, 0, .02, 'and adds no coast of its own there (a reading within a cell of the edge takes a hair of its neighbour)');
    }
    assert.ok(tried > 20 && agree === tried, `${key}: ${agree} of ${tried} places agree`);
    // behind the base the land runs on: no strip of sea between the scene's ground and the map's
    // (but where the real inlet to the inner harbour runs in past the edge of the scene's ground)
    const inlet = x => [-600, 0, 600].some(d => chart.at(x + d, own.box[1] + 60).shore > -20);
    for (let x = own.box[0]; x <= own.box[2]; x += 500) if (!inlet(x)) for (const back of key === 'SUBS' ? [100, 800, 2500] : [100, 800, 2500, 6000]) {    // (six kilometres north of the submarine piers the map has Haitang Bay's shore)
      const s = field.at(at.x + x, at.z + own.box[1] - back).shore;
      assert.ok(s < 0, `${key}: ${back} m behind the base at x ${x} the world has ${s.toFixed(0)} m of water`);
    }
    // far away the map's own coast is untouched
    const far = {lat: pir.lat + .35, lon: pir.lon + .3}, p = toLocal(frame, far), plain = coastField(frame, Math.round(at.x / 12000) * 12000, Math.round(at.z / 12000) * 12000);
    close(field.at(p.x, p.z).shore, plain.at(p.x, p.z).shore, 1, 'forty kilometres off');
    close(field.at(p.x, p.z).wild, 1, 1e-6);
    scene.dispose();
  }
});
test('a scene\'s chart covers everything the scene laid, so its water has no edge in a wider picture', () => {
  for (const key of ['RADARS', 'SORTIE', 'SUBS']) {
    const pir = pirOf(key), scene = buildTargetScene(pir), {chart, lands} = scene.group.userData.ground;
    const [x0, z0, w, h] = chart.box;
    for (const land of lands) { const b = land.shape.bounds; assert.ok(b[0] >= x0 && b[1] >= z0 && b[2] <= x0 + w && b[3] <= z0 + h, `${key}: ground from ${b} is inside the chart`); }
    assert.ok(chart.cell <= pir.extent_m * 2.1 / 448 + 1e-9 || chart.cols === 1280 || chart.rows === 1280, 'at the cell size its own frame has');
    scene.dispose();
  }
  const island = [[-200, -200], [200, -200], [200, 200], [-200, 200]], wind = {from: 50, speed: 6.5}, swell = {from: 62, height: 1.1, length: 115};
  const framed = chartOf({lands: [{points: island.map(([x, z]) => [x + 2000, z]), surf: 1}]}, 1000, wind, swell), whole = chartOf({lands: [{points: island.map(([x, z]) => [x + 2000, z]), surf: 1}]}, 1000, wind, swell, {whole: true});
  assert.equal(framed.cols, 1, 'framed, the chart stops at the site and never sees the island');
  assert.ok(whole.box[0] + whole.box[2] >= 2200, 'whole, it reaches the island');
});

// ---------------------------------------------------------------- two requirements at one place
// The sites as the exercise places them (sentry.py), for exercises the fixture does not hold.
const SITE = {RADARS: [9.563, 112.893, 1400, 'A'], FIGHTERS: [9.548, 112.888, 1200, 'A'], MILITIA: [15.135, 117.742, 2200, 'B'], DREDGE: [15.108, 117.826, 2400, 'B'], SAG: [15.21, 118.14, 5200, 'B']};
const siteOf = (key, id) => ({id, key, variant: 'true', lat: SITE[key][0], lon: SITE[key][1], extent_m: SITE[key][2], sector: SITE[key][3], deceivable: true, issued: 0, deadline: 86400});
const exercise = keys => ({...world, pirs: keys.map((key, i) => siteOf(key, 'PIR-' + (i + 1)))});
test('a place two requirements share is drawn by one of them, the same one however the sensor arrives', () => {
  const both = exercise(['RADARS', 'SAG', 'FIGHTERS', 'MILITIA', 'DREDGE']), other = exercise(['DREDGE', 'FIGHTERS', 'MILITIA', 'RADARS', 'SAG']);
  const [radars, sag, fighters, militia, dredge] = both.pirs;
  assert.equal(placeOf('RADARS'), placeOf('FIGHTERS')); assert.equal(placeOf('SAG'), null);
  for (const w of [both, other]) {
    const by = key => w.pirs.find(p => p.key === key);
    assert.equal(placeHost(w, by('RADARS')).key, 'FIGHTERS'); assert.equal(placeHost(w, by('FIGHTERS')).key, 'FIGHTERS');
    assert.equal(placeHost(w, by('MILITIA')).key, 'DREDGE'); assert.equal(placeHost(w, by('SAG')).key, 'SAG');
  }
  const scenes = flags => both.pirs.map(pir => ({pir, ccd: !!flags?.[pir.key]}));
  const roles = (at, flags) => Object.fromEntries(standing(both, {at, scenes: scenes(flags)}).map(x => [x.pir.key, (x.shared ? 'shared' : 'whole') + (x.ccd ? '+ccd' : '')]));
  // aimed at either end of Fiery Cross, or at the sea between them: the same one whole, the other on its ground
  for (const at of [radars, fighters, {lat: 9.555, lon: 112.95}]) assert.deepEqual(roles(at), {RADARS: 'shared', FIGHTERS: 'whole'});
  // camouflage over either changes its face, not who draws the place
  assert.deepEqual(roles(radars, {RADARS: true}), {RADARS: 'shared+ccd', FIGHTERS: 'whole'});
  assert.deepEqual(roles(radars, {FIGHTERS: true}), {RADARS: 'shared', FIGHTERS: 'whole+ccd'});
  // every scene that stands is whole or shared, and each place in view has exactly one whole
  for (const at of [radars, militia, dredge, sag, {lat: 12, lon: 115}]) {
    const up = standing(both, {at, scenes: scenes()}), hosts = up.filter(x => !x.shared && placeOf(x.pir.key)).map(x => placeOf(x.pir.key));
    assert.deepEqual([...new Set(up.filter(x => placeOf(x.pir.key)).map(x => placeOf(x.pir.key)))].sort(), hosts.sort());
  }
  assert.deepEqual(roles(militia), {MILITIA: 'shared', DREDGE: 'whole', SAG: 'whole'});
  // a place stands or goes as one: 69 km from one of its requirements and further from the other, both are up
  const edge = toGeo(radars, 0, -69500);
  assert.ok(km(edge, fighters) > view.NEIGHBOUR_KM && km(edge, radars) < view.NEIGHBOUR_KM);
  assert.deepEqual(roles(edge), {RADARS: 'shared', FIGHTERS: 'whole'});
  assert.deepEqual(roles(toGeo(radars, 0, -73000)), {});
  // a guest is never without its host, even if the caller left the host out
  assert.deepEqual(standing(both, {at: radars, scenes: [{pir: radars, ccd: false}]}).map(x => [x.pir.key, x.shared]), [['RADARS', true], ['FIGHTERS', false]]);
});
test('a place with only one of its requirements in the exercise is built whole, as it always was', () => {
  for (const key of ['RADARS', 'FIGHTERS', 'MILITIA', 'DREDGE']) {
    const alone = exercise([key, 'SAG']), pir = alone.pirs[0];
    assert.equal(placeHost(alone, pir), pir);
    assert.deepEqual(standing(alone, {at: pir, scenes: alone.pirs.map(p => ({pir: p, ccd: false}))}).map(x => [x.pir.key, x.shared]), [[key, false], ...(km(pir, alone.pirs[1]) <= view.NEIGHBOUR_KM ? [['SAG', false]] : [])]);
  }
  // the fixture exercise has one requirement at each of its places
  for (const pir of world.pirs) assert.equal(placeHost(world, pir), pir);
});
test('the sea and the join read the host\'s chart when the sensor is on a scene built on its ground', () => {
  const both = exercise(['RADARS', 'FIGHTERS']), [radars, fighters] = both.pirs, frame = frameFor(both, radars);
  const host = buildTargetScene(fighters), at = {host: toLocal(frame, fighters), guest: toLocal(frame, radars)};
  // a scene built with none of the place's ground: nothing noted, no chart, no sea of its own
  const bare = {chart: {cols: 1}, lands: [], sea: [], wind: {from: 50, speed: 6.5}, swell: {from: 62, height: 1.1, length: 115}};
  const world2 = createWorldGround(), chart = host.group.userData.ground.chart;
  // the aim is on the guest, which is therefore the nearest scene
  world2.update({frame, aim: at.guest, footprint: {x: at.guest.x, z: at.guest.z, size: 4000}, t: 0,
    scenes: [{key: radars.id, x: at.guest.x, z: at.guest.z, ground: bare}, {key: fighters.id, x: at.host.x, z: at.host.z, ground: host.group.userData.ground}]});
  const u = world2.sea.material.onBeforeCompile ? (() => { const shader = {uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '#include <common>#include <color_fragment>#include <opaque_fragment>#include <normal_pars_fragment>'}; world2.sea.material.onBeforeCompile(shader); return shader.uniforms; })() : {};
  assert.equal(u.wfChart.value, chart.chart, 'the water is charted by the host');
  close(u.wfChartBox.value.x, chart.box[0] + at.host.x, 1e-3); close(u.wfChartBox.value.y, chart.box[1] + at.host.z, 1e-3);
  assert.equal(u.wfUseB.value, 0, 'and by nothing else: the guest has no chart to lay over it');
  close(u.wfDeep.value.r, host.group.userData.ground.sea[0].wfDeep.value.r, 1e-6, 'in the host\'s water');
  // where the two sites lie from each other in the world: what a place's layout must agree with
  close(at.host.x - at.guest.x, -548.27, .05); close(at.host.z - at.guest.z, 1667.92, .05);
  const shoal = exercise(['MILITIA', 'DREDGE']), d = toLocal(frameFor(shoal, shoal.pirs[0]), shoal.pirs[1]);
  close(d.x, 9017.55, .05); close(d.z, 3000.54, .05);
  host.dispose(); world2.dispose();
});

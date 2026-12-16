// Blue's airfields, the aircraft standing on them, and the path each sortie is drawn along near its field.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';

// The ground paints its textures on a canvas. Nothing here looks at a texture, so a canvas that accepts every call will do.
const anything = () => new Proxy(function () {}, {get: (t, k) => k === Symbol.toPrimitive ? () => 0 : anything(), apply: () => anything(), construct: () => anything(), set: () => true});
const pixels = (w, h) => ({width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4))});
globalThis.document ??= {createElement: () => ({width: 0, height: 0, style: {}, addEventListener() {}, toDataURL: () => '',
  getContext: () => new Proxy({createImageData: (w, h) => pixels(w?.width ?? w, w?.height ?? h), getImageData: (x, y, w, h) => pixels(w, h), putImageData() {}},
    {get: (t, k) => k in t ? t[k] : anything(), set: () => true})})};
const {simulate, aircraftAt, targetsFor} = await import('../src/game.js');
const {flightAt, drawnRoute, sortiesOf, turnOnto, pathOf, blueNear, FLIGHT, _test: flight} = await import('../src/blue-flight.js');
const {FIELDS, AIRFRAMES, toSite, toField, fieldPoint, airframeOf, typeOf, standOf, runwayInUse, wayOut, wayIn, basePlaces} = await import('../src/blue-bases.js');
const {sightOf, basesInView, noPicture, fieldWords} = await import('../src/blue-sight.js');
const {sightOf: ruledSight} = await import('../src/sensor-aim.js');
const {standing} = await import('../src/sensor-view.js');
const {buildBaseScene, BASE_KEYS} = await import('../src/scenes-blue.js');
const {blueModel, groundCrew} = await import('../src/blue-aircraft.js');
const {steeringWind} = await import('../src/weather-visuals.js');
const {toLocal} = await import('../src/world-frame.js');
const {km} = await import('../src/geo.js');
const {isSatellite} = await import('../src/sensors.js');

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const asset = id => world.assets.find(a => a.id === id), pir0 = world.pirs.find(p => p.issued === 0).id;
// (sent to hold at the estimate: what a crew does on station about a subject under way is another test's, crew.test.js)
const order = (id, t, a, profile = 'close') => ({id, t, asset: a, pir: pir0, profile, search: false}), recall = (id, t, a) => ({id, t, asset: a, rtb: true});
// One watch with every kind of sortie in it: a long one, a second from the same base in the same minute recalled after
// eleven minutes, one recalled at once, a high-altitude aircraft from Guam, and one that was airborne when the watch opened.
const ORDERS = [order('O1', 610, 'MQ9-1'), recall('O2', 9000, 'MQ9-1'), order('O3', 615, 'MQ9-2'), recall('O4', 1300, 'MQ9-2'), order('O5', 1800, 'RQ180-1'), recall('O6', 12000, 'RQ180-1'),
  recall('O7', 3000, 'RQ4-1'), order('O8', 2400, 'RQ170-1'), recall('O9', 2500, 'RQ170-1'), recall('O10', 600, 'MQ4C-1')];
const sim = simulate(world, {orders: ORDERS});
const plans = id => flight.plansOf(world, sim, asset(id)), at = (id, t) => flightAt(world, sim, asset(id), t);
const apart = (a, b) => { const l = toLocal(a, b); return Math.hypot(l.x, l.z); }, swing = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

test('the rules\' route is not touched: the same orders replay to the same route whether or not anything is drawn', () => {
  const again = simulate(world, {orders: ORDERS});
  for (const a of world.assets.filter(x => !isSatellite(x))) {
    for (let t = 0; t < world.duration; t += 1777) flightAt(world, again, a, t);
    drawnRoute(world, again, a);
    assert.deepEqual(again.aircraft.get(a.id).route, sim.aircraft.get(a.id).route, a.id);
    assert.deepEqual(again.aircraft.get(a.id).timeline, sim.aircraft.get(a.id).timeline, a.id);
  }
  assert.deepEqual(again.events, sim.events);
  // and what a requirement in reach would be is the rules' answer from the rules' position, drawn path or not
  const reaper = asset('MQ9-1');
  for (const t of [700, 1000, 5000, 15500]) assert.deepEqual(sightOf(world, sim, reaper, t).targets.map(x => x.pir.id), targetsFor(world, sim, reaper, t).map(x => x.pir.id));
});

test('the sorties of a replayed watch: when each left the ground, landed or was already in the air', () => {
  assert.deepEqual(sortiesOf(sim.aircraft.get('MQ9-1')), [{off: 660, on: 15900, lost: null}]);
  assert.deepEqual(sortiesOf(sim.aircraft.get('RQ4-1')).map(s => s.off), [null], 'airborne when the watch opened: no way out to draw');
  assert.ok(sortiesOf(sim.aircraft.get('RQ4-1'))[0].on > 3000);
  assert.deepEqual(sortiesOf(sim.aircraft.get('MQ9-3')), [], 'never tasked: on its stand all day');
  // an order given at the watch's first second: the aircraft is rolling at 0000Z, not already away
  const early = simulate(world, {orders: [order('E1', 0, 'MQ9-1')]}), first = flightAt(world, early, asset('MQ9-1'), 0);
  assert.equal(sortiesOf(early.aircraft.get('MQ9-1'))[0].off, 0);
  assert.equal(first.phase, 'roll'); assert.equal(first.ground, true); assert.equal(flightAt(world, early, asset('MQ9-1'), 75).ground, false);
});

test('the drawn path is continuous in position, height and heading through every phase, for every aircraft', () => {
  for (const a of world.assets.filter(x => !isSatellite(x))) {
    let prev = null; const seen = new Set();
    for (let t = 0; t <= 24000; t += .5) {
      const f = at(a.id, t);
      seen.add(f.phase);
      if (prev && (f.drawn || prev.drawn)) {
        const moved = apart(prev, f), top = Math.max(f.speed, prev.speed, 12);
        assert.ok(moved <= top * .5 * 1.5 + .6, `${a.id} at ${t}: moved ${moved.toFixed(1)} m in half a second (${prev.phase} to ${f.phase}, ${top.toFixed(0)} m/s)`);
        assert.ok(Math.abs(f.alt - prev.alt) * 1000 <= 26, `${a.id} at ${t}: height changed ${((f.alt - prev.alt) * 1000).toFixed(1)} m`);
        if (f.speed > 2 && prev.speed > 2) assert.ok(swing(f.heading, prev.heading) <= (f.ground ? 26 : 7), `${a.id} at ${t}: heading swung ${swing(f.heading, prev.heading).toFixed(1)} degrees (${f.phase})`);
      }
      assert.ok(f.agl >= -.01, `${a.id} at ${t}: ${f.agl} m above its field`);
      if (f.ground) assert.equal(f.agl, 0);
      prev = f;
    }
    if (a.id === 'MQ9-1') for (const phase of ['parked', 'start', 'taxi', 'lineup', 'roll', 'climb', 'enroute', 'descent', 'final', 'rollout', 'taxi-in', 'shutdown']) assert.ok(seen.has(phase), `MQ9-1 was never in ${phase}`);
  }
});

test('leaving: lined up when the order takes effect, rolling at that second at the type\'s own acceleration, and meeting the rules\' route exactly', () => {
  const [p] = plans('MQ9-1'), o = p.out, air = AIRFRAMES.MQ9, reaper = asset('MQ9-1'), v = reaper.speed_kmh / 3.6;
  assert.equal(o.roll0, 660, 'the minute the order of 610 s takes effect');
  assert.equal(at('MQ9-1', 659).phase, 'lineup'); assert.match(at('MQ9-1', 655).words, /^Lined up on runway \d\d · rolling in 5 s$/);
  const start = at('MQ9-1', 660), mid = at('MQ9-1', 680), stand = standOf(world, reaper);
  assert.equal(start.phase, 'roll'); assert.equal(start.speed, 0);
  assert.ok(Math.abs(mid.speed - air.push * 20) < 1e-9 && Math.abs(apart(start, mid) - .5 * air.push * 400) < .5, 'half a times a times t squared down the runway');
  assert.ok(Math.abs(o.lift - 660 - air.unstick / air.push) < 1e-9);
  assert.equal(at('MQ9-1', o.lift - .01).ground, true); assert.equal(at('MQ9-1', o.lift + .5).ground, false);
  assert.ok(Math.abs(at('MQ9-1', o.lift + .01).speed - air.unstick) < .2, 'it leaves the ground at its unstick speed');
  // before the run: engine start on the stand, then the taxi, in the minutes a watch played forward never saw
  assert.ok(o.from < 660 - 120 && at('MQ9-1', o.from + 1).phase === 'start' && at('MQ9-1', o.from - 1).phase === 'parked');
  const parked = at('MQ9-1', 10), [u, w] = fieldPoint(FIELDS.BASA, reaper.home, parked);
  assert.ok(Math.abs(u - stand.u) < .01 && Math.abs(w - stand.v) < .01);
  // the join: the same place, height and heading as the rules' aircraft, within six to fourteen minutes, and never faster than 1.3 times its speed
  assert.ok(o.join >= 660 + FLIGHT.joinFrom && o.join <= 660 + FLIGHT.joinBy);
  assert.ok(o.fly.steady <= FLIGHT.fastest * v + 1e-9 && o.fly.steady > v);
  const before = at('MQ9-1', o.join - .05), after = at('MQ9-1', o.join), rules = aircraftAt(sim, 'MQ9-1', o.join);
  assert.equal(before.drawn, true); assert.equal(after.drawn, false);
  assert.ok(apart(before, rules) < 6 && Math.abs(before.alt - rules.alt) < .002 && swing(before.heading, after.heading) < 1.5, `${apart(before, rules)} m, ${(before.alt - rules.alt) * 1000} m`);
  assert.ok(Math.abs(before.speed - v) < .5, 'and it has come back to the rules\' speed');
  // a Reaper is slow and takes a long run; the high-altitude aircraft climbs away more steeply
  const hale = plans('RQ180-1')[0].out, rise = (id, out) => (at(id, out.lift + 40).agl) / 40;
  assert.ok(air.unstick < AIRFRAMES.RQ180.unstick && air.unstick / air.push > AIRFRAMES.RQ180.unstick / AIRFRAMES.RQ180.push);
  assert.ok(rise('RQ180-1', hale) > 1.5 * rise('MQ9-1', o));
});

test('returning: off the rules\' route in time to come down, a straight final three degrees steep, wheels down at the rules\' minute, and in to its own stand', () => {
  const [p] = plans('MQ9-1'), h = p.home, air = AIRFRAMES.MQ9, reaper = asset('MQ9-1');
  assert.equal(h.down, 15900);
  const leaving = at('MQ9-1', h.leave + .05), rules = aircraftAt(sim, 'MQ9-1', h.leave);
  assert.ok(apart(leaving, rules) < 8 && Math.abs(leaving.alt - rules.alt) < .003);
  assert.ok(h.down - h.leave >= (rules.alt * 1000 - FIELDS.BASA.surface) / air.sink, 'time enough to descend at its own rate');
  assert.ok(h.fly.steady <= FLIGHT.fastest * reaper.speed_kmh / 3.6 + 1e-9);
  // on final: lined up with the runway in use, on the three-degree path
  for (const back of [110, 80, 60, 30, 12]) {
    const f = at('MQ9-1', 15900 - back), left = +/· ([\d.]+) km to run/.exec(f.words)[1] * 1000;
    assert.equal(f.phase, 'final'); assert.ok(swing(f.heading, p.heading) < 1, `heading ${f.heading} on runway ${p.runway}`);
    if (f.agl > 2 * FLIGHT.flare) assert.ok(Math.abs(f.agl / left - FLIGHT.glide) < .004, `${f.agl.toFixed(1)} m at ${left} m to run`);
  }
  const touch = at('MQ9-1', 15900), short = at('MQ9-1', 15899.9);
  assert.equal(touch.phase, 'rollout'); assert.ok(short.agl < .5 && short.agl >= 0); assert.ok(Math.abs(touch.speed - air.over) < 1e-6);
  const [u, w] = fieldPoint(FIELDS.BASA, reaper.home, touch), rw = FIELDS.BASA.runways[0];
  assert.ok(Math.abs(w - rw.v) < .01 && u > rw.a + 200 && u < rw.b - 200, 'on the runway, past the threshold');
  // the landing run, the taxi in and the shut-down, ending where it started the day, facing the same way
  const done = at('MQ9-1', h.until + 1), first = at('MQ9-1', 10);
  assert.equal(done.phase, 'parked'); assert.equal(done.state, 'turnaround');
  assert.ok(apart(done, first) < .01 && swing(done.heading, first.heading) < .01);
  const last = at('MQ9-1', h.until - FLIGHT.shutDown - .5);
  assert.equal(last.phase, 'taxi-in'); assert.ok(apart(last, first) < 3 && swing(last.heading, first.heading) < 12, 'it arrives on its stand facing the way it parks');
  // an aircraft that was in the air when the watch opened has a way home and no way out
  const [g] = plans('RQ4-1');
  assert.equal(g.out, null); assert.ok(g.home && at('RQ4-1', g.home.until + 5).phase === 'parked' && at('RQ4-1', g.home.until + 5).base === 'ANDERSEN');
});

test('the runway in use is the one into the wind the watch\'s weather gives', () => {
  for (const [id, F] of Object.entries(FIELDS)) {
    const base = world.bases[id], wind = steeringWind(world.weather, base.lat), use = runwayInUse(F, wind), [along] = toField(F, [wind.x, wind.z]);
    assert.ok(use.headwind >= 0 && Math.abs(use.headwind - Math.abs(along)) < 1e-9, `${id}: a headwind of ${use.headwind}`);
    assert.equal(use.name, use.dir > 0 ? F.runways[0].low : F.runways[0].high);
    const other = runwayInUse(F, {x: -wind.x, z: -wind.z});
    assert.equal(other.dir, -use.dir); assert.notEqual(other.name, use.name);
  }
  const [p] = plans('MQ9-1'), wind = steeringWind(world.weather, world.bases.BASA.lat);
  assert.equal(p.runway, runwayInUse(FIELDS.BASA, wind).name);
  // turn the wind round and the same sortie rolls the other way, from the other end
  const turned = {...world, weather: {...world.weather, flow: {...world.weather.flow, u: -world.weather.flow.u, v: -world.weather.flow.v}}};
  const there = simulate(turned, {orders: ORDERS}), a = flightAt(turned, there, asset('MQ9-1'), 660), b = flightAt(turned, there, asset('MQ9-1'), 690), here = at('MQ9-1', 690), was = at('MQ9-1', 660);
  assert.ok(swing(a.heading, was.heading) > 179 && apart(a, was) > 2000);
  const run = (p, q) => { const l = toLocal(p, q); return Math.atan2(l.x, -l.z) * 180 / Math.PI; };
  assert.ok(swing(run(a, b), run(was, here)) > 179);
});

test('a sortie recalled at once never leaves the ground; one recalled within minutes is one circuit; two in one minute go one after the other', () => {
  const [quick] = plans('RQ170-1');
  assert.ok(quick.sortie.on - quick.sortie.off < FLIGHT.abandon && quick.out.abandoned && !quick.home);
  for (let t = quick.out.from; t < quick.out.abandoned.until + 5; t += 1) { const f = at('RQ170-1', t); assert.equal(f.ground, true, `at ${t}`); }
  assert.match(at('RQ170-1', quick.out.roll0 + quick.out.abandoned.up + 5).words, /abandoned/);
  assert.equal(at('RQ170-1', quick.out.abandoned.until + 1).phase, 'parked');
  const [circuit] = plans('MQ9-2');
  assert.equal(circuit.out.join, circuit.home.leave, 'the way out and the way home meet at the middle of the sortie');
  assert.ok(circuit.out.join > circuit.out.lift && circuit.home.down > circuit.home.leave);
  // the second Reaper of the base, launched by the rules in the same minute, rolls when the first is clear
  assert.equal(plans('MQ9-1')[0].out.roll0, 660); assert.equal(circuit.out.roll0, 660 + FLIGHT.gap);
  assert.ok(apart(at('MQ9-1', 664), at('MQ9-2', 664)) < 1 === false || at('MQ9-2', 664).phase === 'lineup');
});

test('turns are never tighter than the type\'s own, and a path knows its length', () => {
  const r = 1500, line = turnOnto([0, 0], 0, [9000, 4000], Math.PI / 2, r), p = pathOf(line);
  assert.deepEqual(line.at(-1), [9000, 4000]);
  for (let d = 200; d < p.length - 200; d += 100) {
    const a = p.pose(d - 50, 110).way, b = p.pose(d + 50, 110).way, bend = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
    assert.ok(bend <= 100 / r * 1.1, `a bend of ${bend} radians in 100 m at ${d}`);
  }
  assert.ok(Math.abs(p.pose(p.length - 1, 2).way - Math.PI / 2) < .02 && Math.abs(p.pose(1, 2).way) < .02);
  assert.ok(p.length > Math.hypot(9000, 4000) && p.length < Math.hypot(9000, 4000) * 1.25);
});

test('the map\'s route is the rules\' route with the drawn path in its place near the field, and nowhere else different', () => {
  const reaper = asset('MQ9-1'), route = drawnRoute(world, sim, reaper), rules = sim.aircraft.get('MQ9-1').route, [p] = plans('MQ9-1');
  for (let i = 1; i < route.length; i++) assert.ok(route[i].t > route[i - 1].t);
  const outside = route.filter(q => (q.t < p.out.from || q.t > p.out.join) && (q.t < p.home.leave || q.t > p.home.until));
  for (const q of outside) assert.deepEqual(q, rules.find(r => r.t === q.t));
  const rolling = route.filter(q => q.t >= 660 && q.t <= p.out.lift);
  assert.ok(rolling.length >= 6 && rolling.every(q => q.alt === 0 && km(q, reaper.home) < 3), 'on the runway, not six kilometres out');
  assert.equal(drawnRoute(world, sim, asset('MQ9-3')), sim.aircraft.get('MQ9-3').route, 'an aircraft that never flew has the rules\' route itself');
});

test('the fields: real runways, every stand on its apron, and ways out and in that keep to the pavement', () => {
  assert.deepEqual(Object.keys(FIELDS).sort(), Object.keys(world.bases).sort());
  assert.deepEqual(BASE_KEYS.slice().sort(), Object.keys(FIELDS).sort());
  const A = FIELDS.ANDERSEN;
  assert.deepEqual(A.runways.map(r => [r.low, r.high, r.b - r.a]), [['06R', '24L', 3410], ['06L', '24R', 3218]]);
  assert.ok(Math.abs(A.bearing - 66) < 2 && FIELDS.BASA.runways[0].low === '03' && FIELDS.BAUTISTA.runways[0].high === '27');
  for (const F of Object.values(FIELDS)) {
    const mates = world.assets.filter(a => a.home?.id === F.id && !isSatellite(a));
    assert.ok(mates.length <= F.stands.length, `${F.id} has a stand for each of its ${mates.length} aircraft`);
    const stands = mates.map(a => standOf(world, a));
    assert.equal(new Set(stands.map(s => s.index)).size, mates.length);
    const lo = Math.min(F.apron.near, F.apron.far), hi = Math.max(F.apron.near, F.apron.far);
    for (const [u, v] of F.stands) assert.ok(u > F.apron.a + 20 && u < F.apron.b - 20 && v > lo + 20 && v < hi - 20);
    assert.ok(Math.abs(F.stands[0][0] - F.stands[1][0]) >= Math.max(...mates.map(a => airframeOf(a).span)) * .5 + AIRFRAMES.MQ9.span / 2 + 4, 'wingtips clear of the next stand');
    // a round trip through the field's frame, and the runway heading by the compass
    const [x, z] = toSite(F, [1000, 0]), back = toField(F, [x, z]);
    assert.ok(Math.abs(back[0] - 1000) < 1e-9 && Math.abs(back[1]) < 1e-9 && Math.abs(Math.atan2(x, -z) * 180 / Math.PI - F.bearing) < 1e-9);
    for (const dir of [1, -1]) for (const stand of stands) {
      const out = wayOut(F, stand, dir), rw = F.runways[0];
      assert.deepEqual(out.points[0], [stand.u, stand.v]); assert.deepEqual(out.points.at(-1), [out.start, rw.v]);
      assert.ok(out.start > rw.a && out.start < rw.b);
      const home = wayIn(F, stand, dir, out.start + dir * 300, out.start + dir * 1500);
      assert.deepEqual(home.points.at(-1), [stand.u, stand.v]); assert.ok(F.links.includes(home.off) && (home.off - (out.start + dir * 1500)) * dir >= 0, 'it leaves the runway at a link ahead of where it stopped');
      // the last leg comes onto the stand from behind, so the aircraft stops facing the lane
      assert.equal(home.points.at(-2)[1], F.back);
    }
  }
  assert.equal(typeOf(asset('RQ170-1')), 'RQ170'); assert.equal(typeOf(asset('RQ180-1')), 'RQ180'); assert.equal(typeOf(asset('MQ4C-1')), 'MQ4'); assert.equal(typeOf(asset('RQ4-1')), 'RQ4');
});

test('each base is built as a place: its runways, taxiways, apron and stands are pavement at the height the flight path uses', () => {
  for (const place of basePlaces(world)) {
    const F = FIELDS[place.base], scene = buildBaseScene(place, world), ground = scene.group.userData.ground, high = (u, v) => ground.heightAt(...toSite(F, [u, v]));
    assert.equal(scene.evidence.length, 0, 'a base is no requirement: nothing is charted on it');
    for (const rw of F.runways) for (const u of [rw.a + 10, 0, rw.b - 10]) assert.ok(Math.abs(high(u, rw.v) - F.surface) < 1e-6, `${place.base}: the runway at ${u}`);
    assert.ok(Math.abs(high(0, F.taxiway) - F.surface) < 1e-6);
    for (const [u, v] of F.stands) assert.ok(Math.abs(high(u, v) - F.surface) < 1e-6, `${place.base}: the stand at ${u}, ${v}`);
    for (const dir of [1, -1]) { const way = pathOf(wayOut(F, {u: F.stands[0][0], v: F.stands[0][1]}, dir).points); for (let d = 0; d <= way.length; d += 15) { const [u, v] = way.at(d); assert.ok(Math.abs(high(u, v) - F.surface) < 1e-6, `${place.base}: the way out leaves the pavement at ${u.toFixed(0)}, ${v.toFixed(0)}`); } }
    const way = pathOf(wayIn(F, {u: F.stands[0][0], v: F.stands[0][1]}, 1, F.runways[0].a + 320, F.runways[0].a + 1500).points);
    for (let d = 0; d <= way.length; d += 15) { const [u, v] = way.at(d); assert.ok(Math.abs(high(u, v) - F.surface) < 1e-6, `${place.base}: the way in leaves the pavement at ${u.toFixed(0)}, ${v.toFixed(0)}`); }
    // the grass beside the runway is the field's own level, a step below its pavement
    assert.ok(Math.abs(high(350, F.runways[0].v - F.side * 110) - F.elevation) < .1, `${place.base}: the grass beside the runway`);
    // cost: one merged mesh of fixed works, its lamps one cloud, within the scene limits
    let meshes = 0, triangles = 0;
    scene.group.traverse(o => { if (o.isMesh || o.isPoints) { meshes++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    assert.ok(meshes <= 60 && triangles < 450000, `${place.base}: ${meshes} draw calls, ${Math.round(triangles)} triangles`);
    assert.ok(scene.group.getObjectByName('airfield lights').geometry.attributes.position.count > 300);
    // the lamps come on with the dusk at the base and go off with the day
    const night = scene.group.getObjectByName('airfield lights').material.uniforms.uNight, noon = ((12 - place.lon / 15 + 24) % 24) * 3600;
    scene.animate(noon); assert.equal(night.value, 0);
    scene.animate((noon + 43200) % 86400); assert.equal(night.value, 1);
    scene.dispose();
  }
  // Andersen stands on its plateau, 165 m above a coastal terrace and the sea; the other two are on low ground
  const guam = buildBaseScene(basePlaces(world).find(p => p.base === 'ANDERSEN'), world).group.userData.ground;
  assert.ok(Math.abs(guam.heightAt(...toSite(FIELDS.ANDERSEN, [350, 0])) - 165) < .1 && guam.heightAt(3300, -400) < 4 && guam.heightAt(3300, -400) > 0 && guam.heightAt(4300, -400) === 0);
});

test('the aircraft are the Hangar\'s models at true size, and each state has its ground equipment', () => {
  for (const [type, spec] of Object.entries(AIRFRAMES)) {
    const m = blueModel(type), box = m.body.boundingBox;
    assert.ok(Math.abs(box.max.z - box.min.z - spec.span) < spec.span * .01, `${type}: a span of ${box.max.z - box.min.z} m`);
    assert.ok(Math.abs(m.length - spec.length) < spec.length * .1, `${type}: ${m.length} m long`);
    assert.ok(Math.abs(box.max.x + box.min.x) < .01 && box.max.x > 0, 'nose along +x, about its middle');
    assert.ok(box.min.y >= m.sits - .01 && (m.gear ? m.sits > .8 : box.min.y < .05), 'on its wheels');
    assert.ok(m.triangles > 15000 && m.triangles < 35000);
    assert.equal(blueModel(type), m, 'made once and shared');
    assert.equal(m.body.attributes.tone.count, m.body.attributes.position.count);
    // a conventional airframe returns radar strongly; the two flying wings hardly at all
    assert.equal(m.body.attributes.tone.getX(0) < .1, type === 'RQ170' || type === 'RQ180');
    for (const state of ['parked', 'start', 'turnaround', 'repair']) assert.ok(groundCrew(type, state).attributes.position.count > 30);
    const size = s => groundCrew(type, s).attributes.position.count;
    assert.ok(size('start') < size('parked') && size('parked') < size('turnaround') && size('turnaround') < size('repair'), 'more about it the longer it is to stay');
  }
});

test('the sensor of an aircraft on its field: the view from the turret, ahead and level, and the same camera into the air', () => {
  const reaper = asset('MQ9-1'), size = {width: 1440, height: 900}, parked = sightOf(world, sim, reaper, 10, {size}), air = AIRFRAMES.MQ9;
  assert.equal(ruledSight(world, sim, reaper, 10, {size}).ok, false, 'the rules\' own sight has nothing for an aircraft on the ground');
  assert.ok(parked.ok && parked.forced && parked.free && !parked.chosen, 'a free look, with no target chosen: nothing can be collected');
  assert.equal(parked.look.mode, 'EO');
  assert.ok(Math.abs(parked.free.agl - air.eye) < 1e-9 && Math.abs(parked.free.alt - (FIELDS.BASA.surface + air.eye)) < 1.5, `the turret is ${parked.free.alt} m up`);
  assert.ok(Math.abs(parked.free.pitch + 1.2) < 1e-9 && swing(parked.free.yaw, at('MQ9-1', 10).heading) < 1e-9 && parked.free.fov === 26);
  assert.ok(apart(parked.free, at('MQ9-1', 10)) > air.nose - .1 && apart(parked.free, at('MQ9-1', 10)) < air.nose + .1, 'under the nose');
  // its base stands in the picture with every aircraft parked there; a requirement's own scene list is as it was
  assert.deepEqual(parked.view.scenes.filter(x => x.pir.base).map(x => x.pir.base), ['BASA']);
  assert.deepEqual(parked.view.blue.map(b => b.id).sort(), ['MQ9-1', 'MQ9-2', 'RQ170-1']);
  assert.deepEqual(standing(world, parked.view, 10).filter(x => x.pir.base).map(x => [x.pir.base, x.shared]), [['BASA', false]]);
  // turned by the operator, it looks where it is put
  const turned = sightOf(world, sim, reaper, 10, {size, gaze: {yaw: 300, pitch: -4, fov: 12}});
  assert.deepEqual([turned.free.yaw, turned.free.pitch, turned.free.fov], [300, -4, 12]);
  // along the runway on the run, and down a little once it is up
  const [p] = plans('MQ9-1'), roll = sightOf(world, sim, reaper, 680, {size}), up = sightOf(world, sim, reaper, p.out.lift + 60, {size});
  assert.ok(swing(roll.free.yaw, p.heading) < .01 && roll.free.pitch === -1.2);
  assert.ok(up.forced && up.free.pitch < -3 && up.free.alt > 150);
  // the camera never jumps: from the stand to the join it moves no faster than the aircraft, and at the join the
  // rules' own free look takes over from the same place with the same line of sight
  let prev = null;
  for (let t = p.out.from - 5; t < p.out.join + 20; t += .5) {
    const s = sightOf(world, sim, reaper, t, {size, gaze: prev && t >= p.out.join ? prev.gaze : null}), f = at('MQ9-1', t);
    assert.ok(s.ok && s.free, `a picture at ${t}`);
    if (prev) assert.ok(apart(prev.free, s.free) <= Math.max(f.speed, 12) * .5 * 1.6 + 1.2 && Math.abs(prev.free.alt - s.free.alt) < 30, `the camera moved ${apart(prev.free, s.free).toFixed(1)} m at ${t} (${f.phase})`);
    prev = {free: s.free, forced: s.forced, gaze: {yaw: s.free.yaw, pitch: s.free.pitch, fov: s.free.fov}};
  }
  const joined = sightOf(world, sim, reaper, p.out.join + 5, {size, gaze: {yaw: 10, pitch: -5, fov: 26}});
  assert.ok(joined.free && !joined.forced && Math.abs(joined.free.alt - aircraftAt(sim, 'MQ9-1', p.out.join + 5).alt * 1000) < 1e-6, 'past the join the sight is the rules\' own');
  assert.equal(fieldWords(world, sim, reaper, p.out.join + 5), null); assert.match(fieldWords(world, sim, reaper, 500), /^Taxiing to runway/);
});

test('an aircraft with a radar and no camera shows nothing on the ground, and says why; in the air its radar picture is the rules\' own', () => {
  const b = asset('RQ180-1'), [p] = plans('RQ180-1'), size = {width: 1440, height: 900};
  const ground = sightOf(world, sim, b, 100, {size});
  assert.equal(ground.ok, false); assert.equal(ground.radarOnly, true);
  assert.match(noPicture(world, sim, b, 100)[0], /^Parked at Andersen/); assert.match(noPicture(world, sim, b, 100)[1], /radar and no camera.*does not transmit on the ground/);
  assert.match(noPicture(world, sim, b, p.out.roll0 + 10)[0], /^Take-off roll, runway 24L/);
  assert.equal(sightOf(world, sim, b, p.out.lift + 5, {size}).ok, false, 'not below 600 m');
  let t = p.out.lift; while (at('RQ180-1', t).agl <= FLIGHT.radarOn) t += 1;
  const up = sightOf(world, sim, b, t + 1, {size});
  assert.ok(up.ok && !up.free && up.look.mode === 'SAR' && noPicture(world, sim, b, t + 1) === null);
  assert.deepEqual(up.aim.from, ruledSight(world, sim, b, t + 1, {size}).aim.from, 'the radar picture is the rules\' own');
  assert.equal(noPicture(world, sim, asset('MQ9-1'), 100), null, 'an aircraft with a camera always has a picture');
});

test('a base costs nothing in a picture that cannot see it', () => {
  const size = {width: 1920, height: 1200};
  // every requirement's own picture, from every satellite at its closest and from an aircraft on station: no base, no Blue aircraft
  for (const pir of world.pirs) {
    const view = {at: {lat: pir.lat, lon: pir.lon}, orbital: true, mode: 'EO', extent: Math.max(pir.extent_m, 40000)};
    assert.deepEqual(basesInView(world, view), [], pir.id);
    assert.deepEqual(basesInView(world, {...view, orbital: false, extent: 6000, free: {lat: pir.lat, lon: pir.lon, alt: 7600}}), [], pir.id + ' from a turret over it');
  }
  const sat = world.satellites[0];
  for (let t = 0; t < world.duration; t += 2400) { const s = sightOf(world, sim, sat, t, {size}); if (s.ok && !basesInView(world, s.view).length) { assert.equal(s.view.blue, undefined); assert.ok(s.view.scenes.every(x => !x.pir.base)); } }
  const far = sightOf(world, sim, asset('MQ9-1'), 6000, {size});
  assert.ok(far.ok && !far.forced && far.view.blue === undefined && far.view.scenes.every(x => !x.pir.base), 'en route, hundreds of kilometres out');
  // and near: a satellite's picture of the base has it, with what is parked there
  const over = basesInView(world, {at: world.bases.BASA, orbital: true, mode: 'EO', extent: 7000});
  assert.deepEqual(over.map(p => p.base), ['BASA']);
  assert.deepEqual(blueNear(world, sim, 10, new Set(['BASA'])).map(b => [b.id, b.phase, b.state]), [['MQ9-1', 'parked', 'parked'], ['MQ9-2', 'parked', 'parked'], ['RQ170-1', 'parked', 'parked']]);
  assert.deepEqual(blueNear(world, sim, 6000, new Set(['BASA'])).map(b => [b.id, b.state]), [['MQ9-2', 'turnaround'], ['RQ170-1', 'turnaround']], 'the first Reaper is away; the two that came back stand there, turning round');
});

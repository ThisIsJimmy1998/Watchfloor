// How high an aircraft is: each type's climb to cruise and its descent home (climb.js, flown by game.js), held to
// watchfloor/sentry.py `climb_height` by the stored reference; and every look the rules predict made from the
// height the aircraft will really have.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lawOf, climbHeight, secondsToCruise, homeHeight} from '../src/climb.js';
import {simulate, aircraftAt, taskingOptions, lookAt, STEP} from '../src/game.js';
import {aircraftLook} from '../src/sensors.js';
import {km, destination, lookAngles} from '../src/geo.js';
import {world} from './helpers.js';

const reference = JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json', import.meta.url), 'utf8')).climb;
const asset = id => world.assets.find(a => a.id === id);
const fixed = world.pirs.find(p => !p.moving && p.issued === 0);
const launchOf = (sim, id) => sim.events.find(e => e.kind === 'launch' && e.asset === id).t;

test('the climb is the law sentry.py states, for every type', () => {
  assert.equal(Object.keys(reference).length, 5);
  for (const [kind, c] of Object.entries(reference)) {
    for (const [h0, s, h] of c.heights) assert.ok(Math.abs(climbHeight(c.law, h0, s) - h) < 1e-9, `${kind} from ${h0} km after ${s} s: ${climbHeight(c.law, h0, s)} against ${h}`);
    assert.ok(Math.abs(secondsToCruise(c.law) - c.law.minutes * 60) < 1, `${kind}: ${secondsToCruise(c.law)} s to cruise`);
  }
  for (const a of world.assets.filter(x => x.profiles)) assert.deepEqual(lawOf(a), reference[a.roster.type].law);
});

test('a height is the same function of the time since launch whatever the step, and the rate falls as it rises', () => {
  for (const law of Object.values(reference).map(c => c.law)) {
    for (const split of [1, 37, 60, 300, 777]) for (const more of [1, 59, 600, 1700]) {
      assert.ok(Math.abs(climbHeight(law, climbHeight(law, 0, split), more) - climbHeight(law, 0, split + more)) < 1e-9);
    }
    let last = 0, rate = Infinity;
    for (let s = 60; s <= secondsToCruise(law) - 60; s += 60) {
      const h = climbHeight(law, 0, s);
      assert.ok(h > last && h - last < rate, `monotone, ever slower at ${s} s`);
      rate = h - last; last = h;
    }
  }
});

test('in the watch every aircraft climbs on its own law, from the minute it launches', () => {
  for (const id of ['MQ9-1', 'RQ170-1', 'RQ180-1']) {
    const sim = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: id, pir: fixed.id, profile: 'close'}]}), off = launchOf(sim, id), law = lawOf(asset(id));
    const route = sim.aircraft.get(id).route.filter(p => p.t >= off && p.t <= off + secondsToCruise(law) + 600);
    assert.ok(route.length > 20);
    for (const p of route) assert.ok(Math.abs(p.alt - climbHeight(law, 0, p.t - off)) < 1e-12, `${id} at ${p.t}: ${p.alt}`);
    assert.equal(route.at(-1).alt, law.cruise_km);
    // a Reaper is still climbing half an hour out: not at cruise in ten minutes, as the rules had it
    if (id === 'MQ9-1') assert.ok(aircraftAt(sim, id, off + 600).alt < 3.5 && aircraftAt(sim, id, off + 1500).alt < law.cruise_km);
  }
  // the Triton and the Global Hawk are at cruise on their holding orbits when the watch opens
  const idle = simulate(world, {});
  for (const id of ['MQ4C-1', 'RQ4-1']) assert.equal(aircraftAt(idle, id, 3600).alt, asset(id).cruise_alt_km);
});

test('coming home it descends at its type\'s rate to land as it reaches its base, and one recalled close comes down over the field', () => {
  // a Reaper sent far and recalled: level until the steady descent meets it, then down at that rate onto the runway
  const reaper = asset('MQ9-1'), law = lawOf(reaper);
  const sim = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: fixed.id, profile: 'close'}, {id: 'ORD-002', t: 600 + 3 * 3600, asset: 'MQ9-1', rtb: true}]});
  const landed = sim.events.find(e => e.kind === 'landed' && e.asset === 'MQ9-1').t, route = sim.aircraft.get('MQ9-1').route;
  const down = route.filter(p => p.t > 600 + 3 * 3600 && p.t < landed);
  // (the first minute of the descent is a part of one)
  const rates = down.slice(1).map((p, i) => (down[i].alt - p.alt) * 1000 / STEP).filter(r => r > 1e-9).slice(1);
  assert.ok(rates.length >= 15 && rates.every(r => Math.abs(r - law.descent_mps) < .01), `a steady ${law.descent_mps} m/s: ${rates.map(r => r.toFixed(2)).join(' ')}`);
  assert.ok((landed - down.find(p => p.alt < law.cruise_km).t) / 60 <= 21, 'twenty minutes from cruise to the runway');
  assert.ok(down.at(-1).alt * 1000 / law.descent_mps <= STEP + 1e-6, 'and on the runway as it reaches its base');
  // an RQ-170 recalled three minutes after launch is higher than a steady descent would allow: it comes down at its
  // steepest rate and, over its base with height still to lose, over the field before it lands
  const sentinel = asset('RQ170-1'), fast = lawOf(sentinel);
  const back = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: 'RQ170-1', pir: fixed.id, profile: 'close'}, {id: 'ORD-002', t: 780, asset: 'RQ170-1', rtb: true}]});
  const trail = back.aircraft.get('RQ170-1').route.filter(p => p.t >= 780), home = back.events.find(e => e.kind === 'landed' && e.asset === 'RQ170-1').t;
  const over = trail.filter(p => p.t < home && km(p, sentinel.home) < .01);
  assert.ok(over.length >= 1 && over.every(p => p.alt > 0), 'over the field, still coming down');
  for (let i = 1; i < trail.length && trail[i].t < home; i++) assert.ok(trail[i - 1].alt - trail[i].alt <= fast.fastest_mps * STEP / 1000 + 1e-9, 'never faster than its steepest descent');
  assert.equal(homeHeight(fast, 9, 4, 60, 0), Math.max(0, 4 - fast.fastest_mps * 60 / 1000));
});

test('an aircraft re-tasked on its way home keeps its height and climbs again from it', () => {
  const reaper = asset('MQ9-1'), law = lawOf(reaper), other = world.pirs.find(p => !p.moving && p.issued === 0 && p.id !== fixed.id);
  const out = [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: fixed.id, profile: 'close'}, {id: 'ORD-002', t: 600 + 3 * 3600, asset: 'MQ9-1', rtb: true}];
  const inbound = simulate(world, {orders: out});
  const t = inbound.events.find(e => e.kind === 'landed' && e.asset === reaper.id).t - 600; // ten minutes from landing
  const sim = simulate(world, {orders: [...out, {id: 'ORD-003', t, asset: 'MQ9-1', pir: other.id, profile: 'close'}]});
  // The descent continues right up to the retask. The previous leg is
  // unchanged, and the climb starts at the height actually reached.
  const at = aircraftAt(inbound, reaper.id, t).alt;
  for (const when of [t - STEP, t - 30, t])
    assert.equal(aircraftAt(sim, reaper.id, when).alt, aircraftAt(inbound, reaper.id, when).alt);
  assert.ok(at < law.cruise_km - 1, `it had come down to ${at} km`);
  for (const s of [60, 600, 1200]) assert.ok(Math.abs(aircraftAt(sim, 'MQ9-1', t + s).alt - climbHeight(law, at, s)) < 1e-9);
});

test('a target near its base is looked at from the height the aircraft will have, not from cruise', () => {
  // No requirement of the 42 exercises lies within a Reaper's climb of its base (the nearest is 215 km), so one is
  // put 60 km from Basa: the tasking page, the scripted analyst's choice and the look itself are from about 3 km up.
  const reaper = asset('MQ9-1'), law = lawOf(reaper), near = {...fixed, ...destination(reaper.home, 250, 60)};
  const w = {...world, pirs: world.pirs.map(p => p.id === fixed.id ? near : p)};
  const sim = simulate(w, {}), option = taskingOptions(w, sim, reaper, sim.pirs.find(p => p.id === fixed.id), 600).find(o => o.profile === 'close');
  assert.ok(option.height.climbing && option.height.km > 2 && option.height.km < 4, `on arrival at ${option.height.km} km`);
  assert.ok(Math.abs(option.height.km - climbHeight(law, 0, option.eta - 600)) < 1e-9 && Math.abs(option.height.cruiseAt - 600 - law.minutes * 60) < 1);
  const onStation = destination(option.station.centre, 0, option.station.radius), angles = lookAngles(near, {...onStation, alt: option.height.km});
  assert.ok(Math.abs(option.look.elevation - angles.elevation) < 1e-9 && Math.abs(option.look.slantKm - angles.slantKm) < 1e-9);
  const cruise = aircraftLook(w, reaper, {...onStation, alt: law.cruise_km}, 'close', near, option.eta);
  assert.ok(option.look.slantKm < cruise.slantKm - 2 && option.look.elevation < cruise.elevation - 10, 'closer, and from lower down');
  assert.ok(option.look.gsd < cruise.gsd, 'so the camera is sharper than from cruise');
  for (const x of option.others.filter(o => o.look.ok)) assert.ok(Math.abs(x.look.slantKm - angles.slantKm) < 1e-9, `${x.mode} from the same height`);
  // flown: on station at about that height, and the look the rules give then is the one predicted
  const flown = simulate(w, {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: fixed.id, profile: 'close'}]}), on = flown.events.find(e => e.kind === 'on_station').t;
  assert.ok(Math.abs(on - option.eta) <= STEP);
  const there = aircraftAt(flown, 'MQ9-1', on), look = lookAt(w, flown, reaper, flown.pirs.find(p => p.id === fixed.id), on);
  assert.ok(Math.abs(there.alt - option.height.km) < .35 && look.ok && Math.abs(look.elevation - option.look.elevation) < 6, `${there.alt} km, ${look.elevation}° against ${option.look.elevation}°`);
});

// The watch as a whole: a pure replay of the analyst's decisions against the seeded exercise.
import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate, aircraftAt, pirAt, pirsAt, lookAt, targetsFor, taskingOptions, satelliteStatus, channelsAt, requirementState, canEscalate, periodOf, delivered,
  passEffects, siteState, launchersUp} from '../src/game.js';
import {isAircraft, isSatellite, passesFor, accessList, supportOf} from '../src/sensors.js';
import {compose, draftProblems, fileReport, reportType, applicableLimits} from '../src/reporting.js';
import {assess, FRAMEWORK, evidenceState, groundTruth} from '../src/scoring.js';
import {TARGETS, UNDETERMINED, answerKey, gradeFinding} from '../src/target-data.js';
import {world, newGame, memoryStorage, shotFrom} from './helpers.js';

const P = world.meta.period_seconds;
const first = (sim, kind, asset) => sim.events.find(e => e.kind === kind && (!asset || e.asset === asset));
const plain = sim => JSON.stringify({events: sim.events, red: sim.red, out: sim.satOutages, air: [...sim.aircraft].map(([id, a]) => [id, a.timeline, a.lostAt])});

test('the exercise is the trainer\'s own: four periods, the requirement pool, hidden truth and twists', () => {
  assert.equal(world.duration, 86400);
  assert.equal(world.meta.periods, 4);
  assert.equal(world.label, 'Operation CORAL SENTRY');
  assert.ok(world.pirs.length >= 6);
  for (const p of world.pirs) {
    assert.ok(TARGETS[p.key], `scene for ${p.key}`);
    assert.ok(['true', 'benign', 'different'].includes(p.variant));
    assert.ok(['CONFIRMED', 'NEGATIVE', 'OTHER_THREAT'].includes(p.reading));
    assert.ok(p.truth && p.finding && p.deadline > p.issued && p.deadline <= world.duration);
    assert.ok(world.sectors[p.sector]);
    assert.equal(groundTruth(p).twist, p.variant !== 'true');
  }
  assert.ok(world.pirs.some(p => p.issued > 0), 'some requirements arrive during the watch');
});

test('every target scene can be answered and its truth is one of the choices offered', () => {
  for (const [key, spec] of Object.entries(TARGETS)) {
    assert.ok(spec.observables.length >= 2 && spec.keys.length >= 2, key);
    for (const o of spec.observables) for (const variant of ['true', 'benign', 'different'])
      assert.ok(o.options[o.truth[variant]] !== undefined, `${key}/${o.id}/${variant}`);
  }
  const pir = world.pirs[0], sharp = {level: 'target', deceived: false}, fooled = {level: 'detect', deceived: true};
  const key = answerKey(pir, sharp);
  assert.ok(key.every(k => k.determinable && k.answer !== UNDETERMINED));
  assert.ok(answerKey(pir, fooled).every(k => k.answer === UNDETERMINED));
  const right = {answers: key.map(k => ({id: k.id, answer: k.answer}))};
  assert.equal(gradeFinding(pir, sharp, right).rate, 1);
  assert.equal(gradeFinding(pir, sharp, {answers: key.map(k => ({id: k.id, answer: UNDETERMINED}))}).rate, .5);
  assert.equal(gradeFinding(pir, fooled, right).rate, 0, 'a confident answer the image cannot support earns nothing');
});

test('the same decisions replay to the same watch, and a watch with no decisions still runs', () => {
  const quiet = simulate(world, {});
  assert.equal(quiet.periods.length, 4);
  assert.equal(quiet.red.length, 4);
  assert.ok(quiet.events.some(e => e.kind === 'metoc') && quiet.events.some(e => e.kind === 'pir_issued'));
  assert.equal(plain(simulate(world, {})), plain(quiet));
  const log = {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: world.pirs[0].id, profile: 'close'}]};
  assert.equal(plain(simulate(world, log)), plain(simulate(world, structuredClone(log))));
  assert.notEqual(plain(simulate(world, log)), plain(quiet));
});

test('an order cannot change what happened before it was given', () => {
  const t = 5 * 3600, quiet = simulate(world, {});
  const later = simulate(world, {orders: [{id: 'ORD-001', t, asset: 'MQ9-2', pir: world.pirs[0].id, profile: 'close'}]});
  const before = sim => JSON.stringify(sim.events.filter(e => e.t < t && e.kind !== 'pir_deadline').map(({id, ...event}) => event));
  assert.equal(before(later), before(quiet));
  for (const a of world.assets.filter(isAircraft)) assert.deepEqual(aircraftAt(later, a.id, t - 60), aircraftAt(quiet, a.id, t - 60));
});

test('a tasked aircraft flies at its own speed, arrives when promised and can be recalled', () => {
  // the requirement as the watch holds it: its subject is under way, and the aircraft is sent to the estimate
  const game = newGame(), pir = game.sim.pirs.find(p => p.key === 'COMBATANTS'), reaper = world.assets.find(a => a.id === 'MQ9-1');
  assert.equal(aircraftAt(game.sim, reaper.id, 0).phase, 'parked');
  const option = taskingOptions(world, game.sim, reaper, pir, 0).find(o => o.profile === 'close');
  assert.equal(option.blocked, null);
  assert.ok(option.eta > 3600, 'hours of transit, not minutes');
  assert.equal(game.order(reaper.id, pir.id, 'close', 0).ok, true);
  const arrived = first(game.sim, 'on_station', reaper.id);
  assert.ok(arrived && Math.abs(arrived.t - option.eta) <= 180, `${arrived?.t} against ${option.eta}`);
  assert.equal(aircraftAt(game.sim, reaper.id, 1800).phase, 'transit');
  assert.equal(aircraftAt(game.sim, reaper.id, arrived.t + 600).phase, 'station');
  assert.ok(first(game.sim, 'launch', reaper.id));
  // on station its sensor can see the target; in transit it cannot
  assert.equal(lookAt(world, game.sim, reaper, pir, 1800).ok, false);
  assert.equal(lookAt(world, game.sim, reaper, pir, arrived.t + 600).ok, true);
  game.recall(reaper.id, arrived.t + 1200);
  assert.ok(first(game.sim, 'rtb', reaper.id));
  const home = first(game.sim, 'landed', reaper.id);
  assert.ok(home && home.t > arrived.t + 1200);
  assert.equal(aircraftAt(game.sim, reaper.id, home.t + 60).airborne, false);
  assert.match(taskingOptions(world, game.sim, reaper, pir, home.t + 60)[0].blocked, /Not ready until/);
});

test('the RQ-170 has six hours of fuel: it leaves its orbit in time to land, and is not sent where it could not hold', () => {
  const game = newGame(), near = game.sim.pirs.find(p => p.key === 'COMBATANTS'), far = world.pirs.find(p => p.key === 'RADARS');
  const rq170 = world.assets.find(a => a.id === 'RQ170-1'), reaper = world.assets.find(a => a.id === 'MQ9-1');
  assert.equal(rq170.endurance_hours, 6);
  const option = taskingOptions(world, game.sim, rq170, near, 0)[0];
  assert.equal(option.blocked, null);
  assert.ok(option.fuel.seconds > 2 * 3600 && option.fuel.seconds < 5 * 3600, `${option.fuel.seconds} s on station`);
  assert.ok(option.eta < taskingOptions(world, game.sim, reaper, near, 0)[0].eta / 2, 'more than twice a Reaper\'s speed');
  assert.equal(taskingOptions(world, game.sim, reaper, near, 0)[0].fuel, null, 'no other aircraft has a fuel limit');
  assert.equal(game.order(rq170.id, near.id, 'close', 0).ok, true);
  assert.equal(game.order(reaper.id, near.id, 'close', 0).ok, true);
  const arrived = first(game.sim, 'on_station', rq170.id), bingo = first(game.sim, 'fuel', rq170.id), home = first(game.sim, 'landed', rq170.id);
  assert.ok(arrived && bingo && home);
  // the orbit follows the estimate, so the hour it must leave moves with the subject: toward home here, and later
  assert.ok(Math.abs(bingo.t - option.fuel.leave) < 900, `left at ${bingo.t}, promised ${option.fuel.leave}`);
  assert.equal(aircraftAt(game.sim, rq170.id, bingo.t - 120).phase, 'station');
  assert.equal(aircraftAt(game.sim, rq170.id, bingo.t + 120).phase, 'rtb');
  assert.equal(lookAt(world, game.sim, rq170, near, bingo.t - 120).ok, true);
  // it lands inside its endurance with a little in hand, and then needs twelve hours
  assert.ok(home.t <= 6 * 3600 && home.t > 6 * 3600 - 1500, `landed after ${home.t} s`);
  const after = aircraftAt(game.sim, rq170.id, home.t + 60);
  assert.deepEqual([after.phase, after.readyAt], ['turnaround', home.t + 12 * 3600]);
  assert.match(taskingOptions(world, game.sim, rq170, near, home.t + 60)[0].blocked, /Not ready until/);
  // the Reaper beside it is still there at the end of the day
  assert.equal(first(game.sim, 'fuel', reaper.id), undefined);
  assert.equal(aircraftAt(game.sim, reaper.id, world.duration).phase, 'station');
  // late in the sortie it cannot be sent on to Fiery Cross: the option says so and the order is refused
  const late = bingo.t - 1800, onward = taskingOptions(world, game.sim, rq170, far, late)[0];
  assert.equal(onward.fuel.seconds, 0);
  assert.match(onward.blocked, /fuel/);
  const refused = game.order(rq170.id, far.id, 'close', late);
  assert.deepEqual([refused.ok, refused.why], [false, 'not enough fuel']);
  assert.equal(first(game.sim, 'fuel', rq170.id).t, bingo.t, 'a refused order changes nothing');
});

test('the RQ-180 starts on the ground on Guam, hours from any target, and stays as long as it is left', () => {
  const game = newGame(), pir = world.pirs.find(p => p.key === 'SORTIE'), rq180 = world.assets.find(a => a.id === 'RQ180-1'), hale = world.assets.find(a => a.id === 'RQ4-1');
  assert.equal(aircraftAt(game.sim, rq180.id, 0).phase, 'parked');
  assert.equal(aircraftAt(game.sim, hale.id, 0).phase, 'holding');
  const mine = taskingOptions(world, game.sim, rq180, pir, 0), theirs = taskingOptions(world, game.sim, hale, pir, 0);
  assert.deepEqual(mine.map(o => o.profile), ['close']);
  assert.ok(mine[0].eta > 4 * 3600 && mine[0].eta > theirs[0].eta + 3600, 'the Global Hawk is already holding in the Philippine Sea');
  assert.equal(mine[0].fuel, null);
  assert.equal(mine[0].look.mode, 'SAR');
  assert.equal(mine[0].cloud, null, 'radar: cloud is not a factor');
  // inside the Yulin envelope, where a Reaper would take about one chance in two
  const reaper = taskingOptions(world, game.sim, world.assets.find(a => a.id === 'MQ9-1'), pir, 0)[0];
  assert.ok(mine[0].risk.p > .03 && mine[0].risk.p < reaper.risk.p / 5, `${mine[0].risk.p} against ${reaper.risk.p}`);
  assert.match(mine[0].risk.why, /aircraft 0\.12/);
  const sim = simulate(world, {orders: [{id: 'ORD-900', t: 0, asset: rq180.id, pir: pir.id, profile: 'close'}]});
  const arrived = first(sim, 'on_station', rq180.id);
  assert.ok(arrived && Math.abs(arrived.t - mine[0].eta) <= 180);
  const end = aircraftAt(sim, rq180.id, world.duration);
  assert.ok(end.phase === 'station' || end.phase === 'hold' || end.lost || end.damaged, end.phase);
  assert.equal(first(sim, 'fuel', rq180.id), undefined);
});

test('the decision log survives a reload and a reset starts clean', () => {
  const storage = memoryStorage(), game = newGame(storage);
  game.order('MQ9-1', world.pirs[0].id, 'close', 0);
  const again = newGame(storage);
  assert.equal(again.log.orders.length, 1);
  assert.equal(JSON.stringify(again.sim.events), JSON.stringify(game.sim.events));
  again.reset();
  assert.equal(newGame(storage).log.orders.length, 0);
});

test('satellites need no tasking: every one offers its targets while it passes and nothing between', () => {
  const sim = simulate(world, {});
  let looked = 0;
  for (const sat of world.satellites.filter(isSatellite)) for (const pir of world.pirs) {
    const pass = passesFor(world, sat, pir).find(p => p.start >= pir.issued && p.end < pir.deadline && !satelliteStatus(world, sim, sat, p.tca).down);
    if (!pass) continue;
    const look = lookAt(world, sim, sat, pir, pass.tca);
    assert.equal(look.ok, true, `${sat.id} over ${pir.id}`);
    assert.ok(targetsFor(world, sim, sat, pass.tca).some(x => x.pir.id === pir.id));
    assert.equal(look.commercial, !sat.national);
    if (!sat.national) assert.ok(look.latency >= 2 * 3600, 'a commercial order is delivered hours later');
    assert.equal(lookAt(world, sim, sat, pir, pass.end + 240).ok, false);
    looked++;
  }
  assert.ok(looked > 10, String(looked));
});

test('weather, darkness and OPFOR act on the look the sensor gets', () => {
  const sim = simulate(world, {});
  let radar = 0, optical = 0, dark = 0;
  for (const sat of world.satellites.filter(isSatellite)) for (const pir of world.pirs) for (const pass of passesFor(world, sat, pir)) {
    if (pass.start < pir.issued || satelliteStatus(world, sim, sat, pass.tca).down) continue;
    const look = lookAt(world, sim, sat, pir, pass.tca);
    if (!look.ok) continue;
    assert.ok(look.cflos >= 0 && look.cflos <= 1 && look.gsd > 0);
    if (look.mode === 'SAR') { assert.equal(look.cloud, 0); assert.equal(look.cflos, 1); assert.equal(look.dazzle, 0); radar++; }
    else { assert.equal(look.jam, 0); optical++; if (look.dark) dark++; }
    assert.ok(look.dazzle >= 0 && look.dazzle <= 1 && look.jam >= 0 && look.jam <= 1);
  }
  assert.ok(radar > 4 && optical > 10 && dark > 0, `${radar} radar, ${optical} optical, ${dark} at night`);
});

test('a satellite OPFOR blinds, jams or cuts off gives no picture until it recovers', () => {
  const sim = simulate(world, {});
  const outages = sim.satOutages, cut = sim.periods.flatMap(fx => [...fx.downlink].map(id => ({id, fx})));
  const down = sim.periods.flatMap(fx => [...fx.satDown].map(([id, e]) => ({id, fx, e})));
  assert.ok(outages.length + cut.length + down.length > 0, 'this seed contests at least one satellite');
  for (const o of outages) {
    const sat = world.satellites.find(s => s.id === o.sat), t = o.passEnd + 60;
    assert.equal(satelliteStatus(world, sim, sat, t).down, true);
    assert.equal(lookAt(world, sim, sat, world.pirs[0], t).ok, false);
    assert.equal(satelliteStatus(world, sim, sat, Math.min(world.duration, o.until + 1)).code === 'offline', false);
  }
  for (const {id, fx} of cut) {
    const sat = world.satellites.find(s => s.id === id), look = lookAt(world, sim, sat, world.pirs[0], fx.start + 600);
    assert.equal(look.ok, false);
    assert.ok(['downlink', 'offline'].includes(look.reason), look.reason);   // offline if its payload was already knocked out
  }
});

test('Red acts each period within its budget, and its moves reach the analyst as events', () => {
  const sim = simulate(world, {orders: [{id: 'ORD-001', t: 0, asset: 'MQ9-1', pir: world.pirs.find(p => world.sectors[p.sector].defended).id, profile: 'close'}]});
  assert.equal(sim.red.length, world.meta.periods);
  for (const turn of sim.red) {
    assert.ok(turn.moves.length <= world.meta.red_budget);
    assert.ok(turn.estimate.stageName && turn.estimate.intent);
    for (const m of turn.moves) assert.ok(m.label && m.rationale && m.effect, JSON.stringify(m));
  }
  const kinds = new Set(sim.events.map(e => e.kind));
  assert.ok(['threat', 'airspace_closed', 'comms_down', 'sat_interrupted', 'counter_recon'].some(k => kinds.has(k)), [...kinds].join());
  assert.ok(kinds.has('white_event'), 'the White Cell injects events');
});

const target0 = () => world.pirs.find(p => p.sector === 'C' && p.issued === 0) || world.pirs.find(p => p.sector === 'C');
// The same exercise under a different seed: the requirements, weather and orbits stay; the dice
// and the commander change.
const reseeded = seed => ({...world, seed});

test('Red is a different commander in each exercise: reseeding changes what he does with the same picture', () => {
  const late = new Set(), all = new Set(), leanings = new Set();
  for (let seed = 1; seed <= 16; seed++) {
    const sim = simulate(reseeded(seed), {});
    assert.equal(plain(sim), plain(simulate(reseeded(seed), {})), 'and the same exercise always the same');
    late.add(sim.red.slice(2).map(r => r.moves.map(m => m.type + ':' + m.target).sort().join()).join(' / '));
    all.add(sim.red.map(r => r.moves.map(m => m.type + ':' + m.target).sort().join()).join(' / '));
    leanings.add(sim.red[0].estimate.disposition);
    for (const r of sim.red) {
      assert.ok(r.moves.filter(m => m.type === 'SAT_INTERRUPTION').length <= 1, 'one interruption a period');
      assert.ok(r.moves.filter(m => m.type === 'COMMS_DISRUPTION').length <= 1, 'one reporting channel a period');
      assert.match(r.estimate.lines.join(' '), /This commander/);
    }
  }
  assert.ok(late.size >= 6, `${late.size} different last two periods in 16 exercises`);
  assert.ok(all.size >= 10, `${all.size} different watches in 16 exercises`);
  assert.equal(leanings.size, 3);
});

test('Red acts against a satellite only where a site has the geometry, and never against one already out', () => {
  let interrupted = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = reseeded(seed), sim = simulate(w, {});
    for (const o of sim.satOutages) {
      interrupted++;
      const sat = w.satellites.find(s => s.id === o.sat), site = w.asat.find(s => s.id === o.site);
      assert.ok(site, `${o.sat}: the interruption names the site that did it`);
      assert.equal(site.kind, sat.sensor === 'EO' ? 'asat_laser' : 'asat_jammer');
      assert.equal(o.kind, sat.sensor === 'EO' ? 'dazzle' : 'jam');
      // no second order while the payload is still offline from the first
      assert.equal(sim.satOutages.filter(x => x.sat === o.sat && x !== o && x.from > o.passEnd && x.from < o.until).length, 0);
      const event = sim.events.find(e => e.kind === 'sat_interrupted' && e.asset === o.sat && e.t === o.passEnd);
      assert.equal(event.site, o.site);
    }
    for (const r of sim.red) for (const m of r.moves.filter(m => m.type === 'DOWNLINK_DEGRADATION')) {
      const out = sim.satOutages.find(o => o.sat === m.target && o.passEnd < r.t && o.until >= r.t + P);
      assert.equal(out, undefined, `${m.target} was offline for the whole period: jamming its downlink would be wasted`);
    }
    // with a reporting channel already down for the period, he leaves the other up
    for (const fx of sim.periods) assert.ok(!(fx.comms.has('PRIMARY') && fx.comms.has('ALTERNATE')), `seed ${seed} period ${fx.index + 1}: an electronic channel stays up`);
  }
  assert.ok(interrupted >= 12, `${interrupted} interruptions in 12 exercises`);
});

test('an ordered dazzle is aimed at one scene: the satellite looking elsewhere on that pass is untouched', () => {
  const sim = simulate(world, {}), sat = world.satellites.find(s => s.id === 'LEGION-4'), laser = world.asat.find(s => s.kind === 'asat_laser');
  const here = world.pirs.find(p => p.sector === 'C'), there = world.pirs.find(p => p.sector !== 'C');
  const pass = {start: 3000, tca: 3100, end: 3200};
  const ordered = {...sim, satOutages: [{sat: sat.id, kind: 'dazzle', from: pass.start, passEnd: pass.end, until: pass.end + 12 * 3600, sector: 'C', site: laser.id, siteName: laser.name}]};
  const hit = passEffects(world, ordered, sat, here, pass);
  assert.equal(hit.dazzle, 1);
  assert.equal(hit.site, laser.id);
  assert.equal(hit.source, laser.name);
  assert.equal(hit.ordered, true);
  assert.notEqual(passEffects(world, ordered, sat, there, pass).ordered, true, 'the same pass over another sector is not the ordered dazzle');
  assert.equal(satelliteStatus(world, ordered, sat, pass.end + 60).code, 'offline', 'after the pass the focal plane is safed whatever it looks at');
});

test('a laser site fires when, and only when, it is dazzling a pass', () => {
  const lasers = world.asat.filter(s => s.kind === 'asat_laser');
  let beams = 0, tracked = 0, parked = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const w = reseeded(seed), sim = simulate(w, {});
    // every dazzled pass over an issued requirement shows as a beam at the site that did it
    for (const sat of w.satellites.filter(s => s.sensor === 'EO')) for (const pir of sim.pirs) for (const pass of passesFor(w, sat, pir)) {
      if (pass.tca < pir.issued || satelliteStatus(w, sim, sat, pass.tca).down) continue;
      const e = passEffects(w, sim, sat, pir, pass);
      if (!e.dazzle) continue;
      const state = siteState(w, sim, w.asat.find(s => s.id === e.site), pass.tca);
      assert.ok(state.firing, `seed ${seed}: ${e.site} is firing at ${sat.id} over ${pir.id}`);
      assert.match(state.text, /^Beam on: dazzling/);
      assert.ok(state.tracking.elevation >= 15, 'it can only reach a satellite above its horizon mask');
      assert.equal(lookAt(w, sim, w.satellites.find(s => s.id === state.firing.sat), sim.pirs.find(p => p.id === state.firing.pir), pass.tca).dazzle > 0, true);
      beams++;
    }
    // and a beam means a dazzled look, whenever the site is watched
    for (const site of lasers) for (let t = 0; t <= w.duration; t += 300) {
      const state = siteState(w, sim, site, t);
      assert.equal(state.kind, 'laser');
      if (state.firing) {
        const look = lookAt(w, sim, w.satellites.find(s => s.id === state.firing.sat), sim.pirs.find(p => p.id === state.firing.pir), t);
        assert.ok(look.ok && look.dazzle > 0, `${site.id} at ${t}`);
        assert.equal(state.alert, true);
      } else if (state.tracking) { assert.match(state.text, /Beam off/); tracked++; }
      else { assert.match(state.text, /Domes parked/); parked++; }
    }
  }
  assert.ok(beams > 0 && tracked > 0 && parked > tracked, `${beams} beams, ${tracked} tracking, ${parked} parked`);
  const jammer = world.asat.find(s => s.kind === 'asat_jammer');
  assert.equal(siteState(world, simulate(world, {}), jammer, 600).kind, 'jammer');
});

test('a battery shows its readiness in its launchers and turns its radar to the aircraft it tracks', () => {
  assert.deepEqual([.3, .6, .8, .88, .95].map(launchersUp), [1, 1, 2, 3, 4]);
  const sam = world.threats.find(t => t.id === 'HQ9-YL'), quiet = simulate(world, {});
  const standing = siteState(world, quiet, sam, 600);
  assert.equal(standing.readiness, sam.readiness);
  assert.equal(standing.erected, 2);
  assert.equal(standing.tracking, null);
  assert.match(standing.text, /^Readiness 0\.80: 2 of 4 launchers erected, its standing state\./);
  assert.match(standing.text, /No aircraft in its envelope\.$/);
  // an ISR flight over its sector in an earlier period alerts it for the rest of the watch
  const flown = {...quiet, detections: [{sector: 'C', period: 0, asset: 'MQ9-1', type: 'MQ-9A Reaper'}]};
  assert.equal(siteState(world, flown, sam, 600).erected, 2, 'not in the period of the flight itself');
  const alerted = siteState(world, flown, sam, P + 600);
  assert.ok(alerted.readiness > sam.readiness && alerted.erected === 3 && alerted.alert);
  assert.match(alerted.text, /3 of 4 launchers erected, alerted by ISR flights over its sector in 1 earlier period\./);
  const twice = {...quiet, detections: [...flown.detections, {sector: 'C', period: 1, asset: 'MQ9-1', type: 'MQ-9A Reaper'}]};
  assert.equal(siteState(world, twice, sam, 2 * P + 600).erected, 4);
  assert.equal(siteState(world, flown, world.threats.find(t => t.id === 'HQ9-FC'), P + 600).erected, 2, 'another sector\'s battery is not alerted by it');
  // reconnaissance of an airfield raises the battery against sorties from that field only: told, not shown in the launchers
  const watchedPeriod = quiet.periods.find(fx => [...fx.recon].some(b => world.assets.some(a => isAircraft(a) && a.home.id === b && a.profiles.close)));
  assert.ok(watchedPeriod, 'this exercise has OPFOR reconnoitre a Reaper airfield');
  const warned = siteState(world, quiet, sam, watchedPeriod.start + 600);
  assert.equal(warned.erected, 2);
  assert.ok(warned.forewarned > warned.readiness);
  assert.match(warned.text, /Forewarned by reconnaissance of .+: 0\.88 against sorties from there\./);
  // which is the readiness a sortie from that field meets, and one from another field does not
  const base = [...watchedPeriod.recon][0], from = world.assets.find(a => isAircraft(a) && a.home.id === base && a.profiles.close);
  const elsewhere = world.assets.find(a => isAircraft(a) && a.home.id !== base && a.profiles.close);
  const facing = asset => taskingOptions(world, quiet, asset, target0(), watchedPeriod.start + 600).find(o => o.profile === 'close').risk.parts.find(x => x.id === sam.id).readiness;
  assert.equal(facing(from), .88);
  assert.equal(facing(elsewhere), .8);
  // an aircraft inside the envelope is tracked: the nearest one, by name, bearing and distance
  const target = world.pirs.find(p => p.sector === 'C'), game = newGame();
  assert.equal(game.order('MQ9-1', target.id, 'close', 0).ok, true);
  let seen = null;
  for (let t = 0; t <= 5 * 3600 && !seen; t += 300) { const s = siteState(world, game.sim, sam, t); if (s.tracking) seen = {t, s}; }
  assert.ok(seen, 'the Reaper flying to Yulin enters the battery\'s envelope');
  assert.equal(seen.s.tracking.asset, 'MQ9-1');
  assert.ok(seen.s.tracking.distanceKm <= sam.range_km && seen.s.tracking.bearing >= 0 && seen.s.tracking.bearing < 360);
  assert.match(seen.s.text, /Engagement radar on .+ km to the /);
  assert.equal(siteState(world, game.sim, sam, 0).tracking, null, 'and not before it is there');
});

test('flying into an air-defence envelope is a gamble the simulation settles with seeded dice', () => {
  const defended = world.pirs.filter(p => world.sectors[p.sector].defended && p.issued === 0);
  assert.ok(defended.length, 'a defended requirement at the start');
  const game = newGame(), reaper = world.assets.find(a => a.id === 'MQ9-2');
  const option = taskingOptions(world, game.sim, reaper, defended[0], 0).find(o => o.profile === 'close');
  assert.ok(option.risk.p > .05, `period risk ${option.risk.p}`);
  assert.ok(option.risk.ingress > 0 && option.risk.ingress < option.risk.p);
  assert.match(option.risk.why, /ready .* × fire/);
  const open = world.pirs.find(p => !world.sectors[p.sector].defended);
  if (open) assert.equal(taskingOptions(world, game.sim, reaper, open, 0).find(o => o.profile === 'close').risk.p, 0);
  // across every Reaper and every defended requirement, the outcomes are only the ones the rules allow
  let outcomes = 0;
  for (const pir of defended) for (const id of ['MQ9-1', 'MQ9-2']) {
    const sim = simulate(world, {orders: [{id: 'ORD-001', t: 0, asset: id, pir: pir.id, profile: 'close'}]});
    const ac = sim.aircraft.get(id), end = aircraftAt(sim, id, world.duration);
    assert.ok(['station', 'hold', 'rtb', 'turnaround', 'repair', 'parked', 'transit'].includes(end.phase) || end.lost, end.phase);
    if (ac.lostAt != null) { assert.ok(first(sim, 'aircraft_lost', id)); assert.equal(aircraftAt(sim, id, ac.lostAt + 60).lost, true); }
    outcomes++;
  }
  assert.ok(outcomes >= 2);
});

test('a report needs an action, cited and exploited imagery, a reading, a certainty and a channel', () => {
  const game = newGame(), pir = world.pirs[0], sat = world.satellites.find(s => s.national && s.sensor === 'EO');
  const pass = accessList(world, pir).find(p => p.sat === sat.id && !p.dark && p.start > 0), t = pass.tca;
  const shot = shotFrom(game, sat, pir, lookAt(world, game.sim, sat, pir, t), t);
  const draft = {pir: pir.id, action: 'DISSEMINATE', cites: [], limits: [], comment: ''};
  assert.ok(draftProblems(world, game, draft, t).length >= 4);
  draft.cites = [shot.id]; draft.comment = 'Two hulls in column.'; draft.reading = pir.reading; draft.certainty = 'PROBABLE'; draft.channel = 'PRIMARY';
  assert.deepEqual(draftProblems(world, game, draft, t), ['Exploit every cited image first: record what it shows.']);
  game.updateShot(shot.id, {finding: {answers: answerKey(pir, supportOf(pir, shot)).map(k => ({id: k.id, prompt: k.prompt, answer: k.answer})), note: '', t}});
  assert.deepEqual(draftProblems(world, game, draft, t), []);
  const text = compose(world, game, draft, t);
  for (const part of ['INITIAL PHASE INTERPRETATION REPORT', pir.id, shot.id, sat.name, 'IMAGERY AND SOURCES', 'OBSERVATION', 'ANALYST COMMENT', 'LIMITATIONS AND GAPS', 'PROBABLE'])
    assert.ok(text.includes(part), part);
  const filed = fileReport(world, game, draft, t);
  assert.equal(filed.ok, true);
  assert.equal(filed.report.type, 'IPIR');
  assert.equal(requirementState(world, game, pir.id, t).status, 'reported');
  assert.deepEqual(reportType(2)[0], 'SUPIR');
  assert.equal(fileReport(world, game, {...draft, comment: 'Second look agrees.'}, t + 600).report.type, 'SUPIR');
  assert.ok([...applicableLimits(pir, [shot], t)].includes('single'));
});

test('a report sent on a dead channel does not arrive, and the courier arrives a period late', () => {
  const game = newGame(), sim = game.sim, pir = world.pirs[0];
  const outage = sim.periods.find(fx => fx.comms.size);
  assert.ok(outage, 'this seed takes a channel down');
  const [channel] = outage.comms.keys(), t = outage.start + 1200;
  const state = channelsAt(world, sim, t);
  assert.equal(state.find(c => c.id === channel).up, false);
  assert.ok(state.some(c => c.up), 'another path is always open');
  assert.equal(state.find(c => c.id === 'COURIER').delay, P);
  const sat = world.satellites.find(s => s.national), look = {mode: 'EO', gsd: .4, elevation: 60, azimuth: 0, slantKm: 600, sun: 40};
  const shot = shotFrom(game, sat, pir, look, t - 60, {finding: {answers: [], note: 'seen', t}});
  const draft = {pir: pir.id, action: 'DISSEMINATE', cites: [shot.id], limits: [], comment: 'c', reading: 'CONFIRMED', certainty: 'PROBABLE', channel};
  const lost = fileReport(world, game, draft, t).report;
  assert.equal(lost.delivery.status, 'failed_channel_down');
  assert.equal(requirementState(world, game, pir.id, t).status, 'not delivered');
  const couriered = channelsAt(world, sim, t).find(c => c.id === 'COURIER').up ? fileReport(world, game, {...draft, channel: 'COURIER'}, t).report : null;
  if (couriered) { assert.equal(couriered.delivery.at, t + P); assert.equal(requirementState(world, game, pir.id, t).status, 'in transit'); }
});

test('an escalation buys one period, once per requirement and twice per exercise', () => {
  const game = newGame(), pir = world.pirs.find(p => p.deadline + P <= world.duration);
  assert.equal(canEscalate(world, game, pir.id, pir.issued + 60).ok, pir.deadline - pir.issued <= P);
  const t = pir.deadline - 1800;
  assert.equal(canEscalate(world, game, pir.id, t).ok, true);
  const filed = fileReport(world, game, {pir: pir.id, action: 'ESCALATE', comment: 'Cloud over the target all period.'}, t);
  assert.equal(filed.ok, true);
  assert.equal(pirAt(game.sim, pir.id, t + 1).deadline, pir.deadline + P);
  assert.equal(pirAt(game.sim, pir.id, t - 1).deadline, pir.deadline, 'the earlier deadline still stands in replay');
  assert.equal(canEscalate(world, game, pir.id, t + 60).ok, false);
  assert.ok(pirsAt(game.sim, t + 1).some(p => p.id === pir.id && p.escalated));
});

test('the score rewards what the cited imagery supports and never a lucky guess', () => {
  assert.equal(FRAMEWORK.reduce((s, c) => s + c.weight, 0), 100);
  const idle = assess(world, newGame(), world.duration);
  assert.ok(idle.score <= 10, `an idle watch scores ${idle.score}`);
  assert.equal(idle.requirements.length, world.pirs.length);

  const play = certainty => {
    const game = newGame(), pir = world.pirs.find(p => !p.moving), sat = world.satellites.find(s => s.national && s.sensor === 'EO');
    const t = Math.min(pir.deadline - 3600, 3 * 3600), look = {mode: 'EO', gsd: .35, elevation: 62, azimuth: 10, slantKm: 640, sun: 45, cloud: 0, cflos: 1};
    const shot = shotFrom(game, sat, pir, look, t), support = supportOf(pir, shot);
    game.updateShot(shot.id, {finding: {answers: answerKey(pir, support).map(k => ({id: k.id, prompt: k.prompt, answer: k.answer})), note: '', t}});
    const draft = {pir: pir.id, action: 'DISSEMINATE', cites: [shot.id], limits: [...applicableLimits(pir, [shot], t)], comment: 'As observed.', reading: pir.reading, certainty, channel: 'ALTERNATE'};
    assert.equal(fileReport(world, game, draft, t).ok, true);
    return {game, pir, support, row: assess(world, game, world.duration).requirements.find(r => r.pir.id === pir.id), total: assess(world, game, world.duration)};
  };
  const good = play('CONFIRMED');
  assert.equal(good.support.meets, true);
  assert.equal(evidenceState(good.pir, good.game.log.shots).state, 'STRONG');
  assert.equal(good.row.timeliness, 1);
  assert.ok(good.row.review.accuracy > .9 && good.row.review.sourcing > .9 && good.row.review.uncertainty > .9, JSON.stringify(good.row.review));
  assert.ok(good.total.score > idle.score + 15, `${good.total.score} against ${idle.score}`);

  // the same answer with no image behind it is a guess, and scores as one
  const game = newGame(), pir = world.pirs.find(p => !p.moving), sat = world.satellites.find(s => s.national && s.sensor === 'EO');
  const fog = shotFrom(game, sat, pir, {mode: 'EO', gsd: .35, elevation: 62, azimuth: 10, slantKm: 640, sun: 45, cloud: .95, cflos: .02}, 7200, {visible: .05, finding: {answers: [], note: 'cloud', t: 7200}});
  fileReport(world, game, {pir: pir.id, action: 'DISSEMINATE', cites: [fog.id], limits: [], comment: 'Guess.', reading: pir.reading, certainty: 'CONFIRMED', channel: 'ALTERNATE'}, 7200);
  const guess = assess(world, game, world.duration).requirements.find(r => r.pir.id === pir.id);
  assert.equal(supportOf(pir, fog).level, 'none');
  assert.ok(guess.review.accuracy < good.row.review.accuracy && guess.review.uncertainty < .5, JSON.stringify(guess.review));
  // withholding on the same cloud-covered image is the defensible call
  const honest = newGame(), held = shotFrom(honest, sat, pir, {mode: 'EO', gsd: .35, elevation: 62, azimuth: 10, slantKm: 640, sun: 45, cloud: .95, cflos: .02}, 7200, {visible: .05});
  fileReport(world, honest, {pir: pir.id, action: 'WITHHOLD', comment: 'Cloud over the target; nothing to report.'}, 7200);
  const withheld = assess(world, honest, world.duration).requirements.find(r => r.pir.id === pir.id);
  assert.ok(held && withheld.review.uncertainty > guess.review.uncertainty);
});

test('a commercial order is not in hand until the vendor delivers it', () => {
  const game = newGame(), pir = world.pirs[0], sat = world.satellites.find(s => !s.national);
  const pass = accessList(world, pir).find(p => p.sat === sat.id && p.start > 0 && !p.dark), look = lookAt(world, game.sim, sat, pir, pass.tca);
  const shot = shotFrom(game, sat, pir, look, pass.tca);
  assert.ok(shot.availableAt > shot.t);
  assert.equal(delivered(shot, shot.t + 60), false);
  assert.equal(requirementState(world, game, pir.id, shot.t + 60).pending.length, 1);
  assert.equal(delivered(shot, shot.availableAt), true);
  assert.equal(periodOf(world, 0), 0);
  assert.equal(periodOf(world, world.duration), 3);
});

test('the watch does not depend on the order an exercise\'s fields were written in', () => {
  // the standalone file writes its exercise with sorted keys; the server writes them as built
  const sorted = JSON.parse(JSON.stringify(world, (key, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? 1 : -1))) : value));
  assert.notDeepEqual(Object.keys(sorted.comms.channels), Object.keys(world.comms.channels));
  const log = {orders: [{id: 'ORD-001', t: 0, asset: 'MQ9-1', pir: world.pirs[0].id, profile: 'close'}, {id: 'ORD-002', t: 900, asset: 'MQ4C-1', pir: world.pirs[1].id, profile: 'standoff'}]};
  assert.equal(plain(simulate(sorted, log)), plain(simulate(world, log)));
  assert.deepEqual(channelsAt(sorted, simulate(sorted, {}), 0).map(c => c.id), ['PRIMARY', 'ALTERNATE', 'COURIER']);
  const hale = sorted.assets.find(a => a.id === 'MQ4C-1');
  assert.deepEqual(taskingOptions(sorted, simulate(sorted, {}), hale, sorted.pirs[0], 0).map(o => o.profile), ['standoff', 'close']);
});

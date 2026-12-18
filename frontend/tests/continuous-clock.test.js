// One continuous clock. Nothing in the watch happens because a turn has come round: requirements, the White
// Cell's events, locating reports and METOC's forecasts each fall at a time of their own, and everything that
// lasts is an effect in force from one time to another. (The Red commander's tempo is in watch.test.js and
// rules.test.js; what the exercise is compiled with is in tests/test_timeline.py.)
import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate, aircraftAt, effectsAt, pirAt, lookAt, channelsAt, taskingOptions, satelliteStatus, postureAt, stationRisk, canEscalate, span, redReviews} from '../src/game.js';
import {isAircraft, isSatellite, passesFor} from '../src/sensors.js';
import {metocBrief, briefHour, nextBriefHour} from '../src/weather-field.js';
import {precedence} from '../src/reporting.js';
import {summarise, snapshot, fits} from '../src/saves.js';
import {whenText} from '../src/saves-ui.js';
import {dtg, km, destination} from '../src/geo.js';
import {world, newGame} from './helpers.js';

const HOUR = 3600, quiet = simulate(world, {});
// The same exercise with the White Cell's events replaced, and with a Red commander who never looks.
const withEvents = (events, more = {}) => ({...world, white_events: events, ...more});
const noRed = w => ({...w, meta: {...w.meta, red: {...w.meta.red, first_review: [99999, 99999]}}});
const event = (key, t, effect, more = {}) => ({id: 'WC-T-' + key, key, t, duration: 0, delay: 0, shift: 0, kind: 'friction', group: key, title: key + ' title', text: key + ' text until {until}.',
  effect, candidates: {}, tag: '', ...more});

test('nothing the watch says or keeps goes by a period', () => {
  assert.ok(!('periods' in quiet) && !('periods' in world.meta) && !('period_seconds' in world.meta));
  for (const e of quiet.events) assert.doesNotMatch(e.title + ' ' + e.detail, /\bperiod|\bturn\b|\{\w+\}/i, e.title);
  const played = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: world.pirs.find(p => world.sectors[p.sector].defended).id, profile: 'close'}]});
  for (const e of played.events) assert.doesNotMatch(e.title + ' ' + e.detail, /\bperiod|\bturn\b|\{\w+\}/i, e.title);
  for (const r of played.red) for (const m of r.moves) assert.doesNotMatch(m.rationale + ' ' + m.effect + ' ' + r.estimate.lines.join(' '), /\bperiod|\bnext turn|\bthis turn/i);
  // nothing happens on the six-hour marks but METOC's forecasts and the notice of the decision
  const onTheMark = quiet.events.filter(e => e.t > 0 && e.t < world.duration && e.t % (6 * HOUR) === 0).map(e => e.kind);
  assert.deepEqual([...new Set(onTheMark)].sort(), ['inject', 'metoc']);
  assert.ok(redReviews(world).every(t => t % (6 * HOUR) !== 0));
});

test('METOC forecasts at the synoptic hours, and J2 gives notice of the decision six hours before it', () => {
  assert.deepEqual(world.meta.metoc_hours, [0, 6, 12, 18]);
  const briefs = quiet.events.filter(e => e.kind === 'metoc');
  assert.deepEqual(briefs.map(e => e.t), world.meta.metoc_hours.map(h => h * HOUR));
  assert.deepEqual(briefs.map(e => e.title), ['METOC: 0000Z forecast', 'METOC: 0600Z forecast', 'METOC: 1200Z forecast', 'METOC: 1800Z forecast']);
  for (const e of briefs) assert.deepEqual(e.brief, metocBrief(world, e.hour));
  assert.deepEqual(metocBrief(world, 6).hours, [6, 9, 11.5]);
  assert.deepEqual([0, 5.99, 6, 13, 23.9].map(h => briefHour(world, h * HOUR)), [0, 0, 6, 12, 18]);
  assert.deepEqual([0, 5.99, 6, 13, 18, 23.9].map(h => nextBriefHour(world, h * HOUR)), [6, 6, 12, 18, null, null]);
  const notice = quiet.events.filter(e => e.kind === 'inject' && e.t > 0);
  assert.equal(notice.length, 1);
  assert.equal(notice[0].t, world.duration - world.meta.decision_notice_hours * HOUR);
  assert.equal(notice[0].title, 'J2: six hours to the decision');
  assert.match(notice[0].detail, /^Commander decides at D2 0000Z whether to move U\.S\. forces\./);
});

test('a requirement is issued at its own time and due by its own, and both are told as times', () => {
  const issued = world.pirs.map(p => p.issued), due = world.pirs.map(p => p.deadline);
  assert.ok(issued.filter(t => t === 0).length >= 3 && issued.some(t => t > 0 && t % (6 * HOUR) > 600), 'starters at the opening, the rest at minutes of their own');
  assert.ok(due.some(t => t % (6 * HOUR) !== 0) && due.every(t => t % 600 === 0 && t <= world.duration));
  for (const p of world.pirs) {
    const told = quiet.events.find(e => e.kind === 'pir_issued' && e.pir === p.id), passed = quiet.events.find(e => e.kind === 'pir_deadline' && e.pir === p.id);
    assert.equal(told.t, p.issued); assert.equal(passed.t, p.deadline);
    assert.ok(told.detail.includes(`LTIOV: ${dtg(p.deadline)}.`), told.detail);
    assert.ok(p.deadline - p.issued >= 5.4 * HOUR, `${p.id} has hours to run`);
  }
  // a report on a requirement due within six hours goes at a higher precedence, whenever that is
  const p1 = world.pirs.find(p => p.priority === 1), p2 = world.pirs.find(p => p.priority === 2);
  assert.deepEqual([p1.deadline - 6 * HOUR - 60, p1.deadline - 6 * HOUR].map(t => precedence(p1, t)), ['PRIORITY', 'IMMEDIATE']);
  assert.deepEqual([p2.deadline - 6 * HOUR - 60, p2.deadline - 6 * HOUR].map(t => precedence(p2, t)), ['ROUTINE', 'PRIORITY']);
});

test('a White Cell event falls at its own time and lasts its own time', () => {
  assert.ok(quiet.white.length >= 3 && quiet.white.length <= world.white_events.length);
  assert.ok(world.white_events.every(e => e.t >= 1200 && e.t % 60 === 0) && new Set(world.white_events.map(e => e.t % (6 * HOUR))).size > 3);
  for (const ev of quiet.white) {
    const told = quiet.events.find(e => e.kind === 'white_event' && e.key === ev.key && e.t === ev.at);
    assert.ok(told, `${ev.id} is announced when it happens`);
    assert.ok(!told.detail.startsWith('D1 ') && told.detail.length > 0, 'the notice carries its time in its header, not in its text: ' + told.detail);
    if (ev.duration) { assert.equal(ev.until, ev.at + ev.duration); assert.equal(told.end, ev.until); assert.ok(told.detail.includes(dtg(ev.until)), told.detail); }
  }
  // each kind, through what it does
  const down = quiet.white.find(e => e.effect.asset_down?.kind === 'sat');
  if (down) {
    const sat = world.satellites.find(s => s.name === down.values.asset);
    assert.deepEqual([down.at - 60, down.at, down.until - 60, down.until].map(t => satelliteStatus(world, quiet, sat, t).code === down.effect.asset_down.why), [false, true, true, false]);
    assert.equal(satelliteStatus(world, quiet, sat, down.at).until, down.until);
  }
  const closed = quiet.white.find(e => e.effect.base_closed);
  if (closed) {
    const base = Object.entries(world.bases).find(([, b]) => b.name === closed.values.base)[0], asset = world.assets.find(a => isAircraft(a) && a.home.id === base);
    const blocked = t => taskingOptions(world, quiet, asset, world.pirs[0], t)[0].blocked || '';
    assert.match(blocked(closed.at + 60), new RegExp(`is closed until ${dtg(closed.until)}`));
    assert.doesNotMatch(blocked(closed.at - 60), /closed/); assert.doesNotMatch(blocked(closed.until), /closed/);
    const game = newGame();
    assert.deepEqual(game.order(asset.id, world.pirs[0].id, Object.keys(asset.profiles)[0], closed.at + 60), {ok: false, why: 'airfield closed'});
  }
  const abort = quiet.white.find(e => e.effect.asset_down?.kind === 'air');
  if (abort) {
    const asset = world.assets.find(a => a.name === abort.values.asset);
    assert.match(taskingOptions(world, quiet, asset, world.pirs[0], abort.at + 60)[0].blocked, new RegExp(`Not ready until ${dtg(abort.until)}`));
    assert.equal(taskingOptions(world, quiet, asset, world.pirs[0], abort.until)[0].blocked?.startsWith('Not ready'), undefined);
  }
});

test('a backlog, a vendor\'s offer and a stand-off restriction each hold for their hours', () => {
  const sar = world.satellites.find(s => isSatellite(s) && s.national && s.sensor === 'SAR'), vendor = world.satellites.find(s => isSatellite(s) && !s.national);
  const fixed = world.pirs.find(p => !p.moving && p.issued === 0);
  const w = noRed(withEvents([
    event('PED', 2 * HOUR, {latency: {add: 1, national: true, sensor: 'SAR'}}, {duration: 5 * HOUR, delay: 3 * HOUR + 600, text: 'SAR imagery collected before {until} is delivered {delay} late.'}),
    event('SURGE', 3 * HOUR, {latency: {vendor_pick: true}}, {duration: 6 * HOUR, kind: 'support', candidates: {assets: [vendor.id]}, text: 'Imagery from {asset} is delivered {latency} after collection until {until}.'}),
    event('ROE', 4 * HOUR, {close_denied: true}, {duration: 4 * HOUR, candidates: {sectors: [fixed.sector]}, text: 'No close orbit over {sector} until {until}.'})]));
  const sim = simulate(w, {});
  assert.deepEqual(sim.white.map(e => e.key), ['PED', 'SURGE', 'ROE']);
  assert.match(sim.events.find(e => e.key === 'PED').detail, /^SAR imagery collected before D1 0700Z is delivered 3 h 10 min late\.$/);
  assert.match(sim.events.find(e => e.key === 'SURGE').detail, /is delivered two hours after collection until D1 0900Z\.$/);
  assert.equal(sim.events.find(e => e.key === 'SURGE').severity, 'info');
  // the backlog delays a national radar picture by the event's own delay, while it lasts and no longer
  const latency = (sat, lo, hi) => { const pass = passesFor(w, sat, fixed).find(p => p.tca >= lo && p.tca < hi); return pass && lookAt(w, sim, sat, fixed, pass.tca); };
  const during = latency(sar, 2 * HOUR, 7 * HOUR), after = latency(sar, 7 * HOUR, 24 * HOUR);
  if (during?.ok) assert.equal(during.latency, 3 * HOUR + 600);
  if (after?.ok) assert.equal(after.latency, 0);
  assert.deepEqual([2 * HOUR - 60, 2 * HOUR, 7 * HOUR - 60, 7 * HOUR].map(t => effectsAt(sim, t).ped?.delay ?? 0), [0, 3 * HOUR + 600, 3 * HOUR + 600, 0]);
  // the vendor's offer: two hours instead of six, for the offer's hours
  const offered = latency(vendor, 3 * HOUR, 9 * HOUR), usual = latency(vendor, 9 * HOUR, 24 * HOUR);
  if (offered?.ok) assert.equal(offered.latency, w.meta.surge_latency_hours * HOUR);
  if (usual?.ok) assert.equal(usual.latency, w.meta.commercial_latency_hours * HOUR);
  assert.deepEqual([3 * HOUR - 60, 3 * HOUR, 9 * HOUR - 60, 9 * HOUR].map(t => effectsAt(sim, t).surge.has(vendor.id)), [false, true, true, false]);
  // the restriction: no close orbit over the sector until its own time
  const reaper = w.assets.find(a => isAircraft(a) && a.profiles.close && !a.profiles.standoff);
  const close = t => taskingOptions(w, sim, reaper, fixed, t).find(o => o.profile === 'close').blocked || '';
  assert.match(close(4 * HOUR + 60), /J3 stand-off restriction over .+ until D1 0800Z/);
  assert.doesNotMatch(close(4 * HOUR - 60), /restriction/); assert.doesNotMatch(close(8 * HOUR), /restriction/);
});

test('the Commander\'s brief moving forward takes hours off a requirement that can spare them', () => {
  const [a, b] = world.pirs.filter(p => p.issued === 0).sort((x, y) => x.deadline - y.deadline), leaves = world.meta.brief_leaves_hours * HOUR, shift = 3 * HOUR;
  const at = a.deadline - shift - leaves + 600;                    // too late for the first to spare three hours and keep three
  assert.ok(b.deadline - shift >= at + leaves, 'the second can');
  const brief = event('DEADLINE', at, {deadline_shift: -1}, {shift, candidates: {pirs: [a.id, b.id]}, text: 'the latest time of value for {pir} is now {deadline}.'});
  const sim = simulate(noRed(withEvents([brief])), {});
  assert.equal(pirAt(sim, a.id, world.duration).deadline, a.deadline);
  assert.equal(pirAt(sim, b.id, at - 60).deadline, b.deadline);
  assert.equal(pirAt(sim, b.id, at).deadline, b.deadline - shift);
  assert.equal(sim.events.find(e => e.key === 'DEADLINE').detail, `The latest time of value for ${b.id} is now ${dtg(b.deadline - shift)}.`);
  assert.equal(sim.events.find(e => e.kind === 'pir_deadline' && e.pir === b.id).t, b.deadline - shift);
  // with no requirement that can spare the time the event is dropped and never announced
  const none = simulate(noRed(withEvents([{...brief, candidates: {pirs: [a.id]}}])), {});
  assert.ok(!none.white.length && !none.events.some(e => e.kind === 'white_event'));
});

test('the White Cell does not take a second link down while one is silent: the outage waits', () => {
  const storm = event('SPACE_WX', 15 * HOUR, {comms_down: 'ALTERNATE', cause: 'SCINTILLATION'}, {duration: 5 * HOUR, text: 'the {channel} is down until {until}.'});
  const cable = event('CABLE', 18 * HOUR, {comms_down: 'PRIMARY', cause: 'CABLE'}, {duration: 8 * HOUR, text: 'the {channel} is down until {until}.'});
  const sim = simulate(noRed(withEvents([storm, cable])), {});
  assert.deepEqual(sim.white.map(e => [e.key, e.at, e.until]), [['SPACE_WX', 15 * HOUR, 20 * HOUR], ['CABLE', 20 * HOUR, 28 * HOUR]]);
  assert.match(sim.events.find(e => e.key === 'CABLE').detail, /^The primary theater network is down until D2 0400Z\.$/);
  for (let t = 0; t <= world.duration; t += 600) assert.ok(channelsAt(world, sim, t).filter(c => !c.up).length <= 1, `two links down at ${t}`);
  assert.deepEqual(channelsAt(world, sim, 16 * HOUR).filter(c => !c.up).map(c => [c.id, c.until]), [['ALTERNATE', 20 * HOUR]]);
  // an outage that could not begin until the watch was all but over is dropped
  const late = simulate(noRed(withEvents([{...storm, t: 19 * HOUR}, {...cable, t: 20 * HOUR}])), {});
  assert.deepEqual(late.white.map(e => e.key), ['SPACE_WX']);
  // the stored exercise has exactly this: a storm on the relay, and a cable cut that has to wait for it
  const kept = quiet.white.filter(e => e.effect.comms_down);
  if (kept.length === 2) assert.ok(kept[1].at >= kept[0].until && kept[1].at > world.white_events.find(e => e.key === kept[1].key).t);
});

test('what is in force at a time is each effect between its own times, however the day is cut', () => {
  const sim = simulate(world, {orders: [{id: 'ORD-001', t: 600, asset: 'MQ9-1', pir: world.pirs.find(p => world.sectors[p.sector].defended).id, profile: 'close'}]});
  assert.ok(sim.effects.length > 10 && sim.effects.every(e => e.until > e.from && e.from % 60 === 0 && e.until % 60 === 0));
  const kinds = ['ccd', 'denied', 'closeDenied', 'satDown', 'downlink', 'comms', 'baseClosed', 'nmc', 'surge', 'recon'];
  for (let t = 0; t <= world.duration; t += 300) {
    const fx = effectsAt(sim, t);
    for (const kind of kinds) {
      const live = sim.effects.filter(e => e.kind === kind && e.from <= t && t < e.until);
      assert.deepEqual([...fx[kind].keys()].sort(), [...new Set(live.map(e => e.target))].sort(), `${kind} at ${t}`);
      for (const [target, e] of fx[kind]) assert.equal(e.until, Math.max(...live.filter(x => x.target === target).map(x => x.until)), 'of two that overlap, the one that lasts longer');
    }
    assert.deepEqual(fx.systems.map(s => s.id).sort(), sim.effects.filter(e => e.kind === 'system' && e.from <= t && t < e.until).map(e => e.system.id).sort());
  }
  assert.equal(effectsAt(sim, -1).ccd.size, 0);
  assert.equal(effectsAt(sim, world.duration + 9 * HOUR).comms.size, 0);
});

test('OPFOR\'s willingness to fire rises evenly through the day, and risk is the risk at the time', () => {
  assert.deepEqual([0, 6, 12, 18, 24].map(h => postureAt(world, h * HOUR)), world.meta.posture);
  assert.ok(Math.abs(postureAt(world, 3 * HOUR) - (world.meta.posture[0] + world.meta.posture[1]) / 2) < 1e-12);
  for (let t = 0; t < world.duration; t += 600) assert.ok(postureAt(world, t + 600) >= postureAt(world, t) && postureAt(world, t + 600) - postureAt(world, t) < .003, 'no step');
  const pir = world.pirs.find(p => p.sector === 'C'), reaper = world.assets.find(a => isAircraft(a) && a.profiles.close && !a.profiles.standoff);
  const calm = {...quiet, effects: [], detections: [], cuts: null, pieces: null}, station = {centre: {lat: pir.lat, lon: pir.lon}, profile: 'close'};
  const risk = [1, 7, 13, 19].map(h => stationRisk(world, calm, reaper, pir, station, h * HOUR).p);
  assert.ok(risk[0] > 0 && risk[1] > risk[0] && risk[2] > risk[1] && risk[3] > risk[2], risk.join());
});

test('a closure tells the tasking page until when, and an aircraft is turned away until then', () => {
  const pir = world.pirs.find(p => world.sectors[p.sector].defended && p.issued === 0), reaper = world.assets.find(a => isAircraft(a) && a.profiles.close);
  const sim = {...quiet, effects: [{kind: 'denied', target: pir.sector, from: 2 * HOUR, until: 6 * HOUR + 1200}], cuts: null, pieces: null};
  const option = t => taskingOptions(world, sim, reaper, pir, t).find(o => o.profile === 'close');
  assert.equal(option(2 * HOUR - 60).denied, false);
  const now = option(2 * HOUR + 60);
  assert.equal(now.denied, now.eta < 6 * HOUR + 1200);
  assert.equal(now.deniedUntil, 6 * HOUR + 1200);
  assert.equal(option(6 * HOUR + 1200).denied, false);
});

test('lengths of time are said in hours and minutes, and a save says how long is left', () => {
  assert.deepEqual([600, 3600, 3 * HOUR + 600, 19 * HOUR + 2880].map(span), ['10 min', '1 h', '3 h 10 min', '19 h 48 min']);
  const game = newGame(), row = summarise(world, game, 5 * HOUR);
  assert.equal(row.left, 19 * HOUR);
  assert.ok(!('period' in row) && !('periods' in row));
  const save = snapshot(world, game, {t: 5 * HOUR, highWater: 5 * HOUR, rate: 100});
  assert.equal(whenText(save), 'D1 0500Z · 19 h to the decision');
  // a save of this seed made under the periods is another exercise's: refused, in words that say why
  const old = {...save, exercise: {...save.exercise, id: 'sentry-8266869898e92bad', version: 'sentry-5'}};
  const refused = fits(old, world);
  assert.equal(refused.ok, false); assert.equal(refused.kind, 'version');
  assert.equal(refused.why, 'This save was made in an earlier version of this exercise (seed 42). The exercise has changed since, so the save cannot be replayed in it.');
  assert.ok(canEscalate(world, game, world.pirs[0].id, world.pirs[0].deadline - 1800).ok);
});

test('a restricted flight joins a moving hold, then gets a new arrival estimate', () => {
  const asset = world.assets.find(a => a.id === 'MQ9-1'), pir = world.pirs.find(p => p.key === 'RADARS');
  const sector = world.sectors[pir.sector], from = 4500, until = 22500;
  const restriction = event('CLOSE', from, {close_denied:true}, {duration:until-from, candidates:{sectors:[pir.sector]}});
  const w = noRed(withEvents([restriction]));
  const orders = [{id:'ORD-001', asset:asset.id, pir:pir.id, profile:'close', t:0, runway:true}];
  const sim = simulate(w,{orders}), at = t => aircraftAt(sim,asset.id,t);
  const diverted = sim.events.find(e => e.kind === 'turned_away');
  assert.ok(diverted.t >= from && diverted.t < at(60).eta);
  assert.equal(at(diverted.t).phase,'hold');
  assert.equal(at(diverted.t).eta,null);
  for (let t=diverted.t-60; t<until; t+=30) {
    const distance = km(at(t),at(t+30));
    assert.ok(distance <= asset.speed_kmh / 120 + .001);
    assert.ok(km(at(t),sector) > sector.ring_km);
    if (t >= 13200 && t+30 < until) assert.ok(distance > asset.speed_kmh / 120 * .99);
  }
  assert.equal(at(until).phase,'transit');
  assert.ok(at(until).eta > until);
  const arrival = sim.events.find(e => e.kind === 'on_station');
  assert.ok(Math.abs(arrival.t-at(until).eta) < 60);
  const old = simulate(w,{orders, v:1, redWatch:1});
  assert.equal(km(aircraftAt(old,asset.id,21000),aircraftAt(old,asset.id,21060)),0);
});

test('a fractional recall or reassignment preserves the airborne leg already viewed', () => {
  const w = noRed(withEvents([]));
  const asset = w.assets.find(a => a.id === 'MQ9-1'), target = w.pirs.find(p => p.key === 'RADARS');
  const first = {id:'ORD-001',asset:asset.id,pir:target.id,t:0,profile:'close',runway:true};
  const original = simulate(w,{orders:[first]});
  const start = original.events.find(e => e.kind === 'on_station').t;
  for (const [t, change] of [[1742.75, {rtb:true}], [start+92.125, {pir:'PIR-2',profile:'close'}]]) {
    const next = {id:'ORD-002',asset:asset.id,t,runway:true,...change};
    const revised = simulate(w,{orders:[first,next]});
    const tick = Math.ceil(t/60)*60;
    for (const when of [tick-60,t-1,t,tick-.001]) {
      assert.deepEqual(aircraftAt(revised,asset.id,when), aircraftAt(original,asset.id,when));
      assert.deepEqual(lookAt(w,revised,asset,target,when), lookAt(w,original,asset,target,when));
    }
    assert.equal(aircraftAt(revised,asset.id,tick).phase,change.rtb ? 'rtb' : 'transit');
    assert.ok(km(aircraftAt(revised,asset.id,tick+60),aircraftAt(original,asset.id,tick+60)) > .5);
  }
});

test('a new assignment on the same orbit preserves motion without another ingress', () => {
  const w = noRed(withEvents([]));
  const first = {asset:'RQ4-1', profile:'standoff', runway:true, id:'ORD-001', t:9200, pir:'PIR-4'};
  const next = {...first, id:'ORD-002', t:30025, pir:'PIR-5', search:false};
  const original = simulate(w,{orders:[first]});
  const orders = [first,next];
  const revised = simulate(w,{orders});
  const tick = Math.ceil(next.t/60)*60;
  for (let t=tick-30; t<=tick+300; t+=15) {
    const aircraft = aircraftAt(revised,first.asset,t);
    assert.equal(aircraft.pir,t<tick ? first.pir : next.pir);
    assert.equal(aircraft.phase,'station');
    assert.ok(km(aircraft,aircraftAt(original,first.asset,t)) < .001);
  }
  assert.equal(revised.events.find(e=>e.kind==='on_station' && e.pir===next.pir).t,tick);
  const duplicate = simulate(w,{orders:[first,{...first,t:next.t,id:next.id}]});
  assert.equal(duplicate.events.filter(e=>e.kind==='on_station').length,1);
  const old = simulate(w,{orders,v:1,redWatch:1});
  assert.ok(km(aircraftAt(old,first.asset,tick),aircraftAt(old,first.asset,tick-60)) < .001);
});

test('a retask from inside the new orbit flies out to the rim at cruise speed', () => {
  const w = noRed(withEvents([]));
  const asset = w.assets.find(a=>a.id==='RQ180-1');
  const first = {id:'ORD-001', asset:asset.id, t:0, pir:'PIR-2', profile:'close', runway:true};
  const next = {...first,id:'ORD-002',t:7800.25,pir:'PIR-3'};
  const original = simulate(w,{orders:[first]});
  const tick = 7860, start = aircraftAt(original,asset.id,tick);
  const centre = destination(start,60,.1);
  const scenario = {...w,pirs:w.pirs.map(p=>p.id===next.pir ? {...p,...centre} : p)};
  const sim = simulate(scenario,{orders:[first,next]});
  const at = t=>aircraftAt(sim,asset.id,t);
  const radius = asset.profiles.close.orbit_km, step = asset.speed_kmh/60;
  const expected = tick + (radius-.1)/step*60;
  assert.ok(Math.abs(at(tick).eta-expected)<.001);
  assert.ok(Math.abs(km(at(tick),at(tick+60))-step)<.001);
  assert.equal(at(tick+120).phase,'station');
  assert.ok(Math.abs(km(at(tick+120),centre)-radius)<.001);
  for(let t=tick;t<tick+300;t+=5) assert.ok(km(at(t),at(t+5))<=step/12+.001);
});

test('a partial approach leg uses its remaining time on orbit without shifting SAR heading samples', () => {
  const w=noRed(withEvents([])), asset=w.assets.find(a=>a.id==='RQ4-1');
  const orders=[{id:'ORD-001',asset:asset.id,pir:'PIR-3',profile:'standoff',runway:true,t:150}];
  const sim=simulate(w,{orders}), route=sim.aircraft.get(asset.id).route;
  const sample=route.find(p=>p.arc?.entry);
  assert.ok(sample);
  const {entry,centre,radius}=sample.arc;
  const at=t=>aircraftAt(sim,asset.id,t);
  const join=sample.t+60*entry.fraction;
  assert.ok(km(at(join),entry)<.00001);
  assert.ok(Math.abs(km(at(join+1),centre)-radius)<.00001);
  for (const t of [join-1,join]) assert.ok(Math.abs(km(at(t),at(t+1))-asset.speed_kmh/3600)<.001);
  assert.ok(route.every((p,i)=>i===0||p.t-route[i-1].t===60));
  const saved=simulate(w,{v:1,redWatch:1,orders});
  assert.ok(!saved.aircraft.get(asset.id).route.some(p=>p.arc?.entry));
});

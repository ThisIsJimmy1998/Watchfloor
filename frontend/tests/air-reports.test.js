import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame, memoryStorage} from './helpers.js';
import {simulate} from '../src/game.js';
import {airCasesAt} from '../src/air-reports.js';
import {scoutAt} from '../src/red-sky.js';
import {snapshot, checkShape} from '../src/saves.js';
import {trafficAt} from '../src/blue-traffic.js';
import {flightAt} from '../src/blue-flight.js';
import {bearing, km} from '../src/geo.js';

function sighting(storage) {
  const game = newGame(storage);
  assert.ok(game.order('MQ9-1', 'PIR-3', 'close', 46560).ok);
  const event = game.sim.events.find(e => e.kind === 'air_contact');
  assert.ok(event);
  return {game, event};
}

test('a sighting is optional and time limited, with no automatic dispatch or premature identification', () => {
  const {game, event:e} = sighting();
  assert.deepEqual(airCasesAt(game.sim,e.t-1),[]);
  assert.ok(Number.isInteger(e.bearing) && e.bearing >= 0 && e.bearing < 360);
  assert.ok(Number.isInteger(e.rangeKm) && e.rangeKm >= 1);
  assert.ok(['above', 'below', 'near level'].includes(e.relativeAltitude));
  assert.ok(e.detail.includes(`${e.relativeAltitude} on bearing ${String(e.bearing).padStart(3,'0')}°, about ${e.rangeKm} km away`));
  assert.deepEqual(airCasesAt(game.sim,e.t),[{sighting:e}]);
  assert.deepEqual(airCasesAt(game.sim,e.reportBy),[]);
  for (const time of [e.t-1, NaN, e.reportBy]) assert.equal(game.reportAirContact(e.contact,time),false);
  assert.equal(game.reportAirContact('absent',e.t),false);
  assert.equal(game.sim.investigations?.length ?? 0,0);
  assert.equal(game.log.reports.length,0);
  assert.equal(game.log.airReports,undefined);
});

test('reporting to J2 launches one local fighter and persists the investigation across save and reload', () => {
  const storage=memoryStorage(), {game,event:e}=sighting(storage);
  const before = game.sim, when=e.t+1;
  assert.ok(game.reportAirContact(e.contact,when));
  assert.equal(game.reportAirContact(e.contact,when+3),false);
  const sim=game.sim, [flight]=sim.investigations;
  assert.equal(sim.investigations.length,1);
  assert.equal(flight.base,'BASA');
  assert.ok(flight.lift > when && flight.down > flight.lift);
  const record = t => airCasesAt(sim,t)[0];
  assert.deepEqual(record(e.t),{sighting:e});
  assert.ok(record(when).sent && !record(when).response);
  assert.ok(record(flight.lift).response && !record(flight.lift).result);
  const {result} = record(flight.down);
  assert.equal(result.outcome,'engaged');
  assert.equal(record(result.t-1).result,undefined);
  assert.ok(result.t < flight.down);
  for (const time of [flight.lift-5,flight.down+5]) {
    assert.ok(trafficAt(world,sim,time,flight.base).some(v=>v.callsign===flight.callsign));
  }
  const removed = sim.redWatch.flights.find(f=>f.end===result.t);
  assert.ok(scoutAt(removed,result.t-1));
  assert.equal(scoutAt(removed,result.t),null);
  assert.ok(before.redWatch.flights.find(f=>f.id===removed.id).end > result.t);
  assert.ok(!sim.redWatch.reports.some(r=>r.observer===removed.id && r.t>=result.t));
  assert.equal(game.log.reports.length,0);
  const save=snapshot(world,game,{t:when,highWater:when,rate:1});
  checkShape(save);
  assert.deepEqual(simulate(world,save.log).investigations,sim.investigations);
  assert.deepEqual(airCasesAt(newGame(storage).sim,flight.down),[record(flight.down)]);
  save.log.airReports.push(save.log.airReports[0]);
  assert.throws(()=>checkShape(save),/air contact/i);
});

test('a late report leads to a search without engaging or deleting an aircraft', () => {
  const {game,event:e}=sighting();
  const before=game.sim.redWatch.flights;
  assert.ok(game.reportAirContact(e.contact,e.t+600));
  const sim=game.sim;
  const [row]=airCasesAt(sim,world.duration);
  assert.ok(row.response);
  assert.equal(row.result.outcome,'lost');
  assert.match(row.result.detail,/No engagement/);
  assert.deepEqual(sim.redWatch.flights,before);
});

test('a confirmed scout loss frees the next Red review while earlier observations still arrive', () => {
  const storage = memoryStorage(), game = newGame(storage);
  // A launch whose sighting falls inside 15 km on the drawn climb.
  assert.ok(game.order('MQ9-1','PIR-1','close',20760).ok);
  const before = game.sim;
  const e = before.events.find(e => e.kind === 'air_contact');
  assert.ok(game.reportAirContact(e.contact, e.t + 1));
  const sim = game.sim, result = sim.events.find(e => e.kind === 'air_result');
  assert.equal(result.outcome, 'engaged');
  assert.match(result.detail, /Earlier sightings may still reach OPFOR/);
  const lost = sim.redWatch.flights.find(f => f.end === result.t);
  const sent = sim.redWatch.reports.find(r => r.observer === lost.id && r.t < result.t && r.noticed > result.t);
  assert.ok(sent);
  const review = sim.redWatch.reviews.find(r => r.t >= sent.noticed);
  assert.ok(review.fields.includes(sent.id));
  assert.ok(review.t < lost.until);
  assert.ok(!before.red.some(o => o.t === review.t), 'all commitments were still active');
  assert.ok(sim.red.some(o => o.t === review.t), 'a replacement order can be issued at the next review');
  assert.deepEqual(sim.red.filter(o => o.t <= result.t), before.red.filter(o => o.t <= result.t));
  assert.deepEqual(newGame(storage).sim.red,sim.red);
});

test('launch sightings use the drawn climb and preserve bearings across retasks and older watches', () => {
  const {game,event} = sighting();
  const source = world.assets.find(a=>a.id===event.asset);
  const observed = flightAt(world,game.sim,source,event.t);
  const scout = game.sim.redWatch.flights.map(f=>scoutAt(f,event.t)).find(p=>p?.lat===event.lat && p.lon===event.lon);
  const range = Math.hypot(km(observed,scout),scout.alt-observed.alt);
  assert.equal(observed.phase,'climb');
  assert.ok(event.t>observed.movement.lift && range<=15);
  assert.match(event.detail,/During climb/);
  const direction = String(Math.round(bearing(observed,scout))%360).padStart(3,'0');
  assert.ok(event.detail.includes(direction+'°, about '+Math.round(range)+' km'));
  const prior = simulate(world,{...game.log,v:1,redWatch:1});
  assert.match(prior.events.find(e=>e.kind==='air_contact').detail,/bearing 018°/);
  game.recall(source.id,event.t+.5);
  assert.deepEqual(game.sim.events.filter(e=>e.kind==='air_contact' && e.t<=event.t),[event]);
});

test('an apparent contact beyond the drawn departure range is not offered to J2', () => {
  const orders = [{id:'ORD-001', asset:'MQ9-1', pir:'PIR-1', profile:'close', t:11160, runway:true}];
  const old = simulate(world,{orders,v:1,redWatch:1});
  const original = old.events.find(e=>e.kind==='air_contact');
  const source = world.assets.find(a=>a.id===original.asset);
  const seenFrom = flightAt(world,old,source,original.t);
  assert.ok(km(seenFrom,original)>15);
  const sim = simulate(world,{orders});
  assert.ok(!sim.events.some(e=>e.kind==='air_contact' && e.t===original.t));
});

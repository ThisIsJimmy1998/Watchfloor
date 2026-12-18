// A turn home close to the field must preserve the launch the operator saw.
import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame} from './helpers.js';
import {simulate, aircraftAt, taskingOptions, taskingBlock} from '../src/game.js';
import {flightAt, FLIGHT, _test} from '../src/blue-flight.js';
import {km} from '../src/geo.js';

function launch(id) {
  const asset = world.assets.find(a=>a.id===id);
  const first = {asset:id,id:'ORD-001',t:0,pir:'PIR-2',profile:'close',runway:true};
  const original = simulate(world,{orders:[first]});
  const plan = _test.plansOf(world,original,asset)[0];
  function recall(seconds) {
    const t = plan.sortie.off + seconds;
    const orders = [first,{asset:id,id:'ORD-002',t,rtb:true,runway:true}];
    const sim = simulate(world,{orders});
    return {orders,t,sim,changed:_test.plansOf(world,sim,asset)[0]};
  }
  return {asset,original,plan,recall};
}

test('a recall on the takeoff roll or during climb preserves the original departure to the turn', () => {
  for (const id of ['MQ9-1','RQ170-1','RQ180-1']) {
    const {asset,original,plan,recall} = launch(id);
    for (const delta of [61,121,241,301]) {
      const {t,sim,changed,orders} = recall(delta);
      const at = u=>flightAt(world,sim,asset,u);
      const {out,home} = changed;
      assert.ok(out.join>t && out.join===home.leave && out.lift===plan.out.lift);
      assert.equal(home.down,changed.sortie.on);
      assert.equal(home.down,sim.runwaySlots.find(slot=>slot.callsign===asset.name && slot.booked>t).at);
      for (let u=plan.sortie.off;u<t;u+=5) {
        const a=at(u), b=flightAt(world,original,asset,u);
        assert.equal(a.phase,b.phase);
        assert.ok(km(a,b)<.00001 && Math.abs(a.alt-b.alt)<.00001);
      }
      assert.equal(at(out.lift+1).phase,'climb');
      assert.equal(at(out.join).phase,'descent');
      for (let u=Math.ceil(out.lift);u<home.down;u++) {
        const from=at(u), to=at(u+1);
        assert.ok(km(from,to)<=asset.speed_kmh/3600*(FLIGHT.fastest+.01));
        assert.ok(Math.abs(from.alt-to.alt)<.025);
      }
      assert.equal(at(home.down).phase,'rollout');
      assert.equal(aircraftAt(sim,id,home.down).airborne,false);
      const replay = simulate(world,{orders:structuredClone(orders)});
      assert.deepEqual(flightAt(world,replay,asset,out.join+5),at(out.join+5));
    }
  }
});

test('only an early cancellation can still brake for the first runway exit', () => {
  const {asset,recall}=launch('MQ9-1');
  const early=recall(FLIGHT.abortBefore),late=recall(FLIGHT.abortBefore+.1);
  assert.ok(early.changed.out.abandoned);
  assert.equal(early.changed.home,null);
  const t = early.t + 90, at = aircraftAt(early.sim, asset.id, t);
  assert.equal(flightAt(world, early.sim, asset, t).phase, 'taxi-in');
  const reason = taskingBlock(early.sim, asset, at, t);
  assert.match(reason, /Takeoff cancelled/);
  assert.equal(taskingOptions(world, early.sim, asset, early.sim.pirs[0], t)[0].blocked, reason);
  const retry = {id: 'ORD-003', t, asset: asset.id, pir: 'PIR-1', profile: 'close', runway: true};
  const retried = simulate(world, {orders: [...early.orders, retry]});
  assert.deepEqual(retried.rejected, [{order: retry.id, why: reason}]);
  assert.equal(flightAt(world, retried, asset, t - 1).phase, 'taxi-in');
  assert.ok(late.changed.home);
  assert.equal(flightAt(world,late.sim,asset,late.changed.out.lift+1).ground,false);
  const saved=simulate(world,{v:1,redWatch:1,orders:late.orders});
  assert.ok(_test.plansOf(world,saved,asset)[0].out.abandoned);
});

test('a return just beyond climb turns from the incoming heading and leaves time for final', () => {
  for(const id of ['MQ9-3','RQ170-1']) {
    const {asset,recall}=launch(id);
    const {sim,changed}=recall(841);
    const {out,home}=changed;
    assert.ok(out.join<=home.leave);
    const at=t=>flightAt(world,sim,asset,t);
    for(let t=home.leave-3;t<home.down;t++) {
      const a=at(t),b=at(t+1);
      const turn=Math.abs((a.heading-b.heading+540)%360-180);
      assert.ok(turn<12, id+' turned '+turn+' degrees in one second');
      assert.ok(km(a,b)<=asset.speed_kmh/3600*(FLIGHT.fastest+.01));
      assert.ok(Math.abs(a.alt-b.alt)<.025);
    }
  }
});

test('switching PIR during climb preserves the original view and turns onto the new assignment', () => {
  const asset=world.assets.find(a=>a.id==='MQ9-1');
  const first={asset:asset.id,id:'ORD-001',t:0,pir:'PIR-3',profile:'close',runway:true};
  const original=simulate(world,{orders:[first]});
  const before=t=>flightAt(world,original,asset,t);
  for (const when of [174.125,240,450]) {
    const next={...first,id:'ORD-002',t:when,pir:'PIR-1'};
    const sim=simulate(world,{orders:[first,next]});
    const at=t=>flightAt(world,sim,asset,t);
    const {out}=_test.plansOf(world,sim,asset)[0];
    assert.ok(out.branch.turn>=when && out.branch.turn>=out.lift+FLIGHT.initialClimb);
    for (let t=out.from;t<when;t+=2) {
      assert.ok(km(before(t),at(t))<.00001);
      assert.ok(Math.abs(before(t).alt-at(t).alt)<.00001);
    }
    for(let t=Math.floor(out.branch.turn);t<=out.join;t++){
      const a=at(t),b=at(t+1);
      assert.ok(km(a,b)<asset.speed_kmh/3600*(FLIGHT.fastest+.01));
      assert.ok(Math.abs(a.alt-b.alt)<.025);
    }
    assert.equal(aircraftAt(sim,asset.id,out.join).pir,next.pir);
  }
});

test('a follow-up recall retains a takeoff which has already changed assignments', () => {
  const asset=world.assets.find(a=>a.id==='MQ9-1');
  const first={asset:asset.id,id:'ORD-001',t:0,pir:'PIR-3',profile:'close',runway:true};
  const next={...first,id:'ORD-002',t:174,pir:'PIR-1'};
  const prior=simulate(world,{orders:[first,next]});
  for(const t of [241,281,381,480]) {
    const recall={id:'ORD-003',asset:asset.id,t,rtb:true,runway:true};
    const sim=simulate(world,{orders:[first,next,recall]});
    const at=u=>flightAt(world,sim,asset,u);
    for(let u=60;u<Math.min(249,t);u+=2) {
      const expected=flightAt(world,prior,asset,u);
      assert.ok(km(expected,at(u))<.00001 && Math.abs(expected.alt-at(u).alt)<.00001);
    }
    const {home}=_test.plansOf(world,sim,asset)[0];
    assert.ok(km(at(home.leave-.01),at(home.leave+.01))<.004);
    assert.equal(at(home.down).phase,'rollout');
  }
});

test('tasking closes when the next order tick is the booked touchdown', () => {
  const game = newGame(), id = 'MQ9-1', asset = world.assets.find(a => a.id === id);
  assert.ok(game.order(id, 'PIR-1', 'close', 600).ok);
  game.recall(id, 1800);
  const sim = game.sim, p = sim.pirs.find(p => p.id === 'PIR-1');
  const down = sim.events.find(e => e.asset === id && e.kind === 'landed').t;
  const preview = t => taskingOptions(world, sim, asset, p, t)[0];
  assert.equal(preview(down - 60).blocked, null);
  const last = preview(down - .5);
  assert.match(last.blocked, /Landing/);
  assert.deepEqual(game.order(id, p.id, 'close', down - .5), {ok: false, why: last.blocked});
  assert.equal(game.sim, sim);
  assert.ok(game.order(id, p.id, 'close', down - 60).ok);
});

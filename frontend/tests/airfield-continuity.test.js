import test from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {simulate} from '../src/game.js';
import {km} from '../src/geo.js';
import {_test} from '../src/blue-flight.js';
import {bookInvestigation} from '../src/blue-traffic.js';
import {sightOf} from '../src/blue-sight.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {gazeOf, solid, LIMITS} from '../src/sensor-horizon.js';

const asset = id => world.assets.find(a => a.id === id);
const camera = (sim, source, t) => sightOf(world, sim, source, t, {airfield:true, feed:'airfield'});
const turn = (a, b) => Math.abs((b.free.yaw - a.free.yaw + 540) % 360 - 180);

test('Andersen rollout joins the taxi turn without swinging the nose camera in one frame', () => {
  const source = asset('RQ4-1');
  const sim = simulate(world, {orders:[{id:'recall', asset:source.id, t:3000, rtb:true}]});
  const [{home}] = _test.plansOf(world, sim, source);
  const exit = home.down + home.stopTime;
  const [a,b] = [-.001,.001].map(dt => camera(sim, source, exit + dt));
  assert.equal(a.flight.phase, 'rollout');
  assert.equal(b.flight.phase, 'taxi-in');
  assert.ok(turn(a,b) < .1, 'yaw changed by ' + turn(a,b) + ' degrees in 2 ms');
  assert.ok(km(a.free,b.free) * 1000 < .04);
});

test('the stationary Basa camera tracks smoothly when two visitors exchange distance order', () => {
  const sim = simulate(world), source = asset('MQ9-1');
  const response = bookInvestigation(world, sim, 'BASA', 0, 'A', 1200);
  const [a,b] = [34.578,34.580].map(t => camera(sim, source, t));
  const nearest = sight => sight.view.traffic.slice().sort((u,v) => km(u,sight.free) - km(v,sight.free))[0].id;
  assert.equal(nearest(a), 'VISIT-BASA-0');
  assert.equal(nearest(b), response.id);
  assert.ok(turn(a,b) < .1, 'yaw changed by ' + turn(a,b) + ' degrees in 2 ms');
});

test('a visitor parking and setting out again cannot snap the idle camera or its zoom', () => {
  const sim = simulate(world), source = asset('MQ9-1');
  for (const [t,from,to] of [[558.5,'taxi-in','parked'], [808.5,'parked','taxi']]) {
    const [a,b] = [t,t+.25].map(time => camera(sim, source, time));
    assert.deepEqual([a,b].map(s => s.view.traffic.find(v => v.id === 'VISIT-BASA-1').phase), [from,to]);
    assert.ok(turn(a,b) < 2, 'camera jumped ' + turn(a,b) + ' degrees at ' + t);
    assert.ok(Math.abs(a.free.fov - b.free.fov) < 1);
  }
});

// Project a point inside the fuselage with the same angular bounds as
// the free camera. A smooth pan can still leave both jets outside the lens.
function framed(sight, aircraft) {
  const frame = frameFor(world, sight.view.at);
  const g = gazeOf(frame, sight.free, 1920 / 1200);
  const p = solid(toLocal(frame, aircraft), aircraft.alt * 1000 + 1.6).sub(g.eye);
  const depth = p.dot(g.fwd);
  return Math.abs(p.dot(g.right)) <= depth * g.tanX && Math.abs(p.dot(g.top)) <= depth * g.tanY;
}

// The camera can see a jet leaving the runway and another aircraft
// accelerating into view on the other side of the holding bay.
for (const [base,id,call,centre] of [
  ['BASA','MQ9-1',180,1630.5], ['BAUTISTA','MQ9-3',310,1812.5], ['ANDERSEN','RQ180-1',558,2002.25],
  ['BASA','MQ9-1',830,992.5], ['BAUTISTA','MQ9-3',830,935],
  ['BASA','RQ170-1',350,1628],
]) {
  test(base+' holds one pan direction across opposing bearings at '+centre, () => {
    const sim = simulate(world), source = asset(id);
    const response = bookInvestigation(world, sim, base, call, 'A0', 1200);
    const at = t => camera(sim, source, t);
    const mid = at(centre);
    assert.ok(mid.view.traffic.some(v => v.id === response.id));
    assert.ok(mid.view.traffic.some(v => v.id.startsWith('VISIT-')));
    let previous = at(centre-8);
    for (let i=-159; i<=160; i++) {
      const current = at(centre+i/20);
      assert.ok(turn(previous,current) < 2.5,'abrupt pan at '+(centre+i/20));
      previous = current;
    }
    assert.deepEqual(at(centre).free,mid.free);
  });
}

for (const [base,id] of [['BASA','MQ9-1'], ['BAUTISTA','MQ9-3'], ['ANDERSEN','RQ180-1']]) {
  test(base + ' camera hands off overlapping visitors and replays without camera history', () => {
    const sim = simulate(world), source = asset(id);
    const response = bookInvestigation(world, sim, base, 0, 'A', 1200);
    const at = t => camera(sim, source, t);
    const first = at(35);
    assert.ok(first.view.traffic.some(a => a.id === response.id));
    assert.ok(first.view.traffic.some(a => a.id === 'VISIT-' + base + '-0'));
    const lead = 'VISIT-' + base + '-0';
    const {roll,lift} = first.view.traffic.find(v => v.id === lead).movement;
    const solo = simulate(world);
    for (const t of [roll, lift - 2, lift]) {
      const a = at(t).free, b = camera(solo, source, t).free;
      for (const key of ['yaw','pitch','fov']) assert.ok(Math.abs(a[key] - b[key]) < 1e-8, key);
    }
    let before = at(0);
    for (let t = .25; t <= 220; t += .25) {
      const now = at(t);
      assert.ok(turn(before, now) < 10, 'abrupt pan at ' + t);
      assert.ok(Math.abs(before.free.fov - now.free.fov) < 4, 'abrupt zoom at ' + t);
      const visible = key => framed(now, now.view.traffic.find(a => a.id === key));
      if (t <= lift + 1) assert.ok(visible(lead), 'lost departing jet at ' + t);
      else if (t < lift + 11) {
        assert.ok(visible(lead) || visible(response.id) || now.free.fov >= LIMITS.wide - .01,
          'zoomed between jets at ' + t);
      } else if (t <= response.lift) assert.ok(visible(response.id), 'lost response at ' + t);
      before = now;
    }
    assert.ok(!before.view.traffic.some(a => a.id === 'VISIT-' + base + '-0'));
    assert.deepEqual(at(35).free, first.free);
    const gaze = {yaw:133, pitch:2, fov:19};
    const {yaw,pitch,fov} = sightOf(world, sim, source, 35, {airfield:true, feed:'airfield', gaze}).free;
    assert.deepEqual({yaw,pitch,fov}, gaze);
  });
}

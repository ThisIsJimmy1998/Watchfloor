import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame, world} from './helpers.js';
import {exposureOf} from '../src/sensor-aim.js';
import {feedAccess} from '../src/feed-access.js';
import {sightOf} from '../src/blue-sight.js';
import {targetsFor} from '../src/game.js';
import {countriesInView, countryPlaces} from '../src/country-places.js';

test('an expired, co-located PIR cannot steal an aircraft cue or a steered exposure', () => {
  const game = newGame(), source = world.assets.find(a => a.id === 'MQ4C-1'), t = 9630;
  game.order(source.id, 'PIR-3', 'close', 0);
  const sim = game.sim, active = sim.pirs.find(p => p.id === 'PIR-3');
  sim.pirs.unshift({...active, id: 'old', baseDeadline: t, changes: []});
  assert.ok(targetsFor(world, sim, source, t).some(x => x.pir.id === 'old'));
  const access = feedAccess(world, sim, source, t, 'old');
  assert.equal(access.pir, active.id);
  const sight = sightOf(world, sim, source, t, {selected: 'old', feed: access.state, mode: access.mode});
  assert.equal(sight.chosen.pir.id, active.id);
  assert.ok(sight.targets.every(x => x.pir.deadline > t));
});

test('a radar-only launch remains a non-recordable airfield view through the local climb', () => {
  const game = newGame(), source = world.assets.find(a => a.id === 'RQ180-1');
  game.order(source.id, 'PIR-3', 'close', 0);
  for (const t of [0, 180, 250]) {
    const access = feedAccess(world, game.sim, source, t);
    assert.equal(access.state, 'airfield');
    const sight = sightOf(world, game.sim, source, t, {airfield: true, feed: access.state});
    assert.equal(sight.airfield, true);
    assert.equal(sight.chosen, null);
    assert.equal(sight.targets.length, 0);
    assert.ok(sight.free);
  }
});

test('the automatic ramp view widens before returning to the nose for taxi', () => {
  for (const id of ['MQ9-1', 'MQ9-2', 'MQ9-3', 'RQ170-1', 'RQ180-1']) {
    const game = newGame(), source = world.assets.find(a => a.id === id);
    game.order(id, 'PIR-3', 'close', 0);
    const at = (t, gaze) => sightOf(world, game.sim, source, t, {airfield: true, feed: 'airfield', gaze});
    const release = at(0).flight.movement.release;
    let previous = at(release - 18).free;
    for (let i = 1; i <= 180; i++) {
      const next = at(release - 18 + i / 10).free;
      const turn = Math.abs((next.yaw - previous.yaw + 540) % 360 - 180);
      assert.ok(turn < 2.2, id + ' jumped by ' + turn + '°');
      assert.ok(Math.abs(previous.fov - next.fov) < 1);
      previous = next;
    }
    const manual = {yaw: 133, pitch: 2, fov: 19};
    for (const t of [release - 3, release, release + 1]) {
      const {yaw, pitch, fov} = at(t, manual).free;
      assert.deepEqual({yaw, pitch, fov}, manual);
    }
  }
});

test('Basa climb keeps a light waterfront until a close look can resolve it', () => {
  const source = world.assets.find(a => a.id === 'RQ170-1'), game = newGame();
  game.order(source.id, 'PIR-3', 'close', 0);
  const view = (t, gaze) => sightOf(world, game.sim, source, t, {
    airfield: true, feed: 'airfield', size: {width: 1030, height: 650}, gaze
  }).view;
  const town = v => v.scenes.find(x => x.pir.country === 'OLONGAPO')?.pir;
  for (let t=0; t<247; t+=3) assert.ok(town(view(t))?.distant, 'climb at ' + t);
  const wide = view(218), zoomed = view(218, {...wide.free, fov: 5});
  const original = countryPlaces(world).find(p => p.country === 'OLONGAPO');
  assert.equal(town(zoomed), original);
  assert.equal(town(wide).id, original.id);
  assert.deepEqual(wide.scenes.filter(x => x.pir.id !== original.id).map(x => x.pir.id),
    zoomed.scenes.filter(x => x.pir.id !== original.id).map(x => x.pir.id));
  assert.equal(original.distant, undefined);
  for (const v of [{orbital:true}, {mode:'SAR'}, {mode:'EO'}, {free:{...original,alt:3000}}]) {
    assert.ok(countriesInView(world, {at:original,extent:1000,...v}).includes(original));
  }
});

test('a live SAR pan stops at its reach and the exposure uses the displayed offset', () => {
  const game = newGame(), source = world.assets.find(a => a.id === 'MQ9-1');
  game.order(source.id, 'PIR-3', 'close', 0);
  const t = 10780, size = {width: 1280, height: 720};
  const at = x => sightOf(world, game.sim, source, t, {feed:'range', selected:'PIR-3',
    mode:'SAR', pan:{x,z:0}, size});
  const far = at(-2400);
  assert.ok(far.steer.x > -2400 && far.steer.x < 0);
  assert.ok(far.look.slantKm <= 80 && far.look.slantKm > 79.99);
  const shot = exposureOf(world, game.sim, source, t, far, size, () => 1);
  assert.deepEqual(shot.offset, far.steer);
  assert.deepEqual(shot.view.at, far.at);
  const near = at(2400);
  assert.equal(near.steer.x, 2400);
  assert.ok(near.look.slantKm < far.look.slantKm);
});

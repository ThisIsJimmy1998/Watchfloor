import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {aliasFor, rangeFor, visibilityAt} from '../src/visibility.js';

const piece = (id, side, kind, lon) => ({id, side, kind, ...(kind==='drone'||kind==='aircraft'?{roster:flightRoster[id==='blue-b'?1:0]}:{}), route: [{t: 0, lat: 0, lon}]});
const ship = (id, lon) => piece(id, 'red', 'ship', lon);
const drone = piece('blue-a', 'blue', 'aircraft', 0);

test('only Blue game circles reveal Red pieces with routes', () => {
  const neutral = piece('other', 'neutral', 'aircraft', 10);
  const blueShip = piece('boat', 'blue', 'ship', 10);
  const world = {assets: [neutral, blueShip, drone, ship('far', 10), ship('near', 0), {...ship('empty', 0), route: []}]};
  assert.equal(rangeFor(neutral), 0);
  assert.equal(rangeFor(blueShip), 0);
  assert.deepEqual(visibilityAt(world, 0), new Map([['near', {
    collector: drone.id, quality: 1, distanceKm: 0, alias: 'Contact 02'
  }]]));
  assert.equal(aliasFor(world, 'far'), 'Contact 01');
  assert.equal(aliasFor(world, 'missing'), 'Unknown contact');
  assert.equal(visibilityAt({}, 0).size, 0);
});

test('seeking, loss and reacquisition depend only on playback time', () => {
  const moving = ship('hidden-name', -5);
  moving.route.push({t: 100, lat: 0, lon: 5});
  const world = {assets: [drone, moving], duration: 100};
  const visible = visibilityAt(world, 50);
  assert.equal(visible.get(moving.id).alias, aliasFor(world, moving.id));
  assert.equal(visibilityAt(world, 100).size, 0);
  assert.equal(visibilityAt(world, 0).size, 0);
  assert.deepEqual(visibilityAt(world, 50), visible);
});

test('satellite circles use the surface point across the date line and ignore altitude', () => {
  const sat = piece('LEGION-4', 'blue', 'satellite', 179);
  sat.route[0].alt = 800;
  const world = {assets: [ship('east', -179), ship('west', 165)], satellites: [sat]};
  const visible = visibilityAt(world, 0);
  assert.deepEqual([...visible.keys()], ['east']);
  const {distanceKm, quality} = visible.get('east');
  assert.ok(Math.abs(distanceKm - 222.39) < 0.01);
  assert.ok(quality > 0 && quality < 1);
  assert.equal(quality, 1 - distanceKm / rangeFor(sat));
});

test('overlaps choose the strongest circle and break ties by collector ID', () => {
  const second = piece('blue-b', 'blue', 'drone', 0);
  const world = {assets: [second, drone, ship('one', 1)]};
  assert.equal(visibilityAt(world, 0).get('one').collector, drone.id);
  world.satellites = [piece('LEGION-4', 'blue', 'satellite', 0)];
  assert.equal(visibilityAt(world, 0).get('one').collector, 'LEGION-4');
});

test('a crowded board keeps the ten strongest contacts with stable aliases', () => {
  const fleet = Array.from({length: 23}, (_, i) => ship('ship-' + i, (22 - i) / 30));
  const world = {assets: [drone, ...fleet]};
  const visible = visibilityAt(world, 0);
  assert.equal(visible.size, 10);
  assert.equal(visible.has('ship-0'), false);
  assert.equal(visible.get('ship-22').alias, 'Contact 23');
  assert.equal(new Set([...visible.values()].map(v => v.alias)).size, 10);
});

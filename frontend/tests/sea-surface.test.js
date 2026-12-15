import test from 'node:test';
import assert from 'node:assert/strict';
import {Group, Vector3} from 'three';
import {sea, tideAt} from '../src/sea-surface.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {ship} from '../src/target-models.js';

const place = {lat: 15, lon: 112};
const weather = {seed: 42, wind: {x: 8, z: 6, speed: 10, baseSpeed: 10},
  sun: {x: -.8, y: .6, z: 0}, rain: 0, cover: .1, flash: 0, daylight: 1};
const look = {mode: 'EO', elevation: 45, azimuth: 90};

test('local mixed tides have two unequal highs and remain within the shore datum', () => {
  const levels = Array.from({length: 145}, (_, i) => tideAt(place, weather.seed, i * 600));
  const peaks = levels.filter((h, i) => h > levels[i - 1] && h > levels[i + 1]);
  assert.equal(peaks.length, 2);
  assert.ok(Math.abs(peaks[0] - peaks[1]) > .01);
  assert.ok(Math.min(...levels) > 0 && Math.max(...levels) < 1);
  assert.notEqual(levels[0], tideAt(place, 93, 0));
  assert.notEqual(levels[0], tideAt({lat: 20, lon: 109}, 42, 0));
});

test('swell, chop and tide replay exactly after a seek and sensor change', () => {
  const scn = buildTargetScene({...place, key: 'SAG', variant: 'benign', extent_m: 5200});
  const ocean = scn.group.getObjectByName('sea'), u = ocean.material.uniforms;
  const state = () => [ocean.position.y, ...u.travel.value.toArray(), ...u.waves.value.flatMap(v => v.toArray())];
  scn.animate(46723.25, weather, look);
  const before = state();
  assert.ok(before.every(Number.isFinite));
  assert.ok(Math.abs(u.heading.value.x - .8) < 1e-9);
  assert.ok(Math.abs(u.heading.value.y - .6) < 1e-9);
  for (const [mode, band] of [['SAR', 2], ['IR', 1], ['ISAR', 2], ['EO', 0]]) {
    scn.animate(86210, weather, {...look, mode});
    assert.equal(u.band.value, band);
    assert.notDeepEqual(state(), before);
    scn.animate(46723.25, weather, {...look, mode});
    assert.deepEqual(state(), before);
  }
  scn.animate(46723.25, {...weather, seed: 73}, look);
  assert.notDeepEqual(state().slice(1), before.slice(1));
  scn.dispose();
});

test('gusts change the short sea without discontinuities in the swell or drift', () => {
  const ocean = sea(new Group(), 2200), u = ocean.material.uniforms;
  ocean.updateSea(place, 27001, weather, look);
  const rough = u.windSea.value, travel = u.travel.value.clone(), waves = u.waves.value.map(v => v.clone());
  ocean.updateSea(place, 27001, {...weather, wind: {...weather.wind, speed: 20}}, look);
  assert.ok(u.windSea.value > rough);
  assert.deepEqual(u.travel.value, travel);
  assert.deepEqual(u.waves.value, waves);
  ocean.disposeSea(); ocean.geometry.dispose();
});

test('the tide carries floating hulls, leaving the shoreline and beached boats fixed', () => {
  const g = new Group(), ocean = sea(g, 2200), afloat = ship('fishing', 0, 0, 0), beached = ship('fishing', 70, 30, 0);
  beached.position.y = 1.4;
  g.add(afloat, beached);
  ocean.moor();
  for (const t of [8000, 29600]) {
    ocean.updateSea(place, t, weather, look);
    assert.deepEqual(afloat.getWorldPosition(new Vector3()).toArray(), [0, tideAt(place, weather.seed, t), 0]);
    assert.deepEqual(beached.getWorldPosition(new Vector3()).toArray(), [70, 1.4, 30]);
  }
  assert.equal(ocean.geometry.attributes.heave.getX(Math.floor(ocean.geometry.attributes.position.count / 2)), 0);
  ocean.disposeSea(); ocean.geometry.dispose();
});

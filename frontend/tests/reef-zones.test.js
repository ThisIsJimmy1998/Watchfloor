// The section of a reef and the patch reefs of a lagoon (reef-zones.js), and measured depth laid over a chart.
import test from 'node:test';
import assert from 'node:assert/strict';
import {reefZone, patchReef, drift} from '../src/reef-zones.js';
import {chartOf} from '../src/target-water.js';

const ZONES = {outer: 100, slope: 150, flat: 500, apron: 400, front: 150, crest: .3, back: .9};
const at = d => ({...reefZone(ZONES, 0, 0, d, 15)});

test('a reef falls from the open sea to its crest, lies awash, and steps down over sand to the lagoon', () => {
  assert.ok(at(-400).depth > 80 && at(-400).reef === 0, 'open sea outside');
  assert.ok(at(-100).depth < .35 && at(0).depth < 1 && at(499).depth < 1, 'the crest and the flat are awash');
  const seaward = [-260, -220, -180, -140, -100].map(d => at(d).depth), inward = [510, 650, 800, 950, 1100].map(d => at(d).depth);
  assert.ok(seaward.every((d, i) => !i || d < seaward[i - 1]), 'the fore-reef rises to the crest');
  assert.ok(inward.every((d, i) => !i || d > inward[i - 1]) && Math.abs(inward.at(-1) - 15) < .01, 'the apron deepens to the lagoon floor');
  assert.equal(at(300).inner, 0); assert.ok(at(700).inner > .1 && at(700).inner < 1); assert.equal(at(1200).inner, 1);
  for (let d = -300; d < 1300; d++) assert.ok(Math.abs(Math.log(at(d + 1).depth / at(d).depth)) < .5, `no cliff at ${d}`);
});

test('patch reefs stand apart in a lagoon, below the surface, and lie the same every time', () => {
  let high = 0, open = 0, n = 0;
  for (let x = 0; x < 9000; x += 37) for (let z = 0; z < 9000; z += 41) {
    const d = patchReef(x, z); n++;
    assert.ok(d > .8);
    if (d < 5) high++; else if (d > 12) open++;
  }
  assert.ok(high / n > .01 && high / n < .2, `${(100 * high / n).toFixed(1)}% of the floor carries coral`);
  assert.ok(open / n > .6, 'and most of it is open');
  assert.equal(patchReef(1234, -987), patchReef(1234, -987));
  for (let i = 0; i < 200; i++) { const v = drift(i * 91.7, i * -33.1, 250, 3); assert.ok(v >= 0 && v <= 1); }
});

test('measured depth goes over the drawn reef where the survey has it, and nowhere else', () => {
  const wind = {from: 50, speed: 7}, swell = {from: 60, height: 1.3, length: 120}, shoals = [{x: 0, z: 0, rx: 500, rz: 500, depth: 4, reef: true}];
  const drawn = chartOf({shoals: structuredClone(shoals)}, 1400, wind, swell), sounded = chartOf({shoals, soundings: [{at: x => x > 100 ? 22 : NaN}]}, 1400, wind, swell);
  assert.ok(Math.abs(sounded.at(250, 0).depth - 22) < .1);
  assert.equal(sounded.at(-200, 0).depth, drawn.at(-200, 0).depth);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AIRFRAMES, STANDS, WING_DELAY, apronAt, sortiePose} from '../src/sorties.js';
import {sortieAttitude} from '../src/sortie-attitude.js';

const {flying} = JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json', import.meta.url)));
const level = {pitch: 0, bank: 0, gear: 1};
const rad = Math.PI / 180;

for (const [variant, wing, name] of [['true', 0, 'lead'], ['true', 1, 'wingman'], ['different', 0, 'UAV']]) {
  const sortie = flying.find(f => f.seed === 3 && f.variant === variant).sorties[0];
  const slot = sortie.slots[wing], spot = STANDS[slot], air = AIRFRAMES[sortie.slots.length];
  const lift = sortie.off + air.unstick / air.push + wing * WING_DELAY;
  const touch = sortie.on + wing * WING_DELAY, jet = variant === 'true';
  const pose = t => sortiePose(sortie, wing, t, spot);
  const at = t => {
    const a = apronAt([sortie], t, STANDS)[slot];
    return sortieAttitude(a, spot, a.sortie == null ? undefined : sortie, t);
  };

  test('Fiery Cross '+name+' rotates and flares on its own runway schedule', () => {
    assert.deepEqual(at(sortie.taxi - 1), level);
    assert.deepEqual(at(lift - 5), level);
    const rotation = (jet ? 8 : 6) * rad;
    assert.ok(at(lift - 2).pitch > 0 && at(lift - 2).pitch < rotation);
    assert.deepEqual(at(lift), {pitch: rotation, gear: 1, bank: 0});
    assert.ok(at(touch - 15).pitch < 0);
    assert.ok(at(touch - 2).pitch > 0);
    assert.deepEqual(at(touch), {pitch: rotation / 2, gear: 1, bank: 0});
    assert.ok(at(touch + 2).pitch > 0 && at(touch + 2).pitch < rotation / 2);
    assert.deepEqual(at(touch + 4), level);
    for (const t of [lift, touch]) assert.ok(Math.abs(at(t - .001).pitch - at(t + .001).pitch) < 1e-6);
  });

  test('Fiery Cross '+name+' retracts and extends the gear continuously and rewinds', () => {
    for (const direction of [1, -1]) {
      const start = direction === 1 ? lift : touch;
      let last = 1, partial = 0;
      for (let i = 0; i <= 1200; i++) {
        const t = start + direction * i / 10, {gear, bank} = at(t), {y} = pose(t);
        assert.ok(gear <= last && last - gear < .1 && gear >= 0);
        if (gear > 0 && gear < 1) partial++;
        if (y <= (direction === 1 ? 3 : 150)) assert.equal(gear, 1);
        if (y < 20) assert.equal(bank, 0);
        last = gear;
      }
      assert.ok(partial > 10);
      assert.equal(last, 0);
    }
    const times = [lift - 1, lift + 17, lift + 71, touch - 83, touch - 3, touch + 5];
    const expected = times.map(at);
    assert.deepEqual(times.reverse().map(at).reverse(), expected);
  });

  test('Fiery Cross '+name+' banks toward the scheduled turn including across north or the heading seam', () => {
    let turns = 0, seams = 0;
    for (let t = lift + 5; t < touch - 5; t += 1) {
      const a = pose(t), {bank, pitch} = at(t);
      assert.ok(Math.abs(bank) <= (jet ? 35 : 25) * rad);
      assert.ok(Math.abs(pitch) <= (jet ? 13 : 8) * rad);
      if (a.y < 100) continue;
      const delta = pose(t + 4).heading - pose(t - 4).heading;
      const angle = Math.atan2(Math.sin(delta * rad), Math.cos(delta * rad));
      if (Math.abs(angle) < .1 || Math.abs(angle) > 1.5) continue;
      assert.equal(Math.sign(bank), Math.sign(angle));
      turns++;
      if (Math.abs(delta) > 180) seams++;
    }
    assert.ok(turns > 10 && seams > 0);
  });
}

test('the tight reversal onto final rolls in and out without snapping the wings', () => {
  const sortie = flying.find(f => f.seed === 11 && f.variant === 'true').sorties[9];
  const slot = sortie.slots[0], spot = STANDS[slot];
  let previous = 0, most = 0;            // (to the right: the final is flown toward the south-west, down the real runway)
  for (let i = 0; i <= 200; i++) {
    const t = 68498 + i / 10;
    const a = apronAt([sortie], t, STANDS)[slot];
    const {bank} = sortieAttitude(a, spot, sortie, t);
    assert.ok(Math.abs(bank - previous) < 6 * rad);
    most = Math.max(most, bank);
    previous = bank;
  }
  assert.equal(most, 35 * rad);
  assert.equal(previous, 0);
});

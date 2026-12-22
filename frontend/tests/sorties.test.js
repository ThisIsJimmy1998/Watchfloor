// Sorties from Fiery Cross: the flying programme the exercise gives an apron of real aircraft (watchfloor/tracks.py
// make_sorties) turned into where each aircraft is at a time (sorties.js), and the scene that shows it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIELD, STANDS, WING_DELAY, AIRFRAMES, sortiePose, apronAt, onApron} from '../src/sorties.js';
import {AIRFIELD} from '../src/scenes-reef.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {TARGETS} from '../src/target-data.js';
import {world} from './helpers.js';

const reference = JSON.parse(readFileSync(new URL('./fixtures/tracks-reference.json', import.meta.url), 'utf8'));
const close = (a, b, tolerance, what) => assert.ok(Math.abs(a - b) <= tolerance, `${what || ''}: ${a} is not within ${tolerance} of ${b}`);
const programme = (seed, variant) => reference.flying.find(f => f.seed === seed && f.variant === variant);
// a requirement at Fiery Cross as an exercise would carry it, for building its scene
const pirOf = (variant, sorties) => ({id: 'PIR-T', key: 'FIGHTERS', variant, lat: 9.548, lon: 112.888, extent_m: 2400, deceivable: false, sorties});
const live = {...world, meta: {...world.meta, moving_targets: true}};

test('the airfield the sorties fly from is the one the scene draws', () => {
  for (const key of ['runway', 'taxiway', 'west', 'east', 'bearing']) assert.equal(FIELD[key], AIRFIELD[key], key);
  assert.equal(STANDS.length, reference.apron);
  const scene = buildTargetScene(pirOf('true', programme(3, 'true').sorties), false, {world: live});
  assert.deepEqual(scene.group.userData.stands, STANDS, 'the stands the scene parks its aircraft on');
  assert.ok(FIELD.west < FIELD.lineUp && FIELD.lineUp < FIELD.touchdown && FIELD.touchdown < FIELD.turnOff && FIELD.turnOff < FIELD.east);
});

test('the apron holds what the exercise says is not away, and the count never leaves the worksheet\'s band', () => {
  const band = TARGETS.FIGHTERS.observables.find(o => o.id === 'count');
  assert.equal(band.options[band.truth.true], 'Five to eight'); assert.equal(band.truth.true, band.truth.different);
  for (const f of reference.flying) {
    if (f.variant === 'benign') { assert.deepEqual(f.sorties, [], 'decoys do not fly'); continue; }
    const ship = f.variant === 'true' ? 2 : 1;
    assert.ok(f.sorties.length >= 3);
    for (const [t, away] of f.away) assert.equal(onApron(f.sorties, t, STANDS), reference.apron - away, `seed ${f.seed} ${f.variant} at ${t}`);
    // every minute of the watch: one sortie's aircraft off the apron at most, and a second of a pair never far behind the first
    for (let t = 0; t <= 86400; t += 60) {
      const n = onApron(f.sorties, t, STANDS);
      assert.ok(n >= reference.apron - ship && n <= reference.apron && n >= 5, `${n} on the apron at ${t}`);
    }
    assert.ok(f.away.some(([, n]) => n === ship) && f.away.some(([, n]) => n === 0), 'sometimes away and sometimes all at home');
  }
});

test('an aircraft leaves its stand, taxies, rolls, flies its patrol, lands and comes back to the same stand, without a jump', () => {
  for (const [seed, variant] of [[3, 'true'], [11, 'true'], [3, 'different']]) {
    const sorties = programme(seed, variant).sorties, sortie = sorties.find(s => s.taxi > 0), wings = sortie.slots.length, air = AIRFRAMES[wings];
    for (let wing = 0; wing < wings; wing++) {
      const spot = STANDS[sortie.slots[wing]], phases = [];
      let last = null, top = 0, far = 0;
      for (let t = sortie.taxi - 30; t <= sortie.in + WING_DELAY + 30; t += 1) {
        const p = sortiePose(sortie, wing, t, spot);
        if (phases.at(-1) !== p.phase) phases.push(p.phase);
        assert.ok(p.y >= 0 && p.y <= sortie.alt_m + 1e-6);
        if (last) {
          const step = Math.hypot(p.u - last.u, p.v - last.v);
          // nothing on the ground outruns its landing speed, and nothing in the air its patrol speed by much (the second closes up on the first)
          assert.ok(step <= (p.y > 0 || last.y > 0 ? sortie.kn * .5144 * 1.45 : air.unstick + 4), `${variant} wing ${wing} moved ${step.toFixed(1)} m in a second at ${t} (${p.phase})`);
          assert.ok(Math.abs(p.y - last.y) <= 45, `climbed or fell ${Math.abs(p.y - last.y).toFixed(1)} m in a second`);
        }
        if (p.phase === 'taxi' || p.phase === 'taxi-in') assert.ok(Math.abs(p.v) <= FIELD.runway + 1 && p.u >= FIELD.west - 1 && p.u <= FIELD.east + 1, 'taxiing on the airfield');
        if (p.phase === 'roll' || p.phase === 'landing') { close(p.v, FIELD.runway, 1e-9, 'on the centreline'); assert.ok(p.u >= FIELD.west && p.u <= FIELD.east, `on the runway at ${p.u.toFixed(0)}`); }
        top = Math.max(top, p.y); far = Math.max(far, Math.hypot(p.u, p.v));
        last = p;
      }
      assert.deepEqual(phases, ['parked', 'taxi', 'roll', 'air', 'landing', 'taxi-in', 'parked']);
      assert.deepEqual([last.u, last.v, last.y, last.heading], [spot[0], spot[1], 0, null], 'back on its own stand as it was parked');
      close(top, sortie.alt_m, 1, 'it reaches its patrol height');
      assert.ok(far > sortie.range_km * 1000 * .8 && far < (sortie.range_km + sortie.leg_km) * 1000 + 15000, `its patrol is out by the reef: ${(far / 1000).toFixed(0)} km`);
      // it is in the air from the end of its run to the time the exercise has it land
      assert.equal(sortiePose(sortie, wing, sortie.off + 5 + (wing ? WING_DELAY : 0), spot).phase, 'roll');
      assert.equal(sortiePose(sortie, wing, (sortie.off + sortie.on) / 2, spot).phase, 'air');
      // on the last of its approach it is on a three-degree slope to the touchdown point
      const final = sortiePose(sortie, 0, sortie.on - 15, STANDS[sortie.slots[0]]);
      close(final.y / (FIELD.touchdown - final.u), Math.tan(3 * Math.PI / 180), .004, 'glide slope');
    }
  }
});

test('Fiery Cross pairs queue clear of the runway and each other without shifting either roll', () => {
  for (const {seed, variant, sorties} of reference.flying) {
    if (variant !== 'true') continue;
    for (const sortie of sorties) {
      const [lead, wing] = sortie.slots;
      const at = t => apronAt([sortie], t, STANDS);
      const start = at(sortie.off);
      assert.equal(start[lead].phase, 'roll');
      assert.equal(start[wing].phase, 'taxi');
      assert.ok(start[wing].v < FIELD.runway - 30, 'wingman holds clear of the runway edge');
      assert.equal(at(sortie.off + WING_DELAY - .01)[wing].phase, 'taxi');
      const second = at(sortie.off + WING_DELAY)[wing];
      assert.equal(second.phase, 'roll');
      assert.deepEqual([second.u, second.v], [start[lead].u, FIELD.runway]);

      // Include stationary neighbours as well as the two moving airframes.
      // Sample through both rolls and the transition from braking to taxi.
      for (const [begin, end] of [[sortie.taxi, sortie.off + WING_DELAY + 24], [sortie.on, sortie.in + WING_DELAY]]) {
        for (let t = begin; t <= end; t += .25) {
          const poses = at(t);
          for (const slot of sortie.slots) {
            const a = poses[slot];
            for (const b of poses) {
              if (b.slot === slot) continue;
              if (Math.hypot(a.u - b.u, a.v - b.v, a.y - b.y) < 22)
                assert.fail(`seed ${seed} sortie ${sortie.n} at ${t}: slots ${slot} and ${b.slot} overlap`);
            }
          }
        }
      }
    }
  }
});

test('the scene moves its aircraft with the programme, each with a shadow on the ground when it is in the air', () => {
  const f = programme(3, 'true'), sortie = f.sorties.find(s => s.taxi > 0), scene = buildTargetScene(pirOf('true', f.sorties), false, {world: live});
  const apron = scene.group.getObjectByName('apron'), craft = () => apron.children.filter(o => o.userData.flight !== undefined);
  scene.animate(sortie.taxi - 600);
  assert.equal(craft().length, 8);
  assert.equal(craft().filter(o => o.userData.flight).length, 0, 'all on their stands');
  scene.animate((sortie.off + sortie.on) / 2);
  const up = craft().filter(o => o.userData.flight);
  assert.equal(up.length, 2);
  for (const o of up) { close(o.position.y, sortie.alt_m, 1); assert.ok(Math.hypot(o.position.x, o.position.z) > 10000); }
  scene.animate(sortie.in + 600);
  assert.equal(craft().filter(o => o.userData.flight).length, 0);
  for (const [i, o] of craft().entries()) assert.deepEqual([o.position.x, o.position.y, o.position.z], [STANDS[i][0], 0, STANDS[i][1]]);
  // decoys, and an exercise without tracks, stay where they are
  assert.equal(buildTargetScene(pirOf('benign', []), false, {world: live}).group.userData.stands, undefined);
  assert.equal(buildTargetScene(pirOf('true', f.sorties), false, {world: {...world, meta: {...world.meta, moving_targets: false}}}).group.userData.stands, undefined);
  assert.equal(buildTargetScene(pirOf('true', f.sorties)).group.userData.stands, undefined);
});

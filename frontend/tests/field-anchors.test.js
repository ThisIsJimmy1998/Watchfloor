// Blue's fields stand on their surveyed runways, and the rules do not know it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {SURVEYED, surveyedRunway, drawnBase} from '../src/field-anchors.js';
import {FIELDS, toSite, placeOf, layoutOf, basePlaces} from '../src/blue-bases.js';
import {toLocal} from '../src/world-frame.js';

const world = JSON.parse(readFileSync(new URL('./fixtures/world-42.json', import.meta.url), 'utf8'));
const turn = (a, b) => Math.abs((a - b + 540) % 360 - 180);

for (const [id, survey] of Object.entries(SURVEYED)) test(`${id}: the model's main runway lies on the mapped one`, () => {
  const area = JSON.parse(readFileSync(new URL(`../../watchfloor/web/assets/geo/areas/${survey.area}.json`, import.meta.url), 'utf8'));
  const F = FIELDS[id], rw = F.runways[0], here = drawnBase(id);
  const at = (p, i) => { const l = toLocal(here, {lon: area.origin[0] + p[i] * area.scale, lat: area.origin[1] + p[i + 1] * area.scale}); return [l.x, l.z]; };
  const mapped = area.features.filter(f => f.k === 'runway' && f.g === 'line' && f.name === survey.runway).map(f => [at(f.p, 0), at(f.p, f.p.length - 2)])
    .sort((p, q) => Math.hypot(...p[0]) - Math.hypot(...q[0]))[0];
  const middle = [(mapped[0][0] + mapped[1][0]) / 2, (mapped[0][1] + mapped[1][1]) / 2], ours = toSite(F, [(rw.a + rw.b) / 2, rw.v]);
  assert.ok(Math.hypot(middle[0] - ours[0], middle[1] - ours[1]) < 1, 'the two share a middle');
  const way = Math.atan2(mapped[1][0] - mapped[0][0], mapped[0][1] - mapped[1][1]) * 180 / Math.PI;
  assert.ok(Math.min(turn(way, F.bearing), turn(way + 180, F.bearing)) < .05, `and a line: mapped ${way.toFixed(2)}, drawn ${F.bearing.toFixed(2)}`);
  // the model is no longer than the real pavement, and its paved overruns cover what is left of that
  const length = surveyedRunway(id).length;
  assert.ok(rw.b - rw.a <= length + 1 && rw.b - rw.a + 300 >= length, `model ${rw.b - rw.a} m, mapped ${length.toFixed(0)} m`);
  assert.equal(F.elevation, survey.ground);
});

test('the rules keep their own point, heading and height for each base', () => {
  const was = {ANDERSEN: [66, 188.3], BASA: [208, 3.7], BAUTISTA: [89, 3.3]};
  for (const [id, [bearing, surface]] of Object.entries(was)) {
    const home = {id, ...world.bases[id]}, rules = layoutOf(home, true), drawn = layoutOf(home);
    assert.equal(rules.base, home); assert.equal(rules.field.bearing, bearing); assert.equal(rules.field.surface, surface);
    assert.deepEqual(rules.field.stands, drawn.field.stands, 'one layout: every taxi takes the time it took');
    const place = basePlaces(world).find(p => p.base === id), start = placeOf(drawn.field, home, [0, 0]);
    assert.ok(Math.abs(place.lat - start.lat) < 1e-9 && Math.abs(place.lon - start.lon) < 1e-9, 'the scene stands where its aircraft are placed');
  }
});

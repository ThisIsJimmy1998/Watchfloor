import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {world} from './helpers.js';
import {romblon, withCountries, countriesInView} from '../src/country-places.js';
import {buildTargetScene} from '../src/target-scenes.js';
import {toGeo} from '../src/world-frame.js';
import {landAt} from '../src/region.js';
import {worldSea} from '../src/target-water.js';

const scene = buildTargetScene(romblon, false, {world});
const ground = scene.group.userData.ground;
after(() => scene.dispose());

test('the channel is visible scenery without a mission or observations', () => {
  const view = {at: romblon, free: toGeo(romblon, 0, 730)};
  assert.ok(withCountries(world, view).scenes.some(s => s.pir === romblon));
  assert.ok(!countriesInView(world, {at: {lat: 16, lon: 120}, extent: 12000}).includes(romblon));
  assert.deepEqual(scene.evidence, []);
  assert.deepEqual(scene.hulls, []);
  assert.ok(!world.pirs.some(pir => pir.id === romblon.id));
  for (const land of ground.lands) for (const p of land.points) {
    const q = toGeo(romblon, ...p);
    assert.ok(!landAt(q.lat, q.lon), 'room between the islets and both regional shores');
  }
});

test('a deep pool remains between the bar, forested cape and fringing reef', () => {
  const {lands, chart} = ground;
  assert.equal(lands.length, 3);
  assert.ok(chart.at(0, 0).depth > 35);
  for (const p of [[-376,-365], [260,-425], [60,390]]) {
    const sample = chart.at(...p);
    assert.ok(sample.reef > 0 && sample.depth > 0 && sample.depth < 4, p.join(','));
    assert.equal(ground.heightAt(...p), 0);
  }
  for (const {mesh} of lands) {
    const box = mesh.geometry.boundingBox;
    assert.ok(box.max.y > 65 && box.min.y < -1);
  }
});

test('height samples are on the rendered triangles and the village has a gentle grade behind it', () => {
  for (const {surface} of ground.lands) {
    const g = surface.geometry, positions = g.attributes.position;
    for (let i = 0; i < g.index.count; i += 147) {
      const a = g.index.getX(i), b = g.index.getX(i+1), c = g.index.getX(i+2);
      const sample = f => (positions[f](a) + positions[f](b) + positions[f](c)) / 3;
      const y = sample('getY');
      if (y < 0) continue;
      assert.ok(Math.abs(y - surface.heightAt(sample('getX'), sample('getZ'))) < .001);
    }
  }
  const home = ground.lands[0].surface;
  for (let x = 420; x <= 552; x += 2) for (let z = -795; z <= -595; z += 2) {
    assert.ok(home.normalY(x,z) > .73);
    if (z >= -665 && z <= -600) assert.ok(Math.abs(home.heightAt(x,z) - 3.2) < .005);
  }
});

test('coastal reflection is confined to the chart that owns the height data', () => {
  const {chart} = ground, s = worldSea({});
  const {uniforms: u} = s;
  try {
    assert.equal(chart.bed.image.data[3], 0);
    const idx = Math.floor((-1040 - chart.box[1]) / chart.cell) * chart.cols + Math.floor((310 - chart.box[0]) / chart.cell);
    assert.ok(chart.bed.image.data[idx * 4 + 3] > 100);
    u.wfChart.value = chart.chart;
    s.mesh.onBeforeRender();
    assert.equal(u.wfIsland.value, 1);
    u.wfChart.value = s.open.chart;
    u.wfChartB.value = chart.chart;
    u.wfUseB.value = 1;
    s.mesh.onBeforeRender();
    assert.equal(u.wfIsland.value, 2);
    u.wfUseB.value = 0;
    s.mesh.onBeforeRender();
    assert.equal(u.wfIsland.value, 0);
  } finally {
    s.mesh.geometry.dispose();
    s.mesh.material.dispose();
  }
});

test('palms and wooded slopes have detailed crowns with finite, reusable placements', () => {
  let palms = 0, trees = 0;
  scene.group.traverse(m => {
    if (!m.isInstancedMesh) return;
    if (m.name === 'woodland') trees += m.count;
    if (m.name === 'coconut palms') palms += m.count;
    assert.ok(m.instanceMatrix.array.every(Number.isFinite));
  });
  assert.ok(palms > 700 && trees > 20000);
  for (const t of [0, 101, 54000, 101]) scene.animate(t);
});

test('tied boats follow the water at their own berths, exactly repeatable after rewinding', () => {
  const boats = scene.group.children.filter(o => o.name === 'banca');
  assert.ok(boats.length >= 5);
  for (const boat of boats) {
    const {x,z} = boat.position;
    for (const s of [-3.6,0,3.6]) {
      const px = x + s * Math.cos(boat.rotation.y), pz = z - s * Math.sin(boat.rotation.y);
      assert.ok(ground.chart.at(px,pz).depth > .5);
    }
    assert.ok(boat.geometry.attributes.position.count > 10000);
    assert.ok(boat.geometry.attributes.normal.array.every(Number.isFinite));
  }
  const sample = t => {
    scene.animate(t);
    return boats.map(b => [b.position.y,b.rotation.x,b.rotation.z]);
  };
  const before = sample(1852.45);
  assert.notDeepEqual(sample(2987), before);
  assert.deepEqual(sample(1852.45), before);
});

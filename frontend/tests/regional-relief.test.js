import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {elevations, reliefSurface, shoreInset} from '../src/regional-relief.js';
import {terrainCeilings} from '../src/region-maps.js';
import {coastField} from '../src/world-ground.js';
import {frameFor, toLocal} from '../src/world-frame.js';
import {buildDistrict, DISTRICT} from '../src/city-build.js';

const world = {meta: {}, pirs: [], bases: []};
const location = {lat: 14.835, lon: 120.28};
const frame = frameFor(world, location);
const at = toLocal(frame, location);
const cx = Math.round(at.x / 12000) * 12000, cz = Math.round(at.z / 12000) * 12000;
const chart = coastField(frame, cx, cz);
chart.relief = elevations(frame, chart);

test('the skyline search cannot skip a summit, even across a region cell corner or map edge', () => {
  const n = 23, data = new Uint8Array(n*n*4).fill(255);
  for (let i=0; i<n*n; i++) data[4*i] = ((i*127) ^ (i>>2)) % 197;
  data[0] = 240;
  data[4*(n*n-1)] = 241;
  data[4*(10*n+12)] = 247;
  const ceilings = terrainCeilings(data,n);
  for (let y=0; y<n; y++) for (let x=0; x<n; x++) {
    for (let level=0; level<4; level++) {
      const r = 1<<level;
      let peak = 0;
      for (let j=Math.max(0,y-r); j<=Math.min(n-1,y+r); j++) {
        for (let i=Math.max(0,x-r); i<=Math.min(n-1,x+r); i++) peak = Math.max(peak,data[4*(j*n+i)]);
      }
      assert.equal(ceilings[4*(y*n+x)+level],peak, [x,y,r].join(','));
    }
  }
});

test('the terrain mesh has the same heights as the ground queries, including between vertices', () => {
  const {geometry, fit} = reliefSurface(chart.n, chart.cell);
  fit(chart, {x: cx, z: cz, size: 14000});
  assert.ok(chart.relief.top > 400);
  assert.ok(geometry.drawRange.count > 0 && geometry.drawRange.count < geometry.index.count);
  const v = geometry.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const {start, count} = geometry.drawRange;
  let samples = 0;
  // Every submitted triangle must be inside the padded footprint. Check
  // both halves of every cell now that distant columns are excluded.
  assert.ok(count < 6 * 46 * 46);
  for (let i = start; i < start + count; i += 3) {
    a.fromBufferAttribute(v, geometry.index.getX(i));
    b.fromBufferAttribute(v, geometry.index.getX(i + 1));
    c.fromBufferAttribute(v, geometry.index.getX(i + 2));
    const p = a.multiplyScalar(.17).addScaledVector(b, .52).addScaledVector(c, .31);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.z)) < 7000 + 3*chart.cell);
    const height = chart.relief.heightAt(p.x + cx, p.z + cz);
    assert.ok(Math.abs(height - p.y) < .002);
    if (height > 25) samples++;
  }
  assert.ok(samples > 40);
  const initial = geometry.index.array.slice(0,count);
  fit(chart,{x:cx+22000,z:cz+7200,size:1800});
  assert.ok(geometry.drawRange.count < count);
  fit(chart,{x:cx,z:cz,size:14000});
  assert.deepEqual(geometry.index.array.slice(0,count),initial);
  geometry.dispose();
});

test('moving the coast chart leaves the height at shared locations unchanged', () => {
  const moved = coastField(frame, cx + 12000, cz + 12000);
  const next = elevations(frame, moved);
  let sampleCount = 0;
  for (let x = cx - 12000; x < cx + 12000; x += 316) for (let z = cz - 12000; z < cz + 12000; z += 464) {
    const h = chart.relief.heightAt(x, z);
    if (h > 20) sampleCount++;
    assert.ok(Math.abs(next.heightAt(x, z) - h) < .01, [x, z, h, next.heightAt(x, z)].join(' '));
  }
  assert.ok(sampleCount > 50);
});

test('harbour buildings meet the land, including where a coastal hill used to lift a whole block', () => {
  const di = Math.round(at.x / DISTRICT), dj = Math.round(at.z / DISTRICT);
  let walls = 0, gaps = 0;
  for (let i = di - 1; i <= di + 1; i++) for (let j = dj - 1; j <= dj + 1; j++) {
    const g = buildDistrict(frame, i, j, [], [], 'low', chart).low;
    if (!g) continue;
    const {position: p, face} = g.attributes;
    for (let k = 0; k < p.count; k += 3) {
      if (face.getY(k) !== -4) continue;
      const x = p.getX(k), z = p.getZ(k);
      if (shoreInset(frame, chart, x, z) < -1150) continue;
      walls++;
      if (p.getY(k) - (3.02 + chart.relief.heightAt(x, z)) > .1) gaps++;
    }
    g.dispose();
  }
  assert.ok(walls > 12);
  assert.equal(gaps, 0);
});

test('the inland airfield keeps its fields while the plain rises into the foothills', () => {
  const around = {lat: 14.98, lon: 120.48}, f = frameFor(world, around);
  const {x, z} = toLocal(f, around);
  const coast = coastField(f, 0, 0);
  const ordinary = elevations(f, coast);
  const graded = elevations(f, coast, [[x, z, 5100]]);
  assert.ok(ordinary.heightAt(x, z) > 1);
  for (let i = 0; i < 24; i++) {
    const u = Math.sin(i), v = Math.cos(i);
    assert.equal(graded.heightAt(x + 4200 * u, z + 4200 * v), 0);
    const far = h => h.heightAt(x + 10000 * u, z + 10000 * v);
    assert.equal(far(ordinary), far(graded));
  }
});

test('the Palawan interior has wooded uplands above a low approach to Bautista',()=>{
  const base={lat:9.74,lon:118.75};
  const local=frameFor({...world,bases:{BAUTISTA:base}},base);
  const {heightAt}=elevations(local,coastField(local,0,0));
  assert.ok(heightAt(-6000,0)<30);
  assert.ok(heightAt(-12000,0)<190);
  assert.ok(heightAt(-23000,0)>500);
  // Crossing the spine reaches a lower shoulder and then the west coast.
  assert.ok(heightAt(-27000,0)<320);
  assert.equal(heightAt(-32000,0),0);
});

test('the Palawan ridge keeps its saddles as the foreground chart moves west', () => {
  const base = {lat: 9.74, lon: 118.75};
  const local = frameFor({...world, bases: {BAUTISTA: base}}, base);
  const first = elevations(local, coastField(local, 0, 0));
  const west = elevations(local, coastField(local, -24000, 12000));
  let saddles = 0;
  for (let z = -11250; z < 11250; z += 375) {
    for (let x = -28000; x < -15500; x += 375) {
      const h = first.heightAt(x, z);
      assert.ok(Math.abs(west.heightAt(x, z) - h) < .01);
      assert.ok(Math.abs(first.heightAt(x, z+375) - h) < 190);
      assert.ok(Math.abs(first.heightAt(x+375, z) - h) < 190);
      const sides = Math.min(first.heightAt(x, z-750), first.heightAt(x, z+750));
      if (sides > h+35) saddles++;
    }
  }
  assert.ok(saddles > 4);
});

// The region as a place: its coast, heights, country and cities are where the real ones are.
import test from 'node:test';
import assert from 'node:assert/strict';
import {landRings, lakeRings, rivers, landAt, heightAt, regionAt, urbanAt, countryAt, places, inRegion, PEAKS, CITIES, CORES, AIRFIELDS, ROADS, BRIDGES} from '../src/region.js';

test('both ends of each regional bridge share a node with an approach road', () => {
  const nodes = new Set(ROADS.flat().map(p => p.join()));
  for (const [lat, lon] of ROADS.flat()) assert.ok(landAt(lat, lon), 'offshore road node at ' + [lat,lon]);
  for (const line of BRIDGES) {
    for (const end of [line[0], line.at(-1)]) assert.ok(nodes.has(end.join()), 'missing approach at ' + end);
  }
});

test('the coast is the fine one: small islands the coarse coast loses are land, and the lakes are water', () => {
  assert.ok(landRings().length > 600 && lakeRings().length >= 10 && rivers().length > 50);
  for (const [name, lat, lon] of [['Batan (Batanes)', 20.43, 121.97], ['Calayan (Babuyan)', 19.3, 121.47], ['Hong Kong Island', 22.26, 114.19], ['Lantau', 22.26, 113.95], ['Guam', 13.45, 144.77], ['Luzon', 16, 121], ['Hainan', 19.2, 109.7], ['Taiwan', 23.8, 121]]) assert.ok(landAt(lat, lon), name);
  for (const [name, lat, lon] of [['Scarborough lagoon', 15.152, 117.7535], ['the South China Sea', 15, 115], ['Manila Bay', 14.6, 120.8], ['Laguna de Bay', 14.33, 121.22], ['the Bashi Channel', 21.3, 121.5], ['Qiongzhou Strait', 20.18, 110.2]]) assert.ok(!landAt(lat, lon), name);
  for (const ring of landRings().slice(0, 40)) for (const [lon, lat] of ring.points.filter((_, i) => i % 50 === 0)) assert.ok(inRegion(lat, lon));
});

test('the land has its height: the named summits stand at their true heights and the plains are low', () => {
  for (const [name, lat, lon, top] of PEAKS) assert.ok(heightAt(lat, lon) > top - 60 && heightAt(lat, lon) < top + 420, `${name}: ${Math.round(heightAt(lat, lon))} for ${top}`);
  assert.ok(heightAt(23.47, 120.957) > 3900 && heightAt(15.2, 120.742) > 1000, 'Yushan and Arayat');
  assert.ok(heightAt(14.99, 120.49) < 80 && heightAt(14.6, 121.0) < 60 && heightAt(23.0, 120.2) < 40, 'Basa, Manila, Tainan');
  assert.ok(heightAt(23.6, 121.0) > 2000 && heightAt(23.47, 120.957) < 4000, 'the Central Range between its summits; summits do not stack');
  assert.equal(heightAt(15, 115), 0);
  assert.equal(heightAt(40, 90), 0, 'outside the theatre');
  // smooth: no step of more than a few hundred metres in a kilometre
  for (let lon = 120.2; lon < 121.6; lon += .01) assert.ok(Math.abs(heightAt(23.5, lon + .01) - heightAt(23.5, lon)) < 420);
});

test('the regional rule: what is where', () => {
  const manila = regionAt(14.58, 121.02), makati = regionAt(14.555, 121.022), basa = regionAt(14.99, 120.49), cordillera = regionAt(16.9, 120.95), sea = regionAt(15, 116);
  assert.equal(manila.kind, 'city'); assert.equal(manila.city, 'Metro Manila'); assert.ok(makati.core > .8 && regionAt(14.7, 121.0).core < .1);
  assert.equal(basa.kind, 'paddy'); assert.ok(basa.worked > .85 && basa.urban < .2);
  assert.ok(cordillera.kind === 'upland' && cordillera.forest > .9 && cordillera.height > 1500);
  assert.deepEqual([sea.land, sea.kind, sea.urban], [false, 'sea', 0]);
  assert.equal(regionAt(22.3, 114.17).kind, 'city'); assert.equal(regionAt(18.255, 109.505).cityKind, 'scene');
  assert.ok(regionAt(14.85, 120.62).ponds > .5, 'the Pampanga delta is fishponds');
  assert.ok(countryAt(14.99, 120.49) > .85 && countryAt(13.55, 144.9) < .2 && countryAt(9.74, 118.75) < .35);
  assert.deepEqual(regionAt(14.58, 121.02), manila, 'a pure function of place');
  // every city of the table is on land or within a few kilometres of it, and every core is inside a city
  for (const [name, lat, lon] of CITIES) assert.ok([0, .03, -.03].some(d => landAt(lat + d, lon) || landAt(lat, lon + d)), name);
  for (const [lat, lon] of CORES) assert.ok(urbanAt(lat, lon).urban > .3, `core at ${lat}, ${lon}`);
  for (const [name, lat, lon, heading, length] of AIRFIELDS) assert.ok(inRegion(lat, lon) && heading >= 0 && heading < 360 && length > 2000, name);
  for (const road of ROADS) for (const [lat, lon] of road) assert.ok(inRegion(lat, lon));
  assert.ok(places().length > 150 && places().filter(p => p.kind === 'town').length > 100);
});

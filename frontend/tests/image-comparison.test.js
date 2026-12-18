import test from 'node:test';
import assert from 'node:assert/strict';
import {world,newGame} from './helpers.js';
import {imageDescription} from '../src/exploit.js';

test('the imagery desk and PNG identify the exposure in view, including the seaward part of a PIR', () => {
  const {sim} = newGame();
  const harbour = {id:'IMG-006', asset:'MQ9-1', pir:'PIR-2', mode:'EO', t:3600, gsd:.12, elevation:44,
    azimuth:61, slantKm:18, cloud:.18, sun:32};
  const sea = {id:'IMG-007', asset:'MQ4C-1', pir:'PIR-2b', mode:'SAR', t:7200, gsd:1.5, elevation:35,
    azimuth:296, slantKm:125, radarTrack:248};
  const a = imageDescription(world,sim,harbour), b = imageDescription(world,sim,sea);
  assert.match(a.title,/IMG-006 · PIR-2 · Yulin/);
  assert.match(a.subtitle,/MQ-9A 01 .* EO · collected D1 0100Z/);
  assert.equal(Object.fromEntries(a.facts).Cloud,'18%');
  assert.match(a.strip,/IMG-006 · PIR-2 .*MQ-9A 01 EO · D1 0100Z · GSD 0.12 m · EL 44°/);
  assert.equal(a.filename,'Watchfloor-IMG-006-PIR-2.png');
  assert.match(b.title,/IMG-007 · PIR-2b · South of Yulin/);
  assert.match(b.subtitle,/MQ-4C 01 .* SAR · collected D1 0200Z/);
  assert.equal(Object.fromEntries(b.facts)['Track up'],'248°');
  assert.equal(Object.fromEntries(b.facts).Sun,undefined);
  assert.match(b.strip,/IMG-007 · PIR-2b .*MQ-4C 01 SAR · D1 0200Z · GSD 1.50 m · EL 35°/);
  assert.equal(b.filename,'Watchfloor-IMG-007-PIR-2b.png');
});

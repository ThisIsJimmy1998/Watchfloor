import test from 'node:test';
import assert from 'node:assert/strict';
import {saveAssessment, assessmentsAt, presentAssessment} from '../src/assessments.js';

const world = {id: 'watch', seed: 0, epoch: '2026-01-01'};
const row = {alias: 'Contact 01', source: 'Image', t: 10.5, correct: false,
  answer: 'A', expected: 'B', cue: 'Shape'};

function storage(context, get) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, get});
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
}

test('earlier artwork is recognized in either choice or the cue without changing the record', () => {
  for (const change of [
    {answer:'Onyx destroyer'}, {expected:'Ember frigate'}, {expected:'Kestrel fighter'},
    {answer:'Morrow fighter'}, {answer:'Stratus fighter'}, {answer:'Sirocco fighter'},
    {cue:'Feature mismatch (“Ring and cross”).'}, {cue:'Double diamond'}, {cue:'Painted ring'},
    {cue:'Wing emblem'}, {cue:'Bar insignia'}
  ]) {
    const original = Object.freeze({...row, ...change});
    assert.deepEqual(presentAssessment(original),
      {...row, earlierArtwork:true, expected:'Earlier artwork', answer:'', cue:''});
  }
  const current = {...row, expected:'Rescue vessel', cue:'The stern deck has a large ring marking.'};
  assert.deepEqual(presentAssessment(current),current);
});

test('blocked storage keeps distinct attempts and hides future results during replay', context => {
  storage(context, () => { throw new Error('blocked'); });
  const first = {...row, t: 0};
  const retry = {...row, answer: 'B', correct: true};
  saveAssessment(world, row);
  saveAssessment(world, first);
  saveAssessment(world, {...row});
  saveAssessment(world, retry);
  assert.deepEqual(assessmentsAt(world, 10), [first]);
  assert.deepEqual(assessmentsAt(world, 10.5), [retry, row, first]);
  assessmentsAt(world, 0)[0].answer = 'changed';
  assert.deepEqual(assessmentsAt(world, 0), [first]);
});

test('persisted history is scoped to run, seed and epoch', async context => {
  const data = new Map();
  storage(context, () => ({getItem: key => data.get(key), setItem: (key, value) => data.set(key, value)}));
  const run = {...world, id: 'persisted'};
  saveAssessment(run, {...row, extra: 'omit'});
  const reloaded = await import('../src/assessments.js?reload');
  assert.deepEqual(reloaded.assessmentsAt(run, 11), [row]);
  for (const difference of [{id: 'other'}, {seed: 1}, {epoch: '2026-01-02'}]) {
    assert.deepEqual(reloaded.assessmentsAt({...run, ...difference}, 11), []);
  }
});

test('optional photo metadata survives reload alongside legacy attempts', async context => {
  let saved;
  storage(context, () => ({getItem: () => saved, setItem: (_, value) => { saved = value; }}));
  const run = {...world, id: 'photos'};
  const photo = {...row, mode: 'EO', quality: 0, pirId:'PIR-15'};
  saveAssessment(run, photo);
  saveAssessment(run, row);
  saveAssessment(run, {...row, t: 11, mode: {}, quality: 2, pirId:{}});
  const reloaded = await import('../src/assessments.js?photos');
  assert.deepEqual(reloaded.assessmentsAt(run, 11), [{...row, t: 11}, row, photo]);
});

test('corrupt or invalid data is ignored and quota failures retain the newest 200 rows', context => {
  let saved = '{';
  storage(context, () => ({getItem: () => saved, setItem() { throw new Error('quota'); }}));
  assert.deepEqual(assessmentsAt({...world, id: 'corrupt'}, 11), []);
  const run = {...world, id: 'limited'};
  saved = JSON.stringify([null, row, row, {...row, correct: 'false'}, {...row, t: '1'}]);
  saveAssessment(run, {...row, t: NaN});
  assert.deepEqual(assessmentsAt(run, Infinity), [row]);
  for (let t = 201; t >= 0; t--) saveAssessment(run, {...row, t});
  const rows = assessmentsAt(run, Infinity);
  assert.equal(rows.length, 200);
  assert.equal(rows[0].t, 201);
  assert.equal(rows.at(-1).t, 3);
});

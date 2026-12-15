import test from 'node:test';
import assert from 'node:assert/strict';
import {albumHTML} from '../src/album.js';
import {assessmentsAt, saveAssessment} from '../src/assessments.js';
import {saveShot, shotsAt} from '../src/film-roll.js';

test('paused retakes stay distinct in the roll while repeat reviews earn points once', async context => {
  const world = {id:'gallery', seed:3, epoch:'2026-01-01',
    satellites:[{name:'Camera',kind:'satellite',side:'blue',id:'LEGION-4',route:[{t:0}]}]};
  const canvas = {
    width:320, height:180,
    getContext:() => ({drawImage() {}}),
    toDataURL:() => 'data:image/jpeg;base64,QQ==',
    toBlob(done, type) { done(new Blob([this.pixels], {type})); }
  };
  const mocks = {
    indexedDB:undefined, localStorage:undefined,
    document:{createElement:() => canvas},
    FileReader:class {
      async readAsDataURL(blob) {
        this.result = 'data:image/jpeg;base64,' + btoa(await blob.text());
        this.onload();
      }
    }
  };
  for (const [name, value] of Object.entries(mocks)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {configurable:true, value});
    context.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }

  const details = {alias:'Photo 1', source:'Camera', mode:'Manual', t:5, quality:.84};
  const empty = albumHTML(world, 5);
  for (const [shotId, quality] of [['first', .84], ['retake', .85]]) {
    canvas.pixels = shotId;
    saveShot(world, canvas, {...details, shotId, quality});
  }
  const shots = await shotsAt(world, 5);
  assert.deepEqual(shots.map(s => s.shotId), ['retake', 'first']);
  assert.notEqual(shots[0].url, shots[1].url);
  assert.equal(albumHTML(world, 5), empty);

  const answer = {answer:'Container ship', expected:'Container ship', cue:'Two cranes', correct:true};
  saveAssessment(world, {...shots[1], ...answer});
  assert.match(albumHTML(world, 5), /15 pts.*0\/3 goals/);
  saveAssessment(world, {...shots[0], ...answer});
  saveAssessment(world, {...shots[0], ...answer});
  assert.equal(assessmentsAt(world, 5).length, 2);
  assert.match(albumHTML(world, 5), /25 pts.*1\/3 goals/);
  assert.deepEqual(await shotsAt(world, 4), []);
  assert.equal(albumHTML(world, 4), empty);
  assert.deepEqual(await shotsAt(world, 5), shots);
  assert.match(albumHTML(world, 5), /25 pts.*1\/3 goals/);
});

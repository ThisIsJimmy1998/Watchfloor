import test from 'node:test';
import {flightRoster} from './fixtures/cameras.js';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {assessmentsAt, saveAssessment} from '../src/assessments.js';

// Only the browser bundle needs the review stylesheet.
const hooks = registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/review.css')) return {format:'module',source:'',shortCircuit:true};
    return nextLoad(url, context);
  }
});
const {reviewHtml} = await import('../src/review.js');
hooks.deregister();

const storage = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:null});
test.after(() => {
  if (storage) Object.defineProperty(globalThis,'localStorage',storage);
  else delete globalThis.localStorage;
});

test('offline report scores and escapes only imagery submitted through the cursor', () => {
  const world = {id:'review', seed:73, epoch:'2026-12-14',
    satellites:[{name:'A & B',kind:'satellite',side:'blue',id:'LEGION-4',route:[{t:0}]}]};
  const row = {t:10, alias:'Contact <01>', source:'A & B', correct:false, answer:'"Choice"',
    expected:"Ship's class", cue:'<b>Shape</b>'};
  saveAssessment(world, row);
  saveAssessment(world, {...row,t:20,correct:true,answer:row.expected});
  saveAssessment(world, {...row,t:20.1,alias:'Future'});
  assert.match(reviewHtml(world,9), /No imagery assessments recorded/);
  const html = reviewHtml(world,20);
  assert.match(html, /1 \/ 2 correct/);
  assert.match(html, /00:00:10Z<\/time><strong>Contact &lt;01&gt; · A &amp; B/);
  assert.match(html, /Incorrect · Your answer was &quot;Choice&quot;. Expected Ship&#39;s class/);
  assert.match(html, /&lt;b&gt;Shape&lt;\/b&gt;/);
  assert.doesNotMatch(html, /Future|<b>Shape/);
});

test('offline reports retain earlier results and totals without obsolete answers or instructions', () => {
  const world = {id:'archived-art', satellites:[
    {name:'Photo A',kind:'satellite',side:'blue',id:'LEGION-4',route:[{t:0}]}
  ]};
  const hit = {t:10,alias:'Contact 01',source:'Photo A',correct:true,answer:'Kestrel fighter',
    expected:'Kestrel fighter',cue:'Feature confirmed (“Diamond insignia”).',mode:'EO',quality:.92};
  const miss = {...hit,t:12,alias:'Contact 02',correct:false,answer:'Support vessel',
    expected:'Survey vessel',cue:'Feature mismatch (“Ring and cross”).'};
  saveAssessment(world,hit);
  saveAssessment(world,miss);
  const html = reviewHtml(world,12);
  assert.match(html,/1 \/ 2 correct/);
  assert.match(html,/00:00:10Z<\/time><strong>Contact 01 · Photo A<\/strong>\s*<p>Correct · Earlier artwork/);
  assert.match(html,/00:00:12Z<\/time><strong>Contact 02 · Photo A<\/strong>\s*<p>Incorrect · Earlier artwork/);
  assert.doesNotMatch(html,/Kestrel|insignia|Feature mismatch|Ring and cross|Your answer was/);
  assert.deepEqual(assessmentsAt(world,12),[miss,hit]);
});

test('offline report excludes private events and collections even when passed the full world', () => {
  const world = {id:'full', assets:[{side:'red',id:'R-01'},{side:'blue',id:'old',kind:'aircraft',route:[{t:0}]},
      {side:'blue',id:'B-01',sensor:'EO',kind:'aircraft',roster:flightRoster[0],route:[{t:0}]}],
    pirs:[{id:'PIR-1',title:'Cargo',deadline:20}],
    events:[
      {id:'RED-1',kind:'red_decision',side:'red',title:'Private decision',t:1},
      {id:'DESK-1',kind:'white_inject',side:'white',title:'Private source',t:2,trigger_id:'RED-1',pir:'PIR-1'},
      {id:'future',kind:'white_inject',side:'white',title:'Future notice',t:11}
    ],
    collections:[
      {pir:'PIR-1',asset:'old',t:1,completed_at:3,result:{summary:'Stale passenger task',confidence:1}},
      {pir:'PIR-1',asset:'R-01',t:1,completed_at:3,result:{summary:'Private task',confidence:1}},
      {pir:'PIR-1',asset:'B-01',t:1,completed_at:10,result:{summary:'Public observation',confidence:.9}}
    ]};
  const html = reviewHtml(world,10);
  assert.match(html, /Priority update/);
  assert.match(html, /1\/1 qualified/);
  assert.match(html, /Public observation/);
  assert.doesNotMatch(html, /Private|R-01|Future|Stale passenger/);
  assert.doesNotMatch(reviewHtml(world,9), /Public observation/);
});

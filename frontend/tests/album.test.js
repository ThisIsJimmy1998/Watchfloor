import test from 'node:test';
import assert from 'node:assert/strict';
import { albumHTML } from '../src/album.js';
import { saveAssessment } from '../src/assessments.js';

const satellites=['Camera','Another camera'].map((name,i)=>({
  name, kind:'satellite', side:'blue', id:['LEGION-4','CAPELLA-14'][i], route:[{t:0}]
}));

function record(world, overrides = {}) {
  saveAssessment(world, {
    alias:'Contact 01', source:'Camera', t:1, correct:true, answer:'Survey vessel',
    expected:'Survey vessel', cue:'Detail', mode:'EO', quality:.7, ...overrides,
  });
}

test('the empty album reveals no future or incorrect labels, even after rewind', () => {
  const world = {satellites, id:'rewind'};
  const empty = albumHTML(world, 0);
  assert.match(empty, /<summary>.*0 pts.*0\/3 goals<\/summary>/);
  assert.doesNotMatch(empty, /Survey vessel|Container ship|Contact 01/);
  record(world, {correct:false, answer:'Container ship', quality:1});
  record(world, {t:2, correct:true, answer:'Container ship'});
  record(world, {t:3, quality:.85});
  const earned = albumHTML(world, 3);
  assert.match(earned, /25 pts.*1\/3 goals/);
  assert.match(earned, /Survey vessel/);
  assert.equal(albumHTML(world, 2), empty);
  assert.equal(albumHTML(world, 3), earned);
});

test('new contacts earn points once and the two filters must share a contact', () => {
  const world = {satellites, id:'filters'};
  record(world);
  record(world, {t:2, source:'Another camera'});
  record(world, {t:3, mode:'RF'});
  record(world, {t:4, alias:'Contact 02', mode:'SAR'});
  record(world, {t:5, mode:'SAR', correct:false});
  record(world, {t:6, mode:'SAR'});
  record(world, {t:7, alias:'Contact 02', mode:'EO'});
  assert.match(albumHTML(world, 3), /15 pts.*0\/3 goals/);
  assert.match(albumHTML(world, 3), /SAR pending/);
  assert.match(albumHTML(world, 4), /EO pending/);
  assert.match(albumHTML(world, 5), /20 pts.*0\/3 goals/);
  assert.match(albumHTML(world, 6), /30 pts.*1\/3 goals/);
  assert.match(albumHTML(world, 6), /Contact 01 · EO \+ SAR/);
  assert.match(albumHTML(world, 7), /30 pts.*1\/3 goals/);
});

test('only playable silhouettes count and each bonus is awarded once', () => {
  const world = {satellites, id:'gallery'};
  const names = ['Survey vessel','Support vessel','Floating transfer vessel','Container ship','Twin-engine jet'];
  names.forEach((answer,i) => record(world, {answer, expected:answer, alias:'Contact ' + i, quality:.95}));
  record(world, {answer:'Helicopter', expected:'Helicopter', alias:'Other'});
  record(world, {alias:'Contact 0', mode:'SAR'});
  const html = albumHTML(world, 1);
  assert.match(html, /95 pts.*3\/3 goals/);
  assert.match(html, /5\/5/);
  assert.doesNotMatch(html, /Helicopter/);
  for (const name of names) assert.ok(html.includes(name));
});

test('legacy rows do not imply a filter or quality and contact text is escaped', () => {
  const world = {satellites, id:'legacy'};
  const alias = '<img src="x">&';
  record(world, {alias, mode:undefined, quality:undefined});
  assert.match(albumHTML(world, 1), /0\/2/);
  record(world, {alias, t:2, quality:.844});
  const html = albumHTML(world, 2);
  assert.match(html, /15 pts.*0\/3 goals/);
  assert.match(html, /&lt;img src=&quot;x&quot;&gt;&amp;/);
  assert.doesNotMatch(html, /<img/);
  record(world, {alias, t:3, quality:.849});
  assert.match(albumHTML(world, 3), /25 pts.*1\/3 goals/);
});

const coastStops = [1, 2, 3, 4, 5].map(n => ({id:'town-' + n, subject:'COAST-' + n}));

test('the coast goal reveals only correct sites reached by the current time', () => {
  const world = {satellites, id:'coast-rewind', coastStops};
  const empty = albumHTML(world, 0);
  assert.match(empty, /0 pts.*0\/4 goals/);
  assert.match(empty, /Shore sites.*0\/5/);
  assert.doesNotMatch(empty, /Shipyard|Solar farm|Coastal wind farm/);
  record(world, {answer:'Solar farm', expected:'Solar farm', correct:false, quality:1});
  record(world, {answer:'Solar farm', expected:'Coastal wind farm'});
  record(world, {answer:'Greenhouses', expected:'Greenhouses', quality:1});
  record(world, {t:2, answer:'Shipyard', expected:'Shipyard'});
  record(world, {t:3, answer:'Solar farm', expected:'Solar farm', alias:'Contact 02'});
  assert.match(albumHTML(world, 3), /20 pts.*0\/4 goals/);
  const first = albumHTML(world, 2);
  assert.match(first, /10 pts.*0\/4 goals/);
  assert.match(first, /Shore sites.*1\/5/);
  assert.match(first, /Shipyard/);
  assert.doesNotMatch(first, /Solar farm|Coastal wind farm|Greenhouses/);
  assert.equal(albumHTML(world, 1), empty);
  const legacy = {id:world.id};
  assert.equal(albumHTML(legacy, 3), albumHTML(legacy, 0));
  assert.match(albumHTML(legacy, 3), /0 pts.*0\/3 goals/);
  assert.equal(albumHTML({...legacy, coastStops:[]}, 3), albumHTML(legacy, 0));
});

test('each site scores once, shares the quality goal and stays separate from contact goals', () => {
  const world = {satellites, id:'coast-complete', coastStops};
  const sites = ['Shipyard', 'Solar farm', 'Coastal wind farm',
    'HQ-9B surface-to-air missile battery', 'Laser dazzler site'];
  sites.slice(0, 3).forEach((answer, i) => record(world, {answer, expected:answer, alias:'Town ' + i}));
  // Three of five sites score their points but leave the coast goal open.
  assert.match(albumHTML(world, 1), /30 pts.*0\/4 goals/);
  assert.match(albumHTML(world, 1), /Shore sites.*3\/5/);
  sites.slice(3).forEach((answer, i) => record(world, {answer, expected:answer, alias:'Town ' + (i+3)}));
  // The missile system the battery is not never counts as a site.
  record(world, {answer:'S-400 surface-to-air missile battery', expected:'S-400 surface-to-air missile battery', alias:'Town 3'});
  record(world, {t:2, answer:sites[0], expected:sites[0], alias:'Town 0', mode:'SAR'});
  const coast = albumHTML(world, 2);
  assert.match(coast, /50 pts.*1\/4 goals/);
  assert.match(coast, /Shore sites.*5\/5/);
  assert.match(coast, /HQ-9B surface-to-air missile battery/);
  assert.match(coast, /Laser dazzler site/);
  assert.doesNotMatch(coast, /S-400/);
  assert.match(coast, /Vessel and aircraft types.*0\/5/);
  assert.match(coast, /One contact, two filters.*0\/2/);
  record(world, {t:3, answer:sites[2], expected:sites[2], alias:'Town 2', quality:.9});
  assert.match(albumHTML(world, 3), /60 pts.*2\/4 goals/);
  const silhouettes = ['Survey vessel','Support vessel','Floating transfer vessel','Container ship','Twin-engine jet'];
  silhouettes.forEach((answer, i) => record(world, {t:4, answer, expected:answer, alias:'Contact ' + i}));
  record(world, {t:4, alias:'Contact 0', mode:'SAR'});
  assert.match(albumHTML(world, 4), /145 pts.*4\/4 goals/);
});

test('new rescue and research photos count once and any five silhouettes complete the goal', () => {
  const world = {satellites, id:'new silhouettes'};
  for(const [i,answer] of ['Rescue vessel','Research vessel','Survey vessel','Support vessel','Container ship','Twin-engine jet'].entries()) {
    record(world, {t:i+1, answer, expected:answer, alias:'Contact ' + i});
  }
  assert.match(albumHTML(world, 4),/4\/5/);
  assert.match(albumHTML(world, 5),/5\/5/);
  assert.match(albumHTML(world, 6),/5\/5/);
  assert.match(albumHTML(world, 6),/Rescue vessel/);
  assert.match(albumHTML(world, 6),/Research vessel/);
});


test('new photo descriptions stay readable and two filters still match one contact',()=>{
  const world={satellites,id:'descriptive-labels'};
  const names=['Ship with enclosed deck','Ship carrying boats','Jet aircraft'];
  names.forEach((answer,i)=>record(world,{answer,expected:answer,alias:'Contact '+i,t:i+1}));
  record(world,{answer:names[0],expected:names[0],mode:'SAR',alias:'Contact 0',t:4});
  const html=albumHTML(world,4);
  assert.match(html,/55 pts.*1\/3 goals/);
  assert.match(html,/Contact 0 · EO \+ SAR/);
  for(const label of names)assert.equal(html.split('<span>'+label+'</span>').length,2);
  assert.doesNotMatch(albumHTML(world,2),/Jet aircraft/);
});

test('older designs keep their original credit without showing team names or decorations',()=>{
  const world={satellites,id:'archived-labels'};
  const names=['Onyx destroyer','Ember frigate','Kestrel fighter','Morrow fighter','Jet aircraft'];
  names.forEach((answer,i)=>record(world,{answer,expected:answer,alias:'Contact '+i,t:i+1}));
  const html=albumHTML(world,5);
  assert.match(html,/75 pts.*1\/3 goals/);
  assert.match(html,/Archived ship \(2 types\)/);
  assert.match(html,/Archived jet \(2 types\)/);
  assert.match(html,/Jet aircraft/);
  assert.doesNotMatch(html,/Onyx|Ember|Kestrel|Morrow|✓/);
  const first=albumHTML(world,1);
  assert.match(first,/15 pts.*Archived ship/s);
  assert.doesNotMatch(first,/2 types|Archived jet/);
});

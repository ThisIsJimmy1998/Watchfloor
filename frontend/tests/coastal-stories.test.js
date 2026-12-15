import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coastalStories} from '../src/coastal-stories.js';
import {aliasFor, visibilityAt} from '../src/visibility.js';
import {assignDrone, flightStatus, flightWorld, stopsFor} from '../src/autopilot.js';
import {saveAssessment} from '../src/assessments.js';
import {photoEvidence} from '../src/photo-evidence.js';
import {publicEvents} from '../src/public-events.js';
import {DURATION, eventsAt, pirsAt} from '../src/timeline.js';

const hour = 3600;
const answers = ['Shipyard', 'Solar farm', 'Coastal wind farm',
  'HQ-9B surface-to-air missile battery', 'Laser dazzler site'];
// Requirements in list order, each with the index of the site it sends a camera to.
const stopOf = [0, 1, 2, 0, 3, 4];

test.beforeEach(context => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {configurable:true, value:{
    getItem:key => data.get(key) ?? null, setItem:(key, value) => data.set(key, value),
  }});
  context.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
});

function game(id) {
  const route = Array.from({length:6}, (_,i) => ({t:i*DURATION/5, lat:0, lon:i, alt:10}));
  return {
    id, seed:7, epoch:'day-one', duration:DURATION, meta:{fictional:true},
    assets:[
      {id:'ferry', name:'Ferry', kind:'ship', side:'red', fictional:true},
      {id:'cam', name:'Gull', roster:flightRoster[0], kind:'drone', side:'blue', route},
      {id:'spare', name:'Tern', roster:flightRoster[1], kind:'drone', side:'blue', route},
    ],
    collections:[], pirs:[], events:[{id:'opening', t:60, kind:'notice'}],
  };
}

test('fictional stories append five stationary subjects once and issue six linked assignments in order', () => {
  const original = game('coast-stories');
  const other = {...original, meta:{fictional:false}};
  assert.equal(coastalStories(other), other);
  original.pirs.push({id:'existing', issued:0, deadline:DURATION});
  const before = structuredClone(original);
  const world = coastalStories(original);
  assert.deepEqual(original, before);
  assert.equal(coastalStories(world), world);
  assert.equal(aliasFor(world, 'ferry'), 'Contact 01');
  assert.equal(world.coastStops.length, 5);
  assert.deepEqual(world.assets.slice(-5).map(a => a.theme), ['yard', 'solar', 'wind', 'sam', 'laser']);
  assert.deepEqual(world.assets.slice(-5).map(a => a.id), [1,2,3,4,5].map(n => 'COAST-' + n));
  // The after-dark comparison keeps its number. The two defence sites follow it.
  assert.deepEqual(world.pirs.map(p => p.id),
    ['existing', 'PIR-15', 'PIR-16', 'PIR-17', 'PIR-18', 'PIR-19', 'PIR-20']);
  const events = publicEvents(world);
  assert.deepEqual(events.map(e => e.t), [0, 60, hour/2, hour, 2*hour, 3*hour, 4*hour]);
  for (const [i, pir] of world.pirs.slice(1).entries()) {
    const stop = world.coastStops[stopOf[i]];
    const asset = world.assets.find(a => a.id === stop.subject);
    assert.ok(asset.fictional && pir.fictional);
    assert.equal(asset.kind, 'shore');
    assert.deepEqual(asset.route, [0,DURATION].map(t => ({t, lat:stop.lat, lon:stop.lon, alt:0})));
    assert.equal(pir.stopId, stop.id);
    assert.deepEqual(pir.assets, [asset.id]);
    assert.equal(pir.deadline, [9,13,16,24,18,21][i]*hour);
    assert.ok(!eventsAt(events, pir.issued-1).some(e => e.pir === pir.id));
    const notice = eventsAt(events, pir.issued).find(e => e.pir === pir.id);
    assert.equal(notice.kind, 'pir_issued');
    assert.equal(notice.detail, pir.question);
    for (const answer of answers) assert.ok(!(notice.title + notice.detail).includes(answer));
  }
  // The systems are real types. Each defence brief says its placement is not.
  for (const pir of world.pirs.slice(-2)) {
    assert.match(pir.question, /The placement is notional\.$/);
    assert.doesNotMatch(pir.title + pir.question, /HQ-9|S-400|missile|laser|dazzl|dome|canister/i);
  }
});

test('PIR assignments preserve offshore requests and reveal the matching neutral alias on arrival', async () => {
  const base = game('coast-flights');
  base.pirs.push({id:'sea',title:'Open sea',issued:0,deadline:DURATION,priority:1,lat:0,lon:4});
  const world = coastalStories(base);
  assert.deepEqual(stopsFor(world).map(s=>s.id), ['sea','PIR-15']);
  assert.deepEqual(stopsFor(world,3*hour).map(s=>s.id), ['sea','PIR-15','PIR-16','PIR-17','PIR-19','PIR-18']);
  assert.deepEqual(stopsFor(world,4*hour).map(s=>s.name), ['Open sea','Haikou','Yangjiang','Shantou','Sanya','Beihai','Haikou']);
  assert.equal(assignDrone(world,'cam',world.coastStops[0].id,0),false);
  assert.equal(assignDrone(world,'cam','PIR-16',hour/2-1),false);
  const briefs = world.coastStops.map(stop => world.pirs.find(p => p.stopId === stop.id));
  assert.deepEqual(briefs.map(p => p.id), ['PIR-15','PIR-16','PIR-17','PIR-19','PIR-20']);
  for (const [i, stop] of world.coastStops.entries()) {
    const pir = briefs[i];
    const choice = stopsFor(world,i*hour).find(s=>s.id===pir.id);
    assert.equal(choice.name,stop.name);
    assert.equal(choice.subject,stop.subject);
    assert.equal(choice.title,pir.title);
    assert.ok(assignDrone(world, 'cam', pir.id, i*hour));
  }
  const restored = await import('../src/autopilot.js?coastal-reload');
  const view = restored.flightWorld(world);
  assert.deepEqual(view, flightWorld(world));
  for (const [i, stop] of world.coastStops.entries()) {
    const eta = i*hour + 600;
    assert.equal(flightStatus(view, 'cam', eta-1).arrived, false);
    assert.deepEqual(flightStatus(view, 'cam', eta), {pirId:briefs[i].id, name:stop.name, arrived:true, eta, subject:stop.subject});
    const contact = visibilityAt(view, eta, 'cam').get(stop.subject);
    assert.equal(contact.alias, 'Coast 0' + (i+1));
    assert.equal(contact.alias, aliasFor(view, stop.subject));
    assert.equal(visibilityAt(view, eta, 'spare').has(stop.subject), false);
  }
  assert.equal(visibilityAt(view, 0, 'cam').size, 0);
});

function photograph(world, site, t, changes = {}) {
  const alias = aliasFor(world, world.coastStops[site].subject);
  saveAssessment(world, {t, alias, source:'Gull', mode:'EO', quality:.45, correct:true,
    answer:answers[site], expected:answers[site], cue:'Visible feature', ...changes});
}

function scored(world, t) {
  const collections = [...world.collections, ...photoEvidence(world, t)];
  return pirsAt({...world, collections}, t);
}

test('each single-site brief credits only a correct photo of its own site within the issue window', () => {
  const world = coastalStories(game('coast-singles'));
  const singles = world.coastStops.map(stop => world.pirs.find(p => p.stopId === stop.id));
  for (const [i, {issued, deadline}] of singles.entries()) {
    if (issued) photograph(world, i, issued-1);
    photograph(world, i, issued, {quality:.449});
    photograph(world, i, issued, {correct:false});
    photograph(world, i, deadline);
  }
  assert.deepEqual(photoEvidence(world, DURATION), []);
  for (const [i, {issued}] of singles.entries()) {
    photograph(world, i, issued, {mode:i === 1 ? 'SAR' : 'EO'});
  }
  const results = scored(world, DURATION);
  assert.deepEqual(results.map(p => p.id), ['PIR-15','PIR-16','PIR-17','PIR-18','PIR-19','PIR-20']);
  assert.deepEqual(results.map(p => p.status), ['answered','answered','answered','expired','answered','answered']);
  assert.deepEqual(results.map(p => p.qualifying_evidence_count), [1,1,1,0,1,1]);
  assert.deepEqual(scored(world, hour-1).map(p => p.id), ['PIR-15','PIR-16']);
  assert.deepEqual(world.collections, []);
});

test('PIR-18 keeps the clearest color photo in each window and rescores at the replay time', () => {
  const world = coastalStories(game('coast-pair'));
  const pair = t => photoEvidence(world, t).filter(j => j.pir === 'PIR-18').sort((a,b) => a.t-b.t);
  const status = t => scored(world, t).find(p => p.id === 'PIR-18');
  for (const t of [3*hour-1, 9*hour, 12*hour-1, DURATION]) photograph(world, 0, t, {quality:1});
  photograph(world, 0, 4*hour, {quality:1, mode:'SAR'});
  photograph(world, 0, 5*hour, {quality:.279});
  photograph(world, 1, 12*hour, {quality:1});
  assert.deepEqual(pair(DURATION), []);
  photograph(world, 0, 3*hour, {quality:.28});
  photograph(world, 0, 6*hour, {quality:.8, source:'Tern'});
  photograph(world, 0, 8*hour, {quality:.6});
  assert.equal(status(DURATION).status, 'expired');
  photograph(world, 0, 12*hour, {quality:.3});
  photograph(world, 0, 13*hour, {quality:.9});
  photograph(world, 0, 14*hour, {quality:.7, source:'Tern'});
  const final = pair(DURATION);
  assert.deepEqual(final.map(j => [j.t, j.asset, j.result.confidence]),
    [[6*hour, 'spare', .8], [13*hour, 'cam', .9]]);
  assert.equal(status(DURATION).qualifying_evidence_count, 2);
  assert.equal(status(12*hour).status, 'answered');
  assert.equal(status(12*hour-1).status, 'partial');
  assert.equal(status(12*hour-1).qualifying_evidence_count, 1);
  assert.equal(status(3*hour).confidence, .28);
  assert.equal(status(3*hour-1), undefined);
  assert.deepEqual(pair(DURATION), final);
});

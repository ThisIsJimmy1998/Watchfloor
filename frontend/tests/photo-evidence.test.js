import {flightRoster} from './fixtures/cameras.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {assignDrone, flightWorld} from '../src/autopilot.js';
import {saveAssessment,assessmentsAt} from '../src/assessments.js';
import {photoAssignments} from '../src/photo-assignments.js';
import {canAnalyzeArtwork} from '../src/photo-history.js';
import {photoCredit, photoEvidence} from '../src/photo-evidence.js';
import {pirsAt} from '../src/timeline.js';

const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: null});
test.after(() => {
  if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
  else delete globalThis.localStorage;
});

function exercise(id) {
  return {
    id, seed: 11, epoch: '2026-01-01',
    assets: [
      {id: 'R-SURF-01', side: 'red', name: 'Cinder 01', fictional: true},
      {id: 'B-SAR-01', side: 'blue', name: 'Cirrus 01', kind:'aircraft', roster:flightRoster[3], route:[{t:0}], sensor: 'SAR'},
      {id: 'R-CARGO-01', side: 'red', name: 'Atlas 01', fictional: true}
    ],
    satellites: [{id: 'LEGION-4', name: 'Sky', kind:'satellite', route:[{t:0}], side: 'blue', sensor: 'EO'}],
    pirs: [{id: 'PIR-01', assets: ['R-CARGO-01'], issued: 10, deadline: 30, preferred_sensor: 'EO'}],
    collections: []
  };
}

const shot = {
  t: 10, alias: 'Contact 02', source: 'Cirrus 01', mode: 'EO', quality: .6, correct: true,
  answer: 'Container ship', expected: 'Container ship', cue: 'Cranes'
};

test('only matching photos taken in the issue window count, even on rewind', () => {
  const world = exercise('photo-window');
  const before = structuredClone(world);
  for (const t of [9, 10, 30]) saveAssessment(world, {...shot, t});
  const jobs = photoEvidence(world, 40);
  assert.equal(jobs.length, 1);
  const [job] = jobs;
  assert.equal(job.t, 10);
  assert.equal(job.completed_at, 10);
  assert.equal(job.asset, 'B-SAR-01');
  assert.equal(job.result.sensor, 'EO');
  assert.equal(job.result.confidence, .6);
  assert.match(job.result.summary, /Contact 02.*Container ship/);
  assert.doesNotMatch(JSON.stringify(job), /R-CARGO|Atlas/);
  assert.equal(pirsAt({...world, collections: jobs}, 40)[0].status, 'answered');
  assert.deepEqual(photoEvidence(world, 9), []);
  assert.deepEqual(photoEvidence(world, 10), jobs);
  assert.deepEqual(world, before);
});

test('incorrect, unscored, unrelated or incompatible photos cannot support a requirement', () => {
  const world = exercise('photo-exclusions');
  for (const [i, changes] of [
    {alias: 'Contact 01'}, {alias: 'Contact 99'}, {source: 'Atlas 01'}, {source: 'Unknown'},
    {correct: false}, {answer: 'Survey vessel'}, {mode: 'SAR'}, {mode: 'RF'}, {mode: undefined},
    {quality: .599}, {quality: undefined}, {quality: 0}, {quality: 1.1}
  ].entries()) saveAssessment(world, {...shot, ...changes, t: 10 + i});
  assert.deepEqual(photoEvidence(world, 30), []);
});

test('filter retries count once per requirement while separate camera views count independently', () => {
  const world = exercise('photo-retries');
  const pir = world.pirs[0];
  pir.preferred_sensor = 'SAR';
  world.pirs.push(
    {...pir, id: 'PIR-02', evidence_requirements: {accepted_sensors: ['EO'], minimum_confidence: .8, minimum_observations: 2}},
    {...pir, id: 'PIR-03', preferred_sensor: 'RF'}
  );
  saveAssessment(world, {...shot, quality: .9});
  saveAssessment(world, {...shot, mode: 'SAR', quality: .85});
  saveAssessment(world, shot);
  const jobs = photoEvidence(world, 10);
  assert.deepEqual(jobs.map(j => j.pir), ['PIR-01', 'PIR-02']);
  assert.ok(jobs.every(j => j.result.confidence === .9));
  assert.equal(pirsAt({...world, collections: jobs}, 10)[1].status, 'partial');
  saveAssessment(world, {...shot, source: 'Sky', quality: .8});
  const updated = photoEvidence(world, 10);
  assert.equal(new Set(updated.map(j => j.id)).size, 4);
  assert.deepEqual(pirsAt({...world, collections: updated}, 10).map(p => p.status),
    ['answered', 'answered', 'active']);
  saveAssessment(world, {...shot, t: 11, quality: .79});
  assert.deepEqual(photoEvidence(world, 11).filter(j => j.t === 11).map(j => j.pir), ['PIR-01']);
});

function sharedScene(id) {
  const world = exercise(id);
  world.duration = 1800;
  Object.assign(world.assets[1], {
    kind: 'drone', route: [{t: 0, lat: 0, lon: 0, alt: 1}]
  });
  world.satellites[0].kind = 'satellite';
  world.pirs = ['morning', 'return'].map(id => ({
    ...world.pirs[0], id, lat: 1, lon: 2, deadline: world.duration
  }));
  return flightWorld(world);
}

test('a parked photo remains ineligible after launch and on rewind', () => {
  const parked = sharedScene('photo-parked');
  saveAssessment(parked, {...shot, t: 19});
  assert.deepEqual(photoEvidence(parked, 19), []);
  assert.ok(assignDrone(parked, 'B-SAR-01', 'morning', 20));
  const flying = flightWorld(parked);
  saveAssessment(flying, {...shot, t: 650});
  assert.deepEqual(photoEvidence(flying, 650).map(j => j.t), [650]);
  assert.deepEqual(photoEvidence(flying, 19), []);
});

test('retasking at the same scene preserves the PIR assigned at each exposure', () => {
  const world = sharedScene('photo-retask');
  assert.ok(assignDrone(world, 'B-SAR-01', 'morning', 20));
  const first = flightWorld(world);
  saveAssessment(first, {...shot, t: 699});
  assert.ok(assignDrone(first, 'B-SAR-01', 'return', 700));
  const second = flightWorld(first);
  saveAssessment(second, {...shot, t: 700});
  const credits = t => photoEvidence(second, t).sort((a, b) => a.t - b.t).map(j => [j.t, j.pir]);
  assert.deepEqual(credits(1800), [[699, 'morning'], [700, 'return']]);
  assert.deepEqual(credits(699), [[699, 'morning']]);
  assert.deepEqual(credits(698), []);
  assert.deepEqual(credits(700), [[699, 'morning'], [700, 'return']]);
});

test('automatic satellite photos can satisfy matching PIRs while the drone stays parked', () => {
  const world = sharedScene('photo-automatic');
  saveAssessment(world, {...shot, source: 'Sky'});
  assert.deepEqual(photoEvidence(world, 10).map(j => [j.asset, j.pir]),
    [['LEGION-4', 'morning'], ['LEGION-4', 'return']]);
});

test('a paused retask cannot move a saved assessment to another PIR at the same time', () => {
  const base = sharedScene('pause-retask');
  assert.ok(assignDrone(base,'B-SAR-01','morning',20));
  const first = flightWorld(base);
  const photo = {...shot, t:700, pirId:'morning'};
  saveAssessment(first,photo);
  const jobs = photoEvidence(first,700);
  assert.deepEqual(jobs.map(job=>job.pir),['morning']);
  assert.ok(assignDrone(first,'B-SAR-01','return',700));
  const next = flightWorld(first);
  assert.deepEqual(photoEvidence(next,700),jobs);
  assert.equal(photoCredit(next,photo).pirId,'morning');
  assert.equal(photoCredit(next,{...shot,t:700}).pirId,'return');
  saveAssessment(next,{...photo,pirId:'return'});
  assert.deepEqual(photoEvidence(next,700).map(job=>job.pir).sort(),['morning','return']);
  assert.deepEqual(photoEvidence(next,699),[]);
});

test('feedback and credit reject the same photos, with specific reasons', () => {
  for (const [index,[changes,reason,rule]] of [
    [{pirId:'retired'}, /no longer available/],
    [{t:19}, /parked/],
    [{correct:false}, /feature/],
    [{answer:'Other'}, /feature/],
    [{alias:'Contact 01'}, /subject/],
    [{t:1800}, /period/],
    [{mode:'SAR'}, /EO \(color\)/],
    [{mode:'EO'}, /cannot be answered/, {accepted_sensors:['RF']}],
    [{quality:.599}, /60%/],
    [{quality:undefined}, /quality/],
    [{t:720}, /00:10–00:12.*00:15–00:20 UTC/, {windows:[[600,720],[900,1200]]}]
  ].entries()) {
    const base = sharedScene('credit-reasons-'+index);
    assert.ok(assignDrone(base,'B-SAR-01','morning',20));
    const world = flightWorld(base);
    world.pirs[0].evidence_requirements = rule;
    const row = {...shot,t:650,pirId:'morning',...changes};
    const result = photoCredit(world,row);
    assert.equal(result.pirId,row.pirId);
    assert.equal(result.eligible,false);
    assert.match(result.reason,reason);
    saveAssessment(world,row);
    assert.deepEqual(photoEvidence(world,world.duration),[]);
  }
});

test('legacy shots use the assignment at exposure and eligible does not mean complete', () => {
  const base = sharedScene('credit-legacy');
  assert.equal(photoCredit(base,shot),null);
  assert.equal(photoCredit(base,{...shot,source:'Sky'}),null);
  assert.equal(photoCredit(base,{...shot,source:'Unknown'}),null);
  assert.ok(assignDrone(base,'B-SAR-01','morning',20));
  assert.ok(assignDrone(base,'B-SAR-01','return',800));
  const world = flightWorld(base);
  world.pirs[0].evidence_requirements={windows:[[600,720],[900,1200]],minimum_observations:2};
  const legacy = {...shot,t:600};
  const result = photoCredit(world,legacy);
  assert.equal(result.pirId,'morning');
  assert.equal(result.eligible,true);
  assert.match(result.reason,/qualifies/);
  saveAssessment(world,legacy);
  const collections = photoEvidence(world,900);
  assert.equal(pirsAt({...world,collections},900)[0].status,'partial');
});

function comparison(id, windows) {
  const base = sharedScene(id);
  assert.ok(assignDrone(base,'B-SAR-01','morning',20));
  const world = flightWorld(base);
  world.pirs[0].evidence_requirements = {minimum_observations:windows?.length ?? 2, windows};
  return world;
}

test('comparison feedback counts each window once and hides future matches on rewind', () => {
  const world = comparison('progress-windows',[[600,720],[900,1200],[1440,1800]]);
  function check(t,quality) {
    const row = {...shot,pirId:'morning',t,quality};
    saveAssessment(world,row);
    const feedback = photoCredit(world,row);
    assert.equal(feedback.eligible,true);
    const count = photoEvidence(world,t).filter(j=>j.pir==='morning').length;
    assert.ok(feedback.reason.includes(count+' of 3 photos credited'));
    return feedback.reason;
  }
  const first = check(600,.8);
  assert.match(first,/window 1.*1 of 3.*00:15–00:20 UTC/);
  assert.match(check(600,.7),/Window 1 already filled.*1 of 3/);
  assert.match(check(719,.95),/Window 1 already filled.*clearest.*1 of 3/);
  assert.match(check(900,.8),/window 2.*2 of 3.*00:24–00:30 UTC/);
  assert.match(check(1440,.8),/window 3.*3 of 3/);
  assert.doesNotMatch(check(1440,.8),/Next window|Rewind/);
  const replay = photoCredit(world,{...shot,pirId:'morning',t:600,quality:.8});
  assert.match(replay.reason,/1 of 3.*00:15–00:20 UTC/);
});

test('only matching photos qualify for earlier windows, including automatic camera views', () => {
  const world = comparison('progress-missing',[[600,720],[900,1200]]);
  const prior = {...shot,pirId:'morning',t:655};
  for (const changes of [{correct:false},{quality:.1},{pirId:'return'},{mode:'SAR'},{t:720}])
    saveAssessment(world,{...prior,...changes});
  const second = {...prior,t:900};
  saveAssessment(world,second);
  assert.match(photoCredit(world,second).reason,/window 2.*1 of 2.*Rewind to 00:10–00:12 UTC/);
  saveAssessment(world,{...shot,source:'Sky',t:610});
  assert.match(photoCredit(world,second).reason,/window 2.*2 of 2/);
});

test('non-window goals keep paused retakes together and accept a later distinct exposure', () => {
  const world = comparison('progress-pairs');
  const first = {...shot,pirId:'morning',t:650};
  const retry = {...first,quality:.85};
  assert.match(photoCredit(world,first).reason,/1 of 2/);
  saveAssessment(world,first);
  saveAssessment(world,retry);
  assert.match(photoCredit(world,retry).reason,/1 of 2.*Retakes/);
  const later = {...first,t:651};
  saveAssessment(world,later);
  assert.match(photoCredit(world,later).reason,/2 of 2/);
  assert.match(photoCredit(world,retry).reason,/1 of 2/);
});

test('migrated photo evidence still matches its archive name, but a generic aircraft gets no credit',()=>{
  const world=exercise('source-roster');
  world.assets[1].displayName='Blue 02';
  saveAssessment(world,shot);
  assert.equal(photoEvidence(world,40).length,1);
  delete world.assets[1].roster;
  assert.deepEqual(photoEvidence(world,40),[]);
});

test('a wrong replay answer at the assessment limit cannot remove a credited photograph',()=>{
  const world=exercise('rewind-full');
  saveAssessment(world,shot);
  for(let t=11;t<210;t++) saveAssessment(world,{...shot,t,correct:false,answer:'Miss'});
  const before=photoEvidence(world,210);
  assert.equal(before.length,1);
  saveAssessment(world,{...shot,correct:false,answer:'Miss'});
  assert.deepEqual(photoEvidence(world,210),before);
  assert.deepEqual(photoEvidence(world,9),[]);
  assert.deepEqual(photoEvidence(world,10),before);
});


test('retired artwork keeps its original photo report and assignment credit',()=>{
  const world=exercise('archived-workboat');
  world.pirs[0].assets=['R-SURF-01'];
  const exposure={t:10,source:'Sky',alias:'Contact 01',mode:'EO',quality:.8};
  const original={...exposure,answer:'Survey vessel',expected:'Survey vessel',
    cue:'A-frame and reel',correct:true};
  saveAssessment(world,original);
  assert.equal(canAnalyzeArtwork(exposure,world.assets[0]),false);
  assert.deepEqual(assessmentsAt(world,10),[original]);
  const evidence=photoEvidence(world,10);
  assert.equal(evidence.length,1);
  assert.match(evidence[0].result.summary,/Survey vessel/);
  assert.equal(pirsAt({...world,collections:evidence},10)[0].answer_supported,true);
});

test('credited earlier artwork keeps its evidence without repeating retired descriptions in the report',async()=>{
  const hooks=registerHooks({
    load(url,context,nextLoad){
      if(url.endsWith('/review.css'))return {format:'module',source:'',shortCircuit:true};
      return nextLoad(url,context);
    }
  });
  let reviewHtml;
  try { ({reviewHtml}=await import('../src/review.js')); }
  finally { hooks.deregister(); }

  const world=exercise('archived-report');
  world.pirs[0].assets=['R-SURF-01'];
  const row={...shot,source:'Sky',alias:'Contact 01',answer:'Onyx destroyer',expected:'Onyx destroyer',
    cue:'Feature confirmed (“Double diamond”).',quality:.8};
  saveAssessment(world,row);
  const collections=photoEvidence(world,10);
  assert.deepEqual(collections,[{
    id:'photo:PIR-01:LEGION-4:10:Contact 01',t:10,completed_at:10,pir:'PIR-01',asset:'LEGION-4',
    result:{sensor:'EO',confidence:.8,summary:'Photo of Contact 01 · Earlier artwork',
      explanation:'Captured via Sky · Photo quality 80%.'}
  }]);
  const html=reviewHtml({...world,collections},10);
  assert.match(html,/1\/1 qualified/);
  assert.match(html,/Photo of Contact 01 · Earlier artwork/);
  assert.doesNotMatch(html,/Onyx|diamond|clarity points|Feature confirmed/i);
  assert.deepEqual(assessmentsAt(world,10),[row]);
});

test('old albums keep earlier assignment credit without widening current eligibility',ctx=>{
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  let payload;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:()=>payload, setItem:(_,entries)=>{payload=entries;}
  }});
  ctx.after(()=>Object.defineProperty(globalThis,'localStorage',before));
  for(const [pirId,id] of [['PIR-01','R-CARGO-01'],['PIR-06','R-LOG-03'],['PIR-14','R-CARGO-01']]){
    const base=exercise('legacy-credit-'+pirId);
    base.meta={fictional:true};
    base.assets[2].id=id;
    base.pirs[0].id=pirId;
    base.pirs[0].assets=[id];
    const world=photoAssignments(base);
    assert.ok(!world.pirs[0].assets.includes(id));
    const original={...shot,pirId};
    payload=JSON.stringify([original,{...original,t:9},{...original,t:12,quality:.1}]);
    assert.deepEqual(photoEvidence(world,20).map(a=>a.t),[10]);
    assert.equal(photoCredit(world,original).eligible,false);
    saveAssessment(world,{...original,t:15});
    assert.equal(JSON.parse(payload).find(row=>row.t===15).photoRules,2);
    assert.deepEqual(photoEvidence(world,20).map(a=>a.t),[10]);
    assert.deepEqual(photoEvidence(world,9),[]);
    const reloaded={...world,id:world.id+'-reload'};
    assert.deepEqual(photoEvidence(reloaded,20).map(a=>a.t),[10]);
  }
});

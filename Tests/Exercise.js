// The same compiled exercise crosses the same JSON boundary as the player.
// No web APIs, Node, or developer environment are installed in this context.
function requireThat(value, what) {
  if (!value) throw new Error(what);
}
function same(actual, expected, what) {
  requireThat(JSON.stringify(actual) === JSON.stringify(expected), what + ' differed');
}
function request(op, payload = {}) {
  return JSON.parse(watchRequest(JSON.stringify({op, ...payload})));
}
function ask(op, payload) {
  const result = request(op, payload);
  requireThat(result.ok, op + ' failed: ' + result.why);
  return result;
}
function action(name, ...args) {
  return ask('action', {action:name, args}).result;
}

function checkOrbitData(world) {
  const ids = new Set();
  for (const {id, provenance:p, route} of world.satellites) {
    ids.add(id);
    same(p.provider, 'CelesTrak', id + ' provider');
    same(p.propagator, 'Skyfield / SGP4', id + ' propagator');
    same(p.sample_seconds, 60, id + ' sample spacing');
    same(route.length, 1441, id + ' day coverage');
    requireThat(p.line1.startsWith('1 ' + p.catnr) && p.line2.startsWith('2 ' + p.catnr), id + ' catalogue mismatch');
    for (const [i, point] of route.entries()) {
      requireThat(point.t === i*60 && Math.abs(point.lat) <= 90 && Math.abs(point.lon) <= 180 &&
        point.alt > 0 && Number.isFinite(point.alt), id + ' invalid track sample ' + i);
    }
  }
  same(ids.size, 8, 'satellite count');
  for (const t of [0, 60, 10800, 51840, 86400]) {
    const row = ask('read', {t});
    for (const s of world.satellites) {
      const at = row.satellites.find(x => x.id === s.id);
      for (const k of ['lat','lon','alt']) {
        requireThat(Math.abs(at[k]-s.route[t/60][k]) < 1e-8, s.id + ' interpolated ' + k + ' at ' + t);
      }
    }
  }
}

function checkSchedule(world) {
  const opening = ask('open', {world});
  for (const p of world.pirs.filter(p => p.issued > 0)) {
    requireThat(!ask('read', {t:p.issued-.01}).pirs.some(x => x.id === p.id), p.id + ' was disclosed early');
    const requirements = ask('read', {t:p.issued}).pirs;
    requireThat(requirements.some(x => x.id === p.id), p.id + ' missing at issue');
  }
  const closing = ask('read', {t:world.duration});
  same(closing.pirs.filter(p => !p.parent).map(p => p.id), world.pirs.map(p => p.id), 'final requirements');
  for (const p of world.pirs.filter(p => p.parts)) {
    requireThat(closing.pirs.some(x => x.parent === p.id && x.id === p.parts.moving.target), p.id + ' missing second part');
  }
  same(ask('open', {world}), opening, 'fresh deterministic watch');
}

function checkPreemption(world) {
  const args=['PNEO-4','PIR-2b','EO',10614];
  const frame=ask('open',{world,asset:args[0],pir:args[1],t:args[3]}).camera;
  requireThat(frame.ok && frame.commercial && !('bumped' in frame),'vendor preview');
  const missed=action('preempted',...args);
  requireThat(missed.bumped && missed.visible===0 && !missed.frame,'preempted order');
  requireThat(!request('shot',{shot:missed.id,t:world.duration}).ok,'preempted evidence exposed');
  const other=['PNEO-4','PIR-3','EO',10720];
  const before=ask('save').save;
  requireThat(!request('action',{action:'preempted',args:other}).ok,'normal order consumed early');
  same(ask('save').save,before,'normal order unchanged until capture');
  const held=action('capture',...other);
  requireThat(held.id==='IMG-002' && !held.bumped && held.frame,'subsequent evidence numbering');
  const saved=ask('save').save;
  ask('open',{world,save:saved,t:held.availableAt});
  same(ask('save').save,saved,'replayed vendor orders');
}

function checkDeliveries(world) {
  const opening = ask('open', {world, pir:'PIR-1'});
  const commercial = opening.passes.find(x => x.asset === 'PNEO-4');
  const national = ask('read', {pir:'PIR-3'}).passes.find(x => x.asset === 'LEGION-6');
  // These are regression expectations for the pinned exercise, never input to the watch.
  same([commercial.peak, national.peak], [10524, 14785], 'seed 42 pass peaks');
  const s = action('capture', commercial.asset, commercial.pir, 'EO', commercial.peak);
  requireThat(s.commercial && !s.bumped && s.availableAt === s.t + 21600, 'commercial delivery');
  requireThat(!request('worksheet', {shot:s.id, t:s.availableAt-.01}).ok, 'worksheet available before delivery');
  requireThat(!request('action', {action:'markFix', args:[s.id, s.ref, s.availableAt-.01]}).ok, 'early fix accepted');

  const t = national.peak;
  const fast = action('capture', national.asset, national.pir, 'EO', t);
  requireThat(!fast.commercial && fast.availableAt === t && fast.visible === 1, 'national exposure');
  const sheet = ask('worksheet', {shot:fast.id, t});
  requireThat(sheet.observables.length >= 3, 'missing interpretation questions');
  const draft = {pir:fast.pir, action:'QUALIFY', reading:'CONSISTENT', certainty:'PROBABLE', channel:'COURIER',
    cites:[fast.id], limits:['single'], comment:'Two structures appear on separate pads. One pass is available.'};
  requireThat(ask('draft', {draft, t}).problems.length, 'draft accepted without findings');
  const answers = sheet.observables.map(({id,prompt,options}) => ({id, prompt, answer:options[0]}));
  action('updateShot', fast.id, {finding:{answers, note:'Two positions visible.', t}});
  const preview = ask('draft', {draft, t});
  same(preview.problems, [], 'draft validation');
  const {report} = action('fileReport', draft, t);
  same(report.text, preview.text, 'filed report');
  same(report.delivery.at, t+21600, 'courier arrival');

  const at = s.availableAt;
  requireThat(ask('worksheet', {shot:s.id, t:at}).observables.length, 'commercial worksheet after delivery');
  const fix = action('markFix', s.id, s.ref, at).fix;
  same(ask('fixes', {pir:s.pir,t:at}).estimate.datum.id, fix.id, 'fix selection');
  action('clearFix', s.id, at+1);
  same(ask('fixes', {pir:s.pir,t:at+1}).fixes, [], 'fix withdrawal');
  action('escalate', s.pir, at+2);
  const after = ask('read', {t:at+2});
  same(after.extensions, world.meta.escalations-1, 'remaining extensions');
  same(after.pirs[0].deadline, opening.pirs[0].deadline+world.meta.extension_hours*3600, 'extended deadline');
  requireThat(!request('action', {action:'escalate', args:[s.pir,at+3]}).ok, 'duplicate extension accepted');
  const save = ask('save').save;
  const assessment = ask('assess', {t:world.duration});
  requireThat(assessment.score > 0 && assessment.components.length === 9, 'complete score breakdown');
  ask('open', {world, save, t:at+3});
  same(ask('save').save, save, 'restored decision log');
  same(ask('assess', {t:world.duration}), assessment, 'restored score and evidence');
}

function checkRestart(world) {
  const start=ask('open',{world});
  const empty=ask('save',{t:0,high:0});
  const id=start.pirs[0].id;
  action('fileReport',{pir:id,action:'WITHHOLD',comment:'Awaiting imagery.'},0);
  const held=ask('cue',{mode:'manual',high:60,t:60,hold:{passes:'all',events:true}});
  const previous=ask('save',{t:0,high:held.t});
  const end=ask('assess',{t:world.duration});
  requireThat(previous.save.reports.length===1 && previous.save.seq>0,'restart prior watch');
  same(ask('open',{world,save:null,t:0}),start,'restart exact exercise opening');
  same(ask('save',{t:0,high:0}),empty,'restart fresh decisions and cues');
  ask('open',{world,save:previous.save,t:held.t});
  ask('cue',{mode:'restore',high:held.t,t:held.t,saved:previous.cues,hold:{passes:'all',events:true}});
  same(ask('save',{t:held.t,high:held.t}),previous,'previous watch and active cue');
  same(ask('assess',{t:world.duration}),end,'previous final score and report');
}

globalThis.testWatch = raw => {
  requireThat(typeof window === 'undefined' && typeof document === 'undefined' && typeof WebGLRenderingContext === 'undefined',
    'the rules require a standalone context');
  const world = JSON.parse(raw);
  const heavy = world.meta.load === 'heavy';
  same(world.seed, heavy ? 14 : 42, 'exercise seed');
  same(world.pirs.length, heavy ? 8 : 6, 'load');
  checkSchedule(world);
  checkRestart(world);
  checkOrbitData(world);
  if (!heavy) {
    checkDepartures(world);
    checkPreemption(world);
    checkDeliveries(world);
  }
  return 'Apple JavaScriptCore passed ' + world.meta.load + ' watch ' + world.id + ' at ' + world.epoch;
};

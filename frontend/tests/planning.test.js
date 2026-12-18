import test from 'node:test';
import assert from 'node:assert/strict';
import {world, newGame} from './helpers.js';
import {eventIndex} from '../src/timeline.js';
import {availableLook, planningEvents, deadlineUpdate, crewNoticeActive, crewNoticeActions, reportLabel, needsReport, workflow} from '../src/workflow.js';
import {arrivalText, filedStatus, copyForResend, sourceGroups, sourceCounts} from '../src/report-desk.js';
import {accessList, satelliteLook, supportOf, TIERS, levelRank} from '../src/sensors.js';
import {fit, taskingHtml, sensorTaskingHtml, passRows, passWindow} from '../src/tasking-ui.js';
import {taskingOptions, requirementState} from '../src/game.js';

test('a changed deadline only cites information known at the time of the brief', () => {
  const p = {baseDeadline:61200, changes:[{t:36000,deadline:50400},{t:44000,deadline:64800}]};
  assert.equal(deadlineUpdate(p,35999), '');
  assert.equal(deadlineUpdate(p,36000), 'Moved up from D1 1700Z');
  assert.equal(deadlineUpdate(p,44000), 'Extended from D1 1400Z');
  assert.equal(deadlineUpdate(p,43999), 'Moved up from D1 1700Z');
  assert.equal(deadlineUpdate(p,30000), '');
});

test('planning capability claims match a clear exposure, including radar, IR and darkness', () => {
  for (const pir of world.pirs) for (const mode of ['EO','IR','SAR','ISAR']) {
    for (const [i,tier] of TIERS.entries()) {
      const shot = {mode, gsd:[4,2,.8,.2][i], visible:1, pir:pir.id};
      const actual = supportOf(pir,shot);
      const shown = fit(pir,mode,tier);
      assert.equal(shown.tone === 'green',levelRank(actual.level) >= levelRank(pir.level), [pir.id,mode,tier]);
      if (actual.level === 'none') assert.equal(shown.tone,'red');
    }
    assert.equal(fit(pir,'EO','very_high',true).tone,'red');
  }
});

test('late arrival shows no time to collect even with enough fuel, with full limits kept under details', () => {
  const game = newGame();
  const p = world.pirs.find(p => !p.moving && !p.issued), late = {...p,deadline:1};
  const a = world.assets.find(a => a.id==='MQ9-1');
  const [option] = taskingOptions(world,game.sim,a,late,0);
  assert.ok(option.fuel.seconds > 0 && option.eta > late.deadline);
  const {aircraft,sats}=taskingHtml(world,game,late,0,a.id);
  assert.match(aircraft,/After deadline/);
  assert.match(aircraft,/Time to collect<b>None/);
  assert.match(aircraft,/details data-forecast/);
  assert.match(aircraft,/m per pixel/);
  assert.equal(sats,undefined);
  const panel = sensorTaskingHtml(world,game,a,[late],0);
  assert.match(panel,/after deadline/);
  assert.match(panel,/Time to collect <b>None/);
});

test('the FPV and global retasking panels agree on time left for collection and radar alternatives', () => {
  const game = newGame(), t = 3452;
  const reaper = world.assets.find(a => a.id === 'MQ9-3');
  assert.ok(game.order(reaper.id,'PIR-3','close',0).ok);
  const p = game.sim.pirs.find(p => p.id === 'PIR-2');
  const [option] = taskingOptions(world,game.sim,reaper,p,t);
  assert.ok(option.fuel.leave > p.deadline);
  const minutes = Math.floor((p.deadline - option.eta) / 60);
  const duration = Math.floor(minutes/60) + ' h ' + String(minutes%60).padStart(2,'0') + ' min';
  for (const html of [sensorTaskingHtml(world,game,reaper,[p],t),taskingHtml(world,game,p,t,reaper.id).aircraft]) {
    assert.equal(html.match(/Time to collect *<b>([^<]+)/)?.[1],duration);
    assert.match(html,/if clear · Also available SAR/);
    assert.match(html,/clear on arrival/);
  }
});

test('a sub-minute order cannot be issued twice in either planning view', () => {
  const game=newGame(), p=world.pirs.find(p=>!p.moving && !p.issued);
  const asset=world.assets.find(a => a.id==='MQ9-1'), t=239.5;
  assert.ok(game.order(asset.id,p.id,'close',t).ok);
  for(const id of [undefined,asset.id]) {
    const {aircraft}=taskingHtml(world,game,p,t,id);
    assert.match(aircraft,/Order accepted/);
    assert.match(aircraft,/data-task="MQ9-1" data-profile="close" disabled>Tasked/);
  }
  for(const pass of passRows(world,game,p,t,8)) if(pass.pass.dark) assert.equal(pass.fit.tone,'red');
});

test('channel status tracks delivery time, including a courier at the deadline', () => {
  const courier = {up:true, delay:3600};
  assert.equal(arrivalText(courier,3600,7200),'Arrives D1 0200Z');
  assert.match(arrivalText(courier,3601,7200),/after deadline/);
  assert.match(arrivalText({up:false,until:3600,cause:'Weather'},60,7200),/Down until D1 0100Z · Weather/);
  assert.match(arrivalText({up:true,delay:0},7201,7200),/immediately · after deadline/);
});

test('a filed report changes from in transit to delivered at the actual arrival time', () => {
  const delivered = {action:'DISSEMINATE', delivery:{status:'delivered', at:7200, onTime:true}};
  assert.equal(filedStatus(delivered,7199.99),'in transit, arrives D1 0200Z');
  assert.equal(filedStatus(delivered,7200),'delivered D1 0200Z');
  const late = {...delivered, delivery:{...delivered.delivery, onTime:false}};
  assert.match(filedStatus(late,7200),/after deadline/);
  assert.equal(filedStatus({delivery:{status:'failed_channel_down',at:null}},8000),'not delivered · channel down');
  assert.equal(filedStatus({action:'WITHHOLD'},8000),'withheld');
  assert.match(filedStatus({action:'ESCALATE'},8000),/extension/);
});

test('the two parts of a report distinguish held, exploited and cited sources', () => {
  const p = world.pirs.find(p => p.parts);
  const groups = sourceGroups(p);
  assert.deepEqual(groups, [[p.id,p.parts.fixed.name],[p.parts.moving.target,p.parts.moving.name]]);
  assert.deepEqual(sourceGroups({id:'PIR-1'}),[['PIR-1','Sources']]);
  const sea = groups[1][0];
  assert.deepEqual(sourceGroups({...p, of:p.id, id:sea}),groups);
  const held = [{id:'A',pir:p.id,finding:{}},{id:'B',pir:p.id},{id:'C',pir:sea,finding:{}}];
  assert.equal(sourceCounts(held,['A','B'],p.id),'1 of 2 exploited · 1 cited');
  assert.equal(sourceCounts(held,['A'],sea),'1 of 1 exploited · 0 cited');
  assert.equal(sourceCounts(held,['A','C'],sea),'1 of 1 exploited · 1 cited');
  assert.equal(sourceCounts(held.slice(0,2),['A'],sea),'No imagery held');
});

test('a last contact is useful even when the reporting aircraft can no longer be tasked', () => {
  for (const kind of ['on_station','contact','contact_lost','crew_search','search_exhausted','search_suspended']) {
    for (const at of [null,{lost:true},{damaged:true}]) assert.deepEqual(crewNoticeActions(kind,at),['requirement']);
  }
  assert.deepEqual(crewNoticeActions('contact',{}),['operate','requirement']);
  assert.deepEqual(crewNoticeActions('contact_lost',{}),['task','requirement']);
  assert.deepEqual(crewNoticeActions('crew_search',{}),['watch','hold']);
});

test('dark optical accesses stay out of the live collection cues', () => {
  const game=newGame();
  let dark=0, daylight=0;
  for (const p of game.sim.pirs) for (const pass of accessList(world,p,p.issued,p.deadline)) {
    const sat=world.satellites.find(s=>s.id===pass.sat);
    if (pass.tca>=p.deadline || sat.sensor!=='EO') continue;
    const ready=availableLook(world,game.sim,sat,p,pass.tca);
    if (pass.dark) { assert.equal(ready,false); dark++; }
    else if(ready) daylight++;
  }
  assert.ok(dark && daylight);
});

test('simultaneous notices and seeks use matching boundaries in the planner', () => {
  const notices = [0,12,12,12,14.5,19,35].map(t=>({t}));
  for (const t of [-1,0,9.5,12,35,180,14.5,1,12]) {
    assert.equal(eventIndex(notices,t,true),notices.filter(c=>c.t<t).length);
    assert.equal(eventIndex(notices,t),notices.filter(c=>c.t<=t).length);
  }
  assert.equal(eventIndex([],0),0);
});

test('planning refreshes on new deadlines, delivery and rewind even without an alert', () => {
  const game = {
    sim:{pirs:[{issued:0, baseDeadline:620,changes:[{t:195,deadline:544}]}]},
    log:{shots:[{t:163.6}],reports:[{t:251,delivery:{at:378.4}},{t:426}]},
  };
  const times=planningEvents(game,[{t:73,pass:{end:195}},{t:195,event:{end:207}}]);
  assert.deepEqual(times.map(e=>e.t), [0,73,163.6,195,207,251,378.4,426,544,620]);
  for (const at of [195,378.4,544,251,163.6]) {
    assert.equal(eventIndex(times,at),eventIndex(times,at-0.01)+1);
  }
});

test('the dock and collection plan react to a jam when it begins without revealing future Red actions', () => {
  const g = newGame(), p = g.sim.pirs.find(q => q.id==='PIR-3');
  const coming = t => workflow(world,g,t).find(step => step.id==='tasking').detail;
  const link = t => passRows(world,g,p,t,8).find(row => row.sat.id==='CAPELLA-14');
  assert.equal(link(28859).status.down,false);
  assert.match(coming(28859),/CAPELLA-14 .*1036Z/);
  assert.equal(link(28860).status.down,true);
  assert.equal(link(28860).fit.text,'No access');
  assert.doesNotMatch(coming(28860),/CAPELLA-14/);
  assert.match(coming(28859),/CAPELLA-14/);
  const {sat,pass,status} = link(28860);
  const overlap = {...pass,end:status.until+60};
  const restored = passWindow(world,g.sim,sat,28860,overlap);
  assert.equal(restored.status.down,false);
  assert.equal(restored.start,status.until);
});

test('past the optical peak, only the resolution still available is advertised', () => {
  const g=newGame(), p=g.sim.pirs.find(q => q.id==='PIR-1');
  const passAt = t => passRows(world,g,p,t,14).find(row => row.sat.id==='LEGION-4');
  const peak=passAt(0), last=peak.pass.end-1, remaining=passAt(last);
  assert.ok(remaining.pass.gsd > peak.pass.gsd);
  assert.equal(remaining.pass.gsd,satelliteLook(world,peak.sat,p,last).gsd);
  assert.equal(passAt(0).pass.gsd,peak.pass.gsd);
});

test('an early satellite pass can still deliver too late for Yulin', () => {
  const game=newGame(), p=game.sim.pirs.find(p=>p.key==='SORTIE');
  const rows=passRows(world,game,p,0,8);
  const early=rows.find(r=>!r.late && r.deliveryLate && !r.sat.national);
  assert.ok(early);
  assert.ok(early.receipt>p.deadline);
  assert.equal(early.receipt-early.pass.start,world.meta.commercial_latency_hours*3600);
  const active=passRows(world,game,p,early.pass.tca,8).find(r=>r.sat.id===early.sat.id);
  assert.ok(active.receipt>early.receipt);
  assert.match(taskingHtml(world,game,p,0).sats,/After deadline/);
  assert.ok(rows.some(r=>r.sat.national && r.receipt===r.pass.start));
});

test('late and failed deliveries remain actionable until a supplement or extension resolves them', () => {
  const game = newGame(), pir = 'PIR-2', t = 19800;
  const due = requirementState(world,game,pir,t).pir.deadline;
  const current = (now=t) => requirementState(world,game,pir,now);
  const dock = () => workflow(world,game,t).find(s => s.id === 'report');
  const report = {pir, t, action:'QUALIFY', limits:['CLOUD'], cites:['IMG-001'], comment:'Partial view.'};
  const failed = game.fileReport({...report,id:'RPT-001',delivery:{status:'failed_channel_down',at:null}});
  assert.equal(needsReport(current()),true);
  assert.equal(dock().next,true);
  assert.match(dock().status,/to resend/);
  const draft = copyForResend(failed);
  assert.equal(draft.channel,'');
  assert.equal(draft.delivery,undefined);
  assert.equal(draft.id,undefined);
  assert.deepEqual(draft.limits,failed.limits);
  draft.cites.push('IMG-002');
  assert.equal(failed.cites.length,1);

  const dispatch = game.fileReport({...report,id:'RPT-002',delivery:{status:'delivered',at:due+1,onTime:false}});
  assert.match(reportLabel(current()),/ARRIVE LATE/);
  assert.match(dock().status,/to resend/);
  assert.match(filedStatus(dispatch,t,due),/after deadline/);
  assert.equal(game.escalate(pir,t+1).ok,true);
  const extended = current(t+1);
  assert.equal(needsReport(extended),false);
  assert.equal(reportLabel(extended),'IN TRANSIT');
  assert.doesNotMatch(filedStatus(dispatch,t+1,extended.pir.deadline),/after deadline/);
  assert.equal(reportLabel(current(due+1)),'REPORTED');
  assert.equal(needsReport(current(t)),true); // replay before the extension
  assert.match(filedStatus(dispatch,t,current(t).pir.deadline),/after deadline/);
  assert.equal(dispatch.delivery.onTime,false); // saved dispatch is unchanged
});

test('live crew actions retire after search, retask or deadline without losing historical reports', () => {
  const game = newGame(), asset = 'MQ9-1', pir = 'PIR-1';
  assert.ok(game.order(asset,pir,'close',0).ok);
  const event = kind => game.sim.events.find(e => e.asset === asset && e.kind === kind);
  const contact = event('contact'), search = event('crew_search');
  assert.ok(crewNoticeActive(game.sim,search,search.t));
  assert.equal(crewNoticeActive(game.sim,search,contact.t),false);
  assert.ok(crewNoticeActive(game.sim,contact,contact.t));
  const due = requirementState(world,game,pir,contact.t).pir.deadline;
  assert.equal(crewNoticeActive(game.sim,contact,due),false);
  assert.ok(game.order(asset,'PIR-3','close',contact.t+10).ok);
  const lost = event('contact_lost');
  assert.ok(crewNoticeActive(game.sim,contact,lost.t-.01));
  assert.equal(crewNoticeActive(game.sim,contact,lost.t),false);
  assert.equal(event('contact').t,contact.t);
});

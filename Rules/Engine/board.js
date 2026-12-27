// The native board uses the browser watch's own labels, order and deadlines.
// Everything below is a read at t, including the optional planning dialog.
import {pirsAt, targetsAt, requirementState, aircraftAt, satelliteStatus, targetsFor, taskingBlock,
  fuelLimit, crewAt, span, taskingOptions, fixesOn} from './src/game.js';
import {isAircraft,isSatellite,modesOf,passesFor,TIER_TEXT,MODE_TEXT} from './src/sensors.js';
import {workflow,availableLook,deadlineUpdate,reportLabel,reportLate,needsReport,collectorTask,passRows,planSummary,hm} from './workflow.js';
import {fit} from './pass-plan.js';
import {feedAccess} from './src/feed-access.js';
import {dtg,pct} from './src/geo.js';
import {reportText, STOPPED_KN} from './src/tracks.js';
import {nextBriefHour} from './src/weather-field.js';

const shortType=a=>(a.roster?.type||a.type||'').split(' (')[0];
const partName=p=>p.parts?(p.of?p.parts.moving.name:p.parts.fixed.name):'';
const order=(a,b)=>a.deadline-b.deadline||a.priority-b.priority;

export function boardAt(w,game,t,req) {
  const world=()=>w,sim=()=>game.sim,S={game};
  const openTargets=t=>targetsAt(game.sim,t).filter(p=>t<p.deadline);
function assetStatus(asset, t, {targets, at: sampled} = {}) {
  if (isSatellite(asset)) {
    const s = satelliteStatus(world(), sim(), asset, t);
    if (s.down) return `${s.why} · until ${dtg(s.until).slice(3)}`;
    const live = targets ?? targetsFor(world(), sim(), asset, t);
    if (live.length) return `In access · ${live.map(x => x.pir.id + (x.look.dark ? ' (no daylight)' : '')).join(', ')}`;
    const next = nextAccess(asset, t);
    return next ? `Next access ${next.pir.id} at ${dtg(next.pass.start).slice(3)}` : 'No further access to an open PIR';
  }
  const at = sampled ?? aircraftAt(sim(), asset.id, t), pir = at.pir ? ' · ' + at.pir : '';
  if (at.lost) return 'Shot down';
  const leave = at.phase === 'station' ? fuelLimit(asset, at.launchedAt, at) : null;
  // on station for a subject under way: what its crew is doing, in the crew's words
  const crew = at.phase === 'station' ? crewAt(sim(), asset.id, t) : null;
  if (crew?.words) return crew.words + (leave != null ? ` · fuel until ${dtg(leave).slice(3)}` : '');
  if (leave != null) return `On station${pir} · fuel until ${dtg(leave).slice(3)}`;
  if (at.phase === 'queued') return `Runway ${at.runway} · queued until ${dtg(at.launchAt)}${pir}`;
  return {parked: at.readyAt > t ? `Not ready until ${dtg(at.readyAt).slice(3)}` : `Ready · ${asset.home.name}`, turnaround: `Refueling and maintenance until ${dtg(at.readyAt).slice(3)}`, repair: `In repair until ${dtg(at.readyAt).slice(3)}`,
    transit: `En route${pir}${at.eta ? ' · ETA ' + dtg(at.eta).slice(3) : ''}`, station: `On station${pir} · ${at.profile === 'close' ? 'close orbit' : 'stand-off'}`, hold: `Turned away${pir} · holding`,
    holding: `Holding · ${asset.holding?.name || 'on patrol'}`, rtb: at.damaged ? 'Mission-killed · RTB' : at.fuelReturn ? 'RTB for fuel' : 'RTB'}[at.phase] || '';
}
// The quick chooser, selected aircraft and planning roster must agree
// with the checks on the actual order, even between runway events.
function taskControl(a, at, task, t) {
  const reason = taskingBlock(sim(),a,at,t);
  const word = at.lost ? 'Lost' : reason ? 'Review' : task || at.airborne ? 'Retask' : 'Task';
  const detail = reason && !['repair','turnaround'].includes(at.phase) ? reason
    : task?.detail || assetStatus(a,t,{at});
  return {word, reason, detail};
}
function nextAccess(sat, t) {
  let best = null;
  for (const pir of openTargets(t)) for (const pass of passesFor(world(), sat, pir)) if (pass.end > t && pass.start < pir.deadline && (!best || pass.start < best.pass.start)) { best = {pass, pir}; break; }
  return best;
}
function left(seconds) { return seconds <= 0 ? 'LTIOV PASSED' : seconds < 3600 ? `${Math.ceil(seconds / 60)} MIN LEFT` : `${(seconds / 3600).toFixed(1)} H LEFT`; }
function aheadText(w, t, duration) {
  const open = pirsAt(sim(), t).filter(p => p.deadline > t && needsReport(requirementState(w, S.game, p.id, t))).sort((a, b) => a.deadline - b.deadline)[0];
  const next = nextBriefHour(w, t);
  return [open ? `Next due ${open.id} ${dtg(open.deadline).slice(3)}, in ${span(open.deadline - t)}` : 'Nothing due',
    next == null ? null : `METOC ${dtg(next * 3600).slice(3)}`, `${span(Math.max(0, duration - t))} left`].filter(Boolean).join(' · ');
}

  const steps=workflow(w,game,t,{read:new Set(req.read||[])});
  const pirs=pirsAt(sim(),t),targets=targetsAt(sim(),t),live=openTargets(t).sort(order);
  const marks=[...w.meta.metoc_hours.filter(h=>h>0).map(h=>({t:h*3600,label:'WX'})),
    ...pirs.filter(p=>p.deadline<=w.duration).map(p=>({t:p.deadline,label:p.id,due:true}))].sort((a,b)=>a.t-b.t);
  for (const [i,m] of marks.entries()) {
    if(m.t>w.duration*.95)m.left=true;
    const before=marks[i-1];
    if(!before || m.t-before.t>=w.duration*.08)continue;
    if(before.kept || before.left)m.raised=true;else before.left=true;
    m.kept=true;
  }
  const events=sim().events.filter(e=>e.t<=t && e.kind!=='metoc').map(({t,side})=>({t,side}));
  const summary={steps,marks,events,ahead:aheadText(w,t,w.duration),
    date:new Date(Date.parse(w.epoch)+t*1000).toISOString().slice(0,10)+' · '+dtg(t)};
  // Reuse the existing track statuses, feed eligibility and task controls.
  // A map selection must not start a sensor session or alter the replay.
  if(req.track) {
    const a=[...w.assets,...w.satellites].find(v=>v.id===req.track && (isAircraft(v)||isSatellite(v)));
    if(a) {
      const plane=isAircraft(a), at=plane?aircraftAt(sim(),a.id,t):null;
      const access=plane?feedAccess(w,sim(),a,t):null;
      const task=plane?taskControl(a,at,collectorTask(w,game,a,t,at),t):null;
      const crew=!req.historical && at?.phase==='station'?crewAt(sim(),a.id,t):null;
      const commands=!crew?[]:crew.state==='holding'?[['reject','Not the subject']]:
        ['search','look','examine','waiting'].includes(crew.state)?[['hold','Stop search'],['datum','To the datum']]:
        [['search','Search'],...(crew.state==='held'?[['datum','To the datum']]:[])];
      summary.track={
        id:a.id,title:a.name+' · '+shortType(a),
        class:plane?a.roster.class+' · '+modesOf(a).join(' / '):
          a.sensor+' · '+(a.national?'NATIONAL':'COMMERCIAL ORDER')+' · AUTOMATIC ORBIT',
        status:assetStatus(a,t,{at})+(access?.state==='transit'?' · Sensor offline':
          access?.state==='range'?' · '+access.pir+' in range':''),
        feed:({transit:'Standby',lost:'Feed Lost',damaged:'Damaged'})[access?.state]||'Sensor',
        word:task?.word,lost:!!at?.lost,commands:commands.map(([word,label])=>({word,label}))
      };
    }
  }
  if(!req.panel && !req.dialog)return summary;
  if(req.dialog==='reports') {
    // Original reportMenu in 98f2c95. One report answers the parent
    // requirement even when the two collection targets are separate.
    const reports=[...pirs].sort((a,b)=>Number(t>=a.deadline)-Number(t>=b.deadline)||order(a,b)).map(p=>{
      const st=requirementState(w,game,p.id,t);
      const exploited=st.held.filter(x=>x.finding).length;
      const retry=t<p.deadline&&st.latest&&needsReport(st);
      let evidence=exploited?exploited+' exploited image'+(exploited===1?'':'s')+' to cite':
        st.held.length?st.held.length+' held · none exploited':'No imagery held yet';
      if(st.pending.length)evidence=(st.held.length?evidence+' · ':'')+st.pending.length+' on order';
      const delivery=st.status==='in transit'?' · ETA '+dtg(st.latest.delivery.at):'';
      return {id:p.id,priority:p.priority,sector:p.sector_name,title:p.title,exploited,evidence,
        closed:t>=p.deadline,risk:!!retry||reportLate(st),due:'LTIOV '+dtg(p.deadline)+' · '+left(p.deadline-t),
        status:reportLabel(st)+(st.latest?' · '+st.latest.id:'')+delivery,
        action:retry?'Resend…':st.latest?'Supplement':'Report'};
    });
    return {...summary,reports};
  }
  const fleet=w.assets.filter(isAircraft),sats=w.satellites.filter(isSatellite);
  const planes=fleet.map(a=>{
    const at=aircraftAt(sim(),a.id,t),task=collectorTask(w,game,a,t,at);
    const access=feedAccess(w,sim(),a,t);
    const control=taskControl(a,at,task,t);
    const phase=task?.detail||({parked:'Parked · '+a.home.name,holding:'Holding · Philippine Sea',
      transit:'En route',station:'On station',hold:'Turned away',rtb:at.fuelReturn?'RTB for fuel':'Returning to base',
      turnaround:'Refueling and maintenance',repair:'In repair'}[at.phase]||'');
    return {id:a.id,name:a.name,type:shortType(a),note:a.quality_note||a.description||'',
      route:at.lost?'Lost':(task?.pir?task.pir+' · ':'')+phase,
      dispatch:!control.reason&&at.phase==='parked'&&!task?'Ready':task?.pir&&task.detail?task.pir+' · '+control.detail:control.detail,title:a.name+' · '+shortType(a),task,
      profile:task?.profile??at.profile,home:a.home.name,profiles:Object.values(a.profiles).map(p=>p.label).join(' / '),
      word:control.word,detail:control.detail,
      feed:({transit:'Standby',lost:'Feed Lost',damaged:'Damaged'})[access.state]||'Sensor',
      recall:task?.stage==='recall'?'':at.phase==='queued'?'Cancel launch':at.airborne&&!at.damaged&&at.phase!=='rtb'?'Return to base':'',
      retask:!!task||!!at.airborne,lost:!!at.lost};
  });
  const satellites=sats.map(a=>({id:a.id,name:a.name,title:a.name+' · '+a.sensor+(a.national?'':' · commercial'),
    detail:assetStatus(a,t),feed:'Sensor'}));
  const taskCount=planes.filter(a=>a.task?.pir).length;
  const card=p=>{
    const root=p.of||p.id,st=requirementState(w,game,root,t),closed=t>=p.deadline;
    const mate=p.parts && targets.find(q=>p.of?q.id===p.of:q.of===p.id);
    const exploited=st.held.filter(s=>s.finding).length;
    const tasked=closed?0:planes.filter(a=>a.task?.pir&&(a.task.pir===p.id||a.task.pir===mate?.id)).length;
    const evidence=st.held.length?st.held.length+' held · '+exploited+' exploited':'No imagery yet';
    const est=p.aim?.(t);
    const fixes=est?fixesOn(game,p.id,t).length:0;
    const message=est?[
      p.of?partName(p)+'.':'Subject under way.',reportText(est.report,p.motion).replaceAll('\n',' '),
      'Your estimate at '+dtg(t)+': '+Math.abs(est.lat).toFixed(2)+'°'+(est.lat>=0?'N':'S')+' '+Math.abs(est.lon).toFixed(2)+'°'+(est.lon>=0?'E':'W')+',',
      est.kn<STOPPED_KN?'no way on.':String(Math.round(est.course)).padStart(3,'0')+'° at '+Math.round(est.kn)+' kt.',
      'Within '+Math.round(est.radiusKm)+' km · '+fixes+' fix'+(fixes===1?'':'es')+' held.'
    ].join(' '):'';
    return {id:p.id,title:p.title,harbour:p.parts?.fixed.id==='harbour',priority:p.priority,question:p.question,closed,left:left(p.deadline-t),
      due:dtg(p.deadline),issued:dtg(p.issued),issue:st.pir.inject_text,level:p.level,tier:TIER_TEXT[p.min_res],
      estimate:est?{message,lat:est.lat,lon:est.lon,radius:Math.round(est.radiusKm),kn:est.kn,course:est.course,fixes}:null,
      lat:est?.lat??p.lat,lon:est?.lon??p.lon,sector:p.sector_name,asks:p.asks==='works'?'Site activity':p.asks,
      resolution:w.meta.res_tiers[p.min_res]?.replace(/^[^,]+, /,'')||TIER_TEXT[p.min_res],
      part:partName(p),mate:mate?.id,other:mate?partName(mate):'',update:deadlineUpdate(p,t),
      evidence:evidence+(st.pending.length?' · '+st.pending.length+' on order':'')+(tasked?' · '+tasked+' tasked':''),
      inventory:st.held.length+' held · '+exploited+' exploited · '+st.pending.length+' on order',
      latest:st.latest?st.latest.id+' · Filed '+dtg(st.latest.t):'No report filed',
      lastShot:st.held.length?'Latest exposure '+dtg(Math.max(...st.held.map(s=>s.t))):'No imagery delivered yet',
      status:reportLabel(st),late:reportLate(st),report:!closed&&st.latest&&needsReport(st)?'Resend…':st.latest?'Supplement':'Report',
      reportID:st.latest?.id,root};
  };
  const cards=[...pirs.filter(p=>t<p.deadline).sort(order),...pirs.filter(p=>t>=p.deadline)].map(card);
  const active=cards.filter(c=>!c.closed).length;
  const rows=(p,count)=>passRows(w,game,p,t,count).map(r=>({
    id:p.id+'/'+r.sat.id+'/'+r.pass.start,asset:r.sat.id,pir:p.id,name:r.sat.name,mode:r.pass.mode,
    provider:r.sat.national?'national':'commercial order',down:r.status.down,why:r.status.why,
    start:r.start,end:r.pass.end,peak:r.pass.tca,when:dtg(r.start).slice(3),late:r.late,
    recovered:r.start>r.pass.start,provisional:r.provisional,gsd:r.pass.gsd.toFixed(2)+' m',fit:r.fit,
    elev:Math.round(r.pass.maxElevation)+'°',dark:r.pass.dark,clear:r.pass.dark?'night':r.cloud==null?'n/a':pct(r.cloud),
    delivery:r.status.down?'Unavailable':r.delay?dtg(r.receipt):'Immediate',delay:r.delay,deliveryLate:r.deliveryLate,
    risk:r.risk?.p?(r.pass.mode==='EO'?'laser ':'jammer ')+pct(r.risk.p):'—',site:r.risk?.parts?.[0]?.name
  }));
  const schedule=req.panel==='collect'?live.flatMap(p=>rows(p,4).filter(r=>!r.late)).sort((a,b)=>a.start-b.start).slice(0,10):[];
  const reply={...summary,cards,active,planes,satellites,taskCount,targets:live.map(p=>p.id),schedule};
  if(!req.dialog)return reply;
  const p=targets.find(q=>q.id===req.pir);
  if(req.dialog==='aircraft')reply.plane=planes.find(a=>a.id===req.asset);
  if(p)reply.subject=card(p);
  if(req.dialog==='plan' && p && t<p.deadline) {
    reply.passes=rows(p,8);
    // The dock recommends one open PIR per collector. A specific plan
    // still lists every source in reach of this PIR, including overlaps.
    reply.available=[...fleet,...sats].filter(a=>availableLook(w,sim(),a,p,t)).map(a=>a.id);
  }
  if(req.dialog==='plan'||req.dialog==='aircraft') {
    const choices=req.dialog==='aircraft'?[...live].sort((a,b)=>a.priority-b.priority||a.deadline-b.deadline):p&&t<p.deadline?[p]:[];
    reply.routes=choices.flatMap(q=>planes.flatMap((a,i)=>{
      if(req.dialog==='aircraft' && req.asset!==a.id)return [];
      const options=taskingOptions(w,sim(),fleet[i],q,t).map(o=>{
        const same=a.task?.pir===q.id && a.profile===o.profile;
        const base={profile:o.profile,blocked:o.blocked,label:o.label,same,fuel:o.returnOnly,canHold:!!o.search};
        if(o.blocked||same)return base;
        const summary=planSummary(q,o,false);
        const seek=o.search;
        // The expanded forecast uses the same recognition limits as the
        // primary look and every alternative in the original tasking UI.
        const sensor=(mode,result)=>MODE_TEXT[mode]+' · '+(result.ok
          ? result.gsd.toFixed(2)+' m per pixel · '+TIER_TEXT[result.tier]+' resolution · '+fit(q,mode,result.tier,result.dark).text
          : result.why||'Outside sensor range');
        const alerts=[], warnings=[];
        if(o.risk.warned)alerts.push('OPFOR reconnaissance at '+a.home+' alerted local defences.');
        if(o.risk.alerts)alerts.push('Defences on alert after '+o.risk.alerts+' earlier detection'+(o.risk.alerts===1?'':'s')+'.');
        if(o.severe)warnings.push('Severe convection forecast on arrival.');
        if(o.denied)warnings.push('Aircraft will be turned away over '+w.sectors[q.sector].name+' until '+dtg(o.deniedUntil)+'.');
        return {...base,...summary,
          search:seek?'Estimate within '+Math.round(seek.radiusKm)+' km · sensor reaches '+Math.round(seek.reachKm)+' km'+(seek.widestKm>seek.reachKm+.5?', '+seek.widestMode+' '+Math.round(seek.widestKm)+' km':'')+'. '+(seek.crew?'Crew search with '+seek.crew.words+' · '+Math.round(seek.crew.sweepKm)+' km sweep.':'Crew searches once a sensor can see.'):'',
          alert:alerts.join(' '),arrival:dtg(o.eta),distance:Math.round(o.distanceKm)+' km',
          mode:o.look.mode,gsd:o.look.ok?o.look.gsd.toFixed(2)+' m':'—',clear:o.cloud?pct(o.cloud.first)+' clear on arrival':'All weather',
          ingress:pct(o.risk.ingress)+' on arrival',risk:pct(o.risk.p)+' over 6 h',why:o.risk.why,
          runway:o.queue?'Runway '+o.queue.runway+(o.queue.queueFor?' · behind '+o.queue.queueFor:'')+' · release '+dtg(o.queue.launchAt)+' (+'+Math.ceil((o.queue.launchAt-t)/60)+' min)':'',
          warning:warnings.join(' '),
          height:o.height?.climbing?'Arrives while climbing at '+o.height.km.toFixed(1)+' km. Reaches '+o.height.cruiseKm.toFixed(1)+' km by '+dtg(o.height.cruiseAt)+'. Resolution uses arrival altitude.':'',
          cloud:o.cloud?'Clear line of sight at '+Math.round(o.look.elevation)+'° elevation · '+pct(o.cloud.first)+' on arrival'+((!o.fuel||o.fuel.seconds>=14400)&&o.eta+14400<=q.deadline?' · '+pct(o.cloud.fourHours)+' for a clear look within 4 h':''):'',
          consequences:o.risk.p?pct(o.risk.killShare)+' chance of loss if hit.':'',
          limits:[sensor(o.look.mode,o.look),...o.others.map(x=>sensor(x.mode,x.look))],
          fuelLimit:o.fuel?o.fuel.hours+' h endurance · up to '+hm(o.fuel.seconds)+' on station · depart orbit by '+dtg(o.fuel.leave)+' for '+a.home+'.':''};
      });
      return [{...a,pir:q.id,request:q.title,question:q.question,priority:q.priority,due:dtg(q.deadline),options}];
    }));
  }
  return reply;
}

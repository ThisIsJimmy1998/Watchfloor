// Final-only. Replay is an index over the resolved watch, never a second simulation.
import {aircraftAt,redStages} from './src/game.js';
import {truthAt} from './src/tracks.js';
import {groupAt} from './src/maritime-routes.js';
import {dtg} from './src/geo.js';
import {eventTitle} from './cues.js';
import {deliveryAt} from './src/scoring.js';
import {whiteExtension} from './src/white-cases.js';
import {redReason} from './src/agent-cells.js';

function pin(p,place) {
  return Number.isFinite(p?.lat) && Number.isFinite(p?.lon) ? {lat:p.lat,lon:p.lon,place} : {};
}

export function debriefReplay(world,game,t) {
  if (t!==world.duration) throw new Error('The watch is still running.');
  const {sim,log}=game, events=[], sectors=Object.values(world.sectors);
  const lanes=['Watch','Flights','Imagery','Reports','OPFOR'];
  const assetName=id=>world.assets.find(a=>a.id===id)?.name || id;
  const subject=(id,time)=>{
    const p=sim.pirs.find(r=>r.id===id);
    return p ? pin(truthAt(world,p,time),p.title) : {};
  };
  function add(lane,time,title,detail,location={},extra={}) {
    if (time>=0 && time<=t) events.push({lane,t:time,title,detail,...location,...extra});
  }
  // Use the same flattening order as redOrders. Orbital measures name the
  // sector of interest, not the position of a spacecraft or a ground station.
  const at=redStages(world);
  const stages=world.doctrine.stages.slice(0,3).map(({key},stage)=>{
    const moves=[];
    for (const order of sim.red.filter(r=>r.stage===key)) for (const m of order.moves) {
      const outage=sim.satOutages.find(o=>o.sat===m.target && o.from===m.from);
      const sector=world.sectors[m.target] || world.sectors[outage?.sector] ||
        world.sectors[/\bover sector ([A-Z])\b/.exec(m.rationale)?.[1]];
      const site=sector || world.bases[m.target];
      const loc=m.type==='REROUTE' ? pin(groupAt(sim,m.target,order.t),m.target) : pin(site,site?.name);
      const move=moves.length;
      moves.push({t:order.t,from:m.from,until:outage?.until ?? m.until,calledOff:!!m.calledOff,...loc});
      add(4,order.t,m.label+' · '+m.target,redReason(log,order,m.rationale)+'\n\n'+m.effect,loc,{stage,move});
    }
    return {t:[0,at.blind,at.deny][stage],moves};
  });
  for (const e of sim.events) {
    const site=world.sectors[e.sector] || world.bases[e.base] || world.asat.find(p=>p.id===e.site);
    const aircraft=aircraftAt(sim,e.asset,e.t);
    const where=aircraft ? pin(aircraft,assetName(e.asset)) : site ? pin(site,site.name) : subject(e.pir,e.t);
    const lane=e.side==='red' || ['airspace_closed','counter_recon','threat','sat_interrupted'].includes(e.kind) ? 4 :
      e.side==='blue' ? 1 : 0;
    add(lane,e.t,eventTitle(e),e.detail,where,{loss:e.kind==='aircraft_lost'});
  }
  for (const o of log.orders) {
    const task=o.crew ? 'Crew · '+o.crew : o.rtb?'Return to base':o.pir+' · '+o.profile;
    add(1,o.t,assetName(o.asset)+' · '+task,o.id+'   /   '+task,
      o.rtb || o.crew ? pin(aircraftAt(sim,o.asset,o.t),assetName(o.asset)) : subject(o.pir,o.t));
  }
  for (const r of log.intercepts || []) if (r.choice && Number.isFinite(r.responded))
    add(1,r.responded,assetName(r.asset)+' · '+r.choice,'J-20 warning · '+r.pir+'\nResponse after '+Math.round(r.responded-r.t)+' seconds.',
      pin(aircraftAt(sim,r.asset,r.responded),assetName(r.asset)));
  for (const s of log.shots) {
    const status=s.bumped ? 'Order displaced' : s.availableAt>s.t ? 'Delivery '+dtg(s.availableAt) : 'Available immediately';
    const resolution=Number.isFinite(s.gsd) ? '   /   '+s.gsd.toFixed(2)+' m GSD' : '';
    const where=subject(s.pir,s.t);
    add(2,s.t,s.id+' · '+assetName(s.asset),s.pir+'   /   '+s.mode+resolution+'\n'+status,where);
    const versions=(log.worksheets?.[s.id]?.prior || []).map(v=>v.finding);
    if (s.finding) versions.push(s.finding);
    versions.forEach((f,i)=>{
      const body=(f.answers || []).map(a=>a.prompt+' · '+a.answer).join('\n');
      add(2,f.t,s.id+' · Worksheet '+(i+1),[body,f.note].filter(Boolean).join('\n\n') || s.pir,where);
    });
  }
  for (const f of log.fixes || []) add(2,f.t,f.pir+(f.clear?' · Fix cleared':' · Fix marked'),f.id+'   /   '+f.shot,pin(f,'Analyst fix'));
  for (const r of log.reports) {
    const via=r.channel ? '   /   '+r.channel : '';
    const deadline=sim.pirs.find(p=>p.id===r.pir)?.deadline ?? r.deadline;
    const ruling=r.action==='ESCALATE' && whiteExtension(sim,r.pir,r.t);
    const outcome=ruling ? {status:ruling.ruling,delivery:ruling.label+'\n'+ruling.reason} :
      r.action==='ESCALATE' ? {status:'extended',delivery:'LTIOV extension granted'} : deliveryAt(r,deadline,t);
    const stamp=['late','delivered'].includes(outcome.status) ? '   /   '+dtg(r.delivery.at) : '';
    const status=(r.retryOf ? '   /   Retry of '+r.retryOf : '')+'\n'+outcome.delivery+stamp;
    const refs=r.cites?.length ? '\n'+r.cites.join(' · ') : '';
    add(3,r.t,r.pir+' · '+r.action,r.id+via+status+refs+'\n\n'+(r.comment || r.reading || ''),subject(r.pir,r.t));
  }
  events.sort((a,b)=>a.t-b.t);
  // Keep the resolved aircraft trails small. Preserve phase transitions and
  // the exact loss time; never draw a line through ground time between sorties.
  const trails=[];
  for (const [id,ac] of sim.aircraft) {
    const times=new Set(ac.timeline.map(r=>r.t));
    for (let time=0;time<=t;time+=300) times.add(time);
    if (ac.lostAt!=null) times.add(ac.lostAt);
    const path=[];
    for (const time of [...times].sort((a,b)=>a-b)) {
      if (time>t) break;
      const p=aircraftAt(sim,id,time);
      if (p.airborne || path.at(-1)?.[3]) path.push([time,p.lat,p.lon,p.airborne]);
      if (p.lost) break;
    }
    if (path.length) trails.push({name:assetName(id),path});
  }
  return {events,lanes,stages,trails,sectors:sectors.map(s=>({...pin(s,s.name),id:s.id}))};
}

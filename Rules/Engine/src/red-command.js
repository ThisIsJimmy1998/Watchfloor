// The command post lives for one simulation replay. The seed and accepted
// choices are saved. The observation queue and plans are rebuilt from them.
import {roll, km, dtg} from './geo.js';
import {candidates} from './red-commander.js';
import {routeOptions} from './maritime-routes.js';
import {scoutPosition} from './red-sky.js';

export const PLAN_KEYS = ['screen','recon','disrupt','deceive','maneuver','balanced'];
const emphasis = {
  screen: ['FIGHTER_CAP','SAM_REDEPLOY','AIRBORNE_DENIAL','SURFACE_PICKET'],
  recon: ['UAS_RECON','SURFACE_PICKET'],
  disrupt: ['COMMS_DISRUPTION','DOWNLINK_DEGRADATION','SAT_INTERRUPTION'],
  deceive: ['DECEPTION'],
  maneuver: ['REROUTE','FIGHTER_CAP'],
  balanced: []
};
export function family(move) {
  return ({UAS_MALE:'UAS_RECON',UAS_HALE:'UAS_RECON',FIGHTER_RETASK:'FIGHTER_CAP',DECOY:'DECEPTION'})[move.type] ?? move.type;
}
export function pairAllowed(a,b) {
  return !!a && !!b && a.type !== 'HOLD' && b.type !== 'HOLD' && a.target !== b.target && family(a)!==family(b);
}

export function createRedCommand(seed) {
  const picture=new Map(), changes=new Map();
  let last=-Infinity, heard=0, queued=0;
  const waiting=[];
  const command={
    seed, linkChanged:false, plan:PLAN_KEYS[Math.floor(roll(seed,'command:plan')*PLAN_KEYS.length)],
    // Only delivered reports can wake the commander. Same-count refreshes
    // and the initial flight line inventory are not changes in activity.
    next(t,reports,signals,scheduled) {
      while (queued<reports.length) waiting.push(reports[queued++]);
      for (let i=0;i<waiting.length;) {
        const r=waiting[i];
        if (r.noticed>t) { i++; continue; }
        waiting.splice(i,1);
        const key=r.base || r.source+'/'+r.sector, prev=picture.get(key);
        if (prev && prev.t>r.t) continue;
        picture.set(key,r);
        if (prev?.count===r.count || (!prev && (r.base || !r.count))) continue;
        const where=r.base ? 'on ground at '+r.base : 'in sector '+r.sector;
        changes.set(key,{t,text:r.source+' reported '+r.count+' aircraft '+where});
      }
      while (heard<signals.length && signals[heard].t<=t) {
        const {channel}=signals[heard++];
        changes.set('link/'+channel,{t,text:'Transmission on '+channel});
      }
      for (const [k,v] of changes) if (t-v.t>3600) changes.delete(k);
      if (t-last<720 || (!changes.size && !scheduled)) return;
      last=t;
      command.linkChanged=[...changes.keys()].some(k=>k.startsWith('link/'));
      const trigger=[...changes.values()].map(v=>v.text).slice(-3).join(' · ') || 'Scheduled review';
      changes.clear();
      return trigger;
    }
  };
  return command;
}

// Retasking commits the existing flight, including its remaining time on
// station. It does not reset the clock, add a fighter or free another slot.
function redirect(world,sim,t,active,move) {
  const old=active.find(r=>r.action==='FIGHTER_CAP' && r.sortie && r.target!==move.target &&
    t>=r.from+900 && t+1800<r.until);
  if (!old) return;
  const f=sim.redWatch.fighters.find(f=>f.id===old.sortie);
  const origin=f && scoutPosition(f,t);
  if (!origin) return;
  const travel=Math.ceil((km(origin,world.sectors[move.target])+f.radius)/f.speed/60)*60;
  if (t+travel+900>old.until) return;
  return {...move,type:'FIGHTER_RETASK',label:'Redirect fighter patrol',relieves:f.id,
    travel,origin,rationale:'Shift the patrol from '+old.target+' to '+move.target+' until '+dtg(old.until)+'. '+move.rationale};
}

export function commandOrders(command,world,sim,log,snapshot,trigger,select) {
  const {t,observations:obs}=snapshot;
  const active=obs.filter(o=>o.kind==='own_measure');
  const free=snapshot.capacity-active.length;
  const detections=obs.filter(o=>o.kind==='aircraft_detection');
  const urgent=trigger!=='Scheduled review';
  const basis=new Map(obs.map(o=>[o.obs_id,o]));
  const canCover=new Set(world.pirs.filter(p=>p.deceivable && p.issued<=t &&
    p.deadline>t+snapshot.tempo.measures.DECEPTION.ready[1]*3600).map(p=>p.sector));
  const ranked=new Map();
  function offer(m) {
    const kind=family(m), area=m.sector || basis.get(m.provenance)?.sector || m.target;
    const sighted=detections.some(r=>r.sector===area);
    const seenLink=kind==='COMMS_DISRUPTION' && basis.get(m.provenance)?.kind==='comms_observed';
    const weight=(emphasis[command.plan].includes(kind)?1.8:1)*(sighted || seenLink ? 1.65 : 1);
    const id=[m.type,m.target,m.type==='REROUTE'?m.provenance:''].join('/');
    const score=m.score*weight*(.84+.32*roll(command.seed,'order:'+t+':'+id));
    if (ranked.has(id) && ranked.get(id).score>=score) return;
    const line=Object.keys(world.doctrine.lines).find(k=>world.doctrine.lines[k].moves.includes(kind)) || 'protect';
    ranked.set(id,{...m,line,score:Math.round(score*1000)/1000});
  }
  // The existing doctrine generator enforces the pass geometry, readiness,
  // picket travel, link rest, escalation and remaining-time rules.
  for (const m of candidates(world.doctrine,snapshot)) {
    const type=m.type;
    const kit={FIGHTER_CAP:'CAP',SAM_REDEPLOY:'SAM_MOVE',SURFACE_PICKET:'PICKET'}[type];
    if (kit && !world.event_systems[kit]) continue;
    if (type==='SURFACE_PICKET' && !obs.some(o=>o.kind==='own_picket' && o.sector===m.target)) continue;
    if (active.some(a=>a.target===m.target && (a.action===type || a.state==='preparing'))) continue;
    if (type==='FIGHTER_CAP' && (urgent || detections.some(d=>d.sector===m.target))) {
      const change=redirect(world,sim,t,active,m);
      if (change) offer(change);
    }
    const limit=type==='SAT_INTERRUPTION'||type==='COMMS_DISRUPTION'?1:2;
    if (free<1 || active.filter(a=>a.action===type).length>=limit) continue;
    if (type==='UAS_RECON') {
      for (const scout of ['MALE','HALE']) {
        if (!active.some(a=>a.scoutType===scout))
          offer({...m,type:'UAS_'+scout,label:scout+' reconnaissance',scout,
            rationale:scout+(scout==='MALE'?' close orbit. ':' wide orbit. ')+m.rationale});
      }
    } else if (type==='DECEPTION') {
      if (canCover.has(m.target)) offer({...m,type:'DECOY',label:'Decoys and camouflage',
        rationale:'Stage misleading visual signatures in '+m.target+'. Radar can still distinguish them. '+m.rationale});
    } else if (type==='SAT_INTERRUPTION') {
      const label=basis.get(m.provenance).sensor==='EO'?'Laser dazzle':'Radar jamming';
      offer({...m,label,rationale:label+'. '+m.rationale});
    } else offer(m);
  }
  if (free>0 && active.filter(r=>r.action==='REROUTE').length<2) {
    for (const m of routeOptions(world,sim,t)) {
      if (!active.some(a=>a.target===m.target)) offer({...m,score:.84});
    }
  }
  const legal=[...ranked.values()].sort((a,b)=>b.score-a.score);
  // At capacity a fresh sighting can still change the standing plan.
  // Skip quiet reviews with nothing to decide.
  if (!legal.length && !urgent) return [];
  const budget=Math.max(1,Math.min(2,free));
  const recent=sim.red.slice(-3).flatMap(r=>r.moves.map(m=>({type:m.type,target:m.target,t:r.t})));
  const context={trigger,plan:command.plan,budget,recent,
    active:active.map(r=>({type:r.scoutType?'UAS_'+r.scoutType:r.action,target:r.target,until:r.until})),
    observations:obs.filter(r=>r.kind==='anticipated_activity').slice(0,4)
      .map(o=>o.sources.join('/')+' · sector '+o.sector+' · '+Math.round(o.confidence*100)+'%')};
  const hold={type:'HOLD',target:'RESERVE',provenance:'COMMAND',score:0,label:'Hold in reserve',
    rationale:'Maintain active assignments and wait for a change in the picture.'};
  const supplied=select([...legal,hold],context);
  const orders=Array.isArray(supplied)?supplied:supplied?[supplied]:[];
  if (orders.length && orders.length<=budget && orders.every(m=>m===hold || legal.includes(m)) &&
      (orders.length===1 || pairAllowed(...orders))) {
    const plan=log.agents?.find(r=>r.role==='red' && r.t===t)?.plan;
    if (PLAN_KEYS.includes(plan)) command.plan=plan;
    return orders;
  }
  // Disconnected provider. Carry forward the last plan, adapting it only
  // to reports on the commander's board. Keep a reserve on quiet watches.
  if (!legal.length) return [hold];
  if (urgent) {
    if (command.linkChanged) command.plan='disrupt';
    else if (detections.length) command.plan=roll(command.seed,'contact:'+t)<.65?'screen':'maneuver';
    else command.plan='recon';
  } else if (free===1 && !detections.length && roll(command.seed,'reserve:'+t)<.48) return [hold];
  const response=urgent && legal.find(m=>command.linkChanged ? m.type==='COMMS_DISRUPTION' :
    detections.some(d=>d.sector===(m.sector ?? m.target)) && emphasis[command.plan].includes(family(m)));
  const top=response || legal[0], support=budget>1 && urgent && legal.find(m=>pairAllowed(top,m));
  return support?[top,support]:[top];
}

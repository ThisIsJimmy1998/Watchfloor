import {DURATION, isReplaying, pirsAt} from './timeline.js';

const HOUR=3600, BONUS=6*HOUR, LIMIT=2;
const histories=new Map();
const keyFor=({id,seed,epoch})=>'watchfloor.extensions.v1.'+JSON.stringify([id,seed,epoch]);

// Only an open, single-period brief with room for all six hours qualifies.
// A projected deadline must never shift the eligibility window itself.
function inWindow(world,pir,t){
  const due=pir?.originalDeadline??pir?.deadline;
  return Number.isFinite(t) && t>=0 && Number.isFinite(due) &&
    t>=(pir.issued??0) && due-HOUR<=t && t<due &&
    due+BONUS<=(world.duration??DURATION) && !pir.evidence_requirements?.windows?.length;
}

function history(world){
  const key=keyFor(world);
  if(histories.has(key))return histories.get(key);
  let saved;
  try{ saved=JSON.parse(globalThis.localStorage?.getItem(key)); }
  catch{ /* A blocked or damaged save starts with both decisions available. */ }
  // Only store the decision. Recompute its deadline from the original brief,
  // ignoring duplicates, stale IDs and malformed dates on restore.
  const rows=[];
  if(Array.isArray(saved)){
    const valid=saved.filter(row=>typeof row?.pirId==='string' &&
      inWindow(world,world.pirs?.find(p=>p.id===row.pirId),row.t));
    for(const {pirId,t} of valid.sort((a,b)=>a.t-b.t)){
      if(!rows.some(row=>row.pirId===pirId))rows.push({pirId,t});
      if(rows.length===LIMIT)break;
    }
  }
  histories.set(key,rows);
  return rows;
}

export function extensionCount(world,t){
  return history(world).filter(row=>row.t<=t).length;
}

export function canExtend(world,pirId,t){
  if(typeof pirId!=='string' || !pirId)return false;
  const pir=world.pirs?.find(p=>p.id===pirId);
  if(!inWindow(world,pir,t) || pir.extendedAt!=null || pir.answer_supported ||
    pir.status==='answered' || pir.status==='expired')return false;
  const rows=history(world);
  if(rows.length>=LIMIT || rows.some(row=>row.pirId===pirId || row.t>t))return false;
  const latest=Math.max(world.meta?.committed_time??0,world.meta?.playback_high_water??0);
  if(isReplaying(t,latest))return false;
  return !pirsAt({...world,pirs:[pir]},t)[0]?.answer_supported;
}

export function extendDeadline(world,pirId,t){
  if(!canExtend(world,pirId,t))return false;
  const rows=history(world);
  rows.push({pirId,t});
  try{ globalThis.localStorage?.setItem(keyFor(world),JSON.stringify(rows)); }
  catch{ /* Continue in memory when storage is unavailable. */ }
  return true;
}

export function withExtensions(world,t){
  const rows=history(world);
  if(!rows.length)return world;
  let changed=false;
  const pirs=world.pirs.map(pir=>{
    const row=rows.find(r=>r.pirId===pir.id);
    if(!row)return pir;
    const active=row.t<=t;
    if(active ? pir.extendedAt===row.t : pir.extendedAt==null)return pir;
    changed=true;
    const {originalDeadline=pir.deadline,extendedAt,...base}=pir;
    return active ? {...base,originalDeadline,extendedAt:row.t,deadline:originalDeadline+BONUS}
      : {...base,deadline:originalDeadline};
  });
  // The extension can reach storage just before a playback checkpoint.
  // Protect that future decision on reload without moving the playhead.
  const latest=rows.at(-1).t;
  if(latest>(world.meta?.playback_high_water??0)){
    return {...world,pirs:changed?pirs:world.pirs,meta:{...world.meta,playback_high_water:latest}};
  }
  return changed ? {...world,pirs} : world;
}

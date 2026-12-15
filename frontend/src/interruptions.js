import {cameraName} from './camera-roster.js';

// Each public notice reflects a move already made by the Red player.
// Rebuilding the cache after a new decision leaves earlier times unchanged.
const cuts=new WeakMap();
export function disruptions(world){
  if(!world.meta?.fictional||!world.redMoves?.length)return [];
  const prior=cuts.get(world);
  if(prior?.length===world.redMoves.length)return prior.events;
  const cameras=new Map([...world.assets,...(world.satellites||[])].map(a=>[a.id,cameraName(a)||a.id]));
  const events=[];
  const duration=world.duration??86400;
  const lostAssets=new Set();
  for(const {asset,start,t,end:scheduledEnd,art,setting} of world.redMoves){
    const name=cameras.get(asset);
    if(!name||lostAssets.has(asset)||scheduledEnd<=t)continue;
    // Old replays can contain a short end time and later moves on a lost aircraft.
    const lost=art==='loss' && (setting==='offshore'||setting==='coast');
    if(lost)lostAssets.add(asset);
    const end=lost?duration:scheduledEnd;
    const id='OPFOR-'+asset+'-'+t, untilClose=end>=duration;
    const title=lost?'Flyby · Aircraft lost':art==='glare'?'Image washed out':art==='breakup'?'Signal interrupted':'Camera offline';
    const detail=lost?'Aircraft lost for the rest of the watch. Earlier photos are safe. Choose another camera.':untilClose?'This camera is offline for the rest of the watch. Earlier photos are safe.':
      'This camera is temporarily unavailable. Wait for the feed to return or switch cameras.';
    events.push({id,side:'white',kind:'camera_pause',asset,start,t,end,art,setting,untilClose,lost,
      title:name+' · '+title,detail,severity:'warning'});
    if(!untilClose)events.push({id:id+'-back',side:'white',kind:'camera_restored',asset,t:end,
      title:name+' · Feed restored',detail:'The camera is back online.',severity:'info'});
  }
  events.sort((a,b)=>a.t-b.t);
  cuts.set(world,{length:world.redMoves.length,events});
  return events;
}
// The White Cell ledger already contains these notices and recoveries.
// Index only their camera pauses here, alongside player-driven events.
const schedules=new WeakMap();
function cameraPauses(world){
  const count=world.redMoves?.length||0;
  if(schedules.get(world)?.count===count)return schedules.get(world).pauses;
  const pauses=disruptions(world).filter(row=>row.kind==='camera_pause');
  if(world.meta?.fictional){
    for(const event of world.events||[]){
      if(event.kind!=='white_inject')continue;
      for(const effect of event.effects||[]){
        const asset=effect.target?.asset;
        if(!asset||effect.type!=='availability'||effect.operation!=='set'||effect.value!==false)continue;
        const t=effect.start??event.t, end=effect.end??event.end;
        if(!(t<end))continue;
        pauses.push({id:event.id,asset,t,end,art:'loss',title:event.title,detail:event.detail});
      }
    }
  }
  pauses.sort((a,b)=>a.t-b.t);
  schedules.set(world,{pauses,count});
  return pauses;
}
function active(row,t){
  return t>=row.t&&(t<row.end||(row.untilClose&&t===row.end));
}
// A frame can span an entire pause at high playback rates.
export function nextCameraPause(world,id,t){
  return cameraPauses(world).find(row=>row.asset===id && (row.end>t || row.untilClose&&row.end===t));
}
export function interruptionAt(world,id,t){
  let outage;
  for(const row of cameraPauses(world)){
    if(row.t>t)break;
    if(row.asset!==id||!active(row,t))continue;
    if(row.lost)return row;
    outage??=row;
  }
  return outage;
}
export function aircraftLost(world,id,t){
  return interruptionAt(world,id,t)?.lost===true;
}
export function gameEvents(world,publicEvents){
  return [...publicEvents,...disruptions(world)].sort((a,b)=>a.t-b.t);
}

export function interruptionsAtTime(world,t){
  const missing=new Set();
  for(const row of cameraPauses(world)){
    if(row.t>t)break;
    if(active(row,t))missing.add(row.asset);
  }
  return missing;
}

// Show only interruptions already observed on this watch. Any approach
// currently in view has its own live panel. Keep long outages visible
// even if more recent, shorter ones have already cleared.
export function interruptionLog(world,t) {
  const open=[], closed=[];
  for(const row of disruptions(world)){
    if(row.kind!=='camera_pause'||row.t>t)continue;
    (active(row,t)?open:closed).push(row);
  }
  return {open:open.reverse(), recent:closed.slice(-4).reverse()};
}

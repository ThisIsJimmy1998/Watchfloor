// A draft stays separate from the graded, versioned reports. Scope each
// draft to one subject so changing a selection cannot discard another draft.
import {decisions,confidenceLevels,reportsAt} from './analyst-desk.js';

const cache=new Map();
const keyFor=({id,seed,epoch},pir)=>'watchfloor.draft.v1.'+JSON.stringify([id,seed,epoch,pir]);
const issued=(world,pir,t)=>Number.isFinite(t)&&t>=0&&t<=(world.duration??86400)&&
  (pir==='Whole watch'||world.pirs?.some(p=>p.id===pir&&(p.issued??0)<=t));

function fields(row){
  if(!row||!decisions.includes(row.decision)||!confidenceLevels.includes(row.confidence)||
    typeof row.text!=='string'||typeof row.limits!=='string'||!Number.isFinite(row.t))return null;
  const sources=Array.isArray(row.sources)?row.sources.filter(id=>typeof id==='string'&&id.length<=512):[];
  return {t:row.t,decision:row.decision,confidence:row.confidence,
    text:row.text.slice(0,1200),limits:row.limits.slice(0,600),sources:[...new Set(sources)].slice(0,24)};
}
function read(key){
  if(!cache.has(key)){
    let value;
    try{value=JSON.parse(globalThis.localStorage?.getItem(key));}catch{}
    const row=fields(value);
    if(row)row.versions=Number.isSafeInteger(value.versions)?value.versions:0;
    cache.set(key,row);
  }
  return cache.get(key);
}
export function draftAt(world,pir,t){
  const row=read(keyFor(world,pir));
  if(!row||row.t>t||!issued(world,pir,row.t))return null;
  // A filing can succeed just before closing the tab or a failed cleanup.
  // Revisions may share a timestamp while paused, so time alone isn't enough.
  const filed=reportsAt(world,t).filter(n=>n.pir===pir);
  if(filed[0]?.t>row.t || filed.length>row.versions)return null;
  return fields(row);
}
export function updateDraft(world,pir,t,input){
  if(!issued(world,pir,t))return false;
  const key=keyFor(world,pir);
  if(read(key)?.t>t)return false;
  const row=input==null?null:fields({...input,t});
  if(input!=null&&!row)return false;
  if(row)row.versions=reportsAt(world,t).filter(n=>n.pir===pir).length;
  cache.set(key,row);
  try{
    if(!globalThis.localStorage)return false;
    if(row)globalThis.localStorage.setItem(key,JSON.stringify(row));
    else globalThis.localStorage.removeItem(key);
    return true;
  }catch{return false;}
}

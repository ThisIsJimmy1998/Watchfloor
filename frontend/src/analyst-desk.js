// Analyst reports are local, versioned and keyed to the exercise. The game
// scores recorded choices and photo evidence, never the meaning of free text.
import {cameraName,isDrone} from './camera-roster.js';
import {aircraftLost} from './interruptions.js';
import {displayAssessmentsAt} from './assessments.js';

const cache=new Map();
const keyFor=({id,epoch,seed})=>'watchfloor.reports.v1.'+JSON.stringify([id,seed,epoch]);
export const decisions=['Send','Qualify','Withhold'];
export const confidenceLevels=['Low','Moderate','High'];

function normalize(row){
  if(!row || typeof row.pir!=='string' || typeof row.text!=='string' || !row.text.trim() ||
      !Number.isFinite(row.t)||row.t<0||!decisions.includes(row.decision)||
      !confidenceLevels.includes(row.confidence))return null;
  return {pir:row.pir.slice(0,80),t:row.t,decision:row.decision,confidence:row.confidence,
    text:row.text.trim().slice(0,1200),limits:String(row.limits||'').trim().slice(0,600),
    citations:(Array.isArray(row.citations)?row.citations:[]).filter(c=>
      c&&Number.isFinite(c.t)&&c.t>=0&&c.t<=row.t&&typeof c.id==='string'&&typeof c.camera==='string'&&typeof c.mode==='string')
      .slice(0,24).map(c=>({id:c.id.slice(0,512),t:c.t,camera:c.camera.slice(0,100),mode:c.mode.slice(0,20)})),
    sources:[...new Set((Array.isArray(row.sources)?row.sources:[]).filter(s=>typeof s==='string'&&s.length<=512))].slice(0,24)};
}
function reports(world){
  const key=keyFor(world);
  if(!cache.has(key)){
    let saved;
    try{saved=JSON.parse(globalThis.localStorage?.getItem(key));}catch{}
    cache.set(key,Array.isArray(saved)?saved.slice(0,512).map(normalize).filter(Boolean):[]);
  }
  return cache.get(key);
}
export function reportsAt(world,t){
  return reports(world).filter(r=>r.t<=t&&(r.pir==='Whole watch'||
    world.pirs?.some(p=>p.id===r.pir&&(p.issued??0)<=r.t))).sort((a,b)=>b.t-a.t).map(r=>({
    ...r,sources:[...r.sources],citations:r.citations.map(c=>({...c}))
  }));
}
export function recordReport(world,input,requirements){
  const row=normalize(input);
  if(!row || row.t>(world.duration??86400))return null;
  const req=requirements.find(({p})=>p.id===row.pir&&(p.issued??0)<=row.t);
  if(!req && row.pir!=='Whole watch')return null;
  const allowed=new Set(req?.good.filter(j=>j.completed_at<=row.t).map(j=>j.id));
  row.sources=row.sources.filter(s=>allowed.has(s));
  if(req&&row.decision==='Send'&&!row.sources.length)return null;
  const cameras=[...(world.assets||[]),...(world.satellites||[])];
  row.citations=row.sources.map(id=>{
    const j=req.good.find(frame=>frame.id===id&&frame.completed_at<=row.t);
    return {id,t:j.t??j.completed_at,camera:cameraName(cameras.find(a=>a.id===j.asset))||j.asset||'Camera',
      mode:j.result?.sensor||'Photo'};
  });
  const history=reports(world);
  // A new version retains the earlier decision and its citations.
  history.unshift(row);
  if(history.length>512)history.length=512;
  try{
    if(globalThis.localStorage){
      globalThis.localStorage.setItem(keyFor(world),JSON.stringify(history));
      return {row,persistent:true};
    }
  }catch{}
  return {row,persistent:false};
}

const fraction=(n,d)=>d>0?Math.min(1,n/d):0;
export function gradeWatch(world,t,requirements,notes=reportsAt(world,t)){
  requirements=requirements.filter(({p})=>(p.issued??0)<=t).map(r=>({
    ...r,good:r.good.filter(j=>(j.t??0)<=t&&j.completed_at<=t)
  }));
  const photos=displayAssessmentsAt(world,t);
  const cameras=(world.assets||[]).filter(isDrone);
  const lost=cameras.filter(a=>aircraftLost(world,a.id,t)).length;
  const answered=photos.filter(p=>p.correct&&p.answer===p.expected).length;
  const total=Array(9).fill(0);
  const submitted=notes.filter(n=>n.t<=t&&n.pir!=='Whole watch').sort((a,b)=>b.t-a.t);
  const weight=requirements.reduce((sum,{p})=>sum+(p.priority===1?2:1),0);
  const sources=new Set(), types=new Set(), covered=new Set();
  const sections=[];
  for(const {p,good,minimum} of requirements){
    const w=(p.priority===1?2:1)/(weight||1);
    const versions=submitted.filter(n=>n.pir===p.id);
    const latest=versions[0];
    const filled=good.length>=minimum;
    const qualified=fraction(good.length,minimum);
    if(good.length){
      covered.add(p.id);
      for(const row of good){
        sources.add(row.asset);
        if(row.result.sensor)types.add(row.result.sensor);
      }
    }
    total[5]+=w*qualified;
    if(latest){
      const cited=new Set(latest.sources);
      // The clearest exposure may change later, but a report cites the
      // actual frame available when filed, including its original timestamp.
      const referenced=good.filter(j=>cited.has(j.id)&&(j.completed_at<=latest.t||
        latest.citations?.some(c=>c.id===j.id&&c.t<=latest.t)));
      const complete=referenced.length>=minimum;
      const sent=latest.decision==='Send';
      const aligned=sent?complete:latest.decision==='Qualify'?referenced.length>0:!complete;
      const justified=latest.confidence==='High'?complete:latest.confidence==='Moderate'?referenced.length>0:!complete;
      total[1]+=w*(aligned? .5:0)+w*(justified? .5:0);
      total[2]+=w*fraction(referenced.length,minimum);
      total[3]+=w*Number(!!latest.limits&&latest.limits!==latest.text);
      total[4]+=w*Number(versions.some(n=>n.t<p.deadline));
    }
    sections.push({id:p.id,filled,report:latest?.decision||'No report',versions:versions.length});
  }
  total[0]=fraction(answered,photos.length);
  total[6]=fraction(covered.size,requirements.length);
  total[7]=.5*fraction(sources.size,2)+.5*fraction(types.size,2);
  total[8]=photos.length?fraction(cameras.length-lost,cameras.length):0;
  const rubric=[
    ['Accurate judgments',15,answered+' of '+photos.length+' photo answers correct'],
    ['Uncertainty',15,'Decision and confidence fit the cited evidence'],
    ['Sourcing',10,'Required frames cited in the latest report'],
    ['Evidence and limits',10,'A separate statement of limitations accompanies the judgment'],
    ['Timeliness',10,'A report filed before each deadline'],
    ['Requirements met',15,'Required photos delivered, including separate windows'],
    ['Camera fit',10,covered.size+' of '+requirements.length+' requirements have a qualifying source'],
    ['Collection mix',10,sources.size+' cameras and '+types.size+' modes supplied evidence'],
    ['Aircraft preserved',5,lost+' of '+cameras.length+' aircraft lost']
  ];
  const rows=rubric.map(([label,max,detail],i)=>({label,max,detail,points:Math.round(total[i]*max*10)/10}));
  const sum=items=>Math.round(items.reduce((x,r)=>x+r.points,0)*10)/10;
  const score=Math.round(sum(rows));
  const band=score>=85?'Highly defensible':score>=70?'Defensible':score>=50?'Partly defensible':'Needs work';
  return {score,band,analysis:sum(rows.slice(0,5)),collection:sum(rows.slice(5)),rows,sections};
}

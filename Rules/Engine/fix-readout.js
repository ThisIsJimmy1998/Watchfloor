// Imagery desk only. The two positions come from the operator's marks,
// never from the simulated track, crew reports or a worksheet answer key.
import {fixesOn,shotsAt,delivered} from './src/game.js';
import {MIN_BASELINE,MAX_BASELINE,STOPPED_KN,madeGood} from './src/tracks.js';

export function betweenFixes(fixes,shot,comparison) {
  const own=fixes.find(f=>f.shot===shot);
  if(!own)return 'Mark a fix on A and another on a separate exposure.';
  const gap=f=>Math.abs(f.at-own.at);
  const other=comparison ? fixes.find(f=>f.shot===comparison) :
    fixes.filter(f=>f.shot!==shot && gap(f)>=MIN_BASELINE && gap(f)<=MAX_BASELINE)
      .sort((a,b)=>gap(a)-gap(b))[0];
  if(!other)return comparison ? 'Mark a fix on '+comparison+' in its own worksheet.' :
    fixes.length===1 ? 'One fix held. Mark a second exposure 20 min to 3 h apart.' :
    'No other fix is 20 min to 3 h from this exposure.';
  const [a,b]=own.at<=other.at ? [own,other] : [other,own];
  const delta=b.at-a.at;
  if(delta<MIN_BASELINE)return 'Too close together. Use exposures at least 20 min apart.';
  if(delta>MAX_BASELINE)return 'Too far apart. Use exposures within 3 h of each other.';
  const way=madeGood(a,b);
  const speed=way.kn.toFixed(1)+' kt';
  const label=way.kn<STOPPED_KN ? speed+' (stopped or drifting)' :
    String(Math.round(way.course)%360).padStart(3,'0')+'° at '+speed;
  return a.shot+' → '+b.shot+'    '+label+'    /    '+Math.round(delta/60)+' min';
}

export function fixReadout(game,{pir,shot,comparison},t) {
  const fixes=fixesOn(game,pir,t);
  const held=shotsAt(game,t).filter(s=>delivered(s,t));
  const primary=held.find(s=>s.id===shot && s.pir===pir);
  if(!primary)return {fixes};
  const other=comparison && held.find(s=>s.id===comparison && s.id!==shot);
  const readout=other && other.pir!==pir ? 'Use two exposures of '+pir+' to measure motion.' :
    betweenFixes(fixes,shot,other?.id);
  return {fixes,comparison:other?.id || '',readout};
}

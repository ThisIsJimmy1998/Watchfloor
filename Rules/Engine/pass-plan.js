// The prediction is restricted to outages and offers the player already
// knows about. Never expose a future dazzle, jam or cloud realization.
import {effectsAt,passEffects,satelliteStatus,satelliteLatency} from './src/game.js';
import {accessList,satelliteLook,isRadar,levelRank,resolutionLevel} from './src/sensors.js';
import {cloudFraction,cflos} from './src/weather-field.js';
import {aimPoint} from './src/tracks.js';

export function fit(pir,mode,tier,dark) {
  if(mode==='EO' && dark)return {tone:'red',text:'No daylight at the target'};
  const level=resolutionLevel(pir,mode,tier);
  if(level==='none')return {tone:'red',text:'Too coarse to detect the activity'};
  if(level==='detect')return {tone:'grey',text:'Detect only'};
  if(levelRank(level)<levelRank(pir.level))return {tone:'yellow',text:`Can ${level} · needs ${pir.level}`};
  return {tone:'green',text:isRadar(mode)?'Identify · probable at best':`Can ${pir.level}`};
}

export function passWindow(world,sim,sat,t,pass) {
  const current=satelliteStatus(world,sim,sat,t);
  const recovery=current.down && current.until>Math.max(t,pass.start);
  if(recovery && current.until>=pass.end)return {start:pass.start,status:current};
  return {start:recovery?current.until:pass.start,status:{down:false}};
}

// tasking-ui.js at 4242bba forecasts at the best remaining geometry and
// estimates delivery from the first possible exposure. Group by collector
// for the native picker. Do not replace or reschedule the raw orbit list.
export function passForecast(world,sim,pir,t) {
  const known=effectsAt(sim,t), rows={};
  for(const pass of accessList(world,pir,t,world.duration)){
    const sat=world.satellites.find(s=>s.id===pass.sat);
    const {start,status}=passWindow(world,sim,sat,t,pass);
    const first=Math.max(t,start);
    const delay=satelliteLatency(world,known,sat,first), receipt=first+delay;
    const best=Math.max(first,Math.min(pass.tca,pir.deadline-.01));
    const look=best!==pass.tca && !status.down && first<pir.deadline && satelliteLook(world,sat,pir,best);
    const view=look?.ok ? {...pass,tca:best,gsd:look.gsd,tier:look.tier,dark:look.dark,maxElevation:look.elevation} : pass;
    const at=aimPoint(pir,view.tca);
    const cloud=isRadar(view.mode)?null:cflos(cloudFraction(world.weather,at.lat,at.lon,view.tca/3600),view.maxElevation,world.weather.cloud_aspect);
    const risk=passEffects(world,{satOutages:[]},sat,pir,pass).risk;
    const provisional=!!pir.aim && pir.reports.some(r=>r.received>t && r.received<=pass.start);
    const usable=!status.down && first<pir.deadline && first<pass.end;
    (rows[sat.id]??=[]).push({
      id:pir.id+'/'+sat.id+'/'+pass.start,asset:sat.id,pir:pir.id,mode:view.mode,
      start,end:pass.end,peak:view.tca,gsd:view.gsd,elevation:view.maxElevation,dark:view.dark,
      recovered:start>pass.start,status,cloud,provisional,receipt,delay,
      risk:risk?.p?{p:risk.p,site:risk.parts[0].name}:null,
      late:start>=pir.deadline,deliveryLate:receipt>pir.deadline,
      fit:status.down?{tone:'red',text:'No access'}:fit(pir,view.mode,view.tier,view.dark),
      // These two optional jumps only move the clock and open the sensor.
      // No image is ordered, no future status sampled or decision entered.
      first:usable?first:null,best:usable?best:null
    });
  }
  return rows;
}

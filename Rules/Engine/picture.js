// The operational chart is a view onto the active watch. Never send undisclosed
// tracks, future Red moves or true locations of moving requirements to the HUD.
import {siteState, effectsAt, targetsAt, taskingOptions} from './src/game.js';
import {metocBrief, briefHour, nextBriefHour} from './src/weather-field.js';
import {positioned} from './src/red-patrols.js';
import {isSatellite, isAircraft, collectors, reachOf} from './src/sensors.js';
import {availableLook} from './workflow.js';
import {positionAt} from './src/timeline.js';
import {sunLocal} from './src/geo.js';

export function picture(world,game,t,details) {
  const sim=game.sim, fx=effectsAt(sim,t);
  const sites=[];
  for(const system of [...world.threats,...fx.systems,...world.asat]){
    const s=positioned(sim,system,t);
    const now=details && !s.event ? siteState(world,sim,s,t) : null;
    const sun=details && (s.kind==='asat_laser' || s.kind==='sam') ?
      sunLocal(s.lat,s.lon,Date.parse(world.epoch)+t*1000) : null;
    sites.push({id:s.id,name:s.name,short:s.short,kind:s.kind,sun,lat:s.lat,lon:s.lon,radius:s.range_km??s.ring_km,
      place:s.name?.split(",")[1]?.split("(")[0].trim()||"",sector:world.sectors[s.sector]?.name,until:s.until,risk:s.risk,space:s.kind.startsWith('asat_'),
      text:now?.text,alert:now?.alert,status:now});
  }
  for (const e of sim.events) {
    if(e.t>t) break;
    if(e.kind==='air_contact' && t<e.end) sites.push({id:e.id,name:'Possible UAS',kind:'contact',lat:e.lat,lon:e.lon,text:e.title});
  }
  for(const [id,closure] of fx.denied){
    const s=world.sectors[id];
    sites.push({id:'closed-'+id,name:'Airspace closed',sector:s.name,kind:'closure',lat:s.lat+.35,lon:s.lon,until:closure.until});
  }
  const hour=briefHour(world,t), weather=metocBrief(world,hour);
  for (const r of weather.rows) {
    const {lat,lon}=world.sectors[r.sector];
    Object.assign(r,{lat,lon});
  }
  const fleet=world.assets.filter(isAircraft);
  // Expose both named radii. The live profile can change between chart refreshes.
  const reach=Object.fromEntries(fleet.map(a=>[a.id,Object.fromEntries(
    Object.entries(a.profiles || {}).map(([id,p])=>[id,reachOf(p)]))]));
  const paths=world.satellites.filter(isSatellite).map(a=>{
    const tail=[], start=Math.max(0,Math.floor(t/60)*60-900), end=Math.min(world.duration,t+3600);
    for(let u=start;u<=end;u+=30) {
      const {lat,lon,alt}=positionAt(a.route,u);
      tail.push({lat,lon,alt,t:u});
    }
    const alt=a.route[0]?.alt || 550;
    const el=(world.meta.rules?.satellite_min_elevation?.[a.sensor]??25)*Math.PI/180;
    const radius=6371.0088*(Math.acos(6371.0088*Math.cos(el)/(6371.0088+alt))-el);
    return {id:a.id,tail,radius};
  });
  const available={};
  for(const p of targetsAt(sim,t)) {
    available[p.id]=collectors(world).filter(a=>availableLook(world,sim,a,p,t)).map(a=>a.name).join(', ');
  }
  const risks=[];
  if(details) {
    const reaper=fleet.find(a=>a.profiles.close && !a.profiles.standoff);
    const hale=fleet.find(a=>a.profiles.standoff);
    const choices=[reaper,hale,...fleet.filter(a=>a.profiles.close&&a.susceptibility<.5)];
    for(const p of targetsAt(sim,t).filter(p=>p.deadline>t)) {
      const levels=choices.map((a,i)=>{
        const profile=i===1?'standoff':'close';
        const row=a && taskingOptions(world,sim,a,p,t).find(o=>o.profile===profile);
        return {name:a?.name,profile,p:row?.risk?.p};
      });
      risks.push({id:p.id,name:p.title,levels});
    }
  }
  return {sites,paths,reach,available,weather,hour,pattern:world.meta.weather_pattern,next:nextBriefHour(world,t),risks,cell:world.comms.geo?.cell};
}

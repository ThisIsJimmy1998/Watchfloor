// The operational chart is a view onto the active watch. Never send undisclosed
// tracks, future Red moves or true locations of moving requirements to the HUD.
import {drawnRoute} from './src/blue-flight.js';
import {aircraftAt, crewAt, holdAt, searchAt, siteState, effectsAt, targetsAt, taskingOptions, fixesOn, requirementState} from './src/game.js';
import {metocBrief, briefHour, nextBriefHour} from './src/weather-field.js';
import {positioned} from './src/red-patrols.js';
import {isSatellite, isAircraft, collectors, reachOf} from './src/sensors.js';
import {availableLook} from './workflow.js';
import {positionAt} from './src/timeline.js';
import {sunLocal,hhmm} from './src/geo.js';
import {deadReckon,dtgOf,STOPPED_KN} from './src/tracks.js';

// Cache the original chart's drawn route only for this immutable simulation.
// Its leg interpolation follows the displayed waypoints, including departures
// and recoveries. A new simulation creates new aircraft records.
const chartRoutes=new WeakMap();
function aircraftHistory(world,sim,fleet,t) {
  const tracks={};
  for(const a of fleet) {
    if(!aircraftAt(sim,a.id,t)?.airborne) continue;
    const record=sim.aircraft.get(a.id);
    let route=chartRoutes.get(record);
    if(!route) {
      route=drawnRoute(world,sim,a).map(({t,lat,lon,alt})=>({t,lat,lon,alt}));
      chartRoutes.set(record,route);
    }
    // The airborne pin supplies vertex 97. Omit repeated samples at t=0.
    const tail=tracks[a.id]=[];
    for(let i=Math.min(96,Math.ceil(t/37.5));i>0;--i) {
      const p=positionAt(route,Math.max(0,t-3600*i/96));
      tail.push([p.lat,p.lon,Math.max(1.5,p.alt||0)]);
    }
  }
  return tracks;
}

// movingSites in the original watch. Project only the course and speed
// known at t. A future report must not bend the line on the replay map.
function estimateLayer(game,p,t) {
  const {datum,report,course,kn,farthestKm,lat,lon}=p.aim(t);
  const point=({lat,lon})=>[lat,lon];
  const path=[point(datum),[lat,lon],...[1800,3600,5400,7200].map(offset=>
    point(deadReckon(datum,course,kn,Math.min(game.world.duration,t+offset))))];
  // The displayed report may predate the datum. A reach ring only belongs
  // on the report or one of the six visible fixes if it is still the datum.
  const kind=report.kind==='reckoned'?'RECKONED FROM':report.kind==='sighting'?'LAST SIGHTING':'LAST REPORT';
  const way=report.kn<STOPPED_KN?'no way on':String(report.course).padStart(3,'0')+'° '+report.kn+' kt';
  const marks=[{kind:'report',lat:report.lat,lon:report.lon,label:p.id+' '+kind+' '+dtgOf(report.t).slice(3),
    sub:way,ringKm:datum.kind==='report'?Math.round(farthestKm):0}];
  for(const f of fixesOn(game,p.id,t).slice(-6))
    marks.push({kind:'fix',lat:f.lat,lon:f.lon,label:p.id+' FIX '+hhmm(f.at),sub:'',
      ringKm:datum.id===f.id?Math.round(farthestKm):0});
  return {path,marks};
}

// Same on-station information as crewSites. Keep only the crew's reported
// point and mode, and the public search geometry as of the displayed time.
function crewSites(sim,fleet,moving,t) {
  const sites={};
  const point=({lat,lon})=>[lat,lon];
  for(const a of fleet) {
    const at=aircraftAt(sim,a.id,t);
    if(at?.phase!=='station' || !moving[at.pir]) continue;
    const report=holdAt(sim,a.id,t)?.report;
    if(report) (sites[at.pir]??=[]).push({id:'contact-'+a.id,kind:'contact',lat:report.lat,lon:report.lon,
      label:at.pir+' CONTACT '+hhmm(report.at),sub:'held by '+a.name+(report.mode?' · '+report.mode:'')});
    if(!['search','examine','waiting'].includes(crewAt(sim,a.id,t)?.state)) continue;
    const s=searchAt(sim,a.id,t);
    if(!s?.active || s.pir!==at.pir) continue;
    const here=s.sensor && at.profile==='close'?point(at):null;
    const start=here || point(s.done?s.ground[s.done-1]:s.origin);
    const legs=sites[at.pir]??=[];
    legs.push({id:'search-'+a.id,kind:'search',lat:s.origin.lat,lon:s.origin.lon,label:a.name+' SEARCH',
      sub:s.kind+' · leg '+Math.min(s.done+1,s.points.length)+' · sweep '+Math.round(s.sweepKm)+' km',
      path:[start,...s.ground.slice(s.done,s.done+12).map(point)]});
    if(s.done) legs.push({id:'flown-'+a.id,kind:'search',lat:s.ground[0].lat,lon:s.ground[0].lon,
      label:'',sub:'',solid:true,path:[point(s.origin),...s.ground.slice(0,s.done).map(point),...(here?[here]:[])]});
  }
  return sites;
}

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
    // The chart needs the original +/-2800 s throughout this minute.
    // Preserve the native ephemeris knots. Sample between them on screen.
    const minute=Math.floor(t/60)*60;
    const tail=[], start=Math.max(0,minute-2820), end=Math.min(world.duration,minute+2880);
    for(let u=start;u<=end;u+=60) {
      const {lat,lon,alt}=positionAt(a.route,u);
      tail.push({lat,lon,alt,t:u});
    }
    const alt=a.route[0]?.alt || 550;
    const el=(world.meta.rules?.satellite_min_elevation?.[a.sensor]??25)*Math.PI/180;
    const radius=6371.0088*(Math.acos(6371.0088*Math.cos(el)/(6371.0088+alt))-el);
    return {id:a.id,tail,radius};
  });
  const available={},moving={};
  for(const p of targetsAt(sim,t)) {
    if(p.aim && t<p.deadline+3600 && (t<p.deadline || requirementState(world,game,p.of||p.id,t).status==='open'))
      moving[p.id]=estimateLayer(game,p,t);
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
  return {sites,paths,airTrails:aircraftHistory(world,sim,fleet,t),reach,available,moving,crewSites:crewSites(sim,fleet,moving,t),weather,hour,pattern:world.meta.weather_pattern,next:nextBriefHour(world,t),risks,cell:world.comms.geo?.cell};
}

// Red's fog of war. The little records handed to scan are only physical
// silhouettes and positions. No endpoints, aircraft IDs, player orders,
// camera direction, imagery, selected target or ready times cross over.
import {km,roll} from './geo.js';
import {isSatellite,passesFor} from './sensors.js';
import {cloudFraction} from './weather-field.js';
import {patrolsFor,reviewPatrols,patrolAt,picketTransit} from './red-patrols.js';
import {scoutFlight,skyWindows,patrolFlight} from './red-sky.js';

const HOUR=3600;
const MEMORY=4*HOUR;
const round=x=>Math.round(100*x)/100;
const inArea=(p,q,extent)=>Math.abs(p.lat-q.lat)*110<extent && km(p,q)<extent;

// One plot per installation or defended group. The exercise's sector
// circles are game board areas, not specifications of particular sensors.
export function stationsOf(world) {
  const areas=Object.values(world.sectors).filter(s=>s.defended);
  const stations=[];
  for (const site of world.threats || []) {
    if (site.kind==='fighters' || !Number.isFinite(site.lat+site.lon)) continue;
    const sector=areas.find(s=>s.id===site.sector) ||
      areas.slice().sort((a,b)=>km(site,a)-km(site,b))[0];
    if (!sector) continue;
    stations.push({id:site.id,sector:sector.id,lat:site.lat,lon:site.lon,
      extent:site.sector ? Math.max(100,sector.ring_km+52) : 100});
  }
  return stations;
}

export function recentReports(reports,t) {
  return reports.filter(o=>o.t<=t && o.noticed<=t && t-o.t<MEMORY);
}

// Infer an area of interest from incomplete, delayed observations. An
// empty scan weakens older reports from the same observer. Repeated looks
// at one track do not get the weight of independent sources.
export function assessPicture(reports,t) {
  const recent=recentReports(reports,t);
  const latest=new Map(),fields=new Map(),departures=new Map(),previous=new Map();
  for (const r of recent) {
    if (r.base) {
      const last=fields.get(r.base);
      if (last && last.t>r.t) continue;
      if (last && last.count>r.count) departures.set(r.base,r);
      fields.set(r.base,r);
    } else {
      const k=r.source+'/'+r.sector;
      if (r.count && (!previous.has(k) || previous.get(k).t<=r.t)) previous.set(k,r);
      if (!latest.has(k) || latest.get(k).t<=r.t) latest.set(k,r);
    }
  }
  const plots=new Map();
  function add(id,report,weight) {
    const age=(t-report.t)/MEMORY;
    const plot=plots.get(id) || {sector:id,confidence:0,last:-1,sources:[],reports:[]};
    plot.confidence=1-(1-plot.confidence)*(1-weight*(1-age)**1.65);
    plot.last=Math.max(plot.last,report.t);
    if (!plot.sources.includes(report.source)) plot.sources.push(report.source);
    plot.reports.push(report.id);
    plots.set(id,plot);
  }
  for (const [key,r] of latest) {
    if (!r.count) {
      const past=previous.get(key);
      if (past) add(r.sector,past,.22);
      continue;
    }
    add(r.sector,r,Math.min(.94,(r.source==='radar' ? .76 : .53)+.08*(r.count-1)));
  }
  for (const r of departures.values()) {
    // An empty parking space can suggest several possible destinations.
    // Keep each of these guesses much weaker than an airborne sighting.
    if (fields.get(r.base).count>r.count) continue;
    for (const id of r.reach) add(id,r,.37/Math.sqrt(r.reach.length));
  }
  const forecast=[...plots.values()].map(p=>({...p,confidence:round(p.confidence)}))
    .filter(p=>p.confidence>=.06).sort((a,b)=>b.confidence-a.confidence || b.last-a.last || a.sector.localeCompare(b.sector));
  return {forecast,fields:[...fields.values()],plots:[...latest.values()].filter(r=>r.count)};
}

export function createRedWatch(world,legacyPasses=false,command=null) {
  const {duration,seed,bases}=world;
  const sectors=Object.values(world.sectors), ids=sectors.map(s=>s.id).sort();
  const stations=stationsOf(world);
  const sats=world.satellites.filter(isSatellite);
  const blueLooks=sats.reduce((n,sat)=>n+sectors.reduce((m,s)=>m+passesFor(world,sat,s,legacyPasses).length,0),0);
  const windows=skyWindows(seed,duration,ids,sats.length,blueLooks);
  const reports=[],flights=[],reviews=[];
  const fleet=patrolsFor(world);
  const shipRadars=new Map();
  for (const site of world.threats || []) if (site.kind==='ship_sam') {
    const ship=fleet.find(v=>v.sector===site.sector && !v.reserve);
    if (ship) shipRadars.set(site.id,ship);
  }
  const fighters=(world.threats||[]).filter(s=>s.kind==='fighters').map(s=>patrolFlight(world,s));
  const state={stations,windows,flights,reports,reviews,blueLooks,fleet,fighters};
  const fields=Object.keys(bases).sort();
  const lastSeen=new Map(), entered=new Map(), sampled=new Set();
  let nextFlight=0, visit=0;
  function launch(type,base,from,until,ordered,id) {
    if (!bases[base]) return;
    flights.push(scoutFlight(world,id,base,from,until,type,ordered));
  }
  function scramble(system,t,reassignment) {
    const flight=patrolFlight(world,system,t);
    if (reassignment?.relieves) {
      const previous=fighters.find(f=>f.id===reassignment.relieves);
      previous.end=t;
      flight.start=t;
      flight.transfer=reassignment.origin;
    }
    fighters.push(flight);
    return system.id;
  }
  function dispatch(t) {
    if (t<nextFlight || !fields.length) return;
    // Routine reconnaissance sorties rotate between fields. A specific
    // commander order can send another one to a field that needs a look.
    const type=(visit+(seed&1))%2 ? 'MALE':'HALE';
    // The standing plan guides routine collection between decisions.
    // Only readings already delivered to Red can influence a new sortie.
    const picture=command && assessPicture(reports,t);
    const option=b=> {
      const seen=lastSeen.get(b)??-1;
      const away=flights.some(f=>f.base===b && t<f.end);
      const field=picture?.fields.find(f=>f.base===b);
      const interest=command?.plan==='recon' && !field ? 1 :
        command?.plan==='screen' && field?.reach.some(id=>picture.forecast.some(p=>p.sector===id)) ? .8 :
        command?.plan==='disrupt' && field?.count ? .6 : 0;
      return interest+(away?-4:0)+(seen<0?2:Math.min(1,(t-seen)/(6*HOUR)))+
        (bases[b].hosts?.includes(type) ? .22 : 0)+.24*roll(seed,'patrol:'+visit+':'+b);
    };
    const base=fields.slice().sort((a,b)=>option(b)-option(a))[0];
    const from=visit===0 ? 0 : t+1200;
    launch(type,base,from,from+2*HOUR,t-(!visit?1200:0),'PATROL-'+visit);
    nextFlight=t+60*(176+Math.floor(55*roll(seed,'patrol-interval:'+visit)));
    visit++;
  }
  function report(source,observer,t,delay,data) {
    const row={id:'R'+(reports.length+1),source,observer,t,noticed:t+delay,...data};
    reports.push(row);
    return row;
  }
  const sighting=(contacts,place,extent)=>contacts.reduce((n,a)=>
    n+Number(a.airborne && inArea(a,place,extent)),0);
  function scan(t,contacts) {
    dispatch(t);
    const fresh=[];
    // Each radar contributes to a sector plot. A crossing seen by two
    // installations is still a single contact on the commander's board.
    if (t%300===0) {
      const active=new Map();
      for (const station of stations) {
        const ship=shipRadars.get(station.id);
        const count=sighting(contacts,ship ? patrolAt(ship,t) : station,station.extent);
        if (count>(active.get(station.sector)?.count || 0)) active.set(station.sector,{station,count});
      }
      for (const sector of new Set(stations.map(s=>s.sector))) {
        const hit=active.get(sector), old=entered.get(sector);
        if (!hit && !old) continue;
        if (hit && old && old.count===hit.count && t-old.t<1200) continue;
        const count=hit?.count || 0, site=hit?.station.id || old.observer;
        const r=report('radar',site,t,300,{sector,count});
        if (count) { entered.set(sector,r); fresh.push(r); } else entered.delete(sector);
      }
    }
    for (const w of windows) {
      if (t<w.from || t>=w.until || sampled.has(w.id)) continue;
      const s=world.sectors[w.sector];
      if (obscured(s,t,w.id)) continue;
      const count=sighting(contacts,s,Math.max(235,s.ring_km+90));
      // Continue looking until the window closes or a contact crosses.
      // One pass contributes at most one observation to confidence.
      if (count || t+60>=w.until) {
        report('satellite',w.sat,t,900,{sector:s.id,count});
        sampled.add(w.id);
      }
    }
    for (const f of flights) {
      if (t<f.from || t>=f.until || t>=f.end || (t-f.from)%600!==0) continue;
      const base=bases[f.base];
      if (obscured(base,t,f.id)) continue;
      const count=contacts.filter(a=>!a.airborne && inArea(a,base,4)).length;
      const reach=base.reach?.length ? base.reach.filter(id=>ids.includes(id)) : ids;
      report(f.type,f.id,t,480,{base:f.base,count,reach});
      lastSeen.set(f.base,t);
    }
    return fresh;
  }
  function obscured(p,t,key) {
    if (!world.weather) return false;
    const cover=cloudFraction(world.weather,p.lat,p.lon,t/HOUR);
    return roll(seed,'mist:'+key+':'+t)<cover*.91;
  }
  function observe(t,add) {
    const {forecast,plots,fields}=assessPicture(reports,t);
    for (const r of fields) {
      add('base_recon',{base:r.base,name:bases[r.base].name,seen:r.count,reach:r.reach,source:r.source,
        time:r.t,report:r.id});
    }
    for (const r of plots) add('aircraft_detection',{sector:r.sector,source:r.source,t_detected:r.t,
      count:r.count,report:r.id,...(command ? {repeated:reports.some(o=>o.sector===r.sector &&
        o.source===r.source && o.count && o.noticed<=t && o.t<r.t && t-o.t<MEMORY)} : {})});
    for (const p of forecast) add('anticipated_activity',p);
    for (const ship of fleet) if (ship.reserve)
      add('own_picket',{sector:ship.sector,transit:picketTransit(ship,t)});
    const patrols=reviewPatrols(fleet,t,forecast,command?.plan);
    reviews.push({t,forecast,patrols,fields:fields.map(r=>r.id),tracks:plots.map(r=>r.id)});
  }
  return {state,launch,scramble,scan,observe};
}

import {isDrone as camera} from './camera-roster.js';
import {disruptions} from './interruptions.js';
import {DURATION, pirsAt, positionAt} from './timeline.js';

// Every trip uses the same game clock, including retasking in mid-flight.
export const TRIP = 600;
const histories = new Map();

// Public story topics only. Changing the traffic in a scene must never
// change what a player can infer from the assignment list.
const topics = new Map([
  ['PIR-01','Red vessels'], ['PIR-02','Commercial'], ['PIR-03','Service fleet'],
  ['PIR-04','Ships in cloud'], ['PIR-05','Red air patrol'], ['PIR-06','Red vessels'],
  ['PIR-07','Commercial'], ['PIR-08','Relief ships'], ['PIR-09','Red vessels'],
  ['PIR-10','Service fleet'], ['PIR-11','Night shipping'], ['PIR-12','Commercial'],
  ['PIR-13','Shipping'], ['PIR-14','Red air or sea']
]);

function destination(world, pir) {
  const town=world.coastStops?.find(stop=>stop.id===pir.stopId);
  const topic=town?'Shore close-up':world.meta?.fictional && topics.get(pir.id);
  return {id:pir.id, ...(topic?{topic}:{}), name:town?.name || pir.title || pir.id, title:pir.title,
    lat:pir.lat, lon:pir.lon, priority:pir.priority, deadline:pir.deadline,
    ...(town?{subject:town.subject}:{})};
}
const located = pir => Number.isFinite(pir?.lat) && Math.abs(pir.lat)<=90 &&
  Number.isFinite(pir.lon) && Math.abs(pir.lon)<=180;

// The same choices drive the list and the map. Two requirements can be at
// the same town, so store the requirement ID, never a coordinate or list index.
export function stopsFor(world, t=0) {
  if (!world.assets?.some(camera)) return [];
  return pirsAt(world,t)
    .filter(p=>located(p) && !p.answer_supported && t<p.deadline)
    .sort((a,b)=>a.priority-b.priority || a.deadline-b.deadline)
    .map(pir=>destination(world,pir));
}

function valid(world, order) {
  if (!Number.isFinite(order?.t) || order.t<0 || order.t>=(world.duration??DURATION))return false;
  const pir=world.pirs?.find(p=>p.id===order.pirId);
  return located(pir) && order.t>=(pir.issued??0) && order.t<pir.deadline &&
    world.assets.some(a=>camera(a) && a.id===order.assetId);
}

function keyFor({id, seed, epoch}) {
  return 'watchfloor.flights.v2.' + JSON.stringify([id, seed, epoch]);
}

function history(world) {
  const key = keyFor(world);
  if (!histories.has(key)) {
    let saved;
    try { saved = JSON.parse(globalThis.localStorage?.getItem(key)); }
    catch { /* Private browsing or damaged data. Start parked. */ }
    // A live retask at the same instant replaces that camera's previous
    // choice. Apply the same rule to duplicate rows in a recovered save.
    const restored = new Map();
    if (Array.isArray(saved)) for (const row of saved) {
      if (!valid(world,row)) continue;
      const {assetId,pirId,t} = row;
      restored.set(JSON.stringify([assetId,t]), {assetId,pirId,t});
    }
    histories.set(key, [...restored.values()].sort((a,b)=>a.t-b.t));
  }
  return histories.get(key);
}

export function assignDrone(world, assetId, pirId, t) {
  const order = {assetId, pirId, t};
  if (!valid(world,order) || !stopsFor(world,t).some(stop=>stop.id===pirId))return false;
  const rows = history(world).filter(row=>row.assetId!==assetId || row.t<t);
  rows.push(order);
  rows.sort((a,b)=>a.t-b.t);
  const key = keyFor(world);
  histories.set(key,rows);
  try { globalThis.localStorage?.setItem(key,JSON.stringify(rows)); }
  catch { /* Quota exhausted. Keep this watch in memory. */ }
  return true;
}

// Use absolute exercise time for visibility, including after a rewind.
// Other game pieces and the independent satellite tracks never acquire a launch gate.
export function isParked(asset,t) {
  return asset?.launchAt===null || t<asset?.launchAt;
}

function holdsFor(world,assetId){
  return disruptions(world).filter(e=>e.asset===assetId&&e.art==='hold');
}
function flightTime(t,holds){
  return t-holds.reduce((total,e)=>total+Math.max(0,Math.min(t,e.end)-e.t),0);
}
function clockTime(t,holds){
  for(const e of holds)if(t>=e.t)t+=e.end-e.t;
  return t;
}
function retime(route,holds,duration){
  if(!holds.length)return route;
  const result=route.map(p=>({...p,t:clockTime(p.t,holds)})).filter(p=>p.t<duration);
  for(const e of holds){
    const point=positionAt(route,flightTime(e.t,holds));
    result.push({...point,t:e.t});
    if(e.end<duration&&!result.some(row=>row.t===e.end))result.push({...point,t:e.end});
  }
  result.push({...positionAt(route,flightTime(duration,holds)),t:duration});
  return result.sort((a,b)=>a.t-b.t);
}

export function flightStatus(world,assetId,t){
  if(!world.assets?.some(a=>a.id===assetId && camera(a)))return null;
  const row=history(world).findLast(r=>r.assetId===assetId && r.t<=t);
  if(!row)return null;
  const pir=world.pirs.find(p=>p.id===row.pirId);
  if(!pir)return null;
  const stop=destination(world,pir);
  const holds=holdsFor(world,assetId);
  const eta=clockTime(flightTime(row.t,holds)+TRIP,holds);
  return {pirId:pir.id,name:stop.name,arrived:t>=eta,eta,...(stop.subject?{subject:stop.subject}:{})};
}

// The camera chooser should lead with the flight already doing this job.
// Stable sorting keeps the roster order within each group, including ties.
export function cameraFlights(world,t,pirId){
  return world.assets.filter(camera).map(asset=>{
    const status=flightStatus(world,asset.id,t);
    const assigned=!!pirId && status?.pirId===pirId;
    return {asset,status,assigned};
  }).sort((a,b)=>Number(b.assigned)-Number(a.assigned) || Number(!!b.status)-Number(!!a.status));
}

function cut(route,t){
  const point={...positionAt(route,t),t};
  while(route.length && route.at(-1).t>=t)route.pop();
  route.push(point);
}

function playRoute(home,alt,rows,duration){
  const route=[0,duration].map(t=>({t,lat:home.lat,lon:home.lon,alt:0}));
  for(const [i,row] of rows.entries()){
    // Preserve every previously played sample, even on a mid-trip diversion.
    cut(route,row.t);
    const {lat,lon}=row.stop;
    const eta=row.t+TRIP;
    route.push({t:eta,lat,lon,alt});
    const end=rows[i+1]?.t??duration;
    const radius=Math.min(.18,90-Math.abs(lat));
    for(let step=1;route.at(-1).t<end;step++){
      const angle=step*Math.PI/12;
      route.push({t:eta+step*60,lat:lat+radius*Math.sin(angle),
        lon:(lon+radius*Math.cos(angle)+540)%360-180,alt});
    }
  }
  if(route.at(-1).t>duration)cut(route,duration);
  return route;
}

export function flightWorld(world) {
  const orders=history(world), duration=world.duration??DURATION;
  const pirs=new Map((world.pirs||[]).map(p=>[p.id,p]));
  const assets=(world.assets||[]).map(asset=>{
    if(!camera(asset))return asset;
    const first=asset.route[0];
    const home=asset.home??{id:asset.id,name:'Airfield',lat:first.lat,lon:first.lon};
    const cruiseAlt=asset.cruiseAlt??first.alt??0;
    const rows=orders.filter(r=>r.assetId===asset.id && pirs.has(r.pirId));
    const holds=holdsFor(world,asset.id);
    const timed=rows.map(row=>({t:flightTime(row.t,holds),stop:pirs.get(row.pirId)}));
    const route=playRoute(home,cruiseAlt,timed,duration);
    return {...asset,home,cruiseAlt,launchAt:rows[0]?.t??null,route:retime(route,holds,duration)};
  });
  // Orders and clock checkpoints are separate writes. If the page closed
  // between them, keep the restored cursor but protect the later assignment
  // under the same replay boundary that the UI uses for a normal rewind.
  const latest=orders.at(-1)?.t;
  if(latest>(world.meta?.playback_high_water??0)){
    return {...world,assets,meta:{...world.meta,playback_high_water:latest}};
  }
  return {...world,assets};
}

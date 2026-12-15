import {isDrone as camera} from './camera-roster.js';
import {aircraftLost,disruptions} from './interruptions.js';
import {DURATION, pirsAt, positionAt} from './timeline.js';

// Every trip uses the same game clock, including retasking in mid-flight.
export const TRIP = 600;
export const PASS_DURATION = 300;
const histories = new Map();

// The chapter sets the animation, independently of the traffic on screen.
// Leave comparison chapters on a repeating route between photo windows.
const passes = new Set(['PIR-02','PIR-06','PIR-08','PIR-10','PIR-12']);
const eights = new Set(['PIR-03','PIR-07','PIR-09','PIR-13','PIR-16']);
function patternFor(world,id){
  if(!world.meta?.fictional)return;
  if(passes.has(id))return 'pass';
  if(eights.has(id))return 'eight';
}

// Public story topics only. Changing the traffic in a scene must never
// change what a player can infer from the assignment list.
const topics = new Map([
  ['PIR-01','Red vessels'], ['PIR-02','Commercial'], ['PIR-03','Service fleet'],
  ['PIR-04','Ships in cloud'], ['PIR-05','Two shifts'], ['PIR-06','Red vessels'],
  ['PIR-07','Commercial'], ['PIR-08','Relief ships'], ['PIR-09','Red vessels'],
  ['PIR-10','Service fleet'], ['PIR-11','Night shipping'], ['PIR-12','Commercial'],
  ['PIR-13','Shipping'], ['PIR-14','Red air or sea']
]);

function destination(world, pir) {
  const town=world.coastStops?.find(stop=>stop.id===pir.stopId);
  const topic=town?'Shore close-up':world.meta?.fictional && topics.get(pir.id);
  return {id:pir.id, ...(topic?{topic}:{}), name:town?.name || pir.title || pir.id, title:pir.title,
    lat:pir.lat, lon:pir.lon, priority:pir.priority, deadline:pir.deadline,
    ...(town?{subject:town.subject}:{}), ...(patternFor(world,pir.id)==='pass'?{oneWay:true}:{})};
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
    world.assets.some(a=>camera(a) && a.id===order.assetId) &&
    !aircraftLost(world,order.assetId,order.t);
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
      // Older saves always flew loops. Preserve their routes and photos,
      // including shots that would now fall after a single pass.
      const order={assetId,pirId,t};
      if(row.pattern && row.pattern===patternFor(world,pirId))order.pattern=row.pattern;
      restored.set(JSON.stringify([assetId,t]), order);
    }
    histories.set(key, [...restored.values()].sort((a,b)=>a.t-b.t));
  }
  return histories.get(key);
}

export function assignDrone(world, assetId, pirId, t) {
  const order = {assetId, pirId, t};
  if (!valid(world,order) || !stopsFor(world,t).some(stop=>stop.id===pirId))return false;
  const pattern=patternFor(world,pirId);
  if(pattern)order.pattern=pattern;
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
  return asset?.launchAt===null || t<asset?.launchAt ||
    !!asset?.returns?.some(r=>t>=r.returnAt && t<r.until);
}

// A return leg still animates on the map, but its photo window has closed.
export function isReturning(asset,t) {
  return !!asset?.returns?.some(r=>t>=r.passEnd && t<r.returnAt && t<r.until);
}

function holdsFor(world,assetId){
  // Older watches can have adjacent or overlapping pauses. Build one
  // timeline for flight progress without changing the original event log.
  const holds=[];
  for(const event of disruptions(world)){
    if(event.asset!==assetId || event.art!=='hold')continue;
    const t=Math.max(0,event.t), end=Math.min(event.end,world.duration??DURATION);
    if(!(t<end))continue;
    const prior=holds.at(-1);
    if(prior && t<=prior.end)prior.end=Math.max(prior.end,end);
    else holds.push({t,end});
  }
  return holds;
}
function flightTime(t,holds){
  return t-holds.reduce((total,e)=>total+Math.max(0,Math.min(t,e.end)-e.t),0);
}
function clockTime(t,holds){
  for(const e of holds)if(t>=e.t)t+=e.end-e.t;
  return t;
}
function passTimes(eta,holds){
  const end=eta+PASS_DURATION;
  return {passEnd:clockTime(end,holds),returnAt:clockTime(end+TRIP,holds)};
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

// One-way orders retain their PIR for replay and status labels. They are
// arrived on [eta,passEnd), returning on [passEnd,returnAt), then complete.
// Any later order supersedes all three phases, including a mid-return retask.
export function flightStatus(world,assetId,t){
  if(aircraftLost(world,assetId,t)||!world.assets?.some(a=>a.id===assetId && camera(a)))return null;
  const row=history(world).findLast(r=>r.assetId===assetId && r.t<=t);
  if(!row)return null;
  const pir=world.pirs.find(p=>p.id===row.pirId);
  if(!pir)return null;
  const stop=destination(world,pir);
  const holds=holdsFor(world,assetId);
  const arrival=flightTime(row.t,holds)+TRIP;
  const eta=clockTime(arrival,holds);
  const status={pirId:pir.id,name:stop.name,arrived:t>=eta,eta,...(stop.subject?{subject:stop.subject}:{})};
  if(row.pattern!=='pass')return status;
  const {passEnd,returnAt}=passTimes(arrival,holds);
  return {...status,oneWay:true,passEnd,returnAt,arrived:t>=eta && t<passEnd,
    returning:t>=passEnd && t<returnAt,complete:t>=returnAt};
}

// The camera chooser should lead with the flight already doing this job.
// Stable sorting keeps the roster order within each group, including ties.
export function cameraFlights(world,t,pirId){
  return world.assets.filter(camera).map(asset=>{
    const status=flightStatus(world,asset.id,t);
    const assigned=!!pirId && status?.pirId===pirId && !status.returning && !status.complete;
    return {asset,status,assigned};
  }).sort((a,b)=>Number(b.assigned)-Number(a.assigned) || Number(!!b.status)-Number(!!a.status));
}

function cut(route,t){
  const point={...positionAt(route,t),t};
  while(route.length && route.at(-1).t>=t)route.pop();
  route.push(point);
}

const wrapLon=lon=>(lon+540)%360-180;
function singlePass(route,home){
  const {t,lat,lon,alt}=route.at(-1);
  // Continue the inbound line through the stop. If retasked at the exact
  // centre, use a sideways crossing instead of dividing by zero.
  const before=positionAt(route,t-1);
  const x=wrapLon(lon-before.lon), y=lat-before.lat;
  const length=Math.hypot(x,y);
  const dx=length>1e-9?x/length:1, dy=length>1e-9?y/length:0;
  const end=t+PASS_DURATION;
  const bend=(t,east,north)=>({t,lat:Math.max(-90,Math.min(90,lat+north)),lon:wrapLon(lon+east),alt});
  route.push(bend(end,.45*dx,.45*dy),
    bend(end+TRIP/6,.55*dx-.4*dy,.55*dy+.4*dx),
    {t:end+TRIP,lat:home.lat,lon:home.lon,alt:0});
}

function playRoute(home,alt,rows,duration){
  const route=[0,duration].map(t=>({t,lat:home.lat,lon:home.lon,alt:0}));
  for(const [i,row] of rows.entries()){
    // Preserve every previously played sample, even on a mid-trip diversion.
    cut(route,row.t);
    const {lat,lon}=row.stop;
    const eta=row.t+TRIP;
    route.push({t:eta,lat,lon,alt});
    if(row.pattern==='pass'){
      singlePass(route,home);
      continue;
    }
    const end=rows[i+1]?.t??duration;
    const radius=Math.min(.18,90-Math.abs(lat));
    const eight=row.pattern==='eight';
    for(let step=1;route.at(-1).t<end;step++){
      const angle=step*Math.PI/(eight?18:12);
      const east=eight ? .7*Math.sin(2*angle) : Math.cos(angle);
      route.push({t:eta+step*60,lat:lat+radius*Math.sin(angle),lon:wrapLon(lon+radius*east),alt});
    }
  }
  if(route.at(-1).t!==duration)cut(route,duration);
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
    const timed=rows.map(row=>({t:flightTime(row.t,holds),stop:pirs.get(row.pirId),pattern:row.pattern}));
    const returns=timed.flatMap((row,i)=>row.pattern==='pass'?
      [{...passTimes(row.t+TRIP,holds),until:rows[i+1]?.t??duration+1}]:[]);
    const route=playRoute(home,cruiseAlt,timed,duration);
    return {...asset,home,cruiseAlt,launchAt:rows[0]?.t??null,returns,route:retime(route,holds,duration)};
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

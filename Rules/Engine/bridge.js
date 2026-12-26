// One active watch per JSContext. No callbacks, wall time, browser state or external I/O.
import './binary.js';
import {radioSession} from './airfield-radio.js';
import {fieldSound} from './field-sound.js';
import {fieldFlyby} from './flyby.js';
import {visitors} from './visitors.js';
import {fieldBlue} from './field-blue.js';
import {followTraffic} from './traffic-follow.js';
import {picture} from './picture.js';
import {sunLocal} from './src/geo.js';
import {cloudFraction} from './src/weather-field.js';
import * as rules from './src/game.js';
import * as sensors from './src/sensors.js';
import * as reporting from './src/reporting.js';
import {assess, gradeSheet} from './src/scoring.js';
import {UNDETERMINED, worksheetFor} from './src/target-data.js';
import {isMoving, requirementId} from './src/tracks.js';
import {flightAt} from './src/blue-flight.js';
import {FREE} from './src/sensor-aim.js';
import {km} from './src/geo.js';
import {positionAt, eventIndex} from './src/timeline.js';
import {camera, capture, replayShot} from './camera.js';
import {watchCues} from './cues.js';
import {liveHint,markLiveFix} from './live-fix.js';

let game, world, cues, radio;
const pick = (source, keys) => Object.fromEntries(keys.split(' ').map(k => [k, source[k]]));
function check(value, message) {
  if (!value) throw new Error(message);
  return value;
}
function open(req) {
  const {world:w, save} = req;
  check(w?.id && Array.isArray(w.pirs) && w.satellites?.every(s => s.route?.length) && w.duration > 0, 'Invalid watch.');
  check(save == null || (save.v === 1 && Array.isArray(save.orders)), 'Unknown decision log format.');
  rules.forgetGames();
  const next = rules.openGame(w, save ? {getItem: () => JSON.stringify(save), setItem() {}} : null);
  // Evaluate before replacing the existing session so a bad watch cannot destroy it.
  void next.sim;
  game = next;
  world = w;
  cues = watchCues(w,next);
  radio = radioSession(w,next);
}
function targetAt(id,t) {
  const pir = rules.pirAt(game.sim, id, t);
  return check(pir && pir.issued <= t && pir, 'Unknown or unissued requirement.');
}
function requirementAt(id,t) {
  const p = targetAt(id,t);
  return p.of ? targetAt(p.of,t) : p;
}
function pirRow(p,t) {
  const state = rules.requirementState(world, game, requirementId(p), t);
  const estimate = rules.estimateAt(game.sim, p.id, t);
  return {...pick(p, 'id key title question issued deadline priority level sector sector_name min_res escalated'),
    parent:p.of || null, state:state.status, moving:!!estimate, extent:p.extent_m,
    lat:estimate?.lat ?? p.lat, lon:estimate?.lon ?? p.lon, estimate,
    held:state.held.length, pending:state.pending.length, reports:state.reports.length,
    escalation:rules.canEscalate(world, game, requirementId(p), t)};
}
function aircraftRow(a,t) {
  const sim = game.sim, at = rules.aircraftAt(sim,a.id,t), flight = flightAt(world,sim,a,t);
  const {movement, ...pose} = flight || {};
  const endurance = (a.endurance_hours || 0)*3600;
  const started = at.launchedAt ?? (a.holding ? -km(a.holding,a.home)/a.speed_kmh*3600 : t);
  const fuel = at.lost ? 0 : at.airborne ? Math.max(0,endurance-(t-started)) : endurance;
  const leave = at.airborne ? rules.fuelLimit(a,at.launchedAt,at) : null;
  return {id:a.id, name:a.name, type:a.roster?.type, home:a.home?.id, modes:sensors.modesOf(a),
    ...at, endurance, fuel, leave, crew:rules.crewAt(sim,a.id,t),
    flight:{...pose, roll:movement?.roll ?? null, lift:movement?.lift ?? null, down:movement?.down ?? null}};
}
function satelliteRow(a,t) {
  return {id:a.id,name:a.name,mode:a.sensor,modes:sensors.modesOf(a),national:a.national,
    catnr:a.provenance?.catnr, ...positionAt(a.route,t),...rules.satelliteStatus(world,game.sim,a,t)};
}
function passRows(p,t) {
  if (!p) return [];
  return world.satellites.filter(sensors.isSatellite).flatMap(a => sensors.passesFor(world, a, p)
    .filter(x => x.end >= t)
    .map(x => ({asset:a.id,pir:p.id,start:x.start,end:x.end,peak:x.tca,maxElevation:x.maxElevation,mode:a.sensor})))
    .sort((a,b) => a.start - b.start);
}
function eventRows(t,limit,offset=0,full=false) {
  const events = game.sim.events, end = Math.max(0,eventIndex(events,t)-offset);
  return events.slice(Math.max(0,end-limit),end).reverse().map(e => ({...(full ? e :
    pick(e, 'id t kind side severity title asset pir contact reportBy request')),text:e.detail || ''}));
}
// Extra camera samples are read-only. Keep challenge polling and watch
// state refreshes on the same clock as the ordinary player feed.
function lensFor(req,t,p,selected,aircraft) {
  const sim=game.sim;
  const view = selected ? camera(game, selected, p, t, req) : null;
  if (view) {
    if(view.state==='lost' && sensors.isAircraft(selected)) {
      const lostAt=sim.aircraft.get(selected.id)?.lostAt;
      if(Number.isFinite(lostAt) && t>=lostAt && rules.aircraftAt(sim,selected.id,t)?.lost)
        view.lostAt=lostAt;
    }
    if (view.ok && !view.free && view.moving) view.liveFix=liveHint(game,selected.id,view.pir,t);
    const point=view.state==='airfield' ? aircraft?.find(a=>a.id===selected.id)?.flight ?? flightAt(world,sim,selected,t) ?? selected.home : view.free ?? view;
    if (Number.isFinite(point.lat) && Number.isFinite(point.lon)) {
      const {x,y,z}=sunLocal(point.lat,point.lon,Date.parse(world.epoch)+t*1000);
      view.solar={elevation:Math.asin(Math.max(-1,Math.min(1,y)))*180/Math.PI,azimuth:Math.atan2(x,-z)*180/Math.PI};
      if (view.state==='airfield') {
        // blue-sight.js uses the actual position of the aircraft for twilight.
        // Even a radar-only aircraft can show navigation video, never evidence.
        view.sun=view.solar.elevation;
        view.fieldWeather=cloudFraction(world.weather,point.lat,point.lon,t/3600);
        view.visitors=visitors(world,sim,t,selected.home.id);
        view.blue=fieldBlue(world,sim,t,selected,view.visitors);
        view.trafficFollow=followTraffic(world,sim,t,selected,point,view.visitors);
        view.redAir=fieldFlyby(sim,t,selected,point);
        const modes=sensors.modesOf(selected);
        const usual=view.sun>FREE.twilight && modes.includes('EO') ? 'EO' : modes.includes('IR') ? 'IR' : 'EO';
        view.mode=modes.includes(req.mode) && !sensors.isRadar(req.mode) ? req.mode : usual;
        view.sensors=modes.map(mode=>({mode,ok:!sensors.isRadar(mode),usual:mode===usual}));
      }
    }
  }
  return view;
}
function read(req,t) {
  const sim = game.sim, targets = rules.targetsAt(sim,t);
  const p = targets.find(p => p.id === req.pir) || targets[0];
  const planes = world.assets.filter(sensors.isAircraft), sats = world.satellites.filter(sensors.isSatellite);
  const nextIndex = eventIndex(sim.events,t);
  const passes = passRows(p,t);
  const scores = assess(world,game,t);
  const shots = rules.shotsAt(game,t), reports = rules.reportsAt(game,t);
  const aircraft = planes.map(a => aircraftRow(a,t));
  const selected = sensors.findCollector(world, req.asset) || planes[0] || sats[0];
  const view=lensFor(req,t,p,selected,aircraft);
  const existing = game.log.intercepts?.findLast(c => c.asset===selected?.id && c.t<=t && c.lossAt>t);
  // Mirror the original live-camera polling rule. Ordinary reads and replays never issue decisions.
  const intercept = req.detectIntercept && sensors.isAircraft(selected) && (view?.live || existing)
    ? game.intercept(selected.id,t) : existing || null;
  if (game.sim !== sim) return read({...req, detectIntercept:false},t);
  return {t, duration:world.duration, intercept, ...cues.status(t),
    extensions:world.meta.escalations-game.log.escalations.filter(e=>e.t<=t).length, revision:game.revision, seq:game.log.seq,
    next:sim.events[nextIndex]?.t ?? world.duration, eventCount:nextIndex, events:eventRows(t,req.eventLimit ?? 12),
    ...pick(scores,'score band tradecraft collection'), losses:scores.aircraft,
    pirs:targets.map(x => pirRow(x,t)), aircraft,
    satellites:sats.map(a => satelliteRow(a,t)), passes, channels:rules.channelsAt(world,sim,t),
    shots:shots.map(s => ({...pick(s,'id t asset pir mode gsd availableAt bumped'), delivered:rules.delivered(s,t), exploited:!!s.finding})),
    reports:reports.map(r => pick(r,'id t pir action version type delivery reading certainty channel')),
    intercepts:(game.log.intercepts || []).filter(c => c.t <= t && c.lossAt > t),
    airReports:(game.log.airReports || []).filter(c => c.t <= t),
    plan:req.plan && p ? Object.fromEntries(planes.map(a => [a.id,rules.taskingOptions(world,sim,a,p,t)])) : undefined,
    camera:view};
}
function worksheet(req,t) {
  const shot = check(game.log.shots.find(s => s.id === req.shot),'Unknown exposure.');
  check(rules.delivered(shot,t),'Exposure has not been delivered.');
  const pir = requirementAt(shot.pir,t), spec = worksheetFor(pir, isMoving(world,pir));
  return {shot, place:spec.place, keys:spec.keys, parts:spec.parts, undetermined:UNDETERMINED, finding:shot.finding,
    observables:spec.observables.map(o => pick(o,'id prompt level part options'))};
}
function draft(req,t) {
  const pir = requirementAt(req.draft?.pir || req.pir,t), value = {...req.draft,pir:pir.id};
  const state = rules.requirementState(world,game,pir.id,t);
  return {pir:pir.id, text:reporting.compose(world,game,value,t), problems:reporting.draftProblems(world,game,value,t),
    readings:reporting.READINGS, certainty:reporting.CERTAINTY, actions:reporting.ACTIONS, limits:reporting.LIMITS,
    applicable:Array.from(reporting.applicableLimits(pir,state.held.filter(s => value.cites?.includes(s.id)),t,state.pending.length)),
    channels:rules.channelsAt(world,game.sim,t), escalation:rules.canEscalate(world,game,pir.id,t)};
}
function action(name,args) {
  let result;
  const [a,b,c,d,more] = args;
  switch (name) {
    case 'order': result=game.order(a,b,c,d,more || {}); break;
    case 'recall': game.recall(a,b,c); result=true; break;
    case 'crew': result=game.crew(a,b,c); break;
    case 'escalate': result=game.escalate(requirementAt(a,b).id,b); break;
    case 'liveFix': result=markLiveFix(game,a,b,c,d,more); break;
    case 'markFix': result=game.markFix(a,b,c); break;
    case 'clearFix': result=game.clearFix(a,b); break;
    case 'reportAirContact': result=game.reportAirContact(a,b); break;
    case 'intercept': result=game.intercept(a,b); break;
    case 'respond': {
      const call=game.log.intercepts?.findLast(x => typeof a === 'string' ? x.asset === a : x.asset === a.asset && x.t === a.t);
      result=game.respond(call,b,c); break;
    }
    case 'capture': result=capture(game, check(sensors.findCollector(world,a),'Unknown collector.'),targetAt(b,d),d,{...more,mode:c || null}); break;
    case 'updateShot': {
      check(b?.finding && Array.isArray(b.finding.answers),'A worksheet must have answers.');
      const image=check(game.log.shots.find(s=>s.id===a),'Unknown exposure.');
      check(rules.delivered(image,b.finding.t),'Exposure has not been delivered.');
      result=game.updateShot(a,{finding:b.finding}); break;
    }
    case 'fileReport': result=reporting.fileReport(world,game,{...a,pir:requirementAt(a.pir,b).id},b); break;
    case 'reset': game.reset(); cues=watchCues(world,game); result=true; break;
    default: throw new Error('Unknown action: '+name);
  }
  if (result?.ok === false) return {...result,why:result.why || result.problems?.join(' ')};
  if (!result) return {ok:false,why:'Action unavailable.'};
  return {result,...(result.ok ? result : {})};
}
function dispatch(req) {
  if (req.op === 'open') open(req);
  check(game,'Open a watch first.');
  const t = Math.max(0, Math.min(world.duration,req.t ?? (req.op === 'worksheet' ? world.duration : 0)));
  switch (req.op) {
    case 'lens': {
      const targets=rules.targetsAt(game.sim,t);
      const p=targets.find(p=>p.id===req.pir) || targets[0];
      return {camera:lensFor(req,t,p,sensors.findCollector(world,req.asset))};
    }
    case 'open':
    case 'read': return read(req,t);
    case 'picture': return picture(world,game,t,req.details);
    case 'brief': return pick(world,'id seed label epoch duration meta briefing speakers narratives doctrine sectors bases comms');
    case 'save': return {save:game.log,cues:cues.snapshot(req.high ?? t)};
    case 'fieldSound': return fieldSound(world,game,t,req);
    case 'radio': return radio(req,t);
    case 'cue': return cues.choose({...req,t});
    case 'action': return action(req.action,req.args || []);
    case 'events': return {events:eventRows(t,req.limit ?? 100,req.offset ?? 0,true)};
    case 'worksheet': return worksheet(req,t);
    case 'draft': return draft(req,t);
    case 'assess': return assess(world,game,t);
    case 'grade': {
      const shot=worksheet(req,t).shot;
      return {grade:gradeSheet(world,game,requirementAt(shot.pir,t),shot)};
    }
    case 'report': return {report:check(rules.reportsAt(game,t).find(r => r.id === req.report),'Unknown report.')};
    case 'shot': return {camera:replayShot(game,worksheet(req,t).shot)};
    case 'search': return {crew:rules.crewAt(game.sim,req.asset,t),search:rules.searchAt(game.sim,req.asset,t),hold:rules.holdAt(game.sim,req.asset,t)};
    case 'fixes': return {fixes:rules.fixesOn(game,req.pir,t),estimate:rules.estimateAt(game.sim,req.pir,t)};
    default: throw new Error('Unknown operation.');
  }
}
globalThis.watchRequest = json => {
  try { return JSON.stringify({ok:true,...dispatch(JSON.parse(json))}); }
  catch (error) { return JSON.stringify({ok:false,why:String(error.message || error)}); }
};

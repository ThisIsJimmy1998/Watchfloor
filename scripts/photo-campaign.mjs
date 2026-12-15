// Shared-watch regression for verify-photo-game.mjs --campaign.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {ok} from 'node:assert/strict';
import {acceptsMode,rosterSensor} from '../frontend/src/photo-modes.js';
import {cameraWorld,isDrone} from '../frontend/src/camera-roster.js';
import {assignDrone,flightStatus,flightWorld,stopsFor} from '../frontend/src/autopilot.js';
import {coastalStories} from '../frontend/src/coastal-stories.js';
import {makeClock,pirsAt} from '../frontend/src/timeline.js';
import {visibilityAt} from '../frontend/src/visibility.js';
import {saveAssessment,assessmentsAt} from '../frontend/src/assessments.js';
import {photoEvidence} from '../frontend/src/photo-evidence.js';
import {withRedPlayer,redRespond} from '../frontend/src/red-player.js';
import {interruptionAt} from '../frontend/src/interruptions.js';
import {albumHTML} from '../frontend/src/album.js';

function boot(exercise,records) {
  const localStorage = {getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)};
  Object.defineProperty(globalThis,'localStorage',{value:localStorage});
  let page;
  const render = (_,world,api)=>{page={world,send:api.setValue};};
  const window = {CA_EMBEDDED:{},CA:{views:{continuous:{render}}}};
  const document = {getElementById:()=>({}),querySelectorAll:()=>[]};
  runInNewContext(readFileSync(new URL('../frontend/offline.js',import.meta.url),'utf8'),
    {exercise,localStorage,window,document});
  return page;
}

export function campaign({exercise,saved},{createStudio,match,reviewHtml}) {
  const records = saved?.records ?? new Map();
  const page = boot(exercise,records);
  let world = flightWorld(withRedPlayer(coastalStories(cameraWorld(page.world))));
  const clock = makeClock(world.duration);
  if (!saved) page.send({type:'continuous_briefed'});
  clock.seek(world.meta.playback_time??0);
  clock.setRate(world.meta.playback_rate??30);
  const cameras = world.assets.filter(isDrone).map(a=>a.id);
  ok(cameras.length===5 && world.pirs.length===20,'Unexpected watch roster');
  const scored = ()=>({...world,collections:photoEvidence(world,clock.t)});
  const points = ()=>Number(albumHTML(world,clock.t).match(/class="points">(\d+) pts/)?.[1]);
  const fingerprint = ()=>createHash('sha256').update(JSON.stringify([
    clock.t,clock.rate,world.redMoves,cameras.map(id=>flightStatus(world,id,clock.t)),
    reviewHtml(scored(),clock.t),points()
  ])).digest('hex');
  if (saved) {
    ok(world.meta.briefed && world.meta.playback_playing===false &&
      world.meta.playback_high_water===clock.t && fingerprint()===saved.digest,'Reload changed watch progress');
  }
  const turn = (id,kind)=>{if (!interruptionAt(world,id,clock.t)) redRespond(world,id,kind,clock.t);};
  const studio = createStudio(world.epoch,{live:true});
  const end = saved ? world.duration : world.duration/2;
  try {
    // Keep the watch paused between frames. Follow the open assignment list,
    // freeing a camera when its chapter is complete or between photo windows.
    for (;clock.t<end;clock.seek(Math.min(end,clock.t+world.duration/1440))) {
      const t = clock.t, view = scored();
      const open = stopsFor(view,t).filter(stop=>{
        const windows = world.pirs.find(p=>p.id===stop.id).evidence_requirements.windows;
        return !windows || windows.some(([start,finish])=>start<=t && t<finish &&
          !view.collections.some(j=>j.pir===stop.id && j.t>=start && j.t<finish));
      });
      const available = cameras.filter(id=>!interruptionAt(world,id,t)?.untilClose);
      // A one-way pass expires even if the flight is still returning.
      // Reassign spare cameras to unfinished chapters, trying a different
      // compatible filter if the first has not produced a frame.
      const active=available.flatMap(id=>{
        const trip=flightStatus(world,id,t);
        return trip&&!trip.returning&&!trip.complete?[{...trip,id}]:[];
      });
      const sensor=id=>rosterSensor(world.assets.find(a=>a.id===id));
      const waiting=open.filter(stop=>!active.some(trip=>trip.pirId===stop.id));
      const backup=open.filter(stop=>active.some(trip=>trip.pirId===stop.id&&t-trip.eta>=1800));
      for (const id of available) {
        if (interruptionAt(world,id,t)) continue;
        const trip = flightStatus(world,id,t);
        if (!open.some(stop=>stop.id===trip?.pirId)||trip.returning||trip.complete) {
          const compatible=stop=>{
            const rule=world.pirs.find(p=>p.id===stop.id).evidence_requirements;
            return acceptsMode(rule.accepted_sensors,sensor(id));
          };
          const queue=waiting.some(compatible)?waiting:backup;
          const index=queue.findIndex(stop=>compatible(stop)&&
            !active.some(other=>other.pirId===stop.id&&sensor(other.id)===sensor(id)));
          if(index<0)continue;
          const [next]=queue.splice(index,1);
          ok(assignDrone(view,id,next.id,t),'Assignment rejected');
          turn(id,'assign');
          world=flightWorld(world);
          continue;
        }
        if (!trip.arrived || !visibilityAt(world,t,id).size) continue;
        const pir = world.pirs.find(p=>p.id===trip.pirId);
        const source = world.assets.find(a=>a.id===id);
        turn(id,'open');
        const row = match(studio,world,pir,source,trip,t);
        if (!row) continue;
        turn(id,'photo');
        saveAssessment(world,row);
        turn(id,'match');
        ok(photoEvidence(world,t).some(j=>j.pir===pir.id && j.t===t),'Shot missing from evidence');
      }
    }
  } finally {studio.dispose();}
  if (!saved) {
    ok(points()>0 && world.redMoves.length>0 && scored().collections.length>0,'Empty checkpoint');
    page.send({type:'checkpoint',t:clock.t,high_water:clock.t,rate:clock.rate,playing:false});
    return {records,digest:fingerprint(),points:points()};
  }
  const view=scored(), results=pirsAt(view,clock.t);
  const missed=results.filter(p=>!p.answer_supported).map(p=>p.id);
  const answered=results.length-missed.length;
  const pairs=results.filter(p=>p.evidence_requirements.windows?.length===2);
  const filled=pairs.filter(p=>p.evidence_requirements.windows.every(([start,end])=>
    view.collections.filter(j=>j.pir===p.id && j.t>=start && j.t<end).length===1)).length;
  const count=assessmentsAt(world,clock.t).length;
  const report=reviewHtml(view,clock.t);
  ok(report.includes(`>${answered} / 20</strong><small>Answered`) &&
    report.includes(`>${count} / ${count} correct</b>`) && points()>saved.points,'Review score mismatch');
  return {passed:answered===20 && filled===2,
    summary:`Campaign · ${answered}/20 complete · ${filled}/2 comparisons · ${count} matches · ${points()} album points · restore and review passed`+
      (missed.length?' · missed '+missed.join(', '):'')};
}

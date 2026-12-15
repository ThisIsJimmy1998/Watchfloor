import {cameraName, droneClass, isSatellite} from './camera-roster.js';
import {flightStatus} from './autopilot.js';
import {playerId} from './player-id.js';
import {interruptionAt} from './interruptions.js';
import {mountCamera} from './camera-console.js';
import {createStudio} from './capture.js';
import {passWindow,skyPassAt} from './sky-pass.js';
import {saveShot,rollAt} from './film-roll.js';
import {visibilityAt} from './visibility.js';
import {photoSubjects} from './photo-subjects.js';
import {adjustPlayback,clamp} from './timeline.js';
import {frameConditions, compositionScore, clearOptics} from './frame-conditions.js';
import {downloadPNG} from './world-still.js';
export {weatherAt} from './frame-conditions.js';

// These are roles and filters for the photo game. Satellite motion stays on the
// bundled playback tracks. No real sensor, spacecraft or drone is controlled.
import {modesFor, acceptsMode} from './photo-modes.js';
export {modesFor};
export function cameraRole(a){
  if(isSatellite(a))return 'Automatic orbit';
  const level=droneClass(a);
  return level ? level+' drone' : 'No camera';
}

// Project only the public photo rules into the viewfinder. Never send a
// requirement's subject list or the expected answer to the hint.
function photoRule(pir,mode){
  const rule=pir.evidence_requirements||{};
  const fallback={EO:['EO'],RF:['RF']}[pir.preferred_sensor]??['EO','SAR'];
  const accepted=rule.accepted_sensors??fallback;
  const mono=mode==='RADAR'||!accepted.includes('SAR')?'RADAR':'SAR';
  return {
    modes:['EO',mono].filter(filter=>acceptsMode(accepted,filter)),
    minimum:rule.minimum_confidence??.6
  };
}
export function startCamera(shell,world,clock,source,{preferred,initialFraming,renderEarth,encounters=true,onAssign,onExit,onSource,onShutter,onNotice,onPlayback}){
  const [mode]=modesFor(source);
  if(!mode)throw new TypeError('Select a rostered drone or satellite.');
  const showFlybys=encounters&&world.meta?.fictional&&source.kind==='aircraft';
  const aircraft=source.kind!=='satellite';
  const flightAt=t=>aircraft?flightStatus(world,source.id,t):null;
  const rules=new Map(aircraft?(world.pirs||[]).map(pir=>[pir.id,photoRule(pir,mode)]):[]);
  let studio, overview=false, earthZoom=1, transitZoom=1, showingEarth=false, inTransit=false;
  let followContact=!!preferred, lastArrival=null;
  const seed=(world.seed || 0) + [...world.assets,...(world.satellites || [])].indexOf(source)*31;
  let current=preferred,ui,last=-Infinity,photo,shotTimes=[],disposed=false;
  let stateSignature='',shownOutage,showingFlyby=false,showingCountdown=false;
  // Keep only timestamps so playback and rewind update the count without reading
  // image data or querying browser storage on every frame.
  rollAt(world,world.duration).then(({rows})=>{
    if(!disposed)shotTimes=rows.map(row=>row.t);
  });
  const visible=(t,flight=flightAt(t))=>flight?.returning || flight?.complete ?
    new Map() : photoSubjects(world,visibilityAt(world,t,source.id),flight);
  function update(now,force=false){
    if(disposed)return;
    const t=clock.t;
    const shots=shotTimes.filter(time=>time<=t).length;
    const outage=interruptionAt(world,source.id,t);
    // The story clock still runs when the decorative flyby is turned off.
    const secondsLeft=outage?0:(passWindow(world,source.id,t)?.secondsLeft??0);
    const countdown=secondsLeft>0;
    const phase=showFlybys&&!outage?skyPassAt(world,source.id,t):null;
    const flyby=phase!==null;
    const changed=outage?.id!==shownOutage?.id||flyby!==showingFlyby||countdown!==showingCountdown;
    const signature=[t,clock.playing,clock.rate,shots,current,mode,overview,earthZoom].join('/');
    const frameInterval=showingEarth && !inTransit ? 90 : 40;
    if(!force && !changed && ((!flyby&&now-last<frameInterval) || signature===stateSignature))return;
    shownOutage=outage;
    showingFlyby=flyby;
    showingCountdown=countdown;
    last=now;
    stateSignature=signature;
    const flight=flightAt(t);
    const choices=visible(t,flight);
    if(!outage&&!choices.has(current)){
      current=choices.keys().next().value;
      followContact=false;
    }
    const travelling=flight && !flight.arrived;
    const arrival=flight?.arrived && choices.size ? flight.pirId : null;
    if(arrival && lastArrival!==arrival && !followContact)current=choices.keys().next().value;
    lastArrival=arrival;
    const contact=choices.get(current);
    const asset=contact?world.assets.find(a=>a.id===current):null;
    // A wide frame is always attached to the camera source. An empty pass
    // can show geography, but cannot expose or score a missing contact.
    const returning=flight?.returning || flight?.complete;
    inTransit=aircraft && !outage && (returning || (!overview && (!contact || (travelling && !followContact))));
    showingEarth=!!renderEarth && !outage && (overview || inTransit || (!contact && !flyby));
    const wideZoom=inTransit?transitZoom:earthZoom;
    const conditions=frameConditions(world,source,showingEarth?null:asset,mode,t,
      showingEarth ? 1 : contact?.quality);
    let frame=null;
    if(showingEarth){
      frame=renderEarth(source,t,wideZoom,inTransit,phase);
    }else if(!outage && (contact || countdown || flyby)){
      studio ??= createStudio(world.epoch,{live:true,orbital:source.kind==='satellite'});
      // Clear frames in either filter resolve new mesh detail when magnified.
      // In a degraded view the player can only enlarge the recorded pixels.
      const clear=clearOptics(conditions,mode);
      const expose=crop=>studio.render(asset,t,clear?1:conditions.detail,phase,mode,source,conditions.weather,crop);
      frame=clear ? expose : expose();
    }
    photo=frame && contact && !showingEarth && !flyby ? {
      t, pirId:flight?.pirId, alias:contact.alias, source:source.name, sourceId:source.id, mode, conditions
    } : null;
    ui.update({mode, frame, flyby, secondsLeft, interruption:outage, alias:contact?.alias, t,
      overview:showingEarth, earthZoom:wideZoom, inTransit, flight, rule:rules.get(flight?.pirId),
      conditions, playing:clock.playing,
      rate:clock.rate, seed, available:choices.size, shots});
  }
  function mount(){
    ui=mountCamera(shell,{
      source:cameraName(source),sourceAsset:source,mode,initialFraming,onAssign,onExit,onSource:()=>onSource(current),
      onEarth:renderEarth ? zoom=>{
        if(interruptionAt(world,source.id,clock.t))return;
        if(zoom==null){
          overview=!overview;
          if(!overview)followContact=!!current;
        }else if(inTransit)transitZoom=clamp(zoom,1,16);
        else earthZoom=clamp(zoom,1,16);
        update(performance.now(),true);
      }:undefined,
      onTime:action=>{
        adjustPlayback(clock,action);
        onPlayback?.();
        update(performance.now(),true);
      },
      onCycle:dir=>{
        const ids=[...visible(clock.t).keys()];
        overview=false;
        followContact=true;
        if(ids.length)current=ids[(Math.max(0,ids.indexOf(current))+ids.length+dir)%ids.length];
        update(performance.now(),true);
      },
      onShutter:(canvas,framing)=>{
        if(showingFlyby)return;
        if(showingEarth){
          if(inTransit || interruptionAt(world,source.id,clock.t))return;
          downloadPNG(canvas,'Watchfloor-Earth-'+mode+'-'+Math.floor(clock.t)+'s.png')
            .catch(()=>onNotice('Could not save the Earth view.'));
          return;
        }
        if(!photo||!visible(clock.t).has(current)){
          update(performance.now(),true);
          return;
        }
        // Record exactly what was displayed, including crop and weather.
        const frame=document.createElement('canvas');
        frame.width=canvas.width;frame.height=canvas.height;
        frame.getContext('2d').drawImage(canvas,0,0);
        const score=compositionScore(studio.subjectBounds(),framing,frame.width/frame.height);
        photo.conditions={...photo.conditions,framing:score};
        photo.quality=photo.conditions.detail*score;
        photo.shotId=playerId();
        const saved=saveShot(world,frame,photo);
        onShutter({frame,framing,saved,asset:world.assets.find(a=>a.id===current),...photo});
      },
    });
    update(performance.now(),true);
  }
  function dispose(){
    disposed=true;
    ui?.dispose();
    studio?.dispose();
  }
  try{mount();}catch(error){dispose();throw error;}
  return {update,dispose};
}

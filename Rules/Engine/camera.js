// Live and recorded sensors share the same nominal cue, weather, disturbances and scene.
import {feedAccess} from './src/feed-access.js';
import {lookAt, satelliteStatus} from './src/game.js';
import {isSatellite, isRadar, modesOf, carries, modeOptions} from './src/sensors.js';
import {AIM, sightOf, exposureOf, viewOfShot, subjectPoint, refOf, SUBJECT, canGaze, FREE} from './src/sensor-aim.js';
import {drop,horizonDip} from './src/sensor-horizon.js';
import {frameFor, toLocal} from './src/world-frame.js';
import {truthAt, trafficNear, afloat} from './src/tracks.js';
import {km,roll,sunElevation} from './src/geo.js';
import {fieldOf,evidenceShown,deckUniforms} from './src/evidence.js';
import {layout} from './scenes.js';
import {screenPositions} from './camera-smoke.js';
import {flyby} from './flyby.js';
import {nearbyRed} from './src/red-patrols.js';

function dimensions(req) {
  return {width:req.width>0 ? req.width : 1920,height:req.height>0 ? req.height : 1080};
}
function sight(game,source,p,t,req) {
  const {world,sim}=game, access=feedAccess(world,sim,source,t,p?.id);
  const orbital=isSatellite(source);
  const unavailable=orbital && satelliteStatus(world,sim,source,t);
  const mode=req.mode && carries(source,req.mode) ? req.mode : access.mode;
  const selected=access.pir ?? p?.id;
  const base={asset:source.id,pir:selected,mode:mode || modesOf(source)[0],orbital,
    state:access.state,live:access.live && !unavailable?.down,ok:false,objects:[]};
  if (!base.live || access.state==='airfield') {
    return {base:{...base,reason:unavailable?.why || (access.weather ? 'weather' : access.state)}};
  }
  const size=dimensions(req);
  const read=(wanted,gaze=null)=>sightOf(world,sim,source,t,{selected,feed:access.state,mode:wanted,
    pan:req.pan || {x:req.x||0,z:req.z||0},field:req.field>0 ? req.field : null,
    size,gaze});
  let view=read(mode);
  if (access.state==='range') {
    // camera-session.js hands a lost manual mode back to the aircraft. A
    // long-range radar can see the cue before the turret reaches it.
    const modes=()=> {
      const pir=view.chosen?.pir || view.aim?.cue;
      return modeOptions(world,source,access.at,access.at.profile,
        pir && {...pir,isar_target:pir.isar_identifies},t);
    };
    let options=modes();
    if (mode!==access.mode && (view.chosen?.pir.id!==selected || options.some(o=>o.mode===mode && !o.ok))) {
      view=read(access.mode);
      options=modes();
    }
    // The native selector clears a manual choice when "usual" is clicked.
    // If automatic selection prefers SAR over an available ISAR on land,
    // ISAR must remain a manual choice. Leave unavailable bands disabled.
    if (options.some(o=>o.usual && o.ok && o.mode!==access.mode)) {
      for (const option of options) option.usual=option.mode===access.mode;
    }
    base.sensors=options;
    // Keep the cued site's geometry as a local coordinate frame. A gaze
    // has no chosen target, no live fix and no shutter in the legacy game.
    base.canLookAhead=!!view.chosen && canGaze(source);
    if(base.canLookAhead && req.gaze) {
      const {from,heading}=view.aim;
      const g=req.gaze;
      const gaze=g.ahead ? {yaw:heading,fov:FREE.ahead,
        pitch:-horizonDip(from.alt*1000)-FREE.ahead*size.height/size.width/4} : g;
      if([gaze.yaw,gaze.pitch,gaze.fov].every(Number.isFinite)) {
        const daylight=sunElevation(from.lat,from.lon,Date.parse(world.epoch)+t*1000)>FREE.twilight;
        const modes=modesOf(source);
        const usual=daylight && modes.includes('EO') || !modes.includes('IR')?'EO':'IR';
        const optical=modes.includes(req.mode) && !isRadar(req.mode) ? req.mode : usual;
        const free=read(optical,gaze);
        if(free.free) {
          free.framePir=view.chosen.pir;
          free.view.heading=free.horizon.heading;
          free.free.locked=!!gaze.locked;
          base.sensors=modes.map(mode=>({mode,ok:!isRadar(mode),usual:mode===usual}));
          view=free;
        }
      }
    }
  }
  return {base,view};
}
function scene(world,view,p,t,ref,sim,regional=false,renderScreens=false) {
  const truth=truthAt(world,p,t), {x:dx,z:dz}=toLocal(ref,truth);
  const {x:panX,z:panZ}=toLocal(ref,view.at);
  const [originX,originZ]=SUBJECT[p.key] || [0,0];
  // Free look has no chosen target. Its lens mask stays false, but
  // each site, including the reference site, retains its own scene mask.
  const concealed=view.free ? !!view.scenes?.find(s=>s.pir.id===p.id)?.ccd : !!view.ccd;
  const {objects}=regional?{objects:[]}:layout(world,p,t,concealed);
  const smoke=renderScreens && !regional && (view.mode==='EO'||view.mode==='IR') ? [] : null;
  if(smoke && concealed)
    screenPositions(smoke,p,dx,dz);
  const neighbors=sim.pirs.filter(n=>n.id!==p.id && afloat(world,n,t) && km(truthAt(world,n,t),view.at)<=70)
    .map(n=>{
      const {x,z}=toLocal(ref,truthAt(world,n,t));
      const ccd=!!view.scenes?.find(s=>s.pir.id===n.id)?.ccd;
      if(smoke && ccd) screenPositions(smoke,n,x,z);
      return {pir:n.id,scene:n.key,variant:n.variant,part:n.of?'moving':n.parts?'fixed':null,dx:x,dz:z,
        objects:layout(world,n,t,ccd).objects.map(o=>({...o,x:o.x+x,z:o.z+z}))};
    });
  // Replay and live cameras use the same piecewise course history. The
  // patrols are background traffic and never contribute evidence anchors.
  const patrol=nearbyRed(sim,view,t);
  const redAir=flyby(patrol.redAir || [],view,ref,t,sim);
  const redShips=(patrol.redShips || []).map(a=>({
    id:a.id,kind:a.kind,...toLocal(ref,a),heading:a.course,kn:a.kn,
    wakeKn:Math.round(a.kn/2)*2}));
  const traffic=trafficNear(world,t,view.at,Math.min(70,view.extent/1000+5)).map(a => ({
    id:a.id,kind:a.kind,L:a.L,tint:a.tint,size:a.size,...toLocal(ref,a),heading:a.course,kn:a.kn}));
  // A forward camera intersects a 3D cloud volume. Anchor its lattice
  // at the scene origin, without the optical image's planar parallax.
  // The regular exposure path retains its own line-of-sight correction.
  const deck=deckUniforms(world,view.free?{...view,at:ref,azimuth:0,elevation:90}:view,t);
  return {pir:p.id,scene:p.key,variant:p.variant,deck,dx,dz,panX,panZ,originX,originZ,neighbors,ref:{lat:ref.lat,lon:ref.lon},
    ...(smoke?.length ? {smoke} : {}),
    moving:!!p.aim,part:p.of?'moving':p.parts?'fixed':null,extent:p.extent_m,
    objects:objects.map(o => ({...o,x:o.x+dx,z:o.z+dz})),traffic,redShips,redAir};
}
export function camera(game,source,p,t,req) {
  const {base,view:s}=sight(game,source,p,t,req);
  if (!s?.ok) return base;
  const {look,view,at,chosen}=s;
  // An orbital slew may show the incoming or departing site without
  // a collection opportunity. Only the unmodified sight owns the shutter.
  const cue=s.orbital && !chosen && s.aim.pass && s.aim.cue?.issued<=t ? s.aim.cue : null;
  const frame=chosen?.pir || s.framePir || cue;
  // Between passes, the original sight stays on the ground ahead of the
  // satellite. Use its aim, field and weather, with no site or evidence.
  const idle=s.orbital && !chosen && s.aim.phase==='idle';
  let ref=frame && subjectPoint(frame,t),orbitalPreview;
  if(idle) orbitalPreview={phase:'idle',regional:true};
  if(cue) {
    const regional=km(at,ref)*1000>Math.max(45000,s.field);
    orbitalPreview={phase:s.aim.phase,opens:Math.max(cue.issued,s.aim.pass.start),regional};
    if(regional) ref=at;
  }
  const reason=!frame && !idle && p ? lookAt(game.world,game.sim,source,p,t,req.mode || null) : null;
  let eye;
  if(s.free && ref) {
    const {x,z}=toLocal(ref,s.free);
    eye={x,z,height:s.free.alt-drop(Math.hypot(x,z))};
  }
  const display=cue?{...view,ccd:!!view.scenes?.find(o=>o.pir.id===cue.id)?.ccd}:view;
  return {...base,ok:!!frame && !cue,reason:frame || idle?null:reason?.detail || reason?.reason || 'No cue',
    targets:s.targets.map(x=>x.pir.id),lat:at.lat,lon:at.lon,mode:look.mode,
    gsd:look.gsd,previewGsd:look.commercial || (s.orbital && !source.national) ? Math.max(look.gsd*5,2.6) : look.gsd,
    cloud:look.cloud,cflos:look.cflos,dark:!!look.dark,azimuth:look.azimuth,elevation:look.elevation,
    slantKm:look.slantKm,jam:look.jam,dazzle:look.dazzle,ccd:!!display.ccd,
    commercial:!!look.commercial,latency:look.latency || 0,sun:look.sun,niirs:look.niirs,
    field:s.field,narrowest:s.narrowest,widest:s.widest,free:view.free,pan:s.steer,eye,
    orbitalPreview,...(idle ? {pir:null,scene:'GROUND_TRACK',extent:AIM.idle[s.kind],deck:deckUniforms(game.world,view,t)} :
      frame ? scene(game.world,display,frame,t,ref,game.sim,orbitalPreview?.regional,req.renderScreens) : {})};
}
export function replayShot(game,shot,renderScreens=false) {
  const view=viewOfShot(game.world,game.sim,shot), p=game.sim.pirs.find(p=>p.id===shot.pir);
  // viewOfShot stores the historical mask per scene. The primary layout
  // also needs the shutter's own flag, independent of the current clock.
  return {...shot,...scene(game.world,{...view,ccd:shot.fx?.ccd},p,shot.t,refOf(p,shot),game.sim,false,renderScreens),field:fieldOf(shot.extent,shot.crop),
    lat:view.at.lat,lon:view.at.lon,ccd:shot.fx?.ccd,dazzle:shot.fx?.dazzle,jam:shot.fx?.jam};
}
// The original shutter (camera-session.js) used the camera's evidence function before
// persisting the exposure. Unreal owns the pixels. The decision log stores only its metadata.
export function capture(game,source,p,t,req,measureOnly=false) {
  const {base,view:s}=sight(game,source,p,t,req);
  if (!s?.chosen || s.chosen.pir.id!==p.id || (req.mode && req.mode!==s.look.mode))
    return {ok:false,why:base.reason || 'No access through this sensor at this time.'};
  const {world,sim}=game, live=dimensions(req), size={width:1920,height:Math.round(1920*live.height/live.width)};
  const frame=frameFor(world,s.at);
  const visible=(v,target)=>{
    if (!afloat(world,target,t) || km(truthAt(world,target,t),v.at)>70) return 0;
    const ccd=!!v.scenes?.find(x=>x.pir.id===target.id)?.ccd;
    return evidenceShown(world,v,t,size,target,layout(world,target,t,ccd).evidence,frame);
  };
  const taken=exposureOf(world,sim,source,t,s,size,visible);
  // Console magnification does not affect the recorded field. Resolve the
  // actual PIR under the steered aim, including an adjacent target, without
  // allocating a decision ID, revealing the assessment or placing an order.
  if (measureOnly) return {field:fieldOf(taken.frame.extent,{...size,zoom:taken.frame.zoom})};
  const {pir,look,seen}=taken;
  const bumped=!!look.commercial && roll(world.seed,'bump:'+source.id+':'+pir.key+':'+(look.pass?.key ?? look.pass?.drawStart ?? look.pass?.start)) < (source.bump_risk || 0);
  // The vendor's allocation is resolved only on a shutter press. For
  // ordinary exposures the native player still commits after the PNG write.
  if(req.preemptedOnly && !bumped)return {ok:false,why:'Image required.'};
  const record={t,asset:source.id,pir:pir.id,mode:look.mode,gsd:look.gsd,elevation:look.elevation,azimuth:look.azimuth,slantKm:look.slantKm,
    sun:look.sun,cloud:look.cloud,cflos:look.cflos,dark:!!look.dark,orbital:s.orbital,extent:pir.extent_m,crop:{zoom:taken.frame.zoom,x:0,y:0,...size},
    fx:{dazzle:look.dazzle || 0,jam:look.jam || 0,ccd:!!look.ccd},availableAt:t+(look.latency || 0),commercial:!!look.commercial,bumped,
    visible:bumped?0:seen};
  if (!s.orbital && isRadar(look.mode)) record.projection='oblique';
  const mate=pir.parts ? sim.pirs.find(q=>pir.of ? q.id===pir.of : q.of===pir.id) : null;
  const also=mate && !bumped ? visible(taken.view,mate) : 0;
  if (also>0) record.also=also;
  if (Math.hypot(taken.offset.x,taken.offset.z)>.01) record.aim={x:Math.round(taken.offset.x*100)/100,z:Math.round(taken.offset.z*100)/100};
  if (taken.ref) record.ref={lat:Math.round(taken.ref.lat*1e6)/1e6,lon:Math.round(taken.ref.lon*1e6)/1e6};
  if (!bumped) record.frame=frame.id;
  record.id=game.nextId('IMG');
  return game.addShot(record);
}

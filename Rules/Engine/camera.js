// Live and recorded sensors share the same nominal cue, weather, disturbances and scene.
import {feedAccess} from './src/feed-access.js';
import {lookAt, satelliteStatus} from './src/game.js';
import {isSatellite, modesOf, carries, modeOptions} from './src/sensors.js';
import {sightOf, exposureOf, viewOfShot, subjectPoint, refOf, SUBJECT} from './src/sensor-aim.js';
import {frameFor, toLocal} from './src/world-frame.js';
import {truthAt, trafficNear, afloat, withParts} from './src/tracks.js';
import {km,roll} from './src/geo.js';
import {fieldOf,evidenceShown,deckUniforms} from './src/evidence.js';
import {layout} from './scenes.js';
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
  const read=wanted=>sightOf(world,sim,source,t,{selected,feed:access.state,mode:wanted,
    pan:req.pan || {x:req.x||0,z:req.z||0},field:req.field>0 ? req.field : null,
    size:dimensions(req),gaze:req.gaze || null});
  let view=read(mode);
  if (access.state==='range' && !req.gaze) {
    // camera-session.js hands a lost manual mode back to the aircraft. A
    // long-range radar can see the cue before the turret reaches it.
    const modes=()=> {
      const pir=view.chosen?.pir || view.aim?.cue;
      return modeOptions(world,source,access.at,access.at.profile,
        pir && {...pir,isar_target:pir.isar_identifies},t);
    };
    let options=modes();
    if (mode!==access.mode && (!view.chosen || options.some(o=>o.mode===mode && !o.ok))) {
      view=read(access.mode);
      options=modes();
    }
    base.sensors=options;
  }
  return {base,view};
}
function scene(world,view,p,t,ref,sim) {
  const truth=truthAt(world,p,t), {x:dx,z:dz}=toLocal(ref,truth);
  const {x:panX,z:panZ}=toLocal(ref,view.at);
  const [originX,originZ]=SUBJECT[p.key] || [0,0];
  const {objects}=layout(world,p,t,!!view.ccd);
  const neighbors=withParts(world,world.pirs).filter(n=>n.id!==p.id && afloat(world,n,t) && km(truthAt(world,n,t),view.at)<=70)
    .map(n=>{
      const {x,z}=toLocal(ref,truthAt(world,n,t));
      const ccd=!!view.scenes?.find(s=>s.pir.id===n.id)?.ccd;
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
    id:a.id,kind:a.kind,L:a.L,...toLocal(ref,a),heading:a.course,kn:a.kn}));
  return {pir:p.id,scene:p.key,variant:p.variant,deck:deckUniforms(world,view,t),dx,dz,panX,panZ,originX,originZ,neighbors,ref:{lat:ref.lat,lon:ref.lon},
    moving:!!p.aim,part:p.of?'moving':p.parts?'fixed':null,extent:p.extent_m,
    objects:objects.map(o => ({...o,x:o.x+dx,z:o.z+dz})),traffic,redShips,redAir};
}
export function camera(game,source,p,t,req) {
  const {base,view:s}=sight(game,source,p,t,req);
  if (!s?.ok) return base;
  const {look,view,at,chosen}=s;
  const reason=!chosen && p ? lookAt(game.world,game.sim,source,p,t,req.mode || null) : null;
  return {...base,ok:!!chosen,reason:chosen?null:reason?.detail || reason?.reason || 'No cue',
    targets:s.targets.map(x=>x.pir.id),lat:at.lat,lon:at.lon,mode:look.mode,
    gsd:look.gsd,previewGsd:look.commercial || (s.orbital && !source.national) ? Math.max(look.gsd*5,2.6) : look.gsd,
    cloud:look.cloud,cflos:look.cflos,dark:!!look.dark,azimuth:look.azimuth,elevation:look.elevation,
    slantKm:look.slantKm,radarTrack:view.radarTrack,jam:look.jam,dazzle:look.dazzle,ccd:!!look.ccd,
    commercial:!!look.commercial,latency:look.latency || 0,sun:look.sun,niirs:look.niirs,
    field:s.field,narrowest:s.narrowest,widest:s.widest,free:view.free,pan:s.steer,
    ...(chosen ? scene(game.world,view,chosen.pir,t,subjectPoint(chosen.pir,t),game.sim) : {})};
}
export function replayShot(game,shot) {
  const view=viewOfShot(game.world,game.sim,shot), p=game.sim.pirs.find(p=>p.id===shot.pir);
  return {...shot,...scene(game.world,view,p,shot.t,refOf(p,shot),game.sim),field:fieldOf(shot.extent,shot.crop),
    lat:view.at.lat,lon:view.at.lon,ccd:shot.fx?.ccd,dazzle:shot.fx?.dazzle,jam:shot.fx?.jam};
}
// The original shutter (camera-session.js) used the camera's evidence function before
// persisting the exposure. Unreal owns the pixels. The decision log stores only its metadata.
export function capture(game,source,p,t,req) {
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
  const {pir,look,seen}=taken;
  const bumped=!!look.commercial && roll(world.seed,'bump:'+source.id+':'+pir.key+':'+(look.pass?.key ?? look.pass?.drawStart ?? look.pass?.start)) < (source.bump_risk || 0);
  const record={t,asset:source.id,pir:pir.id,mode:look.mode,gsd:look.gsd,elevation:look.elevation,azimuth:look.azimuth,slantKm:look.slantKm,
    sun:look.sun,cloud:look.cloud,cflos:look.cflos,dark:!!look.dark,orbital:s.orbital,extent:pir.extent_m,crop:{zoom:taken.frame.zoom,x:0,y:0,...size},
    fx:{dazzle:look.dazzle || 0,jam:look.jam || 0,ccd:!!look.ccd},availableAt:t+(look.latency || 0),commercial:!!look.commercial,bumped,
    visible:bumped?0:seen};
  if (taken.view.radarTrack!=null) record.radarTrack=taken.view.radarTrack;
  const mate=pir.parts ? sim.pirs.find(q=>pir.of ? q.id===pir.of : q.of===pir.id) : null;
  const also=mate && !bumped ? visible(taken.view,mate) : 0;
  if (also>0) record.also=also;
  if (Math.hypot(taken.offset.x,taken.offset.z)>.01) record.aim={x:Math.round(taken.offset.x*100)/100,z:Math.round(taken.offset.z*100)/100};
  if (taken.ref) record.ref={lat:Math.round(taken.ref.lat*1e6)/1e6,lon:Math.round(taken.ref.lon*1e6)/1e6};
  if (!bumped) record.frame=frame.id;
  record.id=game.nextId('IMG');
  return game.addShot(record);
}

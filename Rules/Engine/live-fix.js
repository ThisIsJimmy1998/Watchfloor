// camera-session.js, 4242bba. A live fix marks the latest exposure from this
// collector. The operator may have slewed the camera since the shutter fired.
import {km} from './src/geo.js';
import {toGeo,toLocal} from './src/world-frame.js';
import {groundProjector} from './src/evidence.js';
import {isRadar} from './src/sensors.js';

const MARK_WITHIN=30;

export function liveExposure(game,asset,pir,t) {
  const target=game.sim.pirs.find(p=>p.id===pir);
  if (!target?.aim) return null;
  const shot=game.log.shots.findLast(s=>s.asset===asset && s.pir===pir && !s.bumped);
  return shot && shot.t<=t && t-shot.t<=MARK_WITHIN && shot.availableAt<=t ? shot : null;
}

export function liveHint(game,asset,pir,t) {
  const shot=liveExposure(game,asset,pir,t);
  return shot ? {id:shot.id,until:shot.t+MARK_WITHIN} : null;
}

function insideExposure(shot,ref,place) {
  if (!Number.isFinite(place?.lat) || !Number.isFinite(place?.lon)) return false;
  if (shot.orbital || (isRadar(shot.mode) && shot.projection!=='oblique')) {
    // Preserve the original tolerance for plan imagery.
    const centre=shot.aim ? toGeo(ref,shot.aim.x,shot.aim.z) : ref;
    return km(centre,place)*1000<=shot.extent*.7;
  }
  // An oblique image covers a trapezoid, often much longer on the far side.
  const point=toLocal(ref,place), project=groundProjector(shot,shot.crop,shot.aim || {x:0,z:0});
  const {x,y}=project(point.x,point.z);
  return x>=0 && x<=1 && y>=0 && y<=1;
}

export function markLiveFix(game,asset,pir,id,t,place) {
  const shot=liveExposure(game,asset,pir,t);
  if (!shot || shot.id!==id)
    return {ok:false,why:'Take an exposure and mark it here within 30 s, or use Imagery.'};
  const ref=shot.ref || game.sim.pirs.find(p=>p.id===pir);
  if (!insideExposure(shot,ref,place))
    return {ok:false,why:'Point outside '+id+'. Mark the fix inside the exposure.'};
  return game.markFix(shot.id,place,t);
}

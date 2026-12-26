// The microphone rides on the collector, even while its turret is turned.
import {km, bearing} from './src/geo.js';

const fighterPitch = {F35: 1, F16: 1.10, F22: .94};

export function departureSound(sight) {
  const listener = sight?.flight;
  if (!listener?.drawn || listener.agl > 2400 || listener.phase === 'lost') return null;
  let loudest = null;
  for (const jet of sight.view?.traffic || []) {
    if (jet.base !== listener.base || !Object.hasOwn(fighterPitch,jet.type)) continue;
    if (jet.phase !== 'lineup' && jet.phase !== 'roll' && jet.phase !== 'climb') continue;
    const distance = Math.hypot(1000*km(listener,jet), (jet.agl||0) - listener.agl);
    // The two seconds on the centreline give the engine time to spool up.
    const power = jet.phase === 'lineup' ? .18 :
      jet.phase === 'roll' ? .45 + .55*Math.min(1,jet.speed/52) : 1;
    const level = power * Math.max(0,1-distance/7200) / Math.hypot(1,distance/1150);
    if (!level || level <= (loudest?.level || 0)) continue;
    const angle = bearing(listener,jet);
    const approach = -Math.cos((jet.heading-angle)*Math.PI/180) * jet.speed;
    const doppler = Math.max(.7, Math.min(1.4, 343/(343-approach)));
    loudest = {level, pan: .66*Math.sin((angle-listener.heading)*Math.PI/180),
      pitch: fighterPitch[jet.type] * (.78 + .22*power) * doppler,
      cutoff: 165 + 820*power / (1 + distance/1300)};
  }
  return loudest;
}

import {atField} from './airfield-radio.js';
import {conditions} from './src/weather-visuals.js';
import {isAircraft,isRadar} from './src/sensors.js';

// A read-only sample. Only the current aircraft can contribute local
// weather. No synthetic overflights, flight commands or camera polling.
export function fieldSound(world,game,t,req) {
  const source=world.assets.find(a=>a.id===req.asset);
  if(!source || !isAircraft(source)) return {};
  const sight=req.field ? atField(world,game.sim,source,t) : null;
  const pass=req.jets ? departureSound(sight) : null;
  if(!req.weather || isRadar(req.mode)) return {pass};
  const point=req.field ? sight?.flight : req;
  if(!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon)) return {pass};
  const {wind,rain,thunder}=conditions(world,point,t,req.cover);
  return {pass,wind:wind.speed,rain,thunder};
}

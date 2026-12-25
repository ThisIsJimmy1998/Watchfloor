// Red air is scenery in the free optical sight, as in blue-sight.js.
// Only poses from the watch's current patrols or an existing challenge
// enter this layer. Looking never issues an intercept or a flight order.
import {nearbyRed} from './src/red-patrols.js';
import {flybyPair} from './src/intercept.js';
import {airframeOf,fieldOf,toField} from './src/blue-bases.js';
import {drawnBase} from './src/field-anchors.js';
import {toLocal} from './src/world-frame.js';
import {destination} from './src/geo.js';
import {drop,groundRange,horizonDip,REACH} from './src/sensor-horizon.js';
import {lightOffset} from './visitors.js';

export function flyby(air,view,ref,t,sim) {
  if(!view.free || view.orbital || view.mode==='SAR' || view.mode==='ISAR') return [];
  const {free,own}=view;
  const pass=own && sim?.intercepts?.findLast(c=>c.asset===own && t>=c.t && t<c.t+70);
  if(pass) {
    const others=air.filter(a=>a.id!==pass.patrol && a.id!==pass.patrol+'-2');
    air=[...others,...flybyPair(pass,free,view.heading??free.yaw,t)];
  }
  return air.map(a=>{
    const {x,z}=toLocal(ref,a);
    return {id:a.id,type:a.type,x,z,height:a.alt*1000-drop(Math.hypot(x,z)),
      heading:a.heading,pitch:a.pitch??0,bank:a.bank??0,offset:lightOffset(a.id)};
  });
}

// Project into the same local tangent plane as the native runway.
// The eye and near-ground anchor follow the original ahead navigation view.
export function fieldFlyby(sim,t,source,flight) {
  const field=fieldOf(source.home);
  if(!field || !sim?.redWatch || !Number.isFinite(flight?.lat) || !Number.isFinite(flight.lon)) return [];
  const spec=airframeOf(source),heading=flight.heading??field.bearing;
  const agl=Math.max(spec.eye,(flight.agl??0)+spec.eye);
  const level=(flight.alt??field.surface/1000)*1000;
  const high=level+spec.eye+spec.nose*Math.sin((flight.pitch??0)*Math.PI/180);
  const eye=destination(flight,heading,spec.nose/1000);
  const up=Math.min(1,Math.max(0,(flight.agl??0)/120));
  const pitch=-1.2+(1.2-horizonDip(Math.max(1,level))-26*9/64)*up*up*(3-2*up);
  const cap=agl<5000?Math.max(800,30*agl):REACH;
  const out=Math.max(40,Math.min(cap,REACH,groundRange(agl,pitch)));
  const home=drawnBase(source.home),at=destination(eye,heading,out/1000);
  const a=toLocal(at,eye),o=toLocal(at,home);
  const blend=Math.min(1,Math.max(0,(5000-(flight.agl??0))/3000))*(flight.blend??1);
  const alt=high+blend*(drop(Math.hypot(a.x,a.z))-drop(Math.hypot(o.x,o.z)));
  const view={free:{...eye,alt,yaw:heading},own:source.id,heading,at};
  const air=nearbyRed(sim,view,t).redAir||[];
  const rw=field.runways[0];
  return flyby(air,view,home,t,sim).map(a=>{
    const [u,v]=toField(field,[a.x,a.z]);
    // Same east/south convention as a site with the runway acting as north.
    return {...a,x:v-rw.v,z:rw.a-u,height:a.height-field.surface,heading:a.heading-field.bearing};
  });
}

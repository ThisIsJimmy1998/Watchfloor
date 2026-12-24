// The geometry used by sensor-aim.js, from sensor-horizon.js in 4242bba.
import {toGeo} from './world-frame.js';
export const EARTH = 6371008.8;
const RAD = Math.PI / 180;
export const REACH = 150000;                             // metres: the picture's frame is anchored no farther than this ahead of the aircraft
export const LIMITS = {up: 14, down: -89.5, wide: 42};    // degrees: how far the line of sight lifts above level and drops, and the lens's widest field
// Where a line of sight `pitch` degrees above level from `alt` metres up meets the sea: metres along the ground,
// or Infinity when it clears the horizon. And the dip of the horizon itself, degrees below level.
export function groundRange(alt, pitch) {
  const r = EARTH + alt, p = pitch * RAD, miss = r * Math.cos(p);
  if (p >= 0 || miss >= EARTH) return Infinity;
  const t = -r * Math.sin(p) - Math.sqrt(EARTH * EARTH - miss * miss);
  return EARTH * Math.atan2(t * Math.cos(p), r + t * Math.sin(p));
}
export const horizonDip = alt => Math.acos(EARTH / (EARTH + alt)) / RAD;
// The point of the Earth a free look's picture is laid out about: where the line of sight meets the sea, or as
// far toward it as the frame reaches.
export function anchorOf(free) {
  return toGeoAlong(free, free.yaw, Math.min(reachFrom(free.alt), groundRange(free.alt, free.pitch)));
}
// How far ahead of the camera the picture's frame may be anchored: as far as a frame reaches from a cruising
// aircraft; from low down no farther than most of the way to a horizon that is itself near (five kilometres off
// from two metres up), so that the ground in front of a camera on an apron is the ground the picture is laid out on.
export const reachFrom = alt => Math.min(REACH, 400 + .6 * Math.sqrt(2 * EARTH * Math.max(0, alt)));
function toGeoAlong(place, bearing, metres) { return toGeo(place, Math.sin(bearing * RAD) * metres, -Math.cos(bearing * RAD) * metres); }
export const drop = metres => metres * metres / (2 * EARTH);

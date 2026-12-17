// Clearance for scenery, using the same metric geometry as the regional
// paint. The centre line may cross a plot even when its endpoints are
// many districts away. Filter once for each neighbourhood.
import {nearbyWays, nearbyWorks} from './region-maps.js';

export function corridors(frame, x, z, radius) {
  const centre = {x, z};
  const ways = [];
  const distance2 = (x, z, line) => {
    const q = Math.max(0, Math.min(1, ((x - line.x) * line.dx + (z - line.z) * line.dz) * line.reciprocal));
    return (x - line.x - q * line.dx) ** 2 + (z - line.z - q * line.dz) ** 2;
  };
  for (const [x0,z0,x1,z1,bridge] of nearbyWays(frame, centre)) {
    const dx = x1-x0, dz = z1-z0;
    const line = {x:x0, z:z0, dx, dz, reciprocal:1 / Math.max(.001, dx * dx + dz * dz), half:bridge ? 21 : 14};
    if (distance2(x, z, line) <= (radius + line.half) ** 2) ways.push(line);
  }
  const fields = nearbyWorks(frame, centre).fields.filter(([fx,fz,,,len]) =>
    Math.hypot(x - fx, z - fz) < radius + len + 1150);
  return function reserved(px, pz, margin = 0) {
    for (let i = 0; i < ways.length; i++) {
      if (distance2(px, pz, ways[i]) <= (ways[i].half + margin) ** 2) return true;
    }
    for (let i = 0; i < fields.length; i++) {
      const [fx,fz,ca,sa,len,count] = fields[i], dx = px - fx, dz = pz - fz;
      const along = dx * ca + dz * sa, across = -dx * sa + dz * ca;
      if (Math.abs(along) > len + 325 + margin) continue;
      if (across > -200 - margin && across < (count - 1) * 420 + 200 + margin) return true;
      if (Math.abs(along + .1 * len) < 748 + margin && across > -631 - margin && across < -275 + margin) return true;
    }
    return false;
  };
}

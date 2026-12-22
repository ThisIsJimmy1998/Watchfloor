import * as THREE from 'three';
import {P, paint} from './target-works.js';

const white = paint(0xe3e1d4), limit = paint(0xb74333);

// Lay concrete from the apron to the hangar, in either direction. The
// outer flare eases the turn and the yellow guides meet individual doors.
export function apronDoor(d, pave, yellow) {
  const rows = new Map();
  const tie = (u,width,edge,door,centres) => {
    const a = u - width/2, b = u + width/2, sign = Math.sign(door-edge);
    const depth = Math.abs(door-edge), flare = edge + 4*sign;
    if (!rows.has(edge)) rows.set(edge,[]);
    rows.get(edge).push([[a-4,edge],[a,flare],[a,door],[b,door],[b,flare],[b+4,edge]]);
    d.claim(u,(edge+door)/2,width,depth,2);
    for (const side of [a+1.3,b-1.3]) d.line(side,edge,side,door,.26,white,.35);
    for (const x of centres) {
      d.line(x,edge-sign,x,door-.8*sign,.2,yellow,.36);
      d.line(x-3,door-sign,x+3,door-sign,.24,limit,.37);
      d.stain('rubber',x,(edge+door)/2,4,depth+3,0,false,.331);
    }
  };
  // The mouths of the bays form one outline with their parent apron.
  // This avoids a new draw for every door and a buried wall at each join.
  const lay = ({a,b,near,far},lane) => {
    const mouths = rows.get(far).sort((left,right) => left[0][0]-right[0][0]);
    pave.lay([[a,near],[a,far],...mouths.flat(),[b,far],[b,near]],pave.concrete,lane);
  };
  return {tie,lay};
}

const plane = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).toNonIndexed();

// A vehicle on the lower service road rises to the apron on the last
// eight metres. Both the white edgelines and the road grade with it.
export function apronDrive(d, x, from, edge, width = 5.7) {
  const side = Math.sign(edge-from), foot = edge - 8*side;
  d.road([[x,from],[x,foot]],width,P.old,.086);
  const z = (foot+edge)/2, rise = .214;
  const yaw = -side*Math.PI/2, pitch = Math.atan2(rise,8), length = Math.hypot(8,rise);
  d.put(plane,P.old,x,.193,z,length,1,width,yaw,pitch);
  d.claim(x,z,width,8,1);
  for (const sign of [-1,1])
    d.put(plane,white,x+sign*(width/2-.26),.201,z,length,1,.16,yaw,pitch);
}

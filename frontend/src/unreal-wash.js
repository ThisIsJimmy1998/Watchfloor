// Raised optical foam on the game's existing moving water. Preserve the
// original Kelvin arms, discoloured water, reflections and sensor returns.
import * as THREE from 'three';
import {CURVE} from './earth-curve.js';

const pieces=[
  ['wash_bow',11400,10,50,23],
  ['wash_side',8500,-60,49,10.5],
  ['wash_stern',13800,-150,-49,12.2],
];
const smooth=(x,a,b)=>THREE.MathUtils.smoothstep(x,a,b);

// Blender coordinates represent a 100 m waterline and a 14 m beam. All
// three parts pivot with the actual holder. The prop wash stretches from
// the transom, even on long ships whose wash is shorter than their hull.
export function raisedWash(mesh,mode,clock,lens,clip,scale) {
  const ship=mesh.parent, wake=mesh.userData.wake;
  if (!wake || mode!=='EO' || !ship?.userData.kind || !mesh.visible || !mesh.material.visible) return [];
  const {L,B,knots,length,white}=wake;
  const speed=knots*.5144;
  if (!(L>0 && B>0 && speed>1.6 && length>0 && white>0)) return [];
  const world=ship.matrixWorld, e=world.elements;
  const w=clip[3]*e[12]+clip[7]*e[13]+clip[11]*e[14]+clip[15];
  if (scale*B/Math.max(.001,w)<8) return [];
  const beam=B/14, hull=L/100;
  const energy=smooth(speed,1.6,6.5);
  const froude=speed/Math.sqrt(9.81*L);
  const peeling=smooth(speed,2.5,9)*(.7+.3*smooth(froude,.07,.34));
  const phase=(clock*Math.round(4*speed/Math.max(.55,hull)))%256;
  // A constant per-hull offset is independent of scene IDs or render order.
  const seed=THREE.MathUtils.euclideanModulo((ship.userData.x||0)*.071+(ship.userData.z||0)*.193,1);
  const pose=new THREE.Matrix4(), bounds=new THREE.Box3(), parts=[];
  for (const [id,n,start,end,radius] of pieces) {
    const bow=id==='wash_bow', stern=id==='wash_stern';
    const strength=bow?peeling:energy;
    if (strength<.12) continue;
    const sx=stern?Math.min(L,length,white*.5)/100:hull;
    const sz=bow?.69*hull+.31*beam:beam;
    const height=Math.min(1.65,Math.sqrt(beam))*(.28+.72*strength);
    pose.makeScale(sx,height,sz).setPosition(stern?50*sx-L/2:0,.035,0).premultiply(world);
    if (CURVE[2]) {
      const p=pose.elements;
      p[13]-=CURVE[2]*((p[12]-CURVE[0])**2+(p[14]-CURVE[1])**2);
    }
    bounds.min.set(start,0,-radius);
    bounds.max.set(end,1.5,radius);
    bounds.applyMatrix4(pose).expandByScalar(.22);
    if (lens.intersectsBox(bounds)) {
      parts.push({id,m:pose.toArray(),flow:[strength,phase,seed],n,rank:1.6});
    }
  }
  return parts;
}

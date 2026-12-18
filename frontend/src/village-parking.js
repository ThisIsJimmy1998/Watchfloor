// Cars occupy the reserved forecourts. Their placement belongs to the
// village, so zooming back in finds the same vehicles in the same bays.
import * as THREE from 'three';
import {paintMaterial} from './target-core.js';
import {compactModel,roadVan} from './airfield-vehicles.js';
import {hash} from './target-works.js';
import {pavingAt} from './city-build.js';

const VAN_SCALE=.76;
const carLengthScale = seed => .84+.19*hash(seed,73);
const carWidthScale = length => .53+.46*length;

export function parkingSpaces({sites,yards,seed:district},heightAt) {
  const spaces=[];
  sites.forEach(({x,z,c,s,w,id,side,kind},i)=>{
    const yard=yards[i], market=kind==='hall';
    // Measure the clear setback to the actual edge of the paved yard.
    // The first 1.4 m beside a lane can also belong to its verge.
    const depth=(yard.w-w)*.5-side*((yard.x-x)*s+(yard.z-z)*c);
    if (!market && (depth<4.6 || hash(id,31)>.38)) return;
    const count=market?6:1;
    // Back a small delivery van up to the aisle at some markets.
    const delivery=market && hash(district,123)<.74 ? Math.floor(hash(id,59)*count) : -1;
    for (let k=0;k<count;k++) {
      const seed=(district^id)+37*k;
      const van=k===delivery;
      if (market && !van && hash(seed,39)<.24) continue;
      const u=market?-20.8:1.5*(hash(seed,71)-.5);
      const v=market?3.1*(k-2.5):-side*(w*.5+1.64);
      const a=x+c*u+s*v, b=z-s*u+c*v;
      const yaw=Math.atan2(s,c)+(van || hash(seed,41)<.5?Math.PI:0)+.08*(hash(seed,51)-.5);
      const dx=Math.cos(yaw), dz=-Math.sin(yaw);
      // Fit the plane through the four tyre contacts on the yard.
      const height=(along,across)=>pavingAt(yard,heightAt,a+dx*along-dz*across,b+dz*along+dx*across);
      const length=carLengthScale(seed);
      const long=van?1.91*VAN_SCALE:1.397*length, wide=van?1.07*VAN_SCALE:.946*carWidthScale(length);
      const fl=height(long,-wide), fr=height(long,wide), rl=height(-long,-wide), rr=height(-long,wide);
      const y=(fl+fr+rl+rr)*.25;
      const pitch=Math.atan((fl+fr-rl-rr)/(4*long)), roll=Math.atan((fl+rl-fr-rr)/(4*wide));
      if (Math.abs(pitch)>.09 || Math.abs(roll)>.06) continue;
      spaces.push({x:a,y:y+3.15,z:b,yaw,pitch,roll,seed,lot:i,van});
    }
  });
  return spaces;
}

export function parkedCars(spaces) {
  if (!spaces.length) return null;
  const {saloon,enamel,carPaint}=compactModel();
  const group=new THREE.Group(), delivery=spaces.find(p=>p.van);
  if (delivery) {
    const {x,y,z,yaw,pitch,roll}=delivery;
    const van=new THREE.Mesh(roadVan(0xe7e8e3),paintMaterial({roughness:.49}));
    van.name='market delivery';
    van.castShadow=van.receiveShadow=true;
    van.rotation.set(roll,yaw,pitch,'YXZ');
    van.scale.setScalar(VAN_SCALE);
    van.position.set(x,y,z);
    group.add(van);
  }
  const compact=delivery ? spaces.filter(p=>!p.van) : spaces;
  if (!compact.length) return group;
  const cars=new THREE.InstancedMesh(saloon,enamel,compact.length);
  cars.name='village parking';
  cars.castShadow=cars.receiveShadow=true;
  const rotation=new THREE.Euler(), transform=new THREE.Matrix4();
  const colour=new THREE.Color(), scale=new THREE.Vector3();
  compact.forEach(({x,y,z,yaw,pitch,roll,seed},i)=>{
    rotation.set(roll,yaw,pitch,'YXZ');
    const length=carLengthScale(seed);
    transform.makeRotationFromEuler(rotation).scale(scale.set(length,.86+.26*hash(seed,85),carWidthScale(length)));
    cars.setMatrixAt(i,transform.setPosition(x,y,z));
    cars.setColorAt(i,colour.setHex(carPaint[Math.floor(hash(seed,93)*carPaint.length)]));
  });
  group.add(cars);
  return group;
}

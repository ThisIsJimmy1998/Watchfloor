// Local activity is sampled once for the player's current sensor footprint.
// The same routes serve an aerial pass and a return to a stored photograph.
import * as THREE from 'three';
import {bindSpill} from './airfield-lighting.js';
import {inSight,observerLens} from './observed.js';
import {footContact} from './foot-contact.js';
import {movingCars} from './moving-cars.js';
import {pedestrianModel,strideLength} from './pedestrians.js';
import {pedestrianMaterial,pedestrianDepth} from './airfield-civilian.js';
import {roadTraffic} from './airfield-traffic.js';
import {harbourPath,trip} from './harbour-path.js';
import {hash} from './target-works.js';

// Local routes use [east,south,height] in metres, relative to their group.
// On an open walk the person pauses, turns, then heads back down the path.
// Optional variant indices and shirt colours are selected once per person.
// White-shirt variants 0 and 1 display the full palette without a base tint.
export function footpath(points,{height=0,count=1,seed=1,loop=false,side=0,
  radius=1.5,speed=1.26,uniform=false,limit=.41,width=.8,variants,shirts}={}) {
  const path=harbourPath(points,{height,radius,loop});
  const people=Array.from({length:count},(_,i)=>{
    const variant=variants?.length ? variants[Math.floor(hash(i+seed,13)*variants.length)] :
      uniform ? 6+(i%2) : Math.floor(hash(i+seed,13)*6);
    const offset=side+width*(hash(i+seed,73)-.5);
    const pace=speed*(.82+.31*hash(i,seed+71));
    const phase=(i+.9*hash(i*31,seed+11))/count;
    const reverse=hash(i,seed+5)<.45;
    const person=trip(path,{variant,side:offset,speed:pace,phase,reverse});
    if(shirts?.length) person.shirt=shirts[Math.floor(hash(i+seed,47)*shirts.length)];
    return person;
  });
  return {path,people,limit,pad:Math.abs(side)+width+1};
}

// A draw per clothing style. Only the two numbers for the current
// gait, the position and the instance tint change during a walk.
function crowd(layer,variant,capacity) {
  const source=pedestrianModel(variant), geometry=new THREE.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes)) geometry.setAttribute(name,attribute);
  geometry.setIndex(source.index);
  const strides=new THREE.InstancedBufferAttribute(new Float32Array(2*capacity),2);
  geometry.setAttribute('wfStride',strides.setUsage(THREE.DynamicDrawUsage));
  const mesh=new THREE.InstancedMesh(geometry,pedestrianMaterial(),capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name=variant>=6?'ground crew':'pedestrians';
  mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.count=0;
  mesh.customDepthMaterial=pedestrianDepth();
  layer.add(mesh);
  bindSpill(mesh);
  return {mesh,strides};
}

export function townLife(group,{roads=[],walks=[],highDetail=16,capacity=128}={}) {
  const cars=movingCars(group,{highDetail,capacity});
  const updateCars=roadTraffic(roads,(pose,seed,kind)=>{
    const k=kind || (seed%71===1?'truck':seed%11===4?'van':'car');
    cars.emit(pose,seed,k);
  });
  const layer=new THREE.Group();
  layer.name='foot traffic';
  layer.userData.kind='walkers';
  const capacities=new Uint32Array(8), batches=new Map();
  for(const walk of walks) for(const entry of walk.people) capacities[entry.variant]++;
  const pose={},matrix=new THREE.Matrix4(),tint=new THREE.Color();
  let count=0,contacts;
  function move({variant,side,shirt},p,close) {
    if(!layer.parent) group.add(layer);
    if (!batches.has(variant)) batches.set(variant,crowd(layer,variant,capacities[variant]));
    const {mesh,strides}=batches.get(variant), i=mesh.count++;
    matrix.makeRotationY(p.yaw).setPosition(p.x,p.y,p.z);
    mesh.setMatrixAt(i,matrix);
    if (shirt!=null) tint.setHex(shirt);
    else if (variant>=6) tint.setHex(0x96a774);
    else tint.setScalar(.63+.52*hash(variant,side));
    mesh.setColorAt(i,tint);
    const phase=(p.distance%strideLength)/strideLength*2*Math.PI;
    const stride=THREE.MathUtils.smoothstep(p.speed,0,.42);
    strides.setXY(i,phase,stride);
    // The shadows under the soles are only a few centimetres wide.
    // Submit one extra draw for the whole visible street at close zoom.
    if(close) {
      if(!contacts) {
        contacts=footContact(capacities.reduce((n,k)=>n+k,0));
        contacts.count=0;
      }
      const index=contacts.count++;
      contacts.setMatrixAt(index,matrix);
      contacts.geometry.attributes.wfFeet.setXY(index,phase,stride);
    }
    count++;
  }
  function update(t,view) {
    cars.begin(view);
    updateCars(t,view);
    cars.finish();
    layer.visible=false;
    if (contacts) contacts.count=0;
    count=0;
    if (!view) return;
    for(const {mesh} of batches.values()) mesh.count=0;
    // A wide grazing view may see both a distant aim point and the
    // footway just below the eye. Reject whole blocks before evaluating
    // the gait. Use each visible person's own slant range for detail.
    const lens=observerLens(view);
    for(const {path,people,pad,limit} of walks) {
      const size=path.reach+pad;
      if (lens && (path.x-lens.x)**2+(path.z-lens.z)**2>(size+limit/lens.sample)**2) continue;
      const areaLimit=lens ? undefined : limit;
      if (!inSight(view,path.x,path.z,size,areaLimit)) continue;
      for(const entry of people) {
        entry.at(t,pose);
        if (!inSight(view,pose.x,pose.z,1,areaLimit)) continue;
        if (lens) {
          const pixel=Math.hypot(lens.x-pose.x,lens.z-pose.z,lens.alt-pose.y)*lens.sample;
          if (pixel<=limit) move(entry,pose,pixel<.135);
        } else move(entry,pose,inSight(view,pose.x,pose.z,1,.135));
      }
    }
    layer.visible=count>0;
    if(contacts?.count) {
      if(!contacts.parent) layer.add(contacts);
      contacts.instanceMatrix.needsUpdate=contacts.geometry.attributes.wfFeet.needsUpdate=true;
    } else contacts?.removeFromParent();
    for(const {mesh,strides} of batches.values()) {
      mesh.visible=mesh.count>0;
      if (mesh.visible) {
        strides.needsUpdate=true;
        mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
      }
    }
  }
  function dispose() {
    cars.dispose();
    if(contacts) {
      contacts.dispose();
      contacts.geometry.dispose();
    }
    layer.removeFromParent();
    for(const {mesh} of batches.values()) {
      mesh.dispose();
      mesh.geometry.dispose();
    }
    layer.clear();
    batches.clear();
  }
  return {update,dispose,prepareTraffic:cars.prepareRows,get walkers(){return count;},get vehicles(){return cars.count;}};
}

import * as THREE from 'three';
import {land,rect,finishGround} from './target-ground.js';
import {draft} from './target-works.js';
import {lightsOf,lightMesh,bulk,fast} from './scenes-hainan.js';
import {woodland} from './airfield-foliage.js';
import {fieldLeaves} from './scenes-blue.js';
import {paintMaterial} from './target-core.js';
import {streetGlow} from './street-light.js';
import {weatheredWorks} from './surface-finish.js';
import {sunElevation} from './geo.js';
import {townLife} from './town-life.js';
import {streetPlan,cityFloor} from './quezon-plan.js';
import {outline,carried,bayBounds} from './manila-plan.js';
import {streets} from './manila-streets.js';
import {waterfront} from './manila-waterfront.js';
import {manilaDistricts} from './manila-districts.js';
import {watershed,northCentres,northWays} from './manila-watershed.js';

export function buildManila(place,world) {
  const group=new THREE.Group();
  group.name=place.key;
  const night={value:0},elevation=3.02;
  const upland=place.metro==='LA_MESA';
  const shape=upland?rect(...place.box):outline;
  const plan=streetPlan(upland?place.box:bayBounds,8);
  if(!upland) plan.contain(shape);
  const floor=cityFloor(plan,night);
  land(group,shape,{h:elevation,kind:'scrub',color:0x526241,mainland:true,edge:'none',
    chartPoints:upland?rect(-50000,-50000,50000,50000):carried,finish:floor.finish});
  finishGround(group,place.extent_m);
  const ground=group.userData.ground;
  ground.cutSides=[upland,true,true,true];
  ground.coastReach=upland?128:2340;
  ground.tidal=!upland;
  ground.metroOuter=!upland;
  ground.watershed=upland;
  ground.continuousCity=upland;
  // A separate batch keeps the industrial quays off the inland streets.
  const d=draft(),batch=bulk(1<<18);
  const lights=lightsOf(), trees=[], roads=[], walks=[];
  const ctx={name:upland?'La Mesa':'Manila',group,d,b:fast(d,batch),elevation,night,plan,lights,trees,roads,walks};
  const catchment=upland?watershed(ctx):null;
  const surfaces=[];
  if(!upland) {
    const port=bulk(1<<16),banks=bulk(1<<17);
    waterfront({...ctx,b:fast(d,port)},fast(d,banks));
    surfaces.push(port.mesh('Manila wharves'),banks.mesh('Pasig embankments'));
  }
  streets(ctx,upland?northWays:undefined);
  const buildings=manilaDistricts(ctx,upland?northCentres:undefined);
  const material=weatheredWorks();
  d.build(group,elevation,material);
  surfaces.push(batch.mesh(upland?'Northern avenues':'Pasig crossings'));
  for(const mesh of surfaces) {
    mesh.material=material;
    mesh.userData.blockMetres = 250;
    mesh.position.y=elevation;
    group.add(mesh);
  }
  const leaves=fieldLeaves(paintMaterial({side:THREE.DoubleSide,roughness:.9}));
  woodland(group,[trees],leaves,true,true,3680);
  const activity=townLife(group,{roads,walks});
  const spill=streetGlow(group,lights,night,elevation,{scale:1.26});
  const lamps=lightMesh(lights,night);
  lamps.position.y=elevation;
  group.add(lamps);
  const epoch=world?.epoch && Date.parse(world.epoch);
  function animate(t,observed) {
    group.userData.animate(t,observed);
    activity.update(t,observed);
    const angle=epoch?sunElevation(place.lat,place.lon,epoch+1000*t):45;
    night.value=1-THREE.MathUtils.smoothstep(angle,-6,3);
    spill.prepare();
  }
  animate(0);
  return {group,extent:place.extent_m,evidence:[],hulls:[],animate,dispose() {
    activity.dispose();
    spill.dispose();
    buildings.dispose();
    catchment?.dispose();
    floor.dispose();
    group.traverse(o=>{
      if(o.isInstancedMesh) o.dispose();
      if(o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if(o.material?.isShaderMaterial) o.material.dispose();
    });
  }};
}

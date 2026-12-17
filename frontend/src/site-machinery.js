// Articulated scenery for the sensor renderer. The site viewer builds in
// yard units and looks along +Z. Here we stand those meshes in metres and
// supply their spectral channels before they enter the EO/IR/SAR pipeline.
import * as THREE from 'three';
import {batch} from './shore-batch.js';
import {apron} from './industrial-structures.js';
import {paintMaterial} from './target-core.js';
import {launcher,launchPack,commandPost,radarVehicle,searchVehicle,beamDirector} from './defence-sites.js';

const scale=6.5, east=Math.PI/2, smooth=THREE.MathUtils.smoothstep;
const models=new Map();

function kit(){
  const finish=paintMaterial({roughness:.68,metalness:.09,side:THREE.DoubleSide});
  const group=new THREE.Group(), mesh=batch();
  // The sensor pass supplies contact shadows. Bake the small unlit cab
  // lenses into the carrier rather than allocating a separate light pass.
  return {...mesh,group,finish,lamps:mesh,batch,shade(){}};
}

function bake(ctx,name) {
  const {group,finish}=ctx;
  group.add(ctx.mesh(name,finish));
  group.traverse(m=>{
    if(!m.isMesh || m.geometry.attributes.tone) return;
    const color=m.geometry.attributes.color;
    const tones=new THREE.BufferAttribute(new Float32Array(color.count*2),2);
    for(let i=0;i<color.count;i++){
      const value=color.getX(i)+color.getY(i)+color.getZ(i);
      tones.setXY(i,value<.07 ? .55 : .93,value<.07 ? .5 : value>1.15 ? .54 : .61);
    }
    m.geometry.setAttribute('tone',tones);
    m.geometry.userData.shared=true;
  });
  return group;
}

function model(key,make){
  if(!models.has(key)) models.set(key,make());
  return models.get(key).clone();
}

function place(parent,mesh,x,y,z,yaw=0){
  mesh.position.set(x,y-apron*scale,z);
  mesh.rotation.y=yaw;
  mesh.scale.setScalar(scale);
  parent.add(mesh);
  return mesh;
}

function carrier() {
  const ctx=kit(), supports=kit();
  const pack=launcher(ctx,0,0,east,launchPack(batch,ctx.finish),supports);
  // The live scene raises a hinge about the carrier's lateral axis.
  // Stand the travel pose at zero, with the pivot fixed to the chassis.
  const hinge=new THREE.Group();
  hinge.position.copy(pack.position);
  hinge.name='canister pack';
  pack.position.setScalar(0);
  pack.rotation.x=east;
  hinge.add(pack);
  ctx.group.add(hinge);
  const pads=bake(supports,'levelling pads');
  pads.name='stabilisers';
  ctx.group.add(pads);
  ctx.group.name='launcher carrier';
  return bake(ctx,'8x8 chassis');
}

export function mobileLauncher(parent,x,y,z,yaw,index,seed){
  const truck=place(parent,model('carrier',carrier),x,y,z,yaw);
  const pack=truck.getObjectByName('canister pack');
  const pads=truck.getObjectByName('stabilisers');
  const path=.55*Math.hypot(x,z), dx=Math.cos(yaw), dz=-Math.sin(yaw);
  const phase=seed*.69+index*2.17, rate=2*Math.PI/(134+index*19);
  // A stowed carrier backs along its spoke and rolls back to its bay.
  // On a change of readiness it completes the return and lowers the
  // stabilisers before raising the pack. Absolute time also works for
  // photos taken while the player was looking elsewhere.
  return function pose(t,raised,since){
    const elapsed=raised ? since==null ? Infinity : Math.max(0,t-since) : 0;
    const s=Math.min(1,elapsed/42);
    const clock=raised && since!=null ? since+42*s*(1-.5*s) : t;
    const out=.5*path*(1+Math.sin(phase+clock*rate))*(1-smooth(s,0,1));
    truck.position.x=x-dx*out;
    truck.position.z=z-dz*out;
    const extension=smooth(elapsed,42,48);
    pads.scale.y=.25+.75*extension;
    pads.position.y=(apron+.25)*(1-pads.scale.y);
    pads.visible=extension>.01;
    pack.rotation.z=east*smooth(elapsed,48,88);
  };
}

export function radarTrucks(parent,y,tower) {
  const vehicles=model('radars',()=>{
    const ctx=kit();
    radarVehicle(ctx,0,0,east);
    searchVehicle(ctx,0,70/scale,east);
    for(const x of [60,75]) commandPost(ctx,x/scale,-120/scale,east);
    return bake(ctx,'radar and communications vehicles');
  });
  place(parent,vehicles,0,y,0);
  const head=vehicles.getObjectByName('Engagement radar');
  const search=vehicles.getObjectByName('Acquisition radar');
  if(tower) head.position.set(14/scale,apron+24.35/scale,0);
  return {head,search};
}

export function opticalTurret(parent,x,y,z,radius) {
  const turret=model('turret'+radius,()=>{
    const ctx=kit();
    const {mount}=beamDirector(ctx,[0,apron,0],radius/scale,false);
    mount.name='rotating dome';
    return bake(ctx,'bearing ring');
  });
  place(parent,turret,x,y,z);
  return {mount:turret.getObjectByName('rotating dome'),scope:turret.getObjectByName('Beam director')};
}

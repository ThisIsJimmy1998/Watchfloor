// Civilian roads beyond the quay. Share a fitted saloon and a small
// family of crowns across all housing plots and paved shop fronts.
import {draft, hash, P} from './target-works.js';
import {apronBank,harbourLights} from './coastal-lighting.js';
import {portFronts} from './harbour-fronts.js';
import {avenueTrees} from './avenue-trees.js';
import {residentialCars} from './airfield-vehicles.js';

// `settle` carries the yard onto the real harbour (settlement.js).
export function streetDraft(group,lights,east,settle=null) {
  const d=draft({lights,settle}), trees=[], parked=[];
  portFronts(d,lights);
  d.mast=(x,z,height,yaw=0)=>{
    // Face the yard from the rim of the apron, away from the water.
    let direction = -1;
    if (east) direction = Math.sign(-340-z);
    else if (yaw && (x===-371 || x===-171)) direction = 1;
    return d.in(x,z,yaw,()=>apronBank(d,lights,0,0,height,direction*33,71));
  };
  d.streetTree=(x,z,r,palm,near)=>{
    const [u,v]=d.where(x,z);
    trees.push({x:u,z:v,y:d.level-.057,r,palm,near});
  };
  // The lot striping and occupancy remain in the normal draft. Only
  // the cars use their own shared model, at that particular deck height.
  d.car=(x,z,angle=0,colour=0)=>{
    const [u,v]=d.where(x,z),[a,b]=d.where(x+1,z);
    const seed=parked.length*113+colour;
    const y=d.level===3 ? .129 : .063;
    parked.push([u,v,Math.atan2(v-b,a-u)+angle,hash(seed,13),hash(seed,4),hash(seed,19),d.level+y]);
    d.plate(x,z,4.05,1.63,P.patch,y+.009,angle);
    return d;
  };
  const crowns=(_,list)=>{
    for(const {x,y,z,sx,sy} of list) trees.push({x,y:y-sy*3/7-.18,z,r:sx+.23});
  };
  function finish() {
    harbourLights(group,lights);
    // Plant the scattered outskirts only after the ground heights have
    // resolved. Attach everything before the site light map is prepared.
    const ready=group.userData.onGroundReady;
    group.userData.onGroundReady=()=>{
      residentialCars(group,parked,-.071,2900);
      avenueTrees(group,trees);
      ready();
    };
  }
  return {d,crowns,finish};
}

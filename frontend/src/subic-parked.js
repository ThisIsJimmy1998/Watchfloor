// Parked cars in the quay and terminal lots share the same small
// body as the airport streets. Keep the actual road height in each
// instance, including raised freight aprons and painted parking bays.
import {addBlocks} from './airfield-blocks.js';
import {hash, P} from './target-works.js';
import {residentialCars,serviceFleet} from './airfield-vehicles.js';

const lots=new WeakMap();

export function park(d,x,z,angle,y,seed) {
  const [a,b]=d.where(x,z), [u,v]=d.where(x+1,z);
  if(!lots.has(d)) lots.set(d,[]);
  lots.get(d).push([a,b,Math.atan2(b-v,u-a)+angle,hash(seed,7),hash(seed,15),hash(seed,33),y]);
  d.plate(x,z,4.1,1.7,P.patch,y+.01,angle);
}

export function carPark(d,x,z,columns,rows,seed,fill,rise=0,opening=0) {
  d.in(x,z,0,()=>d.carPark(0,0,columns,rows,{fill:0}),rise);
  for(let i=0;i<rows;i++) {
    const centre=z+11.7*(i-(rows-1)/2);
    for(let j=0;j<columns;j++) {
      if(Math.abs(j+.5-columns/2)<opening/2 || hash(seed+i*31,j)>=fill) continue;
      const k=331*seed+i*109+j;
      const angle=(hash(k,64)>.37 ? 1 : -1)*Math.PI/2+.081*(hash(k,31)-.5);
      park(d,x+2.6*(j+.5-columns/2),centre+.43*(hash(k,19)-.5),angle,rise+.061,k);
    }
  }
}

export function parkedVehicles(group,d,base) {
  if(lots.has(d)) {
    residentialCars(group,lots.get(d),base-.071,2800);
    lots.delete(d);
  }
  const start=group.children.length;
  serviceFleet(group,d,base);
  for(const vans of group.children.slice(start)) addBlocks(group,vans,165,43,3100);
}

// Keep vehicle and pedestrian tracks on the same surveyed centreline
// that the scenery builder used. All dimensions, including deck heights,
// are local metres. No individual traffic is stored in a campaign.
import {footpath,townLife} from './town-life.js';

export function localStreets() {
  const roads=[], walks=[];
  function walk(points,options) {
    walks.push(footpath(points,options));
  }
  function road(line,{height,width,seed,period=31,speed=8,lane,kind,spacing=160,kerb=width/2-.32}){
    const points=line.map(([x,z,y=height])=>[x,z,y]);
    roads.push({points,width,seed,period,speed,lane,kind});
    // Split the footways into short runs. The observation test can then
    // discard entire neighbourhoods, even on a long inter-town road.
    if (!(spacing>0)) return;
    for(let i=1;i<points.length;i++){
      const [x,z,h]=points[i-1], [u,v,k]=points[i];
      const length=Math.hypot(u-x,v-z);
      if(length<12) continue;
      const runs=Math.ceil(length/240);
      for(let j=0;j<runs;j++){
        const sign=(i+j+seed)%2 ? 1 : -1;
        const dx=sign*kerb*(z-v)/length, dz=sign*kerb*(u-x)/length;
        const at=t=>[x+(u-x)*t+dx,z+(v-z)*t+dz,h+(k-h)*t];
        const lo=j/runs+2/length, hi=(j+1)/runs-2/length;
        walk([at(lo),at(hi)],{seed:seed*401+i*37+j,width:.4,
          count:Math.max(1,Math.round(length/runs/spacing))});
      }
    }
  }
  return {walk,road,build:group=>townLife(group,{roads,walks})};
}

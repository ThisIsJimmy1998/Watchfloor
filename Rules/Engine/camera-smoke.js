// Renderer only. 98f2c95 scenes-yulin.js and scenes-sea.js call vehicles.smoke
// in the settled site's tangent plane. A moving column leaves the smoke
// behind at the fixed port. No target names, decisions or future times.
import {eastSite,westSite,STANDS,BERTHS,QUAY} from './src/yulin-plan.js';

export function screenPositions(rows,pir,dx,dz) {
  if(pir.of) return;
  const add=(x,z,r,n)=>rows.push({x:x+dx,z:z+dz,r,n});
  switch(pir.key) {
    case 'AMPHIB': {
      const site=eastSite(STANDS.AMPHIB.point);
      add(...site.point(BERTHS[2],QUAY+140,'berth3'),300,14);
      add(...site.point(BERTHS[0],QUAY+60,'berth1'),220,9);
      break;
    }
    case 'SORTIE':
      add(0,-600,520,16); add(0,80,420,12);
      break;
    case 'SUBS':
      add(...westSite(STANDS.SUBS.point).point(-430,420,'point'),190,8);
      break;
    case 'DREDGE':
      add(-330,20,560,24); add(520,190,380,14); add(60,240,420,14);
      break;
  }
}

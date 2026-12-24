import {siteDetail} from './site-detail.js';
import {random} from './target-ground.js';
import ledge from './shoal-rim-scarborough.js';
import shingle from './shoal-rim-loaita.js';
import blocks from './shoal-rim-north-danger.js';

// Keep poses in the common atoll frame until the final translation.
// The exposed limestone skirt sits across the waterline, below the crown.
export function rimLedges(group,at,lands) {
  const poses=[], rnd=random('scarborough/swash');
  for (const {kind,points} of lands) {
    if (kind!=='rock') continue;
    for (let k=0;k<5;k++) {
      const i=Math.floor((k+rnd()*.76)*points.length/5);
      const [x,z]=points[i], [u,v]=points[(i+1)%points.length];
      const yaw=Math.atan2(z-v,u-x)+.32*(rnd()-.5);
      poses.push([x-at.x,-.06,z-at.z,yaw,.68+.61*rnd(),.71+.63*rnd(),.61+.37*rnd()]);
    }
  }
  if (poses.length) siteDetail(group,'Scarborough tide ledges',ledge,poses);
}

// Follow the shoreline tangent. Check each separate stone's footing
// before placing a cluster on the beach. Avoid the steps and boat landings.
export function bankRubble(group,loaita) {
  const poses=[], rnd=random(loaita?'loaita/spit':'north/shingle');
  for (const land of group.userData.ground.lands) {
    const {points,shape,kind,heightAt,top}=land;
    const rock=kind==='rock';
    if (rock && top<2) continue; // Leave the two harbour arms clear.
    if (!rock && (kind!=='sand' || (!loaita && top>1.5))) continue;
    let gap=rnd()*3;
    for (let i=0;i<points.length;i++) {
      const [x,z]=points[i], [u,v]=points[(i+1)%points.length];
      const run=Math.hypot(u-x,v-z);
      if (run<.01) continue;
      const dx=(u-x)/run, dz=(v-z)/run;
      for (;gap<run;gap+=rock?4+5*rnd():3+7*rnd()) {
        const offset=shape.turn*(rock?1.1+rnd():loaita?5+8*rnd():2+2*rnd());
        const a=x+gap*dx-dz*offset, b=z+gap*dz+dx*offset;
        if (loaita && b<49 && a>-74) continue;
        if (!loaita && [[67,134],[-152,182],[148,50]].some(([p,q])=>Math.hypot(a-p,b-q)<6)) continue;
        if (rock && Math.abs(a+3190-(b-4850)*45/104)<6) continue;
        const h=heightAt(a,b);
        if (h<.32 || (!rock && h>=top)) continue;
        const size=rock ? .73+.55*rnd() : loaita ? .67+.83*rnd() : .35+.39*rnd();
        const yaw=Math.atan2(-dz,dx)+.42*(rnd()-.5);
        const c=Math.cos(yaw)*size, s=Math.sin(yaw)*size;
        const feet=loaita?[[-.72,.16],[.84,-.19],[.24,.24]]:[[-1.23,-.23],[1.24,.14],[.27,.47]];
        const low=Math.min(h,...feet.map(([p,q])=>heightAt(a+c*p+s*q,b-s*p+c*q)));
        poses.push([a,low-.03*size,b,yaw,size,size,size]);
      }
      gap-=run;
    }
  }
  if (poses.length) siteDetail(group,loaita?'Loaita coral shingle':'North Danger storm blocks',
    loaita?shingle:blocks,poses);
}

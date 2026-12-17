// Project a district's lamps onto its paved surfaces, roofs, walls and
// foliage. One two-channel light map stands in for thousands of local
// lights. Sampling is tied to metre coordinates, including after rebasing.
import {installSpill} from './airfield-lighting.js';

export function streetGlow(group,lights,night,elevation,{scale=1,extra=[],include=null,relative=false}={}) {
  const spills=extra.slice();
  const a=lights.lamps;
  if (!a.length && !spills.length && !lights.pools?.length) return {prepare(){},dispose(){}};
  for (let i=0;i<a.length;i+=7) {
    const x=a[i], y=a[i+1], z=a[i+2], size=a[i+6];
    if (y<1.2 || y>32 || size<.28 || lights.outward?.has(i/7)) continue;
    const road=y>6.9 && y<10, flood=size>1.32;
    const span=(flood ? 72 : road ? 45 : 26)*Math.min(1.3,.51+size*.64);
    const energy=scale*(flood ? .58 : road ? .53 : .29)*Math.min(1.15,.5+size*.5);
    const warm=a[i+5]>.87 ? .23 : a[i+4]>.64 ? .68 : .94;
    spills.push([x,z,span,span*.88,0,energy,warm]);
  }
  // Mark only static scenery in the original coordinate frame. Vehicle
  // and crowd transforms can change after the light map has been built.
  group.traverse(o=>{
    if (!o.isMesh || !o.material?.isMeshStandardMaterial || o.material.transparent) return;
    if (o.userData.sea || o.userData.wake || o.parent?.userData.kind) return;
    if (!include || include(o)) o.userData.apronLighting=true;
  });
  return installSpill(group,{...lights,spills,night},{elevation,relative});
}

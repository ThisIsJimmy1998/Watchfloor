// A small planimetric map for wide radar looks. Draw roads, towns and
// waterways once per coast chart in ground coordinates. A moving sensor
// only rotates the projection. The underlying scene still supplies hulls,
// buildings and piers wherever the sensor can resolve individual objects.
import * as THREE from 'three';
import {CITIES, rivers} from './region.js';
import {nearbyWays} from './region-maps.js';
import {toLocal} from './world-frame.js';

const SIZE = 1024;
export function radarLand(frame, chart, texture) {
  const [x0,z0,span] = chart.box, scale = SIZE / span;
  const data = texture?.image.data || new Uint8Array(SIZE * SIZE * 4);
  data.fill(0);
  // Smooth the coverage of sub-pixel roads and river banks. Write the
  // strongest sample so extra vertices never brighten a bend.
  function line(x1,z1,x2,z2,channel,width) {
    const ax=(x1-x0)*scale-.5, az=(z1-z0)*scale-.5;
    const bx=(x2-x0)*scale-.5, bz=(z2-z0)*scale-.5;
    if (Math.max(ax,bx)<-3 || Math.max(az,bz)<-3 || Math.min(ax,bx)>SIZE+3 || Math.min(az,bz)>SIZE+3) return;
    const steps=Math.max(1,Math.ceil(1.6*Math.max(Math.abs(ax-bx),Math.abs(az-bz))));
    const radius=Math.max(1.15,width*scale+.65);
    for(let i=0;i<=steps;i++) {
      const x=ax+(bx-ax)*i/steps, z=az+(bz-az)*i/steps;
      for(let j=Math.max(0,Math.ceil(z-radius));j<=Math.min(SIZE-1,z+radius);j++) {
        for(let k=Math.max(0,Math.ceil(x-radius));k<=Math.min(SIZE-1,x+radius);k++) {
          const at=(j*SIZE+k)*4+channel;
          const m=1-((x-k)**2+(z-j)**2)/(radius*radius);
          if (m>0) data[at]=Math.max(data[at],Math.round(255*m*m));
        }
      }
    }
  }
  const middle={x:x0+span/2,z:z0+span/2};
  for(const [a,b,c,d] of nearbyWays(frame,middle,256)) line(a,b,c,d,0,44);
  for(const river of rivers()) {
    const [w,s,e,n]=river.box;
    if(frame.lon<w-6 || frame.lon>e+6 || frame.lat<s-6 || frame.lat>n+6) continue;
    let last;
    for(const [lon,lat] of river.points) {
      const p=toLocal(frame,{lat,lon});
      if(last) line(last.x,last.z,p.x,p.z,2,Math.max(48,160-river.rank*12));
      last=p;
    }
  }
  for(const [,lat,lon,a,b,heading] of CITIES) {
    if(Math.abs(lat-frame.lat)>6 || Math.abs(lon-frame.lon)>7) continue;
    const here=toLocal(frame,{lat,lon}), x=(here.x-x0)*scale-.5, z=(here.z-z0)*scale-.5;
    const angle=heading*Math.PI/180, sn=Math.sin(angle), cs=Math.cos(angle);
    const u=a*1000*scale, v=b*1000*scale, r=Math.max(u,v)*1.4;
    for(let j=Math.max(0,Math.ceil(z-r));j<=Math.min(SIZE-1,z+r);j++) {
      for(let k=Math.max(0,Math.ceil(x-r));k<=Math.min(SIZE-1,x+r);k++) {
        const dx=k-x, dz=j-z, along=(dx*sn-dz*cs)/u, across=(dx*cs+dz*sn)/v;
        const density=1-.57*(along*along+across*across);
        const at=(j*SIZE+k)*4+1;
        if(density>0) data[at]=Math.max(data[at],Math.round(255*density));
      }
    }
  }
  const out=texture || new THREE.DataTexture(data,SIZE,SIZE);
  out.magFilter=out.minFilter=THREE.LinearFilter;
  out.needsUpdate=true;
  return out;
}

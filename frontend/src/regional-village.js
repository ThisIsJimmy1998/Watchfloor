// Roadside houses outside the large handmade districts. Both levels
// use the same staggered grid, noise texel, footprint and roof axis.
// Only the roofs change representation as the lens comes closer.
import * as THREE from 'three';
import {cityWriter} from './city-build.js';
import {toLocal} from './world-frame.js';
import {shoreInset} from './regional-relief.js';
import {corridors} from './regional-corridors.js';
import {TILE,contour,laneDistance,coverReader,riverMargin} from './regional-zones.js';
import {seaTiles} from './target-water.js';

const ca=.913, sa=.408, factor=1/(ca*ca+sa*sa);
const smooth=THREE.MathUtils.smoothstep;
const mix=THREE.MathUtils.lerp;
function patch(x,z,size) {
  let v=.47,weight=1/1.7;
  for(let i=0;i<6;i++) {
    v+=weight*contour(x/size,z/size);
    const next=.8*x-.6*z+1731;
    z=.6*x+.8*z-977;
    x=next;
    size*=.47;
    weight*=.55;
  }
  return v;
}

export const roadDistance=(x,z)=>Math.min(laneDistance(x+3100,z-700),laneDistance(z-9400,x+5200));
const chartToSite=(u,v)=>[(u*ca+v*sa)*factor,(v*ca-u*sa)*factor];

// A forestry tile is axis-aligned, the houses are not. Scan the rows of
// the larger rotated square, keeping each plot in its owner's tile.
export function roadside(frame,chart,i,j,claims,home=null) {
  const x0=i*TILE,z0=j*TILE,x1=x0+TILE,z1=z0+TILE;
  const mx=x0+TILE/2,mz=z0+TILE/2;
  const check=claims.filter(([a,b,c,d])=>x1>a-32&&x0<c+32&&z1>b-32&&z0<d+32);
  if (check.some(([a,b,c,d])=>x0>=a&&x1<=c&&z0>=b&&z1<=d)) return [];
  if (chart.at(mx,mz).shore>2600) return [];
  const origin=home && toLocal(frame,home);
  const river=riverMargin(frame,home);
  const read=coverReader(frame),roads=corridors(frame,mx,mz,TILE);
  const tile=seaTiles().grain.image.data;
  const u0=mx*ca-mz*sa, v0=mx*sa+mz*ca;
  const half=TILE*(ca+sa)/2+24;
  const sites=[];
  for(let b=Math.floor((v0-half)/23); b<=Math.ceil((v0+half)/23);b++) {
    const v=(b+.5)*23;
    for(let a=Math.floor((u0-half)/20);a<=Math.ceil((u0+half)/20);a++) {
      const u=(a+.5-.43*(b&1))*20;
      const x=(u*ca+v*sa)*factor,z=(v*ca-u*sa)*factor;
      if (x<x0||x>=x1||z<z0||z>=z1) continue;
      if (origin && (x-origin.x)**2+(z-origin.z)**2<4480**2) continue;
      const road=roadDistance(x,z);
      if (road<12||road>127) continue;
      if (check.some(([w,n,e,s])=>x>w-25&&x<e+25&&z>n-25&&z<s+25)) continue;
      if (read(x,z,1)>.286 || river(x,z) || roads(x,z,15)) continue;
      if (shoreInset(frame,chart,x,z)>-37) continue;
      const height=chart.relief.heightAt(x,z);
      if (height>864 || (height<45 && read(x,z,3)>.25)) continue;
      const fill=patch(x,z,2250)+.16*patch(z+5300,x-2900,523);
      const density=smooth(fill,.52,.7)*(1-smooth(road,28,146));
      if(density<.29) continue;
      const index=4*((b&255)*256+(a&255));
      const k=tile[index]/255,f=tile[index+1]/255,r=tile[index+2]/255,t=tile[index+3]/255;
      if(t<.45-.32*density) continue;
      const [px,pz]=chartToSite(u-5*(k-.5),v-5*(f-.5));
      const l=8.2+5.8*t,w=5.3+5.8*r;
      const dist=roadDistance(px,pz);
      if (dist<.5*Math.hypot(l,w)+5.25) continue;
      const land=chart.relief.heightAt(px,pz);
      // Avoid an elevated threshold on a steep hillside. Retain the
      // footprint of the distant village even on steep ground.
      let slope=0;
      for (const dx of [-7,7]) for (const dz of [-7,7])
        slope=Math.max(slope,Math.abs(land-chart.relief.heightAt(px+dx,pz+dz)));
      if (slope>1.37) continue;
      // A north-south ridge follows the long y direction in fieldVillage.
      const swapped=f<.47, c=swapped?ca:sa, s=swapped?sa:-ca;
      const red=smooth(k,.08,.24),cool=r>.86;
      const colour=new THREE.Color(
        mix(.29,.35,red)*(cool?.34:1),mix(.094,.37,red)*(cool?.57:1),mix(.056,.35,red)*(cool?.76:1)
      ).multiplyScalar(.61+.81*t);
      sites.push({x:px,z:pz,l,w,c,s,side:swapped?1:-1,h:3.37+(k>.64?3.18:0),
        wall:k<.3?0xac9a82:f<.46?0x9baca7:0xbfada0,roof:colour.getHex(),wing:t>=.48?3.4+3.4*f:0,
        id:1+5*((a*17+b*247)&511)});
    }
  }
  return sites;
}

// Clip low parts of each house to its terrain. Keep the same positions
// for shadow, colour and coverage, including at the edge of a tile.
// The muted height at long range lets the painted roof take over.
export function villageMesh(sites,chart,material) {
  if (!sites.length) return null;
  const writer=cityWriter(null,chart.relief.heightAt);
  const spans=[];
  for (const site of sites) {
    const {x,z,l,w,h,c,s,id,wall,roof,wing,side}=site;
    const base=chart.relief.heightAt(x,z)+3.02;
    writer.box(x,z,l,w,h,wall,roof,0,c,s,id);
    if (wing) {
      const depth=side*w*.5;
      const a=x+depth*s-c,z0=z+depth*c+s;
      writer.box(a,z0,wing,4.75,2.92,wall,roof,0,c,s,id+1);
    }
    spans.push([x,z,base,writer.count]);
  }
  const geo=writer.geometry(), p=geo.attributes.position;
  const source=p.array.slice();
  const mesh=new THREE.Mesh(geo,material);
  mesh.name='roadside village';
  mesh.castShadow=mesh.receiveShadow=true;
  let previous=-1;
  mesh.userData.zoom=view=>{
    if (previous===view.revision) return;
    previous=view.revision;
    let start=0, any=false;
    for(const [x,z,base,end] of spans) {
      const factor=view.scale(x,z);
      if (factor>.025) any=true;
      for (let i=start;i<end;i++) {
        const y=source[3*i+1];
        p.setY(i,y<=base-1?y:base-1+(y-base+1)*factor);
      }
      start=end;
    }
    mesh.visible=any;
    if (any) p.needsUpdate=true;
  };
  return mesh;
}

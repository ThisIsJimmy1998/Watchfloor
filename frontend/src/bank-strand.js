// The last two strandlines run along the local contour. Thin deposits
// of dark coral fragments sit on the actual beach slope. The first
// drift line in the sand shader follows the same contour.
import {brokenShore} from './coastal-groves.js';
import {random} from './target-water.js';
import {noise} from './island-relief.js';

// Loose lines of shingle collect just below the wall. A second band
// of small fragments follows the wet sand. Leave the three steps clear.
function shingle(group,rocks,rnd) {
  const steps=[[67,134],[-152,182],[148,50]];
  const {lands,heightAt} = group.userData.ground;
  for (const beach of lands) {
    if (beach.kind!=='sand' || beach.top>1.5) continue;
    const {points,shape,shoreWidth}=beach;
    for (let i=0;i<points.length;i++) {
      const [x,z]=points[i], [u,v]=points[(i+1)%points.length];
      const len=Math.hypot(x-u,z-v), a=Math.atan2(z-v,u-x);
      if (len<.1) continue;
      const c=Math.cos(a), s=Math.sin(a);
      for (let q=rnd();q<len;q+=1+rnd()*2.1) {
        if (rnd()>.44+.41*noise(x,z,17)) continue;
        const n=3+6*rnd();
        for (let j=0;j<n;j++) {
          const off=shape.turn*shoreWidth*(.4+.28*rnd());
          const along=q+(rnd()+rnd()-1)*3.92;
          const px=x+c*along+s*off, pz=z-s*along+c*off;
          if (steps.some(([sx,sz])=>Math.hypot(px-sx,pz-sz)<4.63)) continue;
          const y=heightAt(px,pz);
          if (y<.31 || y>1.24) continue;
          const r=.087+.394*rnd()**2;
          rocks.push([px,y-.066*r,pz,r,a+.67*(rnd()-.5)]);
        }
      }
    }
  }
}

export function strand(group,grove) {
  const rocks = [], rnd = random('wrack/'+group.name);
  const land = group.userData.ground.lands.find(l=>l.kind==='sand');
  const {points,shape,heightAt} = land;
  function fragments(x,z,dx,dz,width,radius,count) {
    for (let i=0;i<count;i++) {
      const size = radius*(.34+.64*rnd());
      const a = width*(rnd()+rnd()-1);
      const b = .28*width*(rnd()+rnd()-1);
      const u = x+a*dx-b*dz, v = z+a*dz+b*dx;
      const y = heightAt(u,v);
      if (y<.71) continue;
      rocks.push([u,y-.051,v,size,Math.atan2(-dz,dx)+1.8*(rnd()-.5)]);
    }
  }
  for (let i=0;i<points.length;i++) {
    const [x,z]=points[i], [a,b]=points[(i+1)%points.length];
    const run=Math.hypot(a-x,b-z);
    if (run<.01) continue;
    const dx=(a-x)/run, dz=(b-z)/run;
    for (let s=6*rnd();s<run;s+=4.5+rnd()*4) {
      const damp=.21+.6*noise(x,z,31);
      if (rnd()>damp) continue;
      const across=(rnd()<.43?6.68:12.24)*shape.turn;
      const u=x+dx*s-dz*across, v=z+dz*s+dx*across;
      fragments(u,v,dx,dz,2.4+4.73*rnd(),.22+.29*rnd(),3+8*rnd());
    }
  }
  if (grove) {
    fragments(-15,42,.62,.78,7,.49,37);
    fragments(-3,64,.64,.77,4,.53,39);
    fragments(58,110,.48,.87,7,.29,16);
    fragments(-76,-117,.05,1,5,.29,9);
  } else {
    // A loose scatter along both faces also breaks up the long straight
    // harbour arms. Set each piece into the slope, away from the crest.
    for (const rock of group.userData.ground.lands) {
      if (rock.kind!=='rock') continue;
      const {points,shape,shoreWidth}=rock;
      for (let i=0;i<points.length;i++) {
        const [x,z]=points[i], [a,b]=points[(i+1)%points.length];
        const run=Math.hypot(a-x,b-z);
        if (run<.01) continue;
        const dx=(a-x)/run, dz=(b-z)/run;
        for (let s=1.7*rnd();s<run;s+=1.16+2.02*rnd()) {
          const q=shoreWidth*shape.turn*(.12+.57*rnd());
          const u=x+dx*s-dz*q, v=z+dz*s+dx*q;
          const r=.61+.613*rnd();
          const y=rock.heightAt(u,v);
          rocks.push([u,y-.23*r,v,r,Math.atan2(-dz,dx)+1.13*(rnd()-.5)]);
        }
      }
    }
  }
  if (!grove) shingle(group,rocks,rnd);
  brokenShore(group,rocks);
}

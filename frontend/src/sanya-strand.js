// A stratum of wet, dark stone breaks the tideline. Larger weathered
// pieces gather at the back of the dry sand under the coastal palms.
import * as THREE from 'three';
import {beachDistance} from './land-outlines.js';
import {paintMaterial} from './target-core.js';
import {hash} from './target-works.js';
import {addBlocks} from './airfield-blocks.js';

// The same mainland mesh contains beaches and the market river. Tag
// only the open sections of coast, right across the curved upper lip.
// A closing edge along the chord would also paint the opposite bank.
export function tagBeaches(geometry,strands) {
  const fields=strands.map(({path})=>beachDistance([...path,...path.slice(1,-1).reverse()],19));
  const {position}=geometry.attributes;
  const mask=new Uint8Array(position.count);
  for (let i=0;i<mask.length;i++) {
    const x=position.getX(i), z=position.getZ(i);
    if (fields.some(f=>f(x,z)<17.7)) mask[i]=1;
  }
  geometry.setAttribute('wfBeach',new THREE.BufferAttribute(mask,1));
}

function cobble() {
  const g=new THREE.IcosahedronGeometry(1,1);
  const p=g.attributes.position;
  const color=new THREE.BufferAttribute(new Float32Array(p.count*3),3);
  const tone=new THREE.BufferAttribute(new Float32Array(p.count*2),2);
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const r=.84+.28*hash(997*x+117*y,772*z);
    const m=.63+.24*y+.26*hash(i,7);
    p.setXYZ(i,x*r+.12*y,Math.min(.79,y*r),z*r-.08*x);
    color.setXYZ(i,m,m,m);
    tone.setXY(i,.32,.52);
  }
  g.setAttribute('color',color);
  g.setAttribute('tone',tone);
  g.computeVertexNormals();
  return g;
}

export function beachPlan(strands,heightAt,free) {
  const rock=[],palms=[];
  for (const {path,inland,width} of strands) {
    for (let i=3;i<path.length-3;i++) {
      const [x,z]=path[i], [u,v]=path[i+1];
      const span=Math.hypot(u-x,v-z), seed=Math.floor(x*17+z*11);
      const [dx,dz]=inland[i], [a,b]=inland[i+1];
      function at(t,off) {
        return [x+(u-x)*t+off*(dx+(a-dx)*t),z+(v-z)*t+off*(dz+(b-dz)*t)];
      }
      const sun=hash(seed,12);
      if(sun>.48) {
        // Palm roots sit on the wide upper berm. Stagger a cluster
        // slightly around the larger rocks, leaving long open stretches.
        const n=Math.ceil(.21*span);
        for(let j=0;j<n;j++) {
          const [px,pz]=at((j+.74*hash(seed,j))/n,width-14.72+hash(j,seed)*18);
          if (!free(px,pz,2.14)) continue;
          const y=heightAt(px,pz);
          if (y>2.9 && y<3.18) palms.push({x:px,z:pz,y,r:1.8+hash(seed,j+41)*2.73,palm:true});
        }
      }
      if (sun>.18 && sun<.49) continue;
      for (let j=0;j<17;j++) {
        const large=j<10, f=.19+hash(seed+19,j)*.6;
        const off=large ? width-13.4-.21*j+4*hash(j,seed+14) : 2.6+5*hash(seed+161,j);
        const [px,pz]=at(f,off);
        if (!free(px,pz,1.32)) continue;
        const y=heightAt(px,pz);
        if (!(y>.38 && y<3.13)) continue;
        const wide=large ? .39+.94*hash(j,seed) : .36+1.92*hash(seed,j);
        const h=large ? wide*(.42+.4*hash(seed+5,j)) : wide*.21;
        const yaw=Math.atan2(z-v,u-x)+(hash(seed,j+7)-.5)*(large ? 2.86 : .49);
        rock.push([px,pz,y-.22*h,wide,h,yaw,large]);
      }
    }
  }
  return {rock,palms};
}

export function beachStones(group,rocks) {
  if (!rocks.length) return;
  const mesh=new THREE.InstancedMesh(cobble(),paintMaterial({roughness:.87}),rocks.length);
  mesh.name='shoreline stones';
  const matrix=new THREE.Matrix4(), size=new THREE.Vector3(), tint=new THREE.Color();
  rocks.forEach(([x,z,y,r,h,yaw,dry],i)=>{
    matrix.makeRotationY(yaw).scale(size.set(r,h,r*(.53+.41*hash(i,19))));
    mesh.setMatrixAt(i,matrix.setPosition(x,y,z));
    const value=.72+.68*hash(x,z);
    tint.setHex(dry ? (i%3 ? 0xb59969 : 0xb1a086) : 0x655d4d).multiplyScalar(value);
    mesh.setColorAt(i,tint);
  });
  mesh.castShadow=mesh.receiveShadow=true;
  addBlocks(group,mesh,172,41,734);
}

// A long concave strip can fold back past itself at an inside bend.
// Triangulate across the short sections instead of the entire bay,
// keeping even the most oblique view free from long grazing chords.
export function drySand(points) {
  const n=points.length/2, position=[], coast=[], index=[];
  const top=3.05;
  for (let i=0;i<n;i++) {
    const [x,z]=points[i], [u,v]=points[points.length-1-i];
    for (const [a,b,h] of [[x,z,2.87],[x,z,top],[u,v,top],[u,v,2.98]]) {
      position.push(a,h,b);
      coast.push(0,0);
    }
    if (!i) continue;
    const k=(i-1)*4, [ax,az]=points[i-1];
    // Reverse the dry top and both skirts together. The cap should
    // face up whichever way around the coast these points were laid.
    const reverse=(z-az)*(u-x)<(x-ax)*(v-z);
    for (let j=0;j<3;j++) {
      const a=k+j, b=a+4;
      if (reverse) index.push(a,a+1,b,b,a+1,b+1);
      else index.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  geometry.setAttribute('coast',new THREE.Float32BufferAttribute(coast,2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const up=geometry.attributes.normal;
  for(let i=0;i<n;i++) {
    up.setXYZ(4*i+1,0,1,0);
    up.setXYZ(4*i+2,0,1,0);
  }
  return {geometry,heightAt:()=>top};
}

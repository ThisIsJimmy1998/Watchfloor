// Lamp columns along shore roads. The master plan records the toe and
// the lens together so a reused neighbourhood keeps its lamps and their
// actual housings in registration. Distances are metres in the site frame.
import * as THREE from 'three';
import {addBlocks} from './airfield-blocks.js';
import {draft, P, hash} from './target-works.js';
import {paintMaterial} from './target-core.js';

const outreach=2.54, lens=8.86;
const taper=new THREE.CylinderGeometry(.58,1,1,7,1,true).toNonIndexed();

function column() {
  const d=draft();
  d.box(0,0,.46,.46,.28,P.concrete,-.09);
  d.box(0,0,.32,.32,.74,P.dark,.18);
  d.put(taper,P.steel,0,4.58,0,.154,7.5,.154);
  // Two short mitres take the rake of the arm almost horizontal
  // at the tip. The glass lies just below the cut-off hood.
  function arm(x,y,u,v) {
    d.put(taper,P.galv,(x+u)/2,(y+v)/2,0,.104,Math.hypot(u-x,v-y),.104,
      0,Math.atan2(x-u,v-y));
  }
  arm(0,8.22,.77,8.87);
  arm(.71,8.85,2.36,9.036);
  d.box(outreach,0,.91,.41,.166,P.roofDark,8.94);
  d.box(outreach,0,.78,.315,.081,P.cream,lens);
  return d.kit.geometry();
}

export function avenueLights(group,posts) {
  if (!posts.length) return;
  const mesh=new THREE.InstancedMesh(column(),paintMaterial(),posts.length);
  mesh.name='boulevard lights';
  mesh.geometry.userData.shared=false;
  mesh.castShadow=mesh.receiveShadow=true;
  const matrix=new THREE.Matrix4(), size=new THREE.Vector3();
  posts.forEach(([x,z,y,yaw,scale],i)=>{
    matrix.makeRotationY(yaw).scale(size.set(scale,scale,scale));
    mesh.setMatrixAt(i,matrix.setPosition(x,y,z));
  });
  addBlocks(group,mesh,216,54,2800);
}

// Carriageways have matching rows, smaller roads have one alternating
// line of lamps. Decks have their own supports and lights. A reserved
// junction, crossing street or patch of wet ground interrupts a row.
export function vergeLights(posts,lights,points,width,clear,{
  base=0,floor=.056,spacing=width>=20 ? 39 : 33
}={}) {
  const wide=width>=20, scale=wide ? 1.1 : width>=12 ? .94 : .81;
  for (let i=1;i<points.length;i++) {
    const [x,z,h=floor]=points[i-1], [u,v,k=floor]=points[i];
    const length=Math.hypot(u-x,v-z), n=Math.round(length/spacing);
    if (!n || Math.max(k,h)>floor+.004) continue;
    const dx=(u-x)/length, dz=(v-z)/length;
    const kind=hash(x,z)<.72 ? 'street' : 'white';
    for (let j=0;j<n;j++) {
      const a=(j+.5)*length/n;
      for (const s of (wide ? [-1,1] : [j%2 ? 1 : -1])) {
        const nx=dz*s, nz=-dx*s, offset=.5*width+(wide ? 1.47 : .86);
        const px=x+dx*a-nx*offset, pz=z+dz*a-nz*offset;
        if (!clear(px,pz)) continue;
        posts.push([px,pz,base+floor,Math.atan2(-nz,nx),scale]);
        lights.bulb(px+nx*scale*outreach,pz+nz*scale*outreach,kind,1.23,lens*scale+floor);
        // Project the centre of the beam several metres inwards from
        // the column. The patch stretches along the lanes.
        const reach=Math.min(.32*width,7.5);
        lights.pool(px+nx*reach,pz+nz*reach,33,{kind,gain:.21,
          aspect:wide ? .84 : .71,yaw:Math.atan2(-dz,dx)});
      }
    }
  }
}

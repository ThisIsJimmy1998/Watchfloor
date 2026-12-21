// Local terrain in the live lens. Keep the original mesh as the source
// of height, normals and sensor response, including the vertical edges.
import * as THREE from 'three';
import {CURVE,followCurve} from './earth-curve.js';
import {prepareBeaches} from './unreal-beaches.js';

const terrain=new WeakMap();

function pavement(land) {
  const model=land.mesh;
  const {kind,origin:[x,z],yaw,lengthScale=1}=model.userData.paving;
  // Rotate a private copy into the slab grid. Avoid changing the game's
  // surface, its shadow pass or the geometry used for visibility tests.
  const holder=new THREE.Mesh(model.geometry.clone(),model.material);
  const pose=new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(lengthScale,1,1)).setPosition(x,0,z);
  holder.geometry.applyMatrix4(pose.clone().invert());
  // Split the 3 km runway before curvature is applied. A long chord can
  // otherwise dip below the fill between its two ends in a free look.
  // The local shadow mesh may already have been cut at the coarser
  // browser tolerance. Apply the native tolerance in physical metres.
  // BufferGeometry.clone() shares its userData with the source.
  holder.geometry.userData={...holder.geometry.userData,curved:false};
  followCurve(holder,190/Math.max(1,lengthScale));
  const {position,normal}=holder.geometry.attributes, index=holder.geometry.index;
  const color=new THREE.BufferAttribute(new Float32Array(position.count*3),3);
  const tone=new THREE.BufferAttribute(new Float32Array(position.count*2),2);
  const tint=new THREE.Color(land.color);
  for (let i=0;i<position.count;i++) {
    color.setXYZ(i,tint.r,tint.g,tint.b);
    tone.setXY(i,land.sar,land.ir);
  }
  // Cull in sections even though the upload is one connected surface.
  // A single box for a diagonal runway would cover the entire port.
  const cells=new Map(), p=new THREE.Vector3();
  for (let i=0;i<index.count;i+=3) {
    const key=Math.floor(position.getX(index.getX(i))/72);
    if (!cells.has(key)) cells.set(key,new THREE.Box3());
    for (let k=i;k<i+3;k++) cells.get(key).expandByPoint(p.fromBufferAttribute(position,index.getX(k)).applyMatrix4(pose));
  }
  const geometry={surfaceKind:kind,attributes:{position,normal,color,tone},index};
  return {model,geometry,bounds:[...cells.values()],pose};
}

export function prepareTerrain(root) {
  if (terrain.has(root)) return terrain.get(root);
  const parts=prepareBeaches(root) || [];
  for (const land of root.userData.ground?.lands || []) {
    if (land.mesh?.userData.paving) parts.push(pavement(land));
  }
  if (parts.length) terrain.set(root,parts);
  return parts;
}

export function visibleTerrain(root,lens) {
  const parts=[], box=new THREE.Box3();
  if (!root.visible || !terrain.has(root)) return parts;
  const [cx,cz,k]=CURVE;
  for (const {model,geometry,bounds,centre,pose} of terrain.get(root)) {
    if (!model.visible || !model.material.visible) continue;
    if (!bounds.some(cell=>{
      box.copy(cell).applyMatrix4(model.matrixWorld);
      if (k) {
        const far=(lo,hi,c)=>Math.max(Math.abs(lo-c),Math.abs(hi-c));
        box.min.y-=k*(far(box.min.x,box.max.x,cx)**2+far(box.min.z,box.max.z,cz)**2);
      }
      return lens.intersectsBox(box);
    })) continue;
    // Expand Earth drop around the surface origin. Each endpoint of a
    // long edge follows the sea even in an oblique, distant free look.
    const m=model.matrixWorld.clone().multiply(pose || new THREE.Matrix4().makeTranslation(centre.x,0,centre.z)).toArray();
    const x=m[12]-cx,z=m[14]-cz;
    m[13]-=k*(x*x+z*z);
    const curve=[2*k*(x*m[0]+z*m[2]),2*k*(x*m[8]+z*m[10]),k*(m[0]**2+m[2]**2),k*(m[8]**2+m[10]**2)];
    // A ground warp does not follow the raised runway edge and its
    // local paint. Require depth and the current lens for these strips.
    parts.push({model,geometry,m,curve,material:{roughness:.88},rank:1,
      elevated:model.userData.paving?.airfield,n:geometry.attributes.position.count});
  }
  return parts;
}

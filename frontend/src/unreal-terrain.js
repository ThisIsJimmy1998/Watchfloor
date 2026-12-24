// Local terrain in the live lens. Keep the original mesh as the source
// of height, normals and sensor response, including the vertical edges.
import * as THREE from 'three';
import {CURVE,followCurve} from './earth-curve.js';
import {prepareBeaches} from './unreal-beaches.js';
import {captureIndex} from './sensor-blocks.js';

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

// Keep one connected surface across valleys. Only the visibility bounds
// are tiled, so a turn across the ridge never changes the cached mesh.
function highlands(model,land) {
  const source=model.geometry, {position,normal}=source.attributes;
  const index=captureIndex(source).clone(), cells=new Map();
  const face=new THREE.Triangle(), span=land ? 680 : 1850;
  for (let i=0;i<index.count;i+=3) {
    face.setFromAttributeAndIndices(position,index.getX(i),index.getX(i+1),index.getX(i+2));
    const key=Math.floor(face.a.x/span)*65536+Math.floor(face.a.z/span);
    if (!cells.has(key)) cells.set(key,new THREE.Box3());
    cells.get(key).expandByPoint(face.a).expandByPoint(face.b).expandByPoint(face.c);
  }
  // The wooded material multiplies its tint by the crown and leaf colours.
  // Compensate for the median canopy shade on the pre-coloured skyline.
  const color=new THREE.BufferAttribute(new Float32Array(position.count*3),3);
  const tone=source.attributes.tone || new THREE.BufferAttribute(new Float32Array(position.count*2),2);
  const tint=new THREE.Color(land?.color);
  for (let i=0;i<position.count;i++) {
    if (land) {
      const height=position.getY(i)-land.top, slope=1-normal.getY(i);
      const exposure=THREE.MathUtils.smoothstep(height+180*slope,24,144);
      const light=1+.4*normal.getX(i)-.28*normal.getZ(i);
      color.setXYZ(i,tint.r*light*(1+.34*exposure),tint.g*light,tint.b*light*(1+.23*exposure));
      tone.setXY(i,land.sar,land.ir);
    } else {
      tint.fromBufferAttribute(source.attributes.color,i);
      color.setXYZ(i,tint.r/.31,tint.g/.44,tint.b/.26);
    }
  }
  const geometry={surfaceKind:land ? 17 : 16,attributes:{position,normal,color,tone},index};
  return {model,geometry,bounds:[...cells.values()],pose:new THREE.Matrix4(),highland:true};
}

export function prepareTerrain(root) {
  if (terrain.has(root)) return terrain.get(root);
  const parts=prepareBeaches(root) || [];
  for (const land of root.userData.ground?.lands || []) {
    if (land.mesh?.userData.paving) parts.push(pavement(land));
  }
  const skyline=root.getObjectByName('far relief');
  if (skyline) parts.push(highlands(skyline));
  const valley=root.getObjectByName('western watershed');
  if (valley) parts.push(highlands(valley,root.userData.ground.lands.find(l=>l.mainland)));
  if (parts.length) terrain.set(root,parts);
  return parts;
}

// Expand the Earth drop about the local origin. Use the same polynomial
// for the slab, paint and buildings on a long runway, at both PIR origins.
export function curvePlacement(m) {
  const [cx,cz,k]=CURVE,x=m[12]-cx,z=m[14]-cz;
  m[13]-=k*(x*x+z*z);
  return [2*k*(x*m[0]+z*m[2]),2*k*(x*m[8]+z*m[10]),k*(m[0]**2+m[2]**2),k*(m[8]**2+m[10]**2)];
}

// The survey may have hidden an entire skyline. Do not let an LOD
// update on a descendant bring the old relief back into the camera.
function branchVisible(model,root) {
  for (let parent=model.parent; parent && parent!==root; parent=parent.parent) {
    if (!parent.visible) return false;
  }
  return true;
}

export function visibleTerrain(root,lens,camera) {
  const parts=[], box=new THREE.Box3();
  if (!root.visible || !terrain.has(root)) return parts;
  const [cx,cz,k]=CURVE;
  for (const {model,geometry,bounds,centre,pose,highland} of terrain.get(root)) {
    if (!branchVisible(model,root)) continue;
    // Capture happens before the browser's colour draw. Refresh even a
    // previously hidden skyline on rewind or its old scale would persist.
    if (highland && camera && model.parent.isLOD) model.parent.update(camera);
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
    const curve=curvePlacement(m);
    // A ground warp does not follow the raised runway edge and its
    // local paint. Require depth and the current lens for these strips.
    parts.push({model,geometry,m,curve,material:{roughness:.88},rank:highland ? 3 : 1,
      elevated:highland || model.userData.paving?.airfield,n:geometry.attributes.position.count});
  }
  return parts;
}
